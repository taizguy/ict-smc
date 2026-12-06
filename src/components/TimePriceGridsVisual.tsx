import React, { useState } from 'react';
import {
  Activity,
  CheckSquare,
  Compass,
  Grid,
  PlayCircle,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { analyzeTimePriceGrid } from '../utils/timePriceGridsMath';

export const TimePriceGridsHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="tpg-card" data-tpg-figure="hero">
      <div className="tpg-card-head">
        <div className="tpg-card-title">
          <Grid size={16} aria-hidden="true" />
          <span>{t('Quadrants (25%) & Octants (12.5%) Paired With Declared Time Windows')}</span>
        </div>
        <span className="tpg-badge">{t('Time x Price Matrix')}</span>
      </div>
      <svg
        viewBox="0 0 720 225"
        className="tpg-svg"
        role="img"
        aria-label={t('Colour-block atlas dividing a vertical 100 to 140 range into quadrants and octants intersected by a declared New York observation window')}
      >
        <rect x="10" y="10" width="700" height="205" rx="10" fill="var(--rr-paper)" stroke="var(--tpg-border)" />

        <rect x="280" y="28" width="170" height="162" rx="6" fill="#0891b214" stroke="#0891b2" strokeDasharray="4 3" />
        <text x="365" y="46" textAnchor="middle" fill="#0891b2" fontSize="9.5" fontWeight="700">{t('Declared Time Window')}</text>
        <text x="365" y="198" textAnchor="middle" fill="#0891b2" fontSize="8.8" className="mono">{t('09:30–10:30 ET')}</text>

        <line x1="120" y1="54" x2="670" y2="54" stroke="#e11d48" strokeWidth="1.8" />
        <text x="32" y="58" fill="#e11d48" fontSize="9" className="mono">100% (140)</text>

        <line x1="120" y1="88" x2="670" y2="88" stroke="#d97706" strokeWidth="1.4" strokeDasharray="5 3" />
        <text x="32" y="92" fill="#d97706" fontSize="9" className="mono">75% Q3 (130)</text>

        <line x1="120" y1="122" x2="670" y2="122" stroke="#7c3aed" strokeWidth="2" />
        <text x="32" y="126" fill="#7c3aed" fontSize="9" fontWeight="700" className="mono">50% CE (120)</text>

        <line x1="120" y1="156" x2="670" y2="156" stroke="#059669" strokeWidth="1.4" strokeDasharray="5 3" />
        <text x="32" y="160" fill="#059669" fontSize="9" className="mono">25% Q1 (110)</text>

        <line x1="120" y1="186" x2="670" y2="186" stroke="#059669" strokeWidth="1.8" />
        <text x="32" y="189" fill="#059669" fontSize="9" className="mono">0% Low (100)</text>

        <polyline points="140,174 220,140 315,156 390,104 490,74 630,62" fill="none" stroke="#059669" strokeWidth="2.8" />
        <circle cx="315" cy="156" r="5" fill="#7c3aed" />
        <text x="330" y="150" fill="var(--tpg-ink)" fontSize="8.8" fontWeight="600">{t('Price + Time Touch')}</text>
      </svg>
      <figcaption className="tpg-caption">
        {t('Price grids locate horizontal fractions (where) while time windows separate session phases (when); neither forces a guaranteed reversal.')}
      </figcaption>
    </figure>
  );
};

export const TimePriceGridsFormulaDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="tpg-card" data-tpg-figure="formula">
      <div className="tpg-card-head">
        <div className="tpg-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Worked 100–140 Octants & Geometric FVG Overlap (124–126)')}</span>
        </div>
        <span className="tpg-badge">{t('Step = 5 Units')}</span>
      </div>
      <svg
        viewBox="0 0 720 210"
        className="tpg-svg"
        role="img"
        aria-label={t('Numeric scale from 100 to 140 showing quadrants at 110, 120, 130, eighths at 105, 115, 125, 135, and an FVG 124 to 126 overlapping 125')}
      >
        <rect x="10" y="10" width="700" height="190" rx="10" fill="var(--rr-paper)" stroke="var(--tpg-border)" />

        <rect x="52" y="28" width="290" height="154" rx="8" fill="#7c3aed10" stroke="#7c3aed" />
        <text x="197" y="48" textAnchor="middle" fill="#7c3aed" fontSize="10.2" fontWeight="700">{t('Range 100–140 (Width = 40)')}</text>
        <text x="72" y="74" fill="var(--tpg-ink)" fontSize="9.2" className="mono">{t('100% = 140  |  87.5% = 135')}</text>
        <text x="72" y="96" fill="#d97706" fontSize="9.2" fontWeight="700" className="mono">{t('75% = 130   |  62.5% = 125')}</text>
        <text x="72" y="118" fill="#7c3aed" fontSize="9.2" fontWeight="700" className="mono">{t('50% = 120   |  37.5% = 115')}</text>
        <text x="72" y="140" fill="#059669" fontSize="9.2" fontWeight="700" className="mono">{t('25% = 110   |  12.5% = 105')}</text>
        <text x="72" y="162" fill="var(--tpg-ink)" fontSize="9.2" className="mono">{t('0% = 100 | 1/8 step = 5')}</text>

        <rect x="368" y="28" width="324" height="154" rx="8" fill="#0891b210" stroke="#0891b2" />
        <text x="530" y="48" textAnchor="middle" fill="#0891b2" fontSize="10.2" fontWeight="700">{t('FVG 124–126 Overlapping Octant 125')}</text>
        <rect x="404" y="84" width="252" height="36" rx="4" fill="#0891b224" stroke="#0891b2" />
        <line x1="392" y1="102" x2="668" y2="102" stroke="#d97706" strokeWidth="1.8" strokeDasharray="4 3" />
        <rect x="444" y="92" width="172" height="20" rx="4" fill="var(--rr-paper)" />
        <text x="530" y="77" textAnchor="middle" fill="var(--tpg-ink)" fontSize="9" className="mono">{t('FVG Top: 126')}</text>
        <text x="530" y="105" textAnchor="middle" fill="#d97706" fontSize="9.4" fontWeight="700" className="mono">{t('62.5% Octant = 125.00')}</text>
        <text x="530" y="136" textAnchor="middle" fill="var(--tpg-ink)" fontSize="9" className="mono">{t('FVG Bottom: 124')}</text>
        <text x="530" y="164" textAnchor="middle" fill="var(--tpg-muted)" fontSize="8.8">{t('Geometric overlap—still requires wider context')}</text>
      </svg>
      <figcaption className="tpg-caption">
        {t('Using L + f(H − L), an FVG spanning 124–126 aligns cleanly with the 125 (62.5%) octant; log the gap’s own creation alongside context rather than treating overlap as proof.')}
      </figcaption>
    </figure>
  );
};

export const TimePriceGridsAnchorDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="tpg-card" data-tpg-figure="anchor">
      <div className="tpg-card-head">
        <div className="tpg-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Anchor Sensitivity: Price 132 in 100–140 vs. 100–180')}</span>
        </div>
        <span className="tpg-badge">{t('Same Price, Opposite Zone')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="tpg-svg"
        role="img"
        aria-label={t('Side by side bars showing price 132 at 80% upper quarter in a 100 to 140 range versus 40% below equilibrium in a 100 to 180 range')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--tpg-border)" />

        <rect x="28" y="26" width="320" height="152" rx="8" fill="#e11d4810" stroke="#e11d48" />
        <text x="188" y="48" textAnchor="middle" fill="#e11d48" fontSize="10.2" fontWeight="700">{t('Anchor A: Range 100–140')}</text>
        <text x="188" y="76" textAnchor="middle" fill="var(--tpg-ink)" fontSize="9.2" className="mono">{t('50% Midpoint = 120 | 75% Q3 = 130')}</text>
        <rect x="64" y="92" width="248" height="28" rx="6" fill="#e11d4822" />
        <text x="188" y="110" textAnchor="middle" fill="#e11d48" fontSize="9.6" fontWeight="700" className="mono">{t('Price 132 = 80% (Upper Quarter Premium)')}</text>
        <text x="188" y="156" textAnchor="middle" fill="var(--tpg-muted)" fontSize="8.8">{t('Reads as expensive relative to 140 top')}</text>

        <rect x="372" y="26" width="320" height="152" rx="8" fill="#05966910" stroke="#059669" />
        <text x="532" y="48" textAnchor="middle" fill="#059669" fontSize="10.2" fontWeight="700">{t('Anchor B: Range 100–180')}</text>
        <text x="532" y="76" textAnchor="middle" fill="var(--tpg-ink)" fontSize="9.2" className="mono">{t('50% Midpoint = 140 | 25% Q1 = 120')}</text>
        <rect x="408" y="92" width="248" height="28" rx="6" fill="#05966922" />
        <text x="532" y="110" textAnchor="middle" fill="#059669" fontSize="9.6" fontWeight="700" className="mono">{t('Price 132 = 40% (Below Equilibrium)')}</text>
        <text x="532" y="156" textAnchor="middle" fill="var(--tpg-muted)" fontSize="8.8">{t('Same 132 price—only the high anchor moved')}</text>
      </svg>
      <figcaption className="tpg-caption">
        {t('Price 132 did not move between the left and right panels; shifting the upper anchor from 140 to 180 flipped it from upper-quarter premium to discount.')}
      </figcaption>
    </figure>
  );
};

export const TimePriceGridsIntervalsDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="tpg-card" data-tpg-figure="intervals">
      <div className="tpg-card-head">
        <div className="tpg-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Candle Interval Separation (O=112, C=128, L=100, H=140)')}</span>
        </div>
        <span className="tpg-badge">{t('3 Distinct Midpoints')}</span>
      </div>
      <svg
        viewBox="0 0 720 220"
        className="tpg-svg"
        role="img"
        aria-label={t('Single candlestick Open 112 Close 128 Low 100 High 140 annotated with upper wick midpoint 134, body and full candle midpoint 120, and lower wick midpoint 106')}
      >
        <rect x="10" y="10" width="700" height="200" rx="10" fill="var(--rr-paper)" stroke="var(--tpg-border)" />

        <line x1="150" y1="34" x2="150" y2="188" stroke="#059669" strokeWidth="3" />
        <rect x="128" y="80" width="44" height="62" rx="4" fill="#059669" />
        <text x="106" y="40" textAnchor="end" fill="var(--tpg-ink)" fontSize="9" className="mono">H = 140</text>
        <text x="106" y="84" textAnchor="end" fill="var(--tpg-ink)" fontSize="9" className="mono">C = 128</text>
        <text x="106" y="142" textAnchor="end" fill="var(--tpg-ink)" fontSize="9" className="mono">O = 112</text>
        <text x="106" y="188" textAnchor="end" fill="var(--tpg-ink)" fontSize="9" className="mono">L = 100</text>

        <rect x="240" y="30" width="440" height="44" rx="6" fill="#d9770614" stroke="#d97706" />
        <text x="256" y="50" fill="#d97706" fontSize="9.6" fontWeight="700" className="mono">{t('Upper Wick (128–140) -> CE = 134')}</text>
        <text x="256" y="66" fill="var(--tpg-muted)" fontSize="8.6">{t('Measures rejection inside top shadow only')}</text>

        <rect x="240" y="86" width="440" height="48" rx="6" fill="#7c3aed14" stroke="#7c3aed" />
        <text x="256" y="107" fill="#7c3aed" fontSize="9.6" fontWeight="700" className="mono">{t('Body (112–128) CE = 120 | Full (100–140) CE = 120')}</text>
        <text x="256" y="124" fill="var(--tpg-muted)" fontSize="8.6">{t('Coincide numerically here because wicks are equal (12 each)—differ otherwise')}</text>

        <rect x="240" y="146" width="440" height="44" rx="6" fill="#0891b214" stroke="#0891b2" />
        <text x="256" y="166" fill="#0891b2" fontSize="9.6" fontWeight="700" className="mono">{t('Lower Wick (100–112) -> CE = 106')}</text>
        <text x="256" y="182" fill="var(--tpg-muted)" fontSize="8.6">{t('Measures support/retest inside bottom shadow only')}</text>
      </svg>
      <figcaption className="tpg-caption">
        {t('Always specify whether a 50% CE measurement covers a wick, a body, or the full candle high–low span.')}
      </figcaption>
    </figure>
  );
};

export const TimePriceGridsCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [low, setLow] = useState(100);
  const [high, setHigh] = useState(140);
  const [open, setOpen] = useState(112);
  const [close, setClose] = useState(128);
  const [currentPrice, setCurrentPrice] = useState(132);

  const analysis = analyzeTimePriceGrid({ low, high, open, close, currentPrice });

  return (
    <figure className="tpg-card" data-tpg-figure="calculator">
      <div className="tpg-card-head">
        <div className="tpg-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Live Quadrant, Octant & Candle-Interval Calculator (Synthetic Units)')}</span>
        </div>
        <span className="tpg-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="tpg-controls">
          <label className="tpg-field">
            <span>{t('Range Low (L)')}</span>
            <input type="number" value={low} onChange={(e) => setLow(Number(e.target.value))} />
          </label>
          <label className="tpg-field">
            <span>{t('Range High (H)')}</span>
            <input type="number" value={high} onChange={(e) => setHigh(Number(e.target.value))} />
          </label>
          <label className="tpg-field">
            <span>{t('Candle Open')}</span>
            <input type="number" value={open} onChange={(e) => setOpen(Number(e.target.value))} />
          </label>
          <label className="tpg-field">
            <span>{t('Candle Close')}</span>
            <input type="number" value={close} onChange={(e) => setClose(Number(e.target.value))} />
          </label>
          <label className="tpg-field">
            <span>{t('Test Price')}</span>
            <input type="number" value={currentPrice} onChange={(e) => setCurrentPrice(Number(e.target.value))} />
          </label>
        </div>
      )}

      <div className="tpg-metrics">
        <div className="tpg-metric">
          <span className="tpg-metric-label">{t('Full Midpoint (50% CE)')}</span>
          <span className="tpg-metric-val">{analysis.valid ? analysis.fullMidpoint : '—'}</span>
        </div>
        <div className="tpg-metric">
          <span className="tpg-metric-label">{t('Body / Upper / Lower Wick CE')}</span>
          <span className="tpg-metric-val">
            {analysis.valid ? `${analysis.bodyMidpoint} / ${analysis.upperWickMidpoint} / ${analysis.lowerWickMidpoint}` : '—'}
          </span>
        </div>
        <div className="tpg-metric">
          <span className="tpg-metric-label">{t('Test Price Position')}</span>
          <span className="tpg-metric-val">{analysis.valid ? `${analysis.pricePct}%` : '—'}</span>
        </div>
      </div>

      {analysis.valid && (
        <div className="tpg-note">
          <strong>{t('Zone:')}</strong> {t(analysis.zoneLabel)}.{' '}
          <strong>{t('Nearest Grid Line:')}</strong> {t(analysis.nearestLevel?.label || '')} ({analysis.nearestLevel?.price}).{' '}
          <strong>{t('Quadrants (25/50/75):')}</strong>{' '}
          {analysis.levels.filter((l) => l.kind === 'quadrant' || l.kind === 'midpoint').map((l) => l.price).join(' / ')}.
        </div>
      )}
    </figure>
  );
};

