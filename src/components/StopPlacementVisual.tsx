import React, { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Compass, Layers, PlayCircle, ShieldAlert, Sliders } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { calculateStopInvalidation, type StopDirection } from '../utils/stopPlacementMath';

export const StopPlacementHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="spi-card" data-spi-figure="hero">
      <div className="spi-card-head">
        <div className="spi-card-title">
          <ShieldAlert size={16} aria-hidden="true" />
          <span>{t('Stop Hierarchy: Pool Bait -> Structural Anchor -> Spread Buffer -> 1R Size')}</span>
        </div>
        <span className="spi-badge">{t('Invalidation Logic')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="spi-svg"
        role="img"
        aria-label={t('Four-stage colour-block diagram moving from liquidity pool identification to structural invalidation, spread buffering, and 1R sizing')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--spi-border)" />
        <rect x="26" y="42" width="150" height="120" rx="8" fill="#e11d4812" stroke="#e11d48" />
        <text x="101" y="74" textAnchor="middle" fill="#e11d48" fontSize="10.2" fontWeight="700">{t('1. Spot Pool Trap')}</text>
        <text x="101" y="102" textAnchor="middle" fill="var(--spi-ink)" fontSize="8.8">{t('Avoid Flush Equal Lows')}</text>
        <text x="101" y="124" textAnchor="middle" fill="var(--spi-muted)" fontSize="8.5">{t('Where crowd stops cluster')}</text>

        <rect x="194" y="42" width="150" height="120" rx="8" fill="#4f46e512" stroke="#4f46e5" />
        <text x="269" y="74" textAnchor="middle" fill="#4f46e5" fontSize="10.2" fontWeight="700">{t('2. Structural Anchor')}</text>
        <text x="269" y="102" textAnchor="middle" fill="var(--spi-ink)" fontSize="8.8">{t('Sweep Wick / OB Edge')}</text>
        <text x="269" y="124" textAnchor="middle" fill="var(--spi-muted)" fontSize="8.5">{t('Where thesis is disproven')}</text>

        <rect x="362" y="42" width="150" height="120" rx="8" fill="#d9770612" stroke="#d97706" />
        <text x="437" y="74" textAnchor="middle" fill="#d97706" fontSize="10.2" fontWeight="700">{t('3. Spread + ATR Pad')}</text>
        <text x="437" y="102" textAnchor="middle" fill="var(--spi-ink)" fontSize="8.8">{t('Ask/Bid Noise Buffer')}</text>
        <text x="437" y="124" textAnchor="middle" fill="var(--spi-muted)" fontSize="8.5">{t('Prevents 1-tick spread tags')}</text>

        <rect x="530" y="42" width="164" height="120" rx="8" fill="#05966912" stroke="#059669" />
        <text x="612" y="74" textAnchor="middle" fill="#059669" fontSize="10.2" fontWeight="700">{t('4. Adjust Size to 1R')}</text>
        <text x="612" y="102" textAnchor="middle" fill="var(--spi-ink)" fontSize="8.8">{t('Scale Lots to Distance')}</text>
        <text x="612" y="124" textAnchor="middle" fill="var(--spi-muted)" fontSize="8.5">{t('Never widen stop mid-trade')}</text>
      </svg>
      <figcaption className="spi-caption">
        {t('Place stops strictly where market structure proves the setup wrong, pad for spread/volatility, and adjust position size rather than shrinking stops arbitrarily.')}
      </figcaption>
    </figure>
  );
};

