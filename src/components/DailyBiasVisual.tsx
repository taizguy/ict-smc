import React, { useState } from 'react';
import {
  Activity,
  BarChart2,
  CheckSquare,
  Compass,
  Layers,
  PlayCircle,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import {
  evaluateDailyBias,
  type BiasStructureState,
  type PdhPdlInteraction,
} from '../utils/dailyBiasMath';

export const DailyBiasHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="db-card" data-db-figure="hero">
      <div className="db-card-head">
        <div className="db-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('4-Pillar Daily Bias Architecture')}</span>
        </div>
        <span className="db-badge">{t('Bias ≠ Trigger')}</span>
      </div>
      <svg
        viewBox="0 0 720 240"
        className="db-svg"
        role="img"
        aria-label={t('Four pillars for determining daily bias: HTF structure, PDH/PDL, Draw on Liquidity, and Invalidation')}
      >
        <rect x="12" y="12" width="696" height="216" rx="10" fill="var(--rr-paper)" stroke="var(--db-border)" />

        <rect x="28" y="34" width="152" height="172" rx="8" fill="#0f766e1a" stroke="#0f766e" />
        <text x="104" y="58" textAnchor="middle" fill="#0f766e" fontSize="11.5" fontWeight="700">{t('1. HTF Structure')}</text>
        <text x="104" y="88" textAnchor="middle" fill="var(--db-ink)" fontSize="10">{t('Daily & 4H Swings')}</text>
        <text x="104" y="110" textAnchor="middle" fill="var(--db-muted)" fontSize="9.5">{t('BOS vs. CHoCH')}</text>
        <text x="104" y="132" textAnchor="middle" fill="var(--db-muted)" fontSize="9.5">{t('Premium / Discount')}</text>
        <text x="104" y="182" textAnchor="middle" fill="#0f766e" fontSize="9.5" fontWeight="700">{t('Frames Context')}</text>

        <rect x="196" y="34" width="152" height="172" rx="8" fill="#0891b21a" stroke="#0891b2" />
        <text x="272" y="58" textAnchor="middle" fill="#0891b2" fontSize="11.5" fontWeight="700">{t('2. PDH / PDL State')}</text>
        <text x="272" y="88" textAnchor="middle" fill="var(--db-ink)" fontSize="10">{t('Sweep vs. Close')}</text>
        <text x="272" y="110" textAnchor="middle" fill="var(--db-muted)" fontSize="9.5">{t('Rejection = Reversal')}</text>
        <text x="272" y="132" textAnchor="middle" fill="var(--db-muted)" fontSize="9.5">{t('Acceptance = Trend')}</text>
        <text x="272" y="182" textAnchor="middle" fill="#0891b2" fontSize="9.5" fontWeight="700">{t('Tests Reaction')}</text>

        <rect x="364" y="34" width="152" height="172" rx="8" fill="#d977061a" stroke="#d97706" />
        <text x="440" y="58" textAnchor="middle" fill="#d97706" fontSize="11.5" fontWeight="700">{t('3. Draw on Liquidity')}</text>
        <text x="440" y="88" textAnchor="middle" fill="var(--db-ink)" fontSize="10">{t('Nearest Clean Magnet')}</text>
        <text x="440" y="110" textAnchor="middle" fill="var(--db-muted)" fontSize="9.5">{t('BSL / EQH / PWH')}</text>
        <text x="440" y="132" textAnchor="middle" fill="var(--db-muted)" fontSize="9.5">{t('SSL / EQL / Daily FVG')}</text>
        <text x="440" y="182" textAnchor="middle" fill="#d97706" fontSize="9.5" fontWeight="700">{t('Names Objective')}</text>

        <rect x="532" y="34" width="160" height="172" rx="8" fill="#e11d481a" stroke="#e11d48" />
        <text x="612" y="58" textAnchor="middle" fill="#e11d48" fontSize="11.5" fontWeight="700">{t('4. Invalidation Line')}</text>
        <text x="612" y="88" textAnchor="middle" fill="var(--db-ink)" fontSize="10">{t('Pre-Session Cutoff')}</text>
        <text x="612" y="110" textAnchor="middle" fill="var(--db-muted)" fontSize="9.5">{t('Separates Judas Wick')}</text>
        <text x="612" y="132" textAnchor="middle" fill="var(--db-muted)" fontSize="9.5">{t('From Thesis Failure')}</text>
        <text x="612" y="182" textAnchor="middle" fill="#e11d48" fontSize="9.5" fontWeight="700">{t('Or Stand Aside')}</text>
      </svg>
      <figcaption className="db-caption">
        {t('A complete daily bias plan combines higher-timeframe context, PDH/PDL reaction, a clear liquidity target, and an explicit invalidation rule.')}
      </figcaption>
    </figure>
  );
};

export const DailyBiasPdhPdlDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="db-card" data-db-figure="pdh-pdl">
      <div className="db-card-head">
        <div className="db-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('PDH / PDL Reaction Matrix: Sweep vs. Acceptance vs. Inside Day')}</span>
        </div>
        <span className="db-badge">{t('3 Regimes')}</span>
      </div>
      <svg
        viewBox="0 0 720 235"
        className="db-svg"
        role="img"
        aria-label={t('Three PDH/PDL daily bias outcomes: sweep and reclaim, displacement close acceptance, and neutral inside day')}
      >
        <rect x="12" y="12" width="696" height="211" rx="10" fill="var(--rr-paper)" stroke="var(--db-border)" />

        {/* Col 1 */}
        <rect x="26" y="28" width="212" height="178" rx="8" fill="var(--db-surface)" stroke="var(--db-border)" />
        <text x="132" y="48" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="700">{t('1. PDL Sweep & Reclaim')}</text>
        <line x1="44" y1="74" x2="220" y2="74" stroke="#0891b2" strokeDasharray="4 3" />
        <text x="46" y="69" fill="#0891b2" fontSize="9" className="mono">{t('PDH')}</text>
        <line x1="44" y1="146" x2="220" y2="146" stroke="#d97706" strokeDasharray="4 3" />
        <text x="46" y="141" fill="#d97706" fontSize="9" className="mono">{t('PDL')}</text>
        <polyline points="58,120 98,166 130,136 196,76" fill="none" stroke="#059669" strokeWidth="2.4" />
        <text x="132" y="192" textAnchor="middle" fill="var(--db-muted)" fontSize="9.5">{t('Bullish reversal toward PDH')}</text>

        {/* Col 2 */}
        <rect x="254" y="28" width="212" height="178" rx="8" fill="var(--db-surface)" stroke="var(--db-border)" />
        <text x="360" y="48" textAnchor="middle" fill="#0891b2" fontSize="11" fontWeight="700">{t('2. Body Close Above PDH')}</text>
        <line x1="272" y1="104" x2="448" y2="104" stroke="#0891b2" strokeDasharray="4 3" />
        <text x="274" y="99" fill="#0891b2" fontSize="9" className="mono">{t('PDH')}</text>
        <line x1="272" y1="160" x2="448" y2="160" stroke="#d97706" strokeDasharray="4 3" />
        <text x="274" y="155" fill="#d97706" fontSize="9" className="mono">{t('PDL')}</text>
        <polyline points="284,142 326,112 362,88 424,62" fill="none" stroke="#0891b2" strokeWidth="2.4" />
        <text x="360" y="192" textAnchor="middle" fill="var(--db-muted)" fontSize="9.5">{t('Continuation toward PWH')}</text>

        {/* Col 3 */}
        <rect x="482" y="28" width="212" height="178" rx="8" fill="var(--db-surface)" stroke="var(--db-border)" />
        <text x="588" y="48" textAnchor="middle" fill="#d97706" fontSize="11" fontWeight="700">{t('3. Inside-Range Chop')}</text>
        <line x1="500" y1="74" x2="676" y2="74" stroke="#0891b2" strokeDasharray="4 3" />
        <text x="502" y="69" fill="#0891b2" fontSize="9" className="mono">{t('PDH')}</text>
        <line x1="500" y1="160" x2="676" y2="160" stroke="#d97706" strokeDasharray="4 3" />
        <text x="502" y="155" fill="#d97706" fontSize="9" className="mono">{t('PDL')}</text>
        <polyline points="512,118 544,104 576,128 608,108 648,122" fill="none" stroke="#64748b" strokeWidth="2.4" />
        <text x="588" y="192" textAnchor="middle" fill="var(--db-muted)" fontSize="9.5">{t('Neutral — Stand Aside')}</text>
      </svg>
      <figcaption className="db-caption">
        {t('Separate rejection back inside PDH/PDL from sustained body-close acceptance outside—and recognize inside-day chop early.')}
      </figcaption>
    </figure>
  );
};

