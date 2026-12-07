import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Ban,
  BookOpen,
  CheckCircle2,
  Crosshair,
  Eye,
  FastForward,
  Lightbulb,
  Magnet,
  MousePointer,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  StepForward,
  XCircle,
} from 'lucide-react';
import '../../styles/practice-v2.css';
import { useTranslation } from '../../i18n/TranslationProvider';
import { SIMULATOR_MODELS } from '../../utils/workbenchToolRoutes';
import {
  calculateSimContracts,
  closeSimPosition,
  computeSimScorecard,
  createSimPosition,
  isBarInKillzone,
  markToMarketR,
  moveSlToBreakeven,
  nyClockFromSec,
  nyMinutesFromSec,
  roundNqTick,
  stepSimPosition,
  takePartial50,
  validateOrderDraft,
  type SimDirection,
  type SimInstrument,
  type SimOrderType,
  type SimPositionState,
  type SimReplayPack,
} from '../../utils/practiceV2/simEngine';
import { LightweightPracticeChart } from './chart/LightweightPracticeChart';
import type { OrderLineConfig } from './chart/primitives/OrderLinePrimitive';
import type { SignalOverlayConfig } from './chart/primitives/SignalMarkerPrimitive';
import type { PositionBoxConfig } from './chart/primitives/PositionBoxPrimitive';
import type { ContextOverlay, ToolMode } from '../../types/practiceV2';

export interface TradeSimulatorWorkspaceProps {
  initialReplaySlug?: string;
}

const DEFAULT_SLUGS = [
  'ict-2022-model',
  'silver-bullet-short',
  'failed-ob-breaker',
  'ote-expansion-long',
  'london-judas-swing',
  'news-driver-reversal',
] as const;

