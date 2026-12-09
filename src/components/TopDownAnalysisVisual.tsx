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
import { evaluateTopDownPlan, type EntryVariant, type TopDownStyle } from '../utils/topDownAnalysisMath';

export const TopDownHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="tda-card" data-tda-figure="hero">
      <div className="tda-card-head">
        <div className="tda-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Context-to-Execution Pyramid (HTF → Bridge → LTF)')}</span>
        </div>
        <span className="tda-badge">{t('Top-Down Stack')}</span>
      </div>
      <svg
        viewBox="0 0 720 260"
        className="tda-svg"
        role="img"
        aria-label={t('Four-tier ICT top-down analysis hierarchy from Monthly/Daily context down to 5m/1m execution')}
      >
        <rect x="12" y="12" width="696" height="236" rx="10" fill="var(--rr-paper)" stroke="var(--tda-border)" />

        {/* Tier 1 */}
        <rect x="44" y="34" width="632" height="44" rx="8" fill="#4f46e520" stroke="#4f46e5" />
        <text x="64" y="54" fill="#4f46e5" fontSize="11.5" fontWeight="700">{t('1. Macro Context (MN / W1 / D1)')}</text>
        <text x="64" y="70" fill="var(--tda-ink)" fontSize="10.5">{t('Dealing range high/low, Premium vs. Discount, major Buy-Side / Sell-Side Draw on Liquidity')}</text>

        {/* Tier 2 */}
        <rect x="84" y="90" width="552" height="44" rx="8" fill="#0891b220" stroke="#0891b2" />
        <text x="104" y="110" fill="#0891b2" fontSize="11.5" fontWeight="700">{t('2. Intermediate Bridge (4H / 1H)')}</text>
        <text x="104" y="126" fill="var(--tda-ink)" fontSize="10.5">{t('Session swing structure, intermediate Fair Value Gaps, Order Blocks, and SMT checks')}</text>

        {/* Tier 3 */}
        <rect x="124" y="146" width="472" height="44" rx="8" fill="#d9770620" stroke="#d97706" />
        <text x="144" y="166" fill="#d97706" fontSize="11.5" fontWeight="700">{t('3. Session & Event Filter (Kill Zones)')}</text>
        <text x="144" y="182" fill="var(--tda-ink)" fontSize="10.5">{t('Date-aware America/New_York window (London / NY AM) + scheduled CPI/FOMC check')}</text>

        {/* Tier 4 */}
        <rect x="164" y="202" width="392" height="36" rx="8" fill="#05966920" stroke="#059669" />
        <text x="184" y="224" fill="#059669" fontSize="11.5" fontWeight="700">{t('4. LTF Trigger (15m / 5m / 1m): Sweep + MSS + Defined Variant & Stop')}</text>
      </svg>
      <figcaption className="tda-caption">
        {t('Each tier answers a different question: higher charts establish range location and targets, while lower charts verify trigger timing and stop placement.')}
      </figcaption>
    </figure>
  );
};

