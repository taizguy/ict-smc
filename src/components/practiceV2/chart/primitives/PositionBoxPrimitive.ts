import type {
  IChartApiBase,
  IPrimitivePaneRenderer,
  IPrimitivePaneView,
  ISeriesApi,
  ISeriesPrimitive,
  SeriesAttachedParameter,
  Time,
} from 'lightweight-charts';
import type { OhlcBar } from '../../../../types/practiceV2';
import { getDocumentFontFamily, resolveTimeX } from './primitiveUtils';

export interface PositionBoxConfig {
  startTime: number;
  endTime: number;
  entry: number;
  stop: number;
  target: number;
  direction: 'long' | 'short';
  isDark?: boolean;
  entryLabel?: string;
  stopLabel?: string;
  targetLabel?: string;
  exitMarker?: {
    time: number;
    price: number;
    label: string;
    tone: 'win' | 'loss' | 'be';
  };
}

interface PillSpec {
  key: 'target' | 'entry' | 'stop';
  rawY: number;
  y: number;
  text: string;
  bg: string;
  fg: string;
  border: string;
}

class PositionBoxRenderer implements IPrimitivePaneRenderer {
  constructor(
    private readonly bars: readonly OhlcBar[],
    private readonly config: PositionBoxConfig | null,
    private readonly chart: IChartApiBase<Time> | null,
    private readonly series: ISeriesApi<'Candlestick'> | null
  ) {}

