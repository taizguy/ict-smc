import React, { useEffect, useId, useState } from 'react';
import {
  BookOpen,
  Calculator,
  CheckCircle2,
  CheckSquare,
  Compass,
  Crosshair,
  GitCompare,
  Layers,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateMssStudy } from '../utils/mssMath';
import { MssScene } from './MssScene';

export type MssVisualKind =
  | 'mss-comic-intro'
  | 'mss-swing-rule'
  | 'mss-3d-engine'
  | 'mss-fvg-variants'
  | 'mss-sequence-sim'
  | 'mss-calculator'
  | 'mss-intraday-scale'
  | 'mss-ep6-vs-ep3'
  | 'mss-checklist-meter';

const checklistGates = [
  'Selected liquidity reference & target swing before price arrived',
  'Confirmed 3-candle swing completion (right-hand bar closed)',
  'Measured displacement relative to recent candles objectively',
  'Stated exact close rule (preferable close vs. initial crossing)',
  'Recorded FVG fill variant (edge vs. midpoint) and costs',
  'Separated intraday leg from multi-day HTF trend forecast',
];

const SIM_STEPS = [
  'Step 1: Price sweeps resting SSL below the prior low.',
  'Step 2: Energetic displacement breaks the pre-marked swing high.',
  'Step 3: Completed 3-candle Fair Value Gap forms inside the leg.',
  'Step 4: Price returns to test the FVG edge/midpoint.',
] as const;

