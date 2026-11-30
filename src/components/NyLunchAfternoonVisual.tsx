import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckSquare,
  Clock,
  Crosshair,
  GitBranch,
  PlayCircle,
  Sliders,
  Target,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { analyzeNyLunchAfternoonSession, type NySessionInputs } from '../utils/nyLunchAfternoonMath';

/* -------------------------------------------------------------------------- */
/* Figure 1 (hero): Colour-block Atlas Full NY Timeline SVG                   */
/* -------------------------------------------------------------------------- */
export const NyLunchAfternoonHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ny-card" data-ny-figure="hero">
      <div className="ny-card-head">
        <div className="ny-card-title">
          <Clock size={16} aria-hidden="true" />
          <span>{t('New York Intraday Atlas: Open, Lunch, PM Range & MOC Cutoffs')}</span>
        </div>
        <span className="ny-badge">{t('America/New_York')}</span>
      </div>
      <svg
        viewBox="0 0 760 250"
        className="ny-svg"
        role="img"
        aria-label={t('New York Open, Lunch, Afternoon Opening Range, Macro, MOC Cutoff and Globex Timeline')}
      >
        <rect x="10" y="10" width="740" height="230" rx="12" fill="var(--rr-paper)" stroke="var(--ny-border)" />

        {/* Axis bar */}
        <line x1="28" y1="158" x2="732" y2="158" stroke="var(--ny-border)" strokeWidth="2" />

        {/* Block 1: 09:30–12:00 AM Session */}
        <rect x="28" y="34" width="166" height="106" rx="8" fill="#2563eb14" stroke="#2563eb" strokeWidth="1.4" />
        <rect x="38" y="44" width="146" height="22" rx="5" fill="#2563eb" />
        <text x="111" y="59" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700" className="mono">
          09:30–12:00
        </text>
        <text x="111" y="84" textAnchor="middle" fill="var(--ny-ink)" fontSize="11.5" fontWeight="700">
          {t('Morning Session')}
        </text>
        <text x="111" y="103" textAnchor="middle" fill="var(--ny-muted)" fontSize="10">
          {t('09:30–10:30 1st Hour')}
        </text>
        <text x="111" y="121" textAnchor="middle" fill="#2563eb" fontSize="10" fontWeight="700">
          {t('Post-10:00 Swing')}
        </text>

        {/* Block 2: 12:00–13:30 NY Lunch */}
        <rect x="206" y="34" width="128" height="106" rx="8" fill="#d9770614" stroke="#d97706" strokeWidth="1.4" />
        <rect x="216" y="44" width="108" height="22" rx="5" fill="#d97706" />
        <text x="270" y="59" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700" className="mono">
          12:00–13:30
        </text>
        <text x="270" y="84" textAnchor="middle" fill="var(--ny-ink)" fontSize="11.5" fontWeight="700">
          {t('NY Lunch')}
        </text>
        <text x="270" y="103" textAnchor="middle" fill="var(--ny-muted)" fontSize="10">
          {t('11:50–12:10 Macro')}
        </text>
        <text x="270" y="121" textAnchor="middle" fill="#d97706" fontSize="10" fontWeight="700">
          {t('Balance / Retrace')}
        </text>

        {/* Block 3: 13:30–14:00 PM Opening Range */}
        <rect x="346" y="34" width="128" height="106" rx="8" fill="#05966914" stroke="#059669" strokeWidth="1.4" />
        <rect x="356" y="44" width="108" height="22" rx="5" fill="#059669" />
        <text x="410" y="59" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700" className="mono">
          13:30–14:00
        </text>
        <text x="410" y="84" textAnchor="middle" fill="var(--ny-ink)" fontSize="11.5" fontWeight="700">
          {t('PM Opening')}
        </text>
        <text x="410" y="103" textAnchor="middle" fill="var(--ny-muted)" fontSize="10">
          {t('13:10–13:30 Macro')}
        </text>
        <text x="410" y="121" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">
          {t('1st PM FVG Study')}
        </text>

        {/* Block 4: 14:50–15:10 Macro & 15:50 MOC Cutoff */}
        <rect x="486" y="34" width="136" height="106" rx="8" fill="#4f46e514" stroke="#4f46e5" strokeWidth="1.4" />
        <rect x="496" y="44" width="116" height="22" rx="5" fill="#4f46e5" />
        <text x="554" y="59" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700" className="mono">
          14:50–16:00
        </text>
        <text x="554" y="84" textAnchor="middle" fill="var(--ny-ink)" fontSize="11.5" fontWeight="700">
          {t('Final Cash Hour')}
        </text>
        <text x="554" y="103" textAnchor="middle" fill="var(--ny-muted)" fontSize="10">
          {t('14:50–15:10 Macro')}
        </text>
        <text x="554" y="121" textAnchor="middle" fill="#4f46e5" fontSize="10" fontWeight="700">
          {t('15:50 MOC Cutoff')}
        </text>

        {/* Block 5: 16:00–17:00 Futures Only */}
        <rect x="634" y="34" width="98" height="106" rx="8" fill="#e11d4814" stroke="#e11d48" strokeWidth="1.4" />
        <rect x="642" y="44" width="82" height="22" rx="5" fill="#e11d48" />
        <text x="683" y="59" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="700" className="mono">
          16:00–17:00
        </text>
        <text x="683" y="84" textAnchor="middle" fill="var(--ny-ink)" fontSize="11" fontWeight="700">
          {t('Post-Cash')}
        </text>
        <text x="683" y="103" textAnchor="middle" fill="var(--ny-muted)" fontSize="9.5">
          {t('Equities Closed')}
        </text>
        <text x="683" y="121" textAnchor="middle" fill="#e11d48" fontSize="9.5" fontWeight="700">
          {t('17:00 Globex Break')}
        </text>

        {/* Bottom clock markers */}
        <circle cx="28" cy="158" r="4" fill="#2563eb" />
        <text x="28" y="177" fill="var(--ny-ink)" fontSize="10" fontWeight="700" className="mono">09:30</text>
        <circle cx="206" cy="158" r="4" fill="#d97706" />
        <text x="206" y="177" fill="var(--ny-ink)" fontSize="10" fontWeight="700" className="mono">12:00</text>
        <circle cx="346" cy="158" r="4" fill="#059669" />
        <text x="346" y="177" fill="var(--ny-ink)" fontSize="10" fontWeight="700" className="mono">13:30</text>
        <circle cx="486" cy="158" r="4" fill="#4f46e5" />
        <text x="486" y="177" fill="var(--ny-ink)" fontSize="10" fontWeight="700" className="mono">14:50</text>
        <circle cx="622" cy="158" r="4" fill="#e11d48" />
        <text x="614" y="177" textAnchor="middle" fill="#e11d48" fontSize="10" fontWeight="700" className="mono">16:00</text>
        <circle cx="732" cy="158" r="4" fill="#e11d48" />
        <text x="732" y="177" textAnchor="end" fill="var(--ny-muted)" fontSize="10" fontWeight="700" className="mono">17:00</text>

        {/* Bottom legend */}
        <rect x="28" y="194" width="704" height="32" rx="6" fill="var(--ny-surface)" stroke="var(--ny-border)" />
        <text x="380" y="214" textAnchor="middle" fill="var(--ny-ink)" fontSize="11" fontWeight="600">
          {t('Carry frozen morning levels forward: 15:45–16:00 is an ICT study window; NYSE/Nasdaq MOC cutoff is 15:50 ET.')}
        </text>
      </svg>
      <figcaption className="ny-caption">
        {t('Synthetic session atlas: each New York window sets an observation boundary rather than an automatic reversal or entry signal.')}
      </figcaption>
    </figure>
  );
};

