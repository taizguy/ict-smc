import React, { useState } from 'react';
import {
  Activity,
  Calendar,
  CheckSquare,
  Clock,
  Compass,
  PlayCircle,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { analyzeQuarterlyClock } from '../utils/quarterlyTheoryMath';

export const QuarterlyTheoryHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="qt-card" data-qt-figure="hero">
      <div className="qt-card-head">
        <div className="qt-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Fractal Four-Quarter Time Ladder (Yearly to 22.5-Minute)')}</span>
        </div>
        <span className="qt-badge">{t('Nested Q1–Q4')}</span>
      </div>
      <svg
        viewBox="0 0 720 225"
        className="qt-svg"
        role="img"
        aria-label={t('Nested colour-block diagram showing how Yearly, Monthly, Weekly, Daily 6-hour, 90-minute, and 22.5-minute time cycles all split into four equal quarters')}
      >
        <rect x="10" y="10" width="700" height="205" rx="10" fill="var(--rr-paper)" stroke="var(--qt-border)" />

        <rect x="26" y="28" width="668" height="36" rx="6" fill="#7c3aed12" stroke="#7c3aed" />
        <text x="40" y="50" fill="#7c3aed" fontSize="9.6" fontWeight="700">{t('Yearly (12M): Q1 Jan–Mar | Q2 Apr–Jun (True Open) | Q3 Jul–Sep | Q4 Oct–Dec')}</text>

        <rect x="50" y="74" width="620" height="36" rx="6" fill="#0891b212" stroke="#0891b2" />
        <text x="64" y="96" fill="#0891b2" fontSize="9.6" fontWeight="700">{t('Daily 6h Sessions (ET): Q1 18:00 Asia | Q2 00:00 London (True Open) | Q3 06:00 NY AM | Q4 12:00 NY PM')}</text>

        <rect x="74" y="120" width="572" height="36" rx="6" fill="#05966912" stroke="#059669" />
        <text x="88" y="142" fill="#059669" fontSize="9.6" fontWeight="700">{t('90-Min NY AM Quarters: Q1 06:00 | Q2 07:30 (True Open) | Q3 09:00 | Q4 10:30–12:00')}</text>

        <rect x="98" y="166" width="524" height="34" rx="6" fill="#d9770612" stroke="#d97706" />
        <text x="112" y="187" fill="#d97706" fontSize="9.4" fontWeight="700">{t('22.5-Min Micro-Quarters: 4 x 22.5m Execution Windows Inside Each 90m Block')}</text>
      </svg>
      <figcaption className="qt-caption">
        {t('Each quarter contains four nested sub-quarters; Q2 repeatedly marks the True Open anchor across yearly, weekly, daily, and 90-minute scales.')}
      </figcaption>
    </figure>
  );
};

export const QuarterlyTheoryAmdxDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="qt-card" data-qt-figure="amdx">
      <div className="qt-card-head">
        <div className="qt-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('AMDX (Standard Cycle) vs. XAMD (Shifted Cycle)')}</span>
        </div>
        <span className="qt-badge">{t('Two Core Templates')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="qt-svg"
        role="img"
        aria-label={t('Side by side comparison of AMDX with Manipulation in Q2 and Distribution in Q3 versus XAMD with early Expansion X in Q1 and Distribution in Q4')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--qt-border)" />

        <rect x="28" y="26" width="320" height="152" rx="8" fill="#05966910" stroke="#059669" />
        <text x="188" y="48" textAnchor="middle" fill="#059669" fontSize="10.4" fontWeight="700">{t('AMDX (Standard Sequence)')}</text>
        <text x="48" y="74" fill="var(--qt-ink)" fontSize="9.3" className="mono">{t('Q1 -> A : Accumulation / Balance')}</text>
        <text x="48" y="96" fill="#e11d48" fontSize="9.3" fontWeight="700" className="mono">{t('Q2 -> M : Sweep vs. True Open')}</text>
        <text x="48" y="118" fill="#059669" fontSize="9.3" fontWeight="700" className="mono">{t('Q3 -> D : Main Directional Run')}</text>
        <text x="48" y="140" fill="var(--qt-ink)" fontSize="9.3" className="mono">{t('Q4 -> X : Continue or Rebalance')}</text>
        <text x="188" y="166" textAnchor="middle" fill="var(--qt-muted)" fontSize="8.6">{t('Most textbook setups anchor on Q2 -> Q3')}</text>

        <rect x="372" y="26" width="320" height="152" rx="8" fill="#7c3aed10" stroke="#7c3aed" />
        <text x="532" y="48" textAnchor="middle" fill="#7c3aed" fontSize="10.4" fontWeight="700">{t('XAMD (Shifted Sequence)')}</text>
        <text x="392" y="74" fill="#7c3aed" fontSize="9.3" fontWeight="700" className="mono">{t('Q1 -> X : Early Spillover / Turn')}</text>
        <text x="392" y="96" fill="var(--qt-ink)" fontSize="9.3" className="mono">{t('Q2 -> A : Consolidation Range')}</text>
        <text x="392" y="118" fill="#e11d48" fontSize="9.3" fontWeight="700" className="mono">{t('Q3 -> M : Sweep Around Q2 Range')}</text>
        <text x="392" y="140" fill="#059669" fontSize="9.3" fontWeight="700" className="mono">{t('Q4 -> D : Late-Cycle Distribution')}</text>
        <text x="532" y="166" textAnchor="middle" fill="var(--qt-muted)" fontSize="8.6">{t('Prevents forcing Q2 reversals during X1')}</text>
      </svg>
      <figcaption className="qt-caption">
        {t('Recognize when Q1 already delivered an early X move so you wait through Q2 balance instead of prematurely fading Q2.')}
      </figcaption>
    </figure>
  );
};

export const QuarterlyTheoryIntraday90Diagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="qt-card" data-qt-figure="intraday90">
      <div className="qt-card-head">
        <div className="qt-card-title">
          <Clock size={16} aria-hidden="true" />
          <span>{t('NY AM 6-Hour Block (06:00–12:00 ET) in Four 90-Minute Quarters')}</span>
        </div>
        <span className="qt-badge">{t('07:30 ET True Open')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="qt-svg"
        role="img"
        aria-label={t('Timeline of the New York AM 06:00 to 12:00 ET block divided into four 90-minute quarters starting at 06:00, 07:30 True Open, 09:00, and 10:30')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--qt-border)" />

        <rect x="26" y="34" width="154" height="136" rx="8" fill="#0891b212" stroke="#0891b2" />
        <text x="103" y="58" textAnchor="middle" fill="#0891b2" fontSize="10" fontWeight="700">Q1 (06:00–07:30)</text>
        <text x="103" y="84" textAnchor="middle" fill="var(--qt-ink)" fontSize="9">{t('Pre-NY accumulation')}</text>
        <text x="103" y="104" textAnchor="middle" fill="var(--qt-muted)" fontSize="8.6">{t('Sets initial NY AM range')}</text>

        <rect x="192" y="34" width="154" height="136" rx="8" fill="#d9770614" stroke="#d97706" />
        <text x="269" y="58" textAnchor="middle" fill="#d97706" fontSize="10" fontWeight="700">Q2 (07:30–09:00)</text>
        <text x="269" y="84" textAnchor="middle" fill="#d97706" fontSize="9" fontWeight="700">{t('07:30 True Open')}</text>
        <text x="269" y="104" textAnchor="middle" fill="var(--qt-muted)" fontSize="8.6">{t('08:30 news / sweep zone')}</text>

        <rect x="358" y="34" width="154" height="136" rx="8" fill="#05966914" stroke="#059669" />
        <text x="435" y="58" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">Q3 (09:00–10:30)</text>
        <text x="435" y="84" textAnchor="middle" fill="#059669" fontSize="9" fontWeight="700">{t('09:30 Cash Open')}</text>
        <text x="435" y="104" textAnchor="middle" fill="var(--qt-muted)" fontSize="8.6">{t('Primary delivery leg')}</text>

        <rect x="524" y="34" width="170" height="136" rx="8" fill="#7c3aed12" stroke="#7c3aed" />
        <text x="609" y="58" textAnchor="middle" fill="#7c3aed" fontSize="10" fontWeight="700">Q4 (10:30–12:00)</text>
        <text x="609" y="84" textAnchor="middle" fill="var(--qt-ink)" fontSize="9">{t('Silver Bullet / Rebalance')}</text>
        <text x="609" y="104" textAnchor="middle" fill="var(--qt-muted)" fontSize="8.6">{t('Continuation or pre-lunch')}</text>
      </svg>
      <figcaption className="qt-caption">
        {t('Notice how the 08:30 macro release lands inside Q2 (07:30–09:00) and the 09:30 cash open lands inside Q3 (09:00–10:30) under AMDX.')}
      </figcaption>
    </figure>
  );
};

export const QuarterlyTheorySeasonalityDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="qt-card" data-qt-figure="seasonality">
      <div className="qt-card-head">
        <div className="qt-card-title">
          <TrendingUp size={16} aria-hidden="true" />
          <span>{t('Multi-Year Seasonal Average vs. Individual Year Divergence')}</span>
        </div>
        <span className="qt-badge">{t('Priors Not Guarantees')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="qt-svg"
        role="img"
        aria-label={t('Chart comparing a smooth 15-year historical seasonal composite curve against an individual year diverging sharply due to macro policy shocks')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--qt-border)" />

        <line x1="60" y1="108" x2="660" y2="108" stroke="var(--qt-border)" strokeDasharray="4 4" />
        <polyline points="60,136 160,118 260,86 360,112 460,138 560,84 650,62" fill="none" stroke="#0891b2" strokeWidth="2.8" />
        <polyline points="60,136 160,148 260,156 360,122 460,84 560,118 650,142" fill="none" stroke="#e11d48" strokeWidth="2.4" strokeDasharray="5 4" />

        <text x="72" y="42" fill="#0891b2" fontSize="9.8" fontWeight="700">{t('Solid Cyan: 15-Year Seasonal Average (Background Context)')}</text>
        <text x="72" y="60" fill="#e11d48" fontSize="9.8" fontWeight="700">{t('Dashed Crimson: Single Live Year Inverting Average (Macro Shock)')}</text>

        <text x="110" y="176" textAnchor="middle" fill="var(--qt-muted)" fontSize="9" className="mono">Q1</text>
        <text x="270" y="176" textAnchor="middle" fill="var(--qt-muted)" fontSize="9" className="mono">Q2</text>
        <text x="450" y="176" textAnchor="middle" fill="var(--qt-muted)" fontSize="9" className="mono">Q3</text>
        <text x="620" y="176" textAnchor="middle" fill="var(--qt-muted)" fontSize="9" className="mono">Q4</text>
      </svg>
      <figcaption className="qt-caption">
        {t('Historical seasonal tendencies show what occurred on average across prior years—always require live market structure confirmation before acting.')}
      </figcaption>
    </figure>
  );
};

export const QuarterlyTheoryCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [timeStr, setTimeStr] = useState('09:30');
  const [cycleMode, setCycleMode] = useState<'AMDX' | 'XAMD'>('AMDX');

  const status = analyzeQuarterlyClock(timeStr, cycleMode);

  return (
    <figure className="qt-card" data-qt-figure="calculator">
      <div className="qt-card-head">
        <div className="qt-card-title">
          <Calendar size={16} aria-hidden="true" />
          <span>{t('Live New York Quarterly Clock & True Open Lookup')}</span>
        </div>
        <span className="qt-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="qt-controls">
          <label className="qt-field">
            <span>{t('New York Time (HH:MM ET)')}</span>
            <input type="text" value={timeStr} onChange={(e) => setTimeStr(e.target.value)} placeholder="09:30" />
          </label>
          <label className="qt-field">
            <span>{t('Active Cycle Sequence')}</span>
            <select value={cycleMode} onChange={(e) => setCycleMode(e.target.value as 'AMDX' | 'XAMD')}>
              <option value="AMDX">{t('AMDX (Standard)')}</option>
              <option value="XAMD">{t('XAMD (Shifted Q1 Turn)')}</option>
            </select>
          </label>
        </div>
      )}

      <div className="qt-metrics">
        <div className="qt-metric">
          <span className="qt-metric-label">{t('6-Hour Session Quarter')}</span>
          <span className="qt-metric-val">{t(status.sessionQuarter)}</span>
        </div>
        <div className="qt-metric">
          <span className="qt-metric-label">{t('90-Minute Intraday Quarter')}</span>
          <span className="qt-metric-val">{t(status.ninetyMinQuarter)}</span>
        </div>
        <div className="qt-metric">
          <span className="qt-metric-label">{t('22.5-Minute Micro-Quarter')}</span>
          <span className="qt-metric-val">{t(status.microQuarter)}</span>
        </div>
      </div>

      <div className="qt-note">
        <strong>{t('True Open Anchor:')}</strong> {t(status.sessionTrueOpenNote)}. {t(status.guidance)}
      </div>
    </figure>
  );
};

