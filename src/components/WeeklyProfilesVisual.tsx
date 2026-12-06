import React, { useState } from 'react';
import {
  Activity,
  CheckSquare,
  Compass,
  PlayCircle,
  ShieldAlert,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { analyzeWeeklyProfilesScenario, type WedActionMode } from '../utils/weeklyProfilesMath';

export const WeeklyProfilesHeroDiagram: React.FC = () => {
  const { t, locale } = useTranslation();
  const isRtl = locale === 'ur';
  const textProps = {
    textAnchor: 'middle' as const,
    style: isRtl ? { direction: 'rtl' as const, unicodeBidi: 'plaintext' as const } : undefined,
  };
  return (
    <figure className="wp12-card" data-wp12-figure="hero">
      <div className="wp12-card-head">
        <div className="wp12-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('6 Bullish + 6 Bearish Weekly Profiles = 6 Mirror Scenario Pairs')}</span>
        </div>
        <span className="wp12-badge">{t('Scenarios Not Scripts')}</span>
      </div>
      <svg
        viewBox="0 0 720 225"
        className="wp12-svg"
        role="img"
        aria-label={t('Colour-block atlas comparing six bullish weekly profile templates on the left with their six bearish mirror templates on the right')}
      >
        <rect x="10" y="10" width="700" height="205" rx="10" fill="var(--rr-paper)" stroke="var(--wp12-border)" />

        <rect x="26" y="26" width="320" height="174" rx="8" fill="#05966912" stroke="#059669" />
        <text x="186" y="48" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="700">
          {t('6 Bullish Scenario Templates')}
        </text>
        <text x="186" y="72" fill="var(--wp12-ink)" fontSize="9.6" {...textProps}>{t('1. Classic Tue Low Expansion')}</text>
        <text x="186" y="94" fill="var(--wp12-ink)" fontSize="9.6" {...textProps}>{t('3. Extended Wed Low Expansion')}</text>
        <text x="186" y="116" fill="var(--wp12-ink)" fontSize="9.6" {...textProps}>{t('5. Wed Midweek Bullish Reversal')}</text>
        <text x="186" y="138" fill="var(--wp12-ink)" fontSize="9.6" {...textProps}>{t('7. Consolidation Thu Bull Reversal')}</text>
        <text x="186" y="160" fill="var(--wp12-ink)" fontSize="9.6" {...textProps}>{t('9. Consolidation Midweek Rally')}</text>
        <text x="186" y="182" fill="var(--wp12-amber)" fontSize="9.6" fontWeight="600" {...textProps}>{t('11. Seek & Destroy (Bull Bias / Sit Out)')}</text>

        <rect x="374" y="26" width="320" height="174" rx="8" fill="#e11d4812" stroke="#e11d48" />
        <text x="534" y="48" textAnchor="middle" fill="#e11d48" fontSize="11" fontWeight="700">
          {t('6 Bearish Mirror Templates')}
        </text>
        <text x="534" y="72" fill="var(--wp12-ink)" fontSize="9.6" {...textProps}>{t('2. Classic Tue High Expansion')}</text>
        <text x="534" y="94" fill="var(--wp12-ink)" fontSize="9.6" {...textProps}>{t('4. Extended Wed High Expansion')}</text>
        <text x="534" y="116" fill="var(--wp12-ink)" fontSize="9.6" {...textProps}>{t('6. Wed Midweek Bearish Reversal')}</text>
        <text x="534" y="138" fill="var(--wp12-ink)" fontSize="9.6" {...textProps}>{t('8. Consolidation Thu Bear Reversal')}</text>
        <text x="534" y="160" fill="var(--wp12-ink)" fontSize="9.6" {...textProps}>{t('10. Consolidation Midweek Decline')}</text>
        <text x="534" y="182" fill="var(--wp12-amber)" fontSize="9.6" fontWeight="600" {...textProps}>{t('12. Seek & Destroy (Bear Bias / Sit Out)')}</text>
      </svg>
      <figcaption className="wp12-caption">
        {t('Every bullish weekly profile has an exact bearish mirror; at Monday open, every one of the twelve paths stays provisional until Tuesday–Wednesday evidence confirms acceptance or rejection.')}
      </figcaption>
    </figure>
  );
};

export const WeeklyProfilesArchetypesDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="wp12-card" data-wp12-figure="archetypes">
      <div className="wp12-card-head">
        <div className="wp12-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Where the Weekly Extreme Shifts Across the 6 Pairs')}</span>
        </div>
        <span className="wp12-badge">{t('Timing Comparison')}</span>
      </div>
      <svg
        viewBox="0 0 720 210"
        className="wp12-svg"
        role="img"
        aria-label={t('Four schematic weekday timing curves showing Tuesday Extreme, Wednesday Midweek Reversal, Consolidation Thursday Reversal, and Seek and Destroy')}
      >
        <rect x="10" y="10" width="700" height="190" rx="10" fill="var(--rr-paper)" stroke="var(--wp12-border)" />

        <rect x="24" y="24" width="160" height="162" rx="8" fill="#05966912" stroke="#059669" />
        <text x="104" y="46" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="700">{t('Classic Tue')}</text>
        <polyline points="38,110 68,144 102,98 136,64 168,74" fill="none" stroke="#059669" strokeWidth="2.8" />
        <text x="104" y="172" textAnchor="middle" fill="var(--wp12-ink)" fontSize="8.8">{t('Tue sweep -> Wed/Thu run')}</text>

        <rect x="196" y="24" width="160" height="162" rx="8" fill="#7c3aed12" stroke="#7c3aed" />
        <text x="276" y="46" textAnchor="middle" fill="#7c3aed" fontSize="10" fontWeight="700">{t('Wed Reversal')}</text>
        <polyline points="210,128 244,88 276,62 310,114 342,146" fill="none" stroke="#7c3aed" strokeWidth="2.8" />
        <text x="276" y="172" textAnchor="middle" fill="var(--wp12-ink)" fontSize="8.8">{t('Wed sweep flips Mon–Tue')}</text>

        <rect x="368" y="24" width="160" height="162" rx="8" fill="#0891b212" stroke="#0891b2" />
        <text x="448" y="46" textAnchor="middle" fill="#0891b2" fontSize="10" fontWeight="700">{t('Thu Reversal')}</text>
        <polyline points="382,110 412,114 442,106 472,146 512,68" fill="none" stroke="#0891b2" strokeWidth="2.8" />
        <text x="448" y="172" textAnchor="middle" fill="var(--wp12-ink)" fontSize="8.8">{t('3-day range -> Thu trap')}</text>

        <rect x="540" y="24" width="156" height="162" rx="8" fill="#e11d4812" stroke="#e11d48" />
        <text x="618" y="46" textAnchor="middle" fill="#e11d48" fontSize="10" fontWeight="700">{t('Seek & Destroy')}</text>
        <polyline points="554,110 582,82 612,136 644,78 680,124" fill="none" stroke="#e11d48" strokeWidth="2.8" />
        <text x="618" y="172" textAnchor="middle" fill="var(--wp12-ink)" fontSize="8.8">{t('Both sides swept -> sit out')}</text>
      </svg>
      <figcaption className="wp12-caption">
        {t('Weekly extremes shift from Tuesday to Wednesday or Thursday depending on early-week compression and catalyst timing; Seek & Destroy clears stops on both sides.')}
      </figcaption>
    </figure>
  );
};

export const WeeklyProfilesWorkedDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="wp12-card" data-wp12-figure="worked">
      <div className="wp12-card-head">
        <div className="wp12-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Worked 100–120 Decision Tree: Same Tuesday, Two Opposite Wednesdays')}</span>
        </div>
        <span className="wp12-badge">{t('Synthetic Example')}</span>
      </div>
      <svg
        viewBox="0 0 720 220"
        className="wp12-svg"
        role="img"
        aria-label={t('Branching diagram showing Prior Week 100-120, Open 116, Monday 114-119, Tuesday exceeding 120, splitting into Wednesday acceptance below 120 versus holding above 120 to 124')}
      >
        <rect x="10" y="10" width="700" height="200" rx="10" fill="var(--rr-paper)" stroke="var(--wp12-border)" />

        <rect x="26" y="66" width="190" height="88" rx="8" fill="#0891b212" stroke="#0891b2" />
        <text x="121" y="90" textAnchor="middle" fill="#0891b2" fontSize="10" fontWeight="700">{t('Fixed Early Facts')}</text>
        <text x="121" y="110" textAnchor="middle" fill="var(--wp12-ink)" fontSize="9.2" className="mono">{t('Prior: 100–120 | Open: 116')}</text>
        <text x="121" y="128" textAnchor="middle" fill="var(--wp12-ink)" fontSize="9.2" className="mono">{t('Mon: 114–119 | Tue: > 120')}</text>

        <line x1="216" y1="95" x2="292" y2="62" stroke="#e11d48" strokeWidth="2" />
        <line x1="216" y1="125" x2="292" y2="158" stroke="#059669" strokeWidth="2" />

        <rect x="292" y="24" width="400" height="76" rx="8" fill="#e11d4812" stroke="#e11d48" />
        <text x="310" y="48" fill="#e11d48" fontSize="10.2" fontWeight="700">{t('Branch A: Wednesday Accepts Back Below 120')}</text>
        <text x="310" y="68" fill="var(--wp12-ink)" fontSize="9.2">{t('Bearish reversal thesis toward lower references (116 / 110 / 100) becomes testable.')}</text>
        <text x="310" y="86" fill="var(--wp12-muted)" fontSize="8.8">{t('Invalidation logged above Tuesday sweep extreme.')}</text>

        <rect x="292" y="120" width="400" height="76" rx="8" fill="#05966912" stroke="#059669" />
        <text x="310" y="144" fill="#059669" fontSize="10.2" fontWeight="700">{t('Branch B: Wednesday Holds > 120 and Runs to 124')}</text>
        <text x="310" y="164" fill="var(--wp12-ink)" fontSize="9.2">{t('Bullish continuation confirmed; calling Tuesday the weekly high was hindsight error.')}</text>
        <text x="310" y="182" fill="var(--wp12-muted)" fontSize="8.8">{t('Cancel bearish thesis immediately instead of fighting price discovery.')}</text>
      </svg>
      <figcaption className="wp12-caption">
        {t('Synthetic 100–120 study: record the exact time each scenario becomes plausible and the observation that cancels it rather than treating Tuesday as an inevitable extreme.')}
      </figcaption>
    </figure>
  );
};

export const WeeklyProfilesLimitsDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="wp12-card" data-wp12-figure="limits">
      <div className="wp12-card-head">
        <div className="wp12-card-title">
          <TrendingUp size={16} aria-hidden="true" />
          <span>{t('ATH Price Discovery & Friday Retracement Limits')}</span>
        </div>
        <span className="wp12-badge">{t('No Forced Ceilings')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="wp12-svg"
        role="img"
        aria-label={t('Comparison of all-time high continuation without left-side resistance versus conditional Friday retracement after completed expansion')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--wp12-border)" />

        <rect x="28" y="26" width="320" height="152" rx="8" fill="#7c3aed12" stroke="#7c3aed" />
        <text x="188" y="48" textAnchor="middle" fill="#7c3aed" fontSize="10.4" fontWeight="700">
          {t('All-Time High (ATH) Discovery')}
        </text>
        <line x1="48" y1="112" x2="328" y2="112" stroke="var(--wp12-amber)" strokeWidth="1.3" strokeDasharray="4 4" />
        <text x="52" y="106" fill="var(--wp12-amber)" fontSize="8.8" className="mono">{t('Old ATH (No Left-Side Ceiling Above)')}</text>
        <polyline points="52,150 116,124 182,92 252,68 314,56" fill="none" stroke="#059669" strokeWidth="2.8" />
        <text x="188" y="166" textAnchor="middle" fill="var(--wp12-ink)" fontSize="9">{t('Absence of prior high != reversal signal')}</text>

        <rect x="372" y="26" width="320" height="152" rx="8" fill="#0891b212" stroke="#0891b2" />
        <text x="532" y="48" textAnchor="middle" fill="#0891b2" fontSize="10.4" fontWeight="700">
          {t('Conditional Friday Retracement')}
        </text>
        <polyline points="396,148 456,112 518,68 576,84" fill="none" stroke="#059669" strokeWidth="2.6" />
        <polyline points="518,68 576,60 648,54" fill="none" stroke="#d97706" strokeWidth="2.2" strokeDasharray="4 4" />
        <text x="612" y="88" fill="#0891b2" fontSize="8.8">{t('Conditional pullback')}</text>
        <text x="612" y="48" fill="#d97706" fontSize="8.8">{t('Or strong close')}</text>
        <text x="532" y="166" textAnchor="middle" fill="var(--wp12-ink)" fontSize="9">{t('Keep both extensions and pullbacks in log')}</text>
      </svg>
      <figcaption className="wp12-caption">
        {t('Neither an all-time high nor the arrival of Friday forces a retracement; define the completed expansion and retracement anchor before logging.')}
      </figcaption>
    </figure>
  );
};

