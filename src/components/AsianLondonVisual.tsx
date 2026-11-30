import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckSquare,
  Clock,
  Compass,
  Layers,
  PlayCircle,
  Ruler,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import {
  analyzeAsianLondonRange,
  type PipScale,
  type RangeBoundaryBasis,
} from '../utils/asianLondonMath';

export const AsianLondonHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="al-card" data-al-figure="hero">
      <div className="al-card-head">
        <div className="al-card-title">
          <Clock size={16} aria-hidden="true" />
          <span>{t('Asia-to-London Power of 3 Atlas (Synthetic EUR/USD Timeline)')}</span>
        </div>
      </div>
      <svg
        viewBox="0 0 760 280"
        className="al-svg"
        role="img"
        aria-label={t('Asia consolidation 20:00–00:00 ET followed by London Open 02:00–05:00 ET Judas Sweep, 5m MSS, FVG, and distribution')}
      >
        <rect x="8" y="8" width="744" height="264" rx="12" fill="var(--rr-paper)" stroke="var(--al-border)" />

        {/* Phase 1: Asian Accumulation Zone */}
        <rect x="26" y="28" width="218" height="224" rx="10" fill="var(--al-indigo-bg)" stroke="var(--al-indigo)" />
        <text x="135" y="50" textAnchor="middle" fill="var(--al-ink)" fontSize="13" fontWeight="700">
          {t('1. Accumulation (Asia)')}
        </text>
        <text x="135" y="68" textAnchor="middle" className="mono" fill="var(--al-indigo)" fontSize="11" fontWeight="600">
          {t('20:00–00:00 ET (Alt. 02:00)')}
        </text>

        {/* Asian Range Box */}
        <rect x="44" y="102" width="182" height="74" rx="4" fill="var(--al-indigo)" fillOpacity="0.16" stroke="var(--al-indigo)" strokeWidth="1.6" />
        <line x1="44" y1="102" x2="718" y2="102" stroke="var(--al-indigo)" strokeWidth="1.3" strokeDasharray="5 4" />
        <line x1="44" y1="176" x2="718" y2="176" stroke="var(--al-crimson)" strokeWidth="1.3" strokeDasharray="5 4" />
        <text x="135" y="94" textAnchor="middle" fill="var(--al-indigo)" fontSize="10.5" fontWeight="700">
          {t('Asian High (BSL) 1.0865')}
        </text>
        <text x="135" y="193" textAnchor="middle" fill="var(--al-crimson)" fontSize="10.5" fontWeight="700">
          {t('Asian Low (SSL) 1.0840')}
        </text>

        {/* Consolidation Candles */}
        <line x1="72" y1="118" x2="72" y2="162" stroke="var(--al-emerald)" strokeWidth="2" />
        <rect x="66" y="126" width="12" height="26" rx="2" fill="var(--al-emerald)" />
        <line x1="104" y1="114" x2="104" y2="164" stroke="var(--al-crimson)" strokeWidth="2" />
        <rect x="98" y="122" width="12" height="30" rx="2" fill="var(--al-crimson)" />
        <line x1="136" y1="120" x2="136" y2="168" stroke="var(--al-emerald)" strokeWidth="2" />
        <rect x="130" y="130" width="12" height="26" rx="2" fill="var(--al-emerald)" />
        <line x1="168" y1="112" x2="168" y2="158" stroke="var(--al-crimson)" strokeWidth="2" />
        <rect x="162" y="120" width="12" height="28" rx="2" fill="var(--al-crimson)" />
        <line x1="200" y1="124" x2="200" y2="166" stroke="var(--al-emerald)" strokeWidth="2" />
        <rect x="194" y="132" width="12" height="24" rx="2" fill="var(--al-emerald)" />

        <text x="135" y="220" textAnchor="middle" fill="var(--al-muted)" fontSize="11">
          {t('25-pip compressed box')}
        </text>
        <text x="135" y="238" textAnchor="middle" fill="var(--al-ink)" fontSize="10.5" fontWeight="600">
          {t('Stops cluster above/below')}
        </text>

        {/* Phase 2: London Open Judas Sweep & MSS */}
        <rect x="260" y="28" width="234" height="224" rx="10" fill="var(--al-amber-bg)" stroke="var(--al-amber)" />
        <text x="377" y="50" textAnchor="middle" fill="var(--al-ink)" fontSize="13" fontWeight="700">
          {t('2. Manipulation (London Open)')}
        </text>
        <text x="377" y="68" textAnchor="middle" className="mono" fill="var(--al-amber)" fontSize="11" fontWeight="600">
          {t('02:00–05:00 ET Killzone')}
        </text>

        {/* Sweep Candle below Asian Low */}
        <line x1="304" y1="152" x2="304" y2="210" stroke="var(--al-crimson)" strokeWidth="2.2" />
        <rect x="296" y="160" width="16" height="32" rx="2" fill="var(--al-crimson)" />
        <circle cx="304" cy="210" r="4.5" fill="var(--al-amber)" />
        <text x="304" y="228" textAnchor="middle" fill="var(--al-amber)" fontSize="10.5" fontWeight="700">
          {t('Judas Sweep 1.0832')}
        </text>

        {/* MSS + Displacement FVG */}
        <line x1="342" y1="146" x2="466" y2="146" stroke="var(--al-emerald)" strokeWidth="1.6" strokeDasharray="4 3" />
        <text x="424" y="114" textAnchor="middle" fill="var(--al-emerald)" fontSize="10" fontWeight="700">
          {t('5m MSS 1.0844')}
        </text>
        <line x1="358" y1="116" x2="358" y2="192" stroke="var(--al-emerald)" strokeWidth="2.2" />
        <rect x="350" y="124" width="16" height="58" rx="2" fill="var(--al-emerald)" />

        {/* FVG highlight */}
        <rect x="374" y="150" width="96" height="20" rx="3" fill="var(--al-emerald)" fillOpacity="0.2" stroke="var(--al-emerald)" />
        <text x="422" y="164" textAnchor="middle" fill="var(--al-ink)" fontSize="10" fontWeight="700">
          {t('Bullish FVG')}
        </text>

        {/* Retest candle */}
        <line x1="388" y1="126" x2="388" y2="164" stroke="var(--al-emerald)" strokeWidth="2" />
        <rect x="381" y="134" width="14" height="18" rx="2" fill="var(--al-emerald)" />

        <text x="377" y="244" textAnchor="middle" fill="var(--al-muted)" fontSize="10.5">
          {t('Rejects SSL -> MSS + FVG retest')}
        </text>

        {/* Phase 3: Distribution */}
        <rect x="510" y="28" width="224" height="224" rx="10" fill="var(--al-emerald-bg)" stroke="var(--al-emerald)" />
        <text x="622" y="50" textAnchor="middle" fill="var(--al-ink)" fontSize="13" fontWeight="700">
          {t('3. Distribution (Expansion)')}
        </text>
        <text x="622" y="68" textAnchor="middle" className="mono" fill="var(--al-emerald)" fontSize="11" fontWeight="600">
          {t('Target Opposing Liquidity')}
        </text>

        {/* Expansion candles */}
        <line x1="556" y1="120" x2="556" y2="160" stroke="var(--al-emerald)" strokeWidth="2" />
        <rect x="549" y="126" width="14" height="26" rx="2" fill="var(--al-emerald)" />
        <line x1="598" y1="106" x2="598" y2="142" stroke="var(--al-emerald)" strokeWidth="2" />
        <rect x="591" y="112" width="14" height="22" rx="2" fill="var(--al-emerald)" />
        <line x1="640" y1="96" x2="640" y2="128" stroke="var(--al-emerald)" strokeWidth="2" />
        <rect x="633" y="102" width="14" height="18" rx="2" fill="var(--al-emerald)" />

        <line x1="528" y1="92" x2="716" y2="92" stroke="var(--al-cyan)" strokeWidth="1.4" strokeDasharray="4 3" />
        <text x="622" y="84" textAnchor="middle" fill="var(--al-cyan)" fontSize="10.5" fontWeight="700">
          {t('+1.0x Multiple 1.0890')}
        </text>
        <text x="622" y="220" textAnchor="middle" fill="var(--al-muted)" fontSize="11">
          {t('1st Target: Asian High 1.0865')}
        </text>
        <text x="622" y="238" textAnchor="middle" fill="var(--al-emerald)" fontSize="10.5" fontWeight="600">
          {t('2nd Target: +1.0x / HTF Draw')}
        </text>
      </svg>
      <figcaption className="al-caption">
        {t('Power of 3 session flow: Asian Range builds resting BSL/SSL, London Open sweeps one edge in a Judas Swing, and confirmed 5m MSS + FVG frames delivery across the opposite boundary.')}
      </figcaption>
    </figure>
  );
};

