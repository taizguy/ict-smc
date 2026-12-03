import React, { useState } from 'react';
import {
  Activity,
  Calendar,
  CheckSquare,
  Compass,
  PlayCircle,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { analyzeWeeklyProfile, type WeeklyNewsSchedule } from '../utils/weeklyProfileMath';

export const WeeklyProfileHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="wp-card" data-wp-figure="hero">
      <div className="wp-card-head">
        <div className="wp-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Weekly Candle OHLC Summary vs. 5-Day Intraday Path')}</span>
        </div>
        <span className="wp-badge">{t('Time-Order Check')}</span>
      </div>
      <svg
        viewBox="0 0 720 230"
        className="wp-svg"
        role="img"
        aria-label={t('Side-by-side comparison showing one completed weekly candle hiding weekday order alongside five Monday-to-Friday daily bars')}
      >
        <rect x="10" y="10" width="700" height="210" rx="10" fill="var(--rr-paper)" stroke="var(--wp-border)" />

        <rect x="26" y="28" width="212" height="174" rx="8" fill="#7c3aed12" stroke="#7c3aed" />
        <text x="132" y="50" textAnchor="middle" fill="#7c3aed" fontSize="11" fontWeight="700">
          {t('1 Weekly OHLC Bar')}
        </text>
        <line x1="132" y1="68" x2="132" y2="168" stroke="#059669" strokeWidth="2.5" />
        <rect x="114" y="88" width="36" height="58" rx="4" fill="#059669" />
        <text x="158" y="75" fill="var(--wp-ink)" fontSize="9.2" className="mono">HOW</text>
        <text x="158" y="96" fill="var(--wp-ink)" fontSize="9.2" className="mono">Close</text>
        <text x="158" y="144" fill="var(--wp-ink)" fontSize="9.2" className="mono">Open</text>
        <text x="158" y="168" fill="var(--wp-ink)" fontSize="9.2" className="mono">LOW</text>
        <text x="132" y="190" textAnchor="middle" fill="var(--wp-muted)" fontSize="9.2">
          {t('Weekday order is hidden')}
        </text>

        <rect x="256" y="28" width="438" height="174" rx="8" fill="#0891b20e" stroke="#0891b2" />
        <text x="475" y="50" textAnchor="middle" fill="#0891b2" fontSize="11" fontWeight="700">
          {t('5 Daily Sessions Assemble the Same OHLC')}
        </text>

        <line x1="274" y1="142" x2="676" y2="142" stroke="var(--wp-accent)" strokeWidth="1.2" strokeDasharray="4 4" />
        <text x="278" y="136" fill="var(--wp-accent)" fontSize="8.8" className="mono">
          {t('Sun 18:00 Open')}
        </text>

        {/* Mon */}
        <line x1="312" y1="126" x2="312" y2="156" stroke="var(--wp-muted)" strokeWidth="2" />
        <rect x="300" y="134" width="24" height="14" rx="2" fill="#e11d48" />
        <text x="312" y="176" textAnchor="middle" fill="var(--wp-ink)" fontSize="9.5">{t('Mon')}</text>

        {/* Tue */}
        <line x1="392" y1="120" x2="392" y2="172" stroke="#059669" strokeWidth="2" />
        <rect x="380" y="128" width="24" height="28" rx="2" fill="#059669" />
        <text x="392" y="188" textAnchor="middle" fill="#059669" fontSize="8.8" fontWeight="700">{t('Tue LOW?')}</text>

        {/* Wed */}
        <line x1="472" y1="92" x2="472" y2="134" stroke="#059669" strokeWidth="2" />
        <rect x="460" y="98" width="24" height="30" rx="2" fill="#059669" />
        <text x="472" y="176" textAnchor="middle" fill="var(--wp-ink)" fontSize="9.5">{t('Wed')}</text>

        {/* Thu */}
        <line x1="552" y1="70" x2="552" y2="104" stroke="#059669" strokeWidth="2" />
        <rect x="540" y="76" width="24" height="22" rx="2" fill="#059669" />
        <text x="552" y="176" textAnchor="middle" fill="var(--wp-ink)" fontSize="9.5">{t('Thu')}</text>

        {/* Fri */}
        <line x1="632" y1="74" x2="632" y2="96" stroke="#d97706" strokeWidth="2" />
        <rect x="620" y="79" width="24" height="12" rx="2" fill="#d97706" />
        <text x="632" y="176" textAnchor="middle" fill="var(--wp-ink)" fontSize="9.5">{t('Fri')}</text>
      </svg>
      <figcaption className="wp-caption">
        {t('A completed weekly candle shows Open, High, Low, and Close, while daily and session bars reveal whether Monday, Tuesday, Wednesday, or Friday printed the actual extreme.')}
      </figcaption>
    </figure>
  );
};

export const WeeklyProfileTemplatesDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="wp-card" data-wp-figure="templates">
      <div className="wp-card-head">
        <div className="wp-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Four Competing Weekly Profile Archetypes')}</span>
        </div>
        <span className="wp-badge">{t('Scenarios Not Promises')}</span>
      </div>
      <svg
        viewBox="0 0 720 215"
        className="wp-svg"
        role="img"
        aria-label={t('Four schematic Monday to Friday price paths: Classic Expansion, Midweek Reversal, Pre-NFP Consolidation, and Two-Sided Seek and Destroy')}
      >
        <rect x="10" y="10" width="700" height="195" rx="10" fill="var(--rr-paper)" stroke="var(--wp-border)" />

        {/* 1 Classic */}
        <rect x="24" y="26" width="160" height="162" rx="8" fill="#05966912" stroke="#059669" />
        <text x="104" y="48" textAnchor="middle" fill="#059669" fontSize="10.4" fontWeight="700">{t('Classic Expansion')}</text>
        <polyline points="38,118 66,144 98,104 134,68 168,78" fill="none" stroke="#059669" strokeWidth="2.8" />
        <text x="104" y="174" textAnchor="middle" fill="var(--wp-ink)" fontSize="9">{t('Early sweep -> Wed–Thu run')}</text>

        {/* 2 Midweek Reversal */}
        <rect x="196" y="26" width="160" height="162" rx="8" fill="#7c3aed12" stroke="#7c3aed" />
        <text x="276" y="48" textAnchor="middle" fill="#7c3aed" fontSize="10.4" fontWeight="700">{t('Midweek Reversal')}</text>
        <polyline points="210,126 244,88 276,66 310,116 342,146" fill="none" stroke="#7c3aed" strokeWidth="2.8" />
        <text x="276" y="174" textAnchor="middle" fill="var(--wp-ink)" fontSize="9">{t('Wed pivot flips early trend')}</text>

        {/* 3 Pre-NFP */}
        <rect x="368" y="26" width="160" height="162" rx="8" fill="#0891b212" stroke="#0891b2" />
        <text x="448" y="48" textAnchor="middle" fill="#0891b2" fontSize="10.4" fontWeight="700">{t('Pre-NFP Compression')}</text>
        <polyline points="382,118 412,110 444,122 476,112 512,62" fill="none" stroke="#0891b2" strokeWidth="2.8" />
        <text x="448" y="174" textAnchor="middle" fill="var(--wp-ink)" fontSize="9">{t('Mon–Thu chop -> Fri impulse')}</text>

        {/* 4 Seek & Destroy */}
        <rect x="540" y="26" width="160" height="162" rx="8" fill="#e11d4812" stroke="#e11d48" />
        <text x="620" y="48" textAnchor="middle" fill="#e11d48" fontSize="10.4" fontWeight="700">{t('Two-Sided Range')}</text>
        <polyline points="554,112 584,82 614,142 646,84 682,116" fill="none" stroke="#e11d48" strokeWidth="2.8" />
        <text x="620" y="174" textAnchor="middle" fill="var(--wp-ink)" fontSize="9">{t('Dual sweeps, weak follow-through')}</text>
      </svg>
      <figcaption className="wp-caption">
        {t('Because a week can expand immediately, reverse midweek, stay range-bound, or compress into Friday news, always classify alternatives side by side.')}
      </figcaption>
    </figure>
  );
};

export const WeeklyProfileHindsightDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="wp-card" data-wp-figure="hindsight">
      <div className="wp-card-head">
        <div className="wp-card-title">
          <ShieldAlert size={16} aria-hidden="true" />
          <span>{t('Look-Ahead Trap: Post-Close Bullish Filter vs. Tuesday Decision Time')}</span>
        </div>
        <span className="wp-badge">{t('Bias Guard')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="wp-svg"
        role="img"
        aria-label={t('Comparison separating information available on Tuesday morning from Friday post-close selection bias')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--wp-border)" />

        <rect x="26" y="28" width="322" height="134" rx="8" fill="#e11d4812" stroke="#e11d48" />
        <text x="187" y="52" textAnchor="middle" fill="#e11d48" fontSize="10.8" fontWeight="700">
          {t('Biased Post-Close Study (Invalid)')}
        </text>
        <text x="187" y="80" textAnchor="middle" fill="var(--wp-ink)" fontSize="9.6">
          {t('1. Wait until Friday close shows a green weekly bar')}
        </text>
        <text x="187" y="102" textAnchor="middle" fill="var(--wp-ink)" fontSize="9.6">
          {t('2. Discard red, reversal, and chop weeks')}
        </text>
        <text x="187" y="124" textAnchor="middle" fill="#e11d48" fontSize="9.4" fontWeight="700">
          {t('Result: Fake high "Tuesday LOW" hit rate')}
        </text>

        <rect x="372" y="28" width="322" height="134" rx="8" fill="#05966912" stroke="#059669" />
        <text x="533" y="52" textAnchor="middle" fill="#059669" fontSize="10.8" fontWeight="700">
          {t('Causal Replay Protocol (Valid)')}
        </text>
        <text x="533" y="80" textAnchor="middle" fill="var(--wp-ink)" fontSize="9.6">
          {t('1. Freeze Sunday Open + Monday range on Tuesday AM')}
        </text>
        <text x="533" y="102" textAnchor="middle" fill="var(--wp-ink)" fontSize="9.6">
          {t('2. Count EVERY week—winners, losers, Wed–Fri flips')}
        </text>
        <text x="533" y="124" textAnchor="middle" fill="#059669" fontSize="9.4" fontWeight="700">
          {t('Result: Honest base rates & uncertainty')}
        </text>
      </svg>
      <figcaption className="wp-caption">
        {t('A bullish-week filter chosen after Friday’s close leaks future information; test Tuesday observations across all consecutive weeks including opposing extremes.')}
      </figcaption>
    </figure>
  );
};

export const WeeklyProfileCalendarDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="wp-card" data-wp-figure="calendar">
      <div className="wp-card-head">
        <div className="wp-card-title">
          <Calendar size={16} aria-hidden="true" />
          <span>{t('Macro Calendar Clusters & Holiday Boundary Rules')}</span>
        </div>
        <span className="wp-badge">{t('America/New_York')}</span>
      </div>
      <svg
        viewBox="0 0 720 185"
        className="wp-svg"
        role="img"
        aria-label={t('Monday through Friday calendar showing early Tuesday CPI, Wednesday 14:00 ET FOMC pivot, and Friday 08:30 ET NFP windows')}
      >
        <rect x="10" y="10" width="700" height="165" rx="10" fill="var(--rr-paper)" stroke="var(--wp-border)" />

        <rect x="24" y="30" width="128" height="124" rx="8" fill="#64748b12" stroke="var(--wp-border)" />
        <text x="88" y="54" textAnchor="middle" fill="var(--wp-ink)" fontSize="10.5" fontWeight="700">{t('Mon Open')}</text>
        <text x="88" y="84" textAnchor="middle" fill="var(--wp-muted)" fontSize="9.2">{t('Initial range')}</text>
        <text x="88" y="106" textAnchor="middle" fill="var(--wp-muted)" fontSize="9.2">{t('Check bank holidays')}</text>

        <rect x="162" y="30" width="128" height="124" rx="8" fill="#05966912" stroke="#059669" />
        <text x="226" y="54" textAnchor="middle" fill="#059669" fontSize="10.5" fontWeight="700">{t('Tue 08:30')}</text>
        <text x="226" y="84" textAnchor="middle" fill="var(--wp-ink)" fontSize="9.2">{t('CPI / Early sweep')}</text>
        <text x="226" y="106" textAnchor="middle" fill="var(--wp-muted)" fontSize="9.2">{t('London–NY test')}</text>

        <rect x="300" y="30" width="128" height="124" rx="8" fill="#7c3aed14" stroke="#7c3aed" />
        <text x="364" y="54" textAnchor="middle" fill="#7c3aed" fontSize="10.5" fontWeight="700">{t('Wed 14:00')}</text>
        <text x="364" y="84" textAnchor="middle" fill="var(--wp-ink)" fontSize="9.2">{t('FOMC pivot window')}</text>
        <text x="364" y="106" textAnchor="middle" fill="var(--wp-muted)" fontSize="9.2">{t('Midweek reversal risk')}</text>

        <rect x="438" y="30" width="128" height="124" rx="8" fill="#d9770612" stroke="#d97706" />
        <text x="502" y="54" textAnchor="middle" fill="#d97706" fontSize="10.5" fontWeight="700">{t('Thu 08:30')}</text>
        <text x="502" y="84" textAnchor="middle" fill="var(--wp-ink)" fontSize="9.2">{t('Expansion or pause')}</text>
        <text x="502" y="106" textAnchor="middle" fill="var(--wp-muted)" fontSize="9.2">{t('Before Friday NFP')}</text>

        <rect x="576" y="30" width="120" height="124" rx="8" fill="#0891b214" stroke="#0891b2" />
        <text x="636" y="54" textAnchor="middle" fill="#0891b2" fontSize="10.5" fontWeight="700">{t('Fri 08:30')}</text>
        <text x="636" y="84" textAnchor="middle" fill="var(--wp-ink)" fontSize="9.2">{t('NFP expansion')}</text>
        <text x="636" y="106" textAnchor="middle" fill="var(--wp-muted)" fontSize="9.2">{t('or afternoon profit-take')}</text>
      </svg>
      <figcaption className="wp-caption">
        {t('Scheduled New York macro catalysts reshape when weekly expansion unfolds; keep DST shifts and shortened holiday weeks tagged explicitly.')}
      </figcaption>
    </figure>
  );
};