  draw(target: Parameters<IPrimitivePaneRenderer['draw']>[0]): void {
    const cfg = this.config;
    const chart = this.chart;
    const series = this.series;
    if (!cfg || !chart || !series || this.bars.length === 0) return;

    const yEntry = series.priceToCoordinate(cfg.entry);
    const yStop = series.priceToCoordinate(cfg.stop);
    const yTarget = series.priceToCoordinate(cfg.target);
    if (yEntry === null || yStop === null || yTarget === null) return;

    const x1Raw = resolveTimeX(chart, this.bars, cfg.startTime);
    const x2Raw = resolveTimeX(chart, this.bars, cfg.endTime);
    if (x1Raw === null && x2Raw === null) return;

    const font = getDocumentFontFamily();

    target.useMediaCoordinateSpace(({ context, mediaSize }) => {
      const chartWidth = Math.max(0, mediaSize.width - 84);
      const left = Math.max(0, Math.min(chartWidth - 28, x1Raw ?? 0));
      const rightEdge = x2Raw !== null ? Math.min(chartWidth - 4, x2Raw) : chartWidth - 4;
      const right = Math.max(left + 44, Math.min(chartWidth - 4, rightEdge));
      const boxW = right - left;
      if (boxW <= 4) return;

      const isDark = cfg.isDark ?? false;

      context.save();

      // Target zone (Entry -> Target)
      const tTop = Math.min(yEntry, yTarget);
      const tH = Math.max(3, Math.abs(yTarget - yEntry));
      context.fillStyle = isDark ? 'rgba(16, 185, 129, 0.17)' : 'rgba(16, 185, 129, 0.13)';
      context.fillRect(left, tTop, boxW, tH);
      context.strokeStyle = isDark ? 'rgba(52, 211, 153, 0.58)' : 'rgba(5, 150, 105, 0.48)';
      context.lineWidth = 1;
      context.strokeRect(left, tTop, boxW, tH);

      // Stop zone (Entry -> Stop)
      const sTop = Math.min(yEntry, yStop);
      const sH = Math.max(3, Math.abs(yStop - yEntry));
      context.fillStyle = isDark ? 'rgba(244, 63, 94, 0.16)' : 'rgba(244, 63, 94, 0.12)';
      context.fillRect(left, sTop, boxW, sH);
      context.strokeStyle = isDark ? 'rgba(251, 113, 133, 0.55)' : 'rgba(225, 29, 72, 0.45)';
      context.strokeRect(left, sTop, boxW, sH);

      // Solid Entry divider line
      context.beginPath();
      context.moveTo(left, yEntry);
      context.lineTo(right, yEntry);
      context.strokeStyle = isDark ? 'rgba(226, 232, 240, 0.9)' : 'rgba(15, 23, 42, 0.8)';
      context.lineWidth = 1.5;
      context.stroke();

      const risk = Math.abs(cfg.entry - cfg.stop);
      const reward = Math.abs(cfg.target - cfg.entry);
      const rr = risk > 0 ? reward / risk : 0;

      const targetText = cfg.targetLabel !== undefined ? cfg.targetLabel : `TP (+${rr.toFixed(1)}R)`;
      const entryText = cfg.entryLabel !== undefined ? cfg.entryLabel : `Entry ${cfg.entry.toFixed(2)}`;
      const stopText = cfg.stopLabel !== undefined ? cfg.stopLabel : `SL (-1.0R)`;

      const candidates: PillSpec[] = [];
      if (targetText) {
        candidates.push({
          key: 'target',
          rawY: yTarget,
          y: yTarget,
          text: targetText,
          bg: isDark ? 'rgba(6, 78, 59, 0.94)' : 'rgba(236, 253, 245, 0.97)',
          fg: isDark ? '#6ee7b7' : '#047857',
          border: isDark ? 'rgba(52, 211, 153, 0.7)' : 'rgba(5, 150, 105, 0.55)',
        });
      }
      if (entryText) {
        candidates.push({
          key: 'entry',
          rawY: yEntry,
          y: yEntry,
          text: entryText,
          bg: isDark ? 'rgba(30, 41, 59, 0.95)' : 'rgba(248, 250, 252, 0.98)',
          fg: isDark ? '#f8fafc' : '#0f172a',
          border: isDark ? 'rgba(148, 163, 184, 0.6)' : 'rgba(71, 85, 105, 0.5)',
        });
      }
      if (stopText) {
        candidates.push({
          key: 'stop',
          rawY: yStop,
          y: yStop,
          text: stopText,
          bg: isDark ? 'rgba(136, 19, 55, 0.94)' : 'rgba(255, 241, 242, 0.97)',
          fg: isDark ? '#fda4af' : '#be123c',
          border: isDark ? 'rgba(251, 113, 133, 0.7)' : 'rgba(225, 29, 72, 0.55)',
        });
      }

      // Vertical de-collision (enforce >= 20px between pills)
      candidates.sort((a, b) => a.rawY - b.rawY);
      const minGap = 20;
      const minY = 14;
      const maxY = Math.max(minY + 40, mediaSize.height - 14);
      for (let i = 0; i < candidates.length; i++) {
        candidates[i].y = Math.max(minY, Math.min(maxY, candidates[i].rawY));
        if (i > 0 && candidates[i].y - candidates[i - 1].y < minGap) {
          candidates[i].y = candidates[i - 1].y + minGap;
        }
      }
      for (let i = candidates.length - 1; i >= 0; i--) {
        if (candidates[i].y > maxY) {
          candidates[i].y = maxY;
        }
        if (i > 0 && candidates[i].y - candidates[i - 1].y < minGap) {
          candidates[i - 1].y = candidates[i].y - minGap;
        }
      }

      context.font = `700 10px ${font}`;
      context.textBaseline = 'middle';

      for (const pill of candidates) {
        const padX = 6;
        const w = context.measureText(pill.text).width + padX * 2;
        const h = 17;
        // Anchor pills cleanly right-aligned inside the box's right edge (never covering entry candles on left)
        const px = Math.min(chartWidth - w - 4, Math.max(4, right + 6 + w <= chartWidth ? right + 6 : right - w - 4));
        const py = pill.y - h / 2;

        context.fillStyle = pill.bg;
        context.beginPath();
        context.roundRect(px, py, w, h, 4);
        context.fill();
        context.strokeStyle = pill.border;
        context.lineWidth = 1;
        context.stroke();

        context.fillStyle = pill.fg;
        context.textAlign = 'left';
        context.fillText(pill.text, px + padX, pill.y + 0.5);
      }

      // Clean exit outcome marker offset away from candles
      if (cfg.exitMarker) {
        const ex = resolveTimeX(chart, this.bars, cfg.exitMarker.time);
        const ey = series.priceToCoordinate(cfg.exitMarker.price);
        if (ex !== null && ey !== null && ex >= 0 && ex <= chartWidth) {
          const tone = cfg.exitMarker.tone;
          const dotColor =
            tone === 'win'
              ? isDark
                ? '#10b981'
                : '#059669'
              : tone === 'be'
                ? isDark
                  ? '#fbbf24'
                  : '#d97706'
                : isDark
                  ? '#f43f5e'
                  : '#e11d48';
          const bg =
            tone === 'win'
              ? isDark
                ? 'rgba(6, 78, 59, 0.95)'
                : 'rgba(236, 253, 245, 0.98)'
              : tone === 'be'
                ? isDark
                  ? 'rgba(69, 26, 3, 0.95)'
                  : 'rgba(254, 243, 199, 0.98)'
                : isDark
                  ? 'rgba(136, 19, 55, 0.95)'
                  : 'rgba(255, 241, 242, 0.98)';
          const fg =
            tone === 'win'
              ? isDark
                ? '#6ee7b7'
                : '#047857'
              : tone === 'be'
                ? isDark
                  ? '#fde68a'
                  : '#92400e'
                : isDark
                  ? '#fda4af'
                  : '#be123c';

          context.beginPath();
          context.arc(ex, ey, 4.5, 0, Math.PI * 2);
          context.fillStyle = dotColor;
          context.fill();
          context.strokeStyle = isDark ? '#0f172a' : '#ffffff';
          context.lineWidth = 1.5;
          context.stroke();

          const offsetY = tone === 'win' ? (cfg.direction === 'long' ? -18 : 18) : (cfg.direction === 'long' ? 18 : -18);
          const padX = 6;
          const w = context.measureText(cfg.exitMarker.label).width + padX * 2;
          const h = 17;
          const px = Math.max(6, Math.min(chartWidth - w - 6, ex - w / 2));
          const py = Math.max(8, Math.min(mediaSize.height - h - 8, ey + offsetY - h / 2));

          context.fillStyle = bg;
          context.beginPath();
          context.roundRect(px, py, w, h, 4);
          context.fill();
          context.strokeStyle = dotColor;
          context.lineWidth = 1;
          context.stroke();

          context.fillStyle = fg;
          context.textAlign = 'left';
          context.fillText(cfg.exitMarker.label, px + padX, py + h / 2 + 0.5);
        }
      }

      context.restore();
    });
  }
}

