import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  Check,
  ChevronDown,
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
  loadContinuousNdxHistory,
  loadEarlierNdxChunk,
  type NdxTimeframe,
  type OhlcvBar,
} from '../../data/marketData/ndx100Store';
import { getNyDateIso } from '../../data/marketData/sessionWindows';
import { AlltraChartShell } from '../studioChart/AlltraChartShell';
import type {
  ChartOverlay,
  DrawingObject,
  OverlayAnatomyStep,
  StudioMode,
  VisibleChartRange,
} from '../studioChart/types';
import {
  CHART_LAB_DRILLS,
  detectPatternsForDrill,
  evaluateDrawingOnChart,
  findNoTradeTrapEpochs,
  getDrillMeta,
  type DetectedPattern,
  type DrillSlug,
  type GradeFeedback,
} from '../../utils/studioChart/smcRuleEngine';
import { CHART_LAB_DRILL_CATALOG, CHART_LAB_TRACKS } from '../../data/chartLabDrillsCatalog';
import {
  CHART_LAB_DRILLS_URDU,
  CHART_LAB_UI_URDU,
  splitUrduBidiTokens,
} from '../../data/studioChart/chartLabUrdu';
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

function renderUrduBidi(text: string): React.ReactNode {
  return splitUrduBidiTokens(text).map((seg, i) =>
    seg.ltr ? (
      <bdi key={i} dir="ltr">
        {seg.text}
      </bdi>
    ) : (
      seg.text
    ),
  );
}

type WorkspaceFeedbackStatus = GradeFeedback['status'] | 'EXAMPLE';
interface WorkspaceFeedback {
  status: WorkspaceFeedbackStatus;
  matchedId?: string;
  reason: string;
  snapTarget?: GradeFeedback['snapTarget'];
}

