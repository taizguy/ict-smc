import React, { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Compass, Layers, PlayCircle, ShieldAlert, Sliders } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateTradeManagement } from '../utils/tradeManagementMath';

export const TradeManagementHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="tm-card" data-tm-figure="hero">
      <div className="tm-card-head">
        <div className="tm-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Active Trade Lifecycle: 1R Risk -> Partial -> Break-Even -> Trail / Exit')}</span>
        </div>
        <span className="tm-badge">{t('Execution Lifecycle')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="tm-svg"
        role="img"
        aria-label={t('Four-stage lifecycle from initial 1R entry through milestone partial exit, structural break-even, and final runner exit')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--tm-border)" />
        <rect x="26" y="42" width="150" height="120" rx="8" fill="#4f46e512" stroke="#4f46e5" />
        <text x="101" y="74" textAnchor="middle" fill="#4f46e5" fontSize="10.2" fontWeight="700">{t('1. Initial Entry (1R)')}</text>
        <text x="101" y="102" textAnchor="middle" fill="var(--tm-ink)" fontSize="8.8">{t('Hard Structural Stop')}</text>
        <text x="101" y="124" textAnchor="middle" fill="var(--tm-muted)" fontSize="8.5">{t('Plan frozen before fill')}</text>

        <rect x="194" y="42" width="150" height="120" rx="8" fill="#0891b212" stroke="#0891b2" />
        <text x="269" y="74" textAnchor="middle" fill="#0891b2" fontSize="10.2" fontWeight="700">{t('2. Milestone Partial')}</text>
        <text x="269" y="102" textAnchor="middle" fill="var(--tm-ink)" fontSize="8.8">{t('Trim 30%–50% at Pool')}</text>
        <text x="269" y="124" textAnchor="middle" fill="var(--tm-muted)" fontSize="8.5">{t('Cuts open variance')}</text>

        <rect x="362" y="42" width="150" height="120" rx="8" fill="#d9770612" stroke="#d97706" />
        <text x="437" y="74" textAnchor="middle" fill="#d97706" fontSize="10.2" fontWeight="700">{t('3. Structural BE')}</text>
        <text x="437" y="102" textAnchor="middle" fill="var(--tm-ink)" fontSize="8.8">{t('Move After BOS Clears')}</text>
        <text x="437" y="124" textAnchor="middle" fill="var(--tm-muted)" fontSize="8.5">{t('Never choke too early')}</text>

        <rect x="530" y="42" width="164" height="120" rx="8" fill="#05966912" stroke="#059669" />
        <text x="612" y="74" textAnchor="middle" fill="#059669" fontSize="10.2" fontWeight="700">{t('4. Runner Trail / TP')}</text>
        <text x="612" y="102" textAnchor="middle" fill="var(--tm-ink)" fontSize="8.8">{t('Swing Pivot / ATR Trail')}</text>
        <text x="612" y="124" textAnchor="middle" fill="var(--tm-muted)" fontSize="8.5">{t('Respect session cutoff')}</text>
      </svg>
      <figcaption className="tm-caption">
        {t('Every active management step should trigger off predefined structural milestones rather than short-term emotional discomfort.')}
      </figcaption>
    </figure>
  );
};

