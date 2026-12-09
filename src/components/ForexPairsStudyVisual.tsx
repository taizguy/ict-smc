import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
  PlayCircle,
  Scale,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateForexRisk, type ForexPair } from '../utils/forexPairsStudyMath';

export const ForexPairsStudyHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  const cols = [
    { x: 24, title: 'DXY (Dollar Index)', mid: 'Top-down USD liquidity anchor', bot: 'Inverse tide for EU & GU', color: '#4f46e5' },
    { x: 254, title: 'EUR/USD vs. GBP/USD', mid: 'Confirm pair MSS separately', bot: 'Decouples on ECB / BoE news', color: '#0f766e' },
    { x: 484, title: 'EUR/GBP Cross Filter', mid: 'Relative strength tiebreaker', bot: 'Selects stronger/weaker leg', color: '#059669' },
  ];
  return (
    <figure className="fx-card" data-fx-figure="hero">
      <div className="fx-card-head">
        <div className="fx-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('DXY -> EUR/USD & GBP/USD -> EUR/GBP Triad Relationship')}</span>
        </div>
        <span className="fx-badge">{t('FX Triad')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="fx-svg"
        role="img"
        aria-label={t('Three-part forex analysis workflow connecting DXY inverse anchor, EUR/USD and GBP/USD structure, and EUR/GBP filter')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--fx-border)" />
        {cols.map((c) => (
          <g key={c.title}>
            <rect x={c.x} y="26" width="212" height="128" rx="8" fill={`${c.color}10`} stroke={c.color} />
            <text x={c.x + 106} y="56" textAnchor="middle" fill={c.color} fontSize="9.8" fontWeight="700">{t(c.title)}</text>
            <text x={c.x + 106} y="92" textAnchor="middle" fill="var(--fx-ink)" fontSize="8.8">{t(c.mid)}</text>
            <text x={c.x + 106} y="124" textAnchor="middle" fill="var(--fx-muted)" fontSize="8.3">{t(c.bot)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="fx-caption">
        {t('Begin with DXY context, verify EUR/GBP relative strength, and confirm Market Structure Shift directly on your chosen pair.')}
      </figcaption>
    </figure>
  );
};

export const ForexPairsStudyProfileDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="fx-card" data-fx-figure="profile">
      <div className="fx-card-head">
        <div className="fx-card-title">
          <Scale size={16} aria-hidden="true" />
          <span>{t('Fiber (EUR/USD) vs. Cable (GBP/USD) Microstructure Contrast')}</span>
        </div>
        <span className="fx-badge">{t('Pair Profile')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="fx-svg"
        role="img"
        aria-label={t('Comparison of EUR/USD tighter spreads and smoother pullbacks versus GBP/USD wider daily range and deeper wicks')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--fx-border)" />
        <rect x="24" y="26" width="322" height="128" rx="8" fill="#0f766e10" stroke="#0f766e" />
        <text x="185" y="54" textAnchor="middle" fill="#0f766e" fontSize="10" fontWeight="700">{t('EUR/USD ("Fiber")')}</text>
        <text x="185" y="88" textAnchor="middle" fill="var(--fx-ink)" fontSize="8.6">{t('Tighter spreads | Deepest FX liquidity')}</text>
        <text x="185" y="122" textAnchor="middle" fill="var(--fx-muted)" fontSize="8.4">{t('Cleaner FVG pullbacks | Fed + ECB')}</text>

        <rect x="374" y="26" width="322" height="128" rx="8" fill="#4f46e510" stroke="#4f46e5" />
        <text x="535" y="54" textAnchor="middle" fill="#4f46e5" fontSize="10" fontWeight="700">{t('GBP/USD ("Cable")')}</text>
        <text x="535" y="88" textAnchor="middle" fill="var(--fx-ink)" fontSize="8.6">{t('Wider ADR | Sharper stop-sweep wicks')}</text>
        <text x="535" y="122" textAnchor="middle" fill="var(--fx-muted)" fontSize="8.4">{t('Needs wider structural buffer | Fed + BoE')}</text>
      </svg>
      <figcaption className="fx-caption">
        {t('Both quote $10/pip per standard lot, yet Cable often demands slightly wider invalidation buffers than Fiber.')}
      </figcaption>
    </figure>
  );
};

export const ForexPairsStudyEurgbpDiagram: React.FC = () => {
  const { t } = useTranslation();
  const quadrants = [
    { x: 24, y: 26, title: 'DXY Down + EUR/GBP Up', sub: 'Favor EUR/USD Longs', color: '#059669' },
    { x: 374, y: 26, title: 'DXY Down + EUR/GBP Down', sub: 'Favor GBP/USD Longs', color: '#0f766e' },
    { x: 24, y: 98, title: 'DXY Up + EUR/GBP Down', sub: 'Favor EUR/USD Shorts', color: '#e11d48' },
    { x: 374, y: 98, title: 'DXY Up + EUR/GBP Up', sub: 'Favor GBP/USD Shorts', color: '#4f46e5' },
  ];
  return (
    <figure className="fx-card" data-fx-figure="eurgbp">
      <div className="fx-card-head">
        <div className="fx-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('EUR/GBP Cross-Pair Strength Matrix')}</span>
        </div>
        <span className="fx-badge">{t('Pair Filter')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="fx-svg"
        role="img"
        aria-label={t('Four-quadrant matrix mapping DXY and EUR/GBP direction to EUR/USD or GBP/USD selection')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--fx-border)" />
        {quadrants.map((q) => (
          <g key={q.title}>
            <rect x={q.x} y={q.y} width="322" height="58" rx="8" fill={`${q.color}10`} stroke={q.color} />
            <text x={q.x + 161} y={q.y + 23} textAnchor="middle" fill={q.color} fontSize="9.2" fontWeight="700">{t(q.title)}</text>
            <text x={q.x + 161} y={q.y + 44} textAnchor="middle" fill="var(--fx-ink)" fontSize="8.6">{t(q.sub)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="fx-caption">
        {t('Check EUR/GBP before execution so you ride the currency leading momentum instead of the laggard.')}
      </figcaption>
    </figure>
  );
};

export const ForexPairsStudySessionsDiagram: React.FC = () => {
  const { t } = useTranslation();
  const blocks = [
    { x: 24, w: 158, title: 'Asian 20:00–00:00', sub: 'Builds range high/low', color: '#4f46e5' },
    { x: 194, w: 158, title: 'London 02:00–05:00', sub: 'Judas sweep & high/low', color: '#0f766e' },
    { x: 364, w: 162, title: 'NY Overlap 07–11', sub: 'Peak flow + 08:30 news', color: '#059669' },
    { x: 538, w: 158, title: '17:00 NY Rollover', sub: 'Avoid tight stops (spread)', color: '#e11d48' },
  ];
  return (
    <figure className="fx-card" data-fx-figure="sessions">
      <div className="fx-card-head">
        <div className="fx-card-title">
          <Clock size={16} aria-hidden="true" />
          <span>{t('London, NY Overlap & 17:00 NY Rollover Schedule')}</span>
        </div>
        <span className="fx-badge">{t('FX Clock')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="fx-svg"
        role="img"
        aria-label={t('Forex session sequence across Asian Range, London Killzone, New York Overlap, and 17:00 NY rollover spread widening')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--fx-border)" />
        {blocks.map((b) => (
          <g key={b.title}>
            <rect x={b.x} y="28" width={b.w} height="124" rx="8" fill={`${b.color}12`} stroke={b.color} />
            <text x={b.x + b.w / 2} y="68" textAnchor="middle" fill={b.color} fontSize="9.2" fontWeight="700" className="mono">{t(b.title)}</text>
            <text x={b.x + b.w / 2} y="106" textAnchor="middle" fill="var(--fx-ink)" fontSize="8.5">{t(b.sub)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="fx-caption">
        {t('Concentrate intraday forex study inside London and New York Killzones while steering clear of 17:00 NY rollover spread spikes.')}
      </figcaption>
    </figure>
  );
};

export const ForexPairsStudySequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Frame DXY Liquidity',
      detail: 'Inspect Daily/4H DXY first to note nearby Buy-Side/Sell-Side draws and Dollar Fair Value Gaps.',
    },
    {
      title: '2. Filter with EUR/GBP',
      detail: 'Check EUR/GBP direction to choose whether EUR/USD or GBP/USD offers cleaner relative momentum.',
    },
    {
      title: '3. Mark Asian & News',
      detail: 'Plot Asian Range (20:00–00:00 NY), 00:00 Midnight Open, and scheduled US/ECB/BoE macro releases.',
    },
    {
      title: '4. Compute Spread-Safe Lots',
      detail: 'Add spread and commission pips to your structural stop before sizing, and avoid double-stacking EU + GU.',
    },
  ];
  return (
    <figure className="fx-card" data-fx-figure="sequence">
      <div className="fx-card-head">
        <div className="fx-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Forex Pair Pre-Session Workflow')}</span>
        </div>
        <span className="fx-badge">{t('FX Routine')}</span>
      </div>
      <div className="fx-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`fx-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="fx-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="fx-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const ForexPairsStudyCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [pair, setPair] = useState<ForexPair>('EURUSD');
  const [accountEquity, setAccountEquity] = useState(5000);
  const [riskPct, setRiskPct] = useState(1);
  const [stopPips, setStopPips] = useState(12);
  const [spreadAndCommPips, setSpreadAndCommPips] = useState(1);

  const res = evaluateForexRisk({
    pair,
    accountEquity,
    riskPct,
    stopPips,
    spreadAndCommPips,
  });

  return (
    <figure className="fx-card" data-fx-figure="calculator">
      <div className="fx-card-head">
        <div className="fx-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('EUR/USD & GBP/USD Lot Size and Spread-Drag Calculator')}</span>
        </div>
        <span className="fx-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="fx-form-grid">
          <label className="fx-field">
            <span>{t('Currency Pair')}</span>
            <select value={pair} onChange={(e) => setPair(e.target.value as ForexPair)}>
              <option value="EURUSD">{t('EUR/USD (Fiber — $10/pip)')}</option>
              <option value="GBPUSD">{t('GBP/USD (Cable — $10/pip)')}</option>
            </select>
          </label>
          <label className="fx-field">
            <span>{t('Account Equity ($)')}</span>
            <input type="number" step="500" min="100" max="2000000" value={accountEquity} onChange={(e) => setAccountEquity(Number(e.target.value))} />
          </label>
          <label className="fx-field">
            <span>{t('Risk Budget (%)')}</span>
            <input type="number" step="0.25" min="0.25" max="5" value={riskPct} onChange={(e) => setRiskPct(Number(e.target.value))} />
          </label>
          <label className="fx-field">
            <span>{t('Structural Stop (Pips)')}</span>
            <input type="number" step="1" min="2" max="150" value={stopPips} onChange={(e) => setStopPips(Number(e.target.value))} />
          </label>
          <label className="fx-field">
            <span>{t('Spread + Comm (Pips)')}</span>
            <input type="number" step="0.2" min="0" max="10" value={spreadAndCommPips} onChange={(e) => setSpreadAndCommPips(Number(e.target.value))} />
          </label>
        </div>
      )}

      <div className="fx-metrics">
        <div className="fx-metric">
          <span className="fx-metric-label">{t('Max Risk Allowance')}</span>
          <span className="fx-metric-val">{`$${res.maxRiskDollars.toFixed(2)}`}</span>
        </div>
        <div className="fx-metric">
          <span className="fx-metric-label">{t('Recommended Lot Size')}</span>
          <span className="fx-metric-val">{`${res.recommendedLots.toFixed(2)} lots (${res.recommendedMicroLots} micro)`}</span>
        </div>
        <div className="fx-metric">
          <span className="fx-metric-label">{t('Effective Risk & Spread Share')}</span>
          <span className="fx-metric-val">{`$${res.actualRiskDollars.toFixed(2)} (${res.spreadDragPct}%)`}</span>
        </div>
        <div className="fx-metric">
          <span className="fx-metric-label">{t('Sizing Audit Status')}</span>
          <span className="fx-metric-val">{t(res.statusKey)}</span>
        </div>
      </div>

      <div className="fx-note">
        <strong>{t('FX Sizing Note:')}</strong> {t(res.guidanceKey)}
      </div>
    </figure>
  );
};

export const ForexPairsStudyChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Double-Stacking EU + GU',
      body: 'Risking 1% on EUR/USD and 1% on GBP/USD simultaneously quietly puts ~2% on a single US Dollar swing.',
    },
    {
      title: '17:00 NY Rollover Stop-Outs',
      body: 'Leaving 6–10 pip intraday stops open through daily bank rollover when broker spreads widen 3× to 6×.',
    },
    {
      title: 'Ignoring ECB & BoE Releases',
      body: 'Tracking only US CPI/NFP while forgetting UK and Eurozone rate prints that decouple Fiber and Cable.',
    },
  ];
  const gates = [
    'DXY higher-timeframe draw mapped prior to inspecting EUR/USD or GBP/USD.',
    'EUR/GBP relative-strength direction checked to avoid trading the weaker pair.',
    'Asian Range (20:00–00:00 NY) and 00:00 Midnight Open marked cleanly.',
    'US, Eurozone, and UK macro calendars verified before London or NY Open.',
    'Structural stop + spread buffer used in lot sizing (never double-stacking USD risk).',
    'Open intraday positions reviewed or cleared ahead of 17:00 NY bank rollover.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="fx-card" data-fx-figure="checklist">
      <div className="fx-card-head">
        <div className="fx-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three Forex Pair Traps & Six Session Execution Gates')}</span>
        </div>
        <span className="fx-badge">{t('FX Gate')}</span>
      </div>
      <div className="fx-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="fx-trap-item">
            <div className="fx-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="fx-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`fx-gate-btn ${checked[i] ? 'is-checked' : ''}`}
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
