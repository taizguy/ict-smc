import React, { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Compass, Layers, PlayCircle, ShieldAlert, Sliders } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { calculatePositionRisk, type RiskAssetClass } from '../utils/riskManagementMath';

export const RiskManagementHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="rm-card" data-rm-figure="hero">
      <div className="rm-card-head">
        <div className="rm-card-title">
          <ShieldAlert size={16} aria-hidden="true" />
          <span>{t('Capital Preservation Funnel: Equity -> 1R Budget -> Stop -> Size')}</span>
        </div>
        <span className="rm-badge">{t('Sizing Sequence')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="rm-svg"
        role="img"
        aria-label={t('Four-stage colour-block funnel converting account equity and risk percentage through stop-loss distance into rounded position size')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--rm-border)" />
        <rect x="26" y="42" width="150" height="120" rx="8" fill="#4f46e512" stroke="#4f46e5" />
        <text x="101" y="74" textAnchor="middle" fill="#4f46e5" fontSize="10.2" fontWeight="700">{t('1. Account Equity')}</text>
        <text x="101" y="102" textAnchor="middle" fill="var(--rm-ink)" fontSize="8.8">{t('Current Live Balance')}</text>
        <text x="101" y="124" textAnchor="middle" fill="var(--rm-muted)" fontSize="8.5" className="mono">{t('Example: $10,000')}</text>

        <rect x="194" y="42" width="150" height="120" rx="8" fill="#0891b212" stroke="#0891b2" />
        <text x="269" y="74" textAnchor="middle" fill="#0891b2" fontSize="10.2" fontWeight="700">{t('2. Risk Budget (1R)')}</text>
        <text x="269" y="102" textAnchor="middle" fill="var(--rm-ink)" fontSize="8.8">{t('0.5% to 1.0% Ceiling')}</text>
        <text x="269" y="124" textAnchor="middle" fill="var(--rm-muted)" fontSize="8.5" className="mono">{t('1% = $100 Max Plan')}</text>

        <rect x="362" y="42" width="150" height="120" rx="8" fill="#d9770612" stroke="#d97706" />
        <text x="437" y="74" textAnchor="middle" fill="#d97706" fontSize="10.2" fontWeight="700">{t('3. Structural Stop')}</text>
        <text x="437" y="102" textAnchor="middle" fill="var(--rm-ink)" fontSize="8.8">{t('Beyond Invalidation')}</text>
        <text x="437" y="124" textAnchor="middle" fill="var(--rm-muted)" fontSize="8.5" className="mono">{t('25 Pips × $10/lot')}</text>

        <rect x="530" y="42" width="164" height="120" rx="8" fill="#05966912" stroke="#059669" />
        <text x="612" y="74" textAnchor="middle" fill="#059669" fontSize="10.2" fontWeight="700">{t('4. Exact Size')}</text>
        <text x="612" y="102" textAnchor="middle" fill="var(--rm-ink)" fontSize="8.8">{t('Divide & Round Down')}</text>
        <text x="612" y="124" textAnchor="middle" fill="var(--rm-muted)" fontSize="8.5" className="mono">{t('0.40 Standard Lots')}</text>
      </svg>
      <figcaption className="rm-caption">
        {t('Fixing dollar risk first and dividing by structural stop distance keeps exposure uniform whether a setup needs an 8-pip or 35-pip invalidation.')}
      </figcaption>
    </figure>
  );
};

