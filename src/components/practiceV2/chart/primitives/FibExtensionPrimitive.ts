import type {
  IPrimitivePaneRenderer,
  IPrimitivePaneView,
  ISeriesPrimitive,
  PrimitivePaneViewZOrder,
  SeriesAttachedParameter,
  Time,
} from 'lightweight-charts';
import type { CanvasRenderingTarget2D } from 'fancy-canvas';
import type { OhlcBar } from '../../../../types/practiceV2';
import { getDocumentFontFamily, resolveTimeX } from './primitiveUtils';

export type FibExtensionConfig =
  | {
      mode: 'ote';
      startTime: number;
      endTime: number;
      high: number;
      low: number;
      direction: 'bullish' | 'bearish';
      entry: number;
      stop: number;
      tp1: number;
      tp2: number;
      decimals: number;
      isDark: boolean;
      labels?: {
        entry?: string;
        stop?: string;
        tp1?: string;
        tp2?: string;
        oteZone?: string;
      };
    }
  | {
      mode: 'extension';
      startTime: number;
      endTime: number;
      high: number;
      low: number;
      decimals: number;
      isDark: boolean;
      labels?: {
        range?: string;
        midpoint?: string;
      };
    };

interface ComputedLine {
  x1: number;
  x2: number;
  y: number;
  color: string;
  dashed: boolean;
  width: number;
  label: string;
  pillBg?: string;
  pillText?: string;
}

interface ComputedBand {
  left: number;
  top: number;
  width: number;
  height: number;
  fill: string;
  stroke?: string;
  label?: string;
  labelColor?: string;
}

interface ComputedGeometry {
  bands: ComputedBand[];
  lines: ComputedLine[];
  anchors: Array<{ x: number; y: number; color: string }>;
}

class FibExtensionRenderer implements IPrimitivePaneRenderer {
  constructor(private readonly geom: ComputedGeometry) {}

  draw(target: CanvasRenderingTarget2D): void {
    target.useMediaCoordinateSpace(({ context, mediaSize }) => {
      const font = getDocumentFontFamily();

      for (const band of this.geom.bands) {
        const right = Math.min(mediaSize.width, band.left + band.width);
        const left = Math.max(0, band.left);
        if (right <= left || band.top > mediaSize.height || band.top + band.height < 0) {
          continue;
        }
        context.save();
        context.fillStyle = band.fill;
        context.fillRect(left, band.top, right - left, band.height);
        if (band.stroke) {
          context.strokeStyle = band.stroke;
          context.lineWidth = 1.25;
          context.strokeRect(left, band.top, right - left, band.height);
        }
        if (band.label) {
          context.font = `600 11px ${font}`;
          context.fillStyle = band.labelColor ?? band.stroke ?? '#086ac4';
          context.textBaseline = 'top';
          context.textAlign = 'left';
          context.fillText(band.label, left + 6, Math.max(4, band.top + 4));
        }
        context.restore();
      }

      for (const line of this.geom.lines) {
        if (line.y < -12 || line.y > mediaSize.height + 12) continue;
        const xStart = Math.max(0, line.x1);
        const xEnd = Math.min(mediaSize.width - 4, Math.max(xStart + 24, line.x2));

        context.save();
        context.strokeStyle = line.color;
        context.lineWidth = line.width;
        if (line.dashed) context.setLineDash([5, 4]);
        context.beginPath();
        context.moveTo(xStart, line.y);
        context.lineTo(xEnd, line.y);
        context.stroke();

        context.setLineDash([]);
        context.font = `600 11px ${font}`;
        const padX = 6;
        const tw = context.measureText(line.label).width + padX * 2;
        const pillX = Math.max(4, Math.min(mediaSize.width - tw - 4, xEnd - tw));
        const pillY = line.y - 9;

        context.fillStyle = line.pillBg ?? line.color;
        context.fillRect(pillX, pillY, tw, 18);
        context.fillStyle = line.pillText ?? '#ffffff';
        context.textBaseline = 'middle';
        context.textAlign = 'left';
        context.fillText(line.label, pillX + padX, line.y);
        context.restore();
      }

      for (const anchor of this.geom.anchors) {
        if (
          anchor.x < -8 ||
          anchor.x > mediaSize.width + 8 ||
          anchor.y < -8 ||
          anchor.y > mediaSize.height + 8
        ) {
          continue;
        }
        context.save();
        context.fillStyle = '#ffffff';
        context.strokeStyle = anchor.color;
        context.lineWidth = 2;
        context.beginPath();
        context.arc(anchor.x, anchor.y, 4.5, 0, Math.PI * 2);
        context.fill();
        context.stroke();
        context.restore();
      }
    });
  }
}

