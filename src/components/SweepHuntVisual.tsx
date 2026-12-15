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
import { evaluateSweepExcursion } from '../utils/sweepHuntMath';
import { SweepHuntScene } from './SweepHuntScene';

export type SweepHuntVisualKind =
  | 'sh-comic-intro'
  | 'sh-evidence-matrix'
  | 'sh-3d-engine'
  | 'sh-cascade-slippage'
  | 'sh-sequence-sim'
  | 'sh-calculator'
  | 'sh-sweep-vs-news'
  | 'sh-session-windows'
  | 'sh-blueprints'
  | 'sh-mistakes-comic'
  | 'sh-checklist-meter';

const checklistGates = [
  'Mark the exact reference swing high/low prior to the sweep',
  'Measure wick excursion in ticks/pips beyond the reference level',
  'Verify candle-body close back inside (not acceptance beyond)',
  'Check economic calendar for CPI/NFP/FOMC spread-widening events',
  'Add a realistic stop-market slippage buffer in replay logs',
  'Separate observable price action from unverified intent claims',
];

function MonoCandles({
  bars,
  ox,
  oy,
  step = 20,
  width = 9,
  accentColor = '#FFFFFF',
  dark = true,
}: {
  bars: { o: number; h: number; l: number; c: number; glow?: boolean }[];
  ox: number;
  oy: number;
  step?: number;
  width?: number;
  accentColor?: string;
  dark?: boolean;
}) {
  return (
    <g>
      {bars.map((b, i) => {
        const x = ox + i * step;
        const bull = b.c < b.o;
        const top = oy + Math.min(b.o, b.c);
        const bodyH = Math.max(4, Math.abs(b.c - b.o));
        const fill = b.glow ? accentColor : dark ? (bull ? '#F4F4F5' : '#52525B') : bull ? '#10B981' : '#1E293B';
        const stroke = b.glow ? accentColor : dark ? (bull ? '#E4E4E7' : '#71717A') : bull ? '#047857' : '#0F172A';
        return (
          <g key={i}>
            <line x1={x} y1={oy + b.h} x2={x} y2={oy + b.l} stroke={stroke} strokeWidth={b.glow ? '1.8' : '1.4'} />
            <rect x={x - width / 2} y={top} width={width} height={bodyH} rx="1.2" fill={fill} stroke={stroke} strokeWidth="0.9" />
          </g>
        );
      })}
    </g>
  );
}

