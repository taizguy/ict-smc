import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type RmScenario = 'fractional-1pct' | 'overleveraged-5pct' | 'step-down';

interface RmStage {
  tag: string;
  note: string;
  riskLabel: string;
  equity: number[];
  ddPct: number;
  recoveryPct: number;
}

const SCENARIOS: Record<RmScenario, { label: string; stages: RmStage[] }> = {
  'fractional-1pct': {
    label: '1% Fractional Sizing',
    stages: [
      {
        tag: '1. Baseline ($10,000 Equity)',
        note: 'Stage 1: Risking 1.0% ($100) per trade keeps position sizing proportional as equity changes.',
        riskLabel: '1.0% / trade',
        equity: [10000, 9900, 9801, 9703, 9606, 9510],
        ddPct: 0.0,
        recoveryPct: 0.0,
      },
      {
        tag: '2. Three Consecutive Losses',
        note: 'Stage 2: Three -1R stops reduce equity to $9,703 (-2.97%)—easily absorbed without emotional panic.',
        riskLabel: '1.0% ($97)',
        equity: [10000, 9900, 9801, 9703, 9703, 9703],
        ddPct: 3.0,
        recoveryPct: 3.1,
      },
      {
        tag: '3. Six-Loss Variance Streak',
        note: 'Stage 3: Even after six straight losses, $9,415 remains—needing only +6.2% to return to peak.',
        riskLabel: '1.0% ($94)',
        equity: [10000, 9900, 9801, 9703, 9606, 9415],
        ddPct: 5.9,
        recoveryPct: 6.2,
      },
      {
        tag: '4. Two +2.5R Winners Recover',
        note: 'Stage 4: Two disciplined +2.5R setups erase the entire six-loss streak while risk stayed controlled.',
        riskLabel: '1.0% ($98)',
        equity: [10000, 9703, 9415, 9650, 9891, 10138],
        ddPct: 0.0,
        recoveryPct: 0.0,
      },
    ],
  },
  'overleveraged-5pct': {
    label: 'Over-Leveraged 8% Streak',
    stages: [
      {
        tag: '1. Aggressive Start ($10,000)',
        note: 'Stage 1: Risking 8% ($800) per trade looks exciting when trades win, but leaves zero margin for variance.',
        riskLabel: '8.0% ($800)',
        equity: [10000, 9200, 9200, 9200, 9200, 9200],
        ddPct: 8.0,
        recoveryPct: 8.7,
      },
      {
        tag: '2. Three Losses Hit -22.1%',
        note: 'Stage 2: Just three normal losses erase $2,213; recovery now requires +28.4% before costs.',
        riskLabel: '8.0% ($623)',
        equity: [10000, 9200, 8464, 7787, 7787, 7787],
        ddPct: 22.1,
        recoveryPct: 28.4,
      },
      {
        tag: '3. Six Losses Reach -39.4%',
        note: 'Stage 3: Six losses carve equity down to $6,064—nearly forty percent gone on routine market noise.',
        riskLabel: '8.0% ($485)',
        equity: [10000, 9200, 8464, 7787, 7164, 6064],
        ddPct: 39.4,
        recoveryPct: 64.9,
      },
      {
        tag: '4. Asymmetry Traps the Account',
        note: 'Stage 4: Recovery now demands +64.9% net gain, tempting the trader into reckless double-down bets.',
        riskLabel: 'Tilt Danger',
        equity: [10000, 8464, 7164, 6064, 5579, 5133],
        ddPct: 48.7,
        recoveryPct: 94.8,
      },
    ],
  },
  'step-down': {
    label: 'Circuit-Breaker Step-Down',
    stages: [
      {
        tag: '1. Standard 1.0% Budget',
        note: 'Stage 1: Start session with a 1.0% risk budget and a hard 3R daily stop limit.',
        riskLabel: '1.0% ($100)',
        equity: [10000, 9900, 9801, 9801, 9801, 9801],
        ddPct: 2.0,
        recoveryPct: 2.0,
      },
      {
        tag: '2. Weekly 4R Drawdown Throttle',
        note: 'Stage 2: Reaching -4% triggers the written throttle rule—risk steps down to 0.5% automatically.',
        riskLabel: '0.5% Throttle',
        equity: [10000, 9900, 9801, 9606, 9558, 9510],
        ddPct: 4.9,
        recoveryPct: 5.2,
      },
      {
        tag: '3. Drawdown Flattens Safely',
        note: 'Stage 3: Three additional losses at 0.5% cost only 1.5% instead of 3%+, keeping calm intact.',
        riskLabel: '0.5% ($47)',
        equity: [10000, 9606, 9558, 9510, 9462, 9415],
        ddPct: 5.9,
        recoveryPct: 6.2,
      },
      {
        tag: '4. Clean Regain Restores 1%',
        note: 'Stage 4: Disciplined +2.5R setups lift equity back above threshold before restoring normal 1.0% sizing.',
        riskLabel: '1.0% Restored',
        equity: [10000, 9510, 9415, 9650, 9890, 10110],
        ddPct: 0.0,
        recoveryPct: 0.0,
      },
    ],
  },
};

