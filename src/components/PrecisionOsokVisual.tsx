import React, { useState } from 'react';
import { Calculator, CheckSquare } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluatePrecisionOsok } from '../utils/precisionOsokMath';
import { PrecisionOsokScene } from './PrecisionOsokScene';

export type PrecisionOsokVisualKind =
  | 'pos-objective-vs-forecast'
  | 'pos-entry-vs-management'
  | 'pos-interactive-scene'
  | 'pos-osok-calc'
  | 'pos-weekly-discipline'
  | 'pos-replay-audit'
  | 'pos-out-of-sample'
  | 'pos-checklist';

const CHECKLIST = [
  'Separate entry triggers from stop-move and partial-exit management',
  'Treat 25-pip and 50–75-pip goals as planning targets, never guarantees',
  'Do not convert FX pip objectives directly into NQ or ES points',
  'Log weeks with no qualifying setup and unfilled orders honestly',
  'Stand down if your weekly OSOK shot stops out (zero revenge trades)',
  'Validate rules on an out-of-sample period before risking capital',
];

export const PrecisionOsokVisual: React.FC<{
  kind: PrecisionOsokVisualKind;
  staticOnly?: boolean;
}> = ({ kind, staticOnly = false }) => {
  const { t } = useTranslation();
  const [accountEquityUsd, setAccountEquityUsd] = useState(10000);
  const [riskPct, setRiskPct] = useState(1);
  const [stopPips, setStopPips] = useState(20);
  const [targetPips, setTargetPips] = useState(50);
  const [pipValuePerLotUsd, setPipValuePerLotUsd] = useState(10);
  const [checked, setChecked] = useState<boolean[]>([true, true, false, false, false, false]);

  if (kind === 'pos-interactive-scene') {
    return <PrecisionOsokScene staticOnly={staticOnly} />;
  }

  if (kind === 'pos-objective-vs-forecast') {
    return (
      <figure className="pos-figure" data-pos-figure="objective-vs-forecast">
        <svg viewBox="0 0 640 185" className="pos-svg-card" role="img" aria-label="Objective vs Return Forecast">
          <rect x="0" y="0" width="640" height="185" rx="12" fill="#F8FAFC" stroke="#CBD5E1" />
          <text x="20" y="28" fill="#0F172A" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 01 · PLANNING OBJECTIVE ≠ COMPOUNDING FORECAST
          </text>
          <rect x="20" y="50" width="290" height="106" rx="8" fill="#FFFFFF" stroke="#7C3AED" />
          <text x="34" y="74" fill="#6D28D9" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">MODEL 8 · 25-PIP GOAL</text>
          <text x="34" y="98" fill="#0F172A" fontSize="10.5" fontFamily="var(--font-sans)">Lock in +25 pips vs. taking all profit.</text>
          <text x="34" y="118" fill="#475569" fontSize="10" fontFamily="var(--font-sans)">Costs, losses &amp; skips alter compounding.</text>

          <rect x="330" y="50" width="290" height="106" rx="8" fill="#FFFFFF" stroke="#0284C7" />
          <text x="344" y="74" fill="#0369A1" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">MODEL 9 · OSOK 50–75P</text>
          <text x="344" y="98" fill="#0F172A" fontSize="10.5" fontFamily="var(--font-sans)">High-selectivity weekly objective.</text>
          <text x="344" y="118" fill="#475569" fontSize="10" fontFamily="var(--font-sans)">Do not expect a setup every week.</text>
        </svg>
      </figure>
    );
  }

  if (kind === 'pos-entry-vs-management') {
    return (
      <figure className="pos-figure" data-pos-figure="entry-vs-management">
        <svg viewBox="0 0 640 185" className="pos-svg-card" role="img" aria-label="Entry vs Management Contrast">
          <rect x="0" y="0" width="640" height="185" rx="12" fill="#0F172A" />
          <text x="20" y="28" fill="#E9D5FF" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 02 · IDENTICAL ENTRY, DIFFERENT MANAGEMENT
          </text>
          <rect x="20" y="52" width="290" height="104" rx="8" fill="#1E293B" stroke="#A855F7" />
          <text x="34" y="76" fill="#C084FC" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">1. ENTRY TRIGGER</text>
          <text x="34" y="100" fill="#F8FAFC" fontSize="10.5" fontFamily="var(--font-sans)">Where position opens &amp; initial stop.</text>
          <text x="34" y="120" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">Declared before candle replay starts.</text>

          <rect x="330" y="52" width="290" height="104" rx="8" fill="#1E293B" stroke="#10B981" />
          <text x="344" y="76" fill="#34D399" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">2. MANAGEMENT PLAN</text>
          <text x="344" y="100" fill="#F8FAFC" fontSize="10.5" fontFamily="var(--font-sans)">When stop moves, partials &amp; expiry.</text>
          <text x="344" y="120" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">Not a blanket "close at +25" rule.</text>
        </svg>
      </figure>
    );
  }

  if (kind === 'pos-osok-calc') {
    const res = evaluatePrecisionOsok({ accountEquityUsd, riskPct, stopPips, targetPips, pipValuePerLotUsd });
    return (
      <div className="pos-calc-card" data-pos-figure="osok-calc">
        <div className="pos-calc-head">
          <Calculator size={16} aria-hidden="true" />
          <span>{t('OSOK Weekly Shot & R-Multiple Planner')}</span>
        </div>
        <div className="pos-calc-grid">
          <label className="pos-calc-field"><span>{t('Account Equity ($)')}</span><input type="number" value={accountEquityUsd} onChange={(e) => setAccountEquityUsd(Number(e.target.value) || 0)} /></label>
          <label className="pos-calc-field"><span>{t('Risk (%)')}</span><input type="number" step="0.25" value={riskPct} onChange={(e) => setRiskPct(Number(e.target.value) || 0.25)} /></label>
          <label className="pos-calc-field"><span>{t('Stop Distance (Pips)')}</span><input type="number" min={1} value={stopPips} onChange={(e) => setStopPips(Number(e.target.value) || 1)} /></label>
          <label className="pos-calc-field"><span>{t('Target Distance (Pips)')}</span><input type="number" min={1} value={targetPips} onChange={(e) => setTargetPips(Number(e.target.value) || 1)} /></label>
          <label className="pos-calc-field"><span>{t('Pip Value / Lot ($)')}</span><input type="number" min={1} value={pipValuePerLotUsd} onChange={(e) => setPipValuePerLotUsd(Number(e.target.value) || 1)} /></label>
        </div>
        <div className="pos-calc-results">
          <div><span>{t('Weekly Risk Budget')}</span><strong>{`$${res.riskBudgetUsd.toFixed(2)}`}</strong></div>
          <div><span>{t('Max Lots')}</span><strong>{res.maxLots.toFixed(2)}</strong></div>
          <div><span>{t('Planned R-Multiple')}</span><strong>{`${res.grossRMultiple.toFixed(2)}R ($${res.projectedGrossUsd.toFixed(0)})`}</strong></div>
        </div>
      </div>
    );
  }

  if (kind === 'pos-weekly-discipline') {
    return (
      <figure className="pos-figure" data-pos-figure="weekly-discipline">
        <svg viewBox="0 0 640 175" className="pos-svg-card" role="img" aria-label="OSOK Weekly Discipline">
          <rect x="0" y="0" width="640" height="175" rx="12" fill="#1E293B" />
          <text x="20" y="28" fill="#FCD34D" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 05 · WHAT "ONE SHOT ONE KILL" DOES &amp; DOES NOT MEAN
          </text>
          <text x="20" y="64" fill="#F8FAFC" fontSize="11" fontFamily="var(--font-sans)">
            DOES MEAN: Selective weekly thesis, pre-defined stop, and standing down to avoid overtrading.
          </text>
          <text x="20" y="94" fill="#FDA4AF" fontSize="11" fontFamily="var(--font-sans)">
            DOES NOT MEAN: Guaranteed weekly setup, fixed Tuesday timing, or only one order allowed ever.
          </text>
          <text x="20" y="136" fill="#94A3B8" fontSize="10" fontFamily="var(--font-mono)">
            Expect losing weeks and skipped weeks as normal parts of the distribution.
          </text>
        </svg>
      </figure>
    );
  }

  if (kind === 'pos-replay-audit') {
    return (
      <figure className="pos-figure" data-pos-figure="replay-audit">
        <svg viewBox="0 0 640 175" className="pos-svg-card" role="img" aria-label="Replay Audit Columns">
          <rect x="0" y="0" width="640" height="175" rx="12" fill="#F8FAFC" stroke="#CBD5E1" />
          <text x="20" y="28" fill="#0F172A" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 06 · REPLAY RECORD: SEPARATE NO-ENTRY, NO-FILL &amp; LOSS
          </text>
          <text x="20" y="64" fill="#334155" fontSize="11" fontFamily="var(--font-sans)">
            Model · Range · Entry Trigger · Risk Budget · Stop Changes · Partials · Net Outcome
          </text>
          <text x="20" y="96" fill="#475569" fontSize="10.5" fontFamily="var(--font-sans)">
            Never hide weeks with no qualifying setup or turn missed limits into paper winners.
          </text>
          <text x="20" y="132" fill="#6D28D9" fontSize="10" fontFamily="var(--font-mono)">
            Preserve what was observable BEFORE entry—never annotate hindsight targets.
          </text>
        </svg>
      </figure>
    );
  }

  if (kind === 'pos-out-of-sample') {
    return (
      <figure className="pos-figure" data-pos-figure="out-of-sample">
        <svg viewBox="0 0 640 175" className="pos-svg-card" role="img" aria-label="Out of Sample Validation">
          <rect x="0" y="0" width="640" height="175" rx="12" fill="#0F172A" />
          <text x="20" y="28" fill="#34D399" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 07 · IN-SAMPLE DISCOVERY VS. OUT-OF-SAMPLE VALIDATION
          </text>
          <rect x="20" y="54" width="285" height="90" rx="8" fill="#1E293B" stroke="#64748B" />
          <text x="34" y="80" fill="#94A3B8" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">IN-SAMPLE PERIOD</text>
          <text x="34" y="106" fill="#E2E8F0" fontSize="10.5" fontFamily="var(--font-sans)">Used to learn &amp; select rules.</text>

          <rect x="335" y="54" width="285" height="90" rx="8" fill="#1E293B" stroke="#10B981" />
          <text x="349" y="80" fill="#34D399" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">OUT-OF-SAMPLE PERIOD</text>
          <text x="349" y="106" fill="#E2E8F0" fontSize="10.5" fontFamily="var(--font-sans)">Unseen weeks test true edge.</text>
        </svg>
      </figure>
    );
  }

  return (
    <div className="pos-checklist-card" data-pos-figure="checklist">
      <div className="pos-calc-head">
        <CheckSquare size={16} aria-hidden="true" />
        <span>{t('Pre-Execution Precision & OSOK Checklist')}</span>
      </div>
      <ul className="pos-checklist-list">
        {CHECKLIST.map((item, idx) => (
          <li key={item}>
            <label>
              <input
                type="checkbox"
                checked={checked[idx]}
                onChange={() => setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)))}
              />
              <span>{t(item)}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
};