export const DailyBiasDolDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="db-card" data-db-figure="dol-matrix">
      <div className="db-card-head">
        <div className="db-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Weekly Profile Context & Draw on Liquidity (Mon → Fri)')}</span>
        </div>
        <span className="db-badge">{t('Weekly Rhythm')}</span>
      </div>
      <svg
        viewBox="0 0 720 220"
        className="db-svg"
        role="img"
        aria-label={t('Bullish weekly profile template showing early-week sweep, mid-week expansion, and Friday consolidation')}
      >
        <rect x="12" y="12" width="696" height="196" rx="10" fill="var(--rr-paper)" stroke="var(--db-border)" />

        {[
          { x: 36, day: 'Mon', sub: 'Range / Probe' },
          { x: 170, day: 'Tue', sub: 'LOW Sweep' },
          { x: 304, day: 'Wed', sub: 'Expansion' },
          { x: 438, day: 'Thu', sub: 'DOL Reach' },
          { x: 572, day: 'Fri', sub: 'Partial / Chop' },
        ].map((d) => (
          <g key={d.day}>
            <rect x={d.x} y="32" width="118" height="156" rx="6" fill="var(--db-surface)" stroke="var(--db-border)" />
            <text x={d.x + 59} y="52" textAnchor="middle" fill="var(--db-ink)" fontSize="11" fontWeight="700">{t(d.day)}</text>
            <text x={d.x + 59} y="176" textAnchor="middle" fill="var(--db-muted)" fontSize="9.5">{t(d.sub)}</text>
          </g>
        ))}

        <polyline
          points="72,118 118,128 210,154 252,126 356,92 496,62 622,74"
          fill="none"
          stroke="#0f766e"
          strokeWidth="2.8"
        />
        <circle cx="210" cy="154" r="5" fill="#d97706" />
        <circle cx="496" cy="62" r="5" fill="#059669" />
      </svg>
      <figcaption className="db-caption">
        {t('In an illustrative bullish week, early-week dips frequently form the Low of the Week before Wednesday–Thursday expand toward weekly Buy-Side Liquidity.')}
      </figcaption>
    </figure>
  );
};

export const DailyBiasInvalidationDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="db-card" data-db-figure="invalidation">
      <div className="db-card-head">
        <div className="db-card-title">
          <BarChart2 size={16} aria-hidden="true" />
          <span>{t('Worked Synthetic EUR/USD: Judas Sweep (1.0834) vs. Invalidation (1.0825)')}</span>
        </div>
        <span className="db-badge">{t('Synthetic Example')}</span>
      </div>
      <svg
        viewBox="0 0 720 262"
        className="db-svg"
        role="img"
        aria-label={t('Synthetic EURUSD diagram separating a 1.0834 PDL Judas sweep from true 1.0825 bias invalidation')}
      >
        <rect x="12" y="12" width="696" height="238" rx="10" fill="var(--rr-paper)" stroke="var(--db-border)" />

        <line x1="60" y1="54" x2="660" y2="54" stroke="#0891b2" strokeDasharray="4 3" />
        <text x="64" y="48" fill="#0891b2" fontSize="10" className="mono">{t('1.0920 PDH / 1.0965 PWH Objective')}</text>

        <line x1="60" y1="150" x2="660" y2="150" stroke="#d97706" strokeDasharray="4 3" />
        <text x="656" y="144" textAnchor="end" fill="#d97706" fontSize="10" className="mono">{t('1.0840 Previous Day Low (PDL)')}</text>

        <line x1="60" y1="194" x2="660" y2="194" stroke="#e11d48" strokeWidth="1.4" />
        <text x="656" y="188" textAnchor="end" fill="#e11d48" fontSize="10" className="mono">{t('1.0825 True Bullish Bias Invalidation (1H/4H Close Below)')}</text>

        {/* Qualifying path */}
        <polyline points="86,120 170,174 224,132 305,146 430,88 530,58" fill="none" stroke="#059669" strokeWidth="2.6" />
        <circle cx="170" cy="174" r="5" fill="#d97706" />
        <text x="182" y="168" fill="#d97706" fontSize="9.5" fontWeight="700">{t('03:00 ET Sweep 1.0834 → Reclaim')}</text>

        {/* Invalidated branch */}
        <polyline points="170,174 220,192 286,216" fill="none" stroke="#e11d48" strokeWidth="2.2" strokeDasharray="5 3" />
        <text x="296" y="219" fill="#e11d48" fontSize="9.5" fontWeight="700">{t('1.0818 Close = Cancel Bias')}</text>
      </svg>
      <figcaption className="db-caption">
        {t('Invented EUR/USD study figures: distinguishing a shallow raid below PDL from a structural close below 1.0825 protects you from both early shakeouts and stubborn losing holds.')}
      </figcaption>
    </figure>
  );
};

