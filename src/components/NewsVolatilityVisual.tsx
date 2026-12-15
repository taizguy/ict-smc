import React, { useState } from 'react';
import { Calculator, CheckSquare } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateNewsVolatility } from '../utils/newsVolatilityMath';
import { NewsVolatilityScene } from './NewsVolatilityScene';

export type NewsVolatilityVisualKind =
  | 'nvn-calendar-flowchart'
  | 'nvn-interactive-scene'
  | 'nvn-ohlc-ambiguity'
  | 'nvn-slippage-calc'
  | 'nvn-hrlr-route'
  | 'nvn-contract-bars'
  | 'nvn-no-trade-log'
  | 'nvn-checklist';

const CHECKLIST = [
  'Check exchange calendar & New York time for CPI, NFP, and FOMC',
  'Separate FOMC statement from press conference reaction',
  'Mark ambiguous OHLC candles rather than assuming target-first',
  'Express slippage in R-units alongside planned stop distance',
  'Size using exact contract multiplier (NQ $20/pt vs. MNQ $2/pt)',
  'Keep excluded news-filter intervals in your backtest sample',
];

export const NewsVolatilityVisual: React.FC<{
  kind: NewsVolatilityVisualKind;
  staticOnly?: boolean;
}> = ({ kind, staticOnly = false }) => {
  const { t } = useTranslation();
  const [contract, setContract] = useState<'NQ' | 'MNQ' | 'ES' | 'MES'>('MNQ');
  const [contracts, setContracts] = useState(2);
  const [plannedStopPoints, setPlannedStopPoints] = useState(10);
  const [slippagePoints, setSlippagePoints] = useState(2);
  const [checked, setChecked] = useState<boolean[]>([true, true, false, false, false, false]);

  if (kind === 'nvn-interactive-scene') {
    return <NewsVolatilityScene staticOnly={staticOnly} />;
  }

  if (kind === 'nvn-calendar-flowchart') {
    return (
      <figure className="nvn-figure" data-nvn-figure="calendar-flowchart">
        <svg viewBox="0 0 640 190" className="nvn-svg-card" role="img" aria-label="News Yes/No Flowchart">
          <rect x="0" y="0" width="640" height="190" rx="12" fill="#F5F2EB" stroke="#D6D3CD" />
          <text x="20" y="28" fill="#1C1917" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 01 · NEWS-DAY YES / NO DECISION FLOWCHART
          </text>
          <rect x="20" y="54" width="136" height="96" rx="8" fill="#FFEDD5" stroke="#EA580C" />
          <text x="32" y="78" fill="#C2410C" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">START · CHECK</text>
          <text x="32" y="102" fill="#1C1917" fontSize="10.5" fontFamily="var(--font-sans)">CPI / NFP / FOMC</text>
          <text x="32" y="120" fill="#57534E" fontSize="10" fontFamily="var(--font-sans)">on ET calendar?</text>

          <rect x="174" y="54" width="136" height="96" rx="8" fill="#DBEAFE" stroke="#2563EB" />
          <text x="186" y="78" fill="#1D4ED8" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">CHECK · SPREAD</text>
          <text x="186" y="102" fill="#1C1917" fontSize="10.5" fontFamily="var(--font-sans)">Within 15–30m</text>
          <text x="186" y="120" fill="#57534E" fontSize="10" fontFamily="var(--font-sans)">release window?</text>

          <rect x="328" y="54" width="136" height="96" rx="8" fill="#FEE2E2" stroke="#DC2626" />
          <text x="340" y="78" fill="#B91C1C" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">YES → STAND ASIDE</text>
          <text x="340" y="102" fill="#1C1917" fontSize="10.5" fontFamily="var(--font-sans)">Observation only</text>
          <text x="340" y="120" fill="#57534E" fontSize="10" fontFamily="var(--font-sans)">Zero market fills</text>

          <rect x="482" y="54" width="138" height="96" rx="8" fill="#DCFCE7" stroke="#16A34A" />
          <text x="494" y="78" fill="#15803D" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">NO → POST-NEWS</text>
          <text x="494" y="102" fill="#1C1917" fontSize="10.5" fontFamily="var(--font-sans)">Normal spreads +</text>
          <text x="494" y="120" fill="#57534E" fontSize="10" fontFamily="var(--font-sans)">clear displacement</text>
        </svg>
      </figure>
    );
  }

  if (kind === 'nvn-ohlc-ambiguity') {
    return (
      <figure className="nvn-figure" data-nvn-figure="ohlc-ambiguity">
        <svg viewBox="0 0 640 180" className="nvn-svg-card" role="img" aria-label="OHLC Fill Ambiguity">
          <rect x="0" y="0" width="640" height="180" rx="12" fill="#0F172A" />
          <text x="20" y="28" fill="#FBBF24" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 03 · WHY ONE OHLC CANDLE CANNOT PROVE TARGET-FIRST
          </text>
          <text x="20" y="62" fill="#F8FAFC" fontSize="11" fontFamily="var(--font-sans)">
            Entry 100 · Stop 98 · Target 104 · Next Bar High 105 / Low 97
          </text>
          <rect x="20" y="84" width="290" height="70" rx="8" fill="#1E293B" stroke="#F43F5E" />
          <text x="34" y="108" fill="#FDA4AF" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">PATH A: 100 → 97 → 105</text>
          <text x="34" y="130" fill="#E2E8F0" fontSize="10" fontFamily="var(--font-sans)">Stop hit first (-1R+ slippage).</text>

          <rect x="330" y="84" width="290" height="70" rx="8" fill="#1E293B" stroke="#10B981" />
          <text x="344" y="108" fill="#6EE7B7" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">PATH B: 100 → 105 → 97</text>
          <text x="344" y="130" fill="#E2E8F0" fontSize="10" fontFamily="var(--font-sans)">Target hit first; needs tick data.</text>
        </svg>
      </figure>
    );
  }

  if (kind === 'nvn-slippage-calc') {
    const res = evaluateNewsVolatility({ contract, contracts, plannedStopPoints, slippagePoints });
    return (
      <div className="nvn-calc-card" data-nvn-figure="slippage-calc">
        <div className="nvn-calc-head">
          <Calculator size={16} aria-hidden="true" />
          <span>{t('Contract Value & Slippage Shock Calculator')}</span>
        </div>
        <div className="nvn-calc-grid">
          <label className="nvn-calc-field">
            <span>{t('Contract')}</span>
            <select value={contract} onChange={(e) => setContract(e.target.value as any)}>
              <option value="MNQ">MNQ ($2/pt)</option>
              <option value="NQ">NQ ($20/pt)</option>
              <option value="MES">MES ($5/pt)</option>
              <option value="ES">ES ($50/pt)</option>
            </select>
          </label>
          <label className="nvn-calc-field"><span>{t('Quantity')}</span><input type="number" min={1} value={contracts} onChange={(e) => setContracts(Number(e.target.value) || 1)} /></label>
          <label className="nvn-calc-field"><span>{t('Planned Stop (Pts)')}</span><input type="number" step="0.25" value={plannedStopPoints} onChange={(e) => setPlannedStopPoints(Number(e.target.value) || 0.25)} /></label>
          <label className="nvn-calc-field"><span>{t('Slippage (Pts)')}</span><input type="number" step="0.25" value={slippagePoints} onChange={(e) => setSlippagePoints(Number(e.target.value) || 0)} /></label>
        </div>
        <div className="nvn-calc-results">
          <div><span>{t('Planned Risk ($)')}</span><strong>{`$${res.plannedRiskUsd.toFixed(2)}`}</strong></div>
          <div><span>{t('Realised Risk ($)')}</span><strong>{`$${res.realisedRiskUsd.toFixed(2)} (${res.ticksTotal} ticks)`}</strong></div>
          <div><span>{t('Realised R-Loss')}</span><strong>{`${res.realisedR.toFixed(2)}R`}</strong></div>
        </div>
      </div>
    );
  }

  if (kind === 'nvn-hrlr-route') {
    return (
      <figure className="nvn-figure" data-nvn-figure="hrlr-route">
        <svg viewBox="0 0 640 175" className="nvn-svg-card" role="img" aria-label="HRLR Route Mapping">
          <rect x="0" y="0" width="640" height="175" rx="12" fill="#F5F2EB" stroke="#D6D3CD" />
          <text x="20" y="28" fill="#1C1917" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 05 · MAP THE ROUTE BEFORE NAMING ITS RESISTANCE (108 → 120)
          </text>
          <line x1="50" y1="98" x2="590" y2="98" stroke="#EA580C" strokeWidth="2.5" />
          {[
            { p: '108', l: 'Origin' },
            { p: '110', l: 'Array 1' },
            { p: '113', l: 'Array 2' },
            { p: '116', l: 'Array 3' },
            { p: '120', l: 'Objective' },
          ].map((n, i) => {
            const x = 70 + i * 125;
            return (
              <g key={n.p}>
                <circle cx={x} cy="98" r="8" fill="#EA580C" />
                <text x={x} y="76" textAnchor="middle" fill="#1C1917" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">{n.p}</text>
                <text x={x} y="128" textAnchor="middle" fill="#57534E" fontSize="10" fontFamily="var(--font-sans)">{n.l}</text>
              </g>
            );
          })}
        </svg>
      </figure>
    );
  }

  if (kind === 'nvn-contract-bars') {
    return (
      <figure className="nvn-figure" data-nvn-figure="contract-bars">
        <svg viewBox="0 0 640 185" className="nvn-svg-card" role="img" aria-label="10-Point Exposure Bars">
          <rect x="0" y="0" width="640" height="185" rx="12" fill="#0F172A" />
          <text x="20" y="28" fill="#38BDF8" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 06 · 10-POINT ADVERSE MOVE EXPOSURE (1 CONTRACT)
          </text>
          {[
            { name: 'ES ($50/pt)', val: '$500', w: 420, col: '#F43F5E' },
            { name: 'NQ ($20/pt)', val: '$200', w: 220, col: '#F59E0B' },
            { name: 'MES ($5/pt)', val: '$50', w: 90, col: '#38BDF8' },
            { name: 'MNQ ($2/pt)', val: '$20', w: 46, col: '#10B981' },
          ].map((b, i) => {
            const y = 52 + i * 30;
            return (
              <g key={b.name}>
                <text x="20" y={y + 14} fill="#E2E8F0" fontSize="10.5" fontFamily="var(--font-mono)">{b.name}</text>
                <rect x="145" y={y + 2} width={b.w} height="16" rx="4" fill={b.col} />
                <text x={155 + b.w} y={y + 14} fill="#F8FAFC" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">{b.val}</text>
              </g>
            );
          })}
        </svg>
      </figure>
    );
  }

  if (kind === 'nvn-no-trade-log') {
    return (
      <figure className="nvn-figure" data-nvn-figure="no-trade-log">
        <svg viewBox="0 0 640 170" className="nvn-svg-card" role="img" aria-label="Excluded Interval Logging">
          <rect x="0" y="0" width="640" height="170" rx="12" fill="#F5F2EB" stroke="#D6D3CD" />
          <text x="20" y="28" fill="#1C1917" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 07 · PRESERVE EXCLUDED NEWS INTERVALS IN YOUR SAMPLE
          </text>
          <text x="20" y="62" fill="#1C1917" fontSize="11" fontFamily="var(--font-sans)">
            Keep skipped releases—even moves that looked profitable—in your audit log.
          </text>
          <text x="20" y="92" fill="#57534E" fontSize="10.5" fontFamily="var(--font-sans)">
            Deleting difficult minutes after seeing them creates artificial backtest smoothness.
          </text>
          <text x="20" y="130" fill="#C2410C" fontSize="10" fontFamily="var(--font-mono)">
            Observation-only is a legitimate, disciplined study outcome—never a failed trade.
          </text>
        </svg>
      </figure>
    );
  }

  return (
    <div className="nvn-checklist-card" data-nvn-figure="checklist">
      <div className="nvn-calc-head">
        <CheckSquare size={16} aria-hidden="true" />
        <span>{t('Pre-News Execution & Risk Checklist')}</span>
      </div>
      <ul className="nvn-checklist-list">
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
