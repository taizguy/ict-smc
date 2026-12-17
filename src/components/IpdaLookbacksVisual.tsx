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
import { calculateIpdaMetrics } from '../utils/ipdaLookbacksMath';

export const IpdaHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ipda-card" data-ipda-figure="hero">
      <div className="ipda-card-head">
        <div className="ipda-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Nested 20 / 40 / 60 Trading-Day Lookback Ladder (Synthetic EUR/USD)')}</span>
        </div>
        <span className="ipda-badge">{t('Synthetic Example')}</span>
      </div>
      <svg
        viewBox="0 0 720 250"
        className="ipda-svg"
        role="img"
        aria-label={t('Nested 60-day, 40-day, and 20-day IPDA lookback ranges with equilibrium levels')}
      >
        <rect x="12" y="12" width="696" height="226" rx="10" fill="var(--rr-paper)" stroke="var(--ipda-border)" />

        {/* 60-Day */}
        <rect x="44" y="34" width="620" height="172" rx="8" fill="#7c3aed14" stroke="#7c3aed" />
        <text x="58" y="54" fill="#7c3aed" fontSize="11" fontWeight="700" className="mono">{t('60-Day Window (~1 Quarter): 1.0720 – 1.1120 (EQ 1.0920)')}</text>

        {/* 40-Day */}
        <rect x="220" y="70" width="428" height="120" rx="8" fill="#0891b218" stroke="#0891b2" />
        <text x="234" y="90" fill="#0891b2" fontSize="10.5" fontWeight="700" className="mono">{t('40-Day (~2 Mo): 1.0760 – 1.1040 (EQ 1.0900)')}</text>

        {/* 20-Day */}
        <rect x="398" y="106" width="234" height="68" rx="8" fill="#05966920" stroke="#059669" />
        <text x="412" y="126" fill="#059669" fontSize="10.5" fontWeight="700" className="mono">{t('20-Day (~1 Mo): 1.0800 – 1.1000')}</text>
        <text x="412" y="148" fill="var(--ipda-ink)" fontSize="10" className="mono">{t('EQ 1.0900 | Current 1.0870 (Discount)')}</text>

        {/* Anchor */}
        <line x1="664" y1="28" x2="664" y2="214" stroke="#d97706" strokeWidth="2.5" />
        <text x="656" y="226" textAnchor="end" fill="#d97706" fontSize="10" fontWeight="700">{t('Anchor Date (Incomplete Day Excluded)')}</text>
      </svg>
      <figcaption className="ipda-caption">
        {t('All three lookbacks count completed trading days to the left of your stated anchor date, mapping nested Premium/Discount partitions.')}
      </figcaption>
    </figure>
  );
};

export const IpdaQuarterlyShiftDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ipda-card" data-ipda-figure="quarterly-shift">
      <div className="ipda-card-head">
        <div className="ipda-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Calendar Quarters vs. Rolling Observation Shifts (Section 41.1)')}</span>
        </div>
        <span className="ipda-badge">{t('3 Outcome Branches')}</span>
      </div>
      <svg
        viewBox="0 0 720 225"
        className="ipda-svg"
        role="img"
        aria-label={t('Comparison showing quarterly shifts do not always match fixed calendar months and can reverse, delay, or fail')}
      >
        <rect x="12" y="12" width="696" height="201" rx="10" fill="var(--rr-paper)" stroke="var(--ipda-border)" />

        <line x1="48" y1="62" x2="672" y2="62" stroke="var(--ipda-border)" strokeWidth="1.5" />
        {[
          { x: 90, lbl: 'Mar' },
          { x: 260, lbl: 'Jun' },
          { x: 430, lbl: 'Sep' },
          { x: 600, lbl: 'Dec' },
        ].map((m) => (
          <g key={m.lbl}>
            <line x1={m.x} y1="52" x2={m.x} y2="72" stroke="var(--ipda-muted)" />
            <text x={m.x} y="44" textAnchor="middle" fill="var(--ipda-muted)" fontSize="10" className="mono">{t(m.lbl)}</text>
          </g>
        ))}

        <rect x="44" y="86" width="200" height="106" rx="8" fill="#05966916" stroke="#059669" />
        <text x="144" y="108" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="700">{t('Clean Shift')}</text>
        <text x="144" y="132" textAnchor="middle" fill="var(--ipda-ink)" fontSize="9.5">{t('Swing + displacement +')}</text>
        <text x="144" y="148" textAnchor="middle" fill="var(--ipda-ink)" fontSize="9.5">{t('logged invalidation holds')}</text>
        <text x="144" y="176" textAnchor="middle" fill="#059669" fontSize="9.5">{t('May occur off-calendar')}</text>

        <rect x="260" y="86" width="200" height="106" rx="8" fill="#d9770616" stroke="#d97706" />
        <text x="360" y="108" textAnchor="middle" fill="#d97706" fontSize="11" fontWeight="700">{t('Delayed / Consolidating')}</text>
        <text x="360" y="132" textAnchor="middle" fill="var(--ipda-ink)" fontSize="9.5">{t('Range extends past')}</text>
        <text x="360" y="148" textAnchor="middle" fill="var(--ipda-ink)" fontSize="9.5">{t('90–120 calendar days')}</text>
        <text x="360" y="176" textAnchor="middle" fill="#d97706" fontSize="9.5">{t('No forced reversal clock')}</text>

        <rect x="476" y="86" width="200" height="106" rx="8" fill="#e11d4816" stroke="#e11d48" />
        <text x="576" y="108" textAnchor="middle" fill="#e11d48" fontSize="11" fontWeight="700">{t('Failed Shift / Continuation')}</text>
        <text x="576" y="132" textAnchor="middle" fill="var(--ipda-ink)" fontSize="9.5">{t('Initial shift breaks')}</text>
        <text x="576" y="148" textAnchor="middle" fill="var(--ipda-ink)" fontSize="9.5">{t('prior invalidation swing')}</text>
        <text x="576" y="176" textAnchor="middle" fill="#e11d48" fontSize="9.5">{t('Retain in sample logs')}</text>
      </svg>
      <figcaption className="ipda-caption">
        {t('Delivery changes do not adhere strictly to March/June/September/December dates; always log delayed and failed candidates alongside clean shifts.')}
      </figcaption>
    </figure>
  );
};

export const IpdaCastForwardDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ipda-card" data-ipda-figure="cast-forward">
      <div className="ipda-card-head">
        <div className="ipda-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Look Back (20/40/60 Days Left) & Cast Forward (Open Float Horizon)')}</span>
        </div>
        <span className="ipda-badge">{t('Time Symmetry')}</span>
      </div>
      <svg
        viewBox="0 0 720 220"
        className="ipda-svg"
        role="img"
        aria-label={t('IPDA look back 20, 40, 60 days left of anchor and cast forward 20, 40, 60 days right')}
      >
        <rect x="12" y="12" width="696" height="196" rx="10" fill="var(--rr-paper)" stroke="var(--ipda-border)" />

        <rect x="40" y="42" width="308" height="130" rx="8" fill="#7c3aed14" stroke="#7c3aed" />
        <text x="194" y="64" textAnchor="middle" fill="#7c3aed" fontSize="11.5" fontWeight="700">{t('Look Back Left (-60 / -40 / -20 Days)')}</text>
        <text x="194" y="92" textAnchor="middle" fill="var(--ipda-ink)" fontSize="10">{t('Mark observable highs, lows & FVGs')}</text>
        <text x="194" y="114" textAnchor="middle" fill="var(--ipda-muted)" fontSize="9.5">{t('Exclude live incomplete session')}</text>
        <text x="194" y="150" textAnchor="middle" fill="#7c3aed" fontSize="10" className="mono">{t('Observed Prices Only')}</text>

        <line x1="360" y1="30" x2="360" y2="188" stroke="#d97706" strokeWidth="2.8" />
        <text x="360" y="200" textAnchor="middle" fill="#d97706" fontSize="10" fontWeight="700">{t('Anchor Date (1st Session of Month)')}</text>

        <rect x="372" y="42" width="308" height="130" rx="8" fill="#0891b214" stroke="#0891b2" strokeDasharray="5 3" />
        <text x="526" y="64" textAnchor="middle" fill="#0891b2" fontSize="11.5" fontWeight="700">{t('Cast Forward Right (+20 / +40 / +60 Days)')}</text>
        <text x="526" y="92" textAnchor="middle" fill="var(--ipda-ink)" fontSize="10">{t('Track reactions at projected levels')}</text>
        <text x="526" y="114" textAnchor="middle" fill="var(--ipda-muted)" fontSize="9.5">{t('Open Float = inferred resting interest')}</text>
        <text x="526" y="150" textAnchor="middle" fill="#0891b2" fontSize="10" className="mono">{t('Order book NOT visible on OHLC')}</text>
      </svg>
      <figcaption className="ipda-caption">
        {t('Mark prior extremes from fixed historical data left of the anchor before casting forward—never cherry-pick a rolling window afterward.')}
      </figcaption>
    </figure>
  );
};

