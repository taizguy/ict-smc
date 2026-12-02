import React, { useState } from 'react';
import {
  Activity,
  BarChart2,
  CheckSquare,
  Compass,
  Layers,
  PlayCircle,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateSmtComparison, type SmtCompareSide, type SmtRelationship } from '../utils/smtDivergenceMath';

export const SmtHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="smt-card" data-smt-figure="hero">
      <div className="smt-card-head">
        <div className="smt-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Bearish vs. Bullish SMT Divergence (Direct NQ & ES Synthetic Study)')}</span>
        </div>
        <span className="smt-badge">{t('Synthetic Example')}</span>
      </div>
      <svg
        viewBox="0 0 720 285"
        className="smt-svg"
        role="img"
        aria-label={t('Side-by-side comparison of Bearish SMT at highs and Bullish SMT at lows between NQ and ES')}
      >
        <rect x="10" y="10" width="700" height="265" rx="10" fill="var(--rr-paper)" stroke="var(--smt-border)" />

        {/* Left Panel: Bearish SMT */}
        <rect x="26" y="26" width="328" height="232" rx="8" fill="#e11d480e" stroke="#e11d48" />
        <text x="42" y="46" fill="#e11d48" fontSize="11.5" fontWeight="700">{t('Bearish SMT (High vs. High)')}</text>
        <text x="190" y="64" textAnchor="middle" fill="var(--smt-muted)" fontSize="9.5" className="mono">{t('Anchor High (NQ 100 / ES 200)')}</text>
        <line x1="42" y1="104" x2="338" y2="104" stroke="#e11d48" strokeDasharray="4 3" />
        {/* NQ line breaks above */}
        <polyline points="42,158 88,104 136,148 186,80 220,168" fill="none" stroke="#2563eb" strokeWidth="2.5" />
        <circle cx="186" cy="80" r="4" fill="#2563eb" />
        <line x1="190" y1="80" x2="226" y2="80" stroke="#2563eb" strokeDasharray="2 2" opacity="0.55" />
        <text x="286" y="84" textAnchor="middle" fill="#2563eb" fontSize="9.5" fontWeight="700" className="mono">{t('NQ 102 (HH)')}</text>
        {/* ES line fails below */}
        <polyline points="42,198 88,154 136,188 186,162 220,214" fill="none" stroke="#0891b2" strokeWidth="2.5" strokeDasharray="5 2" />
        <circle cx="186" cy="162" r="4" fill="#0891b2" />
        <line x1="190" y1="162" x2="226" y2="162" stroke="#0891b2" strokeDasharray="2 2" opacity="0.55" />
        <text x="286" y="166" textAnchor="middle" fill="#0891b2" fontSize="9.5" fontWeight="700" className="mono">{t('ES 199 (LH)')}</text>
        <text x="42" y="246" fill="var(--smt-ink)" fontSize="9.5">{t('Crack: NQ swept high; ES failed to confirm.')}</text>

        {/* Right Panel: Bullish SMT */}
        <rect x="366" y="26" width="328" height="232" rx="8" fill="#0596690e" stroke="#059669" />
        <text x="382" y="46" fill="#059669" fontSize="11.5" fontWeight="700">{t('Bullish SMT (Low vs. Low)')}</text>
        <line x1="382" y1="184" x2="678" y2="184" stroke="#059669" strokeDasharray="4 3" />
        {/* NQ drops below */}
        <polyline points="382,120 428,184 476,130 526,204 560,104" fill="none" stroke="#2563eb" strokeWidth="2.5" />
        <circle cx="526" cy="204" r="4" fill="#2563eb" />
        <line x1="530" y1="204" x2="566" y2="204" stroke="#2563eb" strokeDasharray="2 2" opacity="0.55" />
        <text x="626" y="207" textAnchor="middle" fill="#2563eb" fontSize="9.5" fontWeight="700" className="mono">{t('NQ 98 (LL)')}</text>
        {/* ES holds higher */}
        <polyline points="382,86 428,142 476,102 526,132 560,68" fill="none" stroke="#0891b2" strokeWidth="2.5" strokeDasharray="5 2" />
        <circle cx="526" cy="132" r="4" fill="#0891b2" />
        <line x1="530" y1="132" x2="566" y2="132" stroke="#0891b2" strokeDasharray="2 2" opacity="0.55" />
        <text x="626" y="136" textAnchor="middle" fill="#0891b2" fontSize="9.5" fontWeight="700" className="mono">{t('ES 201 (HL)')}</text>
        <text x="530" y="228" textAnchor="middle" fill="var(--smt-muted)" fontSize="9.5" className="mono">{t('Anchor Low (NQ 100 / ES 200)')}</text>
        <text x="382" y="246" fill="var(--smt-ink)" fontSize="9.5">{t('Crack: NQ swept low; ES held above anchor.')}</text>
      </svg>
      <figcaption className="smt-caption">
        {t('Always match highs against highs and lows against lows at identical timestamps—closing prices answer a separate question.')}
      </figcaption>
    </figure>
  );
};

