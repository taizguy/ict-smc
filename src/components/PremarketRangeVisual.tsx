import React, { useState } from 'react';
import {
  Activity,
  CheckSquare,
  Clock,
  Compass,
  GitCompare,
  Layers,
  PlayCircle,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluatePremarketRange } from '../utils/premarketRangeMath';

export const PremarketRangeHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="pmr-card" data-pmr-figure="hero">
      <div className="pmr-card-head">
        <div className="pmr-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('07:00–09:00 New York Pre-Market Range & Octant Ladder (100–116)')}</span>
        </div>
        <span className="pmr-badge">{t('07:00–09:00 ET')}</span>
      </div>
      <svg
        viewBox="0 0 720 225"
        className="pmr-svg"
        role="img"
        aria-label={t('Split diagram showing the 07:00–09:00 pre-market window on the left and the frozen 100–116 octant ladder with 114 upper eighth overlap on the right')}
      >
        <rect x="10" y="10" width="700" height="205" rx="10" fill="var(--rr-paper)" stroke="var(--pmr-border)" />

        <rect x="28" y="28" width="292" height="170" rx="8" fill="#0891b210" stroke="#0891b2" />
        <text x="174" y="54" textAnchor="middle" fill="#0891b2" fontSize="11.5" fontWeight="700">
          {t('Pre-Market Window')}
        </text>
        <text x="174" y="84" textAnchor="middle" fill="var(--pmr-ink)" fontSize="9.8">
          {t('Standard: 07:00–08:59 (freeze at 09:00)')}
        </text>
        <text x="174" y="108" textAnchor="middle" fill="var(--pmr-ink)" fontSize="9.8">
          {t('08:30 News Day: earlier 08:30 cutoff')}
        </text>
        <rect x="48" y="132" width="252" height="44" rx="6" fill="#d9770614" stroke="#d97706" />
        <text x="174" y="158" textAnchor="middle" fill="#d97706" fontSize="9.5" fontWeight="700">
          {t('Do NOT merge with 08:00–09:30 Venom')}
        </text>

        <rect x="340" y="28" width="352" height="170" rx="8" fill="#7c3aed10" stroke="#7c3aed" />
        <text x="516" y="52" textAnchor="middle" fill="#7c3aed" fontSize="11.5" fontWeight="700">
          {t('Frozen 100–116 Octant Grid (+2 Steps)')}
        </text>
        <line x1="364" y1="74" x2="668" y2="74" stroke="#059669" strokeWidth="1.5" />
        <text x="516" y="69" textAnchor="middle" fill="#059669" fontSize="9.2" fontWeight="700" className="mono">
          {t('H = 116 (100%) | 7/8 Octant = 114 (113–115 FVG)')}
        </text>
        <line x1="364" y1="112" x2="668" y2="112" stroke="#d97706" strokeWidth="1.4" strokeDasharray="4 3" />
        <text x="516" y="106" textAnchor="middle" fill="#d97706" fontSize="9.2" fontWeight="700" className="mono">
          {t('Mid = 108 (50%) | 109–110 FVG misses 114')}
        </text>
        <line x1="364" y1="150" x2="668" y2="150" stroke="#e11d48" strokeWidth="1.5" />
        <text x="516" y="144" textAnchor="middle" fill="#e11d48" fontSize="9.2" fontWeight="700" className="mono">
          {t('L = 100 (0%) | Quarters: 104 & 112')}
        </text>
        <text x="516" y="180" textAnchor="middle" fill="var(--pmr-muted)" fontSize="9.2">
          {t('Location filters PD arrays—never an entry trigger alone')}
        </text>
      </svg>
      <figcaption className="pmr-caption">
        {t('Freeze L and H at the declared cutoff using America/New_York chart time, then calculate midpoint, quarters, and 0.125 octant steps.')}
      </figcaption>
    </figure>
  );
};

