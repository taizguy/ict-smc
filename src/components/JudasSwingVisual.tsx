import React, { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Clock, Compass, Layers, PlayCircle, Sliders, TrendingUp } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { analyzeJudasSwing, type JudasSessionType } from '../utils/judasSwingMath';

export const JudasSwingHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="jsw-card" data-jsw-figure="hero">
      <div className="jsw-card-head">
        <div className="jsw-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Judas Swing Inside PO3: Accumulation -> Manipulation Excursion -> Distribution')}</span>
        </div>
        <span className="jsw-badge">{t('Manipulation Phase')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="jsw-svg"
        role="img"
        aria-label={t('Three-block atlas showing Asian Accumulation around 00:00 Open, London Manipulation excursion sweeping stops, and true directional Distribution')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--jsw-border)" />

        <rect x="24" y="30" width="212" height="146" rx="8" fill="#4f46e512" stroke="#4f46e5" />
        <text x="130" y="56" textAnchor="middle" fill="#4f46e5" fontSize="10" fontWeight="700">{t('1. Accumulation (Asia)')}</text>
        <text x="130" y="88" textAnchor="middle" fill="var(--jsw-ink)" fontSize="8.8">{t('Sideways range near 00:00 Open')}</text>
        <text x="130" y="114" textAnchor="middle" fill="var(--jsw-muted)" fontSize="8.5">{t('BSL & SSL accumulate at borders')}</text>

        <rect x="254" y="30" width="212" height="146" rx="8" fill="#e11d4812" stroke="#e11d48" />
        <text x="360" y="56" textAnchor="middle" fill="#e11d48" fontSize="10" fontWeight="700">{t('2. Judas Swing (Trap)')}</text>
        <text x="360" y="88" textAnchor="middle" fill="var(--jsw-ink)" fontSize="8.8">{t('False breakout opposite daily bias')}</text>
        <text x="360" y="114" textAnchor="middle" fill="var(--jsw-muted)" fontSize="8.5">{t('Sweeps Asian extreme & 00:00 Open')}</text>

        <rect x="484" y="30" width="212" height="146" rx="8" fill="#05966912" stroke="#059669" />
        <text x="590" y="56" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">{t('3. Distribution (True Leg)')}</text>
        <text x="590" y="88" textAnchor="middle" fill="var(--jsw-ink)" fontSize="8.8">{t('MSS + Displacement back across open')}</text>
        <text x="590" y="114" textAnchor="middle" fill="var(--jsw-muted)" fontSize="8.5">{t('Expands toward opposing HTF target')}</text>
      </svg>
      <figcaption className="jsw-caption">
        {t('The Judas Swing engineers liquidity against the true direction before displacement shifts order flow toward opposing pools.')}
      </figcaption>
    </figure>
  );
};

export const JudasSwingWindowsDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="jsw-card" data-jsw-figure="windows">
      <div className="jsw-card-head">
        <div className="jsw-card-title">
          <Clock size={16} aria-hidden="true" />
          <span>{t('DST-Aware America/New_York Windows: London Open vs. NY AM Open')}</span>
        </div>
        <span className="jsw-badge">{t('Timing Windows')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="jsw-svg"
        role="img"
        aria-label={t('Session timing strip separating Asian base 20:00 to 00:00 ET, London Open primary Judas 02:00 to 05:00 ET, and NY AM secondary Judas 08:30 to 10:00 ET')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--jsw-border)" />

        <rect x="24" y="30" width="212" height="126" rx="8" fill="#4f46e510" stroke="#4f46e5" />
        <text x="130" y="56" textAnchor="middle" fill="#4f46e5" fontSize="9.8" fontWeight="700">{t('Asian Container')}</text>
        <text x="130" y="84" textAnchor="middle" fill="var(--jsw-ink)" fontSize="9.2" className="mono">{t('20:00 – 00:00 ET')}</text>
        <text x="130" y="112" textAnchor="middle" fill="var(--jsw-muted)" fontSize="8.5">{t('Anchor 00:00 Midnight Open')}</text>

        <rect x="254" y="30" width="212" height="126" rx="8" fill="#d9770610" stroke="#d97706" />
        <text x="360" y="56" textAnchor="middle" fill="#d97706" fontSize="9.8" fontWeight="700">{t('Primary: London Open')}</text>
        <text x="360" y="84" textAnchor="middle" fill="var(--jsw-ink)" fontSize="9.2" className="mono">{t('02:00 – 05:00 ET')}</text>
        <text x="360" y="112" textAnchor="middle" fill="var(--jsw-muted)" fontSize="8.5">{t('Classic daily wick manipulation')}</text>

        <rect x="484" y="30" width="212" height="126" rx="8" fill="#0891b210" stroke="#0891b2" />
        <text x="590" y="56" textAnchor="middle" fill="#0891b2" fontSize="9.8" fontWeight="700">{t('Secondary: NY AM Open')}</text>
        <text x="590" y="84" textAnchor="middle" fill="var(--jsw-ink)" fontSize="9.2" className="mono">{t('08:30 – 10:00 ET')}</text>
        <text x="590" y="112" textAnchor="middle" fill="var(--jsw-muted)" fontSize="8.5">{t('Pre-market news / equity open')}</text>
      </svg>
      <figcaption className="jsw-caption">
        {t('Keep your chart clock set strictly to America/New_York local time so spring and autumn Daylight Saving Time shifts stay aligned.')}
      </figcaption>
    </figure>
  );
};

