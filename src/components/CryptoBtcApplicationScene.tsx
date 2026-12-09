import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type BtcScenario = 'ny-etf-sweep' | 'weekend-wick' | 'overleveraged-cascade';

interface BtcStage {
  tag: string;
  note: string;
  badge: string;
  prices: number[];
}

const SCENARIOS: Record<BtcScenario, { label: string; stages: BtcStage[] }> = {
  'ny-etf-sweep': {
    label: '09:30 NY/ETF Sweep & FVG',
    stages: [
      {
        tag: '1. Equal Lows Resting at $90,000',
        note: 'Stage 1: Heading into 09:30 NY Equity/ETF open, BTC forms visible Equal Lows near $90,000.',
        badge: 'EQL $90,000',
        prices: [91200, 90100, 91050, 90150, 90400],
      },
      {
        tag: '2. 09:38 NY Sweep ($89,650)',
        note: 'Stage 2: Opening volatility spikes below $90,000 to $89,650 before strong spot buying displaces up.',
        badge: 'Swept $89,650',
        prices: [91200, 89650, 91600, 91600, 91600],
      },
      {
        tag: '3. FVG Entry ($91,000) @0.067 BTC',
        note: 'Stage 3: Price taps $91,000 bullish FVG; 0.0667 BTC keeps risk capped at $100 below $89,500.',
        badge: '0.0667 BTC',
        prices: [91200, 89650, 91600, 91000, 91000],
      },
      {
        tag: '4. Expansion Toward $93,600',
        note: 'Stage 4: NY session trend delivers toward $93,600 (+1.73R before fees) with 0.61x account leverage.',
        badge: 'Target $93,600',
        prices: [91200, 89650, 91600, 91000, 93600],
      },
    ],
  },
  'weekend-wick': {
    label: 'Weekend Thin-Book Trap',
    stages: [
      {
        tag: '1. Saturday Low-Depth Coil',
        note: 'Stage 1: Saturday liquidity thins on spot books while retail perpetual positions accumulate.',
        badge: 'Thin Sat Book',
        prices: [91200, 91500, 91000, 91300, 91100],
      },
      {
        tag: '2. Sudden Perp Wick Both Ways',
        note: 'Stage 2: A modest market order sweeps $92,100 then slams $89,800 within two 15m candles.',
        badge: 'Whipsaw Wicks',
        prices: [91200, 92100, 89800, 91100, 91100],
      },
      {
        tag: '3. Tight Stops Clipped',
        note: 'Stage 3: Tight 0.4% stops get stopped out despite zero genuine higher-timeframe shift.',
        badge: 'Noise Stop-Out',
        prices: [91200, 92100, 89800, 91300, 90700],
      },
      {
        tag: '4. Wait for Monday NY Liquidity',
        note: 'Stage 4: Stepping aside or logging observation-only on thin weekends protects capital for Monday NY.',
        badge: 'Wait Mon NY',
        prices: [91200, 92100, 89800, 91300, 91200],
      },
    ],
  },
  'overleveraged-cascade': {
    label: 'Perp Liquidation Cascade',
    stages: [
      {
        tag: '1. Crowded Longs + High Funding',
        note: 'Stage 1: Open Interest climbs aggressively with high positive funding as longs pile above $91,500.',
        badge: 'High OI + Fund',
        prices: [90800, 91400, 91900, 92300, 92300],
      },
      {
        tag: '2. Perp Overshoots Spot ($92,800)',
        note: 'Stage 2: Perp price wicks higher than spot before shifting down through internal swing support.',
        badge: 'Perp Divergence',
        prices: [90800, 91400, 92800, 91200, 91200],
      },
      {
        tag: '3. Liquidation Cascade Below $90,000',
        note: 'Stage 3: Forced 20x margin liquidations trigger a sharp cascade below $90,000 Equal Lows.',
        badge: 'Cascade -$3k',
        prices: [90800, 91400, 92800, 89400, 89400],
      },
      {
        tag: '4. Risk-Sized Position Survives',
        note: 'Stage 4: Dollar-risk sizing avoids margin liquidation and respects pre-defined invalidation.',
        badge: 'Risk Capped',
        prices: [90800, 91400, 92800, 89400, 89900],
      },
    ],
  },
};

export const CryptoBtcApplicationScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<BtcScenario>('ny-etf-sweep');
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
  const mapY = (p: number) => 195 - ((Math.max(89000, Math.min(94000, p)) - 89000) / 5000) * 140;
  const points = current.prices.map((v, i) => `${xs[i]},${mapY(v).toFixed(1)}`).join(' ');
  const strokeColor = scenario === 'weekend-wick' ? '#e11d48' : scenario === 'overleveraged-cascade' ? '#d97706' : '#059669';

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
    <figure className="btc-card" data-btc-figure="scene" tabIndex={staticOnly ? undefined : 0} onKeyDown={handleKeyDown}>
      <div className="btc-card-head">
        <div className="btc-card-title">
          <span>{t('Motion Study: Synthetic BTC NY/ETF Sweep, Weekend Chop & Cascade')}</span>
        </div>
        <span className="btc-badge">{t('Play / Step / Switch Mode')}</span>
      </div>

      {!staticOnly && (
        <div className="btc-controls">
          <div className="btc-mode-tabs" role="tablist" aria-label={t('Select bitcoin study scenario')}>
            {(Object.keys(SCENARIOS) as BtcScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`btc-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="btc-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="btc-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="btc-icon-btn"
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
              className="btc-icon-btn"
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
              className="btc-icon-btn"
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
        className="btc-svg"
        role="img"
        aria-label={t('Interactive step-through of synthetic Bitcoin NY/ETF liquidity sweep, weekend thin-book whipsaw, and perpetual cascade')}
      >
        <rect x="10" y="10" width="700" height="200" rx="10" fill="var(--rr-paper)" stroke="var(--btc-border)" />
        <line x1="48" y1={mapY(93600)} x2="665" y2={mapY(93600)} stroke="#05966955" strokeDasharray="4 4" />
        <text x="52" y={mapY(93600) - 5} fill="#059669" fontSize="8.4" className="mono">{t('Target $93,600')}</text>
        <line x1="48" y1={mapY(90000)} x2="665" y2={mapY(90000)} stroke="#d9770666" strokeDasharray="4 4" />
        <text x="52" y={mapY(90000) - 5} fill="#d97706" fontSize="8.4" className="mono">{t('EQL $90,000')}</text>

        <polyline points={points} fill="none" stroke={strokeColor} strokeWidth="3" strokeLinejoin="round" />
        {current.prices.map((val, idx) => (
          <circle key={idx} cx={xs[idx]} cy={mapY(val)} r="4.5" fill={strokeColor} />
        ))}
        <rect x="28" y="18" width="268" height="24" rx="6" fill="color-mix(in srgb, var(--btc-accent) 12%, transparent)" />
        <text x="162" y="34" textAnchor="middle" fill="var(--btc-accent)" fontSize="9.2" fontWeight="700">
          {t(current.tag)}
        </text>
        <rect x="525" y="18" width="168" height="24" rx="6" fill="var(--btc-surface)" stroke="var(--btc-border)" />
        <text x="609" y="34" textAnchor="middle" fill={strokeColor} fontSize="9" fontWeight="700" className="mono">
          {t(current.badge)}
        </text>
      </svg>

      <div className="btc-stage-note">{t(current.note)}</div>
      <figcaption className="btc-caption">
        {t('Synthetic BTC prices ($89,400–$93,600): illustrating NY ETF overlap liquidity, weekend depth gaps, and perp liquidation cascades.')}
      </figcaption>
    </figure>
  );
};
