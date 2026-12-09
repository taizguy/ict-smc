import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type MatScenario = 'aligned-macro' | 'vanished-divergence' | 'correlated-shock';

interface MatStage {
  tag: string;
  note: string;
  badge: string;
  prices: number[];
}

const SCENARIOS: Record<MatScenario, { label: string; stages: MatStage[] }> = {
  'aligned-macro': {
    label: 'Aligned Yield/DXY Spec',
    stages: [
      {
        tag: '1. Lock Feeds, Month & NY Clock',
        note: 'Stage 1: US10Y, DXY, ES, and EUR/USD charts aligned to identical America/New_York timestamps.',
        badge: 'Feeds Locked',
        prices: [100, 102, 101, 103, 102],
      },
      {
        tag: '2. HTF Draw + LTF Trigger Logged',
        note: 'Stage 2: Written spec records HTF DXY draw, LTF MSS entry, price invalidation, and 11:30 NY expiry.',
        badge: 'Spec Written',
        prices: [100, 102, 98, 105, 105],
      },
      {
        tag: '3. Single Clean Asset Selected',
        note: 'Stage 3: Choose one clean asset (1.0% cap) rather than tripling risk across correlated pairs.',
        badge: '1.0% Risk Cap',
        prices: [100, 102, 98, 105, 109],
      },
      {
        tag: '4. Outcome Column Archived',
        note: 'Stage 4: Outcome recorded separately from discovery sample so rules remain out-of-sample testable.',
        badge: 'OOS Clean',
        prices: [100, 102, 98, 105, 114],
      },
    ],
  },
  'vanished-divergence': {
    label: 'Disappearing Divergence',
    stages: [
      {
        tag: '1. Initial Cross-Contract Split',
        note: 'Stage 1: At 09:35 NY, Contract A makes a new session high while Contract B lags slightly below its high.',
        badge: 'SMT Appears',
        prices: [100, 106, 104, 104, 104],
      },
      {
        tag: '2. Waiting for LTF Confirmation',
        note: 'Stage 2: Because the spec requires LTF structural shift + expiry, no blind fade order is triggered.',
        badge: 'No LTF Shift',
        prices: [100, 106, 104, 107, 107],
      },
      {
        tag: '3. Lagging Contract Breaks Higher',
        note: 'Stage 3: By 09:48 NY, Contract B breaks above its high too—the apparent divergence disappears.',
        badge: 'SMT Vanished',
        prices: [100, 106, 104, 107, 113],
      },
      {
        tag: '4. Logged Under Failed Column',
        note: 'Stage 4: Keeping vanished divergences in your research log protects against survivorship bias.',
        badge: 'Logged Fairly',
        prices: [100, 106, 104, 107, 115],
      },
    ],
  },
  'correlated-shock': {
    label: 'Correlated Factor Shock',
    stages: [
      {
        tag: '1. Three "Separate" 1% Longs',
        note: 'Stage 1: Trader opens 1% NQ long, 1% EUR/USD long, and 1% Gold long—thinking each is independent.',
        badge: '3x USD Bet',
        prices: [104, 107, 106, 108, 108],
      },
      {
        tag: '2. Unexpected Yield & DXY Spike',
        note: 'Stage 2: A surprise hawkish macro release drives Treasury yields and DXY sharply higher.',
        badge: 'Macro Reprice',
        prices: [104, 107, 106, 97, 97],
      },
      {
        tag: '3. All Three Stops Trigger Together',
        note: 'Stage 3: All three positions hit invalidation simultaneously, realizing a combined -3.0% drawdown.',
        badge: '-3.0% Combined',
        prices: [104, 107, 106, 97, 93],
      },
      {
        tag: '4. Factor Budgeting Prevents Shock',
        note: 'Stage 4: Capping correlated macro themes at 2% max total risk (0.75% per trade or 1 pick) saves capital.',
        badge: 'Factor Cap Safe',
        prices: [104, 107, 106, 97, 96],
      },
    ],
  },
};

export const MultiAssetAnalysisScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<MatScenario>('aligned-macro');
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
  const mapY = (p: number) => 195 - ((Math.max(91, Math.min(117, p)) - 91) / 26) * 140;
  const points = current.prices.map((v, i) => `${xs[i]},${mapY(v).toFixed(1)}`).join(' ');
  const strokeColor = scenario === 'correlated-shock' ? '#e11d48' : scenario === 'vanished-divergence' ? '#0891b2' : '#4f46e5';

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
    <figure className="mat-card" data-mat-figure="scene" tabIndex={staticOnly ? undefined : 0} onKeyDown={handleKeyDown}>
      <div className="mat-card-head">
        <div className="mat-card-title">
          <span>{t('Motion Study: Multi-Asset Spec, Vanished SMT & Factor Shock')}</span>
        </div>
        <span className="mat-badge">{t('Play / Step / Switch Mode')}</span>
      </div>

      {!staticOnly && (
        <div className="mat-controls">
          <div className="mat-mode-tabs" role="tablist" aria-label={t('Select multi-asset study scenario')}>
            {(Object.keys(SCENARIOS) as MatScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`mat-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="mat-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="mat-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="mat-icon-btn"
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
              className="mat-icon-btn"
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
              className="mat-icon-btn"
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
        className="mat-svg"
        role="img"
        aria-label={t('Interactive step-through of aligned multi-asset specification, vanishing SMT divergence, and correlated shock')}
      >
        <rect x="10" y="10" width="700" height="200" rx="10" fill="var(--rr-paper)" stroke="var(--mat-border)" />
        <line x1="48" y1={mapY(112)} x2="665" y2={mapY(112)} stroke="#05966955" strokeDasharray="4 4" />
        <text x="52" y={mapY(112) - 5} fill="#059669" fontSize="8.4" className="mono">{t('HTF Target 112')}</text>
        <line x1="48" y1={mapY(98)} x2="665" y2={mapY(98)} stroke="#d9770666" strokeDasharray="4 4" />
        <text x="52" y={mapY(98) - 5} fill="#d97706" fontSize="8.4" className="mono">{t('Invalidation 98')}</text>

        <polyline points={points} fill="none" stroke={strokeColor} strokeWidth="3" strokeLinejoin="round" />
        {current.prices.map((val, idx) => (
          <circle key={idx} cx={xs[idx]} cy={mapY(val)} r="4.5" fill={strokeColor} />
        ))}
        <rect x="28" y="18" width="268" height="24" rx="6" fill="color-mix(in srgb, var(--mat-accent) 12%, transparent)" />
        <text x="162" y="34" textAnchor="middle" fill="var(--mat-accent)" fontSize="9.2" fontWeight="700">
          {t(current.tag)}
        </text>
        <rect x="525" y="18" width="168" height="24" rx="6" fill="var(--mat-surface)" stroke="var(--mat-border)" />
        <text x="609" y="34" textAnchor="middle" fill={strokeColor} fontSize="9" fontWeight="700" className="mono">
          {t(current.badge)}
        </text>
      </svg>

      <div className="mat-stage-note">{t(current.note)}</div>
      <figcaption className="mat-caption">
        {t('Synthetic multi-asset index (93–115): contrasting written specification discipline, vanished divergences, and factor-budgeted risk.')}
      </figcaption>
    </figure>
  );
};
