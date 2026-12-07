import React, { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Compass, Layers, PlayCircle, ShieldAlert, Sliders } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { analyzeSmallAccountFloor, type SmallAccountVehicle } from '../utils/smallAccountsMath';

export const SmallAccountsHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="sa-card" data-sa-figure="hero">
      <div className="sa-card-head">
        <div className="sa-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Small Account Constraints: Balance -> Min Unit Floor -> 1% Cap -> Step-Down')}</span>
        </div>
        <span className="sa-badge">{t('Constraint Funnel')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="sa-svg"
        role="img"
        aria-label={t('Four-stage small-account risk filter checking balance, smallest contract increment, 1% risk budget, and drawdown step-down')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--sa-border)" />
        <rect x="26" y="42" width="150" height="120" rx="8" fill="#4f46e512" stroke="#4f46e5" />
        <text x="101" y="74" textAnchor="middle" fill="#4f46e5" fontSize="10.2" fontWeight="700">{t('1. Small Equity')}</text>
        <text x="101" y="102" textAnchor="middle" fill="var(--sa-ink)" fontSize="8.8">{t('Example: $500–$2,000')}</text>
        <text x="101" y="124" textAnchor="middle" fill="var(--sa-muted)" fontSize="8.5">{t('High cost sensitivity')}</text>

        <rect x="194" y="42" width="150" height="120" rx="8" fill="#0891b212" stroke="#0891b2" />
        <text x="269" y="74" textAnchor="middle" fill="#0891b2" fontSize="10.2" fontWeight="700">{t('2. Min Increment')}</text>
        <text x="269" y="102" textAnchor="middle" fill="var(--sa-ink)" fontSize="8.8">{t('0.01 Lot / 1 MES / Share')}</text>
        <text x="269" y="124" textAnchor="middle" fill="var(--sa-muted)" fontSize="8.5">{t('Check smallest unit risk')}</text>

        <rect x="362" y="42" width="150" height="120" rx="8" fill="#d9770612" stroke="#d97706" />
        <text x="437" y="74" textAnchor="middle" fill="#d97706" fontSize="10.2" fontWeight="700">{t('3. Budget Fit Check')}</text>
        <text x="437" y="102" textAnchor="middle" fill="var(--sa-ink)" fontSize="8.8">{t('Reject Oversized Units')}</text>
        <text x="437" y="124" textAnchor="middle" fill="var(--sa-muted)" fontSize="8.5">{t('Never force 10% bets')}</text>

        <rect x="530" y="42" width="164" height="120" rx="8" fill="#05966912" stroke="#059669" />
        <text x="612" y="74" textAnchor="middle" fill="#059669" fontSize="10.2" fontWeight="700">{t('4. Step-Down Rule')}</text>
        <text x="612" y="102" textAnchor="middle" fill="var(--sa-ink)" fontSize="8.8">{t('Halve Risk on Streaks')}</text>
        <text x="612" y="124" textAnchor="middle" fill="var(--sa-muted)" fontSize="8.5">{t('Anti-FOMO session cap')}</text>
      </svg>
      <figcaption className="sa-caption">
        {t('Small accounts succeed through granular position sizing and strict drawdown ceilings—not high leverage or weekly doubling targets.')}
      </figcaption>
    </figure>
  );
};

