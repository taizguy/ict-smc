import React, { useState } from 'react';
import {
  Activity,
  BarChart2,
  CheckSquare,
  Compass,
  Layers,
  PlayCircle,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { calculateStdDevLevels, type ProjectionDirection } from '../utils/stdDevProjectionsMath';

export const StdDevHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="sdp-card" data-sdp-figure="hero">
      <div className="sdp-card-head">
        <div className="sdp-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Bullish vs. Bearish Standard Deviation Ladder (Synthetic NQ 40-Pt Leg)')}</span>
        </div>
        <span className="sdp-badge">{t('Synthetic Example')}</span>
      </div>
      <svg
        viewBox="0 0 720 265"
        className="sdp-svg"
        role="img"
        aria-label={t('Bullish and bearish linear projection ladders showing Fib 1 origin, Fib 0 pivot, -1.0, -2.0/-2.5 core zone, and -4.0')}
      >
        <rect x="10" y="10" width="700" height="245" rx="10" fill="var(--rr-paper)" stroke="var(--sdp-border)" />

        {/* Bullish Panel */}
        <rect x="24" y="24" width="328" height="216" rx="8" fill="#0596690d" stroke="#059669" />
        <text x="40" y="45" fill="#059669" fontSize="11.5" fontWeight="700">{t('Bullish Expansion (Upward Targets)')}</text>
        <line x1="40" y1="214" x2="334" y2="214" stroke="#d97706" strokeWidth="1.8" />
        <text x="44" y="209" fill="#d97706" fontSize="9.5" className="mono">{t('1.0 Origin Sweep: 20,100.00')}</text>
        <line x1="40" y1="184" x2="334" y2="184" stroke="#0891b2" strokeWidth="1.5" />
        <text x="44" y="179" fill="#0891b2" fontSize="9.5" className="mono">{t('0.0 Pivot Start: 20,140.00')}</text>
        <line x1="40" y1="150" x2="334" y2="150" stroke="var(--sdp-muted)" strokeDasharray="4 3" />
        <text x="44" y="145" fill="var(--sdp-ink)" fontSize="9.5" className="mono">{t('-1.0 (1x): 20,180.00')}</text>
        <rect x="40" y="96" width="294" height="32" rx="4" fill="#7c3aed1a" stroke="#7c3aed" />
        <text x="46" y="116" fill="#7c3aed" fontSize="9.5" fontWeight="700" className="mono">{t('-2.0 to -2.5 Zone: 20,220 – 20,240')}</text>
        <line x1="40" y1="68" x2="334" y2="68" stroke="#059669" strokeDasharray="4 3" />
        <text x="44" y="63" fill="#059669" fontSize="9.5" className="mono">{t('-4.0 Max: 20,300.00')}</text>

        {/* Bearish Panel */}
        <rect x="368" y="24" width="328" height="216" rx="8" fill="#e11d480d" stroke="#e11d48" />
        <text x="384" y="45" fill="#e11d48" fontSize="11.5" fontWeight="700">{t('Bearish Expansion (Downward Targets)')}</text>
        <line x1="384" y1="68" x2="678" y2="68" stroke="#d97706" strokeWidth="1.8" />
        <text x="388" y="63" fill="#d97706" fontSize="9.5" className="mono">{t('1.0 Origin Sweep High (Fib 1)')}</text>
        <line x1="384" y1="98" x2="678" y2="98" stroke="#0891b2" strokeWidth="1.5" />
        <text x="388" y="93" fill="#0891b2" fontSize="9.5" className="mono">{t('0.0 Inner Low Pivot (Fib 0)')}</text>
        <line x1="384" y1="132" x2="678" y2="132" stroke="var(--sdp-muted)" strokeDasharray="4 3" />
        <text x="388" y="127" fill="var(--sdp-ink)" fontSize="9.5" className="mono">{t('-1.0 Initial Symmetry')}</text>
        <rect x="384" y="152" width="294" height="32" rx="4" fill="#7c3aed1a" stroke="#7c3aed" />
        <text x="390" y="172" fill="#7c3aed" fontSize="9.5" fontWeight="700" className="mono">{t('-2.0 to -2.5 Core Reaction Band')}</text>
        <line x1="384" y1="214" x2="678" y2="214" stroke="#e11d48" strokeDasharray="4 3" />
        <text x="388" y="209" fill="#e11d48" fontSize="9.5" className="mono">{t('-4.0 Deep Trend Target')}</text>
      </svg>
      <figcaption className="sdp-caption">
        {t('Place Fib 1 on the manipulation sweep origin and Fib 0 on the inner pivot so negative ratios extend strictly in the expansion direction.')}
      </figcaption>
    </figure>
  );
};

