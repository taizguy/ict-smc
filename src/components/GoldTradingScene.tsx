import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type GtScenario = 'london-sweep' | 'first-poi-run' | 'news-slippage';

interface GtStage {
  tag: string;
  note: string;
  badge: string;
  prices: number[];
}

const SCENARIOS: Record<GtScenario, { label: string; stages: GtStage[] }> = {
  'london-sweep': {
    label: 'London Sweep -> Deeper FVG',
    stages: [
      {
        tag: '1. Asian Range & PDL Marked',
        note: 'Stage 1: Before London Killzone, PDH ($2,660), Midnight Open ($2,648), and PDL ($2,640) are marked.',
        badge: 'MO $2,648',
        prices: [2648, 2647, 2645, 2648, 2646],
      },
      {
        tag: '2. 03:15 London Judas Sweep',
        note: 'Stage 2: Gold spikes below PDL ($2,640) to $2,637.50, then shifts structure up leaving a $2,641–$2,645 FVG.',
        badge: 'Swept $2,637.5',
        prices: [2648, 2637.5, 2647, 2647, 2647],
      },
      {
        tag: '3. 50% CE Retest ($2,643)',
        note: 'Stage 3: Price taps the 50% FVG midpoint ($2,643) below Midnight Open ($2,648) with invalidation at $2,637.',
        badge: '50% CE $2,643',
        prices: [2648, 2637.5, 2647, 2643, 2643],
      },
      {
        tag: '4. Expansion Toward PDH ($2,660)',
        note: 'Stage 4: Controlled expansion delivers toward the pre-marked $2,660 PDH draw while respecting $2,637 invalidation.',
        badge: 'Target $2,660',
        prices: [2648, 2637.5, 2647, 2643, 2660],
      },
    ],
  },
  'first-poi-run': {
    label: 'First-POI Continuation',
    stages: [
      {
        tag: '1. Strong Displacement Shift',
        note: 'Stage 1: Price sweeps $2,640 and prints two consecutive bullish FVGs—a nearer FVG ($2,646) and extreme OB ($2,641).',
        badge: '2 Zones Marked',
        prices: [2648, 2639, 2649, 2649, 2649],
      },
      {
        tag: '2. Nearer FVG Holds ($2,646)',
        note: 'Stage 2: Instead of sweeping the nearer zone as Inducement, buyers step in immediately at $2,646.',
        badge: '1st POI Held',
        prices: [2648, 2639, 2649, 2646, 2652],
      },
      {
        tag: '3. Deep Limit Left Unfilled',
        note: 'Stage 3: Traders waiting rigidly at the extreme $2,641 OB miss the fill as price trends directly toward $2,660.',
        badge: 'Deep Unfilled',
        prices: [2648, 2639, 2649, 2646, 2658],
      },
      {
        tag: '4. Objective Sample Logging',
        note: 'Stage 4: Log first-POI runs and missed deep limits separately—never claim the first zone always fails.',
        badge: 'Logged Fairly',
        prices: [2648, 2639, 2649, 2646, 2661],
      },
    ],
  },
  'news-slippage': {
    label: '08:30 News Spread Shock',
    stages: [
      {
        tag: '1. Pre-News Tight Consolidation',
        note: 'Stage 1: Ahead of 08:30 NY CPI, spread appears calm near $2,648 while orders stack above and below range.',
        badge: 'Pre-08:30 CPI',
        prices: [2648, 2649, 2647, 2648, 2648],
      },
      {
        tag: '2. Dual-Sided Volatility Spike',
        note: 'Stage 2: At 08:30:01 NY, bid-ask spread widens sharply and price wicks both $2,657 and $2,635 within one minute.',
        badge: 'Spread Widens',
        prices: [2648, 2657, 2635, 2644, 2644],
      },
      {
        tag: '3. Tight Stop Slips Past $2,637',
        note: 'Stage 3: Resting $2,637 stop fills lower with slippage because liquidity thins during the release.',
        badge: 'Slippage Risk',
        prices: [2648, 2657, 2635, 2639, 2641],
      },
      {
        tag: '4. Post-News Wait Discipline',
        note: 'Stage 4: Waiting for spread normalization and post-news 5m MSS trades clarity for safety—never a guarantee.',
        badge: 'Stand Aside',
        prices: [2648, 2657, 2635, 2642, 2645],
      },
    ],
  },
};

