import React, { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Compass, Layers, PlayCircle, ShieldAlert, Sliders } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateMarketCondition, type MarketRegimeState } from '../utils/marketConditionsMath';

export const MarketConditionsHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="mc-card" data-mc-figure="hero">
      <div className="mc-card-head">
        <div className="mc-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('The 4 Market Conditions & Stand-Aside Decision Funnel')}</span>
        </div>
        <span className="mc-badge">{t('Regime Map')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="mc-svg"
        role="img"
        aria-label={t('Four-state colour-block diagram mapping Consolidation, Expansion, Retracement, and Reversal alongside where not to trade')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--mc-border)" />
        <rect x="26" y="42" width="150" height="120" rx="8" fill="#d9770612" stroke="#d97706" />
        <text x="101" y="74" textAnchor="middle" fill="#d97706" fontSize="10.2" fontWeight="700">{t('1. Consolidation')}</text>
        <text x="101" y="102" textAnchor="middle" fill="var(--mc-ink)" fontSize="8.8">{t('Range-Bound Overlap')}</text>
        <text x="101" y="124" textAnchor="middle" fill="#e11d48" fontSize="8.4">{t('Skip mid-range chop')}</text>

        <rect x="194" y="42" width="150" height="120" rx="8" fill="#05966912" stroke="#059669" />
        <text x="269" y="74" textAnchor="middle" fill="#059669" fontSize="10.2" fontWeight="700">{t('2. Expansion')}</text>
        <text x="269" y="102" textAnchor="middle" fill="var(--mc-ink)" fontSize="8.8">{t('Directional Departure')}</text>
        <text x="269" y="124" textAnchor="middle" fill="#e11d48" fontSize="8.4">{t('Never chase mid-leg')}</text>

        <rect x="362" y="42" width="150" height="120" rx="8" fill="#4f46e512" stroke="#4f46e5" />
        <text x="437" y="74" textAnchor="middle" fill="#4f46e5" fontSize="10.2" fontWeight="700">{t('3. Retracement')}</text>
        <text x="437" y="102" textAnchor="middle" fill="var(--mc-ink)" fontSize="8.8">{t('Orderly Counter-Pull')}</text>
        <text x="437" y="124" textAnchor="middle" fill="#059669" fontSize="8.4">{t('Study FVG / OB zone')}</text>

        <rect x="530" y="42" width="164" height="120" rx="8" fill="#0891b212" stroke="#0891b2" />
        <text x="612" y="74" textAnchor="middle" fill="#0891b2" fontSize="10.2" fontWeight="700">{t('4. Reversal')}</text>
        <text x="612" y="102" textAnchor="middle" fill="var(--mc-ink)" fontSize="8.8">{t('Sweep + Confirmed MSS')}</text>
        <text x="612" y="124" textAnchor="middle" fill="#e11d48" fontSize="8.4">{t('Skip blind knife catches')}</text>
      </svg>
      <figcaption className="mc-caption">
        {t('Each market condition carries its own structural role and its own specific mistake—knowing when to wait is part of execution edge.')}
      </figcaption>
    </figure>
  );
};

