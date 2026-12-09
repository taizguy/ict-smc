import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type NqScenario = 'open-sweep-mss' | 'smt-divergence' | 'lunch-chop';

interface NqStage {
  tag: string;
  note: string;
  badge: string;
  prices: number[];
}

const SCENARIOS: Record<NqScenario, { label: string; stages: NqStage[] }> = {
  'open-sweep-mss': {
    label: '09:30 Sweep & MSS FVG',
    stages: [
      {
        tag: '1. Pre-Market Low at 21,400',
        note: 'Stage 1: Before 09:30 NY bell, Pre-Market Low (21,400) and Pre-Market High (21,475) are marked cleanly.',
        badge: 'PML 21,400',
        prices: [21435, 21428, 21415, 21420, 21418],
      },
      {
        tag: '2. 09:34 Sweep Below 21,400',
        note: 'Stage 2: Opening bell liquidity spikes below 21,400 to 21,392 before aggressive buyers displace upward.',
        badge: 'Sweep 21,392',
        prices: [21435, 21392, 21438, 21438, 21438],
      },
      {
        tag: '3. MSS & FVG Pullback (21,425)',
        note: 'Stage 3: Price shifts structure upward and retraces into 21,425 FVG with 25-pt stop below 21,400.',
        badge: '2 MNQ @21,425',
        prices: [21435, 21392, 21438, 21425, 21425],
      },
      {
        tag: '4. AM Expansion to 21,475',
        note: 'Stage 4: AM Silver Bullet delivery reaches Pre-Market High 21,475 (+50 pts / 2R before fees).',
        badge: '+2R @21,475',
        prices: [21435, 21392, 21438, 21425, 21475],
      },
    ],
  },
  'smt-divergence': {
    label: 'NQ vs. ES SMT Confirmation',
    stages: [
      {
        tag: '1. Both Indices Approach PMH',
        note: 'Stage 1: At 09:35 NY, both NQ and ES push up toward their Pre-Market Highs.',
        badge: 'Approaching PMH',
        prices: [21430, 21455, 21468, 21468, 21468],
      },
      {
        tag: '2. ES Sweeps / NQ Holds Lower',
        note: 'Stage 2: ES ticks above its PMH while NQ stalls at 21,470—creating an aligned-timestamp bearish SMT.',
        badge: 'SMT Detected',
        prices: [21430, 21455, 21470, 21452, 21452],
      },
      {
        tag: '3. Confirm 1m/5m MSS Down',
        note: 'Stage 3: Wait for NQ to break an internal swing low before entering—never fade SMT before displacement.',
        badge: 'MSS Confirmed',
        prices: [21430, 21455, 21470, 21432, 21442],
      },
      {
        tag: '4. Rotation Toward PML 21,400',
        note: 'Stage 4: Weakened NQ delivers down toward Pre-Market Low while ES stays heavier.',
        badge: 'Target 21,400',
        prices: [21430, 21455, 21470, 21432, 21402],
      },
    ],
  },
  'lunch-chop': {
    label: 'NY Lunch Chop Trap',
    stages: [
      {
        tag: '1. Morning Range Established',
        note: 'Stage 1: By 11:45 NY, NQ has already expanded 160 points during the morning session.',
        badge: 'AM Complete',
        prices: [21410, 21455, 21445, 21448, 21445],
      },
      {
        tag: '2. 12:15 Fakeout Above High',
        note: 'Stage 2: Thin lunch desks print a 5-point breakout wick that snaps immediately back inside range.',
        badge: 'Fake Breakout',
        prices: [21410, 21455, 21462, 21438, 21438],
      },
      {
        tag: '3. 12:50 Fakeout Below Low',
        note: 'Stage 3: Price then sweeps the midday low and reverses again—whipsawing both trend and fade entries.',
        badge: 'Two-Way Whipsaw',
        prices: [21410, 21455, 21462, 21426, 21446],
      },
      {
        tag: '4. Lunch Stand-Aside Preserves R',
        note: 'Stage 4: Stepping back between 12:00 and 13:30 NY protects AM gains until 13:30 PM flows arrive.',
        badge: 'Lunch Stand-Aside',
        prices: [21410, 21455, 21462, 21426, 21442],
      },
    ],
  },
};

export const NqEsPlaybookScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<NqScenario>('open-sweep-mss');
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
  const mapY = (p: number) => 195 - ((Math.max(21385, Math.min(21485, p)) - 21385) / 100) * 140;
  const points = current.prices.map((v, i) => `${xs[i]},${mapY(v).toFixed(1)}`).join(' ');
  const strokeColor = scenario === 'lunch-chop' ? '#e11d48' : scenario === 'smt-divergence' ? '#2563eb' : '#059669';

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
    <figure className="nq-card" data-nq-figure="scene" tabIndex={staticOnly ? undefined : 0} onKeyDown={handleKeyDown}>
      <div className="nq-card-head">
        <div className="nq-card-title">
          <span>{t('Motion Study: Synthetic NQ 09:30 Open, SMT & NY Lunch Chop')}</span>
        </div>
        <span className="nq-badge">{t('Play / Step / Switch Mode')}</span>
      </div>

      {!staticOnly && (
        <div className="nq-controls">
          <div className="nq-mode-tabs" role="tablist" aria-label={t('Select futures study scenario')}>
            {(Object.keys(SCENARIOS) as NqScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`nq-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="nq-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="nq-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="nq-icon-btn"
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
              className="nq-icon-btn"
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
              className="nq-icon-btn"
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
        className="nq-svg"
        role="img"
        aria-label={t('Interactive step-through of synthetic NQ 09:30 sweep and MSS pullback, SMT divergence, and NY lunch chop')}
      >
        <rect x="10" y="10" width="700" height="200" rx="10" fill="var(--rr-paper)" stroke="var(--nq-border)" />
        <line x1="48" y1={mapY(21475)} x2="665" y2={mapY(21475)} stroke="#05966955" strokeDasharray="4 4" />
        <text x="52" y={mapY(21475) - 5} fill="#059669" fontSize="8.4" className="mono">{t('PMH 21,475')}</text>
        <line x1="48" y1={mapY(21400)} x2="665" y2={mapY(21400)} stroke="#d9770666" strokeDasharray="4 4" />
        <text x="52" y={mapY(21400) - 5} fill="#d97706" fontSize="8.4" className="mono">{t('PML 21,400')}</text>

        <polyline points={points} fill="none" stroke={strokeColor} strokeWidth="3" strokeLinejoin="round" />
        {current.prices.map((val, idx) => (
          <circle key={idx} cx={xs[idx]} cy={mapY(val)} r="4.5" fill={strokeColor} />
        ))}
        <rect x="28" y="18" width="268" height="24" rx="6" fill="color-mix(in srgb, var(--nq-accent) 12%, transparent)" />
        <text x="162" y="34" textAnchor="middle" fill="var(--nq-accent)" fontSize="9.2" fontWeight="700">
          {t(current.tag)}
        </text>
        <rect x="525" y="18" width="168" height="24" rx="6" fill="var(--nq-surface)" stroke="var(--nq-border)" />
        <text x="609" y="34" textAnchor="middle" fill={strokeColor} fontSize="9" fontWeight="700" className="mono">
          {t(current.badge)}
        </text>
      </svg>

      <div className="nq-stage-note">{t(current.note)}</div>
      <figcaption className="nq-caption">
        {t('Synthetic NQ index-futures path (21,392–21,475): comparing opening-bell confirmation, SMT context, and lunch chop avoidance.')}
      </figcaption>
    </figure>
  );
};
