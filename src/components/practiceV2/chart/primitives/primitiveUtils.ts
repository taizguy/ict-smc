import type { IChartApiBase, Logical, Time, UTCTimestamp } from 'lightweight-charts';
import type { OhlcBar } from '../../../../types/practiceV2';
import { timeToBarIndex } from '../../../../utils/practiceV2/drillGrader';

export function resolveTimeX(
  chart: IChartApiBase<Time>,
  bars: readonly OhlcBar[],
  time: number,
): number | null {
  const ts = chart.timeScale();
  const direct = ts.timeToCoordinate(time as UTCTimestamp);
  if (direct !== null) return direct;
  if (!bars.length) return null;
  const idx = timeToBarIndex(bars, time);
  return ts.logicalToCoordinate(idx as Logical);
}

export function getDocumentFontFamily(): string {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return 'sans-serif';
  }
  return getComputedStyle(document.documentElement).fontFamily || 'sans-serif';
}