export const MarketConditionsMatrixDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="mc-card" data-mc-figure="matrix">
      <div className="mc-card-head">
        <div className="mc-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Scale Relativity: Daily Consolidation vs. Intraday Expansion')}</span>
        </div>
        <span className="mc-badge">{t('Timeframe Scale')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="mc-svg"
        role="img"
        aria-label={t('Side by side diagram showing how a multi-day Daily consolidation contains smaller 15-minute expansion and retracement legs inside it')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--mc-border)" />
        <rect x="26" y="26" width="320" height="138" rx="8" fill="#d9770610" stroke="#d97706" />
        <text x="186" y="48" textAnchor="middle" fill="#d97706" fontSize="9.8" fontWeight="700">{t('Higher Timeframe (Daily Bounds)')}</text>
        <rect x="64" y="68" width="244" height="58" rx="4" fill="#d9770618" stroke="#d97706" strokeDasharray="4 3" />
        <text x="186" y="100" textAnchor="middle" fill="var(--mc-ink)" fontSize="9">{t('Consolidation inside prior week range')}</text>
        <text x="186" y="144" textAnchor="middle" fill="var(--mc-muted)" fontSize="8.4">{t('Define HTF boundaries before judging trend')}</text>

        <rect x="374" y="26" width="320" height="138" rx="8" fill="#4f46e510" stroke="#4f46e5" />
        <text x="534" y="48" textAnchor="middle" fill="#4f46e5" fontSize="9.8" fontWeight="700">{t('Lower Timeframe (M15 Inside Range)')}</text>
        <polyline points="404,132 454,74 504,104 564,68 624,128" fill="none" stroke="#4f46e5" strokeWidth="2.3" />
        <text x="534" y="144" textAnchor="middle" fill="var(--mc-muted)" fontSize="8.4">{t('Same path shows expansion & retracement')}</text>
      </svg>
      <figcaption className="mc-caption">
        {t('Market-condition categories depend on your chosen timeframe and bounds—always specify scale before calling a move a trend or chop.')}
      </figcaption>
    </figure>
  );
};

export const MarketConditionsDealingRangeDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="mc-card" data-mc-figure="dealing-range">
      <div className="mc-card-head">
        <div className="mc-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Dealing Range Equilibrium: Premium (>50%) vs. Discount (<50%)')}</span>
        </div>
        <span className="mc-badge">{t('Midpoint Math')}</span>
      </div>
      <svg
        viewBox="0 0 720 195"
        className="mc-svg"
        role="img"
        aria-label={t('Dealing range geometry diagram from low 100 to high 120 with equilibrium midpoint 110 dividing relative Premium above from relative Discount below')}
      >
        <rect x="10" y="10" width="700" height="175" rx="10" fill="var(--rr-paper)" stroke="var(--mc-border)" />
        <rect x="64" y="34" width="420" height="58" rx="6" fill="#e11d4812" stroke="#e11d48" />
        <text x="274" y="66" textAnchor="middle" fill="#e11d48" fontSize="10" fontWeight="700">{t('Relative Premium Zone (>50%: 110 to 120)')}</text>

        <line x1="56" y1="98" x2="500" y2="98" stroke="#d97706" strokeWidth="2.2" strokeDasharray="5 3" />
        <text x="595" y="102" textAnchor="middle" fill="#d97706" fontSize="9.6" fontWeight="700" className="mono">{t('Equilibrium = 110')}</text>

        <rect x="64" y="104" width="420" height="58" rx="6" fill="#05966912" stroke="#059669" />
        <text x="274" y="136" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">{t('Relative Discount Zone (<50%: 100 to 110)')}</text>

        <text x="595" y="62" textAnchor="middle" fill="var(--mc-muted)" fontSize="8.6">{t('Range High = 120')}</text>
        <text x="595" y="138" textAnchor="middle" fill="var(--mc-muted)" fontSize="8.6">{t('Range Low = 100')}</text>
      </svg>
      <figcaption className="mc-caption">
        {t('Equilibrium midpoint = (High + Low) / 2 measures relative price position inside a chosen range—not intrinsic economic value.')}
      </figcaption>
    </figure>
  );
};

