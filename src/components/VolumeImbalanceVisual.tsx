import React, { useEffect, useState } from 'react';
import {
  CheckSquare,
  Clock,
  GitCompare,
  Layers,
  Pause,
  Play,
  PlayCircle,
  RotateCcw,
  Shield,
  SkipForward,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { classifyGapWithContext, type CandleOhlc } from '../utils/volumeImbalanceMath';

export const VolumeImbalanceHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="vi-card" data-vi-figure="hero">
      <div className="vi-card-head">
        <div className="vi-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Geometry Atlas: Volume Imbalance vs. FVG vs. True Opening Gap')}</span>
        </div>
      </div>
      <svg
        viewBox="0 0 760 272"
        className="vi-svg"
        role="img"
        aria-label={t('Comparison diagram of Volume Imbalance, Fair Value Gap, and True Opening Gap')}
      >
        {/* Panel 1: Volume Imbalance */}
        <rect x="12" y="12" width="234" height="248" rx="12" fill="var(--vi-paper)" stroke="var(--vi-border)" />
        <text x="129" y="36" textAnchor="middle" fill="var(--vi-ink)" fontSize="13" fontWeight="700" className="sans">
          {t('1. Volume Imbalance (2 Bars)')}
        </text>
        <rect x="34" y="110" width="190" height="42" rx="4" fill="var(--vi-accent-soft)" stroke="var(--vi-accent)" strokeDasharray="4 3" />
        <line x1="34" y1="131" x2="224" y2="131" stroke="var(--vi-accent)" strokeWidth="1.5" strokeDasharray="3 3" />
        <text x="184" y="126" textAnchor="middle" fill="var(--vi-accent)" fontSize="10" fontWeight="700" className="mono">
          50% CE
        </text>
        <path d="M158 110 h6 v42 h-6" fill="none" stroke="var(--vi-accent)" strokeWidth="1.4" />
        {/* C1 */}
        <line x1="78" y1="118" x2="78" y2="200" stroke="var(--vi-emerald)" strokeWidth="2.5" />
        <rect x="64" y="152" width="28" height="38" rx="3" fill="var(--vi-emerald)" />
        <text x="78" y="216" textAnchor="middle" fill="var(--vi-muted)" fontSize="10" className="mono">C1</text>
        {/* C2 */}
        <line x1="136" y1="54" x2="136" y2="140" stroke="var(--vi-emerald)" strokeWidth="2.5" />
        <rect x="122" y="64" width="28" height="46" rx="3" fill="var(--vi-emerald)" />
        <text x="136" y="216" textAnchor="middle" fill="var(--vi-muted)" fontSize="10" className="mono">C2</text>
        <text x="129" y="238" textAnchor="middle" fill="var(--vi-accent)" fontSize="11" fontWeight="600" className="sans">
          {t('Bodies separated; wicks overlap')}
        </text>

        {/* Panel 2: Fair Value Gap */}
        <rect x="263" y="12" width="234" height="248" rx="12" fill="var(--vi-paper)" stroke="var(--vi-border)" />
        <text x="380" y="36" textAnchor="middle" fill="var(--vi-ink)" fontSize="13" fontWeight="700" className="sans">
          {t('2. Fair Value Gap (3 Bars)')}
        </text>
        <rect x="285" y="96" width="190" height="52" rx="4" fill="var(--vi-cyan-soft)" stroke="var(--vi-cyan)" strokeDasharray="4 3" />
        {/* C1 */}
        <line x1="315" y1="148" x2="315" y2="200" stroke="var(--vi-emerald)" strokeWidth="2.5" />
        <rect x="303" y="158" width="24" height="34" rx="3" fill="var(--vi-emerald)" />
        <text x="315" y="216" textAnchor="middle" fill="var(--vi-muted)" fontSize="10" className="mono">C1</text>
        {/* C2 */}
        <line x1="380" y1="64" x2="380" y2="178" stroke="var(--vi-emerald)" strokeWidth="2.5" />
        <rect x="368" y="74" width="24" height="92" rx="3" fill="var(--vi-emerald)" />
        <text x="380" y="216" textAnchor="middle" fill="var(--vi-muted)" fontSize="10" className="mono">C2</text>
        {/* C3 */}
        <line x1="445" y1="48" x2="445" y2="96" stroke="var(--vi-emerald)" strokeWidth="2.5" />
        <rect x="433" y="56" width="24" height="30" rx="3" fill="var(--vi-emerald)" />
        <text x="445" y="216" textAnchor="middle" fill="var(--vi-muted)" fontSize="10" className="mono">C3</text>
        <text x="380" y="238" textAnchor="middle" fill="var(--vi-cyan)" fontSize="11" fontWeight="600" className="sans">
          {t('C1 & C3 wicks never overlap')}
        </text>

        {/* Panel 3: True Opening Gap */}
        <rect x="514" y="12" width="234" height="248" rx="12" fill="var(--vi-paper)" stroke="var(--vi-border)" />
        <text x="631" y="36" textAnchor="middle" fill="var(--vi-ink)" fontSize="13" fontWeight="700" className="sans">
          {t('3. True Opening Gap (2 Bars)')}
        </text>
        <rect x="536" y="102" width="190" height="52" rx="4" fill="var(--vi-amber-soft)" stroke="var(--vi-amber)" strokeDasharray="4 3" />
        {/* C1 */}
        <line x1="586" y1="154" x2="586" y2="200" stroke="var(--vi-emerald)" strokeWidth="2.5" />
        <rect x="572" y="164" width="28" height="30" rx="3" fill="var(--vi-emerald)" />
        <text x="586" y="216" textAnchor="middle" fill="var(--vi-muted)" fontSize="10" className="mono">C1</text>
        {/* C2 */}
        <line x1="668" y1="50" x2="668" y2="102" stroke="var(--vi-emerald)" strokeWidth="2.5" />
        <rect x="654" y="58" width="28" height="34" rx="3" fill="var(--vi-emerald)" />
        <text x="668" y="216" textAnchor="middle" fill="var(--vi-muted)" fontSize="10" className="mono">C2</text>
        <text x="631" y="238" textAnchor="middle" fill="var(--vi-amber)" fontSize="11" fontWeight="600" className="sans">
          {t('Zero body or wick overlap')}
        </text>
      </svg>
      <figcaption className="vi-caption">
        {t('Synthetic structural comparison: a Volume Imbalance leaves overlapping wicks between two separated bodies, an FVG removes wick overlap across three candles, and a True Opening Gap leaves total empty chart space.')}
      </figcaption>
    </figure>
  );
};

