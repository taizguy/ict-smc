import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Database,
  Download,
  Eye,
  EyeOff,
  FastForward,
  Pause,
  Play,
  Scissors,
  Shield,
  Shuffle,
  SkipForward,
  StepBack,
  StepForward,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useTranslation } from '../../i18n/TranslationProvider';
import {
  listValidIntradaySessionDates,
  loadContinuousNdxHistory,
  loadNdxBars,
  loadNdxManifest,
  loadNdxSession,
  pickRandomNdxSession,
  type NdxManifest,
  type NdxTimeframe,
  type OhlcvBar,
} from '../../data/marketData/ndx100Store';
import {
  applyAdverseSlippage,
  buildLookaheadSafeBars,
  computeNextCursorTs,
  DEFAULT_COMMISSION_RT,
  DEFAULT_SLIPPAGE_TICKS,
  findCursorIndexAtOrBefore,
  getBaseBarsInWindow,
  NQ_TICK_SIZE,
  TF_SECONDS,
  type BaseTimeframe,
  type ReplayStepMode,
} from '../../utils/practiceV2/mtfReplay';
import type { StoredCustomDataset } from '../../lib/studioChart/customOhlcvStore';
import type { AnalyticsTrade } from '../../lib/studioChart/backtestAnalytics';
import {
  recordBlunderRetry,
  type BlunderRetryRecord,
} from '../../lib/practiceV2/blunderQueueStore';
import {
  advanceToPhase2,
  claimSimulatedPayout,
  createPropAttempt,
  evaluatePropBarTick,
  getPropContractLimits,
  recordPropTradeClose,
  type PropAttemptState,
  type PropTrackId,
} from '../../lib/studioChart/propChallengeEngine';
import {
  abandonPropAttempt,
  appendPropEvent,
  clearActivePropAttemptPointer,
  loadActivePropAttempt,
  savePropAttempt,
} from '../../utils/practiceV2/propChallengeStore';
import {
  buildBacktestExportCsv,
  buildBacktestExportJson,
  computeProcessScore,
  getSampleMaturity,
  loadBacktestSessionStore,
  parseBacktestImportJson,
  saveBacktestSessionStore,
  SKIP_REASON_TAGS,
  triggerFileDownload,
  type BacktestSessionStoreData,
  type SkipReasonTag,
} from '../../utils/practiceV2/backtestSessionStore';
import {
  getNyDateIso,
  getNyMinutesOfDay,
  ICT_MACRO_WINDOWS,
  INDICES_SESSION_WINDOWS,
  type SessionId,
} from '../../data/marketData/sessionWindows';
import { ReplayEventFilmstrip, type FilmstripTradeMarker } from './ReplayEventFilmstrip';
import {
  BACKTEST_PLAYBOOKS,
  getPlaybookGuide,
  resolvePlaybookId,
  type BacktestPlaybookId,
} from '../../data/studioChart/backtestCurriculum';
import { AlltraChartShell } from '../studioChart/AlltraChartShell';
import type {
  CanvasContextMenuPayload,
  DrawingObject,
  PositionBracket,
  PracticeCommandItem,
  StudioMode,
} from '../studioChart/types';

export interface BacktestLabWorkspaceProps {
  initialPresetSlug?: string;
}

type TradeQuality = 'A+' | 'B' | 'C';
type MistakeTag =
  | 'None'
  | 'Early Entry'
  | 'Chased'
  | 'Moved SL'
  | 'Overtraded'
  | 'Rule Break: Unchecked';

interface OpenTrade {
  id: string;
  direction: 'LONG' | 'SHORT';
  playbookId: string;
  instrument: string;
  pointValue?: number;
  tickSize?: number;
  contracts: number;
  entryPrice: number;
  stopPrice: number;
  targetPrice: number;
  entryEpoch: number;
  exitEpoch?: number;
  entryBarIdx: number;
  entrySlippagePts: number;
  initialRiskDist: number;
  checklistUnchecked?: boolean;
  maePts: number;
  mfePts: number;
}

interface PendingOrder {
  id: string;
  direction: 'LONG' | 'SHORT';
  orderType: 'LIMIT' | 'STOP';
  playbookId: string;
  instrument: string;
  pointValue?: number;
  tickSize?: number;
  contracts: number;
  entryPrice: number;
  stopPrice: number;
  targetPrice: number;
  createdEpoch: number;
  checklistUnchecked?: boolean;
}

interface ClosedTrade {
  id: string;
  direction: 'LONG' | 'SHORT';
  playbookId: string;
  instrument: string;
  contracts: number;
  entryPrice: number;
  exitPrice: number;
  entryEpoch: number;
  exitEpoch?: number;
  entryBarIdx: number;
  exitReason: 'TP' | 'SL' | 'Partial' | 'Manual';
  timeframe?: string;
  rMultiple: number;
  netPnl: number;
  grossPnl?: number;
  grossR?: number;
  commissionUsd?: number;
  slippageUsd?: number;
  netR?: number;
  tieBreaker?: 'conservative_sl';
  maeR?: number;
  mfeR?: number;
  quality?: TradeQuality;
  mistake?: MistakeTag;
  oos?: boolean;
}

const BacktestWave2Analytics = lazy(() => import('./BacktestWave2Analytics'));
const CustomDatasetModal = lazy(() => import('./CustomDatasetModal'));
const BacktestPropChallenge = lazy(() => import('./BacktestPropChallenge'));

interface ActiveCustomDatasetState {
  id: string;
  name: string;
  symbol: string;
  baseTf: NdxTimeframe;
  pointValue: number;
  rtCommission: number;
  tickSize: number;
  bars: OhlcvBar[];
  dates: string[];
}

interface DeskHandoffPlan {
  bias: 'Bullish' | 'Bearish' | 'Neutral';
  dol: string;
  watchLevel: string;
  newsCaution: string;
}

const PREMARKET_DESK_KEY = 'learnsmc_premarket_desk_v1';

type LabMode = 'open' | 'guided' | 'prop';
type TradePlaybookTag = BacktestPlaybookId | 'discretionary';

const GUIDED_SCENARIO_FALLBACK_DATES: readonly string[] = [
  '2025-01-15',
  '2025-02-12',
  '2025-03-19',
  '2025-04-09',
  '2025-05-14',
  '2025-06-18',
  '2025-07-16',
  '2025-08-20',
];

const nyWeekdayShortFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York',
  weekday: 'short',
});

function isNyWeekend(epochSec: number): boolean {
  const wd = nyWeekdayShortFmt.format(new Date(epochSec * 1000));
  return wd === 'Sat' || wd === 'Sun';
}

function isEditableEventTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('input, textarea, select, [contenteditable]'));
}

function formatSignedUsd(val: number, decimals = 0): string {
  return val < 0 ? `-$${Math.abs(val).toFixed(decimals)}` : `+$${val.toFixed(decimals)}`;
}

function formatUsd(val: number, decimals = 0): string {
  return val < 0 ? `-$${Math.abs(val).toFixed(decimals)}` : `$${val.toFixed(decimals)}`;
}

function renderBidiText(text: string): React.ReactNode {
  const parts = text.split(
    /((?:\b(?:NY\s+)?(?:AM|PM)\s+)?\b\d{1,2}:\d{2}(?:[–-]\d{1,2}:\d{2})?(?:\s*ET)?\b|\b\d+[mMhHdD](?:\/\d+[mMhHdD])*\b|>=\s*\d+(?:\.\d+)?R)/g,
  );
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <bdi key={idx} dir="ltr" className="bt-rtl-bdi">
        {part}
      </bdi>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    ),
  );
}

const JOURNAL_STORAGE_KEY = 'learnsmc_backtest_journal_v2';

function loadSavedJournal(): ClosedTrade[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(JOURNAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ClosedTrade[]) : [];
  } catch {
    return [];
  }
}

function splitKillzoneLabel(kz: string): { name: string; time: string | null } {
  const match = kz.match(/^(.+?)\s*(\([^)]+\))$/);
  if (!match) return { name: kz, time: null };
  return { name: match[1].trim(), time: match[2].trim() };
}

function findReplayIndexForEtMinutes(
  bars: OhlcvBar[],
  sessionDate: string,
  targetMinEt: number,
): number {
  if (!bars.length) return 15;
  const onDate = bars.findIndex(
    (b) => getNyDateIso(b.time) === sessionDate && getNyMinutesOfDay(b.time) >= targetMinEt,
  );
  if (onDate >= 0) return Math.min(bars.length, Math.max(10, onDate + 1));
  const anyDay = bars.findIndex((b) => getNyMinutesOfDay(b.time) >= targetMinEt);
  if (anyDay >= 0) return Math.min(bars.length, Math.max(10, anyDay + 1));
  return Math.min(bars.length, Math.max(20, Math.floor(bars.length * 0.35)));
}

const EVAL_START_BALANCE = 50000;
const EVAL_TRAIL_OFFSET = 2000;
const PRIVACY_EYE_KEY = 'learnsmc_bt_privacy_eye';
const BLIND_PRICE_OFFSETS = [-800, -700, -600, -500, -400, -300, -200, 200, 300, 400, 500, 600, 700, 800] as const;

function pickBlindPriceOffset(seedStr: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const idx = (hash >>> 0) % BLIND_PRICE_OFFSETS.length;
  return BLIND_PRICE_OFFSETS[idx];
}

function getSessionStartMin(id: SessionId, fallbackMin: number): number {
  return INDICES_SESSION_WINDOWS.find((w) => w.id === id)?.startMin ?? fallbackMin;
}
const CONTRACT_SPECS = {
  MNQ: { label: 'MNQ ($2/pt · $1.24 RT)', pointValue: 2, rtFee: DEFAULT_COMMISSION_RT.MNQ },
  NQ: { label: 'NQ ($20/pt · $4.50 RT)', pointValue: 20, rtFee: DEFAULT_COMMISSION_RT.NQ },
} as const;

