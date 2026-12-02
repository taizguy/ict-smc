import React, { useState } from 'react';
import {
  Activity,
  BarChart2,
  CheckSquare,
  Clock,
  Compass,
  PlayCircle,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { analyzeCotSnapshot, type OiDirection, type PriceDirection } from '../utils/cotReportsMath';

export const CotHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="cot-card" data-cot-figure="hero">
      <div className="cot-card-head">
        <div className="cot-card-title">
          <Clock size={16} aria-hidden="true" />
          <span>{t('CFTC COT Weekly Lag (Tuesday Close -> Friday 15:30 ET) & Participant Split')}</span>
        </div>
        <span className="cot-badge">{t('Publication Delay')}</span>
      </div>
      <svg
        viewBox="0 0 720 225"
        className="cot-svg"
        role="img"
        aria-label={t('Timeline showing Tuesday close snapshot, three-day lag, Friday 15:30 ET CFTC release, and Commercial vs Non-Commercial breakdown')}
      >
        <rect x="10" y="10" width="700" height="205" rx="10" fill="var(--rr-paper)" stroke="var(--cot-border)" />

        {/* Timeline bar */}
        <rect x="28" y="28" width="208" height="72" rx="8" fill="#0891b214" stroke="#0891b2" />
        <text x="132" y="54" textAnchor="middle" fill="#0891b2" fontSize="11" fontWeight="700">{t('Tuesday Close')}</text>
        <text x="132" y="78" textAnchor="middle" fill="var(--cot-ink)" fontSize="9.8">{t('Open positions snapshot')}</text>

        <rect x="256" y="28" width="208" height="72" rx="8" fill="#d9770614" stroke="#d97706" />
        <text x="360" y="54" textAnchor="middle" fill="#d97706" fontSize="11" fontWeight="700">{t('Wed – Fri Afternoon')}</text>
        <text x="360" y="78" textAnchor="middle" fill="var(--cot-ink)" fontSize="9.8">{t('3-day blind lag in real time')}</text>

        <rect x="484" y="28" width="208" height="72" rx="8" fill="#05966914" stroke="#059669" />
        <text x="588" y="54" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="700">{t('Friday 15:30 ET')}</text>
        <text x="588" y="78" textAnchor="middle" fill="var(--cot-ink)" fontSize="9.8">{t('Public release (holiday shifts)')}</text>

        {/* Bottom split */}
        <rect x="28" y="118" width="322" height="78" rx="8" fill="#7c3aed14" stroke="#7c3aed" />
        <text x="189" y="144" textAnchor="middle" fill="#7c3aed" fontSize="11" fontWeight="700">{t('Commercials (Hedgers)')}</text>
        <text x="189" y="168" textAnchor="middle" fill="var(--cot-ink)" fontSize="9.6">{t('Business/hedging; net extreme ≠ instant turn')}</text>

        <rect x="370" y="118" width="322" height="78" rx="8" fill="#2563eb14" stroke="#2563eb" />
        <text x="531" y="144" textAnchor="middle" fill="#2563eb" fontSize="11" fontWeight="700">{t('Non-Commercials & Non-Reportable')}</text>
        <text x="531" y="168" textAnchor="middle" fill="var(--cot-ink)" fontSize="9.6">{t('Funds + smaller accounts; not all small retail')}</text>
      </svg>
      <figcaption className="cot-caption">
        {t('In historical backtests, use only the COT report publicly available at your decision timestamp—never apply Tuesday positions before Friday 15:30 ET.')}
      </figcaption>
    </figure>
  );
};

