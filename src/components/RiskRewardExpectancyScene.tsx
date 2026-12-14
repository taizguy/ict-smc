import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type RreScenario = 'disciplined-3r' | 'early-exit-drift' | 'variance-cluster';

interface RreStage {
  tag: string;
  note: string;
  netR: string;
  realizedRR: string;
  cumR: number[];
}

const SCENARIOS: Record<RreScenario, { label: string; stages: RreStage[] }> = {
  'disciplined-3r': {
    label: 'Disciplined 1:3 Plan',
    stages: [
      {
        tag: '1. Initial Three Losses (-3R)',
        note: 'Stage 1: Three compliant -1.0R stops open the sample—normal variance for a 35%–40% model.',
        netR: '-3.0R',
        realizedRR: 'Target 3.0R',
        cumR: [0, -1, -2, -3, -3, -3],
      },
      {
        tag: '2. First Full +3.0R Winner',
        note: 'Stage 2: Holding cleanly to the liquidity target recovers all three prior losses in one trade.',
        netR: '-0.1R (cost)',
        realizedRR: '3.0R Realized',
        cumR: [0, -1, -2, -3, -0.1, -0.1],
      },
      {
        tag: '3. Loss Followed by +3.0R',
        note: 'Stage 3: Another -1.0R stop and second +3.0R winner lift the sample net positive after costs.',
        netR: '+1.8R',
        realizedRR: '3.0R Realized',
        cumR: [0, -1, -2, -3, -0.1, 1.8],
      },
      {
        tag: '4. Second Expansion (+4.7R Net)',
        note: 'Stage 4: Even at a 37.5% sample hit rate, letting planned 3R winners complete produces steady positive drift.',
        netR: '+4.7R',
        realizedRR: '+0.58R / trade',
        cumR: [0, -2, -3, -0.1, 1.8, 4.7],
      },
    ],
  },
  'early-exit-drift': {
    label: 'Early-Exit Drift (1.3R)',
    stages: [
      {
        tag: '1. Three Full -1R Stops',
        note: 'Stage 1: Losing trades still hit the full -1.0R stop—early-exit traders rarely cut losers early.',
        netR: '-3.0R',
        realizedRR: '-1.0R Loss',
        cumR: [0, -1, -2, -3, -3, -3],
      },
      {
        tag: '2. Panic Close at +1.3R',
        note: 'Stage 2: Fear during a minor pullback triggers a manual close at +1.3R instead of waiting for +3.0R.',
        netR: '-1.8R',
        realizedRR: '1.3R Realized',
        cumR: [0, -1, -2, -3, -1.8, -1.8],
      },
      {
        tag: '3. Friction + Another -1R',
        note: 'Stage 3: Another loss plus 1.3R scalp keeps the account stuck below break-even despite the same chart setup.',
        netR: '-1.6R',
        realizedRR: '1.3R Realized',
        cumR: [0, -1, -2, -3, -1.8, -1.6],
      },
      {
        tag: '4. Net Negative Expectancy',
        note: 'Stage 4: Identical entries, opposite outcome: cutting winners at 1.3R leaves the sample underwater after costs.',
        netR: '-1.4R',
        realizedRR: '-0.18R / trade',
        cumR: [0, -2, -3, -1.8, -2.8, -1.4],
      },
    ],
  },
  'variance-cluster': {
    label: '6-Loss Variance Cluster',
    stages: [
      {
        tag: '1. Cold Streak Begins',
        note: 'Stage 1: A positive-expectancy setup hits four straight compliant -1R losses in choppy price action.',
        netR: '-4.0R',
        realizedRR: 'Sample 4 trades',
        cumR: [0, -1, -2, -3, -4, -4],
      },
      {
        tag: '2. Six Consecutive -1R Stops',
        note: 'Stage 2: Six losses in a row reach -6.2R with costs—statistically routine over a 100-trade year.',
        netR: '-6.2R',
        realizedRR: 'Sample 6 trades',
        cumR: [0, -1, -2, -4, -5.1, -6.2],
      },
      {
        tag: '3. Staying Disciplined at 1R',
        note: 'Stage 3: Because size stayed at 1%, two +3.0R winners swiftly recover nearly the entire drawdown.',
        netR: '-0.4R',
        realizedRR: '2 × +3.0R',
        cumR: [0, -2, -4, -6.2, -3.3, -0.4],
      },
      {
        tag: '4. Law of Large Numbers',
        note: 'Stage 4: Sample-wide expectancy emerges over 50–100+ trades only if position sizing survived the cluster.',
        netR: '+2.5R',
        realizedRR: 'Recovered',
        cumR: [0, -4, -6.2, -3.3, -0.4, 2.5],
      },
    ],
  },
};

