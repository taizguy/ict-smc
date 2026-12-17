import React, { useEffect, useId, useState } from 'react';
import { Activity, CheckSquare, Layers, Pause, Play, PlayCircle, RotateCcw, Sliders, TrendingUp, Users } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { calculateMatchingAllocation } from '../utils/orderMatchingMath';

export const OrderMatchingHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  return (
    <figure className="om-card" data-om-figure="hero">
      <div className="om-card-head">
        <div className="om-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Central Limit Order Book (CLOB) Matching Flow')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 230" className="om-svg" role="img" aria-label={t('CLOB order matching flow')}>
        <defs>
          <marker id={`omHeroArr-${uid}`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="var(--om-cyan)" />
          </marker>
        </defs>
        <rect x="8" y="8" width="704" height="214" rx="12" fill="var(--om-panel)" stroke="var(--om-border)" />

        {/* Maker Stage */}
        <rect x="28" y="34" width="194" height="162" rx="10" fill="var(--om-paper)" stroke="var(--om-accent)" strokeWidth="1.5" />
        <rect x="28" y="34" width="194" height="32" rx="10" fill="var(--om-wash-accent)" />
        <text x="125" y="55" textAnchor="middle" fill="var(--om-accent)" fontSize="12.5" fontWeight="700">{t('Resting Limit Orders')}</text>
        <rect x="44" y="80" width="162" height="22" rx="4" fill="var(--om-wash-accent)" />
        <text x="125" y="95" textAnchor="middle" fill="var(--om-ink)" fontSize="11" className="om-mono">{t('Bid 100.00: A(20) → B(80)')}</text>
        <text x="125" y="128" textAnchor="middle" fill="var(--om-muted)" fontSize="11">{t('Supplies passive liquidity')}</text>
        <rect x="64" y="152" width="122" height="26" rx="13" fill="var(--om-wash-accent)" />
        <text x="125" y="169" textAnchor="middle" fill="var(--om-accent)" fontSize="11" fontWeight="700">{t('Maker Side')}</text>

        <line x1="226" y1="115" x2="270" y2="115" stroke="var(--om-cyan)" strokeWidth="2.5" markerEnd={`url(#omHeroArr-${uid})`} />

        {/* Engine Stage */}
        <rect x="278" y="34" width="164" height="162" rx="10" fill="var(--om-paper)" stroke="var(--om-cyan)" strokeWidth="1.5" />
        <rect x="278" y="34" width="164" height="32" rx="10" fill="var(--om-wash-cyan)" />
        <text x="360" y="55" textAnchor="middle" fill="var(--om-cyan)" fontSize="12.5" fontWeight="700">{t('Matching Engine')}</text>
        <text x="360" y="94" textAnchor="middle" fill="var(--om-ink)" fontSize="11.5" fontWeight="600">{t('1. Best Price First')}</text>
        <text x="360" y="120" textAnchor="middle" fill="var(--om-ink)" fontSize="11.5" fontWeight="600">{t('2. FIFO or Pro-Rata')}</text>
        <rect x="296" y="152" width="128" height="26" rx="13" fill="var(--om-wash-cyan)" />
        <text x="360" y="169" textAnchor="middle" fill="var(--om-cyan)" fontSize="11" fontWeight="700">{t('Deterministic Rules')}</text>

        <line x1="446" y1="115" x2="490" y2="115" stroke="var(--om-cyan)" strokeWidth="2.5" markerEnd={`url(#omHeroArr-${uid})`} />

        {/* Taker Stage */}
        <rect x="498" y="34" width="194" height="162" rx="10" fill="var(--om-paper)" stroke="var(--om-crimson)" strokeWidth="1.5" />
        <rect x="498" y="34" width="194" height="32" rx="10" fill="var(--om-wash-crimson)" />
        <text x="595" y="55" textAnchor="middle" fill="var(--om-crimson)" fontSize="12.5" fontWeight="700">{t('Marketable Order')}</text>
        <rect x="514" y="80" width="162" height="22" rx="4" fill="var(--om-wash-crimson)" />
        <text x="595" y="95" textAnchor="middle" fill="var(--om-ink)" fontSize="11" className="om-mono">{t('Sell 60 lots @ Market')}</text>
        <text x="595" y="128" textAnchor="middle" fill="var(--om-muted)" fontSize="11">{t('Removes resting liquidity')}</text>
        <rect x="534" y="152" width="122" height="26" rx="13" fill="var(--om-wash-crimson)" />
        <text x="595" y="169" textAnchor="middle" fill="var(--om-crimson)" fontSize="11" fontWeight="700">{t('Taker Side')}</text>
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
      <svg viewBox="0 0 720 260" className="om-svg" role="img" aria-label={t('FIFO vs Pro-Rata comparison')}>
        <rect x="8" y="8" width="342" height="244" rx="10" fill="var(--om-paper)" stroke="var(--om-border)" />
        <rect x="8" y="8" width="342" height="36" rx="10" fill="var(--om-wash-accent)" />
        <text x="179" y="31" textAnchor="middle" fill="var(--om-accent)" fontSize="12.5" fontWeight="700">{t('FIFO (Price-Time Priority)')}</text>

        {/* FIFO stacked horizontal bars */}
        <text x="30" y="68" fill="var(--om-ink)" fontSize="11.5" fontWeight="700" className="om-mono">{t('A: 20/20 (100%)')}</text>
        <rect x="30" y="76" width="298" height="26" rx="5" fill="var(--om-wash-accent)" stroke="var(--om-accent)" strokeWidth="1.2" />
        <rect x="30" y="76" width="298" height="26" rx="5" fill="var(--om-accent)" />

        <text x="30" y="128" fill="var(--om-ink)" fontSize="11.5" fontWeight="700" className="om-mono">{t('B: 40/80 Filled (50%)')}</text>
        <rect x="30" y="136" width="298" height="26" rx="5" fill="var(--om-wash-cyan)" stroke="var(--om-cyan)" strokeWidth="1.2" />
        <rect x="30" y="136" width="149" height="26" rx="5" fill="var(--om-cyan)" />

        <text x="179" y="196" textAnchor="middle" fill="var(--om-ink)" fontSize="11.5" fontWeight="600">{t('Earliest timestamp fills completely first.')}</text>
        <text x="179" y="220" textAnchor="middle" fill="var(--om-muted)" fontSize="11">{t('Remaining 40 lots go to B.')}</text>

        {/* Pro-Rata Panel */}
        <rect x="370" y="8" width="342" height="244" rx="10" fill="var(--om-paper)" stroke="var(--om-border)" />
        <rect x="370" y="8" width="342" height="36" rx="10" fill="var(--om-wash-cyan)" />
        <text x="541" y="31" textAnchor="middle" fill="var(--om-cyan)" fontSize="12.5" fontWeight="700">{t('Pro-Rata (Size-Weighted)')}</text>

        <text x="392" y="68" fill="var(--om-ink)" fontSize="11.5" fontWeight="700" className="om-mono">{t('A: 12/20 (60%)')}</text>
        <rect x="392" y="76" width="298" height="26" rx="5" fill="var(--om-wash-accent)" stroke="var(--om-accent)" strokeWidth="1.2" />
        <rect x="392" y="76" width="179" height="26" rx="5" fill="var(--om-accent)" />

        <text x="392" y="128" fill="var(--om-ink)" fontSize="11.5" fontWeight="700" className="om-mono">{t('B: 48/80 (60%)')}</text>
        <rect x="392" y="136" width="298" height="26" rx="5" fill="var(--om-wash-cyan)" stroke="var(--om-cyan)" strokeWidth="1.2" />
        <rect x="392" y="136" width="179" height="26" rx="5" fill="var(--om-cyan)" />

        <text x="541" y="196" textAnchor="middle" fill="var(--om-ink)" fontSize="11.5" fontWeight="600">{t('60 incoming lots split 20% to A, 80% to B.')}</text>
        <text x="541" y="220" textAnchor="middle" fill="var(--om-muted)" fontSize="11">{t('Larger resting size captures more volume.')}</text>
      </svg>
      <figcaption className="om-caption">
        {t('With 100 resting lots (A=20, B=80) and a 60-lot market sell, FIFO rewards arrival speed while Pro-Rata rewards resting size.')}
      </figcaption>
    </figure>
  );
};

export const OrderMatchingAnimatedSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(staticOnly ? 3 : 0);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);

  const stages = [
    { label: '1. Resting Book Built', desc: 'Order A (20 lots) and Order B (80 lots) rest at Bid 100.00.', aFill: 0, bFill: 0, taker: 0 },
    { label: '2. Market Aggressor Arrives', desc: 'A 60-lot marketable sell order crosses the spread to hit Bid 100.00.', aFill: 0, bFill: 0, taker: 60 },
    { label: '3. Deterministic Allocation', desc: 'Engine matches Order A (20 lots) then 40 lots of Order B under FIFO.', aFill: 20, bFill: 40, taker: 60 },
    { label: '4. Residual Queue Remains', desc: 'Bid 100.00 still has 40 unfilled lots from Order B at top of book.', aFill: 20, bFill: 40, taker: 0 },
  ];

  useEffect(() => {
    if (staticOnly) return;
    const q = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReduced(q.matches);
      if (q.matches) setPlaying(false);
    };
    update();
    q.addEventListener('change', update);
    return () => q.removeEventListener('change', update);
  }, [staticOnly]);

  useEffect(() => {
    if (staticOnly || !playing || reduced) return;
    const timer = setInterval(() => setStep((s) => (s + 1) % stages.length), 1400);
    return () => clearInterval(timer);
  }, [staticOnly, playing, reduced, stages.length]);

  const cur = stages[staticOnly ? 3 : step];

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
              <button
                key={s.label}
                type="button"
                className={`om-btn ${step === idx ? 'is-active' : ''}`}
                onClick={() => {
                  setPlaying(false);
                  setStep(idx);
                }}
              >
                {t(`Stage ${idx + 1}`)}
              </button>
            ))}
            <button type="button" className="om-btn" disabled={reduced} onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button
              type="button"
              className="om-btn"
              onClick={() => {
                setPlaying(false);
                setStep(0);
              }}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
      </div>

      <svg viewBox="0 0 720 185" className="om-svg" role="img" aria-label={t('4-Stage Matching Cycle Simulator')}>
        <rect x="6" y="6" width="708" height="173" rx="10" fill="var(--om-panel)" stroke="var(--om-border)" />

        {/* Stage progress strip */}
        {stages.map((s, idx) => {
          const x = 22 + idx * 172;
          const active = (staticOnly ? 3 : step) === idx;
          return (
            <g key={s.label}>
              <rect
                x={x}
                y="18"
                width="160"
                height="24"
                rx="6"
                fill={active ? 'var(--om-accent)' : 'var(--om-paper)'}
                stroke={active ? 'var(--om-accent)' : 'var(--om-border)'}
              />
              <text
                x={x + 80}
                y="34"
                textAnchor="middle"
                fill={active ? 'var(--rr-on-accent, #ffffff)' : 'var(--om-muted)'}
                fontSize="10.5"
                fontWeight="700"
              >
                {t(`Stage ${idx + 1}`)}
              </text>
            </g>
          );
        })}

        {/* Order A bar */}
        <rect x="22" y="58" width="210" height="58" rx="8" fill="var(--om-paper)" stroke="var(--om-accent)" />
        <text x="34" y="78" fill="var(--om-accent)" fontSize="11.5" fontWeight="700">{t('Order A (20 lots)')}</text>
        <rect x="34" y="88" width="186" height="16" rx="4" fill="var(--om-wash-accent)" />
        <rect x="34" y="88" width={(cur.aFill / 20) * 186} height="16" rx="4" fill="var(--om-accent)" />
        <text x="220" y="78" textAnchor="end" fill="var(--om-ink)" fontSize="11" className="om-mono">{cur.aFill}/20</text>

        {/* Order B bar */}
        <rect x="250" y="58" width="260" height="58" rx="8" fill="var(--om-paper)" stroke="var(--om-cyan)" />
        <text x="262" y="78" fill="var(--om-cyan)" fontSize="11.5" fontWeight="700">{t('Order B (80 lots)')}</text>
        <rect x="262" y="88" width="236" height="16" rx="4" fill="var(--om-wash-cyan)" />
        <rect x="262" y="88" width={(cur.bFill / 80) * 236} height="16" rx="4" fill="var(--om-cyan)" />
        <text x="498" y="78" textAnchor="end" fill="var(--om-ink)" fontSize="11" className="om-mono">{cur.bFill}/80</text>

        {/* Taker pill */}
        <rect x="528" y="58" width="170" height="58" rx="8" fill="var(--om-wash-crimson)" stroke="var(--om-crimson)" />
        <text x="613" y="80" textAnchor="middle" fill="var(--om-crimson)" fontSize="11" fontWeight="700">{t('Market Sell')}</text>
        <text x="613" y="102" textAnchor="middle" fill="var(--om-ink)" fontSize="13" fontWeight="800" className="om-mono">
          {cur.taker > 0 ? `${cur.taker} ${t('lots')}` : t('Complete')}
        </text>

        {/* Bottom narration */}
        <rect x="22" y="128" width="676" height="38" rx="8" fill="var(--om-paper)" stroke="var(--om-border)" />
        <text x="360" y="151" textAnchor="middle" fill="var(--om-ink)" fontSize="11.5" fontWeight="600">
          {t(cur.desc)}
        </text>
      </svg>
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
      <svg viewBox="0 0 720 190" className="om-svg" role="img" aria-label={t('Maker taker fee models')}>
        <rect x="8" y="8" width="342" height="174" rx="10" fill="var(--om-paper)" stroke="var(--om-border)" />
        <rect x="8" y="8" width="342" height="36" rx="10" fill="var(--om-wash-emerald)" />
        <text x="179" y="31" textAnchor="middle" fill="var(--om-emerald)" fontSize="12.5" fontWeight="700">{t('Standard Maker–Taker')}</text>
        <rect x="30" y="60" width="298" height="32" rx="6" fill="var(--om-wash-emerald)" />
        <text x="179" y="80" textAnchor="middle" fill="var(--om-emerald)" fontSize="12" fontWeight="700">{t('Maker: +Rebate / Lower Fee')}</text>
        <rect x="30" y="102" width="298" height="32" rx="6" fill="var(--om-wash-crimson)" />
        <text x="179" y="122" textAnchor="middle" fill="var(--om-crimson)" fontSize="12" fontWeight="700">{t('Taker: Pays Removal Fee')}</text>
        <text x="179" y="162" textAnchor="middle" fill="var(--om-muted)" fontSize="11">{t('Incentivizes deep resting quotes')}</text>

        <rect x="370" y="8" width="342" height="174" rx="10" fill="var(--om-paper)" stroke="var(--om-border)" />
        <rect x="370" y="8" width="342" height="36" rx="10" fill="var(--om-wash-amber)" />
        <text x="541" y="31" textAnchor="middle" fill="var(--om-amber)" fontSize="12.5" fontWeight="700">{t('Inverted (Taker–Maker)')}</text>
        <rect x="392" y="60" width="298" height="32" rx="6" fill="var(--om-wash-crimson)" />
        <text x="541" y="80" textAnchor="middle" fill="var(--om-crimson)" fontSize="12" fontWeight="700">{t('Maker: Pays Fee to Post')}</text>
        <rect x="392" y="102" width="298" height="32" rx="6" fill="var(--om-wash-emerald)" />
        <text x="541" y="122" textAnchor="middle" fill="var(--om-emerald)" fontSize="12" fontWeight="700">{t('Taker: Receives Rebate')}</text>
        <text x="541" y="162" textAnchor="middle" fill="var(--om-muted)" fontSize="11">{t('Attracts aggressive marketable flow')}</text>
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
      <svg viewBox="0 0 720 220" className="om-svg" role="img" aria-label={t('CVD divergence schematic')}>
        <rect x="8" y="8" width="704" height="204" rx="10" fill="var(--om-panel)" stroke="var(--om-border)" />

        {/* Price Pane */}
        <rect x="24" y="22" width="490" height="82" rx="8" fill="var(--om-paper)" stroke="var(--om-border)" />
        <text x="38" y="42" fill="var(--om-emerald)" fontSize="11.5" fontWeight="700">{t('Price: Flat Support / Higher Low (100.00)')}</text>
        <line x1="38" y1="88" x2="496" y2="88" stroke="var(--om-emerald)" strokeWidth="1.5" strokeDasharray="4 4" />
        {/* 2D candles holding support */}
        {[
          { x: 90, o: 68, c: 82, h: 62, l: 88, bull: false },
          { x: 165, o: 82, c: 72, h: 66, l: 88, bull: true },
          { x: 240, o: 72, c: 84, h: 68, l: 88, bull: false },
          { x: 315, o: 84, c: 70, h: 64, l: 86, bull: true },
          { x: 390, o: 70, c: 60, h: 54, l: 74, bull: true },
        ].map((cd) => {
          const top = Math.min(cd.o, cd.c);
          const h = Math.max(4, Math.abs(cd.c - cd.o));
          const col = cd.bull ? 'var(--om-emerald)' : 'var(--om-crimson)';
          return (
            <g key={cd.x}>
              <line x1={cd.x} y1={cd.h} x2={cd.x} y2={cd.l} stroke={col} strokeWidth="2" />
              <rect x={cd.x - 8} y={top} width="16" height={h} rx="2" fill={col} />
            </g>
          );
        })}

        {/* CVD Pane */}
        <rect x="24" y="114" width="490" height="82" rx="8" fill="var(--om-paper)" stroke="var(--om-border)" />
        <text x="38" y="134" fill="var(--om-crimson)" fontSize="11.5" fontWeight="700">{t('CVD: Lower Lows (Aggressive Market Sells)')}</text>
        <path d="M84 146 L165 156 L240 164 L315 176 L390 168" fill="none" stroke="var(--om-crimson)" strokeWidth="2.5" strokeDasharray="5 4" />
        {[84, 165, 240, 315, 390].map((cx, i) => (
          <circle key={cx} cx={cx} cy={[146, 156, 164, 176, 168][i]} r="4" fill="var(--om-crimson)" />
        ))}

        {/* Caveat Box */}
        <rect x="530" y="22" width="166" height="174" rx="8" fill="var(--om-wash-amber)" stroke="var(--om-amber)" />
        <text x="613" y="88" textAnchor="middle" fill="var(--om-amber)" fontSize="12" fontWeight="700">{t('Observation only;')}</text>
        <text x="613" y="110" textAnchor="middle" fill="var(--om-ink)" fontSize="11.5" fontWeight="600">{t('never guarantees hold')}</text>
        <text x="613" y="144" textAnchor="middle" fill="var(--om-muted)" fontSize="10.5">{t('Fresh market sells')}</text>
        <text x="613" y="160" textAnchor="middle" fill="var(--om-muted)" fontSize="10.5">{t('can still break bids')}</text>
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
          <svg viewBox="0 0 220 84" className="om-mini-svg" aria-hidden="true">
            <rect x="14" y="26" width="46" height="32" rx="4" fill="var(--om-wash-accent)" stroke="var(--om-accent)" strokeDasharray="3 3" />
            <text x="37" y="46" textAnchor="middle" fill="var(--om-muted)" fontSize="10" className="om-mono">#1 A</text>
            <rect x="74" y="26" width="46" height="32" rx="4" fill="var(--om-wash-cyan)" stroke="var(--om-cyan)" />
            <text x="97" y="46" textAnchor="middle" fill="var(--om-cyan)" fontSize="10" fontWeight="700" className="om-mono">B</text>
            <rect x="156" y="22" width="50" height="40" rx="4" fill="var(--om-crimson)" />
            <text x="181" y="46" textAnchor="middle" fill="var(--rr-on-accent, #ffffff)" fontSize="10" fontWeight="700" className="om-mono">A+5</text>
            <path d="M37 22 Q110 4 175 18" fill="none" stroke="var(--om-crimson)" strokeWidth="2" />
          </svg>
          <strong>{t('1. Size-Up Reset Trap')}</strong>
          <p>{t('Trader edits a 5-lot limit order up to 10 lots on a FIFO book—losing front-of-line priority and missing the bounce.')}</p>
        </div>
        <div className="om-comic-panel">
          <svg viewBox="0 0 220 84" className="om-mini-svg" aria-hidden="true">
            <rect x="16" y="42" width="54" height="24" rx="4" fill="var(--om-accent)" />
            <text x="43" y="58" textAnchor="middle" fill="var(--rr-on-accent, #ffffff)" fontSize="10" fontWeight="700" className="om-mono">20</text>
            <rect x="84" y="18" width="120" height="48" rx="4" fill="var(--om-cyan)" />
            <text x="144" y="46" textAnchor="middle" fill="var(--rr-on-accent, #ffffff)" fontSize="11" fontWeight="700" className="om-mono">80 (4x fill)</text>
          </svg>
          <strong>{t('2. Pro-Rata Partial Fill')}</strong>
          <p>{t('Two traders post at the same tick on a STIR futures book; the 80-lot order captures 4x more volume than the 20-lot order.')}</p>
        </div>
        <div className="om-comic-panel">
          <svg viewBox="0 0 220 84" className="om-mini-svg" aria-hidden="true">
            <line x1="16" y1="42" x2="204" y2="42" stroke="var(--om-emerald)" strokeWidth="1.5" strokeDasharray="4 3" />
            <path d="M22 24 L62 40 L98 34 L132 42 L168 68 L196 76" fill="none" stroke="var(--om-crimson)" strokeWidth="2.5" />
            <circle cx="132" cy="42" r="4" fill="var(--om-amber)" />
          </svg>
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
          <div className="om-metric-val"><bdi dir="ltr">{res.fifoA} / {res.fifoB}</bdi></div>
        </div>
        <div className="om-metric">
          <div className="om-metric-label">{t('Pro-Rata: Order A / B')}</div>
          <div className="om-metric-val"><bdi dir="ltr">{res.proRataA} / {res.proRataB}</bdi></div>
        </div>
        <div className="om-metric">
          <div className="om-metric-label">{t('Unfilled Remainder')}</div>
          <div className="om-metric-val"><bdi dir="ltr">{res.unfilledIncoming}</bdi></div>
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
