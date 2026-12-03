import React, { useState } from 'react';
import {
  Activity,
  CheckSquare,
  Compass,
  GitCompare,
  Layers,
  PlayCircle,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateFirstPresentedFvgAndHour } from '../utils/firstPresentedFvgMath';

export const FirstPresentedFvgHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="fpfvg-card" data-fpfvg-figure="hero">
      <div className="fpfvg-card-head">
        <div className="fpfvg-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('09:31 First Presented FVG + 09:30–10:30 First-Hour Dealing Range')}</span>
        </div>
        <span className="fpfvg-badge">{t('09:31 & 10:30')}</span>
      </div>
      <svg
        viewBox="0 0 720 225"
        className="fpfvg-svg"
        role="img"
        aria-label={t('Split diagram pairing the 09:31 departure Fair Value Gap rule with the 09:30–10:30 frozen first-hour dealing range')}
      >
        <rect x="10" y="10" width="700" height="205" rx="10" fill="var(--rr-paper)" stroke="var(--fpfvg-border)" />

        <rect x="28" y="28" width="320" height="170" rx="8" fill="#7c3aed10" stroke="#7c3aed" />
        <text x="188" y="52" textAnchor="middle" fill="#7c3aed" fontSize="11.5" fontWeight="700">
          {t('1st Presented FVG (09:31–10:00)')}
        </text>
        <text x="188" y="84" textAnchor="middle" fill="var(--fpfvg-ink)" fontSize="9.8">
          {t('1. Wait for Candle 3 close (09:31+)')}
        </text>
        <text x="188" y="108" textAnchor="middle" fill="var(--fpfvg-ink)" fontSize="9.8">
          {t('2. Depart prior balance (99–104 -> 104–106)')}
        </text>
        <rect x="52" y="130" width="272" height="46" rx="6" fill="#05966914" stroke="#059669" />
        <text x="188" y="157" textAnchor="middle" fill="#059669" fontSize="9.6" fontWeight="700">
          {t('Separate Selection, Entry (105 CE), & Invalidation (<104)')}
        </text>

        <rect x="372" y="28" width="320" height="170" rx="8" fill="#0891b210" stroke="#0891b2" />
        <text x="532" y="52" textAnchor="middle" fill="#0891b2" fontSize="11.5" fontWeight="700">
          {t('First-Hour Range (09:30–10:30)')}
        </text>
        <text x="532" y="84" textAnchor="middle" fill="var(--fpfvg-ink)" fontSize="9.8">
          {t('09:50 Running: 100–110 (Mid 105)')}
        </text>
        <text x="532" y="108" textAnchor="middle" fill="var(--fpfvg-ink)" fontSize="9.8">
          {t('10:30 Frozen: 100–116 (D=16, Mid 108)')}
        </text>
        <rect x="396" y="130" width="272" height="46" rx="6" fill="#d9770614" stroke="#d97706" />
        <text x="532" y="157" textAnchor="middle" fill="#d97706" fontSize="9.6" fontWeight="700" className="mono">
          {t('±0.5D: 92 / 124 | ±1.0D: 84 / 132')}
        </text>
      </svg>
      <figcaption className="fpfvg-caption">
        {t('Write bar timestamps alongside recognition times so neither a 09:30 open candle nor a 10:20 high contaminates earlier plans.')}
      </figcaption>
    </figure>
  );
};

export const FirstPresentedFvgCandidateDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="fpfvg-card" data-fpfvg-figure="candidate">
      <div className="fpfvg-card-head">
        <div className="fpfvg-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Worked Selection: Reject Candidate A (101–102), Select Candidate B (104–106)')}</span>
        </div>
        <span className="fpfvg-badge">{t('Section 25.3')}</span>
      </div>
      <svg
        viewBox="0 0 720 195"
        className="fpfvg-svg"
        role="img"
        aria-label={t('Chart comparison rejecting Candidate A inside 99–104 balance and selecting Candidate B departing 104–106 with CE 105')}
      >
        <rect x="10" y="10" width="700" height="175" rx="10" fill="var(--rr-paper)" stroke="var(--fpfvg-border)" />

        <rect x="28" y="30" width="320" height="135" rx="8" fill="#d9770610" stroke="#d97706" />
        <text x="188" y="54" textAnchor="middle" fill="#d97706" fontSize="11" fontWeight="700">
          {t('Candidate A: 101–102 (Rejected)')}
        </text>
        <rect x="64" y="70" width="248" height="58" rx="6" fill="#94a3b81c" stroke="#94a3b8" strokeDasharray="4 3" />
        <text x="188" y="92" textAnchor="middle" fill="var(--fpfvg-ink)" fontSize="9.6">
          {t('Prior Balanced Area (99–104)')}
        </text>
        <rect x="128" y="102" width="120" height="18" rx="3" fill="#d9770633" stroke="#d97706" />
        <text x="188" y="148" textAnchor="middle" fill="var(--fpfvg-muted)" fontSize="9.2">
          {t('Genuine FVG, yet stuck inside balance')}
        </text>

        <rect x="372" y="30" width="320" height="135" rx="8" fill="#05966910" stroke="#059669" />
        <text x="532" y="54" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="700">
          {t('Candidate B: 104–106 (Qualifies)')}
        </text>
        <rect x="408" y="72" width="248" height="28" rx="4" fill="#05966928" stroke="#059669" />
        <text x="532" y="90" textAnchor="middle" fill="#059669" fontSize="9.6" fontWeight="700" className="mono">
          {t('Departure FVG 104–106 | CE = 105')}
        </text>
        <text x="532" y="122" textAnchor="middle" fill="var(--fpfvg-ink)" fontSize="9.4">
          {t('105.5 enters B without hitting 105 CE')}
        </text>
        <text x="532" y="144" textAnchor="middle" fill="var(--fpfvg-muted)" fontSize="9.2">
          {t('104.5 crosses CE; fill depends on order & liquidity')}
        </text>
      </svg>
      <figcaption className="fpfvg-caption">
        {t('If rejected Candidate A later bounces, log it honestly to measure the cost of your departure filter rather than changing rules mid-study.')}
      </figcaption>
    </figure>
  );
};

export const FirstPresentedFvgDecisionsDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="fpfvg-card" data-fpfvg-figure="decisions">
      <div className="fpfvg-card-head">
        <div className="fpfvg-card-title">
          <GitCompare size={16} aria-hidden="true" />
          <span>{t('Three Separate Decisions: Selection vs. Entry vs. Invalidation')}</span>
        </div>
        <span className="fpfvg-badge">{t('Section 25.5')}</span>
      </div>
      <svg
        viewBox="0 0 720 175"
        className="fpfvg-svg"
        role="img"
        aria-label={t('Three-pillar diagram separating FVG Selection 104–106, Entry Choice 106 or 105, and Invalidation below 104 or swing')}
      >
        <rect x="10" y="10" width="700" height="155" rx="10" fill="var(--rr-paper)" stroke="var(--fpfvg-border)" />
        {[
          { x: 26, title: '1. Selection', l1: 'Bullish 104–106 / Bearish 106–108', l2: 'Context + C3 close', c: '#7c3aed' },
          { x: 256, title: '2. Entry Price', l1: 'Edge 106 vs. CE 105 vs. Deeper', l2: 'Different fill statistics', c: '#0891b2' },
          { x: 486, title: '3. Invalidation', l1: 'Close < 104 vs. Swing Stop', l2: 'Never assume chart supplies it', c: '#e11d48' },
        ].map((card) => (
          <g key={card.title}>
            <rect x={card.x} y="28" width="208" height="118" rx="8" fill={`${card.c}14`} stroke={card.c} />
            <text x={card.x + 104} y="58" textAnchor="middle" fill={card.c} fontSize="11" fontWeight="700">
              {t(card.title)}
            </text>
            <text x={card.x + 104} y="88" textAnchor="middle" fill="var(--fpfvg-ink)" fontSize="9.6">
              {t(card.l1)}
            </text>
            <text x={card.x + 104} y="116" textAnchor="middle" fill="var(--fpfvg-muted)" fontSize="9.2">
              {t(card.l2)}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="fpfvg-caption">
        {t('Also record unfilled moves that leave 104–106 without returning to 105—never chase or log an unexecuted move as a win.')}
      </figcaption>
    </figure>
  );
};

export const FirstHourProjectionsDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="fpfvg-card" data-fpfvg-figure="firsthour">
      <div className="fpfvg-card-head">
        <div className="fpfvg-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('First-Hour Range (09:30–10:30): Running 09:50 vs. Frozen 10:30 Projections')}</span>
        </div>
        <span className="fpfvg-badge">{t('Merged ID 65')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="fpfvg-svg"
        role="img"
        aria-label={t('Two-panel diagram comparing the 09:50 running 100–110 range against the 10:30 frozen 100–116 range with ±0.5D and ±1.0D extensions')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--fpfvg-border)" />

        <rect x="28" y="28" width="268" height="134" rx="8" fill="#d9770610" stroke="#d97706" />
        <text x="162" y="54" textAnchor="middle" fill="#d97706" fontSize="11" fontWeight="700">
          {t('At 09:50 (Running)')}
        </text>
        <text x="162" y="86" textAnchor="middle" fill="var(--fpfvg-ink)" fontSize="11" fontWeight="700" className="mono">
          100 – 110 (Mid: 105)
        </text>
        <text x="162" y="116" textAnchor="middle" fill="var(--fpfvg-ink)" fontSize="9.4">
          {t('10:20 high (116) is NOT known yet')}
        </text>
        <text x="162" y="140" textAnchor="middle" fill="#d97706" fontSize="9.2">
          {t('Keep screenshot separate')}
        </text>

        <rect x="316" y="28" width="376" height="134" rx="8" fill="#0891b210" stroke="#0891b2" />
        <text x="504" y="54" textAnchor="middle" fill="#0891b2" fontSize="11" fontWeight="700">
          {t('At 10:30 Close (Frozen: 09:30–10:29 Bars)')}
        </text>
        <text x="504" y="82" textAnchor="middle" fill="var(--fpfvg-ink)" fontSize="11" fontWeight="700" className="mono">
          100 – 116 | D = 16 | Mid = 108
        </text>
        <text x="504" y="110" textAnchor="middle" fill="#059669" fontSize="9.8" fontWeight="700" className="mono">
          +0.5D = 124 | +1.0D = 132
        </text>
        <text x="504" y="132" textAnchor="middle" fill="#e11d48" fontSize="9.8" fontWeight="700" className="mono">
          -0.5D = 92 | -1.0D = 84
        </text>
        <text x="504" y="152" textAnchor="middle" fill="var(--fpfvg-muted)" fontSize="9">
          {t('123.75 is untouched vs. 124—log strictly')}
        </text>
      </svg>
      <figcaption className="fpfvg-caption">
        {t('Arithmetic projections describe measured range multiples, not guaranteed targets or statistical confidence bounds.')}
      </figcaption>
    </figure>
  );
};

