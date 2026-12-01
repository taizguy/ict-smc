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
import { evaluateTimeframeAlignment, type TradingHorizon } from '../utils/timeframeSelectionMath';

export const TimeframeSelectionHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="tfs-card" data-tfs-figure="hero">
      <div className="tfs-card-head">
        <div className="tfs-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('3-Horizon Timeframe Pairing Matrix (Context → Bridge → Trigger)')}</span>
        </div>
        <span className="tfs-badge">{t('Scale Discipline')}</span>
      </div>
      <svg
        viewBox="0 0 720 225"
        className="tfs-svg"
        role="img"
        aria-label={t('Three timeframe alignment stacks for swing trading, day trading, and session scalping')}
      >
        <rect x="12" y="12" width="696" height="201" rx="10" fill="var(--rr-paper)" stroke="var(--tfs-border)" />

        <rect x="28" y="34" width="664" height="46" rx="8" fill="#0284c718" stroke="#0284c7" />
        <text x="46" y="54" fill="#0284c7" fontSize="11.5" fontWeight="700">{t('Swing / Position Stack')}</text>
        <text x="46" y="70" fill="var(--tfs-ink)" fontSize="10.5" className="mono">{t('Weekly / Daily (Context)  →  4H (Bridge)  →  1H (Execution Trigger)')}</text>

        <rect x="28" y="92" width="664" height="46" rx="8" fill="#05966918" stroke="#059669" />
        <text x="46" y="112" fill="#059669" fontSize="11.5" fontWeight="700">{t('Intraday Day-Trade Stack')}</text>
        <text x="46" y="128" fill="var(--tfs-ink)" fontSize="10.5" className="mono">{t('Daily / 4H (Context)  →  1H (Bridge)  →  15m / 5m (Execution Trigger)')}</text>

        <rect x="28" y="150" width="664" height="46" rx="8" fill="#d9770618" stroke="#d97706" />
        <text x="46" y="170" fill="#d97706" fontSize="11.5" fontWeight="700">{t('Session Scalp Stack')}</text>
        <text x="46" y="186" fill="var(--tfs-ink)" fontSize="10.5" className="mono">{t('4H / 1H (Context)  →  15m (Bridge)  →  5m / 1m (Kill Zone Trigger)')}</text>
      </svg>
      <figcaption className="tfs-caption">
        {t('Select one 3-chart stack matched to your holding period and never widen a lower-timeframe stop to a higher-timeframe level mid-trade.')}
      </figcaption>
    </figure>
  );
};

export const TimeframeSponsorshipDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="tfs-card" data-tfs-figure="sponsorship">
      <div className="tfs-card-head">
        <div className="tfs-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Sample-Relative Displacement vs. Overlapping Chop')}</span>
        </div>
        <span className="tfs-badge">{t('Observable Geometry')}</span>
      </div>
      <svg
        viewBox="0 0 720 225"
        className="tfs-svg"
        role="img"
        aria-label={t('Comparison of measured candle displacement leaving an FVG versus overlapping chop')}
      >
        <rect x="12" y="12" width="696" height="201" rx="10" fill="var(--rr-paper)" stroke="var(--tfs-border)" />

        <rect x="28" y="28" width="322" height="168" rx="8" fill="var(--tfs-surface)" stroke="var(--tfs-border)" />
        <text x="44" y="48" fill="#059669" fontSize="11.5" fontWeight="700">{t('Measured Displacement (≥1.8x Avg Body)')}</text>
        <rect x="70" y="132" width="22" height="28" fill="#64748b" />
        <rect x="118" y="82" width="24" height="68" fill="#059669" />
        <rect x="168" y="64" width="22" height="26" fill="#059669" />
        <rect x="108" y="96" width="110" height="22" rx="3" fill="#05966924" stroke="#059669" strokeDasharray="3 2" />
        <text x="225" y="111" fill="#059669" fontSize="9.5" className="mono">{t('3-Bar FVG')}</text>
        <text x="44" y="182" fill="var(--tfs-muted)" fontSize="9.5">{t('Geometry is measurable; bank identity is NOT visible.')}</text>

        <rect x="370" y="28" width="322" height="168" rx="8" fill="var(--tfs-surface)" stroke="var(--tfs-border)" />
        <text x="386" y="48" fill="#d97706" fontSize="11.5" fontWeight="700">{t('Overlapping Chop (<1.2x Avg Body)')}</text>
        <rect x="415" y="102" width="20" height="26" fill="#64748b" />
        <rect x="455" y="96" width="20" height="30" fill="#d97706" />
        <rect x="495" y="106" width="20" height="28" fill="#64748b" />
        <rect x="535" y="98" width="20" height="26" fill="#d97706" />
        <rect x="575" y="104" width="20" height="24" fill="#64748b" />
        <text x="386" y="182" fill="var(--tfs-muted)" fontSize="9.5">{t('Low expansion only—never proves institutions are absent.')}</text>
      </svg>
      <figcaption className="tfs-caption">
        {t('Define displacement numerically against a prior candle sample instead of projecting unverified participant narratives onto individual bars.')}
      </figcaption>
    </figure>
  );
};