class PositionBoxPaneView implements IPrimitivePaneView {
  private rendererImpl: PositionBoxRenderer;

  constructor(
    bars: readonly OhlcBar[],
    config: PositionBoxConfig | null,
    chart: IChartApiBase<Time> | null,
    series: ISeriesApi<'Candlestick'> | null
  ) {
    this.rendererImpl = new PositionBoxRenderer(bars, config, chart, series);
  }

  update(
    bars: readonly OhlcBar[],
    config: PositionBoxConfig | null,
    chart: IChartApiBase<Time> | null,
    series: ISeriesApi<'Candlestick'> | null
  ): void {
    this.rendererImpl = new PositionBoxRenderer(bars, config, chart, series);
  }

  zOrder(): 'bottom' {
    return 'bottom';
  }

  renderer(): IPrimitivePaneRenderer {
    return this.rendererImpl;
  }
}

export class PositionBoxPrimitive implements ISeriesPrimitive<Time> {
  private bars: readonly OhlcBar[] = [];
  private config: PositionBoxConfig | null = null;
  private chart: IChartApiBase<Time> | null = null;
  private series: ISeriesApi<'Candlestick'> | null = null;
  private requestUpdate?: () => void;
  private readonly paneView: PositionBoxPaneView;

  constructor() {
    this.paneView = new PositionBoxPaneView(this.bars, this.config, this.chart, this.series);
  }

  attached(param: SeriesAttachedParameter<Time>): void {
    this.chart = param.chart;
    this.series = param.series as ISeriesApi<'Candlestick'>;
    this.requestUpdate = param.requestUpdate;
    this.paneView.update(this.bars, this.config, this.chart, this.series);
  }

  detached(): void {
    this.chart = null;
    this.series = null;
    this.requestUpdate = undefined;
  }

  setData(bars: readonly OhlcBar[], config: PositionBoxConfig | null): void {
    this.bars = bars;
    this.config = config;
    this.paneView.update(this.bars, this.config, this.chart, this.series);
    this.requestUpdate?.();
  }

  updateAllViews(): void {
    this.paneView.update(this.bars, this.config, this.chart, this.series);
  }

  paneViews(): readonly IPrimitivePaneView[] {
    return [this.paneView];
  }
}