/* -------------------------------------------------------------------------- */
/* Figure 2 (post-ten): 110 -> 100 -> 104 Confirmed Post-10:00 Swing SVG      */
/* -------------------------------------------------------------------------- */
export const NyLunchAfternoonPostTenDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ny-card" data-ny-figure="post-ten">
      <div className="ny-card-head">
        <div className="ny-card-title">
          <Crosshair size={16} aria-hidden="true" />
          <span>{t('Post-10:00 Swing Confirmation vs. Fresh Low Continuation (110 → 100 → 104)')}</span>
        </div>
        <span className="ny-badge">{t('Worked Contrast')}</span>
      </div>
      <svg
        viewBox="0 0 760 255"
        className="ny-svg"
        role="img"
        aria-label={t('Comparison between confirmed post-10:00 swing high at 104 with 100 holding vs breaking below 100')}
      >
        {/* Left Panel: Confirmed Retracement Path */}
        <rect x="14" y="14" width="356" height="227" rx="10" fill="var(--rr-paper)" stroke="var(--ny-border)" />
        <rect x="26" y="26" width="332" height="26" rx="6" fill="#05966918" />
        <text x="192" y="43" textAnchor="middle" fill="#059669" fontSize="11.5" fontWeight="700">
          {t('Case A: 100 Holds → 104 Retracement Study')}
        </text>

        {/* Reference levels */}
        <line x1="34" y1="74" x2="346" y2="74" stroke="var(--ny-border)" strokeDasharray="4 4" />
        <text x="38" y="69" fill="var(--ny-muted)" fontSize="10" className="mono">110</text>
        <line x1="34" y1="120" x2="346" y2="120" stroke="#2563eb" strokeDasharray="5 3" strokeWidth="1.4" />
        <text x="344" y="114" textAnchor="end" fill="#2563eb" fontSize="10" fontWeight="700" className="mono">
          {t('104 Target (10:12 High)')}
        </text>
        <line x1="34" y1="184" x2="346" y2="184" stroke="#059669" strokeWidth="1.4" />
        <text x="38" y="198" fill="#059669" fontSize="10" fontWeight="700" className="mono">
          {t('100 Low Holds')}
        </text>

        {/* Price polyline */}
        <polyline
          fill="none"
          stroke="var(--ny-ink)"
          strokeWidth="2.4"
          points="56,74 114,184 156,120 184,142 222,174 268,148 326,122"
        />
        {/* 10:12 print marker & right-side confirmation */}
        <circle cx="156" cy="120" r="4.5" fill="#d97706" />
        <circle cx="184" cy="142" r="4.5" fill="#059669" />
        <rect x="194" y="76" width="144" height="22" rx="4" fill="#05966918" />
        <text x="266" y="91" textAnchor="middle" fill="#059669" fontSize="9.5" fontWeight="700">
          {t('Right-side confirms 104')}
        </text>
        <text x="192" y="224" textAnchor="middle" fill="var(--ny-muted)" fontSize="10.5">
          {t('104 is NOT usable at 10:12; wait for confirmation + response')}
        </text>

        {/* Right Panel: Fresh Low Invalidates Retracement */}
        <rect x="390" y="14" width="356" height="227" rx="10" fill="var(--rr-paper)" stroke="var(--ny-border)" />
        <rect x="402" y="26" width="332" height="26" rx="6" fill="#e11d4818" />
        <text x="568" y="43" textAnchor="middle" fill="#e11d48" fontSize="11.5" fontWeight="700">
          {t('Case B: Price Breaks 100 → Trend Continues')}
        </text>

        <line x1="410" y1="74" x2="722" y2="74" stroke="var(--ny-border)" strokeDasharray="4 4" />
        <text x="414" y="69" fill="var(--ny-muted)" fontSize="10" className="mono">110</text>
        <line x1="410" y1="120" x2="722" y2="120" stroke="#2563eb" strokeDasharray="5 3" strokeWidth="1.2" />
        <text x="720" y="114" textAnchor="end" fill="#2563eb" fontSize="10" className="mono">104</text>
        <line x1="410" y1="172" x2="722" y2="172" stroke="#e11d48" strokeWidth="1.4" />
        <text x="414" y="166" fill="#e11d48" fontSize="10" fontWeight="700" className="mono">
          {t('100 Breached')}
        </text>

        <polyline
          fill="none"
          stroke="var(--ny-ink)"
          strokeWidth="2.4"
          points="432,74 490,172 532,120 564,145 618,205 688,214"
        />
        <circle cx="618" cy="205" r="4.5" fill="#e11d48" />
        <text x="568" y="224" textAnchor="middle" fill="var(--ny-muted)" fontSize="10.5">
          {t('Clock alone cannot override a fresh low below 100')}
        </text>
      </svg>
      <figcaption className="ny-caption">
        {t('Left: a 10:12 high at 104 becomes an objective only after right-side confirmation and 100 holding. Right: breaking 100 invalidates the lunch-retracement story.')}
      </figcaption>
    </figure>
  );
};