export const IpdaAllocationDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ipda-card" data-ipda-figure="allocation">
      <div className="ipda-card-head">
        <div className="ipda-card-title">
          <BarChart2 size={16} aria-hidden="true" />
          <span>{t('Allocation Denominator Rule: Allocated Sleeve vs. Whole Account')}</span>
        </div>
        <span className="ipda-badge">{t('Risk Arithmetic')}</span>
      </div>
      <svg
        viewBox="0 0 720 200"
        className="ipda-svg"
        role="img"
        aria-label={t('Comparison of 2 percent risk on a 25 percent sleeve versus 2 percent of total account equity')}
      >
        <rect x="12" y="12" width="696" height="176" rx="10" fill="var(--rr-paper)" stroke="var(--ipda-border)" />

        <rect x="34" y="34" width="652" height="44" rx="8" fill="var(--ipda-surface)" stroke="var(--ipda-border)" />
        <text x="52" y="61" fill="var(--ipda-ink)" fontSize="11.5" fontWeight="700" className="mono">{t('Total Account Equity = $100,000')}</text>

        <rect x="34" y="94" width="316" height="72" rx="8" fill="#05966918" stroke="#059669" />
        <text x="50" y="116" fill="#059669" fontSize="11" fontWeight="700">{t('25% Allocated Sleeve ($25,000)')}</text>
        <text x="50" y="138" fill="var(--ipda-ink)" fontSize="10.5" className="mono">{t('2% of Sleeve = $500 cash risk')}</text>
        <text x="50" y="156" fill="#059669" fontSize="10" fontWeight="700" className="mono">{t('= 0.50% of Whole Account')}</text>

        <rect x="370" y="94" width="316" height="72" rx="8" fill="#e11d4818" stroke="#e11d48" />
        <text x="386" y="116" fill="#e11d48" fontSize="11" fontWeight="700">{t('Whole-Account Denominator ($100,000)')}</text>
        <text x="386" y="138" fill="var(--ipda-ink)" fontSize="10.5" className="mono">{t('2% of Account = $2,000 cash risk')}</text>
        <text x="386" y="156" fill="#e11d48" fontSize="10" fontWeight="700">{t('Plus gap, swap & correlated exposure')}</text>
      </svg>
      <figcaption className="ipda-caption">
        {t('Always compute potential cash loss against your whole-account denominator and remember stop orders do not guarantee exact fills.')}
      </figcaption>
    </figure>
  );
};

