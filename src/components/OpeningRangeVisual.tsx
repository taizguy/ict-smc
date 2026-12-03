import React, { useState } from 'react';
import {
  Activity,
  CheckSquare,
  Clock,
  Compass,
  GitCompare,
  PlayCircle,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateOpeningRange } from '../utils/openingRangeMath';

export const OpeningRangeHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="or-card" data-or-figure="hero">
      <div className="or-card-head">
        <div className="or-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Developing (09:30–09:59) vs. Frozen Opening Range (10:00 ET)')}</span>
        </div>
        <span className="or-badge">{t('09:30–10:00')}</span>
      </div>
      <svg
        viewBox="0 0 720 225"
        className="or-svg"
        role="img"
        aria-label={t('Split diagram contrasting the developing 09:30–09:52 range against the frozen 10:00 range 98–106 with midpoint 102')}
      >
        <rect x="10" y="10" width="700" height="205" rx="10" fill="var(--rr-paper)" stroke="var(--or-border)" />

        <rect x="28" y="28" width="320" height="170" rx="8" fill="#d9770610" stroke="#d97706" />
        <text x="188" y="52" textAnchor="middle" fill="#d97706" fontSize="11.5" fontWeight="700">
          {t('Developing Window (09:30–09:59)')}
        </text>
        <text x="188" y="84" textAnchor="middle" fill="var(--or-ink)" fontSize="10">
          {t('09:30 Open: 100 | 09:40 Span: 98–103')}
        </text>
        <text x="188" y="108" textAnchor="middle" fill="var(--or-ink)" fontSize="10">
          {t('09:52 New High: 106 expands box upward')}
        </text>
        <rect x="52" y="132" width="272" height="44" rx="6" fill="#d9770618" stroke="#d97706" strokeDasharray="4 3" />
        <text x="188" y="158" textAnchor="middle" fill="#d97706" fontSize="9.6" fontWeight="700">
          {t('Do NOT backdate 106 onto a 09:35 chart')}
        </text>

        <rect x="372" y="28" width="320" height="170" rx="8" fill="#0891b210" stroke="#0891b2" />
        <text x="532" y="52" textAnchor="middle" fill="#0891b2" fontSize="11.5" fontWeight="700">
          {t('Frozen Range at 10:00 ET')}
        </text>
        <line x1="400" y1="84" x2="664" y2="84" stroke="#059669" strokeWidth="1.6" />
        <text x="532" y="78" textAnchor="middle" fill="#059669" fontSize="9.5" fontWeight="700" className="mono">
          {t('Frozen High: 106')}
        </text>
        <line x1="400" y1="120" x2="664" y2="120" stroke="#0891b2" strokeWidth="1.5" strokeDasharray="4 3" />
        <text x="532" y="114" textAnchor="middle" fill="#0891b2" fontSize="9.5" fontWeight="700" className="mono">
          {t('50% Midpoint: 102')}
        </text>
        <line x1="400" y1="156" x2="664" y2="156" stroke="#e11d48" strokeWidth="1.6" />
        <text x="532" y="150" textAnchor="middle" fill="#e11d48" fontSize="9.5" fontWeight="700" className="mono">
          {t('Frozen Low: 98')}
        </text>
        <text x="532" y="182" textAnchor="middle" fill="var(--or-muted)" fontSize="9.4">
          {t('Classify post-10:00: Acceptance vs. Rejection')}
        </text>
      </svg>
      <figcaption className="or-caption">
        {t('Mark the 09:30 opening price immediately, update highs/lows only as they print, and freeze the 98–106 opening range at 10:00 ET.')}
      </figcaption>
    </figure>
  );
};

