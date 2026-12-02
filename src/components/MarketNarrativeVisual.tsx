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
import {
  evaluateMarketNarrative,
  type LiquidityEvent,
  type LtfTriggerState,
  type NarrativeBias,
  type TimeWindowState,
} from '../utils/marketNarrativeMath';

export const MarketNarrativeHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="mn-card" data-mn-figure="hero">
      <div className="mn-card-head">
        <div className="mn-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Three-Pillar Narrative Architecture: Timeframe + Liquidity + Time')}</span>
        </div>
        <span className="mn-badge">{t('Framework Map')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="mn-svg"
        role="img"
        aria-label={t('Three pillars of market narrative: Timeframe Hierarchy, External and Internal Liquidity, and Active Killzone Time')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--mn-border)" />

        <rect x="26" y="30" width="208" height="145" rx="8" fill="#05966914" stroke="#059669" />
        <text x="130" y="54" textAnchor="middle" fill="#059669" fontSize="11.5" fontWeight="700">{t('1. Timeframe (Where)')}</text>
        <text x="130" y="84" textAnchor="middle" fill="var(--mn-ink)" fontSize="9.8">{t('HTF (W/D): Destination & Bias')}</text>
        <text x="130" y="108" textAnchor="middle" fill="var(--mn-ink)" fontSize="9.8">{t('ITF (4H/1H): Dealing Range')}</text>
        <text x="130" y="132" textAnchor="middle" fill="var(--mn-ink)" fontSize="9.8">{t('LTF (5m/1m): Execution Only')}</text>
        <text x="130" y="160" textAnchor="middle" fill="#059669" fontSize="9.2" className="mono">{t('Top-Down Order')}</text>

        <rect x="256" y="30" width="208" height="145" rx="8" fill="#0891b214" stroke="#0891b2" />
        <text x="360" y="54" textAnchor="middle" fill="#0891b2" fontSize="11.5" fontWeight="700">{t('2. Liquidity (Why)')}</text>
        <text x="360" y="84" textAnchor="middle" fill="var(--mn-ink)" fontSize="9.8">{t('ERL: Old Highs & Old Lows')}</text>
        <text x="360" y="108" textAnchor="middle" fill="var(--mn-ink)" fontSize="9.8">{t('IRL: Fair Value Gaps / Pivots')}</text>
        <text x="360" y="132" textAnchor="middle" fill="var(--mn-ink)" fontSize="9.8">{t('Cycle: Sweep -> Shift -> Draw')}</text>
        <text x="360" y="160" textAnchor="middle" fill="#0891b2" fontSize="9.2" className="mono">{t('ERL <-> IRL Path')}</text>

        <rect x="486" y="30" width="208" height="145" rx="8" fill="#d9770614" stroke="#d97706" />
        <text x="590" y="54" textAnchor="middle" fill="#d97706" fontSize="11.5" fontWeight="700">{t('3. Time (When)')}</text>
        <text x="590" y="84" textAnchor="middle" fill="var(--mn-ink)" fontSize="9.8">{t('London Open: 02:00–05:00 NY')}</text>
        <text x="590" y="108" textAnchor="middle" fill="var(--mn-ink)" fontSize="9.8">{t('NY AM: 07:00–10:00 NY')}</text>
        <text x="590" y="132" textAnchor="middle" fill="var(--mn-ink)" fontSize="9.8">{t('Macros & News Calendar Gate')}</text>
        <text x="590" y="160" textAnchor="middle" fill="#d97706" fontSize="9.2" className="mono">{t('America/New_York')}</text>
      </svg>
      <figcaption className="mn-caption">
        {t('A valid narrative unites Higher-Timeframe location, the next Liquidity draw, and an active Killzone window—with a clear invalidation level.')}
      </figcaption>
    </figure>
  );
};

export const MarketNarrativeTopDownDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="mn-card" data-mn-figure="top-down">
      <div className="mn-card-head">
        <div className="mn-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Top-Down Cascade: Daily/4H Context -> 1H Setup -> 5m Execution')}</span>
        </div>
        <span className="mn-badge">{t('3 Chart Tiers')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="mn-svg"
        role="img"
        aria-label={t('Three-tier chart cascade filtering from Daily/4H bias down to 1H dealing range and 5m MSS trigger')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--mn-border)" />

        <rect x="28" y="30" width="664" height="38" rx="7" fill="#05966918" stroke="#059669" />
        <text x="46" y="54" fill="#059669" fontSize="11" fontWeight="700">{t('Tier 1 — Daily / Weekly: Mark Untested Draw on Liquidity & HTF Invalidation')}</text>

        <rect x="78" y="80" width="564" height="38" rx="7" fill="#0891b218" stroke="#0891b2" />
        <text x="96" y="104" fill="#0891b2" fontSize="11" fontWeight="700">{t('Tier 2 — 4H / 1H: Frame Current Dealing Range, Discount/Premium & Session Highs/Lows')}</text>

        <rect x="138" y="130" width="444" height="38" rx="7" fill="#7c3aed18" stroke="#7c3aed" />
        <text x="156" y="154" fill="#7c3aed" fontSize="11" fontWeight="700">{t('Tier 3 — 15m / 5m / 1m: Demand MSS + Displacement FVG Inside Window')}</text>
      </svg>
      <figcaption className="mn-caption">
        {t('Never invert this pyramid by building a directional thesis from a 1-minute candle without higher-timeframe context.')}
      </figcaption>
    </figure>
  );
};

export const MarketNarrativeCycleDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="mn-card" data-mn-figure="erl-irl">
      <div className="mn-card-head">
        <div className="mn-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('The ERL <-> IRL Liquidity Cycle (Synthetic Bullish Narrative)')}</span>
        </div>
        <span className="mn-badge">{t('Synthetic Example')}</span>
      </div>
      <svg
        viewBox="0 0 720 220"
        className="mn-svg"
        role="img"
        aria-label={t('Synthetic price path sweeping external sell-side liquidity, displacing up to form an internal FVG, rebalancing it, and targeting opposing external buy-side liquidity')}
      >
        <rect x="10" y="10" width="700" height="200" rx="10" fill="var(--rr-paper)" stroke="var(--mn-border)" />
        {/* ERL High & Low lines */}
        <line x1="42" y1="54" x2="678" y2="54" stroke="#0891b2" strokeDasharray="5 3" />
        <text x="48" y="46" fill="#0891b2" fontSize="10" fontWeight="700">{t('Opposing ERL Objective (Old Buy-Side High)')}</text>

        <line x1="42" y1="168" x2="678" y2="168" stroke="#059669" strokeDasharray="5 3" />
        <text x="480" y="159" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">{t('Prior ERL Low Swept -> Invalidation Boundary Below')}</text>

        {/* IRL FVG zone */}
        <rect x="275" y="108" width="160" height="24" rx="4" fill="#7c3aed20" stroke="#7c3aed" />
        <text x="445" y="124" fill="#7c3aed" fontSize="9.8" fontWeight="700">{t('IRL Rebalance (Bullish FVG)')}</text>

        {/* Path */}
        <polyline
          points="66,136 135,180 235,88 320,120 420,92 565,46"
          fill="none"
          stroke="var(--mn-ink)"
          strokeWidth="2.6"
        />
        <circle cx="135" cy="180" r="4.5" fill="#059669" />
        <text x="135" y="199" textAnchor="middle" fill="#059669" fontSize="9.5" fontWeight="700">{t('1. ERL Sweep')}</text>
        <circle cx="320" cy="120" r="4.5" fill="#7c3aed" />
        <circle cx="565" cy="46" r="4.5" fill="#0891b2" />
        <text x="575" y="50" fill="#0891b2" fontSize="9.5" fontWeight="700">{t('3. Target Hit')}</text>
      </svg>
      <figcaption className="mn-caption">
        {t('Mapping whether price just swept ERL or rebalanced IRL keeps you aligned with the active leg instead of chasing exhausted candles.')}
      </figcaption>
    </figure>
  );
};