export const GoldTradingScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<GtScenario>('london-sweep');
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
  const mapY = (p: number) => 195 - ((Math.max(2633, Math.min(2664, p)) - 2633) / 31) * 140;
  const points = current.prices.map((v, i) => `${xs[i]},${mapY(v).toFixed(1)}`).join(' ');
  const strokeColor = scenario === 'news-slippage' ? '#e11d48' : scenario === 'first-poi-run' ? '#4f46e5' : '#059669';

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
    <figure className="gt-card" data-gt-figure="scene" tabIndex={staticOnly ? undefined : 0} onKeyDown={handleKeyDown}>
      <div className="gt-card-head">
        <div className="gt-card-title">
          <span>{t('Motion Study: Synthetic XAUUSD Session Paths & News Slippage')}</span>
        </div>
        <span className="gt-badge">{t('Play / Step / Switch Mode')}</span>
      </div>

      {!staticOnly && (
        <div className="gt-controls">
          <div className="gt-mode-tabs" role="tablist" aria-label={t('Select gold study scenario')}>
            {(Object.keys(SCENARIOS) as GtScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`gt-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="gt-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="gt-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="gt-icon-btn"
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
              className="gt-icon-btn"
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
              className="gt-icon-btn"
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
        className="gt-svg"
        role="img"
        aria-label={t('Interactive step-through of synthetic XAUUSD London sweep, first-POI continuation, and 08:30 CPI spread spike')}
      >
        <rect x="10" y="10" width="700" height="200" rx="10" fill="var(--rr-paper)" stroke="var(--gt-border)" />
        <line x1="48" y1={mapY(2660)} x2="665" y2={mapY(2660)} stroke="#05966955" strokeDasharray="4 4" />
        <text x="52" y={mapY(2660) - 5} fill="#059669" fontSize="8.4" className="mono" direction="ltr" unicodeBidi="isolate">{t('PDH $2,660')}</text>
        <line x1="48" y1={mapY(2648)} x2="665" y2={mapY(2648)} stroke="#4f46e555" strokeDasharray="3 3" />
        <text x="52" y={mapY(2648) - 5} fill="#4f46e5" fontSize="8.4" className="mono" direction="ltr" unicodeBidi="isolate">{t('Midnight Open $2,648')}</text>
        <line x1="48" y1={mapY(2640)} x2="665" y2={mapY(2640)} stroke="#b4530966" strokeDasharray="4 4" />
        <text x="52" y={mapY(2640) - 5} fill="#b45309" fontSize="8.4" className="mono" direction="ltr" unicodeBidi="isolate">{t('PDL $2,640')}</text>

        <polyline points={points} fill="none" stroke={strokeColor} strokeWidth="3" strokeLinejoin="round" />
        {current.prices.map((val, idx) => (
          <circle key={idx} cx={xs[idx]} cy={mapY(val)} r="4.5" fill={strokeColor} />
        ))}
        <rect x="28" y="18" width="268" height="24" rx="6" fill="color-mix(in srgb, var(--gt-accent) 12%, transparent)" />
        <text x="162" y="34" textAnchor="middle" fill="var(--gt-accent)" fontSize="9.2" fontWeight="700">
          {t(current.tag)}
        </text>
        <rect x="525" y="18" width="168" height="24" rx="6" fill="var(--gt-surface)" stroke="var(--gt-border)" />
        <text x="609" y="34" textAnchor="middle" fill={strokeColor} fontSize="9" fontWeight="700" className="mono" direction="ltr" unicodeBidi="isolate">
          {t(current.badge)}
        </text>
      </svg>

      <div className="gt-stage-note">{t(current.note)}</div>
      <figcaption className="gt-caption">
        {t('Synthetic teaching values ($2,637–$2,660): comparing deeper FVG sweeps, direct first-POI runs, and 08:30 news spread expansion.')}
      </figcaption>
    </figure>
  );
};
