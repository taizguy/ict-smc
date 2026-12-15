import React, { useEffect, useId, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  CheckCircle2,
  CheckSquare,
  Clock,
  Crosshair,
  GitCompare,
  Layers,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateBslSslPlan } from '../utils/bslSslMath';
import { BslSslScene } from './BslSslScene';

export type BslSslVisualKind =
  | 'bsl-comic-intro'
  | 'bsl-order-anatomy'
  | 'bsl-3d-tower'
  | 'bsl-tier-hierarchy'
  | 'bsl-sequence-sim'
  | 'bsl-calculator'
  | 'bsl-sweep-vs-accept'
  | 'bsl-session-cycle'
  | 'bsl-blueprints'
  | 'bsl-mistakes-comic'
  | 'bsl-checklist-meter';

const checklistGates = [
  'Mark Tier 1–3 highs/lows cleanly (PWH/L, PDH/L, Asia/London H-L, EQH/EQL)',
  'Confirm which side holds fuel: BSL (buy-stops) above vs. SSL (sell-stops) below',
  'Separate observable chart swings from unobservable live order-book depth',
  'Wait for candle close: wick rejection back inside vs. full-body acceptance beyond',
  'Verify >= 2R distance to opposing Draw on Liquidity before committing risk',
  'Log both winning sweeps and failed/accepted breakouts in your journal',
];

function MiniCandles({
  bars,
  ox,
  oy,
  step = 15,
  width = 7,
}: {
  bars: { o: number; h: number; l: number; c: number; accent?: string }[];
  ox: number;
  oy: number;
  step?: number;
  width?: number;
}) {
  return (
    <g>
      {bars.map((b, i) => {
        const x = ox + i * step;
        const bull = b.c < b.o;
        const top = oy + Math.min(b.o, b.c);
        const bodyH = Math.max(4, Math.abs(b.c - b.o));
        const fill = b.accent ?? (bull ? '#10B981' : '#1E293B');
        const stroke = b.accent ?? (bull ? '#047857' : '#0F172A');
        return (
          <g key={i}>
            <line x1={x} y1={oy + b.h} x2={x} y2={oy + b.l} stroke={stroke} strokeWidth="1.4" />
            <rect x={x - width / 2} y={top} width={width} height={bodyH} rx="1.2" fill={fill} stroke={stroke} strokeWidth="0.8" />
          </g>
        );
      })}
    </g>
  );
}