/* -------------------------------------------------------------------------- */
/* Figure 3 (objective-context): 100->120 Reached vs 100->108 Open SVG        */
/* -------------------------------------------------------------------------- */
export const NyLunchAfternoonObjectiveDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ny-card" data-ny-figure="objective-context">
      <div className="ny-card-head">
        <div className="ny-card-title">
          <Target size={16} aria-hidden="true" />
          <span>{t('Identical 117–118 FVG Geometry Under Two Morning Contexts')}</span>
        </div>
        <span className="ny-badge">{t('Destination Filter')}</span>
      </div>
      <svg
        viewBox="0 0 760 245"
        className="ny-svg"
        role="img"
        aria-label={t('Comparing morning 100 to 120 objective reached versus morning 100 to 108 with 120 still open')}
      >
        {/* Left: Morning already reached 120 */}
        <rect x="14" y="14" width="356" height="217" rx="10" fill="var(--rr-paper)" stroke="var(--ny-border)" />
        <rect x="26" y="26" width="332" height="26" rx="6" fill="#d9770618" />
        <text x="192" y="43" textAnchor="middle" fill="#d97706" fontSize="11.5" fontWeight="700">
          {t('Morning 100 → 120: Objective Already Reached')}
        </text>
        <line x1="36" y1="74" x2="346" y2="74" stroke="#e11d48" strokeWidth="1.6" />
        <text x="344" y="68" textAnchor="end" fill="#e11d48" fontSize="10" fontWeight="700" className="mono">
          {t('120 Daily Objective Tagged')}
        </text>
        {/* Highlighted 117-118 FVG */}
        <rect x="190" y="96" width="142" height="22" fill="#d9770624" stroke="#d97706" strokeDasharray="3 3" />
        <polyline fill="none" stroke="var(--ny-ink)" strokeWidth="2.3" points="50,185 110,124 166,74 202,118 258,104 316,132" />
        <text x="261" y="156" textAnchor="middle" fill="#d97706" fontSize="10" fontWeight="700" className="mono">
          117–118 FVG
        </text>
        <text x="192" y="210" textAnchor="middle" fill="var(--ny-muted)" fontSize="10.5">
          {t('Destination already met; guard against treating 117–118 as fresh continuation')}
        </text>

        {/* Right: Morning stopped at 108, 120 still open */}
        <rect x="390" y="14" width="356" height="217" rx="10" fill="var(--rr-paper)" stroke="var(--ny-border)" />
        <rect x="402" y="26" width="332" height="26" rx="6" fill="#05966918" />
        <text x="568" y="43" textAnchor="middle" fill="#059669" fontSize="11.5" fontWeight="700">
          {t('Morning 100 → 108: 120 Objective Still Open')}
        </text>
        <line x1="412" y1="68" x2="722" y2="68" stroke="#059669" strokeDasharray="4 4" strokeWidth="1.6" />
        <text x="720" y="62" textAnchor="end" fill="#059669" fontSize="10" fontWeight="700" className="mono">
          {t('120 Target Open (+12 pts)')}
        </text>
        <rect x="572" y="102" width="136" height="22" fill="#05966924" stroke="#059669" strokeDasharray="3 3" />
        <polyline fill="none" stroke="var(--ny-ink)" strokeWidth="2.3" points="426,188 492,146 534,154 584,110 626,118 702,72" />
        <text x="646" y="144" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700" className="mono">
          117–118 FVG
        </text>
        <text x="568" y="210" textAnchor="middle" fill="var(--ny-muted)" fontSize="10.5">
          {t('Same 3-candle gap geometry; destination remains open above afternoon price')}
        </text>
      </svg>
      <figcaption className="ny-caption">
        {t('Identical three-candle geometry answers two different afternoon questions depending on whether the morning already reached 120.')}
      </figcaption>
    </figure>
  );
};

