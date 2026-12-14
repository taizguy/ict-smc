import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type PdScenario = 'patient-wait' | 'boredom-chop' | 'missing-gate';

interface PdStage {
  tag: string;
  note: string;
  badge: string;
  curve: number[];
}

const SCENARIOS: Record<PdScenario, { label: string; stages: PdStage[] }> = {
  'patient-wait': {
    label: 'Patient Window Wait',
    stages: [
      {
        tag: '1. Pre-Market Alerts Set',
        note: 'Stage 1: Daily levels marked and price alerts armed. No orders placed during slow pre-open range.',
        badge: 'Waiting',
        curve: [0, 0, 0, 0, 0],
      },
      {
        tag: '2. Alert Triggers in Window',
        note: 'Stage 2: Price sweeps the prior low inside the 08:30–11:30 window; checklist verified in calm cold state.',
        badge: 'Gate Check',
        curve: [0, 0, 0, 0, 0],
      },
      {
        tag: '3. Binary Trigger Closes',
        note: 'Stage 3: M5 displacement closes cleanly; 1R bracket order fills with stop behind structural low.',
        badge: 'A-Grade Fill',
        curve: [0, 0, 0.4, 1.2, 1.2],
      },
      {
        tag: '4. Target & Daily Done (+2.2R)',
        note: 'Stage 4: Target fills at +2.2R; terminal closes for the day with 100% rule adherence.',
        badge: '100% A-Grade',
        curve: [0, 0, 0.4, 1.2, 2.2],
      },
    ],
  },
  'boredom-chop': {
    label: 'Boredom Overtrading',
    stages: [
      {
        tag: '1. Staring at Quiet Range',
        note: 'Stage 1: Trader watches every 1-minute tick for 90 minutes without alerts, growing restless.',
        badge: 'Restless',
        curve: [0, 0, 0, 0, 0],
      },
      {
        tag: '2. Random Chop Entry (-1.0R)',
        note: 'Stage 2: Enters mid-range before the session window opens and gets stopped by normal chop (-1.0R).',
        badge: 'C-Grade #1',
        curve: [0, -1, -1, -1, -1],
      },
      {
        tag: '3. Second Impulse Click (-1.0R)',
        note: 'Stage 3: Takes another marginal fade outside rules to recoup the morning loss (-2.0R total).',
        badge: 'C-Grade #2',
        curve: [0, -1, -2, -2, -2],
      },
      {
        tag: '4. Valid Setup Missed (-2.0R)',
        note: 'Stage 4: Exhausted and near daily cap when the real A-grade setup finally arrives at 10:15.',
        badge: '33% Adherent',
        curve: [0, -1, -2, -2, -2],
      },
    ],
  },
  'missing-gate': {
    label: 'A-Grade Pass on Missing Gate',
    stages: [
      {
        tag: '1. Window Opens at POI',
        note: 'Stage 1: Price reaches the marked 1H level inside the session window; trader opens the 5-gate checklist.',
        badge: '4/5 Gates',
        curve: [0, 0, 0, 0, 0],
      },
      {
        tag: '2. Trigger Gate Missing',
        note: 'Stage 2: High-impact news hits in 4 minutes and no clean M5 structure shift closes.',
        badge: 'No Trigger',
        curve: [0, 0, 0, 0, 0],
      },
      {
        tag: '3. Zero Clicks Placed',
        note: 'Stage 3: Trader honours the binary No-Gate rule and keeps hands off as news spikes both ways.',
        badge: 'Protected',
        curve: [0, 0, 0, 0, 0],
      },
      {
        tag: '4. Capital & Focus Preserved (0R)',
        note: 'Stage 4: Session ends flat at 0.0R—logged as an A-grade No-Trade pass protecting future edge.',
        badge: 'A-Grade Pass',
        curve: [0, 0, 0, 0, 0],
      },
    ],
  },
};

export const PatienceDisciplineScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<PdScenario>('patient-wait');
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
  const mapY = (r: number) => 128 - Math.max(-2.5, Math.min(2.8, r)) * 22;
  const points = current.curve.map((v, i) => `${xs[i]},${mapY(v).toFixed(1)}`).join(' ');
  const strokeColor = scenario === 'boredom-chop' ? '#e11d48' : scenario === 'missing-gate' ? '#0891b2' : '#059669';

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
    <figure className="pd-card" data-pd-figure="scene" tabIndex={staticOnly ? undefined : 0} onKeyDown={handleKeyDown}>
      <div className="pd-card-head">
        <div className="pd-card-title">
          <span>{t('Motion Study: Patient Window Execution vs. Boredom Overtrading')}</span>
        </div>
        <span className="pd-badge">{t('Play / Step / Switch Mode')}</span>
      </div>

      {!staticOnly && (
        <div className="pd-controls">
          <div className="pd-mode-tabs" role="tablist" aria-label={t('Select discipline scenario')}>
            {(Object.keys(SCENARIOS) as PdScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`pd-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="pd-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="pd-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="pd-icon-btn"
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
              className="pd-icon-btn"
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
              className="pd-icon-btn"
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
        className="pd-svg"
        role="img"
        aria-label={t('Interactive comparison of patient sniper execution, boredom chop overtrading, and passing an invalid gate')}
      >
        <rect x="10" y="10" width="700" height="200" rx="10" fill="var(--rr-paper)" stroke="var(--pd-border)" />
        <line x1="48" y1={mapY(0)} x2="665" y2={mapY(0)} stroke="var(--pd-border)" strokeDasharray="4 4" />
        <text x="52" y={mapY(0) - 6} fill="var(--pd-muted)" fontSize="8.6" className="mono">0.0R</text>
        <polyline points={points} fill="none" stroke={strokeColor} strokeWidth="3" strokeLinejoin="round" />
        {current.curve.map((val, idx) => (
          <circle key={idx} cx={xs[idx]} cy={mapY(val)} r="4.5" fill={strokeColor} />
        ))}
        <rect x="28" y="22" width="268" height="26" rx="6" fill="color-mix(in srgb, var(--pd-accent) 12%, transparent)" />
        <text x="162" y="39" textAnchor="middle" fill="var(--pd-accent)" fontSize="9.4" fontWeight="700">
          {t(current.tag)}
        </text>
        <rect x="525" y="22" width="168" height="26" rx="6" fill="var(--pd-surface)" stroke="var(--pd-border)" />
        <text x="609" y="39" textAnchor="middle" fill={strokeColor} fontSize="9.2" fontWeight="700" className="mono">
          {t(current.badge)}
        </text>
      </svg>

      <div className="pd-stage-note">{t(current.note)}</div>
      <figcaption className="pd-caption">
        {t('Synthetic process simulation: structured patience reserves capital and mental energy exclusively for fully qualified setups.')}
      </figcaption>
    </figure>
  );
};
