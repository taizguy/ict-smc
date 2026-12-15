import React, { useState } from 'react';
import { Calculator, CheckSquare } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateIntradayScalp } from '../utils/intradayScalpingMath';
import { IntradayScalpingScene } from './IntradayScalpingScene';

export type IntradayScalpingVisualKind =
  | 'isc-workbook-card'
  | 'isc-interactive-scene'
  | 'isc-budget-calc'
  | 'isc-partial-vs-stop'
  | 'isc-session-ribbon'
  | 'isc-adr-gauge'
  | 'isc-news-gate'
  | 'isc-checklist';

const CHECKLIST = [
  'Separate intraday scalp rules from session-day ADR targets',
  'Divide single-idea risk budget across split entry orders',
  'Anchor Asian Range to exact America/New_York hours',
  'Confirm London Judas reversal with MSS before entering',
  'Check 5-day ADR consumption before expecting NY continuation',
  'Stand aside 15–30 minutes around CPI, NFP, and FOMC releases',
];

export const IntradayScalpingVisual: React.FC<{
  kind: IntradayScalpingVisualKind;
  staticOnly?: boolean;
}> = ({ kind, staticOnly = false }) => {
  const { t } = useTranslation();
  const [totalBudgetUsd, setTotalBudgetUsd] = useState(90);
  const [splitOrders, setSplitOrders] = useState(3);
  const [stopDistanceTicks, setStopDistanceTicks] = useState(20);
  const [tickValueUsd, setTickValueUsd] = useState(0.5);
  const [adrTotalPoints, setAdrTotalPoints] = useState(200);
  const [adrUsedPoints, setAdrUsedPoints] = useState(110);
  const [checked, setChecked] = useState<boolean[]>([true, true, false, false, false, false]);

  if (kind === 'isc-interactive-scene') {
    return <IntradayScalpingScene staticOnly={staticOnly} />;
  }

  if (kind === 'isc-workbook-card') {
    return (
      <figure className="isc-figure" data-isc-figure="workbook-card">
        <svg viewBox="0 0 640 220" className="isc-svg-card" role="img" aria-label="Intraday Scalping vs Session Day">
          <rect x="0" y="0" width="640" height="220" rx="12" fill="#F8FAFC" stroke="#CBD5E1" />
          <text x="20" y="28" fill="#0F172A" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 01 · WORKBOOK: SCALPING HORIZON VS. SESSION-DAY HORIZON
          </text>
          <rect x="20" y="52" width="290" height="122" rx="8" fill="#FFFFFF" stroke="#10B981" />
          <text x="34" y="76" fill="#047857" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">01 · INTRADAY SCALPING</text>
          <text x="34" y="102" fill="#0F172A" fontSize="11" fontFamily="var(--font-sans)">15–20 pip rotation (FX example)</text>
          <text x="34" y="122" fill="#475569" fontSize="10" fontFamily="var(--font-sans)">Split 90-unit budget (30 × 3 orders)</text>
          <text x="34" y="142" fill="#475569" fontSize="10" fontFamily="var(--font-sans)">OTE / FVG / OB kept separate</text>

          <rect x="330" y="52" width="290" height="122" rx="8" fill="#FFFFFF" stroke="#0284C7" />
          <text x="344" y="76" fill="#0369A1" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">02 · SESSION-DAY MODEL</text>
          <text x="344" y="102" fill="#0F172A" fontSize="11" fontFamily="var(--font-sans)">Asia Range → London Judas → NY</text>
          <text x="344" y="122" fill="#475569" fontSize="10" fontFamily="var(--font-sans)">Anchored to America/New_York clock</text>
          <text x="344" y="142" fill="#475569" fontSize="10" fontFamily="var(--font-sans)">ADR is a mean, never a hard cap</text>

          <text x="20" y="200" fill="#334155" fontSize="10" fontFamily="var(--font-mono)">
            MUST: Never mix scalp stops with session-day targets on the same position.
          </text>
        </svg>
      </figure>
    );
  }

  if (kind === 'isc-budget-calc') {
    const res = evaluateIntradayScalp({
      totalBudgetUsd,
      splitOrders,
      stopDistanceTicks,
      tickValueUsd,
      adrTotalPoints,
      adrUsedPoints,
    });
    return (
      <div className="isc-calc-card" data-isc-figure="budget-calc">
        <div className="isc-calc-head">
          <Calculator size={16} aria-hidden="true" />
          <span>{t('Intraday Scalp Risk & ADR Budget Calculator')}</span>
        </div>
        <div className="isc-calc-grid">
          <label className="isc-calc-field">
            <span>{t('Total Idea Budget ($)')}</span>
            <input type="number" value={totalBudgetUsd} onChange={(e) => setTotalBudgetUsd(Number(e.target.value) || 0)} />
          </label>
          <label className="isc-calc-field">
            <span>{t('Split Orders')}</span>
            <input type="number" min={1} max={10} value={splitOrders} onChange={(e) => setSplitOrders(Number(e.target.value) || 1)} />
          </label>
          <label className="isc-calc-field">
            <span>{t('Stop Distance (Ticks)')}</span>
            <input type="number" min={1} value={stopDistanceTicks} onChange={(e) => setStopDistanceTicks(Number(e.target.value) || 1)} />
          </label>
          <label className="isc-calc-field">
            <span>{t('Tick Value ($)')}</span>
            <input type="number" step="0.25" value={tickValueUsd} onChange={(e) => setTickValueUsd(Number(e.target.value) || 0.25)} />
          </label>
          <label className="isc-calc-field">
            <span>{t('5-Day ADR (Pts)')}</span>
            <input type="number" min={1} value={adrTotalPoints} onChange={(e) => setAdrTotalPoints(Number(e.target.value) || 1)} />
          </label>
          <label className="isc-calc-field">
            <span>{t('ADR Used (Pts)')}</span>
            <input type="number" min={0} value={adrUsedPoints} onChange={(e) => setAdrUsedPoints(Number(e.target.value) || 0)} />
          </label>
        </div>
        <div className="isc-calc-results">
          <div>
            <span>{t('Per-Order Risk')}</span>
            <strong>{`$${res.perOrderRiskUsd.toFixed(2)}`}</strong>
          </div>
          <div>
            <span>{t('Max Contracts / Order')}</span>
            <strong>{`${res.maxContractsPerOrder}`}</strong>
          </div>
          <div>
            <span>{t('ADR Used')}</span>
            <strong>{`${res.adrUsedPct.toFixed(1)}% (${res.adrRemainingPoints.toFixed(0)} pts left)`}</strong>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'isc-partial-vs-stop') {
    return (
      <figure className="isc-figure" data-isc-figure="partial-vs-stop">
        <svg viewBox="0 0 640 205" className="isc-svg-card" role="img" aria-label="Partial Exit vs Stop Modification">
          <rect x="0" y="0" width="640" height="205" rx="12" fill="#0F172A" />
          <text x="20" y="28" fill="#34D399" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 04 · PARTIAL EXIT VS. STOP MODIFICATION
          </text>
          <rect x="20" y="54" width="290" height="122" rx="8" fill="#1E293B" stroke="#10B981" />
          <text x="34" y="78" fill="#6EE7B7" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">PARTIAL EXIT</text>
          <text x="34" y="104" fill="#F8FAFC" fontSize="11" fontFamily="var(--font-sans)">Realizes PnL on closed size only.</text>
          <text x="34" y="124" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">Remaining units stay open to market.</text>

          <rect x="330" y="54" width="290" height="122" rx="8" fill="#1E293B" stroke="#38BDF8" />
          <text x="344" y="78" fill="#7DD3FC" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">STOP MODIFICATION</text>
          <text x="344" y="104" fill="#F8FAFC" fontSize="11" fontFamily="var(--font-sans)">Changes open exposure only.</text>
          <text x="344" y="124" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">Realizes zero PnL until triggered.</text>
        </svg>
      </figure>
    );
  }

  if (kind === 'isc-session-ribbon') {
    const sessions = [
      { name: 'ASIAN RANGE', time: '20:00–00:00 ET', note: 'Consolidation frame', color: '#64748B' },
      { name: 'LONDON KZ', time: '02:00–05:00 ET', note: 'Judas / sweep test', color: '#F59E0B' },
      { name: 'NY AM KZ', time: '07:00–10:00 ET', note: 'Continuation / reversal', color: '#10B981' },
    ];
    return (
      <figure className="isc-figure" data-isc-figure="session-ribbon">
        <svg viewBox="0 0 640 205" className="isc-svg-card" role="img" aria-label="NY Time Session Ribbon">
          <rect x="0" y="0" width="640" height="205" rx="12" fill="#F8FAFC" stroke="#CBD5E1" />
          <text x="20" y="28" fill="#0F172A" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 05 · 24-HOUR AMERICA/NEW_YORK SESSION RIBBON
          </text>
          {sessions.map((s, i) => {
            const x = 20 + i * 204;
            return (
              <g key={s.name}>
                <rect x={x} y="54" width="192" height="118" rx="8" fill="#FFFFFF" stroke={s.color} strokeWidth="1.5" />
                <text x={x + 14} y="80" fill={s.color} fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">{s.time}</text>
                <text x={x + 14} y="106" fill="#0F172A" fontSize="12" fontWeight="700" fontFamily="var(--font-sans)">{s.name}</text>
                <text x={x + 14} y="130" fill="#475569" fontSize="10.5" fontFamily="var(--font-sans)">{s.note}</text>
              </g>
            );
          })}
        </svg>
      </figure>
    );
  }

  if (kind === 'isc-adr-gauge') {
    return (
      <figure className="isc-figure" data-isc-figure="adr-gauge">
        <svg viewBox="0 0 640 190" className="isc-svg-card" role="img" aria-label="ADR Fuel Gauge">
          <rect x="0" y="0" width="640" height="190" rx="12" fill="#0F172A" />
          <text x="20" y="28" fill="#FCD34D" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 06 · ADR FUEL GAUGE (SAMPLE MEAN ≠ HARD CEILING)
          </text>
          <rect x="20" y="64" width="600" height="28" rx="14" fill="#1E293B" stroke="#334155" />
          <rect x="20" y="64" width="510" height="28" rx="14" fill="#F59E0B" />
          <text x="538" y="83" fill="#FEF3C7" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">85% ADR</text>
          <text x="20" y="124" fill="#E2E8F0" fontSize="11" fontFamily="var(--font-sans)">
            High ADR consumption shrinks remaining intraday reward-to-risk.
          </text>
          <text x="20" y="146" fill="#94A3B8" fontSize="10" fontFamily="var(--font-mono)">
            Note: Strong trend or news sessions can exceed 100% of historical ADR.
          </text>
        </svg>
      </figure>
    );
  }

  if (kind === 'isc-news-gate') {
    return (
      <figure className="isc-figure" data-isc-figure="news-gate">
        <svg viewBox="0 0 640 195" className="isc-svg-card" role="img" aria-label="High-Impact News Gate">
          <rect x="0" y="0" width="640" height="195" rx="12" fill="#111827" />
          <text x="20" y="28" fill="#FDA4AF" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 07 · HIGH-IMPACT NEWS EXECUTION GATE
          </text>
          <rect x="20" y="54" width="290" height="114" rx="8" fill="#1F2937" stroke="#F43F5E" />
          <text x="34" y="78" fill="#FDA4AF" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">AVOID RELEASE SECOND</text>
          <text x="34" y="102" fill="#F8FAFC" fontSize="10.5" fontFamily="var(--font-sans)">Spreads widen &amp; fills slip past stops.</text>
          <text x="34" y="122" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">Sitting out is a valid, disciplined choice.</text>

          <rect x="330" y="54" width="290" height="114" rx="8" fill="#1E293B" stroke="#10B981" />
          <text x="344" y="78" fill="#6EE7B7" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">POST-NEWS STUDY</text>
          <text x="344" y="102" fill="#F8FAFC" fontSize="10.5" fontFamily="var(--font-sans)">Declare expiry, order type &amp; slippage.</text>
          <text x="344" y="122" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">Log whipsaws and no-entry outcomes.</text>
        </svg>
      </figure>
    );
  }

  return (
    <div className="isc-checklist-card" data-isc-figure="checklist">
      <div className="isc-calc-head">
        <CheckSquare size={16} aria-hidden="true" />
        <span>{t('Pre-Session Scalping Checklist')}</span>
      </div>
      <ul className="isc-checklist-list">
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