export const TopDownErlIrlDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="tda-card" data-tda-figure="erl-irl">
      <div className="tda-card-head">
        <div className="tda-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Premium/Discount & ERL ↔ IRL Delivery vs. Continued-Discount Path')}</span>
        </div>
        <span className="tda-badge">{t('Synthetic Range')}</span>
      </div>
      <svg
        viewBox="0 0 720 274"
        className="tda-svg"
        role="img"
        aria-label={t('Comparison of ERL to IRL rotation against a market remaining in Discount and moving lower')}
      >
        <rect x="12" y="12" width="696" height="250" rx="10" fill="var(--rr-paper)" stroke="var(--tda-border)" />

        {/* Left panel: Aligned ERL -> IRL -> ERL */}
        <rect x="28" y="30" width="322" height="214" rx="8" fill="var(--tda-surface)" stroke="var(--tda-border)" />
        <text x="44" y="50" fill="#059669" fontSize="11.5" fontWeight="700">{t('Case A: Discount Sweep + Reversal')}</text>
        <line x1="48" y1="74" x2="332" y2="74" stroke="#4f46e5" strokeDasharray="4 3" />
        <text x="52" y="69" fill="#4f46e5" fontSize="9.5" className="mono">{t('ERL High (BSL Target)')}</text>
        <line x1="48" y1="128" x2="332" y2="128" stroke="var(--tda-muted)" strokeDasharray="3 3" />
        <text x="255" y="123" fill="var(--tda-muted)" fontSize="9.5" className="mono">{t('50% EQ')}</text>
        <rect x="54" y="154" width="276" height="30" rx="4" fill="#05966920" stroke="#059669" />
        <polyline points="56,92 120,184 148,158 202,130 308,76" fill="none" stroke="#059669" strokeWidth="2.5" />
        <text x="322" y="173" textAnchor="end" fill="#059669" fontSize="9.5" fontWeight="700">{t('HTF IRL (FVG)')}</text>
        <text x="48" y="226" fill="var(--tda-muted)" fontSize="9.5">{t('LTF MSS confirms Discount bounce toward ERL.')}</text>

        {/* Right panel: Episode 22 warning */}
        <rect x="370" y="30" width="322" height="214" rx="8" fill="var(--tda-surface)" stroke="var(--tda-border)" />
        <text x="386" y="50" fill="#e11d48" fontSize="11.5" fontWeight="700">{t('Case B: Remains in Discount (Continuation)')}</text>
        <line x1="390" y1="74" x2="674" y2="74" stroke="var(--tda-muted)" strokeDasharray="4 3" />
        <text x="394" y="69" fill="var(--tda-muted)" fontSize="9.5" className="mono">{t('Range High')}</text>
        <line x1="390" y1="128" x2="674" y2="128" stroke="var(--tda-muted)" strokeDasharray="3 3" />
        <text x="605" y="123" fill="var(--tda-muted)" fontSize="9.5" className="mono">{t('50% EQ')}</text>
        <rect x="394" y="150" width="276" height="26" rx="4" fill="#e11d481a" stroke="#e11d48" />
        <polyline points="402,90 456,162 486,148 538,194 606,208" fill="none" stroke="#e11d48" strokeWidth="2.5" />
        <text x="662" y="167" textAnchor="end" fill="#e11d48" fontSize="9.5" fontWeight="700">{t('Broken IRL')}</text>
        <text x="390" y="226" fill="var(--tda-muted)" fontSize="9.5">{t('Discount does NOT force a bounce; price expands lower.')}</text>
      </svg>
      <figcaption className="tda-caption">
        {t('Premium and Discount measure relative range position only. Always wait for local structural confirmation rather than buying blindly below 50%.')}
      </figcaption>
    </figure>
  );
};

export const TopDownPairingDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="tda-card" data-tda-figure="pairing">
      <div className="tda-card-head">
        <div className="tda-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Entry Variant & Execution Cost Separation (Higher-Timeframe Discipline)')}</span>
        </div>
        <span className="tda-badge">{t('Variant Audit')}</span>
      </div>
      <svg
        viewBox="0 0 720 220"
        className="tda-svg"
        role="img"
        aria-label={t('Side-by-side comparison of retracement FVG limit entry vs stop-break entry')}
      >
        <rect x="12" y="12" width="696" height="196" rx="10" fill="var(--rr-paper)" stroke="var(--tda-border)" />

        <rect x="28" y="34" width="322" height="154" rx="8" fill="#0891b214" stroke="#0891b2" />
        <text x="44" y="58" fill="#0891b2" fontSize="12" fontWeight="700">{t('Variant A: FVG Retracement Limit')}</text>
        <text x="44" y="84" fill="var(--tda-ink)" fontSize="10.5">{t('• Tighter fill price & higher nominal R:R')}</text>
        <text x="44" y="106" fill="var(--tda-ink)" fontSize="10.5">{t('• Risk: unfilled orders when impulse runs away')}</text>
        <text x="44" y="128" fill="var(--tda-ink)" fontSize="10.5">{t('• Requires pre-set limit expiry time')}</text>
        <text x="44" y="162" fill="#0891b2" fontSize="10" fontWeight="700">{t('Rule: Log missed fills in sample stats')}</text>

        <rect x="370" y="34" width="322" height="154" rx="8" fill="#d9770614" stroke="#d97706" />
        <text x="386" y="58" fill="#d97706" fontSize="12" fontWeight="700">{t('Variant B: Stop-Break Execution')}</text>
        <text x="386" y="84" fill="var(--tda-ink)" fontSize="10.5">{t('• Higher fill frequency on fast breakouts')}</text>
        <text x="386" y="106" fill="var(--tda-ink)" fontSize="10.5">{t('• Risk: wider stop distance & entry slippage')}</text>
        <text x="386" y="128" fill="var(--tda-ink)" fontSize="10.5">{t('• Must deduct spread + commission + slippage')}</text>
        <text x="386" y="162" fill="#d97706" fontSize="10" fontWeight="700">{t('Rule: Never mix Variant A fill with Variant B hit rate')}</text>
      </svg>
      <figcaption className="tda-caption">
        {t('Keep retracement limit rules and stop-break rules strictly separated when evaluating expectancy and net R:R.')}
      </figcaption>
    </figure>
  );
};