export const VolumeImbalanceSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(staticOnly ? 3 : 0);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (staticOnly) return;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const sync = () => {
      setReduced(mq.matches);
      if (mq.matches) {
        setPlaying(false);
        setStep(3);
      }
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [staticOnly]);

  useEffect(() => {
    if (staticOnly || !playing || reduced) return;
    const timer = setInterval(() => {
      setStep((s) => (s + 1) % 4);
    }, 1500);
    return () => clearInterval(timer);
  }, [staticOnly, playing, reduced]);

  const stages = [
    {
      label: '1. C1 Prints & Closes',
      desc: 'Synthetic C1 closes at 5000.00 after leaving an upper shadow up to 5003.00.',
      c2BodyOpacity: 0.15,
      c2WickOpacity: 0.15,
      bandOpacity: 0,
    },
    {
      label: '2. C2 Opens Above C1 Close',
      desc: 'C2 opens higher at 5002.00, creating an initial 2.00-point separation above C1 bodyHigh.',
      c2BodyOpacity: 0.45,
      c2WickOpacity: 0.25,
      bandOpacity: 0.45,
    },
    {
      label: '3. Overlapping Wick Probe',
      desc: 'C2 briefly probes down to 4999.50 (overlapping C1 upper shadow), masking the gap to wick scanners.',
      c2BodyOpacity: 0.65,
      c2WickOpacity: 1,
      bandOpacity: 0.7,
    },
    {
      label: '4. C2 Close Locks the VI',
      desc: 'C2 closes at 5008.00, locking the Bullish Volume Imbalance [5000.00–5002.00] with 50% CE at 5001.00.',
      c2BodyOpacity: 1,
      c2WickOpacity: 1,
      bandOpacity: 1,
    },
  ];

  const activeStep = staticOnly ? 3 : step;
  const active = stages[activeStep];

  return (
    <figure className="vi-card" data-vi-figure="sequence">
      <div className="vi-card-head">
        <div className="vi-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('4-Stage Volume Imbalance Formation Sequence (Synthetic)')}</span>
        </div>
        {!staticOnly && (
          <div className="vi-btn-row">
            {stages.map((s, idx) => (
              <button
                key={s.label}
                type="button"
                className={`vi-btn ${activeStep === idx ? 'is-active' : ''}`}
                aria-pressed={activeStep === idx}
                onClick={() => {
                  setPlaying(false);
                  setStep(idx);
                }}
              >
                {t(`Stage ${idx + 1}`)}
              </button>
            ))}
            <button
              type="button"
              className="vi-btn"
              disabled={reduced}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button
              type="button"
              className="vi-btn"
              onClick={() => {
                setPlaying(false);
                setStep((s) => (s + 1) % 4);
              }}
            >
              <SkipForward size={13} aria-hidden="true" />
              <span>{t('Step')}</span>
            </button>
            <button
              type="button"
              className="vi-btn"
              onClick={() => {
                setPlaying(false);
                setStep(0);
              }}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
      </div>
      <svg
        viewBox="0 0 720 162"
        className="vi-svg"
        role="img"
        aria-label={t('Four-stage Volume Imbalance candle formation sequence')}
      >
        <rect x="8" y="8" width="704" height="146" rx="10" fill="var(--vi-paper)" stroke="var(--vi-border)" />
        {/* Price reference lines */}
        <line x1="110" y1="42" x2="620" y2="42" stroke="var(--vi-border)" strokeDasharray="3 4" />
        <text x="30" y="46" fill="var(--vi-muted)" fontSize="11" className="mono">5008.00</text>
        <line x1="110" y1="80" x2="620" y2="80" stroke="var(--vi-border)" strokeDasharray="3 4" />
        <text x="30" y="84" fill="var(--vi-muted)" fontSize="11" className="mono">5002.00</text>
        <line x1="110" y1="108" x2="620" y2="108" stroke="var(--vi-border)" strokeDasharray="3 4" />
        <text x="30" y="112" fill="var(--vi-muted)" fontSize="11" className="mono">5000.00</text>

        {/* VI Shaded Band */}
        <rect
          x="180"
          y="80"
          width="400"
          height="28"
          rx="4"
          fill="var(--vi-accent-soft)"
          stroke="var(--vi-accent)"
          strokeDasharray="4 3"
          opacity={active.bandOpacity}
        />
        <text x="530" y="98" textAnchor="middle" fill="var(--vi-accent)" fontSize="11" fontWeight="700" className="mono" opacity={active.bandOpacity}>
          CE 5001.00
        </text>

        {/* C1 */}
        <line x1="250" y1="72" x2="250" y2="136" stroke="var(--vi-emerald)" strokeWidth="2.5" />
        <rect x="234" y="108" width="32" height="24" rx="3" fill="var(--vi-emerald)" />
        <text x="250" y="148" textAnchor="middle" fill="var(--vi-muted)" fontSize="10" className="mono">C1</text>

        {/* C2 */}
        <line x1="390" y1="34" x2="390" y2="114" stroke="var(--vi-emerald)" strokeWidth="2.5" opacity={active.c2WickOpacity} />
        <rect x="374" y="42" width="32" height="38" rx="3" fill="var(--vi-emerald)" opacity={active.c2BodyOpacity} />
        <text x="390" y="148" textAnchor="middle" fill="var(--vi-muted)" fontSize="10" className="mono">C2</text>
      </svg>
      <div className="vi-metrics-row" style={{ marginTop: '0.75rem' }}>
        <div className="vi-metric">
          <div className="vi-metric-label">{t(active.label)}</div>
          <div className="vi-metric-prose">{t(active.desc)}</div>
        </div>
      </div>
    </figure>
  );
};

export const VolumeImbalanceTaxonomyDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="vi-card" data-vi-figure="taxonomy">
      <div className="vi-card-head">
        <div className="vi-card-title">
          <GitCompare size={16} aria-hidden="true" />
          <span>{t('4-Way Imbalance & Void Classification Atlas')}</span>
        </div>
      </div>
      <svg
        viewBox="0 0 760 240"
        className="vi-svg"
        role="img"
        aria-label={t('Four-way classification matrix comparing Volume Imbalance, Fair Value Gap, Liquidity Void, and True Opening Gap')}
      >
        <rect x="12" y="12" width="174" height="156" rx="10" fill="var(--vi-accent-soft)" stroke="var(--vi-accent)" />
        <text x="99" y="38" textAnchor="middle" fill="var(--vi-ink)" fontSize="13" fontWeight="700" className="sans">
          {t('Volume Imbalance')}
        </text>
        <text x="99" y="64" textAnchor="middle" fill="var(--vi-accent)" fontSize="12" fontWeight="700" className="mono">
          {t('2 Candles')}
        </text>
        <text x="99" y="94" textAnchor="middle" fill="var(--vi-muted)" fontSize="11" className="sans">
          {t('Bodies: Separated')}
        </text>
        <text x="99" y="116" textAnchor="middle" fill="var(--vi-muted)" fontSize="11" className="sans">
          {t('Wicks: Overlapping')}
        </text>
        <text x="99" y="144" textAnchor="middle" fill="var(--vi-ink)" fontSize="11" fontWeight="600" className="sans">
          {t('Micro shelf / edge')}
        </text>

        <rect x="200" y="12" width="174" height="156" rx="10" fill="var(--vi-cyan-soft)" stroke="var(--vi-cyan)" />
        <text x="287" y="38" textAnchor="middle" fill="var(--vi-ink)" fontSize="13" fontWeight="700" className="sans">
          {t('Fair Value Gap')}
        </text>
        <text x="287" y="64" textAnchor="middle" fill="var(--vi-cyan)" fontSize="12" fontWeight="700" className="mono">
          {t('3 Candles')}
        </text>
        <text x="287" y="94" textAnchor="middle" fill="var(--vi-muted)" fontSize="11" className="sans">
          {t('Bodies: Core impulse')}
        </text>
        <text x="287" y="116" textAnchor="middle" fill="var(--vi-muted)" fontSize="11" className="sans">
          {t('Wicks: Zero C1/C3 touch')}
        </text>
        <text x="287" y="144" textAnchor="middle" fill="var(--vi-ink)" fontSize="11" fontWeight="600" className="sans">
          {t('Primary 3-bar PD array')}
        </text>

        <rect x="388" y="12" width="174" height="156" rx="10" fill="var(--vi-emerald-soft)" stroke="var(--vi-emerald)" />
        <text x="475" y="38" textAnchor="middle" fill="var(--vi-ink)" fontSize="13" fontWeight="700" className="sans">
          {t('Liquidity Void')}
        </text>
        <text x="475" y="64" textAnchor="middle" fill="var(--vi-emerald)" fontSize="12" fontWeight="700" className="mono">
          {t('3+ Candles')}
        </text>
        <text x="475" y="94" textAnchor="middle" fill="var(--vi-muted)" fontSize="11" className="sans">
          {t('Bodies: Stacked impulse')}
        </text>
        <text x="475" y="116" textAnchor="middle" fill="var(--vi-muted)" fontSize="11" className="sans">
          {t('Wicks: Minimal overlap')}
        </text>
        <text x="475" y="144" textAnchor="middle" fill="var(--vi-ink)" fontSize="11" fontWeight="600" className="sans">
          {t('Macro expansion pocket')}
        </text>

        <rect x="576" y="12" width="172" height="156" rx="10" fill="var(--vi-amber-soft)" stroke="var(--vi-amber)" />
        <text x="662" y="38" textAnchor="middle" fill="var(--vi-ink)" fontSize="13" fontWeight="700" className="sans">
          {t('True Opening Gap')}
        </text>
        <text x="662" y="64" textAnchor="middle" fill="var(--vi-amber)" fontSize="12" fontWeight="700" className="mono">
          {t('Session Break')}
        </text>
        <text x="662" y="94" textAnchor="middle" fill="var(--vi-muted)" fontSize="11" className="sans">
          {t('Bodies: Separated')}
        </text>
        <text x="662" y="116" textAnchor="middle" fill="var(--vi-muted)" fontSize="11" className="sans">
          {t('Wicks: Total empty void')}
        </text>
        <text x="662" y="144" textAnchor="middle" fill="var(--vi-ink)" fontSize="11" fontWeight="600" className="sans">
          {t('NWOG / NDOG anchor')}
        </text>

        {/* Bottom feed note bar */}
        <rect x="12" y="182" width="736" height="44" rx="8" fill="var(--vi-paper)" stroke="var(--vi-border)" />
        <text x="380" y="209" textAnchor="middle" fill="var(--vi-ink)" fontSize="12" fontWeight="600" className="sans">
          {t('Feed Rule: Always specify CME Globex (RTH vs. ETH) or OTC Spot FX Bid/Mid before labeling a gap.')}
        </text>
      </svg>
    </figure>
  );
};

export const VolumeImbalanceNwogDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="vi-card" data-vi-figure="nwog">
      <div className="vi-card-head">
        <div className="vi-card-title">
          <Clock size={16} aria-hidden="true" />
          <span>{t('NWOG & NDOG Session Settlement Map (New York Time, Synthetic)')}</span>
        </div>
      </div>
      <svg
        viewBox="0 0 760 250"
        className="vi-svg"
        role="img"
        aria-label={t('NWOG Friday close to Sunday open and NDOG RTH vs ETH settlement diagram')}
      >
        {/* Left: NWOG */}
        <rect x="12" y="12" width="360" height="226" rx="10" fill="var(--vi-paper)" stroke="var(--vi-border)" />
        <text x="192" y="38" textAnchor="middle" fill="var(--vi-ink)" fontSize="13" fontWeight="700" className="sans">
          {t('NWOG: Friday Close vs. Sunday Open')}
        </text>
        <rect x="34" y="84" width="316" height="72" rx="4" fill="var(--vi-amber-soft)" stroke="var(--vi-amber)" strokeDasharray="4 3" />
        <line x1="34" y1="120" x2="350" y2="120" stroke="var(--vi-accent)" strokeWidth="1.5" strokeDasharray="3 3" />
        <text x="192" y="114" textAnchor="middle" fill="var(--vi-accent)" fontSize="11" fontWeight="700" className="mono">
          50% CE = 20120.00
        </text>
        {/* Friday candle */}
        <line x1="88" y1="156" x2="88" y2="200" stroke="var(--vi-emerald)" strokeWidth="2.5" />
        <rect x="74" y="164" width="28" height="26" rx="3" fill="var(--vi-emerald)" />
        <text x="88" y="218" textAnchor="middle" fill="var(--vi-muted)" fontSize="10" className="mono">
          Fri 17:00 ET
        </text>
        {/* Sunday candle */}
        <line x1="296" y1="54" x2="296" y2="84" stroke="var(--vi-emerald)" strokeWidth="2.5" />
        <rect x="282" y="58" width="28" height="22" rx="3" fill="var(--vi-emerald)" />
        <text x="296" y="218" textAnchor="middle" fill="var(--vi-muted)" fontSize="10" className="mono">
          Sun 18:00 ET
        </text>
        <text x="192" y="146" textAnchor="middle" fill="var(--vi-amber)" fontSize="11" fontWeight="700" className="mono">
          20100.00 — 20140.00 (40 pts)
        </text>

        {/* Right: NDOG RTH vs ETH */}
        <rect x="388" y="12" width="360" height="226" rx="10" fill="var(--vi-paper)" stroke="var(--vi-border)" />
        <text x="568" y="38" textAnchor="middle" fill="var(--vi-ink)" fontSize="13" fontWeight="700" className="sans">
          {t('NDOG: RTH Cash Close vs. Overnight ETH')}
        </text>
        <rect x="410" y="84" width="316" height="72" rx="4" fill="var(--vi-cyan-soft)" stroke="var(--vi-cyan)" strokeDasharray="4 3" />
        {/* RTH Prev Close */}
        <rect x="444" y="162" width="24" height="28" rx="3" fill="var(--vi-emerald)" />
        <text x="456" y="218" textAnchor="middle" fill="var(--vi-muted)" fontSize="10" className="mono">
          16:00 ET
        </text>
        {/* Overnight ETH dotted trail */}
        <path
          d="M468 162 L515 138 L555 148 L605 110 L655 92"
          fill="none"
          stroke="var(--vi-cyan)"
          strokeWidth="2.5"
          strokeDasharray="5 4"
        />
        <text x="548" y="74" textAnchor="middle" fill="var(--vi-cyan)" fontSize="11" fontWeight="600" className="sans">
          {t('Overnight ETH traded here')}
        </text>
        {/* Next RTH Open */}
        <rect x="668" y="56" width="24" height="28" rx="3" fill="var(--vi-emerald)" />
        <text x="680" y="218" textAnchor="middle" fill="var(--vi-muted)" fontSize="10" className="mono">
          09:30 ET
        </text>
      </svg>
      <figcaption className="vi-caption">
        {t('Left (Synthetic NWOG): Friday 17:00 ET settlement to Sunday 18:00 ET open. Right (NDOG): RTH-only charts display a visual gap between 16:00 ET and 09:30 ET even though overnight ETH futures traded across that range.')}
      </figcaption>
    </figure>
  );
};

export const VolumeImbalanceSuspensionDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="vi-card" data-vi-figure="suspension">
      <div className="vi-card-head">
        <div className="vi-card-title">
          <Shield size={16} aria-hidden="true" />
          <span>{t('Suspension Block: Single Candle Framed by Dual VIs (Synthetic)')}</span>
        </div>
      </div>
      <svg
        viewBox="0 0 760 256"
        className="vi-svg"
        role="img"
        aria-label={t('Suspension Block diagram with Candle 2 suspended between Lower VI-1 and Upper VI-2')}
      >
        <rect x="12" y="12" width="736" height="232" rx="12" fill="var(--vi-paper)" stroke="var(--vi-border)" />
        {/* Upper VI-2 */}
        <rect x="120" y="76" width="460" height="36" rx="4" fill="var(--vi-cyan-soft)" stroke="var(--vi-cyan)" strokeDasharray="4 3" />
        <text x="505" y="98" textAnchor="middle" fill="var(--vi-cyan)" fontSize="11" fontWeight="700" className="sans">
          {t('Upper VI-2 (Body Gap)')}
        </text>
        {/* Lower VI-1 */}
        <rect x="120" y="142" width="460" height="36" rx="4" fill="var(--vi-accent-soft)" stroke="var(--vi-accent)" strokeDasharray="4 3" />
        <text x="505" y="164" textAnchor="middle" fill="var(--vi-accent)" fontSize="11" fontWeight="700" className="sans">
          {t('Lower VI-1 (Body Gap)')}
        </text>
        {/* Invalidation line */}
        <line x1="120" y1="178" x2="640" y2="178" stroke="var(--vi-crimson)" strokeWidth="1.5" strokeDasharray="5 3" />
        <text x="646" y="182" fill="var(--vi-crimson)" fontSize="10" fontWeight="700" className="sans">
          {t('Close Invalidation')}
        </text>

        {/* C1 */}
        <line x1="190" y1="150" x2="190" y2="216" stroke="var(--vi-emerald)" strokeWidth="2.5" />
        <rect x="174" y="178" width="32" height="28" rx="3" fill="var(--vi-emerald)" />
        <text x="190" y="232" textAnchor="middle" fill="var(--vi-muted)" fontSize="11" className="mono">
          C1
        </text>

        {/* C2 Suspended Candle */}
        <line x1="290" y1="84" x2="290" y2="162" stroke="var(--vi-amber)" strokeWidth="2.5" />
        <rect x="274" y="112" width="32" height="30" rx="3" fill="var(--vi-amber)" />
        <text x="290" y="232" textAnchor="middle" fill="var(--vi-amber)" fontSize="11" fontWeight="700" className="mono">
          C2
        </text>
        <text x="355" y="131" fill="var(--vi-ink)" fontSize="11" fontWeight="700" className="sans">
          {t('Suspended C2 Body')}
        </text>

        {/* C3 */}
        <line x1="390" y1="32" x2="390" y2="96" stroke="var(--vi-emerald)" strokeWidth="2.5" />
        <rect x="374" y="42" width="32" height="34" rx="3" fill="var(--vi-emerald)" />
        <text x="390" y="232" textAnchor="middle" fill="var(--vi-muted)" fontSize="11" className="mono">
          C3
        </text>
      </svg>
      <figcaption className="vi-caption">
        {t('Synthetic Suspension Block: C2 body [112–142] sits strictly separated from both C1 and C3 bodies while overlapping wicks hide the structure from standard outer-wick FVG scanners.')}
      </figcaption>
    </figure>
  );
};

