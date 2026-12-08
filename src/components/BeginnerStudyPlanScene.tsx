import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type BspScenario = 'clean-0935' | 'look-ahead' | 'no-trade-chop';

interface BspStage {
  tag: string;
  note: string;
  badge: string;
  prices: number[];
}

const SCENARIOS: Record<BspScenario, { label: string; stages: BspStage[] }> = {
  'clean-0935': {
    label: '09:35 Clean Observation',
    stages: [
      {
        tag: '1. Pre-Session Refs (100 & 120)',
        note: 'Stage 1: Before 09:30 open, mark only known yesterday low (100) and high (120) on the context chart.',
        badge: 'Open 108',
        prices: [108, 108, 108, 108, 108],
      },
      {
        tag: '2. 09:35 Sweep 99 & Reclaim 103',
        note: 'Stage 2: Price breaks below 100 to 99 and reclaims 103. Save screenshot and state expectation before seeing what happens next.',
        badge: 'Saved @09:35',
        prices: [108, 99, 103, 103, 103],
      },
      {
        tag: '3. Conditional Path Toward 120',
        note: 'Stage 3: Advance hidden bars; price expands toward 120 without breaking 99—confirming pre-recorded thesis.',
        badge: 'Target 120',
        prices: [108, 99, 103, 114, 120],
      },
      {
        tag: '4. Three Audit Questions Clear',
        note: 'Stage 4: Zero future info used, 100/120 reference intact, and another student can reproduce the 09:35 note.',
        badge: '3/3 Audit Pass',
        prices: [108, 99, 103, 114, 120],
      },
    ],
  },
  'look-ahead': {
    label: 'Look-Ahead Bias Trap',
    stages: [
      {
        tag: '1. Peek Ahead to 120 Close',
        note: 'Stage 1: Learner scrolls past the morning window first, sees 120 hit, and rewinds to 09:35.',
        badge: 'Future Seen',
        prices: [108, 99, 103, 114, 120],
      },
      {
        tag: '2. Draw Retroactive Entry Box',
        note: 'Stage 2: Marks a tidy entry box at 103 claiming "obvious reversal"—ignoring real-time hesitation.',
        badge: 'Look-Ahead Leak',
        prices: [108, 99, 103, 114, 120],
      },
      {
        tag: '3. Skip Contradiction Condition',
        note: 'Stage 3: Never defines what below 99 would disprove because the ending is already known.',
        badge: 'Unfalsifiable',
        prices: [108, 99, 103, 114, 120],
      },
      {
        tag: '4. Fails Reproducibility Audit',
        note: 'Stage 4: Live right-edge candles later feel confusing because replay never trained real uncertainty.',
        badge: 'Audit Failed',
        prices: [108, 99, 103, 98, 95],
      },
    ],
  },
  'no-trade-chop': {
    label: 'No-Trade Balance Session',
    stages: [
      {
        tag: '1. Pre-Session Refs Marked',
        note: 'Stage 1: Same 100 low and 120 high marked before the morning window begins.',
        badge: 'Refs Ready',
        prices: [108, 108, 108, 108, 108],
      },
      {
        tag: '2. Range Chop Inside 106–111',
        note: 'Stage 2: Price oscillates sideways inside 106–111 without sweeping 100 or 120 during the entire window.',
        badge: 'No Sweep',
        prices: [108, 110, 107, 111, 108],
      },
      {
        tag: '3. Zero Orders Placed',
        note: 'Stage 3: Learner records "no qualifying event in window" and closes replay at the window end.',
        badge: 'No-Trade Log',
        prices: [108, 110, 107, 111, 108],
      },
      {
        tag: '4. Valid Completed Study Day',
        note: 'Stage 4: Observation-only sessions train patience and prove the journal does not force trades.',
        badge: 'Clean Pass',
        prices: [108, 110, 107, 111, 108],
      },
    ],
  },
};

export const BeginnerStudyPlanScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<BspScenario>('clean-0935');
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
  const xs = [75, 215, 355, 495, 635];
  const mapY = (p: number) => 190 - ((Math.max(94, Math.min(122, p)) - 94) / 28) * 140;
  const points = current.prices.map((v, i) => `${xs[i]},${mapY(v).toFixed(1)}`).join(' ');
  const strokeColor = scenario === 'look-ahead' ? '#e11d48' : scenario === 'no-trade-chop' ? '#0891b2' : '#059669';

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
    <figure className="bsp-card" data-bsp-figure="scene" tabIndex={staticOnly ? undefined : 0} onKeyDown={handleKeyDown}>
      <div className="bsp-card-head">
        <div className="bsp-card-title">
          <span>{t('Motion Study: 09:35 Observation vs. Look-Ahead Bias & Chop Session')}</span>
        </div>
        <span className="bsp-badge">{t('Play / Step / Switch Mode')}</span>
      </div>

      {!staticOnly && (
        <div className="bsp-controls">
          <div className="bsp-mode-tabs" role="tablist" aria-label={t('Select study scenario')}>
            {(Object.keys(SCENARIOS) as BspScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`bsp-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="bsp-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="bsp-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="bsp-icon-btn"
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
              className="bsp-icon-btn"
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
              className="bsp-icon-btn"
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
        className="bsp-svg"
        role="img"
        aria-label={t('Interactive step-through of worked 108-99-103 observation, look-ahead bias rewriting, and no-trade balance days')}
      >
        <rect x="10" y="10" width="700" height="200" rx="10" fill="var(--rr-paper)" stroke="var(--bsp-border)" />
        <line x1="48" y1={mapY(120)} x2="665" y2={mapY(120)} stroke="#05966955" strokeDasharray="4 4" />
        <text x="52" y={mapY(120) - 5} fill="#059669" fontSize="8.4" className="mono">120 High</text>
        <line x1="48" y1={mapY(100)} x2="665" y2={mapY(100)} stroke="#d9770666" strokeDasharray="4 4" />
        <text x="52" y={mapY(100) - 5} fill="#d97706" fontSize="8.4" className="mono">100 Low</text>

        <polyline points={points} fill="none" stroke={strokeColor} strokeWidth="3" strokeLinejoin="round" />
        {current.prices.map((val, idx) => (
          <circle key={idx} cx={xs[idx]} cy={mapY(val)} r="4.5" fill={strokeColor} />
        ))}
        <rect x="28" y="18" width="268" height="24" rx="6" fill="color-mix(in srgb, var(--bsp-accent) 12%, transparent)" />
        <text x="162" y="34" textAnchor="middle" fill="var(--bsp-accent)" fontSize="9.2" fontWeight="700">
          {t(current.tag)}
        </text>
        <rect x="525" y="18" width="168" height="24" rx="6" fill="var(--bsp-surface)" stroke="var(--bsp-border)" />
        <text x="609" y="34" textAnchor="middle" fill={strokeColor} fontSize="9" fontWeight="700" className="mono">
          {t(current.badge)}
        </text>
      </svg>

      <div className="bsp-stage-note">{t(current.note)}</div>
      <figcaption className="bsp-caption">
        {t('Synthetic beginner study simulation: preserving real-time uncertainty and no-trade days builds genuine pattern recognition.')}
      </figcaption>
    </figure>
  );
};