export const TopDownWorkedDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="tda-card" data-tda-figure="worked">
      <div className="tda-card-head">
        <div className="tda-card-title">
          <BarChart2 size={16} aria-hidden="true" />
          <span>{t('Worked Synthetic NQ Top-Down Blueprint (20,000–20,400)')}</span>
        </div>
        <span className="tda-badge">{t('Synthetic Example')}</span>
      </div>
      <svg
        viewBox="0 0 720 265"
        className="tda-svg"
        role="img"
        aria-label={t('Worked synthetic NQ top-down chart showing 20,080 sweep, 20,140 MSS, 20,115 to 20,128 FVG, and 20,320 target')}
      >
        <rect x="12" y="12" width="696" height="241" rx="10" fill="var(--rr-paper)" stroke="var(--tda-border)" />

        {/* Price grid lines */}
        <line x1="60" y1="48" x2="660" y2="48" stroke="#4f46e5" strokeDasharray="4 3" />
        <text x="64" y="42" fill="#4f46e5" fontSize="10" className="mono">{t('20,320.00 ERL Target (BSL)')}</text>

        <line x1="60" y1="102" x2="660" y2="102" stroke="var(--tda-muted)" strokeDasharray="2 3" />
        <text x="530" y="96" fill="var(--tda-muted)" fontSize="10" className="mono">{t('20,200.00 (50% EQ)')}</text>

        <line x1="60" y1="142" x2="425" y2="142" stroke="#0891b2" strokeWidth="1.3" />
        <text x="435" y="145" fill="#0891b2" fontSize="10" className="mono">{t('20,140.00 MSS Break')}</text>

        {/* 5m FVG box */}
        <rect x="290" y="152" width="180" height="24" rx="4" fill="#05966926" stroke="#059669" />
        <text x="480" y="168" fill="#059669" fontSize="10" className="mono">{t('5m FVG 20,115–20,128 (Entry 20,125)')}</text>

        {/* Invalidation */}
        <line x1="60" y1="216" x2="660" y2="216" stroke="#e11d48" strokeDasharray="4 3" />
        <text x="64" y="232" fill="#e11d48" fontSize="10" className="mono">{t('20,072.00 Invalidation (Below 20,080 Sweep Low)')}</text>

        {/* Synthetic path */}
        <polyline
          points="90,128 165,204 205,186 270,124 335,164 495,88 615,50"
          fill="none"
          stroke="#059669"
          strokeWidth="2.6"
        />
        <circle cx="165" cy="204" r="5" fill="#d97706" />
        <text x="175" y="207" fill="#d97706" fontSize="9.5" fontWeight="700">{t('20,080 Sweep')}</text>
        <circle cx="335" cy="164" r="5" fill="#059669" />
        <circle cx="615" cy="50" r="5" fill="#4f46e5" />
      </svg>
      <figcaption className="tda-caption">
        {t('All synthetic NQ prices are invented for geometry study: 53.00 points risk vs. 195.00 points gross target (3.68R before spread, commission, and slippage).')}
      </figcaption>
    </figure>
  );
};

