import type { ReactNode } from 'react';
import type { OhlcvBar, NdxTimeframe } from '../../data/marketData/ndx100Store';
import type { DisplayTimezone } from '../../data/marketData/sessionWindows';

export type DrawingToolId =
  | 'cursor'
  | 'trend'
  | 'arrow'
  | 'extline'
  | 'ray'
  | 'hline'
  | 'vline'
  | 'crossline'
  | 'rect'
  | 'brush'
  | 'highlighter'
  | 'circle'
  | 'path'
  | 'fib'
  | 'pdarray'
  | 'longpos'
  | 'shortpos'
  | 'text'
  | 'pricelabel'
  | 'measure';

export type MagnetMode = 'off' | 'weak' | 'strong';
export type ChartStyle = 'candles' | 'hollow' | 'line';
export type StudioMode = 'chartlab' | 'delivery' | 'backtest';
export type LineStyle = 'solid' | 'dashed' | 'dotted';

export interface DrawingPoint {
  epoch: number;
  price: number;
}

export interface DrawingObject {
  id: string;
  tool: Exclude<DrawingToolId, 'cursor' | 'measure'>;
  points: DrawingPoint[];
  fillColor: string;
  fillOpacity: number;
  borderColor: string;
  lineWidth: 1 | 2 | 3;
  lineStyle: LineStyle;
  showMidline?: boolean;
  extendRight?: boolean;
  label?: string;
  locked?: boolean;
  hidden?: boolean;
  /** Used by longpos / shortpos */
  tpPrice?: number;
  /** Used by longpos / shortpos */
  slPrice?: number;
}

export interface IndicatorState {
  volume: boolean;
  killzones: boolean;
  pdhl: boolean;
  swings: boolean;
}

export interface ChartSettings {
  watermark: boolean;
  countdown: boolean;
  hiloTags: boolean;
  tz: DisplayTimezone;
}

export interface OverlayAnatomyStep {
  barIndex: number;
  price: number;
  step: 1 | 2 | 3;
  text: string;
}

export interface ChartOverlay {
  id: string;
  kind: 'box' | 'hline' | 'marker';
  startEpoch?: number;
  endEpoch?: number;
  high?: number;
  low?: number;
  price?: number;
  endPrice?: number;
  epoch?: number;
  originBarIndex?: number;
  triggerBarIndex?: number;
  direction?: 'bull' | 'bear';
  markerType?: 'dot' | 'check' | 'tri-up' | 'tri-down' | 'tick';
  runRange?: [number, number];
  anatomySteps?: OverlayAnatomyStep[];
  label?: string;
  color: string;
  fill?: string;
  dashed?: boolean;
  opacity?: number;
  showMidline?: boolean;
}

export interface PositionBracket {
  id: string;
  direction: 'LONG' | 'SHORT';
  entryPrice: number;
  stopPrice: number;
  targetPrice: number;
  entryEpoch?: number;
  label?: string;
  pointValue?: number;
  contracts?: number;
  isPending?: boolean;
  orderType?: 'LIMIT' | 'STOP' | 'MARKET';
  draggable?: boolean;
  tickSize?: number;
  accountEquity?: number;
}

export interface CanvasContextMenuPayload {
  clientX: number;
  clientY: number;
  drawingId: string | null;
  price: number;
  barIndex: number;
  epoch: number;
}

export interface SmcPreset {
  id: string;
  name: string;
  fillColor: string;
  fillOpacity: number;
  borderColor: string;
  lineWidth: 1 | 2 | 3;
  lineStyle: LineStyle;
  showMidline: boolean;
  label: string;
}