export const MarketNarrativeConflictDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="mn-card" data-mn-figure="conflict">
      <div className="mn-card-head">
        <div className="mn-card-title">
          <BarChart2 size={16} aria-hidden="true" />
          <span>{t('Handling Narrative Alignment, Intraday Pullbacks, and Invalidation')}</span>
        </div>
        <span className="mn-badge">{t('Decision Matrix')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="mn-svg"
        role="img"
        aria-label={t('Three narrative outcomes: Aligned execution, HTF pullback waiting, and invalidation suspension')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--mn-border)" />
        <rect x="26" y="28" width="208" height="128" rx="8" fill="#05966914" stroke="#059669" />
        <text x="130" y="54" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="700">{t('Aligned (4/4 Gates)')}</text>
        <text x="130" y="84" textAnchor="middle" fill="var(--mn-ink)" fontSize="9.6">{t('HTF + Liquidity + Killzone')}</text>
        <text x="130" y="106" textAnchor="middle" fill="var(--mn-ink)" fontSize="9.6">{t('+ LTF MSS/FVG confirmed')}</text>
        <text x="130" y="138" textAnchor="middle" fill="#059669" fontSize="9.2" className="mono">{t('Log setup & stop')}</text>

        <rect x="256" y="28" width="208" height="128" rx="8" fill="#d9770614" stroke="#d97706" />
        <text x="360" y="54" textAnchor="middle" fill="#d97706" fontSize="11" fontWeight="700">{t('Wait (Pullback / Time)')}</text>
        <text x="360" y="84" textAnchor="middle" fill="var(--mn-ink)" fontSize="9.6">{t('HTF bullish, 1H pulling back')}</text>
        <text x="360" y="106" textAnchor="middle" fill="var(--mn-ink)" fontSize="9.6">{t('or outside Killzone / pre-CPI')}</text>
        <text x="360" y="138" textAnchor="middle" fill="#d97706" fontSize="9.2" className="mono">{t('Alert at Discount POI')}</text>

        <rect x="486" y="28" width="208" height="128" rx="8" fill="#e11d4814" stroke="#e11d48" />
        <text x="590" y="54" textAnchor="middle" fill="#e11d48" fontSize="11" fontWeight="700">{t('Invalidated (Stand Aside)')}</text>
        <text x="590" y="84" textAnchor="middle" fill="var(--mn-ink)" fontSize="9.6">{t('HTF invalidation level closed')}</text>
        <text x="590" y="106" textAnchor="middle" fill="var(--mn-ink)" fontSize="9.6">{t('beyond stated boundary')}</text>
        <text x="590" y="138" textAnchor="middle" fill="#e11d48" fontSize="9.2" className="mono">{t('No revenge-flipping')}</text>
      </svg>
      <figcaption className="mn-caption">
        {t('Standing aside when Time is inactive or invalidation breaks protects capital and keeps sample data uncorrupted.')}
      </figcaption>
    </figure>
  );
};

export const MarketNarrativeSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: 'Step 1 — Define HTF Destination & Invalidation',
      detail: 'Inspect Daily and 4H charts to name the Draw on Liquidity (e.g., untested Previous Week High) and the structural low that would negate the idea.',
    },
    {
      title: 'Step 2 — Check Economic Calendar & Weekly Profile',
      detail: 'Verify high-impact news times (CPI, FOMC, NFP) so you do not build a quiet trend thesis right before a scheduled volatility release.',
    },
    {
      title: 'Step 3 — Wait for Killzone + Liquidity Sweep',
      detail: 'Allow London or NY AM Killzone time to bring price into your pre-marked HTF/ITF discount or premium array or sweep a session extreme.',
    },
    {
      title: 'Step 4 — Require LTF Confirmation (MSS + FVG)',
      detail: 'Drop to 5m/1m only after Steps 1–3 align, requiring displacement and a Market Structure Shift before logging execution.',
    },
  ];
  const current = steps[step];
  return (
    <figure className="mn-card" data-mn-figure="sequence">
      <div className="mn-card-head">
        <div className="mn-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Interactive 4-Step Pre-Session Narrative Builder')}</span>
        </div>
        <span className="mn-badge">{`${step + 1} / ${steps.length}`}</span>
      </div>
      {!staticOnly && (
        <div className="mn-btn-row" style={{ marginBottom: '0.75rem' }}>
          {steps.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              className={`mn-btn ${step === idx ? 'is-active' : ''}`}
              onClick={() => setStep(idx)}
            >
              {t(`Step ${idx + 1}`)}
            </button>
          ))}
        </div>
      )}
      <div className="mn-stage-desc">
        <strong>{t(current.title)}</strong>
        {t(current.detail)}
      </div>
      <figcaption className="mn-caption">
        {t('Follow Steps 1 through 4 from macro context down to execution—never start at Step 4.')}
      </figcaption>
    </figure>
  );
};