/* -------------------------------------------------------------------------- */
/* Figure 4 (branches): 116-119 Lunch Range 3-Path Atlas SVG                  */
/* -------------------------------------------------------------------------- */
export const NyLunchAfternoonBranchesDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ny-card" data-ny-figure="branches">
      <div className="ny-card-head">
        <div className="ny-card-title">
          <GitBranch size={16} aria-hidden="true" />
          <span>{t('Three Afternoon Paths Around the 116–119 Lunch Box')}</span>
        </div>
        <span className="ny-badge">{t('Close & Hold Test')}</span>
      </div>
      <svg
        viewBox="0 0 760 250"
        className="ny-svg"
        role="img"
        aria-label={t('Three paths around lunch 116 to 119: clean close 120 hold 119, wick 120 close 118 break 116, and persistent balance')}
      >
        {/* Path A */}
        <rect x="12" y="14" width="236" height="222" rx="10" fill="var(--rr-paper)" stroke="var(--ny-border)" />
        <rect x="22" y="24" width="216" height="24" rx="5" fill="#05966918" />
        <text x="130" y="40" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="700">
          {t('Path A: Close 120 + Hold 119')}
        </text>
        <rect x="28" y="106" width="204" height="58" fill="#4f46e512" stroke="#4f46e5" strokeDasharray="3 3" />
        <text x="34" y="101" fill="var(--ny-ink)" fontSize="9.5" fontWeight="700" className="mono">119 High</text>
        <text x="34" y="176" fill="var(--ny-muted)" fontSize="9.5" className="mono">116 Low</text>
        <polyline fill="none" stroke="#059669" strokeWidth="2.4" points="36,144 74,120 112,86 146,105 212,62" />
        <text x="130" y="200" textAnchor="middle" fill="var(--ny-ink)" fontSize="10" fontWeight="600">
          {t('Continuation if 119 fills;')}
        </text>
        <text x="130" y="216" textAnchor="middle" fill="var(--ny-muted)" fontSize="10">
          {t('120→124 direct = No Fill')}
        </text>

        {/* Path B */}
        <rect x="262" y="14" width="236" height="222" rx="10" fill="var(--rr-paper)" stroke="var(--ny-border)" />
        <rect x="272" y="24" width="216" height="24" rx="5" fill="#e11d4818" />
        <text x="380" y="40" textAnchor="middle" fill="#e11d48" fontSize="11" fontWeight="700">
          {t('Path B: Wick 120 / Break 116')}
        </text>
        <rect x="278" y="106" width="204" height="58" fill="#4f46e512" stroke="#4f46e5" strokeDasharray="3 3" />
        <text x="284" y="101" fill="var(--ny-ink)" fontSize="9.5" fontWeight="700" className="mono">119 High</text>
        <text x="284" y="176" fill="var(--ny-muted)" fontSize="9.5" className="mono">116 Low</text>
        <line x1="354" y1="74" x2="354" y2="112" stroke="#e11d48" strokeWidth="2" />
        <polyline fill="none" stroke="#e11d48" strokeWidth="2.4" points="286,144 326,120 354,116 406,154 466,196" />
        <text x="380" y="200" textAnchor="middle" fill="var(--ny-ink)" fontSize="10" fontWeight="600">
          {t('Wicks 120, closes 118,')}
        </text>
        <text x="380" y="216" textAnchor="middle" fill="var(--ny-muted)" fontSize="10">
          {t('then breaks 116 downward')}
        </text>

        {/* Path C */}
        <rect x="512" y="14" width="236" height="222" rx="10" fill="var(--rr-paper)" stroke="var(--ny-border)" />
        <rect x="522" y="24" width="216" height="24" rx="5" fill="#d9770618" />
        <text x="630" y="40" textAnchor="middle" fill="#d97706" fontSize="11" fontWeight="700">
          {t('Path C: Balance Until Expiry')}
        </text>
        <rect x="528" y="106" width="204" height="58" fill="#d9770612" stroke="#d97706" strokeDasharray="3 3" />
        <text x="534" y="101" fill="var(--ny-ink)" fontSize="9.5" fontWeight="700" className="mono">119 High</text>
        <text x="534" y="176" fill="var(--ny-muted)" fontSize="9.5" className="mono">116 Low</text>
        <polyline fill="none" stroke="#d97706" strokeWidth="2.4" points="536,136 574,114 612,150 652,120 694,146 720,132" />
        <text x="630" y="200" textAnchor="middle" fill="var(--ny-ink)" fontSize="10" fontWeight="600">
          {t('No confirmed breakout;')}
        </text>
        <text x="630" y="216" textAnchor="middle" fill="var(--ny-muted)" fontSize="10">
          {t('time expiry closes study flat')}
        </text>
      </svg>
      <figcaption className="ny-caption">
        {t('Write the required close and retest rules before afternoon candles print: balance inside 116–119 never tells you which edge breaks first.')}
      </figcaption>
    </figure>
  );
};