export const TopDownSequence: React.FC<{ staticOnly?: boolean }> = () => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const stages = [
    {
      title: '1. Lock Context & Feed',
      detail:
        'Record product (e.g., NQ), contract, America/New_York session window, scheduled CPI/FOMC events, and your chosen 4H dealing range before replay.',
    },
    {
      title: '2. Observe Liquidity Touch',
      detail:
        'Wait for price to tap your pre-marked HTF zone or sweep a visible prior low/high. Do not click early before a structural shift confirms.',
    },
    {
      title: '3. Verify Displacement & FVG Separately',
      detail:
        'Check whether an aggressive candle breaks local structure and leaves a qualifying FVG—noting that Episode 4 includes runs without an FVG and Episode 5 omits Order Blocks when absent.',
    },
    {
      title: '4. Execute Variant or Stand Aside',
      detail:
        'Apply one pre-committed entry variant, stop, target, and order expiry. Log failed setups, unfilled limit orders, and deliberate no-trade days equally.',
    },
  ];

  return (
    <figure className="tda-card" data-tda-figure="sequence">
      <div className="tda-card-head">
        <div className="tda-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('4-Stage Top-Down Replay Simulator')}</span>
        </div>
        <span className="tda-badge">{t(`Stage ${step + 1} / 4`)}</span>
      </div>
      <div className="tda-btn-row">
        {stages.map((s, idx) => (
          <button
            key={s.title}
            type="button"
            className={`tda-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            {t(s.title)}
          </button>
        ))}
      </div>
      <div className="tda-stage-desc">
        <strong>{t(stages[step].title)}</strong>
        <span>{t(stages[step].detail)}</span>
      </div>
      <figcaption className="tda-caption">
        {t('Step sequentially from higher-timeframe preparation to objective execution or stand-aside logging.')}
      </figcaption>
    </figure>
  );
};

export const TopDownCalculator: React.FC<{ staticOnly?: boolean }> = () => {
  const { t } = useTranslation();
  const [style, setStyle] = useState<TopDownStyle>('day');
  const [direction, setDirection] = useState<'long' | 'short'>('long');
  const [variant, setVariant] = useState<EntryVariant>('fvg-retrace');
  const [rangeLow, setRangeLow] = useState(20000);
  const [rangeHigh, setRangeHigh] = useState(20400);
  const [entryPrice, setEntryPrice] = useState(20125);
  const [stopPrice, setStopPrice] = useState(20072);
  const [targetPrice, setTargetPrice] = useState(20320);
  const [costPoints, setCostPoints] = useState(2.5);

  const res = evaluateTopDownPlan({
    style,
    direction,
    variant,
    rangeLow,
    rangeHigh,
    entryPrice,
    stopPrice,
    targetPrice,
    costPoints,
  });

  return (
    <figure className="tda-card" data-tda-figure="calculator">
      <div className="tda-card-head">
        <div className="tda-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Interactive Top-Down Alignment & Cost-Adjusted R:R Planner')}</span>
        </div>
        <span className="tda-badge">{t(res.styleLabel)}</span>
      </div>
      <div className="tda-calc-grid">
        <label className="tda-field">
          <span>{t('Study Horizon')}</span>
          <select value={style} onChange={(e) => setStyle(e.target.value as TopDownStyle)}>
            <option value="swing">{t('Swing (W1/D1 → 1H)')}</option>
            <option value="day">{t('Day Trade (D1/4H → 15m/5m)')}</option>
            <option value="scalp">{t('Scalp (4H/1H → 5m/1m)')}</option>
          </select>
        </label>
        <label className="tda-field">
          <span>{t('Direction')}</span>
          <select value={direction} onChange={(e) => setDirection(e.target.value as 'long' | 'short')}>
            <option value="long">{t('Long (Discount Bias)')}</option>
            <option value="short">{t('Short (Premium Bias)')}</option>
          </select>
        </label>
        <label className="tda-field">
          <span>{t('Entry Variant')}</span>
          <select value={variant} onChange={(e) => setVariant(e.target.value as EntryVariant)}>
            <option value="fvg-retrace">{t('FVG Retracement Limit')}</option>
            <option value="stop-break">{t('Stop-Break Entry')}</option>
          </select>
        </label>
        <label className="tda-field">
          <span>{t('HTF Range Low')}</span>
          <input type="number" step="1" value={rangeLow} onChange={(e) => setRangeLow(Number(e.target.value))} />
        </label>
        <label className="tda-field">
          <span>{t('HTF Range High')}</span>
          <input type="number" step="1" value={rangeHigh} onChange={(e) => setRangeHigh(Number(e.target.value))} />
        </label>
        <label className="tda-field">
          <span>{t('Entry Price')}</span>
          <input type="number" step="0.5" value={entryPrice} onChange={(e) => setEntryPrice(Number(e.target.value))} />
        </label>
        <label className="tda-field">
          <span>{t('Stop Price')}</span>
          <input type="number" step="0.5" value={stopPrice} onChange={(e) => setStopPrice(Number(e.target.value))} />
        </label>
        <label className="tda-field">
          <span>{t('Target Price')}</span>
          <input type="number" step="0.5" value={targetPrice} onChange={(e) => setTargetPrice(Number(e.target.value))} />
        </label>
        <label className="tda-field">
          <span>{t('Spread + Slippage (pts)')}</span>
          <input type="number" step="0.25" min="0" value={costPoints} onChange={(e) => setCostPoints(Number(e.target.value))} />
        </label>
      </div>

      <div className="tda-metrics-row">
        <div className="tda-metric">
          <div className="tda-metric-label">{t('Timeframe Stack')}</div>
          <div className="tda-metric-val">{res.htfAnchor} → {res.executionTf}</div>
        </div>
        <div className="tda-metric">
          <div className="tda-metric-label">{t('Range Location')}</div>
          <div className="tda-metric-val">{t(res.entryZoneLocation)} ({res.rangePositionPct.toFixed(1)}%)</div>
        </div>
        <div className="tda-metric">
          <div className="tda-metric-label">{t('50% Equilibrium')}</div>
          <div className="tda-metric-val">{res.midpoint.toFixed(2)}</div>
        </div>
        <div className="tda-metric">
          <div className="tda-metric-label">{t('Gross vs. Net R:R')}</div>
          <div className="tda-metric-val">{res.grossRR.toFixed(2)}R → {res.netRR.toFixed(2)}R</div>
        </div>
        <div className="tda-metric">
          <div className="tda-metric-label">{t('Cost-Adjusted Break-Even')}</div>
          <div className="tda-metric-val">{res.breakEvenWinRatePct.toFixed(1)}%</div>
        </div>
      </div>

      {res.alignmentWarning && (
        <div className="tda-callout" style={{ marginBottom: 0 }}>
          {t(res.alignmentWarning)}
        </div>
      )}
      <figcaption className="tda-caption">
        {t('Algebraic cost-adjusted break-even check; actual fills, partial exits, and unfilled orders alter realized outcomes.')}
      </figcaption>
    </figure>
  );
};

export const TopDownChecklist: React.FC<{ staticOnly?: boolean }> = () => {
  const { t } = useTranslation();
  const items = [
    'Recorded product, contract, feed, America/New_York window, and news calendar',
    'Marked HTF dealing range, 50% Equilibrium, and visible Draw on Liquidity',
    'Wrote both the expected path AND the stand-aside invalidation condition',
    'Verified local sweep, displacement, and FVG separately without forcing missing blocks',
    'Specified single entry variant, stop price, target, and order expiry beforehand',
    'Accounted for spread, commission, slippage, total exposure, and unfilled orders',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const done = checked.filter(Boolean).length;

  return (
    <figure className="tda-card" data-tda-figure="checklist">
      <div className="tda-card-head">
        <div className="tda-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate Top-Down Verification Checklist')}</span>
        </div>
        <span className="tda-badge">{done} / {items.length}</span>
      </div>
      <div className="tda-checklist">
        {items.map((item, idx) => (
          <label key={item} className="tda-check-item">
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
      <div className="tda-meter-track" aria-hidden="true">
        <div className="tda-meter-fill" style={{ width: `${(done / items.length) * 100}%` }} />
      </div>
      <figcaption className="tda-caption">
        {t('Completing every pre-replay gate structures disciplined chart study; it never guarantees a profitable trade.')}
      </figcaption>
    </figure>
  );
};