export const WeeklyProfileCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [weeklyOpen, setWeeklyOpen] = useState<string>('21400');
  const [monWedHigh, setMonWedHigh] = useState<string>('21640');
  const [monWedLow, setMonWedLow] = useState<string>('21280');
  const [currentPrice, setCurrentPrice] = useState<string>('21560');
  const [newsSchedule, setNewsSchedule] = useState<WeeklyNewsSchedule>('early-week');

  const analysis = analyzeWeeklyProfile({
    weeklyOpen: Number(weeklyOpen),
    monWedHigh: Number(monWedHigh),
    monWedLow: Number(monWedLow),
    currentPrice: Number(currentPrice),
    newsSchedule,
  });

  return (
    <figure className="wp-card" data-wp-figure="calculator">
      <div className="wp-card-head">
        <div className="wp-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Developing Weekly Range & Midweek Tracker')}</span>
        </div>
        <span className="wp-badge">{t('Live Week Geometry')}</span>
      </div>

      {!staticOnly && (
        <div className="wp-controls">
          <label className="wp-field">
            <span>{t('Sunday 18:00 Weekly Open')}</span>
            <input type="number" step="5" value={weeklyOpen} onChange={(e) => setWeeklyOpen(e.target.value)} />
          </label>
          <label className="wp-field">
            <span>{t('Developing Mon–Wed High')}</span>
            <input type="number" step="5" value={monWedHigh} onChange={(e) => setMonWedHigh(e.target.value)} />
          </label>
          <label className="wp-field">
            <span>{t('Developing Mon–Wed Low')}</span>
            <input type="number" step="5" value={monWedLow} onChange={(e) => setMonWedLow(e.target.value)} />
          </label>
          <label className="wp-field">
            <span>{t('Current Live Price')}</span>
            <input type="number" step="5" value={currentPrice} onChange={(e) => setCurrentPrice(e.target.value)} />
          </label>
          <label className="wp-field">
            <span>{t('Weekly Macro Schedule')}</span>
            <select value={newsSchedule} onChange={(e) => setNewsSchedule(e.target.value as WeeklyNewsSchedule)}>
              <option value="early-week">{t('Early-Week Data (Tue/Standard)')}</option>
              <option value="wed-fomc">{t('Wednesday FOMC / Midweek Catalyst')}</option>
              <option value="fri-nfp">{t('Friday NFP Week (08:30 ET)')}</option>
            </select>
          </label>
        </div>
      )}

      <div className="wp-metrics">
        <div className="wp-metric">
          <span className="wp-metric-label">{t('Mon–Wed Span')}</span>
          <span className="wp-metric-val">{analysis.valid ? `${analysis.rangeSpan}` : '--'}</span>
        </div>
        <div className="wp-metric">
          <span className="wp-metric-label">{t('50% Midpoint')}</span>
          <span className="wp-metric-val">{analysis.valid ? `${analysis.midpoint}` : '--'}</span>
        </div>
        <div className="wp-metric">
          <span className="wp-metric-label">{t('Price in Range')}</span>
          <span className="wp-metric-val">{analysis.valid ? `${analysis.rangePercent}%` : '--'}</span>
        </div>
        <div className="wp-metric">
          <span className="wp-metric-label">{t('Developing Zone')}</span>
          <span className="wp-metric-val">{t(analysis.zoneLabel)}</span>
        </div>
      </div>

      <div className="wp-note">
        <strong>{t(analysis.activeArchetype)}:</strong> {t(analysis.keyCheck)}
      </div>
      <figcaption className="wp-caption">
        {t('Track unfinished Mon–Wed highs and lows against the Weekly Open without pretending Friday’s completed close is already known.')}
      </figcaption>
    </figure>
  );
};

