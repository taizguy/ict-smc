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
import { evaluateEqhEqlCluster } from '../utils/eqhEqlMath';
import { EqhEqlScene } from './EqhEqlScene';

export type EqhEqlVisualKind =
  | 'eq-comic-intro'
  | 'eq-tolerance-band'
  | 'eq-3d-shelf'
  | 'eq-marking-steps'
  | 'eq-sequence-sim'
  | 'eq-calculator'
  | 'eq-shelf-vs-swing'
  | 'eq-session-windows'
  | 'eq-blueprints'
  | 'eq-mistakes-comic'
  | 'eq-checklist-meter';

const checklistGates = [
  'Define fixed tick/pip tolerance before inspecting chart outcomes',
  'Anchor the pool on 15m–4H structure rather than 1m micro-noise',
  'Verify two or more distinct swings separated by a clear pullback',
  'Wait for a real excursion beyond the EQH/EQL shelf',
  'Check candle-body close (reclaim inside vs. acceptance beyond)',
  'Log both sweep reversals and trend breakouts without bias',
];

function EqCandles({
  bars,
  ox,
  oy,
  step = 18,
  width = 8,
  highlightColor = '#06B6D4',
}: {
  bars: { o: number; h: number; l: number; c: number; key?: boolean }[];
  ox: number;
  oy: number;
  step?: number;
  width?: number;
  highlightColor?: string;
}) {
  return (
    <g>
      {bars.map((b, i) => {
        const x = ox + i * step;
        const bull = b.c < b.o;
        const top = oy + Math.min(b.o, b.c);
        const bodyH = Math.max(4, Math.abs(b.c - b.o));
        const fill = b.key ? highlightColor : bull ? '#CBD5E1' : '#334155';
        const stroke = b.key ? '#0E7490' : '#1E293B';
        return (
          <g key={i}>
            <line x1={x} y1={oy + b.h} x2={x} y2={oy + b.l} stroke={stroke} strokeWidth={b.key ? '1.7' : '1.3'} />
            <rect
              x={x - width / 2}
              y={top}
              width={width}
              height={bodyH}
              rx="1.2"
              fill={fill}
              stroke={stroke}
              strokeWidth={b.key ? '1.3' : '0.8'}
            />
          </g>
        );
      })}
    </g>
  );
}

