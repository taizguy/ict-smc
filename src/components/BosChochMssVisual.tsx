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
import { classifyStructuralBreak } from '../utils/bosChochMssMath';
import { BosChochMssScene } from './BosChochMssScene';

export type BosChochMssVisualKind =
  | 'bcm-comic-intro'
  | 'bcm-geometry'
  | 'bcm-3d-compare'
  | 'bcm-sequence-sim'
  | 'bcm-classifier'
  | 'bcm-mtf-align'
  | 'bcm-blueprints'
  | 'bcm-mistakes-comic'
  | 'bcm-checklist-meter';

const checklistGates = [
  'Identified active trend direction prior to the break candle',
  'Labeled whether the break is with-trend (BOS) or counter-trend',
  'Verified candle-body close beyond the pre-marked swing',
  'Checked prior BSL/SSL sweep and displacement for MSS calls',
  'Noted timeframe scale (5m vs. 1H vs. 4H) beside the label',
  'Recorded follow-through or reclaim failure without hindsight',
];

const SIM_STEPS = [
  'Step 1: Bullish trend prints a clean BOS continuation.',
  'Step 2: Price tags overhead BSL and stalls.',
  'Step 3: First counter-trend break flashes CHoCH warning.',
  'Step 4: Energetic displacement confirms full MSS.',
] as const;