const FORWARD_STEPS = [
  {
    title: '1. Sunday 18:00 Open',
    detail:
      'Mark the Sunday 18:00 New York futures reopen and Friday-to-Sunday NWOG before Monday’s cash open begins.',
  },
  {
    title: '2. Monday Range Baseline',
    detail:
      'Record Monday’s High and Low cleanly without labeling it an expansion or reversal yet; check if holiday hours shorten the week.',
  },
  {
    title: '3. Tuesday Observation',
    detail:
      'Observe whether Tuesday London or NY morning sweeps Monday’s extreme or trends straight away—log both outcomes as testable hypotheses.',
  },
  {
    title: '4. Wed–Fri Delivery & Review',
    detail:
      'Compare Wednesday catalyst settlement and Thursday–Friday delivery against Tuesday’s note without retroactively editing your Monday bias.',
  },
];

export const WeeklyProfileSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [active, setActive] = useState(0);

  return (
    <figure className="wp-card" data-wp-figure="sequence">
      <div className="wp-card-head">
        <div className="wp-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Causal Weekly Journal Sequence')}</span>
        </div>
        <span className="wp-badge">{t('Forward-Logged')}</span>
      </div>

      <div className="wp-steps">
        {FORWARD_STEPS.map((st, idx) => (
          <button
            key={st.title}
            type="button"
            className={`wp-step-btn${active === idx ? ' active' : ''}`}
            onClick={() => !staticOnly && setActive(idx)}
            aria-pressed={active === idx}
          >
            {t(st.title)}
          </button>
        ))}
      </div>

      <div className="wp-note">{t(FORWARD_STEPS[active].detail)}</div>
      <figcaption className="wp-caption">
        {t('Keeping Monday-to-Tuesday timestamps immutable stops hindsight cherry-picking once Friday closes.')}
      </figcaption>
    </figure>
  );
};

const WP_TRAPS = [
  {
    title: 'Post-Close Bullish Filtering',
    body: 'Studying Tuesday lows only inside already-closed green weekly candles leaks future close information.',
  },
  {
    title: 'Repeated Unverified 70% Claims',
    body: 'No undocumented ~70% Tuesday hit rate is assumed here; empirical counts require defining instrument, session, and holiday rules first.',
  },
  {
    title: 'Calendar Blindness',
    body: 'Trading a Tuesday expansion rule into a Wednesday FOMC or Friday NFP compression week ignores macro volatility timing.',
  },
];

const WP_CHECKS = [
  '1. Exact weekly open convention (Sunday 18:00 ET or Cash Open) logged',
  '2. Market timezone locked to America/New_York across DST transitions',
  '3. Holiday-shortened weeks tagged in a separate comparison column',
  '4. Monday High/Low and Tuesday sweep recorded prior to seeing Wed–Fri',
  '5. Competing outcomes (Classic, Midweek Reversal, Consolidation) scored equally',
  '6. Out-of-sample weeks kept separate from hypothesis-discovery weeks',
];

export const WeeklyProfileChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [checked, setChecked] = useState<boolean[]>(() => WP_CHECKS.map(() => false));

  const toggle = (idx: number) => {
    if (staticOnly) return;
    setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  return (
    <figure className="wp-card" data-wp-figure="checklist">
      <div className="wp-card-head">
        <div className="wp-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('Weekly Profile Hindsight Traps & Verification Checklist')}</span>
        </div>
        <span className="wp-badge">
          {checked.filter(Boolean).length}/{WP_CHECKS.length} {t('Verified')}
        </span>
      </div>

      <div className="wp-traps">
        {WP_TRAPS.map((trap) => (
          <div key={trap.title} className="wp-trap-card">
            <div className="wp-trap-title">{t(trap.title)}</div>
            <div className="wp-trap-body">{t(trap.body)}</div>
          </div>
        ))}
      </div>

      <div className="wp-check-list">
        {WP_CHECKS.map((item, idx) => (
          <label key={item} className="wp-check-item">
            <input
              type="checkbox"
              checked={checked[idx]}
              onChange={() => toggle(idx)}
              disabled={staticOnly}
            />
            <span>{t(item)}</span>
          </label>
        ))}
      </div>
      <figcaption className="wp-caption">
        {t('Verify every gate before claiming a weekday profile edge across historical or forward journal samples.')}
      </figcaption>
    </figure>
  );
};
