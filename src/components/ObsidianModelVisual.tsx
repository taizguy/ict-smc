import React, { useState } from 'react';
import { Calculator, CheckSquare } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateObsidianRange } from '../utils/obsidianModelMath';
import { ObsidianModelScene } from './ObsidianModelScene';

export type ObsidianModelVisualKind =
  | 'obs-anchor-blueprint'
  | 'obs-interactive-scene'
  | 'obs-versioning-calc'
  | 'obs-invalidation-gate'
  | 'obs-scenario-tree'
  | 'obs-range-diff'
  | 'obs-outcome-matrix'
  | 'obs-checklist';

const CHECKLIST = [
  'Carry forward daily opposing wick/gap and 50% CE before 07:00 NY',
  'Freeze completed 07:00–09:00 NY pre-market range',
  'Write bearish/bullish scenario prior to post-09:30 protraction',
  'Timestamp every revised range version when a new extreme forms',
  'Log No Fill separately from Filled Failure in review journal',
  'Cancel model on consecutive candle-body closes beyond daily CE',
];

export const ObsidianModelVisual: React.FC<{
  kind: ObsidianModelVisualKind;
  staticOnly?: boolean;
}> = ({ kind, staticOnly = false }) => {
  const { t } = useTranslation();
  const [anchorLow, setAnchorLow] = useState(100);
  const [provisionalHigh, setProvisionalHigh] = useState(120);
  const [revisedHigh, setRevisedHigh] = useState(124);
  const [dailyCe, setDailyCe] = useState(124);
  const [returnLimit, setReturnLimit] = useState(121);
  const [checked, setChecked] = useState<boolean[]>([true, true, false, false, false, false]);

  if (kind === 'obs-interactive-scene') {
    return <ObsidianModelScene staticOnly={staticOnly} />;
  }

  if (kind === 'obs-anchor-blueprint') {
    return (
      <figure className="obs-figure" data-obs-figure="anchor-blueprint">
        <svg viewBox="0 0 640 220" className="obs-svg-card" role="img" aria-label="Obsidian 3-Anchor Blueprint">
          <rect x="0" y="0" width="640" height="220" rx="12" fill="#121619" />
          <text x="20" y="28" fill="#86EFAC" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 01 · OBSIDIAN CONDITIONAL STATE MACHINE (NEEDS FIRST → THEN)
          </text>
          <rect x="20" y="56" width="184" height="106" rx="8" fill="#1E293B" stroke="#334155" />
          <text x="34" y="78" fill="#86EFAC" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">
            01 · NEEDS FIRST
          </text>
          <text x="34" y="102" fill="#F8FAFC" fontSize="11.5" fontWeight="700" fontFamily="var(--font-sans)">
            Daily Reference + CE
          </text>
          <text x="34" y="122" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">
            Opposing wick / gap 120–128
          </text>
          <text x="34" y="138" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">
            50% CE = 124 invalidation
          </text>

          <rect x="228" y="56" width="184" height="106" rx="8" fill="#1E293B" stroke="#334155" />
          <text x="242" y="78" fill="#86EFAC" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">
            02 · THEN OBSERVE
          </text>
          <text x="242" y="102" fill="#F8FAFC" fontSize="11.5" fontWeight="700" fontFamily="var(--font-sans)">
            07–09 NY + Protraction
          </text>
          <text x="242" y="122" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">
            Pre-market 100–116 frozen
          </text>
          <text x="242" y="138" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">
            Timestamp post-09:30 highs
          </text>

          <rect x="436" y="56" width="184" height="106" rx="8" fill="#1E293B" stroke="#86EFAC" />
          <text x="450" y="78" fill="#86EFAC" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">
            03 · THEN RETURN
          </text>
          <text x="450" y="102" fill="#F8FAFC" fontSize="11.5" fontWeight="700" fontFamily="var(--font-sans)">
            Close Below Trigger
          </text>
          <text x="450" y="122" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">
            Return to 121 limit
          </text>
          <text x="450" y="138" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">
            Target pre-market 116
          </text>

          <rect x="20" y="176" width="600" height="28" rx="6" fill="#2A1215" stroke="#FB7185" />
          <text x="34" y="194" fill="#FDA4AF" fontSize="10" fontFamily="var(--font-mono)">
            MISCONCEPTION BANNER: A rise into 120–128 alone is NOT proof of bearish control.
          </text>
        </svg>
      </figure>
    );
  }

  if (kind === 'obs-versioning-calc') {
    const res = evaluateObsidianRange({ anchorLow, provisionalHigh, revisedHigh, dailyCe, returnLimit });
    return (
      <div className="obs-calc-card" data-obs-figure="versioning-calc">
        <div className="obs-calc-head">
          <Calculator size={16} aria-hidden="true" />
          <span>{t('Obsidian Range-Version & Midpoint Evaluator')}</span>
        </div>
        <div className="obs-calc-grid">
          <label className="obs-calc-field">
            <span>{t('Anchor Low')}</span>
            <input type="number" value={anchorLow} onChange={(e) => setAnchorLow(Number(e.target.value) || 0)} />
          </label>
          <label className="obs-calc-field">
            <span>{t('Provisional High (09:40)')}</span>
            <input type="number" value={provisionalHigh} onChange={(e) => setProvisionalHigh(Number(e.target.value) || 0)} />
          </label>
          <label className="obs-calc-field">
            <span>{t('Revised High (09:50)')}</span>
            <input type="number" value={revisedHigh} onChange={(e) => setRevisedHigh(Number(e.target.value) || 0)} />
          </label>
          <label className="obs-calc-field">
            <span>{t('Daily CE Invalidation')}</span>
            <input type="number" value={dailyCe} onChange={(e) => setDailyCe(Number(e.target.value) || 0)} />
          </label>
          <label className="obs-calc-field">
            <span>{t('Return Limit')}</span>
            <input type="number" value={returnLimit} onChange={(e) => setReturnLimit(Number(e.target.value) || 0)} />
          </label>
        </div>
        <div className="obs-calc-results">
          <div>
            <span>{t('V1 Midpoint (09:40)')}</span>
            <strong>{`${res.v1Midpoint.toFixed(2)} (W: ${res.v1Width.toFixed(1)})`}</strong>
          </div>
          <div>
            <span>{t('V2 Midpoint (09:50)')}</span>
            <strong>{`${res.v2Midpoint.toFixed(2)} (W: ${res.v2Width.toFixed(1)})`}</strong>
          </div>
          <div>
            <span>{t('Midpoint Shift')}</span>
            <strong>{`${res.midpointShift >= 0 ? '+' : ''}${res.midpointShift.toFixed(2)} pts`}</strong>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'obs-invalidation-gate') {
    return (
      <figure className="obs-figure" data-obs-figure="invalidation-gate">
        <svg viewBox="0 0 640 205" className="obs-svg-card" role="img" aria-label="Obsidian Rejection vs Continued Closes">
          <rect x="0" y="0" width="640" height="205" rx="12" fill="#09090B" />
          <text x="20" y="28" fill="#FAFAFA" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 04 · REJECTION BELOW 120 VS. CONTINUED CLOSES ABOVE 124
          </text>
          <rect x="20" y="54" width="290" height="126" rx="8" fill="#18181B" stroke="#22C55E" />
          <text x="34" y="76" fill="#4ADE80" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">
            VALID REJECTION PATH
          </text>
          <text x="34" y="102" fill="#E4E4E7" fontSize="10.5" fontFamily="var(--font-sans)">
            Wick probes 124 CE; body closes &lt; 120.
          </text>
          <text x="34" y="122" fill="#A1A1AA" fontSize="10" fontFamily="var(--font-sans)">
            Wait for conditional return to 121.
          </text>

          <rect x="330" y="54" width="290" height="126" rx="8" fill="#18181B" stroke="#F43F5E" />
          <text x="344" y="76" fill="#FDA4AF" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">
            CANCELLED / INVALIDATED
          </text>
          <text x="344" y="102" fill="#E4E4E7" fontSize="10.5" fontFamily="var(--font-sans)">
            Consecutive candle bodies close &gt; 124.
          </text>
          <text x="344" y="122" fill="#A1A1AA" fontSize="10" fontFamily="var(--font-sans)">
            Conflicts with bearish bias; stand down.
          </text>
        </svg>
      </figure>
    );
  }

  if (kind === 'obs-scenario-tree') {
    return (
      <figure className="obs-figure" data-obs-figure="scenario-tree">
        <svg viewBox="0 0 640 205" className="obs-svg-card" role="img" aria-label="Three Pre-Declared References">
          <rect x="0" y="0" width="640" height="205" rx="12" fill="#121619" />
          <text x="20" y="28" fill="#93C5FD" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 05 · THREE PRE-DECLARED REFERENCES BEFORE PROTRACTION
          </text>
          <rect x="20" y="56" width="186" height="118" rx="8" fill="#1E293B" stroke="#3B82F6" />
          <text x="34" y="80" fill="#93C5FD" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">1. DAILY AREA</text>
          <text x="34" y="104" fill="#F8FAFC" fontSize="11" fontFamily="var(--font-sans)">120–128 Bearish Zone</text>
          <text x="34" y="124" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">50% CE = 124</text>

          <rect x="227" y="56" width="186" height="118" rx="8" fill="#1E293B" stroke="#3B82F6" />
          <text x="241" y="80" fill="#93C5FD" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">2. PRE-MARKET</text>
          <text x="241" y="104" fill="#F8FAFC" fontSize="11" fontFamily="var(--font-sans)">100–116 Interval</text>
          <text x="241" y="124" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">Completed 07–09 NY</text>

          <rect x="434" y="56" width="186" height="118" rx="8" fill="#1E293B" stroke="#3B82F6" />
          <text x="448" y="80" fill="#93C5FD" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">3. DESTINATION</text>
          <text x="448" y="104" fill="#F8FAFC" fontSize="11" fontFamily="var(--font-sans)">Return Toward 116</text>
          <text x="448" y="124" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">After close &lt; 120</text>
        </svg>
      </figure>
    );
  }

  if (kind === 'obs-range-diff') {
    return (
      <figure className="obs-figure" data-obs-figure="range-diff">
        <svg viewBox="0 0 640 205" className="obs-svg-card" role="img" aria-label="V1 vs V2 Range Comparison">
          <rect x="0" y="0" width="640" height="205" rx="12" fill="#0F172A" />
          <text x="20" y="28" fill="#E2E8F0" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 06 · V1 (09:40) VS. V2 (09:50) ANCHOR COMPARISON
          </text>
          <rect x="30" y="64" width="270" height="106" rx="8" fill="#1E293B" stroke="#64748B" />
          <text x="46" y="88" fill="#94A3B8" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">V1 · 09:40 NY (100 → 120)</text>
          <text x="46" y="114" fill="#F8FAFC" fontSize="12" fontFamily="var(--font-mono)">Width: 20.0 · Midpoint: 110.0</text>
          <text x="46" y="140" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">Available before 124 traded</text>

          <rect x="340" y="64" width="270" height="106" rx="8" fill="#1E293B" stroke="#38BDF8" />
          <text x="356" y="88" fill="#38BDF8" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">V2 · 09:50 NY (100 → 124)</text>
          <text x="356" y="114" fill="#F8FAFC" fontSize="12" fontFamily="var(--font-mono)">Width: 24.0 · Midpoint: 112.0</text>
          <text x="356" y="140" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">Updated when 124 printed</text>
        </svg>
      </figure>
    );
  }

  if (kind === 'obs-outcome-matrix') {
    const outcomes = [
      { title: 'VALID FILL', desc: 'Tags 121, holds < 124, hits 116', color: '#22C55E' },
      { title: 'NO FILL', desc: 'Drops 120→116; misses 121 limit', color: '#F59E0B' },
      { title: 'FILLED FAILURE', desc: 'Tags 121, then closes > 124 stop', color: '#F43F5E' },
      { title: 'PRE-CANCELLED', desc: 'Closes > 124 before trigger', color: '#64748B' },
    ];
    return (
      <figure className="obs-figure" data-obs-figure="outcome-matrix">
        <svg viewBox="0 0 640 205" className="obs-svg-card" role="img" aria-label="Four Mutually Exclusive Outcomes">
          <rect x="0" y="0" width="640" height="205" rx="12" fill="#09090B" />
          <text x="20" y="28" fill="#FAFAFA" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 07 · FOUR MUTUALLY EXCLUSIVE AUDIT OUTCOMES
          </text>
          {outcomes.map((o, i) => {
            const col = i % 2;
            const row = Math.floor(i / 2);
            const x = 20 + col * 306;
            const y = 50 + row * 72;
            return (
              <g key={o.title}>
                <rect x={x} y={y} width="294" height="60" rx="8" fill="#18181B" stroke={o.color} />
                <text x={x + 14} y={y + 24} fill={o.color} fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">
                  {o.title}
                </text>
                <text x={x + 14} y={y + 44} fill="#E4E4E7" fontSize="10.5" fontFamily="var(--font-sans)">
                  {o.desc}
                </text>
              </g>
            );
          })}
        </svg>
      </figure>
    );
  }

  return (
    <div className="obs-checklist-card" data-obs-figure="checklist">
      <div className="obs-calc-head">
        <CheckSquare size={16} aria-hidden="true" />
        <span>{t('Pre-Execution Obsidian Checklist')}</span>
      </div>
      <ul className="obs-checklist-list">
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
