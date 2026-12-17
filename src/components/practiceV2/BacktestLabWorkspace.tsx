import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  CheckSquare,
  ChevronDown,
  ChevronRight,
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
} from 'lucide-react';
import { useTranslation } from '../../i18n/TranslationProvider';
import {
  loadNdxManifest,
  loadNdxSession,
  pickRandomNdxSession,
  type NdxManifest,
  type NdxTimeframe,
  type OhlcvBar,
} from '../../data/marketData/ndx100Store';
import { getNyDateIso, getNyMinutesOfDay } from '../../data/marketData/sessionWindows';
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
  StudioMode,
} from '../studioChart/types';

export interface BacktestLabWorkspaceProps {
  initialPresetSlug?: string;
}

type TradeQuality = 'A+' | 'B' | 'C';
type MistakeTag = 'None' | 'Early Entry' | 'Chased' | 'Moved SL' | 'Overtraded';

interface OpenTrade {
  id: string;
  direction: 'LONG' | 'SHORT';
  playbookId: BacktestPlaybookId;
  instrument: 'MNQ' | 'NQ';
  contracts: number;
  entryPrice: number;
  stopPrice: number;
  targetPrice: number;
  entryEpoch: number;
  entryBarIdx: number;
  maePts: number;
  mfePts: number;
}

interface PendingOrder {
  id: string;
  direction: 'LONG' | 'SHORT';
  orderType: 'LIMIT' | 'STOP';
  playbookId: BacktestPlaybookId;
  instrument: 'MNQ' | 'NQ';
  contracts: number;
  entryPrice: number;
  stopPrice: number;
  targetPrice: number;
  createdEpoch: number;
}

