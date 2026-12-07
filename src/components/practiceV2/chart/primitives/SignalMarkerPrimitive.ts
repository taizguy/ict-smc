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

export interface SignalOverlayConfig {
  activePhase?: 1 | 2 | 3 | 4 | 'all';
  liquidity?: { startTime: number; endTime: number; price: number; label: string; isHigh?: boolean };
  sweep?: { time: number; price: number; label: string; isHigh?: boolean };
  trigger?: { startTime: number; endTime: number; price: number; label: string; isBullish?: boolean };
  arrayZone?: {
    startTime: number;
    endTime: number;
    topPrice: number;
    bottomPrice: number;
    label: string;
    isBullish?: boolean;
  };
  entry?: { time: number; price: number; label: string };
  exit?: { time: number; price: number; label: string; isWin: boolean };
  isDark: boolean;
}

class SignalMarkerRenderer implements IPrimitivePaneRenderer {
  constructor(
    private readonly bars: readonly OhlcBar[],
    private readonly config: SignalOverlayConfig | null,
    private readonly chart: IChartApiBase<Time> | null,
    private readonly series: ISeriesApi<'Candlestick'> | null
  ) {}

  draw(target: Parameters<IPrimitivePaneRenderer['draw']>[0]): void {
    const cfg = this.config;
    const chart = this.chart;
    const series = this.series;
    if (!cfg || !chart || !series || this.bars.length === 0) return;

    const font = getDocumentFontFamily();

    target.useMediaCoordinateSpace(({ context, mediaSize }) => {
      const chartWidth = Math.max(0, mediaSize.width - 84);
      const dark = cfg.isDark;
      const active = cfg.activePhase ?? 'all';

      const phaseAlpha = (phase: 1 | 2 | 3 | 4): number => {
        if (active === 'all' || active === phase) return 1;
        return 0.34;
      };

      const drawBadge = (
        text: string,
        x: number,
        y: number,
        bg: string,
        fg: string,
        border: string,
        align: 'left' | 'center' | 'right' = 'left'
      ) => {
        if (!Number.isFinite(x) || !Number.isFinite(y)) return;
        context.font = `700 10px ${font}`;
        const padX = 6;
        const w = context.measureText(text).width + padX * 2;
        const h = 18;
        let rx = x;
        if (align === 'center') rx = x - w / 2;
        if (align === 'right') rx = x - w;
        rx = Math.max(6, Math.min(chartWidth - w - 6, rx));
        const ry = Math.max(6, Math.min(mediaSize.height - h - 6, y - h / 2));

        context.fillStyle = bg;
        context.beginPath();
        context.roundRect(rx, ry, w, h, 4);
        context.fill();
        context.strokeStyle = border;
        context.lineWidth = 1;
        context.stroke();

        context.fillStyle = fg;
        context.textAlign = 'left';
        context.textBaseline = 'middle';
        context.fillText(text, rx + padX, ry + h / 2 + 0.5);
      };

      context.save();

      // Phase 4: Sky Entry Zone (FVG / Breaker / OTE)
      if (cfg.arrayZone) {
        context.globalAlpha = phaseAlpha(4);
        const x1 = resolveTimeX(chart, this.bars, cfg.arrayZone.startTime);
        const x2 = resolveTimeX(chart, this.bars, cfg.arrayZone.endTime);
        const yTop = series.priceToCoordinate(cfg.arrayZone.topPrice);
        const yBot = series.priceToCoordinate(cfg.arrayZone.bottomPrice);
        if (x1 !== null && yTop !== null && yBot !== null) {
          const left = Math.max(0, x1);
          const right = Math.min(chartWidth - 6, Math.max(left + 36, x2 ?? left + 80));
          const top = Math.min(yTop, yBot);
          const h = Math.max(4, Math.abs(yBot - yTop));

          context.fillStyle = dark ? 'rgba(14, 165, 233, 0.16)' : 'rgba(2, 132, 199, 0.12)';
          context.fillRect(left, top, right - left, h);
          context.strokeStyle = dark ? 'rgba(56, 189, 248, 0.72)' : 'rgba(2, 132, 199, 0.65)';
          context.lineWidth = 1;
          context.strokeRect(left, top, right - left, h);

          // Dashed 50% CE midline
          const midY = top + h / 2;
          context.beginPath();
          context.setLineDash([3, 3]);
          context.moveTo(left, midY);
          context.lineTo(right, midY);
          context.strokeStyle = dark ? 'rgba(125, 211, 252, 0.6)' : 'rgba(2, 132, 199, 0.45)';
          context.stroke();
          context.setLineDash([]);

          // Outer edge placement so badge stays clear of MSS and candles
          const badgeY = cfg.arrayZone.isBullish !== false ? top + h + 13 : top - 13;
          drawBadge(
            cfg.arrayZone.label,
            left,
            badgeY,
            dark ? 'rgba(12, 74, 110, 0.95)' : 'rgba(224, 242, 254, 0.98)',
            dark ? '#7dd3fc' : '#0369a1',
            dark ? 'rgba(56, 189, 248, 0.75)' : 'rgba(2, 132, 199, 0.6)',
            'left'
          );
        }
      }

      // Phase 1: Amber Liquidity Pool (BSL / SSL)
      if (cfg.liquidity) {
        context.globalAlpha = phaseAlpha(1);
        const x1 = resolveTimeX(chart, this.bars, cfg.liquidity.startTime);
        const x2 = resolveTimeX(chart, this.bars, cfg.liquidity.endTime);
        const y = series.priceToCoordinate(cfg.liquidity.price);
        if (y !== null) {
          const left = Math.max(0, x1 ?? 0);
          const right = Math.min(chartWidth - 6, Math.max(left + 44, x2 ?? chartWidth));
          context.beginPath();
          context.setLineDash([5, 4]);
          context.moveTo(left, y);
          context.lineTo(right, y);
          context.strokeStyle = dark ? 'rgba(251, 191, 36, 0.92)' : 'rgba(217, 119, 6, 0.88)';
          context.lineWidth = 1.6;
          context.stroke();
          context.setLineDash([]);

          // Place cleanly on the left anchor outside price action
          const isHighPool = cfg.liquidity.isHigh ?? (cfg.sweep?.isHigh ?? false);
          const badgeY = isHighPool ? y - 14 : y + 14;
          drawBadge(
            cfg.liquidity.label,
            left,
            badgeY,
            dark ? 'rgba(69, 26, 3, 0.94)' : 'rgba(254, 243, 199, 0.98)',
            dark ? '#fde68a' : '#92400e',
            dark ? 'rgba(251, 191, 36, 0.7)' : 'rgba(217, 119, 6, 0.6)',
            'left'
          );
        }
      }

      // Phase 3: Violet MSS / CISD Break
      if (cfg.trigger) {
        context.globalAlpha = phaseAlpha(3);
        const x1 = resolveTimeX(chart, this.bars, cfg.trigger.startTime);
        const x2 = resolveTimeX(chart, this.bars, cfg.trigger.endTime);
        const y = series.priceToCoordinate(cfg.trigger.price);
        if (x1 !== null && y !== null) {
          const left = Math.max(0, x1);
          const right = Math.min(chartWidth - 6, Math.max(left + 32, x2 ?? left + 56));
          context.beginPath();
          context.moveTo(left, y);
          context.lineTo(right, y);
          context.strokeStyle = dark ? '#a78bfa' : '#7c3aed';
          context.lineWidth = 2;
          context.stroke();

          context.beginPath();
          context.arc(right, y, 3.8, 0, Math.PI * 2);
          context.fillStyle = dark ? '#c4b5fd' : '#6d28d9';
          context.fill();

          // Always place on opposite side of break from the Entry Zone below/above
          const bullishBreak = cfg.trigger.isBullish ?? !(cfg.sweep?.isHigh ?? false);
          const badgeY = bullishBreak ? y - 14 : y + 14;
          drawBadge(
            cfg.trigger.label,
            left,
            badgeY,
            dark ? 'rgba(46, 16, 101, 0.95)' : 'rgba(237, 233, 254, 0.98)',
            dark ? '#ddd6fe' : '#5b21b6',
            dark ? 'rgba(167, 139, 250, 0.75)' : 'rgba(109, 40, 217, 0.55)',
            'left'
          );
        }
      }

      // Phase 2: Rose Liquidity Sweep Spotlight
      if (cfg.sweep) {
        context.globalAlpha = phaseAlpha(2);
        const x = resolveTimeX(chart, this.bars, cfg.sweep.time);
        const y = series.priceToCoordinate(cfg.sweep.price);
        if (x !== null && y !== null && x >= 0 && x <= chartWidth) {
          // Subtle spotlight band on the sweep bar
          const colFill = dark ? 'rgba(244, 63, 94, 0.10)' : 'rgba(225, 29, 72, 0.08)';
          context.fillStyle = colFill;
          context.fillRect(Math.max(0, x - 7), 0, 14, mediaSize.height);

          const isHigh = cfg.sweep.isHigh ?? true;
          const pillY = isHigh ? Math.max(16, y - 26) : Math.min(mediaSize.height - 16, y + 26);

          // Stem connector from wick tip to whitespace pill
          context.beginPath();
          context.moveTo(x, y);
          context.lineTo(x, pillY);
          context.strokeStyle = dark ? 'rgba(251, 113, 133, 0.75)' : 'rgba(225, 29, 72, 0.65)';
          context.lineWidth = 1.25;
          context.stroke();

          context.beginPath();
          context.arc(x, y, 4.5, 0, Math.PI * 2);
          context.fillStyle = dark ? '#fb7185' : '#e11d48';
          context.fill();
          context.strokeStyle = dark ? '#0f172a' : '#ffffff';
          context.lineWidth = 1.5;
          context.stroke();

          drawBadge(
            cfg.sweep.label,
            x,
            pillY,
            dark ? 'rgba(136, 19, 55, 0.96)' : 'rgba(255, 241, 242, 0.98)',
            dark ? '#fda4af' : '#be123c',
            dark ? 'rgba(251, 113, 133, 0.8)' : 'rgba(225, 29, 72, 0.65)',
            'center'
          );
        }
      }

      // Optional Entry & Exit pins only when caller explicitly supplies them without PositionBox
      context.globalAlpha = 1;
      if (cfg.entry) {
        const x = resolveTimeX(chart, this.bars, cfg.entry.time);
        const y = series.priceToCoordinate(cfg.entry.price);
        if (x !== null && y !== null && x >= 0 && x <= chartWidth) {
          context.beginPath();
          context.arc(x, y, 4, 0, Math.PI * 2);
          context.fillStyle = dark ? '#34d399' : '#059669';
          context.fill();
          drawBadge(
            cfg.entry.label,
            x,
            y - 16,
            dark ? 'rgba(6, 78, 59, 0.94)' : 'rgba(236, 253, 245, 0.96)',
            dark ? '#6ee7b7' : '#047857',
            dark ? 'rgba(52, 211, 153, 0.7)' : 'rgba(5, 150, 105, 0.5)',
            'center'
          );
        }
      }

      if (cfg.exit) {
        const x = resolveTimeX(chart, this.bars, cfg.exit.time);
        const y = series.priceToCoordinate(cfg.exit.price);
        if (x !== null && y !== null && x >= 0 && x <= chartWidth) {
          const win = cfg.exit.isWin;
          context.beginPath();
          context.arc(x, y, 4, 0, Math.PI * 2);
          context.fillStyle = win ? (dark ? '#10b981' : '#059669') : dark ? '#f43f5e' : '#e11d48';
          context.fill();
          drawBadge(
            cfg.exit.label,
            x,
            y + 16,
            win
              ? dark
                ? 'rgba(6, 78, 59, 0.94)'
                : 'rgba(236, 253, 245, 0.96)'
              : dark
                ? 'rgba(136, 19, 55, 0.94)'
                : 'rgba(255, 241, 242, 0.96)',
            win ? (dark ? '#6ee7b7' : '#047857') : dark ? '#fda4af' : '#be123c',
            win
              ? dark
                ? 'rgba(52, 211, 153, 0.7)'
                : 'rgba(5, 150, 105, 0.5)'
              : dark
                ? 'rgba(251, 113, 133, 0.7)'
                : 'rgba(225, 29, 72, 0.5)',
            'center'
          );
        }
      }

      context.restore();
    });
  }
}

