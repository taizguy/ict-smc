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

export interface HorizontalRayItem {
  id: string;
  startTime: number;
  price: number;
  color: string;
  dashed?: boolean;
  selected?: boolean;
  label?: string;
}

export interface PointPinItem {
  id: string;
  time: number;
  price: number;
  color: string;
  dashed?: boolean;
  selected?: boolean;
  label?: string;
}

interface ComputedRay {
  x: number;
  y: number;
  color: string;
  dashed: boolean;
  selected: boolean;
  label?: string;
}

interface ComputedPin {
  x: number;
  y: number;
  color: string;
  dashed: boolean;
  selected: boolean;
  label?: string;
}

class HorizontalRayRenderer implements IPrimitivePaneRenderer {
  constructor(
    private readonly rays: ComputedRay[],
    private readonly pins: ComputedPin[],
  ) {}

  draw(target: CanvasRenderingTarget2D): void {
    target.useMediaCoordinateSpace(({ context, mediaSize }) => {
      const font = getDocumentFontFamily();

      for (const ray of this.rays) {
        if (ray.y < -12 || ray.y > mediaSize.height + 12) continue;
        const x1 = Math.max(0, ray.x);
        if (x1 > mediaSize.width) continue;

        context.save();
        context.strokeStyle = ray.color;
        context.lineWidth = ray.selected ? 2.5 : 1.75;
        if (ray.dashed) context.setLineDash([6, 4]);
        context.beginPath();
        context.moveTo(x1, ray.y);
        context.lineTo(mediaSize.width, ray.y);
        context.stroke();

        context.setLineDash([]);
        context.fillStyle = ray.color;
        context.beginPath();
        context.arc(ray.x, ray.y, ray.selected ? 5 : 3.5, 0, Math.PI * 2);
        context.fill();

        if (ray.selected) {
          context.strokeStyle = '#ffffff';
          context.lineWidth = 1.5;
          context.stroke();
        }

        if (ray.label) {
          context.font = `600 11px ${font}`;
          const tw = context.measureText(ray.label).width + 10;
          const lx = Math.min(mediaSize.width - tw - 6, Math.max(8, ray.x + 10));
          const ly = Math.max(4, ray.y - 19);
          context.fillStyle = ray.color;
          context.fillRect(lx, ly, tw, 16);
          context.fillStyle = '#ffffff';
          context.textBaseline = 'middle';
          context.textAlign = 'left';
          context.fillText(ray.label, lx + 5, ly + 8);
        }
        context.restore();
      }

      for (const pin of this.pins) {
        if (
          pin.x < -12 ||
          pin.x > mediaSize.width + 12 ||
          pin.y < -12 ||
          pin.y > mediaSize.height + 12
        ) {
          continue;
        }
        context.save();
        context.fillStyle = pin.color;
        context.strokeStyle = pin.selected ? '#ffffff' : pin.color;
        context.lineWidth = pin.selected ? 2 : 1.5;
        if (pin.dashed) context.setLineDash([3, 2]);

        context.beginPath();
        context.arc(pin.x, pin.y, pin.selected ? 8 : 6.5, 0, Math.PI * 2);
        context.fillStyle = 'rgba(255,255,255,0.16)';
        context.fill();
        context.strokeStyle = pin.color;
        context.stroke();

        context.setLineDash([]);
        context.fillStyle = pin.color;
        context.beginPath();
        context.arc(pin.x, pin.y, 3.2, 0, Math.PI * 2);
        context.fill();

        if (pin.label) {
          context.font = `600 11px ${font}`;
          const tw = context.measureText(pin.label).width + 10;
          const lx = Math.min(mediaSize.width - tw - 6, pin.x + 10);
          const ly = Math.max(4, pin.y - 18);
          context.fillStyle = pin.color;
          context.fillRect(lx, ly, tw, 16);
          context.fillStyle = '#ffffff';
          context.textBaseline = 'middle';
          context.textAlign = 'left';
          context.fillText(pin.label, lx + 5, ly + 8);
        }
        context.restore();
      }
    });
  }
}

class HorizontalRayPaneView implements IPrimitivePaneView {
  constructor(private readonly primitive: HorizontalRayPrimitive) {}

  zOrder(): PrimitivePaneViewZOrder {
    return 'top';
  }

  renderer(): IPrimitivePaneRenderer {
    return new HorizontalRayRenderer(
      this.primitive.computedRays,
      this.primitive.computedPins,
    );
  }
}

export class HorizontalRayPrimitive implements ISeriesPrimitive<Time> {
  private attachedParam: SeriesAttachedParameter<Time> | null = null;
  private rays: HorizontalRayItem[] = [];
  private pins: PointPinItem[] = [];
  private bars: readonly OhlcBar[] = [];
  private readonly view = new HorizontalRayPaneView(this);

  public computedRays: ComputedRay[] = [];
  public computedPins: ComputedPin[] = [];

  attached(param: SeriesAttachedParameter<Time>): void {
    this.attachedParam = param;
    this.updateAllViews();
  }

  detached(): void {
    this.attachedParam = null;
  }

  setData(
    bars: readonly OhlcBar[],
    rays: HorizontalRayItem[],
    pins: PointPinItem[],
  ): void {
    this.bars = bars;
    this.rays = rays;
    this.pins = pins;
    this.updateAllViews();
    this.attachedParam?.requestUpdate();
  }

  updateAllViews(): void {
    const param = this.attachedParam;
    if (!param) return;

    this.computedRays = [];
    for (const r of this.rays) {
      const x = resolveTimeX(param.chart, this.bars, r.startTime);
      const y = param.series.priceToCoordinate(r.price);
      if (x === null || y === null) continue;
      this.computedRays.push({
        x,
        y,
        color: r.color,
        dashed: Boolean(r.dashed),
        selected: Boolean(r.selected),
        label: r.label,
      });
    }

    this.computedPins = [];
    for (const p of this.pins) {
      const x = resolveTimeX(param.chart, this.bars, p.time);
      const y = param.series.priceToCoordinate(p.price);
      if (x === null || y === null) continue;
      this.computedPins.push({
        x,
        y,
        color: p.color,
        dashed: Boolean(p.dashed),
        selected: Boolean(p.selected),
        label: p.label,
      });
    }
  }

  paneViews(): readonly IPrimitivePaneView[] {
    return [this.view];
  }
}