export const RiskManagementAsymmetryDiagram: React.FC = () => {
  const { t } = useTranslation();
  const bars = [
    { dd: '10%', rec: '+11.1%', w: 28, color: '#059669' },
    { dd: '25%', rec: '+33.3%', w: 72, color: '#0891b2' },
    { dd: '50%', rec: '+100%', w: 155, color: '#d97706' },
    { dd: '75%', rec: '+300%', w: 260, color: '#e11d48' },
    { dd: '90%', rec: '+900%', w: 390, color: '#be123c' },
  ];
  return (
    <figure className="rm-card" data-rm-figure="asymmetry">
      <div className="rm-card-head">
        <div className="rm-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Drawdown Recovery Asymmetry: Loss % vs. Required Gain %')}</span>
        </div>
        <span className="rm-badge">{t('Exponential Decay')}</span>
      </div>
      <svg
        viewBox="0 0 720 210"
        className="rm-svg"
        role="img"
        aria-label={t('Horizontal comparison bars showing that a 10% drawdown requires +11.1% recovery, 50% requires +100%, and 90% requires +900%')}
      >
        <rect x="10" y="10" width="700" height="190" rx="10" fill="var(--rr-paper)" stroke="var(--rm-border)" />
        <text x="48" y="34" fill="var(--rm-muted)" fontSize="9.2" fontWeight="700">{t('Account Drawdown')}</text>
        <text x="195" y="34" fill="var(--rm-muted)" fontSize="9.2" fontWeight="700">{t('Gain Required to Recover Prior Peak')}</text>
        {bars.map((b, i) => {
          const y = 50 + i * 29;
          return (
            <g key={b.dd}>
              <text x="48" y={y + 15} fill="var(--rm-ink)" fontSize="9.8" fontWeight="700" className="mono">{`-${b.dd}`}</text>
              <rect x="195" y={y} width={b.w} height="20" rx="5" fill={b.color} opacity="0.86" />
              <text x={195 + b.w + 10} y={y + 14} fill={b.color} fontSize="9.6" fontWeight="700" className="mono">{b.rec}</text>
            </g>
          );
        })}
      </svg>
      <figcaption className="rm-caption">
        {t('Because every loss shrinks the remaining capital base, recovery climbs non-linearly—making drawdown prevention far easier than drawdown recovery.')}
      </figcaption>
    </figure>
  );
};

export const RiskManagementCorrelationDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="rm-card" data-rm-figure="correlation">
      <div className="rm-card-head">
        <div className="rm-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Hidden Risk Stacking: Correlated Pairs vs. True 1% Isolation')}</span>
        </div>
        <span className="rm-badge">{t('Portfolio Guard')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="rm-svg"
        role="img"
        aria-label={t('Comparison between three correlated USD positions totaling 3% hidden theme risk and a single capped 1% theme exposure')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--rm-border)" />
        <rect x="26" y="26" width="320" height="138" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="186" y="48" textAnchor="middle" fill="#e11d48" fontSize="10" fontWeight="700">{t('Stacked USD Exposure (3% Hidden Risk)')}</text>
        <text x="186" y="78" textAnchor="middle" fill="var(--rm-ink)" fontSize="9" className="mono">{t('Long EUR/USD (1%) + Long GBP/USD (1%)')}</text>
        <text x="186" y="100" textAnchor="middle" fill="var(--rm-ink)" fontSize="9" className="mono">{t('+ Short USD/CHF (1%) = 3.0% Short USD')}</text>
        <text x="186" y="134" textAnchor="middle" fill="var(--rm-muted)" fontSize="8.5">{t('One DXY spike stops all three trades together')}</text>

        <rect x="374" y="26" width="320" height="138" rx="8" fill="#05966910" stroke="#059669" />
        <text x="534" y="48" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">{t('Theme-Capped Budget (1% Isolated)')}</text>
        <text x="534" y="78" textAnchor="middle" fill="var(--rm-ink)" fontSize="9">{t('Pick the cleanest single USD setup (1.0%)')}</text>
        <text x="534" y="100" textAnchor="middle" fill="var(--rm-ink)" fontSize="9">{t('Or split 0.5% + 0.5% across two pairs')}</text>
        <text x="534" y="134" textAnchor="middle" fill="var(--rm-muted)" fontSize="8.5">{t('Aggregate driver loss stays capped at 1R')}</text>
      </svg>
      <figcaption className="rm-caption">
        {t('Always measure risk at the macro-driver level so correlated currency pairs or equity index contracts do not multiply your single-idea loss.')}
      </figcaption>
    </figure>
  );
};

