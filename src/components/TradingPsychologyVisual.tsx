import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Brain,
  CheckCircle2,
  PlayCircle,
  Scale,
  Shield,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { calculatePsychologyDrag } from '../utils/tradingPsychologyMath';

export const TradingPsychologyHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  const traps = [
    { x: 20, title: '1. Fear', sub: 'Early Exit / Hesitation', color: '#4f46e5' },
    { x: 158, title: '2. Greed', sub: 'Deleted Target / Hope', color: '#0891b2' },
    { x: 296, title: '3. FOMO', sub: 'Late Candle Chase', color: '#d97706' },
    { x: 434, title: '4. Tilt', sub: 'Cognitive Fog / Drift', color: '#e11d48' },
    { x: 572, title: '5. Revenge', sub: 'Oversized Recovery Bet', color: '#be123c' },
  ];
  return (
    <figure className="tp-card" data-tp-figure="hero">
      <div className="tp-card-head">
        <div className="tp-card-title">
          <Brain size={16} aria-hidden="true" />
          <span>{t('The Five Emotional Traps & Their Mechanical Damage')}</span>
        </div>
        <span className="tp-badge">{t('Five Traps')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="tp-svg"
        role="img"
        aria-label={t('Five colour-coded blocks showing Fear, Greed, FOMO, Tilt, and Revenge Trading and the mechanical order mistake each causes')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--tp-border)" />
        {traps.map((item) => (
          <g key={item.title}>
            <rect
              x={item.x}
              y="32"
              width="128"
              height="126"
              rx="8"
              fill={`${item.color}12`}
              stroke={item.color}
            />
            <text x={item.x + 64} y="68" textAnchor="middle" fill={item.color} fontSize="10.2" fontWeight="700">
              {t(item.title)}
            </text>
            <text x={item.x + 64} y="106" textAnchor="middle" fill="var(--tp-ink)" fontSize="8.4">
              {t(item.sub)}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="tp-caption">
        {t('Every psychological label corresponds to an observable order-ticket distortion that can be measured and blocked mechanically.')}
      </figcaption>
    </figure>
  );
};

export const TradingPsychologyCycleDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="tp-card" data-tp-figure="cycle">
      <div className="tp-card-head">
        <div className="tp-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Trigger Loop: Emotional Impulse vs. Cooldown Circuit Breaker')}</span>
        </div>
        <span className="tp-badge">{t('Loop Break')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="tp-svg"
        role="img"
        aria-label={t('Two contrasting loops comparing an unguarded emotional tilt spiral with a rule-based cooldown circuit breaker')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--tp-border)" />
        <rect x="24" y="26" width="322" height="133" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="185" y="52" textAnchor="middle" fill="#e11d48" fontSize="10.2" fontWeight="700">
          {t('Unguarded Tilt Spiral')}
        </text>
        <text x="185" y="86" textAnchor="middle" fill="var(--tp-ink)" fontSize="8.8" className="mono">
          {t('Stop-Out -> Frustration -> Larger Lot -> Deeper Loss')}
        </text>
        <text x="185" y="124" textAnchor="middle" fill="var(--tp-muted)" fontSize="8.5">
          {t('No pause between orders amplifies emotional cortisol')}
        </text>

        <rect x="374" y="26" width="322" height="133" rx="8" fill="#05966910" stroke="#059669" />
        <text x="535" y="52" textAnchor="middle" fill="#059669" fontSize="10.2" fontWeight="700">
          {t('Circuit Breaker Cooldown')}
        </text>
        <text x="535" y="86" textAnchor="middle" fill="var(--tp-ink)" fontSize="8.8" className="mono">
          {t('Stop-Out -> 30-Min Break -> Daily Cap Check -> Calm Pass')}
        </text>
        <text x="535" y="124" textAnchor="middle" fill="var(--tp-muted)" fontSize="8.5">
          {t('Mandatory time friction restores cold-state reasoning')}
        </text>
      </svg>
      <figcaption className="tp-caption">
        {t('Inserting a timed pause between an emotional trigger and the next order click breaks the automatic stimulus-response chain.')}
      </figcaption>
    </figure>
  );
};

export const TradingPsychologyMatrixDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="tp-card" data-tp-figure="biases">
      <div className="tp-card-head">
        <div className="tp-card-title">
          <Scale size={16} aria-hidden="true" />
          <span>{t('Process-vs-Outcome 2x2 Matrix: Separating Luck from Skill')}</span>
        </div>
        <span className="tp-badge">{t('2x2 Audit')}</span>
      </div>
      <svg
        viewBox="0 0 720 200"
        className="tp-svg"
        role="img"
        aria-label={t('Four-quadrant matrix comparing good process vs bad process against profitable vs losing outcomes')}
      >
        <rect x="10" y="10" width="700" height="180" rx="10" fill="var(--rr-paper)" stroke="var(--tp-border)" />
        <rect x="28" y="24" width="324" height="70" rx="8" fill="#05966912" stroke="#059669" />
        <text x="190" y="50" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">{t('Good Process + Win')}</text>
        <text x="190" y="72" textAnchor="middle" fill="var(--tp-ink)" fontSize="8.8" className="mono">{t('Deserved Edge (+R)')}</text>

        <rect x="368" y="24" width="324" height="70" rx="8" fill="#0891b212" stroke="#0891b2" />
        <text x="530" y="50" textAnchor="middle" fill="#0891b2" fontSize="10" fontWeight="700">{t('Good Process + Loss')}</text>
        <text x="530" y="72" textAnchor="middle" fill="var(--tp-ink)" fontSize="8.8" className="mono">{t('Normal Variance (-1R)')}</text>

        <rect x="28" y="106" width="324" height="70" rx="8" fill="#d9770612" stroke="#d97706" />
        <text x="190" y="132" textAnchor="middle" fill="#d97706" fontSize="10" fontWeight="700">{t('Bad Process + Win')}</text>
        <text x="190" y="154" textAnchor="middle" fill="var(--tp-ink)" fontSize="8.8" className="mono">{t('Dangerous Trap (Luck)')}</text>

        <rect x="368" y="106" width="324" height="70" rx="8" fill="#e11d4812" stroke="#e11d48" />
        <text x="530" y="132" textAnchor="middle" fill="#e11d48" fontSize="10" fontWeight="700">{t('Bad Process + Loss')}</text>
        <text x="530" y="154" textAnchor="middle" fill="var(--tp-ink)" fontSize="8.8" className="mono">{t('Self-Inflicted Leak')}</text>
      </svg>
      <figcaption className="tp-caption">
        {t('A lucky C-grade profit reinforces reckless sizing, whereas a disciplined -1R loss proves your stop guardrail functioned properly.')}
      </figcaption>
    </figure>
  );
};