export const SmtInverseDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="smt-card" data-smt-figure="inverse">
      <div className="smt-card-head">
        <div className="smt-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Direct Correlation (EUR/GBP Pairs) vs. Inverse Correlation (DXY vs. EUR/USD)')}</span>
        </div>
        <span className="smt-badge">{t('Alignment Map')}</span>
      </div>
      <svg
        viewBox="0 0 720 215"
        className="smt-svg"
        role="img"
        aria-label={t('Comparison of direct high-to-high alignment versus inverse DXY high-to-EUR/USD low pairing')}
      >
        <rect x="10" y="10" width="700" height="195" rx="10" fill="var(--rr-paper)" stroke="var(--smt-border)" />

        <rect x="28" y="28" width="322" height="158" rx="8" fill="#2563eb12" stroke="#2563eb" />
        <text x="189" y="52" textAnchor="middle" fill="#2563eb" fontSize="11.5" fontWeight="700">{t('Direct Pair (EUR/USD vs. GBP/USD)')}</text>
        <text x="189" y="82" textAnchor="middle" fill="var(--smt-ink)" fontSize="10">{t('Compare High vs. High (Bearish)')}</text>
        <text x="189" y="104" textAnchor="middle" fill="var(--smt-ink)" fontSize="10">{t('Compare Low vs. Low (Bullish)')}</text>
        <text x="189" y="136" textAnchor="middle" fill="var(--smt-muted)" fontSize="9.5">{t('Same session & timezone required')}</text>
        <text x="189" y="166" textAnchor="middle" fill="#2563eb" fontSize="9.5" className="mono">{t('Rule: H-to-H / L-to-L')}</text>

        <rect x="370" y="28" width="322" height="158" rx="8" fill="#7c3aed12" stroke="#7c3aed" />
        <text x="531" y="52" textAnchor="middle" fill="#7c3aed" fontSize="11.5" fontWeight="700">{t('Inverse Pair (DXY vs. EUR/USD)')}</text>
        <text x="531" y="82" textAnchor="middle" fill="var(--smt-ink)" fontSize="10">{t('Compare DXY High vs. EUR/USD Low')}</text>
        <text x="531" y="104" textAnchor="middle" fill="var(--smt-ink)" fontSize="10">{t('Compare DXY Low vs. EUR/USD High')}</text>
        <text x="531" y="136" textAnchor="middle" fill="var(--smt-muted)" fontSize="9.5">{t('Conditional link—can decouple on CPI/rates')}</text>
        <text x="531" y="166" textAnchor="middle" fill="#7c3aed" fontSize="9.5" className="mono">{t('Rule: Explicit H-to-L Inversion')}</text>
      </svg>
      <figcaption className="smt-caption">
        {t('Never apply same-direction high-to-high tests on DXY against EUR/USD; declare the inverted extreme pair before checking candles.')}
      </figcaption>
    </figure>
  );
};

