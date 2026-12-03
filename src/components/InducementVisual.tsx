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
import { evaluateInducementSetup } from '../utils/inducementMath';

export const InducementHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="idm-card" data-idm-figure="hero">
      <div className="idm-card-head">
        <div className="idm-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Structural Inducement (IDM) Ahead of Deeper POI vs. Premature Entry Trap')}</span>
        </div>
        <span className="idm-badge">{t('Pre-POI Trap')}</span>
      </div>
      <svg
        viewBox="0 0 720 230"
        className="idm-svg"
        role="img"
        aria-label={t('Colour-block diagram contrasting premature entry at an internal inducement shelf against waiting for the sweep into the deeper Order Block')}
      >
        <rect x="10" y="10" width="700" height="210" rx="10" fill="var(--rr-paper)" stroke="var(--idm-border)" />

        <rect x="28" y="28" width="320" height="174" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="188" y="52" textAnchor="middle" fill="#e11d48" fontSize="11.5" fontWeight="700">
          {t('Premature Entry at IDM Shelf')}
        </text>
        <line x1="56" y1="95" x2="320" y2="95" stroke="#d97706" strokeWidth="1.6" strokeDasharray="4 3" />
        <text x="188" y="87" textAnchor="middle" fill="#d97706" fontSize="9.5" fontWeight="700">
          {t('IDM Minor Low (110.50) — Early Stops')}
        </text>
        <polyline points="62,155 112,72 152,95 196,68 238,118 282,148" fill="none" stroke="var(--idm-ink)" strokeWidth="2.2" />
        <circle cx="238" cy="118" r="5" fill="#e11d48" />
        <text x="188" y="184" textAnchor="middle" fill="var(--idm-ink)" fontSize="9.5">
          {t('Early long at 110.80 stopped out when 110.00 breaks')}
        </text>

        <rect x="372" y="28" width="320" height="174" rx="8" fill="#05966910" stroke="#059669" />
        <text x="532" y="52" textAnchor="middle" fill="#059669" fontSize="11.5" fontWeight="700">
          {t('Wait for Sweep + Deeper POI + MSS')}
        </text>
        <line x1="400" y1="95" x2="664" y2="95" stroke="#d97706" strokeWidth="1.4" strokeDasharray="4 3" />
        <text x="532" y="87" textAnchor="middle" fill="#d97706" fontSize="9.4">
          {t('IDM Swept (110.50)')}
        </text>
        <rect x="400" y="142" width="264" height="24" rx="4" fill="#0891b226" stroke="#0891b2" />
        <text x="532" y="158" textAnchor="middle" fill="#0891b2" fontSize="9.5" fontWeight="700">
          {t('Deeper Unmitigated OB (102.00–104.00)')}
        </text>
        <polyline points="408,162 452,72 486,95 516,74 552,154 610,116 654,66" fill="none" stroke="#059669" strokeWidth="2.4" />
        <text x="532" y="188" textAnchor="middle" fill="var(--idm-ink)" fontSize="9.5">
          {t('Observe tag into 103.20 + bullish MSS above 112.00')}
        </text>
      </svg>
      <figcaption className="idm-caption">
        {t('Synthetic illustration: an internal pullback ahead of an unmitigated zone attracts early stops, yet clearing it never guarantees a bounce without structural confirmation.')}
      </figcaption>
    </figure>
  );
};

