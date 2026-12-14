import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type McScenario = 'clean-expansion' | 'midrange-chop' | 'premature-reversal';

interface McStage {
  tag: string;
  note: string;
  conditionLabel: string;
  decisionLabel: string;
  candleY: number[];
}

const SCENARIOS: Record<McScenario, { label: string; stages: McStage[] }> = {
  'clean-expansion': {
    label: 'Expansion -> Retracement',
    stages: [
      {
        tag: '1. Consolidation Origin',
        note: 'Stage 1: Price coils tightly inside a defined dealing range—stand aside until expansion breaks.',
        conditionLabel: 'Consolidation',
        decisionLabel: 'Wait for Break',
        candleY: [132, 128, 134, 126, 132, 129],
      },
      {
        tag: '2. Strong Expansion Leg',
        note: 'Stage 2: Impulsive displacement breaks upward, creating a clear FVG—do not chase mid-candle.',
        conditionLabel: 'Expansion',
        decisionLabel: 'Do Not Chase',
        candleY: [132, 128, 134, 108, 86, 74],
      },
      {
        tag: '3. Orderly Retracement Into Discount',
        note: 'Stage 3: Price pulls back below the 50% equilibrium midpoint into the Discount FVG/OB.',
        conditionLabel: 'Retracement',
        decisionLabel: 'Setup Eligible',
        candleY: [132, 108, 86, 74, 104, 114],
      },
      {
        tag: '4. Continuation With Defined Stop',
        note: 'Stage 4: Entering on the retracement yields tight invalidation and clean R:R toward higher liquidity.',
        conditionLabel: 'Continuation',
        decisionLabel: 'Disciplined Entry',
        candleY: [132, 86, 74, 114, 92, 66],
      },
    ],
  },
  'midrange-chop': {
    label: 'Mid-Range Chop (No Trade)',
    stages: [
      {
        tag: '1. Overlapping Candles at 50%',
        note: 'Stage 1: Small bodies and long wicks overlap around equilibrium midpoint—zero directional clarity.',
        conditionLabel: 'Tight Chop',
        decisionLabel: 'STAND ASIDE',
        candleY: [118, 124, 114, 122, 116, 120],
      },
      {
        tag: '2. False Upward Poke Sweeps Shorts',
        note: 'Stage 2: One quick wick pokes slightly above mid-range then snaps right back inside.',
        conditionLabel: 'False Breakout',
        decisionLabel: 'Whip-Saw 1',
        candleY: [118, 124, 102, 126, 118, 122],
      },
      {
        tag: '3. False Downward Poke Sweeps Longs',
        note: 'Stage 3: Minutes later price spikes below the range low then snaps back to equilibrium again.',
        conditionLabel: 'Two-Way Trap',
        decisionLabel: 'Whip-Saw 2',
        candleY: [118, 102, 126, 146, 118, 120],
      },
      {
        tag: '4. Two-Whipsaw Rule Saves Capital',
        note: 'Stage 4: Recognizing flat chop and honoring a two-whipsaw cutoff avoids draining equity in noise.',
        conditionLabel: 'Flat / Unclear',
        decisionLabel: 'Stay Flat (0R)',
        candleY: [118, 126, 146, 118, 124, 119],
      },
    ],
  },
  'premature-reversal': {
    label: 'Catching Falling Knives',
    stages: [
      {
        tag: '1. Strong Bearish Expansion',
        note: 'Stage 1: Price drops forcefully toward an older HTF support line—catching the very first touch is risky.',
        conditionLabel: 'Bear Impulse',
        decisionLabel: 'No MSS Yet',
        candleY: [68, 86, 104, 124, 140, 148],
      },
      {
        tag: '2. Blind Bottom-Pick Fails',
        note: 'Stage 2: Buying strictly at the line without a structural shift gets run over by continued selling.',
        conditionLabel: 'Unconfirmed',
        decisionLabel: 'Knife Catch (-1R)',
        candleY: [68, 104, 124, 148, 166, 174],
      },
      {
        tag: '3. Wait for Liquidity Run + MSS',
        note: 'Stage 3: Disciplined traders stay flat until price actually sweeps the low and breaks a prior swing high.',
        conditionLabel: 'Shift Forming',
        decisionLabel: 'Wait for Close',
        candleY: [68, 124, 148, 174, 142, 126],
      },
      {
        tag: '4. Verified Reversal Entry',
        note: 'Stage 4: Only after reversal structure confirms does the setup qualify—cutting unconfirmed losses.',
        conditionLabel: 'Reversal MSS',
        decisionLabel: 'Confirmed Setup',
        candleY: [68, 148, 174, 142, 126, 98],
      },
    ],
  },
};

