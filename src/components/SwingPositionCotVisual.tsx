import React, { useState } from 'react';
import { Calculator, CheckSquare } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateSwingCot } from '../utils/swingPositionCotMath';
import { SwingPositionCotScene } from './SwingPositionCotScene';

export type SwingPositionCotVisualKind =
  | 'spc-horizon-grid'
  | 'spc-cot-lag-log'
  | 'spc-interactive-scene'
  | 'spc-size-calc'
  | 'spc-quarters-vs-rolling'
  | 'spc-triad-diagram'
  | 'spc-models-10-12'
  | 'spc-checklist';

const CHECKLIST = [
  'Confirm COT publication timestamp precedes the replay decision time',
  'Distinguish calendar quarters from 40/60-trading-day rolling windows',
  'Refine HTF Daily/Weekly bias on 4-Hour structure without mixing intraday rules',
  'Recalculate combined stop and gap risk before adding any pyramid leg',
  'Log Models 10, 11, and 12 in separate journal columns',
  'Include overnight swaps, weekend gaps, and unfilled setups in net results',
];

export const SwingPositionCotVisual: React.FC<{
  kind: SwingPositionCotVisualKind;
  staticOnly?: boolean;
}> = ({ kind, staticOnly = false }) => {
  const { t } = useTranslation();
  const [accountEquityUsd, setAccountEquityUsd] = useState(25000);
  const [riskPct, setRiskPct] = useState(1);
  const [stopDistancePips, setStopDistancePips] = useState(50);
  const [pipValuePerLotUsd, setPipValuePerLotUsd] = useState(10);
  const [cotCommercialLongs, setCotCommercialLongs] = useState(142000);
  const [cotCommercialShorts, setCotCommercialShorts] = useState(118000);
  const [checked, setChecked] = useState<boolean[]>([true, true, false, false, false, false]);

  if (kind === 'spc-interactive-scene') {
    return <SwingPositionCotScene staticOnly={staticOnly} />;
  }

  if (kind === 'spc-horizon-grid') {
    return (
      <figure className="spc-figure" data-spc-figure="horizon-grid">
        <svg viewBox="0 0 640 200" className="spc-svg-card" role="img" aria-label="Swing vs Position Horizons">
          <rect x="0" y="0" width="640" height="200" rx="12" fill="#F5F2EB" stroke="#D6D3CD" />
          <text x="20" y="28" fill="#1C1917" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 01 · LAB LOG: SWING VS. MACRO POSITION HORIZONS
          </text>
          <rect x="20" y="48" width="290" height="122" rx="8" fill="#FFFFFF" stroke="#D97706" />
          <text x="34" y="72" fill="#B45309" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">MODEL 3 · SWING</text>
          <text x="34" y="96" fill="#1C1917" fontSize="10.5" fontFamily="var(--font-sans)">40/60-day IPDA + 4H entry refinement</text>
          <text x="34" y="116" fill="#57534E" fontSize="10" fontFamily="var(--font-sans)">Wider scale ≠ safer trade</text>

          <rect x="330" y="48" width="290" height="122" rx="8" fill="#FFFFFF" stroke="#0F766E" />
          <text x="344" y="72" fill="#0F766E" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">MODEL 4 · POSITION</text>
          <text x="344" y="96" fill="#1C1917" fontSize="10.5" fontFamily="var(--font-sans)">Monthly/Weekly + Quarterly Seasonality</text>
          <text x="344" y="116" fill="#57534E" fontSize="10" fontFamily="var(--font-sans)">Includes swap, gap &amp; leverage risk</text>
        </svg>
      </figure>
    );
  }

  if (kind === 'spc-cot-lag-log') {
    return (
      <figure className="spc-figure" data-spc-figure="cot-lag-log">
        <svg viewBox="0 0 640 185" className="spc-svg-card" role="img" aria-label="COT Snapshot vs Publication Lag">
          <rect x="0" y="0" width="640" height="185" rx="12" fill="#1E1E1E" />
          <text x="20" y="28" fill="#FBBF24" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 02 · CFTC COT REPORT: SNAPSHOT DATE VS. PUBLICATION TIME
          </text>
          <rect x="20" y="52" width="280" height="102" rx="8" fill="#252525" stroke="#52525B" />
          <text x="34" y="76" fill="#A1A1AA" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">TUESDAY SNAPSHOT</text>
          <text x="34" y="100" fill="#F4F4F5" fontSize="10.5" fontFamily="var(--font-sans)">Positions measured, NOT yet public.</text>
          <text x="34" y="120" fill="#FDA4AF" fontSize="10" fontFamily="var(--font-mono)">Do not use in Wed/Thu replay.</text>

          <rect x="340" y="52" width="280" height="102" rx="8" fill="#252525" stroke="#10B981" />
          <text x="354" y="76" fill="#34D399" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">FRIDAY PUBLICATION</text>
          <text x="354" y="100" fill="#F4F4F5" fontSize="10.5" fontFamily="var(--font-sans)">Release available for weekend prep.</text>
          <text x="354" y="120" fill="#A1A1AA" fontSize="10" fontFamily="var(--font-mono)">Pair net figures with open interest.</text>
        </svg>
      </figure>
    );
  }

  if (kind === 'spc-size-calc') {
    const res = evaluateSwingCot({
      accountEquityUsd,
      riskPct,
      stopDistancePips,
      pipValuePerLotUsd,
      cotCommercialLongs,
      cotCommercialShorts,
    });
    return (
      <div className="spc-calc-card" data-spc-figure="size-calc">
        <div className="spc-calc-head">
          <Calculator size={16} aria-hidden="true" />
          <span>{t('Swing Position Size & COT Net Evaluator')}</span>
        </div>
        <div className="spc-calc-grid">
          <label className="spc-calc-field">
            <span>{t('Account Equity ($)')}</span>
            <input type="number" value={accountEquityUsd} onChange={(e) => setAccountEquityUsd(Number(e.target.value) || 0)} />
          </label>
          <label className="spc-calc-field">
            <span>{t('Risk (%)')}</span>
            <input type="number" step="0.25" value={riskPct} onChange={(e) => setRiskPct(Number(e.target.value) || 0.25)} />
          </label>
          <label className="spc-calc-field">
            <span>{t('Stop Distance (Pips)')}</span>
            <input type="number" min={1} value={stopDistancePips} onChange={(e) => setStopDistancePips(Number(e.target.value) || 1)} />
          </label>
          <label className="spc-calc-field">
            <span>{t('Pip Value / Lot ($)')}</span>
            <input type="number" min={1} value={pipValuePerLotUsd} onChange={(e) => setPipValuePerLotUsd(Number(e.target.value) || 1)} />
          </label>
          <label className="spc-calc-field">
            <span>{t('COT Comm Longs')}</span>
            <input type="number" value={cotCommercialLongs} onChange={(e) => setCotCommercialLongs(Number(e.target.value) || 0)} />
          </label>
          <label className="spc-calc-field">
            <span>{t('COT Comm Shorts')}</span>
            <input type="number" value={cotCommercialShorts} onChange={(e) => setCotCommercialShorts(Number(e.target.value) || 0)} />
          </label>
        </div>
        <div className="spc-calc-results">
          <div><span>{t('Risk Budget')}</span><strong>{`$${res.riskBudgetUsd.toFixed(2)}`}</strong></div>
          <div><span>{t('Max Lots')}</span><strong>{res.positionLots.toFixed(2)}</strong></div>
          <div><span>{t('COT Net Positioning')}</span><strong>{`${res.cotNetContracts.toLocaleString()} (${res.cotBiasLabel})`}</strong></div>
        </div>
      </div>
    );
  }

  if (kind === 'spc-quarters-vs-rolling') {
    return (
      <figure className="spc-figure" data-spc-figure="quarters-vs-rolling">
        <svg viewBox="0 0 640 180" className="spc-svg-card" role="img" aria-label="Calendar Quarters vs Rolling Windows">
          <rect x="0" y="0" width="640" height="180" rx="12" fill="#F5F2EB" stroke="#D6D3CD" />
          <text x="20" y="28" fill="#1C1917" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 05 · CALENDAR QUARTERS VS. 60-TRADING-DAY ROLLING WINDOWS
          </text>
          <rect x="20" y="52" width="290" height="100" rx="8" fill="#FFFFFF" stroke="#78716C" />
          <text x="34" y="76" fill="#B45309" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">CALENDAR QUARTERS</text>
          <text x="34" y="100" fill="#1C1917" fontSize="10.5" fontFamily="var(--font-sans)">Q1–Q4 (Mar / Jun / Sep / Dec)</text>
          <text x="34" y="120" fill="#57534E" fontSize="10" fontFamily="var(--font-sans)">Fixed calendar boundaries</text>

          <rect x="330" y="52" width="290" height="100" rx="8" fill="#FFFFFF" stroke="#0F766E" />
          <text x="344" y="76" fill="#0F766E" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">ROLLING 60-DAY WINDOW</text>
          <text x="344" y="100" fill="#1C1917" fontSize="10.5" fontFamily="var(--font-sans)">Shifts daily across ~3 months</text>
          <text x="344" y="120" fill="#57534E" fontSize="10" fontFamily="var(--font-sans)">Declare window before checking turns</text>
        </svg>
      </figure>
    );
  }

  if (kind === 'spc-triad-diagram') {
    return (
      <figure className="spc-figure" data-spc-figure="triad-diagram">
        <svg viewBox="0 0 640 185" className="spc-svg-card" role="img" aria-label="Stage Setup Pattern Triad">
          <rect x="0" y="0" width="640" height="185" rx="12" fill="#1E1E1E" />
          <text x="20" y="28" fill="#FBBF24" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 06 · THE STAGE, SETUP, AND PATTERN TRIAD
          </text>
          {[
            { t: '1. STAGE', d: 'Broad HTF context & DOL' },
            { t: '2. SETUP', d: 'Selected PD Array region' },
            { t: '3. PATTERN', d: 'Narrower MSS / FVG event' },
          ].map((b, i) => {
            const x = 20 + i * 204;
            return (
              <g key={b.t}>
                <rect x={x} y="54" width="192" height="100" rx="8" fill="#252525" stroke="#52525B" />
                <text x={x + 14} y="82" fill="#FBBF24" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">{b.t}</text>
                <text x={x + 14} y="108" fill="#F4F4F5" fontSize="10.5" fontFamily="var(--font-sans)">{b.d}</text>
              </g>
            );
          })}
        </svg>
      </figure>
    );
  }

  if (kind === 'spc-models-10-12') {
    return (
      <figure className="spc-figure" data-spc-figure="models-10-12">
        <svg viewBox="0 0 640 190" className="spc-svg-card" role="img" aria-label="Models 10 11 12 Separated">
          <rect x="0" y="0" width="640" height="190" rx="12" fill="#F5F2EB" stroke="#D6D3CD" />
          <text x="20" y="28" fill="#1C1917" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 07 · KEEP SHORTER-HORIZON MODELS 10, 11 &amp; 12 SEPARATE
          </text>
          {[
            { m: 'MODEL 10', d: '50–75 pip swing · 4H partials' },
            { m: 'MODEL 11', d: '30 pip day-trade · stop sequence' },
            { m: 'MODEL 12', d: '20 pip plan · OB → Swing → FVG' },
          ].map((x, i) => (
            <g key={x.m}>
              <rect x={20 + i * 204} y="52" width="192" height="108" rx="8" fill="#FFFFFF" stroke="#A8A29E" />
              <text x={34 + i * 204} y="80" fill="#B45309" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">{x.m}</text>
              <text x={34 + i * 204} y="108" fill="#1C1917" fontSize="10.5" fontFamily="var(--font-sans)">{x.d}</text>
            </g>
          ))}
        </svg>
      </figure>
    );
  }

  return (
    <div className="spc-checklist-card" data-spc-figure="checklist">
      <div className="spc-calc-head">
        <CheckSquare size={16} aria-hidden="true" />
        <span>{t('Pre-Execution Swing & Position Checklist')}</span>
      </div>
      <ul className="spc-checklist-list">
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