export const SmallAccountsIncrementDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="sa-card" data-sa-figure="increment">
      <div className="sa-card-head">
        <div className="sa-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Minimum Contract Floor Across $500 vs. $5,000 Balances')}</span>
        </div>
        <span className="sa-badge">{t('Increment Floor')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="sa-svg"
        role="img"
        aria-label={t('Comparison of $500 balance where 1 MES contract with 10-point stop risks 10% versus 0.01 micro FX lot risking 0.5%')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--sa-border)" />
        <rect x="26" y="26" width="320" height="138" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="186" y="48" textAnchor="middle" fill="#e11d48" fontSize="9.8" fontWeight="700">{t('$500 Account + 1 MES (10-Pt Stop)')}</text>
        <text x="186" y="82" textAnchor="middle" fill="var(--sa-ink)" fontSize="9.2" className="mono">{t('Min Risk = $50.00 (10.0% of Balance!)')}</text>
        <text x="186" y="110" textAnchor="middle" fill="var(--sa-ink)" fontSize="9">{t('Exceeds 1% ($5) ceiling by 10×')}</text>
        <text x="186" y="138" textAnchor="middle" fill="var(--sa-muted)" fontSize="8.5">{t('Arithmetic forbids trading this contract')}</text>

        <rect x="374" y="26" width="320" height="138" rx="8" fill="#05966910" stroke="#059669" />
        <text x="534" y="48" textAnchor="middle" fill="#059669" fontSize="9.8" fontWeight="700">{t('$500 Account + 0.01 Micro FX (25-Pip)')}</text>
        <text x="534" y="82" textAnchor="middle" fill="var(--sa-ink)" fontSize="9.2" className="mono">{t('Min Risk = $2.50 (0.5% of Balance)')}</text>
        <text x="534" y="110" textAnchor="middle" fill="var(--sa-ink)" fontSize="9">{t('Fits cleanly inside 1% ($5) cap')}</text>
        <text x="534" y="138" textAnchor="middle" fill="var(--sa-muted)" fontSize="8.5">{t('Preserves 20+ losses of survival room')}</text>
      </svg>
      <figcaption className="sa-caption">
        {t('Checking the minimum tradable unit against your percentage risk budget prevents hidden over-leveraging on small accounts.')}
      </figcaption>
    </figure>
  );
};

export const SmallAccountsCompoundingDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="sa-card" data-sa-figure="compounding">
      <div className="sa-card-head">
        <div className="sa-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Smooth Doubling Myth vs. Real Sequence With Drawdowns')}</span>
        </div>
        <span className="sa-badge">{t('Compounding Reality')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="sa-svg"
        role="img"
        aria-label={t('Two-panel contrast between unrealistic straight exponential compounding projections and jagged real equity paths including drawdowns and costs')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--sa-border)" />
        <rect x="26" y="26" width="320" height="138" rx="8" fill="#d9770610" stroke="#d97706" />
        <text x="186" y="48" textAnchor="middle" fill="#d97706" fontSize="9.8" fontWeight="700">{t('Spreadsheet Myth (Smooth Curve)')}</text>
        <polyline points="56,138 118,128 180,112 242,88 308,52" fill="none" stroke="#d97706" strokeWidth="2.4" strokeDasharray="5 3" />
        <text x="186" y="148" textAnchor="middle" fill="var(--sa-muted)" fontSize="8.5">{t('Ignores losing streaks, spreads & costs')}</text>

        <rect x="374" y="26" width="320" height="138" rx="8" fill="#0891b210" stroke="#0891b2" />
        <text x="534" y="48" textAnchor="middle" fill="#0891b2" fontSize="9.8" fontWeight="700">{t('Recorded Reality (Jagged Distribution)')}</text>
        <polyline points="404,132 454,142 504,116 554,126 604,92 658,76" fill="none" stroke="#0891b2" strokeWidth="2.4" />
        <text x="534" y="148" textAnchor="middle" fill="var(--sa-muted)" fontSize="8.5">{t('Flat vs. compounded tested on same log')}</text>
      </svg>
      <figcaption className="sa-caption">
        {t('Compare flat and compounded sizing across the exact same recorded sequence instead of projecting smooth exponential curves.')}
      </figcaption>
    </figure>
  );
};