export function EqhEqlVisual({
  kind,
  staticOnly = false,
}: {
  kind: EqhEqlVisualKind;
  staticOnly?: boolean;
}) {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [bandMode, setBandMode] = useState<'exact-eqh' | 'rel-eqh' | 'rel-eql'>('exact-eqh');
  const [simStep, setSimStep] = useState(staticOnly ? 3 : 0);
  const [simPlaying, setSimPlaying] = useState(false);

  const [swingA, setSwingA] = useState(20150);
  const [swingB, setSwingB] = useState(20148.75);
  const [tolerance, setTolerance] = useState(3);
  const [touchCount, setTouchCount] = useState(2);
  const [timeframe, setTimeframe] = useState<'15m' | '1H' | '4H' | 'Daily'>('1H');

  const [blueprint, setBlueprint] = useState<'nq' | 'xau'>('nq');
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

  if (kind === 'eq-3d-shelf') {
    return <EqhEqlScene staticOnly={staticOnly} />;
  }

  /* 1. Study Card: 3 Equal-Level Pool Archetypes */
  if (kind === 'eq-comic-intro') {
    const cards = [
      {
        num: '01',
        tag: 'EXACT EQH',
        title: 'Flat Double / Triple Top',
        desc1: 'Identical highs pack short stops',
        desc2: 'into one thin overhead ceiling.',
        bandY: 16,
        bandH: 10,
        bars: [
          { o: 62, h: 42, l: 66, c: 46 },
          { o: 46, h: 20, l: 48, c: 28, key: true },
          { o: 28, h: 26, l: 58, c: 52 },
          { o: 52, h: 40, l: 56, c: 44 },
          { o: 44, h: 20, l: 46, c: 30, key: true },
          { o: 30, h: 28, l: 64, c: 58 },
        ],
      },
      {
        num: '02',
        tag: 'RELATIVE EQH (reH)',
        title: 'Near-Equal Tolerance Band',
        desc1: 'Highs within ticks still trap',
        desc2: 'the exact same retail stops.',
        bandY: 14,
        bandH: 18,
        bars: [
          { o: 62, h: 42, l: 66, c: 46 },
          { o: 46, h: 24, l: 48, c: 30, key: true },
          { o: 30, h: 28, l: 58, c: 52 },
          { o: 52, h: 38, l: 54, c: 42 },
          { o: 42, h: 16, l: 44, c: 28, key: true },
          { o: 28, h: 26, l: 64, c: 58 },
        ],
      },
      {
        num: '03',
        tag: 'EQUAL LOWS (EQL)',
        title: 'Stacked Sell-Stop Floor',
        desc1: 'Clean support lows invite longs',
        desc2: 'whose stop-losses sit right below.',
        bandY: 54,
        bandH: 14,
        bars: [
          { o: 22, h: 18, l: 44, c: 40 },
          { o: 40, h: 36, l: 64, c: 52, key: true },
          { o: 52, h: 26, l: 54, c: 30 },
          { o: 30, h: 26, l: 48, c: 42 },
          { o: 42, h: 38, l: 64, c: 54, key: true },
          { o: 54, h: 22, l: 56, c: 28 },
        ],
      },
    ];

    return (
      <figure className="eq-figure" data-eq-figure="eq-comic-intro">
        <div className="eq-figure-head">
          <span className="eq-head-title">
            <Layers size={16} aria-hidden="true" />
            <span>{t('Study Card: Equal Highs, Relative Highs & Equal Lows')}</span>
          </span>
          <span className="eq-badge">{t('Pool Archetypes')}</span>
        </div>
        <svg viewBox="0 0 760 285" className="eq-svg" role="img" aria-label={t('Study Card: Equal Highs, Relative Highs & Equal Lows')}>
          <rect x="6" y="6" width="748" height="273" rx="12" fill="#FAF6EE" stroke="#E5DCCB" strokeWidth="1.2" />
          <text x="24" y="32" fontSize="9.5" fontWeight="800" letterSpacing="1.6" fill="#0891B2">
            {t('EQUAL-LEVEL LIQUIDITY · SINGLE-HUE ISOLATION')}
          </text>
          <text x="24" y="50" fontSize="14" fontWeight="800" fill="#1E293B">
            {t('Why Retail "Double Tops & Bottoms" Act as Institutional Magnets')}
          </text>

          {cards.map((c, idx) => {
            const x = 22 + idx * 244;
            return (
              <g key={c.num}>
                <rect x={x} y="64" width="232" height="172" rx="8" fill="#FFFFFF" stroke="#E2D8C5" strokeWidth="1.2" />
                <rect x={x + 10} y="74" width="26" height="16" rx="4" fill="#ECFEFF" stroke="#A5F3FC" />
                <text x={x + 23} y="85.5" fontSize="9" fontWeight="800" textAnchor="middle" fill="#0E7490">
                  {c.num}
                </text>
                <rect x={x + 106} y="74" width="116" height="16" rx="4" fill="#F1F5F9" />
                <text x={x + 164} y="85.5" fontSize="8.5" fontWeight="800" textAnchor="middle" fill="#334155">
                  {t(c.tag)}
                </text>

                <rect x={x + 12} y="98" width="208" height="78" rx="6" fill="#F8FAFC" stroke="#E2E8F0" />
                <rect
                  x={x + 16}
                  y={98 + c.bandY}
                  width="200"
                  height={c.bandH}
                  rx="2"
                  fill="#06B6D4"
                  fillOpacity="0.16"
                  stroke="#06B6D4"
                  strokeWidth="0.9"
                  strokeDasharray="3 2"
                />
                <EqCandles bars={c.bars} ox={x + 42} oy={100} step={30} width={10} />
                <text x={x + 208} y={108 + c.bandY} fontSize="8.5" fontWeight="800" textAnchor="end" fill="#0E7490">
                  $$$
                </text>

                <text x={x + 12} y="196" fontSize="11" fontWeight="800" fill="#0F172A">
                  {t(c.title)}
                </text>
                <text x={x + 12} y="213" fontSize="9.5" fontWeight="600" fill="#475569">
                  {t(c.desc1)}
                </text>
                <text x={x + 12} y="227" fontSize="9.5" fontWeight="600" fill="#475569">
                  {t(c.desc2)}
                </text>
              </g>
            );
          })}

          <rect x="22" y="246" width="716" height="24" rx="6" fill="#0F172A" />
          <text x="380" y="261.5" fontSize="10" fontWeight="700" textAnchor="middle" fill="#F8FAFC">
            {t('KEY IDEA: Cyan candles mark the pool; retail stops stack just beyond the dashed tolerance band.')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 2. Interactive Tolerance Band Lab */
  if (kind === 'eq-tolerance-band') {
    const configs = {
      'exact-eqh': {
        title: 'Exact EQH · 0–2 Ticks Spread',
        rule1: 'Textbook flat resistance high.',
        rule2: 'Highest stop density in narrow band.',
        bandY: 66,
        bandH: 14,
        bars: [
          { o: 162, h: 126, l: 168, c: 132 },
          { o: 132, h: 72, l: 136, c: 84, key: true },
          { o: 84, h: 80, l: 136, c: 128 },
          { o: 128, h: 102, l: 132, c: 108 },
          { o: 108, h: 72, l: 112, c: 86, key: true },
          { o: 86, h: 82, l: 132, c: 124 },
          { o: 124, h: 44, l: 128, c: 76, key: true },
          { o: 76, h: 72, l: 146, c: 140 },
        ],
      },
      'rel-eqh': {
        title: 'Relative EQH (reH) · Tolerance Band',
        rule1: 'Swing 2 misses Swing 1 by a few ticks.',
        rule2: 'Still traps stops; never dismiss reH.',
        bandY: 64,
        bandH: 24,
        bars: [
          { o: 162, h: 128, l: 168, c: 134 },
          { o: 134, h: 76, l: 138, c: 88, key: true },
          { o: 88, h: 84, l: 138, c: 130 },
          { o: 130, h: 104, l: 134, c: 112 },
          { o: 112, h: 68, l: 116, c: 84, key: true },
          { o: 84, h: 80, l: 130, c: 122 },
          { o: 122, h: 42, l: 126, c: 74, key: true },
          { o: 74, h: 70, l: 148, c: 142 },
        ],
      },
      'rel-eql': {
        title: 'Relative EQL (reL) · Sellside Band',
        rule1: 'Near-equal lows attract early longs.',
        rule2: 'Sweep clears stops before bullish MSS.',
        bandY: 142,
        bandH: 24,
        bars: [
          { o: 68, h: 62, l: 108, c: 102 },
          { o: 102, h: 98, l: 156, c: 142, key: true },
          { o: 142, h: 94, l: 146, c: 100 },
          { o: 100, h: 96, l: 126, c: 120 },
          { o: 120, h: 114, l: 162, c: 144, key: true },
          { o: 144, h: 98, l: 148, c: 104 },
          { o: 104, h: 100, l: 186, c: 146, key: true },
          { o: 146, h: 78, l: 150, c: 84 },
        ],
      },
    };
    const active = configs[bandMode];

    return (
      <figure className="eq-figure" data-eq-figure="eq-tolerance-band">
        <div className="eq-figure-head">
          <span className="eq-head-title">
            <Crosshair size={16} aria-hidden="true" />
            <span>{t('Tolerance Band Lab: Exact vs. Relative Equal Levels')}</span>
          </span>
          <span className="eq-badge">{t('reH / reL')}</span>
        </div>
        <div className="eq-controls-row">
          <button type="button" className={`eq-btn ${bandMode === 'exact-eqh' ? 'is-active' : ''}`} onClick={() => setBandMode('exact-eqh')}>
            {t('Exact EQH')}
          </button>
          <button type="button" className={`eq-btn ${bandMode === 'rel-eqh' ? 'is-active' : ''}`} onClick={() => setBandMode('rel-eqh')}>
            {t('Relative EQH (reH)')}
          </button>
          <button type="button" className={`eq-btn ${bandMode === 'rel-eql' ? 'is-active' : ''}`} onClick={() => setBandMode('rel-eql')}>
            {t('Relative EQL (reL)')}
          </button>
        </div>
        <svg viewBox="0 0 760 245" className="eq-svg" role="img" aria-label={t('Tolerance Band Lab: Exact vs. Relative Equal Levels')}>
          <rect x="6" y="6" width="748" height="233" rx="12" fill="#FAF6EE" stroke="#E5DCCB" strokeWidth="1.2" />

          <rect x="20" y="20" width="460" height="205" rx="8" fill="#FFFFFF" stroke="#E2D8C5" />
          <text x="34" y="40" fontSize="10.5" fontWeight="800" fill="#0E7490">
            {t(active.title)}
          </text>
          <rect
            x="32"
            y={active.bandY}
            width="436"
            height={active.bandH}
            rx="3"
            fill="#06B6D4"
            fillOpacity="0.16"
            stroke="#06B6D4"
            strokeWidth="1"
            strokeDasharray="4 3"
          />
          <EqCandles bars={active.bars} ox={68} oy={26} step={48} width={15} />

          <rect x="494" y="20" width="246" height="205" rx="8" fill="#FFFFFF" stroke="#E2D8C5" />
          <rect x="508" y="34" width="218" height="22" rx="5" fill="#ECFEFF" stroke="#A5F3FC" />
          <text x="617" y="49" fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#0E7490">
            {t('TOLERANCE RULES')}
          </text>
          <text x="508" y="82" fontSize="10.5" fontWeight="700" fill="#0F172A">
            {t(`• ${active.rule1}`)}
          </text>
          <text x="508" y="112" fontSize="10.5" fontWeight="700" fill="#0F172A">
            {t(`• ${active.rule2}`)}
          </text>
          <rect x="508" y="144" width="218" height="64" rx="6" fill="#0F172A" />
          <text x="520" y="166" fontSize="9.5" fontWeight="800" fill="#22D3EE">
            {t('PRO TIP')}
          </text>
          <text x="520" y="185" fontSize="9.5" fontWeight="600" fill="#F8FAFC">
            {t('Always measure band width in ticks')}
          </text>
          <text x="520" y="199" fontSize="9.5" fontWeight="600" fill="#F8FAFC">
            {t('before calling a shelf "equal".')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 3. 3-Step Marking Protocol */
  if (kind === 'eq-marking-steps') {
    const steps = [
      {
        num: '01',
        title: 'Start on 15m–4H',
        desc1: 'Filter out 1m wicks; mark clear',
        desc2: 'higher-timeframe swing pairs.',
        bars: [
          { o: 58, h: 16, l: 60, c: 24, key: true },
          { o: 24, h: 20, l: 54, c: 48 },
          { o: 48, h: 16, l: 50, c: 26, key: true },
        ],
      },
      {
        num: '02',
        title: 'Box the Band',
        desc1: 'Connect Swing A & B with a',
        desc2: 'fixed tick tolerance corridor.',
        bars: [
          { o: 58, h: 16, l: 60, c: 24, key: true },
          { o: 24, h: 20, l: 54, c: 48 },
          { o: 48, h: 18, l: 50, c: 28, key: true },
        ],
      },
      {
        num: '03',
        title: 'Wait for Sweep',
        desc1: 'Require excursion beyond shelf',
        desc2: 'plus candle close back inside.',
        bars: [
          { o: 48, h: 18, l: 50, c: 28, key: true },
          { o: 28, h: 6, l: 32, c: 24, key: true },
          { o: 24, h: 20, l: 58, c: 52 },
        ],
      },
    ];
    return (
      <figure className="eq-figure" data-eq-figure="eq-marking-steps">
        <div className="eq-figure-head">
          <span className="eq-head-title">
            <Layers size={16} aria-hidden="true" />
            <span>{t('3-Step EQH / EQL Marking Protocol')}</span>
          </span>
        </div>
        <svg viewBox="0 0 760 220" className="eq-svg" role="img" aria-label={t('3-Step EQH / EQL Marking Protocol')}>
          <rect x="6" y="6" width="748" height="208" rx="12" fill="#FAF6EE" stroke="#E5DCCB" strokeWidth="1.2" />
          {steps.map((s, idx) => {
            const x = 22 + idx * 244;
            return (
              <g key={s.num}>
                <rect x={x} y="22" width="232" height="176" rx="8" fill="#FFFFFF" stroke="#E2D8C5" />
                <circle cx={x + 24} cy="44" r="11" fill="#0E7490" />
                <text x={x + 24} y="48" fontSize="10" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
                  {s.num}
                </text>
                <text x={x + 44} y="48" fontSize="11.5" fontWeight="800" fill="#0F172A">
                  {t(s.title)}
                </text>
                <rect x={x + 14} y="66" width="204" height="74" rx="6" fill="#F8FAFC" stroke="#E2E8F0" />
                <line x1={x + 20} y1="84" x2={x + 212} y2="84" stroke="#06B6D4" strokeWidth="1.4" strokeDasharray="4 3" />
                <EqCandles bars={s.bars} ox={x + 68} oy={68} step={42} width={14} />
                <text x={x + 14} y="160" fontSize="9.5" fontWeight="600" fill="#475569">
                  {t(s.desc1)}
                </text>
                <text x={x + 14} y="175" fontSize="9.5" fontWeight="600" fill="#475569">
                  {t(s.desc2)}
                </text>
              </g>
            );
          })}
        </svg>
      </figure>
    );
  }

  /* 4. 4-Panel Progressive EQH Sweep Strip */
  if (kind === 'eq-sequence-sim') {
    const panels = [
      {
        title: '01. Swing 1 Forms',
        note: 'Initial resistance high set',
        bars: [
          { o: 84, h: 64, l: 88, c: 68 },
          { o: 68, h: 36, l: 72, c: 42, key: true },
          { o: 42, h: 38, l: 76, c: 70 },
        ],
      },
      {
        title: '02. EQH Pool Builds',
        note: 'Second swing matches ceiling',
        bars: [
          { o: 68, h: 36, l: 72, c: 42, key: true },
          { o: 42, h: 38, l: 74, c: 66 },
          { o: 66, h: 36, l: 70, c: 44, key: true },
        ],
      },
      {
        title: '03. Wick Sweep',
        note: 'Buy-stops cleared above',
        bars: [
          { o: 66, h: 36, l: 70, c: 44, key: true },
          { o: 44, h: 40, l: 64, c: 58 },
          { o: 58, h: 14, l: 62, c: 46, key: true },
        ],
      },
      {
        title: '04. Reclaim & Shift',
        note: 'Displacement breaks lower',
        bars: [
          { o: 58, h: 14, l: 62, c: 46, key: true },
          { o: 46, h: 42, l: 82, c: 76 },
          { o: 76, h: 70, l: 98, c: 92 },
        ],
      },
    ];

    return (
      <figure className="eq-figure" data-eq-figure="eq-sequence-sim">
        <div className="eq-figure-head">
          <span className="eq-head-title">
            <Play size={16} aria-hidden="true" />
            <span>{t('4-Step Progressive Sequence: EQH Sweep')}</span>
          </span>
          <span className="eq-badge">{`Step ${simStep + 1} / 4`}</span>
        </div>
        {!staticOnly && (
          <div className="eq-controls-row">
            <button type="button" className="eq-btn is-primary" onClick={() => setSimPlaying((p) => !p)}>
              {simPlaying ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{simPlaying ? t('Pause') : t('Auto-Play')}</span>
            </button>
            <button type="button" className="eq-btn" onClick={() => setSimStep((s) => (s + 1) % 4)}>
              {t('Next Step')}
            </button>
            <button type="button" className="eq-btn" onClick={() => { setSimPlaying(false); setSimStep(0); }}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
        <svg viewBox="0 0 760 220" className="eq-svg" role="img" aria-label={t('4-Step Progressive Sequence: EQH Sweep')}>
          <rect x="6" y="6" width="748" height="208" rx="12" fill="#FAF6EE" stroke="#E5DCCB" strokeWidth="1.2" />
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
                  height="180"
                  rx="8"
                  fill={active ? '#ECFEFF' : '#FFFFFF'}
                  stroke={active ? '#06B6D4' : '#E2D8C5'}
                  strokeWidth={active ? '1.8' : '1'}
                />
                <text x={x + 12} y="40" fontSize="10.5" fontWeight="800" fill={active ? '#0E7490' : '#0F172A'}>
                  {t(p.title)}
                </text>
                <line x1={x + 12} y1="84" x2={x + 160} y2="84" stroke="#06B6D4" strokeWidth="1.3" strokeDasharray="4 3" />
                <EqCandles bars={p.bars} ox={x + 48} oy={48} step={36} width={12} />
                <text x={x + 12} y="184" fontSize="9.5" fontWeight="600" fill="#475569">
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
  if (kind === 'eq-calculator') {
    const res = evaluateEqhEqlCluster({ swingA, swingB, tolerance, touchCount, timeframe });
    return (
      <figure className="eq-figure" data-eq-figure="eq-calculator">
        <div className="eq-figure-head">
          <span className="eq-head-title">
            <Calculator size={16} aria-hidden="true" />
            <span>{t('EQH / EQL Tolerance & Cluster Priority Calculator')}</span>
          </span>
          <span className="eq-badge">{t(res.label)}</span>
        </div>
        <div className="eq-calc-grid">
          <label className="eq-field">
            <span>{t('Swing A')}</span>
            <input type="number" step="0.25" value={swingA} onChange={(e) => setSwingA(Number(e.target.value) || 0)} />
          </label>
          <label className="eq-field">
            <span>{t('Swing B')}</span>
            <input type="number" step="0.25" value={swingB} onChange={(e) => setSwingB(Number(e.target.value) || 0)} />
          </label>
          <label className="eq-field">
            <span>{t('Max Tolerance')}</span>
            <input type="number" step="0.25" min={0.0001} value={tolerance} onChange={(e) => setTolerance(Math.max(0.0001, Number(e.target.value) || 1))} />
          </label>
          <label className="eq-field">
            <span>{t('Touches')}</span>
            <input type="number" min={2} max={6} value={touchCount} onChange={(e) => setTouchCount(Math.max(2, Math.min(6, Number(e.target.value) || 2)))} />
          </label>
          <label className="eq-field">
            <span>{t('Timeframe')}</span>
            <select value={timeframe} onChange={(e) => setTimeframe(e.target.value as '15m' | '1H' | '4H' | 'Daily')}>
              <option value="15m">15m</option>
              <option value="1H">1H</option>
              <option value="4H">4H</option>
              <option value="Daily">Daily</option>
            </select>
          </label>
        </div>
        <div className="eq-metrics-row">
          <div className="eq-metric">
            <div className="eq-metric-label">{t('Measured Spread')}</div>
            <div className="eq-metric-val">{String(res.spread)}</div>
          </div>
          <div className="eq-metric">
            <div className="eq-metric-label">{t('Classification')}</div>
            <div className="eq-metric-val">{t(res.label)}</div>
          </div>
          <div className="eq-metric">
            <div className="eq-metric-label">{t('Priority Score')}</div>
            <div className="eq-metric-val">{`${res.priorityScore} / 100`}</div>
          </div>
        </div>
        <figcaption className="eq-caption">{res.guidance}</figcaption>
      </figure>
    );
  }

  /* 6. Side-by-Side Shelf vs Single Swing vs Trendline */
  if (kind === 'eq-shelf-vs-swing') {
    const items = [
      {
        title: 'EQH / EQL Shelf',
        badge: '★★★ High Density',
        color: '#0891B2',
        bg: '#ECFEFF',
        note: '2+ equal touches stack dense stops.',
        bars: [
          { o: 60, h: 20, l: 62, c: 28, key: true },
          { o: 28, h: 24, l: 56, c: 50 },
          { o: 50, h: 20, l: 54, c: 28, key: true },
        ],
      },
      {
        title: 'Single Isolated Swing',
        badge: '★★ Standard Pool',
        color: '#475569',
        bg: '#F1F5F9',
        note: 'One swing holds moderate stops.',
        bars: [
          { o: 60, h: 40, l: 64, c: 44 },
          { o: 44, h: 16, l: 48, c: 24, key: true },
          { o: 24, h: 22, l: 60, c: 54 },
        ],
      },
      {
        title: 'Diagonal Trendline',
        badge: '★★★ Cascade Fuel',
        color: '#D97706',
        bg: '#FEF3C7',
        note: 'Trailing stops step behind each touch.',
        bars: [
          { o: 30, h: 24, l: 64, c: 56, key: true },
          { o: 56, h: 28, l: 58, c: 34 },
          { o: 34, h: 30, l: 52, c: 44, key: true },
        ],
      },
    ];
    return (
      <figure className="eq-figure" data-eq-figure="eq-shelf-vs-swing">
        <div className="eq-figure-head">
          <span className="eq-head-title">
            <GitCompare size={16} aria-hidden="true" />
            <span>{t('Pool Comparison: Shelf vs. Single Swing vs. Trendline')}</span>
          </span>
        </div>
        <svg viewBox="0 0 760 220" className="eq-svg" role="img" aria-label={t('Pool Comparison: Shelf vs. Single Swing vs. Trendline')}>
          <rect x="6" y="6" width="748" height="208" rx="12" fill="#FAF6EE" stroke="#E5DCCB" strokeWidth="1.2" />
          {items.map((item, idx) => {
            const x = 22 + idx * 244;
            return (
              <g key={item.title}>
                <rect x={x} y="22" width="232" height="176" rx="8" fill="#FFFFFF" stroke="#E2D8C5" />
                <text x={x + 14} y="44" fontSize="11.5" fontWeight="800" fill="#0F172A">
                  {t(item.title)}
                </text>
                <rect x={x + 14} y="52" width="112" height="16" rx="4" fill={item.bg} />
                <text x={x + 70} y="63.5" fontSize="8.8" fontWeight="800" textAnchor="middle" fill={item.color}>
                  {t(item.badge)}
                </text>
                <rect x={x + 14} y="76" width="204" height="74" rx="6" fill="#F8FAFC" stroke="#E2E8F0" />
                <EqCandles bars={item.bars} ox={x + 68} oy={78} step={42} width={14} />
                <text x={x + 14} y="176" fontSize="9.5" fontWeight="600" fill="#475569">
                  {t(item.note)}
                </text>
              </g>
            );
          })}
        </svg>
      </figure>
    );
  }

  /* 7. NY-Time EQH/EQL Session Ribbon */
  if (kind === 'eq-session-windows') {
    return (
      <figure className="eq-figure" data-eq-figure="eq-session-windows">
        <div className="eq-figure-head">
          <span className="eq-head-title">
            <Clock size={16} aria-hidden="true" />
            <span>{t('NY-Time (ET) Session Windows for EQH / EQL Sweeps')}</span>
          </span>
        </div>
        <svg viewBox="0 0 760 220" className="eq-svg" role="img" aria-label={t('NY-Time (ET) Session Windows for EQH / EQL Sweeps')}>
          <rect x="6" y="6" width="748" height="208" rx="12" fill="#FAF6EE" stroke="#E5DCCB" strokeWidth="1.2" />

          <rect x="24" y="24" width="224" height="172" rx="8" fill="#FFFFFF" stroke="#E2D8C5" />
          <rect x="34" y="34" width="204" height="20" rx="4" fill="#ECFEFF" />
          <text x="42" y="48" fontSize="9.5" fontWeight="800" fill="#0E7490">
            {t('20:00–00:00 ET · ASIA BUILD')}
          </text>
          <EqCandles
            bars={[
              { o: 76, h: 46, l: 80, c: 52, key: true },
              { o: 52, h: 48, l: 78, c: 72 },
              { o: 72, h: 46, l: 76, c: 50, key: true },
            ]}
            ox={88}
            oy={68}
            step={36}
            width={13}
          />
          <text x="34" y="176" fontSize="9.5" fontWeight="600" fill="#475569">
            {t('Tight range forms clean Asia EQH/EQL')}
          </text>

          <rect x="268" y="24" width="224" height="172" rx="8" fill="#FFFFFF" stroke="#E2D8C5" />
          <rect x="278" y="34" width="204" height="20" rx="4" fill="#FEF3C7" />
          <text x="286" y="48" fontSize="9.5" fontWeight="800" fill="#B45309">
            {t('02:00–05:00 ET · LONDON RAID')}
          </text>
          <EqCandles
            bars={[
              { o: 68, h: 46, l: 72, c: 50 },
              { o: 50, h: 20, l: 54, c: 44, key: true },
              { o: 44, h: 40, l: 78, c: 72 },
            ]}
            ox={332}
            oy={68}
            step={36}
            width={13}
          />
          <text x="278" y="176" fontSize="9.5" fontWeight="600" fill="#475569">
            {t('London spikes Asia EQH before shifting')}
          </text>

          <rect x="512" y="24" width="224" height="172" rx="8" fill="#FFFFFF" stroke="#E2D8C5" />
          <rect x="522" y="34" width="204" height="20" rx="4" fill="#ECFDF5" />
          <text x="530" y="48" fontSize="9.5" fontWeight="800" fill="#047857">
            {t('08:30–11:00 ET · NY AM SWEEP')}
          </text>
          <EqCandles
            bars={[
              { o: 64, h: 44, l: 68, c: 48 },
              { o: 48, h: 18, l: 52, c: 42, key: true },
              { o: 42, h: 38, l: 86, c: 80 },
            ]}
            ox={576}
            oy={68}
            step={36}
            width={13}
          />
          <text x="522" y="176" fontSize="9.5" fontWeight="600" fill="#475569">
            {t('NY Open clears London EQH/EQL')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 8. Case Study with Inset Wireframe */
  if (kind === 'eq-blueprints') {
    const isNq = blueprint === 'nq';
    const bars = isNq
      ? [
          { o: 162, h: 126, l: 168, c: 132 },
          { o: 132, h: 78, l: 136, c: 90, key: true },
          { o: 90, h: 86, l: 138, c: 130 },
          { o: 130, h: 78, l: 134, c: 92, key: true },
          { o: 92, h: 88, l: 124, c: 118 },
          { o: 118, h: 42, l: 122, c: 82, key: true },
          { o: 82, h: 78, l: 148, c: 142 },
          { o: 142, h: 136, l: 196, c: 188 },
        ]
      : [
          { o: 76, h: 70, l: 112, c: 106 },
          { o: 106, h: 100, l: 158, c: 142, key: true },
          { o: 142, h: 102, l: 146, c: 108 },
          { o: 108, h: 104, l: 158, c: 144, key: true },
          { o: 144, h: 112, l: 148, c: 118 },
          { o: 118, h: 114, l: 188, c: 146, key: true },
          { o: 146, h: 92, l: 150, c: 98 },
          { o: 98, h: 58, l: 102, c: 64 },
        ];

    return (
      <figure className="eq-figure" data-eq-figure="eq-blueprints">
        <div className="eq-figure-head">
          <span className="eq-head-title">
            <BookOpen size={16} aria-hidden="true" />
            <span>{t('Case Study: NQ 15m EQH vs. XAU/USD 1H EQL')}</span>
          </span>
        </div>
        <div className="eq-controls-row">
          <button type="button" className={`eq-btn ${isNq ? 'is-active' : ''}`} onClick={() => setBlueprint('nq')}>
            {t('NQ 15m · EQH Sweep')}
          </button>
          <button type="button" className={`eq-btn ${!isNq ? 'is-active' : ''}`} onClick={() => setBlueprint('xau')}>
            {t('XAU/USD 1H · EQL Sweep')}
          </button>
        </div>
        <svg viewBox="0 0 760 275" className="eq-svg" role="img" aria-label={t('Case Study: NQ 15m EQH vs. XAU/USD 1H EQL')}>
          <rect x="6" y="6" width="748" height="263" rx="12" fill="#FAF6EE" stroke="#E5DCCB" strokeWidth="1.2" />

          {/* Inset Theory Wireframe */}
          <rect x="22" y="22" width="168" height="92" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeDasharray="3 2" />
          <text x="32" y="38" fontSize="8.5" fontWeight="800" fill="#64748B">
            {t('MODEL INSET')}
          </text>
          <line x1="32" y1={isNq ? 58 : 88} x2="178" y2={isNq ? 58 : 88} stroke="#06B6D4" strokeWidth="1.4" strokeDasharray="3 3" />
          <polyline
            points={isNq ? '36,96 64,58 84,82 104,58 124,42 168,98' : '36,48 64,88 84,64 104,88 124,102 168,46'}
            fill="none"
            stroke="#0F172A"
            strokeWidth="2"
          />

          {/* Live-style Chart Canvas */}
          <rect x="204" y="22" width="534" height="232" rx="8" fill="#FFFFFF" stroke="#E2D8C5" />
          <rect
            x="216"
            y={isNq ? 96 : 172}
            width="510"
            height="14"
            rx="2"
            fill="#06B6D4"
            fillOpacity="0.16"
            stroke="#06B6D4"
            strokeWidth="1"
            strokeDasharray="4 3"
          />
          <text x="718" y={isNq ? 88 : 200} fontSize="9.5" fontWeight="800" textAnchor="end" fill="#0E7490">
            {isNq ? t('NQ 15m EQH Shelf ($$$)') : t('XAU/USD 1H EQL Shelf ($$$)')}
          </text>

          <EqCandles bars={bars} ox={252} oy={26} step={62} width={16} />

          <circle cx="562" cy={isNq ? 68 : 214} r="9" fill="#0E7490" />
          <text x="562" y={(isNq ? 68 : 214) + 3.5} fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
            1
          </text>
          <circle cx="686" cy={isNq ? 214 : 90} r="9" fill="#10B981" />
          <text x="686" y={(isNq ? 214 : 90) + 3.5} fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
            2
          </text>
        </svg>
      </figure>
    );
  }

  /* 9. 3 EQH/EQL Traps + Hatched Warning */
  if (kind === 'eq-mistakes-comic') {
    const traps = [
      {
        title: '1. Ignoring Near-Equal Highs',
        trap1: 'Skipping a pool because Swing 2',
        trap2: 'misses Swing 1 by 2 ticks.',
        fix1: 'Use a tolerance band to catch',
        fix2: 'Relative Equal Highs (reH).',
      },
      {
        title: '2. Forcing 1m Equal Highs',
        trap1: 'Treating random 1m double tops',
        trap2: 'as primary HTF targets.',
        fix1: 'Prioritize 15m–4H EQH/EQL and',
        fix2: 'Asia/London session highs.',
      },
      {
        title: '3. Entering Before the Sweep',
        trap1: 'Shorting right at the EQH line',
        trap2: 'before overhead stops clear.',
        fix1: 'Wait for excursion above EQH',
        fix2: 'plus a close back inside.',
      },
    ];
    return (
      <figure className="eq-figure" data-eq-figure="eq-mistakes-comic">
        <div className="eq-figure-head">
          <span className="eq-head-title">
            <AlertTriangle size={16} aria-hidden="true" />
            <span>{t('3 EQH / EQL Traps & When NOT to Trade')}</span>
          </span>
        </div>
        <svg viewBox="0 0 760 235" className="eq-svg" role="img" aria-label={t('3 EQH / EQL Traps & When NOT to Trade')}>
          <defs>
            <pattern id={`eq-hatch-${uid}`} width="10" height="10" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="10" stroke="#E11D48" strokeWidth="1.8" strokeOpacity="0.14" />
            </pattern>
          </defs>
          <rect x="6" y="6" width="748" height="223" rx="12" fill="#FAF6EE" stroke="#E5DCCB" strokeWidth="1.2" />

          {traps.map((item, idx) => {
            const x = 20 + idx * 244;
            return (
              <g key={item.title}>
                <rect x={x} y="20" width="232" height="148" rx="8" fill="#FFFFFF" stroke="#E2D8C5" />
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

          <rect x="20" y="180" width="720" height="34" rx="6" fill={`url(#eq-hatch-${uid})`} stroke="#E11D48" strokeWidth="1.2" />
          <text x="380" y="201" fontSize="10" fontWeight="800" textAnchor="middle" fill="#9F1239">
            {t('WHEN NOT TO TRADE: Never short an EQH shelf before the stops above it are actually swept.')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 10. Checklist Meter (Preserved) */
  const passed = checked.filter(Boolean).length;
  const pct = Math.round((passed / checklistGates.length) * 100);
  return (
    <figure className="eq-figure" data-eq-figure="eq-checklist-meter">
      <div className="eq-figure-head">
        <span className="eq-head-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('Pre-Replay EQH / EQL 6-Gate Checklist')}</span>
        </span>
        <span className="eq-badge">{`${passed} / ${checklistGates.length} (${pct}%)`}</span>
      </div>
      <div className="eq-checklist">
        {checklistGates.map((gate, i) => (
          <label key={gate} className="eq-check-item">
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
      <div className="eq-meter-track" aria-hidden="true">
        <div className="eq-meter-fill" style={{ width: `${pct}%` }} />
      </div>
      <figcaption className="eq-caption">{t('Check all six gates before counting an EQH or EQL study.')}</figcaption>
    </figure>
  );
}
