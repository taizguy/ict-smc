import React, { useState } from 'react';
import {
  Activity,
  Calendar,
  CheckSquare,
  Clock,
  Compass,
  PlayCircle,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { lookupMacroWindow, type MacroWindowSpec } from '../utils/intradayMacrosMath';

export const IntradayMacrosHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="imw-card" data-imw-figure="hero">
      <div className="imw-card-head">
        <div className="imw-card-title">
          <Clock size={16} aria-hidden="true" />
          <span>{t('Broad Killzones (2–3 Hours) vs. Intraday Macros (20–30 Min)')}</span>
        </div>
        <span className="imw-badge">{t('Precision Lens')}</span>
      </div>
      <svg
        viewBox="0 0 720 215"
        className="imw-svg"
        role="img"
        aria-label={t('Colour-block comparison showing a wide 08:30 to 11:00 NY AM Killzone containing crisp 08:50-09:10, 09:50-10:10, and 10:50-11:10 macro sub-windows')}
      >
        <rect x="10" y="10" width="700" height="195" rx="10" fill="var(--rr-paper)" stroke="var(--imw-border)" />

        <rect x="30" y="34" width="660" height="58" rx="8" fill="#0891b212" stroke="#0891b2" />
        <text x="48" y="58" fill="#0891b2" fontSize="10.4" fontWeight="700">{t('Session Killzone (e.g., NY AM 08:30–11:15 ET — ~3 Hours)')}</text>
        <text x="48" y="78" fill="var(--imw-ink)" fontSize="9.2">{t('Defines high-volume session hours when liquidity, news catalysts, and directional runs occur')}</text>

        <rect x="46" y="114" width="194" height="66" rx="8" fill="#7c3aed14" stroke="#7c3aed" />
        <text x="143" y="138" textAnchor="middle" fill="#7c3aed" fontSize="9.8" fontWeight="700" className="mono">08:50–09:10 ET</text>
        <text x="143" y="158" textAnchor="middle" fill="var(--imw-ink)" fontSize="8.8">{t('Premarket Transition')}</text>

        <rect x="262" y="114" width="194" height="66" rx="8" fill="#05966914" stroke="#059669" />
        <text x="359" y="138" textAnchor="middle" fill="#059669" fontSize="9.8" fontWeight="700" className="mono">09:50–10:10 ET</text>
        <text x="359" y="158" textAnchor="middle" fill="var(--imw-ink)" fontSize="8.8">{t('10:00 Data & Open Turn')}</text>

        <rect x="478" y="114" width="194" height="66" rx="8" fill="#d9770614" stroke="#d97706" />
        <text x="575" y="138" textAnchor="middle" fill="#d97706" fontSize="9.8" fontWeight="700" className="mono">10:50–11:10 ET</text>
        <text x="575" y="158" textAnchor="middle" fill="var(--imw-ink)" fontSize="8.8">{t('Late AM Delivery')}</text>
      </svg>
      <figcaption className="imw-caption">
        {t('Killzones frame the overall trading session; intraday macros focus attention on specific 20-minute intervals around hourly and cash-open transitions.')}
      </figcaption>
    </figure>
  );
};

export const IntradayMacrosScheduleDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="imw-card" data-imw-figure="schedule">
      <div className="imw-card-head">
        <div className="imw-card-title">
          <Calendar size={16} aria-hidden="true" />
          <span>{t('Full America/New_York Daily Macro Map (02:33 to 15:45 ET)')}</span>
        </div>
        <span className="imw-badge">{t('DST-Aware Clock')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="imw-svg"
        role="img"
        aria-label={t('Horizontal timeline mapping London macros 02:33 and 04:03, NY AM macros 08:50, 09:50, 10:50, Lunch 11:50, NY PM 13:10 and 14:50, and Closing 15:15')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--imw-border)" />

        <line x1="36" y1="104" x2="684" y2="104" stroke="var(--imw-border)" strokeWidth="2.5" />

        {[
          { x: 64, label: '02:33', sub: 'LDN 1', color: '#7c3aed', top: true },
          { x: 132, label: '04:03', sub: 'LDN 2', color: '#7c3aed', top: false },
          { x: 212, label: '08:50', sub: 'Pre', color: '#0891b2', top: true },
          { x: 286, label: '09:50', sub: 'AM 1', color: '#059669', top: false },
          { x: 360, label: '10:50', sub: 'AM 2', color: '#059669', top: true },
          { x: 436, label: '11:50', sub: 'Lunch', color: '#d97706', top: false },
          { x: 512, label: '13:10', sub: 'PM 1', color: '#0891b2', top: true },
          { x: 584, label: '14:50', sub: 'PM 2', color: '#0891b2', top: false },
          { x: 654, label: '15:15', sub: 'MOC', color: '#e11d48', top: true },
        ].map((n) => (
          <g key={n.label}>
            <circle cx={n.x} cy="104" r="6" fill={n.color} />
            <text x={n.x} y={n.top ? 72 : 136} textAnchor="middle" fill={n.color} fontSize="9.4" fontWeight="700" className="mono">
              {n.label}
            </text>
            <text x={n.x} y={n.top ? 86 : 150} textAnchor="middle" fill="var(--imw-muted)" fontSize="8.5">
              {t(n.sub)}
            </text>
          </g>
        ))}

        <text x="360" y="180" textAnchor="middle" fill="var(--imw-muted)" fontSize="8.8">
          {t('All times referenced strictly in DST-aware America/New_York local time')}
        </text>
      </svg>
      <figcaption className="imw-caption">
        {t('Nine recurring macro windows span London through New York MOC settlement; select only the windows matching your asset and session.')}
      </figcaption>
    </figure>
  );
};

export const IntradayMacrosAnatomyDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="imw-card" data-imw-figure="anatomy">
      <div className="imw-card-head">
        <div className="imw-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Anatomy of the XX:50–XX:10 20-Minute Window')}</span>
        </div>
        <span className="imw-badge">{t('Sweep + Displacement')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="imw-svg"
        role="img"
        aria-label={t('Schematic 20-minute window from XX:50 to XX:10 showing a liquidity sweep at XX:52, displacement leaving a Fair Value Gap at XX:58, and expansion through XX:10')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--imw-border)" />

        <rect x="190" y="26" width="340" height="152" rx="8" fill="#0596690e" stroke="#059669" strokeDasharray="4 4" />
        <text x="360" y="45" textAnchor="middle" fill="#059669" fontSize="9.8" fontWeight="700" className="mono">
          {t('XX:50 -------- Top of Hour (:00) -------- XX:10')}
        </text>

        <line x1="60" y1="142" x2="660" y2="142" stroke="#e11d48" strokeWidth="1.4" strokeDasharray="4 3" />
        <text x="64" y="136" fill="#e11d48" fontSize="8.8" className="mono">{t('Pre-Macro Sell-Side Liquidity')}</text>

        <polyline points="72,118 148,132 224,160 318,98 424,78 518,60 644,54" fill="none" stroke="#059669" strokeWidth="3" />
        <circle cx="224" cy="160" r="5" fill="#e11d48" />
        <text x="234" y="168" fill="#e11d48" fontSize="8.8" fontWeight="600">{t('1. Sweep (:52)')}</text>
        <text x="330" y="92" fill="#059669" fontSize="8.8" fontWeight="600">{t('2. FVG (:58)')}</text>
        <text x="530" y="76" fill="#7c3aed" fontSize="8.8" fontWeight="600">{t('3. Target (:10)')}</text>
      </svg>
      <figcaption className="imw-caption">
        {t('When aligned with higher-timeframe flow, :50–:10 sweeps a nearby pool first before displacing cleanly across the top of the hour.')}
      </figcaption>
    </figure>
  );
};

export const IntradayMacrosBehaviorsDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="imw-card" data-imw-figure="behaviors">
      <div className="imw-card-head">
        <div className="imw-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Three Distinct Macro Outcome Modes')}</span>
        </div>
        <span className="imw-badge">{t('Read Before Acting')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="imw-svg"
        role="img"
        aria-label={t('Three side by side cards comparing an Expansion Macro, a Retracement Reversal Macro, and a flat Consolidation Macro')}
      >
        <rect x="10" y="10" width="700" height="185" rx="10" fill="var(--rr-paper)" stroke="var(--imw-border)" />

        <rect x="26" y="26" width="212" height="152" rx="8" fill="#05966912" stroke="#059669" />
        <text x="132" y="48" textAnchor="middle" fill="#059669" fontSize="10.2" fontWeight="700">{t('1. Expansion Macro')}</text>
        <polyline points="46,144 92,130 144,90 214,58" fill="none" stroke="#059669" strokeWidth="2.8" />
        <text x="132" y="164" textAnchor="middle" fill="var(--imw-ink)" fontSize="8.8">{t('Strong displacement -> ride FVG')}</text>

        <rect x="254" y="26" width="212" height="152" rx="8" fill="#7c3aed12" stroke="#7c3aed" />
        <text x="360" y="48" textAnchor="middle" fill="#7c3aed" fontSize="10.2" fontWeight="700">{t('2. Retrace / Reversal')}</text>
        <polyline points="274,78 326,136 376,120 444,68" fill="none" stroke="#7c3aed" strokeWidth="2.8" />
        <text x="360" y="164" textAnchor="middle" fill="var(--imw-ink)" fontSize="8.8">{t('Taps HTF array -> shifts back')}</text>

        <rect x="482" y="26" width="212" height="152" rx="8" fill="#d9770612" stroke="#d97706" />
        <text x="588" y="48" textAnchor="middle" fill="#d97706" fontSize="10.2" fontWeight="700">{t('3. Consolidation')}</text>
        <polyline points="502,106 538,94 576,118 614,96 668,110" fill="none" stroke="#d97706" strokeWidth="2.8" />
        <text x="588" y="164" textAnchor="middle" fill="var(--imw-ink)" fontSize="8.8">{t('Overlapping range -> stand aside')}</text>
      </svg>
      <figcaption className="imw-caption">
        {t('Expecting every 20-minute macro to trend ignores consolidation macros—waiting out quiet windows preserves expectancy.')}
      </figcaption>
    </figure>
  );
};

export const IntradayMacrosCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [timeStr, setTimeStr] = useState('09:55');
  const [sessionFilter, setSessionFilter] = useState<'All' | MacroWindowSpec['session']>('All');

  const result = lookupMacroWindow(timeStr, sessionFilter);

  return (
    <figure className="imw-card" data-imw-figure="calculator">
      <div className="imw-card-head">
        <div className="imw-card-title">
          <TrendingUp size={16} aria-hidden="true" />
          <span>{t('Live New York Macro Window Finder & Countdown')}</span>
        </div>
        <span className="imw-badge">{t('Interactive')}</span>
      </div>

      {!staticOnly && (
        <div className="imw-controls">
          <label className="imw-field">
            <span>{t('New York Time (HH:MM ET)')}</span>
            <input type="text" value={timeStr} onChange={(e) => setTimeStr(e.target.value)} placeholder="09:55" />
          </label>
          <label className="imw-field">
            <span>{t('Session Filter')}</span>
            <select
              value={sessionFilter}
              onChange={(e) => setSessionFilter(e.target.value as 'All' | MacroWindowSpec['session'])}
            >
              <option value="All">{t('All Sessions')}</option>
              <option value="London">{t('London')}</option>
              <option value="NY AM">{t('NY AM')}</option>
              <option value="Lunch">{t('Lunch')}</option>
              <option value="NY PM">{t('NY PM')}</option>
              <option value="Close">{t('Close')}</option>
            </select>
          </label>
        </div>
      )}

      <div className="imw-metrics">
        <div className="imw-metric">
          <span className="imw-metric-label">{t('Clock Status')}</span>
          <span className="imw-metric-val">{t(result.statusLabel)}</span>
        </div>
        <div className="imw-metric">
          <span className="imw-metric-label">{t('Active / Next Macro')}</span>
          <span className="imw-metric-val">{t(result.activeOrNextWindow)}</span>
        </div>
        <div className="imw-metric">
          <span className="imw-metric-label">{t('Countdown / Remaining')}</span>
          <span className="imw-metric-val">{t(result.timingDetail)}</span>
        </div>
      </div>

      <div className="imw-note">
        <strong>{t('Primary Window Focus:')}</strong> {t(result.focusNote)}
      </div>
    </figure>
  );
};

