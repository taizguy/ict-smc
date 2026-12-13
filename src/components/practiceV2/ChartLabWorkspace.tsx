import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Hand,
  Lightbulb,
  Play,
  Shuffle,
  Sparkles,
  StepForward,
  Trophy,
  X,
} from 'lucide-react';
import { useTranslation } from '../../i18n/TranslationProvider';
import {
  loadNdxBars,
  loadNdxManifest,
  type NdxTimeframe,
  type OhlcvBar,
} from '../../data/marketData/ndx100Store';
import { AlltraChartShell } from '../studioChart/AlltraChartShell';
import type { ChartOverlay, DrawingObject, StudioMode } from '../studioChart/types';
import {
  buildGhostExampleOverlay,
  buildXrayOverlays,
  CHART_LAB_DRILLS,
  detectPatternsForDrill,
  findVerifiedAnchorWindow,
  getDrillMeta,
  gradeUserDrawing,
  type DrillSlug,
  type GradeFeedback,
} from '../../utils/studioChart/smcRuleEngine';
import {
  buildStoryboardVisuals,
  ENTRY_MODEL_STORYBOARDS,
  type StoryboardModelId,
  type StoryboardVariant,
} from '../../data/studioChart/entryModelStoryboards';

export interface ChartLabWorkspaceProps {
  slug: string;
  onBackToHub?: () => void;
  onSelectDrill?: (nextSlug: string) => void;
}

const STORAGE_KEY = 'learnsmc_chartlab_v2';

interface MasteryState {
  masteredDrillIds: string[];
  lastPracticeDate: string;
  streakDays: number;
}

function readMastery(): MasteryState {
  if (typeof window === 'undefined') {
    return { masteredDrillIds: [], lastPracticeDate: '', streakDays: 0 };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { masteredDrillIds: [], lastPracticeDate: '', streakDays: 0 };
    return JSON.parse(raw) as MasteryState;
  } catch {
    return { masteredDrillIds: [], lastPracticeDate: '', streakDays: 0 };
  }
}

