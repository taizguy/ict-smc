import React, { useState } from 'react';
import {
  Activity,
  BarChart2,
  CheckSquare,
  Compass,
  Layers,
  PlayCircle,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { calculateMarketAlchemyLevels } from '../utils/marketAlchemyMath';

export const MarketAlchemyHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ma-card" data-ma-figure="hero">
      <div className="ma-card-head">
        <div className="ma-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('NQ RTH Opening Gap (33.75 pts) & ATH Projection Ladder')}</span>
        </div>
        <span className="ma-badge">{t('ATH Case Walkthrough')}</span>
      </div>
      <svg
        viewBox="0 0 720 260"
        className="ma-svg"
        role="img"
        aria-label={t('RTH opening gap from 29,476.25 to 29,510.00 projected linearly up to -7 at 29,746.25 and -8 at 29,780.00')}
      >
        <rect x="10" y="10" width="700" height="240" rx="10" fill="var(--rr-paper)" stroke="var(--ma-border)" />

        {/* Gap box */}
        <rect x="24" y="170" width="276" height="60" rx="6" fill="#0891b218" stroke="#0891b2" />
        <text x="34" y="187" fill="#0891b2" fontSize="10" fontWeight="700" className="mono">{t('0.0 (16:14 Close): 29,510.00')}</text>
        <text x="34" y="204" fill="var(--ma-ink)" fontSize="10" className="mono">{t('1.0 (09:30 Open): 29,476.25')}</text>
        <text x="34" y="220" fill="#0891b2" fontSize="9.5" fontWeight="700" className="mono">{t('Width: 33.75 pts')}</text>

        {/* Projection Ladder */}
        <line x1="316" y1="182" x2="684" y2="182" stroke="#0891b2" strokeWidth="1.5" />
        <text x="324" y="176" fill="var(--ma-muted)" fontSize="9.5" className="mono">{t('0.0 Prior Close: 29,510.00 (Gap CE: 29,493.125)')}</text>

        <line x1="316" y1="138" x2="684" y2="138" stroke="var(--ma-muted)" strokeDasharray="4 3" />
        <text x="324" y="132" fill="var(--ma-ink)" fontSize="9.5" className="mono">{t('-6.5: 29,729.375 (Exceeded before 11:30)')}</text>

        <line x1="316" y1="108" x2="684" y2="108" stroke="#d97706" strokeDasharray="4 3" />
        <text x="324" y="102" fill="#d97706" fontSize="9.5" className="mono">{t('-7.0: 29,746.25 (Also 29,476.25 + 8×33.75)')}</text>

        <line x1="316" y1="78" x2="684" y2="78" stroke="#7c3aed" strokeDasharray="4 3" />
        <text x="324" y="72" fill="#7c3aed" fontSize="9.5" className="mono">{t('-7.5: 29,763.125 (Active Lunch Zone)')}</text>

        <line x1="316" y1="46" x2="684" y2="46" stroke="#e11d48" strokeWidth="2" />
        <text x="324" y="39" fill="#e11d48" fontSize="10" fontWeight="700" className="mono">{t('-8.0: 29,780.00 | High 29,782.00 (+2.00 Overshoot)')}</text>
      </svg>
      <figcaption className="ma-caption">
        {t('Both anchors (16:14 close and 09:30 open) use America/New_York 1-minute OHLC bars rather than settlement or the first-hour range.')}
      </figcaption>
    </figure>
  );
};

export const MarketAlchemyFibSetupDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ma-card" data-ma-figure="fib-setup">
      <div className="ma-card-head">
        <div className="ma-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('TradingView Fib Coordinates & The −7 vs. −8 Anchor Error Check')}</span>
        </div>
        <span className="ma-badge">{t('Error Prevention')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="ma-svg"
        role="img"
        aria-label={t('Comparison of correct Fib 0 at 29,510.00 yielding -8 at 29,780.00 vs wrong zero at 29,476.25 yielding 29,746.25')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--ma-border)" />

        <rect x="28" y="28" width="320" height="134" rx="8" fill="#05966912" stroke="#059669" />
        <text x="188" y="52" textAnchor="middle" fill="#059669" fontSize="11.5" fontWeight="700">{t('Correct Coordinates (Log OFF)')}</text>
        <text x="188" y="80" textAnchor="middle" fill="var(--ma-ink)" fontSize="10" className="mono">{t('Fib 0 = 29,510.00 | Fib 1 = 29,476.25')}</text>
        <text x="188" y="104" textAnchor="middle" fill="var(--ma-ink)" fontSize="10" className="mono">{t('29,510 - (-8 × 33.75) = 29,780.00')}</text>
        <text x="188" y="138" textAnchor="middle" fill="#059669" fontSize="9.5">{t('Matches target -8 line')}</text>

        <rect x="372" y="28" width="320" height="134" rx="8" fill="#e11d4812" stroke="#e11d48" />
        <text x="532" y="52" textAnchor="middle" fill="#e11d48" fontSize="11.5" fontWeight="700">{t('Common Off-by-One Trap')}</text>
        <text x="532" y="80" textAnchor="middle" fill="var(--ma-ink)" fontSize="10" className="mono">{t('Adding 8 × 33.75 to 09:30 Open')}</text>
        <text x="532" y="104" textAnchor="middle" fill="var(--ma-ink)" fontSize="10" className="mono">{t('29,476.25 + 270.00 = 29,746.25')}</text>
        <text x="532" y="138" textAnchor="middle" fill="#e11d48" fontSize="9.5">{t('Silently drops 1 gap (lands on -7)')}</text>
      </svg>
      <figcaption className="ma-caption">
        {t('Verify the displayed 0 and 1 price labels in TradingView Coordinates—label positions, not click order, govern the projection math.')}
      </figcaption>
    </figure>
  );
};

export const MarketAlchemyOvershootDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ma-card" data-ma-figure="lunch-overshoot">
      <div className="ma-card-head">
        <div className="ma-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('11:30–13:30 Lunch Filter, −8 Overshoot (29,782.00), and iFVG Response (29,773.25)')}</span>
        </div>
        <span className="ma-badge">{t('Location vs. Response')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="ma-svg"
        role="img"
        aria-label={t('Timeline separating pre-11:30 morning touches from the 11:30-12:30 lunch overshoot to 29,782.00 and iFVG short annotation at 29,773.25')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--ma-border)" />

        <rect x="28" y="34" width="190" height="136" rx="8" fill="#64748b14" stroke="#64748b" />
        <text x="123" y="58" textAnchor="middle" fill="var(--ma-muted)" fontSize="11" fontWeight="700">{t('Before 11:30 NY')}</text>
        <text x="123" y="88" textAnchor="middle" fill="var(--ma-ink)" fontSize="9.8" className="mono">{t('-6.5 & -7.0 exceeded')}</text>
        <text x="123" y="112" textAnchor="middle" fill="var(--ma-muted)" fontSize="9.5">{t('Outside lunch window')}</text>
        <text x="123" y="148" textAnchor="middle" fill="var(--ma-muted)" fontSize="9.5">{t('Excluded from event')}</text>

        <rect x="236" y="34" width="226" height="136" rx="8" fill="#d9770614" stroke="#d97706" />
        <text x="349" y="58" textAnchor="middle" fill="#d97706" fontSize="11" fontWeight="700">{t('11:30–12:30 Focus Window')}</text>
        <text x="349" y="88" textAnchor="middle" fill="var(--ma-ink)" fontSize="9.8" className="mono">{t('-8.0 = 29,780.00')}</text>
        <text x="349" y="112" textAnchor="middle" fill="var(--ma-ink)" fontSize="9.8" className="mono">{t('High = 29,782.00 (+2.00)')}</text>
        <text x="349" y="148" textAnchor="middle" fill="#d97706" fontSize="9.5">{t('Location reached; touch ≠ signal')}</text>

        <rect x="480" y="34" width="212" height="136" rx="8" fill="#e11d4814" stroke="#e11d48" />
        <text x="586" y="58" textAnchor="middle" fill="#e11d48" fontSize="11" fontWeight="700">{t('Bearish Response (iFVG)')}</text>
        <text x="586" y="88" textAnchor="middle" fill="var(--ma-ink)" fontSize="9.8">{t('Failure above prior high')}</text>
        <text x="586" y="112" textAnchor="middle" fill="var(--ma-ink)" fontSize="9.8" className="mono">{t('Short note: 29,773.25')}</text>
        <text x="586" y="148" textAnchor="middle" fill="#e11d48" fontSize="9.5">{t('Response logged separately')}</text>
      </svg>
      <figcaption className="ma-caption">
        {t('Freeze the chart at the -8 encounter before revealing the inverse FVG response—never annotate an entry onto the highest wick retroactively.')}
      </figcaption>
    </figure>
  );
};