export const StopPlacementTrapDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="spi-card" data-spi-figure="trap">
      <div className="spi-card-head">
        <div className="spi-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Retail Pool Stop (Swept) vs. Beyond-Sweep Invalidation Stop')}</span>
        </div>
        <span className="spi-badge">{t('Sweep Protection')}</span>
      </div>
      <svg
        viewBox="0 0 720 195"
        className="spi-svg"
        role="img"
        aria-label={t('Side by side diagram comparing an arbitrary stop inside equal lows that gets swept against a stop placed safely past the reclaim sweep wick')}
      >
        <rect x="10" y="10" width="700" height="175" rx="10" fill="var(--rr-paper)" stroke="var(--spi-border)" />
        <rect x="26" y="26" width="320" height="142" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="186" y="48" textAnchor="middle" fill="#e11d48" fontSize="10" fontWeight="700">{t('Wrong: Stop Parked on Equal Lows')}</text>
        <polyline points="54,88 106,128 158,104 206,128 242,146 308,74" fill="none" stroke="#e11d48" strokeWidth="2.3" />
        <line x1="48" y1="132" x2="320" y2="132" stroke="#e11d48" strokeDasharray="4 3" />
        <text x="186" y="156" textAnchor="middle" fill="var(--spi-muted)" fontSize="8.6">{t('Wick sweeps 1.0840 pool, stops you, then rallies')}</text>

        <rect x="374" y="26" width="320" height="142" rx="8" fill="#05966910" stroke="#059669" />
        <text x="534" y="48" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">{t('Right: Stop Beyond Sweep Wick + Buffer')}</text>
        <polyline points="402,88 454,128 506,104 544,142 588,98 656,68" fill="none" stroke="#059669" strokeWidth="2.3" />
        <line x1="396" y1="150" x2="668" y2="150" stroke="#059669" strokeDasharray="4 3" />
        <text x="534" y="162" textAnchor="middle" fill="var(--spi-muted)" fontSize="8.6">{t('Enter after reclaim; invalidation sits past sweep')}</text>
      </svg>
      <figcaption className="spi-caption">
        {t('Waiting for the sweep and displacement before placing your stop beyond the sweep extreme aligns invalidation with objective structural failure.')}
      </figcaption>
    </figure>
  );
};

export const StopPlacementAnchorsDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="spi-card" data-spi-figure="anchors">
      <div className="spi-card-head">
        <div className="spi-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Invalidation Anchors: Sweep Wick vs. Order Block vs. FVG Edge')}</span>
        </div>
        <span className="spi-badge">{t('Model Anchors')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="spi-svg"
        role="img"
        aria-label={t('Three structural stop anchors: beyond the sweep wick extreme, behind the full Order Block body or wick, and behind the opposing FVG Candle 1 extreme')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--spi-border)" />
        <rect x="24" y="26" width="212" height="132" rx="8" fill="#4f46e510" stroke="#4f46e5" />
        <text x="130" y="50" textAnchor="middle" fill="#4f46e5" fontSize="9.8" fontWeight="700">{t('1. Sweep + MSS Anchor')}</text>
        <text x="130" y="84" textAnchor="middle" fill="var(--spi-ink)" fontSize="9">{t('Beyond Sweep Extreme + Buffer')}</text>
        <text x="130" y="114" textAnchor="middle" fill="var(--spi-muted)" fontSize="8.4">{t('Highest structural survival')}</text>

        <rect x="254" y="26" width="212" height="132" rx="8" fill="#0891b210" stroke="#0891b2" />
        <text x="360" y="50" textAnchor="middle" fill="#0891b2" fontSize="9.8" fontWeight="700">{t('2. Order Block Anchor')}</text>
        <text x="360" y="84" textAnchor="middle" fill="var(--spi-ink)" fontSize="9">{t('Beyond Opposite OB Extreme')}</text>
        <text x="360" y="114" textAnchor="middle" fill="var(--spi-muted)" fontSize="8.4">{t('50% mid-OB close is aggressive')}</text>

        <rect x="484" y="26" width="212" height="132" rx="8" fill="#d9770610" stroke="#d97706" />
        <text x="590" y="50" textAnchor="middle" fill="#d97706" fontSize="9.8" fontWeight="700">{t('3. Fair Value Gap Anchor')}</text>
        <text x="590" y="84" textAnchor="middle" fill="var(--spi-ink)" fontSize="9">{t('Beyond Candle 1 Extreme')}</text>
        <text x="590" y="114" textAnchor="middle" fill="var(--spi-muted)" fontSize="8.4">{t('Tighter far-wick stops get clipped more')}</text>
      </svg>
      <figcaption className="spi-caption">
        {t('Tighter internal FVG stops raise nominal R:R ratios on paper while wider swing-extreme stops reduce wick stop-out frequency.')}
      </figcaption>
    </figure>
  );
};