export const OpeningRangeClockDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="or-card" data-or-figure="clock">
      <div className="or-card-head">
        <div className="or-card-title">
          <Clock size={16} aria-hidden="true" />
          <span>{t('Five Distinct New York Clock Windows (America/New_York)')}</span>
        </div>
        <span className="or-badge">{t('Section 24.2')}</span>
      </div>
      <svg
        viewBox="0 0 720 175"
        className="or-svg"
        role="img"
        aria-label={t('Five-band clock diagram separating midnight 00:00–00:30, Venom 08:00–09:30, Morning OR 09:30–10:00, Afternoon OR 13:30–14:00, and Final Hour approaching 16:00')}
      >
        <rect x="10" y="10" width="700" height="155" rx="10" fill="var(--rr-paper)" stroke="var(--or-border)" />
        {[
          { x: 24, t1: '00:00–00:30', t2: 'Midnight', sub: 'Overnight open', c: '#64748b' },
          { x: 162, t1: '08:00–09:30', t2: 'Venom Ref', sub: 'Pre-open range', c: '#7c3aed' },
          { x: 300, t1: '09:30–10:00', t2: 'Morning OR', sub: 'Cash 30m box', c: '#0891b2' },
          { x: 438, t1: '13:30–14:00', t2: 'Afternoon OR', sub: 'PM 30m box', c: '#059669' },
          { x: 576, t1: 'To 16:00', t2: 'Final / MOC', sub: 'Closing context', c: '#d97706' },
        ].map((w) => (
          <g key={w.t1}>
            <rect x={w.x} y="28" width="124" height="118" rx="8" fill={`${w.c}14`} stroke={w.c} />
            <text x={w.x + 62} y="56" textAnchor="middle" fill={w.c} fontSize="10.2" fontWeight="700" className="mono">
              {w.t1}
            </text>
            <text x={w.x + 62} y="86" textAnchor="middle" fill="var(--or-ink)" fontSize="10" fontWeight="700">
              {t(w.t2)}
            </text>
            <text x={w.x + 62} y="116" textAnchor="middle" fill="var(--or-muted)" fontSize="9">
              {t(w.sub)}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="or-caption">
        {t('Each window uses date-aware America/New_York time; never merge 08:00 pre-open or 16:00 MOC context into the 09:30–10:00 opening range.')}
      </figcaption>
    </figure>
  );
};

export const OpeningRangeFreezeDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="or-card" data-or-figure="freeze">
      <div className="or-card-head">
        <div className="or-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Worked Timeline: 09:30 -> 09:40 -> 09:52 -> 10:00 Range Freeze')}</span>
        </div>
        <span className="or-badge">{t('Section 24.3')}</span>
      </div>
      <svg
        viewBox="0 0 720 165"
        className="or-svg"
        role="img"
        aria-label={t('Four-step numerical progression from 09:30 open 100, 09:40 span 98–103, 09:52 high 106, to 10:00 frozen range 98–106')}
      >
        <rect x="10" y="10" width="700" height="145" rx="10" fill="var(--rr-paper)" stroke="var(--or-border)" />
        {[
          { x: 26, time: '09:30 Open', val: '100', sub: 'Initial print only', c: '#64748b' },
          { x: 196, time: '09:40 Running', val: '98–103', sub: 'Running mid 100.5', c: '#d97706' },
          { x: 366, time: '09:52 Expansion', val: '98–106', sub: 'New high updates', c: '#7c3aed' },
          { x: 536, time: '10:00 Frozen', val: '98–106', sub: 'Frozen mid 102', c: '#059669' },
        ].map((step) => (
          <g key={step.time}>
            <rect x={step.x} y="28" width="154" height="108" rx="8" fill={`${step.c}14`} stroke={step.c} />
            <text x={step.x + 77} y="54" textAnchor="middle" fill={step.c} fontSize="10.5" fontWeight="700">
              {t(step.time)}
            </text>
            <text x={step.x + 77} y="86" textAnchor="middle" fill="var(--or-ink)" fontSize="13" fontWeight="700" className="mono">
              {step.val}
            </text>
            <text x={step.x + 77} y="114" textAnchor="middle" fill="var(--or-muted)" fontSize="9.2">
              {t(step.sub)}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="or-caption">
        {t('An excursion to 107 after 10:00 is above the frozen 98–106 box; returning below 106 is a different observation from sustained acceptance above it.')}
      </figcaption>
    </figure>
  );
};

export const OpeningRangeOutcomesDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="or-card" data-or-figure="outcomes">
      <div className="or-card-head">
        <div className="or-card-title">
          <GitCompare size={16} aria-hidden="true" />
          <span>{t('Post-10:00 Classification: Acceptance vs. Rejection vs. Unresolved')}</span>
        </div>
        <span className="or-badge">{t('Section 24.5')}</span>
      </div>
      <svg
        viewBox="0 0 720 175"
        className="or-svg"
        role="img"
        aria-label={t('Three post-10:00 outcomes from the frozen 98–106 range: sustained acceptance above 106, rejection below 106, and unresolved midpoint chop')}
      >
        <rect x="10" y="10" width="700" height="155" rx="10" fill="var(--rr-paper)" stroke="var(--or-border)" />
        {[
          { x: 26, title: 'Sustained Acceptance', l1: 'Breaks 106 -> holds 107+', l2: 'Separate entry model check', c: '#059669' },
          { x: 256, title: 'Failed Break / Rejection', l1: 'Pushes 107 -> closes < 106', l2: 'Tests midpoint 102 / low 98', c: '#e11d48' },
          { x: 486, title: 'Unresolved Balance', l1: 'Rotates inside 98–106', l2: 'No directional edge forced', c: '#d97706' },
        ].map((card) => (
          <g key={card.title}>
            <rect x={card.x} y="28" width="208" height="118" rx="8" fill={`${card.c}14`} stroke={card.c} />
            <text x={card.x + 104} y="58" textAnchor="middle" fill={card.c} fontSize="11" fontWeight="700">
              {t(card.title)}
            </text>
            <text x={card.x + 104} y="88" textAnchor="middle" fill="var(--or-ink)" fontSize="9.8">
              {t(card.l1)}
            </text>
            <text x={card.x + 104} y="116" textAnchor="middle" fill="var(--or-muted)" fontSize="9.2">
              {t(card.l2)}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="or-caption">
        {t('A frozen opening range alone never supplies an entry signal—check whether a separate qualifying model triggered before the objective was reached.')}
      </figcaption>
    </figure>
  );
};

export const OpeningRangeSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: 'Step 1 — Pre-09:30 Prep & Calendar Check',
      detail: 'Verify America/New_York time, holiday/early-close schedule, ETH vs. RTH feed labels, overnight extremes, and scheduled news releases.',
    },
    {
      title: 'Step 2 — Log 09:30 Open & Running Extremes',
      detail: 'Mark the 09:30 open immediately, then update the running high and low strictly as new prices trade without looking ahead.',
    },
    {
      title: 'Step 3 — Freeze the 10:00 Box & Midpoint',
      detail: 'At 10:00 close, freeze the 30-minute High, Low, and 50% midpoint before judging any breakout or excursion.',
    },
    {
      title: 'Step 4 — Classify Response & Separate Afternoon Samples',
      detail: 'Log post-10:00 acceptance, rejection, or unresolved balance in points/ticks, and keep 13:30–14:00 afternoon studies in a separate sample.',
    },
  ];
  const current = steps[step];
  return (
    <figure className="or-card" data-or-figure="sequence">
      <div className="or-card-head">
        <div className="or-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Interactive 4-Step Morning Observation Sheet Sequence')}</span>
        </div>
        <span className="or-badge">{`${step + 1} / ${steps.length}`}</span>
      </div>
      {!staticOnly && (
        <div className="or-btn-row" style={{ marginBottom: '0.75rem' }}>
          {steps.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              className={`or-btn ${step === idx ? 'is-active' : ''}`}
              onClick={() => setStep(idx)}
            >
              {t(`Step ${idx + 1}`)}
            </button>
          ))}
        </div>
      )}
      <div className="or-stage-desc">
        <strong>{t(current.title)}</strong>
        {t(current.detail)}
      </div>
      <figcaption className="or-caption">
        {t('Recording each stage in real-time order stops you from pretending a 09:52 high was known at 09:35.')}
      </figcaption>
    </figure>
  );
};

