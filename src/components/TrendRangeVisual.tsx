import React, { useEffect, useId, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  CheckCircle2,
  CheckSquare,
  Compass,
  GitCompare,
  Layers,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateMarketPhase } from '../utils/trendRangeMath';
import { TrendRangeScene } from './TrendRangeScene';

export type TrendRangeVisualKind =
  | 'tr-comic-intro'
  | 'tr-three-states'
  | 'tr-3d-state'
  | 'tr-sequence-sim'
  | 'tr-classifier'
  | 'tr-retrace-vs-trans'
  | 'tr-blueprints'
  | 'tr-mistakes-comic'
  | 'tr-checklist-meter';

const checklistGates = [
  'Identified higher-timeframe phase (4H/Daily) before zooming in',
  'Verified 3-candle swing highs and lows objectively',
  'Checked whether price is inside a range or expanding cleanly',
  'Confirmed close beyond boundary for any labeled transition',
  'Matched playbook (continuation vs. boundary sweep) to active phase',
  'Logged protected external swing invalidation prior to replay',
];

const SIM_STEPS = [
  'Step 1: Price compresses inside fixed highs and lows.',
  'Step 2: Displacement candle closes decisively above range ceiling.',
  'Step 3: Pullback retests the broken boundary cleanly.',
  'Step 4: New Higher High confirms bullish trend phase.',
] as const;