export function MssVisual({
  kind,
  staticOnly = false,
}: {
  kind: MssVisualKind;
  staticOnly?: boolean;
}) {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [simStep, setSimStep] = useState(staticOnly ? 3 : 0);
  const [simPlaying, setSimPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);

  const [hadPriorSweep, setHadPriorSweep] = useState(true);
  const [displacementMultiple, setDisplacementMultiple] = useState(1.8);
  const [closedBeyondSwing, setClosedBeyondSwing] = useState(true);
  const [hasCleanFvg, setHasCleanFvg] = useState(true);

  const [checked, setChecked] = useState<boolean[]>([true, true, false, false, false, false]);

  useEffect(() => {
    if (staticOnly) return;
    const q = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReduced(q.matches);
      if (q.matches) setSimPlaying(false);
    };
    update();
    q.addEventListener('change', update);
    return () => q.removeEventListener('change', update);
  }, [staticOnly]);

  useEffect(() => {
    if (!simPlaying || staticOnly || reduced) return;
    const id = window.setInterval(() => setSimStep((s) => (s + 1) % 4), 1700);
    return () => window.clearInterval(id);
  }, [simPlaying, staticOnly, reduced]);

  if (kind === 'mss-3d-engine') {
    return <MssScene staticOnly={staticOnly} />;
  }

  if (kind === 'mss-comic-intro') {
    return (
      <figure className="mss-figure" data-mss-figure="mss-comic-intro">
        <div className="mss-figure-head">
          <span className="mss-head-title">
            <Compass size={16} aria-hidden="true" />
            <span>{t('Stick-Figure Story: Sweep + MSS vs. Hesitant Drift')}</span>
          </span>
          <span className="mss-badge">{t('Concept Comic')}</span>
        </div>
        <div className="mss-comic-grid">
          <div className="mss-comic-panel">
            <svg viewBox="0 0 220 92" className="mss-mini-svg" aria-hidden="true">
              <line x1="20" y1="60" x2="200" y2="60" stroke="var(--mss-amber)" strokeDasharray="4 3" />
              <path d="M28 42 L74 58 L110 76 L154 32 L196 22" fill="none" stroke="var(--mss-emerald)" strokeWidth="2.6" />
              <circle cx="110" cy="76" r="4.5" fill="var(--mss-crimson)" />
              <text x="110" y="18" textAnchor="middle" fill="var(--mss-amber)" fontSize="9.5" fontWeight="700">{t('SSL Sweep First')}</text>
            </svg>
            <strong>{t('1. Prior Liquidity Sweep')}</strong>
            <p>{t('Price raids SSL/BSL before reversing through the opposing swing.')}</p>
          </div>
          <div className="mss-comic-panel">
            <svg viewBox="0 0 220 92" className="mss-mini-svg" aria-hidden="true">
              <line x1="20" y1="48" x2="200" y2="48" stroke="var(--mss-accent)" strokeDasharray="4 3" />
              <line x1="90" y1="54" x2="90" y2="76" stroke="var(--mss-slate)" strokeWidth="2" />
              <rect x="82" y="56" width="16" height="14" rx="2" fill="var(--mss-slate)" />
              <line x1="138" y1="18" x2="138" y2="68" stroke="var(--mss-emerald)" strokeWidth="2.5" />
              <rect x="128" y="22" width="20" height="40" rx="2" fill="var(--mss-emerald)" />
              <text x="110" y="86" textAnchor="middle" fill="var(--mss-emerald)" fontSize="9.5" fontWeight="700">{t('Displaced Break')}</text>
            </svg>
            <strong>{t('2. Displacement Break')}</strong>
            <p>{t('Measure displacement relative to recent candles, never by guesswork.')}</p>
          </div>
          <div className="mss-comic-panel">
            <svg viewBox="0 0 220 92" className="mss-mini-svg" aria-hidden="true">
              <rect x="30" y="30" width="160" height="34" rx="4" fill="var(--mss-accent-soft)" stroke="var(--mss-accent)" />
              <line x1="30" y1="47" x2="190" y2="47" stroke="var(--mss-emerald)" strokeDasharray="3 3" />
              <text x="110" y="22" textAnchor="middle" fill="var(--mss-accent)" fontSize="9.5" fontWeight="700">{t('Edge vs. 50% CE')}</text>
              <text x="110" y="82" textAnchor="middle" fill="var(--mss-muted)" fontSize="9">{t('Fill vs. Stop Tradeoff')}</text>
            </svg>
            <strong>{t('3. FVG Retest Option')}</strong>
            <p>{t('Edge vs. midpoint FVG entries carry different fill and stop tradeoffs.')}</p>
          </div>
        </div>
      </figure>
    );
  }

  if (kind === 'mss-swing-rule') {
    return (
      <figure className="mss-figure" data-mss-figure="mss-swing-rule">
        <div className="mss-figure-head">
          <span className="mss-head-title">
            <Layers size={16} aria-hidden="true" />
            <span>{t('Identifiable Swing + Close Convention Map')}</span>
          </span>
        </div>
        <svg viewBox="0 0 720 180" className="mss-svg" role="img" aria-labelledby={`mss-rule-${uid}`}>
          <title id={`mss-rule-${uid}`}>{t('Identifiable Swing + Close Convention Map')}</title>
          <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--mss-paper)" stroke="var(--mss-border)" />
          <rect x="44" y="24" width="632" height="50" rx="4" fill="var(--mss-emerald-soft)" opacity="0.35" />
          <line x1="44" y1="74" x2="676" y2="74" stroke="var(--mss-accent)" strokeWidth="2" strokeDasharray="6 4" />
          <path d="M72 118 L184 74 L286 138 L420 50 L562 34" fill="none" stroke="var(--mss-emerald)" strokeWidth="3" />
          <circle cx="184" cy="74" r="5" fill="var(--mss-accent)" />
          <circle cx="286" cy="138" r="5" fill="var(--mss-crimson)" />
          <circle cx="420" cy="50" r="5" fill="var(--mss-emerald)" />
          <text x="54" y="64" fontSize="11" fontWeight="700" fill="var(--mss-accent)">
            {t('Pre-Selected Swing High → Displaced Break Beyond')}
          </text>
        </svg>
      </figure>
    );
  }

  if (kind === 'mss-fvg-variants') {
    return (
      <figure className="mss-figure" data-mss-figure="mss-fvg-variants">
        <div className="mss-figure-head">
          <span className="mss-head-title">
            <Crosshair size={16} aria-hidden="true" />
            <span>{t('Mechanical MSS Execution Variants (Edge vs. Midpoint)')}</span>
          </span>
        </div>
        <svg viewBox="0 0 720 180" className="mss-svg" role="img" aria-labelledby={`mss-fvg-${uid}`}>
          <title id={`mss-fvg-${uid}`}>{t('Mechanical MSS Execution Variants (Edge vs. Midpoint)')}</title>
          <rect x="10" y="10" width="700" height="160" rx="10" fill="var(--mss-paper)" stroke="var(--mss-border)" />
          <rect x="140" y="54" width="440" height="60" rx="6" fill="var(--mss-accent-soft)" stroke="var(--mss-accent)" />
          <line x1="140" y1="84" x2="580" y2="84" stroke="var(--mss-emerald)" strokeWidth="2.2" strokeDasharray="5 4" />
          <circle cx="260" cy="54" r="5" fill="var(--mss-accent)" />
          <circle cx="420" cy="84" r="5" fill="var(--mss-emerald)" />
          <text x="152" y="42" fontSize="11" fontWeight="700" fill="var(--mss-accent)">
            {t('FVG Edge Entry (Higher Fill Chance)')}
          </text>
          <text x="152" y="138" fontSize="11" fontWeight="700" fill="var(--mss-emerald)">
            {t('50% CE Midpoint (Tighter Stop · May Stay Unfilled)')}
          </text>
        </svg>
      </figure>
    );
  }

  if (kind === 'mss-sequence-sim') {
    const active = staticOnly ? 3 : simStep;
    return (
      <figure className="mss-figure" data-mss-figure="mss-sequence-sim">
        <div className="mss-figure-head">
          <span className="mss-head-title">
            <Play size={16} aria-hidden="true" />
            <span>{t('Animated Sequence: Sweep → MSS → FVG Return')}</span>
          </span>
          <span className="mss-badge"><bdi dir="ltr">{active + 1} / 4</bdi></span>
        </div>
        {!staticOnly && (
          <div className="mss-controls-row">
            <button type="button" className="mss-btn is-primary" onClick={() => setSimPlaying((p) => !p)} disabled={reduced}>
              {simPlaying ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{simPlaying ? t('Pause') : t('Auto-Play')}</span>
            </button>
            <button type="button" className="mss-btn" onClick={() => { setSimPlaying(false); setSimStep((s) => (s + 1) % 4); }}>
              {t('Next Step')}
            </button>
            <button type="button" className="mss-btn" onClick={() => { setSimPlaying(false); setSimStep(0); }}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
        <svg viewBox="0 0 720 186" className="mss-svg" role="img" aria-labelledby={`mss-seq-${uid}`}>
          <title id={`mss-seq-${uid}`}>{t('Animated Sequence: Sweep → MSS → FVG Return')}</title>
          <rect x="10" y="10" width="700" height="166" rx="10" fill="var(--mss-paper)" stroke="var(--mss-border)" />
          <line x1="48" y1="88" x2="672" y2="88" stroke="var(--mss-accent)" strokeDasharray="5 4" strokeWidth="1.6" />
          {active >= 2 && (
            <rect x="290" y="64" width="240" height="32" rx="4" fill="var(--mss-emerald-soft)" stroke="var(--mss-emerald)" strokeDasharray="3 3" />
          )}
          <path
            d={
              active === 0
                ? 'M72 104 L184 142'
                : active === 1
                  ? 'M72 104 L184 142 L346 46'
                  : active === 2
                    ? 'M72 104 L184 142 L346 46 L436 82'
                    : 'M72 104 L184 142 L346 46 L436 82 L598 30'
            }
            fill="none"
            stroke="var(--mss-accent)"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="184" cy="142" r="4.5" fill="var(--mss-crimson)" />
          {active >= 1 && <circle cx="346" cy="46" r="4.5" fill="var(--mss-emerald)" />}
          {active >= 2 && <circle cx="436" cy="82" r="4.5" fill="var(--mss-amber)" />}
          {active >= 3 && <circle cx="598" cy="30" r="4.5" fill="var(--mss-emerald)" />}
          <text x="48" y="160" fontSize="11.5" fontWeight="700" fill="var(--mss-ink)">{t(SIM_STEPS[active])}</text>
        </svg>
      </figure>
    );
  }

  if (kind === 'mss-calculator') {
    const res = evaluateMssStudy({ hadPriorSweep, displacementMultiple, closedBeyondSwing, hasCleanFvg });
    const scoreColor =
      res.status === 'Verified Mechanical MSS'
        ? 'var(--mss-emerald)'
        : res.status === 'Wick-Only Excursion'
          ? 'var(--mss-crimson)'
          : 'var(--mss-amber)';

    return (
      <figure className="mss-figure" data-mss-figure="mss-calculator">
        <div className="mss-figure-head">
          <span className="mss-head-title">
            <Calculator size={16} aria-hidden="true" />
            <span>{t('Interactive MSS Rule & Displacement Calculator')}</span>
          </span>
          <span className="mss-badge">{t(res.status)}</span>
        </div>
        {!staticOnly && (
          <div className="mss-calc-grid">
            <label className="mss-field">
              <span>{t('Prior Sweep?')}</span>
              <select value={hadPriorSweep ? 'yes' : 'no'} onChange={(e) => setHadPriorSweep(e.target.value === 'yes')}>
                <option value="yes">{t('Yes')}</option>
                <option value="no">{t('No')}</option>
              </select>
            </label>
            <label className="mss-field">
              <span>{t('Displacement Multiple')}</span>
              <input type="number" step="0.1" min={0.5} max={4} value={displacementMultiple} onChange={(e) => setDisplacementMultiple(Number(e.target.value) || 1)} />
            </label>
            <label className="mss-field">
              <span>{t('Close Beyond Swing?')}</span>
              <select value={closedBeyondSwing ? 'yes' : 'no'} onChange={(e) => setClosedBeyondSwing(e.target.value === 'yes')}>
                <option value="yes">{t('Yes')}</option>
                <option value="no">{t('No')}</option>
              </select>
            </label>
            <label className="mss-field">
              <span>{t('Clean FVG?')}</span>
              <select value={hasCleanFvg ? 'yes' : 'no'} onChange={(e) => setHasCleanFvg(e.target.value === 'yes')}>
                <option value="yes">{t('Yes')}</option>
                <option value="no">{t('No')}</option>
              </select>
            </label>
          </div>
        )}
        <svg viewBox="0 0 720 68" className="mss-svg" style={{ marginBottom: '0.65rem' }} role="img" aria-labelledby={`mss-calc-${uid}`}>
          <title id={`mss-calc-${uid}`}>{t('Interactive MSS Rule & Displacement Calculator')}</title>
          <rect x="8" y="8" width="704" height="52" rx="8" fill="var(--mss-paper)" stroke="var(--mss-border)" />
          <text x="24" y="27" fill="var(--mss-muted)" fontSize="10.5" fontWeight="600">{t('Mechanical MSS Score')}</text>
          <rect x="24" y="34" width="672" height="12" rx="4" fill="var(--mss-panel)" stroke="var(--mss-grid)" />
          <rect x="24" y="34" width={(res.score / 100) * 672} height="12" rx="4" fill={scoreColor} />
          <text x="696" y="27" textAnchor="end" fill={scoreColor} fontSize="10.5" fontWeight="700" className="mss-mono">
            {res.score}/100
          </text>
        </svg>
        <figcaption className="mss-caption">
          <bdi dir="ltr">{res.score}/100</bdi> (<bdi dir="ltr">{displacementMultiple}x</bdi>) —{' '}
          {t(
            res.status === 'Verified Mechanical MSS'
              ? 'Close + displacement confirmed; record FVG entry variant and stop assumptions before replay.'
              : res.status === 'Wick-Only Excursion'
                ? 'Wick-only crossing; separate initial crossing from a close-based MSS rule.'
                : 'Hesitant break relative to average candle; avoid forcing an MSS label without displacement.',
          )}
        </figcaption>
      </figure>
    );
  }

  if (kind === 'mss-intraday-scale') {
    return (
      <figure className="mss-figure" data-mss-figure="mss-intraday-scale">
        <div className="mss-figure-head">
          <span className="mss-head-title">
            <GitCompare size={16} aria-hidden="true" />
            <span>{t('Intraday Leg vs. Higher-Timeframe Trend')}</span>
          </span>
        </div>
        <svg viewBox="0 0 720 175" className="mss-svg" role="img" aria-labelledby={`mss-scale-${uid}`}>
          <title id={`mss-scale-${uid}`}>{t('Intraday Leg vs. Higher-Timeframe Trend')}</title>
          <rect x="10" y="10" width="700" height="155" rx="10" fill="var(--mss-paper)" stroke="var(--mss-border)" />
          <rect x="240" y="48" width="150" height="62" rx="6" fill="var(--mss-amber-soft)" stroke="var(--mss-amber)" strokeDasharray="4 3" />
          <path d="M52 134 L264 56 L364 98 L628 28" fill="none" stroke="var(--mss-emerald)" strokeWidth="3.2" />
          <text x="52" y="34" fontSize="11" fontWeight="700" fill="var(--mss-emerald)">
            {t('4H Bullish Trend Intact (5m Bearish MSS = Pullback Leg)')}
          </text>
          <text x="315" y="130" textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--mss-amber)">
            {t('5m Counter-Trend Pullback')}
          </text>
        </svg>
      </figure>
    );
  }

  if (kind === 'mss-ep6-vs-ep3') {
    return (
      <figure className="mss-figure" data-mss-figure="mss-ep6-vs-ep3">
        <div className="mss-figure-head">
          <span className="mss-head-title">
            <BookOpen size={16} aria-hidden="true" />
            <span>{t('Close Preference vs. Initial Crossing Rule')}</span>
          </span>
        </div>
        <svg viewBox="0 0 720 175" className="mss-svg" role="img" aria-labelledby={`mss-ep-${uid}`}>
          <title id={`mss-ep-${uid}`}>{t('Close Preference vs. Initial Crossing Rule')}</title>
          <rect x="10" y="10" width="340" height="155" rx="10" fill="var(--mss-paper)" stroke="var(--mss-border)" />
          <line x1="28" y1="84" x2="332" y2="84" stroke="var(--mss-accent)" strokeDasharray="5 4" />
          <line x1="180" y1="36" x2="180" y2="128" stroke="var(--mss-accent)" strokeWidth="3" />
          <rect x="164" y="44" width="32" height="72" rx="3" fill="var(--mss-accent)" />
          <text x="180" y="148" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--mss-accent)">
            {t('Close-preferred rule')}
          </text>

          <rect x="370" y="10" width="340" height="155" rx="10" fill="var(--mss-paper)" stroke="var(--mss-border)" />
          <line x1="388" y1="84" x2="692" y2="84" stroke="var(--mss-emerald)" strokeDasharray="5 4" />
          <line x1="540" y1="54" x2="540" y2="128" stroke="var(--mss-emerald)" strokeWidth="3" />
          <rect x="524" y="88" width="32" height="32" rx="3" fill="var(--mss-emerald)" />
          <text x="540" y="148" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--mss-emerald)">
            {t('Crossing-first rule')}
          </text>
        </svg>
      </figure>
    );
  }

  const passed = checked.filter(Boolean).length;
  const pct = Math.round((passed / checklistGates.length) * 100);
  return (
    <figure className="mss-figure" data-mss-figure="mss-checklist-meter">
      <div className="mss-figure-head">
        <span className="mss-head-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('Pre-Replay MSS 6-Gate Checklist')}</span>
        </span>
        <span className="mss-badge"><bdi dir="ltr">{passed} / {checklistGates.length} ({pct}%)</bdi></span>
      </div>
      <div className="mss-checklist">
        {checklistGates.map((gate, i) => (
          <label key={gate} className="mss-check-item">
            <input
              type="checkbox"
              disabled={staticOnly}
              checked={checked[i]}
              onChange={() => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)))}
            />
            <CheckCircle2 size={15} aria-hidden="true" />
            <span>{t(gate)}</span>
          </label>
        ))}
      </div>
      <div className="mss-meter-track" aria-hidden="true">
        <div className="mss-meter-fill" style={{ width: `${pct}%` }} />
      </div>
      <figcaption className="mss-caption">
        {t('Verify all six gates before logging an MSS study.')}
      </figcaption>
    </figure>
  );
}
