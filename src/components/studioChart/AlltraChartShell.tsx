import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  Circle,
  Copy,
  Eye,
  EyeOff,
  GitCommitHorizontal,
  GripVertical,
  HelpCircle,
  Highlighter,
  Layers,
  Lock,
  Magnet,
  Maximize2,
  Minimize2,
  Minus,
  MousePointer,
  MoveRight,
  Pencil,
  Play,
  Plus,
  Redo2,
  Ruler,
  Settings,
  SlidersHorizontal,
  Square,
  Star,
  Trash2,
  TrendingDown,
  TrendingUp,
  Type,
  Undo2,
  Unlock,
  X,
} from 'lucide-react';
import '../../styles/studio-chart.css';
import {
  loadNdxManifest,
  loadNdxSession,
  type NdxManifest,
  type NdxTimeframe,
  type OhlcvBar,
} from '../../data/marketData/ndx100Store';
import {
  formatCrosshairTimestamp,
  formatEpochInTz,
  getNyDateIso,
  type DisplayTimezone,
} from '../../data/marketData/sessionWindows';
import { useTranslation } from '../../i18n/TranslationProvider';
import { CanvasChartEngine } from './CanvasChartEngine';
import { PracticeCommandPalette } from './PracticeCommandPalette';
import {
  SMC_PRESETS,
  type AlltraChartShellProps,
  type CanvasContextMenuPayload,
  type ChartSettings,
  type ChartStyle,
  type DrawingObject,
  type DrawingToolId,
  type IndicatorState,
  type LineStyle,
  type MagnetMode,
  type PracticeCommandItem,
  type StudioMode,
} from './types';

interface ToolDef {
  id: DrawingToolId;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  shortcut?: string;
}

const PdArrayBoxIcon: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="4" width="18" height="16" rx="1.5" fill="currentColor" fillOpacity="0.16" />
    <line x1="3" y1="12" x2="21" y2="12" strokeDasharray="2.5 2" />
  </svg>
);

interface ToolGroup {
  id: string;
  label: string;
  tools: ToolDef[];
}

interface AnchorRect {
  top: number;
  left: number;
  right: number;
  bottom: number;
}

const TOOL_GROUPS: readonly ToolGroup[] = [
  {
    id: 'lines',
    label: 'Lines',
    tools: [
      { id: 'trend', label: 'Trend Line', icon: TrendingUp, shortcut: 'Alt+T' },
      { id: 'arrow', label: 'Arrow', icon: ArrowUpRight },
      { id: 'extline', label: 'Extended Line', icon: MoveRight },
      { id: 'ray', label: 'Horizontal Ray', icon: GitCommitHorizontal, shortcut: 'Alt+J' },
      { id: 'hline', label: 'Horizontal Line', icon: Minus, shortcut: 'Alt+H' },
      { id: 'vline', label: 'Vertical Line', icon: SlidersHorizontal, shortcut: 'Alt+V' },
      { id: 'crossline', label: 'Cross Line', icon: Plus },
    ],
  },
  {
    id: 'shapes',
    label: 'Shapes',
    tools: [
      { id: 'rect', label: 'Rectangle', icon: Square, shortcut: 'Alt+R' },
      { id: 'brush', label: 'Brush', icon: Pencil },
      { id: 'highlighter', label: 'Highlighter', icon: Highlighter },
      { id: 'circle', label: 'Circle / Ellipse', icon: Circle },
      { id: 'path', label: 'Path (Multi-point)', icon: Activity },
    ],
  },
  {
    id: 'fib',
    label: 'Fib & PD Arrays',
    tools: [
      { id: 'fib', label: 'Fib Retracement (OTE)', icon: Layers, shortcut: 'Alt+F' },
      { id: 'pdarray', label: 'PD Array / FVG Box', icon: PdArrayBoxIcon },
    ],
  },
  {
    id: 'forecast',
    label: 'Forecasting',
    tools: [
      { id: 'longpos', label: 'Long Position', icon: TrendingUp, shortcut: 'Alt+L' },
      { id: 'shortpos', label: 'Short Position', icon: TrendingDown, shortcut: 'Alt+S' },
    ],
  },
  {
    id: 'text',
    label: 'Annotation',
    tools: [
      { id: 'text', label: 'Text Note', icon: Type },
      { id: 'pricelabel', label: 'Price Label', icon: Type },
    ],
  },
];

const ALL_TOOLS_MAP = new Map<DrawingToolId, ToolDef>(
  [
    { id: 'cursor' as const, label: 'Cursor / Select', icon: MousePointer, shortcut: 'Esc' },
    { id: 'measure' as const, label: 'Measure', icon: Ruler },
    ...TOOL_GROUPS.flatMap((g) => g.tools),
  ].map((t) => [t.id, t]),
);

const TIMEFRAMES: readonly NdxTimeframe[] = ['1m', '5m', '15m', '1h', '4h', '1d'];
const TZ_CYCLE: readonly DisplayTimezone[] = ['ET', 'PKT', 'UTC'];

function clampPopoverPos(left: number, top: number, width = 240): { left: number; top: number } {
  if (typeof window === 'undefined') return { left, top };
  return {
    left: Math.max(8, Math.min(window.innerWidth - width - 8, left)),
    top: Math.max(8, Math.min(window.innerHeight - 220, top)),
  };
}

