import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type WprScenario = 'focused-prep' | 'cluttered-12' | 'midweek-switch';

interface WprStage {
  tag: string;
  note: string;
  badge: string;
  curve: number[];
}

const SCENARIOS: Record<WprScenario, { label: string; stages: WprStage[] }> = {
  'focused-prep': {
    label: 'Focused Two-Sided Prep',
    stages: [
      {
        tag: '1. Sunday 45-Min Funnel',
        note: 'Stage 1: Audit CPI/FOMC calendar, mark PWH/PWL on 3 focus pairs, and save Sunday snapshot.',
        badge: '3 Pairs / 45m',
        curve: [0, 0, 0, 0, 0],
      },
      {
        tag: '2. Monday Calm Wait',
        note: 'Stage 2: Price sits mid-range on Monday; alerts remain silent so trader executes zero forced trades.',
        badge: 'Alerts Armed',
        curve: [0, 0, 0, 0, 0],
      },
      {
        tag: '3. Tuesday Scenario A Fires',
        note: 'Stage 3: Tuesday NY Open sweeps PWL and shifts 1H structure—Scenario A executes cleanly (+2.4R).',
        badge: 'Scenario A',
        curve: [0, 0, 2.4, 2.4, 2.4],
      },
      {
        tag: '4. Friday Review Ready',
        note: 'Stage 4: Week finishes at +3.6R with zero news-spike surprises and calm screen hours.',
        badge: '+3.6R Clean',
        curve: [0, 0, 2.4, 3.6, 3.6],
      },
    ],
  },
  'cluttered-12': {
    label: 'Cluttered 12-Pair Guessing',
    stages: [
      {
        tag: '1. 12 Pairs, Zero Calendar',
        note: 'Stage 1: Skips holiday/news audit and draws 50 random lines across 12 pairs in 20 rushed minutes.',
        badge: 'Cluttered',
        curve: [0, 0, 0, 0, 0],
      },
      {
        tag: '2. Monday Blind FOMO',
        note: 'Stage 2: Enters three correlated USD pairs simultaneously ahead of unflagged macro news (-2.2R).',
        badge: '3x Correlated',
        curve: [0, -2.2, -2.2, -2.2, -2.2],
      },
      {
        tag: '3. Holiday Chop Loss',
        note: 'Stage 3: Forces trades during a thin bank-holiday session and hits two avoidable chop stops (-3.5R).',
        badge: 'Holiday Trap',
        curve: [0, -2.2, -3.5, -3.5, -3.5],
      },
      {
        tag: '4. Overwhelmed Reset',
        note: 'Stage 4: Loses track of origin levels and ends Friday exhausted at -4.0R.',
        badge: '-4.0R Drift',
        curve: [0, -2.2, -3.5, -4.0, -4.0],
      },
    ],
  },
  'midweek-switch': {
    label: 'Mid-Week Scenario Switch',
    stages: [
      {
        tag: '1. Sunday Map Logged',
        note: 'Stage 1: Scenario A (Bullish above 1.0800) and Scenario B (Bearish below 1.0740) saved on Sunday.',
        badge: 'Snapshot v1',
        curve: [0, 0, 0, 0, 0],
      },
      {
        tag: '2. Tuesday Breaks Support',
        note: 'Stage 2: Tuesday Daily candle closes impulsively below 1.0740, invalidating Scenario A cleanly.',
        badge: 'A Invalidated',
        curve: [0, -0.3, -0.3, -0.3, -0.3],
      },
      {
        tag: '3. Wednesday Snapshot v2',
        note: 'Stage 3: Archives Sunday image untouched, logs Wednesday Scenario B activation, and executes +2.1R short.',
        badge: 'Scenario B',
        curve: [0, -0.3, 1.8, 1.8, 1.8],
      },
      {
        tag: '4. Honest Revision Log',
        note: 'Stage 4: Weekly journal shows both original thesis and clean mid-week adaptation (+1.8R).',
        badge: '+1.8R Pivot',
        curve: [0, -0.3, 1.8, 1.8, 1.8],
      },
    ],
  },
};

export const WeeklyPrepRoutineScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<WprScenario>('focused-prep');
  const [stageIdx, setStageIdx] = useState(0);
  const [playing, setPlaying] = useState(!staticOnly);

  useEffect(() => {
    if (staticOnly || !playing) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setStageIdx((prev) => (prev + 1) % 4);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [playing, staticOnly, scenario]);

  const current = SCENARIOS[scenario].stages[stageIdx];
  const xs = [70, 210, 350, 490, 630];
  const mapY = (r: number) => 118 - Math.max(-4.5, Math.min(4.2, r)) * 16;
  const points = current.curve.map((v, i) => `${xs[i]},${mapY(v).toFixed(1)}`).join(' ');
  const strokeColor = scenario === 'cluttered-12' ? '#e11d48' : scenario === 'midweek-switch' ? '#0891b2' : '#059669';

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (staticOnly) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPlaying(false);
      setStageIdx((i) => (i + 1) % 4);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPlaying(false);
      setStageIdx((i) => (i + 3) % 4);
    } else if (e.key === ' ' && e.target === e.currentTarget) {
      e.preventDefault();
      setPlaying((p) => !p);
    }
  };

  return (
    <figure className="wpr-card" data-wpr-figure="scene" tabIndex={staticOnly ? undefined : 0} onKeyDown={handleKeyDown}>
      <div className="wpr-card-head">
        <div className="wpr-card-title">
          <span>{t('Motion Study: Focused Two-Sided Prep vs. Cluttered 12-Pair Guessing')}</span>
        </div>
        <span className="wpr-badge">{t('Play / Step / Switch Mode')}</span>
      </div>

      {!staticOnly && (
        <div className="wpr-controls">
          <div className="wpr-mode-tabs" role="tablist" aria-label={t('Select prep scenario')}>
            {(Object.keys(SCENARIOS) as WprScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`wpr-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="wpr-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="wpr-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="wpr-icon-btn"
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
              className="wpr-icon-btn"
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
              className="wpr-icon-btn"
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
        viewBox="0 0 720 220"
        className="wpr-svg"
        role="img"
        aria-label={t('Interactive comparison of focused Sunday two-sided prep, cluttered 12-pair guessing, and mid-week scenario switching')}
      >
        <rect x="10" y="10" width="700" height="200" rx="10" fill="var(--rr-paper)" stroke="var(--wpr-border)" />
        <line x1="48" y1={mapY(0)} x2="665" y2={mapY(0)} stroke="var(--wpr-border)" strokeDasharray="4 4" />
        <text x="52" y={mapY(0) - 6} fill="var(--wpr-muted)" fontSize="8.6" className="mono">0.0R</text>
        <polyline points={points} fill="none" stroke={strokeColor} strokeWidth="3" strokeLinejoin="round" />
        {current.curve.map((val, idx) => (
          <circle key={idx} cx={xs[idx]} cy={mapY(val)} r="4.5" fill={strokeColor} />
        ))}
        <rect x="28" y="22" width="268" height="26" rx="6" fill="color-mix(in srgb, var(--wpr-accent) 12%, transparent)" />
        <text x="162" y="39" textAnchor="middle" fill="var(--wpr-accent)" fontSize="9.4" fontWeight="700">
          {t(current.tag)}
        </text>
        <rect x="525" y="22" width="168" height="26" rx="6" fill="var(--wpr-surface)" stroke="var(--wpr-border)" />
        <text x="609" y="39" textAnchor="middle" fill={strokeColor} fontSize="9.2" fontWeight="700" className="mono">
          {t(current.badge)}
        </text>
      </svg>

      <div className="wpr-stage-note">{t(current.note)}</div>
      <figcaption className="wpr-caption">
        {t('Synthetic routine simulation: capping watchlists and writing two-sided scenarios keeps mid-week decisions objective.')}
      </figcaption>
    </figure>
  );
};