export const FirstPresentedFvgSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: 'Step 1 — Mark Prior Balance Before 09:30 Bell',
      detail: 'Draw the pre-open balance (e.g., 99–104) before 09:30 opens so Candidate A vs. B filtering stays objective.',
    },
    {
      title: 'Step 2 — Verify Candle 3 Close at 09:31+ & Departure',
      detail: 'Wait for candle 3 to complete and confirm the FVG departs the prior balance rather than staying trapped inside.',
    },
    {
      title: 'Step 3 — Freeze 09:30–10:30 First-Hour Range at 10:30',
      detail: 'After the 10:29 1m bar closes at 10:30, lock H, L, D, midpoint, and bidirectional ±0.5D/±1.0D references.',
    },
    {
      title: 'Step 4 — Compare Post-10:30 Paths & Log Non-Fills',
      detail: 'Track breakout acceptance, failed excursion (118 closing back at 114), inside balance, and missed-fill winners.',
    },
  ];
  const current = steps[step];
  return (
    <figure className="fpfvg-card" data-fpfvg-figure="sequence">
      <div className="fpfvg-card-head">
        <div className="fpfvg-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Interactive 4-Step 09:31 FVG & 10:30 Range Sequence')}</span>
        </div>
        <span className="fpfvg-badge">{`${step + 1} / ${steps.length}`}</span>
      </div>
      {!staticOnly && (
        <div className="fpfvg-btn-row" style={{ marginBottom: '0.75rem' }}>
          {steps.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              className={`fpfvg-btn ${step === idx ? 'is-active' : ''}`}
              onClick={() => setStep(idx)}
            >
              {t(`Step ${idx + 1}`)}
            </button>
          ))}
        </div>
      )}
      <div className="fpfvg-stage-desc">
        <strong>{t(current.title)}</strong>
        {t(current.detail)}
      </div>
      <figcaption className="fpfvg-caption">
        {t('Recognition and participation are different results—never credit an unreturned order with a fictional fill.')}
      </figcaption>
    </figure>
  );
};