interface PresetData {
  key: string;
  label: string;
  c1: CandleOhlc;
  c2: CandleOhlc;
  useC3: boolean;
  c3High: number;
  c3Low: number;
}

const PRESETS: PresetData[] = [
  {
    key: 'bull-vi',
    label: 'Bullish VI',
    c1: { open: 4994, high: 5003, low: 4992, close: 5000 },
    c2: { open: 5002, high: 5009, low: 4999.5, close: 5008 },
    useC3: false,
    c3High: 5012,
    c3Low: 5004,
  },
  {
    key: 'bear-vi',
    label: 'Bearish VI',
    c1: { open: 5012, high: 5014, low: 5002, close: 5006 },
    c2: { open: 5004, high: 5007, low: 4997, close: 4998 },
    useC3: false,
    c3High: 5001,
    c3Low: 4994,
  },
  {
    key: 'true-gap',
    label: 'True Opening Gap',
    c1: { open: 20085, high: 20102, low: 20080, close: 20100 },
    c2: { open: 20140, high: 20168, low: 20132, close: 20160 },
    useC3: false,
    c3High: 20175,
    c3Low: 20145,
  },
  {
    key: 'fvg',
    label: '3-Candle FVG',
    c1: { open: 18480, high: 18500, low: 18475, close: 18496 },
    c2: { open: 18496, high: 18534, low: 18494, close: 18530 },
    useC3: true,
    c3High: 18548,
    c3Low: 18518,
  },
  {
    key: 'overlap',
    label: 'Overlapping Bodies',
    c1: { open: 5000, high: 5008, low: 4998, close: 5006 },
    c2: { open: 5004, high: 5012, low: 5001, close: 5010 },
    useC3: false,
    c3High: 5014,
    c3Low: 5005,
  },
];

