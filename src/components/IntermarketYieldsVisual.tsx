import React, { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Compass, Globe, Layers, PlayCircle, Sliders } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { analyzeIntermarketContext, type MacroRegimeMode } from '../utils/intermarketYieldsMath';

export const IntermarketYieldsHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="iy-card" data-iy-figure="hero">
      <div className="iy-card-head">
        <div className="iy-card-title">
          <Globe size={16} aria-hidden="true" />
          <span>{t('Macro-to-Micro Flow: Bonds -> Yields -> DXY -> FX PD Arrays')}</span>
        </div>
        <span className="iy-badge">{t('Top-Down Funnel')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="iy-svg"
        role="img"
        aria-label={t('Four-stage colour-block funnel connecting sovereign bonds, Treasury yields, DXY direction, and intraday Premium or Discount PD arrays')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--iy-border)" />
        <rect x="26" y="42" width="150" height="120" rx="8" fill="#4f46e512" stroke="#4f46e5" />
        <text x="101" y="74" textAnchor="middle" fill="#4f46e5" fontSize="10.2" fontWeight="700">{t('1. Sovereign Bonds')}</text>
        <text x="101" y="102" textAnchor="middle" fill="var(--iy-ink)" fontSize="8.8">{t('Price & Yield Move Inversely')}</text>
        <text x="101" y="124" textAnchor="middle" fill="var(--iy-muted)" fontSize="8.5">{t('US10Y / US30Y / Bunds')}</text>

        <rect x="194" y="42" width="150" height="120" rx="8" fill="#0891b212" stroke="#0891b2" />
        <text x="269" y="74" textAnchor="middle" fill="#0891b2" fontSize="10.2" fontWeight="700">{t('2. Yield Spreads')}</text>
        <text x="269" y="102" textAnchor="middle" fill="var(--iy-ink)" fontSize="8.8">{t('Relative Rate Attractiveness')}</text>
        <text x="269" y="124" textAnchor="middle" fill="var(--iy-muted)" fontSize="8.5">{t('Aligned Dates & Maturities')}</text>

        <rect x="362" y="42" width="150" height="120" rx="8" fill="#d9770612" stroke="#d97706" />
        <text x="437" y="74" textAnchor="middle" fill="#d97706" fontSize="10.2" fontWeight="700">{t('3. US Dollar (DXY)')}</text>
        <text x="437" y="102" textAnchor="middle" fill="var(--iy-ink)" fontSize="8.8">{t('Dollar Basket Structure')}</text>
        <text x="437" y="124" textAnchor="middle" fill="var(--iy-muted)" fontSize="8.5">{t('SMT Divergence Check')}</text>

        <rect x="530" y="42" width="164" height="120" rx="8" fill="#05966912" stroke="#059669" />
        <text x="612" y="74" textAnchor="middle" fill="#059669" fontSize="10.2" fontWeight="700">{t('4. FX PD Arrays')}</text>
        <text x="612" y="102" textAnchor="middle" fill="var(--iy-ink)" fontSize="8.8">{t('Breaker / OB / FVG Zone')}</text>
        <text x="612" y="124" textAnchor="middle" fill="var(--iy-muted)" fontSize="8.5">{t('Session Trigger + Stop')}</text>
      </svg>
      <figcaption className="iy-caption">
        {t('Rates and DXY supply higher-timeframe directional context, while local structure and PD array rules govern execution and risk.')}
      </figcaption>
    </figure>
  );
};

export const IntermarketYieldsTriadDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="iy-card" data-iy-figure="triad">
      <div className="iy-card-head">
        <div className="iy-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Bond Price vs. Treasury Yield Seesaw & Spread Comparison')}</span>
        </div>
        <span className="iy-badge">{t('Inverse Rule')}</span>
      </div>
      <svg
        viewBox="0 0 720 195"
        className="iy-svg"
        role="img"
        aria-label={t('Two-panel comparison separating Treasury bond price vs yield inverse movement on the left from widening sovereign spread context on the right')}
      >
        <rect x="10" y="10" width="700" height="175" rx="10" fill="var(--rr-paper)" stroke="var(--iy-border)" />
        <rect x="26" y="26" width="320" height="142" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="186" y="48" textAnchor="middle" fill="#e11d48" fontSize="10.2" fontWeight="700">{t('Bond Price vs. Yield (Never Mix)')}</text>
        <text x="186" y="82" textAnchor="middle" fill="var(--iy-ink)" fontSize="9.4">{t('Bond Futures Fall  ->  Treasury Yield Rises')}</text>
        <text x="186" y="108" textAnchor="middle" fill="var(--iy-ink)" fontSize="9.4">{t('Bond Futures Rise  ->  Treasury Yield Falls')}</text>
        <text x="186" y="142" textAnchor="middle" fill="var(--iy-muted)" fontSize="8.6">{t('Verify ticker units before marking yield charts')}</text>

        <rect x="374" y="26" width="320" height="142" rx="8" fill="#05966910" stroke="#059669" />
        <text x="534" y="48" textAnchor="middle" fill="#059669" fontSize="10.2" fontWeight="700">{t('Sovereign Spread Context (10Y)')}</text>
        <text x="534" y="82" textAnchor="middle" fill="var(--iy-ink)" fontSize="9.2" className="mono">{t('US10Y (4.30%) − DE10Y (2.40%) = +190 bps')}</text>
        <text x="534" y="108" textAnchor="middle" fill="var(--iy-ink)" fontSize="9.2">{t('Widening Spread Supports Stronger USD Context')}</text>
        <text x="534" y="142" textAnchor="middle" fill="var(--iy-muted)" fontSize="8.6">{t('Not an automatic signal; check risk-off flights')}</text>
      </svg>
      <figcaption className="iy-caption">
        {t('Distinguishing fixed-income bond futures price from yield percentages prevents reading macro rate flow completely backward.')}
      </figcaption>
    </figure>
  );
};

export const IntermarketYieldsBlocksDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="iy-card" data-iy-figure="blocks">
      <div className="iy-card-head">
        <div className="iy-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Advanced Order Block Variants: Breaker vs. Mitigation vs. Propulsion')}</span>
        </div>
        <span className="iy-badge">{t('Observable Sequences')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="iy-svg"
        role="img"
        aria-label={t('Three side-by-side structural diagrams illustrating Breaker sweep-and-break, Mitigation failed-extreme, and Propulsion OB launchpad')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--iy-border)" />

        <rect x="24" y="26" width="212" height="152" rx="8" fill="#4f46e510" stroke="#4f46e5" />
        <text x="130" y="46" textAnchor="middle" fill="#4f46e5" fontSize="9.8" fontWeight="700">{t('Bearish Breaker (H-L-HH-Break)')}</text>
        <polyline points="48,118 82,78 118,124 152,58 198,150" fill="none" stroke="#4f46e5" strokeWidth="2.4" />
        <text x="130" y="166" textAnchor="middle" fill="var(--iy-muted)" fontSize="8.5">{t('Sweeps prior high before cracking low')}</text>

        <rect x="254" y="26" width="212" height="152" rx="8" fill="#d9770610" stroke="#d97706" />
        <text x="360" y="46" textAnchor="middle" fill="#d97706" fontSize="9.8" fontWeight="700">{t('Mitigation Block (Failed High)')}</text>
        <polyline points="278,118 312,68 348,124 382,88 428,150" fill="none" stroke="#d97706" strokeWidth="2.4" />
        <text x="360" y="166" textAnchor="middle" fill="var(--iy-muted)" fontSize="8.5">{t('Lower high fails to sweep prior top')}</text>

        <rect x="484" y="26" width="212" height="152" rx="8" fill="#05966910" stroke="#059669" />
        <text x="590" y="46" textAnchor="middle" fill="#059669" fontSize="9.8" fontWeight="700">{t('Propulsion & Reclaimed OB')}</text>
        <rect x="514" y="114" width="152" height="22" rx="4" fill="#05966920" stroke="#059669" />
        <polyline points="504,132 544,96 576,120 618,76 660,64" fill="none" stroke="#059669" strokeWidth="2.4" />
        <text x="590" y="166" textAnchor="middle" fill="var(--iy-muted)" fontSize="8.5">{t('Secondary reaction candle at prior OB')}</text>
      </svg>
      <figcaption className="iy-caption">
        {t('Define each array strictly from its swing geometry and candle bounds while logging failed retests without inventory guesswork.')}
      </figcaption>
    </figure>
  );
};

export const IntermarketYieldsVoidsDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="iy-card" data-iy-figure="voids">
      <div className="iy-card-head">
        <div className="iy-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Vacuum Block / Session Gap vs. Three-Candle FVG vs. Liquidity Void')}</span>
        </div>
        <span className="iy-badge">{t('Gap Taxonomy')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="iy-svg"
        role="img"
        aria-label={t('Side by side diagram distinguishing an adjacent candle Vacuum Block discontinuity from a three candle FVG and a fast multi-candle Liquidity Void')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--iy-border)" />

        <rect x="24" y="26" width="212" height="138" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="130" y="46" textAnchor="middle" fill="#e11d48" fontSize="9.8" fontWeight="700">{t('Vacuum Block / Session Gap')}</text>
        <text x="130" y="84" textAnchor="middle" fill="var(--iy-ink)" fontSize="9">{t('True discontinuity between 2 bars')}</text>
        <text x="130" y="108" textAnchor="middle" fill="var(--iy-ink)" fontSize="8.8">{t('Zero traded prints inside gap')}</text>
        <text x="130" y="140" textAnchor="middle" fill="var(--iy-muted)" fontSize="8.4">{t('News shock or RTH open break')}</text>

        <rect x="254" y="26" width="212" height="138" rx="8" fill="#4f46e510" stroke="#4f46e5" />
        <text x="360" y="46" textAnchor="middle" fill="#4f46e5" fontSize="9.8" fontWeight="700">{t('Fair Value Gap (FVG)')}</text>
        <text x="360" y="84" textAnchor="middle" fill="var(--iy-ink)" fontSize="9">{t('3-candle wick non-overlap')}</text>
        <text x="360" y="108" textAnchor="middle" fill="var(--iy-ink)" fontSize="8.8">{t('Center candle trades through zone')}</text>
        <text x="360" y="140" textAnchor="middle" fill="var(--iy-muted)" fontSize="8.4">{t('One-sided delivery inefficiency')}</text>

        <rect x="484" y="26" width="212" height="138" rx="8" fill="#0891b210" stroke="#0891b2" />
        <text x="590" y="46" textAnchor="middle" fill="#0891b2" fontSize="9.8" fontWeight="700">{t('Liquidity Void (Rapid Run)')}</text>
        <text x="590" y="84" textAnchor="middle" fill="var(--iy-ink)" fontSize="9">{t('Multi-bar fast directional leg')}</text>
        <text x="590" y="108" textAnchor="middle" fill="var(--iy-ink)" fontSize="8.8">{t('Minimal two-sided overlap')}</text>
        <text x="590" y="140" textAnchor="middle" fill="var(--iy-muted)" fontSize="8.4">{t('Full fill is conditional, never forced')}</text>
      </svg>
      <figcaption className="iy-caption">
        {t('Chart feeds and session templates alter gap visibility; neither a session gap nor a rapid Liquidity Void requires an eventual 100% fill.')}
      </figcaption>
    </figure>
  );
};

