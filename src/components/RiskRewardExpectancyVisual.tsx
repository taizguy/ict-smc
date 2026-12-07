import React, { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Compass, Layers, PlayCircle, Sliders, TrendingUp } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateSetupExpectancy } from '../utils/riskRewardExpectancyMath';

export const RiskRewardHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="rre-card" data-rre-figure="hero">
      <div className="rre-card-head">
        <div className="rre-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('The R-Multiple Engine: 1R Risk -> R:R -> Hit Rate -> Net Expectancy')}</span>
        </div>
        <span className="rre-badge">{t('Setup Math')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="rre-svg"
        role="img"
        aria-label={t('Four-stage colour-block engine combining 1R risk unit, reward-to-risk ratio, assumed accuracy minus friction costs, and net expectancy')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--rre-border)" />
        <rect x="26" y="42" width="150" height="120" rx="8" fill="#4f46e512" stroke="#4f46e5" />
        <text x="101" y="74" textAnchor="middle" fill="#4f46e5" fontSize="10.2" fontWeight="700">{t('1. Define 1R Unit')}</text>
        <text x="101" y="102" textAnchor="middle" fill="var(--rre-ink)" fontSize="8.8">{t('Initial Stop Risk = 1R')}</text>
        <text x="101" y="124" textAnchor="middle" fill="var(--rre-muted)" fontSize="8.5" className="mono">{t('Example: $100 = 1R')}</text>

        <rect x="194" y="42" width="150" height="120" rx="8" fill="#0891b212" stroke="#0891b2" />
        <text x="269" y="74" textAnchor="middle" fill="#0891b2" fontSize="10.2" fontWeight="700">{t('2. Payoff Ratio (R:R)')}</text>
        <text x="269" y="102" textAnchor="middle" fill="var(--rre-ink)" fontSize="8.8">{t('Realized Avg Win / Loss')}</text>
        <text x="269" y="124" textAnchor="middle" fill="var(--rre-muted)" fontSize="8.5" className="mono">{t('Target 1:2.5 -> +2.5R')}</text>

        <rect x="362" y="42" width="150" height="120" rx="8" fill="#d9770612" stroke="#d97706" />
        <text x="437" y="74" textAnchor="middle" fill="#d97706" fontSize="10.2" fontWeight="700">{t('3. Friction & Sample')}</text>
        <text x="437" y="102" textAnchor="middle" fill="var(--rre-ink)" fontSize="8.8">{t('50+ Trades After Spreads')}</text>
        <text x="437" y="124" textAnchor="middle" fill="var(--rre-muted)" fontSize="8.5" className="mono">{t('Deduct ~0.05R Cost')}</text>

        <rect x="530" y="42" width="164" height="120" rx="8" fill="#05966912" stroke="#059669" />
        <text x="612" y="74" textAnchor="middle" fill="#059669" fontSize="10.2" fontWeight="700">{t('4. Net Expectancy')}</text>
        <text x="612" y="102" textAnchor="middle" fill="var(--rre-ink)" fontSize="8.8">{t('Average Gain Per 1R')}</text>
        <text x="612" y="124" textAnchor="middle" fill="var(--rre-muted)" fontSize="8.5" className="mono">{t('Sample +0.35R / Trade')}</text>
      </svg>
      <figcaption className="rre-caption">
        {t('Expectancy measures average R-multiple gained or lost per trade only after combining payoff asymmetry, sample hit rate, and transaction costs.')}
      </figcaption>
    </figure>
  );
};

