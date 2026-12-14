import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type EmaScenario = 'complete-6' | 'missing-context' | 'no-displacement';

interface StageData {
  tag: string;
  note: string;
  bars: number[];
  badge: string;
}

const SCENARIOS: Record<EmaScenario, { label: string; stages: StageData[] }> = {
  'complete-6': {
    label: '6/6 Complete Model',
    stages: [
      {
        tag: '1. HTF Draw + Time Active',
        note: 'Stage 1: 10:02 ET inside NY AM window; resting BSL pool targeted overhead.',
        bars: [122, 128, 134, 138],
        badge: '2/6 Context Ready',
      },
      {
        tag: '2. Sell-Side Sweep + MSS',
        note: 'Stage 2: Price raids SSL below prior low (148) then snaps aggressively upward through internal high.',
        bars: [122, 148, 118, 92],
        badge: '4/6 Sweep + MSS',
      },
      {
        tag: '3. Retest Into FVG Trigger',
        note: 'Stage 3: Clean pullback taps discount FVG (106–114) while stop sits safely below 148 sweep.',
        bars: [122, 148, 92, 110],
        badge: '5/6 Trigger Tapped',
      },
      {
        tag: '4. Delivery Into Opposing Pool',
        note: 'Stage 4: Rally reaches overhead BSL objective for clean 3.0R realization.',
        bars: [122, 148, 92, 56],
        badge: '6/6 Target Reached',
      },
    ],
  },
  'missing-context': {
    label: 'Time-Blind Pattern',
    stages: [
      {
        tag: '1. Dead Lunch Hour (12:35 ET)',
        note: 'Stage 1: No HTF draw or sweep occurred; trader spots an isolated FVG mid-range.',
        bars: [110, 116, 108, 112],
        badge: '1/6 Weak Context',
      },
      {
        tag: '2. Shallow FVG Touch',
        note: 'Stage 2: Order triggers on random lunch gap without structural stop fuel behind it.',
        bars: [110, 116, 114, 122],
        badge: 'Entry Filled Blind',
      },
      {
        tag: '3. Afternoon Sweep Slices Gap',
        note: 'Stage 3: 13:30 PM expansion easily cuts straight through the unanchored gap.',
        bars: [110, 116, 126, 146],
        badge: 'Pattern Slice',
      },
      {
        tag: '4. Stop Hit — Lesson Learned',
        note: 'Stage 4: Pattern geometry matched, yet skipping Layers 1–3 caused predictable churn.',
        bars: [110, 116, 142, 158],
        badge: 'Context Missing',
      },
    ],
  },
  'no-displacement': {
    label: 'Slow Drift (No MSS)',
    stages: [
      {
        tag: '1. Liquidity Swept Below Low',
        note: 'Stage 1: Price probes below SSL inside London window, setting potential sweep.',
        bars: [120, 134, 150, 146],
        badge: 'Sweep Only',
      },
      {
        tag: '2. Overlapping Weak Bounce',
        note: 'Stage 2: Small overlapping candles crawl upward slowly—zero energetic displacement or FVG.',
        bars: [120, 150, 142, 136],
        badge: 'No Displacement',
      },
      {
        tag: '3. Internal Low Fails Again',
        note: 'Stage 3: Without institutional shift confirmation, prior trend resumes downward.',
        bars: [120, 150, 136, 154],
        badge: 'MSS Absent',
      },
      {
        tag: '4. Skipping Saves Drawdown',
        note: 'Stage 4: Demanding clear displacement + MSS filters out weak dead-cat bounces automatically.',
        bars: [120, 150, 154, 168],
        badge: 'Discipline Pass',
      },
    ],
  },
};

