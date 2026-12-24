import React, { useEffect, useId, useState } from 'react';
import { Activity, CheckSquare, Layers, Pause, Play, PlayCircle, RotateCcw, Sliders, Users } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { analyzeCandleAnatomy } from '../utils/candlestickBasicsMath';

export const CandlestickBasicsHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  return (
    <figure className="cb-card" data-cb-figure="hero">
      <div className="cb-card-head">
        <div className="cb-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Bullish vs. Bearish OHLC Candle Anatomy')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 236" className="cb-svg" role="img" aria-labelledby={`cb-hero-${uid}`}>
        <title id={`cb-hero-${uid}`}>{t('Bullish vs bearish candle anatomy')}</title>

        {/* Left: Bullish Card */}
        <rect x="10" y="10" width="340" height="216" rx="10" fill="var(--cb-paper)" stroke="var(--cb-border)" />
        <rect x="10" y="10" width="340" height="36" rx="10" fill="var(--cb-teal-soft)" />
        <text x="180" y="33" textAnchor="middle" fill="var(--cb-teal)" fontSize="12.5" fontWeight="700">
          {t('Bullish Candle (Close > Open)')}
        </text>
        <line x1="28" y1="66" x2="332" y2="66" stroke="var(--cb-grid)" strokeDasharray="3 3" />
        <line x1="28" y1="90" x2="332" y2="90" stroke="var(--cb-grid)" strokeDasharray="3 3" />
        <line x1="28" y1="162" x2="332" y2="162" stroke="var(--cb-grid)" strokeDasharray="3 3" />
        <line x1="28" y1="192" x2="332" y2="192" stroke="var(--cb-grid)" strokeDasharray="3 3" />

        <line x1="94" y1="66" x2="94" y2="192" stroke="var(--cb-teal)" strokeWidth="3.2" />
        <rect x="74" y="90" width="40" height="72" rx="4" fill="var(--cb-teal)" />
        <path d="M124 90 H134 V162 H124" fill="none" stroke="var(--cb-slate)" strokeWidth="1.4" />

        <circle cx="94" cy="66" r="3.5" fill="var(--cb-paper)" stroke="var(--cb-muted)" strokeWidth="1.8" />
        <line x1="98" y1="66" x2="148" y2="66" stroke="var(--cb-muted)" strokeWidth="1.2" />
        <text x="154" y="70" fill="var(--cb-muted)" fontSize="11">{t('High (Upper Wick Peak)')}</text>

        <text x="154" y="94" fill="var(--cb-teal)" fontSize="11.5" fontWeight="700">{t('Close (Top of Body)')}</text>
        <text x="154" y="166" fill="var(--cb-ink)" fontSize="11.5" fontWeight="700">{t('Open (Bottom of Body)')}</text>

        <circle cx="94" cy="192" r="3.5" fill="var(--cb-paper)" stroke="var(--cb-crimson)" strokeWidth="1.8" />
        <line x1="98" y1="192" x2="148" y2="192" stroke="var(--cb-crimson)" strokeWidth="1.2" />
        <text x="154" y="196" fill="var(--cb-muted)" fontSize="11">{t('Low (Lower Wick Sweep)')}</text>

        {/* Right: Bearish Card */}
        <rect x="370" y="10" width="340" height="216" rx="10" fill="var(--cb-paper)" stroke="var(--cb-border)" />
        <rect x="370" y="10" width="340" height="36" rx="10" fill="var(--cb-crimson-soft)" />
        <text x="540" y="33" textAnchor="middle" fill="var(--cb-crimson)" fontSize="12.5" fontWeight="700">
          {t('Bearish Candle (Close < Open)')}
        </text>
        <line x1="388" y1="66" x2="692" y2="66" stroke="var(--cb-grid)" strokeDasharray="3 3" />
        <line x1="388" y1="90" x2="692" y2="90" stroke="var(--cb-grid)" strokeDasharray="3 3" />
        <line x1="388" y1="162" x2="692" y2="162" stroke="var(--cb-grid)" strokeDasharray="3 3" />
        <line x1="388" y1="192" x2="692" y2="192" stroke="var(--cb-grid)" strokeDasharray="3 3" />

        <line x1="454" y1="66" x2="454" y2="192" stroke="var(--cb-crimson)" strokeWidth="3.2" />
        <rect x="434" y="90" width="40" height="72" rx="4" fill="var(--cb-crimson)" />
        <path d="M484 90 H494 V162 H484" fill="none" stroke="var(--cb-slate)" strokeWidth="1.4" />

        <circle cx="454" cy="66" r="3.5" fill="var(--cb-paper)" stroke="var(--cb-amber)" strokeWidth="1.8" />
        <line x1="458" y1="66" x2="508" y2="66" stroke="var(--cb-amber)" strokeWidth="1.2" />
        <text x="514" y="70" fill="var(--cb-muted)" fontSize="11">{t('High (Upper Wick Sweep)')}</text>

        <text x="514" y="94" fill="var(--cb-ink)" fontSize="11.5" fontWeight="700">{t('Open (Top of Body)')}</text>
        <text x="514" y="166" fill="var(--cb-crimson)" fontSize="11.5" fontWeight="700">{t('Close (Bottom of Body)')}</text>

        <circle cx="454" cy="192" r="3.5" fill="var(--cb-paper)" stroke="var(--cb-muted)" strokeWidth="1.8" />
        <line x1="458" y1="192" x2="508" y2="192" stroke="var(--cb-muted)" strokeWidth="1.2" />
        <text x="514" y="196" fill="var(--cb-muted)" fontSize="11">{t('Low (Lower Wick Extreme)')}</text>
      </svg>
    </figure>
  );
};

