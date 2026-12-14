import React, { useState } from 'react';
import {
  Activity,
  CheckSquare,
  GitMerge,
  Layers,
  PlayCircle,
  Repeat,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import {
  calculateArrayOverlap,
  evaluateDealingRangeLocation,
  recommendPdArraysForRegime,
  type DealingDirection,
  type MarketRegime,
} from '../utils/pdArraysComparedMath';

export const PdArraysComparedHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="pac-card" data-pac-figure="hero">
      <div className="pac-card-head">
        <div className="pac-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Four PD Array Archetypes on One Price Map (Synthetic Atlas)')}</span>
        </div>
      </div>
      <svg
        viewBox="0 0 760 250"
        className="pac-svg"
        role="img"
        aria-label={t('Four PD array archetypes: FVG, Order Block, Breaker Block, and IFVG')}
      >
        <rect x="8" y="8" width="744" height="234" rx="12" fill="var(--rr-paper)" stroke="var(--pac-border)" />

        {/* Panel 1: FVG */}
        <rect x="22" y="24" width="168" height="202" rx="10" fill="var(--pac-indigo-bg)" stroke="var(--pac-indigo)" />
        <text x="106" y="46" textAnchor="middle" fill="var(--pac-ink)" fontSize="13" fontWeight="700">
          {t('1. Fresh FVG')}
        </text>
        <rect x="40" y="96" width="132" height="44" rx="4" fill="var(--pac-indigo)" fillOpacity="0.18" stroke="var(--pac-indigo)" strokeDasharray="4 3" />
        <line x1="60" y1="128" x2="60" y2="178" stroke="var(--pac-emerald)" strokeWidth="2" />
        <rect x="53" y="140" width="14" height="28" rx="2" fill="var(--pac-emerald)" />
        <line x1="106" y1="68" x2="106" y2="152" stroke="var(--pac-emerald)" strokeWidth="2" />
        <rect x="99" y="78" width="14" height="66" rx="2" fill="var(--pac-emerald)" />
        <line x1="152" y1="60" x2="152" y2="96" stroke="var(--pac-emerald)" strokeWidth="2" />
        <rect x="145" y="66" width="14" height="24" rx="2" fill="var(--pac-emerald)" />
        <line x1="40" y1="118" x2="172" y2="118" stroke="var(--pac-indigo)" strokeWidth="1.5" />
        <text x="106" y="196" textAnchor="middle" fill="var(--pac-muted)" fontSize="11">
          {t('3-candle price void')}
        </text>
        <text x="106" y="213" textAnchor="middle" fill="var(--pac-indigo)" fontSize="11" fontWeight="600">
          {t('Anchor: 50% CE')}
        </text>

        {/* Panel 2: Order Block */}
        <rect x="204" y="24" width="168" height="202" rx="10" fill="var(--pac-emerald-bg)" stroke="var(--pac-emerald)" />
        <text x="288" y="46" textAnchor="middle" fill="var(--pac-ink)" fontSize="13" fontWeight="700">
          {t('2. Order Block')}
        </text>
        <rect x="222" y="128" width="132" height="46" rx="4" fill="var(--pac-emerald)" fillOpacity="0.18" stroke="var(--pac-emerald)" />
        <line x1="252" y1="126" x2="252" y2="176" stroke="var(--pac-crimson)" strokeWidth="2" />
        <rect x="244" y="132" width="16" height="36" rx="2" fill="var(--pac-crimson)" />
        <line x1="292" y1="74" x2="292" y2="146" stroke="var(--pac-emerald)" strokeWidth="2" />
        <rect x="284" y="84" width="16" height="54" rx="2" fill="var(--pac-emerald)" />
        <line x1="332" y1="62" x2="332" y2="98" stroke="var(--pac-emerald)" strokeWidth="2" />
        <rect x="324" y="68" width="16" height="24" rx="2" fill="var(--pac-emerald)" />
        <text x="288" y="196" textAnchor="middle" fill="var(--pac-muted)" fontSize="11">
          {t('Last opposing candle')}
        </text>
        <text x="288" y="213" textAnchor="middle" fill="var(--pac-emerald)" fontSize="11" fontWeight="600">
          {t('Anchor: Open & 50% MT')}
        </text>

        {/* Panel 3: Breaker Block */}
        <rect x="386" y="24" width="168" height="202" rx="10" fill="var(--pac-amber-bg)" stroke="var(--pac-amber)" />
        <text x="470" y="46" textAnchor="middle" fill="var(--pac-ink)" fontSize="13" fontWeight="700">
          {t('3. Breaker Block')}
        </text>
        <rect x="404" y="96" width="132" height="34" rx="4" fill="var(--pac-amber)" fillOpacity="0.2" stroke="var(--pac-amber)" />
        <line x1="426" y1="94" x2="426" y2="132" stroke="var(--pac-emerald)" strokeWidth="2" />
        <rect x="419" y="100" width="14" height="24" rx="2" fill="var(--pac-emerald)" />
        <line x1="466" y1="126" x2="466" y2="174" stroke="var(--pac-crimson)" strokeWidth="2" />
        <rect x="459" y="132" width="14" height="34" rx="2" fill="var(--pac-crimson)" />
        <line x1="510" y1="68" x2="510" y2="156" stroke="var(--pac-emerald)" strokeWidth="2" />
        <rect x="503" y="76" width="14" height="72" rx="2" fill="var(--pac-emerald)" />
        <text x="470" y="196" textAnchor="middle" fill="var(--pac-muted)" fontSize="11">
          {t('Swept + broken OB')}
        </text>
        <text x="470" y="213" textAnchor="middle" fill="var(--pac-amber)" fontSize="11" fontWeight="600">
          {t('Role: Flipped S/R')}
        </text>

        {/* Panel 4: IFVG */}
        <rect x="568" y="24" width="168" height="202" rx="10" fill="var(--pac-cyan-bg)" stroke="var(--pac-cyan)" />
        <text x="652" y="46" textAnchor="middle" fill="var(--pac-ink)" fontSize="13" fontWeight="700">
          {t('4. Inverse FVG')}
        </text>
        <rect x="586" y="104" width="132" height="34" rx="4" fill="var(--pac-cyan)" fillOpacity="0.2" stroke="var(--pac-cyan)" />
        <line x1="606" y1="92" x2="606" y2="148" stroke="var(--pac-crimson)" strokeWidth="2" />
        <rect x="599" y="100" width="14" height="38" rx="2" fill="var(--pac-crimson)" />
        <line x1="646" y1="68" x2="646" y2="150" stroke="var(--pac-emerald)" strokeWidth="2" />
        <rect x="639" y="76" width="14" height="66" rx="2" fill="var(--pac-emerald)" />
        <path d="M680 86 L680 104 L710 74" fill="none" stroke="var(--pac-cyan)" strokeWidth="2.4" strokeLinecap="round" />
        <text x="652" y="196" textAnchor="middle" fill="var(--pac-muted)" fontSize="11">
          {t('Violated FVG flipped')}
        </text>
        <text x="652" y="213" textAnchor="middle" fill="var(--pac-cyan)" fontSize="11" fontWeight="600">
          {t('Trigger: Body close')}
        </text>
      </svg>
      <figcaption className="pac-caption">
        {t('All four PD arrays map segments of OHLC price legs: FVG and OB mark fresh continuation zones, whereas Breaker and IFVG mark broken zones whose directional role has inverted.')}
      </figcaption>
    </figure>
  );
};

export const PdArraysComparedMatrixDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="pac-card" data-pac-figure="matrix">
      <div className="pac-card-head">
        <div className="pac-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Boundary Precision: Proximal Edge, 50% Midpoint & Invalidation Line')}</span>
        </div>
      </div>
      <svg
        viewBox="0 0 760 220"
        className="pac-svg"
        role="img"
        aria-label={t('Comparison of proximal edge, 50% midpoint, and invalidation boundary across PD arrays')}
      >
        <rect x="8" y="8" width="744" height="204" rx="12" fill="var(--rr-paper)" stroke="var(--pac-border)" />

        {/* Left: Imbalance Zones (FVG & IFVG) */}
        <rect x="24" y="24" width="346" height="172" rx="10" fill="var(--pac-indigo-bg)" stroke="var(--pac-indigo)" />
        <text x="197" y="48" textAnchor="middle" fill="var(--pac-ink)" fontSize="13" fontWeight="700">
          {t('Gap-Based Arrays (FVG & IFVG)')}
        </text>
        <rect x="52" y="72" width="160" height="80" rx="4" fill="var(--pac-indigo)" fillOpacity="0.16" stroke="var(--pac-indigo)" />
        <line x1="52" y1="112" x2="212" y2="112" stroke="var(--pac-indigo)" strokeWidth="2" strokeDasharray="5 3" />
        <text x="224" y="78" fill="var(--pac-ink)" fontSize="11" fontWeight="600">{t('Proximal Edge (1st Touch)')}</text>
        <text x="224" y="116" fill="var(--pac-indigo)" fontSize="11" fontWeight="700">{t('50% Consequent Encroachment')}</text>
        <text x="224" y="152" fill="var(--pac-crimson)" fontSize="11" fontWeight="600">{t('Distal Edge (Body-Close Flip)')}</text>
        <text x="197" y="182" textAnchor="middle" fill="var(--pac-muted)" fontSize="11">
          {t('Closing past distal edge turns FVG into IFVG')}
        </text>

        {/* Right: Candle-Block Zones (OB & Breaker) */}
        <rect x="390" y="24" width="346" height="172" rx="10" fill="var(--pac-emerald-bg)" stroke="var(--pac-emerald)" />
        <text x="563" y="48" textAnchor="middle" fill="var(--pac-ink)" fontSize="13" fontWeight="700">
          {t('Candle-Based Arrays (OB & Breaker)')}
        </text>
        <rect x="418" y="72" width="160" height="80" rx="4" fill="var(--pac-emerald)" fillOpacity="0.16" stroke="var(--pac-emerald)" />
        <line x1="418" y1="112" x2="578" y2="112" stroke="var(--pac-emerald)" strokeWidth="2" strokeDasharray="5 3" />
        <text x="590" y="78" fill="var(--pac-ink)" fontSize="11" fontWeight="600">{t('Candle Open / High Border')}</text>
        <text x="590" y="116" fill="var(--pac-emerald)" fontSize="11" fontWeight="700">{t('50% Mean Threshold')}</text>
        <text x="590" y="152" fill="var(--pac-crimson)" fontSize="11" fontWeight="600">{t('Far Extreme (Sweep / Flip)')}</text>
        <text x="563" y="182" textAnchor="middle" fill="var(--pac-muted)" fontSize="11">
          {t('Sweep + body close past OB flips it into Breaker')}
        </text>
      </svg>
      <figcaption className="pac-caption">
        {t('Every PD array pairs a first-touch boundary, an interior 50% midpoint (CE for gaps, Mean Threshold for blocks), and a distal invalidation edge governed by candle-body closes.')}
      </figcaption>
    </figure>
  );
};

export const PdArraysComparedEvolutionDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="pac-card" data-pac-figure="evolution">
      <div className="pac-card-head">
        <div className="pac-card-title">
          <Repeat size={16} aria-hidden="true" />
          <span>{t('Structural Evolution: Fresh Array -> Body-Close Break -> Flipped Array')}</span>
        </div>
      </div>
      <svg
        viewBox="0 0 760 225"
        className="pac-svg"
        role="img"
        aria-label={t('Evolution paths from Order Block to Breaker and from FVG to Inverse FVG')}
      >
        <rect x="8" y="8" width="744" height="209" rx="12" fill="var(--rr-paper)" stroke="var(--pac-border)" />

        {/* Row 1: OB -> Breaker */}
        <rect x="24" y="24" width="212" height="74" rx="9" fill="var(--pac-emerald-bg)" stroke="var(--pac-emerald)" />
        <text x="130" y="52" textAnchor="middle" fill="var(--pac-ink)" fontSize="12" fontWeight="700">{t('Fresh Bearish OB')}</text>
        <text x="130" y="76" textAnchor="middle" fill="var(--pac-muted)" fontSize="11">{t('Up-candle before drop')}</text>

        <path d="M242 61 L274 61" stroke="var(--pac-ink)" strokeWidth="2" />
        <polygon points="274,56 284,61 274,66" fill="var(--pac-ink)" />

        <rect x="290" y="24" width="190" height="74" rx="9" fill="var(--pac-crimson-bg)" stroke="var(--pac-crimson)" />
        <text x="385" y="52" textAnchor="middle" fill="var(--pac-ink)" fontSize="12" fontWeight="700">{t('Sweep + Body Close')}</text>
        <text x="385" y="76" textAnchor="middle" fill="var(--pac-muted)" fontSize="11">{t('Low swept; body closes above')}</text>

        <path d="M486 61 L518 61" stroke="var(--pac-ink)" strokeWidth="2" />
        <polygon points="518,56 528,61 518,66" fill="var(--pac-ink)" />

        <rect x="534" y="24" width="202" height="74" rx="9" fill="var(--pac-amber-bg)" stroke="var(--pac-amber)" />
        <text x="635" y="52" textAnchor="middle" fill="var(--pac-ink)" fontSize="10.5" fontWeight="700">{t('Bullish Breaker Block')}</text>
        <text x="635" y="76" textAnchor="middle" fill="var(--pac-amber)" fontSize="10" fontWeight="600">{t('Retested from above as support')}</text>

        {/* Row 2: FVG -> IFVG */}
        <rect x="24" y="124" width="212" height="74" rx="9" fill="var(--pac-indigo-bg)" stroke="var(--pac-indigo)" />
        <text x="130" y="152" textAnchor="middle" fill="var(--pac-ink)" fontSize="12" fontWeight="700">{t('Fresh Bearish FVG')}</text>
        <text x="130" y="176" textAnchor="middle" fill="var(--pac-muted)" fontSize="11">{t('3-candle sell-side void')}</text>

        <path d="M242 161 L274 161" stroke="var(--pac-ink)" strokeWidth="2" />
        <polygon points="274,156 284,161 274,166" fill="var(--pac-ink)" />

        <rect x="290" y="124" width="190" height="74" rx="9" fill="var(--pac-crimson-bg)" stroke="var(--pac-crimson)" />
        <text x="385" y="152" textAnchor="middle" fill="var(--pac-ink)" fontSize="12" fontWeight="700">{t('Body-Close Breach')}</text>
        <text x="385" y="176" textAnchor="middle" fill="var(--pac-muted)" fontSize="11">{t('Candle closes cleanly past gap')}</text>

        <path d="M486 161 L518 161" stroke="var(--pac-ink)" strokeWidth="2" />
        <polygon points="518,156 528,161 518,166" fill="var(--pac-ink)" />

        <rect x="534" y="124" width="202" height="74" rx="9" fill="var(--pac-cyan-bg)" stroke="var(--pac-cyan)" />
        <text x="635" y="152" textAnchor="middle" fill="var(--pac-ink)" fontSize="12" fontWeight="700">{t('Bullish Inverse FVG')}</text>
        <text x="635" y="176" textAnchor="middle" fill="var(--pac-cyan)" fontSize="11" fontWeight="600">{t('Flipped gap caps/supports')}</text>
      </svg>
      <figcaption className="pac-caption">
        {t('Breakers and IFVGs are not separate species—they are invalidated Order Blocks and Fair Value Gaps whose directional role inverted after a candle-body break.')}
      </figcaption>
    </figure>
  );
};

export const PdArraysComparedOverlapDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="pac-card" data-pac-figure="overlap">
      <div className="pac-card-head">
        <div className="pac-card-title">
          <GitMerge size={16} aria-hidden="true" />
          <span>{t('Unicorn Overlap Interval Math (Same-Leg Precision, Not Double Evidence)')}</span>
        </div>
      </div>
      <svg
        viewBox="0 0 760 220"
        className="pac-svg"
        role="img"
        aria-label={t('Geometric intersection between a Breaker Block and an FVG forming a Unicorn zone')}
      >
        <rect x="8" y="8" width="744" height="204" rx="12" fill="var(--rr-paper)" stroke="var(--pac-border)" />

        {/* Price Axis */}
        <line x1="78" y1="32" x2="78" y2="188" stroke="var(--pac-border)" strokeWidth="1.5" />
        <text x="68" y="42" textAnchor="end" className="mono" fill="var(--pac-muted)" fontSize="11">100.95</text>
        <text x="68" y="72" textAnchor="end" className="mono" fill="var(--pac-amber)" fontSize="11" fontWeight="700">100.80</text>
        <text x="68" y="138" textAnchor="end" className="mono" fill="var(--pac-indigo)" fontSize="11" fontWeight="700">100.35</text>
        <text x="68" y="170" textAnchor="end" className="mono" fill="var(--pac-muted)" fontSize="11">100.20</text>

        {/* Breaker Band [100.20, 100.80] */}
        <rect x="96" y="68" width="180" height="100" rx="6" fill="var(--pac-amber)" fillOpacity="0.18" stroke="var(--pac-amber)" strokeWidth="1.8" />
        <text x="186" y="156" textAnchor="middle" fill="var(--pac-ink)" fontSize="12" fontWeight="700">{t('Breaker: 100.20–100.80')}</text>

        {/* FVG Band [100.35, 100.95] */}
        <rect x="292" y="36" width="180" height="100" rx="6" fill="var(--pac-indigo)" fillOpacity="0.18" stroke="var(--pac-indigo)" strokeWidth="1.8" />
        <text x="382" y="58" textAnchor="middle" fill="var(--pac-ink)" fontSize="12" fontWeight="700">{t('FVG: 100.35–100.95')}</text>

        {/* Intersection Band [100.35, 100.80] */}
        <rect x="488" y="68" width="240" height="68" rx="6" fill="var(--pac-emerald)" fillOpacity="0.22" stroke="var(--pac-emerald)" strokeWidth="2.2" />
        <text x="608" y="96" textAnchor="middle" fill="var(--pac-ink)" fontSize="12" fontWeight="700">
          {t('Overlap: [100.35, 100.80]')}
        </text>
        <text x="608" y="116" textAnchor="middle" className="mono" fill="var(--pac-emerald)" fontSize="11" fontWeight="700">
          {t('Width 0.45 | Mid 100.575')}
        </text>

        <text x="380" y="192" textAnchor="middle" fill="var(--pac-muted)" fontSize="9.5">
          {t('Synthetic example: Intersection = [max(lowA, lowB), min(highA, highB)]. Refines entry band; never doubles independent probability.')}
        </text>
      </svg>
      <figcaption className="pac-caption">
        {t('When a Breaker and an FVG share the same reversal leg, their overlap interval narrows the target zone—keep risk anchored beyond the structural swing extreme.')}
      </figcaption>
    </figure>
  );
};

