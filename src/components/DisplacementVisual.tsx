import React, { useEffect, useId, useState } from 'react';
import { CheckSquare, Flame, Layers, Pause, Play, PlayCircle, RotateCcw, Sliders, Users, Zap } from 'lucide-react';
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
      <svg viewBox="0 0 720 230" className="dc-svg" role="img" aria-label={t('Displacement candle vs wicky candle')}>
        {/* Left: Displacement */}
        <rect x="8" y="8" width="342" height="214" rx="10" fill="var(--dc-paper)" stroke="var(--dc-border)" />
        <rect x="8" y="8" width="342" height="36" rx="10" fill="var(--dc-emerald-soft)" />
        <text x="179" y="31" textAnchor="middle" fill="var(--dc-emerald)" fontSize="12.5" fontWeight="700">
          {t('Displacement Candle (82% Body)')}
        </text>
        <line x1="92" y1="62" x2="92" y2="196" stroke="var(--dc-emerald)" strokeWidth="3" />
        <rect x="72" y="72" width="40" height="110" rx="4" fill="var(--dc-emerald)" />
        {/* Range bracket */}
        <path d="M126 62 H136 V196 H126" fill="none" stroke="var(--dc-slate)" strokeWidth="1.4" />
        <text x="150" y="96" fill="var(--dc-ink)" fontSize="11.5" fontWeight="600">{t('Tiny top/bottom wicks')}</text>
        <text x="150" y="124" fill="var(--dc-muted)" fontSize="11.5">{t('Close near high')}</text>
        <rect x="148" y="144" width="174" height="26" rx="6" fill="var(--dc-emerald-soft)" />
        <text x="235" y="161" textAnchor="middle" fill="var(--dc-emerald)" fontSize="11.5" fontWeight="700" className="dc-mono">
          {t('1.8x Prior Avg Range')}
        </text>

        {/* Right: Indecision */}
        <rect x="370" y="8" width="342" height="214" rx="10" fill="var(--dc-paper)" stroke="var(--dc-border)" />
        <rect x="370" y="8" width="342" height="36" rx="10" fill="var(--dc-amber-soft)" />
        <text x="541" y="31" textAnchor="middle" fill="var(--dc-amber)" fontSize="12.5" fontWeight="700">
          {t('Wicky Indecision Candle (28% Body)')}
        </text>
        <line x1="436" y1="62" x2="436" y2="196" stroke="var(--dc-amber)" strokeWidth="3" />
        <rect x="416" y="112" width="40" height="34" rx="4" fill="var(--dc-amber)" />
        <path d="M470 62 H480 V196 H470" fill="none" stroke="var(--dc-slate)" strokeWidth="1.4" />
        <text x="494" y="96" fill="var(--dc-ink)" fontSize="11.5" fontWeight="600">{t('Long upper/lower shadows')}</text>
        <text x="494" y="124" fill="var(--dc-muted)" fontSize="11.5">{t('Heavy two-sided rejection')}</text>
        <rect x="492" y="144" width="196" height="26" rx="6" fill="var(--dc-amber-soft)" />
        <text x="590" y="161" textAnchor="middle" fill="var(--dc-amber)" fontSize="11.5" fontWeight="700">
          {t('Weak structural conviction')}
        </text>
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
          <span>{t('Wick Crossing vs. Body Close Nuance')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 210" className="dc-svg" role="img" aria-label={t('Wick crossing vs body close')}>
        {/* Left: Wick-Only */}
        <rect x="8" y="8" width="342" height="194" rx="10" fill="var(--dc-paper)" stroke="var(--dc-border)" />
        <text x="24" y="32" fill="var(--dc-crimson)" fontSize="11" fontWeight="700">{t('Prior Swing Reference Level')}</text>
        <line x1="28" y1="86" x2="330" y2="86" stroke="var(--dc-crimson)" strokeWidth="1.8" strokeDasharray="6 4" />
        <line x1="120" y1="128" x2="120" y2="156" stroke="var(--dc-slate)" strokeWidth="2" />
        <rect x="110" y="132" width="20" height="18" rx="2" fill="var(--dc-slate)" opacity="0.5" />
        <line x1="205" y1="52" x2="205" y2="146" stroke="var(--dc-amber)" strokeWidth="3" />
        <rect x="189" y="98" width="32" height="36" rx="4" fill="var(--dc-amber)" />
        <text x="179" y="182" textAnchor="middle" fill="var(--dc-amber)" fontSize="11.5" fontWeight="700">{t('Wick-Only Crossing')}</text>

        {/* Right: Body Close */}
        <rect x="370" y="8" width="342" height="194" rx="10" fill="var(--dc-paper)" stroke="var(--dc-border)" />
        <text x="386" y="32" fill="var(--dc-crimson)" fontSize="11" fontWeight="700">{t('Prior Swing Reference Level')}</text>
        <line x1="390" y1="86" x2="692" y2="86" stroke="var(--dc-crimson)" strokeWidth="1.8" strokeDasharray="6 4" />
        <line x1="480" y1="128" x2="480" y2="156" stroke="var(--dc-slate)" strokeWidth="2" />
        <rect x="470" y="132" width="20" height="18" rx="2" fill="var(--dc-slate)" opacity="0.5" />
        <line x1="565" y1="46" x2="565" y2="146" stroke="var(--dc-emerald)" strokeWidth="3" />
        <rect x="549" y="52" width="32" height="80" rx="4" fill="var(--dc-emerald)" />
        <text x="541" y="182" textAnchor="middle" fill="var(--dc-emerald)" fontSize="11.5" fontWeight="700">
          {t('Decisive Body Close Beyond Level')}
        </text>
      </svg>
    </figure>
  );
};

