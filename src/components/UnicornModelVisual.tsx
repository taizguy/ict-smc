import React, { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Clock, Compass, Layers, PlayCircle, Sliders } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { analyzeUnicornOverlap } from '../utils/unicornModelMath';

export const UnicornModelHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="uni-card" data-uni-figure="hero">
      <div className="uni-card-head">
        <div className="uni-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Unicorn Anatomy: Structural Breaker + Displacement FVG = Overlap Box')}</span>
        </div>
        <span className="uni-badge">{t('Dual Confluence')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="uni-svg"
        role="img"
        aria-label={t('Colour-block diagram illustrating Breaker Block plus overlapping Fair Value Gap forming the shaded Unicorn entry box')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--uni-border)" />

        <rect x="24" y="30" width="212" height="144" rx="8" fill="#4f46e512" stroke="#4f46e5" />
        <text x="130" y="56" textAnchor="middle" fill="#4f46e5" fontSize="9.8" fontWeight="700">{t('1. Structural Breaker')}</text>
        <text x="130" y="88" textAnchor="middle" fill="var(--uni-ink)" fontSize="8.8">{t('Sweep raid + break across swing')}</text>
        <text x="130" y="116" textAnchor="middle" fill="var(--uni-muted)" fontSize="8.5" className="mono">{t('Example: 104 – 108')}</text>

        <rect x="254" y="30" width="212" height="144" rx="8" fill="#0891b212" stroke="#0891b2" />
        <text x="360" y="56" textAnchor="middle" fill="#0891b2" fontSize="9.8" fontWeight="700">{t('2. Displacement FVG')}</text>
        <text x="360" y="88" textAnchor="middle" fill="var(--uni-ink)" fontSize="8.8">{t('3-candle imbalance from shift')}</text>
        <text x="360" y="116" textAnchor="middle" fill="var(--uni-muted)" fontSize="8.5" className="mono">{t('Example: 105 – 111')}</text>

        <rect x="484" y="30" width="212" height="144" rx="8" fill="#05966912" stroke="#059669" />
        <text x="590" y="56" textAnchor="middle" fill="#059669" fontSize="9.8" fontWeight="700">{t('3. Unicorn Intersection')}</text>
        <text x="590" y="88" textAnchor="middle" fill="var(--uni-ink)" fontSize="8.8">{t('Shared dual-support zone')}</text>
        <text x="590" y="116" textAnchor="middle" fill="var(--uni-muted)" fontSize="8.5" className="mono">{t('Overlap: 105 – 108 (CE 106.5)')}</text>
      </svg>
      <figcaption className="uni-caption">
        {t('When the breached swing block and the displacement imbalance occupy the exact same price interval, the overlap refines pullback entry bounds.')}
      </figcaption>
    </figure>
  );
};

export const UnicornModelSymmetryDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="uni-card" data-uni-figure="bullvsbear">
      <div className="uni-card-head">
        <div className="uni-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Bullish vs. Bearish Unicorn Structural Sequences')}</span>
        </div>
        <span className="uni-badge">{t('Mirror Rules')}</span>
      </div>
      <svg
        viewBox="0 0 720 195"
        className="uni-svg"
        role="img"
        aria-label={t('Side by side diagrams for Bullish Unicorn Low-High-LowerLow-Break-High and Bearish Unicorn High-Low-HigherHigh-Break-Low')}
      >
        <rect x="10" y="10" width="700" height="175" rx="10" fill="var(--rr-paper)" stroke="var(--uni-border)" />

        <rect x="26" y="26" width="320" height="142" rx="8" fill="#05966910" stroke="#059669" />
        <text x="186" y="48" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">{t('Bullish Unicorn (L -> H -> LL -> Break H)')}</text>
        <polyline points="54,132 108,84 166,144 238,54" fill="none" stroke="#059669" strokeWidth="2.4" />
        <text x="186" y="156" textAnchor="middle" fill="var(--uni-muted)" fontSize="8.5">{t('Lower low raids SSL, then rally leaves Bull Breaker + FVG')}</text>

        <rect x="374" y="26" width="320" height="142" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="534" y="48" textAnchor="middle" fill="#e11d48" fontSize="10" fontWeight="700">{t('Bearish Unicorn (H -> L -> HH -> Break L)')}</text>
        <polyline points="402,68 456,118 514,56 586,144" fill="none" stroke="#e11d48" strokeWidth="2.4" />
        <text x="534" y="156" textAnchor="middle" fill="var(--uni-muted)" fontSize="8.5">{t('Higher high raids BSL, then drop leaves Bear Breaker + FVG')}</text>
      </svg>
      <figcaption className="uni-caption">
        {t('Both templates begin by purging opposing stops before displacing across structure to create the inverted Breaker.')}
      </figcaption>
    </figure>
  );
};