export const SMC_PRESETS: readonly SmcPreset[] = [
  {
    id: 'fvg-bull',
    name: 'FVG Bullish',
    fillColor: '#16a34a',
    fillOpacity: 0.14,
    borderColor: '#16a34a',
    lineWidth: 1,
    lineStyle: 'solid',
    showMidline: true,
    label: 'BISI FVG',
  },
  {
    id: 'fvg-bear',
    name: 'FVG Bearish',
    fillColor: '#dc2626',
    fillOpacity: 0.14,
    borderColor: '#dc2626',
    lineWidth: 1,
    lineStyle: 'solid',
    showMidline: true,
    label: 'SIBI FVG',
  },
  {
    id: 'order-block',
    name: 'Order Block',
    fillColor: '#2563eb',
    fillOpacity: 0.14,
    borderColor: '#2563eb',
    lineWidth: 1,
    lineStyle: 'solid',
    showMidline: true,
    label: 'OB',
  },
  {
    id: 'breaker',
    name: 'Breaker Block',
    fillColor: '#7c3aed',
    fillOpacity: 0.14,
    borderColor: '#7c3aed',
    lineWidth: 1,
    lineStyle: 'dashed',
    showMidline: true,
    label: 'Breaker',
  },
  {
    id: 'liquidity-sweep',
    name: 'Liquidity Pool',
    fillColor: '#d97706',
    fillOpacity: 0.12,
    borderColor: '#d97706',
    lineWidth: 1,
    lineStyle: 'dashed',
    showMidline: false,
    label: 'BSL / SSL',
  },
  {
    id: 'ote-zone',
    name: 'OTE Zone',
    fillColor: '#0891b2',
    fillOpacity: 0.12,
    borderColor: '#0891b2',
    lineWidth: 1,
    lineStyle: 'solid',
    showMidline: true,
    label: 'OTE 70.5%',
  },
];

export interface VisibleChartRange {
  startIndex: number;
  endIndex: number;
  startEpoch: number;
  endEpoch: number;
}

export interface PracticeCommandItem {
  id: string;
  group: 'Timeframes' | 'Drawing Tools' | 'Backtest Replay' | 'Workspace';
  label: string;
  keywords?: string[];
  shortcut?: string;
  disabled?: boolean;
  run: () => void;
}

export interface AlltraChartShellProps {
  mode: StudioMode;
  onModeChange?: (mode: StudioMode) => void;
  timeframe?: NdxTimeframe;
  onTimeframeChange?: (tf: NdxTimeframe) => void;
  sessionDateIso?: string;
  onSessionDateChange?: (dateIso: string) => void;
  bars?: OhlcvBar[];
  overlays?: ChartOverlay[];
  brackets?: PositionBracket[];
  drawings?: DrawingObject[];
  onDrawingCreated?: (drawing: DrawingObject) => void;
  onDrawingUpdated?: (drawing: DrawingObject) => void;
  onDrawingDeleted?: (id: string) => void;
  onExecutePosition?: (drawing: DrawingObject) => void;
  selectBarCutMode?: boolean;
  onSelectBarCut?: (bar: OhlcvBar, index: number) => void;
  guideTitle?: string;
  guideContent?: ReactNode;
  topBannerSlot?: ReactNode;
  headerMetricsSlot?: ReactNode;
  headerActionSlot?: ReactNode;
  replayControlsSlot?: ReactNode;
  rightDockSlot?: ReactNode;
  defaultHideDrawings?: boolean;
  onBracketUpdated?: (id: string, patch: { entryPrice?: number; stopPrice?: number; targetPrice?: number }) => void;
  onModifyPositionLevels?: (payload: { id: string; sl: number; tp: number }) => void;
  canvasContextMenuItems?: (payload: CanvasContextMenuPayload, close: () => void) => ReactNode;
  onVisibleRangeChange?: (range: VisibleChartRange) => void;
  focusEpoch?: { epoch: number; endEpoch?: number; nonce: number } | null;
  recommendedTool?: DrawingToolId;
  symbolLabel?: string;
  blindMode?: boolean;
  blindPriceOffset?: number;
  hideDollars?: boolean;
  extraCommands?: PracticeCommandItem[];
  drillMode?: boolean;
  drillCompleted?: boolean;
}
