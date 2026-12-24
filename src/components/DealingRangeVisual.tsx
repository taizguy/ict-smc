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
import { evaluateDealingRange } from '../utils/dealingRangeMath';
import { DealingRangeScene } from './DealingRangeScene';

export type DealingRangeVisualKind =
  | 'dr-comic-intro'
  | 'dr-quadrant-map'
  | 'dr-3d-cube'
  | 'dr-sequence-sim'
  | 'dr-calculator'
  | 'dr-ext-vs-int'
  | 'dr-blueprints'
  | 'dr-mistakes-comic'
  | 'dr-checklist-meter';

const checklistGates = [
  'Anchored 0% and 100% on confirmed sweep and displacement swings',
  'Marked higher-timeframe (4H/Daily) dealing range before 15m/5m',
  'Divided range cleanly at 50% Equilibrium (Discount vs. Premium)',
  'Checked 25% and 75% quadrant alignment with nearby PD arrays',
  'Verified price has not closed outside and invalidated the anchors',
  'Logged target opposing extreme (BSL or SSL) prior to replay',
];

const SIM_STEPS = [
  'Step 1: Sweep low sets 0% anchor.',
  'Step 2: Displacement rallies to set 100% Range High.',
  'Step 3: Pullback dips below 50% Equilibrium into Discount.',
  'Step 4: Price expands back toward 100% external BSL.',
] as const;