export const InducementAnatomyDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="idm-card" data-idm-figure="anatomy">
      <div className="idm-card-head">
        <div className="idm-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Mechanical Pullback Qualification: Valid IDM vs. Inside-Bar Noise')}</span>
        </div>
        <span className="idm-badge">{t('Candle Rule')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="idm-svg"
        role="img"
        aria-label={t('Side-by-side candlestick geometry comparing an inside bar with a valid pullback that sweeps the prior extreme candle low')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--idm-border)" />

        <rect x="28" y="26" width="320" height="138" rx="8" fill="#05966912" stroke="#059669" />
        <text x="188" y="48" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="700">
          {t('Valid Bullish Pullback (Sweeps Prior Low)')}
        </text>
        <line x1="138" y1="68" x2="138" y2="120" stroke="var(--idm-ink)" strokeWidth="1.8" />
        <rect x="128" y="74" width="20" height="36" rx="2" fill="#059669" />
        <line x1="115" y1="120" x2="265" y2="120" stroke="#059669" strokeWidth="1.2" strokeDasharray="3 3" />
        <line x1="212" y1="84" x2="212" y2="136" stroke="var(--idm-ink)" strokeWidth="1.8" />
        <rect x="202" y="92" width="20" height="32" rx="2" fill="#e11d48" />
        <text x="188" y="152" textAnchor="middle" fill="var(--idm-ink)" fontSize="9.4">
          {t('Bar 2 breaks below Bar 1 low -> valid IDM shelf')}
        </text>

        <rect x="372" y="26" width="320" height="138" rx="8" fill="#d9770612" stroke="#d97706" />
        <text x="532" y="48" textAnchor="middle" fill="#d97706" fontSize="11" fontWeight="700">
          {t('Invalid Noise (Inside Bar)')}
        </text>
        <line x1="482" y1="64" x2="482" y2="134" stroke="var(--idm-ink)" strokeWidth="1.8" />
        <rect x="472" y="72" width="20" height="50" rx="2" fill="#059669" />
        <line x1="556" y1="78" x2="556" y2="118" stroke="var(--idm-ink)" strokeWidth="1.8" />
        <rect x="546" y="84" width="20" height="26" rx="2" fill="#94a3b8" />
        <text x="532" y="152" textAnchor="middle" fill="var(--idm-ink)" fontSize="9.4">
          {t('Bar 2 stays inside Bar 1 high/low -> ignore as IDM')}
        </text>
      </svg>
      <figcaption className="idm-caption">
        {t('Fixing a candle-sweep rule ahead of chart replay prevents drawing imaginary inducement shelves on inside-bar pauses.')}
      </figcaption>
    </figure>
  );
};

