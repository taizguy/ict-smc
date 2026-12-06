import React, { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Compass, Layers, PlayCircle, Sliders, TrendingUp } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { analyzeEntryModel } from '../utils/entryModelAnatomyMath';

export const EntryModelAnatomyHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ema-card" data-ema-figure="hero">
      <div className="ema-card-head">
        <div className="ema-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('The Six Chronological Layers of Any Valid ICT Entry Model')}</span>
        </div>
        <span className="ema-badge">{t('6-Layer Pipeline')}</span>
      </div>
      <svg
        viewBox="0 0 720 215"
        className="ema-svg"
        role="img"
        aria-label={t('Six-box pipeline connecting HTF Draw, Time Window, Liquidity Sweep, Displacement MSS, PD Array Trigger, and Stop/Target Math')}
      >
        <rect x="10" y="10" width="700" height="195" rx="10" fill="var(--rr-paper)" stroke="var(--ema-border)" />

        <rect x="24" y="28" width="212" height="72" rx="8" fill="#4f46e512" stroke="#4f46e5" />
        <text x="130" y="54" textAnchor="middle" fill="#4f46e5" fontSize="9.8" fontWeight="700">{t('1. HTF Draw on Liquidity')}</text>
        <text x="130" y="76" textAnchor="middle" fill="var(--ema-ink)" fontSize="8.6">{t('Where is Daily/4H drawing?')}</text>

        <rect x="254" y="28" width="212" height="72" rx="8" fill="#0891b212" stroke="#0891b2" />
        <text x="360" y="54" textAnchor="middle" fill="#0891b2" fontSize="9.8" fontWeight="700">{t('2. Authorized Time Window')}</text>
        <text x="360" y="76" textAnchor="middle" fill="var(--ema-ink)" fontSize="8.6">{t('Killzone or :50–:10 NY Macro')}</text>

        <rect x="484" y="28" width="212" height="72" rx="8" fill="#d9770612" stroke="#d97706" />
        <text x="590" y="54" textAnchor="middle" fill="#d97706" fontSize="9.8" fontWeight="700">{t('3. Observable Liquidity Sweep')}</text>
        <text x="590" y="76" textAnchor="middle" fill="var(--ema-ink)" fontSize="8.6">{t('Stops cleared at swing H/L')}</text>

        <rect x="24" y="114" width="212" height="72" rx="8" fill="#05966912" stroke="#059669" />
        <text x="130" y="140" textAnchor="middle" fill="#059669" fontSize="9.8" fontWeight="700">{t('4. Displacement + MSS')}</text>
        <text x="130" y="162" textAnchor="middle" fill="var(--ema-ink)" fontSize="8.6">{t('Energetic shift confirms flow')}</text>

        <rect x="254" y="114" width="212" height="72" rx="8" fill="#7c3aed12" stroke="#7c3aed" />
        <text x="360" y="140" textAnchor="middle" fill="#7c3aed" fontSize="9.8" fontWeight="700">{t('5. PD Array Entry Trigger')}</text>
        <text x="360" y="162" textAnchor="middle" fill="var(--ema-ink)" fontSize="8.6">{t('FVG / Breaker inside Discount/Prem')}</text>

        <rect x="484" y="114" width="212" height="72" rx="8" fill="#e11d4812" stroke="#e11d48" />
        <text x="590" y="140" textAnchor="middle" fill="#e11d48" fontSize="9.8" fontWeight="700">{t('6. Structural Stop + Target')}</text>
        <text x="590" y="162" textAnchor="middle" fill="var(--ema-ink)" fontSize="8.6">{t('Invalidation beyond sweep + R:R')}</text>
      </svg>
      <figcaption className="ema-caption">
        {t('Every ICT setup checks these six layers in sequence; skipping upstream context turns geometric triggers into noise.')}
      </figcaption>
    </figure>
  );
};

export const EntryModelAnatomyTaxonomyDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ema-card" data-ema-figure="taxonomy">
      <div className="ema-card-head">
        <div className="ema-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('How Famous ICT Setups Map Onto the Exact Same Architecture')}</span>
        </div>
        <span className="ema-badge">{t('Shared Skeleton')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="ema-svg"
        role="img"
        aria-label={t('Four cards showing Silver Bullet, Judas Swing, Unicorn, and 2022 Model specializing different timing or trigger modules')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--ema-border)" />

        <rect x="24" y="28" width="158" height="134" rx="8" fill="#4f46e510" stroke="#4f46e5" />
        <text x="103" y="54" textAnchor="middle" fill="#4f46e5" fontSize="9.8" fontWeight="700">{t('Silver Bullet')}</text>
        <text x="103" y="84" textAnchor="middle" fill="var(--ema-ink)" fontSize="8.6">{t('Specializes Layer 2:')}</text>
        <text x="103" y="104" textAnchor="middle" fill="var(--ema-muted)" fontSize="8.4">{t('Fixed 60-min hour + FVG')}</text>

        <rect x="196" y="28" width="158" height="134" rx="8" fill="#d9770610" stroke="#d97706" />
        <text x="275" y="54" textAnchor="middle" fill="#d97706" fontSize="9.8" fontWeight="700">{t('Judas Swing')}</text>
        <text x="275" y="84" textAnchor="middle" fill="var(--ema-ink)" fontSize="8.6">{t('Specializes Layer 3:')}</text>
        <text x="275" y="104" textAnchor="middle" fill="var(--ema-muted)" fontSize="8.4">{t('00:00 Open raid sweep')}</text>

        <rect x="368" y="28" width="158" height="134" rx="8" fill="#05966910" stroke="#059669" />
        <text x="447" y="54" textAnchor="middle" fill="#059669" fontSize="9.8" fontWeight="700">{t('Unicorn Model')}</text>
        <text x="447" y="84" textAnchor="middle" fill="var(--ema-ink)" fontSize="8.6">{t('Specializes Layer 5:')}</text>
        <text x="447" y="104" textAnchor="middle" fill="var(--ema-muted)" fontSize="8.4">{t('Breaker + FVG overlap')}</text>

        <rect x="540" y="28" width="156" height="134" rx="8" fill="#0891b210" stroke="#0891b2" />
        <text x="618" y="54" textAnchor="middle" fill="#0891b2" fontSize="9.8" fontWeight="700">{t('2022 Model')}</text>
        <text x="618" y="84" textAnchor="middle" fill="var(--ema-ink)" fontSize="8.6">{t('Baseline Blueprint:')}</text>
        <text x="618" y="104" textAnchor="middle" fill="var(--ema-muted)" fontSize="8.4">{t('Purge -> MSS -> 1st FVG')}</text>
      </svg>
      <figcaption className="ema-caption">
        {t('Recognizable ICT models do not reinvent market logic—they specify tighter filters inside the same six stages.')}
      </figcaption>
    </figure>
  );
};

export const EntryModelAnatomyContextDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ema-card" data-ema-figure="trigger">
      <div className="ema-card-head">
        <div className="ema-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Identical 100–102 FVG Screenshot: Context vs. Lunch Chop')}</span>
        </div>
        <span className="ema-badge">{t('Same Gap, Opposite Edge')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="ema-svg"
        role="img"
        aria-label={t('Side by side comparison showing Gap A failing during quiet 12:30 PM lunch versus Gap B working at 10:04 ET post-sweep')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--ema-border)" />

        <rect x="26" y="26" width="320" height="138" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="186" y="48" textAnchor="middle" fill="#e11d48" fontSize="10" fontWeight="700">{t('Gap A: 12:30 PM Lunch Chop (1/6)')}</text>
        <text x="186" y="80" textAnchor="middle" fill="var(--ema-ink)" fontSize="9">{t('No sweep, no Killzone, against HTF flow')}</text>
        <text x="186" y="106" textAnchor="middle" fill="var(--ema-ink)" fontSize="9">{t('Price slices straight through 100–102')}</text>
        <text x="186" y="138" textAnchor="middle" fill="var(--ema-muted)" fontSize="8.5">{t('Isolated pattern geometry proves nothing')}</text>

        <rect x="374" y="26" width="320" height="138" rx="8" fill="#05966910" stroke="#059669" />
        <text x="534" y="48" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">{t('Gap B: 10:04 ET Post-Sweep (6/6)')}</text>
        <text x="534" y="80" textAnchor="middle" fill="var(--ema-ink)" fontSize="9">{t('NY AM window + SSL sweep + MSS verified')}</text>
        <text x="534" y="106" textAnchor="middle" fill="var(--ema-ink)" fontSize="9">{t('100–102 Discount FVG aligns with HTF draw')}</text>
        <text x="534" y="138" textAnchor="middle" fill="var(--ema-muted)" fontSize="8.5">{t('Full sequence backs the structural trigger')}</text>
      </svg>
      <figcaption className="ema-caption">
        {t('Never judge an entry trigger from a cropped three-candle snapshot—always read time of day and swept liquidity first.')}
      </figcaption>
    </figure>
  );
};

export const EntryModelAnatomyRiskDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ema-card" data-ema-figure="risk">
      <div className="ema-card-head">
        <div className="ema-card-title">
          <TrendingUp size={16} aria-hidden="true" />
          <span>{t('Entry Geometry Trade-Off: Near FVG Edge vs. 50% Midpoint')}</span>
        </div>
        <span className="ema-badge">{t('R:R vs. Fill Rate')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="ema-svg"
        role="img"
        aria-label={t('Comparison diagram showing edge entry at 102 yielding higher fill probability and 2R versus 50% CE entry at 101 yielding 3.5R with lower fill rate')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--ema-border)" />

        <rect x="26" y="26" width="320" height="132" rx="8" fill="#4f46e510" stroke="#4f46e5" />
        <text x="186" y="48" textAnchor="middle" fill="#4f46e5" fontSize="10" fontWeight="700">{t('FVG Near Edge Limit (e.g., 102)')}</text>
        <text x="186" y="78" textAnchor="middle" fill="var(--ema-ink)" fontSize="9" className="mono">{t('Stop: 98 (Risk 4)  |  Target: 110 (+8)')}</text>
        <text x="186" y="104" textAnchor="middle" fill="var(--ema-ink)" fontSize="9">{t('Payoff = 2.0R with higher fill capture')}</text>
        <text x="186" y="132" textAnchor="middle" fill="var(--ema-muted)" fontSize="8.5">{t('Best when displacement shows urgency')}</text>

        <rect x="374" y="26" width="320" height="132" rx="8" fill="#d9770610" stroke="#d97706" />
        <text x="534" y="48" textAnchor="middle" fill="#d97706" fontSize="10" fontWeight="700">{t('50% Consequent Encroachment (101)')}</text>
        <text x="534" y="78" textAnchor="middle" fill="var(--ema-ink)" fontSize="9" className="mono">{t('Stop: 98 (Risk 3)  |  Target: 110 (+9)')}</text>
        <text x="534" y="104" textAnchor="middle" fill="var(--ema-ink)" fontSize="9">{t('Payoff = 3.0R yet risks missed shallow taps')}</text>
        <text x="534" y="132" textAnchor="middle" fill="var(--ema-muted)" fontSize="8.5">{t('Keep stop fixed at 98 structural extreme')}</text>
      </svg>
      <figcaption className="ema-caption">
        {t('Compare net expectancy across filled and missed trades rather than chasing illusory 10R micro-stops inside noisy wicks.')}
      </figcaption>
    </figure>
  );
};

