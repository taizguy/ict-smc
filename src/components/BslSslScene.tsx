import React, { useEffect, useId, useState } from 'react';
import { Layers, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type TowerBranch = 'bsl-sweep' | 'ssl-sweep' | 'two-sided';

interface Candle {
  o: number;
  h: number;
  l: number;
  c: number;
}

interface Callout {
  step: number;
  cx: number;
  cy: number;
  lx: number;
  ly: number;
  label: string;
}

const BRANCHES: Record<
  TowerBranch,
  {
    label: string;
    badge: string;
    headline: string;
    summary: string;
    mustRule: string;
    avoidRule: string;
    bslY: number;
    sslY: number;
    bslLabel: string;
    sslLabel: string;
    candles: Candle[];
    callouts: Callout[];
  }
> = {
  'bsl-sweep': {
    label: 'BSL Overhead Sweep',
    badge: 'BSL (Buy-Stops) Tagged',
    headline: "Price isn't wandering. It's reaching for buy-stops.",
    summary: 'Price pierces overhead BSL shelf, absorbs short stops, and displaces toward SSL.',
    mustRule: 'Wait for sweep + displacement away from BSL',
    avoidRule: 'Never short before buy-stops above highs are cleared',
    bslY: 94,
    sslY: 238,
    bslLabel: 'BSL · Buy-Stops Above Swing Highs',
    sslLabel: 'SSL · Opposing Draw on Liquidity',
    candles: [
      { o: 214, h: 204, l: 222, c: 206 },
      { o: 206, h: 176, l: 210, c: 180 },
      { o: 180, h: 152, l: 185, c: 158 },
      { o: 158, h: 112, l: 162, c: 118 },
      { o: 118, h: 98, l: 138, c: 132 },
      { o: 132, h: 118, l: 152, c: 146 },
      { o: 146, h: 122, l: 150, c: 126 },
      { o: 126, h: 68, l: 130, c: 106 },
      { o: 106, h: 102, l: 156, c: 152 },
      { o: 152, h: 148, l: 196, c: 192 },
      { o: 192, h: 186, l: 226, c: 220 },
      { o: 220, h: 214, l: 248, c: 240 },
    ],
    callouts: [
      { step: 1, cx: 292, cy: 98, lx: 196, ly: 60, label: '1. Resting BSL Pool' },
      { step: 2, cx: 436, cy: 68, lx: 436, ly: 48, label: '2. Sweep Pierces BSL' },
      { step: 3, cx: 484, cy: 152, lx: 565, ly: 122, label: '3. Absorption & MSS' },
      { step: 4, cx: 628, cy: 240, lx: 565, ly: 212, label: '4. Opposing SSL Draw' },
    ],
  },
  'ssl-sweep': {
    label: 'SSL Underneath Sweep',
    badge: 'SSL (Sell-Stops) Tagged',
    headline: "Price isn't wandering. It's reaching for sell-stops.",
    summary: 'Price pierces underneath SSL shelf, absorbs long stops, and displaces toward BSL.',
    mustRule: 'Confirm sweep of SSL + bullish CISD/MSS displacement',
    avoidRule: 'Avoid catching falling knives before SSL is swept',
    bslY: 92,
    sslY: 234,
    bslLabel: 'BSL · Opposing Draw on Liquidity',
    sslLabel: 'SSL · Sell-Stops Below Swing Lows',
    candles: [
      { o: 116, h: 108, l: 128, c: 124 },
      { o: 124, h: 120, l: 154, c: 150 },
      { o: 150, h: 144, l: 184, c: 178 },
      { o: 178, h: 174, l: 226, c: 218 },
      { o: 218, h: 192, l: 230, c: 198 },
      { o: 198, h: 182, l: 214, c: 206 },
      { o: 206, h: 198, l: 224, c: 216 },
      { o: 216, h: 204, l: 264, c: 220 },
      { o: 220, h: 168, l: 224, c: 174 },
      { o: 174, h: 132, l: 178, c: 138 },
      { o: 138, h: 102, l: 144, c: 108 },
      { o: 108, h: 82, l: 114, c: 88 },
    ],
    callouts: [
      { step: 1, cx: 292, cy: 230, lx: 184, ly: 262, label: '1. Resting SSL Pool' },
      { step: 2, cx: 436, cy: 264, lx: 436, ly: 274, label: '2. Sweep Pierces SSL' },
      { step: 3, cx: 484, cy: 174, lx: 568, ly: 196, label: '3. Absorption & MSS' },
      { step: 4, cx: 628, cy: 88, lx: 568, ly: 62, label: '4. Opposing BSL Draw' },
    ],
  },
  'two-sided': {
    label: 'Balanced Range Tags',
    badge: 'BSL -> SSL Rotation',
    headline: 'External liquidity feeds internal rotation.',
    summary: 'Price sweeps upper BSL first, then rotates down to tag lower SSL.',
    mustRule: 'Map both external pools before anticipating rotation',
    avoidRule: 'Do not chase mid-range candles between pools',
    bslY: 96,
    sslY: 232,
    bslLabel: 'BSL · Upper Range External Pool',
    sslLabel: 'SSL · Lower Range External Pool',
    candles: [
      { o: 184, h: 164, l: 190, c: 168 },
      { o: 168, h: 134, l: 172, c: 140 },
      { o: 140, h: 100, l: 144, c: 106 },
      { o: 106, h: 72, l: 114, c: 104 },
      { o: 104, h: 100, l: 148, c: 142 },
      { o: 142, h: 138, l: 186, c: 180 },
      { o: 180, h: 174, l: 216, c: 210 },
      { o: 210, h: 204, l: 256, c: 224 },
      { o: 224, h: 188, l: 228, c: 194 },
      { o: 194, h: 162, l: 198, c: 168 },
      { o: 168, h: 142, l: 174, c: 150 },
      { o: 150, h: 132, l: 158, c: 140 },
    ],
    callouts: [
      { step: 1, cx: 196, cy: 104, lx: 130, ly: 64, label: '1. Approach BSL' },
      { step: 2, cx: 244, cy: 72, lx: 318, ly: 54, label: '2. BSL Tagged' },
      { step: 3, cx: 340, cy: 180, lx: 432, ly: 146, label: '3. Mid-Range Shift' },
      { step: 4, cx: 436, cy: 256, lx: 544, ly: 258, label: '4. SSL Tagged' },
    ],
  },
};

export function BslSslScene({ staticOnly = false }: { staticOnly?: boolean }) {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [branch, setBranch] = useState<TowerBranch>('bsl-sweep');
  const [step, setStep] = useState<number>(staticOnly ? 4 : 4);
  const [playing, setPlaying] = useState(false);

  const active = BRANCHES[branch];

  useEffect(() => {
    if (staticOnly) {
      setStep(4);
      setPlaying(false);
    }
  }, [staticOnly]);

  useEffect(() => {
    if (!playing || staticOnly) return;
    const id = window.setInterval(() => {
      setStep((s) => (s >= 4 ? 1 : s + 1));
    }, 1500);
    return () => window.clearInterval(id);
  }, [playing, staticOnly]);

  const visibleCandles = staticOnly ? 12 : Math.min(12, step * 3);

  return (
    <figure className="bsl-figure" data-bsl-figure="bsl-3d-tower">
      <div className="bsl-figure-head">
        <span className="bsl-head-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Liquidity Workbook: BSL & SSL Delivery')}</span>
        </span>
        <span className="bsl-badge">{t(active.badge)}</span>
      </div>

      <div className="bsl-controls-row" role="group" aria-label={t('Liquidity Workbook: BSL & SSL Delivery')}>
        {(Object.keys(BRANCHES) as TowerBranch[]).map((key) => (
          <button
            key={key}
            type="button"
            className={`bsl-btn ${branch === key ? 'is-active' : ''}`}
            onClick={() => {
              setPlaying(false);
              setBranch(key);
              setStep(4);
            }}
          >
            {t(BRANCHES[key].label)}
          </button>
        ))}
        {!staticOnly && (
          <>
            <button
              type="button"
              className="bsl-btn"
              onClick={() => {
                setPlaying(false);
                setStep((s) => (s <= 1 ? 4 : s - 1));
              }}
              aria-label={t('Previous step')}
            >
              <SkipBack size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="bsl-btn is-primary"
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="bsl-btn"
              onClick={() => {
                setPlaying(false);
                setStep((s) => (s >= 4 ? 1 : s + 1));
              }}
              aria-label={t('Next step')}
            >
              <SkipForward size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="bsl-btn"
              onClick={() => {
                setPlaying(false);
                setStep(1);
              }}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </>
        )}
      </div>

      <svg
        viewBox="0 0 760 360"
        className="bsl-svg"
        role="img"
        aria-label={t('Liquidity Workbook: BSL & SSL Delivery')}
      >
        <defs>
          <pattern id={`grid-${uid}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E5E7EB" strokeWidth="0.8" />
          </pattern>
        </defs>

        {/* Crisp white graph-paper workbook canvas */}
        <rect x="8" y="8" width="744" height="344" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
        <rect x="16" y="16" width="728" height="328" rx="8" fill={`url(#grid-${uid})`} opacity="0.65" />

        {/* Editorial eyebrow + step indicator */}
        <text x="32" y="34" fontSize="10" fontWeight="700" letterSpacing="1.6" fill="#0284C7">
          {t('LIQUIDITY WORKBOOK · FIG. 01')}
        </text>
        <rect x="666" y="21" width="62" height="20" rx="10" fill="#F1F5F9" stroke="#CBD5E1" />
        <text x="697" y="35" fontSize="10.5" fontWeight="700" textAnchor="middle" fill="#0F172A">
          {`0${step} / 04`}
        </text>
        <text x="32" y="54" fontSize="14.5" fontWeight="800" fill="#0F172A">
          {t(active.headline)}
        </text>

        {/* BSL & SSL pastel liquidity bands */}
        <rect x="36" y={active.bslY - 14} width="688" height="22" rx="4" fill="#E0F2FE" fillOpacity="0.82" stroke="#7DD3FC" strokeWidth="1" />
        <line x1="36" y1={active.bslY} x2="724" y2={active.bslY} stroke="#0284C7" strokeWidth="1.8" strokeDasharray="6 4" />
        <text x="46" y={active.bslY - 3} fontSize="10" fontWeight="700" fill="#0369A1">
          {t(active.bslLabel)}
        </text>
        <text x="714" y={active.bslY - 3} fontSize="10.5" fontWeight="800" textAnchor="end" fill="#0284C7">
          $$$
        </text>

        <rect x="36" y={active.sslY - 8} width="688" height="22" rx="4" fill="#FFE4E6" fillOpacity="0.82" stroke="#FDA4AF" strokeWidth="1" />
        <line x1="36" y1={active.sslY} x2="724" y2={active.sslY} stroke="#E11D48" strokeWidth="1.8" strokeDasharray="6 4" />
        <text x="46" y={active.sslY + 11} fontSize="10" fontWeight="700" fill="#BE123C">
          {t(active.sslLabel)}
        </text>
        <text x="714" y={active.sslY + 11} fontSize="10.5" fontWeight="800" textAnchor="end" fill="#E11D48">
          $$$
        </text>

        {/* 2D Flat-Vector Candlesticks */}
        {active.candles.slice(0, visibleCandles).map((c, idx) => {
          const x = 92 + idx * 48;
          const bull = c.c < c.o;
          const top = Math.min(c.o, c.c);
          const bodyH = Math.max(6, Math.abs(c.c - c.o));
          const fill = bull ? '#10B981' : '#1E293B';
          const stroke = bull ? '#047857' : '#0F172A';
          return (
            <g key={idx}>
              <line x1={x} y1={c.h} x2={x} y2={c.l} stroke={stroke} strokeWidth="1.8" />
              <rect x={x - 9} y={top} width="18" height={bodyH} rx="2" fill={fill} stroke={stroke} strokeWidth="1.2" />
            </g>
          );
        })}

        {/* Chronological numbered callouts (1-4) with orthogonal leader lines */}
        {active.callouts
          .filter((co) => co.step <= step)
          .map((co) => {
            const isCurrent = co.step === step;
            return (
              <g key={co.step}>
                <polyline
                  points={`${co.cx},${co.cy} ${co.cx},${co.ly} ${co.lx},${co.ly}`}
                  fill="none"
                  stroke={isCurrent ? '#0F172A' : '#64748B'}
                  strokeWidth={isCurrent ? '1.6' : '1.1'}
                />
                <circle cx={co.cx} cy={co.cy} r="3.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
                <circle cx={co.lx} cy={co.ly} r="10" fill={isCurrent ? '#0F172A' : '#334155'} />
                <text x={co.lx} y={co.ly + 3.5} fontSize="10.5" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
                  {co.step}
                </text>
                <rect
                  x={co.lx + 14}
                  y={co.ly - 10}
                  width={134}
                  height={20}
                  rx="4"
                  fill="#FFFFFF"
                  stroke={isCurrent ? '#0F172A' : '#CBD5E1'}
                  strokeWidth="1"
                />
                <text x={co.lx + 21} y={co.ly + 3.5} fontSize="10" fontWeight="700" fill="#0F172A">
                  {t(co.label)}
                </text>
              </g>
            );
          })}

        {/* Bottom Must / Avoid rule strip */}
        <rect x="28" y="302" width="344" height="32" rx="6" fill="#ECFDF5" stroke="#A7F3D0" />
        <rect x="36" y="309" width="44" height="18" rx="4" fill="#10B981" />
        <text x="58" y="321.5" fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
          {t('MUST')}
        </text>
        <text x="88" y="321.5" fontSize="10.5" fontWeight="600" fill="#065F46">
          {t(active.mustRule)}
        </text>

        <rect x="388" y="302" width="344" height="32" rx="6" fill="#F8FAFC" stroke="#CBD5E1" />
        <rect x="396" y="309" width="48" height="18" rx="4" fill="#475569" />
        <text x="420" y="321.5" fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
          {t('AVOID')}
        </text>
        <text x="452" y="321.5" fontSize="10.5" fontWeight="600" fill="#334155">
          {t(active.avoidRule)}
        </text>
      </svg>

      <figcaption className="bsl-caption">
        <span>{t(active.summary)}</span> — <em>{t('Synthetic illustration — not live quotes.')}</em>
      </figcaption>
    </figure>
  );
}