export const RiskManagementScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<RmScenario>('fractional-1pct');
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
    const clamped = Math.max(4800, Math.min(10400, eq));
    return 185 - ((clamped - 4800) / (10400 - 4800)) * 125;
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
    <figure className="rm-card" data-rm-figure="scene" tabIndex={staticOnly ? undefined : 0} onKeyDown={handleKeyDown}>
      <div className="rm-card-head">
        <div className="rm-card-title">
          <span>{t('Motion Study: Equity Curves Under 1% Sizing vs. Over-Leveraged Streaks')}</span>
        </div>
        <span className="rm-badge">{t('Play / Step / Switch Mode')}</span>
      </div>

      {!staticOnly && (
        <div className="rm-controls">
          <div className="rm-mode-tabs" role="tablist" aria-label={t('Select sizing scenario')}>
            {(Object.keys(SCENARIOS) as RmScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`rm-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="rm-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="rm-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="rm-icon-btn"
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
              className="rm-icon-btn"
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
              className="rm-icon-btn"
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
        className="rm-svg"
        role="img"
        aria-label={t('Interactive equity curve stage comparing 1% fractional risk, 8% over-leveraged drawdown, and circuit-breaker step-down recovery')}
      >
        <rect x="10" y="10" width="700" height="200" rx="10" fill="var(--rr-paper)" stroke="var(--rm-border)" />
        <line x1="50" y1={mapY(10000)} x2="660" y2={mapY(10000)} stroke="var(--rm-border)" strokeDasharray="4 4" />
        <text x="58" y={mapY(10000) - 6} fill="var(--rm-muted)" fontSize="8.6" className="mono">$10,000</text>
        <line x1="50" y1={mapY(7500)} x2="660" y2={mapY(7500)} stroke="var(--rm-border)" strokeDasharray="2 4" />
        <text x="58" y={mapY(7500) - 6} fill="var(--rm-muted)" fontSize="8.6" className="mono">$7,500</text>

        <polyline
          points={points}
          fill="none"
          stroke={scenario === 'overleveraged-5pct' ? '#e11d48' : scenario === 'step-down' ? '#0891b2' : '#059669'}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {current.equity.map((eq, idx) => (
          <circle
            key={idx}
            cx={xs[idx]}
            cy={mapY(eq)}
            r="4.5"
            fill={scenario === 'overleveraged-5pct' ? '#e11d48' : scenario === 'step-down' ? '#0891b2' : '#059669'}
          />
        ))}

        <rect x="525" y="22" width="170" height="66" rx="6" fill="var(--rm-surface)" stroke="var(--rm-border)" />
        <text x="610" y="40" textAnchor="middle" fill="var(--rm-ink)" fontSize="9.2" fontWeight="700" className="mono">
          {t(current.riskLabel)}
        </text>
        <text x="610" y="56" textAnchor="middle" fill="var(--rm-crimson)" fontSize="9" className="mono">
          {`${t('DD')}: -${current.ddPct.toFixed(1)}%`}
        </text>
        <text x="610" y="72" textAnchor="middle" fill="var(--rm-accent)" fontSize="9" className="mono">
          {`${t('Need')}: +${current.recoveryPct.toFixed(1)}%`}
        </text>

        <rect x="28" y="22" width="278" height="26" rx="6" fill="color-mix(in srgb, var(--rm-accent) 12%, transparent)" />
        <text x="167" y="39" textAnchor="middle" fill="var(--rm-accent)" fontSize="9.6" fontWeight="700">
          {t(current.tag)}
        </text>
      </svg>

      <div className="rm-stage-note">{t(current.note)}</div>
      <figcaption className="rm-caption">
        {t('Synthetic equity simulation: keeping per-trade risk at 1% or stepping down during cold streaks prevents losing streaks from requiring triple-digit recovery gains.')}
      </figcaption>
    </figure>
  );
};
