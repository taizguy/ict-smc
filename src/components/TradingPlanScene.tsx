import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type TplScenario = 'locked-v1' | 'rule-hopping' | 'v11-upgrade';

interface TplStage {
  tag: string;
  note: string;
  badge: string;
  curve: number[];
}

const SCENARIOS: Record<TplScenario, { label: string; stages: TplStage[] }> = {
  'locked-v1': {
    label: 'Locked v1.0 Execution',
    stages: [
      {
        tag: '1. v1.0 Frozen (Trade 1–5)',
        note: 'Stage 1: Launch v1.0 on one instrument and session window. Three initial -1R stops occur inside normal variance.',
        badge: 'v1.0 Locked',
        curve: [0, -1, -2, -3, -1],
      },
      {
        tag: '2. Hold Steady (Trade 6–15)',
        note: 'Stage 2: Rules stay unchanged through drawdowns; two +2.5R setups bring net sample back above zero.',
        badge: 'No Drift',
        curve: [0, -1, -2, 0.5, 2.0],
      },
      {
        tag: '3. Sample Complete (Trade 16–25)',
        note: 'Stage 3: 25 clean A-grade trades finish at +4.2R; every data point shares identical entry and stop rules.',
        badge: '25/25 Clean',
        curve: [0, -1, 0.5, 2.0, 4.2],
      },
      {
        tag: '4. Scheduled Audit Ready',
        note: 'Stage 4: With clean v1.0 data, the trader can inspect true edge and time-of-day splits objectively.',
        badge: 'Auditable',
        curve: [0, -1, 0.5, 2.0, 4.2],
      },
    ],
  },
  'rule-hopping': {
    label: 'Mid-Streak Rule Hopping',
    stages: [
      {
        tag: '1. Panic After 3 Stops',
        note: 'Stage 1: Three routine losses hit; instead of trusting the 25-trade lock, the trader widens stops mid-week.',
        badge: 'Rule Edit #1',
        curve: [0, -1, -2, -3, -3],
      },
      {
        tag: '2. Swap Timeframe (v1.2)',
        note: 'Stage 2: Switches from M5 to M1 after a missed move, adding four noisy chop trades (-2.5R).',
        badge: 'Rule Edit #2',
        curve: [0, -1, -3, -5.5, -5.5],
      },
      {
        tag: '3. Add Extra Pair (v1.3)',
        note: 'Stage 3: Opens a second correlated asset to force action, stacking two simultaneous stops.',
        badge: 'Rule Edit #3',
        curve: [0, -1, -3, -5.5, -7.5],
      },
      {
        tag: '4. Zero Usable Data',
        note: 'Stage 4: 25 trades span four conflicting rule sets—impossible to audit what worked or failed.',
        badge: 'Corrupted',
        curve: [0, -1, -3, -5.5, -7.5],
      },
    ],
  },
  'v11-upgrade': {
    label: 'Versioned v1.1 Refinement',
    stages: [
      {
        tag: '1. Audit 25 Clean v1.0 Logs',
        note: 'Stage 1: Weekend audit reveals 09:30–10:30 setups earned +4.8R while 11:30–12:30 chopped -0.6R.',
        badge: 'Data Insight',
        curve: [0, 1.5, 3.0, 4.8, 4.2],
      },
      {
        tag: '2. Draft v1.1 Hypothesis',
        note: 'Stage 2: Propose one isolated change: trim the late-morning hour while keeping entry and stop rules constant.',
        badge: '1-Variable Edit',
        curve: [0, 1.5, 3.0, 4.8, 4.8],
      },
      {
        tag: '3. Test Out-of-Sample',
        note: 'Stage 3: Validate v1.1 on 25 unseen replay sessions before touching live capital.',
        badge: 'Validated',
        curve: [0, 1.8, 3.4, 5.1, 5.8],
      },
      {
        tag: '4. Promote v1.1 Desk Card',
        note: 'Stage 4: Update the one-page desk card cleanly with higher focus and lower screen hours.',
        badge: 'v1.1 Active',
        curve: [0, 1.8, 3.4, 5.1, 5.8],
      },
    ],
  },
};

export const TradingPlanScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<TplScenario>('locked-v1');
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
  const mapY = (r: number) => 118 - Math.max(-8, Math.min(6.5, r)) * 10.5;
  const points = current.curve.map((v, i) => `${xs[i]},${mapY(v).toFixed(1)}`).join(' ');
  const strokeColor = scenario === 'rule-hopping' ? '#e11d48' : scenario === 'v11-upgrade' ? '#0891b2' : '#059669';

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
    <figure className="tpl-card" data-tpl-figure="scene" tabIndex={staticOnly ? undefined : 0} onKeyDown={handleKeyDown}>
      <div className="tpl-card-head">
        <div className="tpl-card-title">
          <span>{t('Motion Study: Locked v1.0 Sample vs. Mid-Streak Rule Hopping')}</span>
        </div>
        <span className="tpl-badge">{t('Play / Step / Switch Mode')}</span>
      </div>

      {!staticOnly && (
        <div className="tpl-controls">
          <div className="tpl-mode-tabs" role="tablist" aria-label={t('Select plan scenario')}>
            {(Object.keys(SCENARIOS) as TplScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`tpl-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="tpl-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="tpl-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="tpl-icon-btn"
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
              className="tpl-icon-btn"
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
              className="tpl-icon-btn"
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
        className="tpl-svg"
        role="img"
        aria-label={t('Interactive comparison of a locked v1.0 25-trade sample, mid-streak rule hopping, and disciplined v1.1 refinement')}
      >
        <rect x="10" y="10" width="700" height="200" rx="10" fill="var(--rr-paper)" stroke="var(--tpl-border)" />
        <line x1="48" y1={mapY(0)} x2="665" y2={mapY(0)} stroke="var(--tpl-border)" strokeDasharray="4 4" />
        <text x="52" y={mapY(0) - 6} fill="var(--tpl-muted)" fontSize="8.6" className="mono">0.0R</text>
        <polyline points={points} fill="none" stroke={strokeColor} strokeWidth="3" strokeLinejoin="round" />
        {current.curve.map((val, idx) => (
          <circle key={idx} cx={xs[idx]} cy={mapY(val)} r="4.5" fill={strokeColor} />
        ))}
        <rect x="28" y="22" width="268" height="26" rx="6" fill="color-mix(in srgb, var(--tpl-accent) 12%, transparent)" />
        <text x="162" y="39" textAnchor="middle" fill="var(--tpl-accent)" fontSize="9.4" fontWeight="700">
          {t(current.tag)}
        </text>
        <rect x="525" y="22" width="168" height="26" rx="6" fill="var(--tpl-surface)" stroke="var(--tpl-border)" />
        <text x="609" y="39" textAnchor="middle" fill={strokeColor} fontSize="9.2" fontWeight="700" className="mono">
          {t(current.badge)}
        </text>
      </svg>

      <div className="tpl-stage-note">{t(current.note)}</div>
      <figcaption className="tpl-caption">
        {t('Synthetic planning simulation: locking rules across 20–30 trades prevents strategy drift and enables clean version upgrades.')}
      </figcaption>
    </figure>
  );
};