export const OpeningRangeCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [high, setHigh] = useState(106);
  const [low, setLow] = useState(98);
  const [currentPrice, setCurrentPrice] = useState(107);
  const [isFrozen, setIsFrozen] = useState(true);
  const [windowType, setWindowType] = useState<'morning-0930' | 'afternoon-1330'>('morning-0930');

  const res = evaluateOpeningRange({ high, low, currentPrice, isFrozen, windowType });

  return (
    <figure className="or-card" data-or-figure="calculator">
      <div className="or-card-head">
        <div className="or-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Opening Range Midpoint & Point/Tick Excursion Calculator (Synthetic)')}</span>
        </div>
        <span className="or-badge">{t('0.5(H + L)')}</span>
      </div>
      {!staticOnly && (
        <div className="or-calc-grid">
          <label className="or-field">
            <span>{t('Session Window')}</span>
            <select value={windowType} onChange={(e) => setWindowType(e.target.value as 'morning-0930' | 'afternoon-1330')}>
              <option value="morning-0930">{t('09:30–10:00 Morning OR')}</option>
              <option value="afternoon-1330">{t('13:30–14:00 Afternoon OR')}</option>
            </select>
          </label>
          <label className="or-field">
            <span>{t('Window State')}</span>
            <select value={isFrozen ? 'frozen' : 'developing'} onChange={(e) => setIsFrozen(e.target.value === 'frozen')}>
              <option value="frozen">{t('Frozen (After Close)')}</option>
              <option value="developing">{t('Developing (Live)')}</option>
            </select>
          </label>
          <label className="or-field">
            <span>{t('Range High (H)')}</span>
            <input type="number" step="0.5" value={high} onChange={(e) => setHigh(Number(e.target.value) || 0)} />
          </label>
          <label className="or-field">
            <span>{t('Range Low (L)')}</span>
            <input type="number" step="0.5" value={low} onChange={(e) => setLow(Number(e.target.value) || 0)} />
          </label>
          <label className="or-field">
            <span>{t('Observed Price')}</span>
            <input type="number" step="0.5" value={currentPrice} onChange={(e) => setCurrentPrice(Number(e.target.value) || 0)} />
          </label>
        </div>
      )}
      <div className="or-metrics-row">
        <div className="or-metric">
          <div className="or-metric-label">{t('Range Width')}</div>
          <div className="or-metric-val">{res.rangeWidth.toFixed(2)} pts</div>
        </div>
        <div className="or-metric">
          <div className="or-metric-label">{t('50% Midpoint')}</div>
          <div className="or-metric-val">{res.midpoint.toFixed(2)}</div>
        </div>
        <div className="or-metric">
          <div className="or-metric-label">{t('±0.5x Range Refs')}</div>
          <div className="or-metric-val">{res.lowerHalfExtension.toFixed(2)} / {res.upperHalfExtension.toFixed(2)}</div>
        </div>
        <div className="or-metric">
          <div className="or-metric-label">{t('Position Status')}</div>
          <div className="or-metric-val">{t(res.statusLabel)}</div>
        </div>
      </div>
      <div className="or-stage-desc">
        <strong>{t(res.clockDisciplineNote)}</strong>
        <span>{t('Report range width and boundary excursion in instrument points/ticks before converting into monetary risk.')}</span>
      </div>
      <figcaption className="or-caption">
        {t('Compare narrow vs. wide opening ranges fairly in points/ticks before choosing stop distances or midpoint expectations.')}
      </figcaption>
    </figure>
  );
};

