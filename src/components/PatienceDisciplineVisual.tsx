import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Filter,
  Layers,
  PlayCircle,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { calculateDisciplineAdherence } from '../utils/patienceDisciplineMath';

export const PatienceDisciplineHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="pd-card" data-pd-figure="hero">
      <div className="pd-card-head">
        <div className="pd-card-title">
          <ShieldCheck size={16} aria-hidden="true" />
          <span>{t('Cold-State Rules vs. Hot-State Impulses')}</span>
        </div>
        <span className="pd-badge">{t('Governance')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="pd-svg"
        role="img"
        aria-label={t('Comparison between calm pre-session cold-state written specification and impulsive mid-candle hot-state errors')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--pd-border)" />
        <rect x="24" y="26" width="322" height="138" rx="8" fill="#05966910" stroke="#059669" />
        <text x="185" y="50" textAnchor="middle" fill="#059669" fontSize="10.2" fontWeight="700">
          {t('Cold-State Design (Pre-Market)')}
        </text>
        <text x="185" y="82" textAnchor="middle" fill="var(--pd-ink)" fontSize="9">{t('1. Written Scope & Window')}</text>
        <text x="185" y="106" textAnchor="middle" fill="var(--pd-ink)" fontSize="9">{t('2. Binary Pre-Trade Gate')}</text>
        <text x="185" y="130" textAnchor="middle" fill="var(--pd-ink)" fontSize="9">{t('3. Fixed 1R & Daily Lock')}</text>

        <rect x="374" y="26" width="322" height="138" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="535" y="50" textAnchor="middle" fill="#e11d48" fontSize="10.2" fontWeight="700">
          {t('Hot-State Traps (Live Ticks)')}
        </text>
        <text x="535" y="82" textAnchor="middle" fill="var(--pd-ink)" fontSize="9">{t('Boredom Overtrading')}</text>
        <text x="535" y="106" textAnchor="middle" fill="var(--pd-ink)" fontSize="9">{t('Rule Bending & Chasing')}</text>
        <text x="535" y="130" textAnchor="middle" fill="var(--pd-ink)" fontSize="9">{t('Unplanned Size Creep')}</text>
      </svg>
      <figcaption className="pd-caption">
        {t('Written checklists force impulsive live decisions through calm pre-market rules.')}
      </figcaption>
    </figure>
  );
};