export const RiskRewardBreakevenDiagram: React.FC = () => {
  const { t } = useTranslation();
  const rows = [
    { rr: '1:1', gross: '50.0%', net: '52.0%', w: 208, color: '#e11d48' },
    { rr: '1:1.5', gross: '40.0%', net: '42.0%', w: 168, color: '#d97706' },
    { rr: '1:2', gross: '33.3%', net: '35.1%', w: 140, color: '#0891b2' },
    { rr: '1:3', gross: '25.0%', net: '26.5%', w: 106, color: '#4f46e5' },
    { rr: '1:4', gross: '20.0%', net: '21.3%', w: 85, color: '#059669' },
  ];
  return (
    <figure className="rre-card" data-rre-figure="breakeven">
      <div className="rre-card-head">
        <div className="rre-card-title">
          <TrendingUp size={16} aria-hidden="true" />
          <span>{t('Break-Even Accuracy Curve: 1 ÷ (1 + R) & Cost Shift')}</span>
        </div>
        <span className="rre-badge">{t('Algebraic Curve')}</span>
      </div>
      <svg
        viewBox="0 0 720 210"
        className="rre-svg"
        role="img"
        aria-label={t('Bar chart comparing algebraic pre-cost break-even threshold from 50% at 1:1 down to 20% at 1:4 plus upward cost shift')}
      >
        <rect x="10" y="10" width="700" height="190" rx="10" fill="var(--rr-paper)" stroke="var(--rre-border)" />
        <text x="48" y="34" fill="var(--rre-muted)" fontSize="9.2" fontWeight="700">{t('Payoff Ratio')}</text>
        <text x="165" y="34" fill="var(--rre-muted)" fontSize="9.2" fontWeight="700">{t('Break-Even Threshold (Before Costs vs. With 0.08R Friction)')}</text>
        {rows.map((r, i) => {
          const y = 50 + i * 29;
          return (
            <g key={r.rr}>
              <text x="48" y={y + 15} fill="var(--rre-ink)" fontSize="9.8" fontWeight="700" className="mono">{r.rr}</text>
              <rect x="165" y={y} width={r.w} height="20" rx="5" fill={r.color} opacity="0.85" />
              <text x={165 + r.w + 10} y={y + 14} fill={r.color} fontSize="9.4" fontWeight="700" className="mono">
                {`${r.gross} -> ${r.net} ${t('(net)')}`}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="rre-caption">
        {t('Higher R:R ratios lower the algebraic break-even floor before costs, but wider targets face lower hit rates and higher spread sensitivity.')}
      </figcaption>
    </figure>
  );
};

export const RiskRewardDriftDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="rre-card" data-rre-figure="drift">
      <div className="rre-card-head">
        <div className="rre-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Planned 1:3 Setup vs. Realized 1.4R Execution Drift')}</span>
        </div>
        <span className="rre-badge">{t('Execution Gap')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="rre-svg"
        role="img"
        aria-label={t('Side by side diagram comparing full 3R planned payoff holding (+0.47R expectancy) against fearful 1.4R early exits (-0.14R expectancy)')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--rre-border)" />
        <rect x="26" y="26" width="320" height="138" rx="8" fill="#05966910" stroke="#059669" />
        <text x="186" y="48" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">{t('Disciplined Plan Hold (3.0R Target)')}</text>
        <text x="186" y="78" textAnchor="middle" fill="var(--rre-ink)" fontSize="9" className="mono">{t('Assumed 38% Hit | +3.0R Win | -1.0R Loss')}</text>
        <text x="186" y="102" textAnchor="middle" fill="#059669" fontSize="9.6" fontWeight="700" className="mono">{t('Net Expectancy: +0.47R / Trade')}</text>
        <text x="186" y="136" textAnchor="middle" fill="var(--rre-muted)" fontSize="8.5">{t('Winners pay for normal losing clusters')}</text>

        <rect x="374" y="26" width="320" height="138" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="534" y="48" textAnchor="middle" fill="#e11d48" fontSize="10" fontWeight="700">{t('Fearful Early Exit (1.4R Realized)')}</text>
        <text x="534" y="78" textAnchor="middle" fill="var(--rre-ink)" fontSize="9" className="mono">{t('Assumed 38% Hit | +1.4R Win | -1.0R Loss')}</text>
        <text x="534" y="102" textAnchor="middle" fill="#e11d48" fontSize="9.6" fontWeight="700" className="mono">{t('Net Expectancy: -0.14R / Trade')}</text>
        <text x="534" y="136" textAnchor="middle" fill="var(--rre-muted)" fontSize="8.5">{t('Same chart pattern loses money over time')}</text>
      </svg>
      <figcaption className="rre-caption">
        {t('Cutting winners early out of fear while letting losing trades hit full -1R stops silently converts positive chart edge into negative expectancy.')}
      </figcaption>
    </figure>
  );
};

export const RiskRewardVarianceDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="rre-card" data-rre-figure="variance">
      <div className="rre-card-head">
        <div className="rre-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Sample-Size Variance & Streak Clustering Across 100 Trades')}</span>
        </div>
        <span className="rre-badge">{t('Law of Large Numbers')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="rre-svg"
        role="img"
        aria-label={t('Three statistical sample panels showing why 10 trades is pure noise, 50 trades begins stabilizing, and 100+ trades reveals true expectancy')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--rre-border)" />
        <rect x="24" y="26" width="212" height="132" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="130" y="50" textAnchor="middle" fill="#e11d48" fontSize="9.8" fontWeight="700">{t('10-Trade Sample (Noise)')}</text>
        <text x="130" y="82" textAnchor="middle" fill="var(--rre-ink)" fontSize="9">{t('5–6 losses in a row look fatal')}</text>
        <text x="130" y="114" textAnchor="middle" fill="var(--rre-muted)" fontSize="8.5">{t('Never judge edge on < 30 trades')}</text>

        <rect x="254" y="26" width="212" height="132" rx="8" fill="#d9770610" stroke="#d97706" />
        <text x="360" y="50" textAnchor="middle" fill="#d97706" fontSize="9.8" fontWeight="700">{t('50-Trade Checkpoint')}</text>
        <text x="360" y="82" textAnchor="middle" fill="var(--rre-ink)" fontSize="9">{t('Realized R:R & costs surface')}</text>
        <text x="360" y="114" textAnchor="middle" fill="var(--rre-muted)" fontSize="8.5">{t('Separates plan error vs. variance')}</text>

        <rect x="484" y="26" width="212" height="132" rx="8" fill="#05966910" stroke="#059669" />
        <text x="590" y="50" textAnchor="middle" fill="#059669" fontSize="9.8" fontWeight="700">{t('100+ Trade Distribution')}</text>
        <text x="590" y="82" textAnchor="middle" fill="var(--rre-ink)" fontSize="9">{t('Positive expectancy compounds')}</text>
        <text x="590" y="114" textAnchor="middle" fill="var(--rre-muted)" fontSize="8.5">{t('Includes 7–8 loss streaks safely')}</text>
      </svg>
      <figcaption className="rre-caption">
        {t('Expectancy only manifests across large rule-compliant sample sizes; small samples distort both winning streaks and cold runs.')}
      </figcaption>
    </figure>
  );
};

export const RiskRewardSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Standardize Every Trade in 1R',
      detail: 'Record exact initial dollar risk before entry so every win and loss normalizes into R-multiples.',
    },
    {
      title: '2. Compute Cost-Adjusted Floor',
      detail: 'Add average spread, commission, and slippage in R before comparing realized accuracy to break-even.',
    },
    {
      title: '3. Audit Planned vs. Realized R:R',
      detail: 'Check whether fear-based early exits or widened stops are shrinking realized payoff below chart targets.',
    },
    {
      title: '4. Evaluate 50–100+ Trade Blocks',
      detail: 'Wait for a statistically meaningful sample across changing regimes before altering model parameters.',
    },
  ];
  return (
    <figure className="rre-card" data-rre-figure="sequence">
      <div className="rre-card-head">
        <div className="rre-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Setup Expectancy Audit Workflow')}</span>
        </div>
        <span className="rre-badge">{t('4-Step Workflow')}</span>
      </div>
      <div className="rre-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`rre-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="rre-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="rre-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const RiskRewardCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [winRatePct, setWinRatePct] = useState(40);
  const [avgWinR, setAvgWinR] = useState(2.5);
  const [avgLossR, setAvgLossR] = useState(1.0);
  const [costPerTradeR, setCostPerTradeR] = useState(0.05);
  const [riskDollars, setRiskDollars] = useState(100);

  const res = evaluateSetupExpectancy({ winRatePct, avgWinR, avgLossR, costPerTradeR, riskDollars });

  return (
    <figure className="rre-card" data-rre-figure="calculator">
      <div className="rre-card-head">
        <div className="rre-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Live Expectancy, Cost Drag & 50-Trade Simulator')}</span>
        </div>
        <span className="rre-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="rre-form-grid">
          <label className="rre-field">
            <span>{t('Assumed Sample Accuracy (%)')}</span>
            <input type="number" step="1" min="5" max="95" value={winRatePct} onChange={(e) => setWinRatePct(Number(e.target.value))} />
          </label>
          <label className="rre-field">
            <span>{t('Realized Avg Win (R)')}</span>
            <input type="number" step="0.1" min="0.2" max="10" value={avgWinR} onChange={(e) => setAvgWinR(Number(e.target.value))} />
          </label>
          <label className="rre-field">
            <span>{t('Realized Avg Loss (R)')}</span>
            <input type="number" step="0.1" min="0.2" max="5" value={avgLossR} onChange={(e) => setAvgLossR(Number(e.target.value))} />
          </label>
          <label className="rre-field">
            <span>{t('Cost Drag per Trade (R)')}</span>
            <input type="number" step="0.01" min="0" max="0.5" value={costPerTradeR} onChange={(e) => setCostPerTradeR(Number(e.target.value))} />
          </label>
          <label className="rre-field">
            <span>{t('1R Dollar Risk ($)')}</span>
            <input type="number" step="25" min="10" value={riskDollars} onChange={(e) => setRiskDollars(Number(e.target.value))} />
          </label>
        </div>
      )}

      <div className="rre-metrics">
        <div className="rre-metric">
          <span className="rre-metric-label">{t('Break-Even (Gross / Net)')}</span>
          <span className="rre-metric-val">{`${res.breakEvenGrossPct}% / ${res.breakEvenNetPct}%`}</span>
        </div>
        <div className="rre-metric">
          <span className="rre-metric-label">{t('Net Expectancy per Trade')}</span>
          <span className="rre-metric-val">{`${res.netExpectancyR >= 0 ? '+' : ''}${res.netExpectancyR.toFixed(2)}R`}</span>
        </div>
        <div className="rre-metric">
          <span className="rre-metric-label">{t('Hypothetical 50-Trade Net')}</span>
          <span className="rre-metric-val">{`${res.sample50NetR >= 0 ? '+' : ''}${res.sample50NetR}R ($${res.sample50Dollars})`}</span>
        </div>
      </div>

      <div className="rre-note">
        <strong>{t('Sample Assessment:')}</strong> {t(res.assessmentKey)} — {t(res.varianceNoteKey)}
      </div>
    </figure>
  );
};

