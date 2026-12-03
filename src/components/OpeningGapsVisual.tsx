import React, { useState } from 'react';
import {
  Activity,
  BookOpen,
  CheckSquare,
  Compass,
  GitCompare,
  Layers,
  PlayCircle,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateOpeningGap } from '../utils/openingGapsMath';

export const OpeningGapsHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="og-card" data-og-figure="hero">
      <div className="og-card-head">
        <div className="og-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Opening Gap Matrix: NDOG, NWOG, RTH & Midnight vs. 3-Candle FVG')}</span>
        </div>
        <span className="og-badge">{t('Two-Price Interval')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="og-svg"
        role="img"
        aria-label={t('Four-card taxonomy comparing NDOG, NWOG, RTH Opening Gap, and Midnight 00:00–00:30 Range')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--og-border)" />
        {[
          { x: 24, title: 'NDOG', sub: 'Daily close -> daily open', sub2: 'Track settlement vs bar', c: '#0891b2' },
          { x: 196, title: 'NWOG', sub: 'Friday -> Sunday reopen', sub2: 'e.g., 104–108 (CE 106)', c: '#7c3aed' },
          { x: 368, title: 'RTH Gap', sub: 'Prior RTH -> 09:30 open', sub2: 'e.g., 108–120 (CE 114)', c: '#059669' },
          { x: 540, title: 'Midnight Range', sub: '00:00–00:30 high–low', sub2: 'e.g., 200–208 (Mid 204)', c: '#d97706' },
        ].map((card) => (
          <g key={card.title}>
            <rect x={card.x} y="28" width="156" height="134" rx="8" fill={`${card.c}14`} stroke={card.c} />
            <text x={card.x + 78} y="60" textAnchor="middle" fill={card.c} fontSize="11.5" fontWeight="700">
              {t(card.title)}
            </text>
            <text x={card.x + 78} y="92" textAnchor="middle" fill="var(--og-ink)" fontSize="9.6">
              {t(card.sub)}
            </text>
            <text x={card.x + 78} y="122" textAnchor="middle" fill="var(--og-muted)" fontSize="9.2" className="mono">
              {t(card.sub2)}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="og-caption">
        {t('Always declare whether an anchor uses official exchange settlement or last chart close—they are not automatically identical.')}
      </figcaption>
    </figure>
  );
};

export const OpeningGapsOrientationDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="og-card" data-og-figure="orientation">
      <div className="og-card-head">
        <div className="og-card-title">
          <GitCompare size={16} aria-hidden="true" />
          <span>{t('Discount Opening Gap (120 -> 108) vs. Premium Opening Gap (108 -> 120)')}</span>
        </div>
        <span className="og-badge">{t('Section 50.7')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="og-svg"
        role="img"
        aria-label={t('Side-by-side comparison of Discount Opening Gap 120 down to 108 and Premium Opening Gap 108 up to 120, both sharing CE 114')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--og-border)" />

        <rect x="28" y="28" width="320" height="148" rx="8" fill="#05966910" stroke="#059669" />
        <text x="188" y="52" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="700">
          {t('Discount Gap (Close 120 -> Open 108)')}
        </text>
        <line x1="56" y1="80" x2="320" y2="80" stroke="#059669" strokeWidth="1.5" />
        <text x="188" y="75" textAnchor="middle" fill="#059669" fontSize="9.2" fontWeight="700" className="mono">
          {t('Far Edge: 120 (Full Traversal)')}
        </text>
        <line x1="56" y1="112" x2="320" y2="112" stroke="#d97706" strokeWidth="1.4" strokeDasharray="4 3" />
        <text x="188" y="106" textAnchor="middle" fill="#d97706" fontSize="9.2" fontWeight="700" className="mono">
          {t('CE 50%: 114 (Rise from 108)')}
        </text>
        <line x1="56" y1="144" x2="320" y2="144" stroke="#0891b2" strokeWidth="1.5" />
        <text x="188" y="160" textAnchor="middle" fill="#0891b2" fontSize="9.2" fontWeight="700" className="mono">
          {t('Opening Edge: 108')}
        </text>

        <rect x="372" y="28" width="320" height="148" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="532" y="52" textAnchor="middle" fill="#e11d48" fontSize="11" fontWeight="700">
          {t('Premium Gap (Close 108 -> Open 120)')}
        </text>
        <line x1="400" y1="80" x2="664" y2="80" stroke="#0891b2" strokeWidth="1.5" />
        <text x="532" y="75" textAnchor="middle" fill="#0891b2" fontSize="9.2" fontWeight="700" className="mono">
          {t('Opening Edge: 120')}
        </text>
        <line x1="400" y1="112" x2="664" y2="112" stroke="#d97706" strokeWidth="1.4" strokeDasharray="4 3" />
        <text x="532" y="106" textAnchor="middle" fill="#d97706" fontSize="9.2" fontWeight="700" className="mono">
          {t('CE 50%: 114 (Drop from 120)')}
        </text>
        <line x1="400" y1="144" x2="664" y2="144" stroke="#e11d48" strokeWidth="1.5" />
        <text x="532" y="160" textAnchor="middle" fill="#e11d48" fontSize="9.2" fontWeight="700" className="mono">
          {t('Far Edge: 108 (Full Traversal)')}
        </text>
      </svg>
      <figcaption className="og-caption">
        {t('Both gaps share midpoint 114 and quarters 111/117, yet session delivery begins at opposite edges—always mark opening-side vs. far edge.')}
      </figcaption>
    </figure>
  );
};

export const OpeningGapsCisdDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="og-card" data-og-figure="cisd">
      <div className="og-card-head">
        <div className="og-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Bullish CISD Reference (112): Wick Spike vs. Completed Close')}</span>
        </div>
        <span className="og-badge">{t('Section 50.8')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="og-svg"
        role="img"
        aria-label={t('Diagram distinguishing a failed wick to 113 closing at 111 from a qualified CISD close at 113 above the 112 bearish candle-run open')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--og-border)" />

        <rect x="28" y="28" width="320" height="128" rx="8" fill="#d9770610" stroke="#d97706" />
        <text x="188" y="52" textAnchor="middle" fill="#d97706" fontSize="11" fontWeight="700">
          {t('Wick Reject (Does NOT Confirm CISD)')}
        </text>
        <line x1="60" y1="86" x2="316" y2="86" stroke="#7c3aed" strokeWidth="1.4" strokeDasharray="4 3" />
        <text x="188" y="80" textAnchor="middle" fill="#7c3aed" fontSize="9.2" fontWeight="700" className="mono">
          {t('Bearish Run Open: 112')}
        </text>
        <text x="188" y="114" textAnchor="middle" fill="var(--og-ink)" fontSize="9.8">
          {t('Wicks to 113, closes back at 111')}
        </text>
        <text x="188" y="138" textAnchor="middle" fill="#d97706" fontSize="9.2">
          {t('Fails completed-close-above-112 rule')}
        </text>

        <rect x="372" y="28" width="320" height="128" rx="8" fill="#05966910" stroke="#059669" />
        <text x="532" y="52" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="700">
          {t('Completed Close (CISD Satisfied)')}
        </text>
        <line x1="404" y1="86" x2="660" y2="86" stroke="#7c3aed" strokeWidth="1.4" strokeDasharray="4 3" />
        <text x="532" y="80" textAnchor="middle" fill="#7c3aed" fontSize="9.2" fontWeight="700" className="mono">
          {t('Bearish Run Open: 112')}
        </text>
        <text x="532" y="114" textAnchor="middle" fill="var(--og-ink)" fontSize="9.8">
          {t('Body closes decisively at 113 (>112)')}
        </text>
        <text x="532" y="138" textAnchor="middle" fill="#059669" fontSize="9.2">
          {t('Separate from swing-based BOS/MSS')}
        </text>
      </svg>
      <figcaption className="og-caption">
        {t('Specify the preceding candle run and close convention in advance—CISD does not guarantee the full 120 gap will fill.')}
      </figcaption>
    </figure>
  );
};