export const AlltraChartShell: React.FC<AlltraChartShellProps> = ({
  mode,
  onModeChange,
  timeframe: controlledTf,
  onTimeframeChange,
  sessionDateIso: controlledDate,
  onSessionDateChange,
  bars: controlledBars,
  overlays = [],
  brackets = [],
  drawings: controlledDrawings,
  onDrawingCreated,
  onDrawingUpdated,
  onDrawingDeleted,
  onExecutePosition,
  selectBarCutMode = false,
  onSelectBarCut,
  guideTitle = 'Lesson Guide',
  guideContent,
  topBannerSlot,
  headerMetricsSlot,
  headerActionSlot,
  replayControlsSlot,
  rightDockSlot,
  defaultHideDrawings = false,
  onBracketUpdated,
  onModifyPositionLevels,
  canvasContextMenuItems,
  onVisibleRangeChange,
  focusEpoch,
  recommendedTool,
  symbolLabel = 'NQ=F',
  blindMode = false,
  blindPriceOffset = 0,
  hideDollars = false,
  extraCommands,
  drillMode = false,
  drillCompleted = false,
}) => {
  const { locale, t } = useTranslation();
  const ur = locale === 'ur';
  const T = (en: string, u: string) => (ur ? u : en);
  const stageRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<CanvasChartEngine | null>(null);
  const prevBarsMetaRef = useRef<{ length: number; lastTime: number }>({ length: 0, lastTime: 0 });
  const callbacksRef = useRef({
    onDrawingCreated,
    onDrawingUpdated,
    onDrawingDeleted,
    onSelectBarCut,
    onBracketUpdated,
    onModifyPositionLevels,
    onVisibleRangeChange,
  });
  callbacksRef.current = {
    onDrawingCreated,
    onDrawingUpdated,
    onDrawingDeleted,
    onSelectBarCut,
    onBracketUpdated,
    onModifyPositionLevels,
    onVisibleRangeChange,
  };

  const [tf, setTf] = useState<NdxTimeframe>(controlledTf ?? '5m');
  const [sessionDate, setSessionDate] = useState<string>(controlledDate ?? '');
  const [manifest, setManifest] = useState<NdxManifest | null>(null);
  const [internalBars, setInternalBars] = useState<OhlcvBar[]>([]);

  const [chartStyle, setChartStyle] = useState<ChartStyle>('candles');
  const [indicators, setIndicators] = useState<IndicatorState>({
    volume: true,
    killzones: false,
    pdhl: false,
    swings: false,
  });
  const [settings, setSettings] = useState<ChartSettings>({
    watermark: true,
    countdown: true,
    hiloTags: true,
    tz: 'ET',
  });

  const [activeTool, setActiveTool] = useState<DrawingToolId>('cursor');
  const [groupLastTool, setGroupLastTool] = useState<Record<string, DrawingToolId>>(() => {
    const base: Record<string, DrawingToolId> = {
      lines: 'trend',
      shapes: 'rect',
      fib: 'fib',
      forecast: 'longpos',
      text: 'text',
    };
    if (recommendedTool) {
      const grp = TOOL_GROUPS.find((g) => g.tools.some((t) => t.id === recommendedTool));
      if (grp) base[grp.id] = recommendedTool;
    }
    return base;
  });
  const [openFlyout, setOpenFlyout] = useState<{ id: string; rect: AnchorRect } | null>(null);
  const [magnet, setMagnet] = useState<MagnetMode>('off');
  const [keepDrawing, setKeepDrawing] = useState(false);
  const [hideDrawings, setHideDrawings] = useState(defaultHideDrawings);
  const [lockDrawings, setLockDrawings] = useState(false);

  const [favorites, setFavorites] = useState<DrawingToolId[]>(['trend', 'ray', 'hline', 'rect', 'fib', 'longpos']);
  const [showFavoritesBar, setShowFavoritesBar] = useState(true);
  const [favPos, setFavPos] = useState({ left: 14, bottom: 34 });
  const [objPos, setObjPos] = useState({ left: 120, top: 46 });
  const objToolbarRef = useRef<HTMLDivElement>(null);
  const objManuallyDraggedIdRef = useRef<string | null>(null);

  const [drawings, setDrawings] = useState<DrawingObject[]>(controlledDrawings ?? []);
  const drawingsRef = useRef<DrawingObject[]>(drawings);
  drawingsRef.current = drawings;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [hoverBar, setHoverBar] = useState<OhlcvBar | null>(null);
  const [clickedCandle, setClickedCandle] = useState<{ bar: OhlcvBar; barIndex: number; x: number; y: number } | null>(null);
  const [savedLabel, setSavedLabel] = useState('Saved');

  // Popovers & Drawers (portaled)
  const [openMenu, setOpenMenu] = useState<{
    kind: 'style' | 'ind' | 'tree' | 'settings' | 'date' | 'preset';
    rect: AnchorRect;
  } | null>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [contextMenu, setContextMenu] = useState<CanvasContextMenuPayload | null>(null);
  const [editingLabelId, setEditingLabelId] = useState<string | null>(null);
  const [labelDraft, setLabelDraft] = useState('');

  const activeBars = controlledBars ?? internalBars;

  useEffect(() => {
    if (controlledTf) setTf(controlledTf);
  }, [controlledTf]);

  useEffect(() => {
    if (controlledDate !== undefined) setSessionDate(controlledDate);
  }, [controlledDate]);

  useEffect(() => {
    let alive = true;
    loadNdxManifest()
      .then((m) => {
        if (!alive) return;
        setManifest(m);
        if (!sessionDate && !controlledBars) {
          const fallbackDate = m.bookmarks[0]?.dateIso || m.dateRange.to;
          if (fallbackDate) setSessionDate(fallbackDate);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (controlledBars || !sessionDate) return;
    let alive = true;
    loadNdxSession(sessionDate, tf)
      .then((loaded) => {
        if (alive && loaded.length) setInternalBars(loaded);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [controlledBars, sessionDate, tf]);

  useEffect(() => {
    if (!stageRef.current) return;
    const engine = new CanvasChartEngine(stageRef.current, {
      onHoverBar: (b) => setHoverBar(b),
      onDrawingsChange: (next) => {
        const prev = drawingsRef.current;
        const prevIds = new Set(prev.map((d) => d.id));
        const nextIds = new Set(next.map((d) => d.id));
        drawingsRef.current = next;
        setDrawings(next);
        setSavedLabel('Saved');
        for (const d of next) {
          if (!prevIds.has(d.id)) callbacksRef.current.onDrawingCreated?.(d);
          else {
            const old = prev.find((p) => p.id === d.id);
            if (old && JSON.stringify(old) !== JSON.stringify(d)) {
              callbacksRef.current.onDrawingUpdated?.(d);
            }
          }
        }
        for (const old of prev) {
          if (!nextIds.has(old.id)) callbacksRef.current.onDrawingDeleted?.(old.id);
        }
      },
      onSelectionChange: (id) => {
        setSelectedId(id);
        if (id) setClickedCandle(null);
      },
      onToolChange: (t) => setActiveTool(t),
      onHistoryChange: (u, r) => {
        setCanUndo(u);
        setCanRedo(r);
      },
      onContextMenu: (x, y, drawingId, price, barIndex, epoch) => {
        setClickedCandle(null);
        setContextMenu({ clientX: x, clientY: y, drawingId, price, barIndex, epoch });
      },
      onDoubleClickDrawing: (d) => {
        setEditingLabelId(d.id);
        setLabelDraft(d.label || '');
      },
      onBarCutClick: (bar, index) => callbacksRef.current.onSelectBarCut?.(bar, index),
      onBracketUpdated: (id, patch) => callbacksRef.current.onBracketUpdated?.(id, patch),
      onModifyPositionLevels: (payload) => callbacksRef.current.onModifyPositionLevels?.(payload),
      onVisibleRangeChange: (range) => callbacksRef.current.onVisibleRangeChange?.(range),
      onCandleClick: (payload) => {
        setContextMenu(null);
        setClickedCandle(payload);
      },
    });
    engine.setSymbolLabel(symbolLabel);
    engine.setBlindMode(blindMode);
    engine.setBlindPriceOffset(blindMode ? blindPriceOffset : 0);
    engine.setHideDollars(hideDollars);
    engine.setDrillMode(drillMode);
    engine.setTool('cursor');
    const syncTheme = () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      engine.setTheme(isDark ? 'dark' : 'light');
      setClickedCandle(null);
    };
    syncTheme();
    const themeObserver = new MutationObserver(syncTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    engineRef.current = engine;
    return () => {
      themeObserver.disconnect();
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    setHoverBar(null);
    const prev = prevBarsMetaRef.current;
    const nextLastTime = activeBars.length ? activeBars[activeBars.length - 1].time : 0;
    const isPrepend =
      prev.length > 0 &&
      activeBars.length > prev.length &&
      nextLastTime === prev.lastTime;
    prevBarsMetaRef.current = { length: activeBars.length, lastTime: nextLastTime };
    engineRef.current?.setBars(activeBars, !isPrepend);
  }, [activeBars]);

  useEffect(() => {
    if (focusEpoch) {
      if (focusEpoch.endEpoch !== undefined) {
        engineRef.current?.scrollToSpan(focusEpoch.epoch, focusEpoch.endEpoch);
      } else {
        engineRef.current?.scrollToEpoch(focusEpoch.epoch);
      }
    }
  }, [focusEpoch]);

  useEffect(() => {
    engineRef.current?.setSymbolLabel(symbolLabel);
  }, [symbolLabel]);

  useEffect(() => {
    engineRef.current?.setBlindMode(blindMode);
    engineRef.current?.setBlindPriceOffset(blindMode ? blindPriceOffset : 0);
  }, [blindMode, blindPriceOffset]);

  useEffect(() => {
    engineRef.current?.setHideDollars(hideDollars);
  }, [hideDollars]);

  useEffect(() => {
    engineRef.current?.setDrillMode(drillMode);
  }, [drillMode]);

  useEffect(() => {
    engineRef.current?.setTimeframe(tf);
  }, [tf]);

  useEffect(() => {
    engineRef.current?.setChartStyle(chartStyle);
  }, [chartStyle]);

  useEffect(() => {
    engineRef.current?.setIndicators(indicators);
  }, [indicators]);

  useEffect(() => {
    engineRef.current?.setSettings(settings);
  }, [settings]);

  useEffect(() => {
    engineRef.current?.setOverlays(overlays);
  }, [overlays]);

  useEffect(() => {
    engineRef.current?.setBrackets(brackets);
  }, [brackets]);

  useEffect(() => {
    engineRef.current?.setMagnet(magnet);
  }, [magnet]);

  useEffect(() => {
    engineRef.current?.setKeepDrawing(keepDrawing);
  }, [keepDrawing]);

  useEffect(() => {
    engineRef.current?.setHideAllDrawings(hideDrawings);
  }, [hideDrawings]);

  useEffect(() => {
    engineRef.current?.setLockAllDrawings(lockDrawings);
  }, [lockDrawings]);

  useEffect(() => {
    engineRef.current?.setSelectBarCutMode(selectBarCutMode);
  }, [selectBarCutMode]);

  useEffect(() => {
    setHoverBar(null);
    setClickedCandle(null);
  }, [activeBars, tf]);

  useEffect(() => {
    setActiveTool('cursor');
    engineRef.current?.setTool('cursor');
    if (!recommendedTool) return;
    const matchingGroup = TOOL_GROUPS.find((g) => g.tools.some((t) => t.id === recommendedTool));
    if (matchingGroup) {
      setGroupLastTool((prev) => ({ ...prev, [matchingGroup.id]: recommendedTool }));
    }
  }, [recommendedTool]);

  useEffect(() => {
    if (controlledDrawings) {
      drawingsRef.current = controlledDrawings;
      setDrawings(controlledDrawings);
      engineRef.current?.setDrawings(controlledDrawings, false);
    }
  }, [controlledDrawings]);

  // Close popovers on outside click
  useEffect(() => {
    if (!openMenu && !contextMenu && !openFlyout) return;
    const onDocDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('.studio-portal-popover,[data-popover-trigger="true"],[data-flyout-trigger="true"],.studio-cmd-palette,.studio-cmd-backdrop')) return;
      setOpenMenu(null);
      setContextMenu(null);
      setOpenFlyout(null);
    };
    window.addEventListener('mousedown', onDocDown);
    return () => window.removeEventListener('mousedown', onDocDown);
  }, [openMenu, contextMenu, openFlyout]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setOpenFlyout(null);
        setContextMenu(null);
        setClickedCandle(null);
        setEditingLabelId(null);
        setShowShortcuts(false);
        return;
      }
      if (e.target instanceof HTMLElement && e.target.closest('input,textarea,select')) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) engineRef.current?.redo();
        else engineRef.current?.undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && selectedId) {
        e.preventDefault();
        engineRef.current?.cloneDrawing(selectedId);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        e.preventDefault();
        engineRef.current?.deleteDrawing(selectedId);
      } else if (e.key === '?') {
        setShowShortcuts((v) => !v);
      } else if (e.altKey && e.key === 'Enter') {
        e.preventDefault();
        setIsFullscreen((v) => !v);
      } else if (e.key.toLowerCase() === 'k' && !e.ctrlKey && !e.metaKey) {
        setKeepDrawing((v) => !v);
      } else if (e.key.toLowerCase() === 'e' && !e.ctrlKey && !e.metaKey) {
        setHideDrawings((v) => !v);
      } else if (e.altKey && e.key.toLowerCase() === 't') {
        selectTool('trend', 'lines');
      } else if (e.altKey && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        selectTool('ray', 'lines');
      } else if (e.altKey && e.key.toLowerCase() === 'h') {
        selectTool('hline', 'lines');
      } else if (e.altKey && e.key.toLowerCase() === 'r') {
        selectTool('rect', 'shapes');
      } else if (e.altKey && e.key.toLowerCase() === 'f') {
        selectTool('fib', 'fib');
      } else if (e.altKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        selectTool('longpos', 'forecast');
      } else if (e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        selectTool('shortpos', 'forecast');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedId]);

  const selectTool = useCallback((toolId: DrawingToolId, groupId?: string) => {
    setActiveTool(toolId);
    if (groupId) {
      setGroupLastTool((prev) => ({ ...prev, [groupId]: toolId }));
    }
    setOpenFlyout(null);
    engineRef.current?.setTool(toolId);
  }, []);

  const toggleMenu = (
    kind: 'style' | 'ind' | 'tree' | 'settings' | 'date' | 'preset',
    el: HTMLElement,
  ) => {
    const r = el.getBoundingClientRect();
    setOpenMenu((prev) =>
      prev?.kind === kind
        ? null
        : { kind, rect: { top: r.top, left: r.left, right: r.right, bottom: r.bottom } },
    );
  };

  const toggleFavorite = (toolId: DrawingToolId) => {
    setFavorites((prev) => (prev.includes(toolId) ? prev.filter((t) => t !== toolId) : [...prev, toolId]));
  };

  const handleTfClick = useCallback(
    (nextTf: NdxTimeframe) => {
      setTf(nextTf);
      onTimeframeChange?.(nextTf);
    },
    [onTimeframeChange],
  );

  const paletteCommands = useMemo<PracticeCommandItem[]>(() => {
    const tfItems: PracticeCommandItem[] = [
      { id: 'tf-1m', group: 'Timeframes', label: 'Switch to 1m', keywords: ['1m', 'timeframe'], run: () => handleTfClick('1m') },
      { id: 'tf-5m', group: 'Timeframes', label: 'Switch to 5m', keywords: ['5m', 'timeframe'], run: () => handleTfClick('5m') },
      { id: 'tf-15m', group: 'Timeframes', label: 'Switch to 15m', keywords: ['15m', 'timeframe'], run: () => handleTfClick('15m') },
      { id: 'tf-1h', group: 'Timeframes', label: 'Switch to 1H', keywords: ['1h', '60m', 'timeframe'], run: () => handleTfClick('1h') },
      { id: 'tf-4h', group: 'Timeframes', label: 'Switch to 4H', keywords: ['4h', 'timeframe'], run: () => handleTfClick('4h') },
      { id: 'tf-1d', group: 'Timeframes', label: 'Switch to 1D', keywords: ['1d', 'daily', 'timeframe'], run: () => handleTfClick('1d') },
    ];

    const toolItems: PracticeCommandItem[] = [
      { id: 'tool-cursor', group: 'Drawing Tools', label: 'Cursor', keywords: ['pointer', 'select'], shortcut: 'Esc', run: () => selectTool('cursor') },
      { id: 'tool-trend', group: 'Drawing Tools', label: 'Trendline', keywords: ['trend', 'line'], shortcut: 'Alt+T', run: () => selectTool('trend', 'lines') },
      { id: 'tool-hline', group: 'Drawing Tools', label: 'Horizontal Line', keywords: ['hline', 'level'], shortcut: 'Alt+H', run: () => selectTool('hline', 'lines') },
      { id: 'tool-rect', group: 'Drawing Tools', label: 'FVG / OB Box', keywords: ['rect', 'box', 'fvg', 'ob'], shortcut: 'Alt+R', run: () => selectTool('rect', 'shapes') },
      { id: 'tool-fib', group: 'Drawing Tools', label: 'Fibonacci Retracement', keywords: ['fib', 'ote'], shortcut: 'Alt+F', run: () => selectTool('fib', 'fib') },
      { id: 'tool-longpos', group: 'Drawing Tools', label: 'Long Position', keywords: ['long', 'buy'], shortcut: 'Alt+L', run: () => selectTool('longpos', 'forecast') },
      { id: 'tool-shortpos', group: 'Drawing Tools', label: 'Short Position', keywords: ['short', 'sell'], shortcut: 'Alt+S', run: () => selectTool('shortpos', 'forecast') },
    ];

    const sessionTintsItem: PracticeCommandItem = {
      id: 'toggle-session-tints',
      group: mode === 'backtest' ? 'Backtest Replay' : 'Workspace',
      label: 'Toggle Session Tints',
      keywords: ['killzone', 'session', 'tint'],
      run: () => setIndicators((p) => ({ ...p, killzones: !p.killzones })),
    };

    const workspaceItems: PracticeCommandItem[] = [
      {
        id: 'ws-theme',
        group: 'Workspace',
        label: 'Toggle Theme (Light / Dark)',
        keywords: ['dark', 'light', 'theme', 'appearance'],
        run: () => {
          const isDark = document.documentElement.dataset.theme === 'dark';
          const next = isDark ? 'light' : 'dark';
          document.documentElement.dataset.theme = next;
          document.documentElement.style.colorScheme = next;
          document.querySelectorAll('meta[name="theme-color"]').forEach((m) =>
            m.setAttribute('content', next === 'dark' ? '#101625' : '#ffffff'),
          );
          try {
            localStorage.setItem('learnsmc-theme', next);
          } catch {
            // Ignore storage errors
          }
        },
      },
      {
        id: 'ws-fullscreen',
        group: 'Workspace',
        label: 'Toggle Fullscreen',
        keywords: ['fullscreen', 'expand'],
        shortcut: 'Alt+Enter',
        run: () => setIsFullscreen((v) => !v),
      },
      {
        id: 'ws-reset-zoom',
        group: 'Workspace',
        label: 'Reset Chart Zoom',
        keywords: ['fit', 'reset', 'zoom'],
        run: () => engineRef.current?.fitContent(),
      },
    ];

    return [...(extraCommands ?? []), sessionTintsItem, ...tfItems, ...toolItems, ...workspaceItems];
  }, [extraCommands, handleTfClick, mode, selectTool]);

  const handleDateSelect = (nextDate: string) => {
    setSessionDate(nextDate);
    setOpenMenu(null);
    onSessionDateChange?.(nextDate);
  };

  const cycleMagnet = () => {
    setMagnet((m) => (m === 'off' ? 'weak' : m === 'weak' ? 'strong' : 'off'));
  };

  const cycleTz = () => {
    setSettings((s) => {
      const idx = TZ_CYCLE.indexOf(s.tz);
      return { ...s, tz: TZ_CYCLE[(idx + 1) % TZ_CYCLE.length] };
    });
  };

  const handleSnapshot = () => {
    if (!engineRef.current) return;
    const url = engineRef.current.exportPng();
    const a = document.createElement('a');
    a.href = url;
    a.download = `${symbolLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${tf}-${sessionDate || 'chart'}.png`;
    a.click();
  };

  const startDragPos = (e: React.MouseEvent, kind: 'fav' | 'obj') => {
    e.preventDefault();
    if (kind === 'obj' && selectedId) {
      objManuallyDraggedIdRef.current = selectedId;
    }
    const startX = e.clientX;
    const startY = e.clientY;
    const origFav = { ...favPos };
    const origObj = { ...objPos };
    const onMove = (ev: MouseEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (kind === 'fav') {
        setFavPos({ left: Math.max(8, origFav.left + dx), bottom: Math.max(8, origFav.bottom - dy) });
      } else {
        setObjPos({ left: Math.max(8, origObj.left + dx), top: Math.max(8, origObj.top + dy) });
      }
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const selectedDrawing = useMemo(
    () => drawings.find((d) => d.id === selectedId) ?? null,
    [drawings, selectedId],
  );

  useEffect(() => {
    if (!selectedId) {
      objManuallyDraggedIdRef.current = null;
      return;
    }
    if (objManuallyDraggedIdRef.current === selectedId) return;
    const raf = window.requestAnimationFrame(() => {
      const bounds = engineRef.current?.getDrawingBounds(selectedId);
      const stageEl = stageRef.current;
      if (!bounds || !stageEl) return;
      const stageW = stageEl.clientWidth || 680;
      const stageH = stageEl.clientHeight || 420;
      const tbEl = objToolbarRef.current;
      const toolbarW = tbEl ? tbEl.offsetWidth : Math.min(360, stageW - 16);
      const toolbarH = tbEl ? tbEl.offsetHeight : 38;

      let top = bounds.y - toolbarH - 8;
      if (top < 42) {
        top = bounds.y + bounds.height + 8;
      }
      top = Math.max(8, Math.min(top, Math.max(8, stageH - toolbarH - 8)));
      const left = Math.max(
        8,
        Math.min(
          bounds.x + bounds.width / 2 - toolbarW / 2,
          Math.max(8, stageW - toolbarW - 8),
        ),
      );
      setObjPos({ left: Math.round(left), top: Math.round(top) });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [selectedId]);

  const statusBar = hoverBar ?? activeBars[activeBars.length - 1] ?? null;
  const changePts = statusBar ? statusBar.close - statusBar.open : 0;
  const changePct = statusBar && statusBar.open ? (changePts / statusBar.open) * 100 : 0;
  const priceOffset = blindMode ? blindPriceOffset : 0;
  const getBlindDayNumber = useCallback(
    (epoch: number): number => {
      if (!activeBars.length) return 1;
      const targetDate = getNyDateIso(epoch);
      let dayNum = 0;
      let prevDate = '';
      for (let i = 0; i < activeBars.length; i++) {
        const d = getNyDateIso(activeBars[i].time);
        if (d !== prevDate) {
          dayNum += 1;
          prevDate = d;
        }
        if (d === targetDate) return dayNum;
      }
      return Math.max(1, dayNum);
    },
    [activeBars],
  );

  const canPortal = typeof document !== 'undefined';

  return (
    <div className={`studio-shell${isFullscreen ? ' is-fullscreen' : ''}`}>
      {/* Tier 1 Studio Header (46px) */}
      <header className="studio-header">
        <div className="studio-header-left">
          <span className="studio-brand">
            <span className="studio-brand-dot" aria-hidden="true" />
            LearnSMC Studio
          </span>
          {headerMetricsSlot}
        </div>

        <div className="studio-header-right">
          <span className="studio-saved-badge">
            <Check size={12} aria-hidden="true" />
            {ur ? 'محفوظ' : savedLabel}
          </span>
          {guideContent && (
            <button
              type="button"
              className={`studio-btn${showGuide ? ' is-active' : ''}`}
              onClick={() => setShowGuide((v) => !v)}
            >
              <BookOpen size={14} aria-hidden="true" />
              {guideTitle}
            </button>
          )}
          {headerActionSlot}
        </div>
      </header>

      {/* Tier 2 Chart Toolbar (42px) */}
      <div className="chart-toolbar">
        <div className="chart-toolbar-group">
          <span className="studio-symbol-pill studio-num">{symbolLabel}</span>
          <span className="chart-toolbar-sep" />
          {TIMEFRAMES.map((item) => (
            <button
              key={item}
              type="button"
              className="studio-tf-btn studio-num"
              aria-pressed={tf === item}
              onClick={() => handleTfClick(item)}
            >
              {item.toUpperCase()}
            </button>
          ))}
          <span className="chart-toolbar-sep" />

          <button
            type="button"
            data-popover-trigger="true"
            className={`studio-icon-btn${openMenu?.kind === 'style' ? ' is-active' : ''}`}
            onClick={(e) => toggleMenu('style', e.currentTarget)}
            title={T('Chart Style', 'چارٹ اسٹائل')}
          >
            {T('Candles', 'کینڈلز')} <ChevronDown size={12} />
          </button>

          <button
            type="button"
            data-popover-trigger="true"
            className={`studio-icon-btn${openMenu?.kind === 'ind' ? ' is-active' : ''}`}
            onClick={(e) => toggleMenu('ind', e.currentTarget)}
          >
            <Activity size={14} aria-hidden="true" />
            {T('Indicators', 'انڈیکیٹرز')}
          </button>

          <span className="chart-toolbar-sep" />
          <button
            type="button"
            className="studio-icon-btn"
            disabled={!canUndo}
            onClick={() => engineRef.current?.undo()}
            title="Undo (Ctrl+Z)"
          >
            <Undo2 size={14} />
          </button>
          <button
            type="button"
            className="studio-icon-btn"
            disabled={!canRedo}
            onClick={() => engineRef.current?.redo()}
            title="Redo (Ctrl+Shift+Z)"
          >
            <Redo2 size={14} />
          </button>
        </div>

        <div className="chart-toolbar-group">
          <button
            type="button"
            data-popover-trigger="true"
            className={`studio-icon-btn${openMenu?.kind === 'tree' ? ' is-active' : ''}`}
            onClick={(e) => toggleMenu('tree', e.currentTarget)}
            title="Object Tree"
          >
            <Layers size={14} />
            <span className="studio-num">{drawings.length}</span>
          </button>

          <button
            type="button"
            data-popover-trigger="true"
            className={`studio-icon-btn${openMenu?.kind === 'settings' ? ' is-active' : ''}`}
            onClick={(e) => toggleMenu('settings', e.currentTarget)}
            title="Chart Settings"
          >
            <Settings size={14} />
          </button>

          <button type="button" className="studio-icon-btn" onClick={handleSnapshot} title="Export PNG Snapshot">
            <Camera size={14} />
          </button>
          <button type="button" className="studio-icon-btn" onClick={() => setShowShortcuts(true)} title="Keyboard Shortcuts (?)">
            <HelpCircle size={14} />
          </button>
          <button
            type="button"
            className="studio-icon-btn"
            onClick={() => setIsFullscreen((v) => !v)}
            title="Fullscreen (Alt+Enter)"
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
          <button type="button" className="studio-btn" onClick={() => engineRef.current?.fitContent()}>
            {T('Fit', 'فِٹ')}
          </button>
        </div>
      </div>

      {topBannerSlot}

      {/* Main Workspace Body */}
      <div className="studio-body">
        {/* Left Drawing Rail (50px) */}
        <aside className="tool-rail" aria-label="Chart drawing tools">
          <div className="tool-rail-item">
            <button
              type="button"
              className="tool-rail-btn"
              aria-pressed={activeTool === 'cursor'}
              title="Cursor / Select (Esc)"
              onClick={() => selectTool('cursor')}
            >
              <MousePointer size={16} />
            </button>
          </div>

          {TOOL_GROUPS.map((group) => {
            const currentId = groupLastTool[group.id] || group.tools[0].id;
            const currentDef = ALL_TOOLS_MAP.get(currentId) ?? group.tools[0];
            const IconComp = currentDef.icon;
            const isGroupActive = group.tools.some((t) => t.id === activeTool);
            const isFlyoutOpen = openFlyout?.id === group.id;
            const toggleGroupFlyout = (el: HTMLElement) => {
              const r = el.getBoundingClientRect();
              setOpenFlyout((cur) =>
                cur?.id === group.id
                  ? null
                  : { id: group.id, rect: { top: r.top, left: r.left, right: r.right, bottom: r.bottom } },
              );
            };
            return (
              <div
                key={group.id}
                className="tool-rail-item"
                data-flyout-open={isFlyoutOpen ? 'true' : undefined}
              >
                <button
                  type="button"
                  data-flyout-trigger="true"
                  className="tool-rail-btn"
                  aria-pressed={isGroupActive}
                  title={isFlyoutOpen ? undefined : `${currentDef.label}${currentDef.shortcut ? ` (${currentDef.shortcut})` : ''}`}
                  onClick={(e) => {
                    if (isGroupActive) {
                      toggleGroupFlyout(e.currentTarget.parentElement ?? e.currentTarget);
                    } else {
                      selectTool(currentId, group.id);
                    }
                  }}
                >
                  <IconComp size={16} />
                </button>
                <button
                  type="button"
                  data-flyout-trigger="true"
                  className="tool-rail-caret-btn"
                  aria-label={`More ${group.label} tools`}
                  aria-expanded={isFlyoutOpen}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleGroupFlyout(e.currentTarget.parentElement ?? e.currentTarget);
                  }}
                >
                  <ChevronRight size={9} className="tool-rail-caret" />
                </button>
              </div>
            );
          })}

          <div className="tool-rail-sep" />

          <div className="tool-rail-item">
            <button
              type="button"
              className="tool-rail-btn"
              aria-pressed={activeTool === 'measure'}
              title="Measure"
              onClick={() => selectTool('measure')}
            >
              <Ruler size={16} />
            </button>
          </div>

          <div className="tool-rail-item">
            <button
              type="button"
              className="tool-rail-btn"
              aria-pressed={magnet !== 'off'}
              title={`Magnet: ${magnet.toUpperCase()} (Hold Shift)`}
              onClick={cycleMagnet}
            >
              <Magnet size={16} />
              {magnet !== 'off' && (
                <span className="tool-rail-badge">{magnet === 'weak' ? 'W' : 'S'}</span>
              )}
            </button>
          </div>

          <div className="tool-rail-item">
            <button
              type="button"
              className="tool-rail-btn"
              aria-pressed={keepDrawing}
              title="Keep Drawing (K)"
              onClick={() => setKeepDrawing((v) => !v)}
            >
              <Pencil size={15} />
            </button>
          </div>

          <div className="tool-rail-item">
            <button
              type="button"
              className="tool-rail-btn"
              aria-pressed={hideDrawings}
              title="Hide All Drawings (E)"
              onClick={() => setHideDrawings((v) => !v)}
            >
              {hideDrawings ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <div className="tool-rail-item">
            <button
              type="button"
              className="tool-rail-btn"
              aria-pressed={lockDrawings}
              title="Lock All Drawings"
              onClick={() => setLockDrawings((v) => !v)}
            >
              {lockDrawings ? <Lock size={15} /> : <Unlock size={15} />}
            </button>
          </div>

          <div className="tool-rail-item">
            <button
              type="button"
              className="tool-rail-btn"
              title="Clear All Drawings"
              onClick={() => engineRef.current?.clearDrawings()}
            >
              <Trash2 size={15} />
            </button>
          </div>

          <div className="tool-rail-item">
            <button
              type="button"
              className="tool-rail-btn"
              aria-pressed={showFavoritesBar}
              title="Toggle Favorites Bar"
              onClick={() => setShowFavoritesBar((v) => !v)}
            >
              <Star size={15} fill={showFavoritesBar ? 'currentColor' : 'none'} />
            </button>
          </div>
        </aside>

        {/* HTML5 Canvas Stage */}
        <div className="studio-canvas-stage" ref={stageRef}>
          {/* Status Line (OHLC row + stacked indicator pills row) */}
          <div className="studio-status-line studio-num">
            <div className="studio-status-ohlc">
              <strong>{symbolLabel} · {tf.toUpperCase()}</strong>
              {statusBar && (
                <>
                  <span>O {(statusBar.open + priceOffset).toFixed(2)}</span>
                  <span>H {(statusBar.high + priceOffset).toFixed(2)}</span>
                  <span>L {(statusBar.low + priceOffset).toFixed(2)}</span>
                  <span>C {(statusBar.close + priceOffset).toFixed(2)}</span>
                  <span style={{ color: changePts >= 0 ? 'var(--studio-green)' : 'var(--studio-red)' }}>
                    {changePts >= 0 ? '+' : ''}
                    {changePts.toFixed(2)} ({changePct >= 0 ? '+' : ''}
                    {changePct.toFixed(2)}%)
                  </span>
                  {statusBar.volume > 0 && <span>Vol {statusBar.volume.toFixed(2)}</span>}
                </>
              )}
            </div>
            {(indicators.killzones || indicators.pdhl || indicators.swings) && (
              <div className="studio-status-pills">
                {indicators.killzones && (
                  <button
                    type="button"
                    className="studio-ind-pill"
                    onClick={() => setIndicators((p) => ({ ...p, killzones: false }))}
                  >
                    NY AM KZ <X size={10} />
                  </button>
                )}
                {indicators.pdhl && (
                  <button
                    type="button"
                    className="studio-ind-pill"
                    onClick={() => setIndicators((p) => ({ ...p, pdhl: false }))}
                  >
                    PDH/PDL <X size={10} />
                  </button>
                )}
                {indicators.swings && (
                  <button
                    type="button"
                    className="studio-ind-pill"
                    onClick={() => setIndicators((p) => ({ ...p, swings: false }))}
                  >
                    Swings <X size={10} />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Click-to-inspect Candle OHLC Pill (Cursor tool) */}
          {clickedCandle && (() => {
            const { bar, x, y } = clickedCandle;
            const pct = bar.open ? ((bar.close - bar.open) / bar.open) * 100 : 0;
            const isUp = bar.close >= bar.open;
            const stageW = stageRef.current?.clientWidth ?? 680;
            const stageH = stageRef.current?.clientHeight ?? 420;
            const plotW = Math.max(200, stageW - 76);
            const plotH = Math.max(140, stageH - 32);
            const popW = 280;
            const left = x + 150 > plotW ? Math.max(10, x - popW - 14) : Math.max(10, Math.min(plotW - popW - 6, x - 120));
            const top = y > 90 ? Math.max(44, y - 66) : Math.min(plotH - 80, y + 24);
            return (
              <div
                className="studio-ohlc-popover studio-num"
                role="status"
                style={{ left, top }}
                onMouseDown={(e) => e.stopPropagation()}
              >
                <div className="studio-ohlc-popover-head">
                  <span>
                    {blindMode
                      ? `Day ${getBlindDayNumber(bar.time)} · ${formatEpochInTz(bar.time, settings.tz, false)} ${settings.tz}`
                      : formatCrosshairTimestamp(bar.time, settings.tz, tf)}
                  </span>
                  <span style={{ color: isUp ? 'var(--studio-green)' : 'var(--studio-red)', fontWeight: 700 }}>
                    {pct >= 0 ? '+' : ''}{pct.toFixed(2)}%
                  </span>
                  <button
                    type="button"
                    aria-label="Close candle details"
                    className="studio-ohlc-close"
                    onClick={() => setClickedCandle(null)}
                  >
                    <X size={11} />
                  </button>
                </div>
                <div className="studio-ohlc-popover-vals">
                  <span>O {(bar.open + priceOffset).toFixed(2)}</span>
                  <span>H {(bar.high + priceOffset).toFixed(2)}</span>
                  <span>L {(bar.low + priceOffset).toFixed(2)}</span>
                  <span>C {(bar.close + priceOffset).toFixed(2)}</span>
                </div>
              </div>
            );
          })()}

          {/* Draggable Floating Favorites Toolbar */}
          {showFavoritesBar && favorites.length > 0 && (
            <div className="fav-toolbar" style={{ left: favPos.left, bottom: favPos.bottom }}>
              <span className="drag-grip" title="Drag favorites bar" onMouseDown={(e) => startDragPos(e, 'fav')}>
                <GripVertical size={13} />
              </span>
              {favorites.map((toolId) => {
                const def = ALL_TOOLS_MAP.get(toolId);
                if (!def) return null;
                const Icon = def.icon;
                return (
                  <button
                    key={toolId}
                    type="button"
                    className={`studio-icon-btn${activeTool === toolId ? ' is-active' : ''}`}
                    title={def.label}
                    onClick={() => selectTool(toolId)}
                  >
                    <Icon size={14} />
                  </button>
                );
              })}
            </div>
          )}

          {/* Draggable Floating Object Toolbar */}
          {selectedDrawing && (
            <div ref={objToolbarRef} className="obj-toolbar" style={{ left: objPos.left, top: objPos.top }}>
              <span className="drag-grip" title="Drag object toolbar" onMouseDown={(e) => startDragPos(e, 'obj')}>
                <GripVertical size={13} />
              </span>

              <button
                type="button"
                data-popover-trigger="true"
                className="studio-btn"
                onClick={(e) => toggleMenu('preset', e.currentTarget)}
              >
                Preset <ChevronDown size={12} />
              </button>

              <input
                type="color"
                value={selectedDrawing.borderColor}
                title="Border color"
                style={{ width: 24, height: 24, border: 0, padding: 0, background: 'transparent', cursor: 'pointer' }}
                onChange={(e) =>
                  engineRef.current?.updateDrawing(selectedDrawing.id, { borderColor: e.target.value })
                }
              />
              <input
                type="color"
                value={selectedDrawing.fillColor}
                title="Fill color"
                style={{ width: 24, height: 24, border: 0, padding: 0, background: 'transparent', cursor: 'pointer' }}
                onChange={(e) =>
                  engineRef.current?.updateDrawing(selectedDrawing.id, { fillColor: e.target.value })
                }
              />
              <input
                type="range"
                min={0.05}
                max={0.6}
                step={0.05}
                value={selectedDrawing.fillOpacity}
                title="Fill opacity"
                style={{ width: 52 }}
                onChange={(e) =>
                  engineRef.current?.updateDrawing(selectedDrawing.id, { fillOpacity: Number(e.target.value) })
                }
              />

              {([1, 2, 3] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  className={`studio-icon-btn studio-num${selectedDrawing.lineWidth === w ? ' is-active' : ''}`}
                  onClick={() => engineRef.current?.updateDrawing(selectedDrawing.id, { lineWidth: w })}
                >
                  {w}px
                </button>
              ))}

              <select
                className="studio-line-style-select"
                value={selectedDrawing.lineStyle || 'solid'}
                aria-label="Line style"
                onChange={(e) =>
                  engineRef.current?.updateDrawing(selectedDrawing.id, { lineStyle: e.target.value as LineStyle })
                }
              >
                <option value="solid">Solid</option>
                <option value="dashed">Dashed</option>
                <option value="dotted">Dotted</option>
              </select>

              {(selectedDrawing.tool === 'rect' || selectedDrawing.tool === 'pdarray') && (
                <button
                  type="button"
                  className={`studio-icon-btn studio-num${selectedDrawing.showMidline ? ' is-active' : ''}`}
                  title="Toggle 50% CE Midline"
                  onClick={() =>
                    engineRef.current?.updateDrawing(selectedDrawing.id, {
                      showMidline: !selectedDrawing.showMidline,
                    })
                  }
                >
                  50%
                </button>
              )}

              {(selectedDrawing.tool === 'rect' ||
                selectedDrawing.tool === 'pdarray' ||
                selectedDrawing.tool === 'trend') && (
                <button
                  type="button"
                  className={`studio-icon-btn studio-num${selectedDrawing.extendRight ? ' is-active' : ''}`}
                  style={{ width: 'auto', padding: '0 6px', fontSize: 11 }}
                  title={t('Extend Right')}
                  onClick={() =>
                    engineRef.current?.updateDrawing(selectedDrawing.id, {
                      extendRight: !selectedDrawing.extendRight,
                    })
                  }
                >
                  {t('Extend →')}
                </button>
              )}

              <button
                type="button"
                className="studio-icon-btn"
                title="Edit label"
                onClick={() => {
                  setEditingLabelId(selectedDrawing.id);
                  setLabelDraft(selectedDrawing.label || '');
                }}
              >
                <Type size={13} />
              </button>

              {mode === 'backtest' &&
                (selectedDrawing.tool === 'longpos' || selectedDrawing.tool === 'shortpos') &&
                onExecutePosition && (
                  <button
                    type="button"
                    className="studio-btn is-active"
                    onClick={() => onExecutePosition(selectedDrawing)}
                  >
                    <Play size={12} />
                    Execute
                  </button>
                )}

              <button
                type="button"
                className={`studio-icon-btn${selectedDrawing.locked ? ' is-active' : ''}`}
                title="Lock drawing"
                onClick={() =>
                  engineRef.current?.updateDrawing(selectedDrawing.id, { locked: !selectedDrawing.locked })
                }
              >
                {selectedDrawing.locked ? <Lock size={13} /> : <Unlock size={13} />}
              </button>
              <button
                type="button"
                className="studio-icon-btn"
                title="Clone (Ctrl+D)"
                onClick={() => engineRef.current?.cloneDrawing(selectedDrawing.id)}
              >
                <Copy size={13} />
              </button>
              <button
                type="button"
                className="studio-icon-btn"
                title="Delete (Del)"
                onClick={() => engineRef.current?.deleteDrawing(selectedDrawing.id)}
              >
                <Trash2 size={13} />
              </button>
            </div>
          )}

          {/* Slide-over Lesson Guide Drawer */}
          {showGuide && guideContent && (
            <aside
              className="studio-guide-drawer"
              aria-label={guideTitle}
              onWheel={(e) => e.stopPropagation()}
            >
              <div className="studio-guide-head">
                <span>{guideTitle}</span>
                <button type="button" className="studio-icon-btn" onClick={() => setShowGuide(false)}>
                  <X size={15} />
                </button>
              </div>
              <div className="studio-guide-body">{guideContent}</div>
            </aside>
          )}
        </div>

        {/* Optional Right Dock */}
        {rightDockSlot && <aside className="studio-right-dock">{rightDockSlot}</aside>}
      </div>

      {/* Alltra Bottom Bar (38px) */}
      <footer className="studio-bottom-bar">
        <div className="studio-bottom-left">
          <button
            type="button"
            data-popover-trigger="true"
            className="studio-btn studio-num"
            disabled={blindMode}
            title={blindMode ? 'Date picker hidden in Blind Mode' : 'Select session date'}
            onClick={(e) => {
              if (!blindMode) toggleMenu('date', e.currentTarget);
            }}
          >
            <Calendar size={13} />
            {sessionDate || 'Select Session'}
          </button>
          {replayControlsSlot}
        </div>

        <div className="studio-bottom-right">
          <span className="studio-eth-badge">ETH</span>
          <button
            type="button"
            className="studio-btn studio-num"
            title="Cycle display timezone (ET / PKT / UTC)"
            onClick={cycleTz}
          >
            {settings.tz}
          </button>
        </div>
      </footer>

      {/* Portaled Top-Layer Popovers & Modals (z-index: 9999) */}
      {canPortal &&
        openFlyout &&
        (() => {
          const grp = TOOL_GROUPS.find((g) => g.id === openFlyout.id);
          if (!grp) return null;
          const pos = clampPopoverPos(openFlyout.rect.right + 2, openFlyout.rect.top, 210);
          return createPortal(
            <div
              className="studio-portal-popover"
              style={{ left: pos.left, top: pos.top, minWidth: 205 }}
            >
              {grp.tools.map((t) => {
                const TIcon = t.icon;
                const isFav = favorites.includes(t.id);
                return (
                  <div
                    key={t.id}
                    className={`tool-flyout-row${activeTool === t.id ? ' is-active' : ''}`}
                    onClick={() => selectTool(t.id, grp.id)}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                      <TIcon size={14} />
                      <span>{t.label}</span>
                    </span>
                    <button
                      type="button"
                      className={`tool-flyout-star${isFav ? ' is-fav' : ''}`}
                      title="Toggle favorite"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        toggleFavorite(t.id);
                      }}
                    >
                      <Star size={12} fill={isFav ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                );
              })}
            </div>,
            document.body,
          );
        })()}

      {canPortal &&
        openMenu &&
        createPortal(
          (() => {
            const width = openMenu.kind === 'date' || openMenu.kind === 'tree' ? 260 : 230;
            const rawLeft =
              openMenu.kind === 'tree' || openMenu.kind === 'settings'
                ? openMenu.rect.right - width
                : openMenu.rect.left;
            const rawTop =
              openMenu.kind === 'date' ? openMenu.rect.top - 240 : openMenu.rect.bottom + 4;
            const pos = clampPopoverPos(rawLeft, rawTop, width);

            return (
              <div className="studio-portal-popover" style={{ left: pos.left, top: pos.top, width }}>
                {openMenu.kind === 'style' &&
                  (
                    [
                      ['candles', 'Solid Candles'],
                      ['hollow', 'Hollow Candles'],
                      ['line', 'Line'],
                    ] as Array<[ChartStyle, string]>
                  ).map(([s, lbl]) => (
                    <button
                      key={s}
                      type="button"
                      className="studio-menu-item"
                      onClick={() => {
                        setChartStyle(s);
                        setOpenMenu(null);
                      }}
                    >
                      <span>{lbl}</span>
                      {chartStyle === s && <Check size={13} />}
                    </button>
                  ))}

                {openMenu.kind === 'ind' &&
                  (
                    [
                      ['volume', 'Volume Histogram'],
                      ['killzones', 'NY AM Killzone (08:30-11:00 ET)'],
                      ['pdhl', 'Session PDH / PDL'],
                      ['swings', 'Swing High / Low (SH / SL)'],
                    ] as Array<[keyof IndicatorState, string]>
                  ).map(([k, lbl]) => (
                    <button
                      key={k}
                      type="button"
                      className="studio-menu-item"
                      onClick={() => setIndicators((prev) => ({ ...prev, [k]: !prev[k] }))}
                    >
                      <span>{lbl}</span>
                      {indicators[k] && <Check size={13} />}
                    </button>
                  ))}

                {openMenu.kind === 'tree' && (
                  <>
                    <div style={{ fontWeight: 700, marginBottom: 6 }}>
                      Object Tree ({drawings.length})
                    </div>
                    {drawings.length === 0 && (
                      <div style={{ color: '#64748b', padding: '6px 0' }}>No drawings on chart.</div>
                    )}
                    {drawings.map((d) => (
                      <div
                        key={d.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 6,
                          padding: '4px 6px',
                          borderRadius: 5,
                          background: d.id === selectedId ? '#eff6ff' : 'transparent',
                        }}
                      >
                        <button
                          type="button"
                          style={{
                            border: 0,
                            background: 'transparent',
                            color: '#0f172a',
                            textAlign: 'left',
                            flex: 1,
                            cursor: 'pointer',
                            fontSize: 12,
                          }}
                          onClick={() => engineRef.current?.selectDrawing(d.id)}
                        >
                          {d.label || d.tool}
                        </button>
                        <button
                          type="button"
                          className="studio-icon-btn"
                          onClick={() => engineRef.current?.updateDrawing(d.id, { hidden: !d.hidden }, false)}
                        >
                          {d.hidden ? <EyeOff size={12} /> : <Eye size={12} />}
                        </button>
                        <button
                          type="button"
                          className="studio-icon-btn"
                          onClick={() => engineRef.current?.updateDrawing(d.id, { locked: !d.locked }, false)}
                        >
                          {d.locked ? <Lock size={12} /> : <Unlock size={12} />}
                        </button>
                        <button
                          type="button"
                          className="studio-icon-btn"
                          onClick={() => engineRef.current?.deleteDrawing(d.id)}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </>
                )}

                {openMenu.kind === 'settings' && (
                  <>
                    {(
                      [
                        ['watermark', 'Symbol Watermark'],
                        ['countdown', 'Bar Countdown'],
                        ['hiloTags', 'Visible H / L Tags'],
                      ] as Array<['watermark' | 'countdown' | 'hiloTags', string]>
                    ).map(([k, lbl]) => (
                      <button
                        key={k}
                        type="button"
                        className="studio-menu-item"
                        onClick={() => setSettings((s) => ({ ...s, [k]: !s[k] }))}
                      >
                        <span>{lbl}</span>
                        {settings[k] && <Check size={13} />}
                      </button>
                    ))}
                    <div style={{ borderTop: '1px solid #e2e8f0', margin: '6px 0', paddingTop: 6 }}>
                      <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>Timezone</div>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {TZ_CYCLE.map((tzOpt) => (
                          <button
                            key={tzOpt}
                            type="button"
                            className="studio-tf-btn"
                            aria-pressed={settings.tz === tzOpt}
                            onClick={() => setSettings((s) => ({ ...s, tz: tzOpt }))}
                          >
                            {tzOpt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {openMenu.kind === 'preset' &&
                  selectedDrawing &&
                  SMC_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className="studio-menu-item"
                      onClick={() => {
                        engineRef.current?.updateDrawing(selectedDrawing.id, {
                          fillColor: p.fillColor,
                          fillOpacity: p.fillOpacity,
                          borderColor: p.borderColor,
                          lineWidth: p.lineWidth,
                          lineStyle: p.lineStyle,
                          showMidline: p.showMidline,
                          label: p.label,
                        });
                        setOpenMenu(null);
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ width: 10, height: 10, borderRadius: 2, background: p.fillColor }} />
                        {p.name}
                      </span>
                    </button>
                  ))}

                {openMenu.kind === 'date' && (
                  <>
                    <div style={{ fontWeight: 700, marginBottom: 6 }}>Session Date</div>
                    <input
                      type="date"
                      value={sessionDate}
                      min={manifest?.dateRange.from}
                      max={manifest?.dateRange.to}
                      style={{ width: '100%', padding: '4px 6px', border: '1px solid #cbd5e1', borderRadius: 5, marginBottom: 8 }}
                      onChange={(e) => {
                        if (e.target.value) handleDateSelect(e.target.value);
                      }}
                    />
                    {manifest && manifest.bookmarks.length > 0 && (
                      <>
                        <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>
                          High-Volatility NY Sessions
                        </div>
                        {manifest.bookmarks.slice(0, 6).map((b) => (
                          <button
                            key={b.dateIso}
                            type="button"
                            className="studio-menu-item studio-num"
                            onClick={() => handleDateSelect(b.dateIso)}
                          >
                            <span>{b.label}</span>
                          </button>
                        ))}
                      </>
                    )}
                  </>
                )}
              </div>
            );
          })(),
          document.body,
        )}

      {canPortal &&
        contextMenu &&
        (() => {
          const rect = stageRef.current?.getBoundingClientRect();
          const maxRight = rect ? rect.right - 72 : window.innerWidth - 16;
          const maxBottom = rect ? rect.bottom - 32 : window.innerHeight - 16;
          const menuW = 220;
          const menuH = 190;
          const clampedLeft = Math.max(8, Math.min(contextMenu.clientX, maxRight - menuW));
          const clampedTop = Math.max(8, Math.min(contextMenu.clientY, maxBottom - menuH));
          return createPortal(
            <div
              className="studio-portal-popover"
              style={{
                left: clampedLeft,
                top: clampedTop,
                minWidth: 200,
              }}
            >
            {contextMenu.drawingId ? (
              <>
                <button
                  type="button"
                  className="studio-menu-item"
                  onClick={() => {
                    const d = drawings.find((x) => x.id === contextMenu.drawingId);
                    if (d) {
                      setEditingLabelId(d.id);
                      setLabelDraft(d.label || '');
                    }
                    setContextMenu(null);
                  }}
                >
                  Edit Label
                </button>
                <button
                  type="button"
                  className="studio-menu-item"
                  onClick={() => {
                    engineRef.current?.cloneDrawing(contextMenu.drawingId!);
                    setContextMenu(null);
                  }}
                >
                  Clone (Ctrl+D)
                </button>
                <button
                  type="button"
                  className="studio-menu-item"
                  onClick={() => {
                    engineRef.current?.deleteDrawing(contextMenu.drawingId!);
                    setContextMenu(null);
                  }}
                >
                  Delete (Del)
                </button>
              </>
            ) : (
              <>
                {canvasContextMenuItems && (
                  <>
                    {canvasContextMenuItems(contextMenu, () => setContextMenu(null))}
                    <div style={{ borderTop: '1px solid #e2e8f0', margin: '4px 0' }} />
                  </>
                )}
                <button
                  type="button"
                  className="studio-menu-item"
                  onClick={() => {
                    engineRef.current?.fitContent();
                    setContextMenu(null);
                  }}
                >
                  Reset Chart Fit
                </button>
                <button
                  type="button"
                  className="studio-menu-item"
                  onClick={() => {
                    handleSnapshot();
                    setContextMenu(null);
                  }}
                >
                  Save PNG Snapshot
                </button>
              </>
            )}
          </div>,
            document.body,
          );
        })()}

      {canPortal &&
        editingLabelId &&
        createPortal(
          <div className="studio-modal-backdrop" onClick={() => setEditingLabelId(null)}>
            <div className="studio-modal" onClick={(e) => e.stopPropagation()}>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>Drawing Label</div>
              <input
                type="text"
                autoFocus
                value={labelDraft}
                placeholder="e.g. 5M BISI FVG / SSL Sweep"
                style={{ width: '100%', padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: 6, marginBottom: 12 }}
                onChange={(e) => setLabelDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    engineRef.current?.updateDrawing(editingLabelId, { label: labelDraft });
                    setEditingLabelId(null);
                  }
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="studio-btn" onClick={() => setEditingLabelId(null)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="studio-btn is-active"
                  onClick={() => {
                    engineRef.current?.updateDrawing(editingLabelId, { label: labelDraft });
                    setEditingLabelId(null);
                  }}
                >
                  Save Label
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {canPortal &&
        showShortcuts &&
        createPortal(
          <div className="studio-modal-backdrop" onClick={() => setShowShortcuts(false)}>
            <div className="studio-modal" role="dialog" aria-modal="true" aria-label="Keyboard Shortcuts" onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <strong>Keyboard Shortcuts</strong>
                <button type="button" className="studio-icon-btn" aria-label="Close shortcuts" onClick={() => setShowShortcuts(false)}>
                  <X size={15} />
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '6px 12px', fontSize: 12.5 }}>
                <span>Cursor / Cancel Drawing</span><kbd className="studio-num">Esc</kbd>
                <span>Trend Line / Horizontal Line</span><kbd className="studio-num">Alt+T / Alt+H</kbd>
                <span>Horizontal Ray</span><kbd className="studio-num">Alt+J</kbd>
                <span>Rectangle / Fib Retracement</span><kbd className="studio-num">Alt+R / Alt+F</kbd>
                <span>Long / Short Position</span><kbd className="studio-num">Alt+L / Alt+S</kbd>
                <span>Temporary Magnet Snap</span><kbd className="studio-num">Hold Shift</kbd>
                <span>Temporary Pan</span><kbd className="studio-num">Hold Space</kbd>
                <span>Keep Drawing Mode</span><kbd className="studio-num">K</kbd>
                <span>Hide / Show All Drawings</span><kbd className="studio-num">E</kbd>
                <span>Undo / Redo</span><kbd className="studio-num">Ctrl+Z / Ctrl+Shift+Z</kbd>
                <span>Clone / Delete Selected</span><kbd className="studio-num">Ctrl+D / Del</kbd>
                <span>Fullscreen Studio</span><kbd className="studio-num">Alt+Enter</kbd>
              </div>
            </div>
          </div>,
          document.body,
        )}

      <PracticeCommandPalette
        commands={paletteCommands}
        isOpen={cmdOpen}
        onOpenChange={setCmdOpen}
      />
    </div>
  );
};

export default AlltraChartShell;
