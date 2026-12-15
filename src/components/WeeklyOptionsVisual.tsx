import React, { useState } from 'react';
import { Calculator, CheckSquare } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateWeeklyOptions } from '../utils/weeklyOptionsMath';
import { WeeklyOptionsScene } from './WeeklyOptionsScene';

export type WeeklyOptionsVisualKind =
  | 'wop-options-vs-futures'
  | 'wop-spx-vs-spy'
  | 'wop-uncovered-bars'
  | 'wop-interactive-scene'
  | 'wop-spread-compare'
  | 'wop-payoff-calc'
  | 'wop-breakeven-card'
  | 'wop-checklist';

const CHECKLIST = [
  'Confirm cash-settled European SPX rules vs. physical American SPY rules',
  'Use defined-width credit spreads to cap maximum upside tail loss',
  'Verify break-even strike + net credit after commissions and fees',
  'Remember terminal payoff lines omit interim margin and IV spikes',
  'Avoid selling short-gamma weeklies into CPI, NFP, or FOMC releases',
  'Keep option contract mechanics separate from chart entry models',
];

export const WeeklyOptionsVisual: React.FC<{
  kind: WeeklyOptionsVisualKind;
  staticOnly?: boolean;
}> = ({ kind, staticOnly = false }) => {
  const { t } = useTranslation();
  const [shortStrike, setShortStrike] = useState(100);
  const [longStrike, setLongStrike] = useState(105);
  const [netCredit, setNetCredit] = useState(1.2);
  const [settlementPrice, setSettlementPrice] = useState(102);
  const [multiplier, setMultiplier] = useState(100);
  const [checked, setChecked] = useState<boolean[]>([true, true, false, false, false, false]);

  if (kind === 'wop-interactive-scene') {
    return <WeeklyOptionsScene staticOnly={staticOnly} />;
  }

  if (kind === 'wop-options-vs-futures') {
    return (
      <figure className="wop-figure" data-wop-figure="options-vs-futures">
        <svg viewBox="0 0 640 185" className="wop-svg-card" role="img" aria-label="Options vs Futures Risk">
          <rect x="0" y="0" width="640" height="185" rx="12" fill="#F7F7F5" stroke="#D4D4D8" />
          <text x="20" y="28" fill="#18181B" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 01 · OPTIONS NON-LINEARITY VS. LINEAR FUTURES
          </text>
          <rect x="20" y="50" width="290" height="108" rx="8" fill="#FFFFFF" stroke="#0F766E" />
          <text x="34" y="74" fill="#0F766E" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">OPTIONS CONTRACT</text>
          <text x="34" y="98" fill="#18181B" fontSize="10.5" fontFamily="var(--font-sans)">Strike + Expiry + IV + Theta + Multiplier.</text>
          <text x="34" y="118" fill="#52525B" fontSize="10" fontFamily="var(--font-sans)">Right direction can still lose if late.</text>

          <rect x="330" y="50" width="290" height="108" rx="8" fill="#FFFFFF" stroke="#52525B" />
          <text x="344" y="74" fill="#3F3F46" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">FUTURES CONTRACT</text>
          <text x="344" y="98" fill="#18181B" fontSize="10.5" fontFamily="var(--font-sans)">Linear PnL per index point moved.</text>
          <text x="344" y="118" fill="#52525B" fontSize="10" fontFamily="var(--font-sans)">No time decay, though gap risk remains.</text>
        </svg>
      </figure>
    );
  }

  if (kind === 'wop-spx-vs-spy') {
    return (
      <figure className="wop-figure" data-wop-figure="spx-vs-spy">
        <svg viewBox="0 0 640 175" className="wop-svg-card" role="img" aria-label="SPX Cash vs SPY Delivery">
          <rect x="0" y="0" width="640" height="175" rx="12" fill="#0F172A" />
          <text x="20" y="28" fill="#38BDF8" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 02 · SPX CASH SETTLEMENT ≠ SPY SHARE DELIVERY
          </text>
          <rect x="20" y="52" width="290" height="96" rx="8" fill="#1E293B" stroke="#38BDF8" />
          <text x="34" y="76" fill="#7DD3FC" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">SPX INDEX OPTIONS</text>
          <text x="34" y="100" fill="#F8FAFC" fontSize="10.5" fontFamily="var(--font-sans)">Cash-settled · European-style.</text>
          <text x="34" y="120" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">Check AM vs. PM settlement series.</text>

          <rect x="330" y="52" width="290" height="96" rx="8" fill="#1E293B" stroke="#F59E0B" />
          <text x="344" y="76" fill="#FCD34D" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">SPY ETF OPTIONS</text>
          <text x="344" y="100" fill="#F8FAFC" fontSize="10.5" fontFamily="var(--font-sans)">Share delivery · American-style.</text>
          <text x="344" y="120" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">Early assignment risk applies.</text>
        </svg>
      </figure>
    );
  }

  if (kind === 'wop-uncovered-bars') {
    const rows = [
      { label: 'Settlement 99', val: '+$250', w: 120, col: '#10B981' },
      { label: 'Settlement 102', val: '+$50', w: 40, col: '#34D399' },
      { label: 'Settlement 110', val: '-$750', w: 320, col: '#E11D48' },
    ];
    return (
      <figure className="wop-figure" data-wop-figure="uncovered-bars">
        <svg viewBox="0 0 640 175" className="wop-svg-card" role="img" aria-label="Uncovered Short Call Outcome Bars">
          <rect x="0" y="0" width="640" height="175" rx="12" fill="#F7F7F5" stroke="#D4D4D8" />
          <text x="20" y="28" fill="#18181B" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 03 · UNCOVERED SHORT CALL (STRIKE 100 · CREDIT 2.5)
          </text>
          {rows.map((r, i) => {
            const y = 52 + i * 36;
            return (
              <g key={r.label}>
                <text x="20" y={y + 15} fill="#3F3F46" fontSize="10.5" fontFamily="var(--font-mono)">{r.label}</text>
                <rect x="148" y={y + 2} width={r.w} height="18" rx="4" fill={r.col} />
                <text x={158 + r.w} y={y + 15} fill="#18181B" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">{r.val}</text>
              </g>
            );
          })}
        </svg>
      </figure>
    );
  }

  if (kind === 'wop-spread-compare') {
    return (
      <figure className="wop-figure" data-wop-figure="spread-compare">
        <svg viewBox="0 0 640 175" className="wop-svg-card" role="img" aria-label="Uncovered vs Defined Spread">
          <rect x="0" y="0" width="640" height="175" rx="12" fill="#18181B" />
          <text x="20" y="28" fill="#F4F4F5" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 05 · UNCOVERED CALL VS. 100/105 CALL CREDIT SPREAD
          </text>
          <rect x="20" y="52" width="290" height="96" rx="8" fill="#27272A" stroke="#F43F5E" />
          <text x="34" y="76" fill="#FDA4AF" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">UNCOVERED CALL</text>
          <text x="34" y="100" fill="#F4F4F5" fontSize="10.5" fontFamily="var(--font-sans)">Max Gain: $250 · Max Loss: Unbounded.</text>

          <rect x="330" y="52" width="290" height="96" rx="8" fill="#27272A" stroke="#10B981" />
          <text x="344" y="76" fill="#6EE7B7" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">100/105 CREDIT SPREAD</text>
          <text x="344" y="100" fill="#F4F4F5" fontSize="10.5" fontFamily="var(--font-sans)">Max Gain: $120 · Max Loss: $380.</text>
        </svg>
      </figure>
    );
  }

  if (kind === 'wop-payoff-calc') {
    const res = evaluateWeeklyOptions({ shortStrike, longStrike, netCredit, settlementPrice, multiplier });
    return (
      <div className="wop-calc-card" data-wop-figure="payoff-calc">
        <div className="wop-calc-head">
          <Calculator size={16} aria-hidden="true" />
          <span>{t('SPX Weekly Credit Spread & Break-Even Calculator')}</span>
        </div>
        <div className="wop-calc-grid">
          <label className="wop-calc-field"><span>{t('Short Strike')}</span><input type="number" value={shortStrike} onChange={(e) => setShortStrike(Number(e.target.value) || 0)} /></label>
          <label className="wop-calc-field"><span>{t('Long Strike')}</span><input type="number" value={longStrike} onChange={(e) => setLongStrike(Number(e.target.value) || 0)} /></label>
          <label className="wop-calc-field"><span>{t('Net Credit')}</span><input type="number" step="0.1" value={netCredit} onChange={(e) => setNetCredit(Number(e.target.value) || 0.1)} /></label>
          <label className="wop-calc-field"><span>{t('Settlement Price')}</span><input type="number" step="0.5" value={settlementPrice} onChange={(e) => setSettlementPrice(Number(e.target.value) || 0)} /></label>
          <label className="wop-calc-field"><span>{t('Multiplier ($)')}</span><input type="number" value={multiplier} onChange={(e) => setMultiplier(Number(e.target.value) || 100)} /></label>
        </div>
        <div className="wop-calc-results">
          <div><span>{t('Max Gain / Max Loss')}</span><strong>{`+$${res.maxGainUsd.toFixed(0)} / -$${res.maxLossUsd.toFixed(0)}`}</strong></div>
          <div><span>{t('Spread Break-Even')}</span><strong>{res.spreadBreakEven.toFixed(2)}</strong></div>
          <div><span>{t('Payoff at Settlement')}</span><strong>{`Spread: $${res.spreadPayoffUsd.toFixed(0)} · Naked: $${res.uncoveredPayoffUsd.toFixed(0)}`}</strong></div>
        </div>
      </div>
    );
  }

  if (kind === 'wop-breakeven-card') {
    return (
      <figure className="wop-figure" data-wop-figure="breakeven-card">
        <svg viewBox="0 0 640 170" className="wop-svg-card" role="img" aria-label="Break-Even Threshold">
          <rect x="0" y="0" width="640" height="170" rx="12" fill="#FAF3E8" stroke="#D6D3CD" />
          <text x="20" y="28" fill="#1C1917" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 07 · TERMINAL BREAK-EVEN &amp; COST EROSION
          </text>
          <text x="20" y="64" fill="#1C1917" fontSize="11" fontFamily="var(--font-sans)">
            Uncovered Call (100, +2.5) Break-Even: 102.50 · 100/105 Spread (+1.2) Break-Even: 101.20
          </text>
          <text x="20" y="96" fill="#57534E" fontSize="10.5" fontFamily="var(--font-sans)">
            A close just inside break-even can still lose net money once commissions and spreads apply.
          </text>
          <text x="20" y="132" fill="#0F766E" fontSize="10" fontFamily="var(--font-mono)">
            Always pair payoff diagrams with broker margin rules and contract specifications.
          </text>
        </svg>
      </figure>
    );
  }

  return (
    <div className="wop-checklist-card" data-wop-figure="checklist">
      <div className="wop-calc-head">
        <CheckSquare size={16} aria-hidden="true" />
        <span>{t('Pre-Execution Weekly Options Checklist')}</span>
      </div>
      <ul className="wop-checklist-list">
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
