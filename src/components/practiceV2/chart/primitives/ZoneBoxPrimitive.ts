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

export interface ZoneBoxItem {
  id: string;
  startTime: number;
  endTime: number;
  topPrice: number;
  bottomPrice: number;
  stroke: string;
  fill: string;
  dashed?: boolean;
  showMidline?: boolean;
  selected?: boolean;
  label?: string;
}

interface ComputedZoneBox {
  id: string;
  left: number;
  top: number;
  width: number;
  height: number;
  stroke: string;
  fill: string;
  dashed: boolean;
  showMidline: boolean;
  selected: boolean;
  label?: string;
}

class ZoneBoxRenderer implements IPrimitivePaneRenderer {
  constructor(private readonly boxes: ComputedZoneBox[]) {}

  draw(target: CanvasRenderingTarget2D): void {
    target.useMediaCoordinateSpace(({ context, mediaSize }) => {
      const font = getDocumentFontFamily();

      for (const box of this.boxes) {
        if (
          box.left + box.width < -12 ||
          box.left > mediaSize.width + 12 ||
          box.top + box.height < -12 ||
          box.top > mediaSize.height + 12
        ) {
          continue;
        }

        context.save();
        context.fillStyle = box.fill;
        context.fillRect(box.left, box.top, box.width, box.height);

        context.strokeStyle = box.stroke;
        context.lineWidth = box.selected ? 2 : 1.5;
        if (box.dashed) context.setLineDash([5, 3]);
        context.strokeRect(box.left, box.top, box.width, box.height);

        if (box.showMidline) {
          const midY = box.top + box.height / 2;
          context.beginPath();
          context.setLineDash([4, 3]);
          context.lineWidth = 1.25;
          context.moveTo(box.left, midY);
          context.lineTo(box.left + box.width, midY);
          context.stroke();
        }

        if (box.label) {
          context.setLineDash([]);
          context.font = `600 11px ${font}`;
          const tw = context.measureText(box.label).width + 10;
          const ly = Math.max(4, box.top - 18);
          context.fillStyle = box.stroke;
          context.fillRect(box.left, ly, tw, 16);
          context.fillStyle = '#ffffff';
          context.textBaseline = 'middle';
          context.textAlign = 'left';
          context.fillText(box.label, box.left + 5, ly + 8);
        }

        if (box.selected) {
          context.setLineDash([]);
          const corners = [
            [box.left, box.top],
            [box.left + box.width, box.top],
            [box.left, box.top + box.height],
            [box.left + box.width, box.top + box.height],
          ];
          for (const [cx, cy] of corners) {
            context.fillStyle = '#ffffff';
            context.strokeStyle = box.stroke;
            context.lineWidth = 1.75;
            context.beginPath();
            context.arc(cx, cy, 4.5, 0, Math.PI * 2);
            context.fill();
            context.stroke();
          }
        }
        context.restore();
      }
    });
  }
}

class ZoneBoxPaneView implements IPrimitivePaneView {
  constructor(private readonly primitive: ZoneBoxPrimitive) {}

  zOrder(): PrimitivePaneViewZOrder {
    return 'top';
  }

  renderer(): IPrimitivePaneRenderer {
    return new ZoneBoxRenderer(this.primitive.computedBoxes);
  }
}

export class ZoneBoxPrimitive implements ISeriesPrimitive<Time> {
  private attachedParam: SeriesAttachedParameter<Time> | null = null;
  private items: ZoneBoxItem[] = [];
  private bars: readonly OhlcBar[] = [];
  private readonly view = new ZoneBoxPaneView(this);

  public computedBoxes: ComputedZoneBox[] = [];

  attached(param: SeriesAttachedParameter<Time>): void {
    this.attachedParam = param;
    this.updateAllViews();
  }

  detached(): void {
    this.attachedParam = null;
  }

  setData(bars: readonly OhlcBar[], items: ZoneBoxItem[]): void {
    this.bars = bars;
    this.items = items;
    this.updateAllViews();
    this.attachedParam?.requestUpdate();
  }

  updateAllViews(): void {
    const param = this.attachedParam;
    if (!param) return;

    this.computedBoxes = [];
    for (const item of this.items) {
      const x1 = resolveTimeX(param.chart, this.bars, item.startTime);
      const x2 = resolveTimeX(param.chart, this.bars, item.endTime);
      const y1 = param.series.priceToCoordinate(item.topPrice);
      const y2 = param.series.priceToCoordinate(item.bottomPrice);
      if (x1 === null || x2 === null || y1 === null || y2 === null) continue;

      const left = Math.min(x1, x2);
      const top = Math.min(y1, y2);
      const width = Math.max(6, Math.abs(x2 - x1));
      const height = Math.max(4, Math.abs(y2 - y1));

      this.computedBoxes.push({
        id: item.id,
        left,
        top,
        width,
        height,
        stroke: item.stroke,
        fill: item.fill,
        dashed: Boolean(item.dashed),
        showMidline: item.showMidline !== false,
        selected: Boolean(item.selected),
        label: item.label,
      });
    }
  }

  paneViews(): readonly IPrimitivePaneView[] {
    return [this.view];
  }
}
