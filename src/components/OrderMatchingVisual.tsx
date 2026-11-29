import React, { useState } from 'react';
import { Activity, CheckSquare, Layers, PlayCircle, Sliders, TrendingUp, Users } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { calculateMatchingAllocation } from '../utils/orderMatchingMath';

export const OrderMatchingHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="om-card" data-om-figure="hero">
      <div className="om-card-head">
        <div className="om-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Central Limit Order Book (CLOB) Matching Flow')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 220" className="om-svg" role="img" aria-label={t('CLOB order matching flow')}>
        <rect x="16" y="16" width="688" height="188" rx="12" fill="var(--rr-paper)" stroke="var(--om-border)" />
        <rect x="42" y="48" width="180" height="124" rx="10" fill="#4f46e515" stroke="#4f46e5" />
        <text x="132" y="76" textAnchor="middle" fill="var(--om-ink)" fontSize="13" fontWeight="700">{t('Resting Limit Orders')}</text>
        <text x="132" y="102" textAnchor="middle" fill="var(--om-muted)" fontSize="11">{t('Bid 100.00: A(20) → B(80)')}</text>
        <text x="132" y="124" textAnchor="middle" fill="var(--om-muted)" fontSize="11">{t('Supplies passive liquidity')}</text>
        <text x="132" y="148" textAnchor="middle" fill="#4f46e5" fontSize="11" fontWeight="600">{t('Maker Side')}</text>

        <path d="M232 110 L282 110" stroke="var(--om-cyan)" strokeWidth="2.5" markerEnd="url(#omArrow)" />
        <defs>
          <marker id="omArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="#0891b2" />
          </marker>
        </defs>

        <rect x="292" y="48" width="146" height="124" rx="10" fill="#0891b215" stroke="#0891b2" />
        <text x="365" y="78" textAnchor="middle" fill="var(--om-ink)" fontSize="13" fontWeight="700">{t('Matching Engine')}</text>
        <text x="365" y="104" textAnchor="middle" fill="var(--om-muted)" fontSize="11">{t('1. Best Price First')}</text>
        <text x="365" y="126" textAnchor="middle" fill="var(--om-muted)" fontSize="11">{t('2. FIFO or Pro-Rata')}</text>
        <text x="365" y="148" textAnchor="middle" fill="#0891b2" fontSize="11" fontWeight="600">{t('Deterministic Rules')}</text>

        <path d="M448 110 L498 110" stroke="var(--om-cyan)" strokeWidth="2.5" markerEnd="url(#omArrow)" />

        <rect x="508" y="48" width="170" height="124" rx="10" fill="#e11d4815" stroke="#e11d48" />
        <text x="593" y="76" textAnchor="middle" fill="var(--om-ink)" fontSize="13" fontWeight="700">{t('Marketable Order')}</text>
        <text x="593" y="102" textAnchor="middle" fill="var(--om-muted)" fontSize="11">{t('Sell 60 lots @ Market')}</text>
        <text x="593" y="124" textAnchor="middle" fill="var(--om-muted)" fontSize="11">{t('Removes resting liquidity')}</text>
        <text x="593" y="148" textAnchor="middle" fill="#e11d48" fontSize="11" fontWeight="600">{t('Taker Side')}</text>
      </svg>
      <figcaption className="om-caption">
        {t('Every trade requires one passive Maker (resting limit) and one active Taker (marketable order) paired by the engine.')}
      </figcaption>
    </figure>
  );
};

export const OrderMatchingAlgorithmDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="om-card" data-om-figure="algo">
      <div className="om-card-head">
        <div className="om-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('FIFO vs. Pro-Rata: Same Queue, Different Fills')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 230" className="om-svg" role="img" aria-label={t('FIFO vs Pro-Rata comparison')}>
        <rect x="16" y="16" width="330" height="198" rx="10" fill="var(--rr-paper)" stroke="var(--om-border)" />
        <text x="181" y="44" textAnchor="middle" fill="var(--om-ink)" fontSize="13" fontWeight="700">{t('FIFO (Price-Time Priority)')}</text>
        <rect x="40" y="68" width="100" height="44" rx="6" fill="#4f46e5" />
        <text x="90" y="94" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">{t('A: 20/20 (100%)')}</text>
        <rect x="150" y="68" width="172" height="44" rx="6" fill="#0891b2" />
        <text x="236" y="94" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">{t('B: 40/80 Filled (50%)')}</text>
        <text x="181" y="146" textAnchor="middle" fill="var(--om-muted)" fontSize="11">{t('Earliest timestamp fills completely first.')}</text>
        <text x="181" y="168" textAnchor="middle" fill="var(--om-muted)" fontSize="11">{t('Remaining 40 lots go to B.')}</text>

        <rect x="374" y="16" width="330" height="198" rx="10" fill="var(--rr-paper)" stroke="var(--om-border)" />
        <text x="539" y="44" textAnchor="middle" fill="var(--om-ink)" fontSize="13" fontWeight="700">{t('Pro-Rata (Size-Weighted)')}</text>
        <rect x="398" y="68" width="100" height="44" rx="6" fill="#4f46e5" />
        <text x="448" y="94" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">{t('A: 12/20 (60%)')}</text>
        <rect x="508" y="68" width="172" height="44" rx="6" fill="#0891b2" />
        <text x="594" y="94" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">{t('B: 48/80 (60%)')}</text>
        <text x="539" y="146" textAnchor="middle" fill="var(--om-muted)" fontSize="11">{t('60 incoming lots split 20% to A, 80% to B.')}</text>
        <text x="539" y="168" textAnchor="middle" fill="var(--om-muted)" fontSize="11">{t('Larger resting size captures more volume.')}</text>
      </svg>
      <figcaption className="om-caption">
        {t('With 100 resting lots (A=20, B=80) and a 60-lot market sell, FIFO rewards arrival speed while Pro-Rata rewards resting size.')}
      </figcaption>
    </figure>
  );
};

export const OrderMatchingAnimatedSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const stages = [
    { label: '1. Resting Book Built', desc: 'Order A (20 lots) and Order B (80 lots) rest at Bid 100.00.' },
    { label: '2. Market Aggressor Arrives', desc: 'A 60-lot marketable sell order crosses the spread to hit Bid 100.00.' },
    { label: '3. Deterministic Allocation', desc: 'Engine matches Order A (20 lots) then 40 lots of Order B under FIFO.' },
    { label: '4. Residual Queue Remains', desc: 'Bid 100.00 still has 40 unfilled lots from Order B at top of book.' },
  ];

  return (
    <figure className="om-card" data-om-figure="sequence">
      <div className="om-card-head">
        <div className="om-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('4-Stage Matching Cycle Simulator')}</span>
        </div>
        {!staticOnly && (
          <div className="om-btn-row">
            {stages.map((s, idx) => (
              <button key={s.label} type="button" className={`om-btn ${step === idx ? 'is-active' : ''}`} onClick={() => setStep(idx)}>
                {t(`Stage ${idx + 1}`)}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="om-metrics-row">
        <div className="om-metric">
          <div className="om-metric-label">{t(stages[step].label)}</div>
          <div className="om-metric-val" style={{ fontSize: '0.9rem', fontWeight: 500 }}>{t(stages[step].desc)}</div>
        </div>
      </div>
    </figure>
  );
};

export const OrderMatchingFeeDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="om-card" data-om-figure="fees">
      <div className="om-card-head">
        <div className="om-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Maker–Taker vs. Inverted Venue Economics')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 170" className="om-svg" role="img" aria-label={t('Maker taker fee models')}>
        <rect x="16" y="16" width="330" height="138" rx="10" fill="var(--rr-paper)" stroke="var(--om-border)" />
        <text x="181" y="44" textAnchor="middle" fill="var(--om-ink)" fontSize="13" fontWeight="700">{t('Standard Maker–Taker')}</text>
        <text x="181" y="76" textAnchor="middle" fill="#059669" fontSize="12" fontWeight="600">{t('Maker: +Rebate / Lower Fee')}</text>
        <text x="181" y="104" textAnchor="middle" fill="#e11d48" fontSize="12" fontWeight="600">{t('Taker: Pays Removal Fee')}</text>
        <text x="181" y="132" textAnchor="middle" fill="var(--om-muted)" fontSize="11">{t('Incentivizes deep resting quotes')}</text>

        <rect x="374" y="16" width="330" height="138" rx="10" fill="var(--rr-paper)" stroke="var(--om-border)" />
        <text x="539" y="44" textAnchor="middle" fill="var(--om-ink)" fontSize="13" fontWeight="700">{t('Inverted (Taker–Maker)')}</text>
        <text x="539" y="76" textAnchor="middle" fill="#e11d48" fontSize="12" fontWeight="600">{t('Maker: Pays Fee to Post')}</text>
        <text x="539" y="104" textAnchor="middle" fill="#059669" fontSize="12" fontWeight="600">{t('Taker: Receives Rebate')}</text>
        <text x="539" y="132" textAnchor="middle" fill="var(--om-muted)" fontSize="11">{t('Attracts aggressive marketable flow')}</text>
      </svg>
    </figure>
  );
};

export const OrderMatchingCvdDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="om-card" data-om-figure="cvd">
      <div className="om-card-head">
        <div className="om-card-title">
          <TrendingUp size={16} aria-hidden="true" />
          <span>{t('Cumulative Volume Delta (CVD) Divergence & Absorption Caveat')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 190" className="om-svg" role="img" aria-label={t('CVD divergence schematic')}>
        <rect x="16" y="16" width="688" height="158" rx="10" fill="var(--rr-paper)" stroke="var(--om-border)" />
        <text x="40" y="44" fill="var(--om-ink)" fontSize="12" fontWeight="700">{t('Price: Flat Support / Higher Low (100.00)')}</text>
        <path d="M40 90 L180 90 L280 86 L420 88 L560 72" fill="none" stroke="#059669" strokeWidth="3" />
        <text x="40" y="122" fill="var(--om-ink)" fontSize="12" fontWeight="700">{t('CVD: Lower Lows (Aggressive Market Sells)')}</text>
        <path d="M40 136 L180 144 L280 152 L420 160 L560 148" fill="none" stroke="#e11d48" strokeWidth="2.5" strokeDasharray="5 4" />
        <text x="575" y="96" fill="var(--om-muted)" fontSize="11">{t('Observation only;')}</text>
        <text x="575" y="114" fill="var(--om-muted)" fontSize="11">{t('never guarantees hold')}</text>
      </svg>
    </figure>
  );
};

export const OrderMatchingComics: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="om-card" data-om-figure="comics">
      <div className="om-card-head">
        <div className="om-card-title">
          <Users size={16} aria-hidden="true" />
          <span>{t('Queue-Priority Pitfalls: 3 Trader Scenarios')}</span>
        </div>
      </div>
      <div className="om-comic-grid">
        <div className="om-comic-panel">
          <strong>{t('1. Size-Up Reset Trap')}</strong>
          <p>{t('Trader edits a 5-lot limit order up to 10 lots on a FIFO book—losing front-of-line priority and missing the bounce.')}</p>
        </div>
        <div className="om-comic-panel">
          <strong>{t('2. Pro-Rata Partial Fill')}</strong>
          <p>{t('Two traders post at the same tick on a STIR futures book; the 80-lot order captures 4x more volume than the 20-lot order.')}</p>
        </div>
        <div className="om-comic-panel">
          <strong>{t('3. Absorption Overwhelmed')}</strong>
          <p>{t('CVD diverges at support, tempting an early long—until a wave of fresh market sells exhausts the resting bids.')}</p>
        </div>
      </div>
    </figure>
  );
};