function formatEtTime(epochSec: number): string {
  const d = new Date(epochSec * 1000);
  const hhmm = d.toLocaleTimeString('en-US', {
    timeZone: 'America/New_York',
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${hhmm} ET`;
}

function sanitizeFeedbackText(text: string): string {
  return text
    .replace(/\bbar\s*#?\d+\b/gi, 'candle')
    .replace(/\bindex\s*#?\d+\b/gi, 'candle')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

const FINITE_CLAMP_DRILLS = new Set<DrillSlug>([
  'bos-close',
  'mss-choch',
  'cisd-delivery',
  'sweep-vs-breakout',
]);

function readInitialStoryboardParam(): StoryboardModelId | null {
  if (typeof window === 'undefined') return null;
  const raw = new URLSearchParams(window.location.search).get('storyboard');
  if (!raw) return null;
  return ENTRY_MODEL_STORYBOARDS.some((m) => m.id === raw) ? (raw as StoryboardModelId) : null;
}

export const ChartLabWorkspace: React.FC<ChartLabWorkspaceProps> = ({
  slug,
  onSelectDrill,
}) => {
  const { locale, href } = useTranslation();
  const ur = locale === 'ur';
  const drill = useMemo(() => getDrillMeta(slug), [slug]);
  const activeSlug = drill.slug as DrillSlug;
  const urduDrill = CHART_LAB_DRILLS_URDU[activeSlug];
  const catalogEntry = useMemo(
    () => CHART_LAB_DRILL_CATALOG.find((d) => d.slug === activeSlug),
    [activeSlug],
  );
  const trackGroup = useMemo(
    () => CHART_LAB_TRACKS.find((t) => t.track === drill.track),
    [drill.track],
  );

  const [tf, setTf] = useState<NdxTimeframe>(drill.recommendedTf);
  const [sessionDate, setSessionDate] = useState<string>('');
  const [windowPickIdx, setWindowPickIdx] = useState<number>(0);
  const [allBars, setAllBars] = useState<OhlcvBar[]>([]);
  const [hasMoreEarlier, setHasMoreEarlier] = useState<boolean>(false);
  const loadingEarlierRef = useRef<boolean>(false);
  const [visibleRange, setVisibleRange] = useState<VisibleChartRange | null>(null);
  const [focusEpoch, setFocusEpoch] = useState<{ epoch: number; endEpoch?: number; nonce: number } | null>(null);
  const [isNoTradeSession, setIsNoTradeSession] = useState<boolean>(false);

  const [blindMode, setBlindMode] = useState(false);
  const [blindCount, setBlindCount] = useState(0);
  const [xrayOn, setXrayOn] = useState(false);
  const [ghostExample, setGhostExample] = useState<{ overlay: ChartOverlay | null; note: string } | null>(null);

  const [drawings, setDrawings] = useState<DrawingObject[]>([]);
  const [caughtIds, setCaughtIds] = useState<Set<string>>(() => new Set());
  const [lastFeedback, setLastFeedback] = useState<{
    drawingId: string;
    feedback: WorkspaceFeedback;
  } | null>(null);
  const failedTimersRef = useRef<Map<string, number>>(new Map());
  const passedDrawingIdsRef = useRef<Set<string>>(new Set());
  const [mastery, setMastery] = useState<MasteryState>(() => readMastery());

  // Watch Example (Storyboard) mode
  const initialSb = useMemo(() => readInitialStoryboardParam(), []);
  const [watchExampleMode, setWatchExampleMode] = useState(Boolean(initialSb));
  const [sbModelId, setSbModelId] = useState<StoryboardModelId>(
    initialSb ?? drill.storyboardId ?? 'ict-2022',
  );
  const [sbVariant, setSbVariant] = useState<StoryboardVariant>('A');
  const [sbStep, setSbStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [sbOutcomeBars, setSbOutcomeBars] = useState<number>(0);
  const prevSlugRef = useRef<string>(activeSlug);

  // Sync recommended TF & storyboard when drill changes after mount
  useEffect(() => {
    if (prevSlugRef.current === activeSlug) return;
    prevSlugRef.current = activeSlug;
    setTf(drill.recommendedTf);
    if (drill.storyboardId) setSbModelId(drill.storyboardId);
    setDrawings([]);
    setCaughtIds(new Set());
    setLastFeedback(null);
    setGhostExample(null);
    setBlindMode(false);
    setXrayOn(false);
    setWindowPickIdx(0);
    for (const timer of failedTimersRef.current.values()) {
      window.clearTimeout(timer);
    }
    failedTimersRef.current.clear();
    passedDrawingIdsRef.current.clear();
  }, [activeSlug, drill.recommendedTf, drill.storyboardId]);

  useEffect(() => {
    return () => {
      for (const timer of failedTimersRef.current.values()) {
        window.clearTimeout(timer);
      }
      failedTimersRef.current.clear();
    };
  }, []);

  // Load continuous multi-year / full available history for active timeframe (no trapped mini-slices)
  useEffect(() => {
    if (watchExampleMode) return;
    let alive = true;
    loadContinuousNdxHistory(tf)
      .then((res) => {
        if (!alive || !res.bars.length) return;
        setAllBars(res.bars);
        setHasMoreEarlier(res.hasMoreEarlier);
        setSessionDate(getNyDateIso(res.bars[res.bars.length - 1].time));
        setBlindCount(Math.max(25, Math.floor(res.bars.length * 0.85)));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [tf, watchExampleMode]);

  // Pan viewport to a verified instance when drill or Random Date changes
  useEffect(() => {
    if (watchExampleMode || !allBars.length) return;
    if (drill.isTrapDrill) {
      const trapEpochs = findNoTradeTrapEpochs(allBars, tfMinutes(tf));
      if (trapEpochs.length > 0) {
        const pickEpoch = trapEpochs[windowPickIdx % trapEpochs.length];
        setFocusEpoch({ epoch: pickEpoch, nonce: Date.now() });
        setIsNoTradeSession(true);
      } else {
        setIsNoTradeSession(false);
      }
      return;
    }
    const allDet = detectPatternsForDrill(activeSlug, allBars, tfMinutes(tf));
    if (allDet.length > 0) {
      const byDate = new Map<string, typeof allDet>();
      for (const p of allDet) {
        const d = getNyDateIso(p.startEpoch);
        const arr = byDate.get(d) ?? [];
        arr.push(p);
        byDate.set(d, arr);
      }
      const dateBuckets = [...byDate.values()];
      const qualifiedBuckets = dateBuckets.filter((b) => b.length >= drill.goalCount);
      const poolBuckets = qualifiedBuckets.length > 0 ? qualifiedBuckets : dateBuckets;
      let pickEpoch: number;
      if (poolBuckets.length > 1) {
        const bucket = poolBuckets[(poolBuckets.length - 1 - (windowPickIdx % poolBuckets.length) + poolBuckets.length) % poolBuckets.length];
        pickEpoch = bucket[0].startEpoch;
      } else {
        const stride = Math.max(1, Math.floor(allDet.length / 8));
        const idx = (allDet.length - 1 - ((windowPickIdx * stride) % allDet.length) + allDet.length) % allDet.length;
        pickEpoch = allDet[idx].startEpoch;
      }
      if (blindMode) {
        const maxEpoch = allBars[Math.max(14, Math.min(allBars.length - 1, blindCount - 1))].time;
        if (pickEpoch > maxEpoch) pickEpoch = maxEpoch;
      }
      setFocusEpoch({ epoch: pickEpoch, nonce: Date.now() });
      setIsNoTradeSession(false);
    } else {
      setIsNoTradeSession(false);
    }
  }, [activeSlug, allBars, tf, windowPickIdx, watchExampleMode, drill.isTrapDrill, drill.goalCount, blindMode, blindCount]);

  const handleVisibleRangeChange = useCallback(
    (range: VisibleChartRange) => {
      setVisibleRange(range);
      if (range.startIndex < 40 && hasMoreEarlier && !loadingEarlierRef.current && allBars.length > 0) {
        loadingEarlierRef.current = true;
        const earliest = allBars[0].time;
        loadEarlierNdxChunk(tf, earliest)
          .then((res) => {
            if (res.bars.length > 0) {
              setAllBars((prev) => [...res.bars, ...prev]);
            }
            setHasMoreEarlier(res.hasMoreEarlier);
          })
          .catch(() => {})
          .finally(() => {
            loadingEarlierRef.current = false;
          });
      }
    },
    [hasMoreEarlier, allBars, tf],
  );

  // X shortcut for X-Ray
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input,textarea,select')) return;
      if (e.key.toLowerCase() === 'x' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        setXrayOn((v) => {
          const next = !v;
          if (next) setBlindMode(false);
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const visibleBars = useMemo(() => {
    if (!blindMode || !allBars.length) return allBars;
    return allBars.slice(0, Math.max(15, Math.min(allBars.length, blindCount)));
  }, [allBars, blindMode, blindCount]);

  const viewportBars = useMemo(() => {
    if (!visibleBars.length) return [];
    if (!visibleRange) {
      return visibleBars.slice(Math.max(0, visibleBars.length - 140));
    }
    const start = Math.max(0, visibleRange.startIndex - 30);
    const end = Math.min(visibleBars.length, visibleRange.endIndex + 15);
    return visibleBars.slice(start, end);
  }, [visibleBars, visibleRange]);

  const detected = useMemo(
    () => detectPatternsForDrill(activeSlug, viewportBars, tfMinutes(tf)),
    [activeSlug, viewportBars, tf],
  );

  const epochToBarIndex = useMemo(() => {
    const map = new Map<number, number>();
    for (let i = 0; i < visibleBars.length; i++) {
      map.set(visibleBars[i].time, i);
    }
    return map;
  }, [visibleBars]);

  const toOverlayFromPattern = useCallback(
    (
      p: DetectedPattern,
      opts: { id: string; label: string; dashed: boolean; isCaught?: boolean; withAnatomy?: boolean },
    ): ChartOverlay => {
      const dir: 'bull' | 'bear' = p.direction === 'bear' ? 'bear' : 'bull';
      const semColor = dir === 'bear' ? '#dc2626' : '#16a34a';
      const originIdx = epochToBarIndex.get(p.startEpoch);
      const triggerIdx = epochToBarIndex.get(p.endEpoch);
      const remapIdx = (vpIdx: number) => {
        const bar = viewportBars[vpIdx];
        return bar ? (epochToBarIndex.get(bar.time) ?? vpIdx) : vpIdx;
      };
      const anatomySteps: OverlayAnatomyStep[] | undefined = opts.withAnatomy
        ? p.anatomySteps?.length
          ? p.anatomySteps.map((s) => ({ ...s, barIndex: remapIdx(s.barIndex) }))
          : originIdx !== undefined && triggerIdx !== undefined
            ? [
                { barIndex: originIdx, price: p.kind === 'box' ? p.high : p.price, step: 1, text: `Origin (${formatEtTime(p.startEpoch)})` },
                { barIndex: Math.round((originIdx + triggerIdx) / 2), price: p.kind === 'box' ? (p.high + p.low) / 2 : p.price, step: 2, text: p.label },
                { barIndex: triggerIdx, price: p.kind === 'box' ? p.low : (p.endPrice ?? p.price), step: 3, text: `Confirmed (${formatEtTime(p.endEpoch)})` },
              ]
            : undefined
        : undefined;

      if (p.kind === 'box') {
        return {
          id: opts.id,
          kind: 'box',
          startEpoch: p.startEpoch,
          endEpoch: p.endEpoch,
          high: p.high,
          low: p.low,
          direction: dir,
          label: opts.label,
          color: semColor,
          fill: dir === 'bear' ? 'rgba(220, 38, 38, 0.12)' : 'rgba(22, 163, 74, 0.12)',
          dashed: opts.dashed,
          showMidline: true,
          anatomySteps,
        };
      }
      return {
        id: opts.id,
        kind: 'hline',
        price: p.price,
        endPrice: p.endPrice ?? p.price,
        originBarIndex: originIdx,
        triggerBarIndex: triggerIdx,
        direction: dir,
        markerType: p.markerType ?? 'dot',
        runRange: p.runRange ? [remapIdx(p.runRange[0]), remapIdx(p.runRange[1])] : undefined,
        anatomySteps,
        label: opts.label,
        color: semColor,
        dashed: opts.dashed,
      };
    },
    [epochToBarIndex, viewportBars],
  );

  const xrayResult = useMemo(() => {
    if (!xrayOn || !viewportBars.length) {
      return { overlays: [] as ChartOverlay[], caught: 0, shown: 0, totalInWindow: detected.length };
    }
    const startEp = visibleRange?.startEpoch ?? viewportBars[0].time;
    const endEp = visibleRange?.endEpoch ?? viewportBars[viewportBars.length - 1].time;
    const allVisible = detected.filter((p) => p.endEpoch >= startEp && p.startEpoch <= endEp);
    let visible = allVisible;
    if (activeSlug === 'pd-array-matrix' && visible.length > 4) {
      visible = [...visible].sort((a, b) => b.high - b.low - (a.high - a.low)).slice(0, 4);
    } else if (visible.length > 12) {
      const caughtItems = visible.filter((p) => caughtIds.has(p.id));
      const uncaughtItems = visible.filter((p) => !caughtIds.has(p.id));
      const step = Math.max(1, Math.ceil(uncaughtItems.length / Math.max(1, 12 - caughtItems.length)));
      const sampled = uncaughtItems.filter((_, i) => i % step === 0).slice(0, Math.max(0, 12 - caughtItems.length));
      visible = [...caughtItems, ...sampled];
    }
    const overlays: ChartOverlay[] = visible.map((p) => {
      const isCaught = caughtIds.has(p.id);
      return toOverlayFromPattern(p, {
        id: `xray_${p.id}`,
        label: isCaught ? `✔ ${p.label}` : p.label,
        dashed: !isCaught,
        isCaught,
      });
    });
    const caught = visible.filter((p) => caughtIds.has(p.id)).length;
    return { overlays, caught, shown: visible.length, totalInWindow: allVisible.length };
  }, [xrayOn, activeSlug, detected, caughtIds, viewportBars, visibleRange, toOverlayFromPattern]);

  const storyboardVisuals = useMemo(() => {
    if (!watchExampleMode) return null;
    return buildStoryboardVisuals(sbModelId, sbVariant, sbStep, sbOutcomeBars);
  }, [watchExampleMode, sbModelId, sbVariant, sbStep, sbOutcomeBars]);

  const effectiveGoalCount = useMemo(() => {
    if (drill.isTrapDrill) return 1;
    if (!detected.length) return drill.goalCount;
    return Math.max(1, Math.min(drill.goalCount, detected.length));
  }, [drill.isTrapDrill, drill.goalCount, detected.length]);

  const liveEvalRef = useRef({
    activeSlug,
    tf,
    visibleBars,
    visibleRange,
    detected,
    goalCount: effectiveGoalCount,
  });
  liveEvalRef.current = {
    activeSlug,
    tf,
    visibleBars,
    visibleRange,
    detected,
    goalCount: effectiveGoalCount,
  };

  const clearFailedTimer = useCallback((id: string) => {
    const existing = failedTimersRef.current.get(id);
    if (existing !== undefined) {
      window.clearTimeout(existing);
      failedTimersRef.current.delete(id);
    }
  }, []);

  const evaluateDrawing = useCallback(
    (d: DrawingObject) => {
      clearFailedTimer(d.id);
      const snap = liveEvalRef.current;
      const fb = evaluateDrawingOnChart(
        snap.activeSlug,
        d,
        snap.visibleBars,
        tfMinutes(snap.tf),
        snap.visibleRange,
      );
      if (fb.status === 'WRONG_TOOL') {
        setLastFeedback({
          drawingId: d.id,
          feedback: { ...fb, reason: sanitizeFeedbackText(fb.reason) },
        });
        setDrawings((prev) => prev.filter((x) => x.id !== d.id));
        return;
      }
      if (fb.status === 'EXACT_MATCH') {
        passedDrawingIdsRef.current.add(d.id);
        setLastFeedback({
          drawingId: d.id,
          feedback: { ...fb, reason: sanitizeFeedbackText(fb.reason) },
        });
        const matchedPattern = fb.matchedId
          ? snap.detected.find((p) => p.id === fb.matchedId)
          : undefined;
        const shouldClamp = FINITE_CLAMP_DRILLS.has(snap.activeSlug) && matchedPattern;
        const semColor = matchedPattern?.direction === 'bear' ? '#dc2626' : '#16a34a';
        setDrawings((prev) =>
          prev.map((x) => {
            if (x.id !== d.id) return x;
            if (shouldClamp && matchedPattern) {
              return {
                ...x,
                tool: 'trend',
                points: [
                  { epoch: matchedPattern.startEpoch, price: matchedPattern.price },
                  { epoch: matchedPattern.endEpoch, price: matchedPattern.price },
                ],
                borderColor: semColor,
                fillColor: semColor,
                lineWidth: 2,
                lineStyle: 'solid',
                label: matchedPattern.label,
              };
            }
            return { ...x, borderColor: semColor, fillColor: semColor };
          }),
        );
        if (fb.matchedId) {
          setCaughtIds((prev) => {
            const next = new Set(prev);
            next.add(fb.matchedId!);
            if (next.size >= snap.goalCount) {
              setMastery(recordMasteredDrill(snap.activeSlug));
            }
            return next;
          });
        }
        return;
      }

      // Invalid / close attempt: flash soft red with price delta pill & auto-clear after ~1.5s
      const drawnPrice =
        d.points.length >= 2
          ? (d.points[0].price + d.points[1].price) / 2
          : (d.points[0]?.price ?? 0);
      let refPrice = fb.snapTarget?.price;
      if (refPrice === undefined && snap.detected.length > 0 && d.points.length > 0) {
        let bestDist = Infinity;
        for (const p of snap.detected) {
          const cand = p.kind === 'box' ? (p.high + p.low) / 2 : p.price;
          const dist = Math.abs(drawnPrice - cand);
          if (dist < bestDist) {
            bestDist = dist;
            refPrice = cand;
          }
        }
      }
      const delta = refPrice !== undefined ? drawnPrice - refPrice : undefined;
      const deltaTag =
        delta !== undefined && Math.abs(delta) >= 0.01
          ? `${delta > 0 ? '+' : ''}${delta.toFixed(2)} pts`
          : '';
      const cleanReason = sanitizeFeedbackText(fb.reason);
      const fullReason =
        deltaTag && !cleanReason.includes('pts')
          ? `${cleanReason} (Δ ${deltaTag} from nearest target)`
          : cleanReason;

      setLastFeedback({
        drawingId: d.id,
        feedback: { ...fb, reason: fullReason },
      });
      setDrawings((prev) =>
        prev.map((x) =>
          x.id === d.id
            ? {
                ...x,
                borderColor: '#f87171',
                fillColor: '#f87171',
                lineStyle: 'dashed',
                label: deltaTag ? `Miss · ${deltaTag}` : 'Miss',
              }
            : x,
        ),
      );
      const timer = window.setTimeout(() => {
        failedTimersRef.current.delete(d.id);
        if (!passedDrawingIdsRef.current.has(d.id)) {
          setDrawings((prev) => prev.filter((x) => x.id !== d.id));
        }
      }, 1500);
      failedTimersRef.current.set(d.id, timer);
    },
    [clearFailedTimer],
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
      if (passedDrawingIdsRef.current.has(d.id)) return;
      evaluateDrawing(d);
    },
    [evaluateDrawing],
  );

  const handleDrawingDeleted = useCallback(
    (id: string) => {
      clearFailedTimer(id);
      passedDrawingIdsRef.current.delete(id);
      setDrawings((prev) => prev.filter((x) => x.id !== id));
      setLastFeedback((cur) => (cur?.drawingId === id ? null : cur));
    },
    [clearFailedTimer],
  );

  const handleSnapExact = () => {
    if (!lastFeedback?.feedback.snapTarget) return;
    const snap = lastFeedback.feedback.snapTarget;
    const id = lastFeedback.drawingId;
    clearFailedTimer(id);
    const target = drawings.find((d) => d.id === id);
    if (!target) return;
    const nextPoints =
      target.tool === 'hline' || target.tool === 'ray'
        ? [{ epoch: snap.startEpoch, price: snap.price }]
        : target.tool === 'trend'
          ? [
              { epoch: snap.startEpoch, price: snap.price },
              { epoch: snap.endEpoch, price: snap.price },
            ]
          : [
              { epoch: snap.startEpoch, price: snap.high },
              { epoch: snap.endEpoch, price: snap.low },
            ];
    const updated: DrawingObject = { ...target, points: nextPoints };
    setDrawings((prev) => prev.map((d) => (d.id === id ? updated : d)));
    evaluateDrawing(updated);
  };

  const handleShowOneExample = () => {
    if (ghostExample) {
      setGhostExample(null);
      setLastFeedback((cur) => (cur?.drawingId === 'ghost' ? null : cur));
      return;
    }
    let pool = detected;
    if (!pool.length && visibleBars.length) {
      pool = detectPatternsForDrill(activeSlug, visibleBars, tfMinutes(tf));
    }
    const nextTarget = pool.find((d) => !caughtIds.has(d.id)) ?? pool[0];
    if (!nextTarget) {
      setGhostExample({ overlay: null, note: '' });
      setLastFeedback({
        drawingId: 'ghost',
        feedback: { status: 'EXAMPLE', reason: 'No qualifying target found on this slice.' },
      });
      return;
    }
    const overlay = toOverlayFromPattern(nextTarget, {
      id: `ghost_${nextTarget.id}`,
      label: `Example: ${nextTarget.label}`,
      dashed: true,
      withAnatomy: true,
    });
    const startEt = formatEtTime(nextTarget.startEpoch);
    const endEt = formatEtTime(nextTarget.endEpoch);
    const timeRange = startEt === endEt ? startEt : `${startEt} → ${endEt}`;
    const note = `${nextTarget.label} (${timeRange}) · ${sanitizeFeedbackText(nextTarget.detail)}`;
    setGhostExample({ overlay, note });

    const maxEpoch =
      blindMode && allBars.length
        ? allBars[Math.max(14, Math.min(allBars.length - 1, blindCount - 1))].time
        : Infinity;
    setFocusEpoch({
      epoch: Math.min(nextTarget.startEpoch, maxEpoch),
      endEpoch: Math.min(nextTarget.endEpoch, maxEpoch),
      nonce: Date.now(),
    });
    setLastFeedback({
      drawingId: 'ghost',
      feedback: { status: 'EXAMPLE', reason: note },
    });
  };

  const handleNoTradeDecision = () => {
    if (isNoTradeSession || detected.length === 0) {
      setCaughtIds(new Set(['no_trade_pass']));
      setMastery(recordMasteredDrill(activeSlug));
      setLastFeedback({
        drawingId: 'no_trade',
        feedback: {
          status: 'EXACT_MATCH',
          reason: ur
            ? CHART_LAB_UI_URDU.noTradePass
            : 'Correct No Trade decision: no valid Killzone sweep + MSS setup exists on this slice.',
        },
      });
    } else {
      setLastFeedback({
        drawingId: 'no_trade',
        feedback: {
          status: 'MISSING_PREREQUISITE',
          reason: ur
            ? `${CHART_LAB_UI_URDU.noTradeFailPrefix} ${detected.length}`
            : `${detected.length} qualifying target(s) exist here — use "1 Example" or X-Ray [X] to inspect.`,
        },
      });
    }
  };

  const handleRandomWindow = () => {
    for (const timer of failedTimersRef.current.values()) {
      window.clearTimeout(timer);
    }
    failedTimersRef.current.clear();
    passedDrawingIdsRef.current.clear();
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

  const [tracksOpen, setTracksOpen] = useState(false);
  const [tracksPos, setTracksPos] = useState<{ left: number; top: number }>({ left: 16, top: 64 });
  const tracksTriggerRef = useRef<HTMLButtonElement>(null);
  const tracksPopoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!tracksOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        target &&
        (tracksTriggerRef.current?.contains(target) || tracksPopoverRef.current?.contains(target))
      ) {
        return;
      }
      setTracksOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTracksOpen(false);
        tracksTriggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [tracksOpen]);

  const toggleTracksMenu = () => {
    if (tracksOpen) {
      setTracksOpen(false);
      return;
    }
    const rect = tracksTriggerRef.current?.getBoundingClientRect();
    if (rect && typeof window !== 'undefined') {
      const maxLeft = Math.max(8, window.innerWidth - 310);
      setTracksPos({
        left: Math.min(Math.max(8, rect.left), maxLeft),
        top: Math.min(rect.bottom + 6, Math.max(8, window.innerHeight - 380)),
      });
    }
    setTracksOpen(true);
  };

  const selectDrillSlug = (next: string) => {
    setTracksOpen(false);
    setWatchExampleMode(false);
    if (onSelectDrill) onSelectDrill(next);
    else {
      const url = new URL(window.location.href);
      url.searchParams.set('drill', next);
      window.history.pushState({}, '', url.toString());
    }
  };

  const activeDrillTitle = ur && catalogEntry ? catalogEntry.title[1] : drill.title;
  const activeTrackLabel = ur && trackGroup ? trackGroup.label[1] : drill.trackLabel;
  const activeMissionPrompt = ur ? urduDrill.missionPrompt : drill.missionPrompt;
  const activeMissionBarText = useMemo(() => {
    const raw = ur ? urduDrill.missionBarText : drill.missionBarText;
    const tfUpper = tf.toUpperCase();
    return /\((?:1m|5m|15m|1h|4h|1d)\)/i.test(raw)
      ? raw.replace(/\((?:1m|5m|15m|1h|4h|1d)\)/gi, `(${tfUpper})`)
      : `${raw} (${tfUpper})`;
  }, [ur, urduDrill.missionBarText, drill.missionBarText, tf]);

  const headerMetricsSlot = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'nowrap', minWidth: 0 }}>
      <button
        ref={tracksTriggerRef}
        type="button"
        className={`studio-tracks-trigger${tracksOpen ? ' is-open' : ''}`}
        aria-label={ur ? CHART_LAB_UI_URDU.selectDrillAria : 'Select Chart Lab drill'}
        aria-haspopup="listbox"
        aria-expanded={tracksOpen}
        dir={ur ? 'rtl' : 'ltr'}
        onClick={toggleTracksMenu}
      >
        <span className="studio-tracks-trigger-label">
          {ur ? renderUrduBidi(activeDrillTitle) : activeDrillTitle}
        </span>
        <ChevronDown size={13} className="studio-tracks-chevron" aria-hidden="true" />
      </button>
      {tracksOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={tracksPopoverRef}
            className="studio-tracks-popover"
            role="listbox"
            dir={ur ? 'rtl' : 'ltr'}
            aria-label={ur ? CHART_LAB_UI_URDU.tracksAria : 'Chart Lab tracks and drills'}
            style={{ left: tracksPos.left, top: tracksPos.top }}
            onWheel={(e) => e.stopPropagation()}
          >
            {TRACK_GROUPS.map((grp) => {
              const catTrack = CHART_LAB_TRACKS.find((t) => t.track === grp.track);
              const grpLabel = ur && catTrack ? catTrack.label[1] : grp.label;
              return (
                <div key={grp.track} className="studio-tracks-group">
                  <div className="studio-tracks-group-label">
                    {ur ? renderUrduBidi(grpLabel) : grpLabel}
                  </div>
                  {CHART_LAB_DRILLS.filter((d) => d.track === grp.track).map((d) => {
                    const isActive = d.slug === activeSlug;
                    const isMastered = mastery.masteredDrillIds.includes(d.slug);
                    const catItem = CHART_LAB_DRILL_CATALOG.find((c) => c.slug === d.slug);
                    const itemTitle = ur && catItem ? catItem.title[1] : d.title;
                    return (
                      <button
                        key={d.slug}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        className={`studio-tracks-option${isActive ? ' is-active' : ''}`}
                        onClick={() => selectDrillSlug(d.slug)}
                      >
                        <span className="studio-tracks-option-title">
                          {ur ? renderUrduBidi(itemTitle) : itemTitle}
                        </span>
                        {isMastered && <Check size={12} className="studio-tracks-check" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>,
          document.body,
        )}

      <span
        className="studio-num"
        dir="ltr"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          height: 26,
          fontSize: 11,
          fontWeight: 700,
          padding: '0 8px',
          borderRadius: 999,
          whiteSpace: 'nowrap',
          flexShrink: 0,
          background: caughtIds.size >= effectiveGoalCount ? '#dcfce7' : '#f1f5f9',
          color: caughtIds.size >= effectiveGoalCount ? '#15803d' : '#0f172a',
        }}
        title={activeMissionPrompt}
      >
        {caughtIds.size} / {effectiveGoalCount}
      </span>

      <span
        className="studio-num"
        dir="ltr"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 3,
          height: 26,
          fontSize: 11,
          fontWeight: 600,
          padding: '0 8px',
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
    </div>
  );

  const headerActionSlot = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
      {drill.backtestSlug && (
        <a
          href={href('/tools/backtest/')}
          className="studio-btn"
          style={{ textDecoration: 'none', color: '#2563eb' }}
        >
          {ur ? CHART_LAB_UI_URDU.tradeInBacktest : 'Trade in Backtest'}
          <ArrowRight size={12} />
        </a>
      )}
      {!watchExampleMode && (
        <button
          type="button"
          className="studio-btn"
          onClick={handleRandomWindow}
          title={ur ? CHART_LAB_UI_URDU.randomDateTitle : 'Load another verified NQ session window'}
        >
          <Shuffle size={12} />
          {ur ? CHART_LAB_UI_URDU.randomDate : 'Random Date'}
        </button>
      )}
    </div>
  );

  const guideContent = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }} dir={ur ? 'rtl' : 'ltr'}>
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>
          {activeTrackLabel}
        </div>
        <p style={{ margin: '4px 0 0', fontWeight: 600, color: '#0f172a' }}>{activeMissionPrompt}</p>
      </div>
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>
          {ur ? CHART_LAB_UI_URDU.definition : 'Definition'}
        </div>
        <p style={{ margin: '4px 0 0' }}>{ur ? urduDrill.definition : drill.guide.definition}</p>
      </div>
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>
          {ur ? CHART_LAB_UI_URDU.ruleChecklist : 'Rule Checklist'}
        </div>
        <ul style={{ margin: '4px 0 0', paddingInlineStart: 18 }}>
          {(ur ? urduDrill.checklist : drill.guide.checklist).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>
          {ur ? CHART_LAB_UI_URDU.commonTraps : 'Common Traps'}
        </div>
        <ul style={{ margin: '4px 0 0', paddingInlineStart: 18 }}>
          {(ur ? urduDrill.commonTraps : drill.guide.commonTraps).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div style={{ paddingTop: 6, borderTop: '1px solid #e2e8f0' }}>
        <a
          href={href(drill.guide.chapterUrl)}
          style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'underline' }}
        >
          {ur ? CHART_LAB_UI_URDU.openChapter : 'Open full curriculum chapter'}
        </a>
      </div>
    </div>
  );

  const feedbackStyle = (status: WorkspaceFeedbackStatus) => {
    if (status === 'EXAMPLE') return { bg: '#eff6ff', fg: '#1d4ed8', tag: ur ? 'مثال' : 'EXAMPLE' };
    if (status === 'EXACT_MATCH') return { bg: '#dcfce7', fg: '#15803d', tag: ur ? CHART_LAB_UI_URDU.tags.EXACT_MATCH : 'EXACT MATCH' };
    if (status === 'CLOSE_EDGES') return { bg: '#fef3c7', fg: '#92400e', tag: ur ? CHART_LAB_UI_URDU.tags.CLOSE_EDGES : 'CLOSE EDGES' };
    if (status === 'WRONG_DIRECTION') return { bg: '#fee2e2', fg: '#b91c1c', tag: ur ? CHART_LAB_UI_URDU.tags.WRONG_DIRECTION : 'WRONG DIRECTION' };
    if (status === 'WRONG_TOOL') return { bg: '#fee2e2', fg: '#b91c1c', tag: ur ? CHART_LAB_UI_URDU.tags.WRONG_TOOL : 'WRONG TOOL' };
    if (status === 'OUTSIDE_WINDOW') return { bg: '#ffedd5', fg: '#9a3412', tag: ur ? CHART_LAB_UI_URDU.tags.OUTSIDE_WINDOW : 'OUTSIDE WINDOW' };
    return { bg: '#fee2e2', fg: '#b91c1c', tag: ur ? CHART_LAB_UI_URDU.tags.MISSING_PREREQUISITE : 'MISSING PREREQUISITE' };
  };

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: '100%', minWidth: 0, overflowX: 'clip' }}>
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
              onClick={() => { setSbVariant('A'); setSbStep(1); setSbOutcomeBars(0); }}
              style={{ height: 26, padding: '0 8px', borderRadius: 5, border: '1px solid #93c5fd', background: sbVariant === 'A' ? '#16a34a' : '#ffffff', color: sbVariant === 'A' ? '#ffffff' : '#0f172a', fontWeight: 600, fontSize: 11.5, cursor: 'pointer' }}
            >
              {ur ? CHART_LAB_UI_URDU.exampleA : 'Example A: Valid A+ Setup'}
            </button>
            <button
              type="button"
              onClick={() => { setSbVariant('B'); setSbStep(1); setSbOutcomeBars(0); }}
              style={{ height: 26, padding: '0 8px', borderRadius: 5, border: '1px solid #93c5fd', background: sbVariant === 'B' ? '#dc2626' : '#ffffff', color: sbVariant === 'B' ? '#ffffff' : '#0f172a', fontWeight: 600, fontSize: 11.5, cursor: 'pointer' }}
            >
              {ur ? CHART_LAB_UI_URDU.exampleB : 'Example B: No-Trade Trap'}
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
            <span className={ur ? undefined : 'studio-num'} dir={ur ? 'rtl' : 'ltr'} style={{ fontWeight: 700, fontSize: 11.5 }}>
              {ur ? (
                <>
                  {CHART_LAB_UI_URDU.stepLabel}{' '}
                  <bdi dir="ltr" className="studio-num">
                    {sbStep}/5
                  </bdi>
                </>
              ) : (
                `Step ${sbStep}/5`
              )}
            </span>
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
                {sbOutcomeBars >= 20
                  ? (ur ? CHART_LAB_UI_URDU.resetOutcome : 'Reset Outcome')
                  : (ur ? CHART_LAB_UI_URDU.playOutcome : 'Play Outcome (+20)')}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          dir={ur ? 'rtl' : 'ltr'}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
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
            width: '100%',
            maxWidth: '100%',
            boxSizing: 'border-box',
          }}
        >
          <span style={{ fontWeight: 600, minWidth: 0 }}>{activeMissionBarText}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
            <span
              className={ur ? undefined : 'studio-num'}
              style={{ color: '#64748b', fontSize: 11, whiteSpace: 'nowrap', marginInlineEnd: 4 }}
            >
              {xrayOn && xrayResult.totalInWindow > xrayResult.shown ? (
                ur ? (
                  <>
                    ونڈو میں <bdi dir="ltr">{xrayResult.totalInWindow}</bdi> میں سے سرفہرست{' '}
                    <bdi dir="ltr">{xrayResult.shown}</bdi>
                  </>
                ) : (
                  `Showing top ${xrayResult.shown} of ${xrayResult.totalInWindow} in window`
                )
              ) : ur ? (
                <>
                  {CHART_LAB_UI_URDU.targetsInWindow}{' '}
                  <bdi dir="ltr" className="studio-num">
                    {detected.length}
                  </bdi>
                </>
              ) : (
                `${detected.length} target(s) in window`
              )}
            </span>
            <button
              type="button"
              className={`studio-btn${watchExampleMode ? ' is-active' : ''}`}
              onClick={() => {
                setWatchExampleMode((v) => !v);
                setSbStep(1);
                setSbOutcomeBars(0);
              }}
              style={{ height: 25, fontSize: 11, padding: '0 8px', borderRadius: 5, border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
              title={ur ? CHART_LAB_UI_URDU.watchExampleTitle : 'Watch 5-step annotated entry model storyboard'}
            >
              <Play size={11} />
              {ur ? CHART_LAB_UI_URDU.watchExample : 'Watch Example'}
            </button>
            <button
              type="button"
              onClick={handleShowOneExample}
              style={{ height: 25, fontSize: 11, padding: '0 8px', borderRadius: 5, border: '1px solid #cbd5e1', background: ghostExample ? '#eff6ff' : '#ffffff', color: ghostExample ? '#2563eb' : '#0f172a', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
              title={ur ? CHART_LAB_UI_URDU.oneExampleTitle : 'Show or hide 1 dashed reference example on canvas'}
            >
              <Lightbulb size={11} />
              {ur ? <bdi dir="ltr">{CHART_LAB_UI_URDU.oneExample}</bdi> : '1 Example'}
            </button>
            {(drill.track === 4 || drill.isTrapDrill) && (
              <button
                type="button"
                onClick={handleNoTradeDecision}
                style={{ height: 25, fontSize: 11, padding: '0 8px', borderRadius: 5, border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                title={ur ? CHART_LAB_UI_URDU.noTradeTitle : 'Identify session with no valid sweep + displacement'}
              >
                <Hand size={11} />
                {ur ? CHART_LAB_UI_URDU.noTrade : 'No Trade'}
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                setXrayOn((v) => {
                  const next = !v;
                  if (next) setBlindMode(false);
                  return next;
                })
              }
              style={{ height: 25, fontSize: 11, padding: '0 8px', borderRadius: 5, border: '1px solid #cbd5e1', background: xrayOn ? '#eff6ff' : '#ffffff', color: xrayOn ? '#2563eb' : '#0f172a', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
              title={ur ? CHART_LAB_UI_URDU.xrayTitle : 'Toggle X-Ray pattern overlay (X)'}
            >
              <Sparkles size={11} />
              {ur ? CHART_LAB_UI_URDU.xray : 'X-Ray [X]'}
            </button>
            <button
              type="button"
              onClick={() =>
                setBlindMode((v) => {
                  const next = !v;
                  if (next) {
                    setXrayOn(false);
                    setGhostExample(null);
                    setLastFeedback((cur) => (cur?.drawingId === 'ghost' ? null : cur));
                    if (allBars.length) {
                      const cutIdx = Math.max(14, Math.min(allBars.length - 1, blindCount - 1));
                      setFocusEpoch({ epoch: allBars[cutIdx].time, nonce: Date.now() });
                    }
                  }
                  return next;
                })
              }
              style={{ height: 25, fontSize: 11, padding: '0 8px', borderRadius: 5, border: '1px solid #cbd5e1', background: blindMode ? '#eff6ff' : '#ffffff', color: blindMode ? '#2563eb' : '#0f172a', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
              title={ur ? CHART_LAB_UI_URDU.blindTitle : 'Clip future bars to practice without hindsight'}
            >
              {blindMode ? <EyeOff size={11} /> : <Eye size={11} />}
              {ur ? CHART_LAB_UI_URDU.blind : 'Blind'}
            </button>
            {blindMode && (
              <button
                type="button"
                onClick={() => setBlindCount((c) => Math.min(allBars.length, c + 5))}
                style={{ height: 25, fontSize: 11, padding: '0 8px', borderRadius: 5, border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                title={ur ? CHART_LAB_UI_URDU.plus5Title : 'Reveal next 5 candles'}
              >
                <StepForward size={11} />
                <bdi dir="ltr">+5</bdi>
              </button>
            )}
          </div>
        </div>
      )}

      {lastFeedback && !watchExampleMode && (() => {
        const st = feedbackStyle(lastFeedback.feedback.status);
        return (
          <div
            role="status"
            dir={ur ? 'rtl' : 'ltr'}
            style={{
              position: 'absolute',
              bottom: 118,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 40,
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
              maxWidth: 'min(90vw, 680px)',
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
                {ur ? CHART_LAB_UI_URDU.snapExact : 'Snap Exact'}
              </button>
            )}
            <button
              type="button"
              aria-label={ur ? CHART_LAB_UI_URDU.dismissFeedback : 'Dismiss feedback'}
              onClick={() => setLastFeedback(null)}
              style={{
                border: 0,
                background: 'transparent',
                color: st.fg,
                cursor: 'pointer',
                padding: 2,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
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
          setFocusEpoch(null);
          setGhostExample(null);
          setLastFeedback(null);
          setTf(nextTf);
          setWindowPickIdx(0);
        }}
        sessionDateIso={sessionDate}
        onSessionDateChange={setSessionDate}
        bars={storyboardVisuals ? storyboardVisuals.bars : visibleBars}
        overlays={combinedOverlays}
        brackets={storyboardVisuals ? storyboardVisuals.brackets : []}
        drawings={watchExampleMode ? [] : drawings}
        recommendedTool={watchExampleMode ? 'cursor' : drill.recommendedTool}
        drillMode={!watchExampleMode}
        drillCompleted={caughtIds.size >= effectiveGoalCount}
        onVisibleRangeChange={handleVisibleRangeChange}
        focusEpoch={focusEpoch}
        onDrawingCreated={handleDrawingCreated}
        onDrawingUpdated={handleDrawingUpdated}
        onDrawingDeleted={handleDrawingDeleted}
        guideTitle={ur ? CHART_LAB_UI_URDU.lessonGuide : 'Lesson Guide'}
        guideContent={guideContent}
        headerMetricsSlot={headerMetricsSlot}
        headerActionSlot={headerActionSlot}
      />
    </div>
  );
};

export default ChartLabWorkspace;