export const AsianLondonRangesDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="al-card" data-al-figure="ranges">
      <div className="al-card-head">
        <div className="al-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Three Pre-London Consolidation Windows: CBDR vs. Asian Range vs. The Flout')}</span>
        </div>
      </div>
      <svg
        viewBox="0 0 760 256"
        className="al-svg"
        role="img"
        aria-label={t('Comparison of CBDR 14:00–20:00 ET, Asian Range 20:00–00:00 ET, and The Flout 14:00–00:00 ET composite')}
      >
        <rect x="8" y="8" width="744" height="240" rx="12" fill="var(--rr-paper)" stroke="var(--al-border)" />

        {/* Clock Bar */}
        <line x1="42" y1="48" x2="718" y2="48" stroke="var(--al-border)" strokeWidth="2" />
        <text x="46" y="34" className="mono" fill="var(--al-muted)" fontSize="11" fontWeight="700">14:00 ET</text>
        <text x="310" y="34" textAnchor="middle" className="mono" fill="var(--al-muted)" fontSize="11" fontWeight="700">20:00 ET</text>
        <text x="546" y="34" textAnchor="middle" className="mono" fill="var(--al-muted)" fontSize="11" fontWeight="700">00:00 ET</text>
        <text x="714" y="34" textAnchor="end" className="mono" fill="var(--al-amber)" fontSize="11" fontWeight="700">02:00–05:00 ET</text>

        {/* Panel 1: CBDR */}
        <rect x="28" y="64" width="222" height="166" rx="10" fill="var(--al-cyan-bg)" stroke="var(--al-cyan)" />
        <text x="139" y="88" textAnchor="middle" fill="var(--al-ink)" fontSize="13" fontWeight="700">
          {t('1. CBDR')}
        </text>
        <text x="139" y="106" textAnchor="middle" className="mono" fill="var(--al-cyan)" fontSize="11" fontWeight="700">
          14:00–20:00 ET
        </text>
        <rect x="52" y="122" width="174" height="46" rx="5" fill="var(--al-cyan)" fillOpacity="0.2" stroke="var(--al-cyan)" />
        <line x1="52" y1="115" x2="226" y2="115" stroke="var(--al-muted)" strokeDasharray="3 3" />
        <text x="139" y="149" textAnchor="middle" fill="var(--al-ink)" fontSize="11" fontWeight="600">
          {t('Primary SD Ruler (<40p)')}
        </text>
        <text x="139" y="190" textAnchor="middle" fill="var(--al-muted)" fontSize="10.5">
          {t('Bodies trim rollover wicks')}
        </text>
        <text x="139" y="210" textAnchor="middle" fill="var(--al-cyan)" fontSize="10.5" fontWeight="600">
          {t('Best when NY PM settles')}
        </text>

        {/* Panel 2: Asian Range */}
        <rect x="268" y="64" width="222" height="166" rx="10" fill="var(--al-indigo-bg)" stroke="var(--al-indigo)" />
        <text x="379" y="88" textAnchor="middle" fill="var(--al-ink)" fontSize="13" fontWeight="700">
          {t('2. Asian Range')}
        </text>
        <text x="379" y="106" textAnchor="middle" className="mono" fill="var(--al-indigo)" fontSize="11" fontWeight="700">
          {t('20:00–00:00 ET (Alt. 02:00)')}
        </text>
        <rect x="292" y="122" width="174" height="46" rx="5" fill="var(--al-indigo)" fillOpacity="0.2" stroke="var(--al-indigo)" />
        <text x="379" y="149" textAnchor="middle" fill="var(--al-ink)" fontSize="11" fontWeight="600">
          {t('London Sweep Pool (20–30p)')}
        </text>
        <text x="379" y="190" textAnchor="middle" fill="var(--al-muted)" fontSize="10.5">
          {t('Wicks mark exact stop line')}
        </text>
        <text x="379" y="210" textAnchor="middle" fill="var(--al-indigo)" fontSize="10.5" fontWeight="600">
          {t('Default London Open box')}
        </text>

        {/* Panel 3: The Flout */}
        <rect x="508" y="64" width="224" height="166" rx="10" fill="var(--al-emerald-bg)" stroke="var(--al-emerald)" />
        <text x="620" y="88" textAnchor="middle" fill="var(--al-ink)" fontSize="13" fontWeight="700">
          {t('3. The Flout')}
        </text>
        <text x="620" y="106" textAnchor="middle" className="mono" fill="var(--al-emerald)" fontSize="11" fontWeight="700">
          {t('14:00–00:00 ET Composite')}
        </text>
        <rect x="532" y="118" width="176" height="54" rx="5" fill="var(--al-emerald)" fillOpacity="0.18" stroke="var(--al-emerald)" />
        <text x="620" y="149" textAnchor="middle" fill="var(--al-ink)" fontSize="11" fontWeight="600">
          {t('CBDR + Asia Fallback')}
        </text>
        <text x="620" y="190" textAnchor="middle" fill="var(--al-muted)" fontSize="10.5">
          {t('Used when CBDR is messy')}
        </text>
        <text x="620" y="210" textAnchor="middle" fill="var(--al-emerald)" fontSize="10.5" fontWeight="600">
          {t('Scale down SD multiples')}
        </text>
      </svg>
      <figcaption className="al-caption">
        {t('CBDR (14:00–20:00 ET), Asian Range (20:00–00:00 ET), and The Flout (14:00–00:00 ET composite) measure sequential pre-London consolidation. Lock one window and body/wick rule before backtesting.')}
      </figcaption>
    </figure>
  );
};

export const AsianLondonJudasVsBreakoutDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="al-card" data-al-figure="judas-vs-breakout">
      <div className="al-card-head">
        <div className="al-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('London Open Divergence: Valid Judas Sweep Reversal vs. True Trend Breakout')}</span>
        </div>
      </div>
      <svg
        viewBox="0 0 760 256"
        className="al-svg"
        role="img"
        aria-label={t('Side by side comparison of a valid Judas Swing reversal with 5m MSS versus true London breakout acceptance')}
      >
        <rect x="8" y="8" width="744" height="240" rx="12" fill="var(--rr-paper)" stroke="var(--al-border)" />

        {/* Panel A: Valid Judas Sweep + MSS */}
        <rect x="24" y="24" width="348" height="208" rx="10" fill="var(--al-emerald-bg)" stroke="var(--al-emerald)" />
        <text x="198" y="48" textAnchor="middle" fill="var(--al-ink)" fontSize="13" fontWeight="700">
          {t('Panel A: Judas Sweep + 5m MSS Reversal')}
        </text>
        <rect x="44" y="96" width="120" height="62" rx="4" fill="var(--al-indigo)" fillOpacity="0.16" stroke="var(--al-indigo)" />
        <text x="104" y="131" textAnchor="middle" fill="var(--al-indigo)" fontSize="11" fontWeight="700">
          {t('Asian Box (25p)')}
        </text>
        <line x1="44" y1="158" x2="348" y2="158" stroke="var(--al-crimson)" strokeWidth="1.4" strokeDasharray="4 3" />
        {/* Sweep down + bounce */}
        <line x1="194" y1="146" x2="194" y2="196" stroke="var(--al-crimson)" strokeWidth="2.2" />
        <rect x="187" y="152" width="14" height="26" rx="2" fill="var(--al-crimson)" />
        <line x1="234" y1="108" x2="234" y2="178" stroke="var(--al-emerald)" strokeWidth="2.2" />
        <rect x="227" y="114" width="14" height="54" rx="2" fill="var(--al-emerald)" />
        <line x1="274" y1="74" x2="274" y2="122" stroke="var(--al-emerald)" strokeWidth="2.2" />
        <rect x="267" y="80" width="14" height="34" rx="2" fill="var(--al-emerald)" />
        <line x1="204" y1="132" x2="350" y2="132" stroke="var(--al-emerald)" strokeWidth="1.5" strokeDasharray="3 3" />
        <text x="304" y="148" textAnchor="middle" fill="var(--al-emerald)" fontSize="10" fontWeight="700">
          {t('5m MSS + FVG')}
        </text>
        <text x="198" y="216" textAnchor="middle" fill="var(--al-ink)" fontSize="11" fontWeight="600">
          {t('Rejection back inside -> Target Asian High')}
        </text>

        {/* Panel B: True London Trend Breakout */}
        <rect x="388" y="24" width="348" height="208" rx="10" fill="var(--al-crimson-bg)" stroke="var(--al-crimson)" />
        <text x="562" y="48" textAnchor="middle" fill="var(--al-ink)" fontSize="13" fontWeight="700">
          {t('Panel B: True Breakout (Do Not Fade)')}
        </text>
        <rect x="404" y="120" width="148" height="56" rx="4" fill="var(--al-indigo)" fillOpacity="0.16" stroke="var(--al-indigo)" />
        <text x="478" y="152" textAnchor="middle" fill="var(--al-indigo)" fontSize="9.5" fontWeight="700">
          {t('Asian Box (>40p / HTF)')}
        </text>
        <line x1="404" y1="120" x2="714" y2="120" stroke="var(--al-indigo)" strokeWidth="1.4" strokeDasharray="4 3" />
        {/* Displacement body closes holding above */}
        <line x1="576" y1="88" x2="576" y2="132" stroke="var(--al-emerald)" strokeWidth="2.2" />
        <rect x="569" y="92" width="14" height="32" rx="2" fill="var(--al-emerald)" />
        <line x1="616" y1="74" x2="616" y2="112" stroke="var(--al-emerald)" strokeWidth="2.2" />
        <rect x="609" y="78" width="14" height="26" rx="2" fill="var(--al-emerald)" />
        <line x1="656" y1="58" x2="656" y2="96" stroke="var(--al-emerald)" strokeWidth="2.2" />
        <rect x="649" y="64" width="14" height="26" rx="2" fill="var(--al-emerald)" />
        <text x="646" y="138" textAnchor="middle" fill="var(--al-crimson)" fontSize="10.5" fontWeight="700">
          {t('No opposing MSS')}
        </text>
        <text x="562" y="216" textAnchor="middle" fill="var(--al-ink)" fontSize="11" fontWeight="600">
          {t('Sustained closes above edge -> Wait or follow trend')}
        </text>
      </svg>
      <figcaption className="al-caption">
        {t('Wait for the 5m Market Structure Shift before treating a boundary cross as a Judas Swing. Consecutive full-bodied closes holding outside the box signal true breakout acceptance.')}
      </figcaption>
    </figure>
  );
};