export const TradeManagementPartialsDiagram: React.FC = () => {
  const { t } = useTranslation();
  const rows = [
    { label: '100% Hold -> 3R', val: '+3.00R', w: 300, color: '#059669' },
    { label: '50% @ 2R + 50% @ 3R', val: '+2.50R', w: 250, color: '#0891b2' },
    { label: '50% @ 1R + 50% @ 3R', val: '+2.00R', w: 200, color: '#4f46e5' },
    { label: '70% @ 1R + 30% @ 3R', val: '+1.60R', w: 160, color: '#d97706' },
  ];
  return (
    <figure className="tm-card" data-tm-figure="partials">
      <div className="tm-card-head">
        <div className="tm-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Scaling-Out Arithmetic: Blended R When Full 3R Target Hits')}</span>
        </div>
        <span className="tm-badge">{t('Payoff Trade-Off')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="tm-svg"
        role="img"
        aria-label={t('Horizontal bar comparison of blended R-multiples across 100% hold (+3.0R), 50% at 2R (+2.5R), 50% at 1R (+2.0R), and 70% at 1R (+1.6R)')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--tm-border)" />
        {rows.map((r, i) => {
          const y = 34 + i * 33;
          return (
            <g key={r.label}>
              <text x="34" y={y + 15} fill="var(--tm-ink)" fontSize="9.4" fontWeight="700" className="mono">{t(r.label)}</text>
              <rect x="245" y={y} width={r.w} height="22" rx="5" fill={r.color} opacity="0.86" />
              <text x={245 + r.w + 12} y={y + 15} fill={r.color} fontSize="9.6" fontWeight="700" className="mono">{r.val}</text>
            </g>
          );
        })}
      </svg>
      <figcaption className="tm-caption">
        {t('Partial profits lower emotional strain and smooth short-term cash flow, but heavy early trims compress top-end R payoff sharply.')}
      </figcaption>
    </figure>
  );
};

export const TradeManagementBeDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="tm-card" data-tm-figure="be">
      <div className="tm-card-head">
        <div className="tm-card-title">
          <ShieldAlert size={16} aria-hidden="true" />
          <span>{t('Premature Break-Even Choke vs. Post-Structure Protection')}</span>
        </div>
        <span className="tm-badge">{t('BE Timing')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="tm-svg"
        role="img"
        aria-label={t('Comparison showing a premature break-even stop choked by a normal pullback versus a stop moved to break-even only after an intermediate swing break')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--tm-border)" />
        <rect x="26" y="26" width="320" height="138" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="186" y="48" textAnchor="middle" fill="#e11d48" fontSize="9.8" fontWeight="700">{t('Premature BE (+0.5R Move)')}</text>
        <text x="186" y="82" textAnchor="middle" fill="var(--tm-ink)" fontSize="9">{t('Stop dragged to entry before BOS')}</text>
        <text x="186" y="108" textAnchor="middle" fill="var(--tm-ink)" fontSize="9">{t('Routine FVG retest tags 0R exit')}</text>
        <text x="186" y="138" textAnchor="middle" fill="var(--tm-muted)" fontSize="8.5">{t('Winner converts into scratch trade')}</text>

        <rect x="374" y="26" width="320" height="138" rx="8" fill="#05966910" stroke="#059669" />
        <text x="534" y="48" textAnchor="middle" fill="#059669" fontSize="9.8" fontWeight="700">{t('Confirmed Structural BE')}</text>
        <text x="534" y="82" textAnchor="middle" fill="var(--tm-ink)" fontSize="9">{t('Wait for intermediate swing BOS / +1.5R')}</text>
        <text x="534" y="108" textAnchor="middle" fill="var(--tm-ink)" fontSize="9">{t('Entry zone protected during expansion')}</text>
        <text x="534" y="138" textAnchor="middle" fill="var(--tm-muted)" fontSize="8.5">{t('Runner rides cleanly to liquidity target')}</text>
      </svg>
      <figcaption className="tm-caption">
        {t('Give trades structural breathing room inside the entry zone; advance stops to entry only after a real swing break confirms.')}
      </figcaption>
    </figure>
  );
};

export const TradeManagementTrailDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="tm-card" data-tm-figure="trail">
      <div className="tm-card-head">
        <div className="tm-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Trailing Mechanisms: Structural Swing vs. ATR Volatility vs. Session Cutoff')}</span>
        </div>
        <span className="tm-badge">{t('Trailing Modes')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="tm-svg"
        role="img"
        aria-label={t('Three trailing modes compared: structural swing pivot trail, ATR multiple trail, and time-based session close cutoff')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--tm-border)" />
        <rect x="24" y="26" width="212" height="132" rx="8" fill="#4f46e510" stroke="#4f46e5" />
        <text x="130" y="50" textAnchor="middle" fill="#4f46e5" fontSize="9.8" fontWeight="700">{t('1. Swing Pivot Trail')}</text>
        <text x="130" y="84" textAnchor="middle" fill="var(--tm-ink)" fontSize="9">{t('Behind confirmed HL / LH')}</text>
        <text x="130" y="114" textAnchor="middle" fill="var(--tm-muted)" fontSize="8.4">{t('Best for clean trending legs')}</text>

        <rect x="254" y="26" width="212" height="132" rx="8" fill="#0891b210" stroke="#0891b2" />
        <text x="360" y="50" textAnchor="middle" fill="#0891b2" fontSize="9.8" fontWeight="700">{t('2. ATR Volatility Trail')}</text>
        <text x="360" y="84" textAnchor="middle" fill="var(--tm-ink)" fontSize="9">{t('1.5×–2.0× ATR buffer')}</text>
        <text x="360" y="114" textAnchor="middle" fill="var(--tm-muted)" fontSize="8.4">{t('Adapts to volatility swings')}</text>

        <rect x="484" y="26" width="212" height="132" rx="8" fill="#d9770610" stroke="#d97706" />
        <text x="590" y="50" textAnchor="middle" fill="#d97706" fontSize="9.8" fontWeight="700">{t('3. Session / News Exit')}</text>
        <text x="590" y="84" textAnchor="middle" fill="var(--tm-ink)" fontSize="9">{t('16:00–17:00 NY or Pre-News')}</text>
        <text x="590" y="114" textAnchor="middle" fill="var(--tm-muted)" fontSize="8.4">{t('Prevents gap/rollover risk')}</text>
      </svg>
      <figcaption className="tm-caption">
        {t('Select one objective trailing convention upfront so exit adjustments stay systematic across winning streaks.')}
      </figcaption>
    </figure>
  );
};