export const SmallAccountsStepDownDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="sa-card" data-sa-figure="stepdown">
      <div className="sa-card-head">
        <div className="sa-card-title">
          <ShieldAlert size={16} aria-hidden="true" />
          <span>{t('Illustrative Drawdown Step-Down Ladder')}</span>
        </div>
        <span className="sa-badge">{t('Risk Throttle')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="sa-svg"
        role="img"
        aria-label={t('Three-tier small-account drawdown throttle: 1.0% normal budget, 0.5% caution budget after 3 losses, and simulation/review pause after 5+ losses')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--sa-border)" />
        <rect x="24" y="26" width="212" height="132" rx="8" fill="#05966910" stroke="#059669" />
        <text x="130" y="50" textAnchor="middle" fill="#059669" fontSize="9.8" fontWeight="700">{t('Baseline (Normal Form)')}</text>
        <text x="130" y="84" textAnchor="middle" fill="var(--sa-ink)" fontSize="9.2" className="mono">{t('0.5%–1.0% Planned Risk')}</text>
        <text x="130" y="114" textAnchor="middle" fill="var(--sa-muted)" fontSize="8.4">{t('Requires verified unit fit')}</text>

        <rect x="254" y="26" width="212" height="132" rx="8" fill="#d9770610" stroke="#d97706" />
        <text x="360" y="50" textAnchor="middle" fill="#d97706" fontSize="9.8" fontWeight="700">{t('3-Loss Sequence')}</text>
        <text x="360" y="84" textAnchor="middle" fill="var(--sa-ink)" fontSize="9.2" className="mono">{t('Halve Planned Risk (0.5×)')}</text>
        <text x="360" y="114" textAnchor="middle" fill="var(--sa-muted)" fontSize="8.4">{t('Slows equity slide immediately')}</text>

        <rect x="484" y="26" width="212" height="132" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="590" y="50" textAnchor="middle" fill="#e11d48" fontSize="9.8" fontWeight="700">{t('5+ Losses / Tilt Trigger')}</text>
        <text x="590" y="84" textAnchor="middle" fill="var(--sa-ink)" fontSize="9.2" className="mono">{t('Pause Live -> Paper / Replay')}</text>
        <text x="590" y="114" textAnchor="middle" fill="var(--sa-muted)" fontSize="8.4">{t('Audit journal before resuming')}</text>
      </svg>
      <figcaption className="sa-caption">
        {t('Reducing risk after consecutive losses protects scarce small-account equity until execution clarity returns.')}
      </figcaption>
    </figure>
  );
};