export const VolumeImbalanceCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [c1, setC1] = useState<CandleOhlc>(PRESETS[0].c1);
  const [c2, setC2] = useState<CandleOhlc>(PRESETS[0].c2);
  const [useC3, setUseC3] = useState(false);
  const [c3High, setC3High] = useState(5012);
  const [c3Low, setC3Low] = useState(5004);

  const res = classifyGapWithContext(c1, c2, useC3 ? { high: c3High, low: c3Low } : undefined);

  const updateC1 = (field: keyof CandleOhlc, val: string) => {
    const num = Number(val);
    if (!Number.isNaN(num)) setC1((prev) => ({ ...prev, [field]: num }));
  };

  const updateC2 = (field: keyof CandleOhlc, val: string) => {
    const num = Number(val);
    if (!Number.isNaN(num)) setC2((prev) => ({ ...prev, [field]: num }));
  };

  const applyPreset = (p: PresetData) => {
    setC1(p.c1);
    setC2(p.c2);
    setUseC3(p.useC3);
    setC3High(p.c3High);
    setC3Low(p.c3Low);
  };

  const displayLow = useC3 && res.fvgLow !== null ? res.fvgLow : res.activeGapLow;
  const displayHigh = useC3 && res.fvgHigh !== null ? res.fvgHigh : res.activeGapHigh;
  const displayWidth = useC3 && res.fvgWidth > 0 ? res.fvgWidth : res.width;
  const displayCe = useC3 && res.fvgMidpointCE !== null ? res.fvgMidpointCE : res.midpointCE;

  return (
    <figure className="vi-card" data-vi-figure="calculator">
      <div className="vi-card-head">
        <div className="vi-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Gap Classifier & 50% CE Calculator (Synthetic Inputs)')}</span>
        </div>
        {!staticOnly && (
          <div className="vi-btn-row">
            {PRESETS.map((p) => (
              <button key={p.key} type="button" className="vi-btn" onClick={() => applyPreset(p)}>
                {t(p.label)}
              </button>
            ))}
          </div>
        )}
      </div>

      {!staticOnly && (
        <>
          <div className="vi-calc-group-title">{t('Candle 1 (C1)')}</div>
          <div className="vi-calc-grid">
            {(['open', 'high', 'low', 'close'] as const).map((field) => (
              <label key={`c1-${field}`} className="vi-field">
                <span>{t(`C1 ${field.toUpperCase()}`)}</span>
                <input
                  type="number"
                  step="0.25"
                  value={c1[field]}
                  onChange={(e) => updateC1(field, e.target.value)}
                />
              </label>
            ))}
          </div>

          <div className="vi-calc-group-title">{t('Candle 2 (C2)')}</div>
          <div className="vi-calc-grid">
            {(['open', 'high', 'low', 'close'] as const).map((field) => (
              <label key={`c2-${field}`} className="vi-field">
                <span>{t(`C2 ${field.toUpperCase()}`)}</span>
                <input
                  type="number"
                  step="0.25"
                  value={c2[field]}
                  onChange={(e) => updateC2(field, e.target.value)}
                />
              </label>
            ))}
          </div>

          <div className="vi-btn-row" style={{ marginBottom: '0.8rem' }}>
            <button
              type="button"
              className={`vi-btn ${useC3 ? 'is-active' : ''}`}
              onClick={() => setUseC3((v) => !v)}
            >
              {t(useC3 ? 'Include Candle 3 (C3) FVG Check: ON' : 'Include Candle 3 (C3) FVG Check: OFF')}
            </button>
          </div>

          {useC3 && (
            <div className="vi-calc-grid">
              <label className="vi-field">
                <span>{t('C3 LOW')}</span>
                <input
                  type="number"
                  step="0.25"
                  value={c3Low}
                  onChange={(e) => setC3Low(Number(e.target.value) || 0)}
                />
              </label>
              <label className="vi-field">
                <span>{t('C3 HIGH')}</span>
                <input
                  type="number"
                  step="0.25"
                  value={c3High}
                  onChange={(e) => setC3High(Number(e.target.value) || 0)}
                />
              </label>
            </div>
          )}
        </>
      )}

      <div className="vi-metrics-row">
        <div className="vi-metric">
          <div className="vi-metric-label">{t('Classification')}</div>
          <div className="vi-metric-prose">{t(res.extendedLabel)}</div>
        </div>
        <div className="vi-metric">
          <div className="vi-metric-label">{t('Gap / VI Range')}</div>
          <div className="vi-metric-val">
            {displayLow !== null && displayHigh !== null ? (
              <bdi dir="ltr">{displayLow} – {displayHigh}</bdi>
            ) : (
              t('None')
            )}
          </div>
        </div>
        <div className="vi-metric">
          <div className="vi-metric-label">{t('Width (pts)')}</div>
          <div className="vi-metric-val"><bdi dir="ltr">{displayWidth}</bdi></div>
        </div>
        <div className="vi-metric">
          <div className="vi-metric-label">{t('50% CE Midpoint')}</div>
          <div className="vi-metric-val">{displayCe !== null ? <bdi dir="ltr">{displayCe}</bdi> : t('N/A')}</div>
        </div>
      </div>
    </figure>
  );
};

