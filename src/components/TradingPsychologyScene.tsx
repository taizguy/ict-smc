import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type TpScenario = 'calm-1r' | 'fomo-fear' | 'revenge-tilt';

interface TpStage {
  tag: string;
  note: string;
  badge: string;
  rCurve: number[];
}

const SCENARIOS: Record<TpScenario, { label: string; stages: TpStage[] }> = {
  'calm-1r': {
    label: 'Calm 1R Execution',
    stages: [
      {
        tag: '1. Baseline (+0.0R)',
        note: 'Stage 1: Start the session rested with 1R risk fixed and bracket orders armed before opening price.',
        badge: 'Calm Ready',
        rCurve: [0, 0, 0, 0, 0],
      },
      {
        tag: '2. Two Routine -1R Stops',
        note: 'Stage 2: Two valid A-grade setups hit stops (-2.0R). Cooldown timer triggers; no urgent re-entry is forced.',
        badge: '30m Reset',
        rCurve: [0, -1, -2, -2, -2],
      },
      {
        tag: '3. Patient +2.5R Winner',
        note: 'Stage 3: Wait for the next clean window setup and let the full +2.5R target fill untouched (+0.5R net).',
        badge: 'Target Held',
        rCurve: [0, -1, -2, 0.5, 0.5],
      },
      {
        tag: '4. Second +2.0R Finish',
        note: 'Stage 4: A second disciplined execution closes the sample at +2.5R with zero impulse leaks.',
        badge: 'A-Grade (+2.5R)',
        rCurve: [0, -1, -2, 0.5, 2.5],
      },
    ],
  },
  'fomo-fear': {
    label: 'FOMO & Early Fear Cuts',
    stages: [
      {
        tag: '1. Hesitate on Valid Entry',
        note: 'Stage 1: Fear prevents clicking the initial valid setup; the trader watches it run +2R without them.',
        badge: 'Fear Freeze',
        rCurve: [0, 0, 0, 0, 0],
      },
      {
        tag: '2. Late FOMO Chase (-1.0R)',
        note: 'Stage 2: Frustrated by missing out, they buy late at resistance with a poor stop and get swept (-1.0R).',
        badge: 'FOMO Chase',
        rCurve: [0, -1, -1, -1, -1],
      },
      {
        tag: '3. Cut Valid Winner at +0.4R',
        note: 'Stage 3: Next valid setup pulls back slightly; fear forces an early +0.4R exit before it hits +2.5R.',
        badge: 'Fear Trim',
        rCurve: [0, -1, -0.6, -0.6, -0.6],
      },
      {
        tag: '4. Net Drift (-1.6R)',
        note: 'Stage 4: Another impatient chase loses -1.0R; emotional interference turns a winning week negative (-1.6R).',
        badge: 'Leak (-1.6R)',
        rCurve: [0, -1, -0.6, -1.6, -1.6],
      },
    ],
  },
  'revenge-tilt': {
    label: 'Post-Loss Revenge Tilt',
    stages: [
      {
        tag: '1. Routine -1.0R Stop',
        note: 'Stage 1: A normal morning stop (-1.0R) occurs, but the trader skips the cooldown and stays glued to ticks.',
        badge: 'Tilt Trigger',
        rCurve: [0, -1, -1, -1, -1],
      },
      {
        tag: '2. Double-Risk Revenge (-2.0R)',
        note: 'Stage 2: Doubles size (2R) on a weak candle to win back -1R fast, losing -2.0R for a -3.0R session.',
        badge: '2x Oversize',
        rCurve: [0, -1, -3, -3, -3],
      },
      {
        tag: '3. Ignored Daily Cap (-3.0R)',
        note: 'Stage 3: Breaks the -3R stop rule and risks 3R on a counter-trend spike, collapsing to -6.0R.',
        badge: '3x Tilt Bet',
        rCurve: [0, -1, -3, -6, -6],
      },
      {
        tag: '4. Week-Wiping Spiral (-6.0R)',
        note: 'Stage 4: One tilted afternoon erases two weeks of patient A-grade execution in under 45 minutes.',
        badge: 'Spiral (-6.0R)',
        rCurve: [0, -1, -3, -6, -6],
      },
    ],
  },
};

export const TradingPsychologyScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<TpScenario>('calm-1r');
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
  const xs = [88, 224, 360, 496, 632];
  const mapY = (r: number) => 115 - Math.max(-6.5, Math.min(3.5, r)) * 12.5;
  const points = current.rCurve.map((v, i) => `${xs[i]},${mapY(v).toFixed(1)}`).join(' ');
  const strokeColor = scenario === 'revenge-tilt' ? '#e11d48' : scenario === 'fomo-fear' ? '#d97706' : '#059669';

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
    <figure className="tp-card" data-tp-figure="scene" tabIndex={staticOnly ? undefined : 0} onKeyDown={handleKeyDown}>
      <div className="tp-card-head">
        <div className="tp-card-title">
          <span>{t('Motion Study: Calm 1R Execution vs. FOMO & Revenge Tilt')}</span>
        </div>
        <span className="tp-badge">{t('Play / Step / Switch Mode')}</span>
      </div>

      {!staticOnly && (
        <div className="tp-controls">
          <div className="tp-mode-tabs" role="tablist" aria-label={t('Select psychology scenario')}>
            {(Object.keys(SCENARIOS) as TpScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`tp-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="tp-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="tp-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="tp-icon-btn"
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
              className="tp-icon-btn"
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
              className="tp-icon-btn"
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
        className="tp-svg"
        role="img"
        aria-label={t('Interactive equity and discipline comparison across calm 1R execution, FOMO chase and early cuts, and post-loss revenge tilt')}
      >
        <rect x="10" y="10" width="700" height="200" rx="10" fill="var(--rr-paper)" stroke="var(--tp-border)" />
        <line x1="68" y1={mapY(0)} x2="665" y2={mapY(0)} stroke="var(--tp-border)" strokeDasharray="4 4" />
        <text x="24" y={mapY(0) + 3} fill="var(--tp-muted)" fontSize="8.6" className="mono">0.0R</text>
        <line x1="68" y1={mapY(-3)} x2="665" y2={mapY(-3)} stroke="#e11d4844" strokeDasharray="3 3" />
        <text x="20" y={mapY(-3) + 3} fill="#e11d48" fontSize="8.2" className="mono">-3.0R</text>

        <polyline points={points} fill="none" stroke={strokeColor} strokeWidth="3" strokeLinejoin="round" />
        {current.rCurve.map((val, idx) => (
          <circle key={idx} cx={xs[idx]} cy={mapY(val)} r="4.5" fill={strokeColor} />
        ))}

        <rect x="28" y="22" width="265" height="26" rx="6" fill="color-mix(in srgb, var(--tp-accent) 12%, transparent)" />
        <text x="160" y="39" textAnchor="middle" fill="var(--tp-accent)" fontSize="9.4" fontWeight="700">
          {t(current.tag)}
        </text>

        <rect x="525" y="22" width="168" height="26" rx="6" fill="var(--tp-surface)" stroke="var(--tp-border)" />
        <text x="609" y="39" textAnchor="middle" fill={strokeColor} fontSize="9.2" fontWeight="700" className="mono">
          {t(current.badge)}
        </text>
      </svg>

      <div className="tp-stage-note">{t(current.note)}</div>
      <figcaption className="tp-caption">
        {t('Synthetic behavioral simulation: mechanical cooldowns and daily caps isolate normal variance from account-damaging revenge spirals.')}
      </figcaption>
    </figure>
  );
};
