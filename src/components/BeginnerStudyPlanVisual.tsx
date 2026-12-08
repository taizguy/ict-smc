import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Compass,
  FileText,
  Layout,
  PlayCircle,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateStudyRoadmap } from '../utils/beginnerStudyPlanMath';

export const BeginnerStudyPlanHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  const phases = [
    { x: 24, title: '1. OHLC & Plumbing', sub: 'Candles, Feeds & Sessions', color: '#4f46e5' },
    { x: 192, title: '2. Structure & Pools', sub: 'Swings, BOS & Liquidity', color: '#0891b2' },
    { x: 360, title: '3. Risk & Plan', sub: '1% Cap & Written Rules', color: '#d97706' },
    { x: 528, title: '4. One-Model Replay', sub: '5-Field Logs & Audit', color: '#059669' },
  ];
  return (
    <figure className="bsp-card" data-bsp-figure="hero">
      <div className="bsp-card-head">
        <div className="bsp-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Four-Stage Beginner Study Progression')}</span>
        </div>
        <span className="bsp-badge">{t('Study Roadmap')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="bsp-svg"
        role="img"
        aria-label={t('Four sequential beginner phases: OHLC & Foundations, Market Structure & Liquidity, Risk & One-Page Plan, and One-Model Replay')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--bsp-border)" />
        {phases.map((p) => (
          <g key={p.title}>
            <rect x={p.x} y="28" width="160" height="122" rx="8" fill={`${p.color}12`} stroke={p.color} />
            <text x={p.x + 80} y="66" textAnchor="middle" fill={p.color} fontSize="9.8" fontWeight="700">{t(p.title)}</text>
            <text x={p.x + 80} y="104" textAnchor="middle" fill="var(--bsp-ink)" fontSize="8.6">{t(p.sub)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="bsp-caption">
        {t('Mastering foundations before chasing entry models eliminates random chart hopping.')}
      </figcaption>
    </figure>
  );
};

export const BeginnerStudyPlanWorked100Diagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="bsp-card" data-bsp-figure="worked100">
      <div className="bsp-card-head">
        <div className="bsp-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Worked 100 / 120 Observation Split (09:35 America/New_York)')}</span>
        </div>
        <span className="bsp-badge">{t('Worked Timeline')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="bsp-svg"
        role="img"
        aria-label={t('Price path showing Yesterday Low 100, Open 108, Sweep to 99, Reclaim to 103, and conditional 120 vs <99 paths')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--bsp-border)" />
        <line x1="50" y1="44" x2="670" y2="44" stroke="#05966966" strokeDasharray="4 4" />
        <text x="58" y="38" fill="#059669" fontSize="8.8" fontWeight="700" className="mono">{t('Conditional Target = 120')}</text>
        <line x1="50" y1="128" x2="670" y2="128" stroke="#d9770688" strokeDasharray="4 4" />
        <text x="58" y="122" fill="#d97706" fontSize="8.8" fontWeight="700" className="mono">{t('Yesterday Low = 100')}</text>
        <polyline points="80,96 200,142 320,114" fill="none" stroke="#4f46e5" strokeWidth="3" />
        <polyline points="320,114 540,48" fill="none" stroke="#059669" strokeWidth="2.2" strokeDasharray="5 5" />
        <polyline points="320,114 540,150" fill="none" stroke="#e11d48" strokeWidth="2.2" strokeDasharray="5 5" />
        <circle cx="80" cy="96" r="4.5" fill="#4f46e5" />
        <circle cx="200" cy="142" r="4.5" fill="#4f46e5" />
        <circle cx="320" cy="114" r="4.5" fill="#4f46e5" />
        <text x="200" y="160" textAnchor="middle" fill="var(--bsp-ink)" fontSize="8.6" className="mono">{t('Open 108 -> 99 -> 103 (Observed)')}</text>
        <text x="540" y="166" textAnchor="middle" fill="var(--bsp-muted)" fontSize="8.4">{t('120 remains in future at 09:35')}</text>
      </svg>
      <figcaption className="bsp-caption">
        {t('Save the chart at 09:35 when only the 99 sweep and 103 reclaim are observed—never pre-label 120 as a completed reversal.')}
      </figcaption>
    </figure>
  );
};

export const BeginnerStudyPlanThreeChartsDiagram: React.FC = () => {
  const { t } = useTranslation();
  const cols = [
    { x: 24, title: 'Context Chart', mid: 'Dated Daily & Weekly', bot: 'Keep level origin labels', color: '#4f46e5' },
    { x: 254, title: 'Session Chart', mid: 'NY Window Interval', bot: 'Macro timing focus only', color: '#0891b2' },
    { x: 484, title: 'Replay Chart', mid: 'Clean Execution View', bot: 'Only relevant triggers', color: '#059669' },
  ];
  return (
    <figure className="bsp-card" data-bsp-figure="threecharts">
      <div className="bsp-card-head">
        <div className="bsp-card-title">
          <Layout size={16} aria-hidden="true" />
          <span>{t('Three-Chart Clean Workspace Architecture')}</span>
        </div>
        <span className="bsp-badge">{t('Chart Roles')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="bsp-svg"
        role="img"
        aria-label={t('Three specialized charts: Context Chart (Daily/Weekly), Session Chart (Morning Window), and Replay Chart (Decision)')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--bsp-border)" />
        {cols.map((c) => (
          <g key={c.title}>
            <rect x={c.x} y="26" width="212" height="128" rx="8" fill={`${c.color}10`} stroke={c.color} />
            <text x={c.x + 106} y="54" textAnchor="middle" fill={c.color} fontSize="10" fontWeight="700">{t(c.title)}</text>
            <text x={c.x + 106} y="88" textAnchor="middle" fill="var(--bsp-ink)" fontSize="9">{t(c.mid)}</text>
            <text x={c.x + 106} y="122" textAnchor="middle" fill="var(--bsp-muted)" fontSize="8.5">{t(c.bot)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="bsp-caption">
        {t('Keeping three distinct chart jobs prevents burying decision bars under conflicting historical rectangles.')}
      </figcaption>
    </figure>
  );
};

export const BeginnerStudyPlanFiveLogDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="bsp-card" data-bsp-figure="fivelog">
      <div className="bsp-card-head">
        <div className="bsp-card-title">
          <FileText size={16} aria-hidden="true" />
          <span>{t('Five-Field Daily Observation Log & Three Audit Questions')}</span>
        </div>
        <span className="bsp-badge">{t('Daily Log')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="bsp-svg"
        role="img"
        aria-label={t('Summary diagram pairing the 5 log fields with the 3 end-of-session reproducibility audit questions')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--bsp-border)" />
        <rect x="24" y="26" width="322" height="133" rx="8" fill="#4f46e510" stroke="#4f46e5" />
        <text x="185" y="52" textAnchor="middle" fill="#4f46e5" fontSize="9.8" fontWeight="700">
          {t('5-Field Daily Observation Record')}
        </text>
        <text x="185" y="88" textAnchor="middle" fill="var(--bsp-ink)" fontSize="8.5">
          {t('1. Date & Symbol  |  2. Known Ref (100)  |  3. Observed (99->103)')}
        </text>
        <text x="185" y="122" textAnchor="middle" fill="var(--bsp-muted)" fontSize="8.4">
          {t('4. Moment Thesis + Pre-Img  |  5. Later Result (Pending)')}
        </text>

        <rect x="374" y="26" width="322" height="133" rx="8" fill="#05966910" stroke="#059669" />
        <text x="535" y="52" textAnchor="middle" fill="#059669" fontSize="9.8" fontWeight="700">
          {t('3 End-of-Session Audit Questions')}
        </text>
        <text x="535" y="88" textAnchor="middle" fill="var(--bsp-ink)" fontSize="8.6">
          {t('1. Any future info used?   2. Was reference altered?')}
        </text>
        <text x="535" y="122" textAnchor="middle" fill="var(--bsp-muted)" fontSize="8.5">
          {t('3. Could another learner reproduce my note?')}
        </text>
      </svg>
      <figcaption className="bsp-caption">
        {t('Consistent five-field logging converts messy chart browsing into structured, auditable beginner practice.')}
      </figcaption>
    </figure>
  );
};

export const BeginnerStudyPlanSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Set Clock & News',
      detail: 'Set chart timezone to America/New_York and verify scheduled releases before opening the session.',
    },
    {
      title: '2. Mark Known Refs Only',
      detail: 'Freeze replay at window start and label only prior daily/weekly levels already printed.',
    },
    {
      title: '3. Freeze, Log & Continue',
      detail: 'Save the first event screenshot and one-sentence note before continuing through the full window.',
    },
    {
      title: '4. Audit Three Questions',
      detail: 'Verify zero future info, unchanged references, and reproducibility—even on zero-trade days.',
    },
  ];
  return (
    <figure className="bsp-card" data-bsp-figure="sequence">
      <div className="bsp-card-head">
        <div className="bsp-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Daily Replay Practice Routine')}</span>
        </div>
        <span className="bsp-badge">{t('Daily Routine')}</span>
      </div>
      <div className="bsp-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`bsp-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="bsp-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="bsp-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const BeginnerStudyPlanCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [weeklyHours, setWeeklyHours] = useState(6);
  const [sessionsLogged, setSessionsLogged] = useState(25);
  const [lookAheadLeaks, setLookAheadLeaks] = useState(0);
  const [adherencePct, setAdherencePct] = useState(85);

  const res = evaluateStudyRoadmap({
    weeklyHours,
    sessionsLogged,
    lookAheadLeaks,
    adherencePct,
  });

  return (
    <figure className="bsp-card" data-bsp-figure="calculator">
      <div className="bsp-card-head">
        <div className="bsp-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Live Beginner Study Milestone & Replay Pace Planner')}</span>
        </div>
        <span className="bsp-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="bsp-form-grid">
          <label className="bsp-field">
            <span>{t('Weekly Study Hours')}</span>
            <input type="number" step="1" min="2" max="40" value={weeklyHours} onChange={(e) => setWeeklyHours(Number(e.target.value))} />
          </label>
          <label className="bsp-field">
            <span>{t('Clean Replay Sessions Logged')}</span>
            <input type="number" step="5" min="0" max="200" value={sessionsLogged} onChange={(e) => setSessionsLogged(Number(e.target.value))} />
          </label>
          <label className="bsp-field">
            <span>{t('Look-Ahead / Ref-Edit Leaks')}</span>
            <input type="number" step="1" min="0" max="50" value={lookAheadLeaks} onChange={(e) => setLookAheadLeaks(Number(e.target.value))} />
          </label>
          <label className="bsp-field">
            <span>{t('Rule Adherence Rate (%)')}</span>
            <input type="number" step="5" min="0" max="100" value={adherencePct} onChange={(e) => setAdherencePct(Number(e.target.value))} />
          </label>
        </div>
      )}

      <div className="bsp-metrics">
        <div className="bsp-metric">
          <span className="bsp-metric-label">{t('Weekly 90m Replay Blocks')}</span>
          <span className="bsp-metric-val">{`${res.weeklyReplaySessions} / wk (~${res.estimatedPhaseWeeks} wks)`}</span>
        </div>
        <div className="bsp-metric">
          <span className="bsp-metric-label">{t('Current Roadmap Stage')}</span>
          <span className="bsp-metric-val">{t(res.currentStageKey)}</span>
        </div>
        <div className="bsp-metric">
          <span className="bsp-metric-label">{t('Milestone Audit Status')}</span>
          <span className="bsp-metric-val">{t(res.readinessKey)}</span>
        </div>
      </div>

      <div className="bsp-note">
        <strong>{t('Study Guidance:')}</strong> {t(res.guidanceKey)}
      </div>
    </figure>
  );
};

export const BeginnerStudyPlanChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Skipping Foundations',
      body: 'Jumping into named entry models before reading OHLC bars, swings, and liquidity produces confusion.',
    },
    {
      title: 'Fixed-Day Readiness Myth',
      body: 'Assuming 30 or 90 days of study automatically qualifies an account for live leverage ignores skill variance.',
    },
    {
      title: 'Hiding No-Trade Days',
      body: 'Skipping quiet sessions in your replay log trains impatience and hides real setup frequency.',
    },
  ];
  const gates = [
    'Chart clock set to America/New_York with DST shifts checked.',
    'Context, Session, and Replay charts separated with origin labels intact.',
    'Only prior printed highs, lows, and arrays marked before advancing replay.',
    'Five-field observation note and pre-reveal screenshot saved at first event.',
    'Observation-only and rejected days logged alongside simulated trades.',
    'End-of-session three-question reproducibility audit answered clearly.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="bsp-card" data-bsp-figure="checklist">
      <div className="bsp-card-head">
        <div className="bsp-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three Beginner Roadmap Traps & Six Practice Session Gates')}</span>
        </div>
        <span className="bsp-badge">{t('Study Gate')}</span>
      </div>
      <div className="bsp-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="bsp-trap-item">
            <div className="bsp-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="bsp-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`bsp-gate-btn ${checked[i] ? 'is-checked' : ''}`}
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
