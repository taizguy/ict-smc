import React, { useState } from 'react';
import { Calculator, CheckSquare } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateEnigmaProjection } from '../utils/enigmaReaperMath';
import { EnigmaReaperScene } from './EnigmaReaperScene';

export type EnigmaReaperVisualKind =
  | 'err-geometry-gate'
  | 'err-variant-matrix'
  | 'err-interactive-scene'
  | 'err-enigma-calc'
  | 'err-reaper-trap'
  | 'err-hierarchy-stars'
  | 'err-reflection-timeline'
  | 'err-checklist';

const CHECKLIST_ITEMS = [
  'Verify ordinary 3-candle geometry (no outer-wick overlap)',
  'Declare higher-timeframe Draw on Liquidity before session open',
  'Freeze wick vs. body-price endpoint rule prior to entry',
  'Confirm Reaper IFVG sits inside a Breaker liquidity sweep',
  'Log chronological first gap separately from displacement gap',
  'Define 50% CE body-close invalidation before placing orders',
];

export const EnigmaReaperVisual: React.FC<{
  kind: EnigmaReaperVisualKind;
  staticOnly?: boolean;
}> = ({ kind, staticOnly = false }) => {
  const { t } = useTranslation();
  const [anchorLow, setAnchorLow] = useState(100);
  const [wickHigh, setWickHigh] = useState(108);
  const [bodyHigh, setBodyHigh] = useState(107.75);
  const [multiple, setMultiple] = useState(1.25);
  const [tickSize, setTickSize] = useState(0.25);
  const [checked, setChecked] = useState<boolean[]>([true, true, false, false, false, false]);

  if (kind === 'err-interactive-scene') {
    return <EnigmaReaperScene staticOnly={staticOnly} />;
  }

  if (kind === 'err-geometry-gate') {
    return (
      <figure className="err-figure" data-err-figure="geometry-gate">
        <svg viewBox="0 0 640 245" className="err-svg-card" role="img" aria-label="3-Candle FVG vs Volume Imbalance">
          <rect x="0" y="0" width="640" height="245" rx="12" fill="#0F172A" />
          <text x="20" y="28" fill="#22D3EE" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 01 · ORDINARY 3-CANDLE FVG VS. VOLUME IMBALANCE
          </text>
          <text x="20" y="45" fill="#94A3B8" fontSize="10.5" fontFamily="var(--font-sans)">
            Outer-wick separation defines an FVG; close-to-open body gap defines a Volume Imbalance.
          </text>

          {/* Left Card: Valid 3-Candle FVG */}
          <rect x="20" y="62" width="286" height="145" rx="8" fill="#1E293B" stroke="#22D3EE" strokeWidth="1" />
          <text x="34" y="82" fill="#67E8F9" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            VALID 3-CANDLE FVG (104–108)
          </text>
          <rect x="52" y="122" width="200" height="28" fill="#06B6D4" fillOpacity="0.18" stroke="#22D3EE" strokeDasharray="3 3" />
          <line x1="80" y1="150" x2="80" y2="190" stroke="#94A3B8" strokeWidth="1.5" />
          <rect x="72" y="156" width="16" height="26" rx="2" fill="#475569" />
          <line x1="145" y1="98" x2="145" y2="178" stroke="#22D3EE" strokeWidth="1.8" />
          <rect x="137" y="106" width="16" height="62" rx="2" fill="#06B6D4" />
          <line x1="210" y1="90" x2="210" y2="122" stroke="#94A3B8" strokeWidth="1.5" />
          <rect x="202" y="96" width="16" height="20" rx="2" fill="#475569" />
          <text x="256" y="140" fill="#67E8F9" fontSize="10" fontFamily="var(--font-mono)">
            CE 106
          </text>

          {/* Right Card: Volume Imbalance */}
          <rect x="334" y="62" width="286" height="145" rx="8" fill="#1E293B" stroke="#475569" strokeWidth="1" />
          <text x="348" y="82" fill="#F8FAFC" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            VOLUME IMBALANCE (WICK OVERLAP)
          </text>
          <rect x="366" y="128" width="210" height="14" fill="#F59E0B" fillOpacity="0.22" stroke="#F59E0B" strokeDasharray="3 3" />
          <line x1="425" y1="120" x2="425" y2="188" stroke="#94A3B8" strokeWidth="1.5" />
          <rect x="417" y="142" width="16" height="36" rx="2" fill="#475569" />
          <line x1="490" y1="92" x2="490" y2="152" stroke="#F59E0B" strokeWidth="1.8" />
          <rect x="482" y="98" width="16" height="30" rx="2" fill="#F59E0B" />
          <text x="582" y="139" textAnchor="end" fill="#FCD34D" fontSize="9.5" fontFamily="var(--font-mono)">
            0.25 gap
          </text>

          {/* Footer */}
          <text x="20" y="228" fill="#CBD5E1" fontSize="10.5" fontFamily="var(--font-sans)">
            Rule: Candle 1 High (104) &lt; Candle 3 Low (108) = FVG. Overlapping wicks = no 3-candle FVG.
          </text>
        </svg>
      </figure>
    );
  }

  if (kind === 'err-variant-matrix') {
    const cards = [
      { code: '01', title: 'ENIGMA FVG', line1: 'Measures anchor-to-target', line2: 'wick vs. body separation.' },
      { code: '02', title: 'REAPER IFVG', line1: 'Inversion nested inside', line2: 'a Breaker liquidity sweep.' },
      { code: '03', title: 'REFLECTION', line1: 'First chronological gap vs.', line2: 'first opposite imbalance.' },
    ];
    return (
      <figure className="err-figure" data-err-figure="variant-matrix">
        <svg viewBox="0 0 640 220" className="err-svg-card" role="img" aria-label="Enigma Reaper Reflection Comparison">
          <rect x="0" y="0" width="640" height="220" rx="12" fill="#F8FAFC" stroke="#CBD5E1" />
          <text x="20" y="28" fill="#0F172A" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 02 · THREE DISTINCT VARIANT QUESTIONS
          </text>
          <text x="20" y="45" fill="#475569" fontSize="10.5" fontFamily="var(--font-sans)">
            Never merge separate source examples into one invented checklist.
          </text>
          {cards.map((c, idx) => {
            const x = 20 + idx * 204;
            return (
              <g key={c.code}>
                <rect x={x} y="64" width="192" height="122" rx="8" fill="#FFFFFF" stroke="#94A3B8" />
                <text x={x + 14} y="88" fill="#0284C7" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">
                  {`${c.code} / 03`}
                </text>
                <text x={x + 14} y="110" fill="#0F172A" fontSize="12" fontWeight="700" fontFamily="var(--font-sans)">
                  {c.title}
                </text>
                <text x={x + 14} y="136" fill="#334155" fontSize="10.5" fontFamily="var(--font-sans)">
                  {c.line1}
                </text>
                <text x={x + 14} y="154" fill="#334155" fontSize="10.5" fontFamily="var(--font-sans)">
                  {c.line2}
                </text>
              </g>
            );
          })}
          <text x="20" y="206" fill="#475569" fontSize="10" fontFamily="var(--font-mono)">
            MUST: Validate ordinary FVG + HTF Draw on Liquidity before labeling any variant.
          </text>
        </svg>
      </figure>
    );
  }

  if (kind === 'err-enigma-calc') {
    const res = evaluateEnigmaProjection({ anchorLow, wickHigh, bodyHigh, multiple, tickSize });
    return (
      <div className="err-calc-card" data-err-figure="enigma-calc">
        <div className="err-calc-head">
          <Calculator size={16} aria-hidden="true" />
          <span>{t('Enigma Anchor & CE Projection Calculator')}</span>
        </div>
        <div className="err-calc-grid">
          <label className="err-calc-field">
            <span>{t('Anchor Low')}</span>
            <input type="number" step="0.25" value={anchorLow} onChange={(e) => setAnchorLow(Number(e.target.value) || 0)} />
          </label>
          <label className="err-calc-field">
            <span>{t('Wick High')}</span>
            <input type="number" step="0.25" value={wickHigh} onChange={(e) => setWickHigh(Number(e.target.value) || 0)} />
          </label>
          <label className="err-calc-field">
            <span>{t('Body High')}</span>
            <input type="number" step="0.25" value={bodyHigh} onChange={(e) => setBodyHigh(Number(e.target.value) || 0)} />
          </label>
          <label className="err-calc-field">
            <span>{t('Range Multiple')}</span>
            <input type="number" step="0.05" value={multiple} onChange={(e) => setMultiple(Number(e.target.value) || 1)} />
          </label>
          <label className="err-calc-field">
            <span>{t('Tick Size')}</span>
            <input type="number" step="0.05" value={tickSize} onChange={(e) => setTickSize(Number(e.target.value) || 0.25)} />
          </label>
        </div>
        <div className="err-calc-results">
          <div>
            <span>{t('50% CE Midpoint')}</span>
            <strong>{res.ceMidpoint.toFixed(2)}</strong>
          </div>
          <div>
            <span>{t('Wick Target')}</span>
            <strong>{`${res.wickTargetRaw.toFixed(4)} (${res.wickTargetRounded.toFixed(2)})`}</strong>
          </div>
          <div>
            <span>{t('Body Target')}</span>
            <strong>{`${res.bodyTargetRaw.toFixed(4)} (${res.bodyTargetRounded.toFixed(2)})`}</strong>
          </div>
          <div>
            <span>{t('Anchor Drift')}</span>
            <strong>{`${res.divergencePoints.toFixed(4)} pts`}</strong>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'err-reaper-trap') {
    return (
      <figure className="err-figure" data-err-figure="reaper-trap">
        <svg viewBox="0 0 640 230" className="err-svg-card" role="img" aria-label="Reaper IFVG Breaker Trap">
          <rect x="0" y="0" width="640" height="230" rx="12" fill="#111827" />
          <text x="20" y="28" fill="#F43F5E" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 04 · REAPER IFVG NESTED INSIDE A BREAKER SWEEP
          </text>
          <text x="20" y="45" fill="#94A3B8" fontSize="10.5" fontFamily="var(--font-sans)">
            A standalone failed inversion is not a Reaper; context requires the Breaker sweep leg.
          </text>
          <rect x="20" y="66" width="290" height="122" rx="8" fill="#1F2937" stroke="#F43F5E" />
          <text x="34" y="88" fill="#FDA4AF" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            UNQUALIFIED LABEL
          </text>
          <text x="34" y="114" fill="#E2E8F0" fontSize="10.5" fontFamily="var(--font-sans)">
            Random IFVG fails in mid-range chop.
          </text>
          <text x="34" y="134" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">
            No Breaker leg, no nested liquidity sweep.
          </text>
          <rect x="330" y="66" width="290" height="122" rx="8" fill="#0F172A" stroke="#22D3EE" />
          <text x="344" y="88" fill="#67E8F9" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            QUALIFIED REAPER CONTEXT
          </text>
          <text x="344" y="114" fill="#E2E8F0" fontSize="10.5" fontFamily="var(--font-sans)">
            IFVG sits inside a Breaker stop-hunt.
          </text>
          <text x="344" y="134" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">
            Wait for displacement before countering.
          </text>
          <text x="20" y="210" fill="#CBD5E1" fontSize="10" fontFamily="var(--font-mono)">
            AVOID: Blind limit orders on every IFVG flip without Breaker structure.
          </text>
        </svg>
      </figure>
    );
  }

  if (kind === 'err-hierarchy-stars') {
    const tiers = [
      { stars: '★★★', name: 'Balanced Price Range (BPR)', note: 'Overlapping bullish + bearish FVGs', width: 320, color: '#06B6D4' },
      { stars: '★★☆', name: 'Inverse FVG (iFVG)', note: 'Breached FVG with body-close polarity flip', width: 240, color: '#38BDF8' },
      { stars: '★☆☆', name: 'Single FVG', note: 'Baseline 3-candle imbalance', width: 160, color: '#64748B' },
    ];
    return (
      <figure className="err-figure" data-err-figure="hierarchy-stars">
        <svg viewBox="0 0 640 230" className="err-svg-card" role="img" aria-label="FVG Reversal Hierarchy">
          <rect x="0" y="0" width="640" height="230" rx="12" fill="#0F172A" />
          <text x="20" y="28" fill="#22D3EE" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 05 · REVERSAL &amp; HOLDING HIERARCHY (BPR &gt; iFVG &gt; FVG)
          </text>
          <text x="20" y="45" fill="#94A3B8" fontSize="10.5" fontFamily="var(--font-sans)">
            Overlapping opposing imbalances carry stronger structural weight than a single gap.
          </text>
          {tiers.map((row, i) => {
            const y = 66 + i * 48;
            return (
              <g key={row.name}>
                <text x="20" y={y + 16} fill="#FCD34D" fontSize="12" fontFamily="var(--font-mono)">
                  {row.stars}
                </text>
                <text x="72" y={y + 16} fill="#F8FAFC" fontSize="11.5" fontWeight="700" fontFamily="var(--font-sans)">
                  {row.name}
                </text>
                <rect x="72" y={y + 24} width={row.width} height="10" rx="5" fill={row.color} />
                <text x={72 + row.width + 10} y={y + 33} fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">
                  {row.note}
                </text>
              </g>
            );
          })}
        </svg>
      </figure>
    );
  }

  if (kind === 'err-reflection-timeline') {
    const nodes = [
      { t: '09:32', title: '1st Presented Gap', desc: 'Chronological open' },
      { t: '09:41', title: 'Displacement Gap', desc: 'Breaks swing level' },
      { t: '09:54', title: '1st Opposite Gap', desc: 'Reflection reference' },
    ];
    return (
      <figure className="err-figure" data-err-figure="reflection-timeline">
        <svg viewBox="0 0 640 210" className="err-svg-card" role="img" aria-label="Reflection Chronological Timeline">
          <rect x="0" y="0" width="640" height="210" rx="12" fill="#F8FAFC" stroke="#CBD5E1" />
          <text x="20" y="28" fill="#0F172A" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
            FIG. 06 · REFLECTION TIMELINE: KEEP ALL THREE IDENTITIES
          </text>
          <line x1="60" y1="108" x2="580" y2="108" stroke="#0284C7" strokeWidth="2.5" />
          {nodes.map((n, i) => {
            const cx = 110 + i * 210;
            return (
              <g key={n.t}>
                <circle cx={cx} cy="108" r="10" fill="#0284C7" />
                <text x={cx} y="82" textAnchor="middle" fill="#0284C7" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
                  {n.t}
                </text>
                <text x={cx} y="140" textAnchor="middle" fill="#0F172A" fontSize="11.5" fontWeight="700" fontFamily="var(--font-sans)">
                  {n.title}
                </text>
                <text x={cx} y="158" textAnchor="middle" fill="#475569" fontSize="10" fontFamily="var(--font-sans)">
                  {n.desc}
                </text>
              </g>
            );
          })}
          <text x="20" y="192" fill="#475569" fontSize="10" fontFamily="var(--font-mono)">
            Log recognition time, direction, and failure rule for each gap separately.
          </text>
        </svg>
      </figure>
    );
  }

  return (
    <div className="err-checklist-card" data-err-figure="checklist">
      <div className="err-calc-head">
        <CheckSquare size={16} aria-hidden="true" />
        <span>{t('Pre-Execution FVG Variant Checklist')}</span>
      </div>
      <ul className="err-checklist-list">
        {CHECKLIST_ITEMS.map((item, idx) => (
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