export const TradingPsychologyGuardrailsDiagram: React.FC = () => {
  const { t } = useTranslation();
  const cards = [
    { x: 24, title: '1. 0.5%–1.0% Risk', sub: 'Keeps streaks tolerable', color: '#4f46e5' },
    { x: 192, title: '2. Bracket Orders', sub: 'Locks SL & TP at fill', color: '#0891b2' },
    { x: 360, title: '3. Daily -2R/-3R Lock', sub: 'Halts revenge clicks', color: '#e11d48' },
    { x: 528, title: '4. Price Alerts', sub: 'Prevents boredom chop', color: '#059669' },
  ];
  return (
    <figure className="tp-card" data-tp-figure="guardrails">
      <div className="tp-card-head">
        <div className="tp-card-title">
          <Shield size={16} aria-hidden="true" />
          <span>{t('Four Mechanical Nervous-System Guardrails')}</span>
        </div>
        <span className="tp-badge">{t('Environment Design')}</span>
      </div>
      <svg
        viewBox="0 0 720 180"
        className="tp-svg"
        role="img"
        aria-label={t('Four cards detailing fractional 0.5-1% sizing, bracket orders, daily loss lock, and session alert filtering')}
      >
        <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--rr-paper)" stroke="var(--tp-border)" />
        {cards.map((c) => (
          <g key={c.title}>
            <rect x={c.x} y="30" width="160" height="120" rx="8" fill={`${c.color}12`} stroke={c.color} />
            <text x={c.x + 80} y="68" textAnchor="middle" fill={c.color} fontSize="9.8" fontWeight="700">
              {t(c.title)}
            </text>
            <text x={c.x + 80} y="106" textAnchor="middle" fill="var(--tp-ink)" fontSize="8.6">
              {t(c.sub)}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="tp-caption">
        {t('Structuring order tickets and alerts before price moves removes the need to rely on live emotional willpower.')}
      </figcaption>
    </figure>
  );
};

export const TradingPsychologySequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Pause & Close Ticket',
      detail: 'Step away from live candlesticks for at least 30 minutes immediately after any stop-out or frustrated impulse.',
    },
    {
      title: '2. Audit Daily Cap',
      detail: 'Check whether realized session loss reached -2R or -3R; if hit, close the execution platform for the rest of the day.',
    },
    {
      title: '3. Grade the Setup',
      detail: 'Classify the trade as A, B, or C process quality before looking for another setup so anger does not disguise a rule break.',
    },
    {
      title: '4. Re-Enter Cold State',
      detail: 'Return only if rested, risk remains capped at 1R or less, and your next candidate passes every pre-trade gate.',
    },
  ];
  return (
    <figure className="tp-card" data-tp-figure="sequence">
      <div className="tp-card-head">
        <div className="tp-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Post-Loss Emotional Reset Protocol')}</span>
        </div>
        <span className="tp-badge">{t('4-Step Reset')}</span>
      </div>
      <div className="tp-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`tp-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="tp-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="tp-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const TradingPsychologyCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [tradesPerMonth, setTradesPerMonth] = useState(30);
  const [baseExpectancyR, setBaseExpectancyR] = useState(0.3);
  const [impulseTrades, setImpulseTrades] = useState(4);
  const [earlyCutLossR, setEarlyCutLossR] = useState(1.5);
  const [revengeTrades, setRevengeTrades] = useState(2);

  const res = calculatePsychologyDrag({
    tradesPerMonth,
    baseExpectancyR,
    impulseTrades,
    earlyCutLossR,
    revengeTrades,
  });

  return (
    <figure className="tp-card" data-tp-figure="calculator">
      <div className="tp-card-head">
        <div className="tp-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Live Emotional Expectancy Drag Simulator')}</span>
        </div>
        <span className="tp-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="tp-form-grid">
          <label className="tp-field">
            <span>{t('Compliant Trades / Month')}</span>
            <input type="number" step="5" min="10" max="200" value={tradesPerMonth} onChange={(e) => setTradesPerMonth(Number(e.target.value))} />
          </label>
          <label className="tp-field">
            <span>{t('Base Setup Expectancy (R)')}</span>
            <input type="number" step="0.05" min="-0.5" max="1.5" value={baseExpectancyR} onChange={(e) => setBaseExpectancyR(Number(e.target.value))} />
          </label>
          <label className="tp-field">
            <span>{t('FOMO / Impulse Trades')}</span>
            <input type="number" step="1" min="0" max="20" value={impulseTrades} onChange={(e) => setImpulseTrades(Number(e.target.value))} />
          </label>
          <label className="tp-field">
            <span>{t('Early Fear-Cut Loss (R)')}</span>
            <input type="number" step="0.5" min="0" max="10" value={earlyCutLossR} onChange={(e) => setEarlyCutLossR(Number(e.target.value))} />
          </label>
          <label className="tp-field">
            <span>{t('Revenge Oversize Trades')}</span>
            <input type="number" step="1" min="0" max="10" value={revengeTrades} onChange={(e) => setRevengeTrades(Number(e.target.value))} />
          </label>
        </div>
      )}

      <div className="tp-metrics">
        <div className="tp-metric">
          <span className="tp-metric-label">{t('Clean Baseline Net')}</span>
          <span className="tp-metric-val">{`${res.cleanNetR >= 0 ? '+' : ''}${res.cleanNetR.toFixed(2)}R`}</span>
        </div>
        <div className="tp-metric">
          <span className="tp-metric-label">{t('Emotional Leak Cost')}</span>
          <span className="tp-metric-val">{`-${res.emotionalLeakR.toFixed(2)}R (${res.leakPctOfEdge}%)`}</span>
        </div>
        <div className="tp-metric">
          <span className="tp-metric-label">{t('Realized Net R')}</span>
          <span className="tp-metric-val">{`${res.actualNetR >= 0 ? '+' : ''}${res.actualNetR.toFixed(2)}R`}</span>
        </div>
      </div>

      <div className="tp-note">
        <strong>{t('Behavioral Audit:')}</strong> {t(res.postureKey)} — {t(res.warningKey)}
      </div>
    </figure>
  );
};