export const TimeframeTrendlineDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="tfs-card" data-tfs-figure="trendline-phantom">
      <div className="tfs-card-head">
        <div className="tfs-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Trendline Phantom: Pre-Committed Pivots vs. Post-Hoc Redrawing')}</span>
        </div>
        <span className="tfs-badge">{t('Section 39.3 Rule')}</span>
      </div>
      <svg
        viewBox="0 0 720 220"
        className="tfs-svg"
        role="img"
        aria-label={t('Pre-committed trendline pivots with wick vs close breach outcomes')}
      >
        <rect x="12" y="12" width="696" height="196" rx="10" fill="var(--rr-paper)" stroke="var(--tfs-border)" />

        <line x1="66" y1="156" x2="430" y2="92" stroke="#0284c7" strokeWidth="2" />
        <circle cx="110" cy="148" r="4.5" fill="#0284c7" />
        <text x="102" y="172" fill="#0284c7" fontSize="9.5" fontWeight="700">{t('Pivot 1 (Logged)')}</text>
        <circle cx="240" cy="125" r="4.5" fill="#0284c7" />
        <text x="232" y="149" fill="#0284c7" fontSize="9.5" fontWeight="700">{t('Pivot 2 (Logged)')}</text>

        <polyline points="80,122 110,148 165,98 240,125 305,74 362,118 415,62" fill="none" stroke="#059669" strokeWidth="2.4" />
        <circle cx="362" cy="118" r="5" fill="#d97706" />
        <text x="374" y="122" fill="#d97706" fontSize="9.5" fontWeight="700">{t('Wick Breach vs. Close Rule')}</text>

        <rect x="466" y="34" width="222" height="152" rx="8" fill="var(--tfs-surface)" stroke="var(--tfs-border)" />
        <text x="480" y="56" fill="var(--tfs-ink)" fontSize="11" fontWeight="700">{t('Log All 3 Outcomes:')}</text>
        <text x="480" y="82" fill="#059669" fontSize="10">{t('1. Reversal after breach')}</text>
        <text x="480" y="106" fill="#e11d48" fontSize="10">{t('2. Clean continuation break')}</text>
        <text x="480" y="130" fill="var(--tfs-muted)" fontSize="10">{t('3. Dull chop / no follow-through')}</text>
        <text x="480" y="164" fill="#d97706" fontSize="9.5" fontWeight="700">{t('Never move pivots afterward')}</text>
      </svg>
      <figcaption className="tfs-caption">
        {t('Select pivots and wick-vs.-close breach criteria before price hits the trendline, then track reversals, continuations, and failures evenly.')}
      </figcaption>
    </figure>
  );
};

export const TimeframeTrapDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="tfs-card" data-tfs-figure="retail-trap">
      <div className="tfs-card-head">
        <div className="tfs-card-title">
          <BarChart2 size={16} aria-hidden="true" />
          <span>{t('Synthetic ES Conflict: 5m Bullish Neckline Into 4H Bearish FVG (5,840–5,855)')}</span>
        </div>
        <span className="tfs-badge">{t('Synthetic Example')}</span>
      </div>
      <svg
        viewBox="0 0 720 235"
        className="tfs-svg"
        role="img"
        aria-label={t('Synthetic ES 5m inverse head and shoulders neckline rallying straight into an unmitigated 4H bearish FVG')}
      >
        <rect x="12" y="12" width="696" height="211" rx="10" fill="var(--rr-paper)" stroke="var(--tfs-border)" />

        {/* 4H Bearish FVG ceiling */}
        <rect x="52" y="42" width="616" height="44" rx="5" fill="#e11d4822" stroke="#e11d48" />
        <text x="64" y="68" fill="#e11d48" fontSize="10.5" fontWeight="700" className="mono">{t('4H Bearish FVG Ceiling: 5,840.00 – 5,855.00')}</text>

        {/* 5m Neckline */}
        <line x1="52" y1="126" x2="430" y2="126" stroke="#0891b2" strokeDasharray="4 3" />
        <text x="64" y="120" fill="#0891b2" fontSize="10" className="mono">{t('5m Retail Neckline (5,836.00)')}</text>

        {/* Synthetic path: LS, Head, RS -> break -> slam into 4H FVG -> roll over */}
        <polyline
          points="74,158 122,126 176,188 228,126 276,154 338,76 410,64 510,162 624,198"
          fill="none"
          stroke="#e11d48"
          strokeWidth="2.6"
        />
        <circle cx="338" cy="76" r="5" fill="#d97706" />
        <text x="298" y="104" textAnchor="end" fill="#d97706" fontSize="9.5" fontWeight="700">{t('5m Buyers Enter Below 4H Ceiling')}</text>
        <text x="494" y="182" textAnchor="end" fill="#e11d48" fontSize="9.5" fontWeight="700">{t('HTF Resistance Rejects')}</text>
      </svg>
      <figcaption className="tfs-caption">
        {t('Invented ES study levels: checking the 4H chart before executing a 5m breakout prevents buying directly beneath an unmitigated higher-timeframe FVG.')}
      </figcaption>
    </figure>
  );
};