export const WeeklyProfilesCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [priorHigh, setPriorHigh] = useState(120);
  const [priorLow, setPriorLow] = useState(100);
  const [weeklyOpen, setWeeklyOpen] = useState(116);
  const [tueExt, setTueExt] = useState(122);
  const [currentPrice, setCurrentPrice] = useState(114);
  const [wedAction, setWedAction] = useState<WedActionMode>('accept-below-high');

  const analysis = analyzeWeeklyProfilesScenario({
    priorHigh,
    priorLow,
    weeklyOpen,
    tueExt,
    currentPrice,
    wedAction,
  });

  return (
    <figure className="wp12-card" data-wp12-figure="calculator">
      <div className="wp12-card-head">
        <div className="wp12-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Live Weekly Scenario & Invalidation Evaluator (Synthetic Units)')}</span>
        </div>
        <span className="wp12-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="wp12-controls">
          <label className="wp12-field">
            <span>{t('Prior Week High')}</span>
            <input type="number" value={priorHigh} onChange={(e) => setPriorHigh(Number(e.target.value))} />
          </label>
          <label className="wp12-field">
            <span>{t('Prior Week Low')}</span>
            <input type="number" value={priorLow} onChange={(e) => setPriorLow(Number(e.target.value))} />
          </label>
          <label className="wp12-field">
            <span>{t('Weekly Open')}</span>
            <input type="number" value={weeklyOpen} onChange={(e) => setWeeklyOpen(Number(e.target.value))} />
          </label>
          <label className="wp12-field">
            <span>{t('Tue Extreme')}</span>
            <input type="number" value={tueExt} onChange={(e) => setTueExt(Number(e.target.value))} />
          </label>
          <label className="wp12-field">
            <span>{t('Current Wed Price')}</span>
            <input type="number" value={currentPrice} onChange={(e) => setCurrentPrice(Number(e.target.value))} />
          </label>
          <label className="wp12-field">
            <span>{t('Wednesday Evidence')}</span>
            <select value={wedAction} onChange={(e) => setWedAction(e.target.value as WedActionMode)}>
              <option value="accept-below-high">{t('Accepts Back Below Prior High')}</option>
              <option value="hold-above-high">{t('Holds Above Prior High')}</option>
              <option value="inside-balance">{t('Balanced Inside Prior Range')}</option>
            </select>
          </label>
        </div>
      )}

      <div className="wp12-metrics">
        <div className="wp12-metric">
          <span className="wp12-metric-label">{t('Prior 50% Midpoint')}</span>
          <span className="wp12-metric-val">{analysis.valid ? analysis.priorMidpoint : '—'}</span>
        </div>
        <div className="wp12-metric">
          <span className="wp12-metric-label">{t('Invalidation Reference')}</span>
          <span className="wp12-metric-val">{analysis.valid ? analysis.invalidationLevel : '—'}</span>
        </div>
        <div className="wp12-metric">
          <span className="wp12-metric-label">{t('Next Weekly Reference')}</span>
          <span className="wp12-metric-val">
            {analysis.nextRefMode === 'reversal'
              ? `${analysis.nextRefValues[0]} (${t('Weekly Open')}) → ${analysis.nextRefValues[1]} → ${analysis.nextRefValues[2]}`
              : analysis.nextRefMode === 'midpoint'
                ? `${analysis.nextRefValues[0]} (${t('50% Midpoint')})`
                : analysis.nextRefMode === 'ext-up'
                  ? `${analysis.nextRefValues[0]} (${t('1.25 Extension')})`
                  : analysis.nextRefMode === 'ext-down'
                    ? `${analysis.nextRefValues[0]} (${t('-0.25 Extension')})`
                    : '—'}
          </span>
        </div>
      </div>

      <div className="wp12-note">
        <strong>{t('Active Scenario:')}</strong> {t(analysis.activeScenario)} — {t(analysis.openPositionKey)}
        {analysis.openPct !== null ? ` (${analysis.openPct}%)` : ''}.{' '}
        <strong>{t('Risk Note:')}</strong> {t(analysis.conflictWarning)}
      </div>
    </figure>
  );
};