export const MarketAlchemyExitsDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ma-card" data-ma-figure="exits">
      <div className="ma-card-head">
        <div className="ma-card-title">
          <BarChart2 size={16} aria-hidden="true" />
          <span>{t('Nearer Event Horizon (29,678.375) vs. Deep Low (29,595.50) & Failed MNQ Run')}</span>
        </div>
        <span className="ma-badge">{t('Exit & Risk Audit')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="ma-svg"
        role="img"
        aria-label={t('Comparison of Event Horizon midpoint between 29,692.25 and 29,664.50, 1-tick traversal at 29,595.25, and MNQ stop slippage')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--ma-border)" />

        <rect x="28" y="34" width="210" height="136" rx="8" fill="#05966914" stroke="#059669" />
        <text x="133" y="58" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="700">{t('Nearer Event Horizon')}</text>
        <text x="133" y="88" textAnchor="middle" fill="var(--ma-ink)" fontSize="9.6" className="mono">{t('29,692.25 & 29,664.50')}</text>
        <text x="133" y="112" textAnchor="middle" fill="var(--ma-ink)" fontSize="9.6" className="mono">{t('Midpoint = 29,678.375')}</text>
        <text x="133" y="148" textAnchor="middle" fill="#059669" fontSize="9.5">{t('Chart display: 29,678.50')}</text>

        <rect x="256" y="34" width="208" height="136" rx="8" fill="#0891b214" stroke="#0891b2" />
        <text x="360" y="58" textAnchor="middle" fill="#0891b2" fontSize="11" fontWeight="700">{t('Deep Objective Fill Risk')}</text>
        <text x="360" y="88" textAnchor="middle" fill="var(--ma-ink)" fontSize="9.6" className="mono">{t('Target Low: 29,595.50')}</text>
        <text x="360" y="112" textAnchor="middle" fill="var(--ma-ink)" fontSize="9.6" className="mono">{t('13:26 Low: 29,595.25')}</text>
        <text x="360" y="148" textAnchor="middle" fill="#0891b2" fontSize="9.5">{t('1 tick below; contact ≠ fill')}</text>

        <rect x="482" y="34" width="210" height="136" rx="8" fill="#e11d4814" stroke="#e11d48" />
        <text x="587" y="58" textAnchor="middle" fill="#e11d48" fontSize="11" fontWeight="700">{t('Failed MNQ Long Example')}</text>
        <text x="587" y="88" textAnchor="middle" fill="var(--ma-ink)" fontSize="9.6" className="mono">{t('Planned Stop: 29,139.25')}</text>
        <text x="587" y="112" textAnchor="middle" fill="var(--ma-ink)" fontSize="9.6" className="mono">{t('Closing Exit: 29,136.75')}</text>
        <text x="587" y="148" textAnchor="middle" fill="#e11d48" fontSize="9.5">{t('2.50-pt gap; expansion failed')}</text>
      </svg>
      <figcaption className="ma-caption">
        {t('Distinguish nearer partial benchmarks from deep targets that clear by a single tick, and keep failed MNQ runs in the same journal.')}
      </figcaption>
    </figure>
  );
};

export const MarketAlchemySequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: 'Step 1 — Anchor RTH Gap Before Replay',
      detail: 'Set Fib 0 at prior 16:14 1m close (29,510.00) and Fib 1 at current 09:30 open (29,476.25), width 33.75 pts, linear math.',
    },
    {
      title: 'Step 2 — Filter Pre-11:30 Encounters Out',
      detail: 'Morning advances past -6.5 (29,729.375) and -7.0 (29,746.25) before 11:30 NY fall outside the lunch-window event.',
    },
    {
      title: 'Step 3 — Freeze at the -8.0 Overshoot',
      detail: 'Inside 11:30–12:30 NY, price hits 29,782.00 (+2.00 pts above -8 at 29,780.00). Log location without treating touch as a signal.',
    },
    {
      title: 'Step 4 — Confirm Bearish Response & Map Exits',
      detail: 'Inspect failure above prior high + iFVG change of role (29,773.25), then map Event Horizon (29,678.375) ahead of 29,595.50.',
    },
  ];
  const current = steps[step];
  return (
    <figure className="ma-card" data-ma-figure="sequence">
      <div className="ma-card-head">
        <div className="ma-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Interactive 4-Step NQ ATH Replay Protocol')}</span>
        </div>
        <span className="ma-badge">{`${step + 1} / ${steps.length}`}</span>
      </div>
      {!staticOnly && (
        <div className="ma-btn-row" style={{ marginBottom: '0.75rem' }}>
          {steps.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              className={`ma-btn ${step === idx ? 'is-active' : ''}`}
              onClick={() => setStep(idx)}
            >
              {t(`Step ${idx + 1}`)}
            </button>
          ))}
        </div>
      )}
      <div className="ma-stage-desc">
        <strong>{t(current.title)}</strong>
        {t(current.detail)}
      </div>
      <figcaption className="ma-caption">
        {t('Separate what was known at the -8 encounter from the later outcome in two distinct journal entries.')}
      </figcaption>
    </figure>
  );
};

