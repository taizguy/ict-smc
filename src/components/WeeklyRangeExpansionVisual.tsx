import React, { useState } from 'react';
import { Calculator, CheckSquare } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateWeeklyRange } from '../utils/weeklyRangeExpansionMath';
import { WeeklyRangeExpansionScene } from './WeeklyRangeExpansionScene';

export type WeeklyRangeExpansionVisualKind =
  | 'wre-2x2-matrix'
  | 'wre-interactive-scene'
  | 'wre-tuesday-scenario'
  | 'wre-timezone-bridge'
  | 'wre-range-calc'
  | 'wre-cutoff-audit'
  | 'wre-overnight-risk'
  | 'wre-checklist';

const CHECKLIST = [
  'Record higher-timeframe range and weekly Draw on Liquidity before Monday',
  'Treat Tuesday High/Low as a conditional scenario with explicit invalidation',
  'Log exact instrument, date, and America/New_York timezone for every session',
  'Plan partial exits, order expiry, and Thursday/Friday cutoff beforehand',
  'Apply time-based exit rules equally to losers and winners',
  'Skip Seek-and-Destroy weeks ahead of major FOMC/NFP catalysts',
];

export const WeeklyRangeExpansionVisual: React.FC<{
  kind: WeeklyRangeExpansionVisualKind;
  staticOnly?: boolean;
}> = ({ kind, staticOnly = false }) => {
  const { t } = useTranslation();
  const [earlyWeekLow, setEarlyWeekLow] = useState(1.08);
  const [earlyWeekHigh, setEarlyWeekHigh] = useState(1.09);
  const [entryPrice, setEntryPrice] = useState(1.083);
  const [stopPrice, setStopPrice] = useState(1.079);
  const [targetPrice, setTargetPrice] = useState(1.095);
  const [checked, setChecked] = useState<boolean[]>([true, true, false, false, false, false]);

  if (kind === 'wre-interactive-scene') {
    return <WeeklyRangeExpansionScene staticOnly={staticOnly} />;
  }

  if (kind === 'wre-2x2-matrix') {
    const quads = [
      { title: '01 · CLASSIC EXPANSION', desc: 'Mon range → Tue sweep → Thu target', color: '#10B981' },
      { title: '02 · MIDWEEK REVERSAL', desc: 'Mon–Wed run → Wed/Thu MSS turn', color: '#38BDF8' },
      { title: '03 · CONSOLIDATION', desc: 'Inside days → Wait for breakout', color: '#F59E0B' },
      { title: '04 · SEEK & DESTROY', desc: 'Two-sided wicks → No-trade filter', color: '#F43F5E' },
    ];
    return (
      <figure className="wre-figure" data-wre-figure="2x2-matrix">
        <svg viewBox="0 0 640 210" className="wre-svg-card" role="img" aria-label="2x2 Weekly Path Matrix">
          <rect x="0" y="0" width="640" height="210" rx="12" fill="#121619" />
          <text x="20" y="28" fill="#86EFAC" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 01 · 2×2 WEEKLY RANGE EXPANSION &amp; REVERSAL MATRIX
          </text>
          {quads.map((q, i) => {
            const col = i % 2;
            const row = Math.floor(i / 2);
            const x = 20 + col * 306;
            const y = 48 + row * 74;
            return (
              <g key={q.title}>
                <rect x={x} y={y} width="294" height="62" rx="8" fill="#1E293B" stroke={q.color} />
                <text x={x + 14} y={y + 24} fill={q.color} fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">{q.title}</text>
                <text x={x + 14} y={y + 44} fill="#E2E8F0" fontSize="10.5" fontFamily="var(--font-sans)">{q.desc}</text>
              </g>
            );
          })}
        </svg>
      </figure>
    );
  }

  if (kind === 'wre-range-calc') {
    const res = evaluateWeeklyRange({ earlyWeekLow, earlyWeekHigh, entryPrice, stopPrice, targetPrice });
    return (
      <div className="wre-calc-card" data-wre-figure="range-calc">
        <div className="wre-calc-head">
          <Calculator size={16} aria-hidden="true" />
          <span>{t('Weekly Range Projection & R-Multiple Calculator')}</span>
        </div>
        <div className="wre-calc-grid">
          <label className="wre-calc-field">
            <span>{t('Early-Week Low')}</span>
            <input type="number" step="0.001" value={earlyWeekLow} onChange={(e) => setEarlyWeekLow(Number(e.target.value) || 0)} />
          </label>
          <label className="wre-calc-field">
            <span>{t('Early-Week High')}</span>
            <input type="number" step="0.001" value={earlyWeekHigh} onChange={(e) => setEarlyWeekHigh(Number(e.target.value) || 0)} />
          </label>
          <label className="wre-calc-field">
            <span>{t('Entry Price')}</span>
            <input type="number" step="0.001" value={entryPrice} onChange={(e) => setEntryPrice(Number(e.target.value) || 0)} />
          </label>
          <label className="wre-calc-field">
            <span>{t('Stop Price')}</span>
            <input type="number" step="0.001" value={stopPrice} onChange={(e) => setStopPrice(Number(e.target.value) || 0)} />
          </label>
          <label className="wre-calc-field">
            <span>{t('Target Price')}</span>
            <input type="number" step="0.001" value={targetPrice} onChange={(e) => setTargetPrice(Number(e.target.value) || 0)} />
          </label>
        </div>
        <div className="wre-calc-results">
          <div>
            <span>{t('Weekly Midpoint')}</span>
            <strong>{res.midpoint.toFixed(4)}</strong>
          </div>
          <div>
            <span>{t('Risk / Reward (R)')}</span>
            <strong>{`${res.rMultiple.toFixed(2)}R`}</strong>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'wre-tuesday-scenario') {
    return (
      <figure className="wre-figure" data-wre-figure="tuesday-scenario">
        <svg viewBox="0 0 640 190" className="wre-svg-card" role="img" aria-label="Tuesday Scenario vs Confirmed Extreme">
          <rect x="0" y="0" width="640" height="190" rx="12" fill="#121619" />
          <text x="20" y="28" fill="#86EFAC" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 03 · TUESDAY SCENARIO VS. CONFIRMED WEEKLY EXTREME
          </text>
          <rect x="20" y="50" width="290" height="114" rx="8" fill="#1E293B" stroke="#38BDF8" />
          <text x="34" y="74" fill="#7DD3FC" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">OBSERVABLE ON TUESDAY</text>
          <text x="34" y="98" fill="#F8FAFC" fontSize="10.5" fontFamily="var(--font-sans)">Sweep of Monday low + LTF MSS.</text>
          <text x="34" y="118" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">Remains a scenario until week ends.</text>

          <rect x="330" y="50" width="290" height="114" rx="8" fill="#1E293B" stroke="#FB7185" />
          <text x="344" y="74" fill="#FDA4AF" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">CONTRADICTION RULE</text>
          <text x="344" y="98" fill="#F8FAFC" fontSize="10.5" fontFamily="var(--font-sans)">Close below Tuesday pivot cancels</text>
          <text x="344" y="118" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">bullish expansion—do not relabel.</text>
        </svg>
      </figure>
    );
  }

  if (kind === 'wre-timezone-bridge') {
    return (
      <figure className="wre-figure" data-wre-figure="timezone-bridge">
        <svg viewBox="0 0 640 180" className="wre-svg-card" role="img" aria-label="Timezone Clock Bridge">
          <rect x="0" y="0" width="640" height="180" rx="12" fill="#F8FAFC" stroke="#CBD5E1" />
          <text x="20" y="28" fill="#0F172A" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 04 · DATE-AWARE MULTI-SESSION TIMEZONE DISCIPLINE
          </text>
          <rect x="20" y="52" width="280" height="96" rx="8" fill="#FFFFFF" stroke="#0284C7" />
          <text x="34" y="78" fill="#0284C7" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">LONDON LOCAL CLOCK</text>
          <text x="34" y="102" fill="#334155" fontSize="10.5" fontFamily="var(--font-sans)">09:00 BST ≠ 09:00 NY ET</text>
          <text x="34" y="122" fill="#64748B" fontSize="10" fontFamily="var(--font-sans)">DST shifts vary by region</text>

          <rect x="340" y="52" width="280" height="96" rx="8" fill="#FFFFFF" stroke="#10B981" />
          <text x="354" y="78" fill="#047857" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">AMERICA/NEW_YORK (ET)</text>
          <text x="354" y="102" fill="#334155" fontSize="10.5" fontFamily="var(--font-sans)">Standard reference for all sessions</text>
          <text x="354" y="122" fill="#64748B" fontSize="10" fontFamily="var(--font-sans)">Freeze anchor before outcome</text>
        </svg>
      </figure>
    );
  }

  if (kind === 'wre-cutoff-audit') {
    return (
      <figure className="wre-figure" data-wre-figure="cutoff-audit">
        <svg viewBox="0 0 640 185" className="wre-svg-card" role="img" aria-label="Thursday Cutoff Audit">
          <rect x="0" y="0" width="640" height="185" rx="12" fill="#121619" />
          <text x="20" y="28" fill="#86EFAC" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 06 · THURSDAY / FRIDAY CUTOFF &amp; COST AUDIT
          </text>
          <text x="20" y="58" fill="#E2E8F0" fontSize="11" fontFamily="var(--font-sans)">
            1. Closed Targets   2. Stopped Positions   3. Unfilled Orders   4. Open at Cutoff
          </text>
          <rect x="20" y="80" width="600" height="74" rx="8" fill="#1E293B" stroke="#334155" />
          <text x="36" y="108" fill="#F8FAFC" fontSize="10.5" fontFamily="var(--font-sans)">
            Apply the exact same time-based exit cutoff to losing and flat setups as to winners.
          </text>
          <text x="36" y="130" fill="#94A3B8" fontSize="10" fontFamily="var(--font-mono)">
            Deduct overnight swap/rollover, commissions, and gap slippage before net R.
          </text>
        </svg>
      </figure>
    );
  }

  if (kind === 'wre-overnight-risk') {
    return (
      <figure className="wre-figure" data-wre-figure="overnight-risk">
        <svg viewBox="0 0 640 175" className="wre-svg-card" role="img" aria-label="Overnight Gap & Financing Risk">
          <rect x="0" y="0" width="640" height="175" rx="12" fill="#0F172A" />
          <text x="20" y="28" fill="#FCD34D" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 07 · OVERNIGHT EXPOSURE &amp; WIDE TARGET REALITY
          </text>
          <text x="20" y="64" fill="#E2E8F0" fontSize="11" fontFamily="var(--font-sans)">
            Wide weekly objectives (50–100+ pips) carry multi-session overnight gap and swap risk.
          </text>
          <text x="20" y="94" fill="#94A3B8" fontSize="10.5" fontFamily="var(--font-sans)">
            A stop-loss order cannot guarantee a fill at the exact stop price across an illiquid gap.
          </text>
          <text x="20" y="132" fill="#FDA4AF" fontSize="10" fontFamily="var(--font-mono)">
            SIZE FOR GAP RISK: Never size a weekly hold as tightly as a 15-minute intraday scalp.
          </text>
        </svg>
      </figure>
    );
  }

  return (
    <div className="wre-checklist-card" data-wre-figure="checklist">
      <div className="wre-calc-head">
        <CheckSquare size={16} aria-hidden="true" />
        <span>{t('Pre-Execution Weekly Range Checklist')}</span>
      </div>
      <ul className="wre-checklist-list">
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