export const MarketNarrativeCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [htfBias, setHtfBias] = useState<NarrativeBias>('bullish');
  const [liquidityEvent, setLiquidityEvent] = useState<LiquidityEvent>('erl-swept');
  const [timeWindow, setTimeWindow] = useState<TimeWindowState>('killzone-macro');
  const [ltfTrigger, setLtfTrigger] = useState<LtfTriggerState>('mss-fvg-confirmed');
  const [majorNewsPending, setMajorNewsPending] = useState(false);

  const assessment = evaluateMarketNarrative({
    htfBias,
    liquidityEvent,
    timeWindow,
    ltfTrigger,
    majorNewsPending,
  });

  return (
    <figure className="mn-card" data-mn-figure="calculator">
      <div className="mn-card-head">
        <div className="mn-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Interactive Market Narrative Alignment Scorer')}</span>
        </div>
        <span className="mn-badge">{`${assessment.score} / ${assessment.maxScore}`}</span>
      </div>
      {!staticOnly && (
        <div className="mn-calc-grid">
          <label className="mn-field">
            <span>{t('HTF Bias (Daily / 4H)')}</span>
            <select value={htfBias} onChange={(e) => setHtfBias(e.target.value as NarrativeBias)}>
              <option value="bullish">{t('Bullish Draw')}</option>
              <option value="bearish">{t('Bearish Draw')}</option>
              <option value="neutral">{t('Neutral / Unclear')}</option>
            </select>
          </label>
          <label className="mn-field">
            <span>{t('Liquidity Event')}</span>
            <select value={liquidityEvent} onChange={(e) => setLiquidityEvent(e.target.value as LiquidityEvent)}>
              <option value="erl-swept">{t('ERL Swept at POI')}</option>
              <option value="irl-rebalanced">{t('IRL (FVG) Rebalanced')}</option>
              <option value="none">{t('None Yet')}</option>
            </select>
          </label>
          <label className="mn-field">
            <span>{t('Active Time Window')}</span>
            <select value={timeWindow} onChange={(e) => setTimeWindow(e.target.value as TimeWindowState)}>
              <option value="killzone-macro">{t('Killzone + Macro Active')}</option>
              <option value="killzone-open">{t('Killzone Active')}</option>
              <option value="off-hours">{t('Off-Hours / Lunch Chop')}</option>
            </select>
          </label>
          <label className="mn-field">
            <span>{t('LTF Confirmation')}</span>
            <select value={ltfTrigger} onChange={(e) => setLtfTrigger(e.target.value as LtfTriggerState)}>
              <option value="mss-fvg-confirmed">{t('MSS + Displacement FVG')}</option>
              <option value="touch-only">{t('Touch Only (No Shift)')}</option>
              <option value="invalidated">{t('Invalidation Breached')}</option>
            </select>
          </label>
          <label className="mn-field">
            <span>{t('High-Impact News Imminent')}</span>
            <select
              value={majorNewsPending ? 'yes' : 'no'}
              onChange={(e) => setMajorNewsPending(e.target.value === 'yes')}
            >
              <option value="no">{t('No (Clear Window)')}</option>
              <option value="yes">{t('Yes (CPI / FOMC / NFP Pending)')}</option>
            </select>
          </label>
        </div>
      )}
      <div className="mn-metrics-row">
        <div className="mn-metric">
          <div className="mn-metric-label">{t('Readiness Status')}</div>
          <div className="mn-metric-val">{t(assessment.readiness.toUpperCase())}</div>
        </div>
        <div className="mn-metric">
          <div className="mn-metric-label">{t('Active Cycle')}</div>
          <div className="mn-metric-val">{t(assessment.targetCycle)}</div>
        </div>
      </div>
      <div className="mn-stage-desc">
        <strong>{t(assessment.actionSummary)}</strong>
        {t(assessment.invalidationNote)}
      </div>
      <figcaption className="mn-caption">
        {t('Test how missing Time, missing Liquidity sweep, or imminent CPI/FOMC shifts readiness from Aligned to Wait or Stand-Aside.')}
      </figcaption>
    </figure>
  );
};

export const MarketNarrativeChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const items = [
    'Named the Daily/Weekly Draw on Liquidity before checking 5m/1m charts.',
    'Identified whether the market just swept ERL or rebalanced an internal FVG.',
    'Verified current New York local time sits inside an active Killzone or Macro.',
    'Checked the economic calendar for CPI, FOMC, NFP, or rate decisions.',
    'Defined an explicit HTF invalidation level and agreed to stand aside if breached.',
    'Confirmed LTF MSS + displacement rather than trading a blind level touch.',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const count = checked.filter(Boolean).length;
  const pct = Math.round((count / items.length) * 100);

  return (
    <figure className="mn-card" data-mn-figure="checklist">
      <div className="mn-card-head">
        <div className="mn-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate Pre-Session Narrative Checklist')}</span>
        </div>
        <span className="mn-badge">{`${count} / ${items.length}`}</span>
      </div>
      <div className="mn-checklist">
        {items.map((item, idx) => (
          <label key={item} className="mn-check-item">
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
      <div className="mn-meter-track" aria-hidden="true">
        <div className="mn-meter-fill" style={{ width: `${pct}%` }} />
      </div>
      <figcaption className="mn-caption">
        {t('All six gates confirm study coherence—none of them turns a narrative into a promise of profit.')}
      </figcaption>
    </figure>
  );
};
