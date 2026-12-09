import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Compass,
  FileText,
  Layers,
  PlayCircle,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateMultiAssetRisk } from '../utils/multiAssetAnalysisMath';

export const MultiAssetAnalysisHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  const pillars = [
    { x: 24, title: '1. Bonds / Yields', sub: 'Cost of capital & US10Y', color: '#4f46e5' },
    { x: 192, title: '2. US Dollar (DXY)', sub: 'Global FX liquidity anchor', color: '#0891b2' },
    { x: 360, title: '3. Equities (ES/NQ)', sub: 'Growth & earnings appetite', color: '#059669' },
    { x: 528, title: '4. Commodities & FX', sub: 'Gold, Oil, EUR/USD, GBP', color: '#d97706' },
  ];
  return (
    <figure className="mat-card" data-mat-figure="hero">
      <div className="mat-card-head">
        <div className="mat-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Four-Pillar Intermarket Top-Down Flow')}</span>
        </div>
        <span className="mat-badge">{t('Intermarket Map')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="mat-svg"
        role="img"
        aria-label={t('Four-pillar intermarket architecture connecting Bonds and Yields, US Dollar, Equities, and Commodities/Forex')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--mat-border)" />
        {pillars.map((p) => (
          <g key={p.title}>
            <rect x={p.x} y="28" width="160" height="122" rx="8" fill={`${p.color}12`} stroke={p.color} />
            <text x={p.x + 80} y="68" textAnchor="middle" fill={p.color} fontSize="9.8" fontWeight="700">{t(p.title)}</text>
            <text x={p.x + 80} y="106" textAnchor="middle" fill="var(--mat-ink)" fontSize="8.6">{t(p.sub)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="mat-caption">
        {t('Read bonds, the dollar, equities, and commodities as regime-dependent context rather than rigid mechanical promises.')}
      </figcaption>
    </figure>
  );
};

export const MultiAssetAnalysisAlignmentDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="mat-card" data-mat-figure="alignment">
      <div className="mat-card-head">
        <div className="mat-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Cross-Asset Alignment: Feed, Contract Month & Timezone')}</span>
        </div>
        <span className="mat-badge">{t('Data Hygiene')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="mat-svg"
        role="img"
        aria-label={t('Four required alignment parameters before comparing markets: Data Feed, Contract Month, Timezone, and Risk Scale')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--mat-border)" />
        <rect x="24" y="26" width="322" height="128" rx="8" fill="#4f46e510" stroke="#4f46e5" />
        <text x="185" y="54" textAnchor="middle" fill="#4f46e5" fontSize="9.8" fontWeight="700">{t('Declare Before Comparing')}</text>
        <text x="185" y="88" textAnchor="middle" fill="var(--mat-ink)" fontSize="8.6">{t('Feed (CME vs CFD) + Contract Month')}</text>
        <text x="185" y="122" textAnchor="middle" fill="var(--mat-muted)" fontSize="8.4">{t('Same America/New_York window')}</text>

        <rect x="374" y="26" width="322" height="128" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="535" y="54" textAnchor="middle" fill="#e11d48" fontSize="9.8" fontWeight="700">{t('Why Blind Copying Fails')}</text>
        <text x="535" y="88" textAnchor="middle" fill="var(--mat-ink)" fontSize="8.6">{t('RTH vs 24h feeds create fake gaps')}</text>
        <text x="535" y="122" textAnchor="middle" fill="var(--mat-muted)" fontSize="8.4">{t('10 FX pips != 10 NQ pts != $10 BTC')}</text>
      </svg>
      <figcaption className="mat-caption">
        {t('Normalize feed, contract expiry, clock, and tick/dollar scale before transferring any price rule to another market.')}
      </figcaption>
    </figure>
  );
};

export const MultiAssetAnalysisExerciseDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="mat-card" data-mat-figure="exercise">
      <div className="mat-card-head">
        <div className="mat-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Repeatable Cross-Market Research Log Architecture')}</span>
        </div>
        <span className="mat-badge">{t('Research Log')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="mat-svg"
        role="img"
        aria-label={t('Four-column multi-asset research log tracking Question, Aligned Contracts, Afterward Outcome, and Disappeared or Failed Cases')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--mat-border)" />
        <rect x="24" y="28" width="158" height="124" rx="8" fill="#4f46e510" stroke="#4f46e5" />
        <text x="103" y="68" textAnchor="middle" fill="#4f46e5" fontSize="9.2" fontWeight="700">{t('1. One Question')}</text>
        <text x="103" y="106" textAnchor="middle" fill="var(--mat-ink)" fontSize="8.4">{t('Do highs diverge?')}</text>

        <rect x="194" y="28" width="158" height="124" rx="8" fill="#0891b210" stroke="#0891b2" />
        <text x="273" y="68" textAnchor="middle" fill="#0891b2" fontSize="9.2" fontWeight="700">{t('2. Lock Specs')}</text>
        <text x="273" y="106" textAnchor="middle" fill="var(--mat-ink)" fontSize="8.4">{t('Feed, month & rule')}</text>

        <rect x="364" y="28" width="162" height="124" rx="8" fill="#05966910" stroke="#059669" />
        <text x="445" y="68" textAnchor="middle" fill="#059669" fontSize="9.2" fontWeight="700">{t('3. Outcome Column')}</text>
        <text x="445" y="106" textAnchor="middle" fill="var(--mat-ink)" fontSize="8.4">{t('Log what followed')}</text>

        <rect x="538" y="28" width="158" height="124" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="617" y="68" textAnchor="middle" fill="#e11d48" fontSize="9.2" fontWeight="700">{t('4. Failed Cases')}</text>
        <text x="617" y="106" textAnchor="middle" fill="var(--mat-ink)" fontSize="8.4">{t('Include vanished SMT')}</text>
      </svg>
      <figcaption className="mat-caption">
        {t('Recording disappeared divergences and failed moves prevents selective hindsight memory in cross-market testing.')}
      </figcaption>
    </figure>
  );
};

export const MultiAssetAnalysisSpecDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="mat-card" data-mat-figure="spec">
      <div className="mat-card-head">
        <div className="mat-card-title">
          <FileText size={16} aria-hidden="true" />
          <span>{t('Written Top-Down Study Specification & Out-of-Sample Split')}</span>
        </div>
        <span className="mat-badge">{t('Study Spec')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="mat-svg"
        role="img"
        aria-label={t('Study specification structure showing HTF reference, LTF event, invalidation, time expiry, and separate out-of-sample data')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--mat-border)" />
        <rect x="24" y="26" width="322" height="128" rx="8" fill="#0891b210" stroke="#0891b2" />
        <text x="185" y="54" textAnchor="middle" fill="#0891b2" fontSize="9.8" fontWeight="700">{t('In-Sample Rule Definition')}</text>
        <text x="185" y="88" textAnchor="middle" fill="var(--mat-ink)" fontSize="8.5">{t('HTF Ref + LTF Trigger + Invalidation')}</text>
        <text x="185" y="122" textAnchor="middle" fill="var(--mat-muted)" fontSize="8.4">{t('Explicit time expiry + source vs edit')}</text>

        <rect x="374" y="26" width="322" height="128" rx="8" fill="#05966910" stroke="#059669" />
        <text x="535" y="54" textAnchor="middle" fill="#059669" fontSize="9.8" fontWeight="700">{t('Untouched Out-of-Sample Data')}</text>
        <text x="535" y="88" textAnchor="middle" fill="var(--mat-ink)" fontSize="8.5">{t('Test later dates with identical rules')}</text>
        <text x="535" y="122" textAnchor="middle" fill="var(--mat-muted)" fontSize="8.4">{t('Guards against narrow-stop overfitting')}</text>
      </svg>
      <figcaption className="mat-caption">
        {t('Separate the examples used to choose your rules from later out-of-sample periods before drawing performance conclusions.')}
      </figcaption>
    </figure>
  );
};

export const MultiAssetAnalysisSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Align Feed & Clock',
      detail: 'Declare exact broker/exchange feed, futures contract month, and America/New_York window across all charts.',
    },
    {
      title: '2. Map Bonds & DXY',
      detail: 'Check US10Y/ZB rates and DXY higher-timeframe liquidity pools as regime context, not automatic triggers.',
    },
    {
      title: '3. Lock Spec & Expiry',
      detail: 'Write HTF reference, LTF observable event, stop invalidation, time expiry, and source-vs-variation note.',
    },
    {
      title: '4. Cap Correlated Risk',
      detail: 'Measure combined macro exposure across NQ, EUR/USD, Gold, or BTC so one shock stays inside portfolio limits.',
    },
  ];
  return (
    <figure className="mat-card" data-mat-figure="sequence">
      <div className="mat-card-head">
        <div className="mat-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Multi-Asset Top-Down Routine')}</span>
        </div>
        <span className="mat-badge">{t('Top-Down Plan')}</span>
      </div>
      <div className="mat-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`mat-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="mat-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="mat-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const MultiAssetAnalysisCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [accountEquity, setAccountEquity] = useState(20000);
  const [maxFactorRiskPct, setMaxFactorRiskPct] = useState(2);
  const [openCorrelatedPositions, setOpenCorrelatedPositions] = useState(3);
  const [estimatedCorrelation, setEstimatedCorrelation] = useState(0.8);
  const [specFieldsLocked, setSpecFieldsLocked] = useState(5);

  const res = evaluateMultiAssetRisk({
    accountEquity,
    maxFactorRiskPct,
    openCorrelatedPositions,
    estimatedCorrelation,
    specFieldsLocked,
  });

  return (
    <figure className="mat-card" data-mat-figure="calculator">
      <div className="mat-card-head">
        <div className="mat-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Multi-Asset Correlation Risk Budget & Study-Spec Calculator')}</span>
        </div>
        <span className="mat-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="mat-form-grid">
          <label className="mat-field">
            <span>{t('Portfolio Equity ($)')}</span>
            <input type="number" step="1000" min="500" max="5000000" value={accountEquity} onChange={(e) => setAccountEquity(Number(e.target.value))} />
          </label>
          <label className="mat-field">
            <span>{t('Max Macro Shock Cap (%)')}</span>
            <input type="number" step="0.25" min="0.5" max="6" value={maxFactorRiskPct} onChange={(e) => setMaxFactorRiskPct(Number(e.target.value))} />
          </label>
          <label className="mat-field">
            <span>{t('Open Correlated Trades (1–5)')}</span>
            <input type="number" step="1" min="1" max="5" value={openCorrelatedPositions} onChange={(e) => setOpenCorrelatedPositions(Number(e.target.value))} />
          </label>
          <label className="mat-field">
            <span>{t('Cross-Market Correlation (0–1)')}</span>
            <input type="number" step="0.1" min="0" max="1" value={estimatedCorrelation} onChange={(e) => setEstimatedCorrelation(Number(e.target.value))} />
          </label>
          <label className="mat-field">
            <span>{t('Locked Spec Gates (1–5)')}</span>
            <input type="number" step="1" min="1" max="5" value={specFieldsLocked} onChange={(e) => setSpecFieldsLocked(Number(e.target.value))} />
          </label>
        </div>
      )}

      <div className="mat-metrics">
        <div className="mat-metric">
          <span className="mat-metric-label">{t('Macro Shock Cap ($)')}</span>
          <span className="mat-metric-val">{`$${res.maxFactorBudgetDollars.toFixed(2)} (${maxFactorRiskPct}%)`}</span>
        </div>
        <div className="mat-metric">
          <span className="mat-metric-label">{t('Correlation-Adjusted Per-Trade Cap')}</span>
          <span className="mat-metric-val">{`${res.perPositionCapPct}% ($${res.perPositionCapDollars.toFixed(2)})`}</span>
        </div>
        <div className="mat-metric">
          <span className="mat-metric-label">{t('If 1% Each (Naive vs Factor Shock)')}</span>
          <span className="mat-metric-val">{`${res.naiveCombinedRiskPct}% -> ${res.factorAdjustedShockPct}%`}</span>
        </div>
        <div className="mat-metric">
          <span className="mat-metric-label">{t('Spec & Portfolio Audit')}</span>
          <span className="mat-metric-val">{`${t(res.statusKey)} (${res.specCompletenessPct}%)`}</span>
        </div>
      </div>

      <div className="mat-note">
        <strong>{t('Portfolio Guidance:')}</strong> {t(res.guidanceKey)}
      </div>
    </figure>
  );
};