/* -------------------------------------------------------------------------- */
/* Figure 5 (sequence): Interactive 4-Stage AM-to-PM Session Simulator        */
/* -------------------------------------------------------------------------- */
export const NyLunchAfternoonSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [stage, setStage] = useState(0);

  const stages = [
    {
      title: '1. Freeze Morning Range & Objective',
      time: '09:30–12:00 ET',
      rule: 'Lock the 09:30–10:30 first-hour range, full 09:30–12:00 extremes, and whether the pre-open daily objective (e.g., 120) was already reached.',
      status: 'Context Frozen',
    },
    {
      title: '2. Map Lunch 116–119 & Macro',
      time: '11:50–13:30 ET',
      rule: 'Mark the midday box (116–119) and any confirmed post-10:00 swing. Treat 11:50–12:10 as an observation filter, not a reversal signal.',
      status: 'Midday Balance Mapped',
    },
    {
      title: '3. Evaluate 13:30–14:00 Break & Hold',
      time: '13:30–14:00 ET',
      rule: 'Carry morning references into the afternoon opening range. Distinguish a clean 120 close + 119 hold from a 120 wick fakeout back to 118.',
      status: 'Close/Hold Tested',
    },
    {
      title: '4. Apply 15:50 MOC & Expiry Rule',
      time: '14:50–16:00 ET',
      rule: 'Respect the 14:50–15:10 macro horizon, the 15:50 ET NYSE/Nasdaq MOC cutoff, and close unresolved intraday studies at your predeclared expiry.',
      status: 'Session Expired Cleanly',
    },
  ];

  const active = stages[stage];

  return (
    <figure className="ny-card" data-ny-figure="sequence">
      <div className="ny-card-head">
        <div className="ny-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Interactive 4-Stage AM-to-PM Session Simulator')}</span>
        </div>
        {!staticOnly && (
          <div className="ny-btn-row">
            {stages.map((s, idx) => (
              <button
                key={s.title}
                type="button"
                className={`ny-btn ${stage === idx ? 'is-active' : ''}`}
                onClick={() => setStage(idx)}
              >
                {t(`Stage ${idx + 1}`)}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="ny-seq-grid">
        {stages.map((s, idx) => (
          <div key={s.title} className={`ny-seq-step ${idx === stage ? 'is-current' : ''}`}>
            <div className="ny-seq-time mono">{t(s.time)}</div>
            <div className="ny-seq-title">{t(s.title)}</div>
          </div>
        ))}
      </div>

      <div className="ny-metric" style={{ marginTop: '0.85rem' }}>
        <div className="ny-metric-label">{t(active.status)} — <span className="mono">{t(active.time)}</span></div>
        <div className="ny-metric-val" style={{ fontSize: '0.92rem', fontWeight: 500, lineHeight: 1.55 }}>
          {t(active.rule)}
        </div>
      </div>

      <figcaption className="ny-caption">
        {t('Walk through all four handoff stages sequentially without jumping ahead to afternoon fills before morning references are frozen.')}
      </figcaption>
    </figure>
  );
};

/* -------------------------------------------------------------------------- */
/* Figure 6 (calculator): AM-to-PM Carryover & Cash-Expiry Calculator         */
/* -------------------------------------------------------------------------- */
const CALC_PRESETS: Array<{ label: string; values: NySessionInputs }> = [
  {
    label: '108 Open Objective + 120 Close',
    values: {
      morningLow: 100,
      morningObjective: 120,
      currentMorningLevel: 108,
      lunchLow: 116,
      lunchHigh: 119,
      testClosePrice: 120,
      nyHour: 13,
      nyMinute: 45,
    },
  },
  {
    label: '120 Objective Reached Chop',
    values: {
      morningLow: 100,
      morningObjective: 120,
      currentMorningLevel: 120,
      lunchLow: 116,
      lunchHigh: 119,
      testClosePrice: 117.5,
      nyHour: 14,
      nyMinute: 15,
    },
  },
  {
    label: '118 Wick Trap → 115',
    values: {
      morningLow: 100,
      morningObjective: 120,
      currentMorningLevel: 119,
      lunchLow: 116,
      lunchHigh: 119,
      testClosePrice: 115,
      nyHour: 15,
      nyMinute: 0,
    },
  },
  {
    label: '15:55 Late MOC Warning',
    values: {
      morningLow: 100,
      morningObjective: 120,
      currentMorningLevel: 118,
      lunchLow: 116,
      lunchHigh: 119,
      testClosePrice: 120,
      nyHour: 15,
      nyMinute: 55,
    },
  },
];

export const NyLunchAfternoonCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [inputs, setInputs] = useState<NySessionInputs>(CALC_PRESETS[0].values);

  const analysis = useMemo(() => analyzeNyLunchAfternoonSession(inputs), [inputs]);

  const updateNum = (field: keyof NySessionInputs, raw: string) => {
    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
      setInputs((prev) => ({ ...prev, [field]: parsed }));
    }
  };

  return (
    <figure className="ny-card" data-ny-figure="calculator">
      <div className="ny-card-head">
        <div className="ny-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('AM-to-PM Carryover, Lunch Breakout & Cash-Expiry Calculator')}</span>
        </div>
        {!staticOnly && (
          <div className="ny-btn-row">
            {CALC_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                className="ny-btn"
                onClick={() => setInputs(p.values)}
              >
                {t(p.label)}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="ny-calc-grid">
        <label className="ny-field">
          <span>{t('Morning Low')}</span>
          <input
            type="number"
            step="0.5"
            value={inputs.morningLow}
            disabled={staticOnly}
            onChange={(e) => updateNum('morningLow', e.target.value)}
          />
        </label>
        <label className="ny-field">
          <span>{t('Pre-Open Objective')}</span>
          <input
            type="number"
            step="0.5"
            value={inputs.morningObjective}
            disabled={staticOnly}
            onChange={(e) => updateNum('morningObjective', e.target.value)}
          />
        </label>
        <label className="ny-field">
          <span>{t('AM Level Reached')}</span>
          <input
            type="number"
            step="0.5"
            value={inputs.currentMorningLevel}
            disabled={staticOnly}
            onChange={(e) => updateNum('currentMorningLevel', e.target.value)}
          />
        </label>
        <label className="ny-field">
          <span>{t('Lunch Low / High')}</span>
          <div style={{ display: 'flex', gap: '0.35rem' }}>
            <input
              type="number"
              step="0.5"
              aria-label={t('Lunch Low')}
              value={inputs.lunchLow}
              disabled={staticOnly}
              onChange={(e) => updateNum('lunchLow', e.target.value)}
            />
            <input
              type="number"
              step="0.5"
              aria-label={t('Lunch High')}
              value={inputs.lunchHigh}
              disabled={staticOnly}
              onChange={(e) => updateNum('lunchHigh', e.target.value)}
            />
          </div>
        </label>
        <label className="ny-field">
          <span>{t('PM Test Close Price')}</span>
          <input
            type="number"
            step="0.5"
            value={inputs.testClosePrice}
            disabled={staticOnly}
            onChange={(e) => updateNum('testClosePrice', e.target.value)}
          />
        </label>
        <label className="ny-field">
          <span>{t('NY Clock (HH : MM ET)')}</span>
          <div style={{ display: 'flex', gap: '0.35rem' }}>
            <input
              type="number"
              min="12"
              max="16"
              aria-label={t('NY Hour')}
              value={inputs.nyHour}
              disabled={staticOnly}
              onChange={(e) => updateNum('nyHour', e.target.value)}
            />
            <input
              type="number"
              min="0"
              max="59"
              aria-label={t('NY Minute')}
              value={inputs.nyMinute}
              disabled={staticOnly}
              onChange={(e) => updateNum('nyMinute', e.target.value)}
            />
          </div>
        </label>
      </div>

      <div className="ny-metrics-row">
        <div className="ny-metric">
          <div className="ny-metric-label">{t('Morning Objective Progress')}</div>
          <div className="ny-metric-val mono">
            {analysis.completedPercent}% ({analysis.remainingDistance} {t('pts left')})
          </div>
        </div>
        <div className="ny-metric">
          <div className="ny-metric-label">{t('Active NY Sub-Window')}</div>
          <div className="ny-metric-val" style={{ fontSize: '0.9rem' }}>
            {t(analysis.activeWindowLabel)}
          </div>
        </div>
        <div className="ny-metric">
          <div className="ny-metric-label">{t('Lunch Midpoint / Width')}</div>
          <div className="ny-metric-val mono">
            {analysis.lunchMidpoint} ({analysis.lunchRangeWidth} {t('pts')})
          </div>
        </div>
        <div className="ny-metric">
          <div className="ny-metric-label">{t('Time Left Before 16:00 Cash Close')}</div>
          <div
            className="ny-metric-val mono"
            style={{
              color:
                analysis.expirySeverity === 'late-expiry' || analysis.expirySeverity === 'post-cash'
                  ? 'var(--ny-crimson)'
                  : analysis.expirySeverity === 'caution'
                    ? 'var(--ny-amber)'
                    : 'var(--ny-emerald)',
            }}
          >
            {analysis.minutesToCashClose > 0
              ? `${analysis.minutesToCashClose} ${t('min')}`
              : t('0 min (Cash Closed)')}
          </div>
        </div>
      </div>

      <div className="ny-calc-summary">
        <div>
          <strong>{t(analysis.branchLabel)}:</strong> {t(analysis.branchNote)}
        </div>
        <div style={{ marginTop: '0.35rem' }}>
          <strong>{t('Expiry & Horizon Check')}:</strong> {t(analysis.expiryGuidance)}
        </div>
      </div>

      <figcaption className="ny-caption">
        {t('Illustrative synthetic numbers: verify remaining morning target distance and remaining cash-session minutes before classifying an afternoon setup.')}
      </figcaption>
    </figure>
  );
};

/* -------------------------------------------------------------------------- */
/* Figure 7 (checklist): 3 Failure Branches + 6-Gate Pre-PM Checklist         */
/* -------------------------------------------------------------------------- */
const PRE_PM_GATES = [
  'Froze the 09:30–10:30 first-hour range and 09:30–12:00 morning range with exact timestamps',
  'Checked whether the pre-open daily objective (e.g., 120) was already reached during the morning',
  'Confirmed any post-10:00 prominent swing with completed right-side candles (never at the print minute)',
  'Defined close and retest rules around lunch boundaries (e.g., 116–119) before revealing afternoon bars',
  'Verified exchange holiday, early-close (13:00 ET), and 15:50 ET MOC/LOC rules for the actual product',
  'Recorded a strict intraday expiry time and refused to convert an unresolved close into an overnight hold',
];

export const NyLunchAfternoonChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const completedCount = PRE_PM_GATES.filter((_, idx) => checked[idx]).length;
  const pct = Math.round((completedCount / PRE_PM_GATES.length) * 100);

  return (
    <figure className="ny-card" data-ny-figure="checklist">
      <div className="ny-card-head">
        <div className="ny-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('Three Afternoon Failure Branches & 6-Gate Pre-PM Checklist')}</span>
        </div>
        <span className="ny-badge mono">{completedCount} / {PRE_PM_GATES.length}</span>
      </div>

      <div className="ny-failure-grid">
        <div className="ny-failure-box">
          <div className="ny-failure-head">
            <AlertTriangle size={14} aria-hidden="true" />
            <strong>{t('1. Hindsight Anchor Shift')}</strong>
          </div>
          <p>{t('Replacing the first confirmed post-10:00 swing with a deeper midday extreme after seeing the afternoon bounce.')}</p>
        </div>
        <div className="ny-failure-box">
          <div className="ny-failure-head">
            <Activity size={14} aria-hidden="true" />
            <strong>{t('2. Imaginary Fill on Direct Run')}</strong>
          </div>
          <p>{t('Logging a win at 119 or 118 when price moved straight from 120 to 124 without returning to your planned entry.')}</p>
        </div>
        <div className="ny-failure-box">
          <div className="ny-failure-head">
            <Clock size={14} aria-hidden="true" />
            <strong>{t('3. Silent Overnight Conversion')}</strong>
          </div>
          <p>{t('Extending a 15:55 intraday idea past cash close into an overnight hold instead of respecting the predeclared expiry.')}</p>
        </div>
      </div>

      <div className="ny-checklist" style={{ marginTop: '0.9rem' }}>
        {PRE_PM_GATES.map((item, idx) => (
          <label key={item} className="ny-check-item">
            <input
              type="checkbox"
              checked={!!checked[idx]}
              disabled={staticOnly}
              onChange={() => setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }))}
            />
            <span>{t(item)}</span>
          </label>
        ))}
      </div>

      <div className="ny-meter-track" aria-hidden="true">
        <div className="ny-meter-fill" style={{ width: `${pct}%` }} />
      </div>

      <figcaption className="ny-caption">
        {t('Complete all six pre-afternoon gates before logging a lunch or afternoon replay observation.')}
      </figcaption>
    </figure>
  );
};