export const PremarketWindowsDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="pmr-card" data-pmr-figure="windows">
      <div className="pmr-card-head">
        <div className="pmr-card-title">
          <Clock size={16} aria-hidden="true" />
          <span>{t('Four Morning Session Windows Kept Strictly Separate')}</span>
        </div>
        <span className="pmr-badge">{t('Section 48.1 & 48.5')}</span>
      </div>
      <svg
        viewBox="0 0 720 175"
        className="pmr-svg"
        role="img"
        aria-label={t('Four-band comparison separating Midnight 00:00–00:30, Pre-Market 07:00–09:00, Venom 08:00–09:30, and First Hour 09:30–10:30')}
      >
        <rect x="10" y="10" width="700" height="155" rx="10" fill="var(--rr-paper)" stroke="var(--pmr-border)" />
        {[
          { x: 24, t1: '00:00–00:30', t2: 'Midnight Box', sub: 'Overnight reference', c: '#64748b' },
          { x: 196, t1: '07:00–09:00', t2: 'Pre-Market (2026)', sub: '08:30 cutoff on news', c: '#0891b2' },
          { x: 368, t1: '08:00–09:30', t2: 'Venom (2025)', sub: 'Separate model rules', c: '#7c3aed' },
          { x: 540, t1: '09:30–10:30', t2: 'First Hour', sub: 'Cash dealing range', c: '#059669' },
        ].map((w) => (
          <g key={w.t1}>
            <rect x={w.x} y="28" width="156" height="118" rx="8" fill={`${w.c}14`} stroke={w.c} />
            <text x={w.x + 78} y="56" textAnchor="middle" fill={w.c} fontSize="10.5" fontWeight="700" className="mono">
              {w.t1}
            </text>
            <text x={w.x + 78} y="86" textAnchor="middle" fill="var(--pmr-ink)" fontSize="10" fontWeight="700">
              {t(w.t2)}
            </text>
            <text x={w.x + 78} y="116" textAnchor="middle" fill="var(--pmr-muted)" fontSize="9.2">
              {t(w.sub)}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="pmr-caption">
        {t('On 1-minute bar-open charts, a 09:00 bar belongs to the next interval—never let cash-open approach bars bleed into 7–9 AM.')}
      </figcaption>
    </figure>
  );
};

export const PremarketOctantsDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="pmr-card" data-pmr-figure="octants">
      <div className="pmr-card-head">
        <div className="pmr-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Worked Octant Grid (100–116): FVG Location Filtering')}</span>
        </div>
        <span className="pmr-badge">{t('Section 48.3')}</span>
      </div>
      <svg
        viewBox="0 0 720 190"
        className="pmr-svg"
        role="img"
        aria-label={t('Horizontal octant grid from 100 to 116 comparing a 113–115 FVG overlapping the 114 upper eighth against a 109–110 FVG near midpoint 108')}
      >
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--rr-paper)" stroke="var(--pmr-border)" />
        {[
          { x: 26, lvl: '100', pct: '0%', c: '#e11d48' },
          { x: 102, lvl: '102', pct: '12.5%', c: '#64748b' },
          { x: 178, lvl: '104', pct: '25%', c: '#d97706' },
          { x: 254, lvl: '106', pct: '37.5%', c: '#64748b' },
          { x: 330, lvl: '108', pct: '50%', c: '#0891b2' },
          { x: 406, lvl: '110', pct: '62.5%', c: '#64748b' },
          { x: 482, lvl: '112', pct: '75%', c: '#d97706' },
          { x: 558, lvl: '114', pct: '87.5%', c: '#7c3aed' },
          { x: 634, lvl: '116', pct: '100%', c: '#059669' },
        ].map((o) => (
          <g key={o.lvl}>
            <rect x={o.x} y="30" width="60" height="66" rx="6" fill={`${o.c}14`} stroke={o.c} />
            <text x={o.x + 30} y="56" textAnchor="middle" fill={o.c} fontSize="11" fontWeight="700" className="mono">
              {o.lvl}
            </text>
            <text x={o.x + 30} y="78" textAnchor="middle" fill="var(--pmr-muted)" fontSize="8.8" className="mono">
              {o.pct}
            </text>
          </g>
        ))}
        <rect x="342" y="114" width="110" height="44" rx="6" fill="#d9770614" stroke="#d97706" />
        <text x="397" y="140" textAnchor="middle" fill="#d97706" fontSize="9.2" fontWeight="700">
          {t('109–110 FVG (Mid)')}
        </text>
        <rect x="520" y="114" width="160" height="44" rx="6" fill="#7c3aed18" stroke="#7c3aed" />
        <text x="600" y="140" textAnchor="middle" fill="#7c3aed" fontSize="9.2" fontWeight="700">
          {t('113–115 FVG @ 114 (7/8)')}
        </text>
      </svg>
      <figcaption className="pmr-caption">
        {t('Two valid 3-candle gaps answer different location questions—require the 116 sweep and return before treating 113–115 as post-sweep confirmation.')}
      </figcaption>
    </figure>
  );
};

