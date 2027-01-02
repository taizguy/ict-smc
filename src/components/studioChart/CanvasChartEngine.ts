import type { OhlcvBar, NdxTimeframe } from '../../data/marketData/ndx100Store';
import {
  formatCrosshairTimestamp,
  formatEpochInTz,
  getNyDateIso,
  getNyMinutesOfDay,
  INDICES_SESSION_WINDOWS,
  isMinuteInRange,
} from '../../data/marketData/sessionWindows';
import type {
  ChartOverlay,
  ChartSettings,
  ChartStyle,
  DrawingObject,
  DrawingPoint,
  DrawingToolId,
  IndicatorState,
  LineStyle,
  MagnetMode,
  PositionBracket,
  VisibleChartRange,
} from './types';

export interface EngineCallbacks {
  onHoverBar?: (bar: OhlcvBar | null, index: number) => void;
  onDrawingsChange?: (drawings: DrawingObject[]) => void;
  onSelectionChange?: (id: string | null) => void;
  onToolChange?: (tool: DrawingToolId) => void;
  onHistoryChange?: (canUndo: boolean, canRedo: boolean) => void;
  onContextMenu?: (
    clientX: number,
    clientY: number,
    drawingId: string | null,
    price: number,
    barIndex: number,
    epoch: number,
  ) => void;
  onDoubleClickDrawing?: (drawing: DrawingObject, clientX: number, clientY: number) => void;
  onBarCutClick?: (bar: OhlcvBar, index: number) => void;
  onBracketUpdated?: (id: string, patch: { entryPrice?: number; stopPrice?: number; targetPrice?: number }) => void;
  onModifyPositionLevels?: (payload: { id: string; sl: number; tp: number }) => void;
  onVisibleRangeChange?: (range: VisibleChartRange) => void;
  onCandleClick?: (payload: { bar: OhlcvBar; barIndex: number; x: number; y: number } | null) => void;
}

type HandleId = 'tl' | 'tm' | 'tr' | 'ml' | 'mr' | 'bl' | 'bm' | 'br' | 'p0' | 'p1' | 'entry' | 'tp' | 'sl' | 'body';

const RIGHT_GUTTER = 68;
const BOTTOM_GUTTER = 26;
const FIB_RATIOS = [0, 0.236, 0.382, 0.5, 0.618, 0.705, 0.786, 1] as const;

export type ChartThemeMode = 'light' | 'dark';

export interface ChartThemePalette {
  mode: ChartThemeMode;
  bg: string;
  axisText: string;
  primaryText: string;
  separator: string;
  crosshair: string;
  crosshairPillBg: string;
  crosshairPillText: string;
  bull: string;
  bear: string;
  volumeBull: string;
  volumeBear: string;
  watermark: string;
  killzoneFill: string;
  killzoneText: string;
  accent: string;
  green: string;
  red: string;
  amber: string;
  blue: string;
  zoneFillAlpha: number;
  pillBg: string;
  pillText: string;
  badgeTextOnColor: string;
  handleFill: string;
}

export function getChartTheme(isDark: boolean): ChartThemePalette {
  if (isDark) {
    return {
      mode: 'dark',
      bg: '#0B0C0E',
      axisText: '#86868B',
      primaryText: '#F5F5F7',
      separator: '#2A2A2A',
      crosshair: 'rgba(245, 245, 247, 0.30)',
      crosshairPillBg: '#2A2A2A',
      crosshairPillText: '#F5F5F7',
      bull: '#30D158',
      bear: '#FF453A',
      volumeBull: 'rgba(48, 209, 88, 0.20)',
      volumeBear: 'rgba(255, 69, 58, 0.20)',
      watermark: 'rgba(245, 245, 247, 0.055)',
      killzoneFill: 'rgba(41, 151, 255, 0.09)',
      killzoneText: 'rgba(41, 151, 255, 0.85)',
      accent: '#2997FF',
      green: '#30D158',
      red: '#FF453A',
      amber: '#FF9F0A',
      blue: '#2997FF',
      zoneFillAlpha: 0.16,
      pillBg: 'rgba(20, 20, 20, 0.88)',
      pillText: '#F5F5F7',
      badgeTextOnColor: '#F5F5F7',
      handleFill: '#141414',
    };
  }
  return {
    mode: 'light',
    bg: '#FFFFFF',
    axisText: '#6E6E73',
    primaryText: '#1D1D1F',
    separator: '#E2E8F0',
    crosshair: 'rgba(29, 29, 31, 0.25)',
    crosshairPillBg: '#1D1D1F',
    crosshairPillText: '#FFFFFF',
    bull: '#16A34A',
    bear: '#111827',
    volumeBull: 'rgba(22, 163, 74, 0.18)',
    volumeBear: 'rgba(17, 24, 39, 0.14)',
    watermark: 'rgba(15, 23, 42, 0.045)',
    killzoneFill: 'rgba(0, 113, 227, 0.06)',
    killzoneText: 'rgba(0, 113, 227, 0.72)',
    accent: '#0071E3',
    green: '#34C759',
    red: '#FF3B30',
    amber: '#FF9500',
    blue: '#0071E3',
    zoneFillAlpha: 0.14,
    pillBg: 'rgba(255, 255, 255, 0.96)',
    pillText: '#1D1D1F',
    badgeTextOnColor: '#FFFFFF',
    handleFill: '#FFFFFF',
  };
}