export const TradeSimulatorWorkspace: React.FC<TradeSimulatorWorkspaceProps> = ({
  initialReplaySlug = 'ict-2022-model',
}) => {
  const { locale } = useTranslation();
  const ur = locale === 'ur';
  const nIdx = ur ? 1 : 0;
  const T = (en: string, u: string) => (ur ? u : en);

  const resolvedInitial = DEFAULT_SLUGS.includes(initialReplaySlug as any)
    ? initialReplaySlug
    : 'ict-2022-model';

  const [slug, setSlug] = useState<string>(resolvedInitial);
  useEffect(() => {
    if (DEFAULT_SLUGS.includes(initialReplaySlug as any)) {
      setSlug(initialReplaySlug);
    }
  }, [initialReplaySlug]);

  const [pack, setPack] = useState<SimReplayPack | null>(null);
  const [loadError, setLoadError] = useState(false);

  // Guided Story vs Practice Replay mode
  const [simMode, setSimMode] = useState<'walkthrough' | 'replay'>('walkthrough');
  const [walkthroughStepNum, setWalkthroughStepNum] = useState<1 | 2 | 3 | 4>(1);

  // Playback state
  const [revealIndex, setRevealIndex] = useState(30);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<1 | 2 | 4>(1);

  // Chart tools: Crosshair/Pan default, Magnet OFF by default
  const [pickTarget, setPickTarget] = useState<'none' | 'entry' | 'stop' | 'tp1'>('none');
  const [magnetEnabled, setMagnetEnabled] = useState(false);
  const [isDark, setIsDark] = useState(
    () =>
      typeof document !== 'undefined' &&
      document.documentElement.dataset.theme === 'dark',
  );

  // Order Ticket state (no lines drawn until user interacts in Practice Replay)
  const [hasDraftedOrder, setHasDraftedOrder] = useState(false);
  const [direction, setDirection] = useState<SimDirection>('LONG');
  const [orderType, setOrderType] = useState<SimOrderType>('LIMIT');
  const [instrument, setInstrument] = useState<SimInstrument>('MNQ');
  const [riskPercent, setRiskPercent] = useState<number>(1);
  const [balanceUsd] = useState<number>(25000);
  const [entryPrice, setEntryPrice] = useState<number>(0);
  const [stopPrice, setStopPrice] = useState<number>(0);
  const [tp1Price, setTp1Price] = useState<number>(0);
  const [tp2Price, setTp2Price] = useState<string>('');
  const [orderError, setOrderError] = useState<string | null>(null);

  // Active & historical positions
  const [activePos, setActivePos] = useState<SimPositionState | null>(null);
  const [closedTrades, setClosedTrades] = useState<SimPositionState[]>([]);
  const [stoodAside, setStoodAside] = useState(false);
  const [adjustOpen, setAdjustOpen] = useState(false);

  useEffect(() => {
    const obs = new MutationObserver(() => {
      setIsDark(document.documentElement.dataset.theme === 'dark');
    });
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => obs.disconnect();
  }, []);

  const seedTicketFromBar = useCallback((barClose: number, dir: SimDirection) => {
    const sign = dir === 'LONG' ? 1 : -1;
    setEntryPrice(roundNqTick(barClose - sign * 8));
    setStopPrice(roundNqTick(barClose - sign * 28));
    setTp1Price(roundNqTick(barClose + sign * 32));
    setTp2Price(String(roundNqTick(barClose + sign * 52)));
  }, []);

  // Load replay pack JSON via fetch()
  useEffect(() => {
    const abort = new AbortController();
    setLoadError(false);
    setPack(null);
    setPlaying(false);
    setActivePos(null);
    setClosedTrades([]);
    setStoodAside(false);
    setOrderError(null);
    setPickTarget('none');
    setHasDraftedOrder(false);
    setWalkthroughStepNum(1);

    fetch(`/data/practice-v2/replays/${slug}.json`, { signal: abort.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load replay');
        return res.json() as Promise<SimReplayPack>;
      })
      .then((loaded) => {
        setPack(loaded);
        setSimMode(loaded.walkthroughSteps?.length ? 'walkthrough' : 'replay');
        const startIdx = Math.max(
          10,
          Math.min(loaded.bars.length - 10, loaded.revealStartIndex),
        );
        setRevealIndex(startIdx);
        const geoDir = loaded.setupGeometry?.direction;
        const defaultDir: SimDirection =
          geoDir === 'SHORT' || geoDir === 'LONG'
            ? geoDir
            : loaded.slug === 'silver-bullet-short' || loaded.slug === 'failed-ob-breaker'
              ? 'SHORT'
              : 'LONG';
        setDirection(defaultDir);
        seedTicketFromBar(loaded.bars[startIdx].close, defaultDir);
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') setLoadError(true);
      });

    return () => abort.abort();
  }, [slug, seedTicketFromBar]);

  const activeWalkthroughStep = useMemo(() => {
    if (!pack?.walkthroughSteps?.length) return null;
    return (
      pack.walkthroughSteps.find((s) => s.step === walkthroughStepNum) ??
      pack.walkthroughSteps[0]
    );
  }, [pack, walkthroughStepNum]);

  const effectiveRevealIndex = useMemo(() => {
    if (!pack) return 0;
    if (simMode === 'walkthrough' && activeWalkthroughStep) {
      return Math.max(
        0,
        Math.min(pack.bars.length - 1, activeWalkthroughStep.revealBarIndex),
      );
    }
    return revealIndex;
  }, [pack, simMode, activeWalkthroughStep, revealIndex]);

  const visibleBars = useMemo(
    () => (pack ? pack.bars.slice(0, effectiveRevealIndex + 1) : []),
    [pack, effectiveRevealIndex],
  );
  const currentBar = visibleBars[visibleBars.length - 1] ?? null;
  const sessionEnded = pack ? revealIndex >= pack.bars.length - 1 : false;

  const enterReplayMode = useCallback(() => {
    if (!pack) return;
    setSimMode('replay');
    setPlaying(false);
    const startIdx = Math.max(10, Math.min(pack.bars.length - 10, pack.revealStartIndex));
    setRevealIndex(startIdx);
    setActivePos(null);
    setClosedTrades([]);
    setStoodAside(false);
    setOrderError(null);
    setPickTarget('none');
    setHasDraftedOrder(false);
    seedTicketFromBar(pack.bars[startIdx].close, direction);
  }, [pack, direction, seedTicketFromBar]);

  const advanceOneBar = useCallback(() => {
    if (!pack) return;
    setRevealIndex((prevIdx) => {
      if (prevIdx >= pack.bars.length - 1) {
        setPlaying(false);
        return prevIdx;
      }
      const nextIdx = prevIdx + 1;
      const nextBar = pack.bars[nextIdx];
      setActivePos((cur) => {
        if (!cur) return null;
        let stepped = stepSimPosition(cur, nextIdx, nextBar, pack);
        if (nextIdx === pack.bars.length - 1 && stepped.status !== 'closed') {
          stepped = closeSimPosition(stepped, nextIdx, nextBar, 'session_end');
        }
        if (stepped.status === 'closed') {
          setClosedTrades((prev) => [...prev, stepped]);
          return null;
        }
        return stepped;
      });
      return nextIdx;
    });
  }, [pack]);

  useEffect(() => {
    if (simMode !== 'replay' || !playing || sessionEnded) {
      if (sessionEnded && playing) setPlaying(false);
      return;
    }
    const ms = speed === 4 ? 160 : speed === 2 ? 320 : 620;
    const id = window.setTimeout(advanceOneBar, ms);
    return () => window.clearTimeout(id);
  }, [simMode, playing, speed, sessionEnded, advanceOneBar]);

  const handleJumpWindow = () => {
    if (!pack || sessionEnded) return;
    setPlaying(false);
    const kzIdx = pack.bars.findIndex(
      (b, idx) => idx > revealIndex && nyMinutesFromSec(b.time) >= pack.killzoneWindow.startMinute,
    );
    const targetIdx =
      kzIdx > revealIndex && kzIdx - revealIndex <= 25
        ? kzIdx
        : Math.min(pack.bars.length - 1, revealIndex + 8);

    let pos = activePos;
    const newlyClosed: SimPositionState[] = [];
    for (let idx = revealIndex + 1; idx <= targetIdx; idx++) {
      const b = pack.bars[idx];
      if (pos) {
        pos = stepSimPosition(pos, idx, b, pack);
        if (idx === pack.bars.length - 1 && pos.status !== 'closed') {
          pos = closeSimPosition(pos, idx, b, 'session_end');
        }
        if (pos.status === 'closed') {
          newlyClosed.push(pos);
          pos = null;
        }
      }
    }
    if (newlyClosed.length) setClosedTrades((prev) => [...prev, ...newlyClosed]);
    setActivePos(pos);
    setRevealIndex(targetIdx);
  };

  const handleReset = () => {
    if (!pack) return;
    setPlaying(false);
    const startIdx = Math.max(10, Math.min(pack.bars.length - 10, pack.revealStartIndex));
    setRevealIndex(startIdx);
    setActivePos(null);
    setClosedTrades([]);
    setStoodAside(false);
    setOrderError(null);
    setPickTarget('none');
    setHasDraftedOrder(false);
    seedTicketFromBar(pack.bars[startIdx].close, direction);
  };

  const handlePlaceOrder = () => {
    if (!pack || !currentBar || activePos || sessionEnded) return;
    setHasDraftedOrder(true);
    const parsedTp2 = tp2Price.trim() === '' ? null : Number(tp2Price);
    const draft = {
      direction,
      orderType,
      instrument,
      riskPercent,
      balanceUsd,
      entry: orderType === 'MARKET' ? currentBar.close : entryPrice,
      stop: stopPrice,
      tp1: tp1Price,
      tp2: parsedTp2,
    };
    const err = validateOrderDraft(draft, currentBar.close);
    if (err) {
      setOrderError(err);
      return;
    }
    setOrderError(null);
    setStoodAside(false);
    setPickTarget('none');
    setActivePos(createSimPosition(draft, revealIndex, currentBar, pack));
  };

  const handleStandAside = () => {
    if (!pack || activePos) return;
    setPlaying(false);
    setStoodAside(true);
    setRevealIndex(pack.bars.length - 1);
  };

  const handleChartPriceClick = useCallback(
    (click: { price: number }) => {
      if (pickTarget === 'none') return;
      const p = roundNqTick(click.price);
      setHasDraftedOrder(true);
      if (pickTarget === 'entry') setEntryPrice(p);
      else if (pickTarget === 'stop') setStopPrice(p);
      else if (pickTarget === 'tp1') setTp1Price(p);
      setPickTarget('none');
    },
    [pickTarget],
  );

  // Killzone shading overlay across revealed bars
  const contextOverlays = useMemo<ContextOverlay[]>(() => {
    if (!pack || !visibleBars.length) return [];
    const kzBars = visibleBars.filter((b) => isBarInKillzone(b, pack.killzoneWindow));
    if (kzBars.length < 2) return [];
    return [
      {
        kind: 'session',
        label: pack.killzoneWindow.label,
        startTime: kzBars[0].time,
        endTime: kzBars[kzBars.length - 1].time,
        tone: 'ny',
      },
    ];
  }, [pack, visibleBars]);

  // Progressive causal markers for Guided Story (dimming completed phases cleanly)
  const signalOverlay = useMemo<SignalOverlayConfig | null>(() => {
    if (simMode !== 'walkthrough' || !pack?.setupGeometry || !activeWalkthroughStep) {
      return null;
    }
    const geo = pack.setupGeometry;
    const isBull = geo.direction === 'LONG';
    const cfg: SignalOverlayConfig = {
      activePhase: walkthroughStepNum,
      isDark,
    };
    if (activeWalkthroughStep.showLiquidity) {
      cfg.liquidity = {
        startTime: geo.liquidityStartTime,
        endTime: geo.liquidityEndTime,
        price: geo.liquidityPrice,
        label: geo.liquidityLabel[nIdx],
        isHigh: geo.sweepIsHigh,
      };
    }
    if (activeWalkthroughStep.showSweep) {
      cfg.sweep = {
        time: geo.sweepTime,
        price: geo.sweepPrice,
        label: geo.sweepLabel[nIdx],
        isHigh: geo.sweepIsHigh,
      };
    }
    if (activeWalkthroughStep.showMss) {
      cfg.trigger = {
        startTime: geo.mssStartTime,
        endTime: geo.mssEndTime,
        price: geo.mssPrice,
        label: geo.mssLabel[nIdx],
        isBullish: isBull,
      };
    }
    if (activeWalkthroughStep.showArrayZone) {
      cfg.arrayZone = {
        startTime: geo.arrayStartTime,
        endTime: geo.arrayEndTime,
        topPrice: geo.arrayTop,
        bottomPrice: geo.arrayBottom,
        label: geo.arrayLabel[nIdx],
        isBullish: isBull,
      };
    }
    return cfg;
  }, [simMode, pack, activeWalkthroughStep, walkthroughStepNum, nIdx, isDark]);

  // PositionBoxPrimitive for Step 4 Guided Story OR active replay open position
  const positionBox = useMemo<PositionBoxConfig | null>(() => {
    if (!pack || !currentBar) return null;
    if (simMode === 'walkthrough') {
      const geo = pack.setupGeometry;
      if (
        !activeWalkthroughStep?.showPositionBox ||
        !geo ||
        geo.direction === 'NONE' ||
        geo.entryPrice == null ||
        geo.stopPrice == null ||
        geo.targetPrice == null
      ) {
        return null;
      }
      return {
        startTime: geo.entryTime ?? geo.arrayStartTime,
        endTime: geo.endTime ?? currentBar.time,
        entry: geo.entryPrice,
        stop: geo.stopPrice,
        target: geo.targetPrice,
        direction: geo.direction === 'LONG' ? 'long' : 'short',
        isDark,
      };
    }

    if (activePos && activePos.status === 'open') {
      return {
        startTime: activePos.filledAtTime ?? activePos.placedAtTime,
        endTime: currentBar.time,
        entry: activePos.entry,
        stop: activePos.stop,
        target: activePos.tp1,
        direction: activePos.direction === 'LONG' ? 'long' : 'short',
        isDark,
        entryLabel: '',
        stopLabel: '',
        targetLabel: '',
      };
    }
    return null;
  }, [simMode, pack, activeWalkthroughStep, activePos, currentBar, isDark]);

  // OrderLinePrimitive in Practice Replay ONLY when activePos exists OR user explicitly drafted lines
  const orderLines = useMemo<OrderLineConfig | null>(() => {
    if (simMode !== 'replay') return null;
    if (activePos) {
      return {
        direction: activePos.direction,
        entry: activePos.entry,
        stop: activePos.stop,
        tp1: activePos.tp1,
        tp2: activePos.tp2,
        status: activePos.status,
        isBreakeven: activePos.movedToBe,
        partialTaken: activePos.partialTaken,
        decimals: 2,
        isDark,
      };
    }
    if (hasDraftedOrder && !sessionEnded && !stoodAside && currentBar) {
      const draftEntry = orderType === 'MARKET' ? currentBar.close : entryPrice;
      if (Number.isFinite(draftEntry) && Number.isFinite(stopPrice) && Number.isFinite(tp1Price)) {
        return {
          direction,
          entry: draftEntry,
          stop: stopPrice,
          tp1: tp1Price,
          tp2: tp2Price.trim() ? Number(tp2Price) : null,
          status: 'draft',
          decimals: 2,
          isDark,
        };
      }
    }
    return null;
  }, [
    simMode,
    activePos,
    hasDraftedOrder,
    sessionEnded,
    stoodAside,
    currentBar,
    orderType,
    entryPrice,
    stopPrice,
    tp1Price,
    tp2Price,
    direction,
    isDark,
  ]);

  // Focus viewport to the 35-50 bar setup window in Guided Story mode
  const chartFocusRange = useMemo(() => {
    if (simMode !== 'walkthrough' || !pack || !activeWalkthroughStep) return null;
    const [fStart, fEnd] = pack.focusedRange ?? [0, pack.bars.length - 1];
    return {
      startBar: fStart,
      endBar: Math.max(fStart + 26, Math.min(fEnd, activeWalkthroughStep.revealBarIndex + 3)),
    };
  }, [simMode, pack, activeWalkthroughStep]);

  const sizingPreview = useMemo(() => {
    const refEntry = orderType === 'MARKET' && currentBar ? currentBar.close : entryPrice;
    return calculateSimContracts(instrument, balanceUsd, riskPercent, refEntry, stopPrice);
  }, [instrument, balanceUsd, riskPercent, orderType, currentBar, entryPrice, stopPrice]);

  const scorecard = useMemo(() => {
    if (simMode !== 'replay' || !pack || (!sessionEnded && !stoodAside)) return null;
    return computeSimScorecard(closedTrades, stoodAside, pack);
  }, [simMode, pack, sessionEnded, stoodAside, closedTrades]);

  const liveFloatingR = useMemo(() => {
    if (!activePos || activePos.status !== 'open' || !currentBar) return 0;
    return (
      activePos.realizedGrossR +
      markToMarketR(activePos, currentBar.close) * activePos.remainingFraction -
      activePos.costR
    );
  }, [activePos, currentBar]);

  const inKzNow = pack && currentBar ? isBarInKillzone(currentBar, pack.killzoneWindow) : false;
  const activeChartTool: ToolMode =
    simMode === 'replay' && pickTarget !== 'none' ? 'point' : 'pan';

  if (loadError) {
    return (
      <div className="pv2-error">
        {T('Simulator replay data could not load.', 'سمیولیٹر ری پلے ڈیٹا لوڈ نہیں ہو سکا۔')}
      </div>
    );
  }

  if (!pack || !currentBar) {
    return (
      <div className="pv2-loading">
        {T('Loading NQ=F replay session…', 'NQ=F ری پلے سیشن لوڈ ہو رہا ہے…')}
      </div>
    );
  }

  const htf = pack.htfContext;
  const hasWalkthrough = Boolean(pack.walkthroughSteps && pack.walkthroughSteps.length > 0);
  const biasToneClass = htf ? `is-${htf.biasTone}` : 'is-neutral';

  return (
    <section
      className="pv2-terminal pv2-sim-terminal"
      aria-label={T('Trade Simulator Replay Terminal', 'ٹریڈ سمیولیٹر ری پلے ٹرمینل')}
    >
      {/* 6-Model Scenario Switcher */}
      <div className="pv2-drill-switcher" role="tablist" aria-label={T('Replay scenarios', 'ری پلے منظرنامے')}>
        <span className="pv2-switcher-label">{T('Scenario:', 'منظرنامہ:')}</span>
        {SIMULATOR_MODELS.map((m) => (
          <button
            key={m.slug}
            type="button"
            role="tab"
            aria-selected={slug === m.slug}
            className={`pv2-switch-pill ${slug === m.slug ? 'is-active' : ''}`}
            onClick={() => setSlug(m.slug)}
          >
            <span>{m.name}</span>
          </button>
        ))}
      </div>

      {/* Top Bar: Guided Story vs Practice Replay Mode Switch + NY Clock + Controls */}
      <header className="pv2-topbar">
        <div className="pv2-top-left">
          {hasWalkthrough && (
            <div className="pv2-mode-switch" role="group" aria-label={T('Workspace mode', 'ورک اسپیس موڈ')}>
              <button
                type="button"
                className={simMode === 'walkthrough' ? 'is-active' : ''}
                onClick={() => {
                  setPlaying(false);
                  setPickTarget('none');
                  setSimMode('walkthrough');
                }}
              >
                <BookOpen size={13} aria-hidden="true" />
                <span>{T('Guided Story (1–4)', 'رہنمائی کہانی (1–4)')}</span>
              </button>
              <button
                type="button"
                className={simMode === 'replay' ? 'is-active' : ''}
                onClick={enterReplayMode}
              >
                <Play size={13} aria-hidden="true" />
                <span>{T('Practice Replay', 'پریکٹس ری پلے')}</span>
              </button>
            </div>
          )}

          <span className="pv2-board-badge" dir="ltr">
            {nyClockFromSec(currentBar.time)} NY · {pack.timeframe}
          </span>
          <span className={`pv2-sim-kz-pill ${inKzNow ? 'is-active' : ''}`}>
            {inKzNow ? pack.killzoneWindow.label[nIdx] : T('Outside Killzone', 'کل زون سے باہر')}
          </span>
        </div>

        <div className="pv2-top-actions">
          {simMode === 'walkthrough' && pack.walkthroughSteps ? (
            <>
              <button
                type="button"
                className="pv2-btn"
                disabled={walkthroughStepNum <= 1}
                onClick={() =>
                  setWalkthroughStepNum((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)
                }
              >
                <ArrowLeft size={14} aria-hidden="true" />
                <span>{T('Prev Phase', 'پچھلا مرحلہ')}</span>
              </button>
              <span className="pv2-delivery-status-pill" dir="ltr">
                {T('Phase', 'مرحلہ')} {walkthroughStepNum} / {pack.walkthroughSteps.length}
              </span>
              {walkthroughStepNum < pack.walkthroughSteps.length ? (
                <button
                  type="button"
                  className="pv2-btn-primary"
                  onClick={() =>
                    setWalkthroughStepNum((s) =>
                      Math.min(pack.walkthroughSteps!.length, s + 1) as 1 | 2 | 3 | 4,
                    )
                  }
                >
                  <span>{T('Next Phase', 'اگلا مرحلہ')}</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  className="pv2-btn-primary"
                  onClick={enterReplayMode}
                >
                  <Play size={14} aria-hidden="true" />
                  <span>{T('Try It Live in Replay →', 'ری پلے میں مشق کریں ←')}</span>
                </button>
              )}
            </>
          ) : (
            <>
              <span className="pv2-delivery-status-pill" dir="ltr">
                {T('Bar', 'کینڈل')} {revealIndex + 1} / {pack.bars.length}
              </span>

              <button
                type="button"
                className="pv2-btn-primary"
                disabled={sessionEnded}
                onClick={() => setPlaying((p) => !p)}
              >
                {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
                <span>{playing ? T('Pause', 'روکیں') : T('Play', 'چلائیں')}</span>
              </button>

              {([1, 2, 4] as const).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  className={`pv2-btn ${speed === sp ? 'is-active' : ''}`}
                  aria-pressed={speed === sp}
                  onClick={() => setSpeed(sp)}
                >
                  {sp}×
                </button>
              ))}

              <button
                type="button"
                className="pv2-btn"
                disabled={sessionEnded}
                onClick={() => {
                  setPlaying(false);
                  advanceOneBar();
                }}
              >
                <StepForward size={14} aria-hidden="true" />
                <span>{T('+1 Bar', '+1 کینڈل')}</span>
              </button>

              <button
                type="button"
                className="pv2-btn"
                disabled={sessionEnded}
                onClick={handleJumpWindow}
              >
                <FastForward size={14} aria-hidden="true" />
                <span>{T('Jump Window', 'اگلی ونڈو')}</span>
              </button>

              <button type="button" className="pv2-btn" onClick={handleReset}>
                <RotateCcw size={14} aria-hidden="true" />
                <span>{T('Reset', 'ری سیٹ')}</span>
              </button>
            </>
          )}
        </div>
      </header>

      {/* Always-Visible HTF Context & Daily Bias Hero Strip */}
      <div
        className={`pv2-htf-strip ${biasToneClass}`}
        role="region"
        aria-label={T('HTF Context and Daily Bias', 'HTF سیاق و سباق اور ڈیلی بائس')}
      >
        <div className="pv2-htf-badges">
          {htf ? (
            <>
              <span className={`pv2-bias-pill ${biasToneClass}`}>
                {T('Daily Bias:', 'ڈیلی بائس:')} {htf.dailyBias[nIdx]}
              </span>
              <span className="pv2-htf-draw" dir="ltr">
                {htf.htfDraw[nIdx]}
              </span>
            </>
          ) : (
            <span className="pv2-bias-pill is-neutral">{pack.title[nIdx]}</span>
          )}
          <span className="pv2-htf-meta" dir="ltr">
            {pack.date} · {pack.killzoneWindow.label[nIdx]}
          </span>
        </div>
        <p className="pv2-htf-narrative">
          {htf ? htf.htfNarrative[nIdx] : `${pack.title[nIdx]} — ${pack.subtitle[nIdx]}`}
        </p>
      </div>

      {/* Mode 1: Guided Story — Full-Width Clean Chart + Interactive 4-Phase Storyboard Below */}
      {simMode === 'walkthrough' && pack.walkthroughSteps && activeWalkthroughStep ? (
        <div className="pv2-sim-story-stage">
          <div className="pv2-workspace">
            <LightweightPracticeChart
              boardId={`${pack.slug}-story`}
              bars={visibleBars}
              priceDecimals={2}
              tickSize={0.25}
              instrument="NQ=F"
              timeframe={pack.timeframe}
              contextOverlays={contextOverlays}
              activeTool="pan"
              magnetEnabled={false}
              marks={[]}
              selectedMarkId={null}
              gradeResult={null}
              showSolution={false}
              locale={locale === 'ur' ? 'ur' : 'en'}
              signalOverlay={signalOverlay}
              positionBox={positionBox}
              focusRange={chartFocusRange}
              onAddMark={() => {}}
              onUpdateMark={() => {}}
              onSelectMark={() => {}}
            />
          </div>

          <div className="pv2-story-board" role="region" aria-label={T('4-Phase Guided Trade Story', '4 مراحل پر مشتمل ٹریڈ کہانی')}>
            {/* Color-coded 4-Phase Interactive Tabs */}
            <div className="pv2-phase-tabs" role="tablist" aria-label={T('Setup phases', 'سیٹ اپ کے مراحل')}>
              {pack.walkthroughSteps.map((st) => (
                <button
                  key={st.step}
                  type="button"
                  role="tab"
                  aria-selected={walkthroughStepNum === st.step}
                  className={`pv2-phase-tab is-p${st.step} ${walkthroughStepNum === st.step ? 'is-active' : ''}`}
                  onClick={() => setWalkthroughStepNum(st.step)}
                >
                  <span className="pv2-phase-num">{st.step}</span>
                  <span className="pv2-phase-label">{st.title[nIdx].replace(/^[①②③④]\s*/, '')}</span>
                </button>
              ))}
            </div>

            <div className="pv2-story-body">
              <div className="pv2-story-lead">
                <div className="pv2-story-headline">
                  <h4>{activeWalkthroughStep.title[nIdx]}</h4>
                  <p>{activeWalkthroughStep.description[nIdx]}</p>
                </div>
                <div className="pv2-story-cta-col">
                  <button
                    type="button"
                    className="pv2-btn-primary pv2-wt-cta"
                    onClick={enterReplayMode}
                  >
                    <Play size={14} aria-hidden="true" />
                    <span>{T('Practice This Setup Live in Replay →', 'ری پلے میں اس سیٹ اپ کی مشق کریں ←')}</span>
                  </button>
                </div>
              </div>

              {(activeWalkthroughStep.lookFor ||
                activeWalkthroughStep.whyItMatters ||
                activeWalkthroughStep.avoidMistake) && (
                <div className="pv2-story-grid">
                  {activeWalkthroughStep.lookFor && (
                    <div className="pv2-story-box is-look">
                      <span className="pv2-story-box-title">
                        <Eye size={14} aria-hidden="true" />
                        {T('What to Look For', 'کیا دیکھنا ہے')}
                      </span>
                      <p>{activeWalkthroughStep.lookFor[nIdx]}</p>
                    </div>
                  )}
                  {activeWalkthroughStep.whyItMatters && (
                    <div className="pv2-story-box is-why">
                      <span className="pv2-story-box-title">
                        <Lightbulb size={14} aria-hidden="true" />
                        {T('Why This Works', 'یہ کیوں اہم ہے')}
                      </span>
                      <p>{activeWalkthroughStep.whyItMatters[nIdx]}</p>
                    </div>
                  )}
                  {activeWalkthroughStep.avoidMistake && (
                    <div className="pv2-story-box is-avoid">
                      <span className="pv2-story-box-title">
                        <AlertTriangle size={14} aria-hidden="true" />
                        {T('Avoid This Mistake', 'اس غلطی سے بچیں')}
                      </span>
                      <p>{activeWalkthroughStep.avoidMistake[nIdx]}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Mode 2: Practice Replay — Clean 2-Column Execution Desk */
        <div className="pv2-sim-grid">
          <div className="pv2-workspace">
            <div className="pv2-tool-rail" role="toolbar" aria-label={T('Chart tools', 'چارٹ ٹولز')}>
              <button
                type="button"
                className="pv2-rail-btn"
                aria-pressed={pickTarget === 'none'}
                title={T('Crosshair / Pan', 'کراس ہیئر / پین')}
                aria-label={T('Crosshair / Pan', 'کراس ہیئر / پین')}
                onClick={() => setPickTarget('none')}
              >
                <MousePointer size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="pv2-rail-btn"
                aria-pressed={magnetEnabled}
                title={T('OHLC Magnet (Off by default)', 'OHLC میگنیٹ')}
                aria-label={T('OHLC Magnet', 'OHLC میگنیٹ')}
                onClick={() => setMagnetEnabled((v) => !v)}
              >
                <Magnet size={17} aria-hidden="true" />
              </button>
            </div>

            <LightweightPracticeChart
              boardId={`${pack.slug}-replay`}
              bars={visibleBars}
              priceDecimals={2}
              tickSize={0.25}
              instrument="NQ=F"
              timeframe={pack.timeframe}
              contextOverlays={contextOverlays}
              activeTool={activeChartTool}
              magnetEnabled={magnetEnabled}
              marks={[]}
              selectedMarkId={null}
              gradeResult={null}
              showSolution={false}
              locale={locale === 'ur' ? 'ur' : 'en'}
              orderLines={orderLines}
              positionBox={positionBox}
              preserveViewportOnBarsChange
              onPriceClick={handleChartPriceClick}
              onAddMark={() => {}}
              onUpdateMark={() => {}}
              onSelectMark={() => {}}
            />
          </div>

          <aside className="pv2-sim-ticket" aria-label={T('Order ticket', 'آرڈر ٹکٹ')}>
            {!activePos ? (
              <div className="pv2-sim-ticket-inner">
                {!hasDraftedOrder && !sessionEnded && !stoodAside && (
                  <p className="pv2-delivery-note">
                    {T(
                      'Chart starts clean. Step forward into the Killzone, then pick Entry/SL/TP or edit inputs to draw order lines.',
                      'چارٹ صاف شروع ہوتا ہے۔ کل زون میں آگے بڑھیں، پھر آرڈر لائنز دیکھنے کے لیے Entry/SL/TP منتخب کریں یا ترمیم کریں۔',
                    )}
                  </p>
                )}

                <div className="pv2-sim-dir-row" role="group" aria-label={T('Direction', 'سمت')}>
                  <button
                    type="button"
                    className={`pv2-sim-dir-btn is-long ${direction === 'LONG' ? 'is-selected' : ''}`}
                    onClick={() => {
                      setDirection('LONG');
                      setHasDraftedOrder(true);
                      seedTicketFromBar(currentBar.close, 'LONG');
                    }}
                  >
                    <ArrowUpRight size={15} aria-hidden="true" /> LONG
                  </button>
                  <button
                    type="button"
                    className={`pv2-sim-dir-btn is-short ${direction === 'SHORT' ? 'is-selected' : ''}`}
                    onClick={() => {
                      setDirection('SHORT');
                      setHasDraftedOrder(true);
                      seedTicketFromBar(currentBar.close, 'SHORT');
                    }}
                  >
                    <ArrowDownRight size={15} aria-hidden="true" /> SHORT
                  </button>
                </div>

                <div className="pv2-sim-row-2">
                  <div className="pv2-delivery-field">
                    <label htmlFor="sim-order-type">{T('Order Type', 'آرڈر کی قسم')}</label>
                    <select
                      id="sim-order-type"
                      value={orderType}
                      onChange={(e) => setOrderType(e.target.value as SimOrderType)}
                    >
                      <option value="LIMIT">{T('Limit Order', 'لمٹ آرڈر')}</option>
                      <option value="MARKET">{T('Market Order', 'مارکیٹ آرڈر')}</option>
                    </select>
                  </div>

                  <div className="pv2-delivery-field">
                    <label htmlFor="sim-asset">{T('Contract', 'کنٹریکٹ')}</label>
                    <select
                      id="sim-asset"
                      value={instrument}
                      onChange={(e) => setInstrument(e.target.value as SimInstrument)}
                    >
                      <option value="MNQ">MNQ ($2/pt)</option>
                      <option value="NQ">NQ ($20/pt)</option>
                    </select>
                  </div>
                </div>

                <div className="pv2-sim-row-2">
                  <div className="pv2-delivery-field">
                    <label htmlFor="sim-risk">{T('Risk (%)', 'رسک (%)')}</label>
                    <select
                      id="sim-risk"
                      value={riskPercent}
                      onChange={(e) => setRiskPercent(Number(e.target.value))}
                    >
                      {[0.25, 0.5, 1, 1.5, 2].map((r) => (
                        <option key={r} value={r}>
                          {r}% (${((balanceUsd * r) / 100).toFixed(0)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="pv2-delivery-field">
                    <span>{T('Sized Contracts', 'کنٹریکٹس')}</span>
                    <output dir="ltr">
                      {sizingPreview.contracts} {instrument}
                    </output>
                  </div>
                </div>

                <div className="pv2-sim-price-field">
                  <label htmlFor="sim-entry">{T('Entry Price', 'انٹری قیمت')}</label>
                  <div className="pv2-sim-pick-wrap">
                    <input
                      id="sim-entry"
                      type="number"
                      step="0.25"
                      disabled={orderType === 'MARKET'}
                      value={orderType === 'MARKET' ? currentBar.close : entryPrice}
                      onChange={(e) => {
                        setHasDraftedOrder(true);
                        setEntryPrice(Number(e.target.value));
                      }}
                    />
                    {orderType === 'LIMIT' && (
                      <button
                        type="button"
                        className={`pv2-btn ${pickTarget === 'entry' ? 'is-active' : ''}`}
                        onClick={() => {
                          setHasDraftedOrder(true);
                          setPickTarget((t) => (t === 'entry' ? 'none' : 'entry'));
                        }}
                        title={T('Click price on chart', 'چارٹ پر قیمت کلک کریں')}
                      >
                        <Crosshair size={13} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="pv2-sim-price-field">
                  <label htmlFor="sim-sl">{T('Stop Loss (SL)', 'اسٹاپ لاس')}</label>
                  <div className="pv2-sim-pick-wrap">
                    <input
                      id="sim-sl"
                      type="number"
                      step="0.25"
                      value={stopPrice}
                      onChange={(e) => {
                        setHasDraftedOrder(true);
                        setStopPrice(Number(e.target.value));
                      }}
                    />
                    <button
                      type="button"
                      className={`pv2-btn ${pickTarget === 'stop' ? 'is-active' : ''}`}
                      onClick={() => {
                        setHasDraftedOrder(true);
                        setPickTarget((t) => (t === 'stop' ? 'none' : 'stop'));
                      }}
                      title={T('Click SL on chart', 'چارٹ پر اسٹاپ کلک کریں')}
                    >
                      <Crosshair size={13} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="pv2-sim-row-2">
                  <div className="pv2-sim-price-field">
                    <label htmlFor="sim-tp1">TP1</label>
                    <div className="pv2-sim-pick-wrap">
                      <input
                        id="sim-tp1"
                        type="number"
                        step="0.25"
                        value={tp1Price}
                        onChange={(e) => {
                          setHasDraftedOrder(true);
                          setTp1Price(Number(e.target.value));
                        }}
                      />
                      <button
                        type="button"
                        className={`pv2-btn ${pickTarget === 'tp1' ? 'is-active' : ''}`}
                        onClick={() => {
                          setHasDraftedOrder(true);
                          setPickTarget((t) => (t === 'tp1' ? 'none' : 'tp1'));
                        }}
                        title={T('Click TP1 on chart', 'چارٹ پر TP1 کلک کریں')}
                      >
                        <Crosshair size={13} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="pv2-sim-price-field">
                    <label htmlFor="sim-tp2">{T('TP2 (opt)', 'TP2 (اختیاری)')}</label>
                    <input
                      id="sim-tp2"
                      type="number"
                      step="0.25"
                      value={tp2Price}
                      onChange={(e) => {
                        setHasDraftedOrder(true);
                        setTp2Price(e.target.value);
                      }}
                    />
                  </div>
                </div>

                {orderError && (
                  <p className="pv2-delivery-alert" role="alert">
                    {orderError}
                  </p>
                )}

                <div className="pv2-sim-actions">
                  <button
                    type="button"
                    className="pv2-btn-primary"
                    disabled={sessionEnded}
                    onClick={handlePlaceOrder}
                  >
                    {orderType === 'MARKET'
                      ? T(`Execute ${direction} Market`, `${direction} مارکیٹ آرڈر لگائیں`)
                      : T(`Place ${direction} Limit`, `${direction} لمٹ آرڈر لگائیں`)}
                  </button>

                  <button
                    type="button"
                    className="pv2-btn"
                    disabled={sessionEnded || closedTrades.length > 0}
                    onClick={handleStandAside}
                  >
                    <Ban size={14} aria-hidden="true" />
                    <span>{T('Stand Aside (No Trade)', 'ٹریڈ نہ کریں (باہر رہیں)')}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="pv2-sim-ticket-inner">
                <div className="pv2-sim-pos-head">
                  <strong>
                    {activePos.direction} · {activePos.contracts} {activePos.instrument}
                  </strong>
                  <span className={`pv2-sim-status is-${activePos.status}`}>
                    {activePos.status === 'pending'
                      ? T('Pending Limit', 'زیرِ التوا لمٹ')
                      : T('Open Position', 'کھلی پوزیشن')}
                  </span>
                </div>

                <dl className="pv2-sim-pos-stats" dir="ltr">
                  <div>
                    <dt>{T('Entry', 'انٹری')}</dt>
                    <dd>{activePos.entry.toFixed(2)}</dd>
                  </div>
                  <div>
                    <dt>{T('Stop', 'اسٹاپ')}</dt>
                    <dd>
                      {activePos.stop.toFixed(2)} {activePos.movedToBe ? '(BE)' : ''}
                    </dd>
                  </div>
                  <div>
                    <dt>TP1</dt>
                    <dd>{activePos.tp1.toFixed(2)}</dd>
                  </div>
                  <div>
                    <dt>{T('Net P&L', 'خالص R')}</dt>
                    <dd className={liveFloatingR >= 0 ? 'is-pos' : 'is-neg'}>
                      {activePos.status === 'pending'
                        ? '0.00R'
                        : `${liveFloatingR >= 0 ? '+' : ''}${liveFloatingR.toFixed(2)}R`}
                    </dd>
                  </div>
                </dl>

                {activePos.status === 'open' && (
                  <div className="pv2-sim-manage">
                    <button
                      type="button"
                      className="pv2-btn"
                      disabled={activePos.partialTaken}
                      onClick={() => setActivePos((p) => (p ? takePartial50(p, currentBar.close) : null))}
                    >
                      {T('Take 50% Partial', '50% جزوی منافع لیں')}
                    </button>
                    <button
                      type="button"
                      className="pv2-btn"
                      disabled={activePos.movedToBe}
                      onClick={() => setActivePos((p) => (p ? moveSlToBreakeven(p) : null))}
                    >
                      {T('Move SL to BE', 'اسٹاپ بریک ایون پر لائیں')}
                    </button>
                    <button
                      type="button"
                      className="pv2-btn"
                      onClick={() => setAdjustOpen((v) => !v)}
                    >
                      {T('Adjust TP/SL', 'SL/TP تبدیل کریں')}
                    </button>
                    <button
                      type="button"
                      className="pv2-btn-primary"
                      onClick={() => {
                        const closed = closeSimPosition(activePos, revealIndex, currentBar, 'manual_close');
                        setClosedTrades((prev) => [...prev, closed]);
                        setActivePos(null);
                      }}
                    >
                      {T('Close Position', 'پوزیشن بند کریں')}
                    </button>
                  </div>
                )}

                {activePos.status === 'pending' && (
                  <button
                    type="button"
                    className="pv2-btn"
                    onClick={() => setActivePos(null)}
                  >
                    {T('Cancel Limit Order', 'لمٹ آرڈر منسوخ کریں')}
                  </button>
                )}

                {adjustOpen && activePos.status === 'open' && (
                  <div className="pv2-sim-adjust">
                    <label>
                      SL
                      <input
                        type="number"
                        step="0.25"
                        value={activePos.stop}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          if (Number.isFinite(v)) setActivePos((p) => (p ? { ...p, stop: v } : null));
                        }}
                      />
                    </label>
                    <label>
                      TP1
                      <input
                        type="number"
                        step="0.25"
                        value={activePos.tp1}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          if (Number.isFinite(v)) setActivePos((p) => (p ? { ...p, tp1: v } : null));
                        }}
                      />
                    </label>
                  </div>
                )}
              </div>
            )}

            {/* Post-Session Scorecard */}
            {scorecard && (
              <div className="pv2-sim-scorecard" role="region" aria-label={T('Execution scorecard', 'ایگزیکیوشن اسکور کارڈ')}>
                <h4>{T('Post-Session Execution Scorecard', 'سیشن کے بعد ایگزیکیوشن اسکور کارڈ')}</h4>
                <p>{scorecard.summary[nIdx]}</p>
                <ul>
                  {scorecard.checks.map((c) => (
                    <li key={c.id} className={c.passed ? 'is-pass' : 'is-fail'}>
                      {c.passed ? (
                        <CheckCircle2 size={15} aria-hidden="true" />
                      ) : (
                        <XCircle size={15} aria-hidden="true" />
                      )}
                      <div>
                        <strong>{c.label[nIdx]}</strong>
                        <span>{c.detail[nIdx]}</span>
                      </div>
                    </li>
                  ))}
                </ul>
                {closedTrades.some((t) => t.ambiguousIntrabar) && (
                  <p className="pv2-delivery-note">
                    <ShieldAlert size={13} aria-hidden="true" />{' '}
                    {T(
                      'Intrabar OHLC ambiguity occurred on a bar touching both SL and TP; resolved conservatively as SL hit first.',
                      'ایک کینڈل پر SL اور TP دونوں چھوئے گئے؛ احتیاطاً SL کو پہلے مانا گیا۔',
                    )}
                  </p>
                )}
              </div>
            )}
          </aside>
        </div>
      )}

      <footer className="pv2-footer-note">
        <span>
          {T(
            'Historical NQ=F simulation — 0.05R assumed round-trip cost; intrabar ambiguity resolves conservatively to SL. Data source: ',
            'تاریخی NQ=F سمیولیشن — 0.05R فرضی لاگت؛ کینڈل کے اندر ابہام میں احتیاطاً SL پہلے لاگو۔ ڈیٹا ماخذ: ',
          )}
          <a href={pack.sourceUrl} target="_blank" rel="noopener noreferrer" translate="no">
            {pack.source}
          </a>
          {' · '}
          <a
            href="https://www.tradingview.com/lightweight-charts/"
            target="_blank"
            rel="noopener noreferrer"
            translate="no"
          >
            TradingView Lightweight Charts™
          </a>
        </span>
        <span>
          {T(
            'Crosshair default · Magnet OFF by default · Simulated NY clock',
            'کراس ہیئر ڈیفالٹ · میگنیٹ بند · سمیولیٹڈ NY گھڑی',
          )}
        </span>
      </footer>
    </section>
  );
};

export default TradeSimulatorWorkspace;