export const SmallAccountsSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Audit Minimum Contract Fit',
      detail: 'Confirm 0.01 lot, 1 micro contract, or fractional shares stay inside your 1% risk cap at the structural stop.',
    },
    {
      title: '2. Lock Session & Exposure Caps',
      detail: 'Write maximum daily trades, maximum open theme risk, and exact reasons to stop before market open.',
    },
    {
      title: '3. Separate Study & Live Logs',
      detail: 'Keep retrospective chart annotations out of live performance evidence and log every rule break honestly.',
    },
    {
      title: '4. Step Down on Cold Runs',
      detail: 'Halve planned risk or switch to paper practice after consecutive losses or post-win overconfidence.',
    },
  ];
  return (
    <figure className="sa-card" data-sa-figure="sequence">
      <div className="sa-card-head">
        <div className="sa-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Small-Account Readiness Workflow')}</span>
        </div>
        <span className="sa-badge">{t('4-Step Workflow')}</span>
      </div>
      <div className="sa-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`sa-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="sa-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="sa-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const SmallAccountsCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [balance, setBalance] = useState(1000);
  const [riskPercent, setRiskPercent] = useState(1);
  const [stopDistance, setStopDistance] = useState(20);
  const [vehicle, setVehicle] = useState<SmallAccountVehicle>('fx-micro');
  const [consecutiveLosses, setConsecutiveLosses] = useState(0);

  const res = analyzeSmallAccountFloor({ balance, riskPercent, stopDistance, vehicle, consecutiveLosses });

  return (
    <figure className="sa-card" data-sa-figure="calculator">
      <div className="sa-card-head">
        <div className="sa-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Live Minimum-Increment Fit & Drawdown Step-Down Lab')}</span>
        </div>
        <span className="sa-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="sa-form-grid">
          <label className="sa-field">
            <span>{t('Account Balance ($)')}</span>
            <input type="number" step="50" min="100" value={balance} onChange={(e) => setBalance(Number(e.target.value))} />
          </label>
          <label className="sa-field">
            <span>{t('Target Risk (%)')}</span>
            <input type="number" step="0.25" min="0.25" max="10" value={riskPercent} onChange={(e) => setRiskPercent(Number(e.target.value))} />
          </label>
          <label className="sa-field">
            <span>{t('Stop Distance (Pips / Pts)')}</span>
            <input type="number" step="1" min="1" value={stopDistance} onChange={(e) => setStopDistance(Number(e.target.value))} />
          </label>
          <label className="sa-field">
            <span>{t('Smallest Unit Vehicle')}</span>
            <select value={vehicle} onChange={(e) => setVehicle(e.target.value as SmallAccountVehicle)}>
              <option value="fx-micro">{t('0.01 Micro FX Lot ($0.10/pip)')}</option>
              <option value="mes-futures">{t('1 MES Micro S&P ($5/pt)')}</option>
              <option value="mnq-futures">{t('1 MNQ Micro Nasdaq ($2/pt)')}</option>
              <option value="fractional-shares">{t('Fractional Shares (~$1 min)')}</option>
            </select>
          </label>
          <label className="sa-field">
            <span>{t('Consecutive Losses')}</span>
            <input type="number" step="1" min="0" max="10" value={consecutiveLosses} onChange={(e) => setConsecutiveLosses(Number(e.target.value))} />
          </label>
        </div>
      )}

      <div className="sa-metrics">
        <div className="sa-metric">
          <span className="sa-metric-label">{t('1% Planned Budget vs. Min Unit')}</span>
          <span className="sa-metric-val">{`$${res.plannedRiskDollars.toFixed(2)} vs. $${res.minimumUnitRiskDollars.toFixed(2)}`}</span>
        </div>
        <div className="sa-metric">
          <span className="sa-metric-label">{t('Min Unit Actual Account Risk')}</span>
          <span className="sa-metric-val">{`${res.minimumUnitActualPct.toFixed(2)}%`}</span>
        </div>
        <div className="sa-metric">
          <span className="sa-metric-label">{t('Step-Down Adjusted Risk')}</span>
          <span className="sa-metric-val">{`${res.stepDownRiskPct.toFixed(2)}%`}</span>
        </div>
      </div>

      <div className="sa-note">
        <strong>{t('Vehicle Verdict:')}</strong> {t(res.verdictKey)} — {t(res.stepDownNoteKey)}
      </div>
    </figure>
  );
};

export const SmallAccountsChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Weekly Doubling Promises',
      body: 'Treating compounding spreadsheets as income schedules forces reckless leverage on tiny balances.',
    },
    {
      title: 'Oversized Minimum Contracts',
      body: 'Trading 1 MES on a $300 balance risks 15%–20% per setup even when the chart stop looks tight.',
    },
    {
      title: 'Post-Win Euphoria Trades',
      body: 'Jumping straight back into live risk after a big win or missed move gives back disciplined gains.',
    },
  ];
  const gates = [
    'Smallest tradable lot or contract increment verified to fit inside planned % risk cap.',
    'Daily session trade count limit and maximum loss cutoff written prior to open.',
    'Step-down risk reduction rule defined for 3+ consecutive losses.',
    'Post-win and missed-move anti-FOMO cool-down rule committed (switch to paper if tempted).',
    'Retrospective study screenshots kept separate from actual live execution journal.',
    'Profitable rule violations tagged honestly as violations rather than validated habits.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="sa-card" data-sa-figure="checklist">
      <div className="sa-card-head">
        <div className="sa-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three Small-Account Traps & Six Anti-FOMO Gates')}</span>
        </div>
        <span className="sa-badge">{t('Audit Gate')}</span>
      </div>
      <div className="sa-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="sa-trap-item">
            <div className="sa-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="sa-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`sa-gate-btn ${checked[i] ? 'is-checked' : ''}`}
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