export function DealingRangeVisual({
  kind,
  staticOnly = false,
}: {
  kind: DealingRangeVisualKind;
  staticOnly?: boolean;
}) {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [simStep, setSimStep] = useState(staticOnly ? 3 : 0);
  const [simPlaying, setSimPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);

  const [rangeLow, setRangeLow] = useState(20000);
  const [rangeHigh, setRangeHigh] = useState(20200);
  const [currentPrice, setCurrentPrice] = useState(20070);

  const [blueprint, setBlueprint] = useState<'nq' | 'eur'>('nq');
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

  if (kind === 'dr-3d-cube') {
    return <DealingRangeScene staticOnly={staticOnly} />;
  }

  if (kind === 'dr-comic-intro') {
    return (
      <figure className="dr-figure" data-dr-figure="dr-comic-intro">
        <div className="dr-figure-head">
          <span className="dr-head-title">
            <Compass size={16} aria-hidden="true" />
            <span>{t('Stick-Figure Story: Anchoring the Right Ruler')}</span>
          </span>
          <span className="dr-badge">{t('Concept Comic')}</span>
        </div>
        <div className="dr-comic-grid">
          <div className="dr-comic-panel">
            <svg viewBox="0 0 220 92" className="dr-mini-svg" aria-hidden="true">
              <line x1="20" y1="68" x2="200" y2="68" stroke="var(--dr-emerald)" strokeDasharray="4 3" />
              <path d="M26 44 L76 62 L110 74 L162 24" fill="none" stroke="var(--dr-emerald)" strokeWidth="2.6" />
              <circle cx="110" cy="74" r="4.5" fill="var(--dr-emerald)" />
              <text x="110" y="18" textAnchor="middle" fill="var(--dr-emerald)" fontSize="9.5" fontWeight="700" className="dr-mono">0% SSL</text>
            </svg>
            <strong>{t('1. Sweep Origin (0%)')}</strong>
            <p>{t('Anchor the range start at the completed liquidity sweep extreme.')}</p>
          </div>
          <div className="dr-comic-panel">
            <svg viewBox="0 0 220 92" className="dr-mini-svg" aria-hidden="true">
              <line x1="20" y1="24" x2="200" y2="24" stroke="var(--dr-crimson)" strokeDasharray="4 3" />
              <path d="M28 74 L110 24 L164 52" fill="none" stroke="var(--dr-accent)" strokeWidth="2.6" />
              <circle cx="110" cy="24" r="4.5" fill="var(--dr-crimson)" />
              <text x="110" y="84" textAnchor="middle" fill="var(--dr-crimson)" fontSize="9.5" fontWeight="700" className="dr-mono">100% BSL</text>
            </svg>
            <strong>{t('2. Displacement High (100%)')}</strong>
            <p>{t('Anchor the opposite end at the confirmed swing created by displacement.')}</p>
          </div>
          <div className="dr-comic-panel">
            <svg viewBox="0 0 220 92" className="dr-mini-svg" aria-hidden="true">
              <rect x="24" y="16" width="172" height="30" rx="3" fill="var(--dr-crimson-soft)" opacity="0.5" />
              <rect x="24" y="46" width="172" height="30" rx="3" fill="var(--dr-emerald-soft)" opacity="0.5" />
              <line x1="24" y1="46" x2="196" y2="46" stroke="var(--dr-accent)" strokeWidth="2" strokeDasharray="4 3" />
              <text x="110" y="34" textAnchor="middle" fill="var(--dr-crimson)" fontSize="9" fontWeight="700">{t('Premium (>50%)')}</text>
              <text x="110" y="65" textAnchor="middle" fill="var(--dr-emerald)" fontSize="9" fontWeight="700">{t('Discount (<50%)')}</text>
            </svg>
            <strong>{t('3. 50% Equilibrium Divider')}</strong>
            <p>{t('50% EQ cleanly splits Discount (longs) from Premium (shorts).')}</p>
          </div>
        </div>
      </figure>
    );
  }

  if (kind === 'dr-quadrant-map') {
    return (
      <figure className="dr-figure" data-dr-figure="dr-quadrant-map">
        <div className="dr-figure-head">
          <span className="dr-head-title">
            <Layers size={16} aria-hidden="true" />
            <span>{t('Dealing Range Quadrant Map (0% / 25% / 50% / 75% / 100%)')}</span>
          </span>
        </div>
        <svg viewBox="0 0 720 198" className="dr-svg" role="img" aria-labelledby={`dr-quad-${uid}`}>
          <title id={`dr-quad-${uid}`}>{t('Dealing Range Quadrant Map (0% / 25% / 50% / 75% / 100%)')}</title>
          <rect x="10" y="10" width="700" height="178" rx="10" fill="var(--dr-paper)" stroke="var(--dr-border)" />
          <rect x="64" y="28" width="620" height="70" fill="var(--dr-crimson-soft)" opacity="0.35" />
          <rect x="64" y="98" width="620" height="70" fill="var(--dr-emerald-soft)" opacity="0.35" />

          <line x1="64" y1="28" x2="684" y2="28" stroke="var(--dr-crimson)" strokeWidth="2" />
          <line x1="64" y1="63" x2="684" y2="63" stroke="var(--dr-grid)" strokeDasharray="4 4" />
          <line x1="64" y1="98" x2="684" y2="98" stroke="var(--dr-accent)" strokeWidth="2.2" strokeDasharray="6 4" />
          <line x1="64" y1="133" x2="684" y2="133" stroke="var(--dr-grid)" strokeDasharray="4 4" />
          <line x1="64" y1="168" x2="684" y2="168" stroke="var(--dr-emerald)" strokeWidth="2" />

          <text x="54" y="32" textAnchor="end" fontSize="10" fontWeight="700" fill="var(--dr-crimson)" className="dr-mono">100%</text>
          <text x="54" y="67" textAnchor="end" fontSize="10" fill="var(--dr-muted)" className="dr-mono">75%</text>
          <text x="54" y="102" textAnchor="end" fontSize="10" fontWeight="700" fill="var(--dr-accent)" className="dr-mono">50%</text>
          <text x="54" y="137" textAnchor="end" fontSize="10" fill="var(--dr-muted)" className="dr-mono">25%</text>
          <text x="54" y="172" textAnchor="end" fontSize="10" fontWeight="700" fill="var(--dr-emerald)" className="dr-mono">0%</text>

          <text x="76" y="48" fontSize="11" fontWeight="700" fill="var(--dr-crimson)">
            {t('Upper Premium (75%–100%)')}
          </text>
          <text x="76" y="92" fontSize="11" fontWeight="700" fill="var(--dr-accent)">
            {t('50% Equilibrium (EQ)')}
          </text>
          <text x="76" y="156" fontSize="11" fontWeight="700" fill="var(--dr-emerald)">
            {t('Deep Discount (0%–25%)')}
          </text>
        </svg>
      </figure>
    );
  }

  if (kind === 'dr-sequence-sim') {
    const active = staticOnly ? 3 : simStep;
    return (
      <figure className="dr-figure" data-dr-figure="dr-sequence-sim">
        <div className="dr-figure-head">
          <span className="dr-head-title">
            <Play size={16} aria-hidden="true" />
            <span>{t('Animated Sequence: Anchor → 50% Retrace → Target')}</span>
          </span>
          <span className="dr-badge"><bdi dir="ltr">{active + 1} / 4</bdi></span>
        </div>
        {!staticOnly && (
          <div className="dr-controls-row">
            <button type="button" className="dr-btn is-primary" onClick={() => setSimPlaying((p) => !p)} disabled={reduced}>
              {simPlaying ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{simPlaying ? t('Pause') : t('Auto-Play')}</span>
            </button>
            <button type="button" className="dr-btn" onClick={() => { setSimPlaying(false); setSimStep((s) => (s + 1) % 4); }}>
              {t('Next Step')}
            </button>
            <button type="button" className="dr-btn" onClick={() => { setSimPlaying(false); setSimStep(0); }}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
        <svg viewBox="0 0 720 186" className="dr-svg" role="img" aria-labelledby={`dr-seq-${uid}`}>
          <title id={`dr-seq-${uid}`}>{t('Animated Sequence: Anchor → 50% Retrace → Target')}</title>
          <rect x="10" y="10" width="700" height="166" rx="10" fill="var(--dr-paper)" stroke="var(--dr-border)" />
          <line x1="48" y1="86" x2="672" y2="86" stroke="var(--dr-accent)" strokeWidth="2" strokeDasharray="6 4" />
          <path
            d={
              active === 0
                ? 'M72 132 L152 132'
                : active === 1
                  ? 'M72 132 L286 38'
                  : active === 2
                    ? 'M72 132 L286 38 L438 112'
                    : 'M72 132 L286 38 L438 112 L620 30'
            }
            fill="none"
            stroke="var(--dr-emerald)"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="72" cy="132" r="4.5" fill="var(--dr-emerald)" />
          {active >= 1 && <circle cx="286" cy="38" r="4.5" fill="var(--dr-crimson)" />}
          {active >= 2 && <circle cx="438" cy="112" r="4.5" fill="var(--dr-accent)" />}
          {active >= 3 && <circle cx="620" cy="30" r="4.5" fill="var(--dr-emerald)" />}
          <text x="48" y="160" fontSize="11.5" fontWeight="700" fill="var(--dr-ink)">{t(SIM_STEPS[active])}</text>
        </svg>
      </figure>
    );
  }

  if (kind === 'dr-calculator') {
    const res = evaluateDealingRange({ rangeLow, rangeHigh, currentPrice });
    const lo = Math.min(rangeLow, rangeHigh);
    const hi = Math.max(rangeLow, rangeHigh);
    const pctPos = hi > lo ? Math.max(0, Math.min(100, ((currentPrice - lo) / (hi - lo)) * 100)) : 50;

    return (
      <figure className="dr-figure" data-dr-figure="dr-calculator">
        <div className="dr-figure-head">
          <span className="dr-head-title">
            <Calculator size={16} aria-hidden="true" />
            <span>{t('Interactive Dealing-Range Quadrant & Equilibrium Calculator')}</span>
          </span>
          <span className="dr-badge">{t(res.zone)}</span>
        </div>
        {!staticOnly && (
          <div className="dr-calc-grid">
            <label className="dr-field">
              <span>{t('Range Low (0%)')}</span>
              <input type="number" step="0.25" value={rangeLow} onChange={(e) => setRangeLow(Number(e.target.value) || 0)} />
            </label>
            <label className="dr-field">
              <span>{t('Range High (100%)')}</span>
              <input type="number" step="0.25" value={rangeHigh} onChange={(e) => setRangeHigh(Number(e.target.value) || 0)} />
            </label>
            <label className="dr-field">
              <span>{t('Current Price')}</span>
              <input type="number" step="0.25" value={currentPrice} onChange={(e) => setCurrentPrice(Number(e.target.value) || 0)} />
            </label>
          </div>
        )}
        <svg viewBox="0 0 720 68" className="dr-svg" style={{ marginBottom: '0.75rem' }} role="img" aria-labelledby={`dr-calc-${uid}`}>
          <title id={`dr-calc-${uid}`}>{t('Interactive Dealing-Range Quadrant & Equilibrium Calculator')}</title>
          <rect x="8" y="8" width="704" height="52" rx="8" fill="var(--dr-paper)" stroke="var(--dr-border)" />
          <rect x="24" y="28" width="336" height="14" rx="3" fill="var(--dr-emerald-soft)" />
          <rect x="360" y="28" width="336" height="14" rx="3" fill="var(--dr-crimson-soft)" />
          <line x1="360" y1="20" x2="360" y2="48" stroke="var(--dr-accent)" strokeWidth="2" />
          <circle cx={24 + (pctPos / 100) * 672} cy="35" r="7" fill="var(--dr-accent)" stroke="var(--dr-paper)" strokeWidth="2" />
        </svg>
        <div className="dr-metrics-row">
          <div className="dr-metric">
            <div className="dr-metric-label">{t('Zone Status')}</div>
            <div className="dr-metric-val">{t(res.zone)}</div>
          </div>
          <div className="dr-metric">
            <div className="dr-metric-label">{t('50% Equilibrium')}</div>
            <div className="dr-metric-val"><bdi dir="ltr">{res.equilibrium}</bdi></div>
          </div>
          <div className="dr-metric">
            <div className="dr-metric-label">{t('25% / 75% Quadrants')}</div>
            <div className="dr-metric-val"><bdi dir="ltr">{res.q25} / {res.q75}</bdi></div>
          </div>
        </div>
        <figcaption className="dr-caption">
          {t(
            res.zone === 'Discount'
              ? 'Price sits in Discount; bullish studies typically inspect PD arrays below 50% EQ.'
              : res.zone === 'Premium'
                ? 'Price sits in Premium; bearish studies typically inspect PD arrays above 50% EQ.'
                : res.zone === 'Outside Range'
                  ? 'Price closed outside the anchored dealing range—re-anchor to the new displacement leg.'
                  : 'Price is sitting directly at 50% Equilibrium.',
          )}{' '}
          (<bdi dir="ltr">EQ: {res.equilibrium}</bdi>)
        </figcaption>
      </figure>
    );
  }

  if (kind === 'dr-ext-vs-int') {
    return (
      <figure className="dr-figure" data-dr-figure="dr-ext-vs-int">
        <div className="dr-figure-head">
          <span className="dr-head-title">
            <GitCompare size={16} aria-hidden="true" />
            <span>{t('External Dealing Range vs. Internal Sub-Range')}</span>
          </span>
        </div>
        <svg viewBox="0 0 720 175" className="dr-svg" role="img" aria-labelledby={`dr-evi-${uid}`}>
          <title id={`dr-evi-${uid}`}>{t('External Dealing Range vs. Internal Sub-Range')}</title>
          <rect x="10" y="10" width="700" height="155" rx="10" fill="var(--dr-paper)" stroke="var(--dr-border)" />
          <rect x="44" y="26" width="632" height="122" rx="8" fill="var(--dr-accent-soft)" opacity="0.35" stroke="var(--dr-accent)" />
          <rect x="330" y="56" width="220" height="62" rx="6" fill="var(--dr-emerald-soft)" opacity="0.55" stroke="var(--dr-emerald)" />
          <text x="58" y="48" fontSize="11" fontWeight="700" fill="var(--dr-accent)">
            {t('4H External Dealing Range')}
          </text>
          <text x="342" y="90" fontSize="10.5" fontWeight="700" fill="var(--dr-emerald)">
            {t('15m Internal Sub-Range')}
          </text>
        </svg>
      </figure>
    );
  }

  if (kind === 'dr-blueprints') {
    return (
      <figure className="dr-figure" data-dr-figure="dr-blueprints">
        <div className="dr-figure-head">
          <span className="dr-head-title">
            <BookOpen size={16} aria-hidden="true" />
            <span>{t('Worked Blueprints: NQ 4H vs. EUR/USD Daily')}</span>
          </span>
        </div>
        {!staticOnly && (
          <div className="dr-controls-row">
            <button type="button" className={`dr-btn ${blueprint === 'nq' ? 'is-active' : ''}`} onClick={() => setBlueprint('nq')}>
              {t('NQ 4H Discount')}
            </button>
            <button type="button" className={`dr-btn ${blueprint === 'eur' ? 'is-active' : ''}`} onClick={() => setBlueprint('eur')}>
              {t('EUR/USD Daily Premium')}
            </button>
          </div>
        )}
        <svg viewBox="0 0 720 176" className="dr-svg" role="img" aria-labelledby={`dr-bp-${uid}`}>
          <title id={`dr-bp-${uid}`}>{t('Worked Blueprints: NQ 4H vs. EUR/USD Daily')}</title>
          <rect x="10" y="10" width="700" height="156" rx="10" fill="var(--dr-paper)" stroke="var(--dr-border)" />
          <line x1="48" y1="88" x2="672" y2="88" stroke="var(--dr-accent)" strokeWidth="2" strokeDasharray="6 4" />
          {blueprint === 'nq' ? (
            <>
              <rect x="48" y="88" width="624" height="62" fill="var(--dr-emerald-soft)" opacity="0.25" />
              <path d="M75 138 L265 44 L415 112 L605 34" fill="none" stroke="var(--dr-emerald)" strokeWidth="3" />
              <text x="52" y="34" fontSize="11" fontWeight="700" fill="var(--dr-emerald)">{t('NQ 4H Discount Reaction')}</text>
            </>
          ) : (
            <>
              <rect x="48" y="26" width="624" height="62" fill="var(--dr-crimson-soft)" opacity="0.25" />
              <path d="M75 36 L265 132 L415 58 L605 142" fill="none" stroke="var(--dr-crimson)" strokeWidth="3" />
              <text x="52" y="152" fontSize="11" fontWeight="700" fill="var(--dr-crimson)">{t('EUR/USD Daily Premium Rejection')}</text>
            </>
          )}
        </svg>
      </figure>
    );
  }

  if (kind === 'dr-mistakes-comic') {
    return (
      <figure className="dr-figure" data-dr-figure="dr-mistakes-comic">
        <div className="dr-figure-head">
          <span className="dr-head-title">
            <AlertTriangle size={16} aria-hidden="true" />
            <span>{t('Common Mistakes Marking Dealing Ranges')}</span>
          </span>
        </div>
        <div className="dr-comic-grid">
          <div className="dr-comic-panel">
            <svg viewBox="0 0 220 92" className="dr-mini-svg" aria-hidden="true">
              <path d="M24 52 L60 40 L94 56 L130 38 L164 54 L196 42" fill="none" stroke="var(--dr-amber)" strokeWidth="2.4" />
              <text x="110" y="82" textAnchor="middle" fill="var(--dr-crimson)" fontSize="9.5">{t('Use 1H/4H/1D Anchors')}</text>
            </svg>
            <strong>{t('Mistake 1: 1m Wick Anchors')}</strong>
            <p>{t('Anchor on 1H/4H/Daily displacement swings before checking 5m.')}</p>
          </div>
          <div className="dr-comic-panel">
            <svg viewBox="0 0 220 92" className="dr-mini-svg" aria-hidden="true">
              <rect x="24" y="34" width="110" height="36" rx="4" fill="var(--dr-panel)" stroke="var(--dr-slate)" strokeDasharray="3 3" />
              <path d="M110 42 L156 18 L194 24" fill="none" stroke="var(--dr-accent)" strokeWidth="2.6" />
              <text x="110" y="84" textAnchor="middle" fill="var(--dr-accent)" fontSize="9.5">{t('Re-Anchor After Body Close')}</text>
            </svg>
            <strong>{t('Mistake 2: Stale Range Anchors')}</strong>
            <p>{t('Re-anchor once candle bodies close beyond the old Range High or Low.')}</p>
          </div>
          <div className="dr-comic-panel">
            <svg viewBox="0 0 220 92" className="dr-mini-svg" aria-hidden="true">
              <rect x="24" y="18" width="172" height="28" rx="3" fill="var(--dr-crimson-soft)" />
              <circle cx="110" cy="30" r="5" fill="var(--dr-crimson)" />
              <line x1="24" y1="46" x2="196" y2="46" stroke="var(--dr-accent)" strokeDasharray="4 3" />
              <text x="110" y="78" textAnchor="middle" fill="var(--dr-crimson)" fontSize="9.5">
                {t('Wait for Discount (Below 50%)')}
              </text>
            </svg>
            <strong>{t('Mistake 3: Buying Upper Premium')}</strong>
            <p>{t('Wait for price to enter Discount (<50% EQ) for bullish continuation.')}</p>
          </div>
        </div>
      </figure>
    );
  }

  const passed = checked.filter(Boolean).length;
  const pct = Math.round((passed / checklistGates.length) * 100);
  return (
    <figure className="dr-figure" data-dr-figure="dr-checklist-meter">
      <div className="dr-figure-head">
        <span className="dr-head-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('Pre-Replay Dealing Range 6-Gate Checklist')}</span>
        </span>
        <span className="dr-badge"><bdi dir="ltr">{passed} / {checklistGates.length} ({pct}%)</bdi></span>
      </div>
      <div className="dr-checklist">
        {checklistGates.map((gate, i) => (
          <label key={gate} className="dr-check-item">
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
      <div className="dr-meter-track" aria-hidden="true">
        <div className="dr-meter-fill" style={{ width: `${pct}%` }} />
      </div>
      <figcaption className="dr-caption">
        {t('Confirm all 6 gates before logging a dealing-range study.')}
      </figcaption>
    </figure>
  );
}