export const PdArraysComparedSequenceSimulator: React.FC<{ staticOnly?: boolean }> = ({
  staticOnly = false,
}) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);

  const stages = [
    {
      label: '1. HTF Bias & Dealing Range',
      title: 'Split the swing at 50% Equilibrium',
      desc: 'Define RangeLow and RangeHigh on the 4H/1H leg first. Bullish candidates belong below 50% (Discount); bearish candidates belong above 50% (Premium).',
      tag: 'Filter: Location First',
    },
    {
      label: '2. Regime & Sweep Check',
      title: 'Identify Trend Leg vs. Sweep Reversal',
      desc: 'In an intact trend leg, prioritize fresh FVGs or origin OBs. After an external swing sweep and displacement break, shift priority to Breakers and IFVGs.',
      tag: 'Filter: Market Regime',
    },
    {
      label: '3. Primary vs. Nested Zone',
      title: 'Pick One Clean POI (Refine if Nested)',
      desc: 'If a Breaker overlaps an FVG (Unicorn) or an OB contains an FVG, compute [max(lowA, lowB), min(highA, highB)] without doubling position risk.',
      tag: 'Filter: Precision Over Clutter',
    },
    {
      label: '4. First Test & Invalidation',
      title: 'Grade Freshness & Body-Close Stop Line',
      desc: 'Favor the unmitigated first return over second or third retests. Define invalidation cleanly beyond the structural extreme before placing an order.',
      tag: 'Filter: Risk Hygiene',
    },
  ];

  const active = stages[step];

  return (
    <figure className="pac-card" data-pac-figure="sequence">
      <div className="pac-card-head">
        <div className="pac-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('4-Stage PD Array Decision Simulator')}</span>
        </div>
        {!staticOnly && (
          <div className="pac-btn-row">
            {stages.map((s, idx) => (
              <button
                key={s.label}
                type="button"
                className={`pac-btn ${step === idx ? 'is-active' : ''}`}
                onClick={() => setStep(idx)}
              >
                {t(`Stage ${idx + 1}`)}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="pac-stage-box">
        <div className="pac-stage-meta">
          <span className="pac-stage-pill">{t(active.label)}</span>
          <span className="pac-stage-tag">{t(active.tag)}</span>
        </div>
        <strong className="pac-stage-title">{t(active.title)}</strong>
        <p className="pac-stage-desc">{t(active.desc)}</p>
      </div>
      <figcaption className="pac-caption">
        {t('Follow the sequence from higher-timeframe location down to single-zone execution and invalidation—never start by hunting shapes on a 1-minute chart.')}
      </figcaption>
    </figure>
  );
};

export const PdArraysComparedCalculator: React.FC<{ staticOnly?: boolean }> = ({
  staticOnly = false,
}) => {
  const { t } = useTranslation();
  const [regime, setRegime] = useState<MarketRegime>('sweep-reversal');
  const [direction, setDirection] = useState<DealingDirection>('bullish');
  const [htfAligned, setHtfAligned] = useState(true);
  const [rangeLow, setRangeLow] = useState(100.0);
  const [rangeHigh, setRangeHigh] = useState(104.0);
  const [zoneALow, setZoneALow] = useState(100.2);
  const [zoneAHigh, setZoneAHigh] = useState(100.8);
  const [zoneBLow, setZoneBLow] = useState(100.35);
  const [zoneBHigh, setZoneBHigh] = useState(100.95);

  const overlap = calculateArrayOverlap(zoneALow, zoneAHigh, zoneBLow, zoneBHigh);
  const targetLow = overlap.hasOverlap && overlap.overlapLow !== null ? overlap.overlapLow : zoneALow;
  const targetHigh = overlap.hasOverlap && overlap.overlapHigh !== null ? overlap.overlapHigh : zoneAHigh;
  const loc = evaluateDealingRangeLocation(rangeLow, rangeHigh, targetLow, targetHigh, direction);
  const rec = recommendPdArraysForRegime(regime, direction, loc.locationAligned, htfAligned);

  return (
    <figure className="pac-card" data-pac-figure="calculator">
      <div className="pac-card-head">
        <div className="pac-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Dealing-Range Location & Overlap Interval Calculator')}</span>
        </div>
      </div>

      {!staticOnly && (
        <div className="pac-calc-grid">
          <label className="pac-field">
            <span>{t('Market Regime')}</span>
            <select value={regime} onChange={(e) => setRegime(e.target.value as MarketRegime)}>
              <option value="trend-continuation">{t('Trend Continuation')}</option>
              <option value="sweep-reversal">{t('Sweep Reversal')}</option>
              <option value="range-chop">{t('Consolidation / Chop')}</option>
            </select>
          </label>
          <label className="pac-field">
            <span>{t('Bias Direction')}</span>
            <select value={direction} onChange={(e) => setDirection(e.target.value as DealingDirection)}>
              <option value="bullish">{t('Bullish (Seek Discount)')}</option>
              <option value="bearish">{t('Bearish (Seek Premium)')}</option>
            </select>
          </label>
          <label className="pac-field">
            <span>{t('HTF Alignment')}</span>
            <select value={htfAligned ? 'yes' : 'no'} onChange={(e) => setHtfAligned(e.target.value === 'yes')}>
              <option value="yes">{t('Aligned with HTF')}</option>
              <option value="no">{t('Opposing HTF Zone')}</option>
            </select>
          </label>
          <label className="pac-field">
            <span>{t('Dealing Range Low')}</span>
            <input type="number" step="0.05" value={rangeLow} onChange={(e) => setRangeLow(Number(e.target.value) || 0)} />
          </label>
          <label className="pac-field">
            <span>{t('Dealing Range High')}</span>
            <input type="number" step="0.05" value={rangeHigh} onChange={(e) => setRangeHigh(Number(e.target.value) || 0)} />
          </label>
          <label className="pac-field">
            <span>{t('Zone A Low (e.g., Breaker/OB)')}</span>
            <input type="number" step="0.05" value={zoneALow} onChange={(e) => setZoneALow(Number(e.target.value) || 0)} />
          </label>
          <label className="pac-field">
            <span>{t('Zone A High')}</span>
            <input type="number" step="0.05" value={zoneAHigh} onChange={(e) => setZoneAHigh(Number(e.target.value) || 0)} />
          </label>
          <label className="pac-field">
            <span>{t('Zone B Low (e.g., FVG/IFVG)')}</span>
            <input type="number" step="0.05" value={zoneBLow} onChange={(e) => setZoneBLow(Number(e.target.value) || 0)} />
          </label>
          <label className="pac-field">
            <span>{t('Zone B High')}</span>
            <input type="number" step="0.05" value={zoneBHigh} onChange={(e) => setZoneBHigh(Number(e.target.value) || 0)} />
          </label>
        </div>
      )}

      <div className="pac-metrics-row">
        <div className="pac-metric">
          <div className="pac-metric-label">{t('50% Equilibrium')}</div>
          <div className="pac-metric-val">{loc.equilibrium}</div>
        </div>
        <div className="pac-metric">
          <div className="pac-metric-label">{t('Zone Midpoint & Half')}</div>
          <div className="pac-metric-val">
            {loc.zoneMid} ({t(loc.half)}, {loc.rangePct}%)
          </div>
        </div>
        <div className="pac-metric">
          <div className="pac-metric-label">{t('Overlap Interval')}</div>
          <div className="pac-metric-val">
            {overlap.hasOverlap
              ? `[${overlap.overlapLow}, ${overlap.overlapHigh}]`
              : t('No overlap')}
          </div>
        </div>
        <div className="pac-metric">
          <div className="pac-metric-label">{t('Shared Height of Zone A')}</div>
          <div className="pac-metric-val">{overlap.sharedHeightPctOfPrimary}%</div>
        </div>
      </div>

      <div className="pac-calc-verdict">
        <div>
          <strong>{t('Primary Guidance:')}</strong> <span>{t(rec.primaryArray)}</span>
        </div>
        <div>
          <strong>{t('Secondary / Filter:')}</strong> <span>{t(rec.secondaryArray)}</span>
        </div>
        <div>
          <strong>{t('Risk Hygiene:')}</strong> <span>{t(rec.hygieneRule)}</span>
        </div>
      </div>

      <figcaption className="pac-caption">
        {t('Synthetic calculator for educational geometry practice only; overlap narrows zone width without changing structural invalidation or guaranteeing future reactions.')}
      </figcaption>
    </figure>
  );
};

export const PdArraysComparedChecklist: React.FC<{ staticOnly?: boolean }> = ({
  staticOnly = false,
}) => {
  const { t } = useTranslation();
  const items = [
    'Confirm Higher-Timeframe (HTF) draw on liquidity before grading LTF arrays.',
    'Verify candidate midpoint sits in Discount (< 50%) for longs or Premium (> 50%) for shorts.',
    'Match the array type to regime: FVG/OB for trends; Breaker/IFVG for post-sweep reversals.',
    'Require a clean candle-body close—not a wick spike—to validate a Breaker or IFVG.',
    'Check that the zone is unmitigated (first clean return) rather than a degraded 3rd retest.',
    'Treat overlapping arrays (Unicorn / OB+FVG) from one impulse as one zone, never double risk.',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const pct = Math.round((checked.filter(Boolean).length / items.length) * 100);

  return (
    <figure className="pac-card" data-pac-figure="checklist">
      <div className="pac-card-head">
        <div className="pac-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate Pre-Execution PD Array Checklist')}</span>
        </div>
        <span className="pac-metric-val">{pct}%</span>
      </div>
      <div className="pac-checklist">
        {items.map((item, idx) => (
          <label key={item} className="pac-check-item">
            <input
              type="checkbox"
              disabled={staticOnly}
              checked={checked[idx]}
              onChange={() => setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)))}
            />
            <span>{t(item)}</span>
          </label>
        ))}
      </div>
      <div className="pac-meter-track">
        <div className="pac-meter-fill" style={{ width: `${pct}%` }} />
      </div>
    </figure>
  );
};