export const InducementComparisonDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="idm-card" data-idm-figure="comparison">
      <div className="idm-card-head">
        <div className="idm-card-title">
          <GitCompare size={16} aria-hidden="true" />
          <span>{t('Four Related Events: IDM vs. False Breakout vs. Liquidity Sweep vs. BOS')}</span>
        </div>
        <span className="idm-badge">{t('Classification')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="idm-svg"
        role="img"
        aria-label={t('Four-card classification comparing Inducement, False Breakout, External Liquidity Sweep, and Break of Structure')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--idm-border)" />
        {[
          { x: 24, title: 'Inducement (IDM)', sub: 'Internal pre-POI trap', sub2: 'Cleared before OB/FVG', c: '#d97706' },
          { x: 196, title: 'False Breakout', sub: 'Range edge probe', sub2: 'Closes back inside range', c: '#e11d48' },
          { x: 368, title: 'Liquidity Sweep', sub: 'Major BSL / SSL raid', sub2: 'Needs opposite MSS shift', c: '#7c3aed' },
          { x: 540, title: 'Valid BOS', sub: 'Trend continuation', sub2: 'Sustained body close', c: '#059669' },
        ].map((card) => (
          <g key={card.title}>
            <rect x={card.x} y="28" width="156" height="128" rx="8" fill={`${card.c}14`} stroke={card.c} />
            <text x={card.x + 78} y="62" textAnchor="middle" fill={card.c} fontSize="11" fontWeight="700">
              {t(card.title)}
            </text>
            <text x={card.x + 78} y="94" textAnchor="middle" fill="var(--idm-ink)" fontSize="9.6">
              {t(card.sub)}
            </text>
            <text x={card.x + 78} y="120" textAnchor="middle" fill="var(--idm-muted)" fontSize="9.2">
              {t(card.sub2)}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="idm-caption">
        {t('Body closes beyond a boundary vs. quick wick rejections separate trend continuation (BOS) from failed breakouts and sweeps.')}
      </figcaption>
    </figure>
  );
};

export const InducementWorkflowDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="idm-card" data-idm-figure="workflow">
      <div className="idm-card-head">
        <div className="idm-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('4-Stage Pre-POI Inducement Filter & Failure Branch')}</span>
        </div>
        <span className="idm-badge">{t('Decision Flow')}</span>
      </div>
      <svg
        viewBox="0 0 720 155"
        className="idm-svg"
        role="img"
        aria-label={t('Four-step workflow: Map Impulse Range, Mark Valid IDM, Wait for IDM Sweep into POI, Confirm MSS or Stand Aside')}
      >
        <rect x="10" y="10" width="700" height="135" rx="10" fill="var(--rr-paper)" stroke="var(--idm-border)" />
        {[
          { x: 26, title: '1. Impulse & POI', sub: 'Mark extreme OB/FVG', c: '#0891b2' },
          { x: 196, title: '2. Valid IDM', sub: 'Candle-swept pullback', c: '#d97706' },
          { x: 366, title: '3. Sweep + Tap', sub: 'Clear IDM into POI', c: '#7c3aed' },
          { x: 536, title: '4. MSS or Skip', sub: 'Close failure -> stand aside', c: '#059669' },
        ].map((b) => (
          <g key={b.title}>
            <rect x={b.x} y="30" width="154" height="92" rx="8" fill={`${b.c}14`} stroke={b.c} />
            <text x={b.x + 77} y="68" textAnchor="middle" fill={b.c} fontSize="11" fontWeight="700">
              {t(b.title)}
            </text>
            <text x={b.x + 77} y="92" textAnchor="middle" fill="var(--idm-ink)" fontSize="9.5">
              {t(b.sub)}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="idm-caption">
        {t('Always preserve a stand-aside path if price slices through the extreme POI with body closes and fails to confirm an MSS.')}
      </figcaption>
    </figure>
  );
};

export const InducementSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: 'Step 1 — Anchor the Impulse Origin and Extreme POI',
      detail: 'Identify the unmitigated Order Block or FVG near the start of the impulse leg before looking for minor pullbacks.',
    },
    {
      title: 'Step 2 — Qualify the First Valid Pullback (IDM)',
      detail: 'Confirm at least one pullback candle broke the prior extreme bar low/high rather than merely printing an inside bar.',
    },
    {
      title: 'Step 3 — Wait for IDM Sweep Without Premature Entries',
      detail: 'Avoid placing orders on the shallow shelf while the deeper unmitigated zone remains untouched directly behind it.',
    },
    {
      title: 'Step 4 — Check Body Close vs. MSS Confirmation',
      detail: 'Require a confirmed structural shift after the deeper POI tap; if consecutive closes break the POI, log a failed setup.',
    },
  ];
  const current = steps[step];
  return (
    <figure className="idm-card" data-idm-figure="sequence">
      <div className="idm-card-head">
        <div className="idm-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Interactive 4-Step Inducement Replay Sequence')}</span>
        </div>
        <span className="idm-badge">{`${step + 1} / ${steps.length}`}</span>
      </div>
      {!staticOnly && (
        <div className="idm-btn-row" style={{ marginBottom: '0.75rem' }}>
          {steps.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              className={`idm-btn ${step === idx ? 'is-active' : ''}`}
              onClick={() => setStep(idx)}
            >
              {t(`Step ${idx + 1}`)}
            </button>
          ))}
        </div>
      )}
      <div className="idm-stage-desc">
        <strong>{t(current.title)}</strong>
        {t(current.detail)}
      </div>
      <figcaption className="idm-caption">
        {t('Keep inducement rules consistent across both winning reversals and losing continuations during chart replay.')}
      </figcaption>
    </figure>
  );
};

