import React, { useEffect, useId, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Calculator,
  GitBranch,
  Layers,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { computeDolPriority } from '../utils/drawOnLiquidityMath';
import { DolScene } from './DolScene';

export type DolVisualKind =
  | 'dol-comic-intro'
  | 'dol-3d-compass'
  | 'dol-decision-tree'
  | 'dol-erl-vs-irl-tug'
  | 'dol-priority-scorer'
  | 'dol-mistakes-comic';

const treeScenarios = [
  {
    id: 'swept-ssl',
    label: 'Just Swept Daily SSL',
    nextTarget1: 'Opposing External BSL (EQH / PDH)',
    nextTarget2: 'after LTF Market Structure Shift',
    invalidation1: '15M/1H body close back',
    invalidation2: 'below the swept SSL low',
    phase: 'IRL Launch -> ERL',
  },
  {
    id: 'swept-bsl',
    label: 'Just Swept Weekly BSL',
    nextTarget1: 'Nearest Unmitigated 4H Discount',
    nextTarget2: 'Fair Value Gap (IRL target)',
    invalidation1: '1H displacement body close',
    invalidation2: 'holding above swept BSL',
    phase: 'ERL Sweep -> IRL',
  },
  {
    id: 'mid-disp',
    label: 'Bounced from 4H FVG + MSS',
    nextTarget1: '1H Premium FVG (TP1) ->',
    nextTarget2: '4H Equal Highs EQH (TP2)',
    invalidation1: 'Close below 4H Discount FVG',
    invalidation2: 'consequent encroachment (50%)',
    phase: 'IRL -> Opposing ERL',
  },
  {
    id: 'no-disp',
    label: 'Choppy Range / No Displacement',
    nextTarget1: 'Stand Aside — Wait for Sweep',
    nextTarget2: 'plus clean displacement shift',
    invalidation1: 'Avoid guessing inside',
    invalidation2: '45%–55% mid-range chop',
    phase: 'No Active Draw',
  },
];

const tugSteps = [
  { label: 'Step 1: PDL Swept', note: 'Price sweeps PDL and displaces higher.', x: 110, y: 176 },
  { label: 'Step 2: 4H FVG Pull (IRL)', note: 'Unmitigated 4H FVG pulls price for rebalance first.', x: 280, y: 124 },
  { label: 'Step 3: Launchpad', note: 'Buyers step in at Discount FVG; displacement resumes.', x: 440, y: 100 },
  { label: 'Step 4: EQH Magnet (ERL)', note: 'Stronger External Equal Highs magnet completes the draw.', x: 640, y: 46 },
];

export function DolVisual({
  kind,
  staticOnly = false,
}: {
  kind: DolVisualKind;
  staticOnly?: boolean;
}) {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [treeId, setTreeId] = useState<string>('swept-ssl');
  const [tugStep, setTugStep] = useState<number>(staticOnly ? 3 : 3);
  const [tugPlaying, setTugPlaying] = useState<boolean>(false);

  const [htfAligned, setHtfAligned] = useState<boolean>(true);
  const [hasDisplacement, setHasDisplacement] = useState<boolean>(true);
  const [pathType, setPathType] = useState<'lrlr' | 'hrlr'>('lrlr');
  const [inKillzone, setInKillzone] = useState<boolean>(true);
  const [entryPrice, setEntryPrice] = useState<number>(1.0840);
  const [stopPrice, setStopPrice] = useState<number>(1.0815);
  const [targetPrice, setTargetPrice] = useState<number>(1.0920);

  useEffect(() => {
    if (staticOnly) {
      setTugPlaying(false);
      setTugStep(3);
    }
  }, [staticOnly]);

  useEffect(() => {
    if (!tugPlaying || staticOnly) return;
    const timer = window.setInterval(() => {
      setTugStep((s) => (s + 1) % tugSteps.length);
    }, 1500);
    return () => window.clearInterval(timer);
  }, [tugPlaying, staticOnly]);

  if (kind === 'dol-3d-compass') {
    return <DolScene staticOnly={staticOnly} />;
  }

  /* 1. Study Card: The 3 Universal IRL / ERL Delivery Models (@ICT_GIRL_ + @cashxUSD) */
  if (kind === 'dol-comic-intro') {
    const models = [
      {
        num: '01',
        tag: 'CONTINUATION',
        title: 'IRL -> ERL',
        desc1: 'Retraces into internal FVG, then',
        desc2: 'expands to external liquidity pool.',
        color: '#0D9488',
        bg: '#CCFBF1',
        pts: '18,62 56,22 84,48 118,32 174,10',
      },
      {
        num: '02',
        tag: 'RETRACEMENT',
        title: 'ERL -> IRL',
        desc1: 'Sweeps external high/low, then',
        desc2: 'pulls back to nearest 4H FVG.',
        color: '#0284C7',
        bg: '#E0F2FE',
        pts: '18,58 76,12 104,34 142,46 174,38',
      },
      {
        num: '03',
        tag: 'REVERSAL',
        title: 'ERL -> ERL',
        desc1: 'Major external sweep + MSS flips',
        desc2: 'delivery to the opposite range edge.',
        color: '#E11D48',
        bg: '#FFE4E6',
        pts: '18,56 64,12 96,36 134,54 174,64',
      },
    ];
    return (
      <figure className="dol-figure" data-dol-figure="dol-comic-intro">
        <div className="dol-figure-head">
          <span className="dol-head-title">
            <Layers size={16} aria-hidden="true" />
            <span>{t('Study Card: The 3 Universal IRL / ERL Delivery Models')}</span>
          </span>
          <span className="dol-badge">{t('DOL Compass')}</span>
        </div>
        <svg viewBox="0 0 760 280" className="dol-svg" role="img" aria-label={t('Study Card: The 3 Universal IRL / ERL Delivery Models')}>
          <rect x="6" y="6" width="748" height="268" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          <text x="24" y="32" fontSize="9.5" fontWeight="800" letterSpacing="1.6" fill="#0D9488">
            {t('DRAW ON LIQUIDITY · UNIVERSAL DELIVERY LOOP')}
          </text>
          <text x="24" y="50" fontSize="14" fontWeight="900" fill="#0F172A">
            {t('Every Intraday Target Is Either Internal (FVG) or External (BSL/SSL)')}
          </text>

          {models.map((m, idx) => {
            const x = 22 + idx * 244;
            return (
              <g key={m.num}>
                <rect x={x} y="66" width="232" height="164" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
                <rect x={x + 12} y="76" width="26" height="16" rx="4" fill={m.bg} />
                <text x={x + 25} y="87.5" fontSize="9" fontWeight="800" textAnchor="middle" fill={m.color}>
                  {m.num}
                </text>
                <rect x={x + 114} y="76" width="106" height="16" rx="4" fill="#FFFFFF" stroke="#CBD5E1" />
                <text x={x + 167} y="87.5" fontSize="8.5" fontWeight="800" textAnchor="middle" fill="#334155">
                  {t(m.tag)}
                </text>

                <rect x={x + 12} y="100" width="208" height="72" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
                <line x1={x + 18} y1="112" x2={x + 214} y2="112" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />
                <line x1={x + 18} y1="160" x2={x + 214} y2="160" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />
                <polyline points={m.pts} transform={`translate(${x + 16}, 100)`} fill="none" stroke={m.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

                <text x={x + 12} y="190" fontSize="12" fontWeight="800" fill="#0F172A">
                  {t(m.title)}
                </text>
                <text x={x + 12} y="206" fontSize="9.2" fontWeight="600" fill="#475569">
                  {t(m.desc1)}
                </text>
                <text x={x + 12} y="221" fontSize="9.2" fontWeight="600" fill="#475569">
                  {t(m.desc2)}
                </text>
              </g>
            );
          })}

          <rect x="22" y="240" width="716" height="24" rx="6" fill="#0F172A" />
          <text x="380" y="255.5" fontSize="10" fontWeight="700" textAnchor="middle" fill="#F8FAFC">
            {t('RULE: Pick ONE primary Draw on Liquidity from the HTF chart before looking for an LTF entry.')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 2. Decision Tree (Upgraded Padding & Alignment) */
  if (kind === 'dol-decision-tree') {
    const active = treeScenarios.find((s) => s.id === treeId) || treeScenarios[0];
    return (
      <figure className="dol-figure" data-dol-figure="dol-decision-tree">
        <div className="dol-figure-head">
          <span className="dol-head-title">
            <GitBranch size={16} aria-hidden="true" />
            <span>{t('Interactive DOL Target-Selection Decision Tree')}</span>
          </span>
          <span className="dol-badge">{t(active.phase)}</span>
        </div>
        <div className="dol-controls-row">
          {treeScenarios.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`dol-btn ${item.id === active.id ? 'is-active' : ''}`}
              onClick={() => setTreeId(item.id)}
            >
              {t(item.label)}
            </button>
          ))}
        </div>
        <svg viewBox="0 0 760 185" className="dol-svg" role="img" aria-label={t('Interactive DOL Target-Selection Decision Tree')}>
          <rect x="6" y="6" width="748" height="173" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />

          <rect x="24" y="54" width="190" height="76" rx="8" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="1.6" />
          <text x="38" y="76" fontSize="9.5" fontWeight="800" fill="#1D4ED8">
            {t('CURRENT STATE')}
          </text>
          <text x="38" y="98" fontSize="10.5" fontWeight="800" fill="#0F172A">
            {t(active.label)}
          </text>

          <line x1="214" y1="92" x2="254" y2="92" stroke="#64748B" strokeWidth="2" />
          <polygon points="254,87 262,92 254,97" fill="#64748B" />

          <rect x="262" y="46" width="244" height="92" rx="8" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.6" />
          <text x="276" y="68" fontSize="9.5" fontWeight="800" fill="#047857">
            {t('NEXT LOGICAL TARGET')}
          </text>
          <text x="276" y="92" fontSize="10" fontWeight="700" fill="#0F172A">
            {t(active.nextTarget1)}
          </text>
          <text x="276" y="109" fontSize="10" fontWeight="700" fill="#0F172A">
            {t(active.nextTarget2)}
          </text>

          <line x1="506" y1="92" x2="534" y2="92" stroke="#F59E0B" strokeWidth="2" />
          <polygon points="534,87 542,92 534,97" fill="#F59E0B" />

          <rect x="542" y="46" width="194" height="92" rx="8" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.6" />
          <text x="556" y="68" fontSize="9.5" fontWeight="800" fill="#B45309">
            {t('INVALIDATION')}
          </text>
          <text x="556" y="92" fontSize="9.5" fontWeight="600" fill="#78350F">
            {t(active.invalidation1)}
          </text>
          <text x="556" y="109" fontSize="9.5" fontWeight="600" fill="#78350F">
            {t(active.invalidation2)}
          </text>
        </svg>
      </figure>
    );
  }

  /* 3. IRL Launchpad -> ERL Magnet Sequence */
  if (kind === 'dol-erl-vs-irl-tug') {
    const vis = tugStep + 1;
    const visiblePts = tugSteps.slice(0, vis);
    const poly = visiblePts.map((p) => `${p.x},${p.y}`).join(' ');
    const cur = tugSteps[tugStep] || tugSteps[0];
    return (
      <figure className="dol-figure" data-dol-figure="dol-erl-vs-irl-tug">
        <div className="dol-figure-head">
          <span className="dol-head-title">
            <Activity size={16} aria-hidden="true" />
            <span>{t('IRL Launchpad -> ERL Magnet Sequence')}</span>
          </span>
          <span className="dol-badge">{`Step ${tugStep + 1} / 4`}</span>
        </div>
        {!staticOnly && (
          <div className="dol-controls-row">
            <button type="button" className="dol-btn is-primary" onClick={() => setTugPlaying((p) => !p)}>
              {tugPlaying ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{tugPlaying ? t('Pause') : t('Play')}</span>
            </button>
            <button type="button" className="dol-btn" onClick={() => setTugStep((s) => (s + 1) % tugSteps.length)}>
              {t('Next Step')}
            </button>
            <button type="button" className="dol-btn" onClick={() => { setTugPlaying(false); setTugStep(0); }}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
        <svg viewBox="0 0 760 225" className="dol-svg" role="img" aria-label={t('IRL Launchpad -> ERL Magnet Sequence')}>
          <rect x="6" y="6" width="748" height="213" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          <line x1="36" y1="46" x2="724" y2="46" stroke="#10B981" strokeWidth="2" strokeDasharray="6 4" />
          <text x="44" y="38" fontSize="10.5" fontWeight="800" fill="#047857">
            {t('EXTERNAL DRAW: 4H EQH (ERL)')}
          </text>

          <rect x="470" y="106" width="220" height="28" rx="4" fill="#CCFBF1" stroke="#0D9488" />
          <text x="580" y="124" fontSize="10" fontWeight="800" textAnchor="middle" fill="#0F766E">
            {t('INTERNAL DRAW: 4H FVG (IRL)')}
          </text>

          <line x1="36" y1="178" x2="724" y2="178" stroke="#E11D48" strokeWidth="1.8" strokeDasharray="6 4" />
          <text x="44" y="196" fontSize="10.5" fontWeight="800" fill="#BE123C">
            {t('PDL SWEPT (SSL ORIGIN)')}
          </text>

          <polyline fill="none" stroke="#0284C7" strokeWidth="3" points={poly} />
          {visiblePts.map((pt, idx) => (
            <circle key={pt.label} cx={pt.x} cy={pt.y} r={idx === visiblePts.length - 1 ? 6.5 : 4.5} fill={idx === visiblePts.length - 1 ? '#F59E0B' : '#0284C7'} stroke="#FFFFFF" strokeWidth="1.5" />
          ))}
        </svg>
        <figcaption className="dol-caption">
          <strong>{t(cur.label)}:</strong> {t(cur.note)}
        </figcaption>
      </figure>
    );
  }

  /* 4. Priority Scorer (Preserved) */
  if (kind === 'dol-priority-scorer') {
    const res = computeDolPriority({
      htfBiasAligned: htfAligned,
      hasDisplacement,
      pathType,
      inKillzone,
      entryPrice,
      stopPrice,
      targetPrice,
      tickSize: 0.0001,
    });
    return (
      <figure className="dol-figure" data-dol-figure="dol-priority-scorer">
        <div className="dol-figure-head">
          <span className="dol-head-title">
            <Calculator size={16} aria-hidden="true" />
            <span>{t('Interactive 5-Factor DOL Target Priority Scorer')}</span>
          </span>
          <span className="dol-badge">{res.score}/100 — {res.grade}</span>
        </div>
        <div className="dol-controls-row">
          <button type="button" className={`dol-btn ${htfAligned ? 'is-active' : ''}`} onClick={() => setHtfAligned((v) => !v)}>
            HTF Bias Aligned: {htfAligned ? 'Yes' : 'No'}
          </button>
          <button type="button" className={`dol-btn ${hasDisplacement ? 'is-active' : ''}`} onClick={() => setHasDisplacement((v) => !v)}>
            Displacement Confirmed: {hasDisplacement ? 'Yes' : 'No'}
          </button>
          <button type="button" className={`dol-btn ${pathType === 'lrlr' ? 'is-active' : ''}`} onClick={() => setPathType((p) => (p === 'lrlr' ? 'hrlr' : 'lrlr'))}>
            Path: {pathType.toUpperCase()}
          </button>
          <button type="button" className={`dol-btn ${inKillzone ? 'is-active' : ''}`} onClick={() => setInKillzone((v) => !v)}>
            In Killzone: {inKillzone ? 'Yes' : 'No'}
          </button>
        </div>
        <div className="dol-calc-grid">
          <label className="dol-calc-field">
            <span>Entry Reference</span>
            <input type="number" step="0.0005" value={entryPrice} onChange={(e) => setEntryPrice(Number(e.target.value) || 0)} />
          </label>
          <label className="dol-calc-field">
            <span>Close Invalidation</span>
            <input type="number" step="0.0005" value={stopPrice} onChange={(e) => setStopPrice(Number(e.target.value) || 0)} />
          </label>
          <label className="dol-calc-field">
            <span>Selected DOL Target</span>
            <input type="number" step="0.0005" value={targetPrice} onChange={(e) => setTargetPrice(Number(e.target.value) || 0)} />
          </label>
        </div>
        <div className="dol-stat-grid">
          <div className="dol-stat"><small>Clarity Score</small><strong>{res.score} / 100</strong></div>
          <div className="dol-stat"><small>Classification</small><strong>{res.grade}</strong></div>
          <div className="dol-stat"><small>Reward / Risk</small><strong>{res.rewardToRisk.toFixed(2)}R</strong></div>
          <div className="dol-stat"><small>Target / Stop Ticks</small><strong>{res.rewardTicks} / {res.riskTicks}</strong></div>
        </div>
      </figure>
    );
  }

  /* 5. 3 Target-Selection Traps + Hatched Warning */
  const traps = [
    {
      title: '1. Moving the Goalpost',
      trap: 'Deleting TP right as EQH is tagged.',
      fix: 'Scale out at the pre-planned DOL pool.',
    },
    {
      title: '2. Ignoring Nearby 4H FVG',
      trap: 'Aiming past an unmitigated HTF FVG.',
      fix: 'Expect a reaction at opposing IRL first.',
    },
    {
      title: '3. Fighting Displacement',
      trap: 'Longing against strong bearish displacement.',
      fix: 'Align DOL with the active displacement leg.',
    },
  ];
  return (
    <figure className="dol-figure" data-dol-figure="dol-mistakes-comic">
      <div className="dol-figure-head">
        <span className="dol-head-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('3 Target-Selection Traps & When NOT to Trade')}</span>
        </span>
      </div>
      <svg viewBox="0 0 760 235" className="dol-svg" role="img" aria-label={t('3 Target-Selection Traps & When NOT to Trade')}>
        <defs>
          <pattern id={`dol-hatch-${uid}`} width="10" height="10" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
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
              <text x={x + 20} y="86" fontSize="9" fontWeight="600" fill="#881337">
                {t(item.trap)}
              </text>
              <rect x={x + 12} y="106" width="208" height="48" rx="5" fill="#ECFDF5" stroke="#A7F3D0" />
              <text x={x + 20} y="122" fontSize="9" fontWeight="800" fill="#047857">
                {t('✓ FIX')}
              </text>
              <text x={x + 20} y="138" fontSize="9" fontWeight="600" fill="#065F46">
                {t(item.fix)}
              </text>
            </g>
          );
        })}
        <rect x="20" y="180" width="720" height="34" rx="6" fill={`url(#dol-hatch-${uid})`} stroke="#E11D48" strokeWidth="1.2" />
        <text x="380" y="201" fontSize="10" fontWeight="800" textAnchor="middle" fill="#9F1239">
          {t('WHEN NOT TO TRADE: Stand aside inside 45%–55% Equilibrium when no sweep or displacement is active.')}
        </text>
      </svg>
    </figure>
  );
}