class SignalMarkerPaneView implements IPrimitivePaneView {
  private rendererImpl: SignalMarkerRenderer;

  constructor(
    bars: readonly OhlcBar[],
    config: SignalOverlayConfig | null,
    chart: IChartApiBase<Time> | null,
    series: ISeriesApi<'Candlestick'> | null
  ) {
    this.rendererImpl = new SignalMarkerRenderer(bars, config, chart, series);
  }

  update(
    bars: readonly OhlcBar[],
    config: SignalOverlayConfig | null,
    chart: IChartApiBase<Time> | null,
    series: ISeriesApi<'Candlestick'> | null
  ): void {
    this.rendererImpl = new SignalMarkerRenderer(bars, config, chart, series);
  }

  zOrder(): 'top' {
    return 'top';
  }

  renderer(): IPrimitivePaneRenderer {
    return this.rendererImpl;
  }
}

export class SignalMarkerPrimitive implements ISeriesPrimitive<Time> {
  private bars: readonly OhlcBar[] = [];
  private config: SignalOverlayConfig | null = null;
  private chart: IChartApiBase<Time> | null = null;
  private series: ISeriesApi<'Candlestick'> | null = null;
  private requestUpdate?: () => void;
  private readonly paneView: SignalMarkerPaneView;

  constructor() {
    this.paneView = new SignalMarkerPaneView(this.bars, this.config, this.chart, this.series);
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

  setData(bars: readonly OhlcBar[], config: SignalOverlayConfig | null): void {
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
