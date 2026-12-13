import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  FastForward,
  Pause,
  Play,
  Scissors,
  Shield,
  Shuffle,
  SkipForward,
  StepForward,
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
import { getNyMinutesOfDay } from '../../data/marketData/sessionWindows';
import {
  BACKTEST_PLAYBOOKS,
  getPlaybookGuide,
  resolvePlaybookId,
  type BacktestPlaybookId,
} from '../../data/studioChart/backtestCurriculum';
import { AlltraChartShell } from '../studioChart/AlltraChartShell';
import type { DrawingObject, PositionBracket, StudioMode } from '../studioChart/types';

export interface BacktestLabWorkspaceProps {
  initialPresetSlug?: string;
}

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
  exitReason: 'TP' | 'SL' | 'Manual';
  rMultiple: number;
  netPnl: number;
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

  const [playbookId, setPlaybookId] = useState<BacktestPlaybookId>(() =>
    resolvePlaybookId(initialPresetSlug),
  );
  const [tf, setTf] = useState<NdxTimeframe>('5m');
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

  // Prop-firm account & journal state
  const [openTrade, setOpenTrade] = useState<OpenTrade | null>(null);
  const [closedTrades, setClosedTrades] = useState<ClosedTrade[]>([]);
  const [peakBalance, setPeakBalance] = useState<number>(EVAL_START_BALANCE);
  const [drawings, setDrawings] = useState<DrawingObject[]>([]);

  useEffect(() => {
    setPlaybookId(resolvePlaybookId(initialPresetSlug));
  }, [initialPresetSlug]);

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
    loadNdxSession(sessionDate, tf)
      .then((bars) => {
        if (!alive) return;
        setAllBars(bars);
        const startAt = Math.min(bars.length, Math.max(20, Math.floor(bars.length * 0.35)));
        setReplayIdx(startAt);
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
    (trade: OpenTrade, exitPrice: number, reason: 'TP' | 'SL' | 'Manual') => {
      const sp = CONTRACT_SPECS[trade.instrument];
      const ptsDiff =
        trade.direction === 'LONG' ? exitPrice - trade.entryPrice : trade.entryPrice - exitPrice;
      const gross = ptsDiff * sp.pointValue * trade.contracts;
      const fees = sp.rtFee * trade.contracts;
      const net = Math.round((gross - fees) * 100) / 100;
      const riskDist = Math.max(0.25, Math.abs(trade.entryPrice - trade.stopPrice));
      const rMultiple = Math.round((ptsDiff / riskDist) * 100) / 100;
      setClosedTrades((prev) => [
        {
          id: trade.id,
          direction: trade.direction,
          playbookId: trade.playbookId,
          instrument: trade.instrument,
          contracts: trade.contracts,
          entryPrice: trade.entryPrice,
          exitPrice,
          entryEpoch: trade.entryEpoch,
          entryBarIdx: trade.entryBarIdx,
          exitReason: reason,
          rMultiple,
          netPnl: net,
        },
        ...prev,
      ]);
      setOpenTrade(null);
    },
    [],
  );

  const stepForward = useCallback(
    (steps: number) => {
      if (!allBars.length) return;
      let active = openTrade;
      let nextIdx = replayIdx;
      const limit = Math.min(allBars.length, replayIdx + steps);

      while (nextIdx < limit) {
        const bar = allBars[nextIdx];
        if (active) {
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

      setReplayIdx(nextIdx);
      if (nextIdx >= allBars.length) setIsPlaying(false);
    },
    [allBars, replayIdx, openTrade, settleTrade],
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

  const openMarketOrder = (direction: 'LONG' | 'SHORT') => {
    if (!currentBar || openTrade || wholeContracts <= 0) return;
    const entry = currentBar.close;
    const sl = direction === 'LONG' ? entry - stopPts : entry + stopPts;
    const tp = direction === 'LONG' ? entry + stopPts * rrRatio : entry - stopPts * rrRatio;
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
    });
  };

  const handleExecuteDrawing = (d: DrawingObject) => {
    if (!currentBar || openTrade || d.points.length < 2) return;
    const isLong = d.tool === 'longpos';
    const entry = currentBar.close;
    const rawSl = d.slPrice ?? d.points[1].price;
    const rawTp = d.tpPrice ?? (isLong ? entry + Math.abs(entry - rawSl) * 2 : entry - Math.abs(entry - rawSl) * 2);
    const dist = Math.max(1, Math.abs(entry - rawSl));
    const perUnit = dist * spec.pointValue + spec.rtFee;
    const qty = Math.max(1, Math.floor(riskBudget / perUnit));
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
    });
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

  const activeBrackets: PositionBracket[] = openTrade
    ? [
        {
          id: openTrade.id,
          direction: openTrade.direction,
          entryPrice: openTrade.entryPrice,
          stopPrice: openTrade.stopPrice,
          targetPrice: openTrade.targetPrice,
          entryEpoch: openTrade.entryEpoch,
          label: `${openTrade.contracts} ${openTrade.instrument}`,
        },
      ]
    : [];

  const activeGuide = useMemo(() => getPlaybookGuide(playbookId), [playbookId]);

  const headerMetricsSlot = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'nowrap' }}>
      <select
        aria-label="Select Execution Playbook"
        value={playbookId}
        onChange={(e) => setPlaybookId(e.target.value as BacktestPlaybookId)}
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
        onClick={() => setSelectBarCutMode((v) => !v)}
        title="Click any bar on chart to cut replay start"
      >
        <Scissors size={12} />
        Select bar
      </button>
      <input
        type="range"
        min={15}
        max={Math.max(15, allBars.length)}
        value={replayIdx}
        aria-label="Replay bar position"
        style={{ width: 95 }}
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
          <input type="number" min={25} step={25} value={riskBudget} onChange={(e) => setRiskBudget(Number(e.target.value))} style={{ width: '100%', padding: 4, border: '1px solid #cbd5e1', borderRadius: 4, background: '#ffffff' }} />
        </label>
        <label style={{ fontSize: 11 }}>Stop (pts)
          <input type="number" min={2} step={1} value={stopPts} onChange={(e) => setStopPts(Number(e.target.value))} style={{ width: '100%', padding: 4, border: '1px solid #cbd5e1', borderRadius: 4, background: '#ffffff' }} />
        </label>
        <label style={{ fontSize: 11 }}>Target (R)
          <input type="number" min={1} max={5} step={0.5} value={rrRatio} onChange={(e) => setRrRatio(Number(e.target.value))} style={{ width: '100%', padding: 4, border: '1px solid #cbd5e1', borderRadius: 4, background: '#ffffff' }} />
        </label>
      </div>

      <div className="studio-num" style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 8px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 5 }}>
        <span>Whole Contracts</span>
        <strong>{wholeContracts} {instrument}</strong>
      </div>

      {!openTrade ? (
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className="studio-btn"
            disabled={!currentBar || wholeContracts <= 0}
            style={{ flex: 1, justifyContent: 'center', background: '#16a34a', color: '#ffffff', borderColor: '#16a34a' }}
            onClick={() => openMarketOrder('LONG')}
          >
            <ArrowUpRight size={14} /> Buy Market
          </button>
          <button
            type="button"
            className="studio-btn"
            disabled={!currentBar || wholeContracts <= 0}
            style={{ flex: 1, justifyContent: 'center', background: '#111827', color: '#ffffff', borderColor: '#111827' }}
            onClick={() => openMarketOrder('SHORT')}
          >
            <ArrowDownRight size={14} /> Sell Market
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 8, background: '#ffffff', border: '1px solid #bfdbfe', borderRadius: 6 }}>
          <div className="studio-num" style={{ fontWeight: 700 }}>
            OPEN {openTrade.direction} · {openTrade.contracts} {openTrade.instrument} @ {openTrade.entryPrice.toFixed(2)}
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="studio-btn"
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => setOpenTrade((t) => (t ? { ...t, stopPrice: t.entryPrice } : null))}
            >
              <Shield size={12} /> Move SL to BE
            </button>
            <button
              type="button"
              className="studio-btn"
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => currentBar && settleTrade(openTrade, currentBar.close, 'Manual')}
            >
              Close Position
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

      <div style={{ fontWeight: 700, fontSize: 12.5 }}>Execution Log ({closedTrades.length})</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 170, overflowY: 'auto' }}>
        {closedTrades.length === 0 && (
          <div style={{ color: '#64748b', fontSize: 11.5 }}>
            Draw a Long/Short Position (Alt+L / Alt+S) &amp; click Execute, or use Buy/Sell Market.
          </div>
        )}
        {closedTrades.map((t) => (
          <button
            key={t.id}
            type="button"
            className="studio-num"
            onClick={() => {
              setIsPlaying(false);
              setReplayIdx(Math.min(allBars.length, Math.max(15, t.entryBarIdx)));
            }}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '5px 7px',
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 5,
              cursor: 'pointer',
              fontSize: 11,
              textAlign: 'left',
            }}
          >
            <span>{t.direction} · {t.exitReason} ({t.rMultiple >= 0 ? '+' : ''}{t.rMultiple.toFixed(2)}R)</span>
            <strong style={{ color: t.netPnl >= 0 ? '#16a34a' : '#dc2626' }}>
              {t.netPnl >= 0 ? '+' : ''}${t.netPnl.toFixed(2)}
            </strong>
          </button>
        ))}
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
      headerMetricsSlot={headerMetricsSlot}
      headerActionSlot={headerActionSlot}
      replayControlsSlot={replayControlsSlot}
      rightDockSlot={rightDockSlot}
    />
  );
};

export default BacktestLabWorkspace;