export function SweepHuntVisual({
  kind,
  staticOnly = false,
}: {
  kind: SweepHuntVisualKind;
  staticOnly?: boolean;
}) {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [matrixTab, setMatrixTab] = useState<'shows' | 'hides'>('shows');
  const [simStep, setSimStep] = useState(staticOnly ? 3 : 0);
  const [simPlaying, setSimPlaying] = useState(false);

  const [referenceLevel, setReferenceLevel] = useState(5950);
  const [wickExtreme, setWickExtreme] = useState(5946.5);
  const [candleClose, setCandleClose] = useState(5952);
  const [tickSize, setTickSize] = useState(0.25);
  const [slippageTicks, setSlippageTicks] = useState(4);

  const [newsTab, setNewsTab] = useState<'clean' | 'news'>('clean');
  const [blueprint, setBlueprint] = useState<'es' | 'cpi'>('es');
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

  if (kind === 'sh-3d-engine') {
    return <SweepHuntScene staticOnly={staticOnly} />;
  }

  /* 1. Study Card: Sweep vs. Stop Hunt — What Price Actually Proves */
  if (kind === 'sh-comic-intro') {
    const cards = [
      {
        num: '01',
        tag: 'OBSERVABLE',
        title: '1-Tick Wick Sweep',
        desc1: 'Price pierces the high or low',
        desc2: 'and snaps right back inside.',
        accent: '#10B981',
        bars: [
          { o: 60, h: 42, l: 64, c: 46 },
          { o: 46, h: 24, l: 48, c: 28 },
          { o: 28, h: 8, l: 34, c: 30, glow: true },
          { o: 30, h: 26, l: 58, c: 52 },
        ],
        lineY: 24,
      },
      {
        num: '02',
        tag: 'CONFIRMATION',
        title: 'Body Close Reclaim',
        desc1: 'Closing back inside proves',
        desc2: 'trapped breakout order flow.',
        accent: '#0284C7',
        bars: [
          { o: 44, h: 24, l: 48, c: 28 },
          { o: 28, h: 10, l: 34, c: 32, glow: true },
          { o: 32, h: 28, l: 56, c: 50 },
          { o: 50, h: 46, l: 68, c: 64 },
        ],
        lineY: 24,
      },
      {
        num: '03',
        tag: 'UNOBSERVABLE',
        title: 'Who Triggered the Move?',
        desc1: 'Candles show price & close—',
        desc2: 'never secret participant intent.',
        accent: '#E11D48',
        bars: [
          { o: 52, h: 32, l: 56, c: 36 },
          { o: 36, h: 16, l: 40, c: 20 },
          { o: 20, h: 18, l: 64, c: 58, glow: true },
          { o: 58, h: 28, l: 62, c: 32 },
        ],
        lineY: 20,
      },
    ];

    return (
      <figure className="sh-figure" data-sh-figure="sh-comic-intro">
        <div className="sh-figure-head">
          <span className="sh-head-title">
            <Layers size={16} aria-hidden="true" />
            <span>{t('Study Card: Sweep Mechanics vs. Stop-Hunt Myths')}</span>
          </span>
          <span className="sh-badge">{t('Observable Facts')}</span>
        </div>
        <svg viewBox="0 0 760 285" className="sh-svg" role="img" aria-label={t('Study Card: Sweep Mechanics vs. Stop-Hunt Myths')}>
          <rect x="6" y="6" width="748" height="273" rx="12" fill="#09090B" stroke="#27272A" strokeWidth="1.2" />
          <text x="24" y="32" fontSize="9.5" fontWeight="800" letterSpacing="1.6" fill="#A1A1AA">
            {t('SWEEP ANATOMY · BODIES VS. WICKS')}
          </text>
          <text x="24" y="50" fontSize="14" fontWeight="900" fill="#FFFFFF">
            {t('Trade What the Candle Close Proves — Not Conspiracy Stories')}
          </text>

          {cards.map((c, idx) => {
            const x = 22 + idx * 244;
            return (
              <g key={c.num}>
                <rect x={x} y="64" width="232" height="172" rx="8" fill="#111113" stroke="#27272A" />
                <rect x={x + 12} y="74" width="26" height="16" rx="4" fill="#27272A" />
                <text x={x + 25} y="85.5" fontSize="9" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
                  {c.num}
                </text>
                <rect x={x + 114} y="74" width="106" height="16" rx="4" fill="#18181B" stroke="#3F3F46" />
                <text x={x + 167} y="85.5" fontSize="8.5" fontWeight="800" textAnchor="middle" fill={c.accent}>
                  {t(c.tag)}
                </text>

                <rect x={x + 12} y="98" width="208" height="76" rx="6" fill="#18181B" stroke="#27272A" />
                <line x1={x + 20} y1={98 + c.lineY} x2={x + 212} y2={98 + c.lineY} stroke="#71717A" strokeWidth="1.3" strokeDasharray="4 3" />
                <MonoCandles bars={c.bars} ox={x + 62} oy={100} step={36} width={12} accentColor={c.accent} dark />

                <text x={x + 12} y="194" fontSize="11" fontWeight="800" fill="#FFFFFF">
                  {t(c.title)}
                </text>
                <text x={x + 12} y="212" fontSize="9.5" fontWeight="500" fill="#A1A1AA">
                  {t(c.desc1)}
                </text>
                <text x={x + 12} y="226" fontSize="9.5" fontWeight="500" fill="#A1A1AA">
                  {t(c.desc2)}
                </text>
              </g>
            );
          })}

          <rect x="22" y="246" width="716" height="24" rx="6" fill="#18181B" stroke="#3F3F46" />
          <text x="380" y="261.5" fontSize="10" fontWeight="700" textAnchor="middle" fill="#F4F4F5">
            {t('RULE: Wicks show liquidity probes; candle bodies show whether price accepted or rejected.')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 2. Observable vs Unobservable Evidence Matrix */
  if (kind === 'sh-evidence-matrix') {
    const isShows = matrixTab === 'shows';
    return (
      <figure className="sh-figure" data-sh-figure="sh-evidence-matrix">
        <div className="sh-figure-head">
          <span className="sh-head-title">
            <Crosshair size={16} aria-hidden="true" />
            <span>{t('Evidence Matrix: What the Chart Shows vs. Hides')}</span>
          </span>
        </div>
        <div className="sh-controls-row">
          <button type="button" className={`sh-btn ${isShows ? 'is-active' : ''}`} onClick={() => setMatrixTab('shows')}>
            {t('What the Chart Shows')}
          </button>
          <button type="button" className={`sh-btn ${!isShows ? 'is-active' : ''}`} onClick={() => setMatrixTab('hides')}>
            {t('What the Chart Hides')}
          </button>
        </div>
        <svg viewBox="0 0 760 225" className="sh-svg" role="img" aria-label={t('Evidence Matrix: What the Chart Shows vs. Hides')}>
          <rect x="6" y="6" width="748" height="213" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />

          <rect
            x="22"
            y="20"
            width="348"
            height="185"
            rx="10"
            fill={isShows ? '#ECFDF5' : '#F8FAFC'}
            stroke={isShows ? '#10B981' : '#CBD5E1'}
            strokeWidth={isShows ? '1.8' : '1'}
          />
          <rect x="36" y="32" width="166" height="22" rx="5" fill="#10B981" />
          <text x="119" y="46.5" fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
            {t('✓ OBSERVABLE ON CHART')}
          </text>
          <text x="36" y="78" fontSize="10.5" fontWeight="700" fill="#065F46">
            {t('1. Exact swing high/low reference price')}
          </text>
          <text x="36" y="106" fontSize="10.5" fontWeight="700" fill="#065F46">
            {t('2. Wick excursion distance beyond pool')}
          </text>
          <text x="36" y="134" fontSize="10.5" fontWeight="700" fill="#065F46">
            {t('3. Candle-body close (inside vs. beyond)')}
          </text>
          <text x="36" y="162" fontSize="10.5" fontWeight="700" fill="#065F46">
            {t('4. Session & economic news timestamp')}
          </text>
          <text x="36" y="188" fontSize="9.5" fontWeight="600" fill="#047857">
            {t('Everything needed for mechanical trade rules.')}
          </text>

          <rect
            x="390"
            y="20"
            width="348"
            height="185"
            rx="10"
            fill={!isShows ? '#FFF1F2' : '#F8FAFC'}
            stroke={!isShows ? '#E11D48' : '#CBD5E1'}
            strokeWidth={!isShows ? '1.8' : '1'}
          />
          <rect x="404" y="32" width="176" height="22" rx="5" fill="#E11D48" />
          <text x="492" y="46.5" fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
            {t('✗ UNOBSERVABLE IN OHLC')}
          </text>
          <text x="404" y="78" fontSize="10.5" fontWeight="700" fill="#881337">
            {t('1. Exact number of resting stop contracts')}
          </text>
          <text x="404" y="106" fontSize="10.5" fontWeight="700" fill="#881337">
            {t('2. Whether one fund or many caused it')}
          </text>
          <text x="404" y="134" fontSize="10.5" fontWeight="700" fill="#881337">
            {t('3. Future direction without close confirm')}
          </text>
          <text x="404" y="162" fontSize="10.5" fontWeight="700" fill="#881337">
            {t('4. Hidden iceberg sizes in dark venues')}
          </text>
          <text x="404" y="188" fontSize="9.5" fontWeight="600" fill="#BE123C">
            {t('Never risk capital on unobservable guesses.')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 3. Stop-Cascade & Slippage Visual */
  if (kind === 'sh-cascade-slippage') {
    const bars = [
      { o: 128, h: 106, l: 132, c: 112 },
      { o: 112, h: 86, l: 116, c: 92 },
      { o: 92, h: 32, l: 96, c: 84, glow: true },
      { o: 84, h: 80, l: 128, c: 122 },
      { o: 122, h: 116, l: 148, c: 142 },
    ];
    return (
      <figure className="sh-figure" data-sh-figure="sh-cascade-slippage">
        <div className="sh-figure-head">
          <span className="sh-head-title">
            <Layers size={16} aria-hidden="true" />
            <span>{t('Stop-Cascade & Market Slippage Mechanics')}</span>
          </span>
          <span className="sh-badge">{t('Execution Reality')}</span>
        </div>
        <svg viewBox="0 0 760 230" className="sh-svg" role="img" aria-label={t('Stop-Cascade & Market Slippage Mechanics')}>
          <rect x="6" y="6" width="748" height="218" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />

          <rect x="20" y="20" width="356" height="190" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
          <text x="34" y="40" fontSize="10" fontWeight="800" fill="#BE123C">
            {t('STOP CLUSTER TRIGGERED -> RAPID WICK SPIKE')}
          </text>
          <line x1="34" y1="106" x2="364" y2="106" stroke="#0284C7" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x="358" y="100" fontSize="9" fontWeight="700" textAnchor="end" fill="#0369A1">
            {t('Stop Trigger Line')}
          </text>
          <MonoCandles bars={bars} ox={78} oy={36} step={56} width={16} accentColor="#E11D48" dark={false} />

          <rect x="394" y="20" width="346" height="190" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
          <text x="410" y="40" fontSize="10" fontWeight="800" fill="#0F172A">
            {t('WHY STOPS FILL WITH SLIPPAGE')}
          </text>

          <rect x="410" y="56" width="314" height="40" rx="6" fill="#E0F2FE" stroke="#7DD3FC" />
          <text x="422" y="73" fontSize="10" fontWeight="800" fill="#0369A1">
            {t('1. Trigger converts stop into Market Order')}
          </text>
          <text x="422" y="88" fontSize="9" fontWeight="600" fill="#334155">
            {t('Hundreds of stops fire simultaneously at market.')}
          </text>

          <rect x="410" y="104" width="314" height="40" rx="6" fill="#FFE4E6" stroke="#FDA4AF" />
          <text x="422" y="121" fontSize="10" fontWeight="800" fill="#BE123C">
            {t('2. Thin resting book forces worse fills')}
          </text>
          <text x="422" y="136" fontSize="9" fontWeight="600" fill="#881337">
            {t('Price leaps across ticks until opposing limits absorb.')}
          </text>

          <rect x="410" y="152" width="314" height="42" rx="6" fill="#0F172A" />
          <text x="567" y="177" fontSize="9.8" fontWeight="700" textAnchor="middle" fill="#F8FAFC">
            {t('Always add 2–4 ticks slippage buffer in replay')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 4. 4-Panel Progressive Sweep Verification Strip */
  if (kind === 'sh-sequence-sim') {
    const panels = [
      {
        title: '01. Pool Marked',
        note: 'Clean reference swing set',
        bars: [
          { o: 84, h: 64, l: 88, c: 68 },
          { o: 68, h: 40, l: 72, c: 46 },
          { o: 46, h: 42, l: 74, c: 68 },
        ],
      },
      {
        title: '02. Wick Raid',
        note: 'Excursion pierces stop line',
        bars: [
          { o: 68, h: 40, l: 72, c: 46 },
          { o: 46, h: 42, l: 70, c: 64 },
          { o: 64, h: 14, l: 68, c: 52, glow: true },
        ],
      },
      {
        title: '03. Body Reclaim',
        note: 'Candle closes back inside',
        bars: [
          { o: 64, h: 14, l: 68, c: 52, glow: true },
          { o: 52, h: 48, l: 78, c: 74 },
          { o: 74, h: 68, l: 92, c: 88 },
        ],
      },
      {
        title: '04. Shift & FVG',
        note: 'Displacement confirms entry',
        bars: [
          { o: 52, h: 48, l: 78, c: 74 },
          { o: 74, h: 68, l: 98, c: 92 },
          { o: 92, h: 86, l: 112, c: 106, glow: true },
        ],
      },
    ];
    return (
      <figure className="sh-figure" data-sh-figure="sh-sequence-sim">
        <div className="sh-figure-head">
          <span className="sh-head-title">
            <Play size={16} aria-hidden="true" />
            <span>{t('4-Step Sweep Verification Sequence')}</span>
          </span>
          <span className="sh-badge">{`Step ${simStep + 1} / 4`}</span>
        </div>
        {!staticOnly && (
          <div className="sh-controls-row">
            <button type="button" className="sh-btn is-primary" onClick={() => setSimPlaying((p) => !p)}>
              {simPlaying ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{simPlaying ? t('Pause') : t('Auto-Play')}</span>
            </button>
            <button type="button" className="sh-btn" onClick={() => setSimStep((s) => (s + 1) % 4)}>
              {t('Next Step')}
            </button>
            <button type="button" className="sh-btn" onClick={() => { setSimPlaying(false); setSimStep(0); }}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
        <svg viewBox="0 0 760 220" className="sh-svg" role="img" aria-label={t('4-Step Sweep Verification Sequence')}>
          <rect x="6" y="6" width="748" height="208" rx="12" fill="#09090B" stroke="#27272A" strokeWidth="1.2" />
          {panels.map((p, idx) => {
            const x = 20 + idx * 182;
            const active = staticOnly || idx === simStep;
            const done = staticOnly || idx <= simStep;
            return (
              <g key={p.title} opacity={done ? 1 : 0.42}>
                <rect
                  x={x}
                  y="20"
                  width="172"
                  height="180"
                  rx="8"
                  fill={active ? '#18181B' : '#111113'}
                  stroke={active ? '#FFFFFF' : '#27272A'}
                  strokeWidth={active ? '1.6' : '1'}
                />
                <text x={x + 12} y="40" fontSize="10.5" fontWeight="800" fill="#FFFFFF">
                  {t(p.title)}
                </text>
                <line x1={x + 12} y1="84" x2={x + 160} y2="84" stroke="#71717A" strokeWidth="1.3" strokeDasharray="4 3" />
                <MonoCandles bars={p.bars} ox={x + 48} oy={48} step={36} width={12} accentColor="#10B981" dark />
                <text x={x + 12} y="184" fontSize="9.5" fontWeight="600" fill="#A1A1AA">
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
  if (kind === 'sh-calculator') {
    const res = evaluateSweepExcursion({
      referenceLevel,
      wickExtreme,
      candleClose,
      tickSize,
      slippageTicks,
    });
    return (
      <figure className="sh-figure" data-sh-figure="sh-calculator">
        <div className="sh-figure-head">
          <span className="sh-head-title">
            <Calculator size={16} aria-hidden="true" />
            <span>{t('Wick Excursion & Slippage Buffer Calculator')}</span>
          </span>
          <span className="sh-badge">{t(res.classification)}</span>
        </div>
        <div className="sh-calc-grid">
          <label className="sh-field">
            <span>{t('Reference Level')}</span>
            <input type="number" step="0.25" value={referenceLevel} onChange={(e) => setReferenceLevel(Number(e.target.value) || 0)} />
          </label>
          <label className="sh-field">
            <span>{t('Wick Extreme')}</span>
            <input type="number" step="0.25" value={wickExtreme} onChange={(e) => setWickExtreme(Number(e.target.value) || 0)} />
          </label>
          <label className="sh-field">
            <span>{t('Candle Close')}</span>
            <input type="number" step="0.25" value={candleClose} onChange={(e) => setCandleClose(Number(e.target.value) || 0)} />
          </label>
          <label className="sh-field">
            <span>{t('Tick Size')}</span>
            <input type="number" step="0.01" min={0.0001} value={tickSize} onChange={(e) => setTickSize(Math.max(0.0001, Number(e.target.value) || 0.25))} />
          </label>
          <label className="sh-field">
            <span>{t('Planned Slippage (Ticks)')}</span>
            <input type="number" min={1} max={30} value={slippageTicks} onChange={(e) => setSlippageTicks(Math.max(1, Number(e.target.value) || 1))} />
          </label>
        </div>
        <div className="sh-metrics-row">
          <div className="sh-metric">
            <div className="sh-metric-label">{t('Classification')}</div>
            <div className="sh-metric-val">{t(res.classification)}</div>
          </div>
          <div className="sh-metric">
            <div className="sh-metric-label">{t('Excursion')}</div>
            <div className="sh-metric-val">{`${res.excursionTicks} ticks`}</div>
          </div>
          <div className="sh-metric">
            <div className="sh-metric-label">{t('Slippage Buffer')}</div>
            <div className="sh-metric-val">{`${res.slippageBufferTicks} ticks`}</div>
          </div>
        </div>
        <figcaption className="sh-caption">{res.guidance}</figcaption>
      </figure>
    );
  }

  /* 6. Side-by-Side Clean Killzone Sweep vs News Whipsaw */
  if (kind === 'sh-sweep-vs-news') {
    const cleanBars = [
      { o: 122, h: 98, l: 126, c: 102 },
      { o: 102, h: 72, l: 106, c: 76 },
      { o: 76, h: 30, l: 82, c: 68, glow: true },
      { o: 68, h: 64, l: 112, c: 106 },
      { o: 106, h: 100, l: 138, c: 132 },
    ];
    const newsBars = [
      { o: 96, h: 78, l: 112, c: 92 },
      { o: 92, h: 18, l: 146, c: 42, glow: true },
      { o: 42, h: 22, l: 148, c: 136, glow: true },
      { o: 136, h: 28, l: 144, c: 48, glow: true },
      { o: 48, h: 42, l: 128, c: 116 },
    ];
    return (
      <figure className="sh-figure" data-sh-figure="sh-sweep-vs-news">
        <div className="sh-figure-head">
          <span className="sh-head-title">
            <GitCompare size={16} aria-hidden="true" />
            <span>{t('Clean Killzone Sweep vs. CPI/NFP News Whipsaw')}</span>
          </span>
        </div>
        <div className="sh-controls-row">
          <button type="button" className={`sh-btn ${newsTab === 'clean' ? 'is-active' : ''}`} onClick={() => setNewsTab('clean')}>
            {t('Clean Sweep')}
          </button>
          <button type="button" className={`sh-btn ${newsTab === 'news' ? 'is-active' : ''}`} onClick={() => setNewsTab('news')}>
            {t('News Whipsaw')}
          </button>
        </div>
        <svg viewBox="0 0 760 240" className="sh-svg" role="img" aria-label={t('Clean Killzone Sweep vs. CPI/NFP News Whipsaw')}>
          <rect x="6" y="6" width="748" height="228" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />

          <rect
            x="20"
            y="20"
            width="350"
            height="200"
            rx="10"
            fill={newsTab === 'clean' ? '#ECFDF5' : '#F8FAFC'}
            stroke={newsTab === 'clean' ? '#10B981' : '#CBD5E1'}
            strokeWidth={newsTab === 'clean' ? '1.8' : '1'}
          />
          <rect x="34" y="32" width="152" height="20" rx="5" fill="#10B981" />
          <text x="110" y="45.5" fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
            {t('CLEAN KILLZONE SWEEP')}
          </text>
          <line x1="34" y1="104" x2="354" y2="104" stroke="#0284C7" strokeWidth="1.5" strokeDasharray="5 4" />
          <MonoCandles bars={cleanBars} ox={78} oy={48} step={48} width={15} accentColor="#10B981" dark={false} />
          <text x="34" y="206" fontSize="10" fontWeight="700" fill="#065F46">
            {t('One-sided raid + clean close inside -> Tradeable')}
          </text>

          <rect
            x="390"
            y="20"
            width="350"
            height="200"
            rx="10"
            fill={newsTab === 'news' ? '#FFF1F2' : '#F8FAFC'}
            stroke={newsTab === 'news' ? '#E11D48' : '#CBD5E1'}
            strokeWidth={newsTab === 'news' ? '1.8' : '1'}
          />
          <rect x="404" y="32" width="158" height="20" rx="5" fill="#E11D48" />
          <text x="483" y="45.5" fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
            {t('08:30 ET NEWS WHIPSAW')}
          </text>
          <line x1="404" y1="104" x2="724" y2="104" stroke="#71717A" strokeWidth="1.5" strokeDasharray="5 4" />
          <MonoCandles bars={newsBars} ox={448} oy={48} step={48} width={15} accentColor="#E11D48" dark={false} />
          <text x="404" y="206" fontSize="10" fontWeight="700" fill="#9F1239">
            {t('Two-sided spread spikes -> Sit on hands until calm')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 7. Killzone vs Red-Folder News Timeline */
  if (kind === 'sh-session-windows') {
    return (
      <figure className="sh-figure" data-sh-figure="sh-session-windows">
        <div className="sh-figure-head">
          <span className="sh-head-title">
            <Clock size={16} aria-hidden="true" />
            <span>{t('Killzone Timing vs. Red-Folder News Windows (ET)')}</span>
          </span>
        </div>
        <svg viewBox="0 0 760 205" className="sh-svg" role="img" aria-label={t('Killzone Timing vs. Red-Folder News Windows (ET)')}>
          <rect x="6" y="6" width="748" height="193" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />

          <rect x="24" y="26" width="224" height="152" rx="8" fill="#ECFDF5" stroke="#A7F3D0" />
          <text x="38" y="50" fontSize="10.5" fontWeight="800" fill="#047857">
            {t('02:00–05:00 ET · LONDON')}
          </text>
          <text x="38" y="76" fontSize="10" fontWeight="700" fill="#065F46">
            {t('Clean Asia High/Low Sweeps')}
          </text>
          <text x="38" y="96" fontSize="9.5" fontWeight="600" fill="#047857">
            {t('Normal spreads; clear wick rejections.')}
          </text>
          <rect x="38" y="138" width="90" height="22" rx="4" fill="#10B981" />
          <text x="83" y="152.5" fontSize="9" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
            {t('TRADEABLE')}
          </text>

          <rect x="268" y="26" width="224" height="152" rx="8" fill="#FFF1F2" stroke="#FDA4AF" />
          <text x="282" y="50" fontSize="10.5" fontWeight="800" fill="#BE123C">
            {t('08:30 ET · CPI / NFP RELEASE')}
          </text>
          <text x="282" y="76" fontSize="10" fontWeight="700" fill="#881337">
            {t('Spread Expansion & Slippage')}
          </text>
          <text x="282" y="96" fontSize="9.5" fontWeight="600" fill="#BE123C">
            {t('Wait 5–15 min for liquidity to settle.')}
          </text>
          <rect x="282" y="138" width="114" height="22" rx="4" fill="#E11D48" />
          <text x="339" y="152.5" fontSize="9" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
            {t('AVOID CHASING')}
          </text>

          <rect x="512" y="26" width="224" height="152" rx="8" fill="#EFF6FF" stroke="#BFDBFE" />
          <text x="526" y="50" fontSize="10.5" fontWeight="800" fill="#1D4ED8">
            {t('09:30–11:00 ET · NY AM OPEN')}
          </text>
          <text x="526" y="76" fontSize="10" fontWeight="700" fill="#1E3A8A">
            {t('Judas Swing + 10:00 Macro')}
          </text>
          <text x="526" y="96" fontSize="9.5" fontWeight="600" fill="#1D4ED8">
            {t('Deep liquidity & crisp MSS follow-through.')}
          </text>
          <rect x="526" y="138" width="100" height="22" rx="4" fill="#2563EB" />
          <text x="576" y="152.5" fontSize="9" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
            {t('PRIME WINDOW')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 8. Case Study with Inset Model */
  if (kind === 'sh-blueprints') {
    const isEs = blueprint === 'es';
    const bars = isEs
      ? [
          { o: 84, h: 78, l: 112, c: 106 },
          { o: 106, h: 100, l: 148, c: 142 },
          { o: 142, h: 136, l: 164, c: 158 },
          { o: 158, h: 152, l: 204, c: 162, glow: true },
          { o: 162, h: 118, l: 166, c: 124 },
          { o: 124, h: 88, l: 128, c: 94 },
          { o: 94, h: 58, l: 98, c: 64 },
        ]
      : [
          { o: 116, h: 98, l: 122, c: 104 },
          { o: 104, h: 32, l: 176, c: 48, glow: true },
          { o: 48, h: 42, l: 184, c: 172, glow: true },
          { o: 172, h: 46, l: 180, c: 62, glow: true },
          { o: 62, h: 56, l: 132, c: 124 },
          { o: 124, h: 96, l: 128, c: 102 },
          { o: 102, h: 98, l: 122, c: 116 },
        ];
    return (
      <figure className="sh-figure" data-sh-figure="sh-blueprints">
        <div className="sh-figure-head">
          <span className="sh-head-title">
            <BookOpen size={16} aria-hidden="true" />
            <span>{t('Case Study: Clean ES PDL Sweep vs. CPI News Spike')}</span>
          </span>
        </div>
        <div className="sh-controls-row">
          <button type="button" className={`sh-btn ${isEs ? 'is-active' : ''}`} onClick={() => setBlueprint('es')}>
            {t('ES 5m · Clean PDL Sweep')}
          </button>
          <button type="button" className={`sh-btn ${!isEs ? 'is-active' : ''}`} onClick={() => setBlueprint('cpi')}>
            {t('CPI 08:30 · Whipsaw No-Trade')}
          </button>
        </div>
        <svg viewBox="0 0 760 270" className="sh-svg" role="img" aria-label={t('Case Study: Clean ES PDL Sweep vs. CPI News Spike')}>
          <rect x="6" y="6" width="748" height="258" rx="12" fill="#09090B" stroke="#27272A" strokeWidth="1.2" />

          <rect x="22" y="22" width="168" height="92" rx="8" fill="#18181B" stroke="#3F3F46" strokeDasharray="3 2" />
          <text x="32" y="38" fontSize="8.5" fontWeight="800" fill="#A1A1AA">
            {isEs ? t('CLEAN SWEEP INSET') : t('NEWS RULE INSET')}
          </text>
          <polyline
            points={isEs ? '36,48 72,82 96,98 124,62 168,42' : '36,72 64,34 92,102 122,36 168,82'}
            fill="none"
            stroke={isEs ? '#10B981' : '#E11D48'}
            strokeWidth="2"
          />

          <rect x="204" y="22" width="534" height="226" rx="8" fill="#111113" stroke="#27272A" />
          <line x1="218" y1={isEs ? 192 : 128} x2="726" y2={isEs ? 192 : 128} stroke="#71717A" strokeWidth="1.4" strokeDasharray="5 4" />
          <text x="720" y={isEs ? 208 : 120} fontSize="9.5" fontWeight="800" textAnchor="end" fill="#D4D4D8">
            {isEs ? t('5950.00 PDL · Swept + Closed Inside') : t('08:30 CPI Release · Two-Sided Slippage')}
          </text>
          <MonoCandles bars={bars} ox={264} oy={26} step={68} width={16} accentColor={isEs ? '#10B981' : '#E11D48'} dark />
        </svg>
      </figure>
    );
  }

  /* 9. 3 Sweep Traps + When NOT to Trade */
  if (kind === 'sh-mistakes-comic') {
    const traps = [
      {
        title: '1. Entering Before Close',
        trap1: 'Buying or selling while the',
        trap2: 'sweep candle is still open.',
        fix1: 'Wait for the candle close',
        fix2: 'back inside the prior range.',
      },
      {
        title: '2. Zero Slippage Buffer',
        trap1: 'Assuming tight 1-tick stops',
        trap2: 'always fill at exact price.',
        fix1: 'Budget 2–4 ticks slippage',
        fix2: 'on red-folder news & opens.',
      },
      {
        title: '3. Trading News Whipsaws',
        trap1: 'Treating 08:30 CPI chaos as',
        trap2: 'a normal intraday sweep.',
        fix1: 'Let the initial spike settle;',
        fix2: 'trade post-news structure.',
      },
    ];
    return (
      <figure className="sh-figure" data-sh-figure="sh-mistakes-comic">
        <div className="sh-figure-head">
          <span className="sh-head-title">
            <AlertTriangle size={16} aria-hidden="true" />
            <span>{t('3 Sweep Traps & When NOT to Trade')}</span>
          </span>
        </div>
        <svg viewBox="0 0 760 235" className="sh-svg" role="img" aria-label={t('3 Sweep Traps & When NOT to Trade')}>
          <defs>
            <pattern id={`sh-hatch-${uid}`} width="10" height="10" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="10" stroke="#E11D48" strokeWidth="1.8" strokeOpacity="0.14" />
            </pattern>
          </defs>
          <rect x="6" y="6" width="748" height="223" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          {traps.map((item, idx) => {
            const x = 20 + idx * 244;
            return (
              <g key={item.title}>
                <rect x={x} y="20" width="232" height="148" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
                <text x={x + 12} y="42" fontSize="10.5" fontWeight="800" fill="#0F172A">
                  {t(item.title)}
                </text>
                <rect x={x + 12} y="54" width="208" height="44" rx="5" fill="#FFF1F2" stroke="#FDA4AF" />
                <text x={x + 20} y="70" fontSize="9" fontWeight="800" fill="#BE123C">
                  {t('✗ TRAP')}
                </text>
                <text x={x + 20} y="82" fontSize="8.8" fontWeight="600" fill="#881337">
                  {t(item.trap1)}
                </text>
                <text x={x + 20} y="93" fontSize="8.8" fontWeight="600" fill="#881337">
                  {t(item.trap2)}
                </text>
                <rect x={x + 12} y="106" width="208" height="48" rx="5" fill="#ECFDF5" stroke="#A7F3D0" />
                <text x={x + 20} y="121" fontSize="9" fontWeight="800" fill="#047857">
                  {t('✓ FIX')}
                </text>
                <text x={x + 20} y="135" fontSize="8.8" fontWeight="600" fill="#065F46">
                  {t(item.fix1)}
                </text>
                <text x={x + 20} y="147" fontSize="8.8" fontWeight="600" fill="#065F46">
                  {t(item.fix2)}
                </text>
              </g>
            );
          })}
          <rect x="20" y="180" width="720" height="34" rx="6" fill={`url(#sh-hatch-${uid})`} stroke="#E11D48" strokeWidth="1.2" />
          <text x="380" y="201" fontSize="10" fontWeight="800" textAnchor="middle" fill="#9F1239">
            {t('WHEN NOT TO TRADE: Never fade a level during 08:30 CPI/NFP spikes or when bodies close beyond the pool.')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 10. Checklist Meter (Preserved) */
  const passed = checked.filter(Boolean).length;
  const pct = Math.round((passed / checklistGates.length) * 100);
  return (
    <figure className="sh-figure" data-sh-figure="sh-checklist-meter">
      <div className="sh-figure-head">
        <span className="sh-head-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('Pre-Replay Sweep Verification 6-Gate Checklist')}</span>
        </span>
        <span className="sh-badge">{`${passed} / ${checklistGates.length} (${pct}%)`}</span>
      </div>
      <div className="sh-checklist">
        {checklistGates.map((gate, i) => (
          <label key={gate} className="sh-check-item">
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
      <div className="sh-meter-track" aria-hidden="true">
        <div className="sh-meter-fill" style={{ width: `${pct}%` }} />
      </div>
      <figcaption className="sh-caption">{t('Log wick excursion and close location before classifying any sweep.')}</figcaption>
    </figure>
  );
}