export const MarketConditionsChopDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="mc-card" data-mc-figure="chop">
      <div className="mc-card-head">
        <div className="mc-card-title">
          <ShieldAlert size={16} aria-hidden="true" />
          <span>{t('Six Objective Stand-Aside Filters: Protecting Equity From Noise')}</span>
        </div>
        <span className="mc-badge">{t('No-Trade Rules')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="mc-svg"
        role="img"
        aria-label={t('Three stand-aside filter panels: overlapping chop and mid-range equilibrium, mid-expansion chasing, and pre-news or two-whipsaw halts')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--mc-border)" />
        <rect x="24" y="26" width="212" height="132" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="130" y="50" textAnchor="middle" fill="#e11d48" fontSize="9.8" fontWeight="700">{t('Overlapping Chop / 50%')}</text>
        <text x="130" y="84" textAnchor="middle" fill="var(--mc-ink)" fontSize="9">{t('Long two-way wicks inside range')}</text>
        <text x="130" y="114" textAnchor="middle" fill="var(--mc-muted)" fontSize="8.4">{t('Wait for clear break outside bounds')}</text>

        <rect x="254" y="26" width="212" height="132" rx="8" fill="#d9770610" stroke="#d97706" />
        <text x="360" y="50" textAnchor="middle" fill="#d97706" fontSize="9.8" fontWeight="700">{t('Late Expansion / Knives')}</text>
        <text x="360" y="84" textAnchor="middle" fill="var(--mc-ink)" fontSize="9">{t('Chasing 80% moved candles')}</text>
        <text x="360" y="114" textAnchor="middle" fill="var(--mc-muted)" fontSize="8.4">{t('Wait for pullback or confirmed MSS')}</text>

        <rect x="484" y="26" width="212" height="132" rx="8" fill="#4f46e510" stroke="#4f46e5" />
        <text x="590" y="50" textAnchor="middle" fill="#4f46e5" fontSize="9.8" fontWeight="700">{t('News / Holiday / 2-Stop')}</text>
        <text x="590" y="84" textAnchor="middle" fill="var(--mc-ink)" fontSize="9">{t('Pre-CPI freeze & double whipsaw')}</text>
        <text x="590" y="114" textAnchor="middle" fill="var(--mc-muted)" fontSize="8.4">{t('Not trading is an active position')}</text>
      </svg>
      <figcaption className="mc-caption">
        {t('Refusing unreadable conditions preserves both financial capital and mental clarity for genuinely asymmetric sessions.')}
      </figcaption>
    </figure>
  );
};