export const TimeframeSelectionSequence: React.FC<{ staticOnly?: boolean }> = () => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const stages = [
    {
      title: '1. Fix Your 3-Chart Stack',
      detail:
        'Pick Swing (W1/D1 → 4H → 1H), Day Trade (D1/4H → 1H → 15m/5m), or Scalp (4H/1H → 15m → 5m/1m) before looking for patterns.',
    },
    {
      title: '2. Map Opposing HTF Obstacles',
      detail:
        'Mark unmitigated HTF FVGs, Order Blocks, and Liquidity Pools that could block a lower-timeframe setup.',
    },
    {
      title: '3. Measure Displacement Ratio',
      detail:
        'Compare the signal candle body against the prior 10–20 candles rather than assuming every sharp bar proves institutional sponsorship.',
    },
    {
      title: '4. Filter Traps & Log Equally',
      detail:
        'Pass on LTF necklines or trendlines colliding with HTF resistance, and log both continuations and reversals under pre-committed rules.',
    },
  ];

  return (
    <figure className="tfs-card" data-tfs-figure="sequence">
      <div className="tfs-card-head">
        <div className="tfs-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('4-Stage Timeframe Alignment & Trap Filter')}</span>
        </div>
        <span className="tfs-badge">{t(`Stage ${step + 1} / 4`)}</span>
      </div>
      <div className="tfs-btn-row">
        {stages.map((s, idx) => (
          <button
            key={s.title}
            type="button"
            className={`tfs-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            {t(s.title)}
          </button>
        ))}
      </div>
      <div className="tfs-stage-desc">
        <strong>{t(stages[step].title)}</strong>
        <span>{t(stages[step].detail)}</span>
      </div>
      <figcaption className="tfs-caption">
        {t('Follow one consistent scale ladder instead of switching timeframes to justify a directional preference.')}
      </figcaption>
    </figure>
  );
};

export const TimeframeSelectionCalculator: React.FC<{ staticOnly?: boolean }> = () => {
  const { t } = useTranslation();
  const [horizon, setHorizon] = useState<TradingHorizon>('day-trade');
  const [htfBias, setHtfBias] = useState<'bullish' | 'bearish' | 'neutral'>('bearish');
  const [ltfSetup, setLtfSetup] = useState<'bullish' | 'bearish'>('bullish');
  const [signalBody, setSignalBody] = useState(18);
  const [avgBody, setAvgBody] = useState(9);
  const [atRetailPattern, setAtRetailPattern] = useState(true);

  const res = evaluateTimeframeAlignment({
    horizon,
    htfBias,
    ltfSetup,
    signalCandleBody: signalBody,
    avgSampleBody: avgBody,
    atRetailPattern,
  });

  return (
    <figure className="tfs-card" data-tfs-figure="calculator">
      <div className="tfs-card-head">
        <div className="tfs-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Interactive Timeframe Stack & Trap Risk Evaluator')}</span>
        </div>
        <span className="tfs-badge">{t(res.trapRisk)}</span>
      </div>
      <div className="tfs-calc-grid">
        <label className="tfs-field">
          <span>{t('Trading Horizon')}</span>
          <select value={horizon} onChange={(e) => setHorizon(e.target.value as TradingHorizon)}>
            <option value="position-swing">{t('Swing / Position')}</option>
            <option value="day-trade">{t('Intraday Day Trade')}</option>
            <option value="intraday-scalp">{t('Session Scalp')}</option>
          </select>
        </label>
        <label className="tfs-field">
          <span>{t('HTF Context Bias')}</span>
          <select value={htfBias} onChange={(e) => setHtfBias(e.target.value as 'bullish' | 'bearish' | 'neutral')}>
            <option value="bullish">{t('Bullish HTF')}</option>
            <option value="bearish">{t('Bearish HTF')}</option>
            <option value="neutral">{t('Neutral / Conflicted')}</option>
          </select>
        </label>
        <label className="tfs-field">
          <span>{t('LTF Setup Direction')}</span>
          <select value={ltfSetup} onChange={(e) => setLtfSetup(e.target.value as 'bullish' | 'bearish')}>
            <option value="bullish">{t('Bullish LTF Signal')}</option>
            <option value="bearish">{t('Bearish LTF Signal')}</option>
          </select>
        </label>
        <label className="tfs-field">
          <span>{t('Signal Candle Body (pts)')}</span>
          <input type="number" step="0.5" min="0" value={signalBody} onChange={(e) => setSignalBody(Number(e.target.value))} />
        </label>
        <label className="tfs-field">
          <span>{t('Prior Sample Avg Body (pts)')}</span>
          <input type="number" step="0.5" min="0.5" value={avgBody} onChange={(e) => setAvgBody(Number(e.target.value))} />
        </label>
        <label className="tfs-field">
          <span>{t('At Retail Neckline / Trendline?')}</span>
          <select value={atRetailPattern ? 'yes' : 'no'} onChange={(e) => setAtRetailPattern(e.target.value === 'yes')}>
            <option value="yes">{t('Yes — Retail Pattern Present')}</option>
            <option value="no">{t('No — Clean Structural Level')}</option>
          </select>
        </label>
      </div>

      <div className="tfs-metrics-row">
        <div className="tfs-metric">
          <div className="tfs-metric-label">{t('Recommended Stack')}</div>
          <div className="tfs-metric-val">{res.htfChart} → {res.ltfChart}</div>
        </div>
        <div className="tfs-metric">
          <div className="tfs-metric-label">{t('Scale Ratio')}</div>
          <div className="tfs-metric-val">{res.ratioSpread}</div>
        </div>
        <div className="tfs-metric">
          <div className="tfs-metric-label">{t('Displacement Ratio')}</div>
          <div className="tfs-metric-val">{res.displacementRatio.toFixed(2)}x ({t(res.sponsorshipStatus)})</div>
        </div>
        <div className="tfs-metric">
          <div className="tfs-metric-label">{t('Trap Assessment')}</div>
          <div className="tfs-metric-val">{t(res.trapRisk)}</div>
        </div>
      </div>

      <div className="tfs-stage-desc">
        <strong>{t('Alignment Guidance')}</strong>
        <span>{t(res.guidance)}</span>
      </div>
      <figcaption className="tfs-caption">
        {t('Sample-relative displacement compares candle size against prior bars; it never verifies institutional order identities.')}
      </figcaption>
    </figure>
  );
};

export const TimeframeSelectionChecklist: React.FC<{ staticOnly?: boolean }> = () => {
  const { t } = useTranslation();
  const items = [
    'Locked one 2–3 timeframe stack matched to the intended holding period',
    'Recorded what higher-timeframe evidence would contradict the initial bias',
    'Verified that no opposing HTF FVG or Order Block sits directly ahead of entry',
    'Measured displacement relative to a prior candle sample (not post-hoc labels)',
    'Logged trendline or neckline pivots and wick-vs.-close rule BEFORE breach',
    'Kept LTF invalidation fixed—never widened stops to an HTF swing after entry',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const done = checked.filter(Boolean).length;

  return (
    <figure className="tfs-card" data-tfs-figure="checklist">
      <div className="tfs-card-head">
        <div className="tfs-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate Anti-Timeframe-Hopping Checklist')}</span>
        </div>
        <span className="tfs-badge">{done} / {items.length}</span>
      </div>
      <div className="tfs-checklist">
        {items.map((item, idx) => (
          <label key={item} className="tfs-check-item">
            <input
              type="checkbox"
              checked={checked[idx]}
              onChange={() =>
                setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)))
              }
            />
            <span>{t(item)}</span>
          </label>
        ))}
      </div>
      <div className="tfs-meter-track" aria-hidden="true">
        <div className="tfs-meter-fill" style={{ width: `${(done / items.length) * 100}%` }} />
      </div>
      <figcaption className="tfs-caption">
        {t('Consistent scale discipline keeps higher-timeframe context honest without turning into confirmation bias.')}
      </figcaption>
    </figure>
  );
};