export const RiskRewardChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: '1:5 Screenshot Illusion',
      body: 'Advertising rare 1:5 runners while omitting the four failed -1R entries required to catch one.',
    },
    {
      title: 'Zero-Friction Backtests',
      body: 'Ignoring spread widening, commissions, and slippage makes thin 1:1.2 scalps appear profitable on paper.',
    },
    {
      title: 'Early-Exit Drift',
      body: 'Cutting winners at +1.2R while letting losers hit -1.0R turns positive expectancy negative.',
    },
  ];
  const gates = [
    'Every trade logged in standardized R-multiples rather than raw dollars or pips.',
    'Both Planned R:R and Realized R:R recorded separately to spot exit drift.',
    'Spreads, commissions, and rollover/slippage costs included in expectancy calculation.',
    'Sample size includes at least 50 to 100 rule-compliant setups (with failed entries kept).',
    'Rule violations tagged separately from compliant losses during variance drawdowns.',
    'Position risk per trade stays capped at <= 1% so 6-to-8-loss streaks remain survivable.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="rre-card" data-rre-figure="checklist">
      <div className="rre-card-head">
        <div className="rre-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three Expectancy Traps & Six Statistical Hygiene Gates')}</span>
        </div>
        <span className="rre-badge">{t('Audit Gate')}</span>
      </div>
      <div className="rre-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="rre-trap-item">
            <div className="rre-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="rre-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`rre-gate-btn ${checked[i] ? 'is-checked' : ''}`}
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
