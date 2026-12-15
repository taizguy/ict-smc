import React, { useEffect, useId, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Calculator,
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
import { computeRejectionMetrics, turtlePresets } from '../utils/turtleSoupMath';
import { TurtleSoupScene } from './TurtleSoupScene';

export type TurtleSoupVisualKind =
  | 'ts-comic-intro'
  | 'ts-origin-compare'
  | 'ts-3d-trap'
  | 'ts-rejection-anatomy'
  | 'ts-sequence-sim'
  | 'ts-calculator'
  | 'ts-killzone-clock'
  | 'ts-lrlr-gauntlet'
  | 'ts-blueprints'
  | 'ts-mistakes-comic'
  | 'ts-checklist-meter';

const seqPaths = {
  deferred: {
    label: 'Deferred Return (110.5)',
    steps: [
      { title: '1. Sweep Above 110', note: 'Price pokes above 110.0 to 112.0, triggering buy-stops.' },
      { title: '2. Body Close 110–111', note: 'Rejection wick forms; candle body closes back near 110.5.' },
      { title: '3. Departure to 107', note: 'Displacement drops to 107, leaving an imbalance behind.' },
      { title: '4. Return to 110.5', note: 'Price retests Rejection Block body midpoint (110.5) before expanding to 106.' },
    ],
    points: [
      [75, 118],
      [190, 40],
      [310, 96],
      [430, 176],
      [540, 82],
      [655, 194],
    ],
  },
  aggressive: {
    label: 'Aggressive Reclaim',
    steps: [
      { title: '1. Sweep Above 110', note: 'Excursion pierces 110.0 to 112.0.' },
      { title: '2. Immediate Reclaim', note: 'Candle closes sharply back below 110.0.' },
      { title: '3. Direct Continuation', note: 'Price drops straight toward 106 without retesting 110.5.' },
      { title: '4. Target Reached', note: 'No deferred return occurred; aggressive reclaim captured the move.' },
    ],
    points: [
      [75, 118],
      [190, 40],
      [310, 118],
      [430, 152],
      [540, 176],
      [655, 194],
    ],
  },
  noReturn: {
    label: 'Missed / No Return',
    steps: [
      { title: '1. Sweep & Departure', note: 'Price sweeps 112.0 and plunges straight to 106.0.' },
      { title: '2. Target Completed', note: '106.0 objective is already reached before any retest.' },
      { title: '3. Expiry Reached', note: 'Deferred sequence expires; do not force a late entry.' },
      { title: '4. Next Study', note: 'Wait for a fresh setup rather than chasing.' },
    ],
    points: [
      [75, 118],
      [190, 40],
      [310, 134],
      [430, 188],
      [540, 194],
      [655, 170],
    ],
  },
};

function TsCandles({
  bars,
  ox,
  oy,
  step = 44,
  width = 14,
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
            <line x1={x} y1={oy + b.h} x2={x} y2={oy + b.l} stroke={stroke} strokeWidth="1.5" />
            <rect x={x - width / 2} y={top} width={width} height={bodyH} rx="1.5" fill={fill} stroke={stroke} strokeWidth="0.9" />
          </g>
        );
      })}
    </g>
  );
}