export const RiskRewardExpectancyScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<RreScenario>('disciplined-3r');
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
  const xs = [70, 175, 280, 385, 490, 595];
  const mapY = (r: number) => {
    const clamped = Math.max(-7, Math.min(6, r));
    return 185 - ((clamped + 7) / 13) * 125;
  };
  const points = current.cumR.map((v, i) => `${xs[i]},${mapY(v).toFixed(1)}`).join(' ');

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
    <figure className="rre-card" data-rre-figure="scene" tabIndex={staticOnly ? undefined : 0} onKeyDown={handleKeyDown}>
      <div className="rre-card-head">
        <div className="rre-card-title">
          <span>{t('Motion Study: Planned 3R Hold vs. Early-Exit Drift & Variance')}</span>
        </div>
        <span className="rre-badge">{t('Play / Step / Switch Mode')}</span>
      </div>

      {!staticOnly && (
        <div className="rre-controls">
          <div className="rre-mode-tabs" role="tablist" aria-label={t('Select expectancy scenario')}>
            {(Object.keys(SCENARIOS) as RreScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`rre-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="rre-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="rre-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="rre-icon-btn"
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
              className="rre-icon-btn"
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
              className="rre-icon-btn"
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
        className="rre-svg"
        role="img"
        aria-label={t('Interactive R-multiple curve comparing disciplined 3R holding, 1.3R early exit drift, and surviving a six-loss variance cluster')}
      >
        <rect x="10" y="10" width="700" height="200" rx="10" fill="var(--rr-paper)" stroke="var(--rre-border)" />
        <line x1="50" y1={mapY(0)} x2="660" y2={mapY(0)} stroke="var(--rre-border)" strokeDasharray="4 4" />
        <text x="58" y={mapY(0) - 6} fill="var(--rre-muted)" fontSize="8.6" className="mono">0.0R</text>

        <polyline
          points={points}
          fill="none"
          stroke={scenario === 'early-exit-drift' ? '#e11d48' : scenario === 'variance-cluster' ? '#0891b2' : '#059669'}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {current.cumR.map((v, idx) => (
          <circle
            key={idx}
            cx={xs[idx]}
            cy={mapY(v)}
            r="4.5"
            fill={scenario === 'early-exit-drift' ? '#e11d48' : scenario === 'variance-cluster' ? '#0891b2' : '#059669'}
          />
        ))}

        <rect x="525" y="22" width="170" height="58" rx="6" fill="var(--rre-surface)" stroke="var(--rre-border)" />
        <text x="610" y="42" textAnchor="middle" fill="var(--rre-ink)" fontSize="9.4" fontWeight="700" className="mono">
          {`${t('Net')}: ${current.netR}`}
        </text>
        <text x="610" y="62" textAnchor="middle" fill="var(--rre-accent)" fontSize="9" className="mono">
          {t(current.realizedRR)}
        </text>

        <rect x="28" y="22" width="278" height="26" rx="6" fill="color-mix(in srgb, var(--rre-accent) 12%, transparent)" />
        <text x="167" y="39" textAnchor="middle" fill="var(--rre-accent)" fontSize="9.6" fontWeight="700">
          {t(current.tag)}
        </text>
      </svg>

      <div className="rre-stage-note">{t(current.note)}</div>
      <figcaption className="rre-caption">
        {t('Synthetic R-multiple exercise: identical entry patterns yield opposite expectancy depending on whether winners complete planned targets or get cut early.')}
      </figcaption>
    </figure>
  );
};
