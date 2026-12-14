import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type IyScenario = 'yield-confirm' | 'propulsion' | 'safe-haven';

interface StageData {
  tag: string;
  note: string;
  us10y: number;
  dxy: number;
  eur: number;
  candleY: number[];
}

const SCENARIOS: Record<IyScenario, { label: string; stages: StageData[] }> = {
  'yield-confirm': {
    label: 'Yields + DXY Flow',
    stages: [
      {
        tag: '1. Bond Selloff / Yields Lift',
        note: 'Stage 1: US Treasury prices dip, pushing US10Y up +6 bps vs. flat German Bunds.',
        us10y: 4.31,
        dxy: 104.2,
        eur: 1.084,
        candleY: [130, 124, 120, 114, 118, 122],
      },
      {
        tag: '2. DXY Sweeps Equal Highs',
        note: 'Stage 2: Rising spread supports DXY push while EUR/USD tests a Premium Rejection Block.',
        us10y: 4.35,
        dxy: 104.55,
        eur: 1.0855,
        candleY: [130, 116, 102, 88, 96, 114],
      },
      {
        tag: '3. EUR/USD Structural Shift',
        note: 'Stage 3: EUR/USD displaces downward through a prior OB, leaving a Bearish Breaker + FVG.',
        us10y: 4.37,
        dxy: 104.78,
        eur: 1.0802,
        candleY: [130, 114, 96, 126, 146, 152],
      },
      {
        tag: '4. Delivery Into Discount Pool',
        note: 'Stage 4: EUR/USD expands lower toward discount liquidity only after local MSS verified.',
        us10y: 4.38,
        dxy: 104.92,
        eur: 1.0765,
        candleY: [130, 116, 104, 134, 154, 168],
      },
    ],
  },
  propulsion: {
    label: 'Propulsion Reaction',
    stages: [
      {
        tag: '1. Initial Bullish OB Forms',
        note: 'Stage 1: Completed down-close Order Block holds bounds cleanly inside Discount.',
        us10y: 4.24,
        dxy: 103.85,
        eur: 1.0875,
        candleY: [148, 144, 138, 124, 112, 106],
      },
      {
        tag: '2. Propulsion Candle Dips In',
        note: 'Stage 2: A secondary down-close reaction candle touches the upper edge of the saved OB.',
        us10y: 4.22,
        dxy: 103.74,
        eur: 1.0882,
        candleY: [148, 138, 124, 116, 134, 126],
      },
      {
        tag: '3. Body Bounds Checked',
        note: 'Stage 3: Price respects the propulsion candle boundary cleanly—preserving failure stop below OB.',
        us10y: 4.19,
        dxy: 103.52,
        eur: 1.0928,
        candleY: [148, 134, 122, 132, 106, 88],
      },
      {
        tag: '4. Conditional Expansion Leg',
        note: 'Stage 4: Rally extends upward; failed Propulsion cases closing below the OB still invalidate cleanly.',
        us10y: 4.17,
        dxy: 103.35,
        eur: 1.0964,
        candleY: [148, 134, 122, 132, 92, 72],
      },
    ],
  },
  'safe-haven': {
    label: 'Flight-to-Safety Break',
    stages: [
      {
        tag: '1. Sudden Risk-Off Shock',
        note: 'Stage 1: Macro shock triggers heavy Treasury bond buying—pushing US10Y down -9 bps.',
        us10y: 4.18,
        dxy: 104.1,
        eur: 1.085,
        candleY: [112, 116, 122, 128, 134, 138],
      },
      {
        tag: '2. Carry Correlation Decouples',
        note: 'Stage 2: Despite falling US yields, safe-haven cash buys USD, lifting DXY above range.',
        us10y: 4.12,
        dxy: 104.52,
        eur: 1.0808,
        candleY: [112, 120, 132, 140, 148, 150],
      },
      {
        tag: '3. Naive Bullish EUR Trade Fails',
        note: 'Stage 3: Buying EUR/USD solely because yields dropped hits stops as DXY surges.',
        us10y: 4.09,
        dxy: 104.76,
        eur: 1.0772,
        candleY: [112, 126, 138, 148, 158, 164],
      },
      {
        tag: '4. Regime Check Saves Capital',
        note: 'Stage 4: Waiting for DXY and FX PD array confirmation avoids blind yield-spread assumptions.',
        us10y: 4.11,
        dxy: 104.68,
        eur: 1.0785,
        candleY: [112, 126, 138, 150, 156, 154],
      },
    ],
  },
};