export const MarketAlchemyCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [priorClose0, setPriorClose0] = useState(29510.0);
  const [rthOpen1, setRthOpen1] = useState(29476.25);
  const [nearLowA, setNearLowA] = useState(29692.25);
  const [nearLowB, setNearLowB] = useState(29664.5);

  const summary = calculateMarketAlchemyLevels(priorClose0, rthOpen1, nearLowA, nearLowB, 29595.5);
  const minus7 = summary.levels.find((l) => l.ratio === -7)!;
  const minus8 = summary.levels.find((l) => l.ratio === -8)!;

  return (
    <figure className="ma-card" data-ma-figure="calculator">
      <div className="ma-card-head">
        <div className="ma-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Interactive RTH Opening Gap & Event Horizon Calculator')}</span>
        </div>
        <span className="ma-badge">{t('Exact Arithmetic')}</span>
      </div>
      {!staticOnly && (
        <div className="ma-calc-grid">
          <label className="ma-field">
            <span>{t('Fib 0 (16:14 Prior Close)')}</span>
            <input type="number" step="0.25" value={priorClose0} onChange={(e) => setPriorClose0(Number(e.target.value) || 0)} />
          </label>
          <label className="ma-field">
            <span>{t('Fib 1 (09:30 RTH Open)')}</span>
            <input type="number" step="0.25" value={rthOpen1} onChange={(e) => setRthOpen1(Number(e.target.value) || 0)} />
          </label>
          <label className="ma-field">
            <span>{t('Near Low A')}</span>
            <input type="number" step="0.25" value={nearLowA} onChange={(e) => setNearLowA(Number(e.target.value) || 0)} />
          </label>
          <label className="ma-field">
            <span>{t('Near Low B')}</span>
            <input type="number" step="0.25" value={nearLowB} onChange={(e) => setNearLowB(Number(e.target.value) || 0)} />
          </label>
        </div>
      )}
      <div className="ma-metrics-row">
        <div className="ma-metric">
          <div className="ma-metric-label">{t('Gap Width')}</div>
          <div className="ma-metric-val">{summary.gapWidth.toFixed(2)}</div>
        </div>
        <div className="ma-metric">
          <div className="ma-metric-label">{t('Gap CE (0.5)')}</div>
          <div className="ma-metric-val">{summary.gapCe.toFixed(3)}</div>
        </div>
        <div className="ma-metric">
          <div className="ma-metric-label">{t('-7.0 Projection')}</div>
          <div className="ma-metric-val">{minus7.exactPrice.toFixed(2)}</div>
        </div>
        <div className="ma-metric">
          <div className="ma-metric-label">{t('-8.0 Projection')}</div>
          <div className="ma-metric-val">{minus8.exactPrice.toFixed(2)}</div>
        </div>
        <div className="ma-metric">
          <div className="ma-metric-label">{t('Event Horizon Midpoint')}</div>
          <div className="ma-metric-val">{summary.eventHorizon.toFixed(3)}</div>
        </div>
      </div>
      <figcaption className="ma-caption">
        {t('Verify how placing zero at the prior close (29,510.00) yields -8 = 29,780.00, while starting eight gaps from the open lands at 29,746.25 (-7).')}
      </figcaption>
    </figure>
  );
};

export const MarketAlchemyChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const items = [
    'Verified 16:14 prior 1m close (Fib 0) and 09:30 RTH open (Fib 1) in America/New_York.',
    'Checked linear price arithmetic with TradingView Log-Based Fib OFF.',
    'Marked 11:30–13:30 NY lunch boundaries before revealing candles.',
    'Excluded pre-11:30 -6.5/-7 touches from the lunch-window event count.',
    'Logged -8 location, iFVG response, and exit targets in separate journal fields.',
    'Recorded unqualified touches, unfilled limits, and losing runs (like the MNQ example).',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const count = checked.filter(Boolean).length;
  const pct = Math.round((count / items.length) * 100);

  return (
    <figure className="ma-card" data-ma-figure="checklist">
      <div className="ma-card-head">
        <div className="ma-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate ATH Reproducibility Checklist')}</span>
        </div>
        <span className="ma-badge">{`${count} / ${items.length}`}</span>
      </div>
      <div className="ma-checklist">
        {items.map((item, idx) => (
          <label key={item} className="ma-check-item">
            <input
              type="checkbox"
              disabled={staticOnly}
              checked={checked[idx]}
              onChange={() =>
                setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)))
              }
            />
            <span>{t(item)}</span>
          </label>
        ))}
      </div>
      <div className="ma-meter-track" aria-hidden="true">
        <div className="ma-meter-fill" style={{ width: `${pct}%` }} />
      </div>
      <figcaption className="ma-caption">
        {t('Reproducibility requires another learner to reproduce the exact same anchors, window boundaries, and judgment calls.')}
      </figcaption>
    </figure>
  );
};