export const DisplacementSequenceDiagram: React.FC = () => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  return (
    <figure className="dc-card" data-dc-figure="sequence">
      <div className="dc-card-head">
        <div className="dc-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Chronology: Liquidity Sweep → Displacement → MSS → FVG')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 220" className="dc-svg" role="img" aria-label={t('Displacement chronology')}>
        <defs>
          <marker id={`dcSeqArr-${uid}`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="var(--dc-emerald)" />
          </marker>
        </defs>
        <rect x="6" y="6" width="708" height="208" rx="10" fill="var(--dc-panel)" stroke="var(--dc-border)" />

        {[
          { num: 'Step 1', title: 'Liquidity Sweep', color: 'var(--dc-crimson)', soft: 'var(--dc-crimson-soft)' },
          { num: 'Step 2', title: 'Displacement Surge', color: 'var(--dc-emerald)', soft: 'var(--dc-emerald-soft)' },
          { num: 'Step 3', title: 'MSS Swing Break', color: 'var(--dc-emerald)', soft: 'var(--dc-emerald-soft)' },
          { num: 'Step 4', title: 'FVG / OB Retrace', color: 'var(--dc-amber)', soft: 'var(--dc-amber-soft)' },
        ].map((st, i) => {
          const x = 20 + i * 174;
          return (
            <g key={st.num}>
              <rect x={x} y="20" width="154" height="180" rx="10" fill="var(--dc-paper)" stroke={st.color} strokeOpacity="0.65" />
              <rect x={x} y="20" width="154" height="30" rx="10" fill={st.soft} />
              <text x={x + 77} y="39" textAnchor="middle" fill={st.color} fontSize="11" fontWeight="700" className="dc-mono">
                {t(st.num)}
              </text>

              {i === 0 && (
                <>
                  <line x1={x + 20} y1="128" x2={x + 134} y2="128" stroke="var(--dc-crimson)" strokeDasharray="4 3" />
                  <line x1={x + 77} y1="86" x2={x + 77} y2="148" stroke="var(--dc-crimson)" strokeWidth="2.5" />
                  <rect x={x + 67} y="92" width="20" height="32" rx="2" fill="var(--dc-crimson)" />
                </>
              )}
              {i === 1 && (
                <>
                  <line x1={x + 77} y1="68" x2={x + 77} y2="146" stroke="var(--dc-emerald)" strokeWidth="2.5" />
                  <rect x={x + 65} y="74" width="24" height="66" rx="2" fill="var(--dc-emerald)" />
                </>
              )}
              {i === 2 && (
                <>
                  <line x1={x + 20} y1="100" x2={x + 134} y2="100" stroke="var(--dc-slate)" strokeDasharray="4 3" />
                  <line x1={x + 77} y1="66" x2={x + 77} y2="136" stroke="var(--dc-emerald)" strokeWidth="2.5" />
                  <rect x={x + 65} y="72" width="24" height="58" rx="2" fill="var(--dc-emerald)" />
                </>
              )}
              {i === 3 && (
                <>
                  <rect x={x + 24} y="90" width="106" height="34" rx="4" fill="var(--dc-amber-soft)" stroke="var(--dc-amber)" strokeDasharray="3 3" />
                  <path d={`M${x + 42} 72 L${x + 77} 106 L${x + 114} 68`} fill="none" stroke="var(--dc-emerald)" strokeWidth="2.5" />
                </>
              )}

              <foreignObject x={x + 8} y="156" width="138" height="38">
                <div style={{ textAlign: 'center', fontSize: '11.5px', fontWeight: 700, lineHeight: 1.25, color: 'var(--dc-ink)' }}>
                  {t(st.title)}
                </div>
              </foreignObject>
              {i < 3 && (
                <line x1={x + 156} y1="110" x2={x + 170} y2="110" stroke="var(--dc-emerald)" strokeWidth="2" markerEnd={`url(#dcSeqArr-${uid})`} />
              )}
            </g>
          );
        })}
      </svg>
    </figure>
  );
};