export const CandlestickBasicsOlhcDiagram: React.FC = () => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  return (
    <figure className="cb-card" data-cb-figure="olhc">
      <div className="cb-card-head">
        <div className="cb-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Power of Three: Bullish OLHC vs. Bearish OHLC')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 212" className="cb-svg" role="img" aria-labelledby={`cb-olhc-${uid}`}>
        <title id={`cb-olhc-${uid}`}>{t('OLHC vs OHLC Power of Three')}</title>

        {/* Left: Bullish OLHC */}
        <rect x="10" y="10" width="340" height="192" rx="10" fill="var(--cb-paper)" stroke="var(--cb-border)" />
        <rect x="10" y="10" width="340" height="32" rx="10" fill="var(--cb-emerald-soft)" />
        <text x="180" y="31" textAnchor="middle" fill="var(--cb-emerald)" fontSize="12" fontWeight="700">
          {t('Bullish OLHC (Open → Low → High → Close)')}
        </text>
        <line x1="28" y1="126" x2="328" y2="126" stroke="var(--cb-amber)" strokeDasharray="4 4" />
        <rect x="86" y="126" width="90" height="44" rx="4" fill="var(--cb-crimson-soft)" opacity="0.55" />
        <path d="M40 126 H92 L130 168 L224 62 L262 78" fill="none" stroke="var(--cb-emerald)" strokeWidth="2.8" strokeLinejoin="round" />
        <circle cx="40" cy="126" r="4" fill="var(--cb-amber)" />
        <circle cx="130" cy="168" r="4" fill="var(--cb-crimson)" />
        <circle cx="224" cy="62" r="4" fill="var(--cb-emerald)" />
        <circle cx="262" cy="78" r="4" fill="var(--cb-teal)" />
        {/* Resulting candle */}
        <line x1="306" y1="62" x2="306" y2="168" stroke="var(--cb-emerald)" strokeWidth="2.8" />
        <rect x="294" y="78" width="24" height="48" rx="3" fill="var(--cb-emerald)" />
        <text x="130" y="188" textAnchor="middle" fill="var(--cb-crimson)" fontSize="10.5" fontWeight="600">
          {t('Manipulation Dip below Open')}
        </text>

        {/* Right: Bearish OHLC */}
        <rect x="370" y="10" width="340" height="192" rx="10" fill="var(--cb-paper)" stroke="var(--cb-border)" />
        <rect x="370" y="10" width="340" height="32" rx="10" fill="var(--cb-crimson-soft)" />
        <text x="540" y="31" textAnchor="middle" fill="var(--cb-crimson)" fontSize="12" fontWeight="700">
          {t('Bearish OHLC (Open → High → Low → Close)')}
        </text>
        <line x1="388" y1="96" x2="688" y2="96" stroke="var(--cb-amber)" strokeDasharray="4 4" />
        <rect x="446" y="54" width="90" height="42" rx="4" fill="var(--cb-crimson-soft)" opacity="0.55" />
        <path d="M400 96 H452 L490 56 L584 166 L622 148" fill="none" stroke="var(--cb-crimson)" strokeWidth="2.8" strokeLinejoin="round" />
        <circle cx="400" cy="96" r="4" fill="var(--cb-amber)" />
        <circle cx="490" cy="56" r="4" fill="var(--cb-crimson)" />
        <circle cx="584" cy="166" r="4" fill="var(--cb-crimson)" />
        <circle cx="622" cy="148" r="4" fill="var(--cb-amber)" />
        {/* Resulting candle */}
        <line x1="666" y1="56" x2="666" y2="166" stroke="var(--cb-crimson)" strokeWidth="2.8" />
        <rect x="654" y="96" width="24" height="52" rx="3" fill="var(--cb-crimson)" />
        <text x="490" y="188" textAnchor="middle" fill="var(--cb-crimson)" fontSize="10.5" fontWeight="600">
          {t('Manipulation Spike above Open')}
        </text>
      </svg>
    </figure>
  );
};

