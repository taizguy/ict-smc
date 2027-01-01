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
import { evaluateGoldRisk, type GoldProductType } from '../utils/goldTradingMath';

export const GoldTradingHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  const pillars = [
    { x: 24, title: '1. Hypothesis', sub: 'HTF Draw & Invalidation', color: '#b45309' },
    { x: 192, title: '2. Liquidity Ref', sub: 'PDH/PDL & Asian Bounds', color: '#4f46e5' },
    { x: 360, title: '3. Session Window', sub: 'London 02–05 / NY 07–10', color: '#0891b2' },
    { x: 528, title: '4. Product & Entry', sub: 'Specs, Spread & Trigger', color: '#059669' },
  ];
  return (
    <figure className="gt-card" data-gt-figure="hero">
      <div className="gt-card-head">
        <div className="gt-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Four-Question Gold Daily Bias Architecture')}</span>
        </div>
        <span className="gt-badge">{t('Study Framework')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="gt-svg"
        role="img"
        aria-label={t('Four gold daily bias questions: Directional Hypothesis, Liquidity Reference, Observation Window, and Product-Specific Entry')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--gt-border)" />
        {pillars.map((p) => (
          <g key={p.title}>
            <rect x={p.x} y="28" width="160" height="122" rx="8" fill={`${p.color}12`} stroke={p.color} />
            <text x={p.x + 80} y="68" textAnchor="middle" fill={p.color} fontSize="10" fontWeight="700">{t(p.title)}</text>
            <text x={p.x + 80} y="106" textAnchor="middle" fill="var(--gt-ink)" fontSize="8.6" direction="ltr" unicodeBidi="isolate">{t(p.sub)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="gt-caption">
        {t('Treat the four pillars as falsifiable study questions rather than a guaranteed daily outcome machine.')}
      </figcaption>
    </figure>
  );
};

export const GoldTradingSpecsDiagram: React.FC = () => {
  const { t } = useTranslation();
  const cards = [
    { x: 24, title: 'XAUUSD 1.00 Lot CFD', mid: '100 troy oz | $100 per $1 move', bot: 'Broker pip: $0.01 or $0.10', color: '#b45309' },
    { x: 254, title: 'COMEX GC Futures', mid: '100 troy oz | $10 per $0.10 tick', bot: 'Exchange book + expiry date', color: '#4f46e5' },
    { x: 484, title: 'COMEX MGC / 0.10 CFD', mid: '10 troy oz | $10 per $1 move', bot: 'Granular micro risk scaling', color: '#059669' },
  ];
  return (
    <figure className="gt-card" data-gt-figure="specs">
      <div className="gt-card-head">
        <div className="gt-card-title">
          <Scale size={16} aria-hidden="true" />
          <span>{t('Gold Contract Multipliers: XAUUSD CFD vs. COMEX GC & MGC')}</span>
        </div>
        <span className="gt-badge">{t('Contract Specs')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="gt-svg"
        role="img"
        aria-label={t('Comparison of XAUUSD 1.00 lot, COMEX GC futures, and 10 oz MGC or 0.10 CFD sizing multipliers')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--gt-border)" />
        {cards.map((c) => (
          <g key={c.title}>
            <rect x={c.x} y="26" width="212" height="128" rx="8" fill={`${c.color}10`} stroke={c.color} />
            <text x={c.x + 106} y="56" textAnchor="middle" fill={c.color} fontSize="10" fontWeight="700">{t(c.title)}</text>
            <text x={c.x + 106} y="92" textAnchor="middle" fill="var(--gt-ink)" fontSize="8.8" className="mono">{t(c.mid)}</text>
            <text x={c.x + 106} y="124" textAnchor="middle" fill="var(--gt-muted)" fontSize="8.4">{t(c.bot)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="gt-caption">
        {t('Always verify exact symbol, quote increment, and dollar value per unit before transferring any stop distance across gold products.')}
      </figcaption>
    </figure>
  );
};

export const GoldTradingSessionsDiagram: React.FC = () => {
  const { t } = useTranslation();
  const blocks = [
    { x: 24, w: 158, title: 'Asian 20:00–02:00', sub: 'Range accumulation', color: '#4f46e5' },
    { x: 194, w: 158, title: 'London 02:00–05:00', sub: 'Asian/PDL sweep test', color: '#b45309' },
    { x: 364, w: 162, title: 'NY 07:00–10:00', sub: '08:30 news + COMEX flow', color: '#059669' },
    { x: 538, w: 158, title: '00:00 vs 50% Mid', sub: 'Distinct reference tools', color: '#0891b2' },
  ];
  return (
    <figure className="gt-card" data-gt-figure="sessions">
      <div className="gt-card-head">
        <div className="gt-card-title">
          <Clock size={16} aria-hidden="true" />
          <span>{t('Gold Session Rhythm (America/New_York) & Midnight Open Separation')}</span>
        </div>
        <span className="gt-badge">{t('NY Clock')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="gt-svg"
        role="img"
        aria-label={t('Gold intraday sequence across Asian, London, and New York Killzones plus Midnight Open vs 50% range midpoint')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--gt-border)" />
        {blocks.map((b) => (
          <g key={b.title}>
            <rect x={b.x} y="28" width={b.w} height="124" rx="8" fill={`${b.color}12`} stroke={b.color} />
            <text x={b.x + b.w / 2} y="68" textAnchor="middle" fill={b.color} fontSize="9.4" fontWeight="700" className="mono" direction="ltr" unicodeBidi="isolate">{t(b.title)}</text>
            <text x={b.x + b.w / 2} y="106" textAnchor="middle" fill="var(--gt-ink)" fontSize="8.5">{t(b.sub)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="gt-caption">
        {t('Plot sessions in America/New_York time and keep the 00:00 Midnight Open distinct from a named dealing range midpoint.')}
      </figcaption>
    </figure>
  );
};

export const GoldTradingIdmDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="gt-card" data-gt-figure="idm">
      <div className="gt-card-head">
        <div className="gt-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Inducement (Nearer Swing) vs. Deeper Structural POI Comparison')}</span>
        </div>
        <span className="gt-badge">{t('4 Outcomes')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="gt-svg"
        role="img"
        aria-label={t('Chart comparing pre-labeled nearer inducement swing against deeper FVG or Order Block with four possible outcome branches')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--gt-border)" />
        <line x1="46" y1="88" x2="430" y2="88" stroke="#b4530966" strokeDasharray="4 4" />
        <text x="52" y="81" fill="#b45309" fontSize="8.6" fontWeight="700">{t('Nearer Swing (IDM Candidate)')}</text>
        <line x1="46" y1="138" x2="430" y2="138" stroke="#05966966" strokeDasharray="4 4" />
        <text x="52" y="131" fill="#059669" fontSize="8.6" fontWeight="700">{t('Farther POI (Deep FVG / OB)')}</text>
        <polyline points="60,148 150,48 230,86 300,136 395,52" fill="none" stroke="#4f46e5" strokeWidth="2.8" />
        <polyline points="230,86 330,42" fill="none" stroke="#0891b2" strokeWidth="2" strokeDasharray="4 4" />
        <rect x="448" y="26" width="246" height="132" rx="8" fill="#4f46e510" stroke="#4f46e5" />
        <text x="571" y="50" textAnchor="middle" fill="#4f46e5" fontSize="9.6" fontWeight="700">{t('Log All 4 Branches')}</text>
        <text x="571" y="76" textAnchor="middle" fill="var(--gt-ink)" fontSize="8.3">{t('1. First-POI direct continuation')}</text>
        <text x="571" y="98" textAnchor="middle" fill="var(--gt-ink)" fontSize="8.3">{t('2. Nearer sweep -> deeper bounce')}</text>
        <text x="571" y="120" textAnchor="middle" fill="var(--gt-ink)" fontSize="8.3">{t('3. Full invalidation through both')}</text>
        <text x="571" y="142" textAnchor="middle" fill="var(--gt-muted)" fontSize="8.3">{t('4. Sideways expiry (no fill)')}</text>
      </svg>
      <figcaption className="gt-caption">
        {t('Pre-label nearer and farther zones before the pullback so first-zone reactions and full failures are recorded honestly.')}
      </figcaption>
    </figure>
  );
};

export const GoldTradingSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Verify Product Specs',
      detail: 'Record exact gold symbol (XAUUSD CFD vs COMEX GC/MGC), tick step, and dollar value per $1.00 move.',
    },
    {
      title: '2. Mark NY Session Refs',
      detail: 'Plot PDH/PDL, Asian Range (20:00–02:00 NY), and 00:00 NY Midnight Open separately from range 50% midpoint.',
    },
    {
      title: '3. Check 08:30 News & Spread',
      detail: 'Note CPI/NFP/FOMC releases and confirm bid-ask spread stays small relative to your structural stop distance.',
    },
    {
      title: '4. Log All Outcomes',
      detail: 'Record filled entries, unfilled 50% FVG limits, first-POI runs, and invalidations under the same rule set.',
    },
  ];
  return (
    <figure className="gt-card" data-gt-figure="sequence">
      <div className="gt-card-head">
        <div className="gt-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Gold Pre-Session Study Routine')}</span>
        </div>
        <span className="gt-badge">{t('Session Routine')}</span>
      </div>
      <div className="gt-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`gt-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="gt-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="gt-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const GoldTradingCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [product, setProduct] = useState<GoldProductType>('xauusd-std');
  const [accountEquity, setAccountEquity] = useState(10000);
  const [riskPct, setRiskPct] = useState(1);
  const [stopDollars, setStopDollars] = useState(6);
  const [spreadDollars, setSpreadDollars] = useState(0.35);

  const res = evaluateGoldRisk({
    product,
    accountEquity,
    riskPct,
    stopDollars,
    spreadDollars,
  });

  return (
    <figure className="gt-card" data-gt-figure="calculator">
      <div className="gt-card-head">
        <div className="gt-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Gold Position Size, Tick-Value & Spread-Drag Calculator')}</span>
        </div>
        <span className="gt-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="gt-form-grid">
          <label className="gt-field">
            <span>{t('Gold Instrument')}</span>
            <select value={product} onChange={(e) => setProduct(e.target.value as GoldProductType)}>
              <option value="xauusd-std">{t('XAUUSD Standard CFD (100 oz)')}</option>
              <option value="xauusd-mini">{t('XAUUSD Mini CFD (10 oz)')}</option>
              <option value="gc-futures">{t('COMEX GC Futures (100 oz)')}</option>
              <option value="mgc-futures">{t('COMEX MGC Micro (10 oz)')}</option>
            </select>
          </label>
          <label className="gt-field">
            <span>{t('Account Equity ($)')}</span>
            <input type="number" step="500" min="200" max="1000000" value={accountEquity} onChange={(e) => setAccountEquity(Number(e.target.value))} />
          </label>
          <label className="gt-field">
            <span>{t('Risk Budget (%)')}</span>
            <input type="number" step="0.25" min="0.25" max="5" value={riskPct} onChange={(e) => setRiskPct(Number(e.target.value))} />
          </label>
          <label className="gt-field">
            <span>{t('Structural Stop ($ Move)')}</span>
            <input type="number" step="0.5" min="1" max="80" value={stopDollars} onChange={(e) => setStopDollars(Number(e.target.value))} />
          </label>
          <label className="gt-field">
            <span>{t('Spread + Slippage ($)')}</span>
            <input type="number" step="0.05" min="0" max="10" value={spreadDollars} onChange={(e) => setSpreadDollars(Number(e.target.value))} />
          </label>
        </div>
      )}

      <div className="gt-metrics">
        <div className="gt-metric">
          <span className="gt-metric-label">{t('Max Risk Allowance')}</span>
          <span className="gt-metric-val">{`$${res.maxRiskDollars.toFixed(2)}`}</span>
        </div>
        <div className="gt-metric">
          <span className="gt-metric-label">{t('Recommended Size')}</span>
          <span className="gt-metric-val">{`${res.recommendedUnits} ${t(res.unitLabelKey)}`}</span>
        </div>
        <div className="gt-metric">
          <span className="gt-metric-label">{t('Effective Risk (Incl. Spread)')}</span>
          <span className="gt-metric-val">{`$${res.actualRiskDollars.toFixed(2)} (${res.spreadSharePct}%)`}</span>
        </div>
        <div className="gt-metric">
          <span className="gt-metric-label">{t('Sizing Audit Status')}</span>
          <span className="gt-metric-val">{t(res.statusKey)}</span>
        </div>
      </div>

      <div className="gt-note">
        <strong>{t('Sizing Guidance:')}</strong> {t(res.guidanceKey)}
      </div>
    </figure>
  );
};

export const GoldTradingChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Pip-Label Confusion',
      body: 'Assuming "20 pips" on XAUUSD equals the same dollar move across every broker or COMEX futures contract.',
    },
    {
      title: 'Dogmatic IDM Rule',
      body: 'Refusing to log valid first-POI continuations by claiming every first Order Block is rigged to fail.',
    },
    {
      title: 'Unhedged 08:30 News Gambling',
      body: 'Leaving tight intraday gold stops open through CPI or NFP spikes where spread expansion triggers slippage.',
    },
  ];
  const gates = [
    'Exact gold symbol, quote increment, and dollar-per-$1 move verified on chart.',
    'Daily bias written as hypothesis, liquidity target, window, and invalidation.',
    '00:00 NY Midnight Open and named range 50% equilibrium plotted separately.',
    'Asian Range (20:00–02:00 NY) and PDH/PDL marked prior to London Killzone.',
    'High-impact 08:30 NY macro schedule checked before placing limit orders.',
    'Unfilled 50% FVG pullbacks and invalidations logged beside filled setups.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="gt-card" data-gt-figure="checklist">
      <div className="gt-card-head">
        <div className="gt-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three Gold Study Traps & Six Session Execution Gates')}</span>
        </div>
        <span className="gt-badge">{t('Gold Gate')}</span>
      </div>
      <div className="gt-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="gt-trap-item">
            <div className="gt-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="gt-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`gt-gate-btn ${checked[i] ? 'is-checked' : ''}`}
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