export function BslSslVisual({
  kind,
  staticOnly = false,
}: {
  kind: BslSslVisualKind;
  staticOnly?: boolean;
}) {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [anatomySide, setAnatomySide] = useState<'bsl' | 'ssl'>('bsl');
  const [simStep, setSimStep] = useState(staticOnly ? 3 : 0);
  const [simPlaying, setSimPlaying] = useState(false);

  const [entryPrice, setEntryPrice] = useState(20100);
  const [poolPrice, setPoolPrice] = useState(20150);
  const [stopPrice, setStopPrice] = useState(20080);
  const [tickSize, setTickSize] = useState(0.25);

  const [compareMode, setCompareMode] = useState<'reject' | 'accept'>('reject');
  const [blueprint, setBlueprint] = useState<'nq' | 'eur'>('nq');
  const [checked, setChecked] = useState<boolean[]>([true, true, false, false, false, false]);

  useEffect(() => {
    if (staticOnly) {
      setSimPlaying(false);
      setSimStep(3);
    }
  }, [staticOnly]);

  useEffect(() => {
    if (!simPlaying || staticOnly) return;
    const id = window.setInterval(() => setSimStep((s) => (s + 1) % 4), 1600);
    return () => window.clearInterval(id);
  }, [simPlaying, staticOnly]);

  if (kind === 'bsl-3d-tower') {
    return <BslSslScene staticOnly={staticOnly} />;
  }

  /* 1. Modular "5 Types of Liquidity" Study Card (@zaruww + @cashxUSD) */
  if (kind === 'bsl-comic-intro') {
    const types = [
      {
        num: '01',
        title: 'Swing Highs / Lows',
        tag: 'BSL / SSL',
        desc: 'Obvious peaks & troughs',
        color: '#0284C7',
        bg: '#E0F2FE',
        bars: [
          { o: 42, h: 30, l: 46, c: 32 },
          { o: 32, h: 12, l: 35, c: 18, accent: '#0284C7' },
          { o: 18, h: 16, l: 42, c: 38 },
          { o: 38, h: 32, l: 48, c: 44 },
        ],
        lineY: 12,
      },
      {
        num: '02',
        title: 'Equal Highs / Lows',
        tag: 'EQH / reH',
        desc: 'Stacked retail stops',
        color: '#0891B2',
        bg: '#ECFEFF',
        bars: [
          { o: 42, h: 14, l: 44, c: 20, accent: '#0891B2' },
          { o: 20, h: 18, l: 42, c: 38 },
          { o: 38, h: 14, l: 40, c: 22, accent: '#0891B2' },
          { o: 22, h: 20, l: 46, c: 42 },
        ],
        lineY: 14,
      },
      {
        num: '03',
        title: 'Prev. Day / Week',
        tag: 'PDH / PDL',
        desc: 'HTF macro magnets',
        color: '#059669',
        bg: '#ECFDF5',
        bars: [
          { o: 44, h: 12, l: 46, c: 16, accent: '#059669' },
          { o: 16, h: 14, l: 38, c: 34 },
          { o: 34, h: 28, l: 44, c: 30 },
          { o: 30, h: 6, l: 32, c: 20 },
        ],
        lineY: 12,
      },
      {
        num: '04',
        title: 'Session Extremes',
        tag: 'ASIA / LDN',
        desc: 'Killzone raid targets',
        color: '#D97706',
        bg: '#FEF3C7',
        bars: [
          { o: 36, h: 22, l: 42, c: 26 },
          { o: 26, h: 20, l: 38, c: 34 },
          { o: 34, h: 20, l: 40, c: 24 },
          { o: 24, h: 10, l: 46, c: 42, accent: '#D97706' },
        ],
        lineY: 20,
      },
      {
        num: '05',
        title: 'Internal Pools',
        tag: 'IRL / FVG',
        desc: 'Mid-range fuel',
        color: '#7C3AED',
        bg: '#F3E8FF',
        bars: [
          { o: 46, h: 36, l: 48, c: 38 },
          { o: 38, h: 18, l: 40, c: 20, accent: '#7C3AED' },
          { o: 20, h: 10, l: 24, c: 12 },
          { o: 12, h: 10, l: 30, c: 28 },
        ],
        lineY: 28,
      },
    ];

    return (
      <figure className="bsl-figure" data-bsl-figure="bsl-comic-intro">
        <div className="bsl-figure-head">
          <span className="bsl-head-title">
            <Layers size={16} aria-hidden="true" />
            <span>{t('Study Card: The 5 Types of Liquidity')}</span>
          </span>
          <span className="bsl-badge">{t('Reference Sheet')}</span>
        </div>

        <svg viewBox="0 0 760 295" className="bsl-svg" role="img" aria-label={t('Study Card: The 5 Types of Liquidity')}>
          <defs>
            <pattern id={`intro-grid-${uid}`} width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#F1F5F9" strokeWidth="1" />
            </pattern>
          </defs>
          <rect x="6" y="6" width="748" height="283" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          <rect x="14" y="14" width="732" height="267" rx="8" fill={`url(#intro-grid-${uid})`} />

          <text x="26" y="34" fontSize="9.5" fontWeight="800" letterSpacing="1.6" fill="#0284C7">
            {t('LIQUIDITY TAXONOMY · QUICK REFERENCE')}
          </text>
          <text x="26" y="53" fontSize="14" fontWeight="900" fill="#0F172A">
            {t('Where Stops Cluster — The 5 Pools Every Trader Maps First')}
          </text>

          {types.map((item, idx) => {
            const x = 22 + idx * 144;
            return (
              <g key={item.num}>
                <rect x={x} y="68" width="136" height="168" rx="8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.2" />
                <rect x={x + 8} y="76" width="24" height="16" rx="4" fill={item.bg} />
                <text x={x + 20} y="87.5" fontSize="9" fontWeight="800" textAnchor="middle" fill={item.color}>
                  {item.num}
                </text>
                <rect x={x + 68} y="76" width="60" height="16" rx="4" fill="#F1F5F9" />
                <text x={x + 98} y="87.5" fontSize="8.5" fontWeight="800" textAnchor="middle" fill="#334155">
                  {t(item.tag)}
                </text>

                {/* Mini 2D chart box */}
                <rect x={x + 10} y="100" width="116" height="66" rx="6" fill="#F8FAFC" stroke="#E2E8F0" />
                <line
                  x1={x + 16}
                  y1={106 + item.lineY}
                  x2={x + 120}
                  y2={106 + item.lineY}
                  stroke={item.color}
                  strokeWidth="1.3"
                  strokeDasharray="4 3"
                />
                <MiniCandles bars={item.bars} ox={x + 36} oy={106} step={20} width={8} />

                <text x={x + 10} y="186" fontSize="10.5" fontWeight="800" fill="#0F172A">
                  {t(item.title)}
                </text>
                <text x={x + 10} y="204" fontSize="9.5" fontWeight="600" fill="#64748B">
                  {t(item.desc)}
                </text>
                <text x={x + 10} y="224" fontSize="9" fontWeight="800" fill={item.color}>
                  {t('$$$ Pool')}
                </text>
              </g>
            );
          })}

          <rect x="22" y="246" width="716" height="28" rx="6" fill="#0F172A" />
          <text x="380" y="264" fontSize="10.5" fontWeight="700" textAnchor="middle" fill="#F8FAFC">
            {t("KEY IDEA: Price isn't wandering — it moves from one resting stop pool to the next.")}
          </text>
        </svg>
      </figure>
    );
  }

  /* 2. Candle-to-Order-Book Anatomy Bridge (@sixlots_ + @Ed_tradess) */
  if (kind === 'bsl-order-anatomy') {
    const isBsl = anatomySide === 'bsl';
    const bslBars = [
      { o: 124, h: 108, l: 130, c: 112 },
      { o: 112, h: 78, l: 116, c: 84 },
      { o: 84, h: 52, l: 88, c: 58, accent: '#0284C7' },
      { o: 58, h: 54, l: 96, c: 90 },
      { o: 90, h: 76, l: 102, c: 82 },
      { o: 82, h: 28, l: 86, c: 64, accent: '#0284C7' },
      { o: 64, h: 60, l: 110, c: 104 },
      { o: 104, h: 98, l: 142, c: 136 },
    ];
    const sslBars = [
      { o: 42, h: 36, l: 64, c: 58 },
      { o: 58, h: 54, l: 92, c: 88 },
      { o: 88, h: 82, l: 118, c: 110, accent: '#E11D48' },
      { o: 110, h: 78, l: 114, c: 84 },
      { o: 84, h: 76, l: 104, c: 98 },
      { o: 98, h: 92, l: 142, c: 106, accent: '#E11D48' },
      { o: 106, h: 64, l: 110, c: 68 },
      { o: 68, h: 36, l: 74, c: 42 },
    ];

    return (
      <figure className="bsl-figure" data-bsl-figure="bsl-order-anatomy">
        <div className="bsl-figure-head">
          <span className="bsl-head-title">
            <Layers size={16} aria-hidden="true" />
            <span>{t('Candle-to-Order-Book Anatomy: BSL vs. SSL')}</span>
          </span>
          <span className="bsl-badge">{t('Order Mechanics')}</span>
        </div>
        <div className="bsl-controls-row">
          <button type="button" className={`bsl-btn ${isBsl ? 'is-active' : ''}`} onClick={() => setAnatomySide('bsl')}>
            {t('BSL View (Buy-Stops)')}
          </button>
          <button type="button" className={`bsl-btn ${!isBsl ? 'is-active' : ''}`} onClick={() => setAnatomySide('ssl')}>
            {t('SSL View (Sell-Stops)')}
          </button>
        </div>

        <svg viewBox="0 0 760 250" className="bsl-svg" role="img" aria-label={t('Candle-to-Order-Book Anatomy: BSL vs. SSL')}>
          <rect x="6" y="6" width="748" height="238" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />

          {/* Left Pane: 2D Candle Sweep */}
          <rect x="20" y="20" width="356" height="210" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
          <text x="34" y="40" fontSize="10" fontWeight="800" fill={isBsl ? '#0284C7' : '#E11D48'}>
            {isBsl ? t('CHART VIEW · SWING HIGH SWEEP') : t('CHART VIEW · SWING LOW SWEEP')}
          </text>
          <line
            x1="32"
            y1={isBsl ? 104 : 168}
            x2="364"
            y2={isBsl ? 104 : 168}
            stroke={isBsl ? '#0284C7' : '#E11D48'}
            strokeWidth="1.6"
            strokeDasharray="5 4"
          />
          <MiniCandles bars={isBsl ? bslBars : sslBars} ox={64} oy={52} step={36} width={12} />

          {/* Dashed bridge arrow */}
          <line x1="376" y1="125" x2="404" y2="125" stroke="#64748B" strokeWidth="1.8" strokeDasharray="3 3" />
          <polygon points="404,120 414,125 404,130" fill="#64748B" />

          {/* Right Pane: Resting Order Stack */}
          <rect x="416" y="20" width="324" height="210" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
          <text x="432" y="40" fontSize="10" fontWeight="800" fill="#0F172A">
            {isBsl ? t('ORDER FLOW · WHO IS TRAPPED ABOVE?') : t('ORDER FLOW · WHO IS TRAPPED BELOW?')}
          </text>

          <rect x="432" y="56" width="292" height="50" rx="6" fill={isBsl ? '#E0F2FE' : '#FFE4E6'} stroke={isBsl ? '#7DD3FC' : '#FDA4AF'} />
          <text x="444" y="76" fontSize="10.5" fontWeight="800" fill={isBsl ? '#0369A1' : '#BE123C'}>
            {isBsl ? t('1. Short Stop-Losses = Buy-to-Cover') : t('1. Long Stop-Losses = Sell-to-Close')}
          </text>
          <text x="444" y="94" fontSize="9.5" fontWeight="600" fill="#334155">
            {isBsl ? t('Forced market buy orders triggered above highs') : t('Forced market sell orders triggered below lows')}
          </text>

          <rect x="432" y="116" width="292" height="50" rx="6" fill="#FFFFFF" stroke="#CBD5E1" />
          <text x="444" y="136" fontSize="10.5" fontWeight="800" fill="#0F172A">
            {isBsl ? t('2. Retail Breakout Buy-Stops') : t('2. Retail Breakdown Sell-Stops')}
          </text>
          <text x="444" y="154" fontSize="9.5" fontWeight="600" fill="#475569">
            {isBsl ? t('Chasers buying the breakout feed institutional shorts') : t('Chasers selling the breakdown feed institutional longs')}
          </text>

          <rect x="432" y="176" width="292" height="40" rx="6" fill="#0F172A" />
          <text x="578" y="200" fontSize="10" fontWeight="700" textAnchor="middle" fill="#F8FAFC">
            {isBsl ? t('Buy Flow Cluster = Counter-Liquidity for Shorts') : t('Sell Flow Cluster = Counter-Liquidity for Longs')}
          </text>
        </svg>

        <figcaption className="bsl-caption">
          {isBsl ? t('BSL: Buy-to-Cover + Breakout Buy-Stops') : t('SSL: Sell-to-Close + Breakdown Sell-Stops')}
        </figcaption>
      </figure>
    );
  }

  /* 3. 4-Tier Liquidity Priority Ladder (@SureshFX3) */
  if (kind === 'bsl-tier-hierarchy') {
    const tiers = [
      { rank: '★★★', name: 'Tier 1 · Macro HTF', pools: 'PMH/PML & PWH/PWL', role: 'Primary Weekly Draw', w: 460, color: '#0284C7', bg: '#E0F2FE' },
      { rank: '★★★', name: 'Tier 2 · Daily / Session', pools: 'PDH/PDL, Asia & London H/L', role: 'Intraday Killzone Targets', w: 390, color: '#059669', bg: '#ECFDF5' },
      { rank: '★★', name: 'Tier 3 · Clean Clusters', pools: '15m–4H EQH / EQL / reH', role: 'High-Probability Sweeps', w: 310, color: '#D97706', bg: '#FEF3C7' },
      { rank: '★', name: 'Tier 4 · Micro Swings', pools: '1m–5m Internal Wicks', role: 'Low Priority · Filter Out', w: 210, color: '#64748B', bg: '#F1F5F9' },
    ];
    return (
      <figure className="bsl-figure" data-bsl-figure="bsl-tier-hierarchy">
        <div className="bsl-figure-head">
          <span className="bsl-head-title">
            <Crosshair size={16} aria-hidden="true" />
            <span>{t('Four-Tier Liquidity Pool Priority Ladder')}</span>
          </span>
          <span className="bsl-badge">{t('Filter Noise First')}</span>
        </div>
        <svg viewBox="0 0 760 235" className="bsl-svg" role="img" aria-label={t('Four-Tier Liquidity Pool Priority Ladder')}>
          <rect x="6" y="6" width="748" height="223" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          <text x="26" y="30" fontSize="9.5" fontWeight="800" letterSpacing="1.5" fill="#64748B">
            {t('POOL PRIORITY LADDER · START FROM TIER 1 & TIER 2')}
          </text>
          {tiers.map((tier, idx) => {
            const y = 46 + idx * 44;
            return (
              <g key={tier.name}>
                <rect x="24" y={y} width="712" height="36" rx="6" fill="#F8FAFC" stroke="#E2E8F0" />
                <rect x="30" y={y + 6} width={tier.w} height="24" rx="4" fill={tier.bg} stroke={tier.color} strokeWidth="1" />
                <text x="42" y={y + 22} fontSize="10" fontWeight="800" fill={tier.color}>
                  {`${tier.rank}  ${t(tier.name)}`}
                </text>
                <text x="210" y={y + 22} fontSize="10" fontWeight="700" fill="#0F172A">
                  {t(tier.pools)}
                </text>
                <text x="722" y={y + 22} fontSize="9.5" fontWeight="700" textAnchor="end" fill={tier.color}>
                  {t(tier.role)}
                </text>
              </g>
            );
          })}
        </svg>
      </figure>
    );
  }

  /* 4. 4-Panel Progressive Sequence Strip (@LumiTraders + @zaruww) */
  if (kind === 'bsl-sequence-sim') {
    const panels = [
      {
        title: '01. Pool Builds',
        note: 'Short stops stack above high',
        bars: [
          { o: 82, h: 66, l: 86, c: 70 },
          { o: 70, h: 40, l: 74, c: 46 },
          { o: 46, h: 42, l: 72, c: 66 },
          { o: 66, h: 52, l: 74, c: 56 },
        ],
      },
      {
        title: '02. Sweep Pierces',
        note: 'Wick clears buy-stops',
        bars: [
          { o: 82, h: 66, l: 86, c: 70 },
          { o: 70, h: 40, l: 74, c: 46 },
          { o: 46, h: 42, l: 72, c: 66 },
          { o: 66, h: 16, l: 70, c: 52, accent: '#0284C7' },
        ],
      },
      {
        title: '03. CISD / Shift',
        note: 'Displacement breaks inside',
        bars: [
          { o: 70, h: 40, l: 74, c: 46 },
          { o: 46, h: 16, l: 70, c: 52, accent: '#0284C7' },
          { o: 52, h: 48, l: 84, c: 80, accent: '#E11D48' },
          { o: 80, h: 74, l: 96, c: 92 },
        ],
      },
      {
        title: '04. Opposing DOL',
        note: 'Targets resting SSL below',
        bars: [
          { o: 46, h: 16, l: 70, c: 52 },
          { o: 52, h: 48, l: 84, c: 80 },
          { o: 80, h: 74, l: 102, c: 96 },
          { o: 96, h: 92, l: 112, c: 108, accent: '#10B981' },
        ],
      },
    ];

    return (
      <figure className="bsl-figure" data-bsl-figure="bsl-sequence-sim">
        <div className="bsl-figure-head">
          <span className="bsl-head-title">
            <Play size={16} aria-hidden="true" />
            <span>{t('4-Step Progressive Sequence: Sweep & Delivery')}</span>
          </span>
          <span className="bsl-badge">{`Step ${simStep + 1} / 4`}</span>
        </div>
        {!staticOnly && (
          <div className="bsl-controls-row">
            <button type="button" className="bsl-btn is-primary" onClick={() => setSimPlaying((p) => !p)}>
              {simPlaying ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{simPlaying ? t('Pause') : t('Auto-Play')}</span>
            </button>
            <button type="button" className="bsl-btn" onClick={() => setSimStep((s) => (s + 1) % 4)}>
              {t('Next Step')}
            </button>
            <button type="button" className="bsl-btn" onClick={() => { setSimPlaying(false); setSimStep(0); }}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
        <svg viewBox="0 0 760 225" className="bsl-svg" role="img" aria-label={t('4-Step Progressive Sequence: Sweep & Delivery')}>
          <rect x="6" y="6" width="748" height="213" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          {panels.map((p, idx) => {
            const x = 20 + idx * 182;
            const active = staticOnly || idx === simStep;
            const done = staticOnly || idx <= simStep;
            return (
              <g key={p.title} opacity={done ? 1 : 0.45}>
                <rect
                  x={x}
                  y="20"
                  width="172"
                  height="185"
                  rx="8"
                  fill={active ? '#F0F9FF' : '#F8FAFC'}
                  stroke={active ? '#0284C7' : '#E2E8F0'}
                  strokeWidth={active ? '1.8' : '1'}
                />
                <text x={x + 12} y="40" fontSize="10.5" fontWeight="800" fill={active ? '#0369A1' : '#0F172A'}>
                  {t(p.title)}
                </text>
                <line x1={x + 12} y1="84" x2={x + 160} y2="84" stroke="#0284C7" strokeWidth="1.3" strokeDasharray="4 3" />
                <MiniCandles bars={p.bars} ox={x + 40} oy={50} step={30} width={11} />
                <text x={x + 12} y="188" fontSize="9.5" fontWeight="600" fill="#475569">
                  {t(p.note)}
                </text>
              </g>
            );
          })}
        </svg>
      </figure>
    );
  }

  /* 5. Calculator (Preserved) */
  if (kind === 'bsl-calculator') {
    const res = evaluateBslSslPlan({
      entryPrice,
      poolPrice,
      stopPrice,
      tickSize,
      accountRiskPct: 0.5,
    });
    return (
      <figure className="bsl-figure" data-bsl-figure="bsl-calculator">
        <div className="bsl-figure-head">
          <span className="bsl-head-title">
            <Calculator size={16} aria-hidden="true" />
            <span>{t('BSL / SSL Target Distance & Risk Calculator')}</span>
          </span>
          <span className="bsl-badge">{t(res.bias)}</span>
        </div>
        <div className="bsl-calc-grid">
          <label className="bsl-field">
            <span>{t('Entry Price')}</span>
            <input type="number" step="0.25" value={entryPrice} onChange={(e) => setEntryPrice(Number(e.target.value) || 0)} />
          </label>
          <label className="bsl-field">
            <span>{t('Target Pool Price')}</span>
            <input type="number" step="0.25" value={poolPrice} onChange={(e) => setPoolPrice(Number(e.target.value) || 0)} />
          </label>
          <label className="bsl-field">
            <span>{t('Stop Invalidation')}</span>
            <input type="number" step="0.25" value={stopPrice} onChange={(e) => setStopPrice(Number(e.target.value) || 0)} />
          </label>
          <label className="bsl-field">
            <span>{t('Tick Size')}</span>
            <input type="number" step="0.01" min={0.0001} value={tickSize} onChange={(e) => setTickSize(Math.max(0.0001, Number(e.target.value) || 0.25))} />
          </label>
        </div>
        <div className="bsl-metrics-row">
          <div className="bsl-metric">
            <div className="bsl-metric-label">{t('Direction')}</div>
            <div className="bsl-metric-val">{t(res.bias)}</div>
          </div>
          <div className="bsl-metric">
            <div className="bsl-metric-label">{t('Target Distance')}</div>
            <div className="bsl-metric-val">{`${res.distanceTicks} ticks`}</div>
          </div>
          <div className="bsl-metric">
            <div className="bsl-metric-label">{t('Planned Risk')}</div>
            <div className="bsl-metric-val">{`${res.riskTicks} ticks (${res.rewardToRisk}R)`}</div>
          </div>
        </div>
        <figcaption className="bsl-caption">{res.guidance}</figcaption>
      </figure>
    );
  }

  /* 6. Side-by-Side "Same Level · Two Outcomes" Contrast (@cashxUSD + @justknowprinter) */
  if (kind === 'bsl-sweep-vs-accept') {
    const rejectBars = [
      { o: 120, h: 98, l: 124, c: 102 },
      { o: 102, h: 72, l: 106, c: 76 },
      { o: 76, h: 30, l: 82, c: 68, accent: '#E11D48' },
      { o: 68, h: 64, l: 112, c: 106 },
      { o: 106, h: 100, l: 136, c: 130 },
    ];
    const acceptBars = [
      { o: 126, h: 102, l: 130, c: 106 },
      { o: 106, h: 80, l: 110, c: 84 },
      { o: 84, h: 42, l: 88, c: 46, accent: '#10B981' },
      { o: 46, h: 34, l: 60, c: 38 },
      { o: 38, h: 20, l: 42, c: 24, accent: '#10B981' },
    ];
    return (
      <figure className="bsl-figure" data-bsl-figure="bsl-sweep-vs-accept">
        <div className="bsl-figure-head">
          <span className="bsl-head-title">
            <GitCompare size={16} aria-hidden="true" />
            <span>{t('Same BSL Level · Two Completely Different Outcomes')}</span>
          </span>
        </div>
        <div className="bsl-controls-row">
          <button type="button" className={`bsl-btn ${compareMode === 'reject' ? 'is-active' : ''}`} onClick={() => setCompareMode('reject')}>
            {t('Highlight Sweep Rejection')}
          </button>
          <button type="button" className={`bsl-btn ${compareMode === 'accept' ? 'is-active' : ''}`} onClick={() => setCompareMode('accept')}>
            {t('Highlight Breakout Acceptance')}
          </button>
        </div>
        <svg viewBox="0 0 760 245" className="bsl-svg" role="img" aria-label={t('Same BSL Level · Two Completely Different Outcomes')}>
          <rect x="6" y="6" width="748" height="233" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />

          {/* Left: Rejection */}
          <rect
            x="20"
            y="20"
            width="350"
            height="205"
            rx="10"
            fill={compareMode === 'reject' ? '#FFF1F2' : '#F8FAFC'}
            stroke={compareMode === 'reject' ? '#E11D48' : '#CBD5E1'}
            strokeWidth={compareMode === 'reject' ? '1.8' : '1'}
          />
          <rect x="34" y="32" width="144" height="20" rx="5" fill="#E11D48" />
          <text x="106" y="45.5" fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
            {t('OUTCOME A · WICK SWEEP')}
          </text>
          <line x1="34" y1="106" x2="354" y2="106" stroke="#0284C7" strokeWidth="1.6" strokeDasharray="5 4" />
          <MiniCandles bars={rejectBars} ox={78} oy={48} step={48} width={15} />
          <text x="34" y="210" fontSize="10" fontWeight="700" fill="#9F1239">
            {t('Wick pierces BSL, body closes back inside -> Reversal')}
          </text>

          {/* Right: Acceptance */}
          <rect
            x="390"
            y="20"
            width="350"
            height="205"
            rx="10"
            fill={compareMode === 'accept' ? '#ECFDF5' : '#F8FAFC'}
            stroke={compareMode === 'accept' ? '#10B981' : '#CBD5E1'}
            strokeWidth={compareMode === 'accept' ? '1.8' : '1'}
          />
          <rect x="404" y="32" width="154" height="20" rx="5" fill="#10B981" />
          <text x="481" y="45.5" fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
            {t('OUTCOME B · BODY HOLD')}
          </text>
          <line x1="404" y1="106" x2="724" y2="106" stroke="#0284C7" strokeWidth="1.6" strokeDasharray="5 4" />
          <MiniCandles bars={acceptBars} ox={448} oy={48} step={48} width={15} />
          <text x="404" y="210" fontSize="10" fontWeight="700" fill="#065F46">
            {t('Full body closes & holds above BSL -> Continuation')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 7. 24-Hour NY-Time Session Liquidity Ribbon (@Drevaxtrades + @SureshFX3) */
  if (kind === 'bsl-session-cycle') {
    const waveBars = [
      { o: 120, h: 102, l: 128, c: 106 },
      { o: 106, h: 98, l: 124, c: 118 },
      { o: 118, h: 100, l: 126, c: 104 },
      { o: 104, h: 98, l: 124, c: 120 },
      { o: 120, h: 116, l: 148, c: 124, accent: '#D97706' },
      { o: 124, h: 92, l: 128, c: 98 },
      { o: 98, h: 86, l: 108, c: 100 },
      { o: 100, h: 72, l: 104, c: 76, accent: '#10B981' },
      { o: 76, h: 52, l: 82, c: 58, accent: '#10B981' },
      { o: 58, h: 48, l: 74, c: 64 },
    ];
    return (
      <figure className="bsl-figure" data-bsl-figure="bsl-session-cycle">
        <div className="bsl-figure-head">
          <span className="bsl-head-title">
            <Clock size={16} aria-hidden="true" />
            <span>{t('24-Hour NY-Time (ET) Session Liquidity Ribbon')}</span>
          </span>
          <span className="bsl-badge">{t('Time Before Price')}</span>
        </div>
        <svg viewBox="0 0 760 245" className="bsl-svg" role="img" aria-label={t('24-Hour NY-Time (ET) Session Liquidity Ribbon')}>
          <rect x="6" y="6" width="748" height="233" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />

          {/* 3 Session Bands */}
          <rect x="24" y="24" width="234" height="176" rx="6" fill="#E0F2FE" fillOpacity="0.45" stroke="#BAE6FD" />
          <text x="34" y="42" fontSize="10" fontWeight="800" fill="#0369A1">
            {t('20:00–00:00 ET · ASIA RANGE')}
          </text>
          <text x="34" y="190" fontSize="9.5" fontWeight="600" fill="#0369A1">
            {t('Builds Asia High (BSL) & Low (SSL)')}
          </text>

          <rect x="266" y="24" width="222" height="176" rx="6" fill="#FEF3C7" fillOpacity="0.45" stroke="#FDE68A" />
          <text x="276" y="42" fontSize="10" fontWeight="800" fill="#B45309">
            {t('02:00–05:00 ET · LONDON RAID')}
          </text>
          <text x="276" y="190" fontSize="9.5" fontWeight="600" fill="#B45309">
            {t('Judas swing sweeps Asia Low')}
          </text>

          <rect x="496" y="24" width="240" height="176" rx="6" fill="#ECFDF5" fillOpacity="0.55" stroke="#A7F3D0" />
          <text x="506" y="42" fontSize="10" fontWeight="800" fill="#047857">
            {t('08:30–11:00 ET · NY AM DRAW')}
          </text>
          <text x="506" y="190" fontSize="9.5" fontWeight="600" fill="#047857">
            {t('Expands toward opposing Asia High')}
          </text>

          {/* Asia High & Low dashed markers */}
          <line x1="28" y1="98" x2="732" y2="98" stroke="#0284C7" strokeWidth="1.2" strokeDasharray="4 4" />
          <line x1="28" y1="148" x2="480" y2="148" stroke="#E11D48" strokeWidth="1.2" strokeDasharray="4 4" />

          {/* Midnight & 09:30 NY Open vertical anchors */}
          <line x1="262" y1="24" x2="262" y2="200" stroke="#64748B" strokeWidth="1.2" strokeDasharray="3 3" />
          <line x1="492" y1="24" x2="492" y2="200" stroke="#0F172A" strokeWidth="1.4" strokeDasharray="3 3" />

          <MiniCandles bars={waveBars} ox={64} oy={48} step={70} width={16} />

          <text x="262" y="220" fontSize="9" fontWeight="800" textAnchor="middle" fill="#475569">
            {t('00:00 Midnight Open')}
          </text>
          <text x="492" y="220" fontSize="9" fontWeight="800" textAnchor="middle" fill="#0F172A">
            {t('08:30 / 09:30 NY Open')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 8. Session Case Study with Inset Theoretical Wireframe (@ICT_GIRL_ + @Ed_tradess) */
  if (kind === 'bsl-blueprints') {
    const isNq = blueprint === 'nq';
    const bars = isNq
      ? [
          { o: 174, h: 148, l: 180, c: 154 },
          { o: 154, h: 124, l: 158, c: 130 },
          { o: 130, h: 98, l: 134, c: 106 },
          { o: 106, h: 52, l: 110, c: 88, accent: '#0284C7' },
          { o: 88, h: 84, l: 134, c: 128 },
          { o: 128, h: 104, l: 132, c: 110 },
          { o: 110, h: 106, l: 158, c: 152 },
          { o: 152, h: 146, l: 192, c: 186 },
          { o: 186, h: 180, l: 224, c: 218 },
        ]
      : [
          { o: 82, h: 76, l: 108, c: 102 },
          { o: 102, h: 96, l: 134, c: 128 },
          { o: 128, h: 122, l: 164, c: 156 },
          { o: 156, h: 148, l: 204, c: 168, accent: '#E11D48' },
          { o: 168, h: 122, l: 172, c: 128 },
          { o: 128, h: 124, l: 148, c: 142 },
          { o: 142, h: 96, l: 146, c: 102 },
          { o: 102, h: 68, l: 106, c: 74 },
          { o: 74, h: 44, l: 78, c: 50 },
        ];

    return (
      <figure className="bsl-figure" data-bsl-figure="bsl-blueprints">
        <div className="bsl-figure-head">
          <span className="bsl-head-title">
            <BookOpen size={16} aria-hidden="true" />
            <span>{t('Session Case Study: NQ vs. EUR/USD (With Inset Model)')}</span>
          </span>
        </div>
        <div className="bsl-controls-row">
          <button type="button" className={`bsl-btn ${isNq ? 'is-active' : ''}`} onClick={() => setBlueprint('nq')}>
            {t('NQ 1m · 09:45 ET PDH Raid')}
          </button>
          <button type="button" className={`bsl-btn ${!isNq ? 'is-active' : ''}`} onClick={() => setBlueprint('eur')}>
            {t('EUR/USD 5m · 03:15 ET Asia Low')}
          </button>
        </div>

        <svg viewBox="0 0 760 285" className="bsl-svg" role="img" aria-label={t('Session Case Study: NQ vs. EUR/USD (With Inset Model)')}>
          <rect x="6" y="6" width="748" height="273" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />

          {/* Inset Theoretical Wireframe in Top-Left Chart Sky (@ICT_GIRL_ style) */}
          <rect x="22" y="20" width="168" height="92" rx="8" fill="#F8FAFC" stroke="#CBD5E1" strokeDasharray="3 2" />
          <text x="32" y="36" fontSize="8.5" fontWeight="800" fill="#64748B">
            {t('THEORY INSET')}
          </text>
          <line x1="32" y1={isNq ? 54 : 88} x2="176" y2={isNq ? 54 : 88} stroke={isNq ? '#0284C7' : '#E11D48'} strokeWidth="1.3" strokeDasharray="3 3" />
          <polyline
            points={isNq ? '36,96 76,60 98,44 124,78 144,64 174,102' : '36,48 76,82 98,98 124,64 144,76 174,42'}
            fill="none"
            stroke="#0F172A"
            strokeWidth="2"
          />

          {/* Main Live-Style Session Chart */}
          <line x1="210" y1={isNq ? 96 : 196} x2="736" y2={isNq ? 96 : 196} stroke={isNq ? '#0284C7' : '#E11D48'} strokeWidth="1.6" strokeDasharray="6 4" />
          <text x="730" y={isNq ? 88 : 210} fontSize="10" fontWeight="800" textAnchor="end" fill={isNq ? '#0369A1' : '#BE123C'}>
            {isNq ? t('PDH (BSL) · Swept 09:45 ET') : t('Asia Low (SSL) · Swept 03:15 ET')}
          </text>

          {/* Pastel FVG zone */}
          <rect
            x="456"
            y={isNq ? 124 : 144}
            width="230"
            height="20"
            rx="3"
            fill="#FDE68A"
            fillOpacity="0.45"
            stroke="#F59E0B"
            strokeWidth="1"
          />
          <text x="680" y={isNq ? 137 : 157} fontSize="8.8" fontWeight="800" textAnchor="end" fill="#92400E">
            {t('Displacement FVG')}
          </text>

          <MiniCandles bars={bars} ox={244} oy={26} step={56} width={16} />

          {/* Numbered badges 1-3 */}
          <circle cx="412" cy={isNq ? 78 : 230} r="9" fill="#0F172A" />
          <text x="412" y={(isNq ? 78 : 230) + 3.5} fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
            1
          </text>
          <circle cx="524" cy={isNq ? 136 : 168} r="9" fill="#0F172A" />
          <text x="524" y={(isNq ? 136 : 168) + 3.5} fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
            2
          </text>
          <circle cx="692" cy={isNq ? 244 : 76} r="9" fill="#10B981" />
          <text x="692" y={(isNq ? 244 : 76) + 3.5} fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
            3
          </text>
        </svg>
      </figure>
    );
  }

  /* 9. "3 Liquidity Traps" + "When NOT to Trade" Card (@justknowprinter + @petar_trades) */
  if (kind === 'bsl-mistakes-comic') {
    const traps = [
      {
        title: '1. Marking Every 1m Wick',
        trap: 'Chart turns into noisy horizontal lines.',
        fix: 'Mark PDH/PDL, Asia/London H-L & 1H–4H EQH/EQL.',
      },
      {
        title: '2. Auto-Fading Full Bodies',
        trap: 'Shorting into clean displacement acceptance.',
        fix: 'Require wick rejection or CISD back inside.',
      },
      {
        title: '3. Flipping Stop Order Side',
        trap: 'Treating short stops as sell orders.',
        fix: 'Short stops = Buy-to-Cover (BSL). Long stops = SSL.',
      },
    ];
    return (
      <figure className="bsl-figure" data-bsl-figure="bsl-mistakes-comic">
        <div className="bsl-figure-head">
          <span className="bsl-head-title">
            <AlertTriangle size={16} aria-hidden="true" />
            <span>{t('3 Liquidity Traps & When NOT to Trade')}</span>
          </span>
          <span className="bsl-badge">{t('Trap Filter')}</span>
        </div>
        <svg viewBox="0 0 760 235" className="bsl-svg" role="img" aria-label={t('3 Liquidity Traps & When NOT to Trade')}>
          <defs>
            <pattern id={`warn-hatch-${uid}`} width="10" height="10" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="10" stroke="#E11D48" strokeWidth="1.8" strokeOpacity="0.14" />
            </pattern>
          </defs>
          <rect x="6" y="6" width="748" height="223" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />

          {traps.map((item, idx) => {
            const x = 20 + idx * 244;
            return (
              <g key={item.title}>
                <rect x={x} y="20" width="232" height="148" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
                <text x={x + 12} y="42" fontSize="11" fontWeight="800" fill="#0F172A">
                  {t(item.title)}
                </text>
                <rect x={x + 12} y="54" width="208" height="44" rx="5" fill="#FFF1F2" stroke="#FDA4AF" />
                <text x={x + 20} y="70" fontSize="9" fontWeight="800" fill="#BE123C">
                  {t('✗ TRAP')}
                </text>
                <text x={x + 20} y="86" fontSize="9.5" fontWeight="600" fill="#881337">
                  {t(item.trap)}
                </text>
                <rect x={x + 12} y="106" width="208" height="48" rx="5" fill="#ECFDF5" stroke="#A7F3D0" />
                <text x={x + 20} y="122" fontSize="9" fontWeight="800" fill="#047857">
                  {t('✓ FIX')}
                </text>
                <text x={x + 20} y="138" fontSize="9.5" fontWeight="600" fill="#065F46">
                  {t(item.fix.slice(0, 34))}
                </text>
                {item.fix.length > 34 && (
                  <text x={x + 20} y="150" fontSize="9.5" fontWeight="600" fill="#065F46">
                    {t(item.fix.slice(34))}
                  </text>
                )}
              </g>
            );
          })}

          <rect x="20" y="180" width="720" height="34" rx="6" fill={`url(#warn-hatch-${uid})`} stroke="#E11D48" strokeWidth="1.2" />
          <text x="380" y="201" fontSize="10" fontWeight="800" textAnchor="middle" fill="#9F1239">
            {t('WHEN NOT TO TRADE: Sit out if a full candle body accepts beyond the pool or after a >2x ADR expansion day.')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 10. Pre-Session Checklist Meter */
  const passed = checked.filter(Boolean).length;
  const pct = Math.round((passed / checklistGates.length) * 100);
  return (
    <figure className="bsl-figure" data-bsl-figure="bsl-checklist-meter">
      <div className="bsl-figure-head">
        <span className="bsl-head-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('Pre-Replay BSL / SSL 6-Gate Checklist')}</span>
        </span>
        <span className="bsl-badge">{`${passed} / ${checklistGates.length} (${pct}%)`}</span>
      </div>
      <div className="bsl-checklist">
        {checklistGates.map((gate, i) => (
          <label key={gate} className="bsl-check-item">
            <input
              type="checkbox"
              checked={checked[i]}
              onChange={() => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)))}
            />
            <CheckCircle2 size={15} aria-hidden="true" />
            <span>{t(gate)}</span>
          </label>
        ))}
      </div>
      <div className="bsl-meter-track" aria-hidden="true">
        <div className="bsl-meter-fill" style={{ width: `${pct}%` }} />
      </div>
      <figcaption className="bsl-caption">
        {t('Verify every gate before logging a BSL or SSL study in replay.')}
      </figcaption>
    </figure>
  );
}