export const CotReportsFormatDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="cot-card" data-cot-figure="reports">
      <div className="cot-card-head">
        <div className="cot-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('CFTC Classification Rule: Legacy vs. Disaggregated vs. TFF')}</span>
        </div>
        <span className="cot-badge">{t('Not Interchangeable')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="cot-svg"
        role="img"
        aria-label={t('Comparison of Legacy, Disaggregated, and Traders in Financial Futures CFTC report formats')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--cot-border)" />
        <rect x="26" y="28" width="208" height="128" rx="8" fill="#7c3aed14" stroke="#7c3aed" />
        <text x="130" y="54" textAnchor="middle" fill="#7c3aed" fontSize="11" fontWeight="700">{t('Legacy (Futures-Only/Comb.)')}</text>
        <text x="130" y="84" textAnchor="middle" fill="var(--cot-ink)" fontSize="9.6">{t('Commercial + Non-Commercial')}</text>
        <text x="130" y="106" textAnchor="middle" fill="var(--cot-ink)" fontSize="9.6">{t('+ Non-Reportable')}</text>
        <text x="130" y="138" textAnchor="middle" fill="#7c3aed" fontSize="9.2" className="mono">{t('CFTC futures report choice')}</text>

        <rect x="256" y="28" width="208" height="128" rx="8" fill="#0891b214" stroke="#0891b2" />
        <text x="360" y="54" textAnchor="middle" fill="#0891b2" fontSize="11" fontWeight="700">{t('Disaggregated')}</text>
        <text x="360" y="84" textAnchor="middle" fill="var(--cot-ink)" fontSize="9.6">{t('Producers vs. Swap Dealers')}</text>
        <text x="360" y="106" textAnchor="middle" fill="var(--cot-ink)" fontSize="9.6">{t('+ Managed Money + Other')}</text>
        <text x="360" y="138" textAnchor="middle" fill="#0891b2" fontSize="9.2" className="mono">{t('Physical commodities')}</text>

        <rect x="486" y="28" width="208" height="128" rx="8" fill="#05966914" stroke="#059669" />
        <text x="590" y="54" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="700">{t('TFF (Financial Futures)')}</text>
        <text x="590" y="84" textAnchor="middle" fill="var(--cot-ink)" fontSize="9.6">{t('Dealers + Asset Managers')}</text>
        <text x="590" y="106" textAnchor="middle" fill="var(--cot-ink)" fontSize="9.6">{t('+ Leveraged Funds + Other')}</text>
        <text x="590" y="138" textAnchor="middle" fill="#059669" fontSize="9.2" className="mono">{t('FX, Indices & Rates')}</text>
      </svg>
      <figcaption className="cot-caption">
        {t('Always record which report type and Futures-Only vs. Combined basis you logged; mixing formats breaks historical comparisons.')}
      </figcaption>
    </figure>
  );
};

export const CotOiQuadrantsDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="cot-card" data-cot-figure="oi-quadrants">
      <div className="cot-card-head">
        <div className="cot-card-title">
          <BarChart2 size={16} aria-hidden="true" />
          <span>{t('Open Interest: Direct Measurement vs. Analytical Inference')}</span>
        </div>
        <span className="cot-badge">{t('Section 42.3')}</span>
      </div>
      <svg
        viewBox="0 0 720 195"
        className="cot-svg"
        role="img"
        aria-label={t('Two-column comparison separating direct contract-count facts from price-and-OI analytical interpretations')}
      >
        <rect x="10" y="10" width="700" height="175" rx="10" fill="var(--rr-paper)" stroke="var(--cot-border)" />

        <rect x="28" y="28" width="320" height="138" rx="8" fill="#05966912" stroke="#059669" />
        <text x="188" y="54" textAnchor="middle" fill="#059669" fontSize="11.5" fontWeight="700">{t('Direct Measurement Fact')}</text>
        <text x="188" y="84" textAnchor="middle" fill="var(--cot-ink)" fontSize="10">{t('Rising OI = More open contracts')}</text>
        <text x="188" y="106" textAnchor="middle" fill="var(--cot-ink)" fontSize="10">{t('Every contract has 1 Long & 1 Short')}</text>
        <text x="188" y="142" textAnchor="middle" fill="#059669" fontSize="9.4">{t('Does NOT show who initiated')}</text>

        <rect x="372" y="28" width="320" height="138" rx="8" fill="#d9770612" stroke="#d97706" />
        <text x="532" y="54" textAnchor="middle" fill="#d97706" fontSize="11.5" fontWeight="700">{t('Study Interpretation & Roll Trap')}</text>
        <text x="532" y="84" textAnchor="middle" fill="var(--cot-ink)" fontSize="10">{t('Price ↑ + OI ↓ often read as covering')}</text>
        <text x="532" y="106" textAnchor="middle" fill="var(--cot-ink)" fontSize="10">{t('Roll & expiry shift OI across months')}</text>
        <text x="532" y="142" textAnchor="middle" fill="#d97706" fontSize="9.4">{t('Match contract maturity basis')}</text>
      </svg>
      <figcaption className="cot-caption">
        {t('Never read rising Open Interest as automatic commercial accumulation, and never mix an expiring contract OI series with continuous prices.')}
      </figcaption>
    </figure>
  );
};

