import React, { useState } from 'react';
import { CheckSquare, Flame, Layers, PlayCircle, Sliders, Users, Zap } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { analyzeDisplacementCandle } from '../utils/displacementMath';

export const DisplacementHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="dc-card" data-dc-figure="hero">
      <div className="dc-card-head">
        <div className="dc-card-title">
          <Flame size={16} aria-hidden="true" />
          <span>{t('OHLC Time Container: Body Conviction vs. Rejection Wicks')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 220" className="dc-svg" role="img" aria-label={t('Displacement candle vs wicky candle')}>
        <rect x="16" y="16" width="330" height="188" rx="10" fill="var(--rr-paper)" stroke="var(--dc-border)" />
        <text x="181" y="42" textAnchor="middle" fill="var(--dc-ink)" fontSize="13" fontWeight="700">{t('Displacement Candle (82% Body)')}</text>
        <line x1="120" y1="62" x2="120" y2="180" stroke="#059669" strokeWidth="3" />
        <rect x="100" y="72" width="40" height="96" rx="4" fill="#059669" />
        <text x="230" y="95" fill="var(--dc-ink)" fontSize="11" fontWeight="600">{t('Tiny top/bottom wicks')}</text>
        <text x="230" y="118" fill="var(--dc-muted)" fontSize="11">{t('Close near high')}</text>
        <text x="230" y="141" fill="#059669" fontSize="11" fontWeight="600">{t('1.8x Prior Avg Range')}</text>

        <rect x="374" y="16" width="330" height="188" rx="10" fill="var(--rr-paper)" stroke="var(--dc-border)" />
        <text x="539" y="42" textAnchor="middle" fill="var(--dc-ink)" fontSize="13" fontWeight="700">{t('Wicky Indecision Candle (28% Body)')}</text>
        <line x1="478" y1="62" x2="478" y2="180" stroke="#d97706" strokeWidth="3" />
        <rect x="458" y="106" width="40" height="30" rx="4" fill="#d97706" />
        <text x="590" y="95" fill="var(--dc-ink)" fontSize="11" fontWeight="600">{t('Long upper/lower shadows')}</text>
        <text x="590" y="118" fill="var(--dc-muted)" fontSize="11">{t('Heavy two-sided rejection')}</text>
        <text x="590" y="141" fill="#d97706" fontSize="11" fontWeight="600">{t('Weak structural conviction')}</text>
      </svg>
    </figure>
  );
};

export const DisplacementAnatomyDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="dc-card" data-dc-figure="anatomy">
      <div className="dc-card-head">
        <div className="dc-card-title">
          <Zap size={16} aria-hidden="true" />
          <span>{t('Wick Crossing vs. Body Close (Episode 3 Nuance)')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 180" className="dc-svg" role="img" aria-label={t('Wick crossing vs body close')}>
        <rect x="16" y="16" width="688" height="148" rx="10" fill="var(--rr-paper)" stroke="var(--dc-border)" />
        <line x1="40" y1="76" x2="680" y2="76" stroke="#e11d48" strokeWidth="2" strokeDasharray="6 4" />
        <text x="54" y="66" fill="#e11d48" fontSize="11" fontWeight="700">{t('Prior Swing Reference Level')}</text>
        <line x1="220" y1="52" x2="220" y2="136" stroke="#d97706" strokeWidth="3" />
        <rect x="204" y="88" width="32" height="36" rx="4" fill="#d97706" />
        <text x="220" y="152" textAnchor="middle" fill="var(--dc-muted)" fontSize="11">{t('Wick-Only Crossing')}</text>
        <line x1="490" y1="42" x2="490" y2="136" stroke="#059669" strokeWidth="3" />
        <rect x="474" y="48" width="32" height="72" rx="4" fill="#059669" />
        <text x="490" y="152" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="700">{t('Decisive Body Close Beyond Level')}</text>
      </svg>
    </figure>
  );
};

export const DisplacementSequenceDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="dc-card" data-dc-figure="sequence">
      <div className="dc-card-head">
        <div className="dc-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Chronology: Liquidity Sweep → Displacement → MSS → FVG')}</span>
        </div>
      </div>
      <div className="dc-metrics-row">
        <div className="dc-metric">
          <div className="dc-metric-label">{t('Step 1')}</div>
          <div className="dc-metric-val" style={{ fontSize: '0.92rem' }}>{t('Liquidity Sweep')}</div>
        </div>
        <div className="dc-metric">
          <div className="dc-metric-label">{t('Step 2')}</div>
          <div className="dc-metric-val" style={{ fontSize: '0.92rem', color: 'var(--dc-emerald)' }}>{t('Displacement Surge')}</div>
        </div>
        <div className="dc-metric">
          <div className="dc-metric-label">{t('Step 3')}</div>
          <div className="dc-metric-val" style={{ fontSize: '0.92rem' }}>{t('MSS Swing Break')}</div>
        </div>
        <div className="dc-metric">
          <div className="dc-metric-label">{t('Step 4')}</div>
          <div className="dc-metric-val" style={{ fontSize: '0.92rem', color: 'var(--dc-amber)' }}>{t('FVG / OB Retrace')}</div>
        </div>
      </div>
    </figure>
  );
};