export const MarketConditionsSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Classify Current Condition',
      detail: 'Label whether your higher timeframe is in Consolidation, Expansion, Retracement, or Reversal.',
    },
    {
      title: '2. Lock Dealing Range Bounds',
      detail: 'Mark High, Low, and 50% Equilibrium = (High + Low) / 2 without retroactively moving failed ranges.',
    },
    {
      title: '3. Screen All 6 No-Trade Filters',
      detail: 'Stand aside immediately if price shows tight wick overlap, mid-range drift, pre-news freeze, or two whipsaws.',
    },
    {
      title: '4. Demand Sweep + Structural Shift',
      detail: 'Wait for a completed liquidity run and confirmed shift before applying your 1R entry plan.',
    },
  ];
  return (
    <figure className="mc-card" data-mc-figure="sequence">
      <div className="mc-card-head">
        <div className="mc-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Market Condition & Stand-Aside Filter')}</span>
        </div>
        <span className="mc-badge">{t('4-Step Workflow')}</span>
      </div>
      <div className="mc-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`mc-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="mc-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="mc-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const MarketConditionsCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [rangeHigh, setRangeHigh] = useState(1.092);
  const [rangeLow, setRangeLow] = useState(1.082);
  const [currentPrice, setCurrentPrice] = useState(1.087);
  const [regime, setRegime] = useState<MarketRegimeState>('tight-chop');
  const [htfConfirmed, setHtfConfirmed] = useState(false);

  const res = evaluateMarketCondition({ rangeHigh, rangeLow, currentPrice, regime, htfConfirmed });

  return (
    <figure className="mc-card" data-mc-figure="calculator">
      <div className="mc-card-head">
        <div className="mc-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Live Dealing-Range Equilibrium & Stand-Aside Evaluator')}</span>
        </div>
        <span className="mc-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="mc-form-grid">
          <label className="mc-field">
            <span>{t('Dealing Range High')}</span>
            <input type="number" step="0.0005" value={rangeHigh} onChange={(e) => setRangeHigh(Number(e.target.value))} />
          </label>
          <label className="mc-field">
            <span>{t('Dealing Range Low')}</span>
            <input type="number" step="0.0005" value={rangeLow} onChange={(e) => setRangeLow(Number(e.target.value))} />
          </label>
          <label className="mc-field">
            <span>{t('Current Price')}</span>
            <input type="number" step="0.0005" value={currentPrice} onChange={(e) => setCurrentPrice(Number(e.target.value))} />
          </label>
          <label className="mc-field">
            <span>{t('Observed Market State')}</span>
            <select value={regime} onChange={(e) => setRegime(e.target.value as MarketRegimeState)}>
              <option value="tight-chop">{t('Overlapping Consolidation Chop')}</option>
              <option value="mid-range">{t('Flat Mid-Range (~50%)')}</option>
              <option value="pre-news">{t('Pre-News / Holiday Freeze')}</option>
              <option value="two-whipsaws">{t('2 Consecutive Range Whipsaws')}</option>
              <option value="clean-expansion">{t('Clean Expansion + Retracement')}</option>
            </select>
          </label>
          <label className="mc-field">
            <span>{t('HTF & Structure Confirmed?')}</span>
            <select value={htfConfirmed ? 'yes' : 'no'} onChange={(e) => setHtfConfirmed(e.target.value === 'yes')}>
              <option value="no">{t('No — Unconfirmed')}</option>
              <option value="yes">{t('Yes — Verified Structure')}</option>
            </select>
          </label>
        </div>
      )}

      <div className="mc-metrics">
        <div className="mc-metric">
          <span className="mc-metric-label">{t('Equilibrium Midpoint')}</span>
          <span className="mc-metric-val">{res.midpoint.toFixed(4)}</span>
        </div>
        <div className="mc-metric">
          <span className="mc-metric-label">{t('Range Location (%)')}</span>
          <span className="mc-metric-val">{`${res.zonePositionPct.toFixed(1)}%`}</span>
        </div>
        <div className="mc-metric">
          <span className="mc-metric-label">{t('Zone Classification')}</span>
          <span className="mc-metric-val">{t(res.zoneLabelKey)}</span>
        </div>
      </div>

      <div className="mc-note">
        <strong>{t('Condition Verdict:')}</strong> {t(res.actionDecisionKey)} — {t(res.rationaleKey)}
      </div>
    </figure>
  );
};

export const MarketConditionsChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Trading Mid-Range Chop',
      body: 'Taking breakouts inside tight overlapping equilibrium turns normal liquidity pokes into rapid back-to-back stops.',
    },
    {
      title: 'Chasing Late Expansion',
      body: 'Buying after a huge candle already ran 80% of the daily range forces wide stops right before pullback.',
    },
    {
      title: 'Redrawing Failed Ranges',
      body: 'Shifting dealing-range lines after a stop-out hides objective market failure and distorts replay stats.',
    },
  ];
  const gates = [
    'Timeframe scale and dealing-range High/Low boundaries defined before session start.',
    'Current price verified away from messy overlapping consolidation chop.',
    'Not chasing an overextended expansion candle without waiting for retracement.',
    'No imminent high-impact CPI, NFP, or central-bank news freeze within the entry window.',
    'No two-whipsaw stop-out streak active on the same range during this session.',
    'Original dealing ranges and failed liquidity runs preserved intact in the review log.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="mc-card" data-mc-figure="checklist">
      <div className="mc-card-head">
        <div className="mc-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three Market-Condition Traps & Six Stand-Aside Gates')}</span>
        </div>
        <span className="mc-badge">{t('Audit Gate')}</span>
      </div>
      <div className="mc-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="mc-trap-item">
            <div className="mc-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="mc-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`mc-gate-btn ${checked[i] ? 'is-checked' : ''}`}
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