export const OpeningGapsRegisterDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="og-card" data-og-figure="register">
      <div className="og-card-head">
        <div className="og-card-title">
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Structured Gap Register: Keep Overlapping Origins Separate')}</span>
        </div>
        <span className="og-badge">{t('Section 50.6 & 58.6')}</span>
      </div>
      <svg
        viewBox="0 0 720 170"
        className="og-svg"
        role="img"
        aria-label={t('Register diagram tracking an overlapping 108–120 RTH gap and 112–116 NWOG separately with dates, contract, CE, and expiry status')}
      >
        <rect x="10" y="10" width="700" height="150" rx="10" fill="var(--rr-paper)" stroke="var(--og-border)" />
        <rect x="28" y="30" width="320" height="110" rx="8" fill="#05966912" stroke="#059669" />
        <text x="188" y="56" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="700">
          {t('Entry 1: RTH Gap (108–120 | CE 114)')}
        </text>
        <text x="188" y="84" textAnchor="middle" fill="var(--og-ink)" fontSize="9.6">
          {t('Log: Type, Date, Contract, 2 Timestamps')}
        </text>
        <text x="188" y="110" textAnchor="middle" fill="var(--og-muted)" fontSize="9.2">
          {t('Status: Untouched / Midpoint / Traversed')}
        </text>

        <rect x="372" y="30" width="320" height="110" rx="8" fill="#7c3aed12" stroke="#7c3aed" />
        <text x="532" y="56" textAnchor="middle" fill="#7c3aed" fontSize="11" fontWeight="700">
          {t('Entry 2: NWOG (112–116 | CE 114)')}
        </text>
        <text x="532" y="84" textAnchor="middle" fill="var(--og-ink)" fontSize="9.6">
          {t('Overlaps price yet keeps separate origin')}
        </text>
        <text x="532" y="110" textAnchor="middle" fill="var(--og-muted)" fontSize="9.2">
          {t('Track revisit count & retention/expiry rule')}
        </text>
      </svg>
      <figcaption className="og-caption">
        {t('Never erase untouched historical gaps or merge overlapping RTH and NWOG levels into an undated rectangle.')}
      </figcaption>
    </figure>
  );
};

