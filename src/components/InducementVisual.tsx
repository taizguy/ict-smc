import React, { useState } from 'react';
import {
  Activity,
  CheckSquare,
  Compass,
  GitCompare,
  Layers,
  PlayCircle,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { evaluateInducementSetup } from '../utils/inducementMath';

function IdmCandles({
  bars,
  ox,
  oy,
  step = 34,
  width = 12,
}: {
  bars: { o: number; h: number; l: number; c: number; accent?: string }[];
  ox: number;
  oy: number;
  step?: number;
  width?: number;
}) {
  return (
    <g>
      {bars.map((b, i) => {
        const x = ox + i * step;
        const bull = b.c < b.o;
        const top = oy + Math.min(b.o, b.c);
        const bodyH = Math.max(4, Math.abs(b.c - b.o));
        const fill = b.accent ?? (bull ? '#10B981' : '#1E293B');
        const stroke = b.accent ?? (bull ? '#047857' : '#0F172A');
        return (
          <g key={i}>
            <line x1={x} y1={oy + b.h} x2={x} y2={oy + b.l} stroke={stroke} strokeWidth="1.5" />
            <rect x={x - width / 2} y={top} width={width} height={bodyH} rx="1.5" fill={fill} stroke={stroke} strokeWidth="0.9" />
          </g>
        );
      })}
    </g>
  );
}

export const InducementHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="idm-card" data-idm-figure="hero">
      <div className="idm-card-head">
        <div className="idm-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Structural Inducement (IDM) vs. Premature Entry Trap')}</span>
        </div>
        <span className="idm-badge">{t('Pre-POI Trap')}</span>
      </div>
      <svg
        viewBox="0 0 760 250"
        className="idm-svg"
        role="img"
        aria-label={t('Side-by-side candlestick comparison contrasting premature entry at an internal inducement shelf against waiting for the sweep into the deeper Order Block')}
      >
        <rect x="6" y="6" width="748" height="238" rx="12" fill="#FFFDF7" stroke="#D6CFC2" strokeWidth="1.2" />

        {/* Left: Premature Entry at IDM */}
        <rect x="20" y="20" width="350" height="210" rx="10" fill="#FFF1F2" stroke="#E11D48" strokeWidth="1.4" />
        <rect x="34" y="32" width="174" height="20" rx="5" fill="#E11D48" />
        <text x="121" y="45.5" fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
          {t('TRAP · EARLY BUY AT IDM')}
        </text>
        <line x1="34" y1="108" x2="354" y2="108" stroke="#D97706" strokeWidth="1.5" strokeDasharray="5 4" />
        <text x="350" y="100" fontSize="9" fontWeight="800" textAnchor="end" fill="#B45309">
          {t('IDM Shelf (110.5) · "The Cheese"')}
        </text>
        <IdmCandles
          bars={[
            { o: 124, h: 100, l: 128, c: 104 },
            { o: 104, h: 52, l: 108, c: 58 },
            { o: 58, h: 54, l: 84, c: 76, accent: '#D97706' },
            { o: 76, h: 66, l: 82, c: 70 },
            { o: 70, h: 68, l: 128, c: 122, accent: '#E11D48' },
            { o: 122, h: 116, l: 138, c: 132 },
          ]}
          ox={76}
          oy={44}
          step={46}
          width={14}
        />
        <text x="34" y="212" fontSize="9.8" fontWeight="700" fill="#9F1239">
          {t('Early long at 110.80 gets swept before deeper OB.')}
        </text>

        {/* Right: Wait for Sweep + Deeper POI + MSS */}
        <rect x="390" y="20" width="350" height="210" rx="10" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.4" />
        <rect x="404" y="32" width="194" height="20" rx="5" fill="#10B981" />
        <text x="501" y="45.5" fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
          {t('DISCIPLINE · SWEEP -> POI -> MSS')}
        </text>
        <line x1="404" y1="108" x2="724" y2="108" stroke="#D97706" strokeWidth="1.4" strokeDasharray="5 4" />
        <text x="720" y="100" fontSize="9" fontWeight="800" textAnchor="end" fill="#B45309">
          {t('IDM Swept (110.5)')}
        </text>
        <rect x="404" y="156" width="320" height="22" rx="4" fill="#06B6D4" fillOpacity="0.18" stroke="#0891B2" />
        <text x="716" y="170.5" fontSize="9" fontWeight="800" textAnchor="end" fill="#0E7490">
          {t('Deeper Unmitigated OB (102–104)')}
        </text>
        <IdmCandles
          bars={[
            { o: 124, h: 100, l: 128, c: 104 },
            { o: 104, h: 52, l: 108, c: 58 },
            { o: 58, h: 54, l: 84, c: 76, accent: '#D97706' },
            { o: 76, h: 66, l: 82, c: 70 },
            { o: 70, h: 68, l: 132, c: 112, accent: '#0891B2' },
            { o: 112, h: 54, l: 116, c: 60, accent: '#10B981' },
          ]}
          ox={446}
          oy={44}
          step={46}
          width={14}
        />
        <text x="404" y="212" fontSize="9.8" fontWeight="700" fill="#065F46">
          {t('Sweep clears IDM into 103.20 OB -> Bullish MSS.')}
        </text>
      </svg>
      <figcaption className="idm-caption">
        {t('An internal pullback ahead of an unmitigated zone attracts early stops, yet clearing it still requires structural MSS confirmation.')}
      </figcaption>
    </figure>
  );
};

