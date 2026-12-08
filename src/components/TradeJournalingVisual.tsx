import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  EyeOff,
  FileText,
  Layers,
  PlayCircle,
  Shield,
  Sliders,
  Target,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { analyzeReplaySample } from '../utils/tradeJournalingMath';

export const TradeJournalingHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  const steps = [
    { x: 24, title: '1. Freeze Chart', sub: 'Hide future candles', color: '#4f46e5' },
    { x: 192, title: '2. Log Prediction', sub: 'Save before screenshot', color: '#0891b2' },
    { x: 360, title: '3. Reveal Bars', sub: 'Never edit prior note', color: '#d97706' },
    { x: 528, title: '4. Classify Bucket', sub: 'Tag fill, miss & costs', color: '#059669' },
  ];
  return (
    <figure className="tj-card" data-tj-figure="hero">
      <div className="tj-card-head">
        <div className="tj-card-title">
          <EyeOff size={16} aria-hidden="true" />
          <span>{t('The Pause-Predict-Reveal Replay Loop')}</span>
        </div>
        <span className="tj-badge">{t('Anti-Hindsight')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="tj-svg"
        role="img"
        aria-label={t('Four-stage loop: Freeze chart at recognition, log pre-reveal thesis and screenshot, reveal candles, then classify fill bucket')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--tj-border)" />
        {steps.map((s) => (
          <g key={s.title}>
            <rect x={s.x} y="28" width="160" height="122" rx="8" fill={`${s.color}12`} stroke={s.color} />
            <text x={s.x + 80} y="66" textAnchor="middle" fill={s.color} fontSize="9.8" fontWeight="700">{t(s.title)}</text>
            <text x={s.x + 80} y="104" textAnchor="middle" fill="var(--tj-ink)" fontSize="8.8">{t(s.sub)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="tj-caption">
        {t('Locking the prediction screenshot before advancing bars stops hindsight memory from rewriting history.')}
      </figcaption>
    </figure>
  );
};

export const TradeJournalingBucketsDiagram: React.FC = () => {
  const { t } = useTranslation();
  const cols = [
    { x: 24, title: 'Unfilled Ideas (4)', sub: '0.0R (Not Counted)', color: '#d97706' },
    { x: 192, title: 'Completed Wins (3)', sub: '+6.0R Gross', color: '#059669' },
    { x: 360, title: 'Completed Losses (2)', sub: '-2.0R Gross', color: '#e11d48' },
    { x: 528, title: 'Ambiguous Case (1)', sub: 'Unresolved / Separate', color: '#4f46e5' },
  ];
  return (
    <figure className="tj-card" data-tj-figure="buckets">
      <div className="tj-card-head">
        <div className="tj-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Five-Bucket Replay Accounting (10 Ideas -> 5 Resolved Trades)')}</span>
        </div>
        <span className="tj-badge">{t('Bucket Accounting')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="tj-svg"
        role="img"
        aria-label={t('Bar comparison showing 4 unfilled ideas, 3 completed +2R wins, 2 -1R losses, and 1 unresolved candle')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--tj-border)" />
        {cols.map((c) => (
          <g key={c.title}>
            <rect x={c.x} y="28" width="160" height="122" rx="8" fill={`${c.color}12`} stroke={c.color} />
            <text x={c.x + 80} y="66" textAnchor="middle" fill={c.color} fontSize="9.4" fontWeight="700">{t(c.title)}</text>
            <text x={c.x + 80} y="104" textAnchor="middle" fill="var(--tj-ink)" fontSize="8.8" className="mono">{t(c.sub)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="tj-caption">
        {t('Only filled, resolved setups enter net R; unfilled limits never become bonus wins.')}
      </figcaption>
    </figure>
  );
};

export const TradeJournalingEvidenceDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="tj-card" data-tj-figure="evidence">
      <div className="tj-card-head">
        <div className="tj-card-title">
          <Shield size={16} aria-hidden="true" />
          <span>{t('Observation vs. Inference & Evidence-Type Matrix')}</span>
        </div>
        <span className="tj-badge">{t('Evidence Discipline')}</span>
      </div>
      <svg
        viewBox="0 0 720 170"
        className="tj-svg"
        role="img"
        aria-label={t('Comparison between observable price facts, narrative inferences, and three distinct evidence categories')}
      >
        <rect x="10" y="10" width="700" height="150" rx="10" fill="var(--rr-paper)" stroke="var(--tj-border)" />
        <rect x="24" y="26" width="322" height="118" rx="8" fill="#05966910" stroke="#059669" />
        <text x="185" y="54" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">{t('Observed Feed Facts')}</text>
        <text x="185" y="96" textAnchor="middle" fill="var(--tj-ink)" fontSize="8.8">{t('Trade printed 3 ticks above prior high at 09:42')}</text>

        <rect x="374" y="26" width="322" height="118" rx="8" fill="#4f46e510" stroke="#4f46e5" />
        <text x="535" y="54" textAnchor="middle" fill="#4f46e5" fontSize="10" fontWeight="700">{t('Inference & Evidence Type')}</text>
        <text x="535" y="96" textAnchor="middle" fill="var(--tj-ink)" fontSize="8.6">{t('Hypothesis ("liquidity sweep") + Source/Synthetic/Live tag')}</text>
      </svg>
      <figcaption className="tj-caption">
        {t('Separating raw observations from market narratives keeps audits objective across reviewers.')}
      </figcaption>
    </figure>
  );
};

export const TradeJournalingSchemaDiagram: React.FC = () => {
  const { t } = useTranslation();
  const groups = [
    { x: 24, title: 'Context & Feed', sub: 'Symbol, TZ, Model v1', color: '#4f46e5' },
    { x: 192, title: 'Trigger & Order', sub: 'Entry, SL, TP, Expiry', color: '#0891b2' },
    { x: 360, title: 'Proof & Costs', sub: 'Pre/Post Img + Cost R', color: '#d97706' },
    { x: 528, title: 'Classification', sub: 'Bucket + Inference Field', color: '#059669' },
  ];
  return (
    <figure className="tj-card" data-tj-figure="schema">
      <div className="tj-card-head">
        <div className="tj-card-title">
          <FileText size={16} aria-hidden="true" />
          <span>{t('Audit-Grade Replay Journal Fields')}</span>
        </div>
        <span className="tj-badge">{t('14-Field Schema')}</span>
      </div>
      <svg
        viewBox="0 0 720 175"
        className="tj-svg"
        role="img"
        aria-label={t('Four grouped journal cards covering Context & Feed, Trigger & Order, Evidence & Costs, and Version & Classification')}
      >
        <rect x="10" y="10" width="700" height="155" rx="10" fill="var(--rr-paper)" stroke="var(--tj-border)" />
        {groups.map((g) => (
          <g key={g.title}>
            <rect x={g.x} y="28" width="160" height="118" rx="8" fill={`${g.color}12`} stroke={g.color} />
            <text x={g.x + 80} y="66" textAnchor="middle" fill={g.color} fontSize="9.8" fontWeight="700">{t(g.title)}</text>
            <text x={g.x + 80} y="104" textAnchor="middle" fill="var(--tj-ink)" fontSize="8.8">{t(g.sub)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="tj-caption">
        {t('A complete record lets another student verify every decision without asking what the chart looked like.')}
      </figcaption>
    </figure>
  );
};

export const TradeJournalingSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Declare Model v1',
      detail: 'Fix one instrument, session, entry trigger, stop invalidation, expiry, and cost assumption before replay.',
    },
    {
      title: '2. Freeze & Save Before',
      detail: 'Stop hidden bars at recognition time and capture the pre-reveal chart image and written hypothesis.',
    },
    {
      title: '3. Reveal & Save After',
      detail: 'Advance bars cleanly without editing the prior note; save a second image showing fill or miss.',
    },
    {
      title: '4. Classify & Deduct Costs',
      detail: 'Assign one of five outcome buckets, separate observations from inferences, and deduct declared costs.',
    },
  ];
  return (
    <figure className="tj-card" data-tj-figure="sequence">
      <div className="tj-card-head">
        <div className="tj-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Replay & Journal Protocol')}</span>
        </div>
        <span className="tj-badge">{t('Replay Loop')}</span>
      </div>
      <div className="tj-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`tj-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="tj-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="tj-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const TradeJournalingCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [wins, setWins] = useState(3);
  const [losses, setLosses] = useState(2);
  const [avgWinR, setAvgWinR] = useState(2);
  const [unfilledCount, setUnfilledCount] = useState(4);
  const [ambiguousCount, setAmbiguousCount] = useState(1);
  const [costPerTradeR, setCostPerTradeR] = useState(0.08);

  const res = analyzeReplaySample({
    wins,
    losses,
    avgWinR,
    unfilledCount,
    ambiguousCount,
    costPerTradeR,
  });

  return (
    <figure className="tj-card" data-tj-figure="calculator">
      <div className="tj-card-head">
        <div className="tj-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Live Replay Sample Accounting & Cost-Drag Calculator')}</span>
        </div>
        <span className="tj-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="tj-form-grid">
          <label className="tj-field">
            <span>{t('Completed Wins')}</span>
            <input type="number" step="1" min="0" max="200" value={wins} onChange={(e) => setWins(Number(e.target.value))} />
          </label>
          <label className="tj-field">
            <span>{t('Completed Losses (-1R)')}</span>
            <input type="number" step="1" min="0" max="200" value={losses} onChange={(e) => setLosses(Number(e.target.value))} />
          </label>
          <label className="tj-field">
            <span>{t('Average Win Multiple (R)')}</span>
            <input type="number" step="0.25" min="0.5" max="10" value={avgWinR} onChange={(e) => setAvgWinR(Number(e.target.value))} />
          </label>
          <label className="tj-field">
            <span>{t('Unfilled Limit Ideas')}</span>
            <input type="number" step="1" min="0" max="200" value={unfilledCount} onChange={(e) => setUnfilledCount(Number(e.target.value))} />
          </label>
          <label className="tj-field">
            <span>{t('Ambiguous / Unresolved Bars')}</span>
            <input type="number" step="1" min="0" max="100" value={ambiguousCount} onChange={(e) => setAmbiguousCount(Number(e.target.value))} />
          </label>
          <label className="tj-field">
            <span>{t('Cost per Filled Trade (R)')}</span>
            <input type="number" step="0.02" min="0" max="0.5" value={costPerTradeR} onChange={(e) => setCostPerTradeR(Number(e.target.value))} />
          </label>
        </div>
      )}

      <div className="tj-metrics">
        <div className="tj-metric">
          <span className="tj-metric-label">{t('Resolved Trades / Gross R')}</span>
          <span className="tj-metric-val">{`${res.resolvedTrades} / ${res.grossResolvedR >= 0 ? '+' : ''}${res.grossResolvedR.toFixed(2)}R`}</span>
        </div>
        <div className="tj-metric">
          <span className="tj-metric-label">{t('Cost-Adjusted Net R')}</span>
          <span className="tj-metric-val">{`${res.netResolvedR >= 0 ? '+' : ''}${res.netResolvedR.toFixed(2)}R (${res.expectancyPerTradeR >= 0 ? '+' : ''}${res.expectancyPerTradeR.toFixed(2)}R)`}</span>
        </div>
        <div className="tj-metric">
          <span className="tj-metric-label">{t('Inflated Error (If Unfilled Counted)')}</span>
          <span className="tj-metric-val">{`+${res.inflatedCountR.toFixed(2)}R`}</span>
        </div>
      </div>

      <div className="tj-note">
        <strong>{t('Sample Audit:')}</strong> {t(res.postureKey)} — {t(res.warningKey)}
      </div>
    </figure>
  );
};

export const TradeJournalingChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Counting Missed Limits',
      body: 'Treating qualifying but unfilled entries as wins makes fragile trigger rules look falsely profitable.',
    },
    {
      title: 'Post-Outcome Note Editing',
      body: 'Adjusting pre-trade hypotheses after seeing later candles destroys the diagnostic value of chart replay.',
    },
    {
      title: 'Mixing Multiple Models',
      body: 'Logging FVG, Venom, and discretionary fades in one tally obscures which rules work or fail.',
    },
  ];
  const gates = [
    'One instrument, session, timezone, and frozen model version declared before replay.',
    'Pre-reveal screenshot and written expectation saved before advancing hidden candles.',
    'Five outcome buckets separated (no setup, unfilled, win, loss, unresolved).',
    'Consistent spread, commission, and slippage cost model deducted from filled trades.',
    'Observed price facts logged separately from interpretation or narrative inferences.',
    'Rejected days preserved and rule edits tagged as a new version for untouched review.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="tj-card" data-tj-figure="checklist">
      <div className="tj-card-head">
        <div className="tj-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three Journaling Traps & Six Audit-Ready Journal Gates')}</span>
        </div>
        <span className="tj-badge">{t('Audit Standard')}</span>
      </div>
      <div className="tj-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="tj-trap-item">
            <div className="tj-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="tj-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`tj-gate-btn ${checked[i] ? 'is-checked' : ''}`}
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