export const OpeningGapsSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: 'Step 1 — Verify Settlement vs. Last Bar & Session Template',
      detail: 'Record the exact instrument, contract, timezone, and whether the prior anchor uses official settlement or last chart close.',
    },
    {
      title: 'Step 2 — Log Gap Edges, Orientation & Quartiles',
      detail: 'Save [L, H], CE (50%), quarters (25%/75%), and mark whether the open created a discount or premium gap.',
    },
    {
      title: 'Step 3 — Track Status Without Deleting Untouched Gaps',
      detail: 'Update each gap in your Gap Register as untouched, midpoint reached, or fully traversed, noting how many times CE was crossed.',
    },
    {
      title: 'Step 4 — Check CISD Candle-Run Close Separately',
      detail: 'Mark the opening price of the selected opposing candle run and require a completed candle close—without assuming full gap fill.',
    },
  ];
  const current = steps[step];
  return (
    <figure className="og-card" data-og-figure="sequence">
      <div className="og-card-head">
        <div className="og-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Interactive 4-Step Opening Gap & CISD Verification Sequence')}</span>
        </div>
        <span className="og-badge">{`${step + 1} / ${steps.length}`}</span>
      </div>
      {!staticOnly && (
        <div className="og-btn-row" style={{ marginBottom: '0.75rem' }}>
          {steps.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              className={`og-btn ${step === idx ? 'is-active' : ''}`}
              onClick={() => setStep(idx)}
            >
              {t(`Step ${idx + 1}`)}
            </button>
          ))}
        </div>
      )}
      <div className="og-stage-desc">
        <strong>{t(current.title)}</strong>
        {t(current.detail)}
      </div>
      <figcaption className="og-caption">
        {t('A clean first revisit to a midpoint differs materially from a level chopped five times—log visit counts honestly.')}
      </figcaption>
    </figure>
  );
};

