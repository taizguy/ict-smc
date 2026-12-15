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
  TrendingUp,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateLiquidityCorridor } from '../utils/liquidityRunMath';
import { LiquidityRunScene } from './LiquidityRunScene';

export type LiquidityRunVisualKind =
  | 'lr-comic-intro'
  | 'lr-eqh-tolerance'
  | 'lr-3d-corridor'
  | 'lr-trendline-phantom'
  | 'lr-sequence-sim'
  | 'lr-calculator'
  | 'lr-sweep-vs-run'
  | 'lr-session-flow'
  | 'lr-blueprints'
  | 'lr-mistakes-comic'
  | 'lr-checklist-meter';

const checklistGates = [
  'Mark EQH/EQL or session high/low with predefined tick/pip tolerance',
  'Distinguish visual chart anchors from unknown resting order-book depth',
  'Count opposing swing barriers between current price and target pool',
  'Classify corridor as LRLR (clean FVG) or HRLR (cluttered overlap)',
  'Check candle-body closes at target (sweep-and-reclaim vs. acceptance)',
  'Cap combined exposure across any add-on entries before replay',
];

function BpCandles({
  bars,
  ox,
  oy,
  step = 20,
  width = 9,
  accentColor = '#5EEAD4',
}: {
  bars: { o: number; h: number; l: number; c: number; accent?: string }[];
  ox: number;
  oy: number;
  step?: number;
  width?: number;
  accentColor?: string;
}) {
  return (
    <g>
      {bars.map((b, i) => {
        const x = ox + i * step;
        const bull = b.c < b.o;
        const top = oy + Math.min(b.o, b.c);
        const bodyH = Math.max(4, Math.abs(b.c - b.o));
        const fill = b.accent ?? (bull ? accentColor : '#475569');
        const stroke = b.accent ?? (bull ? '#99F6E4' : '#94A3B8');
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

export function LiquidityRunVisual({
  kind,
  staticOnly = false,
}: {
  kind: LiquidityRunVisualKind;
  staticOnly?: boolean;
}) {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [poolMode, setPoolMode] = useState<'eqh' | 'eql' | 'session'>('eqh');
  const [phantomView, setPhantomView] = useState<'chart' | 'reality'>('chart');
  const [simStep, setSimStep] = useState(staticOnly ? 3 : 0);
  const [simPlaying, setSimPlaying] = useState(false);

  const [opposingSwings, setOpposingSwings] = useState(1);
  const [hasCleanFvg, setHasCleanFvg] = useState(true);
  const [scaledEntries, setScaledEntries] = useState(2);
  const [riskPerEntryPct, setRiskPerEntryPct] = useState(0.5);

  const [sweepMode, setSweepMode] = useState<'sweep' | 'continuation'>('sweep');
  const [blueprint, setBlueprint] = useState<'nq-lrlr' | 'eur-hrlr'>('nq-lrlr');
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

  if (kind === 'lr-3d-corridor') {
    return <LiquidityRunScene staticOnly={staticOnly} />;
  }

  /* 1. Study Card: LRLR vs HRLR vs Engineered Liquidity */
  if (kind === 'lr-comic-intro') {
    const cards = [
      {
        num: '01',
        tag: 'LRLR · CLEAN',
        title: 'Low-Resistance Run',
        desc: 'Post-sweep leg glides through clean FVGs.',
        color: '#5EEAD4',
        pts: '18,62 48,44 64,52 104,30 120,38 174,14',
      },
      {
        num: '02',
        tag: 'HRLR · CHOPPY',
        title: 'High-Resistance Run',
        desc: 'Stacked opposing OBs cause deep pullbacks.',
        color: '#F59E0B',
        pts: '18,62 56,36 78,58 112,30 134,54 174,26',
      },
      {
        num: '03',
        tag: 'ENGINEERED DOL',
        title: 'Mid-Delivery Fuel',
        desc: 'Internal swings become targets after flip.',
        color: '#D96B52',
        pts: '18,58 54,32 76,46 112,18 144,44 176,62',
      },
    ];
    return (
      <figure className="lr-figure" data-lr-figure="lr-comic-intro">
        <div className="lr-figure-head">
          <span className="lr-head-title">
            <TrendingUp size={16} aria-hidden="true" />
            <span>{t('Study Card: LRLR vs. HRLR vs. Engineered Liquidity')}</span>
          </span>
          <span className="lr-badge">{t('Blueprint Taxonomy')}</span>
        </div>
        <svg viewBox="0 0 760 280" className="lr-svg" role="img" aria-label={t('Study Card: LRLR vs. HRLR vs. Engineered Liquidity')}>
          <defs>
            <pattern id={`lr-grid-${uid}`} width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1E293B" strokeWidth="0.8" />
            </pattern>
          </defs>
          <rect x="6" y="6" width="748" height="268" rx="12" fill="#121619" stroke="#334155" strokeWidth="1.2" />
          <rect x="14" y="14" width="732" height="252" rx="8" fill={`url(#lr-grid-${uid})`} />

          <text x="26" y="34" fontSize="9.5" fontWeight="700" fontFamily="monospace" letterSpacing="1.5" fill="#94A3B8">
            {t('LIQUIDITY CORRIDORS · PATH RESISTANCE')}
          </text>
          <text x="26" y="53" fontSize="14" fontWeight="800" fill="#F8FAFC">
            {t('Always Read Path Resistance Before Picking Your Target')}
          </text>

          {cards.map((c, idx) => {
            const x = 22 + idx * 244;
            return (
              <g key={c.num}>
                <rect x={x} y="68" width="232" height="162" rx="8" fill="#1A2228" stroke="#2D3B45" />
                <text x={x + 12} y="88" fontSize="9" fontWeight="800" fontFamily="monospace" fill={c.color}>
                  {`${c.num} · ${t(c.tag)}`}
                </text>
                <rect x={x + 12} y="98" width="208" height="72" rx="6" fill="#121619" stroke="#2D3B45" />
                <polyline points={c.pts} transform={`translate(${x + 16}, 98)`} fill="none" stroke={c.color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                <text x={x + 12} y="190" fontSize="11" fontWeight="800" fill="#F8FAFC">
                  {t(c.title)}
                </text>
                <text x={x + 12} y="209" fontSize="9.5" fontWeight="500" fill="#CBD5E1">
                  {t(c.desc)}
                </text>
              </g>
            );
          })}

          <rect x="22" y="240" width="716" height="24" rx="6" fill="#1E293B" stroke="#334155" />
          <text x="380" y="255.5" fontSize="10" fontWeight="700" textAnchor="middle" fill="#5EEAD4">
            {t('RULE: LRLR begins ONLY after a major HTF pool has already been raided with displacement.')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 2. Interactive Pool Corridor View */
  if (kind === 'lr-eqh-tolerance') {
    const configs = {
      eqh: {
        title: 'Bullish LRLR -> Overhead EQH Pool',
        note1: 'Clean FVG steps launch price',
        note2: 'smoothly into overhead EQH.',
        lineY: 64,
        bars: [
          { o: 146, h: 120, l: 150, c: 126 },
          { o: 126, h: 98, l: 130, c: 104 },
          { o: 104, h: 100, l: 118, c: 112 },
          { o: 112, h: 76, l: 116, c: 82 },
          { o: 82, h: 52, l: 86, c: 58, accent: '#5EEAD4' },
        ],
      },
      eql: {
        title: 'Bearish LRLR -> Underneath EQL Pool',
        note1: 'Unobstructed bearish delivery',
        note2: 'sweeps resting EQL cleanly.',
        lineY: 148,
        bars: [
          { o: 62, h: 58, l: 88, c: 82 },
          { o: 82, h: 78, l: 114, c: 108 },
          { o: 108, h: 94, l: 112, c: 98 },
          { o: 98, h: 94, l: 134, c: 128 },
          { o: 128, h: 124, l: 158, c: 152, accent: '#D96B52' },
        ],
      },
      session: {
        title: 'Session Pool Run -> London / NY H-L',
        note1: 'Once Asia/London side sweeps,',
        note2: 'the opposite session high is DOL.',
        lineY: 68,
        bars: [
          { o: 142, h: 136, l: 158, c: 148, accent: '#D96B52' },
          { o: 148, h: 116, l: 152, c: 122 },
          { o: 122, h: 94, l: 126, c: 98 },
          { o: 98, h: 76, l: 102, c: 80 },
          { o: 80, h: 56, l: 84, c: 62, accent: '#5EEAD4' },
        ],
      },
    };
    const active = configs[poolMode];
    return (
      <figure className="lr-figure" data-lr-figure="lr-eqh-tolerance">
        <div className="lr-figure-head">
          <span className="lr-head-title">
            <Crosshair size={16} aria-hidden="true" />
            <span>{t('Corridor View: Mapping the Draw on Liquidity')}</span>
          </span>
        </div>
        <div className="lr-controls-row">
          <button type="button" className={`lr-btn ${poolMode === 'eqh' ? 'is-active' : ''}`} onClick={() => setPoolMode('eqh')}>
            {t('EQH Run')}
          </button>
          <button type="button" className={`lr-btn ${poolMode === 'eql' ? 'is-active' : ''}`} onClick={() => setPoolMode('eql')}>
            {t('EQL Run')}
          </button>
          <button type="button" className={`lr-btn ${poolMode === 'session' ? 'is-active' : ''}`} onClick={() => setPoolMode('session')}>
            {t('Session Pool Run')}
          </button>
        </div>
        <svg viewBox="0 0 760 220" className="lr-svg" role="img" aria-label={t('Corridor View: Mapping the Draw on Liquidity')}>
          <rect x="6" y="6" width="748" height="208" rx="12" fill="#121619" stroke="#334155" strokeWidth="1.2" />
          <rect x="20" y="20" width="466" height="180" rx="8" fill="#1A2228" stroke="#2D3B45" />
          <text x="34" y="40" fontSize="10.5" fontWeight="800" fill="#5EEAD4">
            {t(active.title)}
          </text>
          <line x1="34" y1={active.lineY} x2="472" y2={active.lineY} stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="5 4" />
          <BpCandles bars={active.bars} ox={86} oy={30} step={74} width={18} />

          <rect x="500" y="20" width="240" height="180" rx="8" fill="#1A2228" stroke="#2D3B45" />
          <text x="516" y="44" fontSize="10" fontWeight="800" fontFamily="monospace" fill="#5EEAD4">
            {t('CORRIDOR CHECK')}
          </text>
          <text x="516" y="74" fontSize="10" fontWeight="600" fill="#E2E8F0">
            {t(active.note1)}
          </text>
          <text x="516" y="90" fontSize="10" fontWeight="600" fill="#E2E8F0">
            {t(active.note2)}
          </text>
          <rect x="516" y="118" width="208" height="62" rx="6" fill="#121619" stroke="#334155" />
          <text x="528" y="140" fontSize="9.5" fontWeight="800" fill="#F8FAFC">
            {t('Fewer opposing swings = faster run')}
          </text>
          <text x="528" y="160" fontSize="9" fontWeight="600" fill="#94A3B8">
            {t('Count barriers before entering')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 3. Chart Illusion vs Order-Book Reality */
  if (kind === 'lr-trendline-phantom') {
    const isChart = phantomView === 'chart';
    return (
      <figure className="lr-figure" data-lr-figure="lr-trendline-phantom">
        <div className="lr-figure-head">
          <span className="lr-head-title">
            <Layers size={16} aria-hidden="true" />
            <span>{t('Trendline Illusion vs. Liquidity Reality')}</span>
          </span>
        </div>
        <div className="lr-controls-row">
          <button type="button" className={`lr-btn ${isChart ? 'is-active' : ''}`} onClick={() => setPhantomView('chart')}>
            {t('Retail Trendline View')}
          </button>
          <button type="button" className={`lr-btn ${!isChart ? 'is-active' : ''}`} onClick={() => setPhantomView('reality')}>
            {t('Smart-Money Stop Pool View')}
          </button>
        </div>
        <svg viewBox="0 0 760 220" className="lr-svg" role="img" aria-label={t('Trendline Illusion vs. Liquidity Reality')}>
          <rect x="6" y="6" width="748" height="208" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />

          <rect
            x="20"
            y="20"
            width="350"
            height="180"
            rx="8"
            fill={isChart ? '#EFF6FF' : '#F8FAFC'}
            stroke={isChart ? '#3B82F6' : '#CBD5E1'}
            strokeWidth={isChart ? '1.8' : '1'}
          />
          <text x="34" y="42" fontSize="10.5" fontWeight="800" fill="#1D4ED8">
            {t('RETAIL VIEW · "DIAGONAL SUPPORT"')}
          </text>
          <line x1="48" y1="158" x2="334" y2="86" stroke="#3B82F6" strokeWidth="2" />
          <polyline points="48,158 96,102 138,135 192,82 232,112 288,66" fill="none" stroke="#0F172A" strokeWidth="2.2" />
          <text x="34" y="184" fontSize="9.5" fontWeight="600" fill="#1E3A8A">
            {t('Retail keeps buying trendline touches #3 and #4.')}
          </text>

          <rect
            x="390"
            y="20"
            width="350"
            height="180"
            rx="8"
            fill={!isChart ? '#FFF1F2' : '#F8FAFC'}
            stroke={!isChart ? '#E11D48' : '#CBD5E1'}
            strokeWidth={!isChart ? '1.8' : '1'}
          />
          <text x="404" y="42" fontSize="10.5" fontWeight="800" fill="#BE123C">
            {t('SMC VIEW · STACKED SELL-STOP FUEL')}
          </text>
          <polyline points="418,158 466,102 508,135 562,82 602,112 642,88 708,176" fill="none" stroke="#E11D48" strokeWidth="2.2" />
          <circle cx="508" cy="144" r="5" fill="#E11D48" />
          <circle cx="602" cy="120" r="5" fill="#E11D48" />
          <text x="508" y="162" fontSize="8.8" fontWeight="800" textAnchor="middle" fill="#BE123C">
            $$$
          </text>
          <text x="602" y="138" fontSize="8.8" fontWeight="800" textAnchor="middle" fill="#BE123C">
            $$$
          </text>
          <text x="404" y="184" fontSize="9.5" fontWeight="600" fill="#881337">
            {t('Trailing stops beneath each touch fuel one fast run.')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 4. 4-Panel Progressive LRLR Run Strip */
  if (kind === 'lr-sequence-sim') {
    const panels = [
      { title: '01. HTF Raid', note: 'Opposite SSL swept first', pts: '20,44 64,84 96,52' },
      { title: '02. Displacement', note: 'MSS + FVG launches leg', pts: '20,76 58,84 102,42 138,54' },
      { title: '03. Clean Steps', note: 'Internal highs swept fast', pts: '20,82 62,56 84,64 138,26' },
      { title: '04. ERL Reached', note: 'Full opposing BSL tagged', pts: '20,84 68,54 96,62 144,16' },
    ];
    return (
      <figure className="lr-figure" data-lr-figure="lr-sequence-sim">
        <div className="lr-figure-head">
          <span className="lr-head-title">
            <Play size={16} aria-hidden="true" />
            <span>{t('4-Step Progressive LRLR Run Sequence')}</span>
          </span>
          <span className="lr-badge">{`Step ${simStep + 1} / 4`}</span>
        </div>
        {!staticOnly && (
          <div className="lr-controls-row">
            <button type="button" className="lr-btn is-primary" onClick={() => setSimPlaying((p) => !p)}>
              {simPlaying ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{simPlaying ? t('Pause') : t('Auto-Play')}</span>
            </button>
            <button type="button" className="lr-btn" onClick={() => setSimStep((s) => (s + 1) % 4)}>
              {t('Next Step')}
            </button>
            <button type="button" className="lr-btn" onClick={() => { setSimPlaying(false); setSimStep(0); }}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
        <svg viewBox="0 0 760 210" className="lr-svg" role="img" aria-label={t('4-Step Progressive LRLR Run Sequence')}>
          <rect x="6" y="6" width="748" height="198" rx="12" fill="#121619" stroke="#334155" strokeWidth="1.2" />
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
                  height="170"
                  rx="8"
                  fill={active ? '#1E293B' : '#1A2228'}
                  stroke={active ? '#5EEAD4' : '#2D3B45'}
                  strokeWidth={active ? '1.6' : '1'}
                />
                <text x={x + 12} y="40" fontSize="10.5" fontWeight="800" fill="#F8FAFC">
                  {t(p.title)}
                </text>
                <rect x={x + 12} y="52" width="148" height="96" rx="6" fill="#121619" />
                <polyline points={p.pts} transform={`translate(${x + 12}, 52)`} fill="none" stroke="#5EEAD4" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                <text x={x + 12} y="172" fontSize="9.5" fontWeight="600" fill="#CBD5E1">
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
  if (kind === 'lr-calculator') {
    const res = evaluateLiquidityCorridor({
      opposingSwings,
      hasCleanFvg,
      scaledEntries,
      riskPerEntryPct,
    });
    return (
      <figure className="lr-figure" data-lr-figure="lr-calculator">
        <div className="lr-figure-head">
          <span className="lr-head-title">
            <Calculator size={16} aria-hidden="true" />
            <span>{t('LRLR vs. HRLR Corridor & Combined Exposure Calculator')}</span>
          </span>
          <span className="lr-badge">{res.classification}</span>
        </div>
        <div className="lr-calc-grid">
          <label className="lr-field">
            <span>{t('Opposing Swings in Corridor')}</span>
            <input type="number" min={0} max={10} value={opposingSwings} onChange={(e) => setOpposingSwings(Math.max(0, Math.min(10, Number(e.target.value) || 0)))} />
          </label>
          <label className="lr-field">
            <span>{t('Clean FVG Present?')}</span>
            <select value={hasCleanFvg ? 'yes' : 'no'} onChange={(e) => setHasCleanFvg(e.target.value === 'yes')}>
              <option value="yes">{t('Yes — Unmitigated Gap')}</option>
              <option value="no">{t('No — Overlapping Wicks')}</option>
            </select>
          </label>
          <label className="lr-field">
            <span>{t('Scaled Entries')}</span>
            <input type="number" min={1} max={5} value={scaledEntries} onChange={(e) => setScaledEntries(Math.max(1, Math.min(5, Number(e.target.value) || 1)))} />
          </label>
          <label className="lr-field">
            <span>{t('Risk Per Entry (%)')}</span>
            <input type="number" step={0.25} min={0.1} max={2} value={riskPerEntryPct} onChange={(e) => setRiskPerEntryPct(Math.max(0.1, Math.min(2, Number(e.target.value) || 0.25)))} />
          </label>
        </div>
        <div className="lr-metrics-row">
          <div className="lr-metric">
            <div className="lr-metric-label">{t('Corridor Class')}</div>
            <div className="lr-metric-val">{res.classification}</div>
          </div>
          <div className="lr-metric">
            <div className="lr-metric-label">{t('Clarity Score')}</div>
            <div className="lr-metric-val">{`${res.clarityScore} / 100`}</div>
          </div>
          <div className="lr-metric">
            <div className="lr-metric-label">{t('Combined Exposure')}</div>
            <div className="lr-metric-val">{`${res.combinedExposurePct}%`}</div>
          </div>
        </div>
        <figcaption className="lr-caption">{res.guidance}</figcaption>
      </figure>
    );
  }

  /* 6. Single Sweep vs Multi-Swing Liquidity Run */
  if (kind === 'lr-sweep-vs-run') {
    const isSweep = sweepMode === 'sweep';
    return (
      <figure className="lr-figure" data-lr-figure="lr-sweep-vs-run">
        <div className="lr-figure-head">
          <span className="lr-head-title">
            <GitCompare size={16} aria-hidden="true" />
            <span>{t('Single Liquidity Sweep vs. Full Liquidity Run')}</span>
          </span>
        </div>
        <div className="lr-controls-row">
          <button type="button" className={`lr-btn ${isSweep ? 'is-active' : ''}`} onClick={() => setSweepMode('sweep')}>
            {t('Single Sweep')}
          </button>
          <button type="button" className={`lr-btn ${!isSweep ? 'is-active' : ''}`} onClick={() => setSweepMode('continuation')}>
            {t('Multi-Swing Run')}
          </button>
        </div>
        <svg viewBox="0 0 760 220" className="lr-svg" role="img" aria-label={t('Single Liquidity Sweep vs. Full Liquidity Run')}>
          <rect x="6" y="6" width="748" height="208" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          <rect
            x="20"
            y="20"
            width="350"
            height="180"
            rx="8"
            fill={isSweep ? '#FFF1F2' : '#F8FAFC'}
            stroke={isSweep ? '#E11D48' : '#CBD5E1'}
            strokeWidth={isSweep ? '1.8' : '1'}
          />
          <text x="34" y="42" fontSize="10.5" fontWeight="800" fill="#BE123C">
            {t('SINGLE SWEEP & REVERSAL')}
          </text>
          <line x1="34" y1="84" x2="354" y2="84" stroke="#0284C7" strokeWidth="1.4" strokeDasharray="5 4" />
          <polyline points="48,144 134,84 184,118 228,54 278,136 334,162" fill="none" stroke="#E11D48" strokeWidth="2.4" />
          <text x="34" y="182" fontSize="9.5" fontWeight="600" fill="#881337">
            {t('Wicks one pool and immediately reverses.')}
          </text>

          <rect
            x="390"
            y="20"
            width="350"
            height="180"
            rx="8"
            fill={!isSweep ? '#ECFDF5' : '#F8FAFC'}
            stroke={!isSweep ? '#10B981' : '#CBD5E1'}
            strokeWidth={!isSweep ? '1.8' : '1'}
          />
          <text x="404" y="42" fontSize="10.5" fontWeight="800" fill="#047857">
            {t('FULL LIQUIDITY RUN (LRLR)')}
          </text>
          <line x1="404" y1="74" x2="724" y2="74" stroke="#10B981" strokeWidth="1.4" strokeDasharray="5 4" />
          <polyline points="418,162 478,124 510,136 574,94 606,108 696,52" fill="none" stroke="#10B981" strokeWidth="2.4" />
          <text x="404" y="182" fontSize="9.5" fontWeight="600" fill="#065F46">
            {t('Clears multiple internal swings toward HTF DOL.')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 7. Session Liquidity Handoff */
  if (kind === 'lr-session-flow') {
    return (
      <figure className="lr-figure" data-lr-figure="lr-session-flow">
        <div className="lr-figure-head">
          <span className="lr-head-title">
            <Clock size={16} aria-hidden="true" />
            <span>{t('Session Liquidity Handoff: Asia -> London -> NY')}</span>
          </span>
        </div>
        <svg viewBox="0 0 760 190" className="lr-svg" role="img" aria-label={t('Session Liquidity Handoff: Asia -> London -> NY')}>
          <rect x="6" y="6" width="748" height="178" rx="12" fill="#121619" stroke="#334155" strokeWidth="1.2" />
          <rect x="24" y="26" width="224" height="138" rx="8" fill="#1A2228" stroke="#2D3B45" />
          <text x="38" y="50" fontSize="10" fontWeight="800" fontFamily="monospace" fill="#5EEAD4">
            {t('1. ASIA · ENGINEERS FUEL')}
          </text>
          <text x="38" y="80" fontSize="10" fontWeight="600" fill="#E2E8F0">
            {t('Tight range builds opposing')}
          </text>
          <text x="38" y="96" fontSize="10" fontWeight="600" fill="#E2E8F0">
            {t('Asia High (BSL) & Low (SSL).')}
          </text>

          <rect x="268" y="26" width="224" height="138" rx="8" fill="#1A2228" stroke="#2D3B45" />
          <text x="282" y="50" fontSize="10" fontWeight="800" fontFamily="monospace" fill="#F59E0B">
            {t('2. LONDON · SWEEPS & SHIFTS')}
          </text>
          <text x="282" y="80" fontSize="10" fontWeight="600" fill="#E2E8F0">
            {t('Raids one side of Asia range')}
          </text>
          <text x="282" y="96" fontSize="10" fontWeight="600" fill="#E2E8F0">
            {t('and prints CISD + clean FVG.')}
          </text>

          <rect x="512" y="26" width="224" height="138" rx="8" fill="#1A2228" stroke="#5EEAD4" />
          <text x="526" y="50" fontSize="10" fontWeight="800" fontFamily="monospace" fill="#5EEAD4">
            {t('3. NY AM · DELIVERS LRLR')}
          </text>
          <text x="526" y="80" fontSize="10" fontWeight="600" fill="#E2E8F0">
            {t('Expands cleanly toward the')}
          </text>
          <text x="526" y="96" fontSize="10" fontWeight="600" fill="#E2E8F0">
            {t('opposite London/HTF pool.')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 8. Case Study with Inset Model */
  if (kind === 'lr-blueprints') {
    const isLrlr = blueprint === 'nq-lrlr';
    return (
      <figure className="lr-figure" data-lr-figure="lr-blueprints">
        <div className="lr-figure-head">
          <span className="lr-head-title">
            <BookOpen size={16} aria-hidden="true" />
            <span>{t('Case Study: NQ LRLR Expansion vs. EUR/USD HRLR Chop')}</span>
          </span>
        </div>
        <div className="lr-controls-row">
          <button type="button" className={`lr-btn ${isLrlr ? 'is-active' : ''}`} onClick={() => setBlueprint('nq-lrlr')}>
            {t('NQ · Clean LRLR')}
          </button>
          <button type="button" className={`lr-btn ${!isLrlr ? 'is-active' : ''}`} onClick={() => setBlueprint('eur-hrlr')}>
            {t('EUR/USD · HRLR Warning')}
          </button>
        </div>
        <svg viewBox="0 0 760 250" className="lr-svg" role="img" aria-label={t('Case Study: NQ LRLR Expansion vs. EUR/USD HRLR Chop')}>
          <rect x="6" y="6" width="748" height="238" rx="12" fill="#121619" stroke="#334155" strokeWidth="1.2" />

          <rect x="22" y="22" width="168" height="90" rx="8" fill="#1A2228" stroke="#334155" strokeDasharray="3 2" />
          <text x="32" y="38" fontSize="8.5" fontWeight="800" fontFamily="monospace" fill="#94A3B8">
            {isLrlr ? t('LRLR INSET') : t('HRLR INSET')}
          </text>
          <polyline
            points={isLrlr ? '34,94 74,70 94,78 134,50 172,34' : '34,94 64,58 90,86 124,54 152,82 174,56'}
            fill="none"
            stroke={isLrlr ? '#5EEAD4' : '#F59E0B'}
            strokeWidth="2"
          />

          <rect x="204" y="22" width="534" height="206" rx="8" fill="#1A2228" stroke="#2D3B45" />
          <line x1="218" y1="68" x2="724" y2="68" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="5 4" />
          <text x="718" y="58" fontSize="9.5" fontWeight="800" textAnchor="end" fill="#E2E8F0">
            {isLrlr ? t('Target: PWH / Clean BSL Draw') : t('Stacked Opposing Bearish OBs Blocking Path')}
          </text>
          <BpCandles
            bars={
              isLrlr
                ? [
                    { o: 164, h: 136, l: 170, c: 142 },
                    { o: 142, h: 112, l: 146, c: 118 },
                    { o: 118, h: 114, l: 132, c: 126 },
                    { o: 126, h: 90, l: 130, c: 96 },
                    { o: 96, h: 66, l: 100, c: 72 },
                    { o: 72, h: 42, l: 76, c: 48, accent: '#5EEAD4' },
                  ]
                : [
                    { o: 158, h: 122, l: 164, c: 128 },
                    { o: 128, h: 124, l: 154, c: 148 },
                    { o: 148, h: 104, l: 152, c: 110 },
                    { o: 110, h: 106, l: 146, c: 140 },
                    { o: 140, h: 98, l: 144, c: 106, accent: '#F59E0B' },
                    { o: 106, h: 102, l: 148, c: 142 },
                  ]
            }
            ox={268}
            oy={30}
            step={78}
            width={18}
            accentColor={isLrlr ? '#5EEAD4' : '#F59E0B'}
          />
        </svg>
      </figure>
    );
  }

  /* 9. 3 Liquidity Run Traps + When NOT to Trade */
  if (kind === 'lr-mistakes-comic') {
    const traps = [
      {
        title: '1. Forcing HRLR Targets',
        trap1: 'Targeting distant highs through',
        trap2: 'stacked opposing Order Blocks.',
        fix1: 'Only press targets in clean',
        fix2: 'post-sweep LRLR legs.',
      },
      {
        title: '2. Over-Scaling Exposure',
        trap1: 'Adding 3–4 full-size entries',
        trap2: 'onto a single directional run.',
        fix1: 'Cap combined risk across all',
        fix2: 'add-on entries before entry.',
      },
      {
        title: '3. Ignoring Engineered Lows',
        trap1: 'Missing internal liquidity',
        trap2: 'created during a mid-rally.',
        fix1: 'Mark internal lows as next',
        fix2: 'DOL if CISD flips bearish.',
      },
    ];
    return (
      <figure className="lr-figure" data-lr-figure="lr-mistakes-comic">
        <div className="lr-figure-head">
          <span className="lr-head-title">
            <AlertTriangle size={16} aria-hidden="true" />
            <span>{t('3 Liquidity Run Traps & When NOT to Trade')}</span>
          </span>
        </div>
        <svg viewBox="0 0 760 235" className="lr-svg" role="img" aria-label={t('3 Liquidity Run Traps & When NOT to Trade')}>
          <defs>
            <pattern id={`lr-hatch-${uid}`} width="10" height="10" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="10" stroke="#D96B52" strokeWidth="1.8" strokeOpacity="0.22" />
            </pattern>
          </defs>
          <rect x="6" y="6" width="748" height="223" rx="12" fill="#121619" stroke="#334155" strokeWidth="1.2" />
          {traps.map((item, idx) => {
            const x = 20 + idx * 244;
            return (
              <g key={item.title}>
                <rect x={x} y="20" width="232" height="148" rx="8" fill="#1A2228" stroke="#2D3B45" />
                <text x={x + 12} y="42" fontSize="10.5" fontWeight="800" fill="#F8FAFC">
                  {t(item.title)}
                </text>
                <rect x={x + 12} y="54" width="208" height="44" rx="5" fill="#2A181B" stroke="#D96B52" />
                <text x={x + 20} y="70" fontSize="9" fontWeight="800" fill="#FCA5A5">
                  {t('✗ TRAP')}
                </text>
                <text x={x + 20} y="82" fontSize="8.8" fontWeight="600" fill="#FECACA">
                  {t(item.trap1)}
                </text>
                <text x={x + 20} y="93" fontSize="8.8" fontWeight="600" fill="#FECACA">
                  {t(item.trap2)}
                </text>
                <rect x={x + 12} y="106" width="208" height="48" rx="5" fill="#132A27" stroke="#5EEAD4" />
                <text x={x + 20} y="121" fontSize="9" fontWeight="800" fill="#5EEAD4">
                  {t('✓ FIX')}
                </text>
                <text x={x + 20} y="135" fontSize="8.8" fontWeight="600" fill="#CCFBF1">
                  {t(item.fix1)}
                </text>
                <text x={x + 20} y="147" fontSize="8.8" fontWeight="600" fill="#CCFBF1">
                  {t(item.fix2)}
                </text>
              </g>
            );
          })}
          <rect x="20" y="180" width="720" height="34" rx="6" fill={`url(#lr-hatch-${uid})`} stroke="#D96B52" strokeWidth="1.2" />
          <text x="380" y="201" fontSize="10" fontWeight="800" textAnchor="middle" fill="#FECACA">
            {t('WHEN NOT TO TRADE: Sit out when price chops inside HRLR overlap with no prior HTF raid.')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 10. Checklist Meter (Preserved) */
  const passed = checked.filter(Boolean).length;
  const pct = Math.round((passed / checklistGates.length) * 100);
  return (
    <figure className="lr-figure" data-lr-figure="lr-checklist-meter">
      <div className="lr-figure-head">
        <span className="lr-head-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('Pre-Replay LRLR / HRLR 6-Gate Checklist')}</span>
        </span>
        <span className="lr-badge">{`${passed} / ${checklistGates.length} (${pct}%)`}</span>
      </div>
      <div className="lr-checklist">
        {checklistGates.map((gate, i) => (
          <label key={gate} className="lr-check-item">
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
      <div className="lr-meter-track" aria-hidden="true">
        <div className="lr-meter-fill" style={{ width: `${pct}%` }} />
      </div>
      <figcaption className="lr-caption">{t('Classify the corridor before selecting an entry or scale-in plan.')}</figcaption>
    </figure>
  );
}
