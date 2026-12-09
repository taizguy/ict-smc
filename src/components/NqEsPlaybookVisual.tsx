import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Compass,
  PlayCircle,
  Scale,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateFuturesRisk, type FuturesContract } from '../utils/nqEsPlaybookMath';

export const NqEsPlaybookHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  const cols = [
    { x: 24, title: 'NQ / MNQ (Nasdaq-100)', mid: '100 tech/growth names', bot: '$20/pt ($2 micro) | Higher ATR', color: '#2563eb' },
    { x: 254, title: 'ES / MES (S&P 500)', mid: '500 broad large-caps', bot: '$50/pt ($5 micro) | Deeper book', color: '#059669' },
    { x: 484, title: 'Playbook Rule', mid: 'Match stop to volatility', bot: 'Scale MNQ/MES for equal $ risk', color: '#4f46e5' },
  ];
  return (
    <figure className="nq-card" data-nq-figure="hero">
      <div className="nq-card-head">
        <div className="nq-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('NQ vs. ES Contract DNA & Volatility Contrast')}</span>
        </div>
        <span className="nq-badge">{t('Index Contrast')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="nq-svg"
        role="img"
        aria-label={t('Comparison of Nasdaq-100 NQ/MNQ volatility and S&P 500 ES/MES order-book depth and dollar multipliers')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--nq-border)" />
        {cols.map((c) => (
          <g key={c.title}>
            <rect x={c.x} y="26" width="212" height="128" rx="8" fill={`${c.color}10`} stroke={c.color} />
            <text x={c.x + 106} y="56" textAnchor="middle" fill={c.color} fontSize="9.8" fontWeight="700">{t(c.title)}</text>
            <text x={c.x + 106} y="92" textAnchor="middle" fill="var(--nq-ink)" fontSize="8.8">{t(c.mid)}</text>
            <text x={c.x + 106} y="124" textAnchor="middle" fill="var(--nq-muted)" fontSize="8.2" className="mono">{t(c.bot)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="nq-caption">
        {t('High directional correlation does not mean equal tick noise—size MNQ and MES individually by structural stop distance.')}
      </figcaption>
    </figure>
  );
};

export const NqEsPlaybookSpecsDiagram: React.FC = () => {
  const { t } = useTranslation();
  const cards = [
    { x: 24, title: 'NQ: $5/tick', sub: '25 pt stop = $500', color: '#e11d48' },
    { x: 192, title: 'MNQ: $0.50/tick', sub: '25 pt stop = $50', color: '#2563eb' },
    { x: 360, title: 'ES: $12.50/tick', sub: '8 pt stop = $400', color: '#d97706' },
    { x: 528, title: 'MES: $1.25/tick', sub: '8 pt stop = $40', color: '#059669' },
  ];
  return (
    <figure className="nq-card" data-nq-figure="specs">
      <div className="nq-card-head">
        <div className="nq-card-title">
          <Scale size={16} aria-hidden="true" />
          <span>{t('CME Tick Multipliers & Stop-Distance Dollar Risk Matrix')}</span>
        </div>
        <span className="nq-badge">{t('0.25 Tick')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="nq-svg"
        role="img"
        aria-label={t('Dollar risk per contract for NQ, MNQ, ES, and MES at representative 25-point and 8-point stop widths')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--nq-border)" />
        {cards.map((c) => (
          <g key={c.title}>
            <rect x={c.x} y="28" width="160" height="122" rx="8" fill={`${c.color}12`} stroke={c.color} />
            <text x={c.x + 80} y="68" textAnchor="middle" fill={c.color} fontSize="10" fontWeight="700" className="mono">{t(c.title)}</text>
            <text x={c.x + 80} y="106" textAnchor="middle" fill="var(--nq-ink)" fontSize="8.8" className="mono">{t(c.sub)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="nq-caption">
        {t('Micro contracts preserve identical chart structure while compressing dollar risk to 1/10th of E-mini contracts.')}
      </figcaption>
    </figure>
  );
};

export const NqEsPlaybookTimelineDiagram: React.FC = () => {
  const { t } = useTranslation();
  const blocks = [
    { x: 24, w: 158, title: '18:00–07:00 ETH', sub: 'Overnight & 00:00 MO', color: '#4f46e5' },
    { x: 194, w: 158, title: '07:00–09:30 Pre', sub: '08:30 macro + PMH/PML', color: '#d97706' },
    { x: 364, w: 162, title: '09:30–11:00 AM', sub: 'Opening bell + Silver Bullet', color: '#059669' },
    { x: 538, w: 158, title: '12:00 Lunch / PM', sub: 'Skip chop -> 13:30–16:00', color: '#2563eb' },
  ];
  return (
    <figure className="nq-card" data-nq-figure="timeline">
      <div className="nq-card-head">
        <div className="nq-card-title">
          <Clock size={16} aria-hidden="true" />
          <span>{t('America/New_York Index-Futures Session Schedule')}</span>
        </div>
        <span className="nq-badge">{t('ETH vs RTH')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="nq-svg"
        role="img"
        aria-label={t('Full New York futures schedule from 18:00 Globex open through 09:30 cash bell, lunch chop, and 16:00 close')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--nq-border)" />
        {blocks.map((b) => (
          <g key={b.title}>
            <rect x={b.x} y="28" width={b.w} height="124" rx="8" fill={`${b.color}12`} stroke={b.color} />
            <text x={b.x + b.w / 2} y="68" textAnchor="middle" fill={b.color} fontSize="9.4" fontWeight="700" className="mono">{t(b.title)}</text>
            <text x={b.x + b.w / 2} y="106" textAnchor="middle" fill="var(--nq-ink)" fontSize="8.5">{t(b.sub)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="nq-caption">
        {t('Declare ETH Globex vs RTH-only feed upfront—09:30 RTH gaps often reflect overnight Globex execution rather than missing liquidity.')}
      </figcaption>
    </figure>
  );
};

export const NqEsPlaybookSmtDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="nq-card" data-nq-figure="smt">
      <div className="nq-card-head">
        <div className="nq-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Aligned-Timestamp NQ vs. ES SMT Divergence & Invalidation')}</span>
        </div>
        <span className="nq-badge">{t('SMT Context')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="nq-svg"
        role="img"
        aria-label={t('Side-by-side comparison showing ES sweeping a pre-market high while NQ forms a lower high, plus MSS confirmation')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--nq-border)" />
        <rect x="24" y="26" width="322" height="133" rx="8" fill="#2563eb10" stroke="#2563eb" />
        <text x="185" y="48" textAnchor="middle" fill="#2563eb" fontSize="9.8" fontWeight="700">{t('ES Sweeps Pre-Market High')}</text>
        <line x1="48" y1="80" x2="322" y2="80" stroke="#d9770688" strokeDasharray="4 4" />
        <polyline points="56,130 120,80 185,112 248,62 310,132" fill="none" stroke="#2563eb" strokeWidth="2.6" />
        <text x="185" y="148" textAnchor="middle" fill="var(--nq-muted)" fontSize="8.4">{t('Takes buy-side high, then shifts down')}</text>

        <rect x="374" y="26" width="322" height="133" rx="8" fill="#05966910" stroke="#059669" />
        <text x="535" y="48" textAnchor="middle" fill="#059669" fontSize="9.8" fontWeight="700">{t('NQ Prints Lower High (Weaker)')}</text>
        <line x1="398" y1="74" x2="672" y2="74" stroke="#d9770688" strokeDasharray="4 4" />
        <polyline points="406,130 470,74 535,112 598,92 660,140" fill="none" stroke="#059669" strokeWidth="2.6" />
        <text x="535" y="148" textAnchor="middle" fill="var(--nq-muted)" fontSize="8.4">{t('Divergence valid only if MSS follows')}</text>
      </svg>
      <figcaption className="nq-caption">
        {t('Check both contracts at identical New York timestamps; if the lagging index catches up and breaks the extreme, exit the divergence thesis.')}
      </figcaption>
    </figure>
  );
};

export const NqEsPlaybookSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Verify ETH vs RTH Feed',
      detail: 'Confirm chart displays continuous ETH Globex or RTH-only hours in America/New_York before marking levels.',
    },
    {
      title: '2. Plot Overnight & 08:30',
      detail: 'Mark Overnight High/Low, Pre-Market High/Low, 00:00 Midnight Open, and scheduled 08:30/10:00 macro releases.',
    },
    {
      title: '3. Observe 09:30 Sweep',
      detail: 'Allow the initial 09:30 cash-open burst to sweep an extreme and check NQ vs ES SMT + 1m/5m MSS + FVG.',
    },
    {
      title: '4. Size in MNQ / MES',
      detail: 'Divide fixed dollar risk by (structural stop points × point value) so volatile NQ days stay inside your cap.',
    },
  ];
  return (
    <figure className="nq-card" data-nq-figure="sequence">
      <div className="nq-card-head">
        <div className="nq-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step New York Open Futures Checklist')}</span>
        </div>
        <span className="nq-badge">{t('Pre-Bell Routine')}</span>
      </div>
      <div className="nq-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`nq-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="nq-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="nq-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const NqEsPlaybookCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [contract, setContract] = useState<FuturesContract>('MNQ');
  const [accountEquity, setAccountEquity] = useState(10000);
  const [riskPct, setRiskPct] = useState(1);
  const [stopPoints, setStopPoints] = useState(25);
  const [roundTripFeePerContract, setRoundTripFeePerContract] = useState(1.25);

  const res = evaluateFuturesRisk({
    contract,
    accountEquity,
    riskPct,
    stopPoints,
    roundTripFeePerContract,
  });

  return (
    <figure className="nq-card" data-nq-figure="calculator">
      <div className="nq-card-head">
        <div className="nq-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('NQ / MNQ / ES / MES Contract Sizing & Tick Risk Calculator')}</span>
        </div>
        <span className="nq-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="nq-form-grid">
          <label className="nq-field">
            <span>{t('CME Futures Contract')}</span>
            <select value={contract} onChange={(e) => setContract(e.target.value as FuturesContract)}>
              <option value="MNQ">{t('MNQ — Micro Nasdaq ($2/pt)')}</option>
              <option value="NQ">{t('NQ — E-mini Nasdaq ($20/pt)')}</option>
              <option value="MES">{t('MES — Micro S&P 500 ($5/pt)')}</option>
              <option value="ES">{t('ES — E-mini S&P 500 ($50/pt)')}</option>
            </select>
          </label>
          <label className="nq-field">
            <span>{t('Account Equity ($)')}</span>
            <input type="number" step="500" min="500" max="2000000" value={accountEquity} onChange={(e) => setAccountEquity(Number(e.target.value))} />
          </label>
          <label className="nq-field">
            <span>{t('Risk per Trade (%)')}</span>
            <input type="number" step="0.25" min="0.25" max="5" value={riskPct} onChange={(e) => setRiskPct(Number(e.target.value))} />
          </label>
          <label className="nq-field">
            <span>{t('Structural Stop (Points)')}</span>
            <input type="number" step="1" min="1" max="150" value={stopPoints} onChange={(e) => setStopPoints(Number(e.target.value))} />
          </label>
          <label className="nq-field">
            <span>{t('Round-Trip Fee ($/Contract)')}</span>
            <input type="number" step="0.25" min="0" max="25" value={roundTripFeePerContract} onChange={(e) => setRoundTripFeePerContract(Number(e.target.value))} />
          </label>
        </div>
      )}

      <div className="nq-metrics">
        <div className="nq-metric">
          <span className="nq-metric-label">{t('Max Risk Allowance')}</span>
          <span className="nq-metric-val">{`$${res.maxRiskDollars.toFixed(2)}`}</span>
        </div>
        <div className="nq-metric">
          <span className="nq-metric-label">{t('Stop Distance in Ticks')}</span>
          <span className="nq-metric-val">{`${res.stopTicks} ticks ($${res.dollarPerTick}/tick)`}</span>
        </div>
        <div className="nq-metric">
          <span className="nq-metric-label">{t('Recommended Contracts')}</span>
          <span className="nq-metric-val">{`${res.recommendedContracts} ${contract} ($${res.actualRiskDollars.toFixed(2)})`}</span>
        </div>
        <div className="nq-metric">
          <span className="nq-metric-label">{t('Sizing Status')}</span>
          <span className="nq-metric-val">{t(res.statusKey)}</span>
        </div>
      </div>

      <div className="nq-note">
        <strong>{t('Futures Sizing Note:')}</strong> {t(res.guidanceKey)}
      </div>
    </figure>
  );
};

export const NqEsPlaybookChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Fixed E-Mini Contract Habit',
      body: 'Trading 1 NQ on every setup regardless of whether your stop is 10 points or 45 points triples your dollar risk randomly.',
    },
    {
      title: 'Blind 09:30 Market Chasing',
      body: 'Entering the first 1-minute candle at 09:30:00 before the opening auction finishes sweeping pre-market liquidity.',
    },
    {
      title: 'Overtrading NY Lunch (12:00–13:30)',
      body: 'Giving back morning session gains inside low-participation midday range chop.',
    },
  ];
  const gates = [
    'Chart timezone set to America/New_York with ETH vs RTH setting declared.',
    'Overnight High/Low, Pre-Market High/Low, and 00:00 Midnight Open marked.',
    '08:30 and 10:00 NY economic calendar releases verified beforehand.',
    'Wait for 09:30 opening burst to sweep a pool and print MSS + FVG.',
    'Aligned-timestamp NQ vs ES SMT divergence treated as context, not a blind fade.',
    'Exact MNQ/MES contract count calculated from structural stop points and fees.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="nq-card" data-nq-figure="checklist">
      <div className="nq-card-head">
        <div className="nq-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three Index-Futures Playbook Traps & Six Session Gates')}</span>
        </div>
        <span className="nq-badge">{t('Futures Gate')}</span>
      </div>
      <div className="nq-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="nq-trap-item">
            <div className="nq-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="nq-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`nq-gate-btn ${checked[i] ? 'is-checked' : ''}`}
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