export const OrderMatchingCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [orderA, setOrderA] = useState(20);
  const [orderB, setOrderB] = useState(80);
  const [incoming, setIncoming] = useState(60);
  const res = calculateMatchingAllocation(orderA, orderB, incoming);

  return (
    <figure className="om-card" data-om-figure="calculator">
      <div className="om-card-head">
        <div className="om-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('FIFO vs. Pro-Rata Allocation Calculator')}</span>
        </div>
      </div>
      {!staticOnly && (
        <div className="om-calc-grid">
          <label className="om-field">
            <span>{t('Order A Size (1st in line)')}</span>
            <input type="number" min={1} value={orderA} onChange={(e) => setOrderA(Number(e.target.value) || 1)} />
          </label>
          <label className="om-field">
            <span>{t('Order B Size (2nd in line)')}</span>
            <input type="number" min={1} value={orderB} onChange={(e) => setOrderB(Number(e.target.value) || 1)} />
          </label>
          <label className="om-field">
            <span>{t('Incoming Marketable Size')}</span>
            <input type="number" min={0} value={incoming} onChange={(e) => setIncoming(Number(e.target.value) || 0)} />
          </label>
        </div>
      )}
      <div className="om-metrics-row">
        <div className="om-metric">
          <div className="om-metric-label">{t('FIFO: Order A / B')}</div>
          <div className="om-metric-val">{res.fifoA} / {res.fifoB}</div>
        </div>
        <div className="om-metric">
          <div className="om-metric-label">{t('Pro-Rata: Order A / B')}</div>
          <div className="om-metric-val">{res.proRataA} / {res.proRataB}</div>
        </div>
        <div className="om-metric">
          <div className="om-metric-label">{t('Unfilled Remainder')}</div>
          <div className="om-metric-val">{res.unfilledIncoming}</div>
        </div>
      </div>
    </figure>
  );
};

export const OrderMatchingChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const items = [
    'Confirm whether the venue uses FIFO, Pro-Rata, or Hybrid matching.',
    'Check if amending order size resets your timestamp priority.',
    'Verify the actual Maker vs. Taker fee or rebate schedule.',
    'Remember a touched price level does not guarantee your limit order filled.',
    'Record the feed, reset time, and classification method before reading CVD.',
    'Separate absorption hypotheses from confirmed structural shifts.',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const pct = Math.round((checked.filter(Boolean).length / items.length) * 100);

  return (
    <figure className="om-card" data-om-figure="checklist">
      <div className="om-card-head">
        <div className="om-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate Execution Verification')}</span>
        </div>
        <span>{pct}%</span>
      </div>
      <div className="om-checklist">
        {items.map((item, idx) => (
          <label key={item} className="om-check-item">
            <input
              type="checkbox"
              disabled={staticOnly}
              checked={checked[idx]}
              onChange={() => setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)))}
            />
            <span>{t(item)}</span>
          </label>
        ))}
      </div>
      <div className="om-meter-track">
        <div className="om-meter-fill" style={{ width: `${pct}%` }} />
      </div>
    </figure>
  );
};