function recordMasteredDrill(slug: string): MasteryState {
  const prev = readMastery();
  const today = new Date().toISOString().slice(0, 10);
  const set = new Set(prev.masteredDrillIds);
  set.add(slug);
  let streak = prev.streakDays || 0;
  if (prev.lastPracticeDate !== today) {
    const yesterday = new Date(Date.now() - 86400_000).toISOString().slice(0, 10);
    streak = prev.lastPracticeDate === yesterday ? streak + 1 : 1;
  }
  const next: MasteryState = {
    masteredDrillIds: [...set],
    lastPracticeDate: today,
    streakDays: Math.max(1, streak),
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

function tfMinutes(tf: NdxTimeframe): number {
  switch (tf) {
    case '1m': return 1;
    case '5m': return 5;
    case '15m': return 15;
    case '1h': return 60;
    case '4h': return 240;
    case '1d': return 1440;
  }
}

const TRACK_GROUPS = [
  { track: 1, label: 'Track 1 · Structure & Liquidity' },
  { track: 2, label: 'Track 2 · Imbalances & PD Arrays' },
  { track: 3, label: 'Track 3 · Time & Dealing Ranges' },
  { track: 4, label: 'Track 4 · Entry Models & Traps' },
] as const;

export const ChartLabWorkspace: React.FC<ChartLabWorkspaceProps> = ({
  slug,
  onSelectDrill,
}) => {
  const { href } = useTranslation();
  const drill = useMemo(() => getDrillMeta(slug), [slug]);
  const activeSlug = drill.slug as DrillSlug;

  const [tf, setTf] = useState<NdxTimeframe>(drill.recommendedTf);
  const [sessionDate, setSessionDate] = useState<string>('');
  const [windowPickIdx, setWindowPickIdx] = useState<number>(0);
  const [allBars, setAllBars] = useState<OhlcvBar[]>([]);
  const [isNoTradeSession, setIsNoTradeSession] = useState<boolean>(false);

  const [blindMode, setBlindMode] = useState(false);
  const [blindCount, setBlindCount] = useState(0);
  const [xrayOn, setXrayOn] = useState(false);
  const [ghostExample, setGhostExample] = useState<{ overlay: ChartOverlay | null; note: string } | null>(null);

  const [drawings, setDrawings] = useState<DrawingObject[]>([]);
  const [caughtIds, setCaughtIds] = useState<Set<string>>(() => new Set());
  const [lastFeedback, setLastFeedback] = useState<{
    drawingId: string;
    feedback: GradeFeedback;
  } | null>(null);
  const [mastery, setMastery] = useState<MasteryState>(() => readMastery());

  // Watch Example (Storyboard) mode
  const [watchExampleMode, setWatchExampleMode] = useState(false);
  const [sbModelId, setSbModelId] = useState<StoryboardModelId>(drill.storyboardId ?? 'ict-2022');
  const [sbVariant, setSbVariant] = useState<StoryboardVariant>('A');
  const [sbStep, setSbStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [sbOutcomeBars, setSbOutcomeBars] = useState<number>(0);

  // Sync recommended TF & storyboard when drill changes
  useEffect(() => {
    setTf(drill.recommendedTf);
    if (drill.storyboardId) setSbModelId(drill.storyboardId);
    setDrawings([]);
    setCaughtIds(new Set());
    setLastFeedback(null);
    setGhostExample(null);
    setWindowPickIdx(0);
  }, [activeSlug, drill.recommendedTf, drill.storyboardId]);

  // Load verified real NQ anchor window for active drill & timeframe
  useEffect(() => {
    if (watchExampleMode) return;
    let alive = true;
    loadNdxManifest()
      .then(async (m) => {
        if (!alive) return;
        const firstMonth = m.months[0];
        const lastMonth = m.months[m.months.length - 1];
        const startEp = firstMonth?.firstEpoch ?? 0;
        const endEp = lastMonth?.lastEpoch ?? Math.floor(Date.now() / 1000);
        const rawBars = await loadNdxBars(tf, startEp, endEp);
        if (!alive || !rawBars.length) return;
        const verified = findVerifiedAnchorWindow(activeSlug, rawBars, 110, windowPickIdx);
        setAllBars(verified.bars);
        setSessionDate(verified.dateIso);
        setIsNoTradeSession(verified.isNoTradeSession);
        setBlindCount(Math.max(25, Math.floor(verified.bars.length * 0.65)));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [activeSlug, tf, windowPickIdx, watchExampleMode]);

  // X shortcut for X-Ray
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input,textarea,select')) return;
      if (e.key.toLowerCase() === 'x' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        setXrayOn((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const visibleBars = useMemo(() => {
    if (!blindMode || !allBars.length) return allBars;
    return allBars.slice(0, Math.max(15, Math.min(allBars.length, blindCount)));
  }, [allBars, blindMode, blindCount]);

  const detected = useMemo(
    () => detectPatternsForDrill(activeSlug, visibleBars, tfMinutes(tf)),
    [activeSlug, visibleBars, tf],
  );

  const xrayResult = useMemo(() => {
    if (!xrayOn || !visibleBars.length) return { overlays: [], caught: 0, total: detected.length };
    return buildXrayOverlays(
      activeSlug,
      detected,
      caughtIds,
      visibleBars[0].time,
      visibleBars[visibleBars.length - 1].time,
    );
  }, [xrayOn, activeSlug, detected, caughtIds, visibleBars]);

  const storyboardVisuals = useMemo(() => {
    if (!watchExampleMode) return null;
    return buildStoryboardVisuals(sbModelId, sbVariant, sbStep, sbOutcomeBars);
  }, [watchExampleMode, sbModelId, sbVariant, sbStep, sbOutcomeBars]);

  const evaluateDrawing = useCallback(
    (d: DrawingObject) => {
      const fb = gradeUserDrawing(activeSlug, d, detected, visibleBars);
      setLastFeedback({ drawingId: d.id, feedback: fb });
      if (fb.status === 'EXACT_MATCH' && fb.matchedId) {
        setCaughtIds((prev) => {
          const next = new Set(prev);
          next.add(fb.matchedId!);
          if (next.size >= drill.goalCount) {
            setMastery(recordMasteredDrill(activeSlug));
          }
          return next;
        });
      }
    },
    [activeSlug, detected, visibleBars, drill.goalCount],
  );

  const handleDrawingCreated = useCallback(
    (d: DrawingObject) => {
      setDrawings((prev) => [...prev, d]);
      evaluateDrawing(d);
    },
    [evaluateDrawing],
  );

  const handleDrawingUpdated = useCallback(
    (d: DrawingObject) => {
      setDrawings((prev) => prev.map((x) => (x.id === d.id ? d : x)));
      evaluateDrawing(d);
    },
    [evaluateDrawing],
  );

  const handleDrawingDeleted = useCallback((id: string) => {
    setDrawings((prev) => prev.filter((x) => x.id !== id));
    setLastFeedback((cur) => (cur?.drawingId === id ? null : cur));
  }, []);

  const handleSnapExact = () => {
    if (!lastFeedback?.feedback.snapTarget) return;
    const snap = lastFeedback.feedback.snapTarget;
    const id = lastFeedback.drawingId;
    setDrawings((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        const nextPoints =
          d.tool === 'hline' || d.tool === 'ray'
            ? [{ epoch: snap.startEpoch, price: snap.price }]
            : [
                { epoch: snap.startEpoch, price: snap.high },
                { epoch: snap.endEpoch, price: snap.low },
              ];
        const updated = { ...d, points: nextPoints };
        evaluateDrawing(updated);
        return updated;
      }),
    );
  };

  const handleShowOneExample = () => {
    const ex = buildGhostExampleOverlay(detected, caughtIds);
    setGhostExample(ex);
    if (ex.note) {
      setLastFeedback({
        drawingId: 'ghost',
        feedback: { status: 'CLOSE_EDGES', reason: ex.note },
      });
    }
  };

  const handleNoTradeDecision = () => {
    if (isNoTradeSession || detected.length === 0) {
      setCaughtIds(new Set(['no_trade_pass']));
      setMastery(recordMasteredDrill(activeSlug));
      setLastFeedback({
        drawingId: 'no_trade',
        feedback: {
          status: 'EXACT_MATCH',
          reason: 'Correct Sit-on-Hands decision: no valid Killzone sweep + MSS setup exists on this slice.',
        },
      });
    } else {
      setLastFeedback({
        drawingId: 'no_trade',
        feedback: {
          status: 'MISSING_PREREQUISITE',
          reason: `${detected.length} qualifying target(s) exist here — use "Show 1 Example" or X-Ray [X] to inspect.`,
        },
      });
    }
  };

  const handleRandomWindow = () => {
    setDrawings([]);
    setCaughtIds(new Set());
    setLastFeedback(null);
    setGhostExample(null);
    setWindowPickIdx((i) => i + 1);
  };

  const handleModeChange = (nextMode: StudioMode) => {
    if (nextMode === 'chartlab') return;
    const target =
      nextMode === 'delivery' ? href('/tools/delivery-suite/') : href('/tools/backtest/');
    window.location.assign(target);
  };

  const combinedOverlays: ChartOverlay[] = useMemo(() => {
    if (storyboardVisuals) return storyboardVisuals.overlays;
    const list = [...xrayResult.overlays];
    if (ghostExample?.overlay) list.push(ghostExample.overlay);
    return list;
  }, [storyboardVisuals, xrayResult.overlays, ghostExample]);

  const headerMetricsSlot = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'nowrap', minWidth: 0 }}>
      <select
        aria-label="Select Chart Lab drill"
        dir="ltr"
        value={activeSlug}
        onChange={(e) => {
          const next = e.target.value;
          setWatchExampleMode(false);
          if (onSelectDrill) onSelectDrill(next);
          else {
            const url = new URL(window.location.href);
            url.searchParams.set('drill', next);
            window.history.pushState({}, '', url.toString());
          }
        }}
        style={{
          height: 27,
          fontSize: 11.5,
          fontWeight: 600,
          border: '1px solid #cbd5e1',
          borderRadius: 6,
          padding: '0 6px',
          background: '#ffffff',
          color: '#0f172a',
          unicodeBidi: 'isolate',
          maxWidth: 195,
        }}
      >
        {TRACK_GROUPS.map((grp) => (
          <optgroup key={grp.track} label={grp.label}>
            {CHART_LAB_DRILLS.filter((d) => d.track === grp.track).map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.title}
              </option>
            ))}
          </optgroup>
        ))}
      </select>

      <span
        className="studio-num"
        style={{
          fontSize: 11,
          fontWeight: 700,
          padding: '3px 7px',
          borderRadius: 999,
          whiteSpace: 'nowrap',
          flexShrink: 0,
          background: caughtIds.size >= drill.goalCount ? '#dcfce7' : '#f1f5f9',
          color: caughtIds.size >= drill.goalCount ? '#15803d' : '#0f172a',
        }}
        title={drill.missionPrompt}
      >
        {caughtIds.size} / {drill.goalCount}
      </span>

      <span
        className="studio-num"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 3,
          fontSize: 11,
          fontWeight: 600,
          padding: '3px 7px',
          borderRadius: 999,
          whiteSpace: 'nowrap',
          flexShrink: 0,
          background: '#eff6ff',
          color: '#1d4ed8',
        }}
        title={`Practice streak: ${mastery.streakDays} day(s)`}
      >
        <Trophy size={11} />
        {mastery.masteredDrillIds.length} / {CHART_LAB_DRILLS.length}
      </span>

      <button
        type="button"
        className={`studio-btn${watchExampleMode ? ' is-active' : ''}`}
        onClick={() => {
          setWatchExampleMode((v) => !v);
          setSbStep(1);
          setSbOutcomeBars(0);
        }}
        title="Watch 5-step annotated entry model storyboard"
      >
        <Play size={12} />
        Watch Example
      </button>

      {!watchExampleMode && (
        <>
          <button
            type="button"
            className={`studio-btn${ghostExample ? ' is-active' : ''}`}
            onClick={handleShowOneExample}
            title="Show 1 dashed reference example on canvas"
          >
            <Lightbulb size={12} />
            1 Example
          </button>

          {(drill.track === 4 || drill.isTrapDrill) && (
            <button
              type="button"
              className="studio-btn"
              onClick={handleNoTradeDecision}
              title="Identify session with no valid sweep + displacement"
            >
              <Hand size={12} />
              No Trade
            </button>
          )}

          <button
            type="button"
            className={`studio-btn${xrayOn ? ' is-active' : ''}`}
            onClick={() => setXrayOn((v) => !v)}
            title="Toggle X-Ray pattern overlay (X)"
          >
            <Sparkles size={12} />
            X-Ray [X]
          </button>

          <button
            type="button"
            className={`studio-btn${blindMode ? ' is-active' : ''}`}
            onClick={() => setBlindMode((v) => !v)}
            title="Clip future bars to practice without hindsight"
          >
            {blindMode ? <EyeOff size={12} /> : <Eye size={12} />}
            Blind
          </button>

          {blindMode && (
            <button
              type="button"
              className="studio-btn"
              onClick={() => setBlindCount((c) => Math.min(allBars.length, c + 5))}
              title="Reveal next 5 candles"
            >
              <StepForward size={12} />
              +5
            </button>
          )}
        </>
      )}
    </div>
  );

  const headerActionSlot = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
      {drill.backtestSlug && (
        <a
          href={href(`/tools/backtest/${drill.backtestSlug === 'ict-2022-model' ? '2022-mentorship-model' : drill.backtestSlug === 'breaker-unicorn' ? 'breaker-reversal' : drill.backtestSlug}/`)}
          className="studio-btn"
          style={{ textDecoration: 'none', color: '#2563eb' }}
        >
          Trade in Backtest
          <ArrowRight size={12} />
        </a>
      )}
      {!watchExampleMode && (
        <button
          type="button"
          className="studio-btn"
          onClick={handleRandomWindow}
          title="Load another verified NQ session window"
        >
          <Shuffle size={12} />
          Random Date
        </button>
      )}
    </div>
  );

  const guideContent = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>
          {drill.trackLabel}
        </div>
        <p style={{ margin: '4px 0 0', fontWeight: 600, color: '#0f172a' }}>{drill.missionPrompt}</p>
      </div>
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>
          Definition
        </div>
        <p style={{ margin: '4px 0 0' }}>{drill.guide.definition}</p>
      </div>
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>
          Rule Checklist
        </div>
        <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
          {drill.guide.checklist.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>
          Common Traps
        </div>
        <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
          {drill.guide.commonTraps.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div style={{ paddingTop: 6, borderTop: '1px solid #e2e8f0' }}>
        <a
          href={href(drill.guide.chapterUrl)}
          style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'underline' }}
        >
          Open full curriculum chapter
        </a>
      </div>
    </div>
  );

  const feedbackStyle = (status: GradeFeedback['status']) => {
    if (status === 'EXACT_MATCH') return { bg: '#dcfce7', fg: '#15803d', tag: 'EXACT MATCH' };
    if (status === 'CLOSE_EDGES') return { bg: '#fef3c7', fg: '#92400e', tag: 'CLOSE EDGES' };
    if (status === 'WRONG_DIRECTION') return { bg: '#fee2e2', fg: '#b91c1c', tag: 'WRONG DIRECTION' };
    if (status === 'OUTSIDE_WINDOW') return { bg: '#ffedd5', fg: '#9a3412', tag: 'OUTSIDE WINDOW' };
    return { bg: '#fee2e2', fg: '#b91c1c', tag: 'MISSING PREREQUISITE' };
  };

  return (
    <div style={{ position: 'relative' }}>
      {/* Pinned 1-Line Mission Bar OR Storyboard Stepper Bar above canvas */}
      {watchExampleMode && storyboardVisuals ? (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            padding: '7px 12px',
            marginBottom: 6,
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: 8,
            fontSize: 12,
            color: '#0f172a',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <select
              aria-label="Storyboard Entry Model"
              value={sbModelId}
              onChange={(e) => {
                setSbModelId(e.target.value as StoryboardModelId);
                setSbStep(1);
                setSbOutcomeBars(0);
              }}
              style={{ height: 26, fontSize: 12, fontWeight: 600, border: '1px solid #93c5fd', borderRadius: 5, background: '#ffffff', color: '#0f172a', padding: '0 6px' }}
            >
              {ENTRY_MODEL_STORYBOARDS.map((m) => (
                <option key={m.id} value={m.id}>{m.title}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => { setSbVariant('A'); setSbOutcomeBars(0); }}
              style={{ height: 26, padding: '0 8px', borderRadius: 5, border: '1px solid #93c5fd', background: sbVariant === 'A' ? '#16a34a' : '#ffffff', color: sbVariant === 'A' ? '#ffffff' : '#0f172a', fontWeight: 600, fontSize: 11.5, cursor: 'pointer' }}
            >
              Example A: Valid A+ Setup
            </button>
            <button
              type="button"
              onClick={() => { setSbVariant('B'); setSbOutcomeBars(0); }}
              style={{ height: 26, padding: '0 8px', borderRadius: 5, border: '1px solid #93c5fd', background: sbVariant === 'B' ? '#dc2626' : '#ffffff', color: sbVariant === 'B' ? '#ffffff' : '#0f172a', fontWeight: 600, fontSize: 11.5, cursor: 'pointer' }}
            >
              Example B: No-Trade Trap
            </button>
          </div>

          <div style={{ flex: 1, minWidth: 220, fontWeight: 500 }}>
            <strong>{storyboardVisuals.stepTitle}:</strong> {storyboardVisuals.stepDetail}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <button
              type="button"
              disabled={sbStep <= 1}
              onClick={() => setSbStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4 | 5)}
              style={{ height: 26, padding: '0 7px', borderRadius: 5, border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a', cursor: 'pointer' }}
            >
              <ChevronLeft size={13} />
            </button>
            <span className="studio-num" style={{ fontWeight: 700, fontSize: 11.5 }}>Step {sbStep}/5</span>
            <button
              type="button"
              disabled={sbStep >= 5}
              onClick={() => setSbStep((s) => Math.min(5, s + 1) as 1 | 2 | 3 | 4 | 5)}
              style={{ height: 26, padding: '0 7px', borderRadius: 5, border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a', cursor: 'pointer' }}
            >
              <ChevronRight size={13} />
            </button>
            {sbStep === 5 && sbVariant === 'A' && (
              <button
                type="button"
                onClick={() => setSbOutcomeBars((n) => (n >= 20 ? 0 : 20))}
                style={{ height: 26, padding: '0 9px', borderRadius: 5, border: '1px solid #16a34a', background: '#16a34a', color: '#ffffff', fontWeight: 600, fontSize: 11.5, cursor: 'pointer' }}
              >
                {sbOutcomeBars >= 20 ? 'Reset Outcome' : 'Play Outcome (+20)'}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            padding: '6px 12px',
            marginBottom: 6,
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 8,
            fontSize: 12,
            color: '#0f172a',
          }}
        >
          <span style={{ fontWeight: 600 }}>{drill.missionBarText}</span>
          <span className="studio-num" style={{ color: '#64748b', fontSize: 11, whiteSpace: 'nowrap' }}>
            {detected.length} target(s) in window
          </span>
        </div>
      )}

      {lastFeedback && !watchExampleMode && (() => {
        const st = feedbackStyle(lastFeedback.feedback.status);
        return (
          <div
            role="status"
            style={{
              position: 'absolute',
              bottom: 44,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 45,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '5px 12px',
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 600,
              background: st.bg,
              color: st.fg,
              border: '1px solid rgba(15, 23, 42, 0.12)',
              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.12)',
              maxWidth: '90vw',
            }}
          >
            <span style={{ whiteSpace: 'nowrap' }}>{st.tag}</span>
            <span style={{ fontWeight: 500 }}>{lastFeedback.feedback.reason}</span>
            {lastFeedback.feedback.status === 'CLOSE_EDGES' && lastFeedback.feedback.snapTarget && (
              <button
                type="button"
                onClick={handleSnapExact}
                style={{
                  border: `1px solid ${st.fg}`,
                  background: '#ffffff',
                  color: st.fg,
                  borderRadius: 5,
                  padding: '2px 7px',
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                Snap Exact
              </button>
            )}
            <button
              type="button"
              aria-label="Dismiss feedback"
              onClick={() => setLastFeedback(null)}
              style={{ border: 0, background: 'transparent', cursor: 'pointer', padding: 2 }}
            >
              <X size={13} />
            </button>
          </div>
        );
      })()}

      <AlltraChartShell
        mode="chartlab"
        onModeChange={handleModeChange}
        timeframe={tf}
        onTimeframeChange={(nextTf) => {
          setTf(nextTf);
          setWindowPickIdx(0);
        }}
        sessionDateIso={sessionDate}
        onSessionDateChange={setSessionDate}
        bars={storyboardVisuals ? storyboardVisuals.bars : visibleBars}
        overlays={combinedOverlays}
        brackets={storyboardVisuals ? storyboardVisuals.brackets : []}
        drawings={watchExampleMode ? [] : drawings}
        onDrawingCreated={handleDrawingCreated}
        onDrawingUpdated={handleDrawingUpdated}
        onDrawingDeleted={handleDrawingDeleted}
        guideTitle="Lesson Guide"
        guideContent={guideContent}
        headerMetricsSlot={headerMetricsSlot}
        headerActionSlot={headerActionSlot}
      />
    </div>
  );
};

export default ChartLabWorkspace;
