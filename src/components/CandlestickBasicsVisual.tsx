import React, { useState } from 'react';
import { Activity, CheckSquare, Layers, PlayCircle, Sliders, Users } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { analyzeCandleAnatomy } from '../utils/candlestickBasicsMath';

export const CandlestickBasicsHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="cb-card" data-cb-figure="hero">
      <div className="cb-card-head">
        <div className="cb-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Bullish vs. Bearish OHLC Candle Anatomy')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 220" className="cb-svg" role="img" aria-label={t('Bullish vs bearish candle anatomy')}>
        <rect x="16" y="16" width="330" height="188" rx="10" fill="var(--rr-paper)" stroke="var(--cb-border)" />
        <text x="181" y="42" textAnchor="middle" fill="var(--cb-ink)" fontSize="13" fontWeight="700">{t('Bullish Candle (Close > Open)')}</text>
        <line x1="120" y1="58" x2="120" y2="184" stroke="#0d9488" strokeWidth="3" />
        <rect x="100" y="84" width="40" height="72" rx="4" fill="#0d9488" />
        <text x="160" y="66" fill="var(--cb-muted)" fontSize="11">{t('High (Upper Wick Peak)')}</text>
        <text x="160" y="92" fill="#0d9488" fontSize="11" fontWeight="700">{t('Close (Top of Body)')}</text>
        <text x="160" y="152" fill="var(--cb-ink)" fontSize="11" fontWeight="700">{t('Open (Bottom of Body)')}</text>
        <text x="160" y="182" fill="var(--cb-muted)" fontSize="11">{t('Low (Lower Wick Sweep)')}</text>

        <rect x="374" y="16" width="330" height="188" rx="10" fill="var(--rr-paper)" stroke="var(--cb-border)" />
        <text x="539" y="42" textAnchor="middle" fill="var(--cb-ink)" fontSize="13" fontWeight="700">{t('Bearish Candle (Close < Open)')}</text>
        <line x1="478" y1="58" x2="478" y2="184" stroke="#e11d48" strokeWidth="3" />
        <rect x="458" y="84" width="40" height="72" rx="4" fill="#e11d48" />
        <text x="518" y="66" fill="var(--cb-muted)" fontSize="11">{t('High (Upper Wick Sweep)')}</text>
        <text x="518" y="92" fill="var(--cb-ink)" fontSize="11" fontWeight="700">{t('Open (Top of Body)')}</text>
        <text x="518" y="152" fill="#e11d48" fontSize="11" fontWeight="700">{t('Close (Bottom of Body)')}</text>
        <text x="518" y="182" fill="var(--cb-muted)" fontSize="11">{t('Low (Lower Wick Extreme)')}</text>
      </svg>
    </figure>
  );
};

export const CandlestickBasicsOlhcDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="cb-card" data-cb-figure="olhc">
      <div className="cb-card-head">
        <div className="cb-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Power of Three: Bullish OLHC vs. Bearish OHLC')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 185" className="cb-svg" role="img" aria-label={t('OLHC vs OHLC Power of Three')}>
        <rect x="16" y="16" width="330" height="153" rx="10" fill="var(--rr-paper)" stroke="var(--cb-border)" />
        <text x="181" y="42" textAnchor="middle" fill="#0d9488" fontSize="13" fontWeight="700">{t('Bullish OLHC (Open → Low → High → Close)')}</text>
        <path d="M55 110 L110 110 L150 146 L245 55 L295 72" fill="none" stroke="#0d9488" strokeWidth="3" />
        <text x="150" y="160" textAnchor="middle" fill="var(--cb-muted)" fontSize="10">{t('Manipulation Dip below Open')}</text>

        <rect x="374" y="16" width="330" height="153" rx="10" fill="var(--rr-paper)" stroke="var(--cb-border)" />
        <text x="539" y="42" textAnchor="middle" fill="#e11d48" fontSize="13" fontWeight="700">{t('Bearish OHLC (Open → High → Low → Close)')}</text>
        <path d="M415 80 L465 80 L505 48 L600 145 L655 130" fill="none" stroke="#e11d48" strokeWidth="3" />
        <text x="515" y="160" textAnchor="middle" fill="var(--cb-muted)" fontSize="10">{t('Manipulation Spike above Open')}</text>
      </svg>
    </figure>
  );
};

export const CandlestickBasicsFractalDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="cb-card" data-cb-figure="fractal">
      <div className="cb-card-head">
        <div className="cb-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Multi-Timeframe Fractal Nesting Table')}</span>
        </div>
      </div>
      <div className="cb-metrics-row">
        <div className="cb-metric"><div className="cb-metric-label">{t('1 Weekly Candle')}</div><div className="cb-metric-val">5 Daily</div></div>
        <div className="cb-metric"><div className="cb-metric-label">{t('1 Daily Candle')}</div><div className="cb-metric-val">6 × 4H</div></div>
        <div className="cb-metric"><div className="cb-metric-label">{t('1 × 4H Candle')}</div><div className="cb-metric-val">16 × 15m</div></div>
        <div className="cb-metric"><div className="cb-metric-label">{t('1 × 1H Candle')}</div><div className="cb-metric-val">12 × 5m</div></div>
      </div>
    </figure>
  );
};

export const CandlestickBasicsAnimatedSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    { label: '1. Midnight Open', desc: 'Daily candle opens at 00:00 NY Time, establishing the starting reference.' },
    { label: '2. Judas Manipulation Wick', desc: 'London Killzone sweeps below Open into a 4H Fair Value Gap or SSL pool.' },
    { label: '3. NY Expansion Body', desc: 'NY AM session drives price aggressively higher, expanding the bullish body.' },
    { label: '4. Daily Close', desc: 'Candle closes near its high, leaving a long lower wick on the Daily chart.' },
  ];

  return (
    <figure className="cb-card" data-cb-figure="animated">
      <div className="cb-card-head">
        <div className="cb-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('How a Daily Wick Forms Across Sessions')}</span>
        </div>
        {!staticOnly && (
          <div className="cb-btn-row">
            {steps.map((s, idx) => (
              <button key={s.label} type="button" className={`cb-btn ${step === idx ? 'is-active' : ''}`} onClick={() => setStep(idx)}>
                {t(`Phase ${idx + 1}`)}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="cb-metric">
        <div className="cb-metric-label">{t(steps[step].label)}</div>
        <div className="cb-metric-val" style={{ fontSize: '0.9rem', fontWeight: 500 }}>{t(steps[step].desc)}</div>
      </div>
    </figure>
  );
};

export const CandlestickBasicsComics: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="cb-card" data-cb-figure="comics">
      <div className="cb-card-head">
        <div className="cb-card-title">
          <Users size={16} aria-hidden="true" />
          <span>{t('Beginner Candlestick Traps')}</span>
        </div>
      </div>
      <div className="cb-comic-grid">
        <div className="cb-comic-panel">
          <strong>{t('1. Hammer in Mid-Air')}</strong>
          <p>{t('Buying a random 5m hammer without checking if it swept a Higher-Timeframe SSL level or tapped a Discount PD array.')}</p>
        </div>
        <div className="cb-comic-panel">
          <strong>{t('2. Assuming High Came First')}</strong>
          <p>{t('Guessing whether the High or Low printed first on a Daily doji instead of inspecting the 1H/15m chart.')}</p>
        </div>
        <div className="cb-comic-panel">
          <strong>{t('3. Trading Unclosed Candles')}</strong>
          <p>{t('Calling a breakout before the candle closes—only to watch it snap back into a long rejection wick.')}</p>
        </div>
      </div>
    </figure>
  );
};

export const CandlestickBasicsCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(100);
  const [high, setHigh] = useState(112);
  const [low, setLow] = useState(96);
  const [close, setClose] = useState(110);
  const m = analyzeCandleAnatomy(open, high, low, close);

  return (
    <figure className="cb-card" data-cb-figure="calculator">
      <div className="cb-card-head">
        <div className="cb-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('OHLC Body & Wick Proportion Lab')}</span>
        </div>
      </div>
      {!staticOnly && (
        <div className="cb-calc-grid">
          <label className="cb-field"><span>{t('Open')}</span><input type="number" step="0.5" value={open} onChange={(e) => setOpen(Number(e.target.value) || 0)} /></label>
          <label className="cb-field"><span>{t('High')}</span><input type="number" step="0.5" value={high} onChange={(e) => setHigh(Number(e.target.value) || 0)} /></label>
          <label className="cb-field"><span>{t('Low')}</span><input type="number" step="0.5" value={low} onChange={(e) => setLow(Number(e.target.value) || 0)} /></label>
          <label className="cb-field"><span>{t('Close')}</span><input type="number" step="0.5" value={close} onChange={(e) => setClose(Number(e.target.value) || 0)} /></label>
        </div>
      )}
      <div className="cb-metrics-row">
        <div className="cb-metric"><div className="cb-metric-label">{t('Bias')}</div><div className="cb-metric-val">{t(m.bias)}</div></div>
        <div className="cb-metric"><div className="cb-metric-label">{t('Body %')}</div><div className="cb-metric-val">{m.bodyPct}%</div></div>
        <div className="cb-metric"><div className="cb-metric-label">{t('Upper Wick %')}</div><div className="cb-metric-val">{m.upperWickPct}%</div></div>
        <div className="cb-metric"><div className="cb-metric-label">{t('Lower Wick %')}</div><div className="cb-metric-val">{m.lowerWickPct}%</div></div>
      </div>
    </figure>
  );
};

export const CandlestickBasicsChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const items = [
    'Wait for the candle interval to close before classifying body acceptance.',
    'Check Higher-Timeframe (1D/4H) bias before reading Lower-Timeframe wicks.',
    'Distinguish a liquidity sweep wick from a decisive body close.',
    'Verify intrabar sequence on a lower timeframe if order of High/Low matters.',
    'Anchor Daily OLHC/OHLC bias to 00:00 New York Midnight Open.',
    'Never trade isolated retail candle names without PD array & liquidity context.',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const pct = Math.round((checked.filter(Boolean).length / items.length) * 100);

  return (
    <figure className="cb-card" data-cb-figure="checklist">
      <div className="cb-card-head">
        <div className="cb-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate SMC Candlestick Checklist')}</span>
        </div>
        <span>{pct}%</span>
      </div>
      <div className="cb-checklist">
        {items.map((item, idx) => (
          <label key={item} className="cb-check-item">
            <input type="checkbox" disabled={staticOnly} checked={checked[idx]} onChange={() => setChecked((p) => p.map((v, i) => (i === idx ? !v : v)))} />
            <span>{t(item)}</span>
          </label>
        ))}
      </div>
      <div className="cb-meter-track"><div className="cb-meter-fill" style={{ width: `${pct}%` }} /></div>
    </figure>
  );
};