export const JudasSwingDivergenceDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="jsw-card" data-jsw-figure="divergence">
      <div className="jsw-card-head">
        <div className="jsw-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Genuine Judas Swing Reversal vs. Real Trend Breakout')}</span>
        </div>
        <span className="jsw-badge">{t('Never Fade Blindly')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="jsw-svg"
        role="img"
        aria-label={t('Two-panel contrast separating a confirmed Judas sweep with Midnight reclaim and MSS versus a genuine trend breakout with zero reversal structure')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--jsw-border)" />

        <rect x="26" y="26" width="320" height="138" rx="8" fill="#05966910" stroke="#059669" />
        <text x="186" y="50" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">{t('Valid Judas Swing Reversal')}</text>
        <text x="186" y="80" textAnchor="middle" fill="var(--jsw-ink)" fontSize="9">{t('Sweeps Asian pool -> snaps back across 00:00')}</text>
        <text x="186" y="106" textAnchor="middle" fill="var(--jsw-ink)" fontSize="9">{t('Displacement MSS prints actionable FVG')}</text>
        <text x="186" y="136" textAnchor="middle" fill="var(--jsw-muted)" fontSize="8.5">{t('Stop sits strictly beyond manipulation wick')}</text>

        <rect x="374" y="26" width="320" height="138" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="534" y="50" textAnchor="middle" fill="#e11d48" fontSize="10" fontWeight="700">{t('Real Trend Breakout (Do Not Fade)')}</text>
        <text x="534" y="80" textAnchor="middle" fill="var(--jsw-ink)" fontSize="9">{t('Clears Asian bound & keeps closing outside')}</text>
        <text x="534" y="106" textAnchor="middle" fill="var(--jsw-ink)" fontSize="9">{t('Zero reclaim of 00:00 Open, zero MSS shift')}</text>
        <text x="534" y="136" textAnchor="middle" fill="var(--jsw-muted)" fontSize="8.5">{t('Stand aside rather than fighting No-Return run')}</text>
      </svg>
      <figcaption className="jsw-caption">
        {t('Because real breakouts also clear Asian boundaries first, MSS displacement after the sweep is the mandatory separator.')}
      </figcaption>
    </figure>
  );
};