export const FirstPresentedFvgCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [c1High, setC1High] = useState(104);
  const [c3Low, setC3Low] = useState(106);
  const [firstHourHigh, setFirstHourHigh] = useState(116);
  const [firstHourLow, setFirstHourLow] = useState(100);
  const [isAfter1030, setIsAfter1030] = useState(true);

  const res = evaluateFirstPresentedFvgAndHour({
    c1High,
    c3Low,
    firstHourHigh,
    firstHourLow,
    isAfter1030,
  });

  return (
    <figure className="fpfvg-card" data-fpfvg-figure="calculator">
      <div className="fpfvg-card-head">
        <div className="fpfvg-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('First Presented FVG (CE) & First-Hour Projection Calculator (Synthetic)')}</span>
        </div>
        <span className="fpfvg-badge">{t('CE & ±0.5D / ±1.0D')}</span>
      </div>
      {!staticOnly && (
        <div className="fpfvg-calc-grid">
          <label className="fpfvg-field">
            <span>{t('FVG Candle 1 High')}</span>
            <input type="number" step="0.5" value={c1High} onChange={(e) => setC1High(Number(e.target.value) || 0)} />
          </label>
          <label className="fpfvg-field">
            <span>{t('FVG Candle 3 Low')}</span>
            <input type="number" step="0.5" value={c3Low} onChange={(e) => setC3Low(Number(e.target.value) || 0)} />
          </label>
          <label className="fpfvg-field">
            <span>{t('First-Hour High (H)')}</span>
            <input type="number" step="0.5" value={firstHourHigh} onChange={(e) => setFirstHourHigh(Number(e.target.value) || 0)} />
          </label>
          <label className="fpfvg-field">
            <span>{t('First-Hour Low (L)')}</span>
            <input type="number" step="0.5" value={firstHourLow} onChange={(e) => setFirstHourLow(Number(e.target.value) || 0)} />
          </label>
          <label className="fpfvg-field">
            <span>{t('Clock Time')}</span>
            <select value={isAfter1030 ? 'after' : 'before'} onChange={(e) => setIsAfter1030(e.target.value === 'after')}>
              <option value="after">{t('10:30+ ET (Range Frozen)')}</option>
              <option value="before">{t('Before 10:30 ET (Running)')}</option>
            </select>
          </label>
        </div>
      )}
      <div className="fpfvg-metrics-row">
        <div className="fpfvg-metric">
          <div className="fpfvg-metric-label">{t('FVG CE (50%)')}</div>
          <div className="fpfvg-metric-val">{res.isValidBullishGap ? res.fvgCe.toFixed(2) : t('No Bull FVG')}</div>
        </div>
        <div className="fpfvg-metric">
          <div className="fpfvg-metric-label">{t('1H Midpoint (D)')}</div>
          <div className="fpfvg-metric-val">{res.rangeMidpoint.toFixed(2)} ({res.rangeSpanD.toFixed(1)})</div>
        </div>
        <div className="fpfvg-metric">
          <div className="fpfvg-metric-label">{t('±0.5D Projections')}</div>
          <div className="fpfvg-metric-val">{res.lowerHalfProj.toFixed(1)} / {res.upperHalfProj.toFixed(1)}</div>
        </div>
        <div className="fpfvg-metric">
          <div className="fpfvg-metric-label">{t('±1.0D Projections')}</div>
          <div className="fpfvg-metric-val">{res.lowerFullProj.toFixed(1)} / {res.upperFullProj.toFixed(1)}</div>
        </div>
      </div>
      <div className="fpfvg-stage-desc">
        <strong>{t(res.recognitionNote)}</strong>
        <span>{t('Log levels strictly as untouched, touched, or passed—never round a 123.75 high into a 124 hit.')}</span>
      </div>
      <figcaption className="fpfvg-caption">
        {t('Verify both bar recognition timestamps and order-fill assumptions before judging first-hour results.')}
      </figcaption>
    </figure>
  );
};

export const FirstPresentedFvgChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const items = [
    'Marked the preceding balanced area before 09:30 rather than drawing it around a winning FVG.',
    'Recorded both candle bar timestamp and candle 3 close recognition time (09:31+).',
    'Separated Selection (104–106), Entry (106 edge vs. 105 CE), and Invalidation (<104 close / swing).',
    'Logged unfilled no-return moves and rejected inside-balance winners honestly.',
    'Kept the 09:50 running 100–110 screenshot separate from the 10:30 frozen 100–116 range.',
    'Allowed a no-trade verdict when neither upper acceptance nor lower failure confirmed.',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const count = checked.filter(Boolean).length;
  const pct = Math.round((count / items.length) * 100);

  return (
    <figure className="fpfvg-card" data-fpfvg-figure="checklist">
      <div className="fpfvg-card-head">
        <div className="fpfvg-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate First Presented FVG & First-Hour Checklist')}</span>
        </div>
        <span className="fpfvg-badge">{`${count} / ${items.length}`}</span>
      </div>
      <div className="fpfvg-checklist">
        {items.map((item, idx) => (
          <label key={item} className="fpfvg-check-item">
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
      <div className="fpfvg-meter-track" aria-hidden="true">
        <div className="fpfvg-meter-fill" style={{ width: `${pct}%` }} />
      </div>
      <figcaption className="fpfvg-caption">
        {t('First presented means first qualified in context—not automatically best or guaranteed to fill.')}
      </figcaption>
    </figure>
  );
};
