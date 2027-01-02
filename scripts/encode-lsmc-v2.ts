import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import type { OhlcvBar } from '../src/data/marketData/ndx100Store';
import { decodeLsmcV2, toOhlcvBars } from '../src/lib/market-data/lsmcDecoder';

interface RawDatasetJson {
  symbol?: string;
  source?: string;
  bars: Array<{
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume?: number;
  }>;
}

interface ShardMeta {
  month: string;
  url: string;
  startTs: number;
  endTs: number;
  barCount: number;
  rawBytes: number;
  gzBytes: number;
  sha256: string;
}

interface DatasetMeta {
  url: string;
  tickScale: number;
  startTs: number;
  endTs: number;
  barCount: number;
  rawBytes: number;
  gzBytes: number;
  sha256: string;
  shards?: ShardMeta[];
}

const INPUT_DATASETS: Array<{ id: string; file: string; tickScale: number }> = [
  { id: 'nq-1m-7d', file: 'public/data/practice-v2/datasets/nq-1m-7d.json', tickScale: 4 },
  { id: 'nq-5m-60d', file: 'public/data/practice-v2/datasets/nq-5m-60d.json', tickScale: 4 },
  { id: 'nq-15m-60d', file: 'public/data/practice-v2/datasets/nq-15m-60d.json', tickScale: 4 },
  { id: 'nq-1d-4y', file: 'public/data/practice-v2/datasets/nq-1d-4y.json', tickScale: 100 },
];

function writeUvar(out: number[], val: number): void {
  if (!Number.isInteger(val) || val < 0) {
    throw new Error(`uvar requires non-negative integer, got ${val}`);
  }
  let v = val;
  while (v >= 128) {
    out.push((v % 128) + 128);
    v = Math.floor(v / 128);
  }
  out.push(v);
}

function writeSvar(out: number[], val: number): void {
  if (!Number.isInteger(val)) {
    throw new Error(`svar requires integer, got ${val}`);
  }
  const zz = val < 0 ? -val * 2 - 1 : val * 2;
  writeUvar(out, zz);
}

function toTicks(price: number, tickScale: number): number {
  const scaled = price * tickScale;
  const rounded = Math.round(scaled);
  if (Math.abs(scaled - rounded) > 1e-6) {
    throw new Error(`Price ${price} is not exact at tickScale=${tickScale}`);
  }
  return rounded;
}

function encodeLsmcV2(bars: readonly OhlcvBar[], tickScale: number): Buffer {
  const n = bars.length;
  const baseTs = n > 0 ? bars[0].time : 0;

  const header = Buffer.allocUnsafe(16);
  header.write('LSMC', 0, 4, 'ascii');
  header.writeUInt16LE(2, 4);
  header.writeUInt16LE(tickScale, 6);
  header.writeUInt32LE(n, 8);
  header.writeUInt32LE(baseTs, 12);

  const tsCol: number[] = [];
  const openCol: number[] = [];
  const highCol: number[] = [];
  const lowCol: number[] = [];
  const closeCol: number[] = [];
  const volCol: number[] = [];

  let prevTs = baseTs;
  let prevC = 0;

  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const dt = b.time - prevTs;
    if (dt < 0) throw new Error(`Non-monotonic timestamp at index ${i}: ${b.time} < ${prevTs}`);
    writeUvar(tsCol, dt);
    prevTs = b.time;

    const o = toTicks(b.open, tickScale);
    const h = toTicks(b.high, tickScale);
    const l = toTicks(b.low, tickScale);
    const c = toTicks(b.close, tickScale);

    const bodyHi = o > c ? o : c;
    const bodyLo = o < c ? o : c;
    const hOff = h - bodyHi;
    const lOff = bodyLo - l;
    if (hOff < 0 || lOff < 0) {
      throw new Error(`Invalid OHLC envelope at index ${i}: O=${b.open} H=${b.high} L=${b.low} C=${b.close}`);
    }

    writeSvar(openCol, o - prevC);
    writeUvar(highCol, hOff);
    writeUvar(lowCol, lOff);
    writeSvar(closeCol, c - o);
    writeUvar(volCol, Math.round(b.volume));

    prevC = c;
  }

  return Buffer.concat([
    header,
    Buffer.from(tsCol),
    Buffer.from(openCol),
    Buffer.from(highCol),
    Buffer.from(lowCol),
    Buffer.from(closeCol),
    Buffer.from(volCol),
  ]);
}

function sha256Hex(buf: Buffer): string {
  return createHash('sha256').update(buf).digest('hex');
}