export const OpeningRangeChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const items = [
    'Confirmed America/New_York date-aware clock and verified exchange holiday/early-close calendar.',
    'Recorded exact futures contract month, RTH vs. ETH session template, and data feed.',
    'Kept developing pre-10:00 extremes separate from the frozen 10:00 range.',
    'Kept 09:30–10:00 distinct from 00:00–00:30 midnight, 08:00–09:30 Venom, and 13:30–14:00 afternoon.',
    'Verified whether a separate entry model triggered before the selected objective was reached.',
    'Evaluated morning and afternoon samples separately using points and ticks.',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const count = checked.filter(Boolean).length;
  const pct = Math.round((count / items.length) * 100);

  return (
    <figure className="or-card" data-or-figure="checklist">
      <div className="or-card-head">
        <div className="or-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate Opening Range Observation Checklist')}</span>
        </div>
        <span className="or-badge">{`${count} / ${items.length}`}</span>
      </div>
      <div className="or-checklist">
        {items.map((item, idx) => (
          <label key={item} className="or-check-item">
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
      <div className="or-meter-track" aria-hidden="true">
        <div className="or-meter-fill" style={{ width: `${pct}%` }} />
      </div>
      <figcaption className="or-caption">
        {t('A clean observation sheet prevents mistaking hindsight boxes for tradable real-time setups.')}
      </figcaption>
    </figure>
  );
};
