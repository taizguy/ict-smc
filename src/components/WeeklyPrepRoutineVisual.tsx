import React, { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Compass,
  GitBranch,
  Globe,
  Layers,
  Layout,
  PlayCircle,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { auditWeeklyPrep } from '../utils/weeklyPrepRoutineMath';

export const WeeklyPrepRoutineHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  const stages = [
    { x: 20, title: '1. Calendar', sub: 'News & Holidays', color: '#4f46e5' },
    { x: 158, title: '2. Monthly/Wk', sub: 'PWH / PWL / 50%', color: '#0891b2' },
    { x: 296, title: '3. Daily', sub: 'PDH / PDL / FVG', color: '#059669' },
    { x: 434, title: '4. 4H / 1H', sub: 'If-Then Branches', color: '#d97706' },
    { x: 572, title: '5. Watchlist', sub: '2–4 Clean Pairs', color: '#7c3aed' },
  ];
  return (
    <figure className="wpr-card" data-wpr-figure="hero">
      <div className="wpr-card-head">
        <div className="wpr-card-title">
          <Calendar size={16} aria-hidden="true" />
          <span>{t('Five-Stage Weekend Top-Down Prep Funnel')}</span>
        </div>
        <span className="wpr-badge">{t('Weekly Funnel')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="wpr-svg"
        role="img"
        aria-label={t('Five stages progressing from calendar triage through monthly, weekly, daily, and 4H/1H two-sided scenario mapping')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--wpr-border)" />
        {stages.map((s) => (
          <g key={s.title}>
            <rect x={s.x} y="32" width="128" height="126" rx="8" fill={`${s.color}12`} stroke={s.color} />
            <text x={s.x + 64} y="68" textAnchor="middle" fill={s.color} fontSize="10" fontWeight="700">{t(s.title)}</text>
            <text x={s.x + 64} y="106" textAnchor="middle" fill="var(--wpr-ink)" fontSize="8.6">{t(s.sub)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="wpr-caption">
        {t('Running the funnel in strict top-down sequence ensures news catalysts and HTF levels frame every intraday chart.')}
      </figcaption>
    </figure>
  );
};

export const WeeklyPrepRoutineTwoSidedDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="wpr-card" data-wpr-figure="two-sided">
      <div className="wpr-card-head">
        <div className="wpr-card-title">
          <GitBranch size={16} aria-hidden="true" />
          <span>{t('Single-Direction Prediction vs. Two-Sided If-Then Scenarios')}</span>
        </div>
        <span className="wpr-badge">{t('Scenario Map')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="wpr-svg"
        role="img"
        aria-label={t('Comparison between rigid one-way forecasting and flexible two-sided If-Then scenario planning with a stand-aside zone')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--wpr-border)" />
        <rect x="24" y="26" width="322" height="133" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="185" y="52" textAnchor="middle" fill="#e11d48" fontSize="10" fontWeight="700">
          {t('Rigid Sunday Forecast (Trap)')}
        </text>
        <text x="185" y="88" textAnchor="middle" fill="var(--wpr-ink)" fontSize="8.8">
          {t('"Market MUST rally to PWH all week"')}
        </text>
        <text x="185" y="124" textAnchor="middle" fill="var(--wpr-muted)" fontSize="8.4">
          {t('Invalidated Monday morning -> forces counter-trend buys')}
        </text>

        <rect x="374" y="26" width="322" height="133" rx="8" fill="#05966910" stroke="#059669" />
        <text x="535" y="52" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">
          {t('Two-Sided Conditional Map')}
        </text>
        <text x="535" y="88" textAnchor="middle" fill="var(--wpr-ink)" fontSize="8.8">
          {t('A: Sweep PWL + 1H Shift -> Target Midpoint')}
        </text>
        <text x="535" y="124" textAnchor="middle" fill="var(--wpr-muted)" fontSize="8.4">
          {t('B: Break Support -> Stand Aside or Bearish Target')}
        </text>
      </svg>
      <figcaption className="wpr-caption">
        {t('Mapping both branches keeps you objective regardless of which direction Monday’s opening liquidity takes.')}
      </figcaption>
    </figure>
  );
};

export const WeeklyPrepRoutineWorkspaceDiagram: React.FC = () => {
  const { t } = useTranslation();
  const charts = [
    { x: 24, title: 'Chart 1: HTF Context', mid: 'Weekly / Daily Levels', bot: 'Dated PWH/PWL & pools', color: '#4f46e5' },
    { x: 254, title: 'Chart 2: Session Ref', mid: 'H1 / M15 Window', bot: 'Midnight open & NY window', color: '#0891b2' },
    { x: 484, title: 'Chart 3: Execution', mid: 'M5 / M1 Clean Feed', bot: 'Zero clutter at trigger', color: '#059669' },
  ];
  return (
    <figure className="wpr-card" data-wpr-figure="workspace">
      <div className="wpr-card-head">
        <div className="wpr-card-title">
          <Layout size={16} aria-hidden="true" />
          <span>{t('Three-Chart Clean Workspace Separation')}</span>
        </div>
        <span className="wpr-badge">{t('Workspace Hygiene')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="wpr-svg"
        role="img"
        aria-label={t('Three dedicated chart panels for HTF context, session reference, and clean execution')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--wpr-border)" />
        {charts.map((c) => (
          <g key={c.title}>
            <rect x={c.x} y="26" width="212" height="128" rx="8" fill={`${c.color}10`} stroke={c.color} />
            <text x={c.x + 106} y="54" textAnchor="middle" fill={c.color} fontSize="10" fontWeight="700">{t(c.title)}</text>
            <text x={c.x + 106} y="88" textAnchor="middle" fill="var(--wpr-ink)" fontSize="9">{t(c.mid)}</text>
            <text x={c.x + 106} y="122" textAnchor="middle" fill="var(--wpr-muted)" fontSize="8.5">{t(c.bot)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="wpr-caption">
        {t('Separating context from execution keeps origin labels visible without burying price candles under twenty boxes.')}
      </figcaption>
    </figure>
  );
};

export const WeeklyPrepRoutineCalendarDiagram: React.FC = () => {
  const { t } = useTranslation();
  const regimes = [
    { x: 24, title: 'Red-Folder Days', mid: 'CPI / FOMC / NFP', bot: '15m pre/post buffer', color: '#e11d48' },
    { x: 254, title: 'Holidays / Early Close', mid: 'Thin / Erratic Volume', bot: 'Mark stand-aside', color: '#d97706' },
    { x: 484, title: 'Clean Normal Sessions', mid: 'Full Participation', bot: 'Execute Scenario A/B', color: '#059669' },
  ];
  return (
    <figure className="wpr-card" data-wpr-figure="calendar">
      <div className="wpr-card-head">
        <div className="wpr-card-title">
          <Globe size={16} aria-hidden="true" />
          <span>{t('Weekly Event Risk Triage Matrix')}</span>
        </div>
        <span className="wpr-badge">{t('Event Triage')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="wpr-svg"
        role="img"
        aria-label={t('Three calendar risk regimes covering red-folder releases, holidays, and normal liquidity sessions')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--wpr-border)" />
        {regimes.map((c) => (
          <g key={c.title}>
            <rect x={c.x} y="26" width="212" height="128" rx="8" fill={`${c.color}10`} stroke={c.color} />
            <text x={c.x + 106} y="54" textAnchor="middle" fill={c.color} fontSize="10" fontWeight="700">{t(c.title)}</text>
            <text x={c.x + 106} y="88" textAnchor="middle" fill="var(--wpr-ink)" fontSize="9">{t(c.mid)}</text>
            <text x={c.x + 106} y="122" textAnchor="middle" fill="var(--wpr-muted)" fontSize="8.5">{t(c.bot)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="wpr-caption">
        {t('Event triage prevents applying standard execution rules to holiday or news-spike sessions.')}
      </figcaption>
    </figure>
  );
};

export const WeeklyPrepRoutineSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Audit Calendar & Holidays',
      detail: 'Flag CPI, FOMC, NFP, bank holidays, shortened futures sessions, and intermarket benchmarks first.',
    },
    {
      title: '2. Mark Dated HTF Pools',
      detail: 'Label PWH, PWL, 50% equilibrium, PDH/PDL, and unmitigated Daily FVGs with clear origin names.',
    },
    {
      title: '3. Write Scenario A / B',
      detail: 'Draft bullish, bearish, and stand-aside triggers on 4H/1H without forcing a single-direction prediction.',
    },
    {
      title: '4. Cap Watchlist & Snapshot',
      detail: 'Select 2–4 cleanest instruments, set price alerts, and save a dated Sunday context screenshot.',
    },
  ];
  return (
    <figure className="wpr-card" data-wpr-figure="sequence">
      <div className="wpr-card-head">
        <div className="wpr-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Sunday Prep Sequence')}</span>
        </div>
        <span className="wpr-badge">{t('45-Min Flow')}</span>
      </div>
      <div className="wpr-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`wpr-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="wpr-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="wpr-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const WeeklyPrepRoutineCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [watchlistCount, setWatchlistCount] = useState(3);
  const [prepMinutes, setPrepMinutes] = useState(45);
  const [checkedCalendar, setCheckedCalendar] = useState(true);
  const [mappedTwoSided, setMappedTwoSided] = useState(true);

  const res = auditWeeklyPrep({
    watchlistCount,
    prepMinutes,
    checkedCalendar,
    mappedTwoSided,
  });

  return (
    <figure className="wpr-card" data-wpr-figure="calculator">
      <div className="wpr-card-head">
        <div className="wpr-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Live Weekly Prep Time-Budget & Focus Auditor')}</span>
        </div>
        <span className="wpr-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="wpr-form-grid">
          <label className="wpr-field">
            <span>{t('Instruments on Watchlist')}</span>
            <input type="number" step="1" min="1" max="20" value={watchlistCount} onChange={(e) => setWatchlistCount(Number(e.target.value))} />
          </label>
          <label className="wpr-field">
            <span>{t('Weekend Prep Minutes')}</span>
            <input type="number" step="5" min="10" max="240" value={prepMinutes} onChange={(e) => setPrepMinutes(Number(e.target.value))} />
          </label>
          <label className="wpr-field">
            <span>{t('Macro Calendar Audited?')}</span>
            <select value={checkedCalendar ? 'yes' : 'no'} onChange={(e) => setCheckedCalendar(e.target.value === 'yes')}>
              <option value="yes">{t('Yes — Verified')}</option>
              <option value="no">{t('No — Missing')}</option>
            </select>
          </label>
          <label className="wpr-field">
            <span>{t('Two-Sided If-Then Mapped?')}</span>
            <select value={mappedTwoSided ? 'yes' : 'no'} onChange={(e) => setMappedTwoSided(e.target.value === 'yes')}>
              <option value="yes">{t('Yes — Verified')}</option>
              <option value="no">{t('No — Missing')}</option>
            </select>
          </label>
        </div>
      )}

      <div className="wpr-metrics">
        <div className="wpr-metric">
          <span className="wpr-metric-label">{t('Focus Depth per Market')}</span>
          <span className="wpr-metric-val">{`${res.minutesPerInstrument} min`}</span>
        </div>
        <div className="wpr-metric">
          <span className="wpr-metric-label">{t('Watchlist Concentration')}</span>
          <span className="wpr-metric-val">{`${watchlistCount} / 4 max`}</span>
        </div>
        <div className="wpr-metric">
          <span className="wpr-metric-label">{t('Prep Readiness Score')}</span>
          <span className="wpr-metric-val">{`${res.prepQualityScore} / 100`}</span>
        </div>
      </div>

      <div className="wpr-note">
        <strong>{t('Routine Audit:')}</strong> {t(res.postureKey)} — {t(res.warningKey)}
      </div>
    </figure>
  );
};

export const WeeklyPrepRoutineChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: '15-Pair Chart Overload',
      body: 'Marking dozens of correlated instruments guarantees missed alerts and overlapping USD exposure.',
    },
    {
      title: 'One-Way Bias Addiction',
      body: 'Refusing to draft a Scenario B leads to fighting clear mid-week structure breaks out of stubbornness.',
    },
    {
      title: 'Overwriting Sunday Notes',
      body: 'Editing original weekend lines mid-week hides analytical mistakes behind hindsight adjustments.',
    },
  ];
  const gates = [
    'Weekly economic calendar, CPI/FOMC/NFP releases, and holidays marked.',
    'Intermarket anchors (DXY, 10Y yields, VIX, front-month futures) checked.',
    'PWH, PWL, 50% equilibrium, PDH/PDL, and key Daily pools labeled by origin.',
    'Two-sided If-Then Scenario A, Scenario B, and stand-aside conditions drafted.',
    'Active watchlist capped at 2–4 clean instruments with alerts attached.',
    'Timestamped Sunday context snapshot saved prior to weekly open.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="wpr-card" data-wpr-figure="checklist">
      <div className="wpr-card-head">
        <div className="wpr-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three Prep Traps & Six Sunday Pre-Market Gates')}</span>
        </div>
        <span className="wpr-badge">{t('Sunday Gate')}</span>
      </div>
      <div className="wpr-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="wpr-trap-item">
            <div className="wpr-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="wpr-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`wpr-gate-btn ${checked[i] ? 'is-checked' : ''}`}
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