const NY_AM_WINDOW = INDICES_SESSION_WINDOWS.find((w) => w.id === 'ny-am')!;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(37, 99, 235, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function tfToSeconds(tf: NdxTimeframe): number {
  switch (tf) {
    case '1m': return 60;
    case '5m': return 300;
    case '15m': return 900;
    case '1h': return 3600;
    case '4h': return 14400;
    case '1d': return 86400;
  }
}

function distToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  const t = clamp(((px - x1) * dx + (py - y1) * dy) / lenSq, 0, 1);
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

type CoalescedPointerEvent = PointerEvent & {
  getCoalescedEvents?: () => PointerEvent[];
  getPredictedEvents?: () => PointerEvent[];
};

export class CanvasChartEngine {
  private container: HTMLElement;
  private baseCanvas: HTMLCanvasElement;
  private dataCanvas: HTMLCanvasElement;
  private uiCanvas: HTMLCanvasElement;
  private baseCtx: CanvasRenderingContext2D;
  private dataCtx: CanvasRenderingContext2D;
  private uiCtx: CanvasRenderingContext2D;
  private ro: ResizeObserver;
  private dprMql: MediaQueryList | null = null;
  private callbacks: EngineCallbacks;
  private rafId = 0;
  private dirtyBase = true;
  private dirtyData = true;
  private dirtyUi = true;
  private countdownTimer = 0;

  private width = 800;
  private height = 500;
  private dpr = 1;
  private fontSans = 'sans-serif';
  private fontMono = 'monospace';
  private themeMode: ChartThemeMode = 'light';
  private palette: ChartThemePalette = getChartTheme(false);

  private bars: OhlcvBar[] = [];
  private timeframe: NdxTimeframe = '5m';
  private chartStyle: ChartStyle = 'candles';
  private indicators: IndicatorState = { volume: true, killzones: false, pdhl: false, swings: false };
  private settings: ChartSettings = { watermark: true, countdown: true, hiloTags: true, tz: 'ET' };
  private overlays: ChartOverlay[] = [];
  private brackets: PositionBracket[] = [];

  // Viewport: fractional bar index at right edge of plot, and pixels per bar
  private barSpacing = 9;
  private rightOffsetBars = 4; // empty space to right of last bar
  private rightEdgeFloatIndex = 0;
  private priceAutoFit = true;
  private lastEmittedRangeKey = '';
  private manualPriceMin = 0;
  private manualPriceMax = 100;
  private viewPriceMin = 0;
  private viewPriceMax = 100;

  // Interaction state
  private symbolLabel = 'NQ=F';
  private blindMode = false;
  private blindPriceOffset = 0;
  private hideDollars = false;
  private drillMode = false;
  private panAnimId = 0;
  private activeTool: DrawingToolId = 'cursor';
  private magnetMode: MagnetMode = 'off';
  private keepDrawing = false;
  private hideAllDrawings = false;
  private lockAllDrawings = false;
  private selectBarCutMode = false;

  private drawings: DrawingObject[] = [];
  private selectedId: string | null = null;
  private undoStack: DrawingObject[][] = [];
  private redoStack: DrawingObject[][] = [];

  private mouseX = -1;
  private mouseY = -1;
  private shiftHeld = false;
  private spaceHeld = false;
  private snappedPoint: { x: number; y: number; epoch: number; price: number; ohlcPart?: string } | null = null;
  private panMoved = false;
  private predictedPoints: DrawingPoint[] = [];

  // Multi-touch pinch state
  private activePointers = new Map<number, { x: number; y: number; pointerType: string }>();
  private pinchState: {
    startDist: number;
    startSpacing: number;
    anchorMidX: number;
    anchorFloatIdx: number;
  } | null = null;

  private isPanning = false;
  private isScalingY = false;
  private isScalingX = false;
  private panStartX = 0;
  private panStartY = 0;
  private panStartRightEdge = 0;
  private panStartPriceMin = 0;
  private panStartPriceMax = 0;
  private scaleYStartY = 0;
  private scaleYStartMin = 0;
  private scaleYStartMax = 0;
  private scaleXStartX = 0;
  private scaleXStartSpacing = 9;
  private scaleXAnchorRightEdge = 0;

  // Drawing creation & editing
  private draftDrawing: DrawingObject | null = null;
  private draftDragMoved = false;
  private dragStartClientX = 0;
  private dragStartClientY = 0;
  private measureStart: DrawingPoint | null = null;
  private measureEnd: DrawingPoint | null = null;

  private activeHandle: { id: string; handle: HandleId; startPt: DrawingPoint; orig: DrawingObject } | null = null;
  private activeBracketDrag: { id: string; part: 'entry' | 'stop' | 'target'; dragPrice: number } | null = null;

  constructor(container: HTMLElement, callbacks: EngineCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;

    const makeCanvas = (layer: 'base' | 'data' | 'ui', zIndex: string, interactive: boolean) => {
      const c = document.createElement('canvas');
      c.dataset.layer = layer;
      c.style.position = 'absolute';
      c.style.inset = '0';
      c.style.display = 'block';
      c.style.width = '100%';
      c.style.height = '100%';
      c.style.zIndex = zIndex;
      c.style.pointerEvents = interactive ? 'auto' : 'none';
      if (interactive) {
        c.style.cursor = 'crosshair';
        c.style.touchAction = 'none';
      }
      this.container.appendChild(c);
      return c;
    };

    this.baseCanvas = makeCanvas('base', '1', false);
    this.dataCanvas = makeCanvas('data', '2', false);
    this.uiCanvas = makeCanvas('ui', '3', true);

    const baseCtx = this.baseCanvas.getContext('2d', { alpha: false });
    const dataCtx = this.dataCanvas.getContext('2d');
    const uiCtx = this.uiCanvas.getContext('2d');
    if (!baseCtx || !dataCtx || !uiCtx) throw new Error('2D Canvas context unavailable');
    this.baseCtx = baseCtx;
    this.dataCtx = dataCtx;
    this.uiCtx = uiCtx;

    const initialDark =
      typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';
    this.themeMode = initialDark ? 'dark' : 'light';
    this.palette = getChartTheme(initialDark);

    this.resolveFonts();
    this.resize();
    this.bindDprListener();

    this.ro = new ResizeObserver(() => {
      this.resize();
      this.scheduleRender({ base: true, data: true, ui: true });
    });
    this.ro.observe(this.container);

    this.bindEvents();
    this.countdownTimer = window.setInterval(() => {
      if (this.settings.countdown && this.bars.length) this.scheduleRender({ base: false, data: true, ui: false });
    }, 1000);
  }

  private applyLtr(ctx: CanvasRenderingContext2D) {
    (ctx as CanvasRenderingContext2D & { direction?: string }).direction = 'ltr';
  }

  private onDprChange = () => {
    this.bindDprListener();
    this.resize();
    this.scheduleRender({ base: true, data: true, ui: true });
  };

  private bindDprListener() {
    if (this.dprMql) {
      this.dprMql.removeEventListener('change', this.onDprChange);
      this.dprMql = null;
    }
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    this.dprMql = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    this.dprMql.addEventListener('change', this.onDprChange);
  }

  private resolveFonts() {
    if (typeof window === 'undefined') return;
    const cs = getComputedStyle(document.documentElement);
    const bodyFont = getComputedStyle(document.body).fontFamily || cs.fontFamily;
    if (bodyFont && !bodyFont.startsWith('var(')) this.fontSans = bodyFont;
    const monoVar = cs.getPropertyValue('--font-mono').trim() || cs.getPropertyValue('--md-ref-typeface-mono').trim();
    if (monoVar && !monoVar.startsWith('var(')) this.fontMono = monoVar;
    else if (this.fontSans) this.fontMono = this.fontSans;
  }

  private resize() {
    const rect = this.container.getBoundingClientRect();
    this.width = Math.max(200, Math.floor(rect.width));
    this.height = Math.max(160, Math.floor(rect.height));
    this.dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2.5) : 1;
    const pw = Math.floor(this.width * this.dpr);
    const ph = Math.floor(this.height * this.dpr);
    for (const c of [this.baseCanvas, this.dataCanvas, this.uiCanvas]) {
      if (c.width !== pw) c.width = pw;
      if (c.height !== ph) c.height = ph;
    }
    this.applyLtr(this.baseCtx);
    this.applyLtr(this.dataCtx);
    this.applyLtr(this.uiCtx);
    if (this.priceAutoFit) this.computeVisiblePriceRange();
  }

  private get plotWidth(): number {
    return Math.max(40, this.width - RIGHT_GUTTER);
  }

  private get plotHeight(): number {
    return Math.max(40, this.height - BOTTOM_GUTTER);
  }

  // --- Public API ---

  public setTheme(theme: ChartThemeMode) {
    if (this.themeMode === theme) return;
    this.themeMode = theme;
    this.palette = getChartTheme(theme === 'dark');
    this.resolveFonts();
    this.dirtyBase = true;
    this.dirtyData = true;
    this.dirtyUi = true;
    this.render();
  }

  private adaptColor(hex: string): string {
    if (this.themeMode === 'light') return hex;
    const norm = hex.trim().toLowerCase();
    if (norm === '#16a34a' || norm === '#15803d' || norm === '#34c759') return this.palette.green;
    if (norm === '#dc2626' || norm === '#b91c1c' || norm === '#ff3b30') return this.palette.red;
    if (norm === '#2563eb' || norm === '#0284c7' || norm === '#0071e3' || norm === '#1d4ed8') return this.palette.blue;
    if (norm === '#d97706' || norm === '#f59e0b' || norm === '#ff9500' || norm === '#eab308') return this.palette.amber;
    if (norm === '#0f172a' || norm === '#111827' || norm === '#1d1d1f' || norm === '#334155') return this.palette.primaryText;
    return hex;
  }

  public setBars(bars: OhlcvBar[], fit = true) {
    const prevBars = this.bars;
    this.bars = bars;
    this.lastEmittedRangeKey = '';
    if (
      !fit &&
      prevBars.length > 0 &&
      bars.length > prevBars.length &&
      bars[bars.length - 1]?.time === prevBars[prevBars.length - 1]?.time
    ) {
      this.rightEdgeFloatIndex += bars.length - prevBars.length;
    }
    if (fit) this.fitContent();
    else this.scheduleRender();
  }

  public setTimeframe(tf: NdxTimeframe) {
    this.timeframe = tf;
    this.priceAutoFit = true;
    this.callbacks.onCandleClick?.(null);
    if (this.bars.length) {
      this.rightEdgeFloatIndex = clamp(
        this.rightEdgeFloatIndex,
        1,
        this.bars.length - 1 + this.rightOffsetBars,
      );
      this.computeVisiblePriceRange();
    }
    this.scheduleRender();
  }

  public setChartStyle(style: ChartStyle) {
    this.chartStyle = style;
    this.scheduleRender();
  }

  public setIndicators(ind: IndicatorState) {
    this.indicators = { ...ind };
    this.scheduleRender();
  }

  public setSettings(settings: ChartSettings) {
    this.settings = { ...settings };
    this.scheduleRender();
  }

  public setSymbolLabel(symbol: string) {
    this.symbolLabel = symbol || 'NQ=F';
    this.scheduleRender();
  }

  public setDrillMode(active: boolean) {
    this.drillMode = active;
    this.scheduleRender();
  }

  public setOverlays(overlays: ChartOverlay[]) {
    this.overlays = overlays;
    this.scheduleRender({ base: false, data: true, ui: false });
  }

  public setBrackets(brackets: PositionBracket[]) {
    this.brackets = brackets;
    this.scheduleRender({ base: false, data: true, ui: false });
  }

  public setTool(tool: DrawingToolId) {
    this.activeTool = tool;
    this.draftDrawing = null;
    if (tool !== 'measure') {
      this.measureStart = null;
      this.measureEnd = null;
    }
    this.canvasCursor('crosshair');
    this.callbacks.onToolChange?.(tool);
    this.scheduleRender({ base: false, data: false, ui: true });
  }

  private canvasCursor(cursor: string) {
    this.uiCanvas.style.cursor = cursor;
  }

  public setMagnet(mode: MagnetMode) {
    this.magnetMode = mode;
    this.scheduleRender();
  }

  public setKeepDrawing(keep: boolean) {
    this.keepDrawing = keep;
  }

  public setHideAllDrawings(hide: boolean) {
    this.hideAllDrawings = hide;
    this.scheduleRender({ base: false, data: true, ui: true });
  }

  public setLockAllDrawings(lock: boolean) {
    this.lockAllDrawings = lock;
  }

  public setSelectBarCutMode(active: boolean) {
    this.selectBarCutMode = active;
    this.canvasCursor(active ? 'col-resize' : 'crosshair');
    this.scheduleRender({ base: false, data: false, ui: true });
  }

  public setBlindMode(blind: boolean) {
    if (this.blindMode === blind) return;
    this.blindMode = blind;
    this.scheduleRender();
  }

  public setBlindPriceOffset(offset: number) {
    const next = Number.isFinite(offset) ? offset : 0;
    if (this.blindPriceOffset === next) return;
    this.blindPriceOffset = next;
    this.scheduleRender({ base: true, data: true, ui: true });
  }

  private formatDisplayPrice(rawPrice: number, decimals = 2): string {
    return (rawPrice + this.blindPriceOffset).toFixed(decimals);
  }

  public setHideDollars(hide: boolean) {
    if (this.hideDollars === hide) return;
    this.hideDollars = hide;
    this.scheduleRender({ base: false, data: true, ui: true });
  }

  public getDrawingBounds(id: string): { x: number; y: number; width: number; height: number } | null {
    const d = this.drawings.find((item) => item.id === id);
    if (!d || d.hidden || !d.points.length) return null;
    const pts = d.points.map((p) => this.pointToXY(p));
    const pw = this.plotWidth;
    const ph = this.plotHeight;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    if (d.tool === 'hline') {
      minX = 0;
      maxX = pw;
      minY = pts[0].y - 6;
      maxY = pts[0].y + 6;
    } else if (d.tool === 'ray') {
      minX = pts[0].x;
      maxX = pw;
      minY = pts[0].y - 6;
      maxY = pts[0].y + 6;
    } else if (d.tool === 'vline') {
      minX = pts[0].x - 6;
      maxX = pts[0].x + 6;
      minY = 0;
      maxY = ph;
    } else if ((d.tool === 'rect' || d.tool === 'pdarray') && pts.length >= 2) {
      minX = Math.min(pts[0].x, pts[1].x);
      maxX = d.extendRight ? pw : Math.max(pts[0].x, pts[1].x);
      minY = Math.min(pts[0].y, pts[1].y);
      maxY = Math.max(pts[0].y, pts[1].y);
    } else if ((d.tool === 'longpos' || d.tool === 'shortpos') && pts.length >= 2) {
      const x1 = Math.min(pts[0].x, pts[1].x);
      const x2 = Math.max(pts[0].x, pts[1].x);
      const entryP = d.points[0].price;
      const isLong = d.tool === 'longpos';
      const tpP = d.tpPrice ?? (isLong ? entryP + Math.abs(entryP - d.points[1].price) * 2 : entryP - Math.abs(entryP - d.points[1].price) * 2);
      const slP = d.slPrice ?? d.points[1].price;
      minX = x1;
      maxX = Math.max(x2, x1 + 40);
      minY = Math.min(this.priceToY(tpP), this.priceToY(slP), this.priceToY(entryP));
      maxY = Math.max(this.priceToY(tpP), this.priceToY(slP), this.priceToY(entryP));
    } else if (d.tool === 'text' || d.tool === 'pricelabel') {
      minX = pts[0].x;
      maxX = pts[0].x + 96;
      minY = pts[0].y - 14;
      maxY = pts[0].y + 8;
    } else {
      for (const p of pts) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }
      if (d.tool === 'trend' && d.extendRight && pts.length >= 2) {
        const dx = pts[1].x - pts[0].x;
        const dy = pts[1].y - pts[0].y;
        if (dx !== 0) {
          const t = pts[1].x >= pts[0].x ? (pw - pts[0].x) / dx : (pw - pts[1].x) / (pts[0].x - pts[1].x);
          const ey = pts[1].x >= pts[0].x ? pts[0].y + dy * t : pts[1].y + (pts[0].y - pts[1].y) * t;
          maxX = Math.max(maxX, pw);
          minY = Math.min(minY, ey);
          maxY = Math.max(maxY, ey);
        }
      }
    }

    const x = clamp(minX, 0, pw);
    const y = clamp(minY, 0, ph);
    const right = clamp(maxX, x, pw);
    const bottom = clamp(maxY, y, ph);
    return {
      x,
      y,
      width: Math.max(12, right - x),
      height: Math.max(12, bottom - y),
    };
  }

  private getBlindDayNumber(epoch: number): number {
    if (!this.bars.length) return 1;
    const targetDate = getNyDateIso(epoch);
    let dayNum = 0;
    let prevDate = '';
    for (let i = 0; i < this.bars.length; i++) {
      const d = getNyDateIso(this.bars[i].time);
      if (d !== prevDate) {
        dayNum += 1;
        prevDate = d;
      }
      if (d === targetDate) return dayNum;
    }
    return Math.max(1, dayNum);
  }

  public setDrawings(drawings: DrawingObject[], recordHistory = false) {
    if (recordHistory) this.pushUndo();
    this.drawings = drawings.map((d) => ({ ...d, points: d.points.map((p) => ({ ...p })) }));
    if (this.selectedId && !this.drawings.some((d) => d.id === this.selectedId)) {
      this.selectedId = null;
      this.callbacks.onSelectionChange?.(null);
    }
    this.scheduleRender();
  }

  public getDrawings(): DrawingObject[] {
    return this.drawings;
  }

  public selectDrawing(id: string | null) {
    this.selectedId = id;
    this.callbacks.onSelectionChange?.(id);
    this.scheduleRender({ base: false, data: true, ui: false });
  }

  public updateDrawing(id: string, patch: Partial<DrawingObject>, recordHistory = true) {
    const idx = this.drawings.findIndex((d) => d.id === id);
    if (idx === -1) return;
    if (recordHistory) this.pushUndo();
    const updated = { ...this.drawings[idx], ...patch };
    this.drawings = this.drawings.map((d, i) => (i === idx ? updated : d));
    this.callbacks.onDrawingsChange?.(this.drawings);
    this.scheduleRender();
  }

  public deleteDrawing(id: string) {
    if (!this.drawings.some((d) => d.id === id)) return;
    this.pushUndo();
    this.drawings = this.drawings.filter((d) => d.id !== id);
    if (this.selectedId === id) {
      this.selectedId = null;
      this.callbacks.onSelectionChange?.(null);
    }
    this.callbacks.onDrawingsChange?.(this.drawings);
    this.scheduleRender();
  }

  public cloneDrawing(id: string) {
    const orig = this.drawings.find((d) => d.id === id);
    if (!orig) return;
    this.pushUndo();
    const offsetEpoch = tfToSeconds(this.timeframe) * 3;
    const priceSpan = (this.viewPriceMax - this.viewPriceMin) * 0.03;
    const clone: DrawingObject = {
      ...orig,
      id: `drw_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      points: orig.points.map((p) => ({ epoch: p.epoch + offsetEpoch, price: p.price - priceSpan })),
      tpPrice: orig.tpPrice !== undefined ? orig.tpPrice - priceSpan : undefined,
      slPrice: orig.slPrice !== undefined ? orig.slPrice - priceSpan : undefined,
    };
    this.drawings = [...this.drawings, clone];
    this.selectedId = clone.id;
    this.callbacks.onDrawingsChange?.(this.drawings);
    this.callbacks.onSelectionChange?.(clone.id);
    this.scheduleRender();
  }

  public clearDrawings() {
    if (!this.drawings.length) return;
    this.pushUndo();
    this.drawings = [];
    this.selectedId = null;
    this.callbacks.onSelectionChange?.(null);
    this.callbacks.onDrawingsChange?.(this.drawings);
    this.scheduleRender();
  }

  public undo() {
    if (!this.undoStack.length) return;
    this.redoStack.push(this.cloneList(this.drawings));
    this.drawings = this.undoStack.pop()!;
    this.selectedId = null;
    this.callbacks.onSelectionChange?.(null);
    this.callbacks.onDrawingsChange?.(this.drawings);
    this.emitHistory();
    this.scheduleRender();
  }

  public redo() {
    if (!this.redoStack.length) return;
    this.undoStack.push(this.cloneList(this.drawings));
    this.drawings = this.redoStack.pop()!;
    this.selectedId = null;
    this.callbacks.onSelectionChange?.(null);
    this.callbacks.onDrawingsChange?.(this.drawings);
    this.emitHistory();
    this.scheduleRender();
  }

  public fitContent() {
    if (!this.bars.length) {
      this.scheduleRender();
      return;
    }
    const visibleCount = Math.min(this.bars.length, 130);
    this.barSpacing = clamp(this.plotWidth / (visibleCount + this.rightOffsetBars), 4, 24);
    this.rightEdgeFloatIndex = this.bars.length - 1 + this.rightOffsetBars;
    this.priceAutoFit = true;
    this.computeVisiblePriceRange();
    this.scheduleRender();
  }

  public scrollToEpoch(epochSec: number) {
    if (!this.bars.length) return;
    if (this.panAnimId) {
      cancelAnimationFrame(this.panAnimId);
      this.panAnimId = 0;
    }
    const rawIdx = this.epochToFloatIndex(epochSec);
    const idx = clamp(rawIdx, 0, this.bars.length - 1);
    const barsOnScreen = this.plotWidth / this.barSpacing;
    this.rightEdgeFloatIndex = clamp(
      idx + barsOnScreen * 0.5,
      Math.min(this.bars.length - 1, 5),
      this.bars.length - 1 + this.rightOffsetBars,
    );
    this.priceAutoFit = true;
    this.computeVisiblePriceRange();
    this.scheduleRender();
  }

  public scrollToSpan(startEpoch: number, endEpoch?: number) {
    if (!this.bars.length) return;
    if (this.panAnimId) {
      cancelAnimationFrame(this.panAnimId);
      this.panAnimId = 0;
    }
    const idx1 = clamp(this.epochToFloatIndex(startEpoch), 0, this.bars.length - 1);
    const idx2 = clamp(this.epochToFloatIndex(endEpoch ?? startEpoch), 0, this.bars.length - 1);
    const spanBars = Math.abs(idx2 - idx1);
    const barsOnScreen = this.plotWidth / this.barSpacing;
    if (spanBars > barsOnScreen * 0.7 && this.plotWidth > 0) {
      this.barSpacing = clamp(this.plotWidth / (spanBars * 1.65), 3, 28);
    }
    const midIdx = (idx1 + idx2) / 2;
    const nextBarsOnScreen = this.plotWidth / this.barSpacing;
    const targetRight = clamp(
      midIdx + nextBarsOnScreen * 0.5,
      Math.min(this.bars.length - 1, 5),
      this.bars.length - 1 + this.rightOffsetBars,
    );
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || Math.abs(targetRight - this.rightEdgeFloatIndex) < 0.25) {
      this.rightEdgeFloatIndex = targetRight;
      this.priceAutoFit = true;
      this.computeVisiblePriceRange();
      this.scheduleRender();
      return;
    }
    const startRight = this.rightEdgeFloatIndex;
    const startTime = performance.now();
    const duration = 240;
    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      this.rightEdgeFloatIndex = startRight + (targetRight - startRight) * eased;
      this.priceAutoFit = true;
      this.computeVisiblePriceRange();
      this.render();
      if (t < 1) {
        this.panAnimId = requestAnimationFrame(step);
      } else {
        this.panAnimId = 0;
      }
    };
    this.panAnimId = requestAnimationFrame(step);
  }

  public exportPng(): string {
    this.dirtyBase = true;
    this.dirtyData = true;
    this.dirtyUi = true;
    this.render();
    const out = document.createElement('canvas');
    out.width = this.baseCanvas.width;
    out.height = this.baseCanvas.height;
    const octx = out.getContext('2d');
    if (octx) {
      octx.drawImage(this.baseCanvas, 0, 0);
      octx.drawImage(this.dataCanvas, 0, 0);
      octx.drawImage(this.uiCanvas, 0, 0);
      return out.toDataURL('image/png');
    }
    return this.baseCanvas.toDataURL('image/png');
  }

  public destroy() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.panAnimId) cancelAnimationFrame(this.panAnimId);
    if (this.countdownTimer) clearInterval(this.countdownTimer);
    if (this.dprMql) {
      this.dprMql.removeEventListener('change', this.onDprChange);
      this.dprMql = null;
    }
    this.ro.disconnect();
    this.unbindEvents();
    this.baseCanvas.remove();
    this.dataCanvas.remove();
    this.uiCanvas.remove();
  }

  // --- History ---

  private cloneList(list: readonly DrawingObject[]): DrawingObject[] {
    return list.map((d) => ({ ...d, points: d.points.map((p) => ({ ...p })) }));
  }

  private pushUndo() {
    this.undoStack.push(this.cloneList(this.drawings));
    if (this.undoStack.length > 50) this.undoStack.shift();
    this.redoStack = [];
    this.emitHistory();
  }

  private emitHistory() {
    this.callbacks.onHistoryChange?.(this.undoStack.length > 0, this.redoStack.length > 0);
  }

  // --- Coordinate Mapping ---

  private indexToX(idx: number): number {
    return this.plotWidth - (this.rightEdgeFloatIndex - idx) * this.barSpacing;
  }

  private xToFloatIndex(x: number): number {
    return this.rightEdgeFloatIndex - (this.plotWidth - x) / this.barSpacing;
  }

  private epochToFloatIndex(epoch: number): number {
    const n = this.bars.length;
    if (n === 0) return 0;
    const tfSec = tfToSeconds(this.timeframe);
    if (epoch <= this.bars[0].time) {
      return (epoch - this.bars[0].time) / tfSec;
    }
    if (epoch >= this.bars[n - 1].time) {
      return n - 1 + (epoch - this.bars[n - 1].time) / tfSec;
    }
    let lo = 0;
    let hi = n - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (this.bars[mid].time === epoch) return mid;
      if (this.bars[mid].time < epoch) lo = mid + 1;
      else hi = mid - 1;
    }
    const i0 = Math.max(0, hi);
    const i1 = Math.min(n - 1, lo);
    const t0 = this.bars[i0].time;
    const t1 = this.bars[i1].time;
    if (t1 === t0) return i0;
    return i0 + (epoch - t0) / (t1 - t0);
  }

  private floatIndexToEpoch(idx: number): number {
    const n = this.bars.length;
    if (n === 0) return Math.floor(Date.now() / 1000);
    const tfSec = tfToSeconds(this.timeframe);
    if (idx <= 0) return Math.round(this.bars[0].time + idx * tfSec);
    if (idx >= n - 1) return Math.round(this.bars[n - 1].time + (idx - (n - 1)) * tfSec);
    const i0 = Math.floor(idx);
    const frac = idx - i0;
    const t0 = this.bars[i0].time;
    const t1 = this.bars[Math.min(n - 1, i0 + 1)].time;
    return Math.round(t0 + frac * (t1 - t0));
  }

  private epochToX(epoch: number): number {
    return this.indexToX(this.epochToFloatIndex(epoch));
  }

  private priceToY(price: number): number {
    const span = this.viewPriceMax - this.viewPriceMin || 1;
    return this.plotHeight * (1 - (price - this.viewPriceMin) / span);
  }

  private yToPrice(y: number): number {
    const span = this.viewPriceMax - this.viewPriceMin || 1;
    return this.viewPriceMin + (1 - y / this.plotHeight) * span;
  }

  private pointToXY(pt: DrawingPoint): { x: number; y: number } {
    return { x: this.epochToX(pt.epoch), y: this.priceToY(pt.price) };
  }

  private computeLocalAtr14(barIdx: number): number {
    if (!this.bars.length) return 0;
    const end = clamp(barIdx, 0, this.bars.length - 1);
    const start = Math.max(0, end - 13);
    let sum = 0;
    let count = 0;
    for (let i = start; i <= end; i++) {
      const b = this.bars[i];
      const prevClose = i > 0 ? this.bars[i - 1].close : b.open;
      const tr = Math.max(b.high - b.low, Math.abs(b.high - prevClose), Math.abs(b.low - prevClose));
      sum += tr;
      count++;
    }
    return count > 0 ? sum / count : 0;
  }

  private computeSnapPoint(
    x: number,
    y: number,
  ): { x: number; y: number; epoch: number; price: number; snapped: boolean; ohlcPart?: string } {
    const rawIdx = this.xToFloatIndex(x);
    const rawEpoch = this.floatIndexToEpoch(rawIdx);
    const rawPrice = this.yToPrice(y);

    const effectiveMode: MagnetMode = this.shiftHeld
      ? (this.magnetMode === 'off' ? 'weak' : 'off')
      : this.magnetMode;

    if (effectiveMode === 'off') {
      if (this.drillMode && this.activeTool !== 'cursor' && this.activeTool !== 'measure' && this.bars.length) {
        const barIdx = clamp(Math.round(rawIdx), 0, this.bars.length - 1);
        const bar = this.bars[barIdx];
        const barX = this.indexToX(barIdx);
        if (Math.abs(x - barX) <= Math.max(10, this.barSpacing * 0.6)) {
          const atrTol = this.computeLocalAtr14(barIdx) * 0.12;
          const candidates: Array<{ price: number; tag: string }> = [
            { price: bar.high, tag: `H ${this.formatDisplayPrice(bar.high)} · Wick` },
            { price: bar.low, tag: `L ${this.formatDisplayPrice(bar.low)} · Wick` },
            { price: bar.open, tag: `O ${this.formatDisplayPrice(bar.open)} · Open` },
            { price: bar.close, tag: `C ${this.formatDisplayPrice(bar.close)} · Close` },
          ];
          let best: { price: number; tag: string } | null = null;
          let bestDy = Infinity;
          for (const c of candidates) {
            const py = this.priceToY(c.price);
            const dy = Math.abs(y - py);
            const dp = Math.abs(rawPrice - c.price);
            if ((dy <= 10 || (atrTol > 0 && dp <= atrTol)) && dy < bestDy) {
              bestDy = dy;
              best = c;
            }
          }
          if (best) {
            return {
              x: barX,
              y: this.priceToY(best.price),
              epoch: bar.time,
              price: best.price,
              snapped: true,
              ohlcPart: best.tag,
            };
          }
        }
      }
      return { x, y, epoch: rawEpoch, price: rawPrice, snapped: false };
    }

    if (!this.bars.length) {
      return { x, y, epoch: rawEpoch, price: rawPrice, snapped: false };
    }

    const barIdx = clamp(Math.round(rawIdx), 0, this.bars.length - 1);
    const bar = this.bars[barIdx];
    const barX = this.indexToX(barIdx);
    const candidates: Array<{ price: number; tag: string }> = [
      { price: bar.open, tag: `O ${this.formatDisplayPrice(bar.open)} · Open` },
      { price: bar.high, tag: `H ${this.formatDisplayPrice(bar.high)} · Wick` },
      { price: bar.low, tag: `L ${this.formatDisplayPrice(bar.low)} · Wick` },
      { price: bar.close, tag: `C ${this.formatDisplayPrice(bar.close)} · Close` },
    ];

    let best = candidates[0];
    let bestDist = Infinity;
    for (const c of candidates) {
      const py = this.priceToY(c.price);
      const d = Math.hypot(x - barX, y - py);
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    }

    if (effectiveMode === 'weak' && bestDist > 18) {
      return { x, y, epoch: rawEpoch, price: rawPrice, snapped: false };
    }

    return {
      x: barX,
      y: this.priceToY(best.price),
      epoch: bar.time,
      price: best.price,
      snapped: true,
      ohlcPart: best.tag,
    };
  }

  // --- Rendering ---

  private scheduleRender(flags: { base?: boolean; data?: boolean; ui?: boolean } = { base: true, data: true, ui: true }) {
    if (flags.base) this.dirtyBase = true;
    if (flags.data) this.dirtyData = true;
    if (flags.ui) this.dirtyUi = true;
    if (this.rafId) return;
    this.rafId = requestAnimationFrame(() => {
      this.rafId = 0;
      this.render();
    });
  }

  private computeVisiblePriceRange() {
    if (!this.priceAutoFit) {
      this.viewPriceMin = this.manualPriceMin;
      this.viewPriceMax = this.manualPriceMax;
      return;
    }
    if (!this.bars.length) {
      this.viewPriceMin = 20000;
      this.viewPriceMax = 21000;
      return;
    }
    let leftIdx = Math.max(0, Math.floor(this.xToFloatIndex(0)));
    let rightIdx = Math.min(this.bars.length - 1, Math.ceil(this.xToFloatIndex(this.plotWidth)));
    if (leftIdx > rightIdx) {
      rightIdx = this.bars.length - 1;
      leftIdx = Math.max(0, rightIdx - 80);
    }
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = leftIdx; i <= rightIdx; i++) {
      const b = this.bars[i];
      if (!b || !Number.isFinite(b.low) || !Number.isFinite(b.high) || b.low <= 0) continue;
      if (b.low < lo) lo = b.low;
      if (b.high > hi) hi = b.high;
    }
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) {
      lo = this.bars[0].low;
      hi = this.bars[0].high;
    }
    if (hi === lo) {
      hi += 10;
      lo -= 10;
    }
    const pad = (hi - lo) * 0.1;
    this.viewPriceMin = lo - pad;
    this.viewPriceMax = hi + pad;
  }

  public render() {
    this.computeVisiblePriceRange();

    if (this.bars.length > 0 && this.callbacks.onVisibleRangeChange) {
      const startIndex = Math.max(0, Math.floor(this.xToFloatIndex(0)));
      const endIndex = Math.min(this.bars.length - 1, Math.ceil(this.xToFloatIndex(this.plotWidth)));
      if (endIndex >= startIndex) {
        const key = `${startIndex}:${endIndex}:${this.bars.length}`;
        if (key !== this.lastEmittedRangeKey) {
          this.lastEmittedRangeKey = key;
          this.callbacks.onVisibleRangeChange({
            startIndex,
            endIndex,
            startEpoch: this.bars[startIndex].time,
            endEpoch: this.bars[endIndex].time,
          });
        }
      }
    }

    if (this.dirtyBase) {
      this.dirtyBase = false;
      this.renderBase();
    }
    if (this.dirtyData) {
      this.dirtyData = false;
      this.renderData();
    }
    if (this.dirtyUi) {
      this.dirtyUi = false;
      this.renderUi();
    }
  }

  private renderBase() {
    const ctx = this.baseCtx;
    const pw = this.plotWidth;
    const ph = this.plotHeight;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    this.applyLtr(ctx);

    ctx.fillStyle = this.palette.bg;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, pw, ph);
    ctx.clip();

    if (this.settings.watermark) {
      this.drawWatermark(ctx, pw, ph);
    }
    if (this.indicators.killzones) {
      this.drawKillzones(ctx, ph);
    }
    if (this.indicators.pdhl) {
      this.drawPdhl(ctx, pw);
    }

    ctx.restore();

    this.drawPriceAxis(ctx, pw, ph);
    this.drawTimeAxis(ctx, pw, ph);

    ctx.restore();
  }

  private renderData() {
    const ctx = this.dataCtx;
    const pw = this.plotWidth;
    const ph = this.plotHeight;
    ctx.save();
    ctx.clearRect(0, 0, this.dataCanvas.width, this.dataCanvas.height);
    ctx.scale(this.dpr, this.dpr);
    this.applyLtr(ctx);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, pw, ph);
    ctx.clip();

    if (this.indicators.volume) {
      this.drawVolume(ctx, ph);
    }

    this.drawExternalOverlays(ctx, pw, ph);
    this.drawPriceSeries(ctx);
    this.drawBrackets(ctx, pw);

    if (this.indicators.swings) {
      this.drawSwings(ctx);
    }
    if (this.settings.hiloTags) {
      this.drawVisibleHiLoTags(ctx);
    }

    this.drawLastPriceLine(ctx, pw);

    if (!this.hideAllDrawings) {
      for (const d of this.drawings) {
        if (!d.hidden) this.drawObject(ctx, d, d.id === this.selectedId);
      }
    }

    ctx.restore();
    this.drawLastPricePill(ctx, pw);
    ctx.restore();
  }

  private renderUi() {
    const ctx = this.uiCtx;
    const pw = this.plotWidth;
    const ph = this.plotHeight;
    ctx.save();
    ctx.clearRect(0, 0, this.uiCanvas.width, this.uiCanvas.height);
    ctx.scale(this.dpr, this.dpr);
    this.applyLtr(ctx);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, pw, ph);
    ctx.clip();

    if (!this.hideAllDrawings && this.draftDrawing) {
      this.drawObject(ctx, this.draftDrawing, false);
      if (this.predictedPoints.length > 0 && (this.draftDrawing.tool === 'brush' || this.draftDrawing.tool === 'highlighter')) {
        const lastSaved = this.draftDrawing.points[this.draftDrawing.points.length - 1];
        if (lastSaved) {
          ctx.save();
          ctx.strokeStyle = this.adaptColor(this.draftDrawing.borderColor);
          ctx.lineWidth = this.draftDrawing.tool === 'highlighter' ? Math.max(8, this.draftDrawing.lineWidth * 4) : this.draftDrawing.lineWidth;
          ctx.globalAlpha = this.draftDrawing.tool === 'highlighter' ? 0.2 : 0.45;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          const p0 = this.pointToXY(lastSaved);
          ctx.moveTo(p0.x, p0.y);
          for (const pp of this.predictedPoints) {
            const pxy = this.pointToXY(pp);
            ctx.lineTo(pxy.x, pxy.y);
          }
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    if (this.measureStart && this.measureEnd) {
      this.drawMeasureBox(ctx, this.measureStart, this.measureEnd);
    }

    if (this.activeBracketDrag) {
      this.drawActiveBracketDragGhost(ctx, pw);
    }

    const crosshair = this.getCrosshairTarget();
    if (crosshair) {
      const { cx, cy } = crosshair;
      ctx.save();
      ctx.strokeStyle = this.selectBarCutMode ? this.palette.accent : this.palette.crosshair;
      ctx.lineWidth = this.selectBarCutMode ? 1.5 : 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, ph);
      if (!this.selectBarCutMode) {
        ctx.moveTo(0, cy);
        ctx.lineTo(pw, cy);
      }
      ctx.stroke();
      ctx.restore();

      if (this.snappedPoint) {
        ctx.save();
        ctx.strokeStyle = this.palette.accent;
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.arc(this.snappedPoint.x, this.snappedPoint.y, 4.5, 0, Math.PI * 2);
        ctx.stroke();
        if (this.drillMode && this.snappedPoint.ohlcPart && this.activeTool !== 'cursor') {
          ctx.font = `600 10px ${this.fontMono}`;
          const tw = ctx.measureText(this.snappedPoint.ohlcPart).width + 12;
          const rx = clamp(this.snappedPoint.x + 10, 6, Math.max(6, pw - tw - 6));
          const ry = clamp(this.snappedPoint.y - 22, 6, Math.max(6, ph - 22));
          ctx.fillStyle = this.palette.crosshairPillBg;
          ctx.beginPath();
          ctx.roundRect(rx, ry, tw, 18, 4);
          ctx.fill();
          ctx.fillStyle = this.palette.crosshairPillText;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(this.snappedPoint.ohlcPart, rx + 6, ry + 9);
        }
        ctx.restore();
      }
    }

    ctx.restore();
    this.drawCrosshairPills(ctx, pw, ph);
    if (this.activeBracketDrag) {
      const dragP = this.activeBracketDrag.dragPrice;
      const cy = clamp(this.priceToY(dragP), 10, ph - 10);
      const partColor =
        this.activeBracketDrag.part === 'target'
          ? this.palette.green
          : this.activeBracketDrag.part === 'stop'
            ? this.palette.red
            : this.palette.blue;
      ctx.save();
      ctx.fillStyle = partColor;
      ctx.fillRect(pw + 2, cy - 9, RIGHT_GUTTER - 4, 18);
      ctx.fillStyle = this.palette.badgeTextOnColor;
      ctx.font = `600 10.5px ${this.fontMono}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.formatDisplayPrice(dragP), pw + RIGHT_GUTTER / 2, cy);
      ctx.restore();
    }
    ctx.restore();
  }

  private drawWatermark(ctx: CanvasRenderingContext2D, pw: number, ph: number) {
    ctx.save();
    ctx.fillStyle = this.palette.watermark;
    ctx.font = `700 42px ${this.fontSans}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${this.symbolLabel} · ${this.timeframe.toUpperCase()}`, pw / 2, ph / 2);
    ctx.restore();
  }

  private drawKillzones(ctx: CanvasRenderingContext2D, ph: number) {
    if (!this.bars.length) return;
    const leftIdx = Math.max(0, Math.floor(this.xToFloatIndex(0)));
    const rightIdx = Math.min(this.bars.length - 1, Math.ceil(this.xToFloatIndex(this.plotWidth)));

    let runStart = -1;
    const flushRun = (endIdx: number) => {
      if (runStart < 0) return;
      const x1 = this.indexToX(runStart) - this.barSpacing * 0.5;
      const x2 = this.indexToX(endIdx) + this.barSpacing * 0.5;
      ctx.save();
      ctx.fillStyle = this.palette.killzoneFill;
      ctx.fillRect(x1, 0, Math.max(2, x2 - x1), ph);
      ctx.fillStyle = this.palette.killzoneText;
      ctx.font = `600 10px ${this.fontSans}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('NY AM KZ', x1 + 4, 34);
      ctx.restore();
      runStart = -1;
    };

    for (let i = leftIdx; i <= rightIdx; i++) {
      const min = getNyMinutesOfDay(this.bars[i].time);
      const inKz = isMinuteInRange(min, NY_AM_WINDOW.startMin, NY_AM_WINDOW.endMin);
      if (inKz && runStart < 0) runStart = i;
      else if (!inKz && runStart >= 0) flushRun(i - 1);
    }
    flushRun(rightIdx);
  }

  private drawVolume(ctx: CanvasRenderingContext2D, ph: number) {
    if (!this.bars.length) return;
    const leftIdx = Math.max(0, Math.floor(this.xToFloatIndex(0)));
    const rightIdx = Math.min(this.bars.length - 1, Math.ceil(this.xToFloatIndex(this.plotWidth)));
    let maxVol = 0;
    for (let i = leftIdx; i <= rightIdx; i++) {
      if (this.bars[i].volume > maxVol) maxVol = this.bars[i].volume;
    }
    if (maxVol <= 0) return;
    const volMaxH = ph * 0.14;
    const bw = Math.max(1, this.barSpacing * 0.7);
    ctx.save();
    for (let i = leftIdx; i <= rightIdx; i++) {
      const b = this.bars[i];
      const h = (b.volume / maxVol) * volMaxH;
      const x = this.indexToX(i) - bw / 2;
      ctx.fillStyle = b.close >= b.open ? this.palette.volumeBull : this.palette.volumeBear;
      ctx.fillRect(x, ph - h, bw, h);
    }
    ctx.restore();
  }

  private drawPdhl(ctx: CanvasRenderingContext2D, pw: number) {
    if (!this.bars.length) return;
    const leftIdx = Math.max(0, Math.floor(this.xToFloatIndex(0)));
    const rightIdx = Math.min(this.bars.length - 1, Math.ceil(this.xToFloatIndex(this.plotWidth)));
    const curDate = getNyDateIso(this.bars[rightIdx].time);
    let prevDate = '';
    let pdh = -Infinity;
    let pdl = Infinity;
    for (let i = rightIdx; i >= Math.max(0, leftIdx - 400); i--) {
      const d = getNyDateIso(this.bars[i].time);
      if (d === curDate) continue;
      if (!prevDate) prevDate = d;
      if (d !== prevDate) break;
      if (this.bars[i].high > pdh) pdh = this.bars[i].high;
      if (this.bars[i].low < pdl) pdl = this.bars[i].low;
    }
    if (!Number.isFinite(pdh) || !Number.isFinite(pdl)) return;

    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1;
    ctx.font = `600 10px ${this.fontSans}`;
    ctx.textBaseline = 'bottom';
    ctx.textAlign = 'right';

    const yH = this.priceToY(pdh);
    ctx.strokeStyle = this.palette.blue;
    ctx.beginPath();
    ctx.moveTo(0, yH);
    ctx.lineTo(pw, yH);
    ctx.stroke();
    ctx.fillStyle = this.palette.blue;
    ctx.fillText(`PDH ${this.formatDisplayPrice(pdh)}`, pw - 8, yH - 3);

    const yL = this.priceToY(pdl);
    ctx.strokeStyle = this.palette.amber;
    ctx.beginPath();
    ctx.moveTo(0, yL);
    ctx.lineTo(pw, yL);
    ctx.stroke();
    ctx.fillStyle = this.palette.amber;
    ctx.fillText(`PDL ${this.formatDisplayPrice(pdl)}`, pw - 8, yL - 3);
    ctx.restore();
  }

  private drawSwings(ctx: CanvasRenderingContext2D) {
    if (this.bars.length < 3) return;
    const leftIdx = Math.max(1, Math.floor(this.xToFloatIndex(0)));
    const rightIdx = Math.min(this.bars.length - 2, Math.ceil(this.xToFloatIndex(this.plotWidth)));
    ctx.save();
    ctx.font = `600 10px ${this.fontSans}`;
    ctx.textAlign = 'center';
    for (let i = leftIdx; i <= rightIdx; i++) {
      const prev = this.bars[i - 1];
      const cur = this.bars[i];
      const next = this.bars[i + 1];
      const x = this.indexToX(i);
      if (cur.high > prev.high && cur.high > next.high) {
        const y = this.priceToY(cur.high) - 6;
        ctx.fillStyle = this.palette.red;
        ctx.textBaseline = 'bottom';
        ctx.fillText('SH', x, y);
      }
      if (cur.low < prev.low && cur.low < next.low) {
        const y = this.priceToY(cur.low) + 6;
        ctx.fillStyle = this.palette.green;
        ctx.textBaseline = 'top';
        ctx.fillText('SL', x, y);
      }
    }
    ctx.restore();
  }

  private drawPillBadge(
    ctx: CanvasRenderingContext2D,
    text: string,
    cx: number,
    cy: number,
    bgColor: string,
    textColor: string,
    borderColor?: string,
  ): { x: number; y: number; w: number; h: number } {
    ctx.save();
    ctx.font = `600 10px ${this.fontSans}`;
    const tw = ctx.measureText(text).width;
    const w = tw + 12;
    const h = 18;
    const x = cx - w / 2;
    const y = cy - h / 2;
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 4);
    ctx.fill();
    if (borderColor) {
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy);
    ctx.restore();
    return { x, y, w, h };
  }

  private drawExternalOverlays(ctx: CanvasRenderingContext2D, pw: number, _ph: number) {
    // Reserve top-left OHLC status line region so overlay pills never collide with NQ=F · 5M header
    const drawnLabelRects: Array<{ x: number; y: number; w: number; h: number }> = [
      { x: 0, y: 0, w: Math.min(340, pw * 0.48), h: 52 },
    ];
    const collides = (cx: number, cy: number, w = 84, h = 18) =>
      drawnLabelRects.some(
        (r) => Math.abs(cx - (r.x + r.w / 2)) < (w + r.w) * 0.48 && Math.abs(cy - (r.y + r.h / 2)) < h + 4,
      );
    const placeLabelY = (cx: number, startY: number, preferDown: boolean, label?: string): number => {
      const estW = label ? Math.max(48, label.length * 6.4 + 14) : 84;
      let ly = clamp(startY, 14, Math.max(14, this.plotHeight - 14));
      for (let attempt = 0; attempt < 6 && collides(cx, ly, estW, 18); attempt++) {
        ly += preferDown ? 22 : -22;
        if (ly < 14 || ly > this.plotHeight - 14) {
          ly = clamp(startY + (preferDown ? -22 : 22) * (attempt + 1), 14, Math.max(14, this.plotHeight - 14));
        }
      }
      return ly;
    };

    for (const ov of this.overlays) {
      ctx.save();
      if (ov.opacity !== undefined) ctx.globalAlpha = ov.opacity;
      const semColor =
        ov.direction === 'bull'
          ? this.palette.green
          : ov.direction === 'bear'
            ? this.palette.red
            : this.adaptColor(ov.color);

      if (ov.kind === 'box' && ov.startEpoch !== undefined && ov.endEpoch !== undefined && ov.high !== undefined && ov.low !== undefined) {
        const x1 = this.epochToX(ov.startEpoch);
        const x2 = this.epochToX(ov.endEpoch);
        const y1 = this.priceToY(ov.high);
        const y2 = this.priceToY(ov.low);
        const bx = Math.min(x1, x2);
        const by = Math.min(y1, y2);
        const bw = Math.max(2, Math.abs(x2 - x1));
        const bh = Math.max(2, Math.abs(y2 - y1));
        ctx.fillStyle = ov.fill && this.themeMode === 'light' ? ov.fill : hexToRgba(semColor, this.palette.zoneFillAlpha);
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = semColor;
        ctx.lineWidth = 1;
        if (ov.dashed) ctx.setLineDash([4, 4]);
        ctx.strokeRect(bx, by, bw, bh);
        if (ov.showMidline) {
          ctx.save();
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(bx, by + bh / 2);
          ctx.lineTo(bx + bw, by + bh / 2);
          ctx.stroke();
          ctx.restore();
        }
        if (ov.label) {
          const midX = clamp(bx + bw / 2, 46, Math.max(46, pw - 46));
          const preferDown = ov.direction === 'bear';
          const ly = placeLabelY(midX, preferDown ? by + bh + 12 : by - 12, preferDown, ov.label);
          drawnLabelRects.push(
            this.drawPillBadge(
              ctx,
              ov.label,
              midX,
              ly,
              this.themeMode === 'dark' ? this.palette.pillBg : semColor,
              this.themeMode === 'dark' ? this.palette.pillText : '#ffffff',
              this.themeMode === 'dark' ? semColor : undefined,
            ),
          );
        }
      } else if (ov.kind === 'hline' && ov.price !== undefined) {
        if (ov.originBarIndex !== undefined && ov.triggerBarIndex !== undefined && this.bars.length > 0) {
          const x1 = this.indexToX(ov.originBarIndex);
          const x2 = this.indexToX(ov.triggerBarIndex);
          const y1 = this.priceToY(ov.price);
          const y2 = this.priceToY(ov.endPrice ?? ov.price);

          if (ov.runRange) {
            const r0 = clamp(Math.min(ov.runRange[0], ov.runRange[1]), 0, this.bars.length - 1);
            const r1 = clamp(Math.max(ov.runRange[0], ov.runRange[1]), 0, this.bars.length - 1);
            let rHigh = -Infinity;
            let rLow = Infinity;
            for (let ri = r0; ri <= r1; ri++) {
              if (this.bars[ri].high > rHigh) rHigh = this.bars[ri].high;
              if (this.bars[ri].low < rLow) rLow = this.bars[ri].low;
            }
            if (rHigh > -Infinity && rLow < Infinity) {
              const rx1 = this.indexToX(r0) - this.barSpacing * 0.4;
              const rx2 = this.indexToX(r1) + this.barSpacing * 0.4;
              const ry1 = this.priceToY(rHigh);
              const ry2 = this.priceToY(rLow);
              ctx.fillStyle = hexToRgba(semColor, 0.08);
              ctx.fillRect(rx1, Math.min(ry1, ry2), Math.max(4, rx2 - rx1), Math.max(4, Math.abs(ry2 - ry1)));
            }
          }

          ctx.strokeStyle = semColor;
          ctx.lineWidth = 1.75;
          if (ov.dashed) ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          ctx.setLineDash([]);

          // 3px origin anchor dot
          ctx.fillStyle = semColor;
          ctx.beginPath();
          ctx.arc(x1, y1, 3, 0, Math.PI * 2);
          ctx.fill();

          // Trigger marker
          const mType = ov.markerType ?? 'dot';
          if (mType === 'check') {
            ctx.beginPath();
            ctx.arc(x2, y2, 7, 0, Math.PI * 2);
            ctx.fillStyle = semColor;
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.font = `700 9px ${this.fontSans}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('✔', x2, y2 + 0.5);
          } else if (mType === 'tri-up') {
            ctx.beginPath();
            ctx.moveTo(x2, y2 - 5);
            ctx.lineTo(x2 - 4.5, y2 + 3.5);
            ctx.lineTo(x2 + 4.5, y2 + 3.5);
            ctx.closePath();
            ctx.fill();
          } else if (mType === 'tri-down') {
            ctx.beginPath();
            ctx.moveTo(x2, y2 + 5);
            ctx.lineTo(x2 - 4.5, y2 - 3.5);
            ctx.lineTo(x2 + 4.5, y2 - 3.5);
            ctx.closePath();
            ctx.fill();
          } else if (mType === 'tick') {
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x2, y2 - 5);
            ctx.lineTo(x2, y2 + 5);
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.arc(x2, y2, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }

          if (ov.label) {
            const mx = clamp((x1 + x2) / 2, 48, Math.max(48, pw - 48));
            const preferDown = ov.direction === 'bear';
            const ly = placeLabelY(mx, preferDown ? Math.max(y1, y2) + 14 : Math.min(y1, y2) - 14, preferDown, ov.label);
            drawnLabelRects.push(
              this.drawPillBadge(
                ctx,
                ov.label,
                mx,
                ly,
                this.themeMode === 'dark' ? this.palette.pillBg : semColor,
                this.themeMode === 'dark' ? this.palette.pillText : '#ffffff',
                this.themeMode === 'dark' ? semColor : undefined,
              ),
            );
          }
        } else {
          const y = this.priceToY(ov.price);
          ctx.strokeStyle = semColor;
          ctx.lineWidth = 1.25;
          if (ov.dashed) ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(pw, y);
          ctx.stroke();
          if (ov.label) {
            const lx = clamp(pw - 96, 48, Math.max(48, pw - 48));
            const ly = placeLabelY(lx, y - 12, false, ov.label);
            drawnLabelRects.push(
              this.drawPillBadge(
                ctx,
                ov.label,
                lx,
                ly,
                this.themeMode === 'dark' ? this.palette.pillBg : semColor,
                this.themeMode === 'dark' ? this.palette.pillText : '#ffffff',
                this.themeMode === 'dark' ? semColor : undefined,
              ),
            );
          }
        }
      } else if (ov.kind === 'marker' && ov.epoch !== undefined && ov.price !== undefined) {
        const x = this.epochToX(ov.epoch);
        const y = this.priceToY(ov.price);
        ctx.fillStyle = semColor;
        ctx.beginPath();
        ctx.arc(x, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        if (ov.label) {
          const mx = clamp(x + 36, 44, Math.max(44, pw - 44));
          const my = placeLabelY(mx, y - 12, false, ov.label);
          drawnLabelRects.push(
            this.drawPillBadge(
              ctx,
              ov.label,
              mx,
              my,
              this.themeMode === 'dark' ? this.palette.pillBg : semColor,
              this.themeMode === 'dark' ? this.palette.pillText : '#ffffff',
              this.themeMode === 'dark' ? semColor : undefined,
            ),
          );
        }
      }

      if (ov.anatomySteps?.length && this.bars.length > 0) {
        const circled = ['①', '②', '③'] as const;
        for (let si = 0; si < ov.anatomySteps.length; si++) {
          const st = ov.anatomySteps[si];
          const sx = this.indexToX(st.barIndex);
          const sy = this.priceToY(st.price);
          const badgeText = `${circled[(st.step - 1) % 3]} ${st.text}`;
          ctx.font = `600 10px ${this.fontSans}`;
          const bw = ctx.measureText(badgeText).width + 14;
          // Place ② opposite the midpoint Example pill (bear puts pill below -> place ② above; bull puts pill above -> place ② below)
          const above = st.step === 2 ? ov.direction === 'bear' : true;
          let py = above ? sy - 26 : sy + 26;
          const px = clamp(sx, bw / 2 + 6, Math.max(bw / 2 + 6, pw - bw / 2 - 6));
          for (let attempt = 0; attempt < 4 && collides(px, py, bw, 22); attempt++) {
            py += above ? -24 : 24;
          }
          py = clamp(py, 14, Math.max(14, this.plotHeight - 14));

          // Leader line & candle anchor dot
          ctx.save();
          ctx.strokeStyle = this.palette.accent;
          ctx.lineWidth = 1;
          ctx.setLineDash([2, 2]);
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(px, py);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = this.palette.accent;
          ctx.beginPath();
          ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          drawnLabelRects.push(
            this.drawPillBadge(
              ctx,
              badgeText,
              px,
              py,
              this.palette.pillBg,
              this.palette.pillText,
              this.palette.accent,
            ),
          );
        }
      }
      ctx.restore();
    }
  }

  private clampBracketPrice(
    br: PositionBracket,
    part: 'entry' | 'stop' | 'target',
    rawPrice: number,
  ): number {
    const tick = br.tickSize ?? 0.25;
    let p = Math.round(rawPrice / tick) * tick;
    if (br.direction === 'LONG') {
      if (part === 'stop') p = Math.min(p, br.entryPrice - tick);
      else if (part === 'target') p = Math.max(p, br.entryPrice + tick);
      else if (br.stopPrice < br.targetPrice) {
        p = clamp(p, br.stopPrice + tick, br.targetPrice - tick);
      }
    } else {
      if (part === 'stop') p = Math.max(p, br.entryPrice + tick);
      else if (part === 'target') p = Math.min(p, br.entryPrice - tick);
      else if (br.targetPrice < br.stopPrice) {
        p = clamp(p, br.targetPrice + tick, br.stopPrice - tick);
      }
    }
    return p;
  }

  private formatBracketHudLabel(
    br: PositionBracket,
    part: 'entry' | 'stop' | 'target',
    overridePrice?: number,
  ): string {
    const entry = part === 'entry' && overridePrice !== undefined ? overridePrice : br.entryPrice;
    const stop = part === 'stop' && overridePrice !== undefined ? overridePrice : br.stopPrice;
    const target = part === 'target' && overridePrice !== undefined ? overridePrice : br.targetPrice;

    if (part === 'entry') {
      return br.isPending
        ? `${br.direction === 'LONG' ? 'BUY' : 'SELL'} ${br.orderType ?? 'LIMIT'} ${br.label || ''} @ ${this.formatDisplayPrice(entry)}`
        : `${br.label || br.direction} Entry ${this.formatDisplayPrice(entry)}`;
    }

    const riskPts = Math.max(0.25, Math.abs(entry - stop));
    const rewardPts = Math.abs(target - entry);
    const rr = rewardPts / riskPts;
    const mult = (br.pointValue ?? 0) * (br.contracts ?? 0);
    const tpUsd = rewardPts * mult;
    const slUsd = riskPts * mult;
    const eq = br.accountEquity ?? 0;

    if (part === 'target') {
      const pctTxt = eq > 0 && mult > 0 ? ` (+${((tpUsd / eq) * 100).toFixed(2)}%)` : '';
      if (mult > 0) {
        return this.hideDollars
          ? `TP${pctTxt} · +${rr.toFixed(2)}R`
          : `TP +$${tpUsd.toFixed(0)}${pctTxt} · +${rr.toFixed(2)}R`;
      }
      return `TP ${this.formatDisplayPrice(target)} · +${rr.toFixed(2)}R`;
    }

    const pctTxt = eq > 0 && mult > 0 ? ` (-${((slUsd / eq) * 100).toFixed(2)}%)` : '';
    if (mult > 0) {
      return this.hideDollars
        ? `SL${pctTxt} · -1.00R`
        : `SL -$${slUsd.toFixed(0)}${pctTxt} · -1.00R`;
    }
    return `SL ${this.formatDisplayPrice(stop)} · -1.00R`;
  }

  private drawActiveBracketDragGhost(ctx: CanvasRenderingContext2D, pw: number) {
    if (!this.activeBracketDrag) return;
    const { id, part, dragPrice } = this.activeBracketDrag;
    const br = this.brackets.find((b) => b.id === id);
    if (!br) return;
    const xStart = br.entryEpoch !== undefined ? Math.max(0, this.epochToX(br.entryEpoch)) : 0;
    const y = this.priceToY(dragPrice);
    const color =
      part === 'target' ? this.palette.green : part === 'stop' ? this.palette.red : this.palette.blue;
    const label = this.formatBracketHudLabel(br, part, dragPrice);

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(xStart, y);
    ctx.lineTo(pw, y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = this.palette.handleFill;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.fillRect(pw - 18, y - 4, 12, 8);
    ctx.strokeRect(pw - 18, y - 4, 12, 8);

    ctx.font = `600 10.5px ${this.fontMono}`;
    const tw = ctx.measureText(label).width;
    const pillW = tw + 14;
    const pillH = 19;
    const px = clamp(xStart + 12, 6, Math.max(6, pw - pillW - 24));
    const py = clamp(y - pillH - 4, 6, Math.max(6, this.plotHeight - pillH - 6));
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(px, py, pillW, pillH, 4);
    ctx.fill();
    ctx.fillStyle = this.palette.badgeTextOnColor;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, px + 7, py + pillH / 2);
    ctx.restore();
  }

  private drawBrackets(ctx: CanvasRenderingContext2D, pw: number) {
    for (const br of this.brackets) {
      const xStart = br.entryEpoch !== undefined ? Math.max(0, this.epochToX(br.entryEpoch)) : 0;
      const yEntry = this.priceToY(br.entryPrice);
      const yStop = this.priceToY(br.stopPrice);
      const yTarget = this.priceToY(br.targetPrice);

      ctx.save();
      // Target zone
      ctx.fillStyle = hexToRgba(this.palette.green, br.isPending ? 0.08 : this.palette.zoneFillAlpha);
      ctx.fillRect(xStart, Math.min(yEntry, yTarget), pw - xStart, Math.abs(yTarget - yEntry));
      // Stop zone
      ctx.fillStyle = hexToRgba(this.palette.red, br.isPending ? 0.08 : this.palette.zoneFillAlpha);
      ctx.fillRect(xStart, Math.min(yEntry, yStop), pw - xStart, Math.abs(yStop - yEntry));

      const drawLevel = (
        y: number,
        color: string,
        text: string,
        dashed: boolean,
        showDragPill: boolean,
      ) => {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.25;
        if (dashed) ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(xStart, y);
        ctx.lineTo(pw, y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = color;
        ctx.font = `600 10px ${this.fontMono}`;
        ctx.fillText(text, xStart + 6, y - 4);
        if (showDragPill) {
          ctx.fillStyle = this.palette.handleFill;
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.2;
          ctx.fillRect(pw - 18, y - 4, 12, 8);
          ctx.strokeRect(pw - 18, y - 4, 12, 8);
        }
        ctx.restore();
      };

      drawLevel(
        yEntry,
        this.palette.blue,
        this.formatBracketHudLabel(br, 'entry'),
        Boolean(br.isPending),
        Boolean(br.draggable && br.isPending),
      );
      drawLevel(
        yTarget,
        this.palette.green,
        this.formatBracketHudLabel(br, 'target'),
        Boolean(br.isPending),
        Boolean(br.draggable),
      );
      drawLevel(
        yStop,
        this.palette.red,
        this.formatBracketHudLabel(br, 'stop'),
        Boolean(br.isPending),
        Boolean(br.draggable),
      );
      ctx.restore();
    }
  }

  private drawPriceSeries(ctx: CanvasRenderingContext2D) {
    if (!this.bars.length) return;
    const leftIdx = Math.max(0, Math.floor(this.xToFloatIndex(0)) - 1);
    const rightIdx = Math.min(this.bars.length - 1, Math.ceil(this.xToFloatIndex(this.plotWidth)) + 1);
    if (leftIdx > rightIdx) return;

    const visibleCount = rightIdx - leftIdx + 1;
    const maxBuckets = Math.max(1, Math.floor(this.plotWidth));
    const useM4 = visibleCount > maxBuckets;

    if (this.chartStyle === 'line') {
      ctx.save();
      ctx.strokeStyle = this.palette.primaryText;
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      if (useM4) {
        for (let b = 0; b < maxBuckets; b++) {
          const bStart = leftIdx + Math.floor((b * visibleCount) / maxBuckets);
          const bEnd = leftIdx + Math.floor(((b + 1) * visibleCount) / maxBuckets) - 1;
          const x = this.indexToX((bStart + bEnd) * 0.5);
          const y = this.priceToY(this.bars[bEnd].close);
          if (b === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      } else {
        for (let i = leftIdx; i <= rightIdx; i++) {
          const x = this.indexToX(i);
          const y = this.priceToY(this.bars[i].close);
          if (i === leftIdx) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
      ctx.restore();
      return;
    }

    const bullWicks = new Path2D();
    const bearWicks = new Path2D();
    const bullBodies = new Path2D();
    const bearBodies = new Path2D();

    const snapX = (x: number) => (Math.floor(x * this.dpr) + 0.5) / this.dpr;
    const bodyW = useM4 ? 1 : Math.max(1.5, Math.floor(this.barSpacing * 0.68));
    const halfW = bodyW / 2;

    if (useM4) {
      for (let b = 0; b < maxBuckets; b++) {
        const bStart = leftIdx + Math.floor((b * visibleCount) / maxBuckets);
        const bEnd = leftIdx + Math.floor(((b + 1) * visibleCount) / maxBuckets) - 1;
        const o = this.bars[bStart].open;
        const c = this.bars[bEnd].close;
        let hi = this.bars[bStart].high;
        let lo = this.bars[bStart].low;
        for (let i = bStart + 1; i <= bEnd; i++) {
          if (this.bars[i].high > hi) hi = this.bars[i].high;
          if (this.bars[i].low < lo) lo = this.bars[i].low;
        }
        const x = snapX(this.indexToX((bStart + bEnd) * 0.5));
        const isBull = c >= o;
        const yHigh = this.priceToY(hi);
        const yLow = this.priceToY(lo);
        const yOpen = this.priceToY(o);
        const yClose = this.priceToY(c);
        const top = Math.min(yOpen, yClose);
        const h = Math.max(1, Math.abs(yClose - yOpen));
        const wickPath = isBull ? bullWicks : bearWicks;
        const bodyPath = isBull ? bullBodies : bearBodies;
        wickPath.moveTo(x, yHigh);
        wickPath.lineTo(x, yLow);
        bodyPath.rect(x - halfW, top, bodyW, h);
      }
    } else {
      for (let i = leftIdx; i <= rightIdx; i++) {
        const b = this.bars[i];
        const x = snapX(this.indexToX(i));
        const isBull = b.close >= b.open;
        const yHigh = this.priceToY(b.high);
        const yLow = this.priceToY(b.low);
        const yOpen = this.priceToY(b.open);
        const yClose = this.priceToY(b.close);
        const top = Math.min(yOpen, yClose);
        const h = Math.max(1, Math.abs(yClose - yOpen));
        const left = Math.round((x - halfW) * this.dpr) / this.dpr;
        const wickPath = isBull ? bullWicks : bearWicks;
        const bodyPath = isBull ? bullBodies : bearBodies;
        wickPath.moveTo(x, yHigh);
        wickPath.lineTo(x, yLow);
        if (this.chartStyle === 'hollow' && isBull) {
          bodyPath.rect(left + 0.5 / this.dpr, top + 0.5 / this.dpr, Math.max(1, bodyW - 1 / this.dpr), Math.max(1, h - 1 / this.dpr));
        } else {
          bodyPath.rect(left, top, bodyW, h);
        }
      }
    }

    ctx.save();
    ctx.lineWidth = 1;
    ctx.strokeStyle = this.palette.bull;
    ctx.stroke(bullWicks);
    ctx.strokeStyle = this.palette.bear;
    ctx.stroke(bearWicks);

    if (this.chartStyle === 'hollow') {
      ctx.fillStyle = this.palette.bg;
      ctx.fill(bullBodies);
      ctx.strokeStyle = this.palette.bull;
      ctx.stroke(bullBodies);
    } else {
      ctx.fillStyle = this.palette.bull;
      ctx.fill(bullBodies);
    }
    ctx.fillStyle = this.palette.bear;
    ctx.fill(bearBodies);
    ctx.restore();
  }

  private drawVisibleHiLoTags(ctx: CanvasRenderingContext2D) {
    if (!this.bars.length) return;
    const leftIdx = Math.max(0, Math.floor(this.xToFloatIndex(0)));
    const rightIdx = Math.min(this.bars.length - 1, Math.ceil(this.xToFloatIndex(this.plotWidth)));
    let hiIdx = leftIdx;
    let loIdx = leftIdx;
    for (let i = leftIdx + 1; i <= rightIdx; i++) {
      if (this.bars[i].high > this.bars[hiIdx].high) hiIdx = i;
      if (this.bars[i].low < this.bars[loIdx].low) loIdx = i;
    }
    ctx.save();
    ctx.font = `600 10px ${this.fontMono}`;
    ctx.textAlign = 'center';

    const hiBar = this.bars[hiIdx];
    const hiTxt = `H ${this.formatDisplayPrice(hiBar.high)}`;
    const hiW = ctx.measureText(hiTxt).width;
    ctx.fillStyle = this.palette.primaryText;
    ctx.textBaseline = 'bottom';
    ctx.fillText(hiTxt, clamp(this.indexToX(hiIdx), hiW / 2 + 8, this.plotWidth - hiW / 2 - 8), this.priceToY(hiBar.high) - 4);

    const loBar = this.bars[loIdx];
    const loTxt = `L ${this.formatDisplayPrice(loBar.low)}`;
    const loW = ctx.measureText(loTxt).width;
    ctx.fillStyle = this.palette.primaryText;
    ctx.textBaseline = 'top';
    ctx.fillText(loTxt, clamp(this.indexToX(loIdx), loW / 2 + 8, this.plotWidth - loW / 2 - 8), this.priceToY(loBar.low) + 4);
    ctx.restore();
  }

  private drawLastPriceLine(ctx: CanvasRenderingContext2D, pw: number) {
    if (!this.bars.length) return;
    const last = this.bars[this.bars.length - 1];
    const y = this.priceToY(last.close);
    ctx.save();
    ctx.strokeStyle = last.close >= last.open ? this.palette.bull : this.palette.bear;
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(pw, y);
    ctx.stroke();
    ctx.restore();
  }

  private drawLastPricePill(ctx: CanvasRenderingContext2D, pw: number) {
    if (!this.bars.length) return;
    const last = this.bars[this.bars.length - 1];
    const y = clamp(this.priceToY(last.close), 12, this.plotHeight - 12);
    const isBull = last.close >= last.open;
    const bg = isBull ? this.palette.bull : this.palette.bear;

    const pillH = this.settings.countdown ? 28 : 18;
    ctx.save();
    ctx.fillStyle = bg;
    ctx.fillRect(pw + 2, y - pillH / 2, RIGHT_GUTTER - 4, pillH);

    ctx.fillStyle = this.themeMode === 'dark' ? '#08090A' : '#FFFFFF';
    ctx.font = `600 10.5px ${this.fontMono}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.formatDisplayPrice(last.close), pw + RIGHT_GUTTER / 2, this.settings.countdown ? y - 5 : y);

    if (this.settings.countdown) {
      const tfSec = tfToSeconds(this.timeframe);
      const nowSec = Math.floor(Date.now() / 1000);
      const rem = tfSec - (nowSec % tfSec);
      const mm = String(Math.floor(rem / 60)).padStart(2, '0');
      const ss = String(rem % 60).padStart(2, '0');
      ctx.font = `500 9.5px ${this.fontMono}`;
      ctx.fillStyle = this.themeMode === 'dark' ? 'rgba(8, 9, 10, 0.85)' : 'rgba(255,255,255,0.85)';
      ctx.fillText(`${mm}:${ss}`, pw + RIGHT_GUTTER / 2, y + 7);
    }
    ctx.restore();
  }

  private drawPriceAxis(ctx: CanvasRenderingContext2D, pw: number, ph: number) {
    ctx.save();
    ctx.fillStyle = this.palette.bg;
    ctx.fillRect(pw, 0, RIGHT_GUTTER, ph);
    const span = this.viewPriceMax - this.viewPriceMin;
    if (!Number.isFinite(span) || span <= 0) {
      ctx.restore();
      return;
    }
    const targetTicks = Math.max(4, Math.floor(ph / 55));
    const rawStep = span / targetTicks;
    const pow10 = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const norm = rawStep / pow10;
    const niceNorm = norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10;
    let step = niceNorm * pow10;
    if (!Number.isFinite(step) || step <= 0) {
      ctx.restore();
      return;
    }
    while (Math.ceil(this.viewPriceMin / step) * step > this.viewPriceMax && step > 0.25) {
      step /= 2;
    }

    const first = Math.ceil(this.viewPriceMin / step) * step;
    ctx.fillStyle = this.palette.axisText;
    ctx.font = `400 11px ${this.fontMono}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    let count = 0;
    for (let p = first; p <= this.viewPriceMax && count < 40; p += step, count++) {
      const y = this.priceToY(p);
      if (y < 10 || y > ph - 10) continue;
      const dispP = p + this.blindPriceOffset;
      ctx.fillText(dispP >= 1000 && step >= 100 ? dispP.toFixed(0) : dispP.toFixed(2), pw + RIGHT_GUTTER - 6, y);
    }
    ctx.restore();
  }

  private drawTimeAxis(ctx: CanvasRenderingContext2D, pw: number, ph: number) {
    ctx.save();
    ctx.fillStyle = this.palette.bg;
    ctx.fillRect(0, ph, pw + RIGHT_GUTTER, BOTTOM_GUTTER);
    if (!this.bars.length) {
      ctx.restore();
      return;
    }
    const leftIdx = Math.max(0, Math.floor(this.xToFloatIndex(0)));
    const rightIdx = Math.min(this.bars.length - 1, Math.ceil(this.xToFloatIndex(pw)));
    if (leftIdx > rightIdx) {
      ctx.restore();
      return;
    }

    const LABEL_GAP_PX = 22;
    const drawnBoxes: Array<{ left: number; right: number }> = [];
    const tryDrawLabel = (label: string, x: number, font: string, color: string): boolean => {
      if (!label) return false;
      ctx.font = font;
      const w = ctx.measureText(label).width;
      const half = w / 2;
      const left = x - half;
      const right = x + half;
      if (left < 6 || right > pw - 6) return false;
      for (const box of drawnBoxes) {
        if (left < box.right + LABEL_GAP_PX && right > box.left - LABEL_GAP_PX) {
          return false;
        }
      }
      drawnBoxes.push({ left, right });
      ctx.fillStyle = color;
      ctx.fillText(label, x, ph + BOTTOM_GUTTER / 2);
      return true;
    };

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (this.timeframe === '1d') {
      if (this.blindMode) {
        const regularFont = `400 11px ${this.fontMono}`;
        const step = Math.max(1, Math.ceil(64 / Math.max(1, this.barSpacing)));
        for (let i = leftIdx; i <= rightIdx; i++) {
          if (i % step !== 0) continue;
          tryDrawLabel(`Day ${i + 1}`, this.indexToX(i), regularFont, this.palette.axisText);
        }
        ctx.restore();
        return;
      }
      const MONTHS = 'JanFebMarAprMayJunJulAugSepOctNovDec';
      const boldFont = `700 11px ${this.fontMono}`;
      const regularFont = `400 11px ${this.fontMono}`;

      // Pass 1: Year boundaries (highest priority)
      let prevYear = '';
      for (let i = leftIdx; i <= rightIdx; i++) {
        const d = getNyDateIso(this.bars[i].time);
        const yr = d.slice(0, 4);
        const isYearStart = prevYear !== '' && yr !== prevYear;
        prevYear = yr;
        if (!isYearStart) continue;
        tryDrawLabel(yr, this.indexToX(i), boldFont, this.palette.primaryText);
      }

      // Pass 2: Dynamic granularity based on barSpacing (Day/Week -> Month -> Quarter -> Semi-annual)
      let prevMonth = '';
      let lastDrawnBar = -999;
      const minDayStep = this.barSpacing >= 14 ? Math.max(4, Math.ceil(78 / this.barSpacing)) : 0;
      for (let i = leftIdx; i <= rightIdx; i++) {
        const d = getNyDateIso(this.bars[i].time);
        const yr = d.slice(0, 4);
        const moNum = Number(d.slice(5, 7));
        const dayNum = Number(d.slice(8, 10));
        const ym = d.slice(0, 7);
        const isMonthStart = prevMonth !== '' && ym !== prevMonth;
        prevMonth = ym;
        const mo = MONTHS.slice(Math.max(0, moNum - 1) * 3, Math.max(0, moNum - 1) * 3 + 3) || d.slice(5, 7);

        let label = '';
        if (this.barSpacing >= 14) {
          if (isMonthStart) label = `${mo} '${yr.slice(2)}`;
          else if (i - lastDrawnBar >= minDayStep) label = `${mo} ${dayNum}`;
        } else if (this.barSpacing >= 5) {
          if (isMonthStart) label = moNum === 1 ? yr : mo;
        } else if (this.barSpacing >= 2.2) {
          if (isMonthStart && (moNum === 1 || moNum === 4 || moNum === 7 || moNum === 10)) {
            label = moNum === 1 ? yr : mo;
          }
        } else {
          if (isMonthStart && moNum === 7) {
            label = `Jul '${yr.slice(2)}`;
          }
        }
        if (label && tryDrawLabel(label, this.indexToX(i), regularFont, this.palette.axisText)) {
          lastDrawnBar = i;
        }
      }
      ctx.restore();
      return;
    }

    const boldIntradayFont = `700 11px ${this.fontSans}`;
    const regularIntradayFont = `400 11px ${this.fontMono}`;

    // Pass 1: draw date boundaries first so adjacent HH:MM labels never collide with them
    let lastDate = '';
    let blindDayCount = 0;
    for (let i = leftIdx; i <= rightIdx; i++) {
      const nyDate = getNyDateIso(this.bars[i].time);
      const isDateBoundary = lastDate !== '' && nyDate !== lastDate;
      if (nyDate !== lastDate) blindDayCount += 1;
      lastDate = nyDate;
      if (!isDateBoundary) continue;
      const boundaryLabel = this.blindMode ? `Day ${blindDayCount}` : nyDate.slice(5);
      tryDrawLabel(boundaryLabel, this.indexToX(i), boldIntradayFont, this.palette.primaryText);
    }

    // Pass 2: draw intraday HH:MM ticks respecting dynamic width + 22px padding
    const stepBars = Math.max(1, Math.ceil(84 / Math.max(1, this.barSpacing)));
    for (let i = leftIdx; i <= rightIdx; i++) {
      if (i % stepBars !== 0) continue;
      const label = formatEpochInTz(this.bars[i].time, this.settings.tz, false);
      tryDrawLabel(label, this.indexToX(i), regularIntradayFont, this.palette.axisText);
    }
    ctx.restore();
  }

  private getCrosshairTarget(): {
    cx: number;
    cy: number;
    epoch: number;
    price: number;
    snappedToCandle: boolean;
  } | null {
    const pw = this.plotWidth;
    const ph = this.plotHeight;
    if (!this.bars.length || this.mouseX < 0 || this.mouseX > pw || this.mouseY < 0 || this.mouseY > ph) {
      return null;
    }

    const rawIdx = Math.round(this.xToFloatIndex(this.mouseX));
    const cx = this.snappedPoint ? this.snappedPoint.x : this.indexToX(rawIdx);
    const epoch = this.snappedPoint
      ? this.snappedPoint.epoch
      : rawIdx >= 0 && rawIdx < this.bars.length
        ? this.bars[rawIdx].time
        : this.floatIndexToEpoch(rawIdx);

    if (this.snappedPoint) {
      return {
        cx,
        cy: this.snappedPoint.y,
        epoch,
        price: this.snappedPoint.price,
        snappedToCandle: true,
      };
    }

    if (rawIdx >= 0 && rawIdx < this.bars.length) {
      const bar = this.bars[rawIdx];
      const highY = this.priceToY(bar.high);
      const lowY = this.priceToY(bar.low);
      if (this.mouseY >= highY - 24 && this.mouseY <= lowY + 24) {
        let bestPrice = bar.close;
        let bestDy = Infinity;
        for (const p of [bar.open, bar.high, bar.low, bar.close]) {
          const dy = Math.abs(this.mouseY - this.priceToY(p));
          if (dy < bestDy) {
            bestDy = dy;
            bestPrice = p;
          }
        }
        return {
          cx,
          cy: this.priceToY(bestPrice),
          epoch,
          price: bestPrice,
          snappedToCandle: true,
        };
      }
    }

    return {
      cx,
      cy: this.mouseY,
      epoch,
      price: this.yToPrice(this.mouseY),
      snappedToCandle: false,
    };
  }

  private getCrosshairTimePill(
    ctx: CanvasRenderingContext2D,
    pw: number,
  ): { bx: number; boxW: number; label: string } | null {
    const target = this.getCrosshairTarget();
    if (!target) return null;
    const label = this.blindMode
      ? `Day ${this.getBlindDayNumber(target.epoch)} · ${formatEpochInTz(target.epoch, this.settings.tz, false)} ${this.settings.tz}`
      : formatCrosshairTimestamp(target.epoch, this.settings.tz, this.timeframe);
    ctx.save();
    ctx.font = `600 10.5px ${this.fontMono}`;
    const boxW = Math.max(96, Math.ceil(ctx.measureText(label).width) + 16);
    ctx.restore();
    const bx = clamp(target.cx - boxW / 2, 2, pw - boxW - 2);
    return { bx, boxW, label };
  }

  private drawCrosshairPills(ctx: CanvasRenderingContext2D, pw: number, ph: number) {
    const target = this.getCrosshairTarget();
    if (!target) return;
    const { cy, price } = target;

    ctx.save();
    // Price pill
    ctx.fillStyle = this.palette.crosshairPillBg;
    ctx.fillRect(pw + 2, cy - 9, RIGHT_GUTTER - 4, 18);
    ctx.fillStyle = this.palette.crosshairPillText;
    ctx.font = `600 10.5px ${this.fontMono}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.formatDisplayPrice(price), pw + RIGHT_GUTTER / 2, cy);

    // Time pill
    const timePill = this.getCrosshairTimePill(ctx, pw);
    if (timePill) {
      ctx.fillStyle = this.palette.crosshairPillBg;
      ctx.fillRect(timePill.bx, ph + 3, timePill.boxW, 20);
      ctx.fillStyle = this.palette.crosshairPillText;
      ctx.font = `600 10.5px ${this.fontMono}`;
      ctx.fillText(timePill.label, timePill.bx + timePill.boxW / 2, ph + 13);
    }
    ctx.restore();
  }

  // --- Drawing Rendering ---

  private applyStrokeStyle(ctx: CanvasRenderingContext2D, d: DrawingObject) {
    ctx.strokeStyle = this.adaptColor(d.borderColor);
    ctx.lineWidth = d.lineWidth;
    if (d.lineStyle === 'dashed') ctx.setLineDash([6, 4]);
    else if (d.lineStyle === 'dotted') ctx.setLineDash([2, 3]);
    else ctx.setLineDash([]);
  }

  private drawObject(ctx: CanvasRenderingContext2D, d: DrawingObject, isSelected: boolean) {
    if (!d.points.length) return;
    ctx.save();
    this.applyStrokeStyle(ctx, d);

    const pts = d.points.map((p) => this.pointToXY(p));
    const pw = this.plotWidth;
    const ph = this.plotHeight;

    switch (d.tool) {
      case 'trend':
      case 'arrow':
      case 'extline': {
        if (pts.length < 2) break;
        const [p0, p1] = pts;
        let x1 = p0.x;
        let y1 = p0.y;
        let x2 = p1.x;
        let y2 = p1.y;
        const dx = x2 - x1;
        const dy = y2 - y1;
        if (d.tool === 'extline' && (dx !== 0 || dy !== 0)) {
          const scale = 4000 / Math.max(1, Math.hypot(dx, dy));
          x1 = p0.x - dx * scale;
          y1 = p0.y - dy * scale;
          x2 = p0.x + dx * scale;
          y2 = p0.y + dy * scale;
        } else if (d.tool === 'trend' && d.extendRight && dx !== 0) {
          if (p1.x >= p0.x) {
            const t = (pw - p0.x) / dx;
            x2 = pw;
            y2 = p0.y + dy * t;
          } else {
            const t = (pw - p1.x) / (p0.x - p1.x);
            x1 = pw;
            y1 = p1.y + (p0.y - p1.y) * t;
          }
        }
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        if (d.tool === 'arrow') {
          const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
          const head = 9;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p1.x - head * Math.cos(ang - Math.PI / 6), p1.y - head * Math.sin(ang - Math.PI / 6));
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p1.x - head * Math.cos(ang + Math.PI / 6), p1.y - head * Math.sin(ang + Math.PI / 6));
          ctx.stroke();
        }
        if (d.label) {
          const mx = clamp((p0.x + p1.x) / 2, 46, Math.max(46, pw - 46));
          const my = clamp(Math.min(p0.y, p1.y) - 13, 12, Math.max(12, ph - 12));
          const adaptedBorder = this.adaptColor(d.borderColor);
          this.drawPillBadge(
            ctx,
            d.label,
            mx,
            my,
            this.themeMode === 'dark' ? this.palette.pillBg : adaptedBorder,
            this.themeMode === 'dark' ? this.palette.pillText : '#ffffff',
            this.themeMode === 'dark' ? adaptedBorder : undefined,
          );
        }
        break;
      }

      case 'ray': {
        const { x, y } = pts[0];
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(pw, y);
        ctx.stroke();
        ctx.fillStyle = this.adaptColor(d.borderColor);
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
        if (d.label) {
          ctx.font = `600 11px ${this.fontSans}`;
          ctx.fillText(`${d.label} (${this.formatDisplayPrice(d.points[0].price)})`, Math.max(10, x + 6), y - 5);
        }
        break;
      }

      case 'hline': {
        const y = pts[0].y;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(pw, y);
        ctx.stroke();
        if (d.label) {
          ctx.fillStyle = this.adaptColor(d.borderColor);
          ctx.font = `600 11px ${this.fontSans}`;
          ctx.fillText(`${d.label} (${this.formatDisplayPrice(d.points[0].price)})`, 10, y - 5);
        }
        break;
      }

      case 'vline': {
        const x = pts[0].x;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, ph);
        ctx.stroke();
        if (d.label) {
          ctx.fillStyle = this.adaptColor(d.borderColor);
          ctx.font = `600 11px ${this.fontSans}`;
          ctx.fillText(d.label, x + 5, 16);
        }
        break;
      }

      case 'crossline': {
        const { x, y } = pts[0];
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(pw, y);
        ctx.moveTo(x, 0);
        ctx.lineTo(x, ph);
        ctx.stroke();
        break;
      }

      case 'rect':
      case 'pdarray': {
        if (pts.length < 2) break;
        const x = Math.min(pts[0].x, pts[1].x);
        const y = Math.min(pts[0].y, pts[1].y);
        const w = d.extendRight ? Math.max(0, pw - x) : Math.abs(pts[1].x - pts[0].x);
        const h = Math.abs(pts[1].y - pts[0].y);
        ctx.fillStyle = hexToRgba(this.adaptColor(d.fillColor), this.themeMode === 'dark' ? Math.max(d.fillOpacity, this.palette.zoneFillAlpha) : d.fillOpacity);
        ctx.fillRect(x, y, w, h);
        ctx.strokeRect(x, y, w, h);
        if (d.showMidline) {
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(x, y + h / 2);
          ctx.lineTo(x + w, y + h / 2);
          ctx.stroke();
          ctx.restore();
        }
        if (d.label) {
          ctx.fillStyle = this.adaptColor(d.borderColor);
          ctx.font = `600 11px ${this.fontSans}`;
          ctx.fillText(d.label, x + 5, y + 14);
        }
        break;
      }

      case 'circle': {
        if (pts.length < 2) break;
        const cx = (pts[0].x + pts[1].x) / 2;
        const cy = (pts[0].y + pts[1].y) / 2;
        const rx = Math.max(2, Math.abs(pts[1].x - pts[0].x) / 2);
        const ry = Math.max(2, Math.abs(pts[1].y - pts[0].y) / 2);
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba(this.adaptColor(d.fillColor), this.themeMode === 'dark' ? Math.max(d.fillOpacity, this.palette.zoneFillAlpha) : d.fillOpacity);
        ctx.fill();
        ctx.stroke();
        break;
      }

      case 'fib': {
        if (pts.length < 2) break;
        const x1 = Math.min(pts[0].x, pts[1].x);
        const x2 = Math.max(pts[0].x, pts[1].x);
        const pStart = d.points[0].price;
        const pEnd = d.points[1].price;
        ctx.font = `600 10px ${this.fontMono}`;
        const adaptedBorder = this.adaptColor(d.borderColor);
        for (const r of FIB_RATIOS) {
          const price = pStart + (pEnd - pStart) * r;
          const y = this.priceToY(price);
          const isOte = r === 0.618 || r === 0.705 || r === 0.786;
          ctx.strokeStyle = isOte ? this.palette.blue : adaptedBorder;
          ctx.lineWidth = isOte ? 1.5 : 1;
          ctx.setLineDash(r === 0.5 ? [4, 4] : []);
          ctx.beginPath();
          ctx.moveTo(x1, y);
          ctx.lineTo(x2, y);
          ctx.stroke();
          ctx.fillStyle = isOte ? this.palette.blue : adaptedBorder;
          ctx.fillText(`${(r * 100).toFixed(1)}% (${this.formatDisplayPrice(price)})`, x1 + 4, y - 3);
        }
        break;
      }

      case 'longpos':
      case 'shortpos': {
        if (pts.length < 2) break;
        const x1 = Math.min(pts[0].x, pts[1].x);
        const x2 = Math.max(pts[0].x, pts[1].x);
        const w = Math.max(40, x2 - x1);
        const entryP = d.points[0].price;
        const isLong = d.tool === 'longpos';
        const tpP = d.tpPrice ?? (isLong ? entryP + Math.abs(entryP - d.points[1].price) * 2 : entryP - Math.abs(entryP - d.points[1].price) * 2);
        const slP = d.slPrice ?? d.points[1].price;

        const yEntry = this.priceToY(entryP);
        const yTp = this.priceToY(tpP);
        const ySl = this.priceToY(slP);

        ctx.fillStyle = hexToRgba(this.palette.green, this.palette.zoneFillAlpha);
        ctx.fillRect(x1, Math.min(yEntry, yTp), w, Math.abs(yTp - yEntry));
        ctx.fillStyle = hexToRgba(this.palette.red, this.palette.zoneFillAlpha);
        ctx.fillRect(x1, Math.min(yEntry, ySl), w, Math.abs(ySl - yEntry));

        ctx.strokeStyle = this.palette.green;
        ctx.strokeRect(x1, Math.min(yEntry, yTp), w, Math.abs(yTp - yEntry));
        ctx.strokeStyle = this.palette.red;
        ctx.strokeRect(x1, Math.min(yEntry, ySl), w, Math.abs(ySl - yEntry));

        const riskPts = Math.abs(entryP - slP);
        const rewardPts = Math.abs(tpP - entryP);
        const rr = riskPts > 0 ? rewardPts / riskPts : 0;

        ctx.fillStyle = this.palette.primaryText;
        ctx.font = `600 10.5px ${this.fontMono}`;
        ctx.fillText(`R:R ${rr.toFixed(2)} · TP +${rewardPts.toFixed(1)} · SL -${riskPts.toFixed(1)}`, x1 + 6, yEntry - 6);
        break;
      }

      case 'brush':
      case 'highlighter':
      case 'path': {
        if (pts.length < 2) break;
        ctx.save();
        if (d.tool === 'highlighter') {
          ctx.globalAlpha = 0.35;
          ctx.lineWidth = Math.max(8, d.lineWidth * 4);
        }
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'text': {
        const { x, y } = pts[0];
        ctx.fillStyle = this.adaptColor(d.borderColor);
        ctx.font = `600 13px ${this.fontSans}`;
        ctx.fillText(d.label || 'Note', x, y);
        break;
      }

      case 'pricelabel': {
        const { x, y } = pts[0];
        const txt = `${d.label ? d.label + ' ' : ''}${this.formatDisplayPrice(d.points[0].price)}`;
        ctx.font = `600 11px ${this.fontMono}`;
        const tw = ctx.measureText(txt).width + 12;
        const bg = this.adaptColor(d.borderColor);
        ctx.fillStyle = this.themeMode === 'dark' ? this.palette.pillBg : bg;
        ctx.fillRect(x, y - 10, tw, 20);
        if (this.themeMode === 'dark') {
          ctx.strokeStyle = bg;
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y - 10, tw, 20);
        }
        ctx.fillStyle = this.themeMode === 'dark' ? this.palette.pillText : '#ffffff';
        ctx.textBaseline = 'middle';
        ctx.fillText(txt, x + 6, y);
        break;
      }
    }

    if (isSelected) {
      this.drawSelectionHandles(ctx, d, pts);
    }
    ctx.restore();
  }

  private getHandles(d: DrawingObject, pts: Array<{ x: number; y: number }>): Array<{ id: HandleId; x: number; y: number }> {
    if (d.tool === 'longpos' || d.tool === 'shortpos') {
      if (pts.length < 2) return [];
      const cx = (pts[0].x + pts[1].x) / 2;
      const entryP = d.points[0].price;
      const isLong = d.tool === 'longpos';
      const tpP = d.tpPrice ?? (isLong ? entryP + Math.abs(entryP - d.points[1].price) * 2 : entryP - Math.abs(entryP - d.points[1].price) * 2);
      const slP = d.slPrice ?? d.points[1].price;
      return [
        { id: 'entry', x: cx, y: this.priceToY(entryP) },
        { id: 'tp', x: cx, y: this.priceToY(tpP) },
        { id: 'sl', x: cx, y: this.priceToY(slP) },
      ];
    }

    if (d.tool === 'rect' || d.tool === 'pdarray' || d.tool === 'circle' || d.tool === 'fib') {
      if (pts.length < 2) return [];
      const x1 = Math.min(pts[0].x, pts[1].x);
      const x2 = Math.max(pts[0].x, pts[1].x);
      const y1 = Math.min(pts[0].y, pts[1].y);
      const y2 = Math.max(pts[0].y, pts[1].y);
      const xm = (x1 + x2) / 2;
      const ym = (y1 + y2) / 2;
      return [
        { id: 'tl', x: x1, y: y1 },
        { id: 'tm', x: xm, y: y1 },
        { id: 'tr', x: x2, y: y1 },
        { id: 'ml', x: x1, y: ym },
        { id: 'mr', x: x2, y: ym },
        { id: 'bl', x: x1, y: y2 },
        { id: 'bm', x: xm, y: y2 },
        { id: 'br', x: x2, y: y2 },
      ];
    }

    if (pts.length >= 2) {
      return [
        { id: 'p0', x: pts[0].x, y: pts[0].y },
        { id: 'p1', x: pts[1].x, y: pts[1].y },
      ];
    }
    return [{ id: 'p0', x: pts[0].x, y: pts[0].y }];
  }

  private drawSelectionHandles(ctx: CanvasRenderingContext2D, d: DrawingObject, pts: Array<{ x: number; y: number }>) {
    const handles = this.getHandles(d, pts);
    ctx.save();
    ctx.setLineDash([]);
    for (const h of handles) {
      ctx.fillStyle = this.palette.handleFill;
      ctx.strokeStyle = h.id === 'tp' ? this.palette.green : h.id === 'sl' ? this.palette.red : this.palette.accent;
      ctx.lineWidth = 1.5;
      ctx.fillRect(h.x - 4, h.y - 4, 8, 8);
      ctx.strokeRect(h.x - 4, h.y - 4, 8, 8);
    }
    ctx.restore();
  }

  private drawMeasureBox(ctx: CanvasRenderingContext2D, a: DrawingPoint, b: DrawingPoint) {
    const pa = this.pointToXY(a);
    const pb = this.pointToXY(b);
    const x = Math.min(pa.x, pb.x);
    const y = Math.min(pa.y, pb.y);
    const w = Math.abs(pb.x - pa.x);
    const h = Math.abs(pb.y - pa.y);
    const diff = b.price - a.price;
    const pct = a.price !== 0 ? (diff / a.price) * 100 : 0;
    const barsCount = Math.abs(Math.round(this.epochToFloatIndex(b.epoch) - this.epochToFloatIndex(a.epoch)));

    const tone = diff >= 0 ? this.palette.green : this.palette.red;
    ctx.save();
    ctx.fillStyle = hexToRgba(tone, this.palette.zoneFillAlpha);
    ctx.strokeStyle = tone;
    ctx.lineWidth = 1;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);

    const txt = `${diff >= 0 ? '+' : ''}${diff.toFixed(2)} (${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%) · ${barsCount} bars`;
    ctx.font = `600 11px ${this.fontMono}`;
    const tw = ctx.measureText(txt).width + 14;
    const lx = x + w / 2 - tw / 2;
    const ly = diff >= 0 ? y - 24 : y + h + 6;
    ctx.fillStyle = this.themeMode === 'dark' ? this.palette.pillBg : tone;
    ctx.fillRect(lx, ly, tw, 20);
    if (this.themeMode === 'dark') {
      ctx.strokeStyle = tone;
      ctx.lineWidth = 1;
      ctx.strokeRect(lx, ly, tw, 20);
    }
    ctx.fillStyle = this.themeMode === 'dark' ? this.palette.pillText : '#ffffff';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText(txt, x + w / 2, ly + 10);
    ctx.restore();
  }

  // --- Hit Testing ---

  private hitTestHandle(x: number, y: number): { id: string; handle: HandleId } | null {
    if (!this.selectedId || this.hideAllDrawings) return null;
    const d = this.drawings.find((item) => item.id === this.selectedId);
    if (!d || d.hidden || d.locked || this.lockAllDrawings) return null;
    const pts = d.points.map((p) => this.pointToXY(p));
    for (const h of this.getHandles(d, pts)) {
      if (Math.hypot(x - h.x, y - h.y) <= 8) {
        return { id: d.id, handle: h.id };
      }
    }
    return null;
  }

  private hitTestDrawing(x: number, y: number): DrawingObject | null {
    if (this.hideAllDrawings) return null;
    for (let i = this.drawings.length - 1; i >= 0; i--) {
      const d = this.drawings[i];
      if (d.hidden) continue;
      const pts = d.points.map((p) => this.pointToXY(p));
      if (!pts.length) continue;

      if (d.tool === 'hline' && Math.abs(y - pts[0].y) <= 6) return d;
      if (d.tool === 'ray' && x >= pts[0].x - 6 && Math.abs(y - pts[0].y) <= 7) return d;
      if (d.tool === 'vline' && Math.abs(x - pts[0].x) <= 6) return d;
      if (d.tool === 'crossline' && (Math.abs(y - pts[0].y) <= 6 || Math.abs(x - pts[0].x) <= 6)) return d;
      if ((d.tool === 'text' || d.tool === 'pricelabel') && Math.abs(x - pts[0].x) <= 60 && Math.abs(y - pts[0].y) <= 18) return d;

      if ((d.tool === 'rect' || d.tool === 'pdarray' || d.tool === 'circle' || d.tool === 'fib') && pts.length >= 2) {
        const x1 = Math.min(pts[0].x, pts[1].x) - 4;
        const x2 = (d.extendRight && (d.tool === 'rect' || d.tool === 'pdarray') ? this.plotWidth : Math.max(pts[0].x, pts[1].x)) + 4;
        const y1 = Math.min(pts[0].y, pts[1].y) - 4;
        const y2 = Math.max(pts[0].y, pts[1].y) + 4;
        if (x >= x1 && x <= x2 && y >= y1 && y <= y2) return d;
      }

      if ((d.tool === 'longpos' || d.tool === 'shortpos') && pts.length >= 2) {
        const x1 = Math.min(pts[0].x, pts[1].x);
        const x2 = Math.max(pts[0].x, pts[1].x);
        const entryP = d.points[0].price;
        const isLong = d.tool === 'longpos';
        const tpP = d.tpPrice ?? (isLong ? entryP + Math.abs(entryP - d.points[1].price) * 2 : entryP - Math.abs(entryP - d.points[1].price) * 2);
        const slP = d.slPrice ?? d.points[1].price;
        const yTop = Math.min(this.priceToY(tpP), this.priceToY(slP), this.priceToY(entryP)) - 4;
        const yBot = Math.max(this.priceToY(tpP), this.priceToY(slP), this.priceToY(entryP)) + 4;
        if (x >= x1 && x <= Math.max(x2, x1 + 40) && y >= yTop && y <= yBot) return d;
      }

      if (d.tool === 'trend' && d.extendRight && pts.length >= 2) {
        const [p0, p1] = pts;
        const dx = p1.x - p0.x;
        const dy = p1.y - p0.y;
        if (dx !== 0) {
          let ex1 = p0.x;
          let ey1 = p0.y;
          let ex2 = p1.x;
          let ey2 = p1.y;
          if (p1.x >= p0.x) {
            const t = (this.plotWidth - p0.x) / dx;
            ex2 = this.plotWidth;
            ey2 = p0.y + dy * t;
          } else {
            const t = (this.plotWidth - p1.x) / (p0.x - p1.x);
            ex1 = this.plotWidth;
            ey1 = p1.y + (p0.y - p1.y) * t;
          }
          if (distToSegment(x, y, ex1, ey1, ex2, ey2) <= 6) return d;
        }
      }

      if (pts.length >= 2) {
        for (let k = 0; k < pts.length - 1; k++) {
          if (distToSegment(x, y, pts[k].x, pts[k].y, pts[k + 1].x, pts[k + 1].y) <= 6) {
            return d;
          }
        }
      }
    }
    return null;
  }

  // --- Events ---

  private onPointerDown = (e: PointerEvent) => {
    const rect = this.uiCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    this.mouseX = x;
    this.mouseY = y;

    if (e.button === 2) return; // contextmenu handles right click

    try {
      this.uiCanvas.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture is unavailable
    }
    this.activePointers.set(e.pointerId, { x, y, pointerType: e.pointerType });

    // Two-finger pinch-to-zoom: cancel any accidental single-finger pan/draft
    if (this.activePointers.size === 2) {
      this.isPanning = false;
      this.isScalingX = false;
      this.isScalingY = false;
      this.draftDrawing = null;
      this.predictedPoints = [];
      this.measureStart = null;
      this.measureEnd = null;
      const pts = Array.from(this.activePointers.values());
      const dist = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      const midX = clamp((pts[0].x + pts[1].x) * 0.5, 0, this.plotWidth);
      this.pinchState = {
        startDist: dist,
        startSpacing: this.barSpacing,
        anchorMidX: midX,
        anchorFloatIdx: this.xToFloatIndex(midX),
      };
      this.scheduleRender({ base: false, data: false, ui: true });
      return;
    }

    // Y-axis gutter drag scaling
    if (x > this.plotWidth && y < this.plotHeight) {
      this.isScalingY = true;
      this.scaleYStartY = y;
      this.scaleYStartMin = this.viewPriceMin;
      this.scaleYStartMax = this.viewPriceMax;
      this.priceAutoFit = false;
      return;
    }

    // Bottom time-axis horizontal scaling (TradingView-exact)
    if (y >= this.plotHeight && x < this.plotWidth) {
      this.isScalingX = true;
      this.scaleXStartX = x;
      this.scaleXStartSpacing = this.barSpacing;
      this.scaleXAnchorRightEdge = this.rightEdgeFloatIndex;
      this.canvasCursor('ew-resize');
      return;
    }

    // Backtest bar-cut selection mode
    if (this.selectBarCutMode && this.bars.length) {
      const idx = clamp(Math.round(this.xToFloatIndex(x)), 0, this.bars.length - 1);
      this.callbacks.onBarCutClick?.(this.bars[idx], idx);
      return;
    }

    // Spacebar temporary pan
    if (this.spaceHeld || e.button === 1) {
      this.isPanning = true;
      this.panStartX = x;
      this.panStartY = y;
      this.panStartRightEdge = this.rightEdgeFloatIndex;
      this.panStartPriceMin = this.viewPriceMin;
      this.panStartPriceMax = this.viewPriceMax;
      this.canvasCursor('grabbing');
      return;
    }

    const snap = this.computeSnapPoint(x, y);
    const pt: DrawingPoint = { epoch: snap.epoch, price: snap.price };

    if (this.activeTool === 'measure') {
      this.measureStart = pt;
      this.measureEnd = pt;
      this.scheduleRender({ base: false, data: false, ui: true });
      return;
    }

    if (this.activeTool === 'cursor') {
      const brHit = this.hitTestBracket(x, y, e.pointerType === 'touch');
      if (brHit) {
        const br = this.brackets.find((b) => b.id === brHit.id);
        const initPrice = br
          ? brHit.part === 'entry'
            ? br.entryPrice
            : brHit.part === 'stop'
              ? br.stopPrice
              : br.targetPrice
          : this.yToPrice(y);
        this.activeBracketDrag = { ...brHit, dragPrice: initPrice };
        this.canvasCursor('ns-resize');
        this.scheduleRender({ base: false, data: false, ui: true });
        return;
      }

      const handleHit = this.hitTestHandle(x, y);
      if (handleHit) {
        const orig = this.drawings.find((d) => d.id === handleHit.id)!;
        this.pushUndo();
        this.activeHandle = { id: handleHit.id, handle: handleHit.handle, startPt: pt, orig: { ...orig, points: orig.points.map((p) => ({ ...p })) } };
        return;
      }

      const hit = this.hitTestDrawing(x, y);
      if (hit) {
        this.selectedId = hit.id;
        this.callbacks.onSelectionChange?.(hit.id);
        if (!hit.locked && !this.lockAllDrawings) {
          this.pushUndo();
          this.activeHandle = { id: hit.id, handle: 'body', startPt: pt, orig: { ...hit, points: hit.points.map((p) => ({ ...p })) } };
        }
        this.scheduleRender({ base: false, data: true, ui: false });
        return;
      }

      if (this.selectedId) {
        this.selectedId = null;
        this.callbacks.onSelectionChange?.(null);
        this.scheduleRender({ base: false, data: true, ui: false });
      }
      this.isPanning = true;
      this.panMoved = false;
      this.panStartX = x;
      this.panStartY = y;
      this.panStartRightEdge = this.rightEdgeFloatIndex;
      this.panStartPriceMin = this.viewPriceMin;
      this.panStartPriceMax = this.viewPriceMax;
      this.canvasCursor('grabbing');
      this.scheduleRender({ base: false, data: false, ui: true });
      return;
    }

    // Drawing placement
    if (this.activeTool === 'hline' || this.activeTool === 'ray' || this.activeTool === 'vline' || this.activeTool === 'crossline' || this.activeTool === 'text' || this.activeTool === 'pricelabel') {
      const obj = this.createDrawingObject(this.activeTool, [pt]);
      this.commitDrawing(obj);
      return;
    }

    if (this.activeTool === 'path') {
      if (!this.draftDrawing) {
        this.draftDrawing = this.createDrawingObject('path', [pt, pt]);
      } else {
        this.draftDrawing.points = [...this.draftDrawing.points.slice(0, -1), pt, pt];
      }
      this.scheduleRender({ base: false, data: false, ui: true });
      return;
    }

    if (this.activeTool === 'brush' || this.activeTool === 'highlighter') {
      this.draftDrawing = this.createDrawingObject(this.activeTool, [pt]);
      this.predictedPoints = [];
      this.scheduleRender({ base: false, data: false, ui: true });
      return;
    }

    // 2-point tools (2-click OR click-and-drag)
    if (!this.draftDrawing) {
      this.draftDrawing = this.createDrawingObject(this.activeTool, [pt, pt]);
      this.draftDragMoved = false;
      this.dragStartClientX = e.clientX;
      this.dragStartClientY = e.clientY;
      this.scheduleRender({ base: false, data: false, ui: true });
    } else {
      const finished = { ...this.draftDrawing, points: [this.draftDrawing.points[0], pt] };
      this.draftDrawing = null;
      this.predictedPoints = [];
      this.commitDrawing(finished);
    }
  };

  private onPointerMove = (e: PointerEvent) => {
    const rect = this.uiCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    this.mouseX = x;
    this.mouseY = y;

    if (this.activePointers.has(e.pointerId)) {
      this.activePointers.set(e.pointerId, { x, y, pointerType: e.pointerType });
    }

    // Two-finger pinch-to-zoom
    if (this.activePointers.size >= 2 && this.pinchState) {
      const pts = Array.from(this.activePointers.values());
      const dist = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      const scale = dist / this.pinchState.startDist;
      this.barSpacing = clamp(this.pinchState.startSpacing * scale, 2, 48);
      this.rightEdgeFloatIndex =
        this.pinchState.anchorFloatIdx + (this.plotWidth - this.pinchState.anchorMidX) / this.barSpacing;
      this.scheduleRender({ base: true, data: true, ui: true });
      return;
    }

    if (this.isScalingY) {
      const dy = y - this.scaleYStartY;
      const factor = Math.exp(dy * 0.005);
      const mid = (this.scaleYStartMin + this.scaleYStartMax) / 2;
      const half = ((this.scaleYStartMax - this.scaleYStartMin) / 2) * factor;
      this.manualPriceMin = mid - half;
      this.manualPriceMax = mid + half;
      this.scheduleRender({ base: true, data: true, ui: true });
      return;
    }

    if (this.isScalingX) {
      const dx = x - this.scaleXStartX;
      const factor = Math.exp(dx * 0.006);
      this.barSpacing = clamp(this.scaleXStartSpacing * factor, 2, 48);
      this.rightEdgeFloatIndex = this.scaleXAnchorRightEdge;
      this.scheduleRender({ base: true, data: true, ui: true });
      return;
    }

    if (this.isPanning) {
      const dx = x - this.panStartX;
      const dy = y - this.panStartY;
      if (Math.hypot(dx, dy) > 5) {
        if (!this.panMoved) {
          this.panMoved = true;
          this.callbacks.onCandleClick?.(null);
        }
        this.rightEdgeFloatIndex = this.panStartRightEdge - dx / this.barSpacing;
        if (!this.priceAutoFit || Math.abs(dy) >= 6) {
          this.priceAutoFit = false;
          const dp = (dy / Math.max(1, this.plotHeight)) * (this.panStartPriceMax - this.panStartPriceMin);
          this.manualPriceMin = this.panStartPriceMin + dp;
          this.manualPriceMax = this.panStartPriceMax + dp;
        }
        this.scheduleRender({ base: true, data: true, ui: true });
      }
      return;
    }

    if (this.activeBracketDrag) {
      const { id, part } = this.activeBracketDrag;
      const br = this.brackets.find((b) => b.id === id);
      if (br) {
        this.activeBracketDrag.dragPrice = this.clampBracketPrice(br, part, this.yToPrice(y));
      }
      this.scheduleRender({ base: false, data: false, ui: true });
      return;
    }

    const snap = this.computeSnapPoint(x, y);
    this.snappedPoint = snap.snapped
      ? { x: snap.x, y: snap.y, epoch: snap.epoch, price: snap.price, ohlcPart: snap.ohlcPart }
      : null;
    const pt: DrawingPoint = { epoch: snap.epoch, price: snap.price };

    if (this.bars.length && x <= this.plotWidth) {
      const bIdx = clamp(Math.round(this.xToFloatIndex(x)), 0, this.bars.length - 1);
      this.callbacks.onHoverBar?.(this.bars[bIdx], bIdx);
    } else {
      this.callbacks.onHoverBar?.(null, -1);
    }

    const ce = e as CoalescedPointerEvent;

    if (this.activeTool === 'measure' && this.measureStart && (e.buttons & 1)) {
      const coalesced = typeof ce.getCoalescedEvents === 'function' && ce.getCoalescedEvents().length
        ? ce.getCoalescedEvents()
        : [e];
      const last = coalesced[coalesced.length - 1];
      const ls = this.computeSnapPoint(last.clientX - rect.left, last.clientY - rect.top);
      this.measureEnd = { epoch: ls.epoch, price: ls.price };
      this.scheduleRender({ base: false, data: false, ui: true });
      return;
    }

    if (this.activeHandle) {
      this.applyHandleDrag(pt);
      return;
    }

    if (this.draftDrawing) {
      const coalesced = typeof ce.getCoalescedEvents === 'function' && ce.getCoalescedEvents().length
        ? ce.getCoalescedEvents()
        : [e];
      if (this.draftDrawing.tool === 'brush' || this.draftDrawing.tool === 'highlighter') {
        const added: DrawingPoint[] = [];
        for (const ev of coalesced) {
          const cs = this.computeSnapPoint(ev.clientX - rect.left, ev.clientY - rect.top);
          added.push({ epoch: cs.epoch, price: cs.price });
        }
        this.draftDrawing.points = [...this.draftDrawing.points, ...added];
        const predicted = typeof ce.getPredictedEvents === 'function' ? ce.getPredictedEvents() : [];
        this.predictedPoints = predicted.map((pv) => {
          const ps = this.computeSnapPoint(pv.clientX - rect.left, pv.clientY - rect.top);
          return { epoch: ps.epoch, price: ps.price };
        });
      } else {
        if (Math.hypot(e.clientX - this.dragStartClientX, e.clientY - this.dragStartClientY) > 6) {
          this.draftDragMoved = true;
        }
        const last = coalesced[coalesced.length - 1];
        const ls = this.computeSnapPoint(last.clientX - rect.left, last.clientY - rect.top);
        this.draftDrawing.points = [...this.draftDrawing.points.slice(0, -1), { epoch: ls.epoch, price: ls.price }];
        this.predictedPoints = [];
      }
      this.scheduleRender({ base: false, data: false, ui: true });
      return;
    }

    this.predictedPoints = [];
    this.scheduleRender({ base: false, data: false, ui: true });
    if (!this.isPanning && !this.activeHandle && !this.activeBracketDrag && !this.draftDrawing) {
      if (y >= this.plotHeight && x < this.plotWidth) {
        this.canvasCursor('ew-resize');
      } else if (x > this.plotWidth && y < this.plotHeight) {
        this.canvasCursor('ns-resize');
      } else if (this.activeTool === 'cursor' && this.hitTestBracket(x, y, e.pointerType === 'touch')) {
        this.canvasCursor('ns-resize');
      } else {
        this.canvasCursor(this.selectBarCutMode ? 'col-resize' : this.spaceHeld ? 'grab' : 'crosshair');
      }
    }
  };

  private cleanupPointer(e: PointerEvent) {
    this.activePointers.delete(e.pointerId);
    if (this.activePointers.size < 2) {
      this.pinchState = null;
    }
    try {
      if (this.uiCanvas.hasPointerCapture(e.pointerId)) {
        this.uiCanvas.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
  }

  private onPointerCancel = (e: PointerEvent) => {
    this.cleanupPointer(e);
    this.isPanning = false;
    this.isScalingX = false;
    this.isScalingY = false;
    this.activeBracketDrag = null;
    this.activeHandle = null;
    this.draftDrawing = null;
    this.predictedPoints = [];
    this.canvasCursor(this.selectBarCutMode ? 'col-resize' : 'crosshair');
    this.scheduleRender({ base: false, data: false, ui: true });
  };

  private onPointerUp = (e: PointerEvent) => {
    const wasPinching = this.pinchState !== null;
    this.cleanupPointer(e);
    if (wasPinching) {
      this.scheduleRender({ base: true, data: true, ui: true });
      return;
    }
    if (this.isScalingY) {
      this.isScalingY = false;
      return;
    }
    if (this.isScalingX) {
      this.isScalingX = false;
      this.canvasCursor(this.selectBarCutMode ? 'col-resize' : 'crosshair');
      return;
    }
    if (this.isPanning) {
      this.isPanning = false;
      this.canvasCursor(this.selectBarCutMode ? 'col-resize' : 'crosshair');
      if (!this.panMoved && this.activeTool === 'cursor' && e.button === 0 && this.bars.length > 0) {
        const rect = this.uiCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const hit = this.resolveCandleAt(x, y);
        if (hit) {
          this.callbacks.onHoverBar?.(hit.bar, hit.barIndex);
          this.callbacks.onCandleClick?.(hit);
        } else {
          this.callbacks.onCandleClick?.(null);
        }
      }
      return;
    }
    if (this.activeBracketDrag) {
      const { id, part, dragPrice } = this.activeBracketDrag;
      this.activeBracketDrag = null;
      this.canvasCursor(this.selectBarCutMode ? 'col-resize' : 'crosshair');
      let updatedBr: PositionBracket | undefined;
      this.brackets = this.brackets.map((b) => {
        if (b.id !== id) return b;
        updatedBr =
          part === 'entry'
            ? { ...b, entryPrice: dragPrice }
            : part === 'stop'
              ? { ...b, stopPrice: dragPrice }
              : { ...b, targetPrice: dragPrice };
        return updatedBr;
      });
      this.scheduleRender({ base: false, data: true, ui: true });
      if (updatedBr) {
        if (this.callbacks.onBracketUpdated) {
          if (part === 'entry') this.callbacks.onBracketUpdated(id, { entryPrice: dragPrice });
          else if (part === 'stop') this.callbacks.onBracketUpdated(id, { stopPrice: dragPrice });
          else this.callbacks.onBracketUpdated(id, { targetPrice: dragPrice });
        } else if (this.callbacks.onModifyPositionLevels) {
          this.callbacks.onModifyPositionLevels({
            id: updatedBr.id,
            sl: updatedBr.stopPrice,
            tp: updatedBr.targetPrice,
          });
        }
      }
      return;
    }
    if (this.activeHandle) {
      this.activeHandle = null;
      this.callbacks.onDrawingsChange?.(this.drawings);
      this.scheduleRender({ base: false, data: true, ui: true });
      return;
    }
    if (this.draftDrawing) {
      this.predictedPoints = [];
      if (this.draftDrawing.tool === 'brush' || this.draftDrawing.tool === 'highlighter') {
        const finished = this.draftDrawing;
        this.draftDrawing = null;
        if (finished.points.length >= 2) this.commitDrawing(finished);
        else this.scheduleRender({ base: false, data: false, ui: true });
        return;
      }
      if (this.draftDrawing.tool !== 'path' && this.draftDragMoved && e.button === 0) {
        const finished = this.draftDrawing;
        this.draftDrawing = null;
        this.commitDrawing(finished);
      }
    }
  };

  private onDblClick = (e: MouseEvent) => {
    const rect = this.uiCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (x > this.plotWidth) {
      this.priceAutoFit = true;
      this.scheduleRender({ base: true, data: true, ui: true });
      return;
    }

    if (y >= this.plotHeight && x < this.plotWidth) {
      this.fitContent();
      return;
    }

    if (this.draftDrawing && this.draftDrawing.tool === 'path') {
      const pts = this.draftDrawing.points.slice(0, -1);
      const finished = { ...this.draftDrawing, points: pts };
      this.draftDrawing = null;
      this.predictedPoints = [];
      if (pts.length >= 2) this.commitDrawing(finished);
      return;
    }

    const hit = this.hitTestDrawing(x, y);
    if (hit) {
      this.callbacks.onDoubleClickDrawing?.(hit, e.clientX, e.clientY);
    }
  };

  private resolveCandleAt(
    x: number,
    y: number,
  ): { bar: OhlcvBar; barIndex: number; x: number; y: number } | null {
    if (!this.bars.length || x < 0 || x > this.plotWidth || y < 0 || y > this.plotHeight) {
      return null;
    }
    const centerIdx = clamp(Math.round(this.xToFloatIndex(x)), 0, this.bars.length - 1);
    const maxDx = Math.max(12, this.barSpacing * 0.65);
    const candidates = new Set<number>([
      centerIdx,
      clamp(centerIdx - 1, 0, this.bars.length - 1),
      clamp(centerIdx + 1, 0, this.bars.length - 1),
    ]);
    let best: { bar: OhlcvBar; barIndex: number; x: number; y: number; dx: number } | null = null;
    for (const idx of candidates) {
      const bar = this.bars[idx];
      const barX = this.indexToX(idx);
      const dx = Math.abs(x - barX);
      if (dx > maxDx) continue;
      const highY = this.priceToY(bar.high);
      const lowY = this.priceToY(bar.low);
      if (y < highY - 24 || y > lowY + 24) continue;
      if (!best || dx < best.dx) {
        best = { bar, barIndex: idx, x: barX, y: Math.min(highY, y), dx };
      }
    }
    if (!best) return null;
    return { bar: best.bar, barIndex: best.barIndex, x: best.x, y: best.y };
  }

  private hitTestBracket(x: number, y: number, isTouch = false): { id: string; part: 'entry' | 'stop' | 'target' } | null {
    if (x > this.plotWidth) return null;
    const tol = isTouch ? 18 : 6;
    for (let i = this.brackets.length - 1; i >= 0; i--) {
      const br = this.brackets[i];
      if (!br.draggable) continue;
      const xStart = br.entryEpoch !== undefined ? Math.max(0, this.epochToX(br.entryEpoch)) : 0;
      if (x < xStart) continue;
      if (Math.abs(y - this.priceToY(br.stopPrice)) <= tol) return { id: br.id, part: 'stop' };
      if (Math.abs(y - this.priceToY(br.targetPrice)) <= tol) return { id: br.id, part: 'target' };
      if (br.isPending && Math.abs(y - this.priceToY(br.entryPrice)) <= tol) return { id: br.id, part: 'entry' };
    }
    return null;
  }

  private onContextMenu = (e: MouseEvent) => {
    e.preventDefault();
    const rect = this.uiCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const hit = this.hitTestDrawing(x, y);
    if (hit) {
      this.selectedId = hit.id;
      this.callbacks.onSelectionChange?.(hit.id);
      this.scheduleRender({ base: false, data: true, ui: false });
    }
    const price = Math.round(this.yToPrice(y) * 4) / 4;
    const barIndex = this.bars.length
      ? clamp(Math.round(this.xToFloatIndex(x)), 0, this.bars.length - 1)
      : 0;
    const epoch = this.bars[barIndex]?.time ?? 0;
    this.callbacks.onContextMenu?.(e.clientX, e.clientY, hit?.id ?? null, price, barIndex, epoch);
  };

  private isWheelInsideOverlay(target: EventTarget | null): boolean {
    const el = target instanceof Element ? target : null;
    return Boolean(
      el?.closest(
        '.studio-guide-drawer, .studio-portal-popover, .studio-tracks-popover, .studio-modal-backdrop, .fav-toolbar, .obj-toolbar, .studio-cmd-palette, .studio-cmd-backdrop',
      ),
    );
  }

  private onWheel = (e: WheelEvent) => {
    if (this.isWheelInsideOverlay(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    this.callbacks.onCandleClick?.(null);
    const rect = this.uiCanvas.getBoundingClientRect();
    const x = clamp(e.clientX - rect.left, 0, this.plotWidth);
    const anchorFloatIdx = this.xToFloatIndex(x);
    const zoomFactor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
    const nextSpacing = clamp(this.barSpacing * zoomFactor, 2, 48);
    this.barSpacing = nextSpacing;
    this.rightEdgeFloatIndex = anchorFloatIdx + (this.plotWidth - x) / this.barSpacing;
    this.scheduleRender({ base: true, data: true, ui: true });
  };

  private onContainerWheel = (e: WheelEvent) => {
    if (this.isWheelInsideOverlay(e.target)) return;
    if (!e.defaultPrevented) {
      this.onWheel(e);
    } else {
      e.stopPropagation();
    }
  };

  private onPointerLeave = () => {
    this.mouseX = -1;
    this.mouseY = -1;
    this.snappedPoint = null;
    this.callbacks.onHoverBar?.(null, -1);
    this.scheduleRender({ base: false, data: false, ui: true });
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Shift') {
      this.shiftHeld = true;
      this.scheduleRender({ base: false, data: false, ui: true });
    } else if (e.code === 'Space' && !(e.target instanceof HTMLElement && e.target.closest('input,textarea,select'))) {
      this.spaceHeld = true;
      this.canvasCursor('grab');
    } else if (e.key === 'Escape') {
      this.draftDrawing = null;
      this.predictedPoints = [];
      this.measureStart = null;
      this.measureEnd = null;
      this.callbacks.onCandleClick?.(null);
      if (this.activeTool !== 'cursor') this.setTool('cursor');
      else this.selectDrawing(null);
    } else if (e.key === 'Enter' && this.draftDrawing?.tool === 'path') {
      const pts = this.draftDrawing.points.slice(0, -1);
      const finished = { ...this.draftDrawing, points: pts };
      this.draftDrawing = null;
      this.predictedPoints = [];
      if (pts.length >= 2) this.commitDrawing(finished);
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    if (e.key === 'Shift') {
      this.shiftHeld = false;
      this.scheduleRender({ base: false, data: false, ui: true });
    } else if (e.code === 'Space') {
      this.spaceHeld = false;
      this.canvasCursor(this.selectBarCutMode ? 'col-resize' : 'crosshair');
    }
  };

  private applyHandleDrag(pt: DrawingPoint) {
    if (!this.activeHandle) return;
    const { id, handle, startPt, orig } = this.activeHandle;
    const dEpoch = pt.epoch - startPt.epoch;
    const dPrice = pt.price - startPt.price;

    let next: DrawingObject = { ...orig, points: orig.points.map((p) => ({ ...p })) };

    if (handle === 'body') {
      next.points = orig.points.map((p) => ({ epoch: p.epoch + dEpoch, price: p.price + dPrice }));
      if (orig.tpPrice !== undefined) next.tpPrice = orig.tpPrice + dPrice;
      if (orig.slPrice !== undefined) next.slPrice = orig.slPrice + dPrice;
    } else if (handle === 'p0') {
      next.points[0] = pt;
    } else if (handle === 'p1') {
      next.points[1] = pt;
    } else if (handle === 'entry') {
      next.points[0] = { ...next.points[0], price: pt.price };
    } else if (handle === 'tp') {
      next.tpPrice = pt.price;
    } else if (handle === 'sl') {
      next.slPrice = pt.price;
      next.points[1] = { ...next.points[1], price: pt.price };
    } else if (orig.points.length >= 2) {
      // 8-handle box resize
      const p0 = { ...orig.points[0] };
      const p1 = { ...orig.points[1] };
      const minE = Math.min(p0.epoch, p1.epoch);
      const maxE = Math.max(p0.epoch, p1.epoch);
      const minP = Math.min(p0.price, p1.price);
      const maxP = Math.max(p0.price, p1.price);
      let nMinE = minE, nMaxE = maxE, nMinP = minP, nMaxP = maxP;
      if (handle.includes('l')) nMinE = pt.epoch;
      if (handle.includes('r')) nMaxE = pt.epoch;
      if (handle.includes('t')) nMaxP = pt.price;
      if (handle.includes('b')) nMinP = pt.price;
      next.points = [{ epoch: nMinE, price: nMaxP }, { epoch: nMaxE, price: nMinP }];
    }

    this.drawings = this.drawings.map((d) => (d.id === id ? next : d));
    this.scheduleRender({ base: false, data: true, ui: false });
  }

  private createDrawingObject(tool: Exclude<DrawingToolId, 'cursor' | 'measure'>, points: DrawingPoint[]): DrawingObject {
    const isBull = tool === 'longpos';
    const isBear = tool === 'shortpos';
    const defaultColor = isBull ? '#16a34a' : isBear ? '#dc2626' : '#2563eb';
    const base: DrawingObject = {
      id: `drw_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      tool,
      points,
      fillColor: defaultColor,
      fillOpacity: tool === 'pdarray' || tool === 'rect' || tool === 'circle' ? 0.14 : 0.12,
      borderColor: defaultColor,
      lineWidth: 1,
      lineStyle: 'solid',
      showMidline: tool === 'pdarray',
    };
    if ((isBull || isBear) && points.length >= 1) {
      const span = Math.max(10, (this.viewPriceMax - this.viewPriceMin) * 0.08);
      base.slPrice = isBull ? points[0].price - span : points[0].price + span;
      base.tpPrice = isBull ? points[0].price + span * 2 : points[0].price - span * 2;
    }
    return base;
  }

  private commitDrawing(obj: DrawingObject) {
    this.pushUndo();
    this.drawings = [...this.drawings, obj];
    this.selectedId = null;
    this.callbacks.onDrawingsChange?.(this.drawings);
    this.callbacks.onSelectionChange?.(null);
    if (!this.keepDrawing) {
      this.setTool('cursor');
      this.scheduleRender({ base: false, data: true, ui: true });
    } else {
      this.scheduleRender({ base: false, data: true, ui: true });
    }
  }

  private bindEvents() {
    this.uiCanvas.addEventListener('pointerdown', this.onPointerDown);
    this.uiCanvas.addEventListener('pointermove', this.onPointerMove);
    this.uiCanvas.addEventListener('pointerup', this.onPointerUp);
    this.uiCanvas.addEventListener('pointercancel', this.onPointerCancel);
    this.uiCanvas.addEventListener('pointerleave', this.onPointerLeave);
    this.uiCanvas.addEventListener('dblclick', this.onDblClick);
    this.uiCanvas.addEventListener('contextmenu', this.onContextMenu);
    this.uiCanvas.addEventListener('wheel', this.onWheel, { passive: false });
    this.container.addEventListener('wheel', this.onContainerWheel, { passive: false });
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  private unbindEvents() {
    this.uiCanvas.removeEventListener('pointerdown', this.onPointerDown);
    this.uiCanvas.removeEventListener('pointermove', this.onPointerMove);
    this.uiCanvas.removeEventListener('pointerup', this.onPointerUp);
    this.uiCanvas.removeEventListener('pointercancel', this.onPointerCancel);
    this.uiCanvas.removeEventListener('pointerleave', this.onPointerLeave);
    this.uiCanvas.removeEventListener('dblclick', this.onDblClick);
    this.uiCanvas.removeEventListener('contextmenu', this.onContextMenu);
    this.uiCanvas.removeEventListener('wheel', this.onWheel);
    this.container.removeEventListener('wheel', this.onContainerWheel);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
  }
}