export const JudasSwingWorkedDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="jsw-card" data-jsw-figure="worked">
      <div className="jsw-card-head">
        <div className="jsw-card-title">
          <TrendingUp size={16} aria-hidden="true" />
          <span>{t('Worked Bullish Example: Open 110 | Asia 106–114 | Sweep 103 -> FVG 108–110')}</span>
        </div>
        <span className="jsw-badge">{t('Numeric Map')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="jsw-svg"
        role="img"
        aria-label={t('Annotated numeric example showing Asian Range 106 to 114, Midnight Open 110, 02:45 sweep to 103, MSS above 112, FVG entry 108 to 110, and stop below 103')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--jsw-border)" />

        <rect x="26" y="28" width="210" height="128" rx="8" fill="#4f46e510" stroke="#4f46e5" />
        <text x="131" y="54" textAnchor="middle" fill="#4f46e5" fontSize="9.8" fontWeight="700">{t('Pre-Open Levels')}</text>
        <text x="131" y="84" textAnchor="middle" fill="var(--jsw-ink)" fontSize="9" className="mono">{t('Asian High: 114 | Open: 110')}</text>
        <text x="131" y="110" textAnchor="middle" fill="var(--jsw-ink)" fontSize="9" className="mono">{t('Asian Low: 106')}</text>

        <rect x="256" y="28" width="208" height="128" rx="8" fill="#d9770610" stroke="#d97706" />
        <text x="360" y="54" textAnchor="middle" fill="#d97706" fontSize="9.8" fontWeight="700">{t('02:45 ET Excursion')}</text>
        <text x="360" y="84" textAnchor="middle" fill="var(--jsw-ink)" fontSize="9" className="mono">{t('Sweeps 106 -> Prints 103')}</text>
        <text x="360" y="110" textAnchor="middle" fill="var(--jsw-ink)" fontSize="9" className="mono">{t('Breaks 112 -> Leaves FVG 108–110')}</text>

        <rect x="484" y="28" width="210" height="128" rx="8" fill="#05966910" stroke="#059669" />
        <text x="589" y="54" textAnchor="middle" fill="#059669" fontSize="9.8" fontWeight="700">{t('Risk & Target')}</text>
        <text x="589" y="84" textAnchor="middle" fill="var(--jsw-ink)" fontSize="9" className="mono">{t('Entry: 109 | Stop: 102')}</text>
        <text x="589" y="110" textAnchor="middle" fill="var(--jsw-ink)" fontSize="9" className="mono">{t('Targets: 114 -> 124 (2.1R)')}</text>
      </svg>
      <figcaption className="jsw-caption">
        {t('Quantifying the sweep wick, reclaim, FVG boundary, and stop distance beforehand removes mid-session improvisation.')}
      </figcaption>
    </figure>
  );
};