export const PremarketRegimesDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="pmr-card" data-pmr-figure="regimes">
      <div className="pmr-card-head">
        <div className="pmr-card-title">
          <GitCompare size={16} aria-hidden="true" />
          <span>{t('Trending vs. Balanced Pre-Market & Location + Event + Execution')}</span>
        </div>
        <span className="pmr-badge">{t('Section 48.6 & 48.7')}</span>
      </div>
      <svg
        viewBox="0 0 720 175"
        className="pmr-svg"
        role="img"
        aria-label={t('Three comparison blocks contrasting trending pre-market delivery, balanced midpoint-crossing delivery, and the three-layer Location Event Execution model')}
      >
        <rect x="10" y="10" width="700" height="155" rx="10" fill="var(--rr-paper)" stroke="var(--pmr-border)" />
        {[
          { x: 26, title: 'Trending Morning', l1: 'Climbs 100 -> 116 steadily', l2: 'May reverse OR keep trending', c: '#059669' },
          { x: 256, title: 'Balanced Morning', l1: 'Crosses 108 repeatedly', l2: 'Same 100–116 math, choppy path', c: '#d97706' },
          { x: 486, title: '3-Layer Rule', l1: '114 Location + 116->113 Event', l2: '114 Limit / >117 Stop Execution', c: '#7c3aed' },
        ].map((card) => (
          <g key={card.title}>
            <rect x={card.x} y="28" width="208" height="118" rx="8" fill={`${card.c}14`} stroke={card.c} />
            <text x={card.x + 104} y="58" textAnchor="middle" fill={card.c} fontSize="11" fontWeight="700">
              {t(card.title)}
            </text>
            <text x={card.x + 104} y="88" textAnchor="middle" fill="var(--pmr-ink)" fontSize="9.6">
              {t(card.l1)}
            </text>
            <text x={card.x + 104} y="116" textAnchor="middle" fill="var(--pmr-muted)" fontSize="9.2">
              {t(card.l2)}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="pmr-caption">
        {t('Define trend vs. balance using swing sequence and closing location before replay—never decide based on whether a later trade won.')}
      </figcaption>
    </figure>
  );
};

export const PremarketSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: 'Step 1 — Verify Calendar & Pre-Market Cutoff',
      detail: 'Confirm America/New_York chart time and choose 09:00 cutoff (or 08:30 on scheduled 08:30 report days) before 07:00 opens.',
    },
    {
      title: 'Step 2 — Track Developing Extremes (07:00–08:59)',
      detail: 'Exclude 09:00 opening bars on bar-open charts; only freeze L and H after the cutoff bar closes.',
    },
    {
      title: 'Step 3 — Compute Midpoint, Quarters & Octants',
      detail: 'Calculate (H − L) ÷ 8 increments to map 25%, 50%, 75%, and 87.5% octants alongside NQ vs. ES extremes.',
    },
    {
      title: 'Step 4 — Pair Location, Post-Cutoff Event & Execution',
      detail: 'Require both sweep + close return + FVG overlap, and log unfilled limits or >117 stop-outs without altering frozen anchors.',
    },
  ];
  const current = steps[step];
  return (
    <figure className="pmr-card" data-pmr-figure="sequence">
      <div className="pmr-card-head">
        <div className="pmr-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Interactive 4-Step 7–9 AM Pre-Market Study Sequence')}</span>
        </div>
        <span className="pmr-badge">{`${step + 1} / ${steps.length}`}</span>
      </div>
      {!staticOnly && (
        <div className="pmr-btn-row" style={{ marginBottom: '0.75rem' }}>
          {steps.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              className={`pmr-btn ${step === idx ? 'is-active' : ''}`}
              onClick={() => setStep(idx)}
            >
              {t(`Step ${idx + 1}`)}
            </button>
          ))}
        </div>
      )}
      <div className="pmr-stage-desc">
        <strong>{t(current.title)}</strong>
        {t(current.detail)}
      </div>
      <figcaption className="pmr-caption">
        {t('Retain original study anchors after entry—document any revised range as a separate version.')}
      </figcaption>
    </figure>
  );
};