export const DisplacementAnimatedSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(staticOnly ? 2 : 0);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);

  const steps = [
    { label: 'Candle 1 (Anchor High)', desc: 'Sets the upper wick boundary before the energetic breakout.' },
    { label: 'Candle 2 (Displacement Leg)', desc: 'Wide-body candle expands rapidly away, breaking the prior swing.' },
    { label: 'Candle 3 (FVG Confirmed)', desc: 'Candle 3 low stays above Candle 1 high, leaving an unmitigated gap.' },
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
    const timer = setInterval(() => setStep((s) => (s + 1) % steps.length), 1400);
    return () => clearInterval(timer);
  }, [staticOnly, playing, reduced, steps.length]);

  const active = staticOnly ? 2 : step;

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
              <button
                key={s.label}
                type="button"
                className={`dc-btn ${step === idx ? 'is-active' : ''}`}
                onClick={() => {
                  setPlaying(false);
                  setStep(idx);
                }}
              >
                {t(`Candle ${idx + 1}`)}
              </button>
            ))}
            <button type="button" className="dc-btn" disabled={reduced} onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button
              type="button"
              className="dc-btn"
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

      <svg viewBox="0 0 720 205" className="dc-svg" role="img" aria-label={t('3-Candle Displacement & FVG Formation')}>
        <rect x="6" y="6" width="708" height="193" rx="10" fill="var(--dc-panel)" stroke="var(--dc-border)" />
        <rect x="24" y="20" width="380" height="165" rx="8" fill="var(--dc-paper)" stroke="var(--dc-border)" />

        {/* FVG zone */}
        {active >= 2 && (
          <>
            <rect x="96" y="84" width="290" height="44" rx="4" fill="var(--dc-amber-soft)" stroke="var(--dc-amber)" strokeDasharray="4 3" />
            <text x="378" y="110" textAnchor="end" fill="var(--dc-amber)" fontSize="10.5" fontWeight="700" className="dc-mono">
              FVG
            </text>
          </>
        )}

        {/* Candle 1 */}
        <line x1="120" y1="128" x2="120" y2="168" stroke="var(--dc-slate)" strokeWidth="2.4" />
        <rect x="106" y="138" width="28" height="22" rx="3" fill="var(--dc-slate)" />
        <text x="120" y="180" textAnchor="middle" fill="var(--dc-muted)" fontSize="10" className="dc-mono">C1</text>

        {/* Candle 2 */}
        {active >= 1 && (
          <>
            <line x1="214" y1="54" x2="214" y2="146" stroke="var(--dc-emerald)" strokeWidth="2.4" />
            <rect x="200" y="60" width="28" height="80" rx="3" fill="var(--dc-emerald)" />
            <text x="214" y="180" textAnchor="middle" fill="var(--dc-emerald)" fontSize="10" fontWeight="700" className="dc-mono">C2</text>
          </>
        )}

        {/* Candle 3 */}
        {active >= 2 && (
          <>
            <line x1="308" y1="36" x2="308" y2="84" stroke="var(--dc-emerald)" strokeWidth="2.4" />
            <rect x="294" y="42" width="28" height="30" rx="3" fill="var(--dc-emerald)" />
            <text x="308" y="180" textAnchor="middle" fill="var(--dc-emerald)" fontSize="10" fontWeight="700" className="dc-mono">C3</text>
          </>
        )}

        {/* Narration Box */}
        <rect x="420" y="20" width="276" height="165" rx="8" fill="var(--dc-paper)" stroke="var(--dc-border)" />
        <text x="440" y="56" fill="var(--dc-emerald)" fontSize="12.5" fontWeight="700">
          {t(steps[active].label)}
        </text>
        <foreignObject x="440" y="72" width="236" height="96">
          <div style={{ fontSize: '12.5px', lineHeight: 1.55, color: 'var(--dc-ink)' }}>
            {t(steps[active].desc)}
          </div>
        </foreignObject>
      </svg>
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
          <svg viewBox="0 0 220 84" className="dc-mini-svg" aria-hidden="true">
            <rect x="52" y="18" width="24" height="50" rx="3" fill="var(--dc-emerald)" />
            <circle cx="64" cy="18" r="5" fill="var(--dc-crimson)" />
            <path d="M76 22 L118 46 L156 36 L192 20" fill="none" stroke="var(--dc-slate)" strokeWidth="2" />
            <rect x="92" y="36" width="90" height="16" rx="2" fill="var(--dc-amber-soft)" stroke="var(--dc-amber)" strokeDasharray="3 2" />
          </svg>
          <strong>{t('1. Chasing Candle 2')}</strong>
          <p>{t('Trader buys at the very top of a huge green candle, then gets stopped out on the normal pullback into the FVG.')}</p>
        </div>
        <div className="dc-comic-panel">
          <svg viewBox="0 0 220 84" className="dc-mini-svg" aria-hidden="true">
            <rect x="20" y="20" width="180" height="44" rx="4" fill="none" stroke="var(--dc-slate)" strokeDasharray="4 3" />
            <path d="M32 48 L66 40 L98 22 L130 56 L166 44 L188 46" fill="none" stroke="var(--dc-crimson)" strokeWidth="2.4" />
          </svg>
          <strong>{t('2. Mid-Range News Spike')}</strong>
          <p>{t('A sudden spike inside a messy range without sweeping a key high/low is treated as displacement—and immediately reverses.')}</p>
        </div>
        <div className="dc-comic-panel">
          <svg viewBox="0 0 220 84" className="dc-mini-svg" aria-hidden="true">
            <line x1="20" y1="30" x2="200" y2="30" stroke="var(--dc-slate)" strokeDasharray="4 3" />
            {[42, 68, 94, 120, 146].map((x, i) => (
              <g key={x}>
                <line x1={x} y1={46 - i * 4} x2={x} y2={64 - i * 4} stroke="var(--dc-slate)" strokeWidth="1.8" />
                <rect x={x - 5} y={50 - i * 4} width="10" height="8" rx="1" fill="var(--dc-slate)" />
              </g>
            ))}
            <path d="M158 34 L188 64" stroke="var(--dc-crimson)" strokeWidth="2.4" />
          </svg>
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