class FibExtensionPaneView implements IPrimitivePaneView {
  constructor(private readonly primitive: FibExtensionPrimitive) {}

  zOrder(): PrimitivePaneViewZOrder {
    return 'top';
  }

  renderer(): IPrimitivePaneRenderer {
    return new FibExtensionRenderer(this.primitive.computed);
  }
}

export class FibExtensionPrimitive implements ISeriesPrimitive<Time> {
  private attachedParam: SeriesAttachedParameter<Time> | null = null;
  private config: FibExtensionConfig | null = null;
  private bars: readonly OhlcBar[] = [];
  private readonly view = new FibExtensionPaneView(this);

  public computed: ComputedGeometry = { bands: [], lines: [], anchors: [] };

  attached(param: SeriesAttachedParameter<Time>): void {
    this.attachedParam = param;
    this.updateAllViews();
  }

  detached(): void {
    this.attachedParam = null;
  }

  setData(bars: readonly OhlcBar[], config: FibExtensionConfig | null): void {
    this.bars = bars;
    this.config = config;
    this.updateAllViews();
    this.attachedParam?.requestUpdate();
  }

  updateAllViews(): void {
    const param = this.attachedParam;
    const cfg = this.config;
    if (!param || !cfg || !this.bars.length) {
      this.computed = { bands: [], lines: [], anchors: [] };
      return;
    }

    const xStartRaw = resolveTimeX(param.chart, this.bars, cfg.startTime);
    const xEndAnchorRaw = resolveTimeX(param.chart, this.bars, cfg.endTime);
    const xLastBarRaw = resolveTimeX(
      param.chart,
      this.bars,
      this.bars[this.bars.length - 1].time,
    );
    if (xStartRaw === null || xEndAnchorRaw === null) {
      this.computed = { bands: [], lines: [], anchors: [] };
      return;
    }

    const xLeft = Math.min(xStartRaw, xEndAnchorRaw);
    const xRight = Math.max(xStartRaw, xEndAnchorRaw, xLastBarRaw ?? xEndAnchorRaw) + 40;
    const fmt = (n: number) => n.toFixed(cfg.decimals);

    const bands: ComputedBand[] = [];
    const lines: ComputedLine[] = [];
    const anchors: Array<{ x: number; y: number; color: string }> = [];

    const dark = cfg.isDark;
    const accent = dark ? '#55b7ff' : '#086ac4';
    const pass = dark ? '#28b891' : '#168767';
    const wrong = dark ? '#e56b73' : '#d4535b';
    const warn = dark ? '#ffc28c' : '#aa4e12';
    const muted = dark ? '#b7bfc9' : '#5c6769';
    const violet = dark ? '#d2b2ff' : '#64359a';

    if (cfg.mode === 'ote') {
      const range = cfg.high - cfg.low;
      if (range <= 0) {
        this.computed = { bands: [], lines: [], anchors: [] };
        return;
      }
      const levelPrice = (ratio: number) =>
        cfg.direction === 'bullish' ? cfg.high - range * ratio : cfg.low + range * ratio;

      // OTE 61.8% - 79% shaded zone
      const y618 = param.series.priceToCoordinate(levelPrice(0.618));
      const y79 = param.series.priceToCoordinate(levelPrice(0.79));
      if (y618 !== null && y79 !== null) {
        bands.push({
          left: xLeft,
          top: Math.min(y618, y79),
          width: Math.max(24, xRight - xLeft),
          height: Math.max(2, Math.abs(y79 - y618)),
          fill: dark ? 'rgba(85, 183, 255, 0.12)' : 'rgba(8, 106, 196, 0.10)',
          stroke: dark ? 'rgba(85, 183, 255, 0.35)' : 'rgba(8, 106, 196, 0.30)',
          label: cfg.labels?.oteZone ?? 'OTE 61.8%–79%',
          labelColor: accent,
        });
      }

      const ratios: Array<{ r: number; label: string; color: string; dashed: boolean }> = [
        { r: 0, label: '0% Swing', color: muted, dashed: true },
        { r: 0.5, label: '50% EQ', color: muted, dashed: true },
        { r: 0.618, label: '61.8%', color: accent, dashed: true },
        { r: 0.705, label: '70.5% OTE', color: accent, dashed: false },
        { r: 0.79, label: '79%', color: accent, dashed: true },
        { r: 1, label: '100% Swing', color: muted, dashed: true },
      ];

      for (const item of ratios) {
        const p = levelPrice(item.r);
        const y = param.series.priceToCoordinate(p);
        if (y === null) continue;
        lines.push({
          x1: xLeft,
          x2: xRight,
          y,
          color: item.color,
          dashed: item.dashed,
          width: item.r === 0.705 ? 1.5 : 1,
          label: `${item.label} · ${fmt(p)}`,
          pillBg: dark ? '#253b56' : '#e7efff',
          pillText: dark ? '#eceef2' : '#253033',
        });
      }

      const tradeLevels: Array<{ price: number; label: string; color: string }> = [
        { price: cfg.entry, label: `${cfg.labels?.entry ?? 'Entry'} · ${fmt(cfg.entry)}`, color: accent },
        { price: cfg.stop, label: `${cfg.labels?.stop ?? 'Stop'} · ${fmt(cfg.stop)}`, color: wrong },
        { price: cfg.tp1, label: `${cfg.labels?.tp1 ?? 'TP1 (-0.27)'} · ${fmt(cfg.tp1)}`, color: pass },
        { price: cfg.tp2, label: `${cfg.labels?.tp2 ?? 'TP2 (-0.62)'} · ${fmt(cfg.tp2)}`, color: pass },
      ];

      for (const lvl of tradeLevels) {
        const y = param.series.priceToCoordinate(lvl.price);
        if (y === null) continue;
        lines.push({
          x1: xLeft,
          x2: xRight,
          y,
          color: lvl.color,
          dashed: false,
          width: 1.75,
          label: lvl.label,
          pillBg: lvl.color,
          pillText: '#ffffff',
        });
      }

      const yHigh = param.series.priceToCoordinate(cfg.high);
      const yLow = param.series.priceToCoordinate(cfg.low);
      if (yHigh !== null) {
        anchors.push({
          x: cfg.direction === 'bullish' ? xEndAnchorRaw : xStartRaw,
          y: yHigh,
          color: accent,
        });
      }
      if (yLow !== null) {
        anchors.push({
          x: cfg.direction === 'bullish' ? xStartRaw : xEndAnchorRaw,
          y: yLow,
          color: accent,
        });
      }
    } else {
      const range = cfg.high - cfg.low;
      if (range <= 0) {
        this.computed = { bands: [], lines: [], anchors: [] };
        return;
      }
      const mid = (cfg.high + cfg.low) / 2;
      const yHigh = param.series.priceToCoordinate(cfg.high);
      const yLow = param.series.priceToCoordinate(cfg.low);
      const yMid = param.series.priceToCoordinate(mid);

      if (yHigh !== null && yLow !== null) {
        bands.push({
          left: xLeft,
          top: Math.min(yHigh, yLow),
          width: Math.max(24, xRight - xLeft),
          height: Math.max(3, Math.abs(yLow - yHigh)),
          fill: dark ? 'rgba(210, 178, 255, 0.12)' : 'rgba(100, 53, 154, 0.10)',
          stroke: violet,
          label: `${cfg.labels?.range ?? 'Ref Range'} (${fmt(cfg.low)}–${fmt(cfg.high)})`,
          labelColor: violet,
        });
      }

      if (yMid !== null) {
        lines.push({
          x1: xLeft,
          x2: xRight,
          y: yMid,
          color: violet,
          dashed: true,
          width: 1.25,
          label: `${cfg.labels?.midpoint ?? '50% Mid'} · ${fmt(mid)}`,
          pillBg: dark ? '#42304e' : '#f0e6fa',
          pillText: dark ? '#eceef2' : '#253033',
        });
      }

      for (const mult of [1.5, 2.0, 2.5]) {
        const up = cfg.high + range * mult;
        const down = cfg.low - range * mult;
        const yUp = param.series.priceToCoordinate(up);
        if (yUp !== null) {
          lines.push({
            x1: xLeft,
            x2: xRight,
            y: yUp,
            color: warn,
            dashed: mult !== 2.0,
            width: mult === 2.0 ? 1.5 : 1.15,
            label: `+${mult.toFixed(1)}× · ${fmt(up)}`,
            pillBg: warn,
            pillText: '#ffffff',
          });
        }
        if (down > 0) {
          const yDown = param.series.priceToCoordinate(down);
          if (yDown !== null) {
            lines.push({
              x1: xLeft,
              x2: xRight,
              y: yDown,
              color: accent,
              dashed: mult !== 2.0,
              width: mult === 2.0 ? 1.5 : 1.15,
              label: `-${mult.toFixed(1)}× · ${fmt(down)}`,
              pillBg: accent,
              pillText: '#ffffff',
            });
          }
        }
      }

      if (yHigh !== null) anchors.push({ x: xLeft, y: yHigh, color: violet });
      if (yLow !== null) anchors.push({ x: Math.max(xLeft, xEndAnchorRaw), y: yLow, color: violet });
    }

    this.computed = { bands, lines, anchors };
  }

  paneViews(): readonly IPrimitivePaneView[] {
    return [this.view];
  }
}