export const DisplacementAnimatedSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    { label: 'Candle 1 (Anchor High)', desc: 'Sets the upper wick boundary before the energetic breakout.' },
    { label: 'Candle 2 (Displacement Leg)', desc: 'Wide-body candle expands rapidly away, breaking the prior swing.' },
    { label: 'Candle 3 (FVG Confirmed)', desc: 'Candle 3 low stays above Candle 1 high, leaving an unmitigated gap.' },
  ];

  return (
    <figure className="dc-card" data-dc-figure="animated">
      <div className="dc-card-head">
        <div className="dc-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('3-Candle Displacement & FVG Formation')}</span>
        </div>
        {!staticOnly && (
          <div className="dc-btn-row">
            {steps.map((s, idx) => (
              <button key={s.label} type="button" className={`dc-btn ${step === idx ? 'is-active' : ''}`} onClick={() => setStep(idx)}>
                {t(`Candle ${idx + 1}`)}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="dc-metric">
        <div className="dc-metric-label">{t(steps[step].label)}</div>
        <div className="dc-metric-val" style={{ fontSize: '0.9rem', fontWeight: 500 }}>{t(steps[step].desc)}</div>
      </div>
    </figure>
  );
};

export const DisplacementComics: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="dc-card" data-dc-figure="comics">
      <div className="dc-card-head">
        <div className="dc-card-title">
          <Users size={16} aria-hidden="true" />
          <span>{t('Common Displacement Mistakes')}</span>
        </div>
      </div>
      <div className="dc-comic-grid">
        <div className="dc-comic-panel">
          <strong>{t('1. Chasing Candle 2')}</strong>
          <p>{t('Trader buys at the very top of a huge green candle, then gets stopped out on the normal pullback into the FVG.')}</p>
        </div>
        <div className="dc-comic-panel">
          <strong>{t('2. Mid-Range News Spike')}</strong>
          <p>{t('A sudden spike inside a messy range without sweeping a key high/low is treated as displacement—and immediately reverses.')}</p>
        </div>
        <div className="dc-comic-panel">
          <strong>{t('3. Calling Drift a Shift')}</strong>
          <p>{t('Six overlapping dojis bleed past a minor high; without displacement commitment, price snaps right back inside.')}</p>
        </div>
      </div>
    </figure>
  );
};

export const DisplacementCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(100);
  const [high, setHigh] = useState(110);
  const [low, setLow] = useState(99);
  const [close, setClose] = useState(109);
  const [avgRange, setAvgRange] = useState(5.5);
  const m = analyzeDisplacementCandle(open, high, low, close, avgRange);

  return (
    <figure className="dc-card" data-dc-figure="calculator">
      <div className="dc-card-head">
        <div className="dc-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Displacement Body-Ratio & Expansion Calculator')}</span>
        </div>
      </div>
      {!staticOnly && (
        <div className="dc-calc-grid">
          <label className="dc-field"><span>{t('Open')}</span><input type="number" step="0.5" value={open} onChange={(e) => setOpen(Number(e.target.value) || 0)} /></label>
          <label className="dc-field"><span>{t('High')}</span><input type="number" step="0.5" value={high} onChange={(e) => setHigh(Number(e.target.value) || 0)} /></label>
          <label className="dc-field"><span>{t('Low')}</span><input type="number" step="0.5" value={low} onChange={(e) => setLow(Number(e.target.value) || 0)} /></label>
          <label className="dc-field"><span>{t('Close')}</span><input type="number" step="0.5" value={close} onChange={(e) => setClose(Number(e.target.value) || 0)} /></label>
          <label className="dc-field"><span>{t('Prior Avg Range')}</span><input type="number" step="0.5" min={0.1} value={avgRange} onChange={(e) => setAvgRange(Number(e.target.value) || 0.1)} /></label>
        </div>
      )}
      <div className="dc-metrics-row">
        <div className="dc-metric"><div className="dc-metric-label">{t('Body Ratio')}</div><div className="dc-metric-val">{m.bodyPct}%</div></div>
        <div className="dc-metric"><div className="dc-metric-label">{t('Expansion Multiple')}</div><div className="dc-metric-val">{m.expansionMultiple}x</div></div>
        <div className="dc-metric"><div className="dc-metric-label">{t('Classification')}</div><div className="dc-metric-val" style={{ fontSize: '0.92rem' }}>{t(m.classification)}</div></div>
      </div>
    </figure>
  );
};

export const DisplacementChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const items = [
    'Confirm the data feed (last trade, bid, or ask) and session boundary.',
    'Record initial wick crossing and candle body close separately.',
    'Verify the candle body spans a dominant share of the high-low range.',
    'Compare total candle range against the prior 10-candle baseline.',
    'Check whether the expansion occurred after a liquidity sweep or PD array tap.',
    'Log any 3-candle Fair Value Gap separately without assuming a guaranteed fill.',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const pct = Math.round((checked.filter(Boolean).length / items.length) * 100);

  return (
    <figure className="dc-card" data-dc-figure="checklist">
      <div className="dc-card-head">
        <div className="dc-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate Displacement Checklist')}</span>
        </div>
        <span>{pct}%</span>
      </div>
      <div className="dc-checklist">
        {items.map((item, idx) => (
          <label key={item} className="dc-check-item">
            <input type="checkbox" disabled={staticOnly} checked={checked[idx]} onChange={() => setChecked((p) => p.map((v, i) => (i === idx ? !v : v)))} />
            <span>{t(item)}</span>
          </label>
        ))}
      </div>
      <div className="dc-meter-track"><div className="dc-meter-fill" style={{ width: `${pct}%` }} /></div>
    </figure>
  );
};