export const IntradayMacrosSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Confirm HTF Bias & Draw',
      detail: 'Identify the higher-timeframe dealing range and nearest buy-side or sell-side pool before any macro minute arrives.',
    },
    {
      title: '2. Mark Scheduled Macro News',
      detail: 'Check 08:30, 10:00, and 14:00 ET releases; major news catalysts frequently reshape or delay nearby macro moves.',
    },
    {
      title: '3. Watch Sweep + Displacement',
      detail: 'Wait inside the 20-minute window for an actual liquidity sweep or PD array touch followed by a clean 1m/5m FVG.',
    },
    {
      title: '4. Log Quiet Windows Too',
      detail: 'Record Consolidation Macros alongside active ones so your study avoids cherry-picking only explosive hours.',
    },
  ];

  return (
    <figure className="imw-card" data-imw-figure="sequence">
      <div className="imw-card-head">
        <div className="imw-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Four-Step Pre-Macro Execution & Logging Protocol')}</span>
        </div>
        <span className="imw-badge">{t('4-Step Filter')}</span>
      </div>
      <div className="imw-steps">
        {steps.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            disabled={staticOnly}
            className={`imw-step-btn ${step === idx ? 'active' : ''}`}
            onClick={() => setStep(idx)}
          >
            <strong>{t(item.title)}</strong>
          </button>
        ))}
      </div>
      <div className="imw-note">{t(steps[step].detail)}</div>
    </figure>
  );
};

export const IntradayMacrosChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const traps = [
    {
      title: 'Blind Clock Entries',
      body: 'Clicking buy or sell right at :50 solely because a macro window opened, without bias or structure shift.',
    },
    {
      title: 'Ignoring FOMC / 10:00 News',
      body: 'Treating a 20-minute macro box as stronger than an upcoming Fed announcement or ISM release.',
    },
    {
      title: 'Cherry-Picked Highlights',
      body: 'Saving only winning 09:50 screenshots while forgetting quiet 11:50 lunch chop or failed sweeps.',
    },
  ];
  const gates = [
    'Chart timezone locked to DST-aware America/New_York across all sessions.',
    'Higher-timeframe bias and nearest BSL/SSL objective written before :50 opens.',
    'Scheduled 08:30, 10:00, and 14:00 ET news events flagged against macro windows.',
    'Sweep or PD array touch + lower-timeframe FVG displacement required before entry.',
    'Consolidation macros recognized as valid stand-aside windows without forced trades.',
    'At least 20 consecutive sessions logged across both active and flat windows.',
  ];
  const [checked, setChecked] = useState<boolean[]>(gates.map((_, i) => i < 2));

  return (
    <figure className="imw-card" data-imw-figure="checklist">
      <div className="imw-card-head">
        <div className="imw-card-title">
          <ShieldAlert size={16} aria-hidden="true" />
          <span>{t('Three Macro-Clock Traps & Six Verification Gates')}</span>
        </div>
        <span className="imw-badge">{t('Audit Gate')}</span>
      </div>
      <div className="imw-traps">
        {traps.map((tr) => (
          <div key={tr.title} className="imw-trap-card">
            <div className="imw-trap-title">{t(tr.title)}</div>
            <div className="imw-trap-body">{t(tr.body)}</div>
          </div>
        ))}
      </div>
      <div className="imw-check-list">
        {gates.map((g, i) => (
          <label key={g} className="imw-check-item">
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