export const DailyBiasSequence: React.FC<{ staticOnly?: boolean }> = () => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const stages = [
    {
      title: '1. Mark PDH, PDL & PWH/PWL',
      detail:
        'Draw Previous Day High/Low and Previous Week High/Low using your instrument’s standardized daily rollover clock before London opens.',
    },
    {
      title: '2. Identify Nearest Draw on Liquidity',
      detail:
        'Check Daily and 4H structure to see whether clean Buy-Side Liquidity, Sell-Side Liquidity, or an unmitigated Daily FVG acts as the primary magnet.',
    },
    {
      title: '3. Watch London / NY Raid vs. Acceptance',
      detail:
        'Observe whether price sweeps one extreme and snaps back inside (reversal bias) or closes outside with displacement (continuation bias)—or stays Neutral inside range.',
    },
    {
      title: '4. Trigger or Trigger Invalidation',
      detail:
        'Drop to 15m/5m inside a Kill Zone for an aligned MSS + FVG entry, and step aside immediately if price closes beyond your pre-written invalidation line.',
    },
  ];

  return (
    <figure className="db-card" data-db-figure="sequence">
      <div className="db-card-head">
        <div className="db-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('4-Stage Pre-Session Daily Bias Routine')}</span>
        </div>
        <span className="db-badge">{t(`Stage ${step + 1} / 4`)}</span>
      </div>
      <div className="db-btn-row">
        {stages.map((s, idx) => (
          <button
            key={s.title}
            type="button"
            className={`db-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            {t(s.title)}
          </button>
        ))}
      </div>
      <div className="db-stage-desc">
        <strong>{t(stages[step].title)}</strong>
        <span>{t(stages[step].detail)}</span>
      </div>
      <figcaption className="db-caption">
        {t('Always separate pre-session directional bias from intraday execution confirmation.')}
      </figcaption>
    </figure>
  );
};

export const DailyBiasCalculator: React.FC<{ staticOnly?: boolean }> = () => {
  const { t } = useTranslation();
  const [structure, setStructure] = useState<BiasStructureState>('bullish-bos');
  const [pdInteraction, setPdInteraction] = useState<PdhPdlInteraction>('swept-pdl-reclaimed');
  const [dolLocation, setDolLocation] = useState<'above-pdh' | 'below-pdl' | 'balanced-eq'>('above-pdh');
  const [weeklyDay, setWeeklyDay] = useState<'mon-tue' | 'wed-thu' | 'fri'>('mon-tue');

  const res = evaluateDailyBias({ structure, pdInteraction, dolLocation, weeklyDay });

  return (
    <figure className="db-card" data-db-figure="calculator">
      <div className="db-card-head">
        <div className="db-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Interactive Daily Bias & Invalidation Matrix')}</span>
        </div>
        <span className="db-badge">{t(res.verdict)}</span>
      </div>
      <div className="db-calc-grid">
        <label className="db-field">
          <span>{t('D1 / 4H Structure')}</span>
          <select value={structure} onChange={(e) => setStructure(e.target.value as BiasStructureState)}>
            <option value="bullish-bos">{t('Bullish BOS / Discount Hold')}</option>
            <option value="bearish-bos">{t('Bearish BOS / Premium Reject')}</option>
            <option value="consolidation">{t('Mixed / Range Consolidation')}</option>
          </select>
        </label>
        <label className="db-field">
          <span>{t('PDH / PDL State')}</span>
          <select value={pdInteraction} onChange={(e) => setPdInteraction(e.target.value as PdhPdlInteraction)}>
            <option value="swept-pdl-reclaimed">{t('Swept PDL & Reclaimed')}</option>
            <option value="closed-above-pdh">{t('Displaced & Closed Above PDH')}</option>
            <option value="swept-pdh-rejected">{t('Swept PDH & Rejected Inside')}</option>
            <option value="closed-below-pdl">{t('Displaced & Closed Below PDL')}</option>
            <option value="inside-range">{t('Stuck Inside Prior Range')}</option>
          </select>
        </label>
        <label className="db-field">
          <span>{t('Nearest Draw on Liquidity')}</span>
          <select value={dolLocation} onChange={(e) => setDolLocation(e.target.value as 'above-pdh' | 'below-pdl' | 'balanced-eq')}>
            <option value="above-pdh">{t('BSL / Daily FVG Above PDH')}</option>
            <option value="below-pdl">{t('SSL / Daily FVG Below PDL')}</option>
            <option value="balanced-eq">{t('Equidistant / Balanced')}</option>
          </select>
        </label>
        <label className="db-field">
          <span>{t('Weekly Profile Day')}</span>
          <select value={weeklyDay} onChange={(e) => setWeeklyDay(e.target.value as 'mon-tue' | 'wed-thu' | 'fri')}>
            <option value="mon-tue">{t('Monday–Tuesday (Early Week)')}</option>
            <option value="wed-thu">{t('Wednesday–Thursday (Mid Week)')}</option>
            <option value="fri">{t('Friday (Late Week)')}</option>
          </select>
        </label>
      </div>

      <div className="db-metrics-row">
        <div className="db-metric">
          <div className="db-metric-label">{t('Conditional Bias')}</div>
          <div className="db-metric-val">{t(res.verdict)}</div>
        </div>
        <div className="db-metric">
          <div className="db-metric-label">{t('Alignment Score')}</div>
          <div className="db-metric-val">{res.confidenceScore} / 100</div>
        </div>
        <div className="db-metric">
          <div className="db-metric-label">{t('Primary Objective')}</div>
          <div className="db-metric-val" style={{ fontSize: '0.84rem', fontFamily: 'var(--font-sans)' }}>
            {t(res.targetObjective)}
          </div>
        </div>
      </div>

      <div className="db-stage-desc">
        <strong>{t('Invalidation & Session Guidance')}</strong>
        <p style={{ margin: '0.25rem 0' }}>{t(res.invalidationRule)}</p>
        <p style={{ margin: '0.25rem 0 0', color: 'var(--db-muted)' }}>{t(res.sessionGuidance)}</p>
      </div>
      <figcaption className="db-caption">
        {t('Alignment scores summarize chart-filter agreement for study notes; high scores never guarantee directional accuracy.')}
      </figcaption>
    </figure>
  );
};

export const DailyBiasChecklist: React.FC<{ staticOnly?: boolean }> = () => {
  const { t } = useTranslation();
  const items = [
    'Marked PDH, PDL, PWH, and PWL on the instrument’s standardized session feed',
    'Identified Daily/4H structure direction and Premium/Discount location',
    'Named one clean Draw on Liquidity objective (or tagged Neutral / Stand Aside)',
    'Checked high-impact calendar events (CPI, NFP, FOMC) for NY session',
    'Written an exact price close that invalidates today’s conditional bias',
    'Separated directional bias from the lower-timeframe Kill Zone entry trigger',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const done = checked.filter(Boolean).length;

  return (
    <figure className="db-card" data-db-figure="checklist">
      <div className="db-card-head">
        <div className="db-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate Pre-Session Daily Bias Checklist')}</span>
        </div>
        <span className="db-badge">{done} / {items.length}</span>
      </div>
      <div className="db-checklist">
        {items.map((item, idx) => (
          <label key={item} className="db-check-item">
            <input
              type="checkbox"
              checked={checked[idx]}
              onChange={() =>
                setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)))
              }
            />
            <span>{t(item)}</span>
          </label>
        ))}
      </div>
      <div className="db-meter-track" aria-hidden="true">
        <div className="db-meter-fill" style={{ width: `${(done / items.length) * 100}%` }} />
      </div>
      <figcaption className="db-caption">
        {t('Consistent pre-session checks replace emotional guessing with falsifiable directional notes.')}
      </figcaption>
    </figure>
  );
};
