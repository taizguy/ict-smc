import React, { useState } from 'react';
import {
  CheckSquare,
  Clock,
  Compass,
  PlayCircle,
  ShieldAlert,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { analyzeDailyPo3, type DailyBiasFilter } from '../utils/dailyProfilesMath';

export const DailyProfilesHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="dp-card" data-dp-figure="hero">
      <div className="dp-card-head">
        <div className="dp-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Daily Candlestick Anatomy Mapped to Power of Three (A–M–D)')}</span>
        </div>
        <span className="dp-badge">{t('OHLC vs. Intraday Path')}</span>
      </div>
      <svg
        viewBox="0 0 720 225"
        className="dp-svg"
        role="img"
        aria-label={t('Colour-block atlas mapping one bullish daily candlestick open, lower wick, body, and upper wick onto Asia Accumulation, London Manipulation, and New York Distribution')}
      >
        <rect x="10" y="10" width="700" height="205" rx="10" fill="var(--rr-paper)" stroke="var(--dp-border)" />

        <rect x="26" y="26" width="210" height="174" rx="8" fill="#05966912" stroke="#059669" />
        <text x="131" y="48" textAnchor="middle" fill="#059669" fontSize="10.8" fontWeight="700">
          {t('1 Daily OHLC Candle')}
        </text>
        <line x1="120" y1="66" x2="120" y2="178" stroke="#059669" strokeWidth="2.5" />
        <rect x="102" y="84" width="36" height="58" rx="4" fill="#059669" />
        <text x="148" y="72" fill="var(--dp-ink)" fontSize="9" className="mono">{t('High (Close Trim)')}</text>
        <text x="148" y="92" fill="var(--dp-ink)" fontSize="9" className="mono">{t('Close (D)')}</text>
        <text x="148" y="142" fill="var(--dp-ink)" fontSize="9" className="mono">{t('Open (A)')}</text>
        <text x="148" y="176" fill="#e11d48" fontSize="9" className="mono">{t('Wick Low (M)')}</text>

        <rect x="254" y="26" width="440" height="174" rx="8" fill="#7c3aed10" stroke="#7c3aed" />
        <text x="474" y="48" textAnchor="middle" fill="#7c3aed" fontSize="10.8" fontWeight="700">
          {t('Intraday PO3 Hypothesis (Synthetic Path)')}
        </text>

        <line x1="274" y1="142" x2="674" y2="142" stroke="var(--dp-amber)" strokeWidth="1.3" strokeDasharray="4 4" />
        <text x="278" y="135" fill="var(--dp-amber)" fontSize="8.8" className="mono">{t('00:00 NY Midnight Open')}</text>

        <polyline points="282,142 332,138 372,144 422,174 494,116 584,78 656,88" fill="none" stroke="#059669" strokeWidth="3" />
        <rect x="280" y="150" width="90" height="22" rx="4" fill="#0891b218" />
        <text x="325" y="164" textAnchor="middle" fill="#0891b2" fontSize="8.6" fontWeight="600">{t('A: Accumulation')}</text>
        <rect x="382" y="178" width="94" height="18" rx="4" fill="#e11d4818" />
        <text x="429" y="190" textAnchor="middle" fill="#e11d48" fontSize="8.6" fontWeight="600">{t('M: Judas Sweep')}</text>
        <rect x="510" y="54" width="128" height="20" rx="4" fill="#05966918" />
        <text x="574" y="67" textAnchor="middle" fill="#059669" fontSize="8.6" fontWeight="600">{t('D: Distribution')}</text>
      </svg>
      <figcaption className="dp-caption">
        {t('PO3 interprets the candle wick below the Midnight Open as early Manipulation and the body expansion as Distribution—always treat it as one possible session narrative.')}
      </figcaption>
    </figure>
  );
};