export const OpeningGapsCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [priorClose, setPriorClose] = useState(120);
  const [newOpen, setNewOpen] = useState(108);
  const [retraceExtreme, setRetraceExtreme] = useState(114);

  const res = evaluateOpeningGap({ priorClose, newOpen, retraceExtreme });

  return (
    <figure className="og-card" data-og-figure="calculator">
      <div className="og-card-head">
        <div className="og-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Opening Gap Quartile, CE & Traversal Calculator (Synthetic)')}</span>
        </div>
        <span className="og-badge">{t('25% / 50% CE / 75%')}</span>
      </div>
      {!staticOnly && (
        <div className="og-calc-grid">
          <label className="og-field">
            <span>{t('Prior Close / Settlement')}</span>
            <input type="number" step="0.5" value={priorClose} onChange={(e) => setPriorClose(Number(e.target.value) || 0)} />
          </label>
          <label className="og-field">
            <span>{t('New Session Open')}</span>
            <input type="number" step="0.5" value={newOpen} onChange={(e) => setNewOpen(Number(e.target.value) || 0)} />
          </label>
          <label className="og-field">
            <span>{t('Observed Retrace Price')}</span>
            <input type="number" step="0.5" value={retraceExtreme} onChange={(e) => setRetraceExtreme(Number(e.target.value) || 0)} />
          </label>
        </div>
      )}
      <div className="og-metrics-row">
        <div className="og-metric">
          <div className="og-metric-label">{t('Gap Interval (Size)')}</div>
          <div className="og-metric-val">{res.lowEdge}–{res.highEdge} ({res.gapSize})</div>
        </div>
        <div className="og-metric">
          <div className="og-metric-label">{t('50% CE Midpoint')}</div>
          <div className="og-metric-val">{res.ce50.toFixed(2)}</div>
        </div>
        <div className="og-metric">
          <div className="og-metric-label">{t('Quarters (25% / 75%)')}</div>
          <div className="og-metric-val">{res.q25.toFixed(2)} / {res.q75.toFixed(2)}</div>
        </div>
        <div className="og-metric">
          <div className="og-metric-label">{t('Traversal Status')}</div>
          <div className="og-metric-val">{t(res.traversalStatus)}</div>
        </div>
      </div>
      <div className="og-stage-desc">
        <strong>{t(res.orientation)}</strong>
        <span>{t(res.note)}</span>
      </div>
      <figcaption className="og-caption">
        {t('Unvisited older gaps remain historical context—not a debt the market is required to repay.')}
      </figcaption>
    </figure>
  );
};

export const OpeningGapsChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const items = [
    'Verified whether the prior anchor is official exchange settlement or last plotted chart bar.',
    'Kept NDOG, NWOG, RTH gaps, 00:00–00:30 midnight range, and 3-candle FVGs clearly separated.',
    'Marked opening-side edge vs. far edge (discount vs. premium opening gap) and 25% / 50% CE / 75% levels.',
    'Distinguished a half-gap CE touch from a full traversal to the far closing edge.',
    'Required a completed close through the defined opposing candle-run open for CISD.',
    'Logged overlapping gaps separately in a dated Gap Register with explicit expiry/retention rules.',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const count = checked.filter(Boolean).length;
  const pct = Math.round((count / items.length) * 100);

  return (
    <figure className="og-card" data-og-figure="checklist">
      <div className="og-card-head">
        <div className="og-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate Gap Register & CISD Verification Checklist')}</span>
        </div>
        <span className="og-badge">{`${count} / ${items.length}`}</span>
      </div>
      <div className="og-checklist">
        {items.map((item, idx) => (
          <label key={item} className="og-check-item">
            <input
              type="checkbox"
              disabled={staticOnly}
              checked={checked[idx]}
              onChange={() => setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)))}
            />
            <span>{t(item)}</span>
          </label>
        ))}
      </div>
      <div className="og-meter-track" aria-hidden="true">
        <div className="og-meter-fill" style={{ width: `${pct}%` }} />
      </div>
      <figcaption className="og-caption">
        {t('Preserve historical register records even after removing older gap boxes from your active chart.')}
      </figcaption>
    </figure>
  );
};
