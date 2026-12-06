import React, { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Clock, Compass, Layers, PlayCircle, Sliders } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { analyzeCrtSetup } from '../utils/candleRangeTheoryMath';

export const CandleRangeTheoryHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="crt-card" data-crt-figure="hero">
      <div className="crt-card-head">
        <div className="crt-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Completed Reference Candle as a Self-Contained Dealing Range')}</span>
        </div>
        <span className="crt-badge">{t('Range Atlas')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="crt-svg"
        role="img"
        aria-label={t('Atlas diagram mapping a completed candle into Range High, Upper Premium Half, 50% Equilibrium, Lower Discount Half, and Range Low')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--crt-border)" />

        <rect x="36" y="28" width="220" height="148" rx="8" fill="var(--crt-surface)" stroke="var(--crt-border)" />
        <line x1="146" y1="42" x2="146" y2="164" stroke="#4f46e5" strokeWidth="2.5" />
        <rect x="122" y="68" width="48" height="70" rx="4" fill="#4f46e530" stroke="#4f46e5" strokeWidth="1.8" />
        <text x="146" y="107" textAnchor="middle" fill="#4f46e5" fontSize="9.6" fontWeight="700" className="mono">{t('C1 Bar')}</text>

        <rect x="284" y="28" width="404" height="70" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="486" y="54" textAnchor="middle" fill="#e11d48" fontSize="10" fontWeight="700">{t('Upper 50%–100% Premium Zone (Reference High)')}</text>
        <text x="486" y="76" textAnchor="middle" fill="var(--crt-muted)" fontSize="8.8">{t('Look for failed high breakouts closing <= C1 High')}</text>

        <line x1="284" y1="103" x2="688" y2="103" stroke="#d97706" strokeDasharray="4 4" strokeWidth="1.8" />
        <rect x="406" y="92" width="160" height="20" rx="4" fill="var(--rr-paper)" />
        <text x="486" y="105" textAnchor="middle" fill="#d97706" fontSize="9.2" fontWeight="700" className="mono">{t('50% Mid = (H + L) / 2')}</text>

        <rect x="284" y="108" width="404" height="68" rx="8" fill="#05966910" stroke="#059669" />
        <text x="486" y="134" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">{t('Lower 0%–50% Discount Zone (Reference Low)')}</text>
        <text x="486" y="156" textAnchor="middle" fill="var(--crt-muted)" fontSize="8.8">{t('Look for failed low sweeps closing >= C1 Low')}</text>
      </svg>
      <figcaption className="crt-caption">
        {t('Choose one completed candle, lock its timeframe and session cutoff, and treat extremes as testable boundaries rather than promises.')}
      </figcaption>
    </figure>
  );
};

export const CandleRangeTheorySequence3Diagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="crt-card" data-crt-figure="sequence3">
      <div className="crt-card-head">
        <div className="crt-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Three-Candle CRT Pattern vs. Outside-Close Continuation')}</span>
        </div>
        <span className="crt-badge">{t('Branch Split')}</span>
      </div>
      <svg
        viewBox="0 0 720 195"
        className="crt-svg"
        role="img"
        aria-label={t('Side by side diagram comparing Sweep and Inside Close CRT progression versus Outside Close breakout continuation')}
      >
        <rect x="10" y="10" width="700" height="175" rx="10" fill="var(--rr-paper)" stroke="var(--crt-border)" />

        <rect x="24" y="26" width="324" height="142" rx="8" fill="#05966910" stroke="#059669" />
        <text x="186" y="48" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">{t('Branch A: Wick Sweep + Inside Close')}</text>
        <text x="186" y="76" textAnchor="middle" fill="var(--crt-ink)" fontSize="9">{t('C1 sets bounds -> C2 pierces extreme by wick')}</text>
        <text x="186" y="100" textAnchor="middle" fill="var(--crt-ink)" fontSize="9">{t('C2 closes back inside -> evaluate LTF shift')}</text>
        <text x="186" y="138" textAnchor="middle" fill="var(--crt-muted)" fontSize="8.5">{t('Opposing range border stays conditional target')}</text>

        <rect x="372" y="26" width="324" height="142" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="534" y="48" textAnchor="middle" fill="#e11d48" fontSize="10" fontWeight="700">{t('Branch B: Body Closes Outside Range')}</text>
        <text x="534" y="76" textAnchor="middle" fill="var(--crt-ink)" fontSize="9">{t('C2 closes strongly beyond C1 High or Low')}</text>
        <text x="534" y="100" textAnchor="middle" fill="var(--crt-ink)" fontSize="9">{t('Fading as a trap contradicts close evidence')}</text>
        <text x="534" y="138" textAnchor="middle" fill="var(--crt-muted)" fontSize="8.5">{t('Retain trend breakouts honestly in study log')}</text>
      </svg>
      <figcaption className="crt-caption">
        {t('Separate inside-close rejections from expansion closes outside the container before applying lower-timeframe entries.')}
      </figcaption>
    </figure>
  );
};

export const CandleRangeTheoryStackingDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="crt-card" data-crt-figure="stacking">
      <div className="crt-card-head">
        <div className="crt-card-title">
          <Clock size={16} aria-hidden="true" />
          <span>{t('Multi-Session Boundary Isolation (Never Mix Active Clocks)')}</span>
        </div>
        <span className="crt-badge">{t('America/New_York')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="crt-svg"
        role="img"
        aria-label={t('Timeline showing Asian range, London range, and Venom opening range as distinct non-interchangeable containers')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--crt-border)" />

        <rect x="24" y="30" width="212" height="130" rx="8" fill="#4f46e510" stroke="#4f46e5" />
        <text x="130" y="54" textAnchor="middle" fill="#4f46e5" fontSize="9.8" fontWeight="700">{t('1. Asian Range Container')}</text>
        <text x="130" y="84" textAnchor="middle" fill="var(--crt-ink)" fontSize="8.8">{t('Separate overnight clock bounds')}</text>
        <text x="130" y="114" textAnchor="middle" fill="var(--crt-muted)" fontSize="8.4">{t('Log fixed H/L before 02:00 ET')}</text>

        <rect x="254" y="30" width="212" height="130" rx="8" fill="#d9770610" stroke="#d97706" />
        <text x="360" y="54" textAnchor="middle" fill="#d97706" fontSize="9.8" fontWeight="700">{t('2. London Window Integrity')}</text>
        <text x="360" y="84" textAnchor="middle" fill="var(--crt-ink)" fontSize="8.8">{t('Do not freeze at 08:30 ET')}</text>
        <text x="360" y="114" textAnchor="middle" fill="var(--crt-muted)" fontSize="8.4">{t('If end time is later, await close')}</text>

        <rect x="484" y="30" width="212" height="130" rx="8" fill="#0891b210" stroke="#0891b2" />
        <text x="590" y="54" textAnchor="middle" fill="#0891b2" fontSize="9.8" fontWeight="700">{t('3. Distinct Venom Reference')}</text>
        <text x="590" y="84" textAnchor="middle" fill="var(--crt-ink)" fontSize="8.8">{t('Dedicated opening-range rule')}</text>
        <text x="590" y="114" textAnchor="middle" fill="var(--crt-muted)" fontSize="8.4">{t('Never swap with Asian/London')}</text>
      </svg>
      <figcaption className="crt-caption">
        {t('Each session reference demands consistent start and end boundaries—never blend incomplete London highs with fixed Venom anchors.')}
      </figcaption>
    </figure>
  );
};

export const CandleRangeTheoryEquilibriumDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="crt-card" data-crt-figure="equilibrium">
      <div className="crt-card-head">
        <div className="crt-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('What the 50% Midpoint Is vs. What It Is Not')}</span>
        </div>
        <span className="crt-badge">{t('Equilibrium Math')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="crt-svg"
        role="img"
        aria-label={t('Two-column comparison explaining that 50% equilibrium is arithmetic average (H+L)/2 and not a mandatory bounce or automatic FVG')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--crt-border)" />

        <rect x="26" y="26" width="320" height="132" rx="8" fill="#05966910" stroke="#059669" />
        <text x="186" y="50" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">{t('Observable Arithmetic Fact')}</text>
        <text x="186" y="80" textAnchor="middle" fill="var(--crt-ink)" fontSize="9">{t('Exact Midpoint = (C1 High + C1 Low) / 2')}</text>
        <text x="186" y="106" textAnchor="middle" fill="var(--crt-ink)" fontSize="9">{t('Splits saved candle cleanly into 2 halves')}</text>
        <text x="186" y="132" textAnchor="middle" fill="var(--crt-muted)" fontSize="8.5">{t('Useful neutral benchmark in blind replay')}</text>

        <rect x="374" y="26" width="320" height="132" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="534" y="50" textAnchor="middle" fill="#e11d48" fontSize="10" fontWeight="700">{t('Not Automatic Rules')}</text>
        <text x="534" y="80" textAnchor="middle" fill="var(--crt-ink)" fontSize="9">{t('Not a compulsory rejection or partial exit')}</text>
        <text x="534" y="106" textAnchor="middle" fill="var(--crt-ink)" fontSize="9">{t('Does not generate a new Fair Value Gap')}</text>
        <text x="534" y="132" textAnchor="middle" fill="var(--crt-muted)" fontSize="8.5">{t('Separate FVGs require 3-candle geometry')}</text>
      </svg>
      <figcaption className="crt-caption">
        {t('Respect the difference between arithmetic range midpoints and three-candle imbalance formations.')}
      </figcaption>
    </figure>
  );
};

export const CandleRangeTheoryReplaySequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Select Closed C1',
      detail: 'Pick one completed bar, fix its timeframe and session cutoff, and log exact High, Low, and 50% Midpoint.',
    },
    {
      title: '2. Advance One Bar (C2)',
      detail: 'Reveal C2 honestly—record whether wicks breached C1 and whether body closed back inside or outside.',
    },
    {
      title: '3. Check Separate LTF Entry',
      detail: 'If inside-close return occurred, verify your own lower-timeframe MSS/FVG rule instead of entering blindly.',
    },
    {
      title: '4. Log Expiry & Costs',
      detail: 'Record spread, slippage, and time expiry; keep stalled mid-range bars and continuation failures in full view.',
    },
  ];
  return (
    <figure className="crt-card" data-crt-figure="replay">
      <div className="crt-card-head">
        <div className="crt-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Original CRT Blind Replay Sequence')}</span>
        </div>
        <span className="crt-badge">{t('Replay Protocol')}</span>
      </div>
      <div className="crt-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`crt-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="crt-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="crt-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const CandleRangeTheoryCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [c1High, setC1High] = useState(120);
  const [c1Low, setC1Low] = useState(100);
  const [c2High, setC2High] = useState(118);
  const [c2Low, setC2Low] = useState(96);
  const [c2Close, setC2Close] = useState(108);
  const [currentPrice, setCurrentPrice] = useState(109);

  const analysis = analyzeCrtSetup({ c1High, c1Low, c2High, c2Low, c2Close, currentPrice });

  return (
    <figure className="crt-card" data-crt-figure="calculator">
      <div className="crt-card-head">
        <div className="crt-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Live CRT Reference Candle & 50% Midpoint Calculator')}</span>
        </div>
        <span className="crt-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="crt-form-grid">
          <label className="crt-field">
            <span>{t('C1 High')}</span>
            <input type="number" value={c1High} onChange={(e) => setC1High(Number(e.target.value))} />
          </label>
          <label className="crt-field">
            <span>{t('C1 Low')}</span>
            <input type="number" value={c1Low} onChange={(e) => setC1Low(Number(e.target.value))} />
          </label>
          <label className="crt-field">
            <span>{t('C2 High')}</span>
            <input type="number" value={c2High} onChange={(e) => setC2High(Number(e.target.value))} />
          </label>
          <label className="crt-field">
            <span>{t('C2 Low')}</span>
            <input type="number" value={c2Low} onChange={(e) => setC2Low(Number(e.target.value))} />
          </label>
          <label className="crt-field">
            <span>{t('C2 Body Close')}</span>
            <input type="number" value={c2Close} onChange={(e) => setC2Close(Number(e.target.value))} />
          </label>
          <label className="crt-field">
            <span>{t('Current Test Price')}</span>
            <input type="number" value={currentPrice} onChange={(e) => setCurrentPrice(Number(e.target.value))} />
          </label>
        </div>
      )}

      <div className="crt-metrics">
        <div className="crt-metric">
          <span className="crt-metric-label">{t('C1 50% Equilibrium')}</span>
          <span className="crt-metric-val">{analysis.valid ? analysis.midpoint : '—'}</span>
        </div>
        <div className="crt-metric">
          <span className="crt-metric-label">{t('C1 Range Width')}</span>
          <span className="crt-metric-val">{analysis.valid ? analysis.span : '—'}</span>
        </div>
        <div className="crt-metric">
          <span className="crt-metric-label">{t('Test Price Location')}</span>
          <span className="crt-metric-val">{analysis.valid ? `${analysis.rangePct}%` : '—'}</span>
        </div>
      </div>

      <div className="crt-note">
        <strong>{t('CRT Classification:')}</strong> {t(analysis.branchKey)} —{' '}
        {analysis.branchKey === 'Low-Sweep & Inside-Close CRT (Bullish Candidate)'
          ? `${t('Midpoint checkpoint')} ${analysis.midpoint}; ${t('hypothetical opposing bound')} ${c1High}.`
          : analysis.branchKey === 'High-Sweep & Inside-Close CRT (Bearish Candidate)'
            ? `${t('Midpoint checkpoint')} ${analysis.midpoint}; ${t('hypothetical opposing bound')} ${c1Low}.`
            : t(analysis.objectiveKey)}{' '}
        <strong>{t('Guardrail:')}</strong> {t(analysis.cautionKey)}
      </div>
    </figure>
  );
};

export const CandleRangeTheoryChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Session Boundary Mixing',
      body: 'Calling London finished at 08:30 ET while retroactively shifting its high/low into afternoon overlap.',
    },
    {
      title: 'Intrabar Sequence Guessing',
      body: 'Assuming a closed daily wick swept Low first on the candle without checking lower-timeframe timing.',
    },
    {
      title: 'Erasing Outside Closes',
      body: 'Deleting expansion breakouts from CRT journals so only inside-close reversals appear in stats.',
    },
  ];
  const gates = [
    'Reference candle timeframe, feed, and session close time declared upfront.',
    'Exact C1 High, C1 Low, and (H + L) / 2 Midpoint recorded before bar 2.',
    'Inside-close return vs. outside-close continuation rules separated cleanly.',
    'Any later FVG validated by its own 3-candle geometry, not assumed at 50%.',
    'Separate lower-timeframe entry trigger and stop beyond sweep wick required.',
    'Expiry timestamp, trading costs, and no-entry cases preserved in full.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="crt-card" data-crt-figure="checklist">
      <div className="crt-card-head">
        <div className="crt-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three CRT Lookahead Traps & Six Replay Verification Gates')}</span>
        </div>
        <span className="crt-badge">{t('Audit Gate')}</span>
      </div>
      <div className="crt-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="crt-trap-item">
            <div className="crt-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="crt-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`crt-gate-btn ${checked[i] ? 'is-checked' : ''}`}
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