export const MultiAssetAnalysisChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Naive Rule Transfer',
      body: 'Copying a fixed 15-pip FX stop or RTH equity rule unchanged onto Gold, NQ, or 24/7 Bitcoin.',
    },
    {
      title: 'Correlated Risk Stacking',
      body: 'Taking 1% risk long on NQ, EUR/USD, and Gold simultaneously and tripling exposure to one USD shock.',
    },
    {
      title: 'Hiding Vanished Divergences',
      body: 'Saving only SMT charts that worked while deleting mid-session divergences that caught up and failed.',
    },
  ];
  const gates = [
    'Exact data feeds, contract months, and America/New_York windows aligned across charts.',
    'Archive scope verified honestly without inventing unestablished missing-series attributions.',
    'Written spec locks HTF reference, LTF trigger, invalidation, and expiry before entry.',
    'Source conventions clearly separated from your own tested parameter variations.',
    'Disappearing divergences and failed macro moves recorded in the outcome column.',
    'Combined correlated-factor exposure capped before opening multiple asset positions.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="mat-card" data-mat-figure="checklist">
      <div className="mat-card-head">
        <div className="mat-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three Multi-Asset Traps & Six Cross-Market Study Gates')}</span>
        </div>
        <span className="mat-badge">{t('Portfolio Gate')}</span>
      </div>
      <div className="mat-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="mat-trap-item">
            <div className="mat-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="mat-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`mat-gate-btn ${checked[i] ? 'is-checked' : ''}`}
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