export const AsianLondonSdLadderDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="al-card" data-al-figure="sd-ladder">
      <div className="al-card-head">
        <div className="al-card-title">
          <Ruler size={16} aria-hidden="true" />
          <span>{t('Linear Box-Multiple Projections ("SD Ladder"): 0%–100% Height Stacked')}</span>
        </div>
      </div>
      <svg
        viewBox="0 0 760 270"
        className="al-svg"
        role="img"
        aria-label={t('Linear box-multiple ladder stacking 25-pip EUR/USD Asian Range height to +1.0x, +2.0x, and -1.0x')}
      >
        <rect x="8" y="8" width="744" height="254" rx="12" fill="var(--rr-paper)" stroke="var(--al-border)" />

        {/* Price Ladder Lines */}
        <line x1="96" y1="42" x2="500" y2="42" stroke="var(--al-cyan)" strokeWidth="1.8" strokeDasharray="5 3" />
        <text x="86" y="46" textAnchor="end" className="mono" fill="var(--al-cyan)" fontSize="11" fontWeight="700">1.0915</text>
        <text x="514" y="46" fill="var(--al-cyan)" fontSize="11" fontWeight="700">{t('+2.0x Multiple (High + 2 × H)')}</text>

        <line x1="96" y1="88" x2="500" y2="88" stroke="var(--al-emerald)" strokeWidth="1.8" strokeDasharray="5 3" />
        <text x="86" y="92" textAnchor="end" className="mono" fill="var(--al-emerald)" fontSize="11" fontWeight="700">1.0890</text>
        <text x="514" y="92" fill="var(--al-emerald)" fontSize="11" fontWeight="700">{t('+1.0x Multiple (High + 1 × H)')}</text>

        {/* Base 0% - 100% Box */}
        <rect x="130" y="134" width="320" height="46" rx="5" fill="var(--al-indigo)" fillOpacity="0.18" stroke="var(--al-indigo)" strokeWidth="2" />
        <text x="86" y="138" textAnchor="end" className="mono" fill="var(--al-indigo)" fontSize="11" fontWeight="700">1.0865</text>
        <text x="86" y="182" textAnchor="end" className="mono" fill="var(--al-crimson)" fontSize="11" fontWeight="700">1.0840</text>
        <text x="290" y="161" textAnchor="middle" fill="var(--al-ink)" fontSize="12" fontWeight="700">
          {t('Base Box (0%–100%) | H = 25 pips (0.0025)')}
        </text>
        <text x="514" y="161" fill="var(--al-muted)" fontSize="11">
          {t('Midpoint 50% = 1.08525')}
        </text>

        <line x1="96" y1="226" x2="500" y2="226" stroke="var(--al-amber)" strokeWidth="1.8" strokeDasharray="5 3" />
        <text x="86" y="230" textAnchor="end" className="mono" fill="var(--al-amber)" fontSize="11" fontWeight="700">1.0815</text>
        <text x="514" y="230" fill="var(--al-amber)" fontSize="11" fontWeight="700">{t('-1.0x Multiple (Low - 1 × H)')}</text>

        {/* Stacking Brace Indicators */}
        <rect x="190" y="88" width="16" height="46" rx="2" fill="var(--al-emerald)" fillOpacity="0.28" stroke="var(--al-emerald)" />
        <rect x="190" y="42" width="16" height="46" rx="2" fill="var(--al-cyan)" fillOpacity="0.28" stroke="var(--al-cyan)" />
        <rect x="190" y="180" width="16" height="46" rx="2" fill="var(--al-amber)" fillOpacity="0.28" stroke="var(--al-amber)" />

        {/* Formula Callout */}
        <rect x="512" y="186" width="222" height="28" rx="6" fill="var(--al-indigo-bg)" stroke="var(--al-indigo)" />
        <text x="623" y="204" textAnchor="middle" className="mono" fill="var(--al-ink)" fontSize="10.5" fontWeight="700">
          {t('Projected = Edge ± k × Height')}
        </text>
      </svg>
      <figcaption className="al-caption">
        {t('Each step stacks one exact copy of the fixed box height (H = High - Low). Unlike Gaussian statistical standard deviation (σ), every rung is linear range multiplication.')}
      </figcaption>
    </figure>
  );
};