export const RiskManagementBreakersDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="rm-card" data-rm-figure="breakers">
      <div className="rm-card-head">
        <div className="rm-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Three-Tier Drawdown Circuit Breaker Ladder')}</span>
        </div>
        <span className="rm-badge">{t('Account Protection')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="rm-svg"
        role="img"
        aria-label={t('Three circuit breaker tiers: daily 2R to 3R stop, weekly 4R to 5R risk halving, and 8% to 10% hard review halt')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--rm-border)" />
        <rect x="24" y="26" width="212" height="132" rx="8" fill="#0891b210" stroke="#0891b2" />
        <text x="130" y="50" textAnchor="middle" fill="#0891b2" fontSize="9.8" fontWeight="700">{t('Tier 1: Daily Cap')}</text>
        <text x="130" y="82" textAnchor="middle" fill="var(--rm-ink)" fontSize="9.2" className="mono">{t('-2R to -3R Session Loss')}</text>
        <text x="130" y="114" textAnchor="middle" fill="var(--rm-muted)" fontSize="8.5">{t('Lock platform until next session')}</text>

        <rect x="254" y="26" width="212" height="132" rx="8" fill="#d9770610" stroke="#d97706" />
        <text x="360" y="50" textAnchor="middle" fill="#d97706" fontSize="9.8" fontWeight="700">{t('Tier 2: Weekly Throttle')}</text>
        <text x="360" y="82" textAnchor="middle" fill="var(--rm-ink)" fontSize="9.2" className="mono">{t('-4R to -5R Weekly Drop')}</text>
        <text x="360" y="114" textAnchor="middle" fill="var(--rm-muted)" fontSize="8.5">{t('Halve risk per trade (1% -> 0.5%)')}</text>

        <rect x="484" y="26" width="212" height="132" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="590" y="50" textAnchor="middle" fill="#e11d48" fontSize="9.8" fontWeight="700">{t('Tier 3: Equity Halt')}</text>
        <text x="590" y="82" textAnchor="middle" fill="var(--rm-ink)" fontSize="9.2" className="mono">{t('-8% to -10% Peak Drop')}</text>
        <text x="590" y="114" textAnchor="middle" fill="var(--rm-muted)" fontSize="8.5">{t('Pause live orders & audit replay')}</text>
      </svg>
      <figcaption className="rm-caption">
        {t('Pre-committed circuit breakers remove tilt decisions in the heat of a drawdown by specifying exact actions before losses occur.')}
      </figcaption>
    </figure>
  );
};