export const DailyProfilesMidnightDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="dp-card" data-dp-figure="midnight">
      <div className="dp-card-head">
        <div className="dp-card-title">
          <Clock size={16} aria-hidden="true" />
          <span>{t('00:00 America/New_York Midnight Open vs. 08:30 ET Open Filter')}</span>
        </div>
        <span className="dp-badge">{t('DST-Aware Clock')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="dp-svg"
        role="img"
        aria-label={t('Chart filter schematic showing bullish discount zone below the 00:00 Midnight Open and bearish premium zone above the 00:00 Midnight Open')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--dp-border)" />

        <rect x="30" y="28" width="660" height="68" rx="8" fill="#e11d4810" stroke="#e11d48" strokeDasharray="4 3" />
        <text x="48" y="50" fill="#e11d48" fontSize="10.2" fontWeight="700">{t('Above 00:00 ET Midnight Open (Bearish Entry Filter Zone)')}</text>
        <text x="48" y="70" fill="var(--dp-ink)" fontSize="9.2">{t('Bearish PO3 models look for Judas sweeps above Midnight Open before shorting—still requires structure shift.')}</text>

        <line x1="26" y1="104" x2="694" y2="104" stroke="var(--dp-amber)" strokeWidth="2.2" />
        <text x="360" y="100" textAnchor="middle" fill="var(--dp-amber)" fontSize="9.5" fontWeight="700" className="mono">
          {t('00:00 America/New_York Midnight Open (First Available Price)')}
        </text>

        <rect x="30" y="114" width="660" height="68" rx="8" fill="#05966910" stroke="#059669" strokeDasharray="4 3" />
        <text x="48" y="136" fill="#059669" fontSize="10.2" fontWeight="700">{t('Below 00:00 ET Midnight Open (Bullish Entry Filter Zone)')}</text>
        <text x="48" y="156" fill="var(--dp-ink)" fontSize="9.2">{t('Bullish PO3 models filter entries below 00:00 or 08:30 ET; this is a model rule, not universal dealing-range discount.')}</text>
      </svg>
      <figcaption className="dp-caption">
        {t('Midnight Open is a time-stamped anchor on the active feed, distinct from the 50% midpoint of a higher-timeframe dealing range.')}
      </figcaption>
    </figure>
  );
};

export const DailyProfilesArchetypesDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="dp-card" data-dp-figure="profiles">
      <div className="dp-card-head">
        <div className="dp-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Four Daily Profile Archetypes Across Asia, London, and New York')}</span>
        </div>
        <span className="dp-badge">{t('Competing Paths')}</span>
      </div>
      <svg
        viewBox="0 0 720 210"
        className="dp-svg"
        role="img"
        aria-label={t('Four intraday session paths: Classic PO3 Expansion, New York Reversal, London Close Pullback, and Two-Sided Consolidation')}
      >
        <rect x="10" y="10" width="700" height="190" rx="10" fill="var(--rr-paper)" stroke="var(--dp-border)" />

        <rect x="24" y="24" width="160" height="162" rx="8" fill="#05966912" stroke="#059669" />
        <text x="104" y="46" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">{t('Classic PO3')}</text>
        <polyline points="38,112 64,116 92,146 132,76 168,66" fill="none" stroke="#059669" strokeWidth="2.8" />
        <text x="104" y="172" textAnchor="middle" fill="var(--dp-ink)" fontSize="8.8">{t('LDN sweep -> NY AM trend')}</text>

        <rect x="196" y="24" width="160" height="162" rx="8" fill="#7c3aed12" stroke="#7c3aed" />
        <text x="276" y="46" textAnchor="middle" fill="#7c3aed" fontSize="10" fontWeight="700">{t('NY Reversal')}</text>
        <polyline points="210,126 244,82 276,64 312,120 342,146" fill="none" stroke="#7c3aed" strokeWidth="2.8" />
        <text x="276" y="172" textAnchor="middle" fill="var(--dp-ink)" fontSize="8.8">{t('LDN impulse flips at 08:30')}</text>

        <rect x="368" y="24" width="160" height="162" rx="8" fill="#0891b212" stroke="#0891b2" />
        <text x="448" y="46" textAnchor="middle" fill="#0891b2" fontSize="10" fontWeight="700">{t('London Close')}</text>
        <polyline points="382,144 420,96 462,64 494,92 514,104" fill="none" stroke="#0891b2" strokeWidth="2.8" />
        <text x="448" y="172" textAnchor="middle" fill="var(--dp-ink)" fontSize="8.8">{t('Target hit -> partial trim')}</text>

        <rect x="540" y="24" width="156" height="162" rx="8" fill="#e11d4812" stroke="#e11d48" />
        <text x="618" y="46" textAnchor="middle" fill="#e11d48" fontSize="10" fontWeight="700">{t('Consolidation')}</text>
        <polyline points="554,106 584,88 614,124 646,90 680,114" fill="none" stroke="#e11d48" strokeWidth="2.8" />
        <text x="618" y="172" textAnchor="middle" fill="var(--dp-ink)" fontSize="8.8">{t('Two-sided chop -> wait')}</text>
      </svg>
      <figcaption className="dp-caption">
        {t('Always separate London Open and London Close observation windows; neither window guarantees a reversal or fixed retracement ratio.')}
      </figcaption>
    </figure>
  );
};

export const DailyProfilesNoReturnDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="dp-card" data-dp-figure="noreturn">
      <div className="dp-card-head">
        <div className="dp-card-title">
          <TrendingUp size={16} aria-hidden="true" />
          <span>{t('Standard Judas Retest vs. No-Return Trend Session')}</span>
        </div>
        <span className="dp-badge">{t('Filter Discipline')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="dp-svg"
        role="img"
        aria-label={t('Comparison of a bearish day returning above 00:00 and 08:30 opens versus a no-return selloff that drops steadily without revisiting either opening price')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--dp-border)" />

        <rect x="28" y="26" width="320" height="152" rx="8" fill="#05966912" stroke="#059669" />
        <text x="188" y="48" textAnchor="middle" fill="#059669" fontSize="10.2" fontWeight="700">{t('Retest Above 00:00 / 08:30 (Fill)')}</text>
        <line x1="46" y1="86" x2="328" y2="86" stroke="var(--dp-amber)" strokeWidth="1.2" strokeDasharray="4 4" />
        <text x="50" y="81" fill="var(--dp-amber)" fontSize="8.5" className="mono">{t('00:00 & 08:30 Opens')}</text>
        <polyline points="52,86 112,60 176,72 248,136 318,154" fill="none" stroke="#e11d48" strokeWidth="2.8" />
        <text x="188" y="168" textAnchor="middle" fill="var(--dp-ink)" fontSize="8.8">{t('Rally above open satisfies filter')}</text>

        <rect x="372" y="26" width="320" height="152" rx="8" fill="#e11d4812" stroke="#e11d48" />
        <text x="532" y="48" textAnchor="middle" fill="#e11d48" fontSize="10.2" fontWeight="700">{t('No-Return Trend Day (Stand Aside)')}</text>
        <line x1="390" y1="68" x2="672" y2="68" stroke="var(--dp-amber)" strokeWidth="1.2" strokeDasharray="4 4" />
        <text x="394" y="63" fill="var(--dp-amber)" fontSize="8.5" className="mono">{t('00:00 Open (Never Revisited)')}</text>
        <polyline points="396,68 456,104 522,126 594,148 666,162" fill="none" stroke="#e11d48" strokeWidth="2.8" />
        <text x="532" y="168" textAnchor="middle" fill="var(--dp-ink)" fontSize="8.8">{t('Do not chase or delete filter late')}</text>
      </svg>
      <figcaption className="dp-caption">
        {t('Midnight and 08:30 opens are reference anchors, not mandatory return targets; skipping a no-return trend keeps rule testing honest.')}
      </figcaption>
    </figure>
  );
};

export const DailyProfilesCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [midnightOpen, setMidnightOpen] = useState(110);
  const [ny0830Open, setNy0830Open] = useState(111);
  const [sessionHigh, setSessionHigh] = useState(114);
  const [sessionLow, setSessionLow] = useState(104);
  const [currentPrice, setCurrentPrice] = useState(108);
  const [plannedBias, setPlannedBias] = useState<DailyBiasFilter>('bullish');

  const analysis = analyzeDailyPo3({
    midnightOpen,
    ny0830Open,
    sessionHigh,
    sessionLow,
    currentPrice,
    plannedBias,
  });

  return (
    <figure className="dp-card" data-dp-figure="calculator">
      <div className="dp-card-head">
        <div className="dp-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Live PO3 Midnight Open & 08:30 Filter Evaluator (Synthetic Units)')}</span>
        </div>
        <span className="dp-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="dp-controls">
          <label className="dp-field">
            <span>{t('00:00 Midnight Open')}</span>
            <input type="number" value={midnightOpen} onChange={(e) => setMidnightOpen(Number(e.target.value))} />
          </label>
          <label className="dp-field">
            <span>{t('08:30 ET Open')}</span>
            <input type="number" value={ny0830Open} onChange={(e) => setNy0830Open(Number(e.target.value))} />
          </label>
          <label className="dp-field">
            <span>{t('Session High')}</span>
            <input type="number" value={sessionHigh} onChange={(e) => setSessionHigh(Number(e.target.value))} />
          </label>
          <label className="dp-field">
            <span>{t('Session Low')}</span>
            <input type="number" value={sessionLow} onChange={(e) => setSessionLow(Number(e.target.value))} />
          </label>
          <label className="dp-field">
            <span>{t('Current Price')}</span>
            <input type="number" value={currentPrice} onChange={(e) => setCurrentPrice(Number(e.target.value))} />
          </label>
          <label className="dp-field">
            <span>{t('Planned Direction')}</span>
            <select value={plannedBias} onChange={(e) => setPlannedBias(e.target.value as DailyBiasFilter)}>
              <option value="bullish">{t('Bullish (Look Below Open)')}</option>
              <option value="bearish">{t('Bearish (Look Above Open)')}</option>
            </select>
          </label>
        </div>
      )}

      <div className="dp-metrics">
        <div className="dp-metric">
          <span className="dp-metric-label">{t('vs. 00:00 Midnight Open')}</span>
          <span className="dp-metric-val">
            {!analysis.valid
              ? '—'
              : analysis.midDiff === 0
                ? t('At 00:00 Midnight Open (0.00)')
                : analysis.midDiff > 0
                  ? `+${analysis.midDiff} ${t('above 00:00 Open')}`
                  : `${analysis.midDiff} ${t('below 00:00 Open')}`}
          </span>
        </div>
        <div className="dp-metric">
          <span className="dp-metric-label">{t('vs. 08:30 ET Open')}</span>
          <span className="dp-metric-val">
            {!analysis.valid
              ? '—'
              : analysis.nyDiff === 0
                ? t('At 08:30 ET Open (0.00)')
                : analysis.nyDiff > 0
                  ? `+${analysis.nyDiff} ${t('above 08:30 Open')}`
                  : `${analysis.nyDiff} ${t('below 08:30 Open')}`}
          </span>
        </div>
        <div className="dp-metric">
          <span className="dp-metric-label">{t('Session Range %')} (50% = {analysis.midpoint})</span>
          <span className="dp-metric-val">{analysis.valid ? `${analysis.rangePct}%` : '—'}</span>
        </div>
      </div>

      <div className="dp-note">
        <strong>{t('Filter Check:')}</strong> {t(analysis.filterStatus)}. {t(analysis.guidance)}
      </div>
    </figure>
  );
};