export const UnicornModelGeometryDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="uni-card" data-uni-figure="geometry">
      <div className="uni-card-head">
        <div className="uni-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Overlap Interval Arithmetic vs. Fake Disjoint Setups')}</span>
        </div>
        <span className="uni-badge">{t('Exact Math')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="uni-svg"
        role="img"
        aria-label={t('Comparison separating valid interval intersection max(bL,fL) < min(bH,fH) from non-overlapping disjoint zones or non-Breaker Order Blocks')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--uni-border)" />

        <rect x="26" y="26" width="320" height="138" rx="8" fill="#05966910" stroke="#059669" />
        <text x="186" y="48" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">{t('True Overlap: [104–108] ∩ [105–111]')}</text>
        <text x="186" y="80" textAnchor="middle" fill="var(--uni-ink)" fontSize="9" className="mono">{t('Overlap = [max(104,105), min(108,111)] = [105–108]')}</text>
        <text x="186" y="106" textAnchor="middle" fill="var(--uni-ink)" fontSize="9" className="mono">{t('50% Consequent Encroachment = 106.50')}</text>
        <text x="186" y="136" textAnchor="middle" fill="var(--uni-muted)" fontSize="8.5">{t('Strict positive intersection + sweep origin')}</text>

        <rect x="374" y="26" width="320" height="138" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="534" y="48" textAnchor="middle" fill="#e11d48" fontSize="10" fontWeight="700">{t('False Unicorn Labels (Avoid)')}</text>
        <text x="534" y="80" textAnchor="middle" fill="var(--uni-ink)" fontSize="9">{t('1. Ordinary OB + FVG with zero prior sweep')}</text>
        <text x="534" y="106" textAnchor="middle" fill="var(--uni-ink)" fontSize="9">{t('2. Disjoint Breaker [100–104] vs FVG [107–111]')}</text>
        <text x="534" y="136" textAnchor="middle" fill="var(--uni-muted)" fontSize="8.5">{t('Treat disjoint arrays independently—do not stretch')}</text>
      </svg>
      <figcaption className="uni-caption">
        {t('Verify genuine intersection arithmetic and sweep history rather than calling any crowded pullback zone a Unicorn.')}
      </figcaption>
    </figure>
  );
};

