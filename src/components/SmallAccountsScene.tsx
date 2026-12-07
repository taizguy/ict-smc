import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type SaScenario = 'disciplined-micro' | 'oversized-flip' | 'step-down-survival';

interface SaStage {
  tag: string;
  note: string;
  balanceLabel: string;
  riskLabel: string;
  equity: number[];
}

const SCENARIOS: Record<SaScenario, { label: string; stages: SaStage[] }> = {
  'disciplined-micro': {
    label: 'Disciplined 1% Micro Sizing',
    stages: [
      {
        tag: '1. $1,000 Base + 0.01 FX Lots',
        note: 'Stage 1: Starting with $1,000, risking 1% ($10) fits cleanly into 0.01–0.04 micro lots.',
        balanceLabel: '$1,000',
        riskLabel: '1.0% ($10)',
        equity: [1000, 990, 980, 1005, 995, 1025],
      },
      {
        tag: '2. Routine Two-Loss Dip ($980)',
        note: 'Stage 2: Two compliant -1R stops reduce equity by just $20 (-2.0%), preserving full calm.',
        balanceLabel: '$980',
        riskLabel: '1.0% ($9.80)',
        equity: [1000, 990, 980, 980, 980, 980],
      },
      {
        tag: '3. +2.5R & +3R Asymmetric Recovery',
        note: 'Stage 3: Clean asymmetric setups rebuild past peak steadily without over-leveraging.',
        balanceLabel: '$1,035',
        riskLabel: '1.0% ($10.35)',
        equity: [1000, 990, 980, 1005, 995, 1035],
      },
      {
        tag: '4. Compounding Scales Gradually',
        note: 'Stage 4: Over 40+ disciplined trades, fractional sizing scales naturally from realized net positive expectancy.',
        balanceLabel: '$1,120',
        riskLabel: '1.0% ($11.20)',
        equity: [1000, 980, 1005, 1035, 1075, 1120],
      },
    ],
  },
  'oversized-flip': {
    label: 'Over-Leveraged Flip Trap',
    stages: [
      {
        tag: '1. $500 + Oversized 1 MES (10% Risk)',
        note: 'Stage 1: A 10-point stop on 1 MES ($50 risk) puts 10% of a $500 balance on every trade.',
        balanceLabel: '$500',
        riskLabel: '10% ($50)',
        equity: [500, 450, 450, 450, 450, 450],
      },
      {
        tag: '2. Three Losses Drop to $350 (-30%)',
        note: 'Stage 2: Three normal stops wipe out $150; each subsequent $50 stop now risks 14.3% of remaining cash.',
        balanceLabel: '$350',
        riskLabel: '14.3% ($50)',
        equity: [500, 450, 400, 350, 350, 350],
      },
      {
        tag: '3. Margin Constraint & Revenge Tilt',
        note: 'Stage 3: Minimum contract floor forces higher % risk per loss, accelerating collapse toward $200.',
        balanceLabel: '$200',
        riskLabel: '25.0% ($50)',
        equity: [500, 450, 400, 350, 275, 200],
      },
      {
        tag: '4. Ruin From Minimum Lot Floor',
        note: 'Stage 4: A routine 6-loss variance cluster destroys the small account purely due to contract floor mismatch.',
        balanceLabel: '$100 (-80%)',
        riskLabel: 'Account Broken',
        equity: [500, 350, 275, 200, 150, 100],
      },
    ],
  },
  'step-down-survival': {
    label: 'Loss Step-Down Survival',
    stages: [
      {
        tag: '1. $1,000 Starting Budget (1%)',
        note: 'Stage 1: Begin with a strict 1.0% budget and written 3-loss step-down rule.',
        balanceLabel: '$1,000',
        riskLabel: '1.0% ($10)',
        equity: [1000, 990, 980, 970, 970, 970],
      },
      {
        tag: '2. Three Losses Trigger 0.5% Step-Down',
        note: 'Stage 2: After three consecutive -1R stops ($970), planned risk halves to 0.5% ($4.85) automatically.',
        balanceLabel: '$970',
        riskLabel: '0.5% Step-Down',
        equity: [1000, 990, 980, 970, 965, 960],
      },
      {
        tag: '3. Cold Streak Cushioning ($955)',
        note: 'Stage 3: Three more losses at 0.5% cost only $15 instead of $30—total drawdown stays under 5%.',
        balanceLabel: '$955',
        riskLabel: '0.5% ($4.78)',
        equity: [1000, 980, 970, 965, 960, 955],
      },
      {
        tag: '4. Paper Check & Steady Rebuild',
        note: 'Stage 4: Reviewing rules in replay restores execution clarity and rebuilds equity without panic.',
        balanceLabel: '$1,015',
        riskLabel: '1.0% Restored',
        equity: [1000, 970, 955, 975, 995, 1015],
      },
    ],
  },
};

