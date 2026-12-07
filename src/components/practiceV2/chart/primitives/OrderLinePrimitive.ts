import type {
  IPrimitivePaneRenderer,
  IPrimitivePaneView,
  ISeriesPrimitive,
  PrimitivePaneViewZOrder,
  SeriesAttachedParameter,
  Time,
} from 'lightweight-charts';
import type { CanvasRenderingTarget2D } from 'fancy-canvas';
import { getDocumentFontFamily } from './primitiveUtils';

export interface OrderLineConfig {
  direction: 'LONG' | 'SHORT';
  entry: number;
  stop: number;
  tp1: number;
  tp2?: number | null;
  status: 'draft' | 'pending' | 'open' | 'closed';
  isBreakeven?: boolean;
  partialTaken?: boolean;
  decimals?: number;
  isDark: boolean;
  labels?: {
    entry?: string;
    stop?: string;
    tp1?: string;
    tp2?: string;
  };
}

interface LineRow {
  y: number;
  color: string;
  dashed: boolean;
  width: number;
  label: string;
  pillBg: string;
  pillText: string;
}

interface BandRow {
  top: number;
  height: number;
  fill: string;
}

class OrderLineRenderer implements IPrimitivePaneRenderer {
  constructor(
    private readonly bands: BandRow[],
    private readonly lines: LineRow[],
  ) {}

  draw(target: CanvasRenderingTarget2D): void {
    target.useMediaCoordinateSpace(({ context, mediaSize }) => {
      const font = getDocumentFontFamily();
      const chartWidth = Math.max(80, mediaSize.width - 64);

      for (const band of this.bands) {
        if (band.top + band.height < 0 || band.top > mediaSize.height) continue;
        context.save();
        context.fillStyle = band.fill;
        context.fillRect(0, band.top, chartWidth, band.height);
        context.restore();
      }

      for (const line of this.lines) {
        if (line.y < -14 || line.y > mediaSize.height + 14) continue;
        context.save();
        context.strokeStyle = line.color;
        context.lineWidth = line.width;
        if (line.dashed) context.setLineDash([6, 4]);
        context.beginPath();
        context.moveTo(0, line.y);
        context.lineTo(chartWidth, line.y);
        context.stroke();

        context.setLineDash([]);
        context.font = `600 11px ${font}`;
        const padX = 7;
        const tw = context.measureText(line.label).width + padX * 2;
        const pillX = Math.max(8, chartWidth - tw - 8);
        const pillY = line.y - 9;

        context.fillStyle = line.pillBg;
        context.fillRect(pillX, pillY, tw, 18);
        context.fillStyle = line.pillText;
        context.textBaseline = 'middle';
        context.textAlign = 'left';
        context.fillText(line.label, pillX + padX, line.y);
        context.restore();
      }
    });
  }
}

class OrderLinePaneView implements IPrimitivePaneView {
  constructor(private readonly primitive: OrderLinePrimitive) {}

  zOrder(): PrimitivePaneViewZOrder {
    return 'top';
  }

  renderer(): IPrimitivePaneRenderer {
    return new OrderLineRenderer(this.primitive.computedBands, this.primitive.computedLines);
  }
}

export class OrderLinePrimitive implements ISeriesPrimitive<Time> {
  private attachedParam: SeriesAttachedParameter<Time> | null = null;
  private config: OrderLineConfig | null = null;
  private readonly view = new OrderLinePaneView(this);

  public computedBands: BandRow[] = [];
  public computedLines: LineRow[] = [];

  attached(param: SeriesAttachedParameter<Time>): void {
    this.attachedParam = param;
    this.updateAllViews();
  }

  detached(): void {
    this.attachedParam = null;
  }

  setData(config: OrderLineConfig | null): void {
    this.config = config;
    this.updateAllViews();
    this.attachedParam?.requestUpdate();
  }