export const IntermarketYieldsScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<IyScenario>('yield-confirm');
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
  const xs = [110, 195, 280, 365, 450, 535];

  return (
    <figure className="iy-card" data-iy-figure="scene">
      <div className="iy-card-head">
        <div className="iy-card-title">
          <span>{t('Motion Study: Intermarket Yields, DXY & PD Array Delivery')}</span>
        </div>
        <span className="iy-badge">{t('Play / Step / Switch Mode')}</span>
      </div>

      {!staticOnly && (
        <div className="iy-controls">
          <div className="iy-mode-tabs" role="tablist" aria-label={t('Select intermarket regime')}>
            {(Object.keys(SCENARIOS) as IyScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`iy-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="iy-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="iy-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="iy-icon-btn"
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
              className="iy-icon-btn"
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
              className="iy-icon-btn"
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
        className="iy-svg"
        role="img"
        aria-label={t('Interactive FX candle and macro yield stage comparing normal carry flow, propulsion bounce, and flight-to-safety decoupling')}
      >
        <rect x="10" y="10" width="700" height="200" rx="10" fill="var(--rr-paper)" stroke="var(--iy-border)" />
        <line x1="60" y1="115" x2="670" y2="115" stroke="var(--iy-border)" strokeDasharray="4 4" />
        <rect x="330" y="104" width="120" height="20" rx="4" fill="var(--rr-paper)" />
        <text x="390" y="117" textAnchor="middle" fill="var(--iy-muted)" fontSize="8.8" className="mono">
          {t('Saved PD Reference')}
        </text>

        <rect x="545" y="24" width="150" height="62" rx="6" fill="var(--iy-surface)" stroke="var(--iy-border)" />
        <text x="620" y="42" textAnchor="middle" fill="var(--iy-ink)" fontSize="9.2" fontWeight="700" className="mono">
          {`US10Y: ${current.us10y.toFixed(2)}%`}
        </text>
        <text x="620" y="58" textAnchor="middle" fill="var(--iy-cyan)" fontSize="9" className="mono">
          {`DXY: ${current.dxy.toFixed(2)}`}
        </text>
        <text x="620" y="74" textAnchor="middle" fill="var(--iy-accent)" fontSize="9" className="mono">
          {`EUR/USD: ${current.eur.toFixed(4)}`}
        </text>

        {current.candleY.map((cy, idx) => {
          const cx = xs[idx];
          const active = idx <= stageIdx + 2;
          const up = idx === 0 ? true : cy < current.candleY[idx - 1];
          const fill = !active ? 'var(--iy-border)' : up ? '#059669' : '#e11d48';
          return (
            <g key={idx}>
              <line x1={cx} y1={cy - 18} x2={cx} y2={cy + 28} stroke={fill} strokeWidth="2" />
              <rect x={cx - 14} y={cy - 6} width="28" height="22" rx="3" fill={fill} opacity={active ? 0.9 : 0.35} />
            </g>
          );
        })}

        <rect x="28" y="22" width="248" height="26" rx="6" fill="color-mix(in srgb, var(--iy-accent) 12%, transparent)" />
        <text x="152" y="39" textAnchor="middle" fill="var(--iy-accent)" fontSize="9.8" fontWeight="700">
          {t(current.tag)}
        </text>
      </svg>

      <div className="iy-stage-note">{t(current.note)}</div>
      <figcaption className="iy-caption">
        {t('Synthetic intermarket exercise: yield spreads and DXY frame directional context while local PD array boundaries govern entry and invalidation.')}
      </figcaption>
    </figure>
  );
};