export const TradeManagementSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Freeze Rules Before Entry',
      detail: 'Write exact partial percentages, break-even trigger, and final liquidity target prior to opening the order.',
    },
    {
      title: '2. Execute Milestone Partial',
      detail: 'Trim the planned fraction only when price reaches your predefined milestone (e.g., opposing swing or +1.5R).',
    },
    {
      title: '3. Shift Stop After BOS',
      detail: 'Move the remaining stop to break-even only after an intermediate Break of Structure clears the entry zone.',
    },
    {
      title: '4. Trail Confirmed Structure',
      detail: 'Advance stops behind newly formed higher lows/lower highs or exit cleanly ahead of session close.',
    },
  ];
  return (
    <figure className="tm-card" data-tm-figure="sequence">
      <div className="tm-card-head">
        <div className="tm-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Pre-Committed Trade Management Protocol')}</span>
        </div>
        <span className="tm-badge">{t('4-Step Workflow')}</span>
      </div>
      <div className="tm-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`tm-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="tm-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="tm-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const TradeManagementCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [partialPct, setPartialPct] = useState(50);
  const [partialR, setPartialR] = useState(1.5);
  const [runnerTargetR, setRunnerTargetR] = useState(3.0);
  const [beScratchRatePct, setBeScratchRatePct] = useState(25);
  const [riskDollars, setRiskDollars] = useState(100);

  const res = evaluateTradeManagement({ partialPct, partialR, runnerTargetR, beScratchRatePct, riskDollars });

  return (
    <figure className="tm-card" data-tm-figure="calculator">
      <div className="tm-card-head">
        <div className="tm-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Live Partial Exit & Break-Even Impact Calculator')}</span>
        </div>
        <span className="tm-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="tm-form-grid">
          <label className="tm-field">
            <span>{t('Partial Scale-Out (%)')}</span>
            <input type="number" step="10" min="0" max="90" value={partialPct} onChange={(e) => setPartialPct(Number(e.target.value))} />
          </label>
          <label className="tm-field">
            <span>{t('Partial Exit Level (R)')}</span>
            <input type="number" step="0.25" min="0.5" max="5" value={partialR} onChange={(e) => setPartialR(Number(e.target.value))} />
          </label>
          <label className="tm-field">
            <span>{t('Runner Target (R)')}</span>
            <input type="number" step="0.5" min="1" max="8" value={runnerTargetR} onChange={(e) => setRunnerTargetR(Number(e.target.value))} />
          </label>
          <label className="tm-field">
            <span>{t('Runner BE Scratch Rate (%)')}</span>
            <input type="number" step="5" min="0" max="80" value={beScratchRatePct} onChange={(e) => setBeScratchRatePct(Number(e.target.value))} />
          </label>
          <label className="tm-field">
            <span>{t('1R Dollar Risk ($)')}</span>
            <input type="number" step="25" min="10" value={riskDollars} onChange={(e) => setRiskDollars(Number(e.target.value))} />
          </label>
        </div>
      )}

      <div className="tm-metrics">
        <div className="tm-metric">
          <span className="tm-metric-label">{t('Blended Win (Full Target)')}</span>
          <span className="tm-metric-val">{`+${res.blendedFullWinR.toFixed(2)}R`}</span>
        </div>
        <div className="tm-metric">
          <span className="tm-metric-label">{t('Payoff Given Up vs. Hold')}</span>
          <span className="tm-metric-val">{`-${res.partialCostR.toFixed(2)}R`}</span>
        </div>
        <div className="tm-metric">
          <span className="tm-metric-label">{t('BE-Adjusted Avg Winner ($)')}</span>
          <span className="tm-metric-val">{`$${res.effectiveBlendedDollars}`}</span>
        </div>
      </div>

      <div className="tm-note">
        <strong>{t('Management Posture:')}</strong> {t(res.postureKey)} — {t(res.guidanceKey)}
      </div>
    </figure>
  );
};

export const TradeManagementChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Over-Trimming at +0.5R',
      body: 'Taking 70% off before +1R leaves almost no runner upside to pay for inevitable -1R stops.',
    },
    {
      title: 'Knee-Jerk Break-Even',
      body: 'Moving to entry on tiny green ticks lets routine retests knock you out before expansion.',
    },
    {
      title: 'Wick-Chasing Trails',
      body: 'Tightening stops behind every 1-minute candle turns steady trend runners into premature exits.',
    },
  ];
  const gates = [
    'Partial percentages and milestone R-levels written before opening the position.',
    'Break-even trigger requires intermediate BOS or cleared FVG—never arbitrary green P&L.',
    'Commission/slippage buffer considered when shifting stops near entry price.',
    'Trailing stop method fixed upfront (confirmed swing pivots or ATR multiple).',
    'High-impact news and session/weekend close cutoffs respected for intraday runners.',
    'Journal logs both actual exit R and unsplit baseline R to evaluate scaling edge.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="tm-card" data-tm-figure="checklist">
      <div className="tm-card-head">
        <div className="tm-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three Active-Management Traps & Six Discipline Gates')}</span>
        </div>
        <span className="tm-badge">{t('Audit Gate')}</span>
      </div>
      <div className="tm-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="tm-trap-item">
            <div className="tm-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="tm-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`tm-gate-btn ${checked[i] ? 'is-checked' : ''}`}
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
