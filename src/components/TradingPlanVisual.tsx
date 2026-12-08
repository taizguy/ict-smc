import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  GitBranch,
  Layers,
  Layout,
  PlayCircle,
  RefreshCw,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { auditTradingPlan } from '../utils/tradingPlanMath';

export const TradingPlanHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  const pillars = [
    { x: 20, y: 26, title: '1. Objectives', sub: 'Process & Adherence', color: '#4f46e5' },
    { x: 254, y: 26, title: '2. Scope', sub: 'Pairs & NY Window', color: '#0891b2' },
    { x: 488, y: 26, title: '3. Risk Caps', sub: '1% Max / -2R Lock', color: '#e11d48' },
    { x: 20, y: 112, title: '4. Setup Spec', sub: 'Binary POI + Trigger', color: '#d97706' },
    { x: 254, y: 112, title: '5. Execution', sub: 'SL, Partial & Exit', color: '#059669' },
    { x: 488, y: 112, title: '6. Review', sub: 'v1.0 -> 25-Trade Lock', color: '#7c3aed' },
  ];
  return (
    <figure className="tpl-card" data-tpl-figure="hero">
      <div className="tpl-card-head">
        <div className="tpl-card-title">
          <FileText size={16} aria-hidden="true" />
          <span>{t('Six Core Pillars of a Complete Trading Plan')}</span>
        </div>
        <span className="tpl-badge">{t('Plan Blueprint')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="tpl-svg"
        role="img"
        aria-label={t('Six colour-coded blocks mapping Objectives, Scope, Risk Caps, Setup Rules, Execution, and Versioned Review')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--tpl-border)" />
        {pillars.map((p) => (
          <g key={p.title}>
            <rect x={p.x} y={p.y} width="212" height="70" rx="8" fill={`${p.color}12`} stroke={p.color} />
            <text x={p.x + 106} y={p.y + 30} textAnchor="middle" fill={p.color} fontSize="10.2" fontWeight="700">
              {t(p.title)}
            </text>
            <text x={p.x + 106} y={p.y + 52} textAnchor="middle" fill="var(--tpl-ink)" fontSize="8.8">
              {t(p.sub)}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="tpl-caption">
        {t('Every pillar constrains one live decision so nothing is left to mid-candle improvisation.')}
      </figcaption>
    </figure>
  );
};

export const TradingPlanOnePageDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="tpl-card" data-tpl-figure="onepage">
      <div className="tpl-card-head">
        <div className="tpl-card-title">
          <Layout size={16} aria-hidden="true" />
          <span>{t('30-Page Theory Binder vs. One-Page Live Desk Card')}</span>
        </div>
        <span className="tpl-badge">{t('Desk Usability')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="tpl-svg"
        role="img"
        aria-label={t('Comparison between an unread 30-page manual and a scannable one-page execution checklist')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--tpl-border)" />
        <rect x="24" y="26" width="322" height="133" rx="8" fill="#d9770610" stroke="#d97706" />
        <text x="185" y="52" textAnchor="middle" fill="#d97706" fontSize="10" fontWeight="700">
          {t('30-Page Study Binder (Weekend Only)')}
        </text>
        <text x="185" y="88" textAnchor="middle" fill="var(--tpl-ink)" fontSize="8.9">
          {t('Full macro essays & historical case screenshots')}
        </text>
        <text x="185" y="124" textAnchor="middle" fill="var(--tpl-muted)" fontSize="8.5">
          {t('Too slow to scan during live 5-minute entries')}
        </text>

        <rect x="374" y="26" width="322" height="133" rx="8" fill="#05966910" stroke="#059669" />
        <text x="535" y="52" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">
          {t('One-Page Desk Card (Live Sessions)')}
        </text>
        <text x="535" y="88" textAnchor="middle" fill="var(--tpl-ink)" fontSize="8.9">
          {t('Scope + Risk Caps + 5-Gate Binary Checklist')}
        </text>
        <text x="535" y="124" textAnchor="middle" fill="var(--tpl-muted)" fontSize="8.5">
          {t('Readable in 10 seconds before every order click')}
        </text>
      </svg>
      <figcaption className="tpl-caption">
        {t('Keep deep study notes in your playbook and pin only actionable Yes/No gates beside your monitor.')}
      </figcaption>
    </figure>
  );
};

export const TradingPlanIfThenDiagram: React.FC = () => {
  const { t } = useTranslation();
  const items = [
    { x: 24, title: 'News < 15m', sub: 'Cancel limits / wait', color: '#4f46e5' },
    { x: 192, title: 'Gap Past Entry', sub: 'Log missed / no chase', color: '#0891b2' },
    { x: 360, title: 'Daily -2R Hit', sub: 'Lock platform for day', color: '#e11d48' },
    { x: 528, title: 'Feed Outage', sub: 'Verify SL on backup', color: '#d97706' },
  ];
  return (
    <figure className="tpl-card" data-tpl-figure="ifthen">
      <div className="tpl-card-head">
        <div className="tpl-card-title">
          <GitBranch size={16} aria-hidden="true" />
          <span>{t('Pre-Written If-Then Contingency Matrix')}</span>
        </div>
        <span className="tpl-badge">{t('Contingencies')}</span>
      </div>
      <svg
        viewBox="0 0 720 175"
        className="tpl-svg"
        role="img"
        aria-label={t('Four If-Then scenarios for news releases, gap opens, daily loss caps, and platform outages')}
      >
        <rect x="10" y="10" width="700" height="155" rx="10" fill="var(--rr-paper)" stroke="var(--tpl-border)" />
        {items.map((c) => (
          <g key={c.title}>
            <rect x={c.x} y="28" width="160" height="118" rx="8" fill={`${c.color}12`} stroke={c.color} />
            <text x={c.x + 80} y="66" textAnchor="middle" fill={c.color} fontSize="9.8" fontWeight="700">{t(c.title)}</text>
            <text x={c.x + 80} y="104" textAnchor="middle" fill="var(--tpl-ink)" fontSize="8.8">{t(c.sub)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="tpl-caption">
        {t('Pre-committed If-Then rules protect capital when live conditions turn abnormal.')}
      </figcaption>
    </figure>
  );
};

export const TradingPlanVersioningDiagram: React.FC = () => {
  const { t } = useTranslation();
  const stages = [
    { x: 24, title: '1. Write v1.0', sub: 'Freeze Rules', color: '#4f46e5' },
    { x: 192, title: '2. Run 20–30 Trades', sub: 'No Mid-Sample Edits', color: '#0891b2' },
    { x: 360, title: '3. Audit Data', sub: 'A-Grade Metrics Only', color: '#d97706' },
    { x: 528, title: '4. Release v1.1', sub: 'Test Out-of-Sample', color: '#059669' },
  ];
  return (
    <figure className="tpl-card" data-tpl-figure="versioning">
      <div className="tpl-card-head">
        <div className="tpl-card-title">
          <RefreshCw size={16} aria-hidden="true" />
          <span>{t('Plan Version Control Cycle: v1.0 Lock -> Sample -> Audit -> v1.1')}</span>
        </div>
        <span className="tpl-badge">{t('Version Control')}</span>
      </div>
      <svg
        viewBox="0 0 720 175"
        className="tpl-svg"
        role="img"
        aria-label={t('Four-stage version cycle enforcing a 20 to 30 trade lock before any rule changes')}
      >
        <rect x="10" y="10" width="700" height="155" rx="10" fill="var(--rr-paper)" stroke="var(--tpl-border)" />
        {stages.map((c) => (
          <g key={c.title}>
            <rect x={c.x} y="28" width="160" height="118" rx="8" fill={`${c.color}12`} stroke={c.color} />
            <text x={c.x + 80} y="66" textAnchor="middle" fill={c.color} fontSize="9.6" fontWeight="700">{t(c.title)}</text>
            <text x={c.x + 80} y="104" textAnchor="middle" fill="var(--tpl-ink)" fontSize="8.6">{t(c.sub)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="tpl-caption">
        {t('Never mix two rule versions inside the same performance tally.')}
      </figcaption>
    </figure>
  );
};

export const TradingPlanSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Fix Scope & Clock',
      detail: 'Choose 1–2 instruments and one realistic daily session window aligned with your schedule.',
    },
    {
      title: '2. Lock Risk & Drawdown',
      detail: 'Set per-trade risk <= 1%, max concurrent open trades, and a hard -2R to -3R daily lock.',
    },
    {
      title: '3. Write Setup & Contingencies',
      detail: 'Specify binary entry, structural stop, management targets, and If-Then news/gap contingencies.',
    },
    {
      title: '4. Commit 25-Trade v1.0 Lock',
      detail: 'Pin the one-page summary beside your screen and freeze edits until 25 logged executions complete.',
    },
  ];
  return (
    <figure className="tpl-card" data-tpl-figure="sequence">
      <div className="tpl-card-head">
        <div className="tpl-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Trading Plan Drafting Sequence')}</span>
        </div>
        <span className="tpl-badge">{t('Drafting Flow')}</span>
      </div>
      <div className="tpl-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`tpl-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="tpl-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="tpl-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const TradingPlanCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [riskPerTradePct, setRiskPerTradePct] = useState(1);
  const [dailyCapR, setDailyCapR] = useState(2);
  const [maxOpenTrades, setMaxOpenTrades] = useState(1);
  const [sampleLockTrades, setSampleLockTrades] = useState(25);

  const res = auditTradingPlan({
    riskPerTradePct,
    dailyCapR,
    maxOpenTrades,
    sampleLockTrades,
  });

  return (
    <figure className="tpl-card" data-tpl-figure="calculator">
      <div className="tpl-card-head">
        <div className="tpl-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Live Trading Plan Completeness & Risk-Cap Auditor')}</span>
        </div>
        <span className="tpl-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="tpl-form-grid">
          <label className="tpl-field">
            <span>{t('Risk per Trade (%)')}</span>
            <input type="number" step="0.25" min="0.25" max="10" value={riskPerTradePct} onChange={(e) => setRiskPerTradePct(Number(e.target.value))} />
          </label>
          <label className="tpl-field">
            <span>{t('Daily Stop Lock (R)')}</span>
            <input type="number" step="0.5" min="1" max="10" value={dailyCapR} onChange={(e) => setDailyCapR(Number(e.target.value))} />
          </label>
          <label className="tpl-field">
            <span>{t('Max Concurrent Open Trades')}</span>
            <input type="number" step="1" min="1" max="6" value={maxOpenTrades} onChange={(e) => setMaxOpenTrades(Number(e.target.value))} />
          </label>
          <label className="tpl-field">
            <span>{t('Locked Sample Size (Trades)')}</span>
            <input type="number" step="5" min="5" max="100" value={sampleLockTrades} onChange={(e) => setSampleLockTrades(Number(e.target.value))} />
          </label>
        </div>
      )}

      <div className="tpl-metrics">
        <div className="tpl-metric">
          <span className="tpl-metric-label">{t('Worst-Case Open Heat')}</span>
          <span className="tpl-metric-val">{`${res.worstCaseOpenRiskPct.toFixed(2)}%`}</span>
        </div>
        <div className="tpl-metric">
          <span className="tpl-metric-label">{t('Max Daily Loss Budget')}</span>
          <span className="tpl-metric-val">{`${res.dailyLossBudgetPct.toFixed(2)}%`}</span>
        </div>
        <div className="tpl-metric">
          <span className="tpl-metric-label">{t('Plan Structural Score')}</span>
          <span className="tpl-metric-val">{`${res.readinessScore} / 100`}</span>
        </div>
      </div>

      <div className="tpl-note">
        <strong>{t('Plan Audit:')}</strong> {t(res.postureKey)} — {t(res.warningKey)}
      </div>
    </figure>
  );
};

export const TradingPlanChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: '30-Page Unread Essay',
      body: 'Burying binary triggers inside long theory notes ensures nobody checks the plan during live price moves.',
    },
    {
      title: 'Income Quota Goals',
      body: 'Writing "make $300 daily" pressures you into forcing low-quality trades on flat or choppy sessions.',
    },
    {
      title: 'Unversioned Rule Edits',
      body: 'Tweaking stops after every two losses destroys sample comparability across weeks.',
    },
  ];
  const gates = [
    'Allowed instruments, session hours, and no-trade holidays explicitly listed.',
    'Per-trade risk <= 1.0%, concurrent exposure cap, and daily -2R/-3R lock specified.',
    'Binary setup criteria, invalidation placement, and target/partial rules written.',
    'If-Then contingencies documented for CPI/FOMC releases, gaps, and outages.',
    'Live rules distilled onto a crisp one-page execution card beside the monitor.',
    'Plan tagged Version 1.0 and locked for 20 to 30 logged trades before revision.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="tpl-card" data-tpl-figure="checklist">
      <div className="tpl-card-head">
        <div className="tpl-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three Plan-Writing Traps & Six Essential Written Plan Gates')}</span>
        </div>
        <span className="tpl-badge">{t('Plan Gate')}</span>
      </div>
      <div className="tpl-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="tpl-trap-item">
            <div className="tpl-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="tpl-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`tpl-gate-btn ${checked[i] ? 'is-checked' : ''}`}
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