export const JudasSwingSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Lock 00:00 & Asian Bounds',
      detail: 'Record the 00:00 America/New_York Midnight Open and finished Asian High/Low before 02:00 ET.',
    },
    {
      title: '2. Observe Opening Sweep',
      detail: 'Wait during London Open or NY 08:30 ET for an excursion violating the boundary opposite your HTF draw.',
    },
    {
      title: '3. Require Reclaim + MSS',
      detail: 'Do not fade the sweep early—demand quick snapback across 00:00 Open and energetic MSS + FVG.',
    },
    {
      title: '4. Execute With Wick Stop',
      detail: 'Bid the FVG inside discount/premium with invalidation beyond the Judas extreme, targeting opposing liquidity.',
    },
  ];
  return (
    <figure className="jsw-card" data-jsw-figure="sequence">
      <div className="jsw-card-head">
        <div className="jsw-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Judas Swing Confirmation & Execution Routine')}</span>
        </div>
        <span className="jsw-badge">{t('4-Step Filter')}</span>
      </div>
      <div className="jsw-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`jsw-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="jsw-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="jsw-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const JudasSwingCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [midnightOpen, setMidnightOpen] = useState(110);
  const [asianHigh, setAsianHigh] = useState(114);
  const [asianLow, setAsianLow] = useState(106);
  const [excursionPrice, setExcursionPrice] = useState(103);
  const [mssReclaimed, setMssReclaimed] = useState(true);
  const [session, setSession] = useState<JudasSessionType>('london');

  const analysis = analyzeJudasSwing({
    midnightOpen,
    asianHigh,
    asianLow,
    excursionPrice,
    mssReclaimed,
    session,
  });

  return (
    <figure className="jsw-card" data-jsw-figure="calculator">
      <div className="jsw-card-head">
        <div className="jsw-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Live Judas Swing vs. Trend Breakout Classifier')}</span>
        </div>
        <span className="jsw-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="jsw-form-grid">
          <label className="jsw-field">
            <span>{t('00:00 Midnight Open')}</span>
            <input type="number" value={midnightOpen} onChange={(e) => setMidnightOpen(Number(e.target.value))} />
          </label>
          <label className="jsw-field">
            <span>{t('Asian High')}</span>
            <input type="number" value={asianHigh} onChange={(e) => setAsianHigh(Number(e.target.value))} />
          </label>
          <label className="jsw-field">
            <span>{t('Asian Low')}</span>
            <input type="number" value={asianLow} onChange={(e) => setAsianLow(Number(e.target.value))} />
          </label>
          <label className="jsw-field">
            <span>{t('Opening Excursion Price')}</span>
            <input type="number" value={excursionPrice} onChange={(e) => setExcursionPrice(Number(e.target.value))} />
          </label>
          <label className="jsw-field">
            <span>{t('Session Window (ET)')}</span>
            <select value={session} onChange={(e) => setSession(e.target.value as JudasSessionType)}>
              <option value="london">{t('London Open (02:00–05:00 ET)')}</option>
              <option value="ny-am">{t('NY AM Open (08:30–10:00 ET)')}</option>
              <option value="lunch-off">{t('Off-Window / Lunch Hour')}</option>
            </select>
          </label>
          <label className="jsw-field">
            <span>{t('Midnight Reclaim + MSS')}</span>
            <select value={mssReclaimed ? 'yes' : 'no'} onChange={(e) => setMssReclaimed(e.target.value === 'yes')}>
              <option value="yes">{t('Confirmed (Displacement MSS)')}</option>
              <option value="no">{t('Not Confirmed Yet')}</option>
            </select>
          </label>
        </div>
      )}

      <div className="jsw-metrics">
        <div className="jsw-metric">
          <span className="jsw-metric-label">{t('Asian Range Width')}</span>
          <span className="jsw-metric-val">{analysis.valid ? analysis.asianWidth : '—'}</span>
        </div>
        <div className="jsw-metric">
          <span className="jsw-metric-label">{t('Excursion Type')}</span>
          <span className="jsw-metric-val">{t(analysis.excursionTypeKey)}</span>
        </div>
        <div className="jsw-metric">
          <span className="jsw-metric-label">{t('Classification')}</span>
          <span className="jsw-metric-val">{t(analysis.classificationKey)}</span>
        </div>
      </div>

      <div className="jsw-note">
        <strong>{t('Target Focus:')}</strong> {t(analysis.targetNoteKey)}{' '}
        <strong>{t('Risk Guardrail:')}</strong> {t(analysis.riskNoteKey)}
      </div>
    </figure>
  );
};

export const JudasSwingChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Blind Opening Fade',
      body: 'Shorting or buying every Asian range breakout without waiting for MSS displacement back inside.',
    },
    {
      title: 'Wrong Clock Alignment',
      body: 'Forgetting Daylight Saving Time shifts and monitoring stale fixed UTC offsets instead of NY time.',
    },
    {
      title: 'Fighting HTF Expansion',
      body: 'Calling a runaway higher-timeframe continuation move a Judas fakeout until multiple stops fail.',
    },
  ];
  const gates = [
    'Chart timezone confirmed as DST-aware America/New_York.',
    '00:00 ET Midnight Open and finished Asian High/Low marked cleanly before 02:00 ET.',
    'Excursion swept an external boundary inside London (02:00–05:00) or NY (08:30–10:00) window.',
    'Sharp reclaim across Midnight Open verified alongside decisive MSS displacement.',
    'Actionable FVG or Breaker trigger present aligned with higher-timeframe draw.',
    'Stop placed strictly beyond the manipulation extreme wick; unshifted breakouts skipped.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="jsw-card" data-jsw-figure="checklist">
      <div className="jsw-card-head">
        <div className="jsw-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three Judas Swing Traps & Six Verification Gates')}</span>
        </div>
        <span className="jsw-badge">{t('Audit Gate')}</span>
      </div>
      <div className="jsw-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="jsw-trap-item">
            <div className="jsw-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="jsw-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`jsw-gate-btn ${checked[i] ? 'is-checked' : ''}`}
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