export const StopPlacementBufferDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="spi-card" data-spi-figure="buffer">
      <div className="spi-card-head">
        <div className="spi-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Bid vs. Ask Spread Mechanics on Long and Short Stops')}</span>
        </div>
        <span className="spi-badge">{t('Spread Buffer')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="spi-svg"
        role="img"
        aria-label={t('Two-panel Bid and Ask execution comparison showing long stops triggering on Bid and short buy-to-cover stops triggering on Ask')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--spi-border)" />
        <rect x="26" y="26" width="320" height="132" rx="8" fill="#05966910" stroke="#059669" />
        <text x="186" y="48" textAnchor="middle" fill="#059669" fontSize="9.8" fontWeight="700">{t('Long Position Protective Stop')}</text>
        <text x="186" y="82" textAnchor="middle" fill="var(--spi-ink)" fontSize="9">{t('Triggers on Bid Price (Matches Chart Low)')}</text>
        <text x="186" y="114" textAnchor="middle" fill="var(--spi-muted)" fontSize="8.5">{t('Add 0.15x–0.25x ATR noise pad below low')}</text>

        <rect x="374" y="26" width="320" height="132" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="534" y="48" textAnchor="middle" fill="#e11d48" fontSize="9.8" fontWeight="700">{t('Short Position Protective Stop')}</text>
        <text x="534" y="82" textAnchor="middle" fill="var(--spi-ink)" fontSize="9">{t('Triggers on Ask Price (Bid + Spread)')}</text>
        <text x="534" y="114" textAnchor="middle" fill="var(--spi-muted)" fontSize="8.5">{t('Must pad Swing High + Spread + Buffer')}</text>
      </svg>
      <figcaption className="spi-caption">
        {t('Because short buy-to-cover orders fill at the Ask price, failing to pad above swing highs exposes shorts to spread-widening stop tags.')}
      </figcaption>
    </figure>
  );
};