export const IntermarketYieldsSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Confirm Bond vs. Yield',
      detail: 'Verify ticker scale (yield % vs. futures price) so an inverse bond drop is never misread as falling rates.',
    },
    {
      title: '2. Compare 10Y Spread + DXY',
      detail: 'Log US10Y minus German Bund spread alongside DXY highs/lows and flag any risk-off regime break.',
    },
    {
      title: '3. Select Aligned FX Array',
      detail: 'Choose Premium arrays on counter-dollar FX pairs only when macro alignment agrees or SMT confirms.',
    },
    {
      title: '4. Audit Bounds & Failures',
      detail: 'Keep OB, Breaker, Propulsion, and Rejection boundaries locked before replay and retain failed trades.',
    },
  ];
  return (
    <figure className="iy-card" data-iy-figure="sequence">
      <div className="iy-card-head">
        <div className="iy-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Intermarket to PD Array Verification Protocol')}</span>
        </div>
        <span className="iy-badge">{t('4-Step Workflow')}</span>
      </div>
      <div className="iy-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            aria-pressed={step === idx}
            className={`iy-step-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <span className="iy-step-title">{t(item.title)}</span>
          </button>
        ))}
      </div>
      <div className="iy-stage-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const IntermarketYieldsCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [us10y, setUs10y] = useState(4.32);
  const [us30y, setUs30y] = useState(4.54);
  const [de10y, setDe10y] = useState(2.38);
  const [us10yDeltaBps, setUs10yDeltaBps] = useState(6);
  const [dxyRising, setDxyRising] = useState(true);
  const [regime, setRegime] = useState<MacroRegimeMode>('normal-carry');

  const analysis = analyzeIntermarketContext({ us10y, us30y, de10y, us10yDeltaBps, dxyRising, regime });

  return (
    <figure className="iy-card" data-iy-figure="calculator">
      <div className="iy-card-head">
        <div className="iy-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Live Sovereign Spread & Intermarket Context Evaluator')}</span>
        </div>
        <span className="iy-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="iy-form-grid">
          <label className="iy-field">
            <span>{t('US 10Y Yield (%)')}</span>
            <input type="number" step="0.01" value={us10y} onChange={(e) => setUs10y(Number(e.target.value))} />
          </label>
          <label className="iy-field">
            <span>{t('US 30Y Yield (%)')}</span>
            <input type="number" step="0.01" value={us30y} onChange={(e) => setUs30y(Number(e.target.value))} />
          </label>
          <label className="iy-field">
            <span>{t('German 10Y Bund (%)')}</span>
            <input type="number" step="0.01" value={de10y} onChange={(e) => setDe10y(Number(e.target.value))} />
          </label>
          <label className="iy-field">
            <span>{t('US10Y Change (bps)')}</span>
            <input type="number" step="1" value={us10yDeltaBps} onChange={(e) => setUs10yDeltaBps(Number(e.target.value))} />
          </label>
          <label className="iy-field">
            <span>{t('DXY Intraday Structure')}</span>
            <select value={dxyRising ? 'up' : 'down'} onChange={(e) => setDxyRising(e.target.value === 'up')}>
              <option value="up">{t('Rising / Holding Higher Lows')}</option>
              <option value="down">{t('Falling / Holding Lower Highs')}</option>
            </select>
          </label>
          <label className="iy-field">
            <span>{t('Macro Risk Regime')}</span>
            <select value={regime} onChange={(e) => setRegime(e.target.value as MacroRegimeMode)}>
              <option value="normal-carry">{t('Normal Rate / Growth Carry')}</option>
              <option value="flight-to-safety">{t('Flight-to-Safety Shock')}</option>
            </select>
          </label>
        </div>
      )}

      <div className="iy-metrics">
        <div className="iy-metric">
          <span className="iy-metric-label">{t('US10Y - DE10Y Spread')}</span>
          <span className="iy-metric-val">{`${analysis.spreadBps > 0 ? '+' : ''}${analysis.spreadBps} bps`}</span>
        </div>
        <div className="iy-metric">
          <span className="iy-metric-label">{t('US30Y - US10Y Curve')}</span>
          <span className="iy-metric-val">{`${analysis.curveBps > 0 ? '+' : ''}${analysis.curveBps} bps`}</span>
        </div>
        <div className="iy-metric">
          <span className="iy-metric-label">{t('Bond Futures Implication')}</span>
          <span className="iy-metric-val">{t(analysis.bondPriceDirectionKey)}</span>
        </div>
      </div>

      <div className="iy-note">
        <strong>{t('Context Readout:')}</strong> {t(analysis.macroAlignmentKey)} — {t(analysis.fxContextKey)}{' '}
        <strong>{t('Guardrail:')}</strong> {t(analysis.cautionKey)}
      </div>
    </figure>
  );
};

export const IntermarketYieldsChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Bond vs. Yield Inversion',
      body: 'Reading falling Treasury futures prices as falling yields instead of rising rates.',
    },
    {
      title: 'Mechanical Correlation Myth',
      body: 'Shorting EUR/USD blindly on any +3 bps yield uptick while ignoring flight-to-safety regime breaks.',
    },
    {
      title: 'Gap & Void Confusion',
      body: 'Treating every fast candle run or weekend session gap as bound to close automatically.',
    },
  ];
  const gates = [
    'Bond futures ticker vs. sovereign yield % ticker explicitly verified.',
    'Maturities, dates, and scheduled macro releases aligned across compared rates.',
    'Order Block, Breaker, Mitigation, Propulsion, and Rejection bounds defined upfront.',
    'Adjacent-bar Vacuum/Session gaps distinguished cleanly from 3-candle FVGs.',
    'Local liquidity sweep and structural shift required before executing off yield bias.',
    'Failed array reactions and adverse spreads retained in the review log.',
  ];
  const [checked, setChecked] = useState<boolean[]>(() => gates.map(() => false));
  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <figure className="iy-card" data-iy-figure="checklist">
      <div className="iy-card-head">
        <div className="iy-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('Three Intermarket Traps & Six Research Verification Gates')}</span>
        </div>
        <span className="iy-badge">{t('Audit Gate')}</span>
      </div>
      <div className="iy-traps">
        {traps.map((trap) => (
          <div key={trap.title} className="iy-trap-item">
            <div className="iy-trap-title">{t(trap.title)}</div>
            <p>{t(trap.body)}</p>
          </div>
        ))}
      </div>
      <div className="iy-gates">
        {gates.map((gate, i) => (
          <button
            key={gate}
            type="button"
            disabled={staticOnly}
            aria-pressed={checked[i]}
            className={`iy-gate-btn ${checked[i] ? 'is-checked' : ''}`}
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