export const CotSeasonalityDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="cot-card" data-cot-figure="seasonality">
      <div className="cot-card-head">
        <div className="cot-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Optional Filter Stack: HTF Structure -> Optional COT/Seasonal -> Falsifiable Journal')}</span>
        </div>
        <span className="cot-badge">{t('Section 42.1 & 42.4')}</span>
      </div>
      <svg
        viewBox="0 0 720 155"
        className="cot-svg"
        role="img"
        aria-label={t('Four-step swing workflow keeping COT and seasonality as optional macro context ahead of structure and journal invalidation')}
      >
        <rect x="10" y="10" width="700" height="135" rx="10" fill="var(--rr-paper)" stroke="var(--cot-border)" />
        {[
          { x: 26, title: '1. HTF Map', sub: 'W/D/4H PD Arrays', c: '#0891b2' },
          { x: 196, title: '2. Optional COT', sub: 'Friday 15:30 ET data', c: '#7c3aed' },
          { x: 366, title: '3. Seasonal Check', sub: 'Non-trigger context', c: '#d97706' },
          { x: 536, title: '4. Swing Journal', sub: 'Stop, costs & no-trade', c: '#059669' },
        ].map((b) => (
          <g key={b.title}>
            <rect x={b.x} y="30" width="154" height="92" rx="8" fill={`${b.c}14`} stroke={b.c} />
            <text x={b.x + 77} y="68" textAnchor="middle" fill={b.c} fontSize="11" fontWeight="700">{t(b.title)}</text>
            <text x={b.x + 77} y="92" textAnchor="middle" fill="var(--cot-ink)" fontSize="9.5">{t(b.sub)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="cot-caption">
        {t('Treat COT and seasonal tendencies as optional context; fixed pip targets, 3–10 day rules, and 50/25/25 exits are not universal rules.')}
      </figcaption>
    </figure>
  );
};

export const CotSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: 'Step 1 — Verify Release Timestamp (Avoid Tuesday Look-Ahead)',
      detail: 'Confirm your historical decision time is AFTER Friday 15:30 ET (or holiday-adjusted release) before reading Tuesday positioning.',
    },
    {
      title: 'Step 2 — Lock Report Format & Contract Basis',
      detail: 'Log whether you read Legacy, Disaggregated, or TFF, and Futures-Only vs. Combined, without swapping mid-study.',
    },
    {
      title: 'Step 3 — Separate Open Interest Fact from Inference',
      detail: 'Check whether an Open Interest drop reflects short covering/liquidation or simply quarterly contract roll into the next maturity.',
    },
    {
      title: 'Step 4 — Record Falsifiable Invalidation & Costs',
      detail: 'Before revealing future candles, log invalidation, overnight financing/gaps, slippage, and explicitly allow a no-trade verdict.',
    },
  ];
  const current = steps[step];
  return (
    <figure className="cot-card" data-cot-figure="sequence">
      <div className="cot-card-head">
        <div className="cot-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Interactive 4-Step COT & Open Interest Audit Sequence')}</span>
        </div>
        <span className="cot-badge">{`${step + 1} / ${steps.length}`}</span>
      </div>
      {!staticOnly && (
        <div className="cot-btn-row" style={{ marginBottom: '0.75rem' }}>
          {steps.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              className={`cot-btn ${step === idx ? 'is-active' : ''}`}
              onClick={() => setStep(idx)}
            >
              {t(`Step ${idx + 1}`)}
            </button>
          ))}
        </div>
      )}
      <div className="cot-stage-desc">
        <strong>{t(current.title)}</strong>
        {t(current.detail)}
      </div>
      <figcaption className="cot-caption">
        {t('Enforce release-date and contract-basis discipline before interpreting net positioning extremes.')}
      </figcaption>
    </figure>
  );
};

