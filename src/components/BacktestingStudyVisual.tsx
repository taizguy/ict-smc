import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Calculator,
  CheckCircle2,
  FileText,
  FlaskConical,
  Layers,
  PlayCircle,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { calculateBacktestPartials } from '../utils/backtestingStudyMath';

export const BacktestingStudyHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  const stages = [
    { x: 20, title: '1. Fixed Spec', sub: 'Entry, SL, TP, Expiry', color: '#4f46e5', textColor: 'var(--bt-accent)' },
    { x: 158, title: '2. In-Sample (70%)', sub: 'Build & Refine', color: '#0891b2' },
    { x: 296, title: '3. Cost Model', sub: 'Spread + Slippage', color: '#d97706' },
    { x: 434, title: '4. Holdout (30%)', sub: 'Untouched Dates', color: '#059669', textColor: 'var(--bt-emerald)' },
    { x: 572, title: '5. Forward Test', sub: 'Real-Time Demo', color: '#7c3aed', textColor: 'var(--bt-violet)' },
  ];
  return (
    <figure className="bt-card" data-bt-figure="hero">
      <div className="bt-card-head">
        <div className="bt-card-title">
          <FlaskConical size={16} aria-hidden="true" />
          <span>{t('Five-Stage Backtest Integrity Pipeline')}</span>
        </div>
        <span className="bt-badge">{t('Sample Integrity')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="bt-svg"
        role="img"
        aria-label={t('Five stages: Fixed Rule Spec, In-Sample Replay, Cost & Slippage Deduction, Out-of-Sample Holdout, and Forward Paper Test')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--bt-border)" />
        {stages.map((s) => (
          <g key={s.title}>
            <rect x={s.x} y="32" width="128" height="126" rx="8" fill={`${s.color}12`} stroke={s.color} />
            <text x={s.x + 64} y="68" textAnchor="middle" fill={s.textColor ?? s.color} fontSize="9.8" fontWeight="700">{t(s.title)}</text>
            <text x={s.x + 64} y="106" textAnchor="middle" fill="var(--bt-ink)" fontSize="8.6">{t(s.sub)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="bt-caption">
        {t('Separating rule discovery from out-of-sample evaluation prevents mistaking historical noise for durable edge.')}
      </figcaption>
    </figure>
  );
};

export const BacktestingStudySplitDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="bt-card" data-bt-figure="split">
      <div className="bt-card-head">
        <div className="bt-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('In-Sample Tuning (70%) vs. Out-of-Sample Evaluation (30%)')}</span>
        </div>
        <span className="bt-badge">{t('Anti-Overfitting')}</span>
      </div>
      <svg
        viewBox="0 0 720 170"
        className="bt-svg"
        role="img"
        aria-label={t('Timeline diagram separating 70% training data from 30% untouched holdout dates and live forward tracking')}
      >
        <rect x="10" y="10" width="700" height="150" rx="10" fill="var(--rr-paper)" stroke="var(--bt-border)" />
        <rect x="24" y="26" width="440" height="118" rx="8" fill="#0891b212" stroke="#0891b2" />
        <text x="244" y="58" textAnchor="middle" fill="#0891b2" fontSize="10" fontWeight="700">{t('70% In-Sample Training Window')}</text>
        <text x="244" y="96" textAnchor="middle" fill="var(--bt-ink)" fontSize="8.8">{t('Allowed to inspect setups & freeze v1.0')}</text>

        <rect x="478" y="26" width="218" height="118" rx="8" fill="#05966912" stroke="#059669" />
        <text x="587" y="58" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">{t('30% Out-of-Sample Holdout')}</text>
        <text x="587" y="96" textAnchor="middle" fill="var(--bt-ink)" fontSize="8.5">{t('Zero rule edits — test frozen v1.0 once')}</text>
      </svg>
      <figcaption className="bt-caption">
        {t('Never re-optimize rules repeatedly on the same 30% holdout set or it loses out-of-sample independence.')}
      </figcaption>
    </figure>
  );
};

export const BacktestingStudyOutcomesDiagram: React.FC = () => {
  const { t } = useTranslation();
  const cols = [
    { x: 24, title: 'Missed Limit (102.25)', mid: 'No Fill Recorded', bot: 'Excluded from R', color: '#d97706' },
    { x: 254, title: 'Clean Loss (97.75)', mid: '-1.06R Slippage Cost', bot: 'Valid Process', color: '#0891b2' },
    { x: 484, title: 'Rule-Break Profit', mid: 'Chased Extended Bar', bot: 'Flagged Process Fail', color: '#e11d48' },
  ];
  return (
    <figure className="bt-card" data-bt-figure="outcomes">
      <div className="bt-card-head">
        <div className="bt-card-title">
          <FileText size={16} aria-hidden="true" />
          <span>{t('Process Adherence vs. Realised Outcome Matrix')}</span>
        </div>
        <span className="bt-badge">{t('Audit Matrix')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="bt-svg"
        role="img"
        aria-label={t('Three contrasting audit states: Missed Fill (0R), Rule-Following Loss (-1R), and Rule-Breaking Profit (Process Fail)')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--bt-border)" />
        {cols.map((c) => (
          <g key={c.title}>
            <rect x={c.x} y="26" width="212" height="128" rx="8" fill={`${c.color}10`} stroke={c.color} />
            <text x={c.x + 106} y="54" textAnchor="middle" fill={c.color} fontSize="10" fontWeight="700">{t(c.title)}</text>
            <text x={c.x + 106} y="88" textAnchor="middle" fill="var(--bt-ink)" fontSize="9" className="mono">{t(c.mid)}</text>
            <text x={c.x + 106} y="122" textAnchor="middle" fill="var(--bt-muted)" fontSize="8.5">{t(c.bot)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="bt-caption">
        {t('Separating adherence from profit stops lucky chases and near-miss limits from corrupting sample statistics.')}
      </figcaption>
    </figure>
  );
};

export const BacktestingStudyPartialsDiagram: React.FC = () => {
  const { t } = useTranslation();
  const bars = [
    { label: 'Full Target (110)', val: '+2.0R (+8 pts)', w: 340, color: '#059669' },
    { label: '50% @106 + 50% @110', val: '+1.5R (+6 pts)', w: 255, color: '#0891b2' },
    { label: '50% @106 + 50% @102 (BE)', val: '+0.5R (+2 pts)', w: 85, color: '#4f46e5' },
  ];
  return (
    <figure className="bt-card" data-bt-figure="partials">
      <div className="bt-card-head">
        <div className="bt-card-title">
          <Calculator size={16} aria-hidden="true" />
          <span>{t('Partial-Exit Weighted R Comparison (Entry 102, Stop 98 = 4 pts = 1R)')}</span>
        </div>
        <span className="bt-badge">{t('Partial Math')}</span>
      </div>
      <svg
        viewBox="0 0 720 175"
        className="bt-svg"
        role="img"
        aria-label={t('Comparison bars showing full 2R target (+8 pts), 50/50 split (+6 pts = +1.5R), and 50% target1 + 50% BE (+2 pts = +0.5R)')}
      >
        <rect x="10" y="10" width="700" height="155" rx="10" fill="var(--rr-paper)" stroke="var(--bt-border)" />
        {bars.map((b, i) => {
          const y = 34 + i * 40;
          return (
            <g key={b.label}>
              <text x="28" y={y + 15} fill="var(--bt-ink)" fontSize="9.2" fontWeight="700">{t(b.label)}</text>
              <rect x="235" y={y} width={b.w} height="22" rx="5" fill={b.color} opacity="0.88" />
              <text x={235 + b.w + 10} y={y + 15} fill={b.color} fontSize="9.2" fontWeight="700" className="mono">{b.val}</text>
            </g>
          );
        })}
      </svg>
      <figcaption className="bt-caption">
        {t('Remainder exit at entry (102) yields +0.5R total rather than 0R; never confuse remainder BE with full-position BE.')}
      </figcaption>
    </figure>
  );
};

export const BacktestingStudySequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Freeze Rules & Split',
      detail: 'Declare entry, stop, management, and cost assumptions; hold back 30% untouched dates.',
    },
    {
      title: '2. Log All Outcomes',
      detail: 'Record rejected days and missed limits alongside filled winners and losers with screenshots.',
    },
    {
      title: '3. Weight Partials & Costs',
      detail: 'Compute exact weighted R for scaled exits and apply slippage/commissions across every leg.',
    },
    {
      title: '4. Test Holdout Once',
      detail: 'Run the frozen specification on untouched out-of-sample data before forward paper testing.',
    },
  ];
  return (
    <figure className="bt-card" data-bt-figure="sequence">
      <div className="bt-card-head">
        <div className="bt-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Backtesting Integrity Protocol')}</span>
        </div>
        <span className="bt-badge">{t('Audit Flow')}</span>
      </div>
      <div className="bt-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`bt-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="bt-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="bt-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const BacktestingStudyCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [entry, setEntry] = useState(102);
  const [stop, setStop] = useState(98);
  const [target1, setTarget1] = useState(106);
  const [target2, setTarget2] = useState(110);
  const [firstExitPct, setFirstExitPct] = useState(50);
  const [winnerSharePct, setWinnerSharePct] = useState(40);
  const [costR, setCostR] = useState(0.1);

  const res = calculateBacktestPartials({
    entry,
    stop,
    target1,
    target2,
    firstExitPct,
    winnerSharePct,
    costR,
  });

  return (
    <figure className="bt-card" data-bt-figure="calculator">
      <div className="bt-card-head">
        <div className="bt-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Live Partial-Exit Weighted R & Cost-Adjusted Arithmetic Calculator')}</span>
        </div>
        <span className="bt-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="bt-form-grid">
          <label className="bt-field">
            <span>{t('Entry Price')}</span>
            <input type="number" step="0.5" value={entry} onChange={(e) => setEntry(Number(e.target.value))} />
          </label>
          <label className="bt-field">
            <span>{t('Initial Stop Price')}</span>
            <input type="number" step="0.5" value={stop} onChange={(e) => setStop(Number(e.target.value))} />
          </label>
          <label className="bt-field">
            <span>{t('Partial Target 1')}</span>
            <input type="number" step="0.5" value={target1} onChange={(e) => setTarget1(Number(e.target.value))} />
          </label>
          <label className="bt-field">
            <span>{t('Final Target 2')}</span>
            <input type="number" step="0.5" value={target2} onChange={(e) => setTarget2(Number(e.target.value))} />
          </label>
          <label className="bt-field">
            <span>{t('First Partial Exit (%)')}</span>
            <input type="number" step="10" min="0" max="100" value={firstExitPct} onChange={(e) => setFirstExitPct(Number(e.target.value))} />
          </label>
          <label className="bt-field">
            <span>{t('Assumed Winner Share (%)')}</span>
            <input type="number" step="5" min="5" max="95" value={winnerSharePct} onChange={(e) => setWinnerSharePct(Number(e.target.value))} />
          </label>
          <label className="bt-field">
            <span>{t('Avg Cost per Trade (R)')}</span>
            <input type="number" step="0.02" min="0" max="0.5" value={costR} onChange={(e) => setCostR(Number(e.target.value))} />
          </label>
        </div>
      )}

      <div className="bt-metrics">
        <div className="bt-metric">
          <span className="bt-metric-label">{t('1R Risk / Weighted Reward')}</span>
          <span className="bt-metric-val">{`${res.riskPoints} pts / +${res.weightedRewardR.toFixed(2)}R`}</span>
        </div>
        <div className="bt-metric">
          <span className="bt-metric-label">{t('If Remainder Exits @ Entry')}</span>
          <span className="bt-metric-val">{`+${res.beRemainderR.toFixed(2)}R`}</span>
        </div>
        <div className="bt-metric">
          <span className="bt-metric-label">{t('Net Arithmetic Expectancy')}</span>
          <span className="bt-metric-val">{`${res.netExpectancyR >= 0 ? '+' : ''}${res.netExpectancyR.toFixed(2)}R`}</span>
        </div>
      </div>

      <div className="bt-note">
        <strong>{t('Backtest Math:')}</strong> {t(res.postureKey)} — {res.warningKey}
      </div>
    </figure>
  );
};

export const BacktestingStudyChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Curve-Fitting In-Sample',
      body: 'Tweaking filters repeatedly on 25–30 trades creates an illusion that collapses on unseen data.',
    },
    {
      title: 'Free-Trade Labeling Error',
      body: 'Calling a scaled trade with remainder BE a 0R scratch hides real +0.5R partial accounting.',
    },
    {
      title: 'Zero-Cost Backtests',
      body: 'Omitting spreads, commissions, and stop slippage exaggerates net expectancy.',
    },
  ];
  const gates = [
    'Context, entry, stop, management, and expiry declared prior to replay.',
    'Training dates separated cleanly from untouched out-of-sample holdout dates.',
    'Missed limits logged as no-fill rows rather than phantom winners.',
    'Spreads, commissions, and stop slippage deducted consistently across trades.',
    'Partial exits calculated using exact position-weighted R arithmetic.',
    'Process adherence graded separately from profit so lucky chases stay excluded.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="bt-card" data-bt-figure="checklist">
      <div className="bt-card-head">
        <div className="bt-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three Backtesting Traps & Six Statistical Integrity Gates')}</span>
        </div>
        <span className="bt-badge">{t('Integrity Gate')}</span>
      </div>
      <div className="bt-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="bt-trap-item">
            <div className="bt-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="bt-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`bt-gate-btn ${checked[i] ? 'is-checked' : ''}`}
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