export const VolumeImbalanceChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const items = [
    'Confirm the feed and chart mode (CME ETH vs. RTH-only vs. OTC Spot FX Bid/Mid).',
    'Classify the exact geometry: 2-candle VI (overlapping wicks), 3-candle FVG, multi-candle Void, or True Gap.',
    'Record the settlement timestamp in New York time before marking any NWOG or NDOG.',
    'Check whether overlapping wicks conceal a dual-VI Suspension Block.',
    'Define the 50% Consequent Encroachment (CE) and exact close-based invalidation beforehand.',
    'Reject the myth that gaps always fill; verify broader liquidity and structure before acting.',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const pct = Math.round((checked.filter(Boolean).length / items.length) * 100);

  return (
    <figure className="vi-card" data-vi-figure="checklist">
      <div className="vi-card-head">
        <div className="vi-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate Pre-Session Gap & Void Audit Checklist')}</span>
        </div>
        <span className="vi-metric-val"><bdi dir="ltr">{pct}%</bdi></span>
      </div>
      <div className="vi-checklist">
        {items.map((item, idx) => (
          <label key={item} className="vi-check-item">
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
      <div className="vi-meter-track">
        <div className="vi-meter-fill" style={{ width: `${pct}%` }} />
      </div>
    </figure>
  );
};