  updateAllViews(): void {
    const param = this.attachedParam;
    const cfg = this.config;
    if (!param || !cfg || !Number.isFinite(cfg.entry) || !Number.isFinite(cfg.stop)) {
      this.computedBands = [];
      this.computedLines = [];
      return;
    }

    const decimals = cfg.decimals ?? 2;
    const fmt = (v: number) => v.toFixed(decimals);
    const riskPts = Math.abs(cfg.entry - cfg.stop);
    const dirSign = cfg.direction === 'LONG' ? 1 : -1;
    const rOf = (price: number) =>
      riskPts > 0 ? ((price - cfg.entry) * dirSign) / riskPts : 0;

    const dark = cfg.isDark;
    const accent = dark ? '#55b7ff' : '#086ac4';
    const pass = dark ? '#28b891' : '#168767';
    const wrong = dark ? '#e56b73' : '#d4535b';
    const warn = dark ? '#ffc28c' : '#aa4e12';

    const yEntry = param.series.priceToCoordinate(cfg.entry);
    const yStop = param.series.priceToCoordinate(cfg.stop);
    const yTp1 = Number.isFinite(cfg.tp1) ? param.series.priceToCoordinate(cfg.tp1) : null;
    const yTp2 =
      cfg.tp2 != null && Number.isFinite(cfg.tp2)
        ? param.series.priceToCoordinate(cfg.tp2)
        : null;

    const bands: BandRow[] = [];
    if (yEntry !== null && yStop !== null && !cfg.isBreakeven) {
      bands.push({
        top: Math.min(yEntry, yStop),
        height: Math.max(2, Math.abs(yStop - yEntry)),
        fill: dark ? 'rgba(229, 107, 115, 0.10)' : 'rgba(212, 83, 91, 0.08)',
      });
    }
    if (yEntry !== null && yTp1 !== null) {
      bands.push({
        top: Math.min(yEntry, yTp1),
        height: Math.max(2, Math.abs(yTp1 - yEntry)),
        fill: dark ? 'rgba(40, 184, 145, 0.09)' : 'rgba(22, 135, 103, 0.08)',
      });
    }

    const lines: LineRow[] = [];
    const dashed = cfg.status === 'draft' || cfg.status === 'pending';

    if (yEntry !== null) {
      const prefix =
        cfg.labels?.entry ??
        (cfg.status === 'pending'
          ? 'Limit Entry'
          : cfg.status === 'draft'
            ? 'Draft Entry'
            : 'Entry');
      lines.push({
        y: yEntry,
        color: accent,
        dashed,
        width: 1.75,
        label: `${prefix} · ${fmt(cfg.entry)}`,
        pillBg: accent,
        pillText: '#ffffff',
      });
    }

    if (yStop !== null) {
      const stopTag = cfg.isBreakeven
        ? `${cfg.labels?.stop ?? 'SL'} (BE 0.0R)`
        : `${cfg.labels?.stop ?? 'SL'} (-1.0R)`;
      lines.push({
        y: yStop,
        color: cfg.isBreakeven ? warn : wrong,
        dashed,
        width: 1.6,
        label: `${stopTag} · ${fmt(cfg.stop)}`,
        pillBg: cfg.isBreakeven ? warn : wrong,
        pillText: '#ffffff',
      });
    }

    if (yTp1 !== null) {
      const r1 = rOf(cfg.tp1);
      lines.push({
        y: yTp1,
        color: pass,
        dashed,
        width: 1.6,
        label: `${cfg.labels?.tp1 ?? 'TP1'} (${r1 >= 0 ? '+' : ''}${r1.toFixed(1)}R) · ${fmt(cfg.tp1)}`,
        pillBg: pass,
        pillText: '#ffffff',
      });
    }

    if (yTp2 !== null && cfg.tp2 != null) {
      const r2 = rOf(cfg.tp2);
      lines.push({
        y: yTp2,
        color: pass,
        dashed: true,
        width: 1.3,
        label: `${cfg.labels?.tp2 ?? 'TP2'} (${r2 >= 0 ? '+' : ''}${r2.toFixed(1)}R) · ${fmt(cfg.tp2)}`,
        pillBg: dark ? '#1c3a31' : '#dbf3e9',
        pillText: dark ? '#28b891' : '#168767',
      });
    }

    this.computedBands = bands;
    this.computedLines = lines;
  }

  paneViews(): readonly IPrimitivePaneView[] {
    return [this.view];
  }
}