export const RiskManagementSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Verify Equity & Theme Cap',
      detail: 'Read current live balance and confirm open correlated trades leave room inside your session risk limit.',
    },
    {
      title: '2. Lock Structural Stop First',
      detail: 'Measure the exact tick or pip distance from planned entry to structural invalidation plus spread buffer.',
    },
    {
      title: '3. Divide & Round Down',
      detail: 'Divide your dollar 1R budget by (Stop Distance × Unit Value) and always round down to the nearest contract or micro lot.',
    },
    {
      title: '4. Submit Hard Stop Order',
      detail: 'Attach the protective broker stop-loss simultaneously with entry and log the trade in R-multiples.',
    },
  ];
  return (
    <figure className="rm-card" data-rm-figure="sequence">
      <div className="rm-card-head">
        <div className="rm-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Pre-Order Risk Sizing Protocol')}</span>
        </div>
        <span className="rm-badge">{t('4-Step Workflow')}</span>
      </div>
      <div className="rm-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`rm-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="rm-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="rm-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const RiskManagementCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [balance, setBalance] = useState(10000);
  const [riskPercent, setRiskPercent] = useState(1);
  const [stopDistance, setStopDistance] = useState(25);
  const [assetClass, setAssetClass] = useState<RiskAssetClass>('forex');

  const res = calculatePositionRisk({ balance, riskPercent, stopDistance, assetClass });

  return (
    <figure className="rm-card" data-rm-figure="calculator">
      <div className="rm-card-head">
        <div className="rm-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Live Position Size & 10-Loss Drawdown Calculator')}</span>
        </div>
        <span className="rm-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="rm-form-grid">
          <label className="rm-field">
            <span>{t('Account Balance ($)')}</span>
            <input type="number" step="100" min="100" value={balance} onChange={(e) => setBalance(Number(e.target.value))} />
          </label>
          <label className="rm-field">
            <span>{t('Risk per Trade (%)')}</span>
            <input type="number" step="0.25" min="0.25" max="20" value={riskPercent} onChange={(e) => setRiskPercent(Number(e.target.value))} />
          </label>
          <label className="rm-field">
            <span>{t('Stop Distance (Pips / Pts / $)')}</span>
            <input type="number" step="0.5" min="0.5" value={stopDistance} onChange={(e) => setStopDistance(Number(e.target.value))} />
          </label>
          <label className="rm-field">
            <span>{t('Instrument Class')}</span>
            <select value={assetClass} onChange={(e) => setAssetClass(e.target.value as RiskAssetClass)}>
              <option value="forex">{t('Forex (USD-quoted, $10/pip)')}</option>
              <option value="futures-mes">{t('Micro S&P Futures (MES $5/pt)')}</option>
              <option value="stocks">{t('Equities ($1/share move)')}</option>
              <option value="crypto">{t('Crypto Spot ($1/unit move)')}</option>
            </select>
          </label>
        </div>
      )}

      <div className="rm-metrics">
        <div className="rm-metric">
          <span className="rm-metric-label">{t('1R Dollar Budget')}</span>
          <span className="rm-metric-val">{`$${res.riskDollars.toFixed(2)}`}</span>
        </div>
        <div className="rm-metric">
          <span className="rm-metric-label">{t('Rounded Position Size')}</span>
          <span className="rm-metric-val">{res.positionUnitsLabel}</span>
        </div>
        <div className="rm-metric">
          <span className="rm-metric-label">{t('10-Loss Drawdown & Recovery')}</span>
          <span className="rm-metric-val">{`-${res.tenLossDrawdownPct}% / +${res.recoveryNeededPct}%`}</span>
        </div>
      </div>

      <div className="rm-note">
        <strong>{t('Risk Posture:')}</strong> {t(res.postureKey)} — {t(res.warningKey)}
      </div>
    </figure>
  );
};

export const RiskManagementChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Fixed Lot Habit',
      body: 'Trading 1.00 lot on both a 10-pip stop and a 45-pip stop causes random 4.5x swings in dollar risk.',
    },
    {
      title: 'Correlated Triple-Betting',
      body: 'Stacking 1% each on EUR/USD, GBP/USD, and AUD/USD creates 3% exposure to one USD spike.',
    },
    {
      title: 'Revenge Doubling',
      body: 'Increasing risk after losses turns manageable drawdowns into asymmetric -50% (+100% recovery) holes.',
    },
  ];
  const gates = [
    'Per-trade risk budget set at <= 1.0% (or pre-written strategy cap) of current equity.',
    'Structural stop distance measured first before calculating lot or contract count.',
    'Calculated position units rounded DOWN to available broker increment.',
    'Correlated open positions counted toward shared macro theme exposure cap.',
    'Daily and weekly drawdown circuit breakers remain unbroken prior to entry.',
    'Scheduled high-impact news and rollover spread windows checked.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="rm-card" data-rm-figure="checklist">
      <div className="rm-card-head">
        <div className="rm-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three Capital Traps & Six Pre-Trade Risk Gates')}</span>
        </div>
        <span className="rm-badge">{t('Audit Gate')}</span>
      </div>
      <div className="rm-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="rm-trap-item">
            <div className="rm-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="rm-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`rm-gate-btn ${checked[i] ? 'is-checked' : ''}`}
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