export const QuarterlyTheorySequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Check Yearly / Monthly Context',
      detail: 'Note the current yearly and monthly quarter plus any multi-year seasonal bias as broad background—never a standalone entry.',
    },
    {
      title: '2. Mark the True Open Anchor',
      detail: 'Plot 00:00 ET Daily True Open and 07:30 ET NY AM True Open so Q2 liquidity sweeps relative to the open are unmistakable.',
    },
    {
      title: '3. Scan for Q2/Q3 Quarterly SMT',
      detail: 'Check whether correlated pairs (e.g., ES vs. NQ) diverge at a Q2 sweep extreme before expecting Q3 expansion.',
    },
    {
      title: '4. Confirm With 22.5m Displacement',
      detail: 'Execute only when a 22.5-minute micro-quarter delivers clear displacement and a Fair Value Gap or structure shift.',
    },
  ];

  return (
    <figure className="qt-card" data-qt-figure="sequence">
      <div className="qt-card-head">
        <div className="qt-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Quarterly Alignment & SMT Workflow')}</span>
        </div>
        <span className="qt-badge">{t('Top-Down Clock')}</span>
      </div>
      <div className="qt-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            className={`qt-step-btn ${step === idx ? 'active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <strong>{t(item.title)}</strong>
          </button>
        ))}
      </div>
      <div className="qt-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const QuarterlyTheoryChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Scale-Hopping Hindsight',
      body: 'Switching from 90m to 22.5m to 5.6m after a move until any turning point lands inside a Q2 box.',
    },
    {
      title: 'Blind Seasonal Trading',
      body: 'Buying or selling solely because a 15-year seasonal average slopes upward while current structure is broken.',
    },
    {
      title: 'Ignoring XAMD Shifts',
      body: 'Forcing a Q2 manipulation fade when Q1 already delivered an aggressive spillover expansion (X).',
    },
  ];
  const gates = [
    'DST-aware America/New_York clock verified across 6h, 90m, and 22.5m overlays.',
    'Primary cycle scale locked before session open without post-hoc timeframe switching.',
    'Q2 True Open anchor plotted accurately (00:00 ET Daily / 07:30 ET NY AM).',
    'AMDX vs. XAMD classification recorded cleanly based on Q1 price behavior.',
    'Seasonal tendency cited only with asset class, year span, and contradiction cases.',
    'Trade execution gated by actual liquidity sweep, SMT/displacement, and defined stop.',
  ];
  const [checked, setChecked] = useState<boolean[]>(gates.map((_, i) => i < 2));

  return (
    <figure className="qt-card" data-qt-figure="checklist">
      <div className="qt-card-head">
        <div className="qt-card-title">
          <ShieldAlert size={16} aria-hidden="true" />
          <span>{t('Three Quarterly Traps & Six Verification Gates')}</span>
        </div>
        <span className="qt-badge">{t('Audit Gate')}</span>
      </div>
      <div className="qt-traps">
        {traps.map((tr) => (
          <div key={tr.title} className="qt-trap-card">
            <div className="qt-trap-title">{t(tr.title)}</div>
            <div className="qt-trap-body">{t(tr.body)}</div>
          </div>
        ))}
      </div>
      <div className="qt-check-list">
        {gates.map((g, i) => (
          <label key={g} className="qt-check-item">
            <input
              type="checkbox"
              disabled={staticOnly}
              checked={checked[i]}
              onChange={() => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)))}
            />
            <CheckSquare size={15} aria-hidden="true" />
            <span>{t(g)}</span>
          </label>
        ))}
      </div>
    </figure>
  );
};