function verifyLossless(gzPath: string, expectedBars: readonly OhlcvBar[], tickScale: number): void {
  const gzBuf = fs.readFileSync(gzPath);
  const rawBuf = gunzipSync(gzBuf);
  const ab = rawBuf.buffer.slice(rawBuf.byteOffset, rawBuf.byteOffset + rawBuf.byteLength);
  const col = decodeLsmcV2(ab);
  assert.equal(col.version, 2);
  assert.equal(col.tickScale, tickScale);
  assert.equal(col.barCount, expectedBars.length);

  const decoded = toOhlcvBars(col);
  assert.equal(decoded.length, expectedBars.length);
  for (let i = 0; i < expectedBars.length; i++) {
    const exp = expectedBars[i];
    const got = decoded[i];
    assert.equal(got.time, exp.time, `${gzPath}[${i}] time mismatch`);
    assert.equal(got.open, exp.open, `${gzPath}[${i}] open mismatch`);
    assert.equal(got.high, exp.high, `${gzPath}[${i}] high mismatch`);
    assert.equal(got.low, exp.low, `${gzPath}[${i}] low mismatch`);
    assert.equal(got.close, exp.close, `${gzPath}[${i}] close mismatch`);
    assert.equal(got.volume, exp.volume, `${gzPath}[${i}] volume mismatch`);
  }
}

function main() {
  const outRoot = 'public/data/practice-v2/v2/nq';
  fs.mkdirSync(outRoot, { recursive: true });

  const datasets: Record<string, DatasetMeta> = {};
  const summaryRows: Array<{
    dataset: string;
    bars: number;
    shards: number;
    jsonBytes: number;
    lsmcRawBytes: number;
    lsmcGzBytes: number;
    ratio: string;
  }> = [];

  for (const cfg of INPUT_DATASETS) {
    const jsonBytes = fs.statSync(cfg.file).size;
    const parsed = JSON.parse(fs.readFileSync(cfg.file, 'utf8')) as RawDatasetJson;
    const bars: OhlcvBar[] = parsed.bars
      .map((b) => ({
        time: b.time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        volume: b.volume ?? 0,
      }))
      .sort((a, b) => a.time - b.time);

    const rawBin = encodeLsmcV2(bars, cfg.tickScale);
    const gzBin = gzipSync(rawBin, { level: 9 });
    const outPath = path.join(outRoot, `${cfg.id}.lsmc.bin.gz`);
    fs.writeFileSync(outPath, gzBin);
    verifyLossless(outPath, bars, cfg.tickScale);

    // Group into UTC YYYY-MM shards
    const byMonth = new Map<string, OhlcvBar[]>();
    for (const b of bars) {
      const m = new Date(b.time * 1000).toISOString().slice(0, 7);
      let list = byMonth.get(m);
      if (!list) {
        list = [];
        byMonth.set(m, list);
      }
      list.push(b);
    }

    let shards: ShardMeta[] | undefined;
    if (byMonth.size > 1) {
      const shardDir = path.join(outRoot, cfg.id);
      fs.mkdirSync(shardDir, { recursive: true });
      shards = [];
      for (const month of [...byMonth.keys()].sort()) {
        const sBars = byMonth.get(month)!;
        const sRaw = encodeLsmcV2(sBars, cfg.tickScale);
        const sGz = gzipSync(sRaw, { level: 9 });
        const sOutPath = path.join(shardDir, `${month}.lsmc.bin.gz`);
        fs.writeFileSync(sOutPath, sGz);
        verifyLossless(sOutPath, sBars, cfg.tickScale);
        shards.push({
          month,
          url: `/data/practice-v2/v2/nq/${cfg.id}/${month}.lsmc.bin.gz`,
          startTs: sBars[0].time,
          endTs: sBars[sBars.length - 1].time,
          barCount: sBars.length,
          rawBytes: sRaw.length,
          gzBytes: sGz.length,
          sha256: sha256Hex(sGz),
        });
      }
    }

    datasets[cfg.id] = {
      url: `/data/practice-v2/v2/nq/${cfg.id}.lsmc.bin.gz`,
      tickScale: cfg.tickScale,
      startTs: bars[0].time,
      endTs: bars[bars.length - 1].time,
      barCount: bars.length,
      rawBytes: rawBin.length,
      gzBytes: gzBin.length,
      sha256: sha256Hex(gzBin),
      ...(shards ? { shards } : {}),
    };

    summaryRows.push({
      dataset: cfg.id,
      bars: bars.length,
      shards: shards ? shards.length : 0,
      jsonBytes,
      lsmcRawBytes: rawBin.length,
      lsmcGzBytes: gzBin.length,
      ratio: `${((1 - gzBin.length / jsonBytes) * 100).toFixed(1)}% smaller`,
    });
  }

  const manifest = {
    version: 2,
    tickScale: 4,
    generatedAt: new Date().toISOString(),
    datasets,
  };
  fs.writeFileSync(
    'public/data/practice-v2/v2/manifest.json',
    JSON.stringify(manifest, null, 2) + '\n',
  );

  console.log('LSMC v2 encoding & lossless round-trip verification PASSED (0 tick/timestamp/volume mismatches).');
  console.table(summaryRows);
}

main();