export const PremarketCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [high, setHigh] = useState(116);
  const [low, setLow] = useState(100);
  const [probePrice, setProbePrice] = useState(114);
  const [eventCutoff, setEventCutoff] = useState<'standard-0900' | 'news-0830'>('standard-0900');

  const res = evaluatePremarketRange({ high, low, probePrice, eventCutoff });

  return (
    <figure className="pmr-card" data-pmr-figure="calculator">
      <div className="pmr-card-head">
        <div className="pmr-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Live 7–9 AM Pre-Market Octant & Location Calculator (Synthetic)')}</span>
        </div>
        <span className="pmr-badge">{t('(H − L) ÷ 8')}</span>
      </div>
      {!staticOnly && (
        <div className="pmr-calc-grid">
          <label className="pmr-field">
            <span>{t('Pre-Market High (H)')}</span>
            <input type="number" step="0.5" value={high} onChange={(e) => setHigh(Number(e.target.value) || 0)} />
          </label>
          <label className="pmr-field">
            <span>{t('Pre-Market Low (L)')}</span>
            <input type="number" step="0.5" value={low} onChange={(e) => setLow(Number(e.target.value) || 0)} />
          </label>
          <label className="pmr-field">
            <span>{t('FVG / PD Array Price')}</span>
            <input type="number" step="0.5" value={probePrice} onChange={(e) => setProbePrice(Number(e.target.value) || 0)} />
          </label>
          <label className="pmr-field">
            <span>{t('Declared Cutoff')}</span>
            <select value={eventCutoff} onChange={(e) => setEventCutoff(e.target.value as 'standard-0900' | 'news-0830')}>
              <option value="standard-0900">{t('09:00 ET (Standard)')}</option>
              <option value="news-0830">{t('08:30 ET (News Day)')}</option>
            </select>
          </label>
        </div>
      )}
      <div className="pmr-metrics-row">
        <div className="pmr-metric">
          <div className="pmr-metric-label">{t('Octant Step (1/8)')}</div>
          <div className="pmr-metric-val">{res.octantStep.toFixed(2)} pts</div>
        </div>
        <div className="pmr-metric">
          <div className="pmr-metric-label">{t('Midpoint (50%)')}</div>
          <div className="pmr-metric-val">{res.midpoint.toFixed(2)}</div>
        </div>
        <div className="pmr-metric">
          <div className="pmr-metric-label">{t('Quarters (25% / 75%)')}</div>
          <div className="pmr-metric-val">{res.q25.toFixed(2)} / {res.q75.toFixed(2)}</div>
        </div>
        <div className="pmr-metric">
          <div className="pmr-metric-label">{t('Octants (1/8..7/8)')}</div>
          <div className="pmr-metric-val">{res.octants.map((o) => o.level).join(', ')}</div>
        </div>
      </div>
      <div className="pmr-stage-desc">
        <strong>{t(res.zoneLabel)}</strong>
        <span>{t(res.cutoffNote)}</span>
      </div>
      <figcaption className="pmr-caption">
        {t('Octants map location cleanly; always pair location with a post-cutoff event and predefined invalidation.')}
      </figcaption>
    </figure>
  );
};

export const PremarketChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const items = [
    'Confirmed America/New_York chart time and declared 09:00 (or 08:30 news-day) cutoff.',
    'Verified bar-open timestamp convention so the 09:00 bar stayed outside 07:00–09:00.',
    'Kept 07:00–09:00 distinct from 08:00–09:30 Venom, 00:00–00:30 midnight, and 09:30–10:30 first hour.',
    'Classified trending vs. balanced pre-market delivery before judging post-09:30 reversals.',
    'Separated Location (octant), Event (sweep + close return), and Execution (entry, stop, non-fill).',
    'Preserved original anchors without shifting L or H after an entry or outcome.',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const count = checked.filter(Boolean).length;
  const pct = Math.round((count / items.length) * 100);

  return (
    <figure className="pmr-card" data-pmr-figure="checklist">
      <div className="pmr-card-head">
        <div className="pmr-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate Pre-Market Range & Execution Checklist')}</span>
        </div>
        <span className="pmr-badge">{`${count} / ${items.length}`}</span>
      </div>
      <div className="pmr-checklist">
        {items.map((item, idx) => (
          <label key={item} className="pmr-check-item">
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
      <div className="pmr-meter-track" aria-hidden="true">
        <div className="pmr-meter-fill" style={{ width: `${pct}%` }} />
      </div>
      <figcaption className="pmr-caption">
        {t('Retain both unfilled limit misses and stopped-out executions in your pre-market log.')}
      </figcaption>
    </figure>
  );
};