export const StdDevMathDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="sdp-card" data-sdp-figure="math">
      <div className="sdp-card-head">
        <div className="sdp-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Statistical Standard Deviation vs. ICT Linear Range Projections')}</span>
        </div>
        <span className="sdp-badge">{t('Precision Distinction')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="sdp-svg"
        role="img"
        aria-label={t('Side-by-side distinction between statistical sample sigma and ICT linear price range replication')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--sdp-border)" />

        <rect x="28" y="28" width="320" height="134" rx="8" fill="#d9770612" stroke="#d97706" />
        <text x="188" y="52" textAnchor="middle" fill="#d97706" fontSize="11.5" fontWeight="700">{t('Statistical Sigma (σ)')}</text>
        <text x="188" y="80" textAnchor="middle" fill="var(--sdp-ink)" fontSize="10">{t('Computed from squared deviations')}</text>
        <text x="188" y="100" textAnchor="middle" fill="var(--sdp-ink)" fontSize="10">{t('of N historical returns around mean')}</text>
        <text x="188" y="138" textAnchor="middle" fill="#d97706" fontSize="9.5" className="mono">{t('Not what Fib 0 / 1 / -2 computes')}</text>

        <rect x="372" y="28" width="320" height="134" rx="8" fill="#0891b212" stroke="#0891b2" />
        <text x="532" y="52" textAnchor="middle" fill="#0891b2" fontSize="11.5" fontWeight="700">{t('ICT Linear Range Projection')}</text>
        <text x="532" y="80" textAnchor="middle" fill="var(--sdp-ink)" fontSize="10">{t('Replicates fixed leg width R = |P0 - P1|')}</text>
        <text x="532" y="100" textAnchor="middle" fill="var(--sdp-ink)" fontSize="10">{t('P(r) = P0 + r × (P1 - P0) (Log OFF)')}</text>
        <text x="532" y="138" textAnchor="middle" fill="#0891b2" fontSize="9.5" className="mono">{t('Candidate price locator only')}</text>
      </svg>
      <figcaption className="sdp-caption">
        {t('Linear projections locate geometric inspection prices; they never calculate statistical probability percentages.')}
      </figcaption>
    </figure>
  );
};