export const TradingPsychologyChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Chasing Missed Candles',
      body: 'Entering extended moves without structural invalidation after feeling FOMO destroys risk-to-reward geometry.',
    },
    {
      title: 'Widening Live Stops',
      body: 'Moving a stop further away to avoid feeling wrong converts a fixed 1R loss into an unbounded account hit.',
    },
    {
      title: 'Mid-Session Rule Hopping',
      body: 'Switching timeframes or entry triggers after two normal stops makes sample review impossible.',
    },
  ];
  const gates = [
    'Rested, unhurried mental state with zero external financial urgency.',
    'Per-trade fractional risk fixed at <= 1.0% inside comfort threshold.',
    'Hard daily drawdown cap (-2R or -3R) untouched for today’s session.',
    'Mandatory 30-minute post-loss cooldown timer respected after any stop-out.',
    'Bracket stop-loss and target orders planned prior to execution click.',
    'Accepting before entry that this single setup may lose -1R cleanly.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="tp-card" data-tp-figure="checklist">
      <div className="tp-card-head">
        <div className="tp-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three Psychological Traps & Six Pre-Session Mental Gates')}</span>
        </div>
        <span className="tp-badge">{t('Readiness Gate')}</span>
      </div>
      <div className="tp-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="tp-trap-item">
            <div className="tp-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="tp-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`tp-gate-btn ${checked[i] ? 'is-checked' : ''}`}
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