export function TurtleSoupVisual({
  kind,
  staticOnly = false,
  checkedCount = 0,
}: {
  kind: TurtleSoupVisualKind;
  staticOnly?: boolean;
  checkedCount?: number;
}) {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [anatomyTab, setAnatomyTab] = useState<'body' | 'full' | 'stop'>('body');
  const [seqMode, setSeqMode] = useState<'deferred' | 'aggressive' | 'noReturn'>('deferred');
  const [seqStep, setSeqStep] = useState<number>(3);
  const [seqPlaying, setSeqPlaying] = useState<boolean>(false);
  const [presetId, setPresetId] = useState<string>(turtlePresets[0].id);
  const [refEx, setRefEx] = useState<number>(turtlePresets[0].input.referenceExtreme);
  const [bodyBnd, setBodyBnd] = useState<number>(turtlePresets[0].input.bodyBoundary);
  const [wickEx, setWickEx] = useState<number>(turtlePresets[0].input.wickExtreme);
  const [targetPx, setTargetPx] = useState<number>(turtlePresets[0].input.targetPrice);

  useEffect(() => {
    if (!seqPlaying || staticOnly) return;
    const timer = window.setInterval(() => {
      setSeqStep((s) => (s + 1) % 4);
    }, 1500);
    return () => window.clearInterval(timer);
  }, [seqPlaying, staticOnly]);

  if (kind === 'ts-3d-trap') {
    return <TurtleSoupScene staticOnly={staticOnly} />;
  }

  /* 1. Side-by-Side Breakout Buyer vs Turtle Soup Trader (2D Candles) */
  if (kind === 'ts-comic-intro') {
    return (
      <figure className="ts-figure" data-ts-figure="ts-comic-intro">
        <div className="ts-figure-head">
          <span className="ts-head-title">
            <GitCompare size={16} aria-hidden="true" />
            <span>{t('Breakout Buyer vs. Turtle Soup Reclaim')}</span>
          </span>
          <span className="ts-badge">{t('Failed Breakout')}</span>
        </div>
        <svg viewBox="0 0 760 245" className="ts-svg" role="img" aria-label={t('Breakout Buyer vs. Turtle Soup Reclaim')}>
          <rect x="6" y="6" width="748" height="233" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />

          <rect x="20" y="20" width="350" height="205" rx="10" fill="#FFF1F2" stroke="#E11D48" strokeWidth="1.4" />
          <rect x="34" y="32" width="188" height="20" rx="5" fill="#E11D48" />
          <text x="128" y="45.5" fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
            {t('TRAP · BREAKOUT BUYER')}
          </text>
          <line x1="34" y1="108" x2="354" y2="108" stroke="#64748B" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x="350" y="100" fontSize="9" fontWeight="800" textAnchor="end" fill="#475569">
            {t('110.0 Old High Reference')}
          </text>
          <TsCandles
            bars={[
              { o: 118, h: 94, l: 122, c: 98 },
              { o: 98, h: 68, l: 102, c: 72 },
              { o: 72, h: 28, l: 76, c: 66, accent: '#E11D48' },
              { o: 66, h: 62, l: 118, c: 112 },
              { o: 112, h: 106, l: 138, c: 132 },
            ]}
            ox={78}
            oy={46}
            step={52}
            width={15}
          />
          <text x="34" y="208" fontSize="9.8" fontWeight="700" fill="#9F1239">
            {t('"110 broke! Buying market!" -> Swept at 112.0.')}
          </text>

          <rect x="390" y="20" width="350" height="205" rx="10" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.4" />
          <rect x="404" y="32" width="198" height="20" rx="5" fill="#10B981" />
          <text x="503" y="45.5" fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
            {t('TURTLE SOUP · WAIT FOR RECLAIM')}
          </text>
          <line x1="404" y1="108" x2="724" y2="108" stroke="#64748B" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x="720" y="100" fontSize="9" fontWeight="800" textAnchor="end" fill="#065F46">
            {t('Reclaim < 110.0 = Short Trigger')}
          </text>
          <TsCandles
            bars={[
              { o: 118, h: 94, l: 122, c: 98 },
              { o: 98, h: 68, l: 102, c: 72 },
              { o: 72, h: 28, l: 76, c: 66, accent: '#0284C7' },
              { o: 66, h: 62, l: 118, c: 112, accent: '#10B981' },
              { o: 112, h: 106, l: 142, c: 136 },
            ]}
            ox={448}
            oy={46}
            step={52}
            width={15}
          />
          <text x="404" y="208" fontSize="9.8" fontWeight="700" fill="#065F46">
            {t('112.0 swept & closed < 110.0 -> Enters on reclaim.')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 2. Raschke (1995) vs ICT Rejection Block */
  if (kind === 'ts-origin-compare') {
    return (
      <figure className="ts-figure" data-ts-figure="ts-origin-compare">
        <div className="ts-figure-head">
          <span className="ts-head-title">
            <BookOpen size={16} aria-hidden="true" />
            <span>{t('Raschke (1995) vs. ICT Rejection Block Architecture')}</span>
          </span>
        </div>
        <svg viewBox="0 0 760 180" className="ts-svg" role="img" aria-label={t('Raschke (1995) vs. ICT Rejection Block Architecture')}>
          <rect x="6" y="6" width="748" height="168" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          <rect x="20" y="20" width="350" height="140" rx="8" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.3" />
          <rect x="390" y="20" width="350" height="140" rx="8" fill="#EFF6FF" stroke="#0284C7" strokeWidth="1.5" />
          <text x="36" y="44" fontSize="11.5" fontWeight="800" fill="#B45309">{t('1995: Raschke & Connors (Street Smarts)')}</text>
          <text x="36" y="68" fontSize="10.5" fontWeight="600" fill="#0F172A">{t('1. 20-day high/low channel reference')}</text>
          <text x="36" y="92" fontSize="10.5" fontWeight="600" fill="#0F172A">{t('2. Poke past channel triggers Turtle stops')}</text>
          <text x="36" y="116" fontSize="10.5" fontWeight="600" fill="#0F172A">{t('3. Reclaim back inside channel = entry')}</text>
          <text x="36" y="140" fontSize="10" fontWeight="700" fill="#92400E">{t('Stop: 1 tick beyond new excursion')}</text>

          <text x="406" y="44" fontSize="11.5" fontWeight="800" fill="#0369A1">{t('Modern ICT: Liquidity + Rejection Block')}</text>
          <text x="406" y="68" fontSize="10.5" fontWeight="600" fill="#0F172A">{t('1. PDH/PDL, ETH/RTH, or 4H Swing extreme')}</text>
          <text x="406" y="92" fontSize="10.5" fontWeight="600" fill="#0F172A">{t('2. Killzone sweep leaves Rejection Block wick')}</text>
          <text x="406" y="116" fontSize="10.5" fontWeight="600" fill="#0F172A">{t('3. Departure + LTF MSS -> deferred retest')}</text>
          <text x="406" y="140" fontSize="10" fontWeight="700" fill="#0369A1">{t('Stop: Beyond Rejection Block extreme wick')}</text>
        </svg>
      </figure>
    );
  }

  /* 3. Interactive Rejection Block Dissector (Preserved & Polished) */
  if (kind === 'ts-rejection-anatomy') {
    const info = {
      body: { label: 'Body Midpoint = 110.5', desc: 'Average of 110.0 reference and 111.0 candle body boundary.' },
      full: { label: 'Full-Wick Midpoint = 111.0', desc: 'Average of 110.0 reference and 112.0 wick extreme—NOT equal to 110.5!' },
      stop: { label: 'Wick Extreme Stop > 112.0', desc: 'Structural invalidation sits past the 112.0 rejection wick high.' },
    }[anatomyTab];

    return (
      <figure className="ts-figure" data-ts-figure="ts-rejection-anatomy">
        <div className="ts-figure-head">
          <span className="ts-head-title">
            <Layers size={16} aria-hidden="true" />
            <span>{t('Interactive Rejection Block Dissector (110.5 vs. 111.0)')}</span>
          </span>
          <span className="ts-badge">{info.label}</span>
        </div>
        <div className="ts-controls-row">
          <button type="button" className={`ts-btn ${anatomyTab === 'body' ? 'is-active' : ''}`} onClick={() => setAnatomyTab('body')}>
            Body Midpoint (110.5)
          </button>
          <button type="button" className={`ts-btn ${anatomyTab === 'full' ? 'is-active' : ''}`} onClick={() => setAnatomyTab('full')}>
            Full-Wick Midpoint (111.0)
          </button>
          <button type="button" className={`ts-btn ${anatomyTab === 'stop' ? 'is-active' : ''}`} onClick={() => setAnatomyTab('stop')}>
            Wick Stop (&gt; 112.0)
          </button>
        </div>
        <svg viewBox="0 0 760 220" className="ts-svg" role="img" aria-label={t('Interactive Rejection Block Dissector (110.5 vs. 111.0)')}>
          <rect x="6" y="6" width="748" height="208" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          <line x1="210" y1="36" x2="210" y2="180" stroke="#E11D48" strokeWidth="3.5" />
          <rect x="182" y="108" width="56" height="58" rx="4" fill="#E11D48" fillOpacity="0.85" />

          <line x1="120" y1="36" x2="510" y2="36" stroke={anatomyTab === 'stop' ? '#E11D48' : '#CBD5E1'} strokeWidth={anatomyTab === 'stop' ? 3 : 1.5} strokeDasharray="5 4" />
          <text x="524" y="40" fontSize="11" fontWeight="800" fill="#BE123C">{t('112.0 Wick High (Stop)')}</text>

          <line x1="120" y1="108" x2="510" y2="108" stroke={anatomyTab === 'full' ? '#D97706' : '#CBD5E1'} strokeWidth={anatomyTab === 'full' ? 3 : 1.5} strokeDasharray="5 4" />
          <text x="524" y="112" fontSize="11" fontWeight="800" fill="#B45309">{t('111.0 Full-Wick Midpoint')}</text>

          <line x1="120" y1="137" x2="510" y2="137" stroke={anatomyTab === 'body' ? '#0284C7' : '#CBD5E1'} strokeWidth={anatomyTab === 'body' ? 3 : 1.5} />
          <text x="524" y="141" fontSize="11" fontWeight="800" fill="#0369A1">{t('110.5 Body Midpoint')}</text>

          <line x1="120" y1="166" x2="510" y2="166" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 4" />
          <text x="524" y="170" fontSize="11" fontWeight="600" fill="#64748B">{t('110.0 Old High Reference')}</text>
        </svg>
        <figcaption className="ts-caption">
          <strong>{info.label}:</strong> {info.desc}
        </figcaption>
      </figure>
    );
  }

  /* 4. Sequence Simulator (Preserved & Polished) */
  if (kind === 'ts-sequence-sim') {
    const active = seqPaths[seqMode];
    const vis = Math.min(active.points.length, seqStep + 3);
    const poly = active.points.slice(0, vis).map((p) => `${p[0]},${p[1]}`).join(' ');
    const cur = active.steps[seqStep] || active.steps[0];
    return (
      <figure className="ts-figure" data-ts-figure="ts-sequence-sim">
        <div className="ts-figure-head">
          <span className="ts-head-title">
            <Activity size={16} aria-hidden="true" />
            <span>{t('Sequence: Aggressive Reclaim vs. Deferred Return')}</span>
          </span>
          <span className="ts-badge">{`Step ${seqStep + 1} / 4`}</span>
        </div>
        <div className="ts-controls-row">
          {(Object.keys(seqPaths) as Array<'deferred' | 'aggressive' | 'noReturn'>).map((m) => (
            <button key={m} type="button" className={`ts-btn ${seqMode === m ? 'is-active' : ''}`} onClick={() => setSeqMode(m)}>
              {t(seqPaths[m].label)}
            </button>
          ))}
          {!staticOnly && (
            <>
              <button type="button" className="ts-btn is-primary" onClick={() => setSeqPlaying((p) => !p)}>
                {seqPlaying ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
                <span>{seqPlaying ? t('Pause') : t('Play')}</span>
              </button>
              <button type="button" className="ts-btn" onClick={() => { setSeqPlaying(false); setSeqStep(0); }}>
                <RotateCcw size={14} aria-hidden="true" />
                <span>{t('Reset')}</span>
              </button>
            </>
          )}
        </div>
        <svg viewBox="0 0 760 225" className="ts-svg" role="img" aria-label={t('Sequence: Aggressive Reclaim vs. Deferred Return')}>
          <rect x="6" y="6" width="748" height="213" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          <line x1="36" y1="88" x2="724" y2="88" stroke="#0284C7" strokeWidth="1.6" strokeDasharray="5 4" />
          <text x="720" y="34" fontSize="10" fontWeight="800" textAnchor="end" fill="#0369A1">{t('110.0 Reference / 110.5 Rejection Body Midpoint')}</text>
          <polyline points={poly} fill="none" stroke="#E11D48" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {active.points.slice(0, vis).map((pt, idx) => (
            <circle key={idx} cx={pt[0]} cy={pt[1]} r={idx === vis - 1 ? 6 : 4} fill={idx === vis - 1 ? '#0F172A' : '#E11D48'} />
          ))}
        </svg>
        <figcaption className="ts-caption">
          <strong>{t(cur.title)}:</strong> {t(cur.note)}
        </figcaption>
      </figure>
    );
  }

  /* 5. Calculator (Preserved) */
  if (kind === 'ts-calculator') {
    const m = computeRejectionMetrics({
      referenceExtreme: refEx,
      bodyBoundary: bodyBnd,
      wickExtreme: wickEx,
      targetPrice: targetPx,
      tickSize: 0.25,
    });
    return (
      <figure className="ts-figure" data-ts-figure="ts-calculator">
        <div className="ts-figure-head">
          <span className="ts-head-title">
            <Calculator size={16} aria-hidden="true" />
            <span>{t('Rejection Block Midpoint & R-Multiple Calculator')}</span>
          </span>
          <span className="ts-badge">{`${m.rewardToRisk.toFixed(2)}R`}</span>
        </div>
        <div className="ts-controls-row">
          {turtlePresets.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`ts-btn ${presetId === p.id ? 'is-active' : ''}`}
              onClick={() => {
                setPresetId(p.id);
                setRefEx(p.input.referenceExtreme);
                setBodyBnd(p.input.bodyBoundary);
                setWickEx(p.input.wickExtreme);
                setTargetPx(p.input.targetPrice);
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="ts-calc-grid">
          <label className="ts-calc-field">
            <span>Reference Extreme</span>
            <input type="number" step="0.25" value={refEx} onChange={(e) => setRefEx(Number(e.target.value) || 0)} />
          </label>
          <label className="ts-calc-field">
            <span>Body Boundary</span>
            <input type="number" step="0.25" value={bodyBnd} onChange={(e) => setBodyBnd(Number(e.target.value) || 0)} />
          </label>
          <label className="ts-calc-field">
            <span>Wick Extreme (Stop)</span>
            <input type="number" step="0.25" value={wickEx} onChange={(e) => setWickEx(Number(e.target.value) || 0)} />
          </label>
          <label className="ts-calc-field">
            <span>Opposing DOL Target</span>
            <input type="number" step="0.25" value={targetPx} onChange={(e) => setTargetPx(Number(e.target.value) || 0)} />
          </label>
        </div>
        <div className="ts-stat-grid">
          <div className="ts-stat"><small>Body Midpoint (Entry)</small><strong>{m.bodyMidpoint.toFixed(2)}</strong></div>
          <div className="ts-stat"><small>Full-Wick Midpoint</small><strong>{m.fullSpanMidpoint.toFixed(2)}</strong></div>
          <div className="ts-stat"><small>Stop Distance</small><strong>{m.stopTicks} ticks</strong></div>
          <div className="ts-stat"><small>Reward / Risk</small><strong>{m.rewardToRisk.toFixed(2)}R ({m.rewardTicks} ticks)</strong></div>
        </div>
      </figure>
    );
  }

  /* 6. Killzone Clock */
  if (kind === 'ts-killzone-clock') {
    return (
      <figure className="ts-figure" data-ts-figure="ts-killzone-clock">
        <div className="ts-figure-head">
          <span className="ts-head-title">
            <Clock size={16} aria-hidden="true" />
            <span>{t('24-Hour New York Session Killzone & ETH/RTH Map')}</span>
          </span>
        </div>
        <svg viewBox="0 0 760 140" className="ts-svg" role="img" aria-label={t('24-Hour New York Session Killzone & ETH/RTH Map')}>
          <rect x="6" y="6" width="748" height="128" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          <rect x="24" y="32" width="166" height="44" rx="6" fill="#F1F5F9" stroke="#CBD5E1" />
          <text x="107" y="58" fontSize="10" fontWeight="700" textAnchor="middle" fill="#475569">{t('Asian ETH (20:00–00:00)')}</text>
          <rect x="202" y="32" width="166" height="44" rx="6" fill="#E0F2FE" stroke="#0284C7" />
          <text x="285" y="58" fontSize="10" fontWeight="800" textAnchor="middle" fill="#0369A1">{t('London (02:00–05:00)')}</text>
          <rect x="380" y="32" width="180" height="44" rx="6" fill="#ECFDF5" stroke="#10B981" />
          <text x="470" y="58" fontSize="10" fontWeight="800" textAnchor="middle" fill="#047857">{t('NY AM RTH (08:30–11:00)')}</text>
          <rect x="572" y="32" width="164" height="44" rx="6" fill="#FEF3C7" stroke="#F59E0B" />
          <text x="654" y="58" fontSize="10" fontWeight="800" textAnchor="middle" fill="#B45309">{t('NY PM (13:30–16:00)')}</text>
          <text x="24" y="106" fontSize="10" fontWeight="600" fill="#475569">{t('Always label ETH overnight highs separately from RTH cash-session highs.')}</text>
        </svg>
      </figure>
    );
  }

  /* 7. LRLR vs HRLR / Gauntlet Boundary */
  if (kind === 'ts-lrlr-gauntlet') {
    return (
      <figure className="ts-figure" data-ts-figure="ts-lrlr-gauntlet">
        <div className="ts-figure-head">
          <span className="ts-head-title">
            <GitCompare size={16} aria-hidden="true" />
            <span>{t('LRLR vs. HRLR Return Paths & Gauntlet Boundary')}</span>
          </span>
        </div>
        <svg viewBox="0 0 760 190" className="ts-svg" role="img" aria-label={t('LRLR vs. HRLR Return Paths & Gauntlet Boundary')}>
          <rect x="6" y="6" width="748" height="178" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          <rect x="20" y="20" width="350" height="150" rx="8" fill="#ECFDF5" stroke="#10B981" />
          <text x="34" y="42" fontSize="11" fontWeight="800" fill="#047857">{t('LRLR RETURN PATH (CLEAN)')}</text>
          <polyline points="40,64 128,88 214,116 330,144" fill="none" stroke="#10B981" strokeWidth="2.8" />
          <text x="34" y="156" fontSize="9.5" fontWeight="600" fill="#065F46">{t('Unobstructed delivery straight to opposing DOL.')}</text>

          <rect x="390" y="20" width="350" height="150" rx="8" fill="#FFFBEB" stroke="#F59E0B" />
          <text x="404" y="42" fontSize="11" fontWeight="800" fill="#B45309">{t('HRLR / GAUNTLET BOUNDARY')}</text>
          <polyline points="410,136 468,84 520,120 578,72 640,110 704,64" fill="none" stroke="#D97706" strokeWidth="2.6" />
          <text x="404" y="156" fontSize="9.5" fontWeight="600" fill="#92400E">{t('Verify down-leg SIBI & body-gap before Gauntlet.')}</text>
        </svg>
      </figure>
    );
  }

  /* 8. Worked Blueprints (2D Candles) */
  if (kind === 'ts-blueprints') {
    return (
      <figure className="ts-figure" data-ts-figure="ts-blueprints">
        <div className="ts-figure-head">
          <span className="ts-head-title">
            <Crosshair size={16} aria-hidden="true" />
            <span>{t('Worked Blueprints: Bearish PDH & Bullish PDL Turtle Soup')}</span>
          </span>
        </div>
        <svg viewBox="0 0 760 215" className="ts-svg" role="img" aria-label={t('Worked Blueprints: Bearish PDH & Bullish PDL Turtle Soup')}>
          <rect x="6" y="6" width="748" height="203" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          <rect x="20" y="20" width="350" height="175" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
          <text x="34" y="42" fontSize="10.5" fontWeight="800" fill="#BE123C">{t('Bearish PDH Turtle Soup (110 -> 112 -> 107)')}</text>
          <line x1="34" y1="88" x2="354" y2="88" stroke="#64748B" strokeDasharray="4 4" />
          <TsCandles
            bars={[
              { o: 96, h: 72, l: 100, c: 76 },
              { o: 76, h: 28, l: 80, c: 68, accent: '#E11D48' },
              { o: 68, h: 64, l: 112, c: 106 },
              { o: 106, h: 78, l: 110, c: 84 },
              { o: 84, h: 80, l: 132, c: 126 },
            ]}
            ox={78}
            oy={46}
            step={52}
            width={15}
          />

          <rect x="390" y="20" width="350" height="175" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
          <text x="404" y="42" fontSize="10.5" fontWeight="800" fill="#047857">{t('Bullish PDL Turtle Soup (Sweep -> MSS -> Up)')}</text>
          <line x1="404" y1="138" x2="724" y2="138" stroke="#64748B" strokeDasharray="4 4" />
          <TsCandles
            bars={[
              { o: 82, h: 78, l: 112, c: 106 },
              { o: 106, h: 100, l: 146, c: 114, accent: '#10B981' },
              { o: 114, h: 72, l: 118, c: 78 },
              { o: 78, h: 74, l: 102, c: 94 },
              { o: 94, h: 48, l: 98, c: 54 },
            ]}
            ox={448}
            oy={42}
            step={52}
            width={15}
          />
        </svg>
      </figure>
    );
  }

  /* 9. 3 Turtle Soup Traps + Hatched Warning */
  if (kind === 'ts-mistakes-comic') {
    const traps = [
      { title: '1. Front-Running 110', trap: 'Shorting before the sweep occurs.', fix: 'Wait for excursion + close back inside.' },
      { title: '2. Fighting Acceptance', trap: 'Fading when bodies close > 110.', fix: 'Skip if body holds beyond the pool.' },
      { title: '3. Chasing Missed Return', trap: 'Forcing late entry after 106 hits.', fix: 'Let missed setups go; wait for next.' },
    ];
    return (
      <figure className="ts-figure" data-ts-figure="ts-mistakes-comic">
        <div className="ts-figure-head">
          <span className="ts-head-title">
            <AlertTriangle size={16} aria-hidden="true" />
            <span>{t('3 Turtle Soup Traps & When NOT to Trade')}</span>
          </span>
        </div>
        <svg viewBox="0 0 760 235" className="ts-svg" role="img" aria-label={t('3 Turtle Soup Traps & When NOT to Trade')}>
          <defs>
            <pattern id={`ts-hatch-${uid}`} width="10" height="10" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="10" stroke="#E11D48" strokeWidth="1.8" strokeOpacity="0.14" />
            </pattern>
          </defs>
          <rect x="6" y="6" width="748" height="223" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          {traps.map((item, idx) => {
            const x = 20 + idx * 244;
            return (
              <g key={item.title}>
                <rect x={x} y="20" width="232" height="148" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
                <text x={x + 12} y="42" fontSize="10.5" fontWeight="800" fill="#0F172A">{t(item.title)}</text>
                <rect x={x + 12} y="54" width="208" height="44" rx="5" fill="#FFF1F2" stroke="#FDA4AF" />
                <text x={x + 20} y="70" fontSize="9" fontWeight="800" fill="#BE123C">{t('✗ TRAP')}</text>
                <text x={x + 20} y="86" fontSize="9" fontWeight="600" fill="#881337">{t(item.trap)}</text>
                <rect x={x + 12} y="106" width="208" height="48" rx="5" fill="#ECFDF5" stroke="#A7F3D0" />
                <text x={x + 20} y="122" fontSize="9" fontWeight="800" fill="#047857">{t('✓ FIX')}</text>
                <text x={x + 20} y="138" fontSize="9" fontWeight="600" fill="#065F46">{t(item.fix)}</text>
              </g>
            );
          })}
          <rect x="20" y="180" width="720" height="34" rx="6" fill={`url(#ts-hatch-${uid})`} stroke="#E11D48" strokeWidth="1.2" />
          <text x="380" y="201" fontSize="10" fontWeight="800" textAnchor="middle" fill="#9F1239">
            {t('WHEN NOT TO TRADE: Never fade a breakout when full candle bodies close and hold beyond the reference level.')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 10. Checklist Meter (Preserved) */
  const pct = Math.round((checkedCount / 6) * 100);
  return (
    <figure className="ts-figure" data-ts-figure="ts-checklist-meter">
      <div className="ts-figure-head">
        <span className="ts-head-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('Visual Gate Readiness Meter')}</span>
        </span>
        <span className="ts-badge">{checkedCount}/6 ({pct}%)</span>
      </div>
      <svg viewBox="0 0 720 48" className="ts-svg" role="img" aria-label={t('Visual Gate Readiness Meter')}>
        <rect x="8" y="10" width="704" height="24" rx="12" fill="var(--rr-paper)" stroke="var(--ts-border)" />
        <rect x="10" y="12" width={Math.max(12, Math.round((pct / 100) * 700))} height="20" rx="10" fill={pct === 100 ? 'var(--ts-emerald)' : 'var(--ts-accent)'} />
      </svg>
    </figure>
  );
}