export const InducementAnatomyDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="idm-card" data-idm-figure="anatomy">
      <div className="idm-card-head">
        <div className="idm-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Pullback Qualification: Valid IDM vs. Inside-Bar Noise')}</span>
        </div>
        <span className="idm-badge">{t('Candle Rule')}</span>
      </div>
      <svg
        viewBox="0 0 760 210"
        className="idm-svg"
        role="img"
        aria-label={t('Side-by-side candlestick geometry comparing an inside bar with a valid pullback that sweeps the prior extreme candle low')}
      >
        <rect x="6" y="6" width="748" height="198" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />

        <rect x="20" y="20" width="350" height="170" rx="8" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.3" />
        <text x="195" y="42" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="800">
          {t('VALID PULLBACK · SWEEPS PRIOR LOW')}
        </text>
        <line x1="115" y1="126" x2="285" y2="126" stroke="#059669" strokeWidth="1.4" strokeDasharray="4 3" />
        <IdmCandles
          bars={[
            { o: 68, h: 36, l: 74, c: 42 },
            { o: 42, h: 40, l: 94, c: 82, accent: '#D97706' },
          ]}
          ox={156}
          oy={52}
          step={76}
          width={22}
        />
        <text x="195" y="172" textAnchor="middle" fill="#065F46" fontSize="9.8" fontWeight="700">
          {t('Bar 2 breaks below Bar 1 low -> valid IDM shelf')}
        </text>

        <rect x="390" y="20" width="350" height="170" rx="8" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.3" />
        <text x="565" y="42" textAnchor="middle" fill="#B45309" fontSize="11" fontWeight="800">
          {t('INVALID NOISE · INSIDE BAR ONLY')}
        </text>
        <line x1="485" y1="132" x2="655" y2="132" stroke="#D97706" strokeWidth="1.4" strokeDasharray="4 3" />
        <IdmCandles
          bars={[
            { o: 84, h: 24, l: 88, c: 30 },
            { o: 44, h: 36, l: 74, c: 68, accent: '#94A3B8' },
          ]}
          ox={526}
          oy={46}
          step={76}
          width={22}
        />
        <text x="565" y="172" textAnchor="middle" fill="#92400E" fontSize="9.8" fontWeight="700">
          {t('Bar 2 stays inside Bar 1 range -> ignore as IDM')}
        </text>
      </svg>
      <figcaption className="idm-caption">
        {t('Fixing a candle-sweep rule ahead of chart replay prevents drawing imaginary inducement shelves on inside-bar pauses.')}
      </figcaption>
    </figure>
  );
};