export const TimePriceGridsSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Lock Price Anchor First',
      detail: 'Select the pre-existing swing range, gap, body, or wick before drawing 25/50/75% lines—never adjust anchors mid-trade.',
    },
    {
      title: '2. Name the Interval Type',
      detail: 'Specify in writing whether CE refers to the body, upper wick, lower wick, or full high–low range.',
    },
    {
      title: '3. Declare the Time Window',
      detail: 'Pair the grid with a stated America/New_York window (such as 09:30–10:30 or 15:15–15:45) before touches happen.',
    },
    {
      title: '4. Log All Qualifying Touches',
      detail: 'Record both body-respect turns and failed line crosses equally so hindsight does not curate only winning lines.',
    },
  ];

  return (
    <figure className="tpg-card" data-tpg-figure="sequence">
      <div className="tpg-card-head">
        <div className="tpg-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Pre-Declared Time & Price Grid Workflow')}</span>
        </div>
        <span className="tpg-badge">{t('4-Step Protocol')}</span>
      </div>
      <div className="tpg-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            className={`tpg-step-btn ${step === idx ? 'active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <strong>{t(item.title)}</strong>
          </button>
        ))}
      </div>
      <div className="tpg-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const TimePriceGridsChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Line-Saturation Illusion',
      body: 'Drawing 16ths, wicks, bodies, and overlapping ranges until every chart bounce touches some line.',
    },
    {
      title: 'Retroactive Anchor Swapping',
      body: 'Moving High from 140 to 180 after the move to rebrand an entry at 132 from premium to discount.',
    },
    {
      title: 'End-of-Day Morning Grids',
      body: 'Subdividing the finished daily high and low to explain a 09:45 setup before that extreme existed.',
    },
  ];
  const gates = [
    'Range Low L and High H locked from completed history before the session window begins.',
    'Quadrant levels verified with L + f(H − L); eighths added only for an explicit question.',
    'Interval type labeled clearly (full candle vs. body vs. upper/lower wick CE).',
    'Observation window declared in DST-aware America/New_York time prior to price touch.',
    'Body close vs. wick rejection rules kept consistent across winning and losing examples.',
    'Geometric overlap (e.g., FVG on 62.5% octant) evaluated alongside draw on liquidity.',
  ];
  const [checked, setChecked] = useState<boolean[]>(gates.map((_, i) => i < 2));

  return (
    <figure className="tpg-card" data-tpg-figure="checklist">
      <div className="tpg-card-head">
        <div className="tpg-card-title">
          <ShieldAlert size={16} aria-hidden="true" />
          <span>{t('Three Grid-Fitting Traps & Six Audit Gates')}</span>
        </div>
        <span className="tpg-badge">{t('Audit Gate')}</span>
      </div>
      <div className="tpg-traps">
        {traps.map((tr) => (
          <div key={tr.title} className="tpg-trap-card">
            <div className="tpg-trap-title">{t(tr.title)}</div>
            <div className="tpg-trap-body">{t(tr.body)}</div>
          </div>
        ))}
      </div>
      <div className="tpg-check-list">
        {gates.map((g, i) => (
          <label key={g} className="tpg-check-item">
            <input
              type="checkbox"
              disabled={staticOnly}
              checked={checked[i]}
              onChange={() => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)))}
            />
            <CheckSquare size={15} aria-hidden="true" />
            <span>{t(g)}</span>
          </label>
        ))}
      </div>
    </figure>
  );
};