export function BosChochMssVisual({
  kind,
  staticOnly = false,
}: {
  kind: BosChochMssVisualKind;
  staticOnly?: boolean;
}) {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [simStep, setSimStep] = useState(staticOnly ? 3 : 0);
  const [simPlaying, setSimPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);

  const [direction, setDirection] = useState<'with-trend' | 'counter-trend'>('counter-trend');
  const [priorSweep, setPriorSweep] = useState(true);
  const [displacement, setDisplacement] = useState(true);
  const [closedBeyond, setClosedBeyond] = useState(true);

  const [blueprint, setBlueprint] = useState<'nq' | 'ny'>('nq');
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

  if (kind === 'bcm-3d-compare') {
    return <BosChochMssScene staticOnly={staticOnly} />;
  }

  if (kind === 'bcm-comic-intro') {
    return (
      <figure className="bcm-figure" data-bcm-figure="bcm-comic-intro">
        <div className="bcm-figure-head">
          <span className="bcm-head-title">
            <Compass size={16} aria-hidden="true" />
            <span>{t('Stick-Figure Story: Three Breaks, Three Meanings')}</span>
          </span>
          <span className="bcm-badge">{t('Concept Comic')}</span>
        </div>
        <div className="bcm-comic-grid">
          <div className="bcm-comic-panel">
            <svg viewBox="0 0 220 92" className="bcm-mini-svg" aria-hidden="true">
              <line x1="20" y1="42" x2="200" y2="42" stroke="var(--bcm-emerald)" strokeDasharray="4 3" />
              <path d="M24 72 L76 42 L114 60 L180 18" fill="none" stroke="var(--bcm-emerald)" strokeWidth="2.8" />
              <text x="110" y="84" textAnchor="middle" fill="var(--bcm-emerald)" fontSize="9.5" fontWeight="700" className="bcm-mono">BOS</text>
            </svg>
            <strong>{t('1. BOS (Continuation)')}</strong>
            <p>{t('Breaks with the existing trend to confirm ongoing momentum.')}</p>
          </div>
          <div className="bcm-comic-panel">
            <svg viewBox="0 0 220 92" className="bcm-mini-svg" aria-hidden="true">
              <line x1="20" y1="54" x2="200" y2="54" stroke="var(--bcm-amber)" strokeDasharray="4 3" />
              <path d="M24 70 L78 24 L118 54 L152 38 L192 74" fill="none" stroke="var(--bcm-amber)" strokeWidth="2.8" />
              <text x="110" y="84" textAnchor="middle" fill="var(--bcm-amber)" fontSize="9.5" fontWeight="700" className="bcm-mono">CHoCH</text>
            </svg>
            <strong>{t('2. CHoCH (First Warning)')}</strong>
            <p>{t('First counter-trend break signaling caution on the current leg.')}</p>
          </div>
          <div className="bcm-comic-panel">
            <svg viewBox="0 0 220 92" className="bcm-mini-svg" aria-hidden="true">
              <line x1="20" y1="50" x2="200" y2="50" stroke="var(--bcm-accent)" strokeDasharray="4 3" />
              <path d="M24 62 L76 32 L114 50 L148 16 L192 76" fill="none" stroke="var(--bcm-accent)" strokeWidth="2.8" />
              <circle cx="148" cy="16" r="4" fill="var(--bcm-crimson)" />
              <text x="110" y="84" textAnchor="middle" fill="var(--bcm-accent)" fontSize="9.5" fontWeight="700" className="bcm-mono">MSS</text>
            </svg>
            <strong>{t('3. MSS (Shift + Context)')}</strong>
            <p>{t('Counter-trend break paired with prior sweep and displacement.')}</p>
          </div>
        </div>
      </figure>
    );
  }

  if (kind === 'bcm-geometry') {
    return (
      <figure className="bcm-figure" data-bcm-figure="bcm-geometry">
        <div className="bcm-figure-head">
          <span className="bcm-head-title">
            <Layers size={16} aria-hidden="true" />
            <span>{t('Side-by-Side Geometry: BOS vs. CHoCH vs. MSS')}</span>
          </span>
        </div>
        <svg viewBox="0 0 720 190" className="bcm-svg" role="img" aria-labelledby={`bcm-geo-${uid}`}>
          <title id={`bcm-geo-${uid}`}>{t('Side-by-Side Geometry: BOS vs. CHoCH vs. MSS')}</title>
          {/* BOS */}
          <rect x="10" y="10" width="224" height="170" rx="10" fill="var(--bcm-paper)" stroke="var(--bcm-border)" />
          <rect x="10" y="10" width="224" height="30" rx="10" fill="var(--bcm-emerald-soft)" />
          <text x="122" y="30" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--bcm-emerald)">
            {t('BOS (With Trend)')}
          </text>
          <line x1="28" y1="86" x2="216" y2="86" stroke="var(--bcm-emerald)" strokeDasharray="4 3" />
          <path d="M36 146 L94 86 L132 112 L198 54" fill="none" stroke="var(--bcm-emerald)" strokeWidth="2.8" />

          {/* CHoCH */}
          <rect x="248" y="10" width="224" height="170" rx="10" fill="var(--bcm-paper)" stroke="var(--bcm-border)" />
          <rect x="248" y="10" width="224" height="30" rx="10" fill="var(--bcm-amber-soft)" />
          <text x="360" y="30" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--bcm-amber)">
            {t('CHoCH (Warning)')}
          </text>
          <line x1="266" y1="108" x2="454" y2="108" stroke="var(--bcm-amber)" strokeDasharray="4 3" />
          <path d="M274 134 L334 58 L374 108 L442 146" fill="none" stroke="var(--bcm-amber)" strokeWidth="2.8" />

          {/* MSS */}
          <rect x="486" y="10" width="224" height="170" rx="10" fill="var(--bcm-paper)" stroke="var(--bcm-border)" />
          <rect x="486" y="10" width="224" height="30" rx="10" fill="var(--bcm-accent-soft)" />
          <text x="598" y="30" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--bcm-accent)">
            {t('MSS (Sweep+Displace)')}
          </text>
          <line x1="504" y1="106" x2="692" y2="106" stroke="var(--bcm-accent)" strokeDasharray="4 3" />
          <path d="M512 126 L568 50 L608 106 L632 42 L682 152" fill="none" stroke="var(--bcm-accent)" strokeWidth="2.8" />
          <circle cx="632" cy="42" r="4.5" fill="var(--bcm-crimson)" />
        </svg>
      </figure>
    );
  }

  if (kind === 'bcm-sequence-sim') {
    const active = staticOnly ? 3 : simStep;
    return (
      <figure className="bcm-figure" data-bcm-figure="bcm-sequence-sim">
        <div className="bcm-figure-head">
          <span className="bcm-head-title">
            <Play size={16} aria-hidden="true" />
            <span>{t('Animated Sequence: BOS → CHoCH → MSS')}</span>
          </span>
          <span className="bcm-badge"><bdi dir="ltr">{active + 1} / 4</bdi></span>
        </div>
        {!staticOnly && (
          <div className="bcm-controls-row">
            <button type="button" className="bcm-btn is-primary" onClick={() => setSimPlaying((p) => !p)} disabled={reduced}>
              {simPlaying ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{simPlaying ? t('Pause') : t('Auto-Play')}</span>
            </button>
            <button type="button" className="bcm-btn" onClick={() => { setSimPlaying(false); setSimStep((s) => (s + 1) % 4); }}>
              {t('Next Step')}
            </button>
            <button type="button" className="bcm-btn" onClick={() => { setSimPlaying(false); setSimStep(0); }}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
        <svg viewBox="0 0 720 186" className="bcm-svg" role="img" aria-labelledby={`bcm-seq-${uid}`}>
          <title id={`bcm-seq-${uid}`}>{t('Animated Sequence: BOS → CHoCH → MSS')}</title>
          <rect x="10" y="10" width="700" height="166" rx="10" fill="var(--bcm-paper)" stroke="var(--bcm-border)" />
          <line x1="48" y1="96" x2="672" y2="96" stroke="var(--bcm-amber)" strokeDasharray="5 4" strokeWidth="1.5" />
          <path
            d={
              active === 0
                ? 'M68 132 L178 72 L248 96 L352 44'
                : active === 1
                  ? 'M68 132 L178 72 L248 96 L352 44 L434 32'
                  : active === 2
                    ? 'M68 132 L178 72 L248 96 L352 44 L434 32 L512 108'
                    : 'M68 132 L178 72 L248 96 L352 44 L434 32 L512 108 L632 142'
            }
            fill="none"
            stroke="var(--bcm-accent)"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {active >= 1 && <circle cx="434" cy="32" r="4.5" fill="var(--bcm-crimson)" />}
          {active >= 2 && <circle cx="512" cy="108" r="4.5" fill="var(--bcm-amber)" />}
          {active >= 3 && <circle cx="632" cy="142" r="4.5" fill="var(--bcm-accent)" />}
          <text x="48" y="160" fontSize="11.5" fontWeight="700" fill="var(--bcm-ink)">{t(SIM_STEPS[active])}</text>
        </svg>
      </figure>
    );
  }

  if (kind === 'bcm-classifier') {
    const res = classifyStructuralBreak({ direction, priorSweep, displacement, closedBeyond });
    const col =
      res.label === 'Break of Structure (BOS)'
        ? 'var(--bcm-emerald)'
        : res.label === 'Market Structure Shift (MSS)'
          ? 'var(--bcm-accent)'
          : res.label === 'Change of Character (CHoCH)'
            ? 'var(--bcm-amber)'
            : 'var(--bcm-crimson)';

    return (
      <figure className="bcm-figure" data-bcm-figure="bcm-classifier">
        <div className="bcm-figure-head">
          <span className="bcm-head-title">
            <Calculator size={16} aria-hidden="true" />
            <span>{t('Interactive Break Classifier (BOS vs. CHoCH vs. MSS)')}</span>
          </span>
          <span className="bcm-badge">{t(res.label)}</span>
        </div>
        {!staticOnly && (
          <div className="bcm-calc-grid">
            <label className="bcm-field">
              <span>{t('Break Direction')}</span>
              <select value={direction} onChange={(e) => setDirection(e.target.value as 'with-trend' | 'counter-trend')}>
                <option value="with-trend">{t('With-Trend')}</option>
                <option value="counter-trend">{t('Counter-Trend')}</option>
              </select>
            </label>
            <label className="bcm-field">
              <span>{t('Prior Liquidity Sweep?')}</span>
              <select value={priorSweep ? 'yes' : 'no'} onChange={(e) => setPriorSweep(e.target.value === 'yes')}>
                <option value="yes">{t('Yes')}</option>
                <option value="no">{t('No')}</option>
              </select>
            </label>
            <label className="bcm-field">
              <span>{t('Displacement?')}</span>
              <select value={displacement ? 'yes' : 'no'} onChange={(e) => setDisplacement(e.target.value === 'yes')}>
                <option value="yes">{t('Yes')}</option>
                <option value="no">{t('No')}</option>
              </select>
            </label>
            <label className="bcm-field">
              <span>{t('Candle Close Beyond?')}</span>
              <select value={closedBeyond ? 'yes' : 'no'} onChange={(e) => setClosedBeyond(e.target.value === 'yes')}>
                <option value="yes">{t('Yes')}</option>
                <option value="no">{t('No')}</option>
              </select>
            </label>
          </div>
        )}
        <svg viewBox="0 0 720 84" className="bcm-svg" style={{ marginBottom: '0.65rem' }} role="img" aria-labelledby={`bcm-cls-${uid}`}>
          <title id={`bcm-cls-${uid}`}>{t('Interactive Break Classifier (BOS vs. CHoCH vs. MSS)')}</title>
          <rect x="8" y="8" width="704" height="68" rx="8" fill="var(--bcm-paper)" stroke="var(--bcm-border)" />
          <line x1="28" y1="42" x2="290" y2="42" stroke={col} strokeDasharray="4 3" />
          <path
            d={
              res.label === 'Break of Structure (BOS)'
                ? 'M32 62 L94 42 L134 52 L220 18'
                : res.label === 'Unconfirmed Wick Test'
                  ? 'M32 62 L94 42 L134 52 L190 24 L220 48'
                  : 'M32 30 L94 58 L134 42 L220 68'
            }
            fill="none"
            stroke={col}
            strokeWidth="2.8"
          />
          <text x="692" y="46" textAnchor="end" fill={col} fontSize="12.5" fontWeight="700">
            {t(res.label)}
          </text>
        </svg>
        <figcaption className="bcm-caption">{t(res.role)}</figcaption>
      </figure>
    );
  }

  if (kind === 'bcm-mtf-align') {
    return (
      <figure className="bcm-figure" data-bcm-figure="bcm-mtf-align">
        <div className="bcm-figure-head">
          <span className="bcm-head-title">
            <GitCompare size={16} aria-hidden="true" />
            <span>{t('5m CHoCH Inside 4H BOS Alignment')}</span>
          </span>
        </div>
        <svg viewBox="0 0 720 175" className="bcm-svg" role="img" aria-labelledby={`bcm-mtf-${uid}`}>
          <title id={`bcm-mtf-${uid}`}>{t('5m CHoCH Inside 4H BOS Alignment')}</title>
          <rect x="10" y="10" width="700" height="155" rx="10" fill="var(--bcm-paper)" stroke="var(--bcm-border)" />
          <rect x="242" y="46" width="146" height="62" rx="6" fill="var(--bcm-amber-soft)" stroke="var(--bcm-amber)" strokeDasharray="4 3" />
          <path d="M52 134 L256 56 L362 96 L628 28" fill="none" stroke="var(--bcm-emerald)" strokeWidth="3.2" />
          <text x="52" y="34" fontSize="11" fontWeight="700" fill="var(--bcm-emerald)">
            {t('4H Bullish BOS Sequence (5m CHoCH = Local Pullback)')}
          </text>
          <text x="315" y="128" textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--bcm-amber)">
            {t('5m Counter-Trend Warning')}
          </text>
        </svg>
      </figure>
    );
  }

  if (kind === 'bcm-blueprints') {
    return (
      <figure className="bcm-figure" data-bcm-figure="bcm-blueprints">
        <div className="bcm-figure-head">
          <span className="bcm-head-title">
            <BookOpen size={16} aria-hidden="true" />
            <span>{t('Worked Blueprints: NQ BOS vs. NY AM MSS')}</span>
          </span>
        </div>
        {!staticOnly && (
          <div className="bcm-controls-row">
            <button type="button" className={`bcm-btn ${blueprint === 'nq' ? 'is-active' : ''}`} onClick={() => setBlueprint('nq')}>
              {t('NQ Bullish BOS')}
            </button>
            <button type="button" className={`bcm-btn ${blueprint === 'ny' ? 'is-active' : ''}`} onClick={() => setBlueprint('ny')}>
              {t('NY AM Bearish MSS')}
            </button>
          </div>
        )}
        <svg viewBox="0 0 720 176" className="bcm-svg" role="img" aria-labelledby={`bcm-bp-${uid}`}>
          <title id={`bcm-bp-${uid}`}>{t('Worked Blueprints: NQ BOS vs. NY AM MSS')}</title>
          <rect x="10" y="10" width="700" height="156" rx="10" fill="var(--bcm-paper)" stroke="var(--bcm-border)" />
          {blueprint === 'nq' ? (
            <>
              <line x1="48" y1="78" x2="672" y2="78" stroke="var(--bcm-emerald)" strokeDasharray="5 4" />
              <path d="M72 132 L190 78 L260 100 L412 46 L602 28" fill="none" stroke="var(--bcm-emerald)" strokeWidth="3" />
              <text x="52" y="34" fontSize="11" fontWeight="700" fill="var(--bcm-emerald)">{t('NQ Bullish BOS Continuation')}</text>
            </>
          ) : (
            <>
              <line x1="48" y1="88" x2="672" y2="88" stroke="var(--bcm-accent)" strokeDasharray="5 4" />
              <path d="M72 100 L214 34 L344 128 L476 76 L618 144" fill="none" stroke="var(--bcm-accent)" strokeWidth="3" />
              <circle cx="214" cy="34" r="5" fill="var(--bcm-crimson)" />
              <text x="676" y="34" textAnchor="end" fontSize="11" fontWeight="700" fill="var(--bcm-accent)">{t('NY AM Bearish MSS After BSL Sweep')}</text>
            </>
          )}
        </svg>
      </figure>
    );
  }

  if (kind === 'bcm-mistakes-comic') {
    return (
      <figure className="bcm-figure" data-bcm-figure="bcm-mistakes-comic">
        <div className="bcm-figure-head">
          <span className="bcm-head-title">
            <AlertTriangle size={16} aria-hidden="true" />
            <span>{t('Common Mistakes Labeling Breaks')}</span>
          </span>
        </div>
        <div className="bcm-comic-grid">
          <div className="bcm-comic-panel">
            <svg viewBox="0 0 220 92" className="bcm-mini-svg" aria-hidden="true">
              <text x="110" y="46" textAnchor="middle" fill="var(--bcm-accent)" fontSize="12.5" fontWeight="700" className="bcm-mono">BOS  ⇄  CHoCH</text>
              <text x="110" y="78" textAnchor="middle" fill="var(--bcm-crimson)" fontSize="9">{t('Different Trend Directions')}</text>
            </svg>
            <strong>{t('Mistake 1: Swapping Acronyms')}</strong>
            <p>{t('Keep BOS strictly with-trend and CHoCH/MSS strictly counter-trend.')}</p>
          </div>
          <div className="bcm-comic-panel">
            <svg viewBox="0 0 220 92" className="bcm-mini-svg" aria-hidden="true">
              <line x1="20" y1="48" x2="200" y2="48" stroke="var(--bcm-accent)" strokeDasharray="4 3" />
              <line x1="110" y1="20" x2="110" y2="74" stroke="var(--bcm-crimson)" strokeWidth="2.5" />
              <rect x="98" y="52" width="24" height="16" rx="2" fill="var(--bcm-crimson)" />
              <text x="110" y="84" textAnchor="middle" fill="var(--bcm-crimson)" fontSize="9">{t('Wick Only ≠ Close Break')}</text>
            </svg>
            <strong>{t('Mistake 2: Wick-Only BOS')}</strong>
            <p>{t('A wick poke without a close does not pass strict close-based rules.')}</p>
          </div>
          <div className="bcm-comic-panel">
            <svg viewBox="0 0 220 92" className="bcm-mini-svg" aria-hidden="true">
              <rect x="20" y="18" width="180" height="52" rx="4" fill="var(--bcm-panel)" stroke="var(--bcm-slate)" />
              <text x="110" y="48" textAnchor="middle" fill="var(--bcm-ink)" fontSize="10.5" fontWeight="700" className="bcm-mono">5m · 1H · 4H</text>
              <text x="110" y="84" textAnchor="middle" fill="var(--bcm-muted)" fontSize="9">{t('Always State Scale')}</text>
            </svg>
            <strong>{t('Mistake 3: Scale Blindness')}</strong>
            <p>{t('Always note whether the break belongs to 5m, 1H, or 4H structure.')}</p>
          </div>
        </div>
      </figure>
    );
  }

  const passed = checked.filter(Boolean).length;
  const pct = Math.round((passed / checklistGates.length) * 100);
  return (
    <figure className="bcm-figure" data-bcm-figure="bcm-checklist-meter">
      <div className="bcm-figure-head">
        <span className="bcm-head-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('Pre-Replay Break Classification 6-Gate Checklist')}</span>
        </span>
        <span className="bcm-badge"><bdi dir="ltr">{passed} / {checklistGates.length} ({pct}%)</bdi></span>
      </div>
      <div className="bcm-checklist">
        {checklistGates.map((gate, i) => (
          <label key={gate} className="bcm-check-item">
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
      <div className="bcm-meter-track" aria-hidden="true">
        <div className="bcm-meter-fill" style={{ width: `${pct}%` }} />
      </div>
      <figcaption className="bcm-caption">
        {t('Confirm all 6 gates before labeling any BOS, CHoCH, or MSS.')}
      </figcaption>
    </figure>
  );
}