export const PatienceDisciplineVagueDiagram: React.FC = () => {
  const { t } = useTranslation();
  const rows = [
    { y: 26, vague: 'Vague: "Trade bullish momentum"', bin: 'Binary: "M5 close above swing + FVG"', color: '#4f46e5' },
    { y: 78, vague: 'Vague: "Buy near support"', bin: 'Binary: "Prior day low sweep + reclaim"', color: '#0891b2' },
    { y: 130, vague: 'Vague: "Stop when frustrated"', bin: 'Binary: "Lock terminal at -2R daily"', color: '#059669' },
  ];
  return (
    <figure className="pd-card" data-pd-figure="vague">
      <div className="pd-card-head">
        <div className="pd-card-title">
          <Filter size={16} aria-hidden="true" />
          <span>{t('Vague Intuition vs. Auditable Binary Rule Rewrites')}</span>
        </div>
        <span className="pd-badge">{t('Binary Spec')}</span>
      </div>
      <svg
        viewBox="0 0 720 192"
        className="pd-svg"
        role="img"
        aria-label={t('Four horizontal pairs contrasting vague subjective rules with binary Yes/No rules')}
      >
        <rect x="10" y="10" width="700" height="172" rx="10" fill="var(--rr-paper)" stroke="var(--pd-border)" />
        {rows.map((r) => (
          <g key={r.vague}>
            <rect x="24" y={r.y} width="318" height="38" rx="7" fill="#e11d4810" stroke="#e11d48" />
            <text x="183" y={r.y + 23} textAnchor="middle" fill="var(--pd-ink)" fontSize="8.9">{t(r.vague)}</text>
            <rect x="378" y={r.y} width="318" height="38" rx="7" fill={`${r.color}12`} stroke={r.color} />
            <text x="537" y={r.y + 23} textAnchor="middle" fill={r.color} fontSize="8.9" fontWeight="700">{t(r.bin)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="pd-caption">
        {t('Binary criteria remove mid-candle rationalization.')}
      </figcaption>
    </figure>
  );
};

export const PatienceDisciplineFrictionDiagram: React.FC = () => {
  const { t } = useTranslation();
  const cards = [
    { x: 24, title: 'Price Alerts', sub: 'Notify at POI only', color: '#4f46e5' },
    { x: 192, title: 'Session Window', sub: '2–3 hr focus block', color: '#0891b2' },
    { x: 360, title: 'Daily Trade Cap', sub: 'Max 1–2 tickets/day', color: '#d97706' },
    { x: 528, title: 'Loss Lockout', sub: 'Halt at -2R limit', color: '#059669' },
  ];
  return (
    <figure className="pd-card" data-pd-figure="friction">
      <div className="pd-card-head">
        <div className="pd-card-title">
          <Clock size={16} aria-hidden="true" />
          <span>{t('Active Patience Architecture: Alerts, Windows & Caps')}</span>
        </div>
        <span className="pd-badge">{t('Friction Design')}</span>
      </div>
      <svg
        viewBox="0 0 720 175"
        className="pd-svg"
        role="img"
        aria-label={t('Four patience guardrails: price alerts, narrow session windows, daily trade cap, and mandatory lockout')}
      >
        <rect x="10" y="10" width="700" height="155" rx="10" fill="var(--rr-paper)" stroke="var(--pd-border)" />
        {cards.map((c) => (
          <g key={c.title}>
            <rect x={c.x} y="28" width="160" height="118" rx="8" fill={`${c.color}12`} stroke={c.color} />
            <text x={c.x + 80} y="66" textAnchor="middle" fill={c.color} fontSize="9.8" fontWeight="700">{t(c.title)}</text>
            <text x={c.x + 80} y="104" textAnchor="middle" fill="var(--pd-ink)" fontSize="8.8">{t(c.sub)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="pd-caption">
        {t('Replacing continuous screen watching with alerts and daily caps turns patience into an effortless system.')}
      </figcaption>
    </figure>
  );
};

export const PatienceDisciplineGradingDiagram: React.FC = () => {
  const { t } = useTranslation();
  const cols = [
    { x: 24, title: 'A-Grade Execution', mid: '100% checklist pass', bot: 'Count in edge sample', color: '#059669' },
    { x: 254, title: 'B-Grade Minor Drift', mid: 'Valid setup + early trim', bot: 'Log trigger & refine', color: '#d97706' },
    { x: 484, title: 'C-Grade Rule Breach', mid: 'Unplanned / no gate', bot: 'Tag red — wins excluded', color: '#e11d48' },
  ];
  return (
    <figure className="pd-card" data-pd-figure="grading">
      <div className="pd-card-head">
        <div className="pd-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Post-Trade A/B/C Adherence Grading Matrix')}</span>
        </div>
        <span className="pd-badge">{t('Process Audit')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="pd-svg"
        role="img"
        aria-label={t('Three process grades separating clean A-grade compliance from B-grade drift and C-grade rule breaches')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--pd-border)" />
        {cols.map((c) => (
          <g key={c.title}>
            <rect x={c.x} y="26" width="212" height="128" rx="8" fill={`${c.color}10`} stroke={c.color} />
            <text x={c.x + 106} y="54" textAnchor="middle" fill={c.color} fontSize="10" fontWeight="700">{t(c.title)}</text>
            <text x={c.x + 106} y="88" textAnchor="middle" fill="var(--pd-ink)" fontSize="9">{t(c.mid)}</text>
            <text x={c.x + 106} y="122" textAnchor="middle" fill="var(--pd-muted)" fontSize="8.5">{t(c.bot)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="pd-caption">
        {t('Grading rule adherence independently from profit stops lucky C-grade wins from corrupting your habits.')}
      </figcaption>
    </figure>
  );
};

export const PatienceDisciplineSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Window & News Check',
      detail: 'Confirm the designated session window is active and no red-folder release falls inside your entry buffer.',
    },
    {
      title: '2. Context & POI Check',
      detail: 'Verify higher-timeframe alignment and confirm price tagged a pre-marked liquidity or imbalance reference.',
    },
    {
      title: '3. Exact Trigger Closed',
      detail: 'Wait for full candle close confirming your binary entry rule rather than guessing mid-bar wicks.',
    },
    {
      title: '4. 1R Bracket & Cap Check',
      detail: 'Round calculated size down inside <= 1% risk, confirm daily loss cap is open, and attach SL + TP together.',
    },
  ];
  return (
    <figure className="pd-card" data-pd-figure="sequence">
      <div className="pd-card-head">
        <div className="pd-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Binary Pre-Trade Gate')}</span>
        </div>
        <span className="pd-badge">{t('Binary Gate')}</span>
      </div>
      <div className="pd-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`pd-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="pd-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="pd-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const PatienceDisciplineCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [aGradeTrades, setAGradeTrades] = useState(16);
  const [bGradeTrades, setBGradeTrades] = useState(3);
  const [cGradeImpulses, setCGradeImpulses] = useState(4);
  const [baseExpectancyR, setBaseExpectancyR] = useState(0.35);

  const res = calculateDisciplineAdherence({
    aGradeTrades,
    bGradeTrades,
    cGradeImpulses,
    baseExpectancyR,
  });

  return (
    <figure className="pd-card" data-pd-figure="calculator">
      <div className="pd-card-head">
        <div className="pd-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Live Rule Adherence & Impulse-Leak Calculator')}</span>
        </div>
        <span className="pd-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="pd-form-grid">
          <label className="pd-field">
            <span>{t('A-Grade Compliant Trades')}</span>
            <input type="number" step="1" min="0" max="100" value={aGradeTrades} onChange={(e) => setAGradeTrades(Number(e.target.value))} />
          </label>
          <label className="pd-field">
            <span>{t('B-Grade Minor-Drift Trades')}</span>
            <input type="number" step="1" min="0" max="50" value={bGradeTrades} onChange={(e) => setBGradeTrades(Number(e.target.value))} />
          </label>
          <label className="pd-field">
            <span>{t('C-Grade Impulse Trades')}</span>
            <input type="number" step="1" min="0" max="50" value={cGradeImpulses} onChange={(e) => setCGradeImpulses(Number(e.target.value))} />
          </label>
          <label className="pd-field">
            <span>{t('A-Grade Base Expectancy (R)')}</span>
            <input type="number" step="0.05" min="-0.5" max="1.5" value={baseExpectancyR} onChange={(e) => setBaseExpectancyR(Number(e.target.value))} />
          </label>
        </div>
      )}

      <div className="pd-metrics">
        <div className="pd-metric">
          <span className="pd-metric-label">{t('Rule Adherence Rate')}</span>
          <span className="pd-metric-val">{`${res.adherencePct}% (${aGradeTrades}/${res.totalTrades})`}</span>
        </div>
        <div className="pd-metric">
          <span className="pd-metric-label">{t('A/B-Grade Gross R')}</span>
          <span className="pd-metric-val">{`${res.cleanExpectancyR >= 0 ? '+' : ''}${res.cleanExpectancyR.toFixed(2)}R`}</span>
        </div>
        <div className="pd-metric">
          <span className="pd-metric-label">{t('C-Grade Leak & Net R')}</span>
          <span className="pd-metric-val">{`-${res.impulseDragR.toFixed(2)}R / ${res.netResultR >= 0 ? '+' : ''}${res.netResultR.toFixed(2)}R`}</span>
        </div>
      </div>

      <div className="pd-note">
        <strong>{t('Discipline Audit:')}</strong> {t(res.gradeKey)} — {t(res.guidanceKey)}
      </div>
    </figure>
  );
};

export const PatienceDisciplineChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Screen Staring Fatigue',
      body: 'Watching every low-timeframe tick creates false urgency and turns quiet ranges into forced trades.',
    },
    {
      title: 'Fuzzy Rule Language',
      body: 'Using words like "strong" or "nice zone" lets hot-state emotions justify almost any candle.',
    },
    {
      title: 'Celebrating C-Grade Wins',
      body: 'Treating a lucky rule break as skill reinforces indiscipline until a reversal wipes out gains.',
    },
  ];
  const gates = [
    'Active session window currently open inside written trading hours.',
    'No scheduled high-impact news release inside entry buffer.',
    'Higher-timeframe context and key Point of Interest pre-marked.',
    'Binary entry trigger candle closed cleanly without guessing.',
    'Position size calculated from stop distance and rounded DOWN <= 1%.',
    'Daily trade count and -2R session loss cap remain unbroken.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="pd-card" data-pd-figure="checklist">
      <div className="pd-card-head">
        <div className="pd-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three Discipline Traps & Six Binary Pre-Order Checklist Gates')}</span>
        </div>
        <span className="pd-badge">{t('Audit Gate')}</span>
      </div>
      <div className="pd-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="pd-trap-item">
            <div className="pd-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="pd-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`pd-gate-btn ${checked[i] ? 'is-checked' : ''}`}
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