interface ClosedTrade {
  id: string;
  direction: 'LONG' | 'SHORT';
  playbookId: BacktestPlaybookId;
  instrument: 'MNQ' | 'NQ';
  contracts: number;
  entryPrice: number;
  exitPrice: number;
  entryEpoch: number;
  entryBarIdx: number;
  exitReason: 'TP' | 'SL' | 'Partial' | 'Manual';
  rMultiple: number;
  netPnl: number;
  maeR?: number;
  mfeR?: number;
  quality?: TradeQuality;
  mistake?: MistakeTag;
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
const CONTRACT_SPECS = {
  MNQ: { label: 'MNQ ($2/pt · $1.20 RT)', pointValue: 2, rtFee: 1.2 },
  NQ: { label: 'NQ ($20/pt · $4.00 RT)', pointValue: 20, rtFee: 4.0 },
} as const;

export const BacktestLabWorkspace: React.FC<BacktestLabWorkspaceProps> = ({
  initialPresetSlug = 'ict-2022-model',
}) => {
  const { href } = useTranslation();

  const initialPlaybookId = resolvePlaybookId(initialPresetSlug);
  const [playbookId, setPlaybookId] = useState<BacktestPlaybookId>(initialPlaybookId);
  const [tf, setTf] = useState<NdxTimeframe>(() => getPlaybookGuide(initialPlaybookId).defaultTf);
  const [sessionDate, setSessionDate] = useState<string>('');
  const [manifest, setManifest] = useState<NdxManifest | null>(null);
  const [allBars, setAllBars] = useState<OhlcvBar[]>([]);
  const [replayIdx, setReplayIdx] = useState<number>(40);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<1 | 2 | 5>(1);
  const [selectBarCutMode, setSelectBarCutMode] = useState<boolean>(false);

  // Order ticket state
  const [instrument, setInstrument] = useState<'MNQ' | 'NQ'>('MNQ');
  const [riskBudget, setRiskBudget] = useState<number>(250);
  const [stopPts, setStopPts] = useState<number>(20);
  const [rrRatio, setRrRatio] = useState<number>(2);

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

  const activeGuide = useMemo(() => getPlaybookGuide(playbookId), [playbookId]);
  const startMinEtRef = useRef<number>(activeGuide.startMinEt);
  startMinEtRef.current = activeGuide.startMinEt;

  const handleSelectPlaybook = useCallback(
    (nextId: BacktestPlaybookId) => {
      const nextGuide = getPlaybookGuide(nextId);
      setPlaybookId(nextId);
      setChecklistState([false, false, false]);
      setIsPlaying(false);
      startMinEtRef.current = nextGuide.startMinEt;
      if (nextGuide.defaultTf !== tf) {
        setTf(nextGuide.defaultTf);
      } else if (allBars.length > 0) {
        setReplayIdx(findReplayIndexForEtMinutes(allBars, sessionDate, nextGuide.startMinEt));
      }
    },
    [tf, allBars, sessionDate],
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
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(closedTrades.slice(0, 100)));
    } catch {
      // Ignore storage quota / private mode failures
    }
  }, [closedTrades]);

  useEffect(() => {
    let alive = true;
    loadNdxManifest()
      .then((m) => {
        if (!alive) return;
        setManifest(m);
        const firstDate = m.bookmarks[0]?.dateIso || m.dateRange.to;
        if (firstDate) setSessionDate(firstDate);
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
    loadNdxSession(sessionDate, tf)
      .then((bars) => {
        if (!alive) return;
        setAllBars(bars);
        setReplayIdx(findReplayIndexForEtMinutes(bars, sessionDate, startMinEtRef.current));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [sessionDate, tf]);

  const visibleBars = useMemo(
    () => allBars.slice(0, Math.max(1, Math.min(allBars.length, replayIdx))),
    [allBars, replayIdx],
  );
  const currentBar = visibleBars[visibleBars.length - 1] ?? null;

  const spec = CONTRACT_SPECS[instrument];
  const wholeContracts = useMemo(() => {
    const perUnit = stopPts * spec.pointValue + spec.rtFee;
    return perUnit > 0 ? Math.max(0, Math.floor(riskBudget / perUnit)) : 0;
  }, [riskBudget, stopPts, spec]);

  const realizedPnl = useMemo(
    () => closedTrades.reduce((acc, t) => acc + t.netPnl, 0),
    [closedTrades],
  );
  const balance = EVAL_START_BALANCE + realizedPnl;

  const unrealizedPnl = useMemo(() => {
    if (!openTrade || !currentBar) return 0;
    const sp = CONTRACT_SPECS[openTrade.instrument];
    const diff =
      openTrade.direction === 'LONG'
        ? currentBar.close - openTrade.entryPrice
        : openTrade.entryPrice - currentBar.close;
    return diff * sp.pointValue * openTrade.contracts;
  }, [openTrade, currentBar]);

  useEffect(() => {
    if (balance > peakBalance) setPeakBalance(balance);
  }, [balance, peakBalance]);

  const mllFloor = Math.min(
    EVAL_START_BALANCE,
    Math.max(EVAL_START_BALANCE - EVAL_TRAIL_OFFSET, peakBalance - EVAL_TRAIL_OFFSET),
  );

  const settleTrade = useCallback(
    (trade: OpenTrade, exitPrice: number, reason: 'TP' | 'SL' | 'Partial' | 'Manual', qtyOverride?: number) => {
      const sp = CONTRACT_SPECS[trade.instrument];
      const qty = qtyOverride ?? trade.contracts;
      const ptsDiff =
        trade.direction === 'LONG' ? exitPrice - trade.entryPrice : trade.entryPrice - exitPrice;
      const gross = ptsDiff * sp.pointValue * qty;
      const fees = sp.rtFee * qty;
      const net = Math.round((gross - fees) * 100) / 100;
      const riskDist = Math.max(0.25, Math.abs(trade.entryPrice - trade.stopPrice));
      const rMultiple = Math.round((ptsDiff / riskDist) * 100) / 100;
      const maeR = Math.round((trade.maePts / riskDist) * 100) / 100;
      const mfeR = Math.round((trade.mfePts / riskDist) * 100) / 100;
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
          entryBarIdx: trade.entryBarIdx,
          exitReason: reason,
          rMultiple,
          netPnl: net,
          maeR,
          mfeR,
          quality: 'A+',
          mistake: 'None',
        },
        ...prev,
      ]);
      if (!qtyOverride || qtyOverride >= trade.contracts) {
        setOpenTrade(null);
        if (oneTradePerSession) {
          setSessionOutcome({ kind: net > 0 ? 'win' : 'loss', pnl: net });
        }
      }
    },
    [oneTradePerSession],
  );

  const stepForward = useCallback(
    (steps: number) => {
      if (!allBars.length) return;
      let active: OpenTrade | null = openTrade ? { ...openTrade } : null;
      let pending: PendingOrder | null = pendingOrder ? { ...pendingOrder } : null;
      let nextIdx = replayIdx;
      const limit = Math.min(allBars.length, replayIdx + steps);

      while (nextIdx < limit) {
        const bar = allBars[nextIdx];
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
            active = {
              id: pending.id,
              direction: pending.direction,
              playbookId: pending.playbookId,
              instrument: pending.instrument,
              contracts: pending.contracts,
              entryPrice: pending.entryPrice,
              stopPrice: pending.stopPrice,
              targetPrice: pending.targetPrice,
              entryEpoch: bar.time,
              entryBarIdx: nextIdx + 1,
              maePts: 0,
              mfePts: 0,
            };
            pending = null;
            setPendingOrder(null);
            setOpenTrade(active);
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

          if (active.direction === 'LONG') {
            if (bar.low <= active.stopPrice) {
              settleTrade(active, active.stopPrice, 'SL');
              active = null;
            } else if (bar.high >= active.targetPrice) {
              settleTrade(active, active.targetPrice, 'TP');
              active = null;
            }
          } else {
            if (bar.high >= active.stopPrice) {
              settleTrade(active, active.stopPrice, 'SL');
              active = null;
            } else if (bar.low <= active.targetPrice) {
              settleTrade(active, active.targetPrice, 'TP');
              active = null;
            }
          }
        }
        nextIdx += 1;
      }

      if (active) setOpenTrade(active);
      setReplayIdx(nextIdx);
      if (nextIdx >= allBars.length) setIsPlaying(false);
    },
    [allBars, replayIdx, openTrade, pendingOrder, settleTrade],
  );

  // Auto-play timer
  useEffect(() => {
    if (!isPlaying) return;
    const ms = speed === 1 ? 650 : speed === 2 ? 320 : 120;
    const id = window.setInterval(() => stepForward(1), ms);
    return () => window.clearInterval(id);
  }, [isPlaying, speed, stepForward]);

  // Keyboard shortcuts: Shift+Right (+1 bar), N (NY 09:30), Z (Next session)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input,textarea,select')) return;
      if (e.shiftKey && e.key === 'ArrowRight') {
        e.preventDefault();
        stepForward(1);
      } else if (e.key.toLowerCase() === 'n' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        jumpToNy0930();
      } else if (e.key.toLowerCase() === 'z' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        void handleNextSession();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const sessionLocked = oneTradePerSession && sessionOutcome !== null;

  const openMarketOrder = (direction: 'LONG' | 'SHORT') => {
    if (!currentBar || openTrade || sessionLocked || wholeContracts <= 0) return;
    const entry = currentBar.close;
    const sl = direction === 'LONG' ? entry - stopPts : entry + stopPts;
    const tp = direction === 'LONG' ? entry + stopPts * rrRatio : entry - stopPts * rrRatio;
    setPendingOrder(null);
    setOpenTrade({
      id: `trd_${Date.now()}`,
      direction,
      playbookId,
      instrument,
      contracts: wholeContracts,
      entryPrice: entry,
      stopPrice: sl,
      targetPrice: tp,
      entryEpoch: currentBar.time,
      entryBarIdx: visibleBars.length,
      maePts: 0,
      mfePts: 0,
    });
  };

  const placePendingOrder = (direction: 'LONG' | 'SHORT', orderType: 'LIMIT' | 'STOP', entryPrice: number) => {
    if (!currentBar || openTrade || sessionLocked || wholeContracts <= 0) return;
    const sl = direction === 'LONG' ? entryPrice - stopPts : entryPrice + stopPts;
    const tp = direction === 'LONG' ? entryPrice + stopPts * rrRatio : entryPrice - stopPts * rrRatio;
    setPendingOrder({
      id: `ord_${Date.now()}`,
      direction,
      orderType,
      playbookId,
      instrument,
      contracts: wholeContracts,
      entryPrice,
      stopPrice: sl,
      targetPrice: tp,
      createdEpoch: currentBar.time,
    });
  };

  const handleExecuteDrawing = (d: DrawingObject) => {
    if (!currentBar || openTrade || sessionLocked || d.points.length < 2) return;
    const isLong = d.tool === 'longpos';
    const entry = currentBar.close;
    const rawSl = d.slPrice ?? d.points[1].price;
    const rawTp = d.tpPrice ?? (isLong ? entry + Math.abs(entry - rawSl) * 2 : entry - Math.abs(entry - rawSl) * 2);
    const dist = Math.max(1, Math.abs(entry - rawSl));
    const perUnit = dist * spec.pointValue + spec.rtFee;
    const qty = Math.max(1, Math.floor(riskBudget / perUnit));
    setPendingOrder(null);
    setOpenTrade({
      id: `trd_${Date.now()}`,
      direction: isLong ? 'LONG' : 'SHORT',
      playbookId,
      instrument,
      contracts: qty,
      entryPrice: entry,
      stopPrice: isLong ? Math.min(rawSl, entry - 1) : Math.max(rawSl, entry + 1),
      targetPrice: isLong ? Math.max(rawTp, entry + 1) : Math.min(rawTp, entry - 1),
      entryEpoch: currentBar.time,
      entryBarIdx: visibleBars.length,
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

  const handleTakePartial = () => {
    if (!openTrade || !currentBar || openTrade.contracts < 2) return;
    const half = Math.floor(openTrade.contracts / 2);
    const remaining = openTrade.contracts - half;
    settleTrade(openTrade, currentBar.close, 'Partial', half);
    setOpenTrade((t) => (t ? { ...t, contracts: remaining, stopPrice: t.entryPrice } : null));
  };

  const jumpToNy0930 = () => {
    if (!allBars.length) return;
    const idx = allBars.findIndex((b) => getNyMinutesOfDay(b.time) >= 9 * 60 + 30);
    if (idx >= 0) {
      setIsPlaying(false);
      setReplayIdx(Math.max(10, idx + 1));
    }
  };

  const handleNextSession = async () => {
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
    const sumR = closedTrades.reduce((a, t) => a + t.rMultiple, 0);
    return {
      winRate: (wins.length / n) * 100,
      pf: grossLoss > 0 ? grossWin / grossLoss : grossWin > 0 ? 99 : 0,
      expR: sumR / n,
      net: realizedPnl,
    };
  }, [closedTrades, realizedPnl]);

  const activeBrackets: PositionBracket[] = useMemo(() => {
    const out: PositionBracket[] = [];
    if (pendingOrder) {
      out.push({
        id: pendingOrder.id,
        direction: pendingOrder.direction,
        entryPrice: pendingOrder.entryPrice,
        stopPrice: pendingOrder.stopPrice,
        targetPrice: pendingOrder.targetPrice,
        entryEpoch: pendingOrder.createdEpoch,
        label: `${pendingOrder.contracts} ${pendingOrder.instrument}`,
        pointValue: CONTRACT_SPECS[pendingOrder.instrument].pointValue,
        contracts: pendingOrder.contracts,
        isPending: true,
        orderType: pendingOrder.orderType,
        draggable: true,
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
        pointValue: CONTRACT_SPECS[openTrade.instrument].pointValue,
        contracts: openTrade.contracts,
        isPending: false,
        draggable: true,
      });
    }
    return out;
  }, [pendingOrder, openTrade]);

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
    if (!currentBar) return null;
    const belowClose = payload.price < currentBar.close;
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
              setReplayIdx(Math.max(15, payload.barIndex + 1));
              close();
            }}
          >
            Replay from this candle
          </button>
        )}
      </>
    );
  };

  const topBannerSlot = (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        padding: '6px 12px',
        background: '#f8fafc',
        borderBottom: '1px solid #e2e8f0',
        fontSize: 12,
        color: '#0f172a',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
      }}
    >
      <span style={{ fontWeight: 600, minWidth: 0 }}>{activeGuide.missionBarText}</span>
    </div>
  );

  const headerMetricsSlot = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'nowrap' }}>
      <select
        aria-label="Select Execution Playbook"
        value={playbookId}
        onChange={(e) => handleSelectPlaybook(e.target.value as BacktestPlaybookId)}
        style={{
          height: 28,
          fontSize: 12,
          fontWeight: 600,
          border: '1px solid #e2e8f0',
          borderRadius: 6,
          padding: '0 8px',
          background: '#f8fafc',
          color: '#0f172a',
          maxWidth: 195,
        }}
      >
        {BACKTEST_PLAYBOOKS.map((p) => (
          <option key={p.id} value={p.id}>
            {p.shortLabel}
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
        Watch 1 Example →
      </a>

      <span className="studio-num" style={{ fontSize: 11.5, padding: '2px 7px', borderRadius: 5, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
        BAL <strong>${balance.toFixed(0)}</strong>
      </span>
      <span className="studio-num" style={{ fontSize: 11.5, padding: '2px 7px', borderRadius: 5, background: realizedPnl >= 0 ? '#f0fdf4' : '#fef2f2', color: realizedPnl >= 0 ? '#15803d' : '#b91c1c' }}>
        RP&amp;L {realizedPnl >= 0 ? '+' : ''}${realizedPnl.toFixed(0)}
      </span>
      <span className="studio-num" style={{ fontSize: 11.5, padding: '2px 7px', borderRadius: 5, background: unrealizedPnl >= 0 ? '#f0fdf4' : '#fef2f2', color: unrealizedPnl >= 0 ? '#15803d' : '#b91c1c' }}>
        UP&amp;L {unrealizedPnl >= 0 ? '+' : ''}${unrealizedPnl.toFixed(0)}
      </span>
      <span className="studio-num" style={{ fontSize: 11.5, padding: '2px 7px', borderRadius: 5, background: '#f8fafc', border: '1px solid #e2e8f0', color: '#475569' }}>
        MLL ${mllFloor.toFixed(0)}
      </span>
    </div>
  );

  const headerActionSlot = (
    <button type="button" className="studio-btn" onClick={() => void handleRandomDate()}>
      <Shuffle size={13} />
      Random Date
    </button>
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
        Select bar
      </button>
      {replayMode === 'free' && (
        <button
          type="button"
          className="studio-btn"
          onClick={() => {
            setIsPlaying(false);
            setReplayIdx((idx) => Math.max(15, idx - 1));
          }}
          title="Rewind -1 candle (Free Replay)"
        >
          <StepBack size={12} />
        </button>
      )}
      <input
        type="range"
        min={15}
        max={Math.max(15, allBars.length)}
        value={replayIdx}
        disabled={replayMode === 'prop'}
        aria-label="Replay bar position"
        style={{ width: 90 }}
        onChange={(e) => {
          setIsPlaying(false);
          setReplayIdx(Number(e.target.value));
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
      <button type="button" className="studio-btn" onClick={() => stepForward(1)} title="Step +1 candle (Shift+Right)">
        <StepForward size={12} />
      </button>
      <button type="button" className="studio-btn" onClick={() => stepForward(10)} title="Step +10 candles">
        <FastForward size={12} />
      </button>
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
            Free Replay
          </button>
          <button
            type="button"
            className={`studio-btn${replayMode === 'prop' ? ' is-active' : ''}`}
            style={{ fontSize: 10.5, height: 24, padding: '0 6px' }}
            onClick={() => setReplayMode('prop')}
          >
            $50k Prop Eval
          </button>
        </div>
        <button
          type="button"
          className={`studio-btn${oneTradePerSession ? ' is-active' : ''}`}
          style={{ fontSize: 10.5, height: 24, padding: '0 6px' }}
          onClick={() => setOneTradePerSession((v) => !v)}
          title="Enforce 1 trade per session discipline"
        >
          1 Trade/Sess
        </button>
      </div>

      <div style={{ border: '1px solid #e2e8f0', borderRadius: 6, background: '#ffffff', overflow: 'hidden' }}>
        <button
          type="button"
          onClick={() => setChecklistOpen((v) => !v)}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '5px 8px',
            background: '#f8fafc',
            border: 0,
            color: '#0f172a',
            fontSize: 11,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <CheckSquare size={12} /> Pre-Trade Checklist ({checklistState.filter(Boolean).length}/3)
          </span>
          {checklistOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
        </button>
        {checklistOpen && (
          <div style={{ padding: '6px 8px', display: 'flex', flexDirection: 'column', gap: 5 }}>
            {activeGuide.entryProtocol.slice(0, 3).map((step, i) => (
              <label key={step} style={{ display: 'flex', alignItems: 'flex-start', gap: 6, fontSize: 11, color: '#334155', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={Boolean(checklistState[i])}
                  onChange={(e) =>
                    setChecklistState((prev) => prev.map((v, idx) => (idx === i ? e.target.checked : v)))
                  }
                />
                <span>{step}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {sessionOutcome && (
        <div
          style={{
            padding: '6px 8px',
            borderRadius: 6,
            fontSize: 11,
            background: sessionOutcome.kind === 'win' ? '#dcfce7' : '#fef3c7',
            color: sessionOutcome.kind === 'win' ? '#166534' : '#92400e',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 6,
          }}
        >
          <span>
            {sessionOutcome.kind === 'win'
              ? `Session Complete (+$${sessionOutcome.pnl.toFixed(0)})`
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

      <div style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>Execution Ticket</div>

      <div style={{ display: 'flex', gap: 4 }}>
        {(['MNQ', 'NQ'] as const).map((sym) => (
          <button
            key={sym}
            type="button"
            className={`studio-btn${instrument === sym ? ' is-active' : ''}`}
            style={{ flex: 1, justifyContent: 'center', fontSize: 11 }}
            onClick={() => setInstrument(sym)}
          >
            {CONTRACT_SPECS[sym].label}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
        <label style={{ fontSize: 11 }}>Risk ($)
          <input type="number" min={25} step={25} value={riskBudget} onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v)) setRiskBudget(Math.max(0, v)); }} onBlur={() => setRiskBudget((v) => (Number.isFinite(v) ? Math.max(25, v) : 25))} style={{ width: '100%', padding: 4, border: '1px solid #cbd5e1', borderRadius: 4, background: '#ffffff' }} />
        </label>
        <label style={{ fontSize: 11 }}>Stop (pts)
          <input type="number" min={2} step={1} value={stopPts} onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v)) setStopPts(Math.max(0, v)); }} onBlur={() => setStopPts((v) => (Number.isFinite(v) ? Math.max(2, v) : 2))} style={{ width: '100%', padding: 4, border: '1px solid #cbd5e1', borderRadius: 4, background: '#ffffff' }} />
        </label>
        <label style={{ fontSize: 11 }}>Target (R)
          <input type="number" min={1} max={5} step={0.5} value={rrRatio} onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v)) setRrRatio(Math.min(5, Math.max(0, v))); }} onBlur={() => setRrRatio((v) => (Number.isFinite(v) ? Math.min(5, Math.max(1, v)) : 1))} style={{ width: '100%', padding: 4, border: '1px solid #cbd5e1', borderRadius: 4, background: '#ffffff' }} />
        </label>
      </div>

      <div className="studio-num" style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 8px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 5 }}>
        <span>Whole Contracts</span>
        <strong>{wholeContracts} {instrument}</strong>
      </div>

      {!openTrade ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="studio-btn studio-btn-buy"
              disabled={!currentBar || wholeContracts <= 0 || sessionLocked}
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => openMarketOrder('LONG')}
            >
              <ArrowUpRight size={14} /> Buy Market
            </button>
            <button
              type="button"
              className="studio-btn studio-btn-sell"
              disabled={!currentBar || wholeContracts <= 0 || sessionLocked}
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => openMarketOrder('SHORT')}
            >
              <ArrowDownRight size={14} /> Sell Market
            </button>
          </div>
          {pendingOrder && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '5px 8px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 5, fontSize: 11 }}>
              <span className="studio-num">
                {pendingOrder.direction} {pendingOrder.orderType} @ {pendingOrder.entryPrice.toFixed(2)}
              </span>
              <button type="button" className="studio-btn" style={{ height: 22, fontSize: 10.5 }} onClick={() => setPendingOrder(null)}>
                Cancel
              </button>
            </div>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 8, background: '#ffffff', border: '1px solid #bfdbfe', borderRadius: 6 }}>
          <div className="studio-num" style={{ fontWeight: 700 }}>
            OPEN {openTrade.direction} · {openTrade.contracts} {openTrade.instrument} @ {openTrade.entryPrice.toFixed(2)}
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            <button
              type="button"
              className="studio-btn"
              style={{ flex: 1, justifyContent: 'center', fontSize: 11 }}
              onClick={() => setOpenTrade((t) => (t ? { ...t, stopPrice: t.entryPrice } : null))}
            >
              <Shield size={12} /> BE
            </button>
            {openTrade.contracts >= 2 && (
              <button
                type="button"
                className="studio-btn"
                style={{ flex: 1, justifyContent: 'center', fontSize: 11 }}
                onClick={handleTakePartial}
              >
                50% Partial
              </button>
            )}
            <button
              type="button"
              className="studio-btn"
              style={{ flex: 1, justifyContent: 'center', fontSize: 11 }}
              onClick={() => currentBar && settleTrade(openTrade, currentBar.close, 'Manual')}
            >
              Close
            </button>
          </div>
        </div>
      )}

      <div style={{ fontWeight: 700, fontSize: 12.5, marginTop: 4 }}>Performance Scorecard</div>
      <div className="studio-num" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 5, padding: 6 }}>
          <div style={{ fontSize: 10.5, color: '#64748b' }}>Win Rate</div>
          <strong>{stats.winRate.toFixed(0)}%</strong>
        </div>
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 5, padding: 6 }}>
          <div style={{ fontSize: 10.5, color: '#64748b' }}>Profit Factor</div>
          <strong>{stats.pf.toFixed(2)}</strong>
        </div>
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 5, padding: 6 }}>
          <div style={{ fontSize: 10.5, color: '#64748b' }}>Expectancy</div>
          <strong>{stats.expR >= 0 ? '+' : ''}{stats.expR.toFixed(2)}R</strong>
        </div>
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 5, padding: 6 }}>
          <div style={{ fontSize: 10.5, color: '#64748b' }}>Net P&amp;L</div>
          <strong style={{ color: stats.net >= 0 ? '#16a34a' : '#dc2626' }}>
            {stats.net >= 0 ? '+' : ''}${stats.net.toFixed(2)}
          </strong>
        </div>
      </div>

      {equityCurveSvg && (
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 5, padding: 6 }}>
          <div style={{ fontSize: 10, color: '#64748b', marginBottom: 2 }}>Equity Curve ($50k Base)</div>
          <svg width="100%" height={equityCurveSvg.h} viewBox={`0 0 ${equityCurveSvg.w} ${equityCurveSvg.h}`} preserveAspectRatio="none">
            <path d={equityCurveSvg.pathD} fill="none" stroke={equityCurveSvg.lastColor} strokeWidth="1.75" />
          </svg>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontWeight: 700, fontSize: 12.5 }}>Execution Log ({closedTrades.length})</div>
        {closedTrades.length > 0 && (
          <button
            type="button"
            className="studio-btn"
            style={{ height: 22, fontSize: 10.5 }}
            onClick={() => setClosedTrades([])}
          >
            <Trash2 size={11} /> Clear
          </button>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 220, overflowY: 'auto' }}>
        {closedTrades.length === 0 && (
          <div style={{ color: '#64748b', fontSize: 11.5 }}>
            Right-click chart for Limit/Stop orders, draw a Position (Alt+L / Alt+S), or use Buy/Sell Market.
          </div>
        )}
        {closedTrades.map((t) => {
          const maeVal = t.maeR ?? 0;
          const mfeVal = t.mfeR ?? 0;
          const totalExc = Math.max(0.5, maeVal + mfeVal);
          return (
            <div
              key={t.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
                padding: '6px 7px',
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 5,
                fontSize: 11,
              }}
            >
              <button
                type="button"
                className="studio-num"
                onClick={() => {
                  setIsPlaying(false);
                  setReplayIdx(Math.min(allBars.length, Math.max(15, t.entryBarIdx)));
                }}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  background: 'transparent',
                  border: 0,
                  padding: 0,
                  cursor: 'pointer',
                  textAlign: 'left',
                  color: '#0f172a',
                }}
              >
                <span>{t.direction} · {t.exitReason} ({t.rMultiple >= 0 ? '+' : ''}{t.rMultiple.toFixed(2)}R)</span>
                <strong style={{ color: t.netPnl >= 0 ? '#16a34a' : '#dc2626' }}>
                  {t.netPnl >= 0 ? '+' : ''}${t.netPnl.toFixed(2)}
                </strong>
              </button>

              <div className="studio-num" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10, color: '#64748b' }}>
                <span>MAE -{maeVal.toFixed(1)}R</span>
                <div style={{ flex: 1, height: 5, background: '#f1f5f9', borderRadius: 3, overflow: 'hidden', display: 'flex' }}>
                  <div style={{ width: `${(maeVal / totalExc) * 100}%`, background: '#dc2626' }} />
                  <div style={{ width: `${(mfeVal / totalExc) * 100}%`, background: '#16a34a' }} />
                </div>
                <span>MFE +{mfeVal.toFixed(1)}R</span>
              </div>

              <div style={{ display: 'flex', gap: 4 }}>
                <select
                  aria-label="Setup quality"
                  value={t.quality ?? 'A+'}
                  onChange={(e) =>
                    setClosedTrades((prev) =>
                      prev.map((x) => (x.id === t.id ? { ...x, quality: e.target.value as TradeQuality } : x)),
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
                  value={t.mistake ?? 'None'}
                  onChange={(e) =>
                    setClosedTrades((prev) =>
                      prev.map((x) => (x.id === t.id ? { ...x, mistake: e.target.value as MistakeTag } : x)),
                    )
                  }
                  style={{ flex: 1.5, fontSize: 10.5, padding: '2px 4px', borderRadius: 4 }}
                >
                  <option value="None">Mistake: None</option>
                  <option value="Early Entry">Early Entry</option>
                  <option value="Chased">Chased</option>
                  <option value="Moved SL">Moved SL</option>
                  <option value="Overtraded">Overtraded</option>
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
    <AlltraChartShell
      mode="backtest"
      onModeChange={handleModeChange}
      timeframe={tf}
      onTimeframeChange={setTf}
      sessionDateIso={sessionDate}
      onSessionDateChange={setSessionDate}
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
      onSelectBarCut={(_bar, idx) => {
        setSelectBarCutMode(false);
        setIsPlaying(false);
        setReplayIdx(Math.max(15, idx + 1));
      }}
      guideTitle="Playbook Guide"
      guideContent={guideContent}
      topBannerSlot={topBannerSlot}
      headerMetricsSlot={headerMetricsSlot}
      headerActionSlot={headerActionSlot}
      replayControlsSlot={replayControlsSlot}
      rightDockSlot={rightDockSlot}
    />
  );
};

export default BacktestLabWorkspace;