export const BacktestLabWorkspace: React.FC<BacktestLabWorkspaceProps> = ({
  initialPresetSlug = 'ict-2022-model',
}) => {
  const { t, href } = useTranslation();

  const initialPlaybookId = resolvePlaybookId(initialPresetSlug);
  const [playbookId, setPlaybookId] = useState<BacktestPlaybookId>(initialPlaybookId);
  const [tf, setTf] = useState<NdxTimeframe>(() => getPlaybookGuide(initialPlaybookId).defaultTf);
  const [sessionDate, setSessionDate] = useState<string>('');
  const [manifest, setManifest] = useState<NdxManifest | null>(null);
  const [baseBars, setBaseBars] = useState<OhlcvBar[]>([]);
  const [baseTf, setBaseTf] = useState<BaseTimeframe>('1m');
  const [htfPrefixBars, setHtfPrefixBars] = useState<OhlcvBar[]>([]);
  const [cursorTs, setCursorTs] = useState<number>(0);
  const [stepMode, setStepMode] = useState<ReplayStepMode>('base');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<1 | 2 | 5>(1);
  const [selectBarCutMode, setSelectBarCutMode] = useState<boolean>(false);

  // Order ticket & friction state
  const [instrument, setInstrument] = useState<'MNQ' | 'NQ'>('MNQ');
  const [riskBudget, setRiskBudget] = useState<number>(250);
  const [stopPts, setStopPts] = useState<number>(20);
  const [rrRatio, setRrRatio] = useState<number>(2);
  const [commissionRt, setCommissionRt] = useState<Record<'MNQ' | 'NQ', number>>({
    MNQ: DEFAULT_COMMISSION_RT.MNQ,
    NQ: DEFAULT_COMMISSION_RT.NQ,
  });
  const [slippageTicks, setSlippageTicks] = useState<number>(DEFAULT_SLIPPAGE_TICKS);

  // Prop-firm account, replay discipline & journal state
  const [replayMode, setReplayMode] = useState<'free' | 'prop'>('prop');
  const [oneTradePerSession, setOneTradePerSession] = useState<boolean>(false);
  const [sessionOutcome, setSessionOutcome] = useState<{ kind: 'win' | 'loss'; pnl: number } | null>(null);
  const [checklistOpen, setChecklistOpen] = useState<boolean>(true);
  const [checklistState, setChecklistState] = useState<boolean[]>([false, false, false]);
  const [pendingOrder, setPendingOrder] = useState<PendingOrder | null>(null);
  const [openTrade, setOpenTrade] = useState<OpenTrade | null>(null);
  const [closedTrades, setClosedTrades] = useState<ClosedTrade[]>(() => loadSavedJournal());
  const [peakBalance, setPeakBalance] = useState<number>(EVAL_START_BALANCE);
  const [drawings, setDrawings] = useState<DrawingObject[]>([]);
  const [blindMode, setBlindMode] = useState<boolean>(false);
  const [blindPriceOffset, setBlindPriceOffset] = useState<number>(0);
  const [hideDollars, setHideDollars] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && window.localStorage.getItem(PRIVACY_EYE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [focusEpoch, setFocusEpoch] = useState<{ epoch: number; nonce: number } | null>(null);
  const [sessionStore, setSessionStore] = useState<BacktestSessionStoreData>(() =>
    loadBacktestSessionStore(),
  );
  const [skipReason, setSkipReason] = useState<SkipReasonTag>('Chop / No Setup');
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [lessonDrawerOpen, setLessonDrawerOpen] = useState<boolean>(false);
  const [datasetModalOpen, setDatasetModalOpen] = useState<boolean>(false);
  const [activeCustomDataset, setActiveCustomDataset] = useState<ActiveCustomDatasetState | null>(null);
  const [customCommissionRt, setCustomCommissionRt] = useState<number>(1.24);
  const [deskPlan, setDeskPlan] = useState<DeskHandoffPlan | null>(null);
  const [deskPlanCollapsed, setDeskPlanCollapsed] = useState<boolean>(false);
  const [labMode, setLabMode] = useState<LabMode>('open');
  const [tradePlaybookTag, setTradePlaybookTag] = useState<TradePlaybookTag>(initialPlaybookId);
  const [guidedDatesByPlaybook, setGuidedDatesByPlaybook] = useState<Partial<Record<BacktestPlaybookId, string>>>({});
  const [autoPause, setAutoPause] = useState<boolean>(true);
  const [goToOpen, setGoToOpen] = useState<boolean>(false);
  const [dataMenuOpen, setDataMenuOpen] = useState<boolean>(false);
  const [propAttempt, setPropAttempt] = useState<PropAttemptState | null>(null);
  const propSessionGenRef = useRef(0);
  const [blunderRetry, setBlunderRetry] = useState<{
    originalTradeId: string;
    entryEpoch: number;
    playbookId: string;
    originalR: number;
  } | null>(null);
  const pendingRetryEpochRef = useRef<number | null>(null);
  const [lastRetryComparison, setLastRetryComparison] = useState<BlunderRetryRecord | null>(null);
  const goToBtnRef = useRef<HTMLButtonElement>(null);
  const dataMenuBtnRef = useRef<HTMLButtonElement>(null);
  const importFileRef = useRef<HTMLInputElement>(null);
  const preBlindSessionDateRef = useRef<string>('');

  const activeGuide = useMemo(() => getPlaybookGuide(playbookId), [playbookId]);
  const startMinEtRef = useRef<number>(activeGuide.startMinEt);
  startMinEtRef.current = activeGuide.startMinEt;

  const isOosActive = Boolean(sessionStore.rulesFrozenAt);
  const oosLockTooltip = t('Playbook switching is locked during Out-of-Sample validation');

  const handleToggleFreezeRules = useCallback(() => {
    setSessionStore((prev) => ({
      ...prev,
      rulesFrozenAt: prev.rulesFrozenAt ? null : Date.now(),
    }));
  }, []);

  const handleSelectPlaybook = useCallback(
    (nextId: BacktestPlaybookId) => {
      if (sessionStore.rulesFrozenAt) return;
      const nextGuide = getPlaybookGuide(nextId);
      setPlaybookId(nextId);
      setTradePlaybookTag(nextId);
      setChecklistState([false, false, false]);
      setIsPlaying(false);
      startMinEtRef.current = nextGuide.startMinEt;
      if (nextGuide.defaultTf !== tf) {
        setTf(nextGuide.defaultTf);
      }
      if (labMode === 'guided') {
        const distinctDate = guidedDatesByPlaybook[nextId];
        if (distinctDate && distinctDate !== sessionDate) {
          setSessionDate(distinctDate);
          return;
        }
      }
      if (!openTrade && !pendingOrder && baseBars.length > 0) {
        const initIdx = findReplayIndexForEtMinutes(baseBars, sessionDate, nextGuide.startMinEt);
        setCursorTs(baseBars[Math.max(0, initIdx - 1)].time);
      }
    },
    [sessionStore.rulesFrozenAt, tf, labMode, guidedDatesByPlaybook, baseBars, sessionDate, openTrade, pendingOrder],
  );

  const handleModeSwitch = useCallback(
    (nextMode: LabMode) => {
      if (nextMode === labMode) return;
      setIsPlaying(false);
      setLabMode(nextMode);
      if (nextMode === 'prop') {
        setReplayMode('prop');
      } else if (nextMode === 'guided') {
        const targetDate = guidedDatesByPlaybook[playbookId];
        if (targetDate) setSessionDate(targetDate);
      }
    },
    [labMode, guidedDatesByPlaybook, playbookId],
  );

  useEffect(() => {
    const resolved = resolvePlaybookId(initialPresetSlug);
    const guide = getPlaybookGuide(resolved);
    setPlaybookId(resolved);
    setChecklistState([false, false, false]);
    setIsPlaying(false);
    startMinEtRef.current = guide.startMinEt;
    setTf(guide.defaultTf);
  }, [initialPresetSlug]);

  useEffect(() => {
    if (pendingRetryEpochRef.current === null || !baseBars.length) return;
    const targetIdx = findCursorIndexAtOrBefore(baseBars, pendingRetryEpochRef.current);
    const rewindIdx = Math.max(10, targetIdx - 10);
    const rewindTs = baseBars[rewindIdx].time;
    setCursorTs(rewindTs);
    setFocusEpoch({ epoch: rewindTs, nonce: Date.now() });
    pendingRetryEpochRef.current = null;
  }, [baseBars, blunderRetry]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const pbParam = params.get('playbook');
    if (pbParam && BACKTEST_PLAYBOOKS.some((p) => p.id === pbParam)) {
      const nextId = pbParam as BacktestPlaybookId;
      const guide = getPlaybookGuide(nextId);
      setPlaybookId(nextId);
      setTradePlaybookTag(nextId);
      setChecklistState([false, false, false]);
      startMinEtRef.current = guide.startMinEt;
      setTf(guide.defaultTf);
    }
    const retryEpochRaw = Number(params.get('retryEpoch'));
    if (Number.isFinite(retryEpochRaw) && retryEpochRaw > 0) {
      const tradeId = params.get('tradeId') || 'journal_trade';
      const origR = Number(params.get('origR'));
      const retryPb = pbParam && BACKTEST_PLAYBOOKS.some((p) => p.id === pbParam) ? pbParam : initialPlaybookId;
      pendingRetryEpochRef.current = retryEpochRaw;
      setBlunderRetry({
        originalTradeId: tradeId,
        entryEpoch: retryEpochRaw,
        playbookId: retryPb,
        originalR: Number.isFinite(origR) ? origR : -1,
      });
      setSessionDate(getNyDateIso(retryEpochRaw));
      setBlindMode(true);
      setIsPlaying(false);
    }
    if (params.get('from') === 'desk') {
      try {
        const raw = window.localStorage.getItem(PREMARKET_DESK_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<DeskHandoffPlan> & { version?: number };
          if (parsed?.version === 1) {
            setDeskPlan({
              bias:
                parsed.bias === 'Bullish' || parsed.bias === 'Bearish' || parsed.bias === 'Neutral'
                  ? parsed.bias
                  : 'Bullish',
              dol: typeof parsed.dol === 'string' ? parsed.dol : 'Prior Day High / ERL',
              watchLevel: typeof parsed.watchLevel === 'string' ? parsed.watchLevel : '09:30–10:00 OR',
              newsCaution: typeof parsed.newsCaution === 'string' ? parsed.newsCaution : 'Clear',
            });
          }
        }
      } catch {
        // Ignore storage read errors
      }
    }
  }, []);

  useEffect(() => {
    if (pendingRetryEpochRef.current === null || !baseBars.length) return;
    const targetIdx = findCursorIndexAtOrBefore(baseBars, pendingRetryEpochRef.current);
    const rewindIdx = Math.max(10, targetIdx - 10);
    const rewindTs = baseBars[rewindIdx].time;
    setCursorTs(rewindTs);
    setFocusEpoch({ epoch: rewindTs, nonce: Date.now() });
    pendingRetryEpochRef.current = null;
  }, [baseBars, blunderRetry]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(closedTrades.slice(0, 100)));
    } catch {
      // Ignore storage quota / private mode failures
    }
  }, [closedTrades]);

  useEffect(() => {
    saveBacktestSessionStore(sessionStore);
  }, [sessionStore]);

  useEffect(() => {
    let alive = true;
    const gen = propSessionGenRef.current;
    void loadActivePropAttempt().then((loaded) => {
      if (alive && loaded && !loaded.abandoned && propSessionGenRef.current === gen) {
        setPropAttempt(loaded);
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (propAttempt) {
      void savePropAttempt(propAttempt);
    }
  }, [propAttempt]);

  useEffect(() => {
    let alive = true;
    loadNdxManifest()
      .then(async (m) => {
        if (!alive) return;
        setManifest(m);
        const firstDate = m.bookmarks[0]?.dateIso || m.dateRange.to;
        if (firstDate) setSessionDate(firstDate);

        // Assign 8 distinct valid session dates for Guided Scenarios
        const validDates = await listValidIntradaySessionDates().catch(() => [] as string[]);
        if (!alive) return;
        const pool =
          validDates.length >= BACKTEST_PLAYBOOKS.length
            ? validDates
            : m.bookmarks.length >= BACKTEST_PLAYBOOKS.length
              ? m.bookmarks.map((b) => b.dateIso)
              : [...GUIDED_SCENARIO_FALLBACK_DATES];
        const mapping: Partial<Record<BacktestPlaybookId, string>> = {};
        const step = Math.max(1, Math.floor(pool.length / BACKTEST_PLAYBOOKS.length));
        const used = new Set<string>();
        BACKTEST_PLAYBOOKS.forEach((pb, i) => {
          let idx = Math.min(pool.length - 1, i * step);
          while (used.has(pool[idx]) && idx + 1 < pool.length) idx += 1;
          used.add(pool[idx]);
          mapping[pb.id] = pool[idx];
        });
        setGuidedDatesByPlaybook(mapping);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!sessionDate) return;
    let alive = true;
    setIsPlaying(false);
    setOpenTrade(null);
    setPendingOrder(null);
    setSessionOutcome(null);
    setChecklistState([false, false, false]);

    if (activeCustomDataset) {
      const allBars = activeCustomDataset.bars;
      const isHtfBase = activeCustomDataset.baseTf === '4h' || activeCustomDataset.baseTf === '1d';
      let loadedBase: OhlcvBar[] = [];
      let prefixBars: OhlcvBar[] = [];
      if (labMode === 'open' || isHtfBase) {
        loadedBase = allBars;
      } else {
        const dayBars = allBars.filter((b) => getNyDateIso(b.time) === sessionDate);
        loadedBase = dayBars.length >= 5 ? dayBars : allBars;
        if (loadedBase.length > 0) {
          const sessionStart = loadedBase[0].time;
          prefixBars = allBars.filter((b) => b.time >= sessionStart - 14 * 86400 && b.time < sessionStart);
        }
      }
      setBaseTf(activeCustomDataset.baseTf);
      setBaseBars(loadedBase);
      setHtfPrefixBars(prefixBars);
      if (loadedBase.length > 0) {
        const initIdx = isHtfBase
          ? Math.min(loadedBase.length, Math.max(10, Math.floor(loadedBase.length * 0.35)))
          : findReplayIndexForEtMinutes(loadedBase, sessionDate, startMinEtRef.current);
        setCursorTs(loadedBase[Math.max(0, initIdx - 1)].time);
      } else {
        setCursorTs(0);
      }
      return () => {
        alive = false;
      };
    }

    (async () => {
      try {
        if ((labMode === 'open' || labMode === 'prop') && !blindMode) {
          let cont = await loadContinuousNdxHistory('1m').catch(() => ({ bars: [] as OhlcvBar[] }));
          if (!alive) return;
          let detectedBaseTf: BaseTimeframe = '1m';
          if (cont.bars.length < 30) {
            detectedBaseTf = '5m';
            cont = await loadContinuousNdxHistory('5m').catch(() => ({ bars: [] as OhlcvBar[] }));
            if (!alive) return;
          }
          if (cont.bars.length >= 20) {
            setBaseTf(detectedBaseTf);
            setBaseBars(cont.bars);
            setHtfPrefixBars([]);
            const initIdx = findReplayIndexForEtMinutes(cont.bars, sessionDate, startMinEtRef.current);
            setCursorTs(cont.bars[Math.max(0, initIdx - 1)].time);
            return;
          }
        }

        const bars1m = await loadNdxSession(sessionDate, '1m');
        if (!alive) return;
        let detectedBaseTf: BaseTimeframe = '1m';
        let loadedBase = bars1m;
        if (bars1m.length < 10) {
          detectedBaseTf = '5m';
          loadedBase = await loadNdxSession(sessionDate, '5m');
          if (!alive) return;
        }

        let prefixBars: OhlcvBar[] = [];
        if (loadedBase.length > 0) {
          const sessionStart = loadedBase[0].time;
          prefixBars = await loadNdxBars('5m', sessionStart - 14 * 86400, sessionStart - 1).catch(
            () => [] as OhlcvBar[],
          );
          if (!alive) return;
        }

        setBaseTf(detectedBaseTf);
        setBaseBars(loadedBase);
        setHtfPrefixBars(prefixBars);
        if (loadedBase.length > 0) {
          const initIdx = findReplayIndexForEtMinutes(loadedBase, sessionDate, startMinEtRef.current);
          setCursorTs(loadedBase[Math.max(0, initIdx - 1)].time);
        } else {
          setCursorTs(0);
        }
      } catch {
        // Ignore transient session load errors
      }
    })();

    return () => {
      alive = false;
    };
  }, [sessionDate, activeCustomDataset, labMode, blindMode]);

  const mtfResult = useMemo(
    () => buildLookaheadSafeBars(baseBars, tf, cursorTs, baseTf, htfPrefixBars),
    [baseBars, tf, cursorTs, baseTf, htfPrefixBars],
  );
  const visibleBars = mtfResult.bars;
  const cursorIdx = useMemo(
    () => findCursorIndexAtOrBefore(baseBars, cursorTs),
    [baseBars, cursorTs],
  );
  const currentBaseBar = cursorIdx >= 0 ? baseBars[cursorIdx] : null;
  const displaySessionDate = useMemo(
    () => (currentBaseBar ? getNyDateIso(currentBaseBar.time) : sessionDate),
    [currentBaseBar, sessionDate],
  );

  const spec = CONTRACT_SPECS[instrument];
  const activePointValue = activeCustomDataset ? activeCustomDataset.pointValue : spec.pointValue;
  const activeRtCommission = activeCustomDataset ? customCommissionRt : commissionRt[instrument];
  const activeTickSize = activeCustomDataset ? activeCustomDataset.tickSize : NQ_TICK_SIZE;
  const activeInstrumentSymbol = activeCustomDataset ? activeCustomDataset.symbol : instrument;

  const wholeContracts = useMemo(() => {
    const perUnit = stopPts * activePointValue + activeRtCommission;
    return perUnit > 0 ? Math.max(0, Math.floor(riskBudget / perUnit)) : 0;
  }, [riskBudget, stopPts, activePointValue, activeRtCommission]);

  const realizedPnl = useMemo(
    () => closedTrades.reduce((acc, t) => acc + t.netPnl, 0),
    [closedTrades],
  );
  const balance = EVAL_START_BALANCE + realizedPnl;

  const unrealizedPnl = useMemo(() => {
    if (!openTrade || !currentBaseBar) return 0;
    const pv =
      openTrade.pointValue ??
      CONTRACT_SPECS[openTrade.instrument as 'MNQ' | 'NQ']?.pointValue ??
      activePointValue;
    const diff =
      openTrade.direction === 'LONG'
        ? currentBaseBar.close - openTrade.entryPrice
        : openTrade.entryPrice - currentBaseBar.close;
    return diff * pv * openTrade.contracts;
  }, [openTrade, currentBaseBar, activePointValue]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PRIVACY_EYE_KEY, hideDollars ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
  }, [hideDollars]);

  useEffect(() => {
    if (balance > peakBalance) setPeakBalance(balance);
  }, [balance, peakBalance]);

  const mllFloor = Math.min(
    EVAL_START_BALANCE,
    Math.max(EVAL_START_BALANCE - EVAL_TRAIL_OFFSET, peakBalance - EVAL_TRAIL_OFFSET),
  );

  const settleTrade = useCallback(
    (
      trade: OpenTrade,
      exitPrice: number,
      reason: 'TP' | 'SL' | 'Partial' | 'Manual',
      opts?: {
        qtyOverride?: number;
        exitSlippagePts?: number;
        tieBreaker?: 'conservative_sl';
      },
    ) => {
      const pv =
        trade.pointValue ??
        CONTRACT_SPECS[trade.instrument as 'MNQ' | 'NQ']?.pointValue ??
        activePointValue;
      const rtFee =
        trade.instrument === 'MNQ' || trade.instrument === 'NQ'
          ? commissionRt[trade.instrument]
          : activeRtCommission;
      const qty = opts?.qtyOverride ?? trade.contracts;
      const ptsDiff =
        trade.direction === 'LONG' ? exitPrice - trade.entryPrice : trade.entryPrice - exitPrice;
      const rawFillPnl = ptsDiff * pv * qty;
      const totalSlipPts = trade.entrySlippagePts + (opts?.exitSlippagePts ?? 0);
      const slippageUsd = Math.round(totalSlipPts * pv * qty * 100) / 100;
      const grossPnl = Math.round((rawFillPnl + slippageUsd) * 100) / 100;
      const commissionUsd = Math.round(rtFee * qty * 100) / 100;
      const net = Math.round((rawFillPnl - commissionUsd) * 100) / 100;
      const riskDist = Math.max(0.25, trade.initialRiskDist || Math.abs(trade.entryPrice - trade.stopPrice));
      const rMultiple = Math.round((ptsDiff / riskDist) * 100) / 100;
      const riskUsd = riskDist * pv * qty;
      const netR = riskUsd > 0 ? Math.round((net / riskUsd) * 100) / 100 : 0;
      const grossR = riskUsd > 0 ? Math.round((grossPnl / riskUsd) * 100) / 100 : rMultiple;
      const maeR = Math.round((trade.maePts / riskDist) * 100) / 100;
      const mfeR = Math.round((trade.mfePts / riskDist) * 100) / 100;
      if (blunderRetry) {
        const nextStore = recordBlunderRetry({
          originalTradeId: blunderRetry.originalTradeId,
          entryEpoch: blunderRetry.entryEpoch,
          playbookId: blunderRetry.playbookId,
          originalR: blunderRetry.originalR,
          alternateR: netR,
        });
        setLastRetryComparison(nextStore.records[0] ?? null);
        setBlunderRetry(null);
        setOpenTrade(null);
        return;
      }
      setClosedTrades((prev) => [
        {
          id: `${trade.id}_${reason}_${Date.now()}`,
          direction: trade.direction,
          playbookId: trade.playbookId,
          instrument: trade.instrument,
          contracts: qty,
          entryPrice: trade.entryPrice,
          exitPrice,
          entryEpoch: trade.entryEpoch,
          exitEpoch: currentBaseBar?.time ?? trade.entryEpoch,
          entryBarIdx: trade.entryBarIdx,
          exitReason: reason,
          timeframe: mtfResult.effectiveTf,
          rMultiple,
          netPnl: net,
          grossPnl,
          grossR,
          commissionUsd,
          slippageUsd,
          netR,
          ...(opts?.tieBreaker ? { tieBreaker: opts.tieBreaker } : {}),
          maeR,
          mfeR,
          quality: trade.checklistUnchecked ? 'C' : 'A+',
          mistake: trade.checklistUnchecked ? 'Rule Break: Unchecked' : 'None',
          oos: Boolean(sessionStore.rulesFrozenAt),
        },
        ...prev,
      ]);
      if (!opts?.qtyOverride || opts.qtyOverride >= trade.contracts) {
        setOpenTrade(null);
        if (oneTradePerSession) {
          setSessionOutcome({ kind: net > 0 ? 'win' : 'loss', pnl: net });
        }
      }
      if (labMode === 'prop' && propAttempt) {
        const gen = propSessionGenRef.current;
        const updated = recordPropTradeClose(propAttempt, {
          netPnl: net,
          entryEpoch: trade.entryEpoch,
        });
        void appendPropEvent(updated, {
          ts: currentBaseBar?.time ?? trade.entryEpoch,
          type: 'TRADE_CLOSE',
          note: `${trade.direction} ${reason} ${net >= 0 ? '+' : ''}$${net.toFixed(2)}`,
          equity: updated.closedBalance,
        }).then((withHash) => {
          if (propSessionGenRef.current === gen) setPropAttempt(withHash);
        });
      }
    },
    [oneTradePerSession, commissionRt, sessionStore.rulesFrozenAt, activePointValue, activeRtCommission, labMode, propAttempt, currentBaseBar, mtfResult.effectiveTf, blunderRetry],
  );

  const advanceExecutionBars = useCallback(
    (stepBars: readonly OhlcvBar[], stopOnEvent = false): { lastTs: number; eventTriggered: boolean } => {
      let active: OpenTrade | null = openTrade ? { ...openTrade } : null;
      let pending: PendingOrder | null = pendingOrder ? { ...pendingOrder } : null;
      let lastProcessedTs = cursorTs;
      let anyEvent = false;

      for (let i = 0; i < stepBars.length; i++) {
        const bar = stepBars[i];
        lastProcessedTs = bar.time;
        let eventTriggered = false;

        if (!active && pending) {
          const filled =
            pending.orderType === 'LIMIT'
              ? pending.direction === 'LONG'
                ? bar.low <= pending.entryPrice
                : bar.high >= pending.entryPrice
              : pending.direction === 'LONG'
                ? bar.high >= pending.entryPrice
                : bar.low <= pending.entryPrice;
          if (filled) {
            const isStopOrder = pending.orderType === 'STOP';
            const tickSz = pending.tickSize ?? activeTickSize;
            const fillPrice = isStopOrder
              ? applyAdverseSlippage(
                  pending.entryPrice,
                  pending.direction === 'LONG' ? 'BUY' : 'SELL',
                  slippageTicks,
                  tickSz,
                )
              : pending.entryPrice;
            const entrySlipPts = isStopOrder ? Math.max(0, slippageTicks) * tickSz : 0;
            const barIdx = findCursorIndexAtOrBefore(baseBars, bar.time) + 1;
            active = {
              id: pending.id,
              direction: pending.direction,
              playbookId: pending.playbookId,
              instrument: pending.instrument,
              pointValue: pending.pointValue,
              tickSize: tickSz,
              contracts: pending.contracts,
              entryPrice: fillPrice,
              stopPrice: pending.stopPrice,
              targetPrice: pending.targetPrice,
              entryEpoch: bar.time,
              entryBarIdx: barIdx,
              entrySlippagePts: entrySlipPts,
              initialRiskDist: Math.max(0.25, Math.abs(fillPrice - pending.stopPrice)),
              checklistUnchecked: pending.checklistUnchecked,
              maePts: 0,
              mfePts: 0,
            };
            pending = null;
            setPendingOrder(null);
            setOpenTrade(active);
            eventTriggered = true;
          }
        }
        if (active) {
          const adverse =
            active.direction === 'LONG'
              ? Math.max(0, active.entryPrice - bar.low)
              : Math.max(0, bar.high - active.entryPrice);
          const favorable =
            active.direction === 'LONG'
              ? Math.max(0, bar.high - active.entryPrice)
              : Math.max(0, active.entryPrice - bar.low);
          if (adverse > active.maePts) active.maePts = adverse;
          if (favorable > active.mfePts) active.mfePts = favorable;

          const hitSl =
            active.direction === 'LONG' ? bar.low <= active.stopPrice : bar.high >= active.stopPrice;
          const hitTp =
            active.direction === 'LONG' ? bar.high >= active.targetPrice : bar.low <= active.targetPrice;

          // Conservative SL-before-TP tie-breaker on same base bar
          if (hitSl) {
            const tickSz = active.tickSize ?? activeTickSize;
            const slFill = applyAdverseSlippage(
              active.stopPrice,
              active.direction === 'LONG' ? 'SELL' : 'BUY',
              slippageTicks,
              tickSz,
            );
            settleTrade(active, slFill, 'SL', {
              exitSlippagePts: Math.max(0, slippageTicks) * tickSz,
              tieBreaker: hitTp ? 'conservative_sl' : undefined,
            });
            active = null;
            eventTriggered = true;
          } else if (hitTp) {
            settleTrade(active, active.targetPrice, 'TP', { exitSlippagePts: 0 });
            active = null;
            eventTriggered = true;
          }
        }

        if (eventTriggered) {
          anyEvent = true;
          if (stopOnEvent) break;
        }
      }

      if (active) setOpenTrade(active);
      return { lastTs: lastProcessedTs, eventTriggered: anyEvent };
    },
    [baseBars, cursorTs, openTrade, pendingOrder, slippageTicks, settleTrade, activeTickSize],
  );

  const stepForward = useCallback(
    (steps: number) => {
      if (!baseBars.length) return;
      const nextCursorTs = computeNextCursorTs(baseBars, cursorTs, stepMode, tf, steps, baseTf);
      if (nextCursorTs <= cursorTs) {
        setIsPlaying(false);
        return;
      }

      const stepBars = getBaseBarsInWindow(baseBars, cursorTs, nextCursorTs);
      const { eventTriggered } = advanceExecutionBars(stepBars, false);
      setCursorTs(nextCursorTs);

      if (autoPause && isPlaying) {
        let crossedKz = false;
        const kzOpens = [2 * 60, 8 * 60 + 30, 10 * 60];
        for (let i = 0; i < stepBars.length; i++) {
          const prevTs = i === 0 ? cursorTs : stepBars[i - 1].time;
          const prevMin = getNyMinutesOfDay(prevTs);
          const curMin = getNyMinutesOfDay(stepBars[i].time);
          const sameDay = getNyDateIso(prevTs) === getNyDateIso(stepBars[i].time);
          for (const target of kzOpens) {
            if ((sameDay && prevMin < target && curMin >= target) || (!sameDay && curMin >= target)) {
              crossedKz = true;
              break;
            }
          }
          if (crossedKz) break;
        }
        if (eventTriggered || crossedKz) {
          setIsPlaying(false);
        }
      }

      if (nextCursorTs >= baseBars[baseBars.length - 1].time) setIsPlaying(false);
    },
    [baseBars, cursorTs, stepMode, tf, baseTf, advanceExecutionBars, autoPause, isPlaying],
  );

  // Auto-play timer
  useEffect(() => {
    if (!isPlaying) return;
    const ms = speed === 1 ? 650 : speed === 2 ? 320 : 120;
    const id = window.setInterval(() => stepForward(1), ms);
    return () => window.clearInterval(id);
  }, [isPlaying, speed, stepForward]);

  const jumpToNextEtWindow = useCallback(
    (targetMinEt: number, requireNextDay = false) => {
      if (!baseBars.length) return;
      const curIdx = Math.max(0, findCursorIndexAtOrBefore(baseBars, cursorTs));
      const curDate = getNyDateIso(baseBars[curIdx].time);
      let foundIdx = -1;

      for (let i = curIdx + 1; i < baseBars.length; i++) {
        const b = baseBars[i];
        if (isNyWeekend(b.time)) continue;
        const d = getNyDateIso(b.time);
        const min = getNyMinutesOfDay(b.time);
        const prevMin = getNyMinutesOfDay(baseBars[i - 1].time);
        const prevDate = getNyDateIso(baseBars[i - 1].time);

        if (requireNextDay) {
          if (d > curDate && min >= targetMinEt) {
            foundIdx = i;
            break;
          }
        } else if (
          (d === prevDate && prevMin < targetMinEt && min >= targetMinEt) ||
          (d !== prevDate && min >= targetMinEt)
        ) {
          foundIdx = i;
          break;
        }
      }

      if (foundIdx < 0) {
        void handleNextSession();
        return;
      }

      const targetTs = baseBars[foundIdx].time;
      setIsPlaying(false);
      setGoToOpen(false);
      if (targetTs > cursorTs && (openTrade || pendingOrder)) {
        const stepBars = getBaseBarsInWindow(baseBars, cursorTs, targetTs);
        advanceExecutionBars(stepBars, false);
      }
      setCursorTs(targetTs);
    },
    [baseBars, cursorTs, openTrade, pendingOrder, advanceExecutionBars],
  );

  const jumpToNextMacro = useCallback(() => {
    if (!baseBars.length) return;
    const curIdx = Math.max(0, findCursorIndexAtOrBefore(baseBars, cursorTs));
    let foundIdx = -1;

    for (let i = curIdx + 1; i < baseBars.length; i++) {
      const b = baseBars[i];
      if (isNyWeekend(b.time)) continue;
      const d = getNyDateIso(b.time);
      const min = getNyMinutesOfDay(b.time);
      const prevMin = getNyMinutesOfDay(baseBars[i - 1].time);
      const prevDate = getNyDateIso(baseBars[i - 1].time);

      const hitsMacro = ICT_MACRO_WINDOWS.some(
        (m) =>
          (d === prevDate && prevMin < m.startMin && min >= m.startMin) ||
          (d !== prevDate && min >= m.startMin),
      );
      if (hitsMacro) {
        foundIdx = i;
        break;
      }
    }

    if (foundIdx < 0) {
      void handleNextSession();
      return;
    }

    const targetTs = baseBars[foundIdx].time;
    setIsPlaying(false);
    setGoToOpen(false);
    if (targetTs > cursorTs && (openTrade || pendingOrder)) {
      const stepBars = getBaseBarsInWindow(baseBars, cursorTs, targetTs);
      advanceExecutionBars(stepBars, false);
    }
    setCursorTs(targetTs);
  }, [baseBars, cursorTs, openTrade, pendingOrder, advanceExecutionBars]);

  // Input-safe keyboard shortcuts + Escape dismissal for Go To & Lesson Drawer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (goToOpen) setGoToOpen(false);
        if (dataMenuOpen) setDataMenuOpen(false);
        if (lessonDrawerOpen) setLessonDrawerOpen(false);
        return;
      }
      if (isEditableEventTarget(e.target)) return;
      const key = e.key.toLowerCase();
      if (e.code === 'Space' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        stepForward(1);
      } else if (e.shiftKey && e.key === 'ArrowRight') {
        e.preventDefault();
        stepForward(1);
      } else if (e.shiftKey && key === 'z') {
        e.preventDefault();
        jumpToNextEtWindow(20 * 60, false);
      } else if (e.shiftKey && key === 'i') {
        e.preventDefault();
        jumpToNextEtWindow(2 * 60, false);
      } else if (e.shiftKey && key === 'l') {
        e.preventDefault();
        jumpToNextEtWindow(8 * 60 + 30, false);
      } else if (e.shiftKey && key === 'n') {
        e.preventDefault();
        jumpToNextEtWindow(10 * 60, false);
      } else if (e.shiftKey && key === 'w') {
        e.preventDefault();
        jumpToNextEtWindow(8 * 60 + 30, true);
      } else if (key === 'n' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
        jumpToNy0930();
      } else if (key === 'z' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
        void handleNextSession();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    if (!goToOpen && !dataMenuOpen) return;
    const closeMenus = () => {
      setGoToOpen(false);
      setDataMenuOpen(false);
    };
    window.addEventListener('scroll', closeMenus, true);
    window.addEventListener('resize', closeMenus);
    return () => {
      window.removeEventListener('scroll', closeMenus, true);
      window.removeEventListener('resize', closeMenus);
    };
  }, [goToOpen, dataMenuOpen]);

  useEffect(() => {
    if (labMode !== 'prop' || !propAttempt || !currentBaseBar) return;
    const res = evaluatePropBarTick(propAttempt, {
      barEpoch: currentBaseBar.time,
      barPrice: currentBaseBar.close,
      unrealizedPnl,
      hasOpenPosition: Boolean(openTrade),
      usedMinis: openTrade?.instrument === 'NQ',
    });
    if (res.attempt !== propAttempt) {
      setPropAttempt(res.attempt);
    }
    if (res.shouldAutoFlatten && openTrade) {
      setIsPlaying(false);
      const tickSz = openTrade.tickSize ?? activeTickSize;
      const exitFill = applyAdverseSlippage(
        currentBaseBar.close,
        openTrade.direction === 'LONG' ? 'SELL' : 'BUY',
        slippageTicks,
        tickSz,
      );
      settleTrade(openTrade, exitFill, 'Manual', {
        exitSlippagePts: Math.max(0, slippageTicks) * tickSz,
      });
    }
  }, [labMode, propAttempt, currentBaseBar, unrealizedPnl, openTrade, activeTickSize, slippageTicks, settleTrade]);

  const propLocked =
    labMode === 'prop' &&
    propAttempt !== null &&
    (propAttempt.status === 'SOFT_LOCKED' ||
      propAttempt.status === 'FAILED' ||
      propAttempt.status === 'PASSED_EVAL' ||
      propAttempt.status === 'PAYOUT_ELIGIBLE');
  const propMaxAllowedContracts =
    labMode === 'prop' && propAttempt
      ? activeInstrumentSymbol === 'NQ'
        ? getPropContractLimits(propAttempt).maxMinis
        : getPropContractLimits(propAttempt).maxMicros
      : Infinity;
  const sessionLocked = (oneTradePerSession && sessionOutcome !== null) || propLocked || wholeContracts > propMaxAllowedContracts;

  const openMarketOrder = (direction: 'LONG' | 'SHORT') => {
    if (!currentBaseBar || openTrade || sessionLocked || wholeContracts <= 0) return;
    const entry = applyAdverseSlippage(
      currentBaseBar.close,
      direction === 'LONG' ? 'BUY' : 'SELL',
      slippageTicks,
      activeTickSize,
    );
    const sl = direction === 'LONG' ? entry - stopPts : entry + stopPts;
    const tp = direction === 'LONG' ? entry + stopPts * rrRatio : entry - stopPts * rrRatio;
    const checklistUnchecked = !checklistState.every(Boolean);
    setPendingOrder(null);
    setOpenTrade({
      id: `trd_${Date.now()}`,
      direction,
      playbookId: labMode === 'open' ? tradePlaybookTag : playbookId,
      instrument: activeInstrumentSymbol,
      pointValue: activePointValue,
      tickSize: activeTickSize,
      contracts: wholeContracts,
      entryPrice: entry,
      stopPrice: sl,
      targetPrice: tp,
      entryEpoch: currentBaseBar.time,
      entryBarIdx: cursorIdx + 1,
      entrySlippagePts: Math.max(0, slippageTicks) * activeTickSize,
      initialRiskDist: Math.max(0.25, Math.abs(entry - sl)),
      checklistUnchecked,
      maePts: 0,
      mfePts: 0,
    });
  };

  const placePendingOrder = (direction: 'LONG' | 'SHORT', orderType: 'LIMIT' | 'STOP', entryPrice: number) => {
    if (!currentBaseBar || openTrade || sessionLocked || wholeContracts <= 0) return;
    const sl = direction === 'LONG' ? entryPrice - stopPts : entryPrice + stopPts;
    const tp = direction === 'LONG' ? entryPrice + stopPts * rrRatio : entryPrice - stopPts * rrRatio;
    const checklistUnchecked = !checklistState.every(Boolean);
    setPendingOrder({
      id: `ord_${Date.now()}`,
      direction,
      orderType,
      playbookId: labMode === 'open' ? tradePlaybookTag : playbookId,
      instrument: activeInstrumentSymbol,
      pointValue: activePointValue,
      tickSize: activeTickSize,
      contracts: wholeContracts,
      entryPrice,
      stopPrice: sl,
      targetPrice: tp,
      createdEpoch: currentBaseBar.time,
      checklistUnchecked,
    });
  };

  const handleExecuteDrawing = (d: DrawingObject) => {
    if (!currentBaseBar || openTrade || sessionLocked || d.points.length < 2) return;
    const isLong = d.tool === 'longpos';
    const entry = applyAdverseSlippage(
      currentBaseBar.close,
      isLong ? 'BUY' : 'SELL',
      slippageTicks,
      activeTickSize,
    );
    const rawSl = d.slPrice ?? d.points[1].price;
    const rawTp = d.tpPrice ?? (isLong ? entry + Math.abs(entry - rawSl) * 2 : entry - Math.abs(entry - rawSl) * 2);
    const sl = isLong ? Math.min(rawSl, entry - 1) : Math.max(rawSl, entry + 1);
    const tp = isLong ? Math.max(rawTp, entry + 1) : Math.min(rawTp, entry - 1);
    const dist = Math.max(1, Math.abs(entry - rawSl));
    const perUnit = dist * activePointValue + activeRtCommission;
    const qty = Math.max(1, Math.floor(riskBudget / perUnit));
    const checklistUnchecked = !checklistState.every(Boolean);
    setPendingOrder(null);
    setOpenTrade({
      id: `trd_${Date.now()}`,
      direction: isLong ? 'LONG' : 'SHORT',
      playbookId: labMode === 'open' ? tradePlaybookTag : playbookId,
      instrument: activeInstrumentSymbol,
      pointValue: activePointValue,
      tickSize: activeTickSize,
      contracts: qty,
      entryPrice: entry,
      stopPrice: sl,
      targetPrice: tp,
      entryEpoch: currentBaseBar.time,
      entryBarIdx: cursorIdx + 1,
      entrySlippagePts: Math.max(0, slippageTicks) * activeTickSize,
      initialRiskDist: Math.max(0.25, Math.abs(entry - sl)),
      checklistUnchecked,
      maePts: 0,
      mfePts: 0,
    });
  };

  const handleBracketUpdated = (id: string, patch: { entryPrice?: number; stopPrice?: number; targetPrice?: number }) => {
    if (openTrade && openTrade.id === id) {
      setOpenTrade({
        ...openTrade,
        stopPrice: patch.stopPrice ?? openTrade.stopPrice,
        targetPrice: patch.targetPrice ?? openTrade.targetPrice,
      });
    } else if (pendingOrder && pendingOrder.id === id) {
      setPendingOrder({
        ...pendingOrder,
        entryPrice: patch.entryPrice ?? pendingOrder.entryPrice,
        stopPrice: patch.stopPrice ?? pendingOrder.stopPrice,
        targetPrice: patch.targetPrice ?? pendingOrder.targetPrice,
      });
    }
  };

  const handleTakePartial = (fraction: 0.25 | 0.5) => {
    if (!openTrade || !currentBaseBar || openTrade.contracts < 2) return;
    const qty = Math.max(1, Math.min(openTrade.contracts - 1, Math.floor(openTrade.contracts * fraction)));
    const remaining = openTrade.contracts - qty;
    const tickSz = openTrade.tickSize ?? activeTickSize;
    const exitFill = applyAdverseSlippage(
      currentBaseBar.close,
      openTrade.direction === 'LONG' ? 'SELL' : 'BUY',
      slippageTicks,
      tickSz,
    );
    settleTrade(openTrade, exitFill, 'Partial', {
      qtyOverride: qty,
      exitSlippagePts: Math.max(0, slippageTicks) * tickSz,
    });
    setOpenTrade((t) => (t ? { ...t, contracts: remaining, stopPrice: t.entryPrice } : null));
  };

  const jumpToEtTime = (targetMinEt: number) => {
    if (!baseBars.length) return;
    const onDateIdx = baseBars.findIndex(
      (b) => getNyDateIso(b.time) === sessionDate && getNyMinutesOfDay(b.time) >= targetMinEt,
    );
    const fallbackIdx =
      onDateIdx >= 0
        ? onDateIdx
        : baseBars.findIndex((b) => getNyMinutesOfDay(b.time) >= targetMinEt);
    if (fallbackIdx < 0) return;
    const targetIdx = Math.min(baseBars.length - 1, Math.max(10, fallbackIdx));
    const targetTs = baseBars[targetIdx].time;
    if (replayMode === 'prop' && targetTs < cursorTs) return;
    setIsPlaying(false);
    if (targetTs > cursorTs && (openTrade || pendingOrder)) {
      const stepBars = getBaseBarsInWindow(baseBars, cursorTs, targetTs);
      advanceExecutionBars(stepBars, false);
    }
    setCursorTs(targetTs);
  };

  const jumpToNy0930 = () => jumpToEtTime(9 * 60 + 30);

  const jumpToNextFillOrExit = () => {
    if (!baseBars.length || (!openTrade && !pendingOrder)) return;
    const futureBars = getBaseBarsInWindow(
      baseBars,
      cursorTs,
      baseBars[baseBars.length - 1].time,
    );
    if (!futureBars.length) return;
    setIsPlaying(false);
    setGoToOpen(false);
    const { lastTs } = advanceExecutionBars(futureBars, true);
    setCursorTs(lastTs);
  };

  const pickRandomIntradayDate = async (excludeDate?: string): Promise<string> => {
    try {
      const validDates = await listValidIntradaySessionDates();
      const pool = validDates.filter((d) => d !== excludeDate);
      const source = pool.length > 0 ? pool : validDates;
      if (source.length > 0) {
        return source[Math.floor(Math.random() * source.length)];
      }
    } catch {
      // Fallback below
    }
    const picked = await pickRandomNdxSession(tf, excludeDate);
    return picked.dateIso;
  };

  const handleToggleBlindMode = async () => {
    if (blindMode) {
      setBlindMode(false);
      setBlindPriceOffset(0);
      const restoreDate = preBlindSessionDateRef.current || manifest?.bookmarks[0]?.dateIso || '';
      if (restoreDate && restoreDate !== sessionDate) {
        setSessionDate(restoreDate);
      }
      return;
    }
    if (sessionDate) {
      preBlindSessionDateRef.current = sessionDate;
    }
    const nextDate = await pickRandomIntradayDate(sessionDate);
    const nextCount = sessionStore.blindSessionCount + 1;
    setSessionStore((prev) => ({ ...prev, blindSessionCount: nextCount }));
    setBlindPriceOffset(pickBlindPriceOffset(`${nextDate || sessionDate}_${nextCount}`));
    setBlindMode(true);
    if (nextDate) setSessionDate(nextDate);
  };

  const handleLogSkippedSetup = (isNoTradeDay: boolean) => {
    if (blunderRetry) {
      const nextStore = recordBlunderRetry({
        originalTradeId: blunderRetry.originalTradeId,
        entryEpoch: blunderRetry.entryEpoch,
        playbookId: blunderRetry.playbookId,
        originalR: blunderRetry.originalR,
        alternateR: 0,
      });
      setLastRetryComparison(nextStore.records[0] ?? null);
      setBlunderRetry(null);
      return;
    }
    const entry = {
      id: `skip_${Date.now()}`,
      sessionDate: sessionDate || 'unknown',
      timestamp: currentBaseBar?.time ?? Math.floor(Date.now() / 1000),
      playbookId,
      reason: skipReason,
      isNoTradeDay,
    };
    setSessionStore((prev) => ({
      ...prev,
      skippedSetups: [entry, ...prev.skippedSetups].slice(0, 200),
    }));
  };

  const handleStartBlunderRetry = useCallback((trade: AnalyticsTrade) => {
    setBlunderRetry({
      originalTradeId: trade.id,
      entryEpoch: trade.entryEpoch,
      playbookId: trade.playbookId,
      originalR: trade.netR ?? trade.rMultiple,
    });
    setLastRetryComparison(null);
    pendingRetryEpochRef.current = trade.entryEpoch;
    setSessionDate(getNyDateIso(trade.entryEpoch));
    setBlindMode(true);
    setIsPlaying(false);
    setOpenTrade(null);
    setPendingOrder(null);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleImportJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const res = parseBacktestImportJson(text);
      if ('error' in res) {
        setImportStatus(res.error);
      } else {
        setClosedTrades(res.closedTrades as unknown as ClosedTrade[]);
        if (res.sessionStore) setSessionStore(res.sessionStore);
        setImportStatus(`Imported ${res.closedTrades.length} trades`);
      }
    } catch {
      setImportStatus('Failed to read import file.');
    }
    window.setTimeout(() => setImportStatus(null), 3000);
  };

  const handleActivateCustomDataset = (ds: StoredCustomDataset) => {
    const bars: OhlcvBar[] = ds.tuples.map((tp) => ({
      time: tp[0],
      open: tp[1],
      high: tp[2],
      low: tp[3],
      close: tp[4],
      volume: tp[5],
    }));
    const seen = new Set<string>();
    const dates: string[] = [];
    for (let i = 0; i < bars.length; i++) {
      const d = getNyDateIso(bars[i].time);
      if (!seen.has(d)) {
        seen.add(d);
        dates.push(d);
      }
    }
    setActiveCustomDataset({
      id: ds.id,
      name: ds.name,
      symbol: ds.symbol,
      baseTf: ds.baseTf,
      pointValue: ds.pointValue,
      rtCommission: ds.rtCommission,
      tickSize: ds.tickSize,
      bars,
      dates,
    });
    setCustomCommissionRt(ds.rtCommission);
    if (TF_SECONDS[tf] < TF_SECONDS[ds.baseTf]) {
      setTf(ds.baseTf);
    }
    if (dates.length > 0) {
      setSessionDate(dates[dates.length - 1]);
    }
  };

  const handleResetBuiltInDataset = () => {
    setActiveCustomDataset(null);
    const firstDate = manifest?.bookmarks[0]?.dateIso || manifest?.dateRange.to || '';
    if (firstDate) setSessionDate(firstDate);
  };

  const handleNextSession = async () => {
    if (activeCustomDataset && activeCustomDataset.dates.length > 0) {
      const curIdx = activeCustomDataset.dates.indexOf(sessionDate);
      const nextDate = activeCustomDataset.dates[(curIdx + 1) % activeCustomDataset.dates.length];
      if (nextDate) setSessionDate(nextDate);
      return;
    }
    if (manifest?.bookmarks.length) {
      const curIdx = manifest.bookmarks.findIndex((b) => b.dateIso === sessionDate);
      const nextBm = manifest.bookmarks[(curIdx + 1) % manifest.bookmarks.length];
      if (nextBm?.dateIso) {
        setSessionDate(nextBm.dateIso);
        return;
      }
    }
    const picked = await pickRandomNdxSession(tf, sessionDate);
    if (picked.dateIso) setSessionDate(picked.dateIso);
  };

  const handleRandomDate = async () => {
    if (activeCustomDataset && activeCustomDataset.dates.length > 0) {
      const pool = activeCustomDataset.dates.filter((d) => d !== sessionDate);
      const src = pool.length > 0 ? pool : activeCustomDataset.dates;
      setSessionDate(src[Math.floor(Math.random() * src.length)]);
      return;
    }
    const picked = await pickRandomNdxSession(tf, sessionDate);
    if (picked.dateIso) setSessionDate(picked.dateIso);
  };

  const handleModeChange = (nextMode: StudioMode) => {
    if (nextMode === 'backtest') return;
    const target =
      nextMode === 'chartlab' ? href('/tools/chartlab/') : href('/tools/delivery-suite/');
    window.location.assign(target);
  };

  const stats = useMemo(() => {
    const n = closedTrades.length;
    if (!n) return { winRate: 0, pf: 0, expR: 0, net: 0 };
    const wins = closedTrades.filter((t) => t.netPnl > 0);
    const losses = closedTrades.filter((t) => t.netPnl < 0);
    const grossWin = wins.reduce((a, t) => a + t.netPnl, 0);
    const grossLoss = Math.abs(losses.reduce((a, t) => a + t.netPnl, 0));
    const sumR = closedTrades.reduce((a, t) => a + (t.netR ?? t.rMultiple), 0);
    return {
      winRate: (wins.length / n) * 100,
      pf: grossLoss > 0 ? grossWin / grossLoss : grossWin > 0 ? 99 : 0,
      expR: sumR / n,
      net: realizedPnl,
    };
  }, [closedTrades, realizedPnl]);

  const activeBrackets: PositionBracket[] = useMemo(() => {
    const out: PositionBracket[] = [];
    const accountEquity = balance + unrealizedPnl;
    if (pendingOrder) {
      out.push({
        id: pendingOrder.id,
        direction: pendingOrder.direction,
        entryPrice: pendingOrder.entryPrice,
        stopPrice: pendingOrder.stopPrice,
        targetPrice: pendingOrder.targetPrice,
        entryEpoch: pendingOrder.createdEpoch,
        label: `${pendingOrder.contracts} ${pendingOrder.instrument}`,
        pointValue: pendingOrder.pointValue ?? activePointValue,
        contracts: pendingOrder.contracts,
        isPending: true,
        orderType: pendingOrder.orderType,
        draggable: true,
        tickSize: activeTickSize,
        accountEquity,
      });
    }
    if (openTrade) {
      out.push({
        id: openTrade.id,
        direction: openTrade.direction,
        entryPrice: openTrade.entryPrice,
        stopPrice: openTrade.stopPrice,
        targetPrice: openTrade.targetPrice,
        entryEpoch: openTrade.entryEpoch,
        label: `${openTrade.contracts} ${openTrade.instrument}`,
        pointValue: openTrade.pointValue ?? activePointValue,
        contracts: openTrade.contracts,
        isPending: false,
        draggable: true,
        tickSize: activeTickSize,
        accountEquity,
      });
    }
    return out;
  }, [pendingOrder, openTrade, activePointValue, activeTickSize, balance, unrealizedPnl]);

  const backtestCommands = useMemo<PracticeCommandItem[]>(
    () => [
      {
        id: 'bt-jump-nyam',
        group: 'Backtest Replay',
        label: 'Jump to NY AM',
        keywords: ['ny am', '08:30', 'killzone'],
        shortcut: 'Shift+L',
        run: () => jumpToNextEtWindow(getSessionStartMin('ny-am', 8 * 60 + 30), false),
      },
      {
        id: 'bt-jump-sb',
        group: 'Backtest Replay',
        label: 'Jump to Silver Bullet',
        keywords: ['silver bullet', '10:00', 'sb'],
        shortcut: 'Shift+N',
        run: () => jumpToNextEtWindow(getSessionStartMin('ny-sb-am', 10 * 60), false),
      },
      {
        id: 'bt-jump-nypm',
        group: 'Backtest Replay',
        label: 'Jump to NY PM',
        keywords: ['ny pm', '13:30', 'killzone'],
        run: () => jumpToNextEtWindow(getSessionStartMin('ny-pm', 13 * 60 + 30), false),
      },
      {
        id: 'bt-jump-macro',
        group: 'Backtest Replay',
        label: 'Next ICT Macro',
        keywords: ['macro', 'window'],
        run: jumpToNextMacro,
      },
      {
        id: 'bt-jump-fill',
        group: 'Backtest Replay',
        label: 'Next Order Fill / SL / TP',
        keywords: ['fill', 'sl', 'tp', 'exit'],
        disabled: !openTrade && !pendingOrder,
        run: jumpToNextFillOrExit,
      },
      {
        id: 'bt-toggle-blind',
        group: 'Backtest Replay',
        label: 'Toggle Blind Mode',
        keywords: ['blind', 'fto', 'offset'],
        run: () => void handleToggleBlindMode(),
      },
      {
        id: 'bt-toggle-privacy',
        group: 'Backtest Replay',
        label: 'Toggle Privacy Eye',
        keywords: ['privacy', 'eye', 'hide', 'dollars'],
        run: () => setHideDollars((v) => !v),
      },
    ],
    [jumpToNextEtWindow, jumpToNextMacro, openTrade, pendingOrder, jumpToNextFillOrExit, handleToggleBlindMode],
  );

  const equityCurveSvg = useMemo(() => {
    if (closedTrades.length < 1) return null;
    const chronological = [...closedTrades].reverse();
    const pts: number[] = [EVAL_START_BALANCE];
    let cur = EVAL_START_BALANCE;
    for (const t of chronological) {
      cur += t.netPnl;
      pts.push(cur);
    }
    const minV = Math.min(...pts);
    const maxV = Math.max(...pts);
    const span = Math.max(100, maxV - minV);
    const w = 240;
    const h = 44;
    const pathD = pts
      .map((v, i) => {
        const x = (i / (pts.length - 1)) * (w - 8) + 4;
        const y = h - 4 - ((v - minV) / span) * (h - 8);
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
    const lastColor = cur >= EVAL_START_BALANCE ? '#16a34a' : '#dc2626';
    return { w, h, pathD, lastColor };
  }, [closedTrades]);

  const canvasContextMenuItems = (payload: CanvasContextMenuPayload, close: () => void) => {
    if (!currentBaseBar) return null;
    const belowClose = payload.price < currentBaseBar.close;
    return (
      <>
        {!openTrade && !sessionLocked && wholeContracts > 0 && (
          <>
            <button
              type="button"
              className="studio-menu-item studio-num"
              onClick={() => {
                placePendingOrder('LONG', belowClose ? 'LIMIT' : 'STOP', payload.price);
                close();
              }}
            >
              Place {belowClose ? 'Buy Limit' : 'Buy Stop'} @ {payload.price.toFixed(2)}
            </button>
            <button
              type="button"
              className="studio-menu-item studio-num"
              onClick={() => {
                placePendingOrder('SHORT', belowClose ? 'STOP' : 'LIMIT', payload.price);
                close();
              }}
            >
              Place {belowClose ? 'Sell Stop' : 'Sell Limit'} @ {payload.price.toFixed(2)}
            </button>
          </>
        )}
        {replayMode === 'free' && (
          <button
            type="button"
            className="studio-menu-item"
            onClick={() => {
              setIsPlaying(false);
              if (baseBars.length > 0) {
                const targetIdx = findCursorIndexAtOrBefore(baseBars, payload.epoch);
                setCursorTs(baseBars[Math.min(baseBars.length - 1, Math.max(14, targetIdx))].time);
              }
              close();
            }}
          >
            Replay from this candle
          </button>
        )}
      </>
    );
  };

  const processScore = useMemo(
    () => computeProcessScore(closedTrades, sessionStore.skippedSetups, oneTradePerSession),
    [closedTrades, sessionStore.skippedSetups, oneTradePerSession],
  );
  const maturity = useMemo(
    () => getSampleMaturity(closedTrades.length),
    [closedTrades.length],
  );
  const blindDayNum = useMemo(() => {
    if (!visibleBars.length) return 1;
    const seen = new Set<string>();
    for (const b of visibleBars) seen.add(getNyDateIso(b.time));
    return Math.max(1, seen.size);
  }, [visibleBars]);

  const topBannerSlot = (
    <div className="bt-top-banner">
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <div className="bt-mode-switch" role="group" aria-label={t('Replay Mode')}>
          <button
            type="button"
            className={`bt-mode-btn${labMode === 'open' ? ' is-active' : ''}`}
            onClick={() => handleModeSwitch('open')}
          >
            {t('Open Replay')}
          </button>
          <button
            type="button"
            className={`bt-mode-btn${labMode === 'guided' ? ' is-active' : ''}`}
            onClick={() => handleModeSwitch('guided')}
          >
            {t('Guided Scenarios')}
          </button>
          <button
            type="button"
            className={`bt-mode-btn${labMode === 'prop' ? ' is-active' : ''}`}
            onClick={() => handleModeSwitch('prop')}
          >
            {t('Prop Challenge')}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`studio-btn${activeCustomDataset ? ' is-active' : ''}`}
          style={{ height: 24, fontSize: 11, padding: '0 7px' }}
          onClick={() => setDatasetModalOpen(true)}
          title={t('Switch or import custom CSV/JSON OHLCV dataset')}
        >
          <Database size={12} />
          <span>
            {t('Data:')}{' '}
            <bdi dir="ltr">
              {activeCustomDataset ? `${activeCustomDataset.symbol} (${activeCustomDataset.baseTf})` : 'NQ=F'}
            </bdi>{' '}
            {!activeCustomDataset && `(${t('Built-in')})`} ▾
          </span>
        </button>
        <button
          type="button"
          className={`studio-btn${blindMode ? ' is-active' : ''}`}
          style={{ height: 24, fontSize: 11, padding: '0 7px' }}
          onClick={() => void handleToggleBlindMode()}
          title="Hide date/year/symbol and load a random intraday session"
        >
          <EyeOff size={12} />
          {t('Blind Mode')}
        </button>
        <span
          className={`studio-num bt-maturity-badge is-${
            maturity.tier === 'credible' ? 'credible' : maturity.tier === 'developing' ? 'developing' : 'noise'
          }`}
        >
          <bdi dir="ltr">{closedTrades.length}/100</bdi> · {t(maturity.tier === 'credible' ? 'Credible Floor' : maturity.tier === 'developing' ? 'Developing' : 'High Noise')}
        </span>
        <button
          ref={dataMenuBtnRef}
          type="button"
          className={`studio-btn${dataMenuOpen ? ' is-active' : ''}`}
          style={{ height: 24, fontSize: 11, padding: '0 8px' }}
          aria-expanded={dataMenuOpen}
          onClick={() => setDataMenuOpen((v) => !v)}
        >
          <Download size={11} /> {t('Data / Export')} ▾
        </button>
        <input
          ref={importFileRef}
          type="file"
          accept=".json,application/json"
          style={{ display: 'none' }}
          onChange={(e) => void handleImportJsonFile(e)}
        />
        {importStatus && (
          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--studio-accent)' }}>{importStatus}</span>
        )}
      </div>
    </div>
  );

  const headerMetricsSlot = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
      <select
        aria-label={isOosActive ? oosLockTooltip : t('Select Execution Playbook')}
        title={isOosActive ? oosLockTooltip : undefined}
        disabled={isOosActive}
        value={labMode === 'open' ? 'open-scan' : playbookId}
        onChange={(e) => {
          if (isOosActive) return;
          const val = e.target.value;
          if (val === 'open-scan') {
            handleModeSwitch('open');
          } else {
            setLabMode('guided');
            handleSelectPlaybook(val as BacktestPlaybookId);
          }
        }}
        style={{
          height: 28,
          fontSize: 12,
          fontWeight: 600,
          border: '1px solid #e2e8f0',
          borderRadius: 6,
          padding: '0 8px',
          background: '#f8fafc',
          color: '#0f172a',
          maxWidth: 210,
          opacity: isOosActive ? 0.58 : 1,
          cursor: isOosActive ? 'not-allowed' : 'pointer',
        }}
      >
        <option value="open-scan">{t('Open Scan (Tag on Entry)')}</option>
        {BACKTEST_PLAYBOOKS.map((p) => (
          <option key={p.id} value={p.id}>
            {t(p.shortLabel)}
          </option>
        ))}
      </select>

      <a
        href={href(`/tools/chartlab/?storyboard=${activeGuide.storyboardId}`)}
        className="studio-btn"
        style={{
          height: 28,
          fontSize: 11.5,
          textDecoration: 'none',
          color: '#2563eb',
          whiteSpace: 'nowrap',
          flexShrink: 0,
        }}
        title={`Watch a 5-step ${activeGuide.shortLabel} example in Chart Lab`}
      >
        {t('Watch 1 Example →')}
      </a>

      <span className="studio-num bt-metric-pill">
        BAL{' '}
        <strong>
          <bdi dir="ltr" style={{ display: 'inline-block', minWidth: '5.5ch', textAlign: 'end' }}>
            {hideDollars ? '••••' : formatUsd(balance, 0)}
          </bdi>
        </strong>
      </span>
      <span className={`studio-num bt-metric-pill ${hideDollars ? '' : realizedPnl >= 0 ? 'bt-metric-pill--pos' : 'bt-metric-pill--neg'}`}>
        RP&amp;L{' '}
        <bdi dir="ltr" style={{ display: 'inline-block', minWidth: '5ch', textAlign: 'end' }}>
          {hideDollars ? '••••' : formatSignedUsd(realizedPnl, 0)}
        </bdi>
      </span>
      <span className={`studio-num bt-metric-pill ${hideDollars ? '' : unrealizedPnl >= 0 ? 'bt-metric-pill--pos' : 'bt-metric-pill--neg'}`}>
        UP&amp;L{' '}
        <bdi dir="ltr" style={{ display: 'inline-block', minWidth: '5ch', textAlign: 'end' }}>
          {hideDollars ? '••••' : formatSignedUsd(unrealizedPnl, 0)}
        </bdi>
      </span>
      <span className="studio-num bt-metric-pill bt-muted">
        MLL{' '}
        <bdi dir="ltr" style={{ display: 'inline-block', minWidth: '5.5ch', textAlign: 'end' }}>
          {hideDollars ? '••••' : formatUsd(mllFloor, 0)}
        </bdi>
      </span>
      <button
        type="button"
        className={`studio-icon-btn${hideDollars ? ' is-active' : ''}`}
        style={{ width: 26, height: 26, minWidth: 26, minHeight: 26 }}
        aria-pressed={hideDollars}
        aria-label={hideDollars ? t('Show dollar amounts') : t('Hide dollar amounts')}
        title={hideDollars ? t('Show dollar amounts') : t('Hide dollar amounts')}
        onClick={() => setHideDollars((v) => !v)}
      >
        {hideDollars ? <EyeOff size={13} /> : <Eye size={13} />}
      </button>
      <span
        className={`studio-num bt-metric-pill ${processScore.score >= 85 ? 'bt-metric-pill--pos' : processScore.score >= 65 ? 'bt-metric-pill--warn' : 'bt-metric-pill--neg'}`}
        title="Process adherence score (0-100)"
      >
        {t('Process')} <bdi dir="ltr"><strong>{processScore.score}</strong>/100</bdi>
      </span>
    </div>
  );

  const headerActionSlot = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
      <button
        type="button"
        className="studio-btn"
        onClick={() =>
          document.getElementById('backtest-wave2-analytics')?.scrollIntoView({ behavior: 'smooth' })
        }
      >
        <BarChart3 size={13} />
        {t('Edge Suite')}
      </button>
      <button
        type="button"
        className={`studio-btn${lessonDrawerOpen ? ' is-active' : ''}`}
        onClick={() => setLessonDrawerOpen((v) => !v)}
      >
        <BookOpen size={13} />
        {t('Lesson Drawer')}
      </button>
      <button type="button" className="studio-btn" onClick={() => void handleRandomDate()}>
        <Shuffle size={13} />
        {t('Random Date')}
      </button>
    </div>
  );

  const replayControlsSlot = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
      <button
        type="button"
        className={`studio-btn${selectBarCutMode ? ' is-active' : ''}`}
        disabled={replayMode === 'prop'}
        onClick={() => setSelectBarCutMode((v) => !v)}
        title={replayMode === 'prop' ? 'Disabled in $50k Prop Eval mode' : 'Click any bar on chart to cut replay start'}
      >
        <Scissors size={12} />
        {t('Select bar')}
      </button>
      {replayMode === 'free' && (
        <button
          type="button"
          className="studio-btn"
          onClick={() => {
            setIsPlaying(false);
            if (baseBars.length > 0) {
              const prevIdx = Math.max(14, cursorIdx - 1);
              setCursorTs(baseBars[prevIdx].time);
            }
          }}
          title="Rewind -1 base bar (Free Replay)"
        >
          <StepBack size={12} />
        </button>
      )}
      <input
        type="range"
        min={15}
        max={Math.max(15, baseBars.length)}
        value={Math.max(15, cursorIdx + 1)}
        disabled={replayMode === 'prop'}
        aria-label="Replay bar position"
        style={{ width: 90 }}
        onChange={(e) => {
          setIsPlaying(false);
          const idx = Math.min(baseBars.length - 1, Math.max(0, Number(e.target.value) - 1));
          if (baseBars[idx]) setCursorTs(baseBars[idx].time);
        }}
      />
      <button
        type="button"
        className={`studio-btn${isPlaying ? ' is-active' : ''}`}
        onClick={() => setIsPlaying((v) => !v)}
        title="Play / Pause replay"
      >
        {isPlaying ? <Pause size={12} /> : <Play size={12} />}
      </button>
      <button type="button" className="studio-btn" onClick={() => stepForward(1)} title="Step +1 candle (Space / Shift+Right)">
        <StepForward size={12} />
      </button>
      <button
        ref={goToBtnRef}
        type="button"
        className={`studio-btn${goToOpen ? ' is-active' : ''}`}
        aria-expanded={goToOpen}
        onClick={() => setGoToOpen((v) => !v)}
        title={t('Jump to next Killzone open or trade event')}
      >
        <span>{t('Go To')}</span>
        <ChevronDown size={11} />
      </button>
      <button
        type="button"
        className={`studio-btn${autoPause ? ' is-active' : ''}`}
        aria-pressed={autoPause}
        onClick={() => setAutoPause((v) => !v)}
        title={t('Auto-pause playback on fill, SL/TP, or Killzone open')}
      >
        {t('Auto-Pause')}
      </button>
      <button type="button" className="studio-btn" onClick={() => stepForward(10)} title="Step +10 candles">
        <FastForward size={12} />
      </button>
      <div style={{ display: 'inline-flex', gap: 2 }} role="group" aria-label="Step granularity">
        {mtfResult.effectiveTf !== baseTf ? (
          <>
            <button
              type="button"
              className={`studio-btn studio-num${stepMode === 'base' ? ' is-active' : ''}`}
              style={{ fontSize: 10.5, padding: '0 6px' }}
              onClick={() => setStepMode('base')}
              title={`Step 1 Base Bar (${baseTf})`}
            >
              {t('Step')} <bdi dir="ltr">{baseTf}</bdi>
            </button>
            <button
              type="button"
              className={`studio-btn studio-num${stepMode === 'active-tf' ? ' is-active' : ''}`}
              style={{ fontSize: 10.5, padding: '0 6px' }}
              onClick={() => setStepMode('active-tf')}
              title={`Step 1 Active TF Bar (${mtfResult.effectiveTf})`}
            >
              {t('Step')} <bdi dir="ltr">{mtfResult.effectiveTf}</bdi>
            </button>
          </>
        ) : (
          <button
            type="button"
            disabled
            className="studio-btn studio-num is-active"
            style={{ fontSize: 10.5, padding: '0 6px', opacity: 0.9 }}
            title={`Step 1 Base Bar (${baseTf})`}
          >
            {t('Step')} <bdi dir="ltr">{baseTf}</bdi>
          </button>
        )}
      </div>
      {baseTf === '5m' && (
        <span
          className="studio-num bt-metric-pill bt-muted"
          style={{ fontSize: 10.5 }}
          title="Finest stored resolution for this session date is 5m"
        >
          Base: 5m
        </span>
      )}
      <button
        type="button"
        className="studio-btn studio-num"
        onClick={() => setSpeed((s) => (s === 1 ? 2 : s === 2 ? 5 : 1))}
      >
        {speed}×
      </button>
      <button type="button" className="studio-btn studio-num" onClick={jumpToNy0930} title="Jump to NY 09:30 ET (N)">
        [N] 09:30
      </button>
      <button type="button" className="studio-btn studio-num" onClick={() => void handleNextSession()} title="Next session (Z)">
        <SkipForward size={12} />
        [Z]
      </button>
    </div>
  );

  const rightDockSlot = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
        <div style={{ display: 'flex', gap: 3 }}>
          <button
            type="button"
            className={`studio-btn${replayMode === 'free' ? ' is-active' : ''}`}
            style={{ fontSize: 10.5, height: 24, padding: '0 6px' }}
            onClick={() => setReplayMode('free')}
          >
            {t('Free Replay')}
          </button>
          <button
            type="button"
            className={`studio-btn${replayMode === 'prop' ? ' is-active' : ''}`}
            style={{ fontSize: 10.5, height: 24, padding: '0 6px' }}
            onClick={() => setReplayMode('prop')}
          >
            <bdi dir="ltr">$50k Prop Eval</bdi>
          </button>
        </div>
        <button
          type="button"
          className={`studio-btn${oneTradePerSession ? ' is-active' : ''}`}
          style={{ fontSize: 10.5, height: 24, padding: '0 6px' }}
          onClick={() => setOneTradePerSession((v) => !v)}
          title="Enforce 1 trade per session discipline"
        >
          {t('1 Trade/Sess')}
        </button>
      </div>

      <div className="bt-dock-card" style={{ overflow: 'hidden' }}>
        <button
          type="button"
          onClick={() => setChecklistOpen((v) => !v)}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '5px 8px',
            background: 'var(--studio-surface-subtle)',
            border: 0,
            color: 'var(--studio-text)',
            fontSize: 11,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <CheckSquare size={12} /> {t('Pre-Trade Checklist')} (<bdi dir="ltr">{checklistState.filter(Boolean).length}/3</bdi>)
          </span>
          {checklistOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
        </button>
        {checklistOpen && (
          <div style={{ padding: '6px 8px', display: 'flex', flexDirection: 'column', gap: 5 }}>
            {activeGuide.checklist.map((step, i) => (
              <label key={step} style={{ display: 'flex', alignItems: 'flex-start', gap: 6, fontSize: 11, color: 'var(--studio-text)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={Boolean(checklistState[i])}
                  onChange={(e) =>
                    setChecklistState((prev) => prev.map((v, idx) => (idx === i ? e.target.checked : v)))
                  }
                />
                <span>{renderBidiText(t(step))}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {sessionOutcome && (
        <div
          className={`bt-metric-pill ${sessionOutcome.kind === 'win' ? 'bt-metric-pill--pos' : 'bt-metric-pill--warn'}`}
          style={{
            padding: '6px 8px',
            borderRadius: 6,
            fontSize: 11,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 6,
          }}
        >
          <span>
            {sessionOutcome.kind === 'win'
              ? `Session Complete (${formatSignedUsd(sessionOutcome.pnl, 0)})`
              : 'Session Stop Hit — Tag mistake & advance'}
          </span>
          <button
            type="button"
            className="studio-btn"
            style={{ height: 22, fontSize: 10.5 }}
            onClick={() => void handleNextSession()}
          >
            Next 09:30
          </button>
        </div>
      )}

      <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--studio-text)' }}>{t('Execution Ticket')}</div>

      <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 11, lineHeight: 1.4 }}>
        <span>{t('Playbook Tag')}</span>
        <select
          aria-label={isOosActive ? oosLockTooltip : t('Playbook Tag')}
          title={isOosActive ? oosLockTooltip : undefined}
          disabled={isOosActive}
          value={labMode === 'open' ? tradePlaybookTag : playbookId}
          onChange={(e) => {
            if (isOosActive) return;
            const val = e.target.value as TradePlaybookTag;
            setTradePlaybookTag(val);
            if (labMode === 'guided' && val !== 'discretionary') {
              handleSelectPlaybook(val);
            }
          }}
          style={{
            width: '100%',
            padding: '4px 6px',
            border: '1px solid #cbd5e1',
            borderRadius: 4,
            background: '#ffffff',
            fontSize: 11.5,
            opacity: isOosActive ? 0.58 : 1,
            cursor: isOosActive ? 'not-allowed' : 'pointer',
          }}
        >
          {BACKTEST_PLAYBOOKS.map((p) => (
            <option key={p.id} value={p.id}>
              {t(p.shortLabel)}
            </option>
          ))}
          <option value="discretionary">{t('Discretionary / Other')}</option>
        </select>
      </label>

      {activeCustomDataset ? (
        <div className="studio-num" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 8px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 5, fontSize: 11 }}>
          <span>
            <bdi dir="ltr">{activeCustomDataset.symbol} (${activeCustomDataset.pointValue}/pt · {activeCustomDataset.tickSize} tick)</bdi>
          </span>
          <button
            type="button"
            className="studio-btn"
            style={{ height: 20, fontSize: 10, padding: '0 6px' }}
            onClick={() => setDatasetModalOpen(true)}
          >
            {t('Change')}
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 4 }}>
          {(['MNQ', 'NQ'] as const).map((sym) => (
            <button
              key={sym}
              type="button"
              className={`studio-btn${instrument === sym ? ' is-active' : ''}`}
              style={{ flex: 1, justifyContent: 'center', fontSize: 11 }}
              onClick={() => setInstrument(sym)}
            >
              <bdi dir="ltr">{CONTRACT_SPECS[sym].label}</bdi>
            </button>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 11, lineHeight: 1.4 }}>{t('Risk ($)')}
          <input type="number" min={25} step={25} value={riskBudget} onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v)) setRiskBudget(Math.max(0, v)); }} onBlur={() => setRiskBudget((v) => (Number.isFinite(v) ? Math.max(25, v) : 25))} style={{ width: '100%', padding: 4, border: '1px solid #cbd5e1', borderRadius: 4, background: '#ffffff' }} />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 11, lineHeight: 1.4 }}>{t('Stop (pts)')}
          <input type="number" min={2} step={1} value={stopPts} onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v)) setStopPts(Math.max(0, v)); }} onBlur={() => setStopPts((v) => (Number.isFinite(v) ? Math.max(2, v) : 2))} style={{ width: '100%', padding: 4, border: '1px solid #cbd5e1', borderRadius: 4, background: '#ffffff' }} />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 11, lineHeight: 1.4 }}>{t('Target (R)')}
          <input type="number" min={1} max={5} step={0.5} value={rrRatio} onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v)) setRrRatio(Math.min(5, Math.max(0, v))); }} onBlur={() => setRrRatio((v) => (Number.isFinite(v) ? Math.min(5, Math.max(1, v)) : 1))} style={{ width: '100%', padding: 4, border: '1px solid #cbd5e1', borderRadius: 4, background: '#ffffff' }} />
        </label>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 11, lineHeight: 1.4 }}>{t('Comm ($ RT)')}
          <input
            type="number"
            min={0}
            step={0.05}
            value={activeRtCommission}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (Number.isFinite(v)) {
                const safe = Math.max(0, v);
                if (activeCustomDataset) setCustomCommissionRt(safe);
                else setCommissionRt((prev) => ({ ...prev, [instrument]: safe }));
              }
            }}
            style={{ width: '100%', padding: 4, border: '1px solid #cbd5e1', borderRadius: 4, background: '#ffffff' }}
          />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 11, lineHeight: 1.4 }}>{t('Slip (ticks)')}
          <input
            type="number"
            min={0}
            max={10}
            step={1}
            value={slippageTicks}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (Number.isFinite(v)) setSlippageTicks(Math.max(0, Math.min(10, Math.round(v))));
            }}
            style={{ width: '100%', padding: 4, border: '1px solid #cbd5e1', borderRadius: 4, background: '#ffffff' }}
          />
        </label>
      </div>

      <div className="studio-num bt-dock-card" style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 8px' }}>
        <span>{t('Whole Contracts')}</span>
        <strong><bdi dir="ltr">{wholeContracts} {activeInstrumentSymbol}</bdi></strong>
      </div>

      {!openTrade ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="studio-btn studio-btn-buy"
              disabled={!currentBaseBar || wholeContracts <= 0 || sessionLocked}
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => openMarketOrder('LONG')}
            >
              <ArrowUpRight size={14} /> {t('Buy Market')}
            </button>
            <button
              type="button"
              className="studio-btn studio-btn-sell"
              disabled={!currentBaseBar || wholeContracts <= 0 || sessionLocked}
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => openMarketOrder('SHORT')}
            >
              <ArrowDownRight size={14} /> {t('Sell Market')}
            </button>
          </div>
          <div className="bt-dock-subtle" style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: 6 }}>
            <select
              aria-label="Skip setup reason"
              value={skipReason}
              onChange={(e) => setSkipReason(e.target.value as SkipReasonTag)}
              style={{ width: '100%', fontSize: 11, padding: '3px 5px', borderRadius: 4, border: '1px solid #cbd5e1', background: '#ffffff' }}
            >
              {SKIP_REASON_TAGS.map((tag) => (
                <option key={tag} value={tag}>{t(tag)}</option>
              ))}
            </select>
            <div style={{ display: 'flex', gap: 4 }}>
              <button
                type="button"
                className="studio-btn"
                style={{ flex: 1, justifyContent: 'center', fontSize: 10.5, height: 24 }}
                onClick={() => handleLogSkippedSetup(false)}
              >
                {t('Log Skipped Setup')}
              </button>
              <button
                type="button"
                className="studio-btn"
                style={{ flex: 1, justifyContent: 'center', fontSize: 10.5, height: 24 }}
                onClick={() => handleLogSkippedSetup(true)}
              >
                {t('No-Trade Day')}
              </button>
            </div>
          </div>
          {pendingOrder && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '5px 8px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 5, fontSize: 11 }}>
              <span className="studio-num">
                {pendingOrder.direction} {pendingOrder.orderType} @ {pendingOrder.entryPrice.toFixed(2)}
              </span>
              <button type="button" className="studio-btn" style={{ height: 22, fontSize: 10.5 }} onClick={() => setPendingOrder(null)}>
                {t('Cancel')}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 8, background: '#ffffff', border: '1px solid #bfdbfe', borderRadius: 6 }}>
          <div className="studio-num" style={{ fontWeight: 700 }}>
            OPEN {openTrade.direction} · {openTrade.contracts} {openTrade.instrument} @ {openTrade.entryPrice.toFixed(2)}
          </div>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="studio-btn"
              style={{ flex: 1, justifyContent: 'center', fontSize: 11 }}
              onClick={() => setOpenTrade((t) => (t ? { ...t, stopPrice: t.entryPrice } : null))}
            >
              <Shield size={12} /> {t('BE')}
            </button>
            {openTrade.contracts >= 4 && (
              <button
                type="button"
                className="studio-btn"
                style={{ flex: 1, justifyContent: 'center', fontSize: 11 }}
                onClick={() => handleTakePartial(0.25)}
              >
                <bdi dir="ltr">25%</bdi>
              </button>
            )}
            {openTrade.contracts >= 2 && (
              <button
                type="button"
                className="studio-btn"
                style={{ flex: 1, justifyContent: 'center', fontSize: 11 }}
                onClick={() => handleTakePartial(0.5)}
              >
                <bdi dir="ltr">50%</bdi>
              </button>
            )}
            <button
              type="button"
              className="studio-btn"
              style={{ flex: 1, justifyContent: 'center', fontSize: 11 }}
              onClick={() => {
                if (!currentBaseBar) return;
                const tickSz = openTrade.tickSize ?? activeTickSize;
                const exitFill = applyAdverseSlippage(
                  currentBaseBar.close,
                  openTrade.direction === 'LONG' ? 'SELL' : 'BUY',
                  slippageTicks,
                  tickSz,
                );
                settleTrade(openTrade, exitFill, 'Manual', {
                  exitSlippagePts: Math.max(0, slippageTicks) * tickSz,
                });
              }}
            >
              {t('Close')}
            </button>
          </div>
        </div>
      )}

      <div style={{ fontWeight: 700, fontSize: 12.5, marginTop: 4 }}>{t('Performance Scorecard')}</div>
      <div className="studio-num" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        <div className="bt-dock-card" style={{ padding: 6 }}>
          <div className="bt-muted" style={{ fontSize: 10.5 }}>{t('Win Rate')}</div>
          <strong><bdi dir="ltr">{stats.winRate.toFixed(0)}%</bdi></strong>
        </div>
        <div className="bt-dock-card" style={{ padding: 6 }}>
          <div className="bt-muted" style={{ fontSize: 10.5 }}>{t('Profit Factor')}</div>
          <strong><bdi dir="ltr">{stats.pf.toFixed(2)}</bdi></strong>
        </div>
        <div className="bt-dock-card" style={{ padding: 6 }}>
          <div className="bt-muted" style={{ fontSize: 10.5 }}>{t('Expectancy')}</div>
          <strong><bdi dir="ltr">{stats.expR >= 0 ? '+' : ''}{stats.expR.toFixed(2)}R</bdi></strong>
        </div>
        <div className="bt-dock-card" style={{ padding: 6 }}>
          <div className="bt-muted" style={{ fontSize: 10.5 }}>{t('Net P&L')}</div>
          <strong className={stats.net >= 0 ? 'bt-pos' : 'bt-neg'}>
            <bdi dir="ltr">{formatSignedUsd(stats.net, 2)}</bdi>
          </strong>
        </div>
        <div className="bt-dock-card" style={{ padding: 6, gridColumn: '1 / -1', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="bt-muted" style={{ fontSize: 10.5 }}>{t('Process Score')} (<bdi dir="ltr">{sessionStore.skippedSetups.length}</bdi> {t('skips')})</span>
          <strong><bdi dir="ltr">{processScore.score}/100</bdi> · {t(processScore.label)}</strong>
        </div>
      </div>

      {equityCurveSvg && (
        <div className="bt-dock-card" style={{ padding: 6 }}>
          <div className="bt-muted" style={{ fontSize: 10, marginBottom: 2 }}>Equity Curve ($50k Base)</div>
          <svg width="100%" height={equityCurveSvg.h} viewBox={`0 0 ${equityCurveSvg.w} ${equityCurveSvg.h}`} preserveAspectRatio="none">
            <path d={equityCurveSvg.pathD} fill="none" stroke={equityCurveSvg.lastColor} strokeWidth="1.75" />
          </svg>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontWeight: 700, fontSize: 12.5 }}>{t('Execution Log')} (<bdi dir="ltr">{closedTrades.length}</bdi>)</div>
        {closedTrades.length > 0 && (
          <button
            type="button"
            className="studio-btn"
            style={{ height: 22, fontSize: 10.5 }}
            onClick={() => setClosedTrades([])}
          >
            <Trash2 size={11} /> {t('Clear Trades')}
          </button>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 220, overflowY: 'auto' }}>
        {closedTrades.length === 0 && (
          <div className="bt-muted" style={{ fontSize: 11.5 }}>
            Right-click chart for Limit/Stop orders, draw a Position (Alt+L / Alt+S), or use Buy/Sell Market.
          </div>
        )}
        {closedTrades.map((trade) => {
          const maeVal = trade.maeR ?? 0;
          const mfeVal = trade.mfeR ?? 0;
          const totalExc = Math.max(0.5, maeVal + mfeVal);
          return (
            <div
              key={trade.id}
              className="bt-dock-card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
                padding: '6px 7px',
                fontSize: 11,
              }}
            >
              <button
                type="button"
                className="studio-num"
                onClick={() => {
                  setIsPlaying(false);
                  if (baseBars.length > 0) {
                    const rawIdx = findCursorIndexAtOrBefore(baseBars, trade.entryEpoch);
                    const idx = Math.max(0, Math.min(baseBars.length - 1, rawIdx));
                    setCursorTs(baseBars[idx].time);
                  }
                }}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  background: 'transparent',
                  border: 0,
                  padding: 0,
                  cursor: 'pointer',
                  textAlign: 'left',
                  color: 'var(--studio-text)',
                }}
              >
                <span>
                  <bdi dir="ltr">{trade.direction} · {trade.exitReason} ({(trade.netR ?? trade.rMultiple) >= 0 ? '+' : ''}{(trade.netR ?? trade.rMultiple).toFixed(2)}R)</bdi>
                  {((trade.commissionUsd ?? 0) > 0 || (trade.slippageUsd ?? 0) > 0) && (
                    <span className="bt-muted" style={{ fontSize: 10, marginInlineStart: 5 }}>
                      ({t('Gross')} <bdi dir="ltr">{(trade.grossR ?? trade.rMultiple) >= 0 ? '+' : ''}{(trade.grossR ?? trade.rMultiple).toFixed(2)}R</bdi>)
                    </span>
                  )}
                </span>
                <strong className={trade.netPnl >= 0 ? 'bt-pos' : 'bt-neg'}>
                  <bdi dir="ltr">{formatSignedUsd(trade.netPnl, 2)}</bdi>
                </strong>
              </button>

              <div className="studio-num bt-muted" style={{ fontSize: 10 }}>
                <bdi dir="ltr">
                  {trade.contracts} {trade.instrument} · {trade.entryPrice.toFixed(2)} → {trade.exitPrice.toFixed(2)}
                </bdi>
              </div>

              <div className="studio-num bt-muted" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10 }}>
                <span>MAE -{maeVal.toFixed(1)}R</span>
                <div style={{ flex: 1, height: 5, background: 'var(--studio-surface-subtle)', borderRadius: 3, overflow: 'hidden', display: 'flex' }}>
                  <div style={{ width: `${(maeVal / totalExc) * 100}%`, background: 'var(--studio-red)' }} />
                  <div style={{ width: `${(mfeVal / totalExc) * 100}%`, background: 'var(--studio-green)' }} />
                </div>
                <span>MFE +{mfeVal.toFixed(1)}R</span>
              </div>

              <div style={{ display: 'flex', gap: 4 }}>
                <select
                  aria-label="Setup quality"
                  value={trade.quality ?? 'A+'}
                  onChange={(e) =>
                    setClosedTrades((prev) =>
                      prev.map((x) => (x.id === trade.id ? { ...x, quality: e.target.value as TradeQuality } : x)),
                    )
                  }
                  style={{ flex: 1, fontSize: 10.5, padding: '2px 4px', borderRadius: 4 }}
                >
                  <option value="A+">Quality: A+</option>
                  <option value="B">Quality: B</option>
                  <option value="C">Quality: C</option>
                </select>
                <select
                  aria-label="Mistake tag"
                  value={trade.mistake ?? 'None'}
                  onChange={(e) =>
                    setClosedTrades((prev) =>
                      prev.map((x) => (x.id === trade.id ? { ...x, mistake: e.target.value as MistakeTag } : x)),
                    )
                  }
                  style={{ flex: 1.5, fontSize: 10.5, padding: '2px 4px', borderRadius: 4 }}
                >
                  <option value="None">Mistake: None</option>
                  <option value="Early Entry">Early Entry</option>
                  <option value="Chased">Chased</option>
                  <option value="Moved SL">Moved SL</option>
                  <option value="Overtraded">Overtraded</option>
                  <option value="Rule Break: Unchecked">Rule Break: Unchecked</option>
                </select>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 8 }}>
        <div style={{ fontWeight: 700, fontSize: 11.5, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
          <BookOpen size={12} /> {activeGuide.shortLabel} Chapters ({activeGuide.chapters.length})
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {activeGuide.chapters.slice(0, 4).map((ch) => (
            <a
              key={ch.slug}
              href={href(`/learn/${ch.slug}/`)}
              style={{ color: '#2563eb', textDecoration: 'underline', fontSize: 11.5 }}
            >
              {ch.title}
            </a>
          ))}
        </div>
      </div>
    </div>
  );

  const guideContent = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Mechanism</div>
        <p style={{ margin: '4px 0 0' }}>{activeGuide.mechanism}</p>
      </div>
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Entry Protocol</div>
        <ol style={{ margin: '4px 0 0', paddingLeft: 18 }}>
          {activeGuide.entryProtocol.map((step) => (
            <li key={step} style={{ marginBottom: 4 }}>{step}</li>
          ))}
        </ol>
      </div>
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Risk &amp; Management</div>
        <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
          {activeGuide.riskAndManagement.map((rule) => (
            <li key={rule} style={{ marginBottom: 4 }}>{rule}</li>
          ))}
        </ul>
      </div>
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#b91c1c' }}>Invalidation</div>
        <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
          {activeGuide.invalidation.map((inv) => (
            <li key={inv} style={{ marginBottom: 4 }}>{inv}</li>
          ))}
        </ul>
      </div>
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b', marginBottom: 4 }}>
          Linked Chapters ({activeGuide.chapters.length})
        </div>
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          {activeGuide.chapters.map((ch) => (
            <li key={ch.slug} style={{ marginBottom: 4 }}>
              <a href={href(`/learn/${ch.slug}/`)} style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'underline' }}>
                {ch.title}
              </a>
              <span style={{ color: '#64748b', fontSize: 11.5 }}> — {ch.role}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  return (
    <>
      {deskPlan && (
        <div className="bt-desk-handoff" role="region" aria-label={t('Pre-Market Plan')}>
          <div className="bt-desk-handoff-items">
            <strong>{t('Pre-Market Plan')}</strong>
            {!deskPlanCollapsed && (
              <>
                <span
                  className={`bt-desk-handoff-pill ${
                    deskPlan.bias === 'Bullish'
                      ? 'bt-desk-handoff-pill--bull'
                      : deskPlan.bias === 'Bearish'
                        ? 'bt-desk-handoff-pill--bear'
                        : ''
                  }`}
                >
                  {t('Bias')}: {t(deskPlan.bias)}
                </span>
                <span>
                  {t('DOL')}: <strong>{deskPlan.dol === 'Prior Day High / ERL' ? t('Prior Day High / ERL') : deskPlan.dol}</strong>
                </span>
                <span>
                  {t('Watch Level')}: <strong><bdi dir="ltr">{t(deskPlan.watchLevel)}</bdi></strong>
                </span>
                <span
                  className={`bt-desk-handoff-pill ${
                    deskPlan.newsCaution === 'Clear' ? 'bt-desk-handoff-pill--bull' : 'bt-desk-handoff-pill--warn'
                  }`}
                >
                  {deskPlan.newsCaution === 'Clear' ? t('News Filter: Clear') : t('CPI / NFP / FOMC Caution')}
                </span>
              </>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className="studio-btn"
              style={{ height: 22, fontSize: 11 }}
              onClick={() => setDeskPlanCollapsed((v) => !v)}
            >
              {deskPlanCollapsed ? t('Show Plan') : t('Collapse')}
            </button>
            <button
              type="button"
              className="studio-btn"
              aria-label={t('Dismiss Pre-Market Plan')}
              style={{ height: 22, fontSize: 11 }}
              onClick={() => setDeskPlan(null)}
            >
              <X size={12} />
            </button>
          </div>
        </div>
      )}

      {labMode === 'prop' && (
        <Suspense fallback={<div className="bt-w2-skeleton" style={{ minHeight: 140 }}>{t('Loading Prop Challenge…')}</div>}>
          <BacktestPropChallenge
            key={propAttempt ? `active-${propAttempt.id}` : 'setup'}
            attempt={propAttempt}
            unrealizedPnl={unrealizedPnl}
            onStartChallenge={(trackId: PropTrackId, opts) => {
              propSessionGenRef.current += 1;
              const gen = propSessionGenRef.current;
              const startTs = currentBaseBar?.time ?? Math.floor(Date.now() / 1000);
              const fresh = createPropAttempt(trackId, {
                startEpoch: startTs,
                softDllEnabled: opts.softDllEnabled,
                blindMode: opts.blindMode,
              });
              setOpenTrade(null);
              setPendingOrder(null);
              setReplayMode('prop');
              if (opts.blindMode && !blindMode) {
                void handleToggleBlindMode();
              }
              void appendPropEvent(fresh, {
                ts: startTs,
                type: 'START',
                note: trackId,
                equity: fresh.closedBalance,
              }).then((withHash) => {
                if (propSessionGenRef.current === gen) setPropAttempt(withHash);
              });
            }}
            onSkipNextTradingDay={() => jumpToNextEtWindow(8 * 60 + 30, true)}
            onReviewBreachCandle={(ts) => {
              setIsPlaying(false);
              setReplayMode('free');
              if (baseBars.length > 0) {
                const idx = findCursorIndexAtOrBefore(baseBars, ts);
                setCursorTs(baseBars[Math.max(0, idx)].time);
              }
            }}
            onResetChallenge={() => {
              propSessionGenRef.current += 1;
              const prevId = propAttempt?.id;
              clearActivePropAttemptPointer();
              void abandonPropAttempt(prevId);
              setIsPlaying(false);
              setPropAttempt(null);
              setOpenTrade(null);
              setPendingOrder(null);
              setSessionOutcome(null);
              setReplayMode('free');
            }}
            onAdvancePhase2={() => {
              if (!propAttempt) return;
              setPropAttempt(advanceToPhase2(propAttempt));
            }}
            onStartFundedSim={() => {
              const startTs = currentBaseBar?.time ?? Math.floor(Date.now() / 1000);
              const fresh = createPropAttempt('funded_payout_sim', {
                startEpoch: startTs,
                softDllEnabled: true,
                blindMode: propAttempt?.blindMode ?? false,
              });
              setPropAttempt(fresh);
            }}
            onClaimPayout={() => {
              if (!propAttempt) return;
              setPropAttempt(claimSimulatedPayout(propAttempt));
            }}
          />
        </Suspense>
      )}

      {blunderRetry && (
        <div className="bt-scenario-banner" role="status">
          <span>
            <strong>{t('Blunder Retry')}</strong> · {t('Original')}:{' '}
            <bdi dir="ltr">
              {blunderRetry.originalR >= 0 ? '+' : ''}
              {blunderRetry.originalR.toFixed(2)}R
            </bdi>{' '}
            — {t('Rewound 10 bars prior. Place a fresh trade or click Log Skipped Setup.')}
          </span>
          <button
            type="button"
            className="studio-btn"
            onClick={() => setBlunderRetry(null)}
          >
            {t('Exit Retry')}
          </button>
        </div>
      )}

      {lastRetryComparison && !blunderRetry && (
        <div className="bt-scenario-banner" role="status">
          <span className="studio-num">
            <strong>{t('Retry Result')}:</strong>{' '}
            {t('Original')}{' '}
            <bdi dir="ltr">
              {lastRetryComparison.originalR >= 0 ? '+' : ''}
              {lastRetryComparison.originalR.toFixed(2)}R
            </bdi>{' '}
            → {t('Alternate')}{' '}
            <bdi dir="ltr">
              {lastRetryComparison.alternateR >= 0 ? '+' : ''}
              {lastRetryComparison.alternateR.toFixed(2)}R (
              {lastRetryComparison.deltaR >= 0 ? '+' : ''}
              {lastRetryComparison.deltaR.toFixed(2)}R Δ)
            </bdi>
          </span>
          <button
            type="button"
            className="studio-btn"
            onClick={() => setLastRetryComparison(null)}
            aria-label={t('Dismiss')}
          >
            <X size={12} />
          </button>
        </div>
      )}

      {labMode === 'guided' && (
        <div className="bt-scenario-banner" role="status">
          <span>
            <strong>{t('Scenario Goal')}:</strong> {t(activeGuide.missionBarText)}
          </span>
          <span className="studio-num" style={{ fontSize: 11, opacity: 0.75 }}>
            <bdi dir="ltr">{displaySessionDate}</bdi>
          </span>
        </div>
      )}

      <AlltraChartShell
        mode="backtest"
        onModeChange={handleModeChange}
        timeframe={mtfResult.effectiveTf}
        onTimeframeChange={setTf}
        sessionDateIso={blindMode ? `Blind #${sessionStore.blindSessionCount}` : displaySessionDate}
        onSessionDateChange={setSessionDate}
        symbolLabel={
          blindMode
            ? `Blind Session #${sessionStore.blindSessionCount} · Day ${blindDayNum}`
            : activeCustomDataset
              ? activeCustomDataset.symbol
              : 'NQ=F'
        }
        blindMode={blindMode}
        blindPriceOffset={blindMode ? blindPriceOffset : 0}
        hideDollars={hideDollars}
        extraCommands={backtestCommands}
        focusEpoch={focusEpoch}
        bars={visibleBars}
        brackets={activeBrackets}
        onBracketUpdated={handleBracketUpdated}
        canvasContextMenuItems={canvasContextMenuItems}
        drawings={drawings}
        onDrawingCreated={(d) => setDrawings((prev) => [...prev, d])}
        onDrawingUpdated={(d) => setDrawings((prev) => prev.map((x) => (x.id === d.id ? d : x)))}
        onDrawingDeleted={(id) => setDrawings((prev) => prev.filter((x) => x.id !== id))}
        onExecutePosition={handleExecuteDrawing}
        selectBarCutMode={selectBarCutMode}
        onSelectBarCut={(bar) => {
          setSelectBarCutMode(false);
          setIsPlaying(false);
          if (baseBars.length > 0) {
            const targetIdx = findCursorIndexAtOrBefore(baseBars, bar.time);
            setCursorTs(baseBars[Math.min(baseBars.length - 1, Math.max(14, targetIdx))].time);
          }
        }}
        guideTitle={t('Playbook Guide')}
        guideContent={guideContent}
        topBannerSlot={topBannerSlot}
        headerMetricsSlot={headerMetricsSlot}
        headerActionSlot={headerActionSlot}
        replayControlsSlot={replayControlsSlot}
        rightDockSlot={rightDockSlot}
      />

      <ReplayEventFilmstrip
        bars={baseBars}
        cursorIdx={cursorIdx}
        cursorTs={cursorTs}
        blindMode={blindMode}
        hideDollars={hideDollars}
        trades={[
          ...closedTrades.map(
            (tr): FilmstripTradeMarker => ({
              id: tr.id,
              direction: tr.direction,
              entryEpoch: tr.entryEpoch,
              exitEpoch: tr.exitEpoch,
              netPnl: tr.netPnl,
              isOpen: false,
            }),
          ),
          ...(openTrade
            ? [
                {
                  id: openTrade.id,
                  direction: openTrade.direction,
                  entryEpoch: openTrade.entryEpoch,
                  isOpen: true,
                } satisfies FilmstripTradeMarker,
              ]
            : []),
        ]}
        onFocusEpoch={(epoch) => setFocusEpoch({ epoch, nonce: Date.now() })}
      />

      <Suspense
        fallback={
          <div className="bt-w2-skeleton">
            {t('Loading Statistical Edge Suite…')}
          </div>
        }
      >
        <BacktestWave2Analytics
          closedTrades={closedTrades}
          rulesFrozenAt={sessionStore.rulesFrozenAt ?? null}
          onToggleFreezeRules={handleToggleFreezeRules}
          onJumpToEpoch={(epoch) => setFocusEpoch({ epoch, nonce: Date.now() })}
          onRetryBlunder={handleStartBlunderRetry}
          startBalance={EVAL_START_BALANCE}
          defaultRiskPct={Math.round((riskBudget / EVAL_START_BALANCE) * 1000) / 10}
          defaultMllPct={Math.round((EVAL_TRAIL_OFFSET / EVAL_START_BALANCE) * 1000) / 10}
        />
      </Suspense>

      {datasetModalOpen && (
        <Suspense fallback={null}>
          <CustomDatasetModal
            open={datasetModalOpen}
            activeDatasetId={activeCustomDataset?.id ?? null}
            activeDatasetLabel={
              activeCustomDataset
                ? `${activeCustomDataset.name} (${activeCustomDataset.symbol} · ${activeCustomDataset.baseTf})`
                : `NQ=F (${t('Built-in')})`
            }
            onClose={() => setDatasetModalOpen(false)}
            onActivateDataset={handleActivateCustomDataset}
            onResetBuiltIn={handleResetBuiltInDataset}
          />
        </Suspense>
      )}

      {dataMenuOpen &&
        dataMenuBtnRef.current &&
        typeof document !== 'undefined' &&
        createPortal(
          <>
            <div
              style={{ position: 'fixed', inset: 0, zIndex: 9998 }}
              onClick={() => setDataMenuOpen(false)}
            />
            <div
              className="studio-portal-popover bt-goto-menu"
              style={{
                top: Math.min(window.innerHeight - 140, dataMenuBtnRef.current.getBoundingClientRect().bottom + 6),
                left: Math.min(window.innerWidth - 220, Math.max(8, dataMenuBtnRef.current.getBoundingClientRect().left)),
                minWidth: 190,
              }}
            >
              <button
                type="button"
                className="bt-goto-item"
                onClick={() => {
                  setDataMenuOpen(false);
                  triggerFileDownload(
                    `learnsmc-backtest-${new Date().toISOString().slice(0, 10)}.json`,
                    buildBacktestExportJson(closedTrades, sessionStore),
                    'application/json',
                  );
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Download size={12} /> {t('Export JSON')}
                </span>
              </button>
              <button
                type="button"
                className="bt-goto-item"
                onClick={() => {
                  setDataMenuOpen(false);
                  triggerFileDownload(
                    `learnsmc-backtest-${new Date().toISOString().slice(0, 10)}.csv`,
                    buildBacktestExportCsv(closedTrades as unknown as Record<string, unknown>[]),
                    'text/csv;charset=utf-8',
                  );
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Download size={12} /> {t('Export CSV')}
                </span>
              </button>
              <button
                type="button"
                className="bt-goto-item"
                onClick={() => {
                  setDataMenuOpen(false);
                  importFileRef.current?.click();
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Upload size={12} /> {t('Import JSON')}
                </span>
              </button>
            </div>
          </>,
          document.body,
        )}

      {goToOpen &&
        goToBtnRef.current &&
        typeof document !== 'undefined' &&
        createPortal(
          <>
            <div
              style={{ position: 'fixed', inset: 0, zIndex: 9998 }}
              onClick={() => setGoToOpen(false)}
            />
            <div
              className="studio-portal-popover bt-goto-menu"
              style={{
                bottom: Math.max(46, window.innerHeight - goToBtnRef.current.getBoundingClientRect().top + 6),
                left: Math.min(window.innerWidth - 260, Math.max(8, goToBtnRef.current.getBoundingClientRect().left)),
              }}
            >
              <button type="button" className="bt-goto-item" onClick={() => jumpToNextEtWindow(getSessionStartMin('asia', 20 * 60), false)}>
                <span>{t('Next Asia Open')} (<bdi dir="ltr">20:00 ET</bdi>)</span>
                <kbd className="bt-goto-kbd"><bdi dir="ltr">Shift+Z</bdi></kbd>
              </button>
              <button type="button" className="bt-goto-item" onClick={() => jumpToNextEtWindow(getSessionStartMin('london', 2 * 60), false)}>
                <span>{t('Next London Open')} (<bdi dir="ltr">02:00 ET</bdi>)</span>
                <kbd className="bt-goto-kbd"><bdi dir="ltr">Shift+I</bdi></kbd>
              </button>
              <button type="button" className="bt-goto-item" onClick={() => jumpToNextEtWindow(getSessionStartMin('ny-am', 8 * 60 + 30), false)}>
                <span>{t('Next NY AM Open')} (<bdi dir="ltr">08:30 ET</bdi>)</span>
                <kbd className="bt-goto-kbd"><bdi dir="ltr">Shift+L</bdi></kbd>
              </button>
              <button type="button" className="bt-goto-item" onClick={() => jumpToNextEtWindow(getSessionStartMin('ny-sb-am', 10 * 60), false)}>
                <span>{t('Next Silver Bullet')} (<bdi dir="ltr">10:00 ET</bdi>)</span>
                <kbd className="bt-goto-kbd"><bdi dir="ltr">Shift+N</bdi></kbd>
              </button>
              <button type="button" className="bt-goto-item" onClick={() => jumpToNextEtWindow(getSessionStartMin('ny-pm', 13 * 60 + 30), false)}>
                <span>{t('Next NY PM Open')} (<bdi dir="ltr">13:30 ET</bdi>)</span>
              </button>
              <button type="button" className="bt-goto-item" onClick={jumpToNextMacro}>
                <span>{t('Next ICT Macro')}</span>
              </button>
              <button type="button" className="bt-goto-item" onClick={() => jumpToNextEtWindow(getSessionStartMin('ny-am', 8 * 60 + 30), true)}>
                <span>{t('Next Trading Day')} (<bdi dir="ltr">08:30 ET</bdi>)</span>
                <kbd className="bt-goto-kbd"><bdi dir="ltr">Shift+W</bdi></kbd>
              </button>
              <button
                type="button"
                className="bt-goto-item"
                disabled={!openTrade && !pendingOrder}
                onClick={jumpToNextFillOrExit}
              >
                <span>{t('Next Order Fill / SL / TP')}</span>
              </button>
            </div>
          </>,
          document.body,
        )}

      {lessonDrawerOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <aside className="bt-lesson-drawer" aria-label={t('Lesson Drawer')}>
          <div className="bt-lesson-drawer-head">
            <div className="bt-lesson-drawer-head-text">
              <h2 className="bt-lesson-drawer-title">{t(activeGuide.title)}</h2>
              <span className="bt-lesson-drawer-kz">
                <bdi dir="ltr">{activeGuide.defaultKillzone}</bdi>
              </span>
            </div>
            <button
              type="button"
              className="studio-btn bt-lesson-drawer-close"
              aria-label={t('Close Lesson Drawer')}
              onClick={() => setLessonDrawerOpen(false)}
            >
              <X size={14} />
            </button>
          </div>

          <div className="bt-lesson-drawer-body">
            <div>
              <a
                href={href(`/learn/${activeGuide.chapterSlug}/`)}
                target="_blank"
                rel="noopener noreferrer"
                className="bt-lesson-drawer-primary"
              >
                {t('Open Full Chapter')} ↗
              </a>
            </div>

            <div className="bt-lesson-drawer-section">
              <div className="bt-lesson-drawer-label">{t('Concept Cue')}</div>
              <p style={{ margin: 0, lineHeight: 1.55 }}>{t(activeGuide.cue)}</p>
            </div>

            <div className="bt-lesson-drawer-section">
              <div className="bt-lesson-drawer-label">
                {t('Pre-Trade Checklist')} (<bdi dir="ltr">{checklistState.filter(Boolean).length}/3</bdi>)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {activeGuide.checklist.map((step, i) => (
                  <label key={step} style={{ display: 'flex', alignItems: 'flex-start', gap: 7, fontSize: 12, cursor: 'pointer', lineHeight: 1.45 }}>
                    <input
                      type="checkbox"
                      checked={Boolean(checklistState[i])}
                      onChange={(e) =>
                        setChecklistState((prev) => prev.map((v, idx) => (idx === i ? e.target.checked : v)))
                      }
                    />
                    <span>{renderBidiText(t(step))}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="bt-lesson-drawer-section">
              <div className="bt-lesson-drawer-label">{t('Skip / No-Trade If...')}</div>
              <ul className="bt-lesson-drawer-list">
                {activeGuide.invalidations.map((inv) => (
                  <li key={inv} style={{ marginBottom: 4 }}>{t(inv)}</li>
                ))}
              </ul>
              <button
                type="button"
                className="bt-lesson-drawer-secondary"
                onClick={() => handleLogSkippedSetup(false)}
              >
                {t('Log Skipped Setup')}
              </button>
            </div>

            <div className="bt-lesson-drawer-section">
              <div className="bt-lesson-drawer-label">{t('Remedial Chapters by Mistake')}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {activeGuide.remedialChapters.map((rem) => (
                  <div key={rem.chapterSlug} style={{ fontSize: 12 }}>
                    <span style={{ opacity: 0.75 }}>{t(rem.mistakeTag)}: </span>
                    <a
                      href={href(`/learn/${rem.chapterSlug}/`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bt-lesson-drawer-link"
                    >
                      {t(rem.title)} ↗
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>,
          document.body,
        )}
    </>
  );
};

export default BacktestLabWorkspace;