export const StopPlacementSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Map Obvious Liquidity Pools',
      detail: 'Mark equal highs, equal lows, and session boundaries first so you never park your stop inside retail bait.',
    },
    {
      title: '2. Define Thesis Break Price',
      detail: 'Pick the sweep extreme, Order Block boundary, or swing pivot whose breach proves your directional premise wrong.',
    },
    {
      title: '3. Add Spread + ATR Padding',
      detail: 'Pad short stops above the swing high by Bid/Ask spread plus a small volatility buffer; pad longs beneath the low.',
    },
    {
      title: '4. Size Lots & Lock Hard Stop',
      detail: 'Calculate contract/lot size from total buffered stop distance to keep dollar risk at 1R, and never widen mid-trade.',
    },
  ];
  return (
    <figure className="spi-card" data-spi-figure="sequence">
      <div className="spi-card-head">
        <div className="spi-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Structural Stop & Invalidation Protocol')}</span>
        </div>
        <span className="spi-badge">{t('4-Step Workflow')}</span>
      </div>
      <div className="spi-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`spi-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="spi-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="spi-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const StopPlacementCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [direction, setDirection] = useState<StopDirection>('long');
  const [entryPrice, setEntryPrice] = useState(1.085);
  const [structuralInvalidation, setStructuralInvalidation] = useState(1.0835);
  const [targetPrice, setTargetPrice] = useState(1.0895);
  const [spreadTicks, setSpreadTicks] = useState(1);
  const [atrBufferTicks, setAtrBufferTicks] = useState(2);
  const [riskDollars, setRiskDollars] = useState(100);

  const res = calculateStopInvalidation({
    direction,
    entryPrice,
    structuralInvalidation,
    spreadTicks,
    atrBufferTicks,
    tickSize: 0.0001,
    targetPrice,
    riskDollars,
  });

  return (
    <figure className="spi-card" data-spi-figure="calculator">
      <div className="spi-card-head">
        <div className="spi-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Live Structural Stop, Spread Buffer & Effective R:R Lab')}</span>
        </div>
        <span className="spi-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="spi-form-grid">
          <label className="spi-field">
            <span>{t('Direction')}</span>
            <select value={direction} onChange={(e) => setDirection(e.target.value as StopDirection)}>
              <option value="long">{t('Long (Buy)')}</option>
              <option value="short">{t('Short (Sell)')}</option>
            </select>
          </label>
          <label className="spi-field">
            <span>{t('Entry Price')}</span>
            <input type="number" step="0.0001" value={entryPrice} onChange={(e) => setEntryPrice(Number(e.target.value))} />
          </label>
          <label className="spi-field">
            <span>{t('Structural Anchor')}</span>
            <input type="number" step="0.0001" value={structuralInvalidation} onChange={(e) => setStructuralInvalidation(Number(e.target.value))} />
          </label>
          <label className="spi-field">
            <span>{t('Target Price')}</span>
            <input type="number" step="0.0001" value={targetPrice} onChange={(e) => setTargetPrice(Number(e.target.value))} />
          </label>
          <label className="spi-field">
            <span>{t('Spread + Buffer (Pips)')}</span>
            <input
              type="number"
              step="0.5"
              min="0"
              value={spreadTicks + atrBufferTicks}
              onChange={(e) => {
                const total = Math.max(0, Number(e.target.value));
                setSpreadTicks(Math.min(2, total));
                setAtrBufferTicks(Math.max(0, total - Math.min(2, total)));
              }}
            />
          </label>
          <label className="spi-field">
            <span>{t('1R Risk Budget ($)')}</span>
            <input type="number" step="25" min="10" value={riskDollars} onChange={(e) => setRiskDollars(Number(e.target.value))} />
          </label>
        </div>
      )}

      <div className="spi-metrics">
        <div className="spi-metric">
          <span className="spi-metric-label">{t('Buffered Stop Price')}</span>
          <span className="spi-metric-val">{res.bufferedStopPrice.toFixed(4)}</span>
        </div>
        <div className="spi-metric">
          <span className="spi-metric-label">{t('Total Stop / Effective R:R')}</span>
          <span className="spi-metric-val">{`${res.totalStopTicks} pips / 1:${res.effectiveRR.toFixed(2)}`}</span>
        </div>
        <div className="spi-metric">
          <span className="spi-metric-label">{t('Budget Per Pip ($/Pip)')}</span>
          <span className="spi-metric-val">{`$${res.dollarPerTickBudget.toFixed(2)}`}</span>
        </div>
      </div>

      <div className="spi-note">
        <strong>{t('Stop Geometry:')}</strong> {t(res.validityKey)} — {t(res.guidanceKey)}
      </div>
    </figure>
  );
};

export const StopPlacementChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Arbitrary 10-Pip Stops',
      body: 'Picking a random pip count without reading swing volatility drops stops straight into normal noise.',
    },
    {
      title: 'Parking Inside Equal Lows',
      body: 'Placing stops flush on retail support invites routine liquidity sweeps right before reversal.',
    },
    {
      title: 'Widening Under Pressure',
      body: 'Dragging a stop backward mid-trade destroys 1R risk math and defends an invalidated idea.',
    },
  ];
  const gates = [
    'Stop placed beyond confirmed sweep extreme, OB edge, or swing invalidation—never inside retail pools.',
    'Spread padding and Ask-price mechanics accounted for on short entries.',
    'Position size calculated AFTER measuring buffered stop distance so 1R dollar risk is unchanged.',
    'Hard protective stop order attached directly on the broker/exchange platform (never mental-only).',
    'Time-based invalidation rule written for dead midday chop or pre-news stagnation.',
    'Explicit pre-commitment never to widen the stop-loss once live.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="spi-card" data-spi-figure="checklist">
      <div className="spi-card-head">
        <div className="spi-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three Stop-Placement Traps & Six Invalidation Gates')}</span>
        </div>
        <span className="spi-badge">{t('Audit Gate')}</span>
      </div>
      <div className="spi-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="spi-trap-item">
            <div className="spi-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="spi-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`spi-gate-btn ${checked[i] ? 'is-checked' : ''}`}
            onClick={() => toggle(i)}
          >
            <CheckCircle2 size={15} aria-hidden="true" />
            <span>{t(gate)}</span>
          </button>
        ))}
      </div>
    </figure>
  );
};