export const IpdaLookbacksSequence: React.FC<{ staticOnly?: boolean }> = () => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const stages = [
    {
      title: '1. Fix Anchor & Trading Calendar',
      detail:
        'Select a fixed anchor date (e.g., first trading day of the closed month), document the feed calendar, and exclude the incomplete current bar.',
    },
    {
      title: '2. Measure 20 / 40 / 60 Extremes',
      detail:
        'Record the highest high, lowest low, and 50% Equilibrium for each nested window using only data available at that date.',
    },
    {
      title: '3. Cast Forward & Separate Evidence',
      detail:
        'Project the 20/40/60 boundaries forward while keeping measurable price breaches separate from inferred Open Float stop clusters.',
    },
    {
      title: '4. Size by True Cash Denominator',
      detail:
        'Calculate cash loss across correlated positions, financing costs, contract increments, and overnight gap slippage before entering.',
    },
  ];

  return (
    <figure className="ipda-card" data-ipda-figure="sequence">
      <div className="ipda-card-head">
        <div className="ipda-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('4-Stage IPDA Lookback & Position-Risk Workflow')}</span>
        </div>
        <span className="ipda-badge">{t(`Stage ${step + 1} / 4`)}</span>
      </div>
      <div className="ipda-btn-row">
        {stages.map((s, idx) => (
          <button
            key={s.title}
            type="button"
            className={`ipda-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            {t(s.title)}
          </button>
        ))}
      </div>
      <div className="ipda-stage-desc">
        <strong>{t(stages[step].title)}</strong>
        <span>{t(stages[step].detail)}</span>
      </div>
      <figcaption className="ipda-caption">
        {t('Reproducible anchors and explicit cash-risk math keep multi-week studies testable across unseen data.')}
      </figcaption>
    </figure>
  );
};

export const IpdaLookbacksCalculator: React.FC<{ staticOnly?: boolean }> = () => {
  const { t } = useTranslation();
  const [high20, setHigh20] = useState(1.1);
  const [low20, setLow20] = useState(1.08);
  const [high40, setHigh40] = useState(1.104);
  const [low40, setLow40] = useState(1.076);
  const [high60, setHigh60] = useState(1.112);
  const [low60, setLow60] = useState(1.072);
  const [currentPrice, setCurrentPrice] = useState(1.087);
  const [accountEquity, setAccountEquity] = useState(100000);
  const [allocatedSleevePct, setAllocatedSleevePct] = useState(25);
  const [riskOnSleevePct, setRiskOnSleevePct] = useState(2);

  const res = calculateIpdaMetrics({
    high20,
    low20,
    high40,
    low40,
    high60,
    low60,
    currentPrice,
    accountEquity,
    allocatedSleevePct,
    riskOnSleevePct,
  });

  return (
    <figure className="ipda-card" data-ipda-figure="calculator">
      <div className="ipda-card-head">
        <div className="ipda-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Interactive IPDA 20/40/60 Range & Sleeve-Risk Calculator')}</span>
        </div>
        <span className="ipda-badge">{t(res.zone60)}</span>
      </div>
      <div className="ipda-calc-grid">
        <label className="ipda-field">
          <span>{t('20-Day High / Low')}</span>
          <span style={{ display: 'flex', gap: '0.35rem' }}>
            <input type="number" step="0.001" value={high20} onChange={(e) => setHigh20(Number(e.target.value))} aria-label={t('20-Day High')} />
            <input type="number" step="0.001" value={low20} onChange={(e) => setLow20(Number(e.target.value))} aria-label={t('20-Day Low')} />
          </span>
        </label>
        <label className="ipda-field">
          <span>{t('40-Day High / Low')}</span>
          <span style={{ display: 'flex', gap: '0.35rem' }}>
            <input type="number" step="0.001" value={high40} onChange={(e) => setHigh40(Number(e.target.value))} aria-label={t('40-Day High')} />
            <input type="number" step="0.001" value={low40} onChange={(e) => setLow40(Number(e.target.value))} aria-label={t('40-Day Low')} />
          </span>
        </label>
        <label className="ipda-field">
          <span>{t('60-Day High / Low')}</span>
          <span style={{ display: 'flex', gap: '0.35rem' }}>
            <input type="number" step="0.001" value={high60} onChange={(e) => setHigh60(Number(e.target.value))} aria-label={t('60-Day High')} />
            <input type="number" step="0.001" value={low60} onChange={(e) => setLow60(Number(e.target.value))} aria-label={t('60-Day Low')} />
          </span>
        </label>
        <label className="ipda-field">
          <span>{t('Current Price')}</span>
          <input type="number" step="0.0005" value={currentPrice} onChange={(e) => setCurrentPrice(Number(e.target.value))} />
        </label>
        <label className="ipda-field">
          <span>{t('Account Equity ($)')}</span>
          <input type="number" step="1000" min="0" value={accountEquity} onChange={(e) => setAccountEquity(Number(e.target.value))} />
        </label>
        <label className="ipda-field">
          <span>{t('Allocated Sleeve (%)')}</span>
          <input type="number" step="5" min="1" max="100" value={allocatedSleevePct} onChange={(e) => setAllocatedSleevePct(Number(e.target.value))} />
        </label>
        <label className="ipda-field">
          <span>{t('Risk on Sleeve (%)')}</span>
          <input type="number" step="0.25" min="0.1" max="100" value={riskOnSleevePct} onChange={(e) => setRiskOnSleevePct(Number(e.target.value))} />
        </label>
      </div>

      <div className="ipda-metrics-row">
        <div className="ipda-metric">
          <div className="ipda-metric-label">{t('20-Day EQ / Zone')}</div>
          <div className="ipda-metric-val">{res.eq20.toFixed(4)} ({t(res.zone20)})</div>
        </div>
        <div className="ipda-metric">
          <div className="ipda-metric-label">{t('40-Day EQ / Zone')}</div>
          <div className="ipda-metric-val">{res.eq40.toFixed(4)} ({t(res.zone40)})</div>
        </div>
        <div className="ipda-metric">
          <div className="ipda-metric-label">{t('60-Day EQ / Zone')}</div>
          <div className="ipda-metric-val">{res.eq60.toFixed(4)} ({t(res.zone60)})</div>
        </div>
        <div className="ipda-metric">
          <div className="ipda-metric-label">{t('Cash Risk / True Account %')}</div>
          <div className="ipda-metric-val">${res.cashRisk.toFixed(2)} ({res.trueAccountRiskPct.toFixed(2)}%)</div>
        </div>
      </div>

      <div className="ipda-stage-desc">
        <strong>{t('Denominator Check')}</strong>
        <span>
          {allocatedSleevePct < 100
            ? t('{risk}% of a {sleeve}% allocated sleeve equals {trueRisk}% of total account equity (${cash}).')
                .replace('{risk}', Math.max(0, Math.min(100, riskOnSleevePct)).toFixed(1))
                .replace('{sleeve}', Math.max(0, Math.min(100, allocatedSleevePct)).toFixed(0))
                .replace('{trueRisk}', res.trueAccountRiskPct.toFixed(2))
                .replace('{cash}', res.cashRisk.toFixed(2))
            : t('With 100% of equity as the denominator, sleeve risk equals total account risk ({trueRisk}%).').replace(
                '{trueRisk}',
                res.trueAccountRiskPct.toFixed(2)
              )}
        </span>
      </div>
      <figcaption className="ipda-caption">
        {t('Equilibrium partitions chosen ranges only; always verify contract increments, correlated exposure, and overnight gap risk.')}
      </figcaption>
    </figure>
  );
};

export const IpdaLookbacksChecklist: React.FC<{ staticOnly?: boolean }> = () => {
  const { t } = useTranslation();
  const items = [
    'Stated the exact anchor date, trading calendar, and exclusion of the live incomplete bar',
    'Recorded 20-, 40-, and 60-trading-day highs, lows, and 50% Equilibriums beforehand',
    'Checked whether broker Sunday candles distort a raw 20/40/60 bar count',
    'Kept measurable range breaches separate from inferred Open Float stop theories',
    'Logged delayed, continuing, and failed quarterly shift examples alongside reversals',
    'Calculated potential cash loss using the whole-account denominator (not just sleeve %)',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const done = checked.filter(Boolean).length;

  return (
    <figure className="ipda-card" data-ipda-figure="checklist">
      <div className="ipda-card-head">
        <div className="ipda-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate IPDA Lookback & Position-Risk Checklist')}</span>
        </div>
        <span className="ipda-badge">{done} / {items.length}</span>
      </div>
      <div className="ipda-checklist">
        {items.map((item, idx) => (
          <label key={item} className="ipda-check-item">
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
      <div className="ipda-meter-track" aria-hidden="true">
        <div className="ipda-meter-fill" style={{ width: `${(done / items.length) * 100}%` }} />
      </div>
      <figcaption className="ipda-caption">
        {t('Testing identical lookback rules across unseen data beats retrofitting the cleanest historical window.')}
      </figcaption>
    </figure>
  );
};