export const CandlestickBasicsFractalDiagram: React.FC = () => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  return (
    <figure className="cb-card" data-cb-figure="fractal">
      <div className="cb-card-head">
        <div className="cb-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Multi-Timeframe Fractal Nesting Table')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 132" className="cb-svg" style={{ marginBottom: '0.75rem' }} role="img" aria-labelledby={`cb-frac-${uid}`}>
        <title id={`cb-frac-${uid}`}>{t('Multi-Timeframe Fractal Nesting Table')}</title>
        <rect x="8" y="8" width="704" height="116" rx="10" fill="var(--cb-paper)" stroke="var(--cb-border)" />
        {/* 1W bar */}
        <rect x="24" y="22" width="672" height="22" rx="5" fill="var(--cb-teal-soft)" stroke="var(--cb-teal)" />
        <text x="360" y="37" textAnchor="middle" fill="var(--cb-teal)" fontSize="11" fontWeight="700" className="cb-mono">
          1W = 5 × 1D
        </text>
        {/* 5 x 1D bars */}
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={24 + i * 135.2} y="52" width="131" height="22" rx="4" fill="var(--cb-emerald-soft)" stroke="var(--cb-emerald)" />
        ))}
        <text x="360" y="67" textAnchor="middle" fill="var(--cb-emerald)" fontSize="10.5" fontWeight="700" className="cb-mono">
          1D = 6 × 4H
        </text>
        {/* 6 x 4H inside first 1D, then 16 x 15m callout */}
        <rect x="24" y="82" width="672" height="26" rx="5" fill="var(--cb-panel)" stroke="var(--cb-grid)" />
        <text x="360" y="99" textAnchor="middle" fill="var(--cb-ink)" fontSize="10.5" fontWeight="600" className="cb-mono">
          4H = 16 × 15m  ·  1H = 12 × 5m
        </text>
      </svg>
      <div className="cb-metrics-row">
        <div className="cb-metric"><div className="cb-metric-label">{t('1 Weekly Candle')}</div><div className="cb-metric-val"><bdi dir="ltr">{t('5 Daily')}</bdi></div></div>
        <div className="cb-metric"><div className="cb-metric-label">{t('1 Daily Candle')}</div><div className="cb-metric-val"><bdi dir="ltr">6 × 4H</bdi></div></div>
        <div className="cb-metric"><div className="cb-metric-label">{t('1 × 4H Candle')}</div><div className="cb-metric-val"><bdi dir="ltr">16 × 15m</bdi></div></div>
        <div className="cb-metric"><div className="cb-metric-label">{t('1 × 1H Candle')}</div><div className="cb-metric-val"><bdi dir="ltr">12 × 5m</bdi></div></div>
      </div>
    </figure>
  );
};

export const CandlestickBasicsAnimatedSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [step, setStep] = useState(staticOnly ? 3 : 0);
  const [playing, setPlaying] = useState(!staticOnly);
  const [reduced, setReduced] = useState(false);

  const steps = [
    { label: '1. Midnight Open', desc: 'Daily candle opens at 00:00 NY Time, establishing the starting reference.' },
    { label: '2. Judas Manipulation Wick', desc: 'London Killzone sweeps below Open into a 4H Fair Value Gap or SSL pool.' },
    { label: '3. NY Expansion Body', desc: 'NY AM session drives price aggressively higher, expanding the bullish body.' },
    { label: '4. Daily Close', desc: 'Candle closes near its high, leaving a long lower wick on the Daily chart.' },
  ];

  useEffect(() => {
    if (staticOnly) return;
    const q = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReduced(q.matches);
      if (q.matches) {
        setPlaying(false);
        setStep(3);
      }
    };
    update();
    q.addEventListener('change', update);
    return () => q.removeEventListener('change', update);
  }, [staticOnly]);

  useEffect(() => {
    if (staticOnly || !playing || reduced) return;
    const timer = setInterval(() => {
      setStep((s) => (s + 1) % 4);
    }, 1600);
    return () => clearInterval(timer);
  }, [staticOnly, playing, reduced]);

  const active = staticOnly ? 3 : step;
  const curvePath =
    active === 0
      ? 'M42 132 H112'
      : active === 1
        ? 'M42 132 H112 L195 178'
        : active === 2
          ? 'M42 132 H112 L195 178 L345 58'
          : 'M42 132 H112 L195 178 L345 58 L416 74';

  const dLow = active >= 1 ? 178 : 132;
  const dHigh = active >= 2 ? 58 : 132;
  const dClose = active >= 3 ? 74 : active >= 2 ? 84 : 132;

  return (
    <figure className="cb-card" data-cb-figure="animated">
      <div className="cb-card-head">
        <div className="cb-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('How a Daily Wick Forms Across Sessions')}</span>
        </div>
        {!staticOnly && (
          <div className="cb-btn-row">
            <button type="button" className="cb-btn is-primary" onClick={() => setPlaying((p) => !p)} disabled={reduced}>
              {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button
              type="button"
              className="cb-btn"
              onClick={() => {
                setPlaying(false);
                setStep((s) => (s + 1) % 4);
              }}
            >
              <span>{t('Step')}</span>
            </button>
            <button
              type="button"
              className="cb-btn"
              onClick={() => {
                setPlaying(false);
                setStep(0);
              }}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
            {steps.map((s, idx) => (
              <button
                key={s.label}
                type="button"
                className={`cb-btn ${active === idx ? 'is-active' : ''}`}
                onClick={() => {
                  setPlaying(false);
                  setStep(idx);
                }}
              >
                {t((['Phase 1', 'Phase 2', 'Phase 3', 'Phase 4'] as const)[idx])}
              </button>
            ))}
          </div>
        )}
      </div>

      <svg viewBox="0 0 720 205" className="cb-svg" style={{ marginBottom: '0.75rem' }} role="img" aria-labelledby={`cb-seq-${uid}`}>
        <title id={`cb-seq-${uid}`}>{t('How a Daily Wick Forms Across Sessions')}</title>
        <rect x="10" y="10" width="440" height="185" rx="10" fill="var(--cb-paper)" stroke="var(--cb-border)" />
        <rect x="466" y="10" width="244" height="185" rx="10" fill="var(--cb-paper)" stroke="var(--cb-border)" />

        {/* Session bands */}
        <rect x="150" y="24" width="100" height="156" rx="4" fill="var(--cb-crimson-soft)" opacity="0.4" />
        <rect x="262" y="24" width="172" height="156" rx="4" fill="var(--cb-emerald-soft)" opacity="0.4" />
        <text x="200" y="38" textAnchor="middle" fill="var(--cb-crimson)" fontSize="10" fontWeight="700">{t('London Sweep')}</text>
        <text x="348" y="38" textAnchor="middle" fill="var(--cb-emerald)" fontSize="10" fontWeight="700">{t('NY AM Expansion')}</text>

        <line x1="26" y1="132" x2="434" y2="132" stroke="var(--cb-amber)" strokeDasharray="5 4" />
        <text x="32" y="124" fill="var(--cb-amber)" fontSize="10" fontWeight="700" className="cb-mono">{t('00:00 Open')}</text>

        <path d={curvePath} fill="none" stroke="var(--cb-teal)" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="42" cy="132" r="4" fill="var(--cb-amber)" />
        {active >= 1 && <circle cx="195" cy="178" r="4.5" fill="var(--cb-crimson)" />}
        {active >= 2 && <circle cx="345" cy="58" r="4.5" fill="var(--cb-emerald)" />}
        {active >= 3 && <circle cx="416" cy="74" r="4.5" fill="var(--cb-teal)" />}

        {/* Resulting Daily Candle */}
        <text x="588" y="34" textAnchor="middle" fill="var(--cb-ink)" fontSize="11.5" fontWeight="700">
          {t('Resulting 1D Candle')}
        </text>
        <line x1="588" y1={dHigh} x2="588" y2={dLow} stroke="var(--cb-teal)" strokeWidth="3.5" />
        <rect x="566" y={Math.min(132, dClose)} width="44" height={Math.max(4, Math.abs(132 - dClose))} rx="4" fill="var(--cb-teal)" />
        <text x="588" y="186" textAnchor="middle" fill="var(--cb-muted)" fontSize="10" className="cb-mono">
          {active === 0 ? 'O' : active === 1 ? 'O → L' : active === 2 ? 'O → L → H' : 'O → L → H → C'}
        </text>
      </svg>

      <div className="cb-metric">
        <div className="cb-metric-label">{t(steps[active].label)}</div>
        <div className="cb-metric-val" style={{ fontSize: '0.9rem', fontWeight: 500 }}>{t(steps[active].desc)}</div>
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
          <svg viewBox="0 0 220 96" className="cb-mini-svg" aria-hidden="true">
            <line x1="16" y1="22" x2="204" y2="22" stroke="var(--cb-grid)" strokeDasharray="4 4" />
            <line x1="110" y1="36" x2="110" y2="76" stroke="var(--cb-amber)" strokeWidth="2.5" />
            <rect x="100" y="38" width="20" height="12" rx="2" fill="var(--cb-amber)" />
            <line x1="16" y1="84" x2="204" y2="84" stroke="var(--cb-crimson)" strokeDasharray="4 4" />
            <text x="110" y="16" textAnchor="middle" fill="var(--cb-muted)" fontSize="9.5">{t('Mid-Range (No PD Array)')}</text>
            <text x="110" y="92" textAnchor="middle" fill="var(--cb-crimson)" fontSize="9">{t('Untapped SSL Below')}</text>
          </svg>
          <strong>{t('1. Hammer in Mid-Air')}</strong>
          <p>{t('Buying a random 5m hammer without checking if it swept a Higher-Timeframe SSL level or tapped a Discount PD array.')}</p>
        </div>
        <div className="cb-comic-panel">
          <svg viewBox="0 0 220 96" className="cb-mini-svg" aria-hidden="true">
            <line x1="56" y1="20" x2="56" y2="76" stroke="var(--cb-slate)" strokeWidth="2.5" />
            <rect x="46" y="42" width="20" height="10" rx="2" fill="var(--cb-slate)" />
            <text x="56" y="89" textAnchor="middle" fill="var(--cb-muted)" fontSize="9" className="cb-mono">{t('1D Doji')}</text>
            <path d="M84 48 H108 M103 43 L109 48 L103 53" fill="none" stroke="var(--cb-teal)" strokeWidth="1.8" />
            <path d="M122 48 L142 24 L168 74 L194 46" fill="none" stroke="var(--cb-teal)" strokeWidth="2.2" />
            <text x="158" y="16" textAnchor="middle" fill="var(--cb-teal)" fontSize="9.5">{t('15m Reveals Sequence')}</text>
          </svg>
          <strong>{t('2. Assuming High Came First')}</strong>
          <p>{t('Guessing whether the High or Low printed first on a Daily doji instead of inspecting the 1H/15m chart.')}</p>
        </div>
        <div className="cb-comic-panel">
          <svg viewBox="0 0 220 96" className="cb-mini-svg" aria-hidden="true">
            <line x1="16" y1="42" x2="204" y2="42" stroke="var(--cb-crimson)" strokeDasharray="4 3" />
            <rect x="70" y="20" width="22" height="44" rx="2" fill="var(--cb-emerald)" opacity="0.4" stroke="var(--cb-emerald)" strokeDasharray="2 2" />
            <path d="M104 42 H126 M121 37 L127 42 L121 47" fill="none" stroke="var(--cb-muted)" strokeWidth="1.6" />
            <line x1="148" y1="20" x2="148" y2="76" stroke="var(--cb-crimson)" strokeWidth="2.5" />
            <rect x="138" y="50" width="20" height="20" rx="2" fill="var(--cb-crimson)" />
            <text x="110" y="90" textAnchor="middle" fill="var(--cb-crimson)" fontSize="9.5">{t('Snapback Before Close')}</text>
          </svg>
          <strong>{t('3. Trading Unclosed Candles')}</strong>
          <p>{t('Calling a breakout before the candle closes—only to watch it snap back into a long rejection wick.')}</p>
        </div>
      </div>
    </figure>
  );
};