export const AsianLondonSequenceSimulator: React.FC<{ staticOnly?: boolean }> = ({
  staticOnly = false,
}) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);

  const stages = [
    {
      label: '1. Freeze Asian High/Low',
      title: 'Lock 20:00–00:00 ET Bounds & Check 20–40 Pip Filter',
      desc: 'EUR/USD trades between 1.0840 (SSL) and 1.0865 (BSL). Height is 25 pips (optimal sweet spot). Pre-compute +1.0x = 1.0890 and -1.0x = 1.0815 before London opens.',
      tag: 'Window: 20:00–00:00 ET',
    },
    {
      label: '2. London Open Sweep Probe',
      title: 'Observe 02:25 ET Stop Run Below Asian Low',
      desc: 'Price spikes to 1.0832 below 1.0840, tagging a higher-timeframe 1H Discount zone. Do not enter blindly yet—a breakout could still turn into sustained downward acceptance.',
      tag: 'Window: 02:00–05:00 ET',
    },
    {
      label: '3. 5m MSS + Displacement FVG',
      title: 'Confirm Rejection via Structure Shift & Imbalance',
      desc: 'Energetic bullish displacement closes a 5m body above 1.0844 (MSS) and leaves a clean bullish Fair Value Gap at 1.0841–1.0845.',
      tag: 'Confirmation: 5m MSS',
    },
    {
      label: '4. Retest & Opposing Target',
      title: 'Manage Entry at FVG CE & Deliver to Asian High / +1.0x',
      desc: 'Retest of 1.0843 with stop invalidation below the 1.0832 sweep targets the opposite Asian High (1.0865) first, then +1.0x (1.0890) or HTF draw above 1.0900.',
      tag: 'Distribution: 1.0865 -> 1.0890',
    },
  ];

  const active = stages[step];

  return (
    <figure className="al-card" data-al-figure="sequence">
      <div className="al-card-head">
        <div className="al-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('4-Stage Asia-to-London Execution Simulator')}</span>
        </div>
        {!staticOnly && (
          <div className="al-btn-row">
            {stages.map((s, idx) => (
              <button
                key={s.label}
                type="button"
                className={`al-btn ${step === idx ? 'is-active' : ''}`}
                onClick={() => setStep(idx)}
              >
                {t(`Stage ${idx + 1}`)}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="al-stage-box">
        <div className="al-stage-meta">
          <span className="al-stage-pill">{t(active.label)}</span>
          <span className="al-stage-tag">{t(active.tag)}</span>
        </div>
        <strong className="al-stage-title">{t(active.title)}</strong>
        <p className="al-stage-desc">{t(active.desc)}</p>
      </div>
      <figcaption className="al-caption">
        {t('Walk sequentially from fixed Asian Range measurement to London sweep, 5m MSS confirmation, and opposite-boundary targeting.')}
      </figcaption>
    </figure>
  );
};

interface CalculatorPreset {
  id: string;
  label: string;
  high: number;
  low: number;
  pipSize: PipScale;
  basis: RangeBoundaryBasis;
}

const PRESETS: CalculatorPreset[] = [
  { id: 'eurusd-25', label: 'EUR/USD Optimal 25p', high: 1.0865, low: 1.084, pipSize: 0.0001, basis: 'wick' },
  { id: 'gbpusd-18', label: 'GBP/USD Tight 18p', high: 1.2698, low: 1.268, pipSize: 0.0001, basis: 'body' },
  { id: 'oversized-55', label: 'Oversized 55p Caution', high: 1.0915, low: 1.086, pipSize: 0.0001, basis: 'wick' },
  { id: 'usdjpy-28', label: 'USD/JPY 28p', high: 151.48, low: 151.2, pipSize: 0.01, basis: 'wick' },
];

export const AsianLondonCalculator: React.FC<{ staticOnly?: boolean }> = ({
  staticOnly = false,
}) => {
  const { t } = useTranslation();
  const [rangeHigh, setRangeHigh] = useState(1.0865);
  const [rangeLow, setRangeLow] = useState(1.084);
  const [pipSize, setPipSize] = useState<PipScale>(0.0001);
  const [basis, setBasis] = useState<RangeBoundaryBasis>('wick');

  const analysis = analyzeAsianLondonRange(rangeHigh, rangeLow, pipSize, basis);

  const applyPreset = (p: CalculatorPreset) => {
    setRangeHigh(p.high);
    setRangeLow(p.low);
    setPipSize(p.pipSize);
    setBasis(p.basis);
  };

  return (
    <figure className="al-card" data-al-figure="calculator">
      <div className="al-card-head">
        <div className="al-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Asian Range / CBDR Pip-Filter & Range-Multiple Calculator')}</span>
        </div>
        {!staticOnly && (
          <div className="al-btn-row">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`al-btn ${
                  Math.abs(rangeHigh - p.high) < 1e-6 &&
                  Math.abs(rangeLow - p.low) < 1e-6 &&
                  pipSize === p.pipSize
                    ? 'is-active'
                    : ''
                }`}
                onClick={() => applyPreset(p)}
              >
                {t(p.label)}
              </button>
            ))}
          </div>
        )}
      </div>

      {!staticOnly && (
        <div className="al-calc-grid">
          <label className="al-field">
            <span>{t('Range High')}</span>
            <input
              type="number"
              step={pipSize}
              value={rangeHigh}
              onChange={(e) => setRangeHigh(Number(e.target.value))}
            />
          </label>
          <label className="al-field">
            <span>{t('Range Low')}</span>
            <input
              type="number"
              step={pipSize}
              value={rangeLow}
              onChange={(e) => setRangeLow(Number(e.target.value))}
            />
          </label>
          <label className="al-field">
            <span>{t('Pip Scale')}</span>
            <select
              value={pipSize}
              onChange={(e) => setPipSize(Number(e.target.value) as PipScale)}
            >
              <option value={0.0001}>{t('0.0001 (EUR/GBP Majors)')}</option>
              <option value={0.01}>{t('0.01 (JPY Crosses)')}</option>
              <option value={1}>{t('1.0 (Index / Gold Points)')}</option>
            </select>
          </label>
          <label className="al-field">
            <span>{t('Boundary Basis')}</span>
            <select
              value={basis}
              onChange={(e) => setBasis(e.target.value as RangeBoundaryBasis)}
            >
              <option value="wick">{t('Outer Wicks (Stop Extremes)')}</option>
              <option value="body">{t('Candle Bodies (Trim Rollover)')}</option>
            </select>
          </label>
        </div>
      )}

      <div className="al-metrics-row">
        <div className="al-metric">
          <div className="al-metric-label">{t('Box Height')}</div>
          <div className="al-metric-val">
            {analysis.isValid ? `${analysis.heightPips} ${t('pips')} (${analysis.heightRaw})` : t('Invalid')}
          </div>
        </div>
        <div className="al-metric">
          <div className="al-metric-label">{t('50% Midpoint')}</div>
          <div className="al-metric-val">{analysis.midpoint}</div>
        </div>
        <div className="al-metric">
          <div className="al-metric-label">{t('Upper +1.0x / +2.0x')}</div>
          <div className="al-metric-val">
            {analysis.isValid
              ? `${analysis.upperProjections[0].price} / ${analysis.upperProjections[2].price}`
              : '—'}
          </div>
        </div>
        <div className="al-metric">
          <div className="al-metric-label">{t('Lower -1.0x / -2.0x')}</div>
          <div className="al-metric-val">
            {analysis.isValid
              ? `${analysis.lowerProjections[0].price} / ${analysis.lowerProjections[2].price}`
              : '—'}
          </div>
        </div>
      </div>

      <div className="al-calc-verdict">
        <div>
          <strong>{t('Volatility Filter Status:')}</strong>{' '}
          <span>{t(analysis.statusHeadline)}</span>
        </div>
        <div>
          <strong>{t('Analytical Guidance:')}</strong>{' '}
          <span>{t(analysis.guidanceNote)}</span>
        </div>
        {analysis.isValid && (
          <div className="al-proj-strip">
            <span>
              <strong>{t('Upper Multiples:')}</strong>{' '}
              <span className="mono">
                {analysis.upperProjections.map((u) => `${u.label}: ${u.price}`).join(' | ')}
              </span>
            </span>
            <span>
              <strong>{t('Lower Multiples:')}</strong>{' '}
              <span className="mono">
                {analysis.lowerProjections.map((l) => `${l.label}: ${l.price}`).join(' | ')}
              </span>
            </span>
          </div>
        )}
      </div>

      <figcaption className="al-caption">
        {t('Linear box-multiple math (Edge ± k × Height) for educational geometry practice. Keep High strictly above Low and declare body vs. wick rules before testing.')}
      </figcaption>
    </figure>
  );
};