export const WeeklyProfilesSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Weekly Map First',
      detail: 'Record prior week range, NWOG, current quadrant, and scheduled macro events before Monday London opens.',
    },
    {
      title: '2. Keep Both Branches Alive',
      detail: 'On Tuesday sweep of a prior high/low, write both reversal acceptance and continuation breakout criteria.',
    },
    {
      title: '3. Separate Daily Draw',
      detail: 'A weekly draw toward 100 never blocks an intraday bounce from 114 to 118; require matching intraday structure.',
    },
    {
      title: '4. Independent Scorekeeping',
      detail: 'Never use a weekly bias to widen an intraday stop; review weekly accuracy and intraday setups separately.',
    },
  ];

  return (
    <figure className="wp12-card" data-wp12-figure="sequence">
      <div className="wp12-card-head">
        <div className="wp12-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Connecting Weekly Context to an Intraday Plan')}</span>
        </div>
        <span className="wp12-badge">{t('4-Step Alignment')}</span>
      </div>
      <div className="wp12-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            className={`wp12-step-btn ${step === idx ? 'active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <strong>{t(item.title)}</strong>
          </button>
        ))}
      </div>
      <div className="wp12-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const WeeklyProfilesChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Deterministic 12-Script Myth',
      body: 'Treating the 12 profile names as fixed weekday timetables instead of conditional branches.',
    },
    {
      title: 'ATH Ceiling Fallacy',
      body: 'Shorting blindly at all-time highs simply because no higher historical level sits on the chart.',
    },
    {
      title: 'Weekly Stop Rescue',
      body: 'Widening or holding a busted intraday trade by citing a distant weekly objective.',
    },
  ];
  const gates = [
    'Prior week high/low, current quadrant, and NWOG logged before Monday session.',
    'Economic calendar (CPI, FOMC, NFP) and holiday hours flagged upfront.',
    'Both reversal acceptance and continuation breakout levels written before Tuesday sweep.',
    'Seek & Destroy two-sided whipsaw rule defined (stand aside if stops sweep both sides).',
    'Friday TGIF retracement evaluated only after a completed directional leg.',
    'Intraday entries carry their own timeframe-matched stop, target, and execution cost.',
  ];
  const [checked, setChecked] = useState<boolean[]>(gates.map((_, i) => i < 2));

  return (
    <figure className="wp12-card" data-wp12-figure="checklist">
      <div className="wp12-card-head">
        <div className="wp12-card-title">
          <ShieldAlert size={16} aria-hidden="true" />
          <span>{t('Three Weekly-Profile Traps & Six Verification Gates')}</span>
        </div>
        <span className="wp12-badge">{t('Audit Gate')}</span>
      </div>
      <div className="wp12-traps">
        {traps.map((tr) => (
          <div key={tr.title} className="wp12-trap-card">
            <div className="wp12-trap-title">{t(tr.title)}</div>
            <div className="wp12-trap-body">{t(tr.body)}</div>
          </div>
        ))}
      </div>
      <div className="wp12-check-list">
        {gates.map((g, i) => (
          <label key={g} className="wp12-check-item">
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