export const SmtDisappearDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="smt-card" data-smt-figure="disappear">
      <div className="smt-card-head">
        <div className="smt-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Worked Synthetic Timeline: How a Valid SMT Snapshot Disappears (Section 26.3)')}</span>
        </div>
        <span className="smt-badge">{t('3 Timestamps')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="smt-svg"
        role="img"
        aria-label={t('Three-step timeline showing NQ 100/ES 200 anchor, NQ 102/ES 199 divergence, and ES 201 catch-up erasure')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--smt-border)" />

        <rect x="26" y="34" width="208" height="136" rx="8" fill="#0891b214" stroke="#0891b2" />
        <text x="130" y="58" textAnchor="middle" fill="#0891b2" fontSize="11" fontWeight="700">{t('T1: Preselected Anchors')}</text>
        <text x="130" y="92" textAnchor="middle" fill="var(--smt-ink)" fontSize="11" className="mono">{t('NQ High = 100')}</text>
        <text x="130" y="114" textAnchor="middle" fill="var(--smt-ink)" fontSize="11" className="mono">{t('ES High = 200')}</text>
        <text x="130" y="150" textAnchor="middle" fill="var(--smt-muted)" fontSize="9.5">{t('Baseline extremes locked')}</text>

        <rect x="256" y="34" width="208" height="136" rx="8" fill="#05966914" stroke="#059669" />
        <text x="360" y="58" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="700">{t('T2: Divergence Snapshot')}</text>
        <text x="360" y="92" textAnchor="middle" fill="var(--smt-ink)" fontSize="11" className="mono">{t('NQ = 102 (Broken)')}</text>
        <text x="360" y="114" textAnchor="middle" fill="var(--smt-ink)" fontSize="11" className="mono">{t('ES = 199 (Held)')}</text>
        <text x="360" y="150" textAnchor="middle" fill="#059669" fontSize="9.5">{t('Valid snapshot at T2')}</text>

        <rect x="486" y="34" width="208" height="136" rx="8" fill="#d9770614" stroke="#d97706" />
        <text x="590" y="58" textAnchor="middle" fill="#d97706" fontSize="11" fontWeight="700">{t('T3: Open Window Catch-Up')}</text>
        <text x="590" y="92" textAnchor="middle" fill="var(--smt-ink)" fontSize="11" className="mono">{t('NQ = 102 (Broken)')}</text>
        <text x="590" y="114" textAnchor="middle" fill="var(--smt-ink)" fontSize="11" className="mono">{t('ES = 201 (Broken)')}</text>
        <text x="590" y="150" textAnchor="middle" fill="#d97706" fontSize="9.5">{t('Continuing claim erased')}</text>
      </svg>
      <figcaption className="smt-caption">
        {t('Record recognition time, comparison window end, and any later catch-up—a snapshot does not guarantee permanent divergence.')}
      </figcaption>
    </figure>
  );
};