export const UnicornModelWorkedDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="uni-card" data-uni-figure="worked">
      <div className="uni-card-head">
        <div className="uni-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Worked 09:50 ET Macro Example: Sweep 101 -> Overlap 105–108 -> Target 116')}</span>
        </div>
        <span className="uni-badge">{t('Worked Numbers')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="uni-svg"
        role="img"
        aria-label={t('Worked trade map showing 101 sweep, 108 break, 105 to 108 Unicorn overlap centered at 106.50, stop at 100.50, and target 116')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--uni-border)" />

        <rect x="26" y="28" width="210" height="128" rx="8" fill="#4f46e510" stroke="#4f46e5" />
        <text x="131" y="54" textAnchor="middle" fill="#4f46e5" fontSize="9.8" fontWeight="700">{t('Raid & Displacement')}</text>
        <text x="131" y="84" textAnchor="middle" fill="var(--uni-ink)" fontSize="9" className="mono">{t('09:50 Sweep Low: 101')}</text>
        <text x="131" y="110" textAnchor="middle" fill="var(--uni-ink)" fontSize="9" className="mono">{t('Breaks 108 -> Runs 114')}</text>

        <rect x="256" y="28" width="208" height="128" rx="8" fill="#7c3aed10" stroke="#7c3aed" />
        <text x="360" y="54" textAnchor="middle" fill="#7c3aed" fontSize="9.8" fontWeight="700">{t('Shared Zone Math')}</text>
        <text x="360" y="84" textAnchor="middle" fill="var(--uni-ink)" fontSize="9" className="mono">{t('Breaker: 104–108 | FVG: 105–111')}</text>
        <text x="360" y="110" textAnchor="middle" fill="var(--uni-ink)" fontSize="9" className="mono">{t('Unicorn: 105–108 (CE 106.5)')}</text>

        <rect x="484" y="28" width="210" height="128" rx="8" fill="#05966910" stroke="#059669" />
        <text x="589" y="54" textAnchor="middle" fill="#059669" fontSize="9.8" fontWeight="700">{t('Risk & Target')}</text>
        <text x="589" y="84" textAnchor="middle" fill="var(--uni-ink)" fontSize="9" className="mono">{t('Entry: 106.5 | Stop: 100.5')}</text>
        <text x="589" y="110" textAnchor="middle" fill="var(--uni-ink)" fontSize="9" className="mono">{t('Target: 116 (+9.5 / 1.58R)')}</text>
      </svg>
      <figcaption className="uni-caption">
        {t('Even with clean confluence, inspect whether stop distance behind the sweep leaves sufficient Reward-to-Risk toward opposing liquidity.')}
      </figcaption>
    </figure>
  );
};