export const MarketConditionsScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<McScenario>('clean-expansion');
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
  const xs = [180, 248, 316, 384, 452, 515];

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
    <figure className="mc-card" data-mc-figure="scene" tabIndex={staticOnly ? undefined : 0} onKeyDown={handleKeyDown}>
      <div className="mc-card-head">
        <div className="mc-card-title">
          <span>{t('Motion Study: Valid Expansion Retracement vs. Chop & Falling Knives')}</span>
        </div>
        <span className="mc-badge">{t('Play / Step / Switch Mode')}</span>
      </div>

      {!staticOnly && (
        <div className="mc-controls">
          <div className="mc-mode-tabs" role="tablist" aria-label={t('Select market condition scenario')}>
            {(Object.keys(SCENARIOS) as McScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`mc-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="mc-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="mc-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="mc-icon-btn"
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
              className="mc-icon-btn"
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
              className="mc-icon-btn"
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
        style={{ direction: 'ltr' }}
        className="mc-svg"
        role="img"
        aria-label={t('Interactive market-condition stage comparing expansion-retracement alignment, mid-range consolidation chop, and unconfirmed reversal traps')}
      >
        <rect x="10" y="10" width="700" height="200" rx="10" fill="var(--rr-paper)" stroke="var(--mc-border)" />
        <line x1="24" y1="120" x2="696" y2="120" stroke="var(--mc-border)" strokeDasharray="4 4" />
        <text x="26" y="114" textAnchor="start" fill="var(--mc-muted)" fontSize="8.4" className="mono">{t('50% Equilibrium Midpoint')}</text>

        {current.candleY.map((cy, idx) => {
          const cx = xs[idx];
          const active = idx <= stageIdx + 2;
          const up = idx === 0 ? true : cy < current.candleY[idx - 1];
          const fill = !active ? 'var(--mc-border)' : up ? '#059669' : '#e11d48';
          return (
            <g key={idx}>
              <line x1={cx} y1={cy - 15} x2={cx} y2={cy + 20} stroke={fill} strokeWidth="2" />
              <rect x={cx - 13} y={cy - 5} width="26" height="16" rx="3" fill={fill} opacity={active ? 0.9 : 0.35} />
            </g>
          );
        })}

        <rect x="538" y="20" width="158" height="54" rx="6" fill="var(--mc-surface)" stroke="var(--mc-border)" />
        <text x="617" y="40" textAnchor="middle" fill="var(--mc-ink)" fontSize="9.2" fontWeight="700" className="mono">
          {t(current.conditionLabel)}
        </text>
        <text x="617" y="59" textAnchor="middle" fill="var(--mc-accent)" fontSize="9" className="mono">
          {t(current.decisionLabel)}
        </text>

        <rect x="28" y="22" width="278" height="26" rx="6" fill="color-mix(in srgb, var(--mc-accent) 12%, transparent)" />
        <text x="167" y="39" textAnchor="middle" fill="var(--mc-accent)" fontSize="9.6" fontWeight="700">
          {t(current.tag)}
        </text>
      </svg>

      <div className="mc-stage-note">{t(current.note)}</div>
      <figcaption className="mc-caption">
        {t('Synthetic market-condition drill: standing aside during mid-range chop or unconfirmed falling knives protects capital for clean retracements.')}
      </figcaption>
    </figure>
  );
};
