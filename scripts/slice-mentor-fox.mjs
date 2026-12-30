import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, 'public', 'mentor-fox', 'raw');
const OUT_DIR = path.join(ROOT, 'public', 'mentor-fox');

const PERCHED_PATH = path.join(RAW_DIR, 'perched.png');
const SHEET_PNG_PATH = path.join(RAW_DIR, 'states-sheet.png');
const SHEET_JPG_PATH = path.join(RAW_DIR, 'states-sheet.jpg');
const SHEET_PATH = fs.existsSync(SHEET_PNG_PATH) ? SHEET_PNG_PATH : SHEET_JPG_PATH;

const STATE_NAMES = ['walking', 'running', 'thinking', 'laying', 'locked'];
const MAX_OUT_DIM = 256;
const MARGIN_PX = 4;
const MAX_BYTES = 20480;

function toDataUrl(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
  const buf = fs.readFileSync(filePath);
  return `data:${mime};base64,${buf.toString('base64')}`;
}

async function main() {
  if (!fs.existsSync(PERCHED_PATH)) {
    throw new Error(`Missing perched sprite: ${PERCHED_PATH}`);
  }
  if (!fs.existsSync(SHEET_PATH)) {
    throw new Error(`Missing states-sheet sprite: ${SHEET_PNG_PATH} or ${SHEET_JPG_PATH}`);
  }

  const perchedUrl = toDataUrl(PERCHED_PATH);
  const sheetUrl = toDataUrl(SHEET_PATH);

  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    const results = await page.evaluate(
      async ({ perchedUrl, sheetUrl, stateNames, maxOutDim, marginPx, maxBytes }) => {
        function loadImage(src) {
          return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = (err) => reject(new Error(`Failed to load image: ${err}`));
            img.src = src;
          });
        }

        function removeExteriorBackground(canvas) {
          const w = canvas.width;
          const h = canvas.height;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          const imageData = ctx.getImageData(0, 0, w, h);
          const data = imageData.data;
          const total = w * h;
          const bgMask = new Uint8Array(total);
          const queue = new Int32Array(total);
          let head = 0;
          let tail = 0;

          const isBgCandidate = (idx) => {
            const off = idx * 4;
            const a = data[off + 3];
            if (a === 0) return true;
            const r = data[off];
            const g = data[off + 1];
            const b = data[off + 2];
            return r >= 238 && g >= 238 && b >= 238;
          };

          const tryEnqueue = (x, y) => {
            if (x < 0 || x >= w || y < 0 || y >= h) return;
            const idx = y * w + x;
            if (bgMask[idx]) return;
            if (!isBgCandidate(idx)) return;
            bgMask[idx] = 1;
            queue[tail++] = idx;
          };

          for (let x = 0; x < w; x++) {
            tryEnqueue(x, 0);
            tryEnqueue(x, h - 1);
          }
          for (let y = 1; y < h - 1; y++) {
            tryEnqueue(0, y);
            tryEnqueue(w - 1, y);
          }

          while (head < tail) {
            const idx = queue[head++];
            const x = idx % w;
            const y = (idx - x) / w;
            if (x > 0) tryEnqueue(x - 1, y);
            if (x + 1 < w) tryEnqueue(x + 1, y);
            if (y > 0) tryEnqueue(x, y - 1);
            if (y + 1 < h) tryEnqueue(x, y + 1);
          }

          // Clear exterior background pixels
          for (let i = 0; i < total; i++) {
            if (bgMask[i]) {
              data[i * 4 + 3] = 0;
            }
          }

          // 2-pass soft alpha feather on exterior-bordering light fringe pixels
          const dist1 = new Uint8Array(total);
          for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
              const idx = y * w + x;
              if (bgMask[idx]) continue;
              const hasBgNeighbor =
                (x > 0 && bgMask[idx - 1]) ||
                (x + 1 < w && bgMask[idx + 1]) ||
                (y > 0 && bgMask[idx - w]) ||
                (y + 1 < h && bgMask[idx + w]);
              if (hasBgNeighbor) {
                dist1[idx] = 1;
                const off = idx * 4;
                const r = data[off];
                const g = data[off + 1];
                const b = data[off + 2];
                const lum = (r + g + b) / 3;
                const sat = Math.max(r, g, b) - Math.min(r, g, b);
                if (lum >= 195 && sat <= 40) {
                  const factor = Math.max(0, Math.min(1, (245 - lum) / 50));
                  data[off + 3] = Math.round(data[off + 3] * factor);
                }
              }
            }
          }

          for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
              const idx = y * w + x;
              if (bgMask[idx] || dist1[idx]) continue;
              const hasDist1Neighbor =
                (x > 0 && dist1[idx - 1]) ||
                (x + 1 < w && dist1[idx + 1]) ||
                (y > 0 && dist1[idx - w]) ||
                (y + 1 < h && dist1[idx + w]);
              if (hasDist1Neighbor) {
                const off = idx * 4;
                const r = data[off];
                const g = data[off + 1];
                const b = data[off + 2];
                const lum = (r + g + b) / 3;
                const sat = Math.max(r, g, b) - Math.min(r, g, b);
                if (lum >= 225 && sat <= 30) {
                  const factor = Math.max(0.35, Math.min(1, (250 - lum) / 25));
                  data[off + 3] = Math.round(data[off + 3] * factor);
                }
              }
            }
          }

          ctx.putImageData(imageData, 0, 0);
          return imageData;
        }

        function findTightBounds(data, w, h, xStart, xEnd) {
          let minX = xEnd;
          let maxX = xStart - 1;
          let minY = h;
          let maxY = -1;
          for (let y = 0; y < h; y++) {
            for (let x = xStart; x <= xEnd; x++) {
              const a = data[(y * w + x) * 4 + 3];
              if (a > 8) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
              }
            }
          }
          if (maxX < minX || maxY < minY) {
            throw new Error(`Empty bounding box in range [${xStart}, ${xEnd}]`);
          }
          return { minX, minY, maxX, maxY };
        }

        function exportTrimmedSprite(srcCanvas, bounds, name) {
          const cropW = bounds.maxX - bounds.minX + 1;
          const cropH = bounds.maxY - bounds.minY + 1;
          const scale = Math.min(1, (maxOutDim - marginPx * 2) / Math.max(cropW, cropH));
          const drawW = Math.max(1, Math.round(cropW * scale));
          const drawH = Math.max(1, Math.round(cropH * scale));
          const outW = drawW + marginPx * 2;
          const outH = drawH + marginPx * 2;

          const outCanvas = document.createElement('canvas');
          outCanvas.width = outW;
          outCanvas.height = outH;
          const outCtx = outCanvas.getContext('2d', { willReadFrequently: true });
          outCtx.imageSmoothingEnabled = true;
          outCtx.imageSmoothingQuality = 'high';
          outCtx.clearRect(0, 0, outW, outH);
          outCtx.drawImage(
            srcCanvas,
            bounds.minX,
            bounds.minY,
            cropW,
            cropH,
            marginPx,
            marginPx,
            drawW,
            drawH,
          );

          const outData = outCtx.getImageData(0, 0, outW, outH).data;
          let transparentCount = 0;
          const totalPx = outW * outH;
          for (let i = 0; i < totalPx; i++) {
            if (outData[i * 4 + 3] < 16) transparentCount++;
          }
          const transparentPct = (transparentCount / totalPx) * 100;

          let dataUrl = '';
          let byteLength = 0;
          for (const quality of [0.88, 0.82, 0.78]) {
            dataUrl = outCanvas.toDataURL('image/webp', quality);
            const b64 = dataUrl.split(',')[1];
            byteLength = Math.floor((b64.length * 3) / 4) - (b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0);
            if (byteLength < maxBytes) break;
          }

          return {
            name,
            width: outW,
            height: outH,
            byteLength,
            transparentPct: Number(transparentPct.toFixed(1)),
            dataUrl,
          };
        }

        function sliceFiveConnectedGroups(srcCanvas, imgData) {
          const w = srcCanvas.width;
          const h = srcCanvas.height;
          const data = imgData.data;
          const total = w * h;
          const labels = new Int32Array(total);
          const queue = new Int32Array(total);
          const components = [];
          let nextLabel = 1;

          for (let start = 0; start < total; start++) {
            if (labels[start] !== 0 || data[start * 4 + 3] <= 16) continue;
            const label = nextLabel++;
            labels[start] = label;
            let head = 0;
            let tail = 0;
            queue[tail++] = start;

            let minX = w, maxX = -1, minY = h, maxY = -1;
            let sumX = 0, sumY = 0, area = 0;

            while (head < tail) {
              const idx = queue[head++];
              const x = idx % w;
              const y = (idx - x) / w;
              area++;
              sumX += x;
              sumY += y;
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;

              for (let dy = -1; dy <= 1; dy++) {
                const ny = y + dy;
                if (ny < 0 || ny >= h) continue;
                for (let dx = -1; dx <= 1; dx++) {
                  if (dx === 0 && dy === 0) continue;
                  const nx = x + dx;
                  if (nx < 0 || nx >= w) continue;
                  const nIdx = ny * w + nx;
                  if (labels[nIdx] === 0 && data[nIdx * 4 + 3] > 16) {
                    labels[nIdx] = label;
                    queue[tail++] = nIdx;
                  }
                }
              }
            }

            if (area >= 25) {
              components.push({
                label,
                area,
                minX,
                maxX,
                minY,
                maxY,
                cx: sumX / area,
                cy: sumY / area,
              });
            }
          }

          if (components.length < 5) {
            throw new Error(`Expected at least 5 components in states-sheet, got ${components.length}`);
          }

          // Top 5 largest components are the 5 fox bodies; sort left-to-right
          const byArea = [...components].sort((a, b) => b.area - a.area);
          const mains = byArea.slice(0, 5).sort((a, b) => a.cx - b.cx);
          const mainLabelToGroup = new Map();
          mains.forEach((m, idx) => mainLabelToGroup.set(m.label, idx));

          const boxDist = (a, b) => {
            const dx = Math.max(0, a.minX - b.maxX, b.minX - a.maxX);
            const dy = Math.max(0, a.minY - b.maxY, b.minY - a.maxY);
            return Math.hypot(dx, dy);
          };

          const labelToGroup = new Int32Array(nextLabel);
          labelToGroup.fill(-1);
          for (const comp of components) {
            if (mainLabelToGroup.has(comp.label)) {
              labelToGroup[comp.label] = mainLabelToGroup.get(comp.label);
              continue;
            }
            let bestGroup = 0;
            let bestDist = Infinity;
            for (let g = 0; g < 5; g++) {
              const d = boxDist(comp, mains[g]);
              if (d < bestDist) {
                bestDist = d;
                bestGroup = g;
              }
            }
            labelToGroup[comp.label] = bestGroup;
          }

          const groups = mains.map((m) => ({
            minX: m.minX,
            maxX: m.maxX,
            minY: m.minY,
            maxY: m.maxY,
          }));
          for (const comp of components) {
            const g = labelToGroup[comp.label];
            if (g < 0) continue;
            if (comp.minX < groups[g].minX) groups[g].minX = comp.minX;
            if (comp.maxX > groups[g].maxX) groups[g].maxX = comp.maxX;
            if (comp.minY < groups[g].minY) groups[g].minY = comp.minY;
            if (comp.maxY > groups[g].maxY) groups[g].maxY = comp.maxY;
          }

          return groups.map((bounds, gIdx) => {
            const cropW = bounds.maxX - bounds.minX + 1;
            const cropH = bounds.maxY - bounds.minY + 1;
            const gCanvas = document.createElement('canvas');
            gCanvas.width = cropW;
            gCanvas.height = cropH;
            const gCtx = gCanvas.getContext('2d', { willReadFrequently: true });
            const gImgData = gCtx.createImageData(cropW, cropH);
            const gData = gImgData.data;

            for (let y = 0; y < cropH; y++) {
              const sy = bounds.minY + y;
              for (let x = 0; x < cropW; x++) {
                const sx = bounds.minX + x;
                const sIdx = sy * w + sx;
                const lbl = labels[sIdx];
                if (lbl > 0 && labelToGroup[lbl] === gIdx) {
                  const sOff = sIdx * 4;
                  const dOff = (y * cropW + x) * 4;
                  gData[dOff] = data[sOff];
                  gData[dOff + 1] = data[sOff + 1];
                  gData[dOff + 2] = data[sOff + 2];
                  gData[dOff + 3] = data[sOff + 3];
                }
              }
            }
            gCtx.putImageData(gImgData, 0, 0);
            return {
              canvas: gCanvas,
              bounds: { minX: 0, minY: 0, maxX: cropW - 1, maxY: cropH - 1 },
            };
          });
        }

        const outputs = [];

        // 1. Perched
        const perchedImg = await loadImage(perchedUrl);
        const perchedCanvas = document.createElement('canvas');
        perchedCanvas.width = perchedImg.naturalWidth;
        perchedCanvas.height = perchedImg.naturalHeight;
        perchedCanvas.getContext('2d', { willReadFrequently: true }).drawImage(perchedImg, 0, 0);
        const perchedImgData = removeExteriorBackground(perchedCanvas);
        const perchedBounds = findTightBounds(
          perchedImgData.data,
          perchedCanvas.width,
          perchedCanvas.height,
          0,
          perchedCanvas.width - 1,
        );
        outputs.push(exportTrimmedSprite(perchedCanvas, perchedBounds, 'perched'));

        // 2. States sheet (5 sprites left-to-right)
        const sheetImg = await loadImage(sheetUrl);
        const sheetCanvas = document.createElement('canvas');
        sheetCanvas.width = sheetImg.naturalWidth;
        sheetCanvas.height = sheetImg.naturalHeight;
        sheetCanvas.getContext('2d', { willReadFrequently: true }).drawImage(sheetImg, 0, 0);
        const sheetImgData = removeExteriorBackground(sheetCanvas);
        const slicedGroups = sliceFiveConnectedGroups(sheetCanvas, sheetImgData);

        for (let i = 0; i < 5; i++) {
          const { canvas: gCanvas, bounds } = slicedGroups[i];
          outputs.push(exportTrimmedSprite(gCanvas, bounds, stateNames[i]));
        }

        return outputs;
      },
      {
        perchedUrl,
        sheetUrl,
        stateNames: STATE_NAMES,
        maxOutDim: MAX_OUT_DIM,
        marginPx: MARGIN_PX,
        maxBytes: MAX_BYTES,
      },
    );

    fs.mkdirSync(OUT_DIR, { recursive: true });
    const rows = [];
    for (const item of results) {
      const b64 = item.dataUrl.split(',')[1];
      const buf = Buffer.from(b64, 'base64');
      const fileName = `${item.name}.webp`;
      const outPath = path.join(OUT_DIR, fileName);
      fs.writeFileSync(outPath, buf);

      if (item.width > MAX_OUT_DIM || item.height > MAX_OUT_DIM) {
        throw new Error(`${fileName} exceeds ${MAX_OUT_DIM}px: ${item.width}x${item.height}`);
      }
      if (buf.length >= MAX_BYTES) {
        throw new Error(`${fileName} exceeds ${MAX_BYTES} bytes: ${buf.length}`);
      }
      if (item.transparentPct < 15 || item.transparentPct > 90) {
        throw new Error(`${fileName} suspicious transparent %: ${item.transparentPct}%`);
      }

      rows.push({
        file: `public/mentor-fox/${fileName}`,
        dimensions: `${item.width}x${item.height}`,
        bytes: buf.length,
        kb: `${(buf.length / 1024).toFixed(2)} KB`,
        transparent: `${item.transparentPct}%`,
      });
    }

    console.table(rows);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