export const SmtWorkflowDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="smt-card" data-smt-figure="workflow">
      <div className="smt-card-head">
        <div className="smt-card-title">
          <BarChart2 size={16} aria-hidden="true" />
          <span>{t('Where SMT Fits: Liquidity Anchor -> SMT Filter -> MSS -> Control Audit')}</span>
        </div>
        <span className="smt-badge">{t('Study Pipeline')}</span>
      </div>
      <svg
        viewBox="0 0 720 150"
        className="smt-svg"
        role="img"
        aria-label={t('Four-step pipeline placing liquidity anchor and displacement ahead of SMT backtesting')}
      >
        <rect x="10" y="10" width="700" height="130" rx="10" fill="var(--rr-paper)" stroke="var(--smt-border)" />
        {[
          { x: 26, title: '1. Liquidity Anchor', sub: 'HTF / Session extreme', color: '#2563eb' },
          { x: 196, title: '2. SMT Check', sub: 'Matched feed & time', color: '#7c3aed' },
          { x: 366, title: '3. MSS + PD Array', sub: 'Displacement & stop', color: '#059669' },
          { x: 536, title: '4. Control Test', sub: 'With vs. without SMT', color: '#d97706' },
        ].map((box) => (
          <g key={box.title}>
            <rect x={box.x} y="30" width="154" height="88" rx="8" fill={`${box.color}14`} stroke={box.color} />
            <text x={box.x + 77} y="66" textAnchor="middle" fill={box.color} fontSize="11" fontWeight="700">{t(box.title)}</text>
            <text x={box.x + 77} y="90" textAnchor="middle" fill="var(--smt-ink)" fontSize="9.5">{t(box.sub)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="smt-caption">
        {t('Evaluate SMT alongside an explicit entry/invalidation rule and test rejected winners vs. accepted losers after transaction costs.')}
      </figcaption>
    </figure>
  );
};

export const SmtSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: 'Step 1 — Lock Contract & Time Alignment',
      detail: 'Select identical intervals, America/New_York timestamps, and consistent front-month futures (avoid mixing adjusted continuous history with unadjusted charts).',
    },
    {
      title: 'Step 2 — Mark Paired Extremes First',
      detail: 'Mark preselected liquidity anchors (e.g., NQ High 100 and ES High 200) before the push rather than hunting random micro-swings afterward.',
    },
    {
      title: 'Step 3 — Observe Non-Confirmation & Window',
      detail: 'If NQ trades 102 while ES stalls at 199, log the snapshot time. If ES later trades 201 inside the open window, record that the ongoing divergence disappeared.',
    },
    {
      title: 'Step 4 — Require Structure & Control Comparison',
      detail: 'Require separate displacement, Market Structure Shift, and PD array confirmation—and compare setups with vs. without SMT in Backtest Lab.',
    },
  ];
  const current = steps[step];
  return (
    <figure className="smt-card" data-smt-figure="sequence">
      <div className="smt-card-head">
        <div className="smt-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Interactive 4-Step SMT Verification Sequence')}</span>
        </div>
        <span className="smt-badge">{`${step + 1} / ${steps.length}`}</span>
      </div>
      {!staticOnly && (
        <div className="smt-btn-row" style={{ marginBottom: '0.75rem' }}>
          {steps.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              className={`smt-btn ${step === idx ? 'is-active' : ''}`}
              onClick={() => setStep(idx)}
            >
              {t(`Stage ${idx + 1}`)}
            </button>
          ))}
        </div>
      )}
      <div className="smt-stage-desc">
        <strong>{t(current.title)}</strong>
        {t(current.detail)}
      </div>
      <figcaption className="smt-caption">
        {t('Walk through each verification gate in order before treating an intermarket disagreement as a valid study filter.')}
      </figcaption>
    </figure>
  );
};