export const InducementComparisonDiagram: React.FC = () => {
  const { t } = useTranslation();
  const cards = [
    {
      title: 'Inducement (IDM)',
      sub: 'Internal pre-POI trap',
      sub2: 'Cleared before OB/FVG',
      c: '#D97706',
      bg: '#FFFBEB',
      pts: '18,54 44,18 68,36 92,16 118,58',
    },
    {
      title: 'False Breakout',
      sub: 'Range edge probe',
      sub2: 'Closes back inside range',
      c: '#E11D48',
      bg: '#FFF1F2',
      pts: '18,48 48,28 74,10 100,40 124,56',
    },
    {
      title: 'Liquidity Sweep',
      sub: 'Major BSL / SSL raid',
      sub2: 'Needs opposite MSS shift',
      c: '#7C3AED',
      bg: '#F5F3FF',
      pts: '18,52 52,24 78,8 102,42 128,58',
    },
    {
      title: 'Valid BOS',
      sub: 'Trend continuation',
      sub2: 'Sustained body close',
      c: '#059669',
      bg: '#ECFDF5',
      pts: '18,58 50,34 72,44 106,18 128,10',
    },
  ];
  return (
    <figure className="idm-card" data-idm-figure="comparison">
      <div className="idm-card-head">
        <div className="idm-card-title">
          <GitCompare size={16} aria-hidden="true" />
          <span>{t('4 Related Events: IDM vs. False Breakout vs. Sweep vs. BOS')}</span>
        </div>
        <span className="idm-badge">{t('Classification')}</span>
      </div>
      <svg
        viewBox="0 0 760 215"
        className="idm-svg"
        role="img"
        aria-label={t('Four-card classification comparing Inducement, False Breakout, External Liquidity Sweep, and Break of Structure')}
      >
        <rect x="6" y="6" width="748" height="203" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
        {cards.map((card, idx) => {
          const x = 20 + idx * 182;
          return (
            <g key={card.title}>
              <rect x={x} y="20" width="172" height="174" rx="8" fill={card.bg} stroke={card.c} strokeWidth="1.2" />
              <text x={x + 86} y="42" textAnchor="middle" fill={card.c} fontSize="11" fontWeight="800">
                {t(card.title)}
              </text>
              <rect x={x + 14} y="54" width="144" height="72" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
              <polyline points={card.pts} transform={`translate(${x + 14}, 54)`} fill="none" stroke={card.c} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              <text x={x + 86} y="150" textAnchor="middle" fill="#0F172A" fontSize="10" fontWeight="700">
                {t(card.sub)}
              </text>
              <text x={x + 86} y="170" textAnchor="middle" fill="#475569" fontSize="9.2" fontWeight="600">
                {t(card.sub2)}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="idm-caption">
        {t('Body closes beyond a boundary vs. quick wick rejections separate trend continuation (BOS) from failed breakouts and sweeps.')}
      </figcaption>
    </figure>
  );
};

export const InducementWorkflowDiagram: React.FC = () => {
  const { t } = useTranslation();
  const steps = [
    { title: '1. Impulse & POI', sub: 'Mark extreme OB/FVG', c: '#0891B2', bg: '#ECFEFF' },
    { title: '2. Valid IDM', sub: 'Candle-swept pullback', c: '#D97706', bg: '#FFFBEB' },
    { title: '3. Sweep + Tap', sub: 'Clear IDM into POI', c: '#7C3AED', bg: '#F5F3FF' },
    { title: '4. MSS or Skip', sub: 'Close break -> stand aside', c: '#059669', bg: '#ECFDF5' },
  ];
  return (
    <figure className="idm-card" data-idm-figure="workflow">
      <div className="idm-card-head">
        <div className="idm-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('4-Stage Pre-POI Inducement Filter & Failure Branch')}</span>
        </div>
        <span className="idm-badge">{t('Decision Flow')}</span>
      </div>
      <svg
        viewBox="0 0 760 155"
        className="idm-svg"
        role="img"
        aria-label={t('Four-step workflow: Map Impulse Range, Mark Valid IDM, Wait for IDM Sweep into POI, Confirm MSS or Stand Aside')}
      >
        <rect x="6" y="6" width="748" height="143" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
        {steps.map((b, idx) => {
          const x = 20 + idx * 184;
          return (
            <g key={b.title}>
              <rect x={x} y="28" width="164" height="98" rx="8" fill={b.bg} stroke={b.c} strokeWidth="1.3" />
              <text x={x + 82} y="66" textAnchor="middle" fill={b.c} fontSize="11" fontWeight="800">
                {t(b.title)}
              </text>
              <text x={x + 82} y="92" textAnchor="middle" fill="#0F172A" fontSize="9.5" fontWeight="600">
                {t(b.sub)}
              </text>
              {idx < 3 && (
                <g>
                  <line x1={x + 164} y1="77" x2={x + 178} y2="77" stroke="#64748B" strokeWidth="1.8" />
                  <polygon points={`${x + 178},73 ${x + 184},77 ${x + 178},81`} fill="#64748B" />
                </g>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="idm-caption">
        {t('Always preserve a stand-aside path if price slices through the extreme POI with body closes and fails to confirm an MSS.')}
      </figcaption>
    </figure>
  );
};

export const InducementSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: 'Step 1 — Anchor the Impulse Origin and Extreme POI',
      detail: 'Identify the unmitigated Order Block or FVG near the start of the impulse leg before looking for minor pullbacks.',
    },
    {
      title: 'Step 2 — Qualify the First Valid Pullback (IDM)',
      detail: 'Confirm at least one pullback candle broke the prior extreme bar low/high rather than merely printing an inside bar.',
    },
    {
      title: 'Step 3 — Wait for IDM Sweep Without Premature Entries',
      detail: 'Avoid placing orders on the shallow shelf while the deeper unmitigated zone remains untouched directly behind it.',
    },
    {
      title: 'Step 4 — Check Body Close vs. MSS Confirmation',
      detail: 'Require a confirmed structural shift after the deeper POI tap; if consecutive closes break the POI, log a failed setup.',
    },
  ];
  const current = steps[step];
  return (
    <figure className="idm-card" data-idm-figure="sequence">
      <div className="idm-card-head">
        <div className="idm-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Interactive 4-Step Inducement Replay Sequence')}</span>
        </div>
        <span className="idm-badge">{`${step + 1} / ${steps.length}`}</span>
      </div>
      {!staticOnly && (
        <div className="idm-btn-row" style={{ marginBottom: '0.75rem' }}>
          {steps.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              className={`idm-btn ${step === idx ? 'is-active' : ''}`}
              onClick={() => setStep(idx)}
            >
              {t(`Step ${idx + 1}`)}
            </button>
          ))}
        </div>
      )}
      <div className="idm-stage-desc">
        <strong>{t(current.title)}</strong>
        {t(current.detail)}
      </div>
      <figcaption className="idm-caption">
        {t('Keep inducement rules consistent across both winning reversals and losing continuations during chart replay.')}
      </figcaption>
    </figure>
  );
};

export const InducementCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [direction, setDirection] = useState<'bullish' | 'bearish'>('bullish');
  const [idmLevel, setIdmLevel] = useState(110.5);
  const [extremePoi, setExtremePoi] = useState(103.5);
  const [sweepWick, setSweepWick] = useState(103.2);
  const [closePrice, setClosePrice] = useState(111.2);
  const [candleSweptPrevBar, setCandleSweptPrevBar] = useState(true);

  const res = evaluateInducementSetup({
    idmLevel,
    extremePoi,
    sweepWick,
    closePrice,
    direction,
    candleSweptPrevBar,
  });

  return (
    <figure className="idm-card" data-idm-figure="calculator">
      <div className="idm-card-head">
        <div className="idm-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Interactive Inducement & False-Breakout Filter Evaluator (Synthetic)')}</span>
        </div>
        <span className="idm-badge">{t('Wick vs. Close')}</span>
      </div>
      {!staticOnly && (
        <div className="idm-calc-grid">
          <label className="idm-field">
            <span>{t('Study Bias')}</span>
            <select value={direction} onChange={(e) => setDirection(e.target.value as 'bullish' | 'bearish')}>
              <option value="bullish">{t('Bullish (Sweep Low into OB)')}</option>
              <option value="bearish">{t('Bearish (Sweep High into OB)')}</option>
            </select>
          </label>
          <label className="idm-field">
            <span>{t('IDM Shelf Price')}</span>
            <input type="number" step="0.5" value={idmLevel} onChange={(e) => setIdmLevel(Number(e.target.value) || 0)} />
          </label>
          <label className="idm-field">
            <span>{t('Deeper POI Price')}</span>
            <input type="number" step="0.5" value={extremePoi} onChange={(e) => setExtremePoi(Number(e.target.value) || 0)} />
          </label>
          <label className="idm-field">
            <span>{t('Sweep Wick Extreme')}</span>
            <input type="number" step="0.5" value={sweepWick} onChange={(e) => setSweepWick(Number(e.target.value) || 0)} />
          </label>
          <label className="idm-field">
            <span>{t('Candle Close Price')}</span>
            <input type="number" step="0.5" value={closePrice} onChange={(e) => setClosePrice(Number(e.target.value) || 0)} />
          </label>
          <label className="idm-field">
            <span>{t('Pullback Swept Prior Bar?')}</span>
            <select value={candleSweptPrevBar ? 'yes' : 'no'} onChange={(e) => setCandleSweptPrevBar(e.target.value === 'yes')}>
              <option value="yes">{t('Yes — Valid Pullback')}</option>
              <option value="no">{t('No — Inside Bar Only')}</option>
            </select>
          </label>
        </div>
      )}
      <div className="idm-metrics-row">
        <div className="idm-metric">
          <div className="idm-metric-label">{t('Classification')}</div>
          <div className="idm-metric-val">{t(res.setupGrade)}</div>
        </div>
        <div className="idm-metric">
          <div className="idm-metric-label">{t('Sweep Excursion')}</div>
          <div className="idm-metric-val">{res.sweepDistancePts.toFixed(2)} pts</div>
        </div>
        <div className="idm-metric">
          <div className="idm-metric-label">{t('IDM-to-POI Buffer')}</div>
          <div className="idm-metric-val">{res.deepPoiGapPts.toFixed(2)} pts</div>
        </div>
      </div>
      <div className="idm-stage-desc">
        <strong>{t(res.qualificationNote)}</strong>
        <span>{t(res.riskWarning)}</span>
      </div>
      <figcaption className="idm-caption">
        {t('Separate wick excursion past an inducement shelf from candle-body acceptance beyond your extreme POI.')}
      </figcaption>
    </figure>
  );
};

export const InducementChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const items = [
    'Verified the internal pullback swept the preceding extreme bar rather than staying an inside bar.',
    'Checked whether an unmitigated Order Block or FVG sits directly beyond the inducement shelf.',
    'Distinguished a wick-back false breakout from consecutive body-close acceptance.',
    'Waited for a post-sweep Market Structure Shift instead of blind-catching the falling wick.',
    'Predefined exact invalidation, spread/slippage allowance, and contract sizing before entry.',
    'Logged failed inducement continuations alongside textbook reversals in my replay sheet.',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const count = checked.filter(Boolean).length;
  const pct = Math.round((count / items.length) * 100);

  return (
    <figure className="idm-card" data-idm-figure="checklist">
      <div className="idm-card-head">
        <div className="idm-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate Inducement & False-Breakout Replay Checklist')}</span>
        </div>
        <span className="idm-badge">{`${count} / ${items.length}`}</span>
      </div>
      <div className="idm-checklist">
        {items.map((item, idx) => (
          <label key={item} className="idm-check-item">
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
      <div className="idm-meter-track" aria-hidden="true">
        <div className="idm-meter-fill" style={{ width: `${pct}%` }} />
      </div>
      <figcaption className="idm-caption">
        {t('Inducement filters early traps—it never eliminates market risk or replaces predefined stop invalidation.')}
      </figcaption>
    </figure>
  );
};