export const EntryModelAnatomySequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Map HTF Draw & Window',
      detail: 'Lock Daily/4H draw on liquidity and verify current clock sits inside an active London or NY Killzone/Macro.',
    },
    {
      title: '2. Wait for Liquidity Sweep',
      detail: 'Require price to raid a clearly marked resting buy-side or sell-side pool—do not anticipate beforehand.',
    },
    {
      title: '3. Verify Displacement + MSS',
      detail: 'Confirm energetic break through an internal swing in the opposing direction before selecting your PD array.',
    },
    {
      title: '4. Size Stop & Target Fixed',
      detail: 'Compute structural stop distance beyond the sweep, check net R:R after costs, and accept missed fills calmly.',
    },
  ];
  return (
    <figure className="ema-card" data-ema-figure="sequence">
      <div className="ema-card-head">
        <div className="ema-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Pre-Execution Model Readiness Flow')}</span>
        </div>
        <span className="ema-badge">{t('4-Step Gate')}</span>
      </div>
      <div className="ema-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`ema-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="ema-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="ema-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const EntryModelAnatomyCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [hasHtfDraw, setHasHtfDraw] = useState(true);
  const [inTimeWindow, setInTimeWindow] = useState(true);
  const [hasLiquiditySweep, setHasLiquiditySweep] = useState(true);
  const [hasMssDisplacement, setHasMssDisplacement] = useState(true);
  const [hasPdTrigger, setHasPdTrigger] = useState(true);
  const [entry, setEntry] = useState(102);
  const [stop, setStop] = useState(98);
  const [target, setTarget] = useState(112);

  const analysis = analyzeEntryModel({
    hasHtfDraw,
    inTimeWindow,
    hasLiquiditySweep,
    hasMssDisplacement,
    hasPdTrigger,
    entry,
    stop,
    target,
  });

  const checks: Array<[string, boolean, (v: boolean) => void]> = [
    ['HTF Draw Aligned', hasHtfDraw, setHasHtfDraw],
    ['Killzone / Macro Active', inTimeWindow, setInTimeWindow],
    ['Liquidity Pool Swept', hasLiquiditySweep, setHasLiquiditySweep],
    ['Displacement + MSS Verified', hasMssDisplacement, setHasMssDisplacement],
    ['Discount/Premium PD Trigger', hasPdTrigger, setHasPdTrigger],
  ];

  return (
    <figure className="ema-card" data-ema-figure="calculator">
      <div className="ema-card-head">
        <div className="ema-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Live Six-Layer Entry Model Completeness & R:R Grader')}</span>
        </div>
        <span className="ema-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <>
          <div className="ema-check-pills">
            {checks.map(([label, val, setter]) => (
              <button
                key={label}
                type="button"
                aria-pressed={val}
                className={`ema-btn ${val ? 'is-active' : ''}`}
                onClick={() => setter(!val)}
              >
                {t(label)}
              </button>
            ))}
          </div>
          <div className="ema-form-grid">
            <label className="ema-field">
              <span>{t('Entry Price')}</span>
              <input type="number" value={entry} onChange={(e) => setEntry(Number(e.target.value))} />
            </label>
            <label className="ema-field">
              <span>{t('Structural Stop')}</span>
              <input type="number" value={stop} onChange={(e) => setStop(Number(e.target.value))} />
            </label>
            <label className="ema-field">
              <span>{t('Target Liquidity')}</span>
              <input type="number" value={target} onChange={(e) => setTarget(Number(e.target.value))} />
            </label>
          </div>
        </>
      )}

      <div className="ema-metrics">
        <div className="ema-metric">
          <span className="ema-metric-label">{t('Completeness Score')}</span>
          <span className="ema-metric-val">{`${analysis.score} / 6`}</span>
        </div>
        <div className="ema-metric">
          <span className="ema-metric-label">{t('Structural Risk / Reward')}</span>
          <span className="ema-metric-val">{analysis.validGeometry ? `${analysis.risk} / ${analysis.reward}` : '—'}</span>
        </div>
        <div className="ema-metric">
          <span className="ema-metric-label">{t('Net R:R Multiple')}</span>
          <span className="ema-metric-val">{analysis.validGeometry ? `${analysis.rr}R` : '—'}</span>
        </div>
      </div>

      <div className="ema-note">
        <strong>{t('Setup Verdict:')}</strong> {t(analysis.readinessKey)} — {t(analysis.noteKey)}
      </div>
    </figure>
  );
};

export const EntryModelAnatomyChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Isolated Pattern Hunting',
      body: 'Trading every 1-minute FVG without verifying higher-timeframe draw or prior liquidity sweeps.',
    },
    {
      title: 'Time-Blind Execution',
      body: 'Expecting NY AM speed during dead mid-day lunch or post-close illiquid intervals.',
    },
    {
      title: 'Paper R:R Inflation',
      body: 'Shrinking stops arbitrarily inside noisy candle bodies just to display a 1:5 target ratio.',
    },
  ];
  const gates = [
    'Higher-timeframe bias and opposing Draw on Liquidity named in writing.',
    'Current bar falls cleanly inside an authorized DST-aware session window.',
    'Explicit buy-side or sell-side liquidity pool swept before directional entry search.',
    'Decisive Displacement + Market Structure Shift verified on close (never guessed mid-bar).',
    'Entry PD array sits in aligned Discount (for buys) or Premium (for sells).',
    'Stop placed at true structural invalidation with >= 2.0R net payoff after costs.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="ema-card" data-ema-figure="checklist">
      <div className="ema-card-head">
        <div className="ema-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three Entry-Model Traps & Six Pre-Trade Verification Gates')}</span>
        </div>
        <span className="ema-badge">{t('Audit Gate')}</span>
      </div>
      <div className="ema-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="ema-trap-item">
            <div className="ema-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="ema-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`ema-gate-btn ${checked[i] ? 'is-checked' : ''}`}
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
