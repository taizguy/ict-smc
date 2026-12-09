import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
  PlayCircle,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateBtcRisk } from '../utils/cryptoBtcApplicationMath';

export const CryptoBtcApplicationHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  const cols = [
    { x: 24, title: 'Transfers to BTC', mid: 'BOS / MSS & FVG geometry', bot: 'EQH/EQL sweep targets', color: '#059669' },
    { x: 254, title: 'Must Adapt', mid: '24/7 candle reset clock', bot: '1–3% structural stop widths', color: '#d97706' },
    { x: 484, title: 'BTC Sizing Rule', mid: 'Qty = Risk $ ÷ Stop $', bot: 'Size by risk, not 20x slider', color: '#4f46e5' },
  ];
  return (
    <figure className="btc-card" data-btc-figure="hero">
      <div className="btc-card-head">
        <div className="btc-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('What Transfers vs. What Changes in 24/7 Bitcoin SMC')}</span>
        </div>
        <span className="btc-badge">{t('24/7 Adaptation')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="btc-svg"
        role="img"
        aria-label={t('Comparison of SMC ideas that transfer to Bitcoin versus rules that must adapt to 24/7 crypto volatility')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--btc-border)" />
        {cols.map((c) => (
          <g key={c.title}>
            <rect x={c.x} y="26" width="212" height="128" rx="8" fill={`${c.color}10`} stroke={c.color} />
            <text x={c.x + 106} y="56" textAnchor="middle" fill={c.color} fontSize="9.8" fontWeight="700">{t(c.title)}</text>
            <text x={c.x + 106} y="92" textAnchor="middle" fill="var(--btc-ink)" fontSize="8.8">{t(c.mid)}</text>
            <text x={c.x + 106} y="124" textAnchor="middle" fill="var(--btc-muted)" fontSize="8.3">{t(c.bot)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="btc-caption">
        {t('Keep structural swing and imbalance tools while replacing stock-close assumptions and tight FX stops with crypto-scaled risk.')}
      </figcaption>
    </figure>
  );
};

export const CryptoBtcApplicationSessionsDiagram: React.FC = () => {
  const { t } = useTranslation();
  const blocks = [
    { x: 24, w: 158, title: '00:00 UTC / NY', sub: 'Pick one daily reset', color: '#4f46e5' },
    { x: 194, w: 158, title: 'London 02–05 NY', sub: 'Sweeps Asia extremes', color: '#0891b2' },
    { x: 364, w: 162, title: 'US ETF 09:30–11:30', sub: 'Peak institutional flow', color: '#059669' },
    { x: 538, w: 158, title: 'Sat–Sun Weekends', sub: 'Thin depth & fake wicks', color: '#e11d48' },
  ];
  return (
    <figure className="btc-card" data-btc-figure="sessions">
      <div className="btc-card-head">
        <div className="btc-card-title">
          <Clock size={16} aria-hidden="true" />
          <span>{t('24/7 Bitcoin Session Liquidity Cycle')}</span>
        </div>
        <span className="btc-badge">{t('Global Clock')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="btc-svg"
        role="img"
        aria-label={t('Bitcoin daily liquidity cycle across 00:00 open, London Killzone, US Equity and ETF window, and thinner weekends')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--btc-border)" />
        {blocks.map((b) => (
          <g key={b.title}>
            <rect x={b.x} y="28" width={b.w} height="124" rx="8" fill={`${b.color}12`} stroke={b.color} />
            <text x={b.x + b.w / 2} y="68" textAnchor="middle" fill={b.color} fontSize="9.2" fontWeight="700" className="mono">{t(b.title)}</text>
            <text x={b.x + b.w / 2} y="106" textAnchor="middle" fill="var(--btc-ink)" fontSize="8.5">{t(b.sub)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="btc-caption">
        {t('Even in a continuous 24/7 market, institutional execution concentrates during US equity and ETF overlap hours.')}
      </figcaption>
    </figure>
  );
};

export const CryptoBtcApplicationFeedsDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="btc-card" data-btc-figure="feeds">
      <div className="btc-card-head">
        <div className="btc-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Spot vs. Perpetual Futures Feed & Funding Mechanics')}</span>
        </div>
        <span className="btc-badge">{t('Feed Parity')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="btc-svg"
        role="img"
        aria-label={t('Comparison of Bitcoin spot order books versus perpetual futures showing liquidation wicks, 8-hour funding, and Open Interest')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--btc-border)" />
        <rect x="24" y="26" width="322" height="128" rx="8" fill="#05966910" stroke="#059669" />
        <text x="185" y="54" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">{t('Spot BTC Feeds (Reference)')}</text>
        <text x="185" y="88" textAnchor="middle" fill="var(--btc-ink)" fontSize="8.6">{t('No forced margin liquidations')}</text>
        <text x="185" y="122" textAnchor="middle" fill="var(--btc-muted)" fontSize="8.4">{t('Cleaner HTF swing & FVG levels')}</text>

        <rect x="374" y="26" width="322" height="128" rx="8" fill="#d9770610" stroke="#d97706" />
        <text x="535" y="54" textAnchor="middle" fill="#d97706" fontSize="10" fontWeight="700">{t('Perpetual Futures (Execution)')}</text>
        <text x="535" y="88" textAnchor="middle" fill="var(--btc-ink)" fontSize="8.6">{t('8h funding + OI leverage clusters')}</text>
        <text x="535" y="122" textAnchor="middle" fill="var(--btc-muted)" fontSize="8.4">{t('Sharper cascade wicks during sweeps')}</text>
      </svg>
      <figcaption className="btc-caption">
        {t('Anchor higher-timeframe levels on one liquid spot feed, then account for perp wicks, taker fees, and funding on execution.')}
      </figcaption>
    </figure>
  );
};

export const CryptoBtcApplicationCmeDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="btc-card" data-btc-figure="cmegap">
      <div className="btc-card-head">
        <div className="btc-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('CME Bitcoin Gap Evolution: Weekend Gaps vs. Continuous Trading')}</span>
        </div>
        <span className="btc-badge">{t('No Fill Myth')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="btc-svg"
        role="img"
        aria-label={t('Historical Friday-to-Sunday CME Bitcoin futures gaps compared to continuous 24/7 crypto trading with brief maintenance pauses')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--btc-border)" />
        <rect x="24" y="26" width="322" height="128" rx="8" fill="#4f46e510" stroke="#4f46e5" />
        <text x="185" y="54" textAnchor="middle" fill="#4f46e5" fontSize="9.8" fontWeight="700">{t('Historical Friday–Sunday Gaps')}</text>
        <text x="185" y="88" textAnchor="middle" fill="var(--btc-ink)" fontSize="8.5">{t('16:00 Fri close -> 18:00 Sun reopen')}</text>
        <text x="185" y="122" textAnchor="middle" fill="var(--btc-muted)" fontSize="8.3">{t('Reference only—never guaranteed to fill')}</text>

        <rect x="374" y="26" width="322" height="128" rx="8" fill="#05966910" stroke="#059669" />
        <text x="535" y="54" textAnchor="middle" fill="#059669" fontSize="9.8" fontWeight="700">{t('Modern 24/7 CME Structure')}</text>
        <text x="535" y="88" textAnchor="middle" fill="var(--btc-ink)" fontSize="8.5">{t('Continuous crypto futures + brief pause')}</text>
        <text x="535" y="122" textAnchor="middle" fill="var(--btc-muted)" fontSize="8.3">{t('Focus on session liquidity & structure')}</text>
      </svg>
      <figcaption className="btc-caption">
        {t('Do not build strategies around mandatory CME gap fills—continuous trading shrinks weekend gaps and breakaway gaps can stay open.')}
      </figcaption>
    </figure>
  );
};

export const CryptoBtcApplicationSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Lock Spot & Daily Reset',
      detail: 'Anchor HTF swings on one liquid spot BTC chart using a consistent 00:00 UTC or 00:00 NY daily open.',
    },
    {
      title: '2. Target Active Windows',
      detail: 'Prioritize London (02:00–05:00 NY) and US Equity/ETF open (09:30–11:30 NY) over thin weekend books.',
    },
    {
      title: '3. Check Funding & OI',
      detail: 'Inspect 8h funding rates and Open Interest only as secondary context beside MSS and FVG confirmation.',
    },
    {
      title: '4. Size by Risk $, Not 20x',
      detail: 'Compute BTC Qty = Risk $ ÷ Stop $ (including taker fees) so margin leverage never hides dollar exposure.',
    },
  ];
  return (
    <figure className="btc-card" data-btc-figure="sequence">
      <div className="btc-card-head">
        <div className="btc-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Bitcoin SMC Pre-Execution Workflow')}</span>
        </div>
        <span className="btc-badge">{t('BTC Routine')}</span>
      </div>
      <div className="btc-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`btc-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="btc-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="btc-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const CryptoBtcApplicationCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [accountEquity, setAccountEquity] = useState(10000);
  const [riskPct, setRiskPct] = useState(1);
  const [entryPrice, setEntryPrice] = useState(91000);
  const [stopPrice, setStopPrice] = useState(89500);
  const [roundTripFeePct, setRoundTripFeePct] = useState(0.1);

  const res = evaluateBtcRisk({
    accountEquity,
    riskPct,
    entryPrice,
    stopPrice,
    roundTripFeePct,
  });

  return (
    <figure className="btc-card" data-btc-figure="calculator">
      <div className="btc-card-head">
        <div className="btc-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Bitcoin Dollar-Risk Position Size, Leverage & Fee Calculator')}</span>
        </div>
        <span className="btc-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="btc-form-grid">
          <label className="btc-field">
            <span>{t('Account Equity ($)')}</span>
            <input type="number" step="500" min="100" max="5000000" value={accountEquity} onChange={(e) => setAccountEquity(Number(e.target.value))} />
          </label>
          <label className="btc-field">
            <span>{t('Risk Budget (%)')}</span>
            <input type="number" step="0.25" min="0.25" max="5" value={riskPct} onChange={(e) => setRiskPct(Number(e.target.value))} />
          </label>
          <label className="btc-field">
            <span>{t('Entry Price ($)')}</span>
            <input type="number" step="250" min="1000" max="500000" value={entryPrice} onChange={(e) => setEntryPrice(Number(e.target.value))} />
          </label>
          <label className="btc-field">
            <span>{t('Invalidation Stop ($)')}</span>
            <input type="number" step="250" min="500" max="500000" value={stopPrice} onChange={(e) => setStopPrice(Number(e.target.value))} />
          </label>
          <label className="btc-field">
            <span>{t('Round-Trip Fee (%)')}</span>
            <input type="number" step="0.02" min="0" max="0.5" value={roundTripFeePct} onChange={(e) => setRoundTripFeePct(Number(e.target.value))} />
          </label>
        </div>
      )}

      <div className="btc-metrics">
        <div className="btc-metric">
          <span className="btc-metric-label">{t('Stop Distance')}</span>
          <span className="btc-metric-val">{`$${res.stopDollars.toFixed(0)} (${res.stopPct}%)`}</span>
        </div>
        <div className="btc-metric">
          <span className="btc-metric-label">{t('Position Size (BTC)')}</span>
          <span className="btc-metric-val">{`${res.btcQuantity.toFixed(4)} BTC ($${res.notionalDollars.toFixed(0)})`}</span>
        </div>
        <div className="btc-metric">
          <span className="btc-metric-label">{t('Effective Leverage & Fees')}</span>
          <span className="btc-metric-val">{`${res.effectiveLeverage}x ($${res.estimatedFeeDollars.toFixed(2)} fee)`}</span>
        </div>
        <div className="btc-metric">
          <span className="btc-metric-label">{t('Sizing Status')}</span>
          <span className="btc-metric-val">{t(res.statusKey)}</span>
        </div>
      </div>

      <div className="btc-note">
        <strong>{t('BTC Sizing Note:')}</strong> {t(res.guidanceKey)}
      </div>
    </figure>
  );
};

export const CryptoBtcApplicationChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Sizing by 20x Leverage Slider',
      body: 'Picking a margin multiplier instead of dividing Risk $ by Stop $ causes oversized notional losses.',
    },
    {
      title: 'Mandatory CME Gap Fill Myth',
      body: 'Fading strong trends purely because a historical or maintenance CME gap sits far behind price.',
    },
    {
      title: 'Chasing Thin Weekend Wicks',
      body: 'Taking tight perp stops inside low-depth Saturday/Sunday books before Monday NY liquidity arrives.',
    },
  ];
  const gates = [
    'Higher-timeframe levels marked on one consistent liquid spot BTC feed.',
    'Daily candle open standardized to either 00:00 UTC or 00:00 NY (never mixed).',
    'Execution focused on London Open or US Equity/ETF overlap (09:30–11:30 NY).',
    'Perpetual funding rate and Open Interest checked only as secondary context.',
    'BTC quantity computed via Risk $ ÷ Stop $ after deducting round-trip taker fees.',
    'Weekend thin-book ranges treated cautiously with reduced size or observation only.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="btc-card" data-btc-figure="checklist">
      <div className="btc-card-head">
        <div className="btc-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three Crypto SMC Traps & Six 24/7 Execution Gates')}</span>
        </div>
        <span className="btc-badge">{t('BTC Gate')}</span>
      </div>
      <div className="btc-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="btc-trap-item">
            <div className="btc-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="btc-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`btc-gate-btn ${checked[i] ? 'is-checked' : ''}`}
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
