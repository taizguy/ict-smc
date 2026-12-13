import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, Shuffle, Sparkles, StepForward, X } from 'lucide-react';
import { useTranslation } from '../../i18n/TranslationProvider';
import {
  loadNdxManifest,
  loadNdxSession,
  pickRandomNdxSession,
  type NdxTimeframe,
  type OhlcvBar,
} from '../../data/marketData/ndx100Store';
import { AlltraChartShell } from '../studioChart/AlltraChartShell';
import type { DrawingObject, StudioMode } from '../studioChart/types';
import {
  buildXrayOverlays,
  CHART_LAB_DRILLS,
  detectPatternsForDrill,
  getDrillMeta,
  gradeUserDrawing,
  type DrillSlug,
  type GradeFeedback,
} from '../../utils/studioChart/smcRuleEngine';

export interface ChartLabWorkspaceProps {
  slug: string;
  onBackToHub?: () => void;
  onSelectDrill?: (nextSlug: string) => void;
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

export const ChartLabWorkspace: React.FC<ChartLabWorkspaceProps> = ({
  slug,
  onSelectDrill,
}) => {
  const { href } = useTranslation();
  const drill = useMemo(() => getDrillMeta(slug), [slug]);
  const activeSlug = drill.slug as DrillSlug;

  const [tf, setTf] = useState<NdxTimeframe>('5m');
  const [sessionDate, setSessionDate] = useState<string>('');
  const [allBars, setAllBars] = useState<OhlcvBar[]>([]);
  const [blindMode, setBlindMode] = useState(false);
  const [blindCount, setBlindCount] = useState(0);

  const [xrayOn, setXrayOn] = useState(false);
  const [drawings, setDrawings] = useState<DrawingObject[]>([]);
  const [caughtIds, setCaughtIds] = useState<Set<string>>(() => new Set());
  const [lastFeedback, setLastFeedback] = useState<{
    drawingId: string;
    feedback: GradeFeedback;
  } | null>(null);

  // Initial manifest & session load
  useEffect(() => {
    let alive = true;
    loadNdxManifest()
      .then((m) => {
        if (!alive) return;
        const initialDate = m.bookmarks[0]?.dateIso || m.dateRange.to;
        if (initialDate) setSessionDate(initialDate);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!sessionDate) return;
    let alive = true;
    loadNdxSession(sessionDate, tf)
      .then((bars) => {
        if (!alive) return;
        setAllBars(bars);
        setBlindCount(Math.max(20, Math.floor(bars.length * 0.6)));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [sessionDate, tf]);

  // Reset drill progress when switching drill or session date
  useEffect(() => {
    setDrawings([]);
    setCaughtIds(new Set());
    setLastFeedback(null);
  }, [activeSlug, sessionDate]);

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

  const evaluateDrawing = useCallback(
    (d: DrawingObject) => {
      const fb = gradeUserDrawing(activeSlug, d, detected, visibleBars);
      setLastFeedback({ drawingId: d.id, feedback: fb });
      if (fb.status === 'valid' && fb.matchedId) {
        setCaughtIds((prev) => {
          const next = new Set(prev);
          next.add(fb.matchedId!);
          return next;
        });
      }
    },
    [activeSlug, detected, visibleBars],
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
          d.tool === 'hline'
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

  const handleRandomDate = async () => {
    const picked = await pickRandomNdxSession(tf, sessionDate);
    if (picked.dateIso) {
      setSessionDate(picked.dateIso);
    }
  };

  const handleModeChange = (nextMode: StudioMode) => {
    if (nextMode === 'chartlab') return;
    const target =
      nextMode === 'delivery' ? href('/tools/delivery-suite/') : href('/tools/backtest/');
    window.location.assign(target);
  };

  const headerMetricsSlot = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'nowrap' }}>
      <select
        aria-label="Select Chart Lab drill"
        value={activeSlug}
        onChange={(e) => {
          const next = e.target.value;
          if (onSelectDrill) onSelectDrill(next);
          else {
            const url = new URL(window.location.href);
            url.searchParams.set('drill', next);
            window.history.pushState({}, '', url.toString());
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
        }}
      >
        {CHART_LAB_DRILLS.map((d) => (
          <option key={d.slug} value={d.slug}>
            {d.title}
          </option>
        ))}
      </select>

      <span
        className="studio-num"
        style={{
          fontSize: 11.5,
          fontWeight: 700,
          padding: '3px 8px',
          borderRadius: 999,
          background: caughtIds.size >= drill.goalCount ? '#dcfce7' : '#f1f5f9',
          color: caughtIds.size >= drill.goalCount ? '#15803d' : '#0f172a',
        }}
        title={drill.missionPrompt}
      >
        {caughtIds.size} / {drill.goalCount}
      </span>

      <button
        type="button"
        className={`studio-btn${xrayOn ? ' is-active' : ''}`}
        onClick={() => setXrayOn((v) => !v)}
        title="Toggle X-Ray pattern overlay (X)"
      >
        <Sparkles size={13} />
        X-Ray [X]
      </button>

      <button
        type="button"
        className={`studio-btn${blindMode ? ' is-active' : ''}`}
        onClick={() => setBlindMode((v) => !v)}
        title="Clip future bars to practice without hindsight"
      >
        {blindMode ? <EyeOff size={13} /> : <Eye size={13} />}
        Blind
      </button>

      {blindMode && (
        <button
          type="button"
          className="studio-btn"
          onClick={() => setBlindCount((c) => Math.min(allBars.length, c + 5))}
          title="Reveal next 5 candles"
        >
          <StepForward size={13} />
          +5
        </button>
      )}
    </div>
  );

  const headerActionSlot = (
    <button
      type="button"
      className="studio-btn"
      onClick={() => void handleRandomDate()}
      title="Load a random real NY session"
    >
      <Shuffle size={13} />
      Random Date
    </button>
  );

  const guideContent = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>
          Mission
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
          Open full curriculum chapter →
        </a>
      </div>
    </div>
  );

  return (
    <div style={{ position: 'relative' }}>
      {lastFeedback && (
        <div
          role="status"
          style={{
            position: 'absolute',
            top: 96,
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
            background:
              lastFeedback.feedback.status === 'valid'
                ? '#dcfce7'
                : lastFeedback.feedback.status === 'close'
                  ? '#fef3c7'
                  : '#fee2e2',
            color:
              lastFeedback.feedback.status === 'valid'
                ? '#15803d'
                : lastFeedback.feedback.status === 'close'
                  ? '#92400e'
                  : '#b91c1c',
            border: '1px solid rgba(15, 23, 42, 0.12)',
            boxShadow: '0 4px 12px rgba(15, 23, 42, 0.12)',
            maxWidth: '90vw',
          }}
        >
          <span>
            {lastFeedback.feedback.status === 'valid'
              ? 'VALID ✓'
              : lastFeedback.feedback.status === 'close'
                ? 'REFINE EDGES'
                : 'NO MATCH ✕'}
          </span>
          <span style={{ fontWeight: 500 }}>{lastFeedback.feedback.reason}</span>
          {lastFeedback.feedback.status === 'close' && lastFeedback.feedback.snapTarget && (
            <button
              type="button"
              onClick={handleSnapExact}
              style={{
                border: '1px solid #92400e',
                background: '#ffffff',
                color: '#92400e',
                borderRadius: 5,
                padding: '2px 7px',
                fontSize: 11,
                fontWeight: 700,
                cursor: 'pointer',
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
      )}

      <AlltraChartShell
        mode="chartlab"
        onModeChange={handleModeChange}
        timeframe={tf}
        onTimeframeChange={setTf}
        sessionDateIso={sessionDate}
        onSessionDateChange={setSessionDate}
        bars={visibleBars}
        overlays={xrayResult.overlays}
        drawings={drawings}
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