export const AsianLondonChecklist: React.FC<{ staticOnly?: boolean }> = ({
  staticOnly = false,
}) => {
  const { t } = useTranslation();
  const failureModes = [
    {
      title: '1. Oversized Range (>40 Pips)',
      detail: 'Overnight volatility already burned daily ADR; London Open sweeps fail frequently and stall in mid-box chop.',
    },
    {
      title: '2. True HTF Breakout Acceptance',
      detail: 'Consecutive 5m body closes hold outside the Asian boundary with zero opposing MSS—fading gets run over.',
    },
    {
      title: '3. High-Impact News Override',
      detail: 'Scheduled UK/Eurozone CPI, GDP, or rate releases slice cleanly through pre-session Asian boxes.',
    },
  ];

  const gates = [
    'Confirm America/New_York DST date and lock one Asian window (20:00–00:00 ET or 20:00–02:00 ET).',
    'Verify box width sits inside the 20–30 pip sweet spot (and reject or down-rank >40 pip boxes).',
    'Keep boundary convention fixed (candle bodies for projection balance vs. wicks for sweep triggers).',
    'Check Daily/4H/1H draw on liquidity and Midnight Open (00:00 ET) Premium/Discount alignment.',
    'Wait for London Open (02:00–05:00 ET) liquidity sweep PLUS a confirmed 1m/5m MSS + FVG—never fade blindly.',
    'Pre-compute linear multiples (±1.0x, ±2.0x, ±2.5x) and place invalidation cleanly beyond the sweep extreme.',
  ];

  const [checked, setChecked] = useState<boolean[]>(gates.map(() => false));
  const pct = Math.round((checked.filter(Boolean).length / gates.length) * 100);

  return (
    <figure className="al-card" data-al-figure="checklist">
      <div className="al-card-head">
        <div className="al-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('3 London Open Failure Modes & 6-Gate Verification Checklist')}</span>
        </div>
        <span className="al-metric-val">{pct}%</span>
      </div>

      <div className="al-failure-grid">
        {failureModes.map((fm) => (
          <div key={fm.title} className="al-failure-panel">
            <div className="al-failure-head">
              <AlertTriangle size={14} aria-hidden="true" />
              <strong>{t(fm.title)}</strong>
            </div>
            <p>{t(fm.detail)}</p>
          </div>
        ))}
      </div>

      <div className="al-checklist-head">
        <Activity size={15} aria-hidden="true" />
        <span>{t('6-Gate Pre-London Open Verification')}</span>
      </div>

      <div className="al-checklist">
        {gates.map((item, idx) => (
          <label key={item} className="al-check-item">
            <input
              type="checkbox"
              disabled={staticOnly}
              checked={checked[idx]}
              onChange={() => setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)))}
            />
            <span>{t(item)}</span>
          </label>
        ))}
      </div>

      <div className="al-meter-track">
        <div className="al-meter-fill" style={{ width: `${pct}%` }} />
      </div>
    </figure>
  );
};