export const SmtCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [relationship, setRelationship] = useState<SmtRelationship>('direct');
  const [side, setSide] = useState<SmtCompareSide>('highs');
  const [aAnchor, setAAnchor] = useState(100);
  const [aCurrent, setACurrent] = useState(102);
  const [bAnchor, setBAnchor] = useState(200);
  const [bCurrent, setBCurrent] = useState(199);
  const [bCatchup, setBCatchup] = useState<string>('');

  const result = evaluateSmtComparison({
    relationship,
    side,
    aAnchor,
    aCurrent,
    bAnchor,
    bCurrent,
    bLaterCatchup: bCatchup.trim() === '' ? null : Number(bCatchup),
  });

  return (
    <figure className="smt-card" data-smt-figure="calculator">
      <div className="smt-card-head">
        <div className="smt-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Interactive SMT Divergence Classifier & Catch-Up Checker (Synthetic)')}</span>
        </div>
        <span className="smt-badge">{t('Direct & Inverse')}</span>
      </div>
      {!staticOnly && (
        <div className="smt-calc-grid">
          <label className="smt-field">
            <span>{t('Correlation Mode')}</span>
            <select value={relationship} onChange={(e) => setRelationship(e.target.value as SmtRelationship)}>
              <option value="direct">{t('Direct (NQ/ES, EUR/GBP)')}</option>
              <option value="inverse">{t('Inverse (DXY vs. EUR/USD)')}</option>
            </select>
          </label>
          <label className="smt-field">
            <span>{t('Primary Series Test Side')}</span>
            <select value={side} onChange={(e) => setSide(e.target.value as SmtCompareSide)}>
              <option value="highs">{t('Highs (Bearish Test)')}</option>
              <option value="lows">{t('Lows (Bullish Test)')}</option>
            </select>
          </label>
          <label className="smt-field">
            <span>{t('Asset A Anchor')}</span>
            <input type="number" step="0.25" value={aAnchor} onChange={(e) => setAAnchor(Number(e.target.value) || 0)} />
          </label>
          <label className="smt-field">
            <span>{t('Asset A Current')}</span>
            <input type="number" step="0.25" value={aCurrent} onChange={(e) => setACurrent(Number(e.target.value) || 0)} />
          </label>
          <label className="smt-field">
            <span>{t('Asset B Anchor')}</span>
            <input type="number" step="0.25" value={bAnchor} onChange={(e) => setBAnchor(Number(e.target.value) || 0)} />
          </label>
          <label className="smt-field">
            <span>{t('Asset B Current')}</span>
            <input type="number" step="0.25" value={bCurrent} onChange={(e) => setBCurrent(Number(e.target.value) || 0)} />
          </label>
          {relationship === 'direct' && (
            <label className="smt-field">
              <span>{t('Asset B Later Catch-Up (Optional)')}</span>
              <input
                type="number"
                step="0.25"
                placeholder="e.g. 201"
                value={bCatchup}
                onChange={(e) => setBCatchup(e.target.value)}
              />
            </label>
          )}
        </div>
      )}
      <div className="smt-metrics-row">
        <div className="smt-metric">
          <div className="smt-metric-label">{t('Classification')}</div>
          <div className="smt-metric-val">{t(result.label)}</div>
        </div>
        <div className="smt-metric">
          <div className="smt-metric-label">{t('Asset A Delta')}</div>
          <div className="smt-metric-val">{result.aDelta >= 0 ? `+${result.aDelta}` : result.aDelta}</div>
        </div>
        <div className="smt-metric">
          <div className="smt-metric-label">{t('Asset B Delta')}</div>
          <div className="smt-metric-val">{result.bDelta >= 0 ? `+${result.bDelta}` : result.bDelta}</div>
        </div>
      </div>
      <div className="smt-stage-desc">
        <strong>{t(result.summary)}</strong>
        {t(result.caveat)}
      </div>
      <figcaption className="smt-caption">
        {t('Enter 201 in the optional catch-up field (with NQ 100->102 and ES 200->199) to reproduce Section 26.3 divergence erasure.')}
      </figcaption>
    </figure>
  );
};

export const SmtChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const items = [
    'Both instruments use identical candle intervals and America/New_York timestamps.',
    'Futures contracts match (same front-month or same adjustment method—no roll mismatch).',
    'Highs are compared strictly to highs and lows strictly to lows (or explicit inverse H/L).',
    'The SMT event sits at a preselected HTF or session liquidity anchor, not mid-range noise.',
    'Independent MSS, displacement, and PD array confirmation arrived after the SMT snapshot.',
    'Recognition time, window end, and any catch-up erasure are logged for Backtest Lab review.',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const count = checked.filter(Boolean).length;
  const pct = Math.round((count / items.length) * 100);

  return (
    <figure className="smt-card" data-smt-figure="checklist">
      <div className="smt-card-head">
        <div className="smt-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate Pre-Study SMT Verification Checklist')}</span>
        </div>
        <span className="smt-badge">{`${count} / ${items.length}`}</span>
      </div>
      <div className="smt-checklist">
        {items.map((item, idx) => (
          <label key={item} className="smt-check-item">
            <input
              type="checkbox"
              disabled={staticOnly}
              checked={checked[idx]}
              onChange={() =>
                setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)))
              }
            />
            <span>{t(item)}</span>
          </label>
        ))}
      </div>
      <div className="smt-meter-track" aria-hidden="true">
        <div className="smt-meter-fill" style={{ width: `${pct}%` }} />
      </div>
      <figcaption className="smt-caption">
        {t('Confirm every feed, contract, and structural check before treating intermarket divergence as part of a trade plan.')}
      </figcaption>
    </figure>
  );
};