export const EntryModelAnatomyScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<EmaScenario>('complete-6');
  const [stageIdx, setStageIdx] = useState(0);
  const [playing, setPlaying] = useState(!staticOnly);

  useEffect(() => {
    if (staticOnly || !playing) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => setStageIdx((p) => (p + 1) % 4), 2400);
    return () => window.clearInterval(timer);
  }, [playing, staticOnly, scenario]);

  const current = SCENARIOS[scenario].stages[stageIdx];
  const xs = [150, 270, 390, 510];

  return (
    <figure className="ema-card" data-ema-figure="scene">
      <div className="ema-card-head">
        <div className="ema-card-title">
          <span>{t('Motion Study: Full 6-Layer Model vs. Incomplete Triggers')}</span>
        </div>
        <span className="ema-badge">{t(current.badge)}</span>
      </div>

      {!staticOnly && (
        <div className="ema-controls">
          <div className="ema-mode-tabs" role="tablist" aria-label={t('Select setup quality mode')}>
            {(Object.keys(SCENARIOS) as EmaScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`ema-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="ema-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="ema-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="ema-icon-btn"
              aria-label={t('Previous stage')}
              onClick={() => {
                setPlaying(false);
                setStageIdx((i) => (i + 3) % 4);
              }}
            >
              <SkipBack size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="ema-icon-btn"
              aria-label={t('Step')}
              onClick={() => {
                setPlaying(false);
                setStageIdx((i) => (i + 1) % 4);
              }}
            >
              <SkipForward size={14} aria-hidden="true" />
              <span>{t('Step')}</span>
            </button>
            <button
              type="button"
              className="ema-icon-btn"
              aria-label={t('Reset animation')}
              onClick={() => {
                setPlaying(false);
                setStageIdx(0);
              }}
            >
              <RotateCcw size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <svg
        viewBox="0 0 720 215"
        className="ema-svg"
        role="img"
        aria-label={t('Interactive price swing sequence comparing a complete 6-part setup against time-blind and displacement-missing failures')}
      >
        <rect x="10" y="10" width="700" height="195" rx="10" fill="var(--rr-paper)" stroke="var(--ema-border)" />

        <line x1="70" y1="62" x2="660" y2="62" stroke="#059669" strokeDasharray="4 4" />
        <rect x="520" y="52" width="128" height="18" rx="4" fill="var(--rr-paper)" />
        <text x="584" y="64" textAnchor="middle" fill="#059669" fontSize="8.8" className="mono">{t('Target Liquidity')}</text>

        <line x1="70" y1="146" x2="660" y2="146" stroke="#e11d48" strokeDasharray="4 4" />
        <rect x="520" y="136" width="128" height="18" rx="4" fill="var(--rr-paper)" />
        <text x="584" y="148" textAnchor="middle" fill="#e11d48" fontSize="8.8" className="mono">{t('Sweep / Stop Level')}</text>

        <polyline
          points={current.bars.slice(0, stageIdx + 1).map((y, i) => `${xs[i]},${y}`).join(' ')}
          fill="none"
          stroke={scenario === 'complete-6' ? '#059669' : '#e11d48'}
          strokeWidth="3"
        />

        {current.bars.map((y, idx) => (
          <circle
            key={idx}
            cx={xs[idx]}
            cy={y}
            r={idx <= stageIdx ? 6 : 4}
            fill={idx <= stageIdx ? (scenario === 'complete-6' ? '#059669' : '#e11d48') : 'var(--ema-border)'}
          />
        ))}

        <rect x="28" y="22" width="248" height="24" rx="6" fill="color-mix(in srgb, var(--ema-accent) 12%, transparent)" />
        <text x="152" y="38" textAnchor="middle" fill="var(--ema-accent)" fontSize="9.6" fontWeight="700">
          {t(current.tag)}
        </text>
      </svg>

      <div className="ema-stage-note">{t(current.note)}</div>
      <figcaption className="ema-caption">
        {t('Every entry trigger relies on higher-timeframe direction, active session flow, and verified displacement for structural validity.')}
      </figcaption>
    </figure>
  );
};