export const UnicornModelSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. HTF Bias & Time Window',
      detail: 'Confirm Higher-Timeframe Draw on Liquidity and active London/NY Killzone or :50–:10 Macro window.',
    },
    {
      title: '2. Swing Raid + Fast MSS',
      detail: 'Require an explicit sweep extreme followed by energetic displacement breaking the intervening swing.',
    },
    {
      title: '3. Verify Shared Overlap',
      detail: 'Compute max(Breaker Low, FVG Low) < min(Breaker High, FVG High); skip false non-overlapping zones.',
    },
    {
      title: '4. Stop Behind Raid Origin',
      detail: 'Anchor stop beyond the Breaker sweep extreme or outer edge, sizing risk neutrally if setup fails.',
    },
  ];
  return (
    <figure className="uni-card" data-uni-figure="sequence">
      <div className="uni-card-head">
        <div className="uni-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Unicorn Verification & Execution Protocol')}</span>
        </div>
        <span className="uni-badge">{t('4-Step Workflow')}</span>
      </div>
      <div className="uni-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`uni-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="uni-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="uni-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const UnicornModelCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [breakerLow, setBreakerLow] = useState(104);
  const [breakerHigh, setBreakerHigh] = useState(108);
  const [fvgLow, setFvgLow] = useState(105);
  const [fvgHigh, setFvgHigh] = useState(111);
  const [stopPrice, setStopPrice] = useState(101);
  const [targetPrice, setTargetPrice] = useState(118);

  const analysis = analyzeUnicornOverlap({
    breakerLow,
    breakerHigh,
    fvgLow,
    fvgHigh,
    stopPrice,
    targetPrice,
  });

  return (
    <figure className="uni-card" data-uni-figure="calculator">
      <div className="uni-card-head">
        <div className="uni-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Live Unicorn Breaker × FVG Overlap & CE Calculator')}</span>
        </div>
        <span className="uni-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="uni-form-grid">
          <label className="uni-field">
            <span>{t('Breaker Low')}</span>
            <input type="number" value={breakerLow} onChange={(e) => setBreakerLow(Number(e.target.value))} />
          </label>
          <label className="uni-field">
            <span>{t('Breaker High')}</span>
            <input type="number" value={breakerHigh} onChange={(e) => setBreakerHigh(Number(e.target.value))} />
          </label>
          <label className="uni-field">
            <span>{t('FVG Low')}</span>
            <input type="number" value={fvgLow} onChange={(e) => setFvgLow(Number(e.target.value))} />
          </label>
          <label className="uni-field">
            <span>{t('FVG High')}</span>
            <input type="number" value={fvgHigh} onChange={(e) => setFvgHigh(Number(e.target.value))} />
          </label>
          <label className="uni-field">
            <span>{t('Structural Stop')}</span>
            <input type="number" value={stopPrice} onChange={(e) => setStopPrice(Number(e.target.value))} />
          </label>
          <label className="uni-field">
            <span>{t('Target Liquidity')}</span>
            <input type="number" value={targetPrice} onChange={(e) => setTargetPrice(Number(e.target.value))} />
          </label>
        </div>
      )}

      <div className="uni-metrics">
        <div className="uni-metric">
          <span className="uni-metric-label">{t('Unicorn Overlap Range')}</span>
          <span className="uni-metric-val">
            {analysis.hasOverlap ? `${analysis.overlapLow} – ${analysis.overlapHigh}` : t('No Overlap')}
          </span>
        </div>
        <div className="uni-metric">
          <span className="uni-metric-label">{t('Overlap 50% CE')}</span>
          <span className="uni-metric-val">{analysis.hasOverlap ? analysis.overlapCe : '—'}</span>
        </div>
        <div className="uni-metric">
          <span className="uni-metric-label">{t('Net R:R From 50% CE')}</span>
          <span className="uni-metric-val">{analysis.hasOverlap && analysis.rr > 0 ? `${analysis.rr}R` : '—'}</span>
        </div>
      </div>

      <div className="uni-note">
        <strong>{t('Overlap Verdict:')}</strong> {t(analysis.statusKey)} — {t(analysis.guidanceKey)}
      </div>
    </figure>
  );
};

export const UnicornModelChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Standard OB Masquerade',
      body: 'Labeling an un-swept Order Block + FVG pair a Unicorn when no swing raid formed a real Breaker.',
    },
    {
      title: 'Disjoint Zone Stretching',
      body: 'Calling a non-overlapping Breaker and distant FVG one combined Unicorn trigger by stretching lines.',
    },
    {
      title: 'Counter-HTF Overconfidence',
      body: 'Expecting a clean local 1M Unicorn bounce to stop a runaway Daily liquidity draw.',
    },
  ];
  const gates = [
    'Prerequisite swing liquidity raid (LL after H or HH after L) explicitly verified.',
    'Energetic displacement broke intervening swing cleanly, forming true Breaker bounds.',
    'Unmitigated FVG shares strict positive price overlap with the Breaker interval.',
    'Current bar inside DST-aware Killzone or :50–:10 intraday Macro window.',
    'Higher-timeframe Draw on Liquidity aligns cleanly with the Unicorn target.',
    'Protective stop set beyond sweep extreme / outer Breaker boundary with acceptable net R:R.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="uni-card" data-uni-figure="checklist">
      <div className="uni-card-head">
        <div className="uni-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three Unicorn Confluence Traps & Six Verification Gates')}</span>
        </div>
        <span className="uni-badge">{t('Audit Gate')}</span>
      </div>
      <div className="uni-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="uni-trap-item">
            <div className="uni-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="uni-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`uni-gate-btn ${checked[i] ? 'is-checked' : ''}`}
            onClick={() => toggle(i)}
          >
            <CheckCircle2 size={15} aria-hidden="true" />
            <span>{t(gate)}</span>
          </button>
        ))}
      </div>
    </figure>
  );
};
