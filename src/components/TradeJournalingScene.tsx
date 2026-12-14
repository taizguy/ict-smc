import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type TjScenario = 'honest-log' | 'hindsight-rewrite' | 'unfilled-inflation';

interface TjStage {
  tag: string;
  note: string;
  badge: string;
  curve: number[];
}

const SCENARIOS: Record<TjScenario, { label: string; stages: TjStage[] }> = {
  'honest-log': {
    label: 'Honest Pre-Reveal Log',
    stages: [
      {
        tag: '1. Freeze & Save Before',
        note: 'Stage 1: Freeze replay at 09:35, save screenshot #1, and write invalidation below 100 before advancing.',
        badge: 'Pre-Img Saved',
        curve: [0, 0, 0, 0, 0],
      },
      {
        tag: '2. Two Fills & One Unfilled',
        note: 'Stage 2: Idea 1 fills and wins (+2R); Idea 2 misses limit by 2 ticks (Unfilled 0R); Idea 3 stops (-1R).',
        badge: '+1.0R Gross',
        curve: [0, 2.0, 2.0, 1.0, 1.0],
      },
      {
        tag: '3. Deduct Declared Costs',
        note: 'Stage 3: Apply consistent 0.1R execution cost per filled trade (-0.2R) across the two resolved executions.',
        badge: '+0.8R Net',
        curve: [0, 1.9, 1.9, 0.8, 0.8],
      },
      {
        tag: '4. Preserve Rejected & Ambiguous',
        note: 'Stage 4: Archive the missed limit and rejected days cleanly—audit-ready log finishes at +0.8R.',
        badge: 'Audit Clean',
        curve: [0, 1.9, 1.9, 0.8, 0.8],
      },
    ],
  },
  'hindsight-rewrite': {
    label: 'Hindsight Bias Rewrite',
    stages: [
      {
        tag: '1. Scroll Completed Chart',
        note: 'Stage 1: Looks backward on a finished week where reversals appear obvious in hindsight (+3R claimed).',
        badge: 'Hindsight +3R',
        curve: [0, 1.5, 3.0, 3.0, 3.0],
      },
      {
        tag: '2. Edit Note After Outcome',
        note: 'Stage 2: Quietly deletes a wrong mid-morning expectation note once afternoon price drops.',
        badge: 'Note Altered',
        curve: [0, 1.5, 3.0, 4.0, 4.0],
      },
      {
        tag: '3. Skip Loser Ambiguity',
        note: 'Stage 3: Assumes an ambiguous inside-bar wick bounced instead of hitting the stop first.',
        badge: 'False +5R',
        curve: [0, 1.5, 3.0, 5.0, 5.0],
      },
      {
        tag: '4. Live Collapse on Unseen Data',
        note: 'Stage 4: When forced to trade hidden right-edge candles live, unseen uncertainty breaks expectations.',
        badge: 'Illusion Broken',
        curve: [0, 1.5, 3.0, 0.5, -2.0],
      },
    ],
  },
  'unfilled-inflation': {
    label: 'Unfilled Limit Inflation',
    stages: [
      {
        tag: '1. 4 Unfilled Limits Run Away',
        note: 'Stage 1: Four qualifying setups miss the declared limit entry by a few ticks and rally to +2R.',
        badge: '4 Unfilled',
        curve: [0, 0, 0, 0, 0],
      },
      {
        tag: '2. Mistake Misses for Wins',
        note: 'Stage 2: Trader logs all four unfilled ideas as +8R wins alongside 3 actual wins (+14R claimed).',
        badge: 'Inflated +14R',
        curve: [0, 4, 8, 12, 14],
      },
      {
        tag: '3. Strip Unfilled Bucket',
        note: 'Stage 3: Properly excluding the 4 unfilled setups drops gross realized result from +14R to +6R (-2R losses = +4R).',
        badge: 'True +4.0R',
        curve: [0, 2, 4, 3, 4],
      },
      {
        tag: '4. Honest Sample Accounting',
        note: 'Stage 4: Keeping unfilled limits separate reveals whether entry rules are too strict without faking profits.',
        badge: 'Honest Log',
        curve: [0, 2, 4, 3, 4],
      },
    ],
  },
};

export const TradeJournalingScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<TjScenario>('honest-log');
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
  const mapY = (r: number) => 160 - Math.max(-3, Math.min(14, r)) * 7.5;
  const points = current.curve.map((v, i) => `${xs[i]},${mapY(v).toFixed(1)}`).join(' ');
  const strokeColor = scenario === 'hindsight-rewrite' ? '#e11d48' : scenario === 'unfilled-inflation' ? '#d97706' : '#059669';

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
    <figure className="tj-card" data-tj-figure="scene" tabIndex={staticOnly ? undefined : 0} onKeyDown={handleKeyDown}>
      <div className="tj-card-head">
        <div className="tj-card-title">
          <span>{t('Motion Study: Honest Pre-Reveal Log vs. Hindsight & Unfilled Traps')}</span>
        </div>
        <span className="tj-badge">{t('Play / Step / Switch Mode')}</span>
      </div>

      {!staticOnly && (
        <div className="tj-controls">
          <div className="tj-mode-tabs" role="tablist" aria-label={t('Select replay scenario')}>
            {(Object.keys(SCENARIOS) as TjScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`tj-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="tj-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="tj-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="tj-icon-btn"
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
              className="tj-icon-btn"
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
              className="tj-icon-btn"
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
        className="tj-svg"
        role="img"
        aria-label={t('Interactive replay journaling comparison across honest pre-reveal logging, hindsight rewriting, and unfilled limit inflation')}
      >
        <rect x="10" y="10" width="700" height="200" rx="10" fill="var(--rr-paper)" stroke="var(--tj-border)" />
        <line x1="48" y1={mapY(0)} x2="665" y2={mapY(0)} stroke="var(--tj-border)" strokeDasharray="4 4" />
        <text x="52" y={mapY(0) - 6} fill="var(--tj-muted)" fontSize="8.6" className="mono">0.0R</text>
        <polyline points={points} fill="none" stroke={strokeColor} strokeWidth="3" strokeLinejoin="round" />
        {current.curve.map((val, idx) => (
          <circle key={idx} cx={xs[idx]} cy={mapY(val)} r="4.5" fill={strokeColor} />
        ))}
        <rect x="28" y="22" width="268" height="26" rx="6" fill="color-mix(in srgb, var(--tj-accent) 12%, transparent)" />
        <text x="162" y="39" textAnchor="middle" fill="var(--tj-accent)" fontSize="9.4" fontWeight="700">
          {t(current.tag)}
        </text>
        <rect x="525" y="22" width="168" height="26" rx="6" fill="var(--tj-surface)" stroke="var(--tj-border)" />
        <text x="609" y="39" textAnchor="middle" fill={strokeColor} fontSize="9.2" fontWeight="700" className="mono">
          {t(current.badge)}
        </text>
      </svg>

      <div className="tj-stage-note">{t(current.note)}</div>
      <figcaption className="tj-caption">
        {t('Synthetic replay illustration: honest classification and pre-reveal screenshots expose inflated hindsight accounting.')}
      </figcaption>
    </figure>
  );
};
