import React, { useEffect, useId, useState } from 'react';
import { Layers, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type MatchingScenario = 'fifo' | 'prorata' | 'amend';

interface QueueOrder {
  id: string;
  label: string;
  size: number;
  time: string;
  color: string;
  soft: string;
}

const ORDERS: Record<string, QueueOrder> = {
  A: { id: 'A', label: 'Order A', size: 20, time: '09:30:00.012', color: 'var(--om-accent)', soft: 'var(--om-wash-accent)' },
  B: { id: 'B', label: 'Order B', size: 80, time: '09:30:00.045', color: 'var(--om-cyan)', soft: 'var(--om-wash-cyan)' },
  C: { id: 'C', label: 'Order C', size: 40, time: '09:30:00.089', color: 'var(--om-emerald)', soft: 'var(--om-wash-emerald)' },
};

const SCENARIOS: Record<
  MatchingScenario,
  {
    title: string;
    subtitle: string;
    steps: Array<{
      badge: string;
      note: string;
      orderKeys: Array<'A' | 'B' | 'C'>;
      sizeA: number;
      filled: { A: number; B: number; C: number };
      aggressorProgress: number;
    }>;
  }
> = {
  fifo: {
    title: 'FIFO Queue (Price-Time Priority)',
    subtitle: 'Incoming 60-lot market sell fills earliest timestamp first',
    steps: [
      { badge: '1 / 4 · Resting Book', note: 'Bid 100.00 holds 140 lots: A (20), B (80), C (40) by arrival time.', orderKeys: ['A', 'B', 'C'], sizeA: 20, filled: { A: 0, B: 0, C: 0 }, aggressorProgress: 0 },
      { badge: '2 / 4 · Aggressor Arrives', note: '60-lot market sell crosses spread to hit Bid 100.00.', orderKeys: ['A', 'B', 'C'], sizeA: 20, filled: { A: 0, B: 0, C: 0 }, aggressorProgress: 0.45 },
      { badge: '3 / 4 · A Filled 100%', note: 'Order A (earliest timestamp) fills all 20 lots; 40 lots remain.', orderKeys: ['A', 'B', 'C'], sizeA: 20, filled: { A: 20, B: 0, C: 0 }, aggressorProgress: 0.8 },
      { badge: '4 / 4 · B Partial Fill', note: 'Remaining 40 lots go to B (40/80 filled); C stays untouched.', orderKeys: ['A', 'B', 'C'], sizeA: 20, filled: { A: 20, B: 40, C: 0 }, aggressorProgress: 1 },
    ],
  },
  prorata: {
    title: 'Pro-Rata Split (Size-Weighted)',
    subtitle: 'Incoming 60 lots split proportionally across A (20) + B (80) = 100',
    steps: [
      { badge: '1 / 4 · Resting Pool', note: 'Eligible pool: Order A (20%) and Order B (80%) at Bid 100.00.', orderKeys: ['A', 'B', 'C'], sizeA: 20, filled: { A: 0, B: 0, C: 0 }, aggressorProgress: 0 },
      { badge: '2 / 4 · Weighting Computed', note: 'Engine computes weights: A = 20/100 (0.20), B = 80/100 (0.80).', orderKeys: ['A', 'B', 'C'], sizeA: 20, filled: { A: 0, B: 0, C: 0 }, aggressorProgress: 0.5 },
      { badge: '3 / 4 · Simultaneous Split', note: '60 lots allocate simultaneously: A gets 12 lots, B gets 48 lots.', orderKeys: ['A', 'B', 'C'], sizeA: 20, filled: { A: 12, B: 48, C: 0 }, aggressorProgress: 0.85 },
      { badge: '4 / 4 · Equal 60% Ratio', note: 'Both A (12/20) and B (48/80) receive 60% fill; size wins.', orderKeys: ['A', 'B', 'C'], sizeA: 20, filled: { A: 12, B: 48, C: 0 }, aggressorProgress: 1 },
    ],
  },
  amend: {
    title: 'Amend Size-Up Queue Reset',
    subtitle: 'Increasing size on FIFO forfeits front-of-line timestamp',
    steps: [
      { badge: '1 / 4 · A Leads Queue', note: 'Order A (20 lots) sits 1st in line ahead of B (80) and C (40).', orderKeys: ['A', 'B', 'C'], sizeA: 20, filled: { A: 0, B: 0, C: 0 }, aggressorProgress: 0 },
      { badge: '2 / 4 · A Amends 20 → 35', note: 'Trader increases Order A size; engine assigns a new timestamp.', orderKeys: ['B', 'C', 'A'], sizeA: 35, filled: { A: 0, B: 0, C: 0 }, aggressorProgress: 0.35 },
      { badge: '3 / 4 · A Sent to Back', note: 'Order B becomes 1st in line; Order A drops behind Order C.', orderKeys: ['B', 'C', 'A'], sizeA: 35, filled: { A: 0, B: 0, C: 0 }, aggressorProgress: 0.65 },
      { badge: '4 / 4 · B Takes Full 60', note: '60-lot sell hits B (60/80 filled); Order A receives 0 fills.', orderKeys: ['B', 'C', 'A'], sizeA: 35, filled: { A: 0, B: 60, C: 0 }, aggressorProgress: 1 },
    ],
  },
};

export const OrderMatchingScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [scenario, setScenario] = useState<MatchingScenario>('fifo');
  const [stepIdx, setStepIdx] = useState(staticOnly ? 3 : 0);
  const [playing, setPlaying] = useState(!staticOnly);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (staticOnly) return;
    const q = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReduced(q.matches);
      if (q.matches) {
        setPlaying(false);
        setStepIdx(3);
      }
    };
    update();
    q.addEventListener('change', update);
    return () => q.removeEventListener('change', update);
  }, [staticOnly]);

  useEffect(() => {
    if (staticOnly || !playing || reduced) return;
    const timer = setInterval(() => {
      setStepIdx((s) => (s + 1) % 4);
    }, 1500);
    return () => clearInterval(timer);
  }, [staticOnly, playing, reduced]);

  const activeScenario = SCENARIOS[scenario];
  const current = activeScenario.steps[staticOnly ? 3 : stepIdx];

  return (
    <figure className="om-card" data-om-figure="scene">
      <div className="om-card-head">
        <div className="om-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Matching Engine Queue Visualizer')}</span>
        </div>
        {!staticOnly && (
          <div className="om-btn-row">
            <button
              type="button"
              className={`om-btn ${scenario === 'fifo' ? 'is-active' : ''}`}
              onClick={() => {
                setScenario('fifo');
                setStepIdx(0);
              }}
            >
              {t('FIFO Queue')}
            </button>
            <button
              type="button"
              className={`om-btn ${scenario === 'prorata' ? 'is-active' : ''}`}
              onClick={() => {
                setScenario('prorata');
                setStepIdx(0);
              }}
            >
              {t('Pro-Rata Split')}
            </button>
            <button
              type="button"
              className={`om-btn ${scenario === 'amend' ? 'is-active' : ''}`}
              onClick={() => {
                setScenario('amend');
                setStepIdx(0);
              }}
            >
              {t('Amend Reset')}
            </button>
            <button type="button" className="om-btn" disabled={reduced} onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button
              type="button"
              className="om-btn"
              aria-label={t('Previous step')}
              onClick={() => {
                setPlaying(false);
                setStepIdx((s) => (s + 3) % 4);
              }}
            >
              <SkipBack size={13} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="om-btn"
              onClick={() => {
                setPlaying(false);
                setStepIdx((s) => (s + 1) % 4);
              }}
            >
              <SkipForward size={13} aria-hidden="true" />
              <span>{t('Step')}</span>
            </button>
            <button
              type="button"
              className="om-btn"
              onClick={() => {
                setPlaying(false);
                setStepIdx(0);
              }}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
      </div>

      <div className="om-canvas-host" aria-label={t('Matching engine queue model')}>
        <svg viewBox="0 0 720 310" className="om-svg" role="img" aria-label={t('Matching engine queue model')}>
          <defs>
            <pattern id={`om-bp-${uid}`} width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="var(--om-grid)" strokeWidth="0.7" />
            </pattern>
            <marker id={`om-arr-${uid}`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="var(--om-crimson)" />
            </marker>
          </defs>

          <rect x="0" y="0" width="720" height="310" fill="var(--om-panel)" />
          <rect x="10" y="10" width="700" height="290" rx="8" fill={`url(#om-bp-${uid})`} opacity="0.55" />

          {/* Header zone */}
          <text x="26" y="32" fill="var(--om-accent)" fontSize="10.5" fontWeight="700" className="om-mono">
            {t(activeScenario.title)}
          </text>
          <text x="26" y="50" fill="var(--om-muted)" fontSize="11.5">
            {t(activeScenario.subtitle)}
          </text>
          <rect x="526" y="18" width="170" height="24" rx="12" fill="var(--om-paper)" stroke="var(--om-border)" />
          <text x="611" y="34" textAnchor="middle" fill="var(--om-ink)" fontSize="11" fontWeight="700" className="om-mono">
            {t(current.badge)}
          </text>

          {/* Aggressor Lane */}
          <rect x="26" y="72" width="188" height="158" rx="10" fill="var(--om-paper)" stroke="var(--om-crimson)" strokeOpacity="0.5" />
          <text x="120" y="96" textAnchor="middle" fill="var(--om-crimson)" fontSize="11" fontWeight="700">
            {t('Incoming Taker')}
          </text>
          <rect x="46" y="114" width="148" height="58" rx="8" fill="var(--om-wash-crimson)" stroke="var(--om-crimson)" strokeWidth="1.5" />
          <text x="120" y="139" textAnchor="middle" fill="var(--om-ink)" fontSize="13" fontWeight="800" className="om-mono">
            {t('SELL 60 LOTS')}
          </text>
          <text x="120" y="159" textAnchor="middle" fill="var(--om-crimson)" fontSize="11" fontWeight="600">
            {t('Market Order')}
          </text>
          <text x="120" y="204" textAnchor="middle" fill="var(--om-muted)" fontSize="10.5">
            {t('Crosses spread to Bid 100.00')}
          </text>

          {/* Animated flow arrow */}
          <line x1="216" y1="150" x2="262" y2="150" stroke="var(--om-crimson)" strokeWidth="2.5" markerEnd={`url(#om-arr-${uid})`} />
          <circle cx={216 + current.aggressorProgress * 42} cy="150" r="5" fill="var(--om-crimson)" opacity={current.aggressorProgress > 0 ? 1 : 0.25} />

          {/* Resting Queue Track */}
          <rect x="272" y="72" width="424" height="158" rx="10" fill="var(--om-paper)" stroke="var(--om-border)" />
          <text x="290" y="96" fill="var(--om-ink)" fontSize="11.5" fontWeight="700">
            {t('Bid 100.00 Resting Queue')}
          </text>
          <text x="680" y="96" textAnchor="end" fill="var(--om-muted)" fontSize="10.5" className="om-mono">
            {t('Front → Back')}
          </text>

          {current.orderKeys.map((key, idx) => {
            const ord = ORDERS[key];
            const totalSize = key === 'A' ? current.sizeA : ord.size;
            const filledSize = current.filled[key];
            const fillRatio = totalSize > 0 ? filledSize / totalSize : 0;
            const x = 290 + idx * 134;
            const barW = 118;
            return (
              <g key={key}>
                <rect x={x} y="112" width={barW} height="102" rx="8" fill={ord.soft} stroke={ord.color} strokeWidth="1.5" />
                <text x={x + 10} y="132" fill={ord.color} fontSize="12" fontWeight="800">
                  {t(ord.label)}
                </text>
                <text x={x + barW - 10} y="132" textAnchor="end" fill="var(--om-muted)" fontSize="10" className="om-mono">
                  #{idx + 1}
                </text>
                <text x={x + 10} y="150" fill="var(--om-muted)" fontSize="9.5" className="om-mono">
                  {scenario === 'amend' && key === 'A' && idx === 2 ? '09:30:01.200' : ord.time}
                </text>

                {/* Progress bar */}
                <rect x={x + 10} y="164" width={barW - 20} height="16" rx="4" fill="var(--om-paper)" stroke="var(--om-border)" />
                <rect
                  x={x + 10}
                  y="164"
                  width={Math.max(0, (barW - 20) * fillRatio)}
                  height="16"
                  rx="4"
                  fill={ord.color}
                />

                <text x={x + 10} y="199" fill="var(--om-ink)" fontSize="11" fontWeight="700" className="om-mono">
                  <tspan direction="ltr">{filledSize}/{totalSize}</tspan> {t('filled')}
                </text>
              </g>
            );
          })}

          {/* Footer narration */}
          <rect x="26" y="246" width="670" height="44" rx="8" fill="var(--om-paper)" stroke="var(--om-border)" />
          <text x="360" y="272" textAnchor="middle" fill="var(--om-ink)" fontSize="12" fontWeight="600">
            {t(current.note)}
          </text>
        </svg>
      </div>

      <figcaption className="om-caption">
        {t('Incoming marketable sell order (crimson) consumes resting limit orders competing by arrival time (FIFO), size weight (Pro-Rata), or queue-reset rules.')}
      </figcaption>
    </figure>
  );
};