export const StdDevAnchorsDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="sdp-card" data-sdp-figure="anchors">
      <div className="sdp-card-head">
        <div className="sdp-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Three Common Reference Ranges: Manipulation Leg, CBDR, and Session Box')}</span>
        </div>
        <span className="sdp-badge">{t('3 Yardsticks')}</span>
      </div>
      <svg
        viewBox="0 0 720 195"
        className="sdp-svg"
        role="img"
        aria-label={t('Comparison of Manipulation Leg, CBDR 14:00-20:00 NY range, and Asian/Opening Gap ranges')}
      >
        <rect x="10" y="10" width="700" height="175" rx="10" fill="var(--rr-paper)" stroke="var(--sdp-border)" />
        {[
          { x: 26, title: 'Manipulation Leg', l1: 'Sweep before MSS', l2: 'Best for intraday setups', l3: 'Consistent wicks/bodies', c: '#7c3aed' },
          { x: 256, title: 'CBDR (14:00–20:00 NY)', l1: 'Afternoon consolidation', l2: 'Daily range symmetry', l3: 'Skip if abnormally wide', c: '#0891b2' },
          { x: 486, title: 'Asian / Opening Gap', l1: 'Tokyo or RTH gap pair', l2: 'London/NY & ATH maps', l3: 'Lock exact session clock', c: '#059669' },
        ].map((card) => (
          <g key={card.title}>
            <rect x={card.x} y="28" width="208" height="138" rx="8" fill={`${card.c}12`} stroke={card.c} />
            <text x={card.x + 104} y="54" textAnchor="middle" fill={card.c} fontSize="11" fontWeight="700">{t(card.title)}</text>
            <text x={card.x + 104} y="84" textAnchor="middle" fill="var(--sdp-ink)" fontSize="9.8">{t(card.l1)}</text>
            <text x={card.x + 104} y="108" textAnchor="middle" fill="var(--sdp-ink)" fontSize="9.8">{t(card.l2)}</text>
            <text x={card.x + 104} y="142" textAnchor="middle" fill={card.c} fontSize="9.2" className="mono">{t(card.l3)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="sdp-caption">
        {t('Declare one yardstick before expansion begins—switching from CBDR to a random candle leg mid-move invalidates backtest consistency.')}
      </figcaption>
    </figure>
  );
};

export const StdDevConfluenceDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="sdp-card" data-sdp-figure="confluence">
      <div className="sdp-card-head">
        <div className="sdp-card-title">
          <BarChart2 size={16} aria-hidden="true" />
          <span>{t('Confluence & Invalidation Branches (-2.0/-2.5 Overlap vs. Runaway -4.0)')}</span>
        </div>
        <span className="sdp-badge">{t('3 Outcomes')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="sdp-svg"
        role="img"
        aria-label={t('Three outcomes after projection: HTF POI confluence reaction at -2/-2.5, displacement past -2.5 toward -4, and invalidation below Fib 1')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--sdp-border)" />
        <rect x="26" y="28" width="208" height="132" rx="8" fill="#7c3aed14" stroke="#7c3aed" />
        <text x="130" y="54" textAnchor="middle" fill="#7c3aed" fontSize="11" fontWeight="700">{t('1. Core Reaction (-2.0/-2.5)')}</text>
        <text x="130" y="84" textAnchor="middle" fill="var(--sdp-ink)" fontSize="9.6">{t('Overlaps HTF Liquidity / FVG')}</text>
        <text x="130" y="106" textAnchor="middle" fill="var(--sdp-ink)" fontSize="9.6">{t('LTF MSS confirms exhaustion')}</text>
        <text x="130" y="140" textAnchor="middle" fill="#7c3aed" fontSize="9.2" className="mono">{t('Take partials / review flip')}</text>

        <rect x="256" y="28" width="208" height="132" rx="8" fill="#05966914" stroke="#059669" />
        <text x="360" y="54" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="700">{t('2. Runaway Expansion (-4.0)')}</text>
        <text x="360" y="84" textAnchor="middle" fill="var(--sdp-ink)" fontSize="9.6">{t('Full-bodied closes past -2.5')}</text>
        <text x="360" y="106" textAnchor="middle" fill="var(--sdp-ink)" fontSize="9.6">{t('No LTF counter-shift appears')}</text>
        <text x="360" y="140" textAnchor="middle" fill="#059669" fontSize="9.2" className="mono">{t('Avoid blind counter-fades')}</text>

        <rect x="486" y="28" width="208" height="132" rx="8" fill="#e11d4814" stroke="#e11d48" />
        <text x="590" y="54" textAnchor="middle" fill="#e11d48" fontSize="11" fontWeight="700">{t('3. Premise Invalidated')}</text>
        <text x="590" y="84" textAnchor="middle" fill="var(--sdp-ink)" fontSize="9.6">{t('Price breaks back past Fib 1')}</text>
        <text x="590" y="106" textAnchor="middle" fill="var(--sdp-ink)" fontSize="9.6">{t('Manipulation sweep failed')}</text>
        <text x="590" y="140" textAnchor="middle" fill="#e11d48" fontSize="9.2" className="mono">{t('Log failure; no anchor swap')}</text>
      </svg>
      <figcaption className="sdp-caption">
        {t('Projection bands identify where to watch price behavior—always confirm structural evidence rather than blind limit fading.')}
      </figcaption>
    </figure>
  );
};

export const StdDevSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: 'Step 1 — Identify the Completed Manipulation Leg',
      detail: 'Wait for a liquidity sweep followed by a Market Structure Shift before locking the sweep origin (Fib 1) and inner pivot (Fib 0).',
    },
    {
      title: 'Step 2 — Verify Label Orientation & Arithmetic Mode',
      detail: 'Confirm Log Scale is OFF and Fib 0 sits ahead of Fib 1 toward expansion so -1.0, -2.0, -2.5, and -4.0 project outward.',
    },
    {
      title: 'Step 3 — Overlay Independent HTF Confluence',
      detail: 'Check whether -2.0/-2.5 aligns with an untouched Daily/4H high, low, or Fair Value Gap rather than sitting in empty space.',
    },
    {
      title: 'Step 4 — Manage Scale-Out vs. Displacement Past -2.5',
      detail: 'Monitor reaction at -1.0 and -2.0/-2.5; if candles close strongly beyond -2.5 with zero MSS against trend, trail toward -4.0.',
    },
  ];
  const current = steps[step];
  return (
    <figure className="sdp-card" data-sdp-figure="sequence">
      <div className="sdp-card-head">
        <div className="sdp-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Interactive 4-Step Manipulation-to-Target Projection Workflow')}</span>
        </div>
        <span className="sdp-badge">{`${step + 1} / ${steps.length}`}</span>
      </div>
      {!staticOnly && (
        <div className="sdp-btn-row" style={{ marginBottom: '0.75rem' }}>
          {steps.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              className={`sdp-btn ${step === idx ? 'is-active' : ''}`}
              onClick={() => setStep(idx)}
            >
              {t(`Step ${idx + 1}`)}
            </button>
          ))}
        </div>
      )}
      <div className="sdp-stage-desc">
        <strong>{t(current.title)}</strong>
        {t(current.detail)}
      </div>
      <figcaption className="sdp-caption">
        {t('Follow this exact 4-step sequence so anchors remain auditable before expansion unfolds.')}
      </figcaption>
    </figure>
  );
};