export const InducementCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [direction, setDirection] = useState<'bullish' | 'bearish'>('bullish');
  const [idmLevel, setIdmLevel] = useState(110.5);
  const [extremePoi, setExtremePoi] = useState(103.5);
  const [sweepWick, setSweepWick] = useState(103.2);
  const [closePrice, setClosePrice] = useState(111.2);
  const [candleSweptPrevBar, setCandleSweptPrevBar] = useState(true);

  const res = evaluateInducementSetup({
    idmLevel,
    extremePoi,
    sweepWick,
    closePrice,
    direction,
    candleSweptPrevBar,
  });

  return (
    <figure className="idm-card" data-idm-figure="calculator">
      <div className="idm-card-head">
        <div className="idm-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Interactive Inducement & False-Breakout Filter Evaluator (Synthetic)')}</span>
        </div>
        <span className="idm-badge">{t('Wick vs. Close')}</span>
      </div>
      {!staticOnly && (
        <div className="idm-calc-grid">
          <label className="idm-field">
            <span>{t('Study Bias')}</span>
            <select value={direction} onChange={(e) => setDirection(e.target.value as 'bullish' | 'bearish')}>
              <option value="bullish">{t('Bullish (Sweep Low into OB)')}</option>
              <option value="bearish">{t('Bearish (Sweep High into OB)')}</option>
            </select>
          </label>
          <label className="idm-field">
            <span>{t('IDM Shelf Price')}</span>
            <input type="number" step="0.5" value={idmLevel} onChange={(e) => setIdmLevel(Number(e.target.value) || 0)} />
          </label>
          <label className="idm-field">
            <span>{t('Deeper POI Price')}</span>
            <input type="number" step="0.5" value={extremePoi} onChange={(e) => setExtremePoi(Number(e.target.value) || 0)} />
          </label>
          <label className="idm-field">
            <span>{t('Sweep Wick Extreme')}</span>
            <input type="number" step="0.5" value={sweepWick} onChange={(e) => setSweepWick(Number(e.target.value) || 0)} />
          </label>
          <label className="idm-field">
            <span>{t('Candle Close Price')}</span>
            <input type="number" step="0.5" value={closePrice} onChange={(e) => setClosePrice(Number(e.target.value) || 0)} />
          </label>
          <label className="idm-field">
            <span>{t('Pullback Swept Prior Bar?')}</span>
            <select value={candleSweptPrevBar ? 'yes' : 'no'} onChange={(e) => setCandleSweptPrevBar(e.target.value === 'yes')}>
              <option value="yes">{t('Yes — Valid Pullback')}</option>
              <option value="no">{t('No — Inside Bar Only')}</option>
            </select>
          </label>
        </div>
      )}
      <div className="idm-metrics-row">
        <div className="idm-metric">
          <div className="idm-metric-label">{t('Classification')}</div>
          <div className="idm-metric-val">{t(res.setupGrade)}</div>
        </div>
        <div className="idm-metric">
          <div className="idm-metric-label">{t('Sweep Excursion')}</div>
          <div className="idm-metric-val">{res.sweepDistancePts.toFixed(2)} pts</div>
        </div>
        <div className="idm-metric">
          <div className="idm-metric-label">{t('IDM-to-POI Buffer')}</div>
          <div className="idm-metric-val">{res.deepPoiGapPts.toFixed(2)} pts</div>
        </div>
      </div>
      <div className="idm-stage-desc">
        <strong>{t(res.qualificationNote)}</strong>
        <span>{t(res.riskWarning)}</span>
      </div>
      <figcaption className="idm-caption">
        {t('Separate wick excursion past an inducement shelf from candle-body acceptance beyond your extreme POI.')}
      </figcaption>
    </figure>
  );
};

export const InducementChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const items = [
    'Verified the internal pullback swept the preceding extreme bar rather than staying an inside bar.',
    'Checked whether an unmitigated Order Block or FVG sits directly beyond the inducement shelf.',
    'Distinguished a wick-back false breakout from consecutive body-close acceptance.',
    'Waited for a post-sweep Market Structure Shift instead of blind-catching the falling wick.',
    'Predefined exact invalidation, spread/slippage allowance, and contract sizing before entry.',
    'Logged failed inducement continuations alongside textbook reversals in my replay sheet.',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const count = checked.filter(Boolean).length;
  const pct = Math.round((count / items.length) * 100);

  return (
    <figure className="idm-card" data-idm-figure="checklist">
      <div className="idm-card-head">
        <div className="idm-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate Inducement & False-Breakout Replay Checklist')}</span>
        </div>
        <span className="idm-badge">{`${count} / ${items.length}`}</span>
      </div>
      <div className="idm-checklist">
        {items.map((item, idx) => (
          <label key={item} className="idm-check-item">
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
      <div className="idm-meter-track" aria-hidden="true">
        <div className="idm-meter-fill" style={{ width: `${pct}%` }} />
      </div>
      <figcaption className="idm-caption">
        {t('Inducement filters early traps—it never eliminates market risk or replaces predefined stop invalidation.')}
      </figcaption>
    </figure>
  );
};