export const CotCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [commLong, setCommLong] = useState(98000);
  const [commShort, setCommShort] = useState(72000);
  const [nonCommLong, setNonCommLong] = useState(64000);
  const [nonCommShort, setNonCommShort] = useState(86000);
  const [priceDirection, setPriceDirection] = useState<PriceDirection>('rising');
  const [oiDirection, setOiDirection] = useState<OiDirection>('falling');

  const analysis = analyzeCotSnapshot({
    commLong,
    commShort,
    nonCommLong,
    nonCommShort,
    priceDirection,
    oiDirection,
  });

  return (
    <figure className="cot-card" data-cot-figure="calculator">
      <div className="cot-card-head">
        <div className="cot-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Interactive COT Net Position & Open Interest Analyzer (Synthetic)')}</span>
        </div>
        <span className="cot-badge">{t('Long − Short')}</span>
      </div>
      {!staticOnly && (
        <div className="cot-calc-grid">
          <label className="cot-field">
            <span>{t('Commercial Longs')}</span>
            <input type="number" step="500" value={commLong} onChange={(e) => setCommLong(Number(e.target.value) || 0)} />
          </label>
          <label className="cot-field">
            <span>{t('Commercial Shorts')}</span>
            <input type="number" step="500" value={commShort} onChange={(e) => setCommShort(Number(e.target.value) || 0)} />
          </label>
          <label className="cot-field">
            <span>{t('Non-Commercial Longs')}</span>
            <input type="number" step="500" value={nonCommLong} onChange={(e) => setNonCommLong(Number(e.target.value) || 0)} />
          </label>
          <label className="cot-field">
            <span>{t('Non-Commercial Shorts')}</span>
            <input type="number" step="500" value={nonCommShort} onChange={(e) => setNonCommShort(Number(e.target.value) || 0)} />
          </label>
          <label className="cot-field">
            <span>{t('Price Trend')}</span>
            <select value={priceDirection} onChange={(e) => setPriceDirection(e.target.value as PriceDirection)}>
              <option value="rising">{t('Rising')}</option>
              <option value="falling">{t('Falling')}</option>
              <option value="flat">{t('Flat / Range')}</option>
            </select>
          </label>
          <label className="cot-field">
            <span>{t('Open Interest')}</span>
            <select value={oiDirection} onChange={(e) => setOiDirection(e.target.value as OiDirection)}>
              <option value="rising">{t('Rising')}</option>
              <option value="falling">{t('Falling')}</option>
            </select>
          </label>
        </div>
      )}
      <div className="cot-metrics-row">
        <div className="cot-metric">
          <div className="cot-metric-label">{t('Commercial Net')}</div>
          <div className="cot-metric-val">{analysis.commNet >= 0 ? `+${analysis.commNet.toLocaleString()}` : analysis.commNet.toLocaleString()}</div>
        </div>
        <div className="cot-metric">
          <div className="cot-metric-label">{t('Non-Commercial Net')}</div>
          <div className="cot-metric-val">{analysis.nonCommNet >= 0 ? `+${analysis.nonCommNet.toLocaleString()}` : analysis.nonCommNet.toLocaleString()}</div>
        </div>
        <div className="cot-metric">
          <div className="cot-metric-label">{t('Commercial Skew')}</div>
          <div className="cot-metric-val">{t(analysis.commSkewLabel)}</div>
        </div>
      </div>
      <div className="cot-stage-desc">
        <strong>{t(analysis.oiFact)}</strong>
        {`${t(analysis.oiCommonInterpretation)} ${t(analysis.evidenceCaveat)}`}
      </div>
      <figcaption className="cot-caption">
        {t('Recall from Section 42.2 that net positioning alone is insufficient without historical range context, release delay, and price structure.')}
      </figcaption>
    </figure>
  );
};

export const CotChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const items = [
    'Verified report was already published (Friday 15:30 ET) at my decision timestamp.',
    'Recorded exact CFTC type (Legacy, Disaggregated, or TFF) and Futures-Only vs. Combined.',
    'Checked quarterly contract roll dates before interpreting Open Interest changes.',
    'Treated Commercial extremes and seasonal tendencies as optional filters, not entry signals.',
    'Logged instrument, selected range, invalidation, horizon, and overnight/slippage costs.',
    'Explicitly allowed a no-trade outcome when higher-timeframe structure did not confirm.',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const count = checked.filter(Boolean).length;
  const pct = Math.round((count / items.length) * 100);

  return (
    <figure className="cot-card" data-cot-figure="checklist">
      <div className="cot-card-head">
        <div className="cot-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate Falsifiable Swing Journal Checklist')}</span>
        </div>
        <span className="cot-badge">{`${count} / ${items.length}`}</span>
      </div>
      <div className="cot-checklist">
        {items.map((item, idx) => (
          <label key={item} className="cot-check-item">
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
      <div className="cot-meter-track" aria-hidden="true">
        <div className="cot-meter-fill" style={{ width: `${pct}%` }} />
      </div>
      <figcaption className="cot-caption">
        {t('Lower screen frequency does not make swing trading automatically safer—document gaps, financing, and stop-execution limits honestly.')}
      </figcaption>
    </figure>
  );
};