export const DailyProfilesSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Log 00:00 NY Open',
      detail: 'Mark the first price at or after 00:00 America/New_York and define the overnight Asian range before London opens.',
    },
    {
      title: '2. Track London Window',
      detail: 'Observe whether London sweeps an Asian boundary or expands straight away—never assume a Judas reversal without displacement.',
    },
    {
      title: '3. Check 08:30 & 09:30 NY',
      detail: 'Apply your open filter honestly: if price never revisits Midnight or 08:30 on a trend day, log a valid skip rather than chasing.',
    },
    {
      title: '4. Audit Post-Session',
      detail: 'Keep trend days, NY reversals, consolidation days, and no-return days together in one neutral journal.',
    },
  ];

  return (
    <figure className="dp-card" data-dp-figure="sequence">
      <div className="dp-card-head">
        <div className="dp-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Daily PO3 Execution & Logging Sequence')}</span>
        </div>
        <span className="dp-badge">{t('Session Flow')}</span>
      </div>
      <div className="dp-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            className={`dp-step-btn ${step === idx ? 'active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <strong>{t(item.title)}</strong>
          </button>
        ))}
      </div>
      <div className="dp-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const DailyProfilesChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Retrospective Wick Labeling',
      body: 'Seeing a finished daily wick at 17:00 ET and pretending the Judas turn was obvious in real time.',
    },
    {
      title: 'Chasing No-Return Days',
      body: 'Deleting your 00:00 or 08:30 open filter mid-day after price runs without pulling back.',
    },
    {
      title: 'Unverified Ratio Myths',
      body: 'Repeating 70% Tuesday or fixed 20%/38.2% London Close pullback claims without an audited dataset.',
    },
  ];
  const gates = [
    'Chart clock confirmed as DST-aware America/New_York (never fixed EST year-round).',
    '00:00 Midnight Open and 08:30 ET Open logged before searching for NY AM entries.',
    'Daily open filter kept separate from higher-timeframe 50% dealing-range equilibrium.',
    'Both Classic PO3 continuation and NY Reversal scenarios listed before 08:30 ET.',
    'Consolidation and no-return sessions retained inside the sample denominator.',
    'Displacement and market structure shift required after any sweep—never blind fade.',
  ];
  const [checked, setChecked] = useState<boolean[]>(gates.map((_, i) => i < 2));

  return (
    <figure className="dp-card" data-dp-figure="checklist">
      <div className="dp-card-head">
        <div className="dp-card-title">
          <ShieldAlert size={16} aria-hidden="true" />
          <span>{t('Three Daily-PO3 Traps & Six Research Verification Gates')}</span>
        </div>
        <span className="dp-badge">{t('Audit Gate')}</span>
      </div>
      <div className="dp-traps">
        {traps.map((tr) => (
          <div key={tr.title} className="dp-trap-card">
            <div className="dp-trap-title">{t(tr.title)}</div>
            <div className="dp-trap-body">{t(tr.body)}</div>
          </div>
        ))}
      </div>
      <div className="dp-check-list">
        {gates.map((g, i) => (
          <label key={g} className="dp-check-item">
            <input
              type="checkbox"
              disabled={staticOnly}
              checked={checked[i]}
              onChange={() => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)))}
            />
            <CheckSquare size={15} aria-hidden="true" />
            <span>{t(g)}</span>
          </label>
        ))}
      </div>
    </figure>
  );
};