export const SmallAccountsScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<SaScenario>('disciplined-micro');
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
  const mapY = (eq: number) => {
    const maxV = scenario === 'oversized-flip' ? 540 : 1160;
    const minV = scenario === 'oversized-flip' ? 80 : 920;
    const clamped = Math.max(minV, Math.min(maxV, eq));
    return 185 - ((clamped - minV) / (maxV - minV)) * 125;
  };
  const points = current.equity.map((v, i) => `${xs[i]},${mapY(v).toFixed(1)}`).join(' ');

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
    <figure className="sa-card" data-sa-figure="scene" tabIndex={staticOnly ? undefined : 0} onKeyDown={handleKeyDown}>
      <div className="sa-card-head">
        <div className="sa-card-title">
          <span>{t('Motion Study: Small-Account Survival vs. Contract-Floor Over-Leverage')}</span>
        </div>
        <span className="sa-badge">{t('Play / Step / Switch Mode')}</span>
      </div>

      {!staticOnly && (
        <div className="sa-controls">
          <div className="sa-mode-tabs" role="tablist" aria-label={t('Select small-account scenario')}>
            {(Object.keys(SCENARIOS) as SaScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`sa-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="sa-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="sa-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="sa-icon-btn"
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
              className="sa-icon-btn"
              aria-label={t('Next stage')}
              onClick={() => {
                setPlaying(false);
                setStageIdx((i) => (i + 1) % 4);
              }}
            >
              <SkipForward size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="sa-icon-btn"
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
        className="sa-svg"
        role="img"
        aria-label={t('Interactive small-account equity curve comparing 1% micro sizing, oversized 1 MES flip blowup, and drawdown step-down recovery')}
      >
        <rect x="10" y="10" width="700" height="200" rx="10" fill="var(--rr-paper)" stroke="var(--sa-border)" />
        <line x1="50" y1={mapY(scenario === 'oversized-flip' ? 500 : 1000)} x2="660" y2={mapY(scenario === 'oversized-flip' ? 500 : 1000)} stroke="var(--sa-border)" strokeDasharray="4 4" />

        <polyline
          points={points}
          fill="none"
          stroke={scenario === 'oversized-flip' ? '#e11d48' : scenario === 'step-down-survival' ? '#0891b2' : '#059669'}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {current.equity.map((eq, idx) => (
          <circle
            key={idx}
            cx={xs[idx]}
            cy={mapY(eq)}
            r="4.5"
            fill={scenario === 'oversized-flip' ? '#e11d48' : scenario === 'step-down-survival' ? '#0891b2' : '#059669'}
          />
        ))}

        <rect x="525" y="22" width="170" height="58" rx="6" fill="var(--sa-surface)" stroke="var(--sa-border)" />
        <text x="610" y="42" textAnchor="middle" fill="var(--sa-ink)" fontSize="9.2" fontWeight="700" className="mono">
          {`${t('Eq')}: ${t(current.balanceLabel)}`}
        </text>
        <text x="610" y="62" textAnchor="middle" fill="var(--sa-accent)" fontSize="9" className="mono">
          {t(current.riskLabel)}
        </text>

        <rect x="28" y="22" width="278" height="26" rx="6" fill="color-mix(in srgb, var(--sa-accent) 12%, transparent)" />
        <text x="167" y="39" textAnchor="middle" fill="var(--sa-accent)" fontSize="9.6" fontWeight="700">
          {t(current.tag)}
        </text>
      </svg>

      <div className="sa-stage-note">{t(current.note)}</div>
      <figcaption className="sa-caption">
        {t('Synthetic small-account exercise: matching minimum contract increments to balance and stepping risk down during drawdowns protects small equity.')}
      </figcaption>
    </figure>
  );
};
