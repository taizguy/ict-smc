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

export interface SessionBandItem {
  id: string;
  startTime: number;
  endTime: number;
  fill: string;
  label?: string;
  labelColor?: string;
  borderColor?: string;
}

interface ComputedBand {
  x1: number;
  x2: number;
  fill: string;
  label?: string;
  labelColor?: string;
  borderColor?: string;
}

class SessionBoxRenderer implements IPrimitivePaneRenderer {
  constructor(
    private readonly bands: ComputedBand[],
    private readonly spotlight: ComputedBand | null,
  ) {}

  draw(target: CanvasRenderingTarget2D): void {
    target.useMediaCoordinateSpace(({ context, mediaSize }) => {
      const font = getDocumentFontFamily();

      for (const b of this.bands) {
        const left = Math.min(b.x1, b.x2);
        const width = Math.max(4, Math.abs(b.x2 - b.x1));
        if (left + width < 0 || left > mediaSize.width) continue;

        context.fillStyle = b.fill;
        context.fillRect(left, 0, width, mediaSize.height);

        if (b.borderColor) {
          context.save();
          context.strokeStyle = b.borderColor;
          context.lineWidth = 1;
          context.setLineDash([4, 4]);
          context.strokeRect(left, 1, width, mediaSize.height - 2);
          context.restore();
        }

        if (b.label) {
          context.font = `700 10px ${font}`;
          context.textBaseline = 'middle';
          context.textAlign = 'left';
          const padX = 7;
          const labelW = context.measureText(b.label).width + padX * 2;
          const labelH = 18;
          const chartWidth = Math.max(0, mediaSize.width - 84);
          const labelX = Math.max(8, Math.min(chartWidth - labelW - 8, left + 8));
          const labelY = 32;
          context.fillStyle = b.fill.includes('rgba')
            ? 'rgba(15, 23, 42, 0.78)'
            : 'rgba(15, 23, 42, 0.78)';
          context.beginPath();
          context.roundRect(labelX, labelY, labelW, labelH, 4);
          context.fill();
          context.strokeStyle = b.borderColor || 'rgba(148, 163, 184, 0.45)';
          context.lineWidth = 1;
          context.stroke();
          context.fillStyle = b.labelColor || 'rgba(241, 245, 249, 0.96)';
          context.fillText(b.label, labelX + padX, labelY + labelH / 2 + 0.5);
        }
      }

      if (this.spotlight) {
        const sx1 = Math.max(0, Math.min(this.spotlight.x1, this.spotlight.x2));
        const sx2 = Math.min(
          mediaSize.width,
          Math.max(this.spotlight.x1, this.spotlight.x2),
        );
        context.fillStyle = 'rgba(15, 23, 42, 0.34)';
        if (sx1 > 0) context.fillRect(0, 0, sx1, mediaSize.height);
        if (sx2 < mediaSize.width) {
          context.fillRect(sx2, 0, mediaSize.width - sx2, mediaSize.height);
        }
        context.save();
        context.strokeStyle = '#f59e0b';
        context.lineWidth = 1.5;
        context.setLineDash([5, 3]);
        context.strokeRect(sx1, 2, Math.max(6, sx2 - sx1), mediaSize.height - 4);
        context.restore();
      }
    });
  }
}

class SessionBoxPaneView implements IPrimitivePaneView {
  constructor(private readonly primitive: SessionBoxPrimitive) {}

  zOrder(): PrimitivePaneViewZOrder {
    return 'bottom';
  }

  renderer(): IPrimitivePaneRenderer {
    return new SessionBoxRenderer(
      this.primitive.computedBands,
      this.primitive.computedSpotlight,
    );
  }
}

export class SessionBoxPrimitive implements ISeriesPrimitive<Time> {
  private attachedParam: SeriesAttachedParameter<Time> | null = null;
  private bands: SessionBandItem[] = [];
  private spotlight: { startTime: number; endTime: number } | null = null;
  private bars: readonly OhlcBar[] = [];
  private readonly view = new SessionBoxPaneView(this);

  public computedBands: ComputedBand[] = [];
  public computedSpotlight: ComputedBand | null = null;

  attached(param: SeriesAttachedParameter<Time>): void {
    this.attachedParam = param;
    this.updateAllViews();
  }

  detached(): void {
    this.attachedParam = null;
  }

  setData(
    bars: readonly OhlcBar[],
    bands: SessionBandItem[],
    spotlight: { startTime: number; endTime: number } | null,
  ): void {
    this.bars = bars;
    this.bands = bands;
    this.spotlight = spotlight;
    this.updateAllViews();
    this.attachedParam?.requestUpdate();
  }

  updateAllViews(): void {
    const param = this.attachedParam;
    if (!param) return;

    this.computedBands = [];
    for (const b of this.bands) {
      const x1 = resolveTimeX(param.chart, this.bars, b.startTime);
      const x2 = resolveTimeX(param.chart, this.bars, b.endTime);
      if (x1 === null || x2 === null) continue;
      this.computedBands.push({
        x1,
        x2,
        fill: b.fill,
        label: b.label,
        labelColor: b.labelColor,
        borderColor: b.borderColor,
      });
    }

    if (this.spotlight) {
      const x1 = resolveTimeX(param.chart, this.bars, this.spotlight.startTime);
      const x2 = resolveTimeX(param.chart, this.bars, this.spotlight.endTime);
      this.computedSpotlight =
        x1 !== null && x2 !== null
          ? { x1, x2, fill: 'transparent' }
          : null;
    } else {
      this.computedSpotlight = null;
    }
  }

  paneViews(): readonly IPrimitivePaneView[] {
    return [this.view];
  }
}