export const CandlestickBasicsCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [open, setOpen] = useState(100);
  const [high, setHigh] = useState(112);
  const [low, setLow] = useState(96);
  const [close, setClose] = useState(110);
  const m = analyzeCandleAnatomy(open, high, low, close);

  const hi = Math.max(high, open, close, low);
  const lo = Math.min(low, open, close, high);
  const span = Math.max(0.0001, hi - lo);
  const mapY = (v: number) => 16 + ((hi - v) / span) * 64;
  const col = m.bias === 'Bullish' ? 'var(--cb-emerald)' : m.bias === 'Bearish' ? 'var(--cb-crimson)' : 'var(--cb-amber)';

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
      <svg viewBox="0 0 720 96" className="cb-svg" style={{ marginBottom: '0.75rem' }} role="img" aria-labelledby={`cb-calc-${uid}`}>
        <title id={`cb-calc-${uid}`}>{t('OHLC Body & Wick Proportion Lab')}</title>
        <rect x="8" y="8" width="704" height="80" rx="8" fill="var(--cb-paper)" stroke="var(--cb-border)" />
        {/* Live vertical candle preview */}
        <line x1="60" y1={mapY(hi)} x2="60" y2={mapY(lo)} stroke={col} strokeWidth="2.8" />
        <rect
          x="46"
          y={Math.min(mapY(open), mapY(close))}
          width="28"
          height={Math.max(3, Math.abs(mapY(open) - mapY(close)))}
          rx="3"
          fill={col}
        />
        {/* Horizontal stacked proportion bar */}
        <text x="116" y="34" fill="var(--cb-ink)" fontSize="11" fontWeight="700">{t('Range Composition')}</text>
        <rect x="116" y="44" width={Math.max(2, (m.lowerWickPct / 100) * 560)} height="18" rx="3" fill="var(--cb-crimson-soft)" stroke="var(--cb-crimson)" />
        <rect x={116 + (m.lowerWickPct / 100) * 560} y="44" width={Math.max(2, (m.bodyPct / 100) * 560)} height="18" rx="3" fill={col} />
        <rect x={116 + ((m.lowerWickPct + m.bodyPct) / 100) * 560} y="44" width={Math.max(2, (m.upperWickPct / 100) * 560)} height="18" rx="3" fill="var(--cb-amber-soft)" stroke="var(--cb-amber)" />
        <text x="676" y="34" textAnchor="end" fill="var(--cb-muted)" fontSize="10.5" className="cb-mono">
          {m.lowerWickPct}% / {m.bodyPct}% / {m.upperWickPct}%
        </text>
      </svg>
      <div className="cb-metrics-row">
        <div className="cb-metric"><div className="cb-metric-label">{t('Bias')}</div><div className="cb-metric-val">{t(m.bias)}</div></div>
        <div className="cb-metric"><div className="cb-metric-label">{t('Body %')}</div><div className="cb-metric-val"><bdi dir="ltr">{m.bodyPct}%</bdi></div></div>
        <div className="cb-metric"><div className="cb-metric-label">{t('Upper Wick %')}</div><div className="cb-metric-val"><bdi dir="ltr">{m.upperWickPct}%</bdi></div></div>
        <div className="cb-metric"><div className="cb-metric-label">{t('Lower Wick %')}</div><div className="cb-metric-val"><bdi dir="ltr">{m.lowerWickPct}%</bdi></div></div>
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
        <span><bdi dir="ltr">{pct}%</bdi></span>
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