export const StdDevCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [direction, setDirection] = useState<ProjectionDirection>('bullish');
  const [p1Origin, setP1Origin] = useState(20100);
  const [p0Inner, setP0Inner] = useState(20140);
  const [decimals, setDecimals] = useState(2);

  const calc = calculateStdDevLevels(direction, p1Origin, p0Inner, decimals);
  const keyLevels = calc.levels.filter((l) => [-1, -2, -2.5, -4].includes(l.ratio));

  return (
    <figure className="sdp-card" data-sdp-figure="calculator">
      <div className="sdp-card-head">
        <div className="sdp-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Interactive Standard Deviation Target Calculator (Synthetic)')}</span>
        </div>
        <span className="sdp-badge">{t('Linear Fib Math')}</span>
      </div>
      {!staticOnly && (
        <div className="sdp-calc-grid">
          <label className="sdp-field">
            <span>{t('Expansion Direction')}</span>
            <select
              value={direction}
              onChange={(e) => {
                const next = e.target.value as ProjectionDirection;
                setDirection(next);
                if (next === 'bullish' && p0Inner <= p1Origin) {
                  setP1Origin(20100);
                  setP0Inner(20140);
                } else if (next === 'bearish' && p0Inner >= p1Origin) {
                  setP1Origin(20140);
                  setP0Inner(20100);
                }
              }}
            >
              <option value="bullish">{t('Bullish (Upward Projections)')}</option>
              <option value="bearish">{t('Bearish (Downward Projections)')}</option>
            </select>
          </label>
          <label className="sdp-field">
            <span>{t('Fib 1.0 Origin Sweep Price')}</span>
            <input type="number" step="0.25" value={p1Origin} onChange={(e) => setP1Origin(Number(e.target.value) || 0)} />
          </label>
          <label className="sdp-field">
            <span>{t('Fib 0.0 Inner Pivot Price')}</span>
            <input type="number" step="0.25" value={p0Inner} onChange={(e) => setP0Inner(Number(e.target.value) || 0)} />
          </label>
          <label className="sdp-field">
            <span>{t('Decimals (2=Index, 4/5=FX)')}</span>
            <select value={decimals} onChange={(e) => setDecimals(Number(e.target.value))}>
              <option value={2}>2</option>
              <option value={4}>4</option>
              <option value={5}>5</option>
            </select>
          </label>
        </div>
      )}
      <div className="sdp-metrics-row">
        <div className="sdp-metric">
          <div className="sdp-metric-label">{t('Leg Width (R)')}</div>
          <div className="sdp-metric-val">{calc.rangeWidth.toFixed(decimals)}</div>
        </div>
        {keyLevels.map((lvl) => (
          <div key={lvl.ratio} className="sdp-metric">
            <div className="sdp-metric-label">{`${lvl.ratio.toFixed(1)} SD`}</div>
            <div className="sdp-metric-val">{lvl.price.toFixed(decimals)}</div>
          </div>
        ))}
      </div>
      <div className="sdp-stage-desc">
        <strong>{t(calc.validOrientation ? 'Orientation Valid' : 'Orientation Warning')}</strong>
        {t(calc.orientationWarning)}
      </div>
      <figcaption className="sdp-caption">
        {t('Verify Fib 0 and Fib 1 positions immediately—if the orientation warning triggers, your Fib tool is inverted.')}
      </figcaption>
    </figure>
  );
};