export function TrendRangeVisual({
  kind,
  staticOnly = false,
}: {
  kind: TrendRangeVisualKind;
  staticOnly?: boolean;
}) {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [simStep, setSimStep] = useState(staticOnly ? 3 : 0);
  const [simPlaying, setSimPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);

  const [swingHighs, setSwingHighs] = useState<'rising' | 'flat' | 'falling'>('rising');
  const [swingLows, setSwingLows] = useState<'rising' | 'flat' | 'falling'>('rising');
  const [closeBeyond, setCloseBeyond] = useState(false);

  const [blueprint, setBlueprint] = useState<'nq' | 'asia'>('nq');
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

  if (kind === 'tr-3d-state') {
    return <TrendRangeScene staticOnly={staticOnly} />;
  }

  if (kind === 'tr-comic-intro') {
    return (
      <figure className="tr-figure" data-tr-figure="tr-comic-intro">
        <div className="tr-figure-head">
          <span className="tr-head-title">
            <Compass size={16} aria-hidden="true" />
            <span>{t('Phase Playbook: Matching Setup to Market State')}</span>
          </span>
          <span className="tr-badge">{t('Concept Guide')}</span>
        </div>
        <div className="tr-comic-grid">
          <div className="tr-comic-panel">
            <svg viewBox="0 0 220 92" className="tr-mini-svg" aria-hidden="true">
              <path d="M20 74 L68 50 L96 62 L148 32 L176 44 L204 18" fill="none" stroke="var(--tr-emerald)" strokeWidth="2.8" />
              <circle cx="96" cy="62" r="3.5" fill="var(--tr-emerald)" />
              <circle cx="176" cy="44" r="3.5" fill="var(--tr-emerald)" />
              <text x="110" y="84" textAnchor="middle" fill="var(--tr-emerald)" fontSize="9.5" fontWeight="700" className="tr-mono">HH / HL</text>
            </svg>
            <strong>{t('1. Trend Staircase')}</strong>
            <p>{t('HH and HL pullbacks reward continuation studies.')}</p>
          </div>
          <div className="tr-comic-panel">
            <svg viewBox="0 0 220 92" className="tr-mini-svg" aria-hidden="true">
              <rect x="24" y="22" width="172" height="46" rx="4" fill="var(--tr-amber-soft)" stroke="var(--tr-amber)" strokeDasharray="3 3" />
              <path d="M32 62 L74 28 L116 62 L158 28 L188 54" fill="none" stroke="var(--tr-amber)" strokeWidth="2.6" />
              <text x="110" y="84" textAnchor="middle" fill="var(--tr-amber)" fontSize="9.5" fontWeight="700" className="tr-mono">EQH / EQL</text>
            </svg>
            <strong>{t('2. Sideways Box')}</strong>
            <p>{t('Contained highs and lows reward boundary sweep studies.')}</p>
          </div>
          <div className="tr-comic-panel">
            <svg viewBox="0 0 220 92" className="tr-mini-svg" aria-hidden="true">
              <line x1="20" y1="50" x2="200" y2="50" stroke="var(--tr-amber)" strokeDasharray="4 3" strokeWidth="1.6" />
              <path d="M26 70 L66 52 L98 68 L138 24 L164 46 L200 16" fill="none" stroke="var(--tr-accent)" strokeWidth="2.8" />
              <circle cx="138" cy="24" r="3.5" fill="var(--tr-accent)" />
              <text x="110" y="84" textAnchor="middle" fill="var(--tr-accent)" fontSize="9.5" fontWeight="700">{t('Close Beyond Box')}</text>
            </svg>
            <strong>{t('3. Boundary Break')}</strong>
            <p>{t('A decisive close beyond the box marks a transition.')}</p>
          </div>
        </div>
      </figure>
    );
  }

  if (kind === 'tr-three-states') {
    return (
      <figure className="tr-figure" data-tr-figure="tr-three-states">
        <div className="tr-figure-head">
          <span className="tr-head-title">
            <Layers size={16} aria-hidden="true" />
            <span>{t('Three Core Structural States')}</span>
          </span>
        </div>
        <svg viewBox="0 0 720 190" className="tr-svg" role="img" aria-labelledby={`tr-states-${uid}`}>
          <title id={`tr-states-${uid}`}>{t('Three Core Structural States')}</title>
          {/* Bullish */}
          <rect x="10" y="10" width="224" height="170" rx="10" fill="var(--tr-paper)" stroke="var(--tr-border)" />
          <rect x="10" y="10" width="224" height="30" rx="10" fill="var(--tr-emerald-soft)" />
          <text x="122" y="30" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--tr-emerald)" className="tr-mono">
            {t('Bullish (HH/HL)')}
          </text>
          <path d="M32 146 L76 108 L104 126 L152 78 L180 96 L214 54" fill="none" stroke="var(--tr-emerald)" strokeWidth="2.8" />
          <circle cx="104" cy="126" r="4" fill="var(--tr-emerald)" />
          <circle cx="180" cy="96" r="4" fill="var(--tr-emerald)" />

          {/* Bearish */}
          <rect x="248" y="10" width="224" height="170" rx="10" fill="var(--tr-paper)" stroke="var(--tr-border)" />
          <rect x="248" y="10" width="224" height="30" rx="10" fill="var(--tr-crimson-soft)" />
          <text x="360" y="30" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--tr-crimson)" className="tr-mono">
            {t('Bearish (LH/LL)')}
          </text>
          <path d="M270 58 L314 98 L342 80 L390 128 L418 110 L452 150" fill="none" stroke="var(--tr-crimson)" strokeWidth="2.8" />
          <circle cx="342" cy="80" r="4" fill="var(--tr-crimson)" />
          <circle cx="418" cy="110" r="4" fill="var(--tr-crimson)" />

          {/* Range */}
          <rect x="486" y="10" width="224" height="170" rx="10" fill="var(--tr-paper)" stroke="var(--tr-border)" />
          <rect x="486" y="10" width="224" height="30" rx="10" fill="var(--tr-amber-soft)" />
          <text x="598" y="30" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--tr-amber)" className="tr-mono">
            {t('Range (EQH/EQL)')}
          </text>
          <rect x="506" y="64" width="184" height="82" rx="4" fill="var(--tr-amber-soft)" opacity="0.35" stroke="var(--tr-amber)" strokeDasharray="4 3" />
          <path d="M514 134 L554 76 L598 134 L642 76 L682 134" fill="none" stroke="var(--tr-amber)" strokeWidth="2.8" />
        </svg>
      </figure>
    );
  }

  if (kind === 'tr-sequence-sim') {
    const active = staticOnly ? 3 : simStep;
    return (
      <figure className="tr-figure" data-tr-figure="tr-sequence-sim">
        <div className="tr-figure-head">
          <span className="tr-head-title">
            <Play size={16} aria-hidden="true" />
            <span>{t('Animated Sequence: Range → Transition → New Trend')}</span>
          </span>
          <span className="tr-badge"><bdi dir="ltr">{active + 1} / 4</bdi></span>
        </div>
        {!staticOnly && (
          <div className="tr-controls-row">
            <button type="button" className="tr-btn is-primary" onClick={() => setSimPlaying((p) => !p)} disabled={reduced}>
              {simPlaying ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{simPlaying ? t('Pause') : t('Auto-Play')}</span>
            </button>
            <button type="button" className="tr-btn" onClick={() => { setSimPlaying(false); setSimStep((s) => (s + 1) % 4); }}>
              {t('Next Step')}
            </button>
            <button type="button" className="tr-btn" onClick={() => { setSimPlaying(false); setSimStep(0); }}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
        <svg viewBox="0 0 720 190" className="tr-svg" role="img" aria-labelledby={`tr-seq-${uid}`}>
          <title id={`tr-seq-${uid}`}>{t('Animated Sequence: Range → Transition → New Trend')}</title>
          <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--tr-paper)" stroke="var(--tr-border)" />
          <rect x="44" y="84" width="276" height="50" rx="4" fill="var(--tr-amber-soft)" opacity="0.4" />
          <line x1="44" y1="84" x2="672" y2="84" stroke="var(--tr-amber)" strokeWidth="2" strokeDasharray="5 4" />
          <path
            d={
              active === 0
                ? 'M64 128 L138 86 L212 126 L290 88'
                : active === 1
                  ? 'M64 128 L138 86 L212 126 L290 88 L402 48'
                  : active === 2
                    ? 'M64 128 L138 86 L212 126 L290 88 L402 48 L474 80'
                    : 'M64 128 L138 86 L212 126 L290 88 L402 48 L474 80 L618 30'
            }
            fill="none"
            stroke="var(--tr-accent)"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {active >= 1 && <circle cx="402" cy="48" r="5" fill="var(--tr-emerald)" />}
          {active >= 2 && <circle cx="474" cy="80" r="5" fill="var(--tr-amber)" />}
          {active >= 3 && <circle cx="618" cy="30" r="5" fill="var(--tr-emerald)" />}
          <text x="44" y="164" fontSize="11.5" fontWeight="700" fill="var(--tr-ink)">{t(SIM_STEPS[active])}</text>
        </svg>
      </figure>
    );
  }

  if (kind === 'tr-classifier') {
    const res = evaluateMarketPhase({ swingHighs, swingLows, closeBeyondBoundary: closeBeyond });
    const phaseColor =
      res.phase === 'Bullish Trend'
        ? 'var(--tr-emerald)'
        : res.phase === 'Bearish Trend'
          ? 'var(--tr-crimson)'
          : res.phase === 'Transition Phase'
            ? 'var(--tr-accent)'
            : 'var(--tr-amber)';
    return (
      <figure className="tr-figure" data-tr-figure="tr-classifier">
        <div className="tr-figure-head">
          <span className="tr-head-title">
            <Calculator size={16} aria-hidden="true" />
            <span>{t('Interactive Market-Phase Classifier')}</span>
          </span>
          <span className="tr-badge">{t(res.phase)}</span>
        </div>
        {!staticOnly && (
          <div className="tr-calc-grid">
            <label className="tr-field">
              <span>{t('Swing Highs')}</span>
              <select value={swingHighs} onChange={(e) => setSwingHighs(e.target.value as 'rising' | 'flat' | 'falling')}>
                <option value="rising">{t('Rising')}</option>
                <option value="flat">{t('Flat')}</option>
                <option value="falling">{t('Falling')}</option>
              </select>
            </label>
            <label className="tr-field">
              <span>{t('Swing Lows')}</span>
              <select value={swingLows} onChange={(e) => setSwingLows(e.target.value as 'rising' | 'flat' | 'falling')}>
                <option value="rising">{t('Rising')}</option>
                <option value="flat">{t('Flat')}</option>
                <option value="falling">{t('Falling')}</option>
              </select>
            </label>
            <label className="tr-field">
              <span>{t('Boundary Close?')}</span>
              <select value={closeBeyond ? 'yes' : 'no'} onChange={(e) => setCloseBeyond(e.target.value === 'yes')}>
                <option value="no">{t('No — Inside Range')}</option>
                <option value="yes">{t('Yes — Closed Beyond')}</option>
              </select>
            </label>
          </div>
        )}
        <svg viewBox="0 0 720 88" className="tr-svg" style={{ marginBottom: '0.65rem' }} role="img" aria-labelledby={`tr-cls-${uid}`}>
          <title id={`tr-cls-${uid}`}>{t('Interactive Market-Phase Classifier')}</title>
          <rect x="8" y="8" width="704" height="72" rx="8" fill="var(--tr-paper)" stroke="var(--tr-border)" />
          <path
            d={
              res.phase === 'Bullish Trend'
                ? 'M32 64 L96 42 L134 52 L206 24 L244 36 L310 18'
                : res.phase === 'Bearish Trend'
                  ? 'M32 20 L96 44 L134 32 L206 58 L244 46 L310 66'
                  : res.phase === 'Transition Phase'
                    ? 'M32 58 L90 42 L144 58 L206 24 L250 40 L310 18'
                    : 'M32 58 L90 28 L148 58 L206 28 L264 58 L310 38'
            }
            fill="none"
            stroke={phaseColor}
            strokeWidth="2.8"
          />
          <text x="692" y="48" textAnchor="end" fill={phaseColor} fontSize="13" fontWeight="700">
            {t(res.phase)}
          </text>
        </svg>
        <figcaption className="tr-caption">{t(res.expectation)}</figcaption>
      </figure>
    );
  }

  if (kind === 'tr-retrace-vs-trans') {
    return (
      <figure className="tr-figure" data-tr-figure="tr-retrace-vs-trans">
        <div className="tr-figure-head">
          <span className="tr-head-title">
            <GitCompare size={16} aria-hidden="true" />
            <span>{t('Retracement vs. Transition Comparison')}</span>
          </span>
        </div>
        <svg viewBox="0 0 720 190" className="tr-svg" role="img" aria-labelledby={`tr-rvt-${uid}`}>
          <title id={`tr-rvt-${uid}`}>{t('Retracement vs. Transition Comparison')}</title>
          {/* Left: Retracement */}
          <rect x="10" y="10" width="340" height="170" rx="10" fill="var(--tr-paper)" stroke="var(--tr-border)" />
          <rect x="10" y="10" width="340" height="30" rx="10" fill="var(--tr-emerald-soft)" />
          <text x="180" y="30" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--tr-emerald)">
            {t('Protected HL Intact (Retracement)')}
          </text>
          <line x1="28" y1="138" x2="332" y2="138" stroke="var(--tr-emerald)" strokeWidth="2" strokeDasharray="5 4" />
          <path d="M48 138 L124 62 L194 114 L296 52" fill="none" stroke="var(--tr-emerald)" strokeWidth="2.8" />
          <circle cx="194" cy="114" r="4.5" fill="var(--tr-emerald)" />
          <text x="180" y="164" textAnchor="middle" fontSize="10.5" fill="var(--tr-muted)">{t('Holds Above Protected HL')}</text>

          {/* Right: Transition */}
          <rect x="370" y="10" width="340" height="170" rx="10" fill="var(--tr-paper)" stroke="var(--tr-border)" />
          <rect x="370" y="10" width="340" height="30" rx="10" fill="var(--tr-crimson-soft)" />
          <text x="540" y="30" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--tr-crimson)">
            {t('Closed Below HL (Transition)')}
          </text>
          <line x1="388" y1="120" x2="692" y2="120" stroke="var(--tr-crimson)" strokeWidth="2" strokeDasharray="5 4" />
          <path d="M408 120 L484 56 L576 150 L664 134" fill="none" stroke="var(--tr-crimson)" strokeWidth="2.8" />
          <circle cx="576" cy="150" r="4.5" fill="var(--tr-crimson)" />
          <text x="540" y="168" textAnchor="middle" fontSize="10.5" fill="var(--tr-crimson)" fontWeight="600">{t('Close Below Protected Low')}</text>
        </svg>
      </figure>
    );
  }

  if (kind === 'tr-blueprints') {
    return (
      <figure className="tr-figure" data-tr-figure="tr-blueprints">
        <div className="tr-figure-head">
          <span className="tr-head-title">
            <BookOpen size={16} aria-hidden="true" />
            <span>{t('Worked Blueprints: NQ Trend vs. Asia Range')}</span>
          </span>
        </div>
        {!staticOnly && (
          <div className="tr-controls-row">
            <button type="button" className={`tr-btn ${blueprint === 'nq' ? 'is-active' : ''}`} onClick={() => setBlueprint('nq')}>
              {t('NQ Trend')}
            </button>
            <button type="button" className={`tr-btn ${blueprint === 'asia' ? 'is-active' : ''}`} onClick={() => setBlueprint('asia')}>
              {t('Asia Range')}
            </button>
          </div>
        )}
        <svg viewBox="0 0 720 176" className="tr-svg" role="img" aria-labelledby={`tr-bp-${uid}`}>
          <title id={`tr-bp-${uid}`}>{t('Worked Blueprints: NQ Trend vs. Asia Range')}</title>
          <rect x="10" y="10" width="700" height="156" rx="10" fill="var(--tr-paper)" stroke="var(--tr-border)" />
          {blueprint === 'nq' ? (
            <>
              <polygon points="48,142 664,26 664,66 48,158" fill="var(--tr-emerald-soft)" opacity="0.4" />
              <path d="M68 142 L180 94 L250 112 L370 64 L440 84 L596 32" fill="none" stroke="var(--tr-emerald)" strokeWidth="3" />
              <text x="48" y="34" fontSize="11" fontWeight="700" fill="var(--tr-emerald)">{t('NQ NY AM Expansion (HH / HL)')}</text>
            </>
          ) : (
            <>
              <rect x="48" y="54" width="616" height="66" rx="5" fill="var(--tr-amber-soft)" opacity="0.4" stroke="var(--tr-amber)" strokeDasharray="4 4" />
              <path d="M68 118 L162 56 L262 118 L362 56 L462 118 L586 56" fill="none" stroke="var(--tr-amber)" strokeWidth="3" />
              <text x="48" y="34" fontSize="11" fontWeight="700" fill="var(--tr-amber)">
                {t('Asian Session Range Box')} (<tspan style={{ direction: 'ltr', unicodeBidi: 'isolate' }}>20:00–00:00 NY</tspan>)
              </text>
            </>
          )}
        </svg>
      </figure>
    );
  }

  if (kind === 'tr-mistakes-comic') {
    return (
      <figure className="tr-figure" data-tr-figure="tr-mistakes-comic">
        <div className="tr-figure-head">
          <span className="tr-head-title">
            <AlertTriangle size={16} aria-hidden="true" />
            <span>{t('Common Mistakes Reading Market Phases')}</span>
          </span>
        </div>
        <div className="tr-comic-grid">
          <div className="tr-comic-panel">
            <svg viewBox="0 0 220 92" className="tr-mini-svg" aria-hidden="true">
              <rect x="20" y="20" width="180" height="52" rx="4" fill="var(--tr-amber-soft)" stroke="var(--tr-amber)" strokeDasharray="3 3" />
              <line x1="20" y1="46" x2="200" y2="46" stroke="var(--tr-crimson)" strokeDasharray="3 3" />
              <circle cx="110" cy="46" r="5" fill="var(--tr-crimson)" />
              <text x="110" y="84" textAnchor="middle" fill="var(--tr-crimson)" fontSize="9.5">{t('Equilibrium Chop Zone')}</text>
            </svg>
            <strong>{t('Mistake 1: Mid-Range Chasing')}</strong>
            <p>{t('Entering trend setups inside the middle of a tight box invites chop.')}</p>
          </div>
          <div className="tr-comic-panel">
            <svg viewBox="0 0 220 92" className="tr-mini-svg" aria-hidden="true">
              <line x1="20" y1="54" x2="200" y2="54" stroke="var(--tr-emerald)" strokeDasharray="4 3" />
              <line x1="110" y1="22" x2="110" y2="74" stroke="var(--tr-crimson)" strokeWidth="2.5" />
              <rect x="98" y="26" width="24" height="24" rx="2" fill="var(--tr-emerald)" />
              <text x="110" y="84" textAnchor="middle" fill="var(--tr-crimson)" fontSize="9.5">{t('Wick Sweep ≠ Close Break')}</text>
            </svg>
            <strong>{t('Mistake 2: Early Reversal Call')}</strong>
            <p>{t('Wait for a candle close beyond the protected swing before calling a transition.')}</p>
          </div>
          <div className="tr-comic-panel">
            <svg viewBox="0 0 220 92" className="tr-mini-svg" aria-hidden="true">
              <rect x="20" y="18" width="180" height="54" rx="4" fill="var(--tr-panel)" stroke="var(--tr-slate)" />
              <path d="M36 58 L76 30 L116 58 L156 30 L188 50" fill="none" stroke="var(--tr-amber)" strokeWidth="2.4" />
              <text x="110" y="84" textAnchor="middle" fill="var(--tr-muted)" fontSize="9.5">{t('Check 4H Context First')}</text>
            </svg>
            <strong>{t('Mistake 3: Single-Timeframe Tunnel')}</strong>
            <p>{t('Always check whether the 4H chart is trending or ranging first.')}</p>
          </div>
        </div>
      </figure>
    );
  }

  const passed = checked.filter(Boolean).length;
  const pct = Math.round((passed / checklistGates.length) * 100);
  return (
    <figure className="tr-figure" data-tr-figure="tr-checklist-meter">
      <div className="tr-figure-head">
        <span className="tr-head-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('Pre-Replay Phase Classification 6-Gate Checklist')}</span>
        </span>
        <span className="tr-badge"><bdi dir="ltr">{passed} / {checklistGates.length} ({pct}%)</bdi></span>
      </div>
      <div className="tr-checklist">
        {checklistGates.map((gate, i) => (
          <label key={gate} className="tr-check-item">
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
      <div className="tr-meter-track" aria-hidden="true">
        <div className="tr-meter-fill" style={{ width: `${pct}%` }} />
      </div>
      <figcaption className="tr-caption">
        {t('Confirm all 6 structural phase gates before selecting a setup.')}
      </figcaption>
    </figure>
  );
}