export const StdDevChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const items = [
    'Manipulation leg or CBDR boundary selected BEFORE expansion reached targets.',
    'Fib 1 sits on the sweep origin extreme; Fib 0 sits on the inner pivot toward expansion.',
    'TradingView log-scale Fibonacci setting is turned OFF (linear arithmetic verified).',
    'Wick-to-wick or body-to-body anchor rule matches your study convention consistently.',
    'Checked whether -2.0 to -2.5 overlaps an independent HTF liquidity pool or PD array.',
    'Explicit invalidation logged at Fib 1 origin—no blind fading against displacement.',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const count = checked.filter(Boolean).length;
  const pct = Math.round((count / items.length) * 100);

  return (
    <figure className="sdp-card" data-sdp-figure="checklist">
      <div className="sdp-card-head">
        <div className="sdp-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate Pre-Projection Verification Checklist')}</span>
        </div>
        <span className="sdp-badge">{`${count} / ${items.length}`}</span>
      </div>
      <div className="sdp-checklist">
        {items.map((item, idx) => (
          <label key={item} className="sdp-check-item">
            <input
              type="checkbox"
              disabled={staticOnly}
              checked={checked[idx]}
              onChange={() =>
                setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)))
              }
            />
            <span>{t(item)}</span>
          </label>
        ))}
      </div>
      <div className="sdp-meter-track" aria-hidden="true">
        <div className="sdp-meter-fill" style={{ width: `${pct}%` }} />
      </div>
      <figcaption className="sdp-caption">
        {t('Complete every verification gate before assigning -2.0/-2.5 or -4.0 as study objectives.')}
      </figcaption>
    </figure>
  );
};
