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
import { evaluateChainOfCustody, type CustodyBiasRule } from '../utils/chainOfCustodyMath';

export const ChainOfCustodyHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="coc-card" data-coc-figure="hero">
      <div className="coc-card-head">
        <div className="coc-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('4-Link Chain of Custody Trail (Daily → Intraday)')}</span>
        </div>
        <span className="coc-badge">{t('Audit Sequence')}</span>
      </div>
      <svg
        viewBox="0 0 720 215"
        className="coc-svg"
        role="img"
        aria-label={t('Four-step Chain of Custody flow from dated Daily PD array to intraday touch, close vs CE, and staged waypoint')}
      >
        <rect x="12" y="12" width="696" height="191" rx="10" fill="var(--rr-paper)" stroke="var(--coc-border)" />

        <rect x="26" y="42" width="154" height="130" rx="8" fill="#b453091a" stroke="#b45309" />
        <text x="103" y="66" textAnchor="middle" fill="#b45309" fontSize="11" fontWeight="700">{t('1. Dated D1 Array')}</text>
        <text x="103" y="94" textAnchor="middle" fill="var(--coc-ink)" fontSize="10">{t('Tag date, edges & CE')}</text>
        <text x="103" y="114" textAnchor="middle" fill="var(--coc-muted)" fontSize="9.5" className="mono">{t('112 – 120 (CE 116)')}</text>
        <text x="103" y="152" textAnchor="middle" fill="#b45309" fontSize="9.5" fontWeight="700">{t('Selected Pre-Session')}</text>

        <rect x="198" y="42" width="154" height="130" rx="8" fill="#0891b21a" stroke="#0891b2" />
        <text x="275" y="66" textAnchor="middle" fill="#0891b2" fontSize="11" fontWeight="700">{t('2. LTF Touch')}</text>
        <text x="275" y="94" textAnchor="middle" fill="var(--coc-ink)" fontSize="10">{t('Exact same prices')}</text>
        <text x="275" y="114" textAnchor="middle" fill="var(--coc-muted)" fontSize="9.5" className="mono">{t('1m reaches 118')}</text>
        <text x="275" y="152" textAnchor="middle" fill="#0891b2" fontSize="9.5" fontWeight="700">{t('No Box Sliding')}</text>

        <rect x="370" y="42" width="154" height="130" rx="8" fill="#0596691a" stroke="#059669" />
        <text x="447" y="66" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="700">{t('3. Close vs. CE')}</text>
        <text x="447" y="94" textAnchor="middle" fill="var(--coc-ink)" fontSize="10">{t('Confirm or reject')}</text>
        <text x="447" y="114" textAnchor="middle" fill="var(--coc-muted)" fontSize="9.5" className="mono">{t('Close 115 < 116 CE')}</text>
        <text x="447" y="152" textAnchor="middle" fill="#059669" fontSize="9.5" fontWeight="700">{t('Falsifiable Rule')}</text>

        <rect x="542" y="42" width="152" height="130" rx="8" fill="#4f46e51a" stroke="#4f46e5" />
        <text x="618" y="66" textAnchor="middle" fill="#4f46e5" fontSize="11" fontWeight="700">{t('4. Local FVG + Next')}</text>
        <text x="618" y="94" textAnchor="middle" fill="var(--coc-ink)" fontSize="10">{t('Follow-on gap')}</text>
        <text x="618" y="114" textAnchor="middle" fill="var(--coc-muted)" fontSize="9.5" className="mono">{t('113–114 → Waypoint 112')}</text>
        <text x="618" y="152" textAnchor="middle" fill="#4f46e5" fontSize="9.5" fontWeight="700">{t('Staged Route')}</text>
      </svg>
      <figcaption className="coc-caption">
        {t('Order matters: pre-dated Daily reference first, intraday CE reaction second, local Fair Value Gap and nearer waypoint third.')}
      </figcaption>
    </figure>
  );
};

export const ChainOfCustodyWickDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="coc-card" data-coc-figure="wick-ce">
      <div className="coc-card-head">
        <div className="coc-card-title">
          <BarChart2 size={16} aria-hidden="true" />
          <span>{t('Worked Daily Wick (112–120, CE 116) Carried to 1m Chart')}</span>
        </div>
        <span className="coc-badge">{t('Synthetic Example')}</span>
      </div>
      <svg
        viewBox="0 0 720 255"
        className="coc-svg"
        role="img"
        aria-label={t('Worked example showing Daily upper wick 112 to 120 with midpoint 116 transferring to 1m close at 115 and bearish FVG 113 to 114')}
      >
        <rect x="12" y="12" width="696" height="231" rx="10" fill="var(--rr-paper)" stroke="var(--coc-border)" />

        {/* Left: Daily candle */}
        <rect x="30" y="30" width="170" height="196" rx="8" fill="var(--coc-surface)" stroke="var(--coc-border)" />
        <text x="115" y="50" textAnchor="middle" fill="#b45309" fontSize="11" fontWeight="700">{t('Daily Chart')}</text>
        <line x1="115" y1="68" x2="115" y2="154" stroke="#b45309" strokeWidth="3" />
        <rect x="97" y="154" width="36" height="48" rx="3" fill="#e11d48" />
        <text x="142" y="74" fill="#b45309" fontSize="9.5" className="mono">120</text>
        <text x="142" y="108" fill="#b45309" fontSize="9.5" fontWeight="700" className="mono">116 CE</text>
        <text x="142" y="158" fill="var(--coc-ink)" fontSize="9.5" className="mono">112</text>

        {/* Right: 1m chart using exact same price rails */}
        <rect x="218" y="30" width="472" height="196" rx="8" fill="var(--coc-surface)" stroke="var(--coc-border)" />
        <text x="236" y="50" fill="#0891b2" fontSize="11" fontWeight="700">{t('1-Minute Chart (Exact Same Interval)')}</text>
        <line x1="234" y1="68" x2="674" y2="68" stroke="#b45309" strokeDasharray="4 3" />
        <text x="670" y="63" textAnchor="end" fill="#b45309" fontSize="9.5" className="mono">120.00</text>

        <line x1="234" y1="105" x2="674" y2="105" stroke="#b45309" strokeWidth="1.4" />
        <text x="670" y="100" textAnchor="end" fill="#b45309" fontSize="9.5" fontWeight="700" className="mono">{t('116.00 Daily-Wick Midpoint')}</text>

        <line x1="234" y1="154" x2="674" y2="154" stroke="#0891b2" strokeDasharray="4 3" />
        <text x="670" y="170" textAnchor="end" fill="#0891b2" fontSize="9.5" className="mono">{t('112.00 Body Edge')}</text>

        <rect x="422" y="130" width="112" height="14" rx="3" fill="#e11d4822" stroke="#e11d48" />
        <text x="542" y="140" textAnchor="start" fill="#e11d48" fontSize="9" className="mono">{t('1m FVG 113–114')}</text>

        <polyline points="260,136 330,84 392,118 426,152 458,138 530,154" fill="none" stroke="#e11d48" strokeWidth="2.5" />
        <circle cx="330" cy="84" r="4.5" fill="#d97706" />
        <text x="340" y="83" fill="#d97706" fontSize="9.5" fontWeight="700" className="mono">{t('Reaches 118')}</text>
        <circle cx="392" cy="118" r="4.5" fill="#059669" />
        <text x="404" y="121" fill="#059669" fontSize="9.5" fontWeight="700" className="mono">{t('Close 115 (<116)')}</text>
      </svg>
      <figcaption className="coc-caption">
        {t('Invented numerical study: carrying exact 112 / 116 / 120 coordinates from Daily to 1m keeps every observation directly traceable.')}
      </figcaption>
    </figure>
  );
};

export const ChainOfCustodyPassFailDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="coc-card" data-coc-figure="pass-fail">
      <div className="coc-card-head">
        <div className="coc-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Qualifying Close (115) vs. Failed Confirmation (118)')}</span>
        </div>
        <span className="coc-badge">{t('Section 66.4')}</span>
      </div>
      <svg
        viewBox="0 0 720 215"
        className="coc-svg"
        role="img"
        aria-label={t('Side-by-side comparison between close at 115 below CE versus close at 118 above CE')}
      >
        <rect x="12" y="12" width="696" height="191" rx="10" fill="var(--rr-paper)" stroke="var(--coc-border)" />

        <rect x="28" y="30" width="322" height="156" rx="8" fill="#05966914" stroke="#059669" />
        <text x="44" y="52" fill="#059669" fontSize="11.5" fontWeight="700">{t('Qualifies: Close at 115 (< 116 CE)')}</text>
        <line x1="48" y1="100" x2="330" y2="100" stroke="#b45309" strokeDasharray="4 3" />
        <text x="275" y="94" fill="#b45309" fontSize="9.5" className="mono">116 CE</text>
        <polyline points="64,126 142,74 222,122 302,150" fill="none" stroke="#059669" strokeWidth="2.5" />
        <text x="44" y="172" fill="var(--coc-ink)" fontSize="9.5">{t('Statement 2 holds → study 113–114 bearish FVG.')}</text>

        <rect x="370" y="30" width="322" height="156" rx="8" fill="#e11d4814" stroke="#e11d48" />
        <text x="386" y="52" fill="#e11d48" fontSize="11.5" fontWeight="700">{t('Fails: Touch 116, Close at 118 (> 116 CE)')}</text>
        <line x1="390" y1="100" x2="672" y2="100" stroke="#b45309" strokeDasharray="4 3" />
        <text x="617" y="94" fill="#b45309" fontSize="9.5" className="mono">116 CE</text>
        <polyline points="406,132 486,100 562,74 646,66" fill="none" stroke="#e11d48" strokeWidth="2.5" />
        <text x="386" y="172" fill="var(--coc-ink)" fontSize="9.5">{t('Close below CE absent → reject bearish claim.')}</text>
      </svg>
      <figcaption className="coc-caption">
        {t('A valid framework explains both why an idea qualified and why an invalid close must be discarded without adding extra hindsight boxes.')}
      </figcaption>
    </figure>
  );
};

export const ChainOfCustodyStagedDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="coc-card" data-coc-figure="staged-route">
      <div className="coc-card-head">
        <div className="coc-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Separating Nearer Waypoint (112) from Wider Objective (108)')}</span>
        </div>
        <span className="coc-badge">{t('Section 66.6')}</span>
      </div>
      <svg
        viewBox="0 0 720 205"
        className="coc-svg"
        role="img"
        aria-label={t('Staged path from 116 midpoint to nearer waypoint 112 before evaluating distant target 108')}
      >
        <rect x="12" y="12" width="696" height="181" rx="10" fill="var(--rr-paper)" stroke="var(--coc-border)" />

        <rect x="44" y="48" width="160" height="96" rx="8" fill="#b453091a" stroke="#b45309" />
        <text x="124" y="76" textAnchor="middle" fill="#b45309" fontSize="11" fontWeight="700" className="mono">116 CE</text>
        <text x="124" y="102" textAnchor="middle" fill="var(--coc-ink)" fontSize="9.5">{t('Intraday Close < 116')}</text>
        <text x="124" y="122" textAnchor="middle" fill="var(--coc-muted)" fontSize="9.5">{t('113–114 FVG Entry')}</text>

        <line x1="210" y1="96" x2="262" y2="96" stroke="var(--coc-muted)" strokeWidth="2" />

        <rect x="268" y="48" width="184" height="96" rx="8" fill="#0891b21a" stroke="#0891b2" />
        <text x="360" y="76" textAnchor="middle" fill="#0891b2" fontSize="11" fontWeight="700" className="mono">{t('Waypoint: 112')}</text>
        <text x="360" y="102" textAnchor="middle" fill="var(--coc-ink)" fontSize="9.5">{t('Check reaction here first')}</text>
        <text x="360" y="122" textAnchor="middle" fill="var(--coc-muted)" fontSize="9.5">{t('Does NOT guarantee 108')}</text>

        <line x1="458" y1="96" x2="510" y2="96" stroke="var(--coc-muted)" strokeWidth="2" strokeDasharray="4 3" />

        <rect x="516" y="48" width="160" height="96" rx="8" fill="#4f46e514" stroke="#4f46e5" strokeDasharray="4 3" />
        <text x="596" y="76" textAnchor="middle" fill="#4f46e5" fontSize="11" fontWeight="700" className="mono">{t('Distant Idea: 108')}</text>
        <text x="596" y="102" textAnchor="middle" fill="var(--coc-ink)" fontSize="9.5">{t('Evaluated only if 112')}</text>
        <text x="596" y="122" textAnchor="middle" fill="var(--coc-muted)" fontSize="9.5">{t('gives way cleanly')}</text>
      </svg>
      <figcaption className="coc-caption">
        {t('Test one completed waypoint at a time across intervening swings rather than treating the distant destination as inevitable.')}
      </figcaption>
    </figure>
  );
};

export const ChainOfCustodySequence: React.FC<{ staticOnly?: boolean }> = () => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const stages = [
    {
      title: '1. Tag Daily Array Pre-Session',
      detail:
        'Record date, array type (wick, Order Block, or Suspension Block), exact lower/upper edges (e.g., 112–120), and 50% CE midpoint (116).',
    },
    {
      title: '2. Carry Exact Numbers to Intraday',
      detail:
        'Plot those identical two prices on the 15m/5m/1m chart without switching to a nearby local box that happens to look cleaner.',
    },
    {
      title: '3. Verify Close Past CE',
      detail:
        'Require the pre-stated close rule (e.g., 115 close below 116). If the candle closes at 118 instead, discard the bearish sequence.',
    },
    {
      title: '4. Track Local FVG & Near Waypoint',
      detail:
        'Observe the follow-on FVG (113–114) and test the nearer waypoint (112) first before considering any wider destination (108).',
    },
  ];

  return (
    <figure className="coc-card" data-coc-figure="sequence">
      <div className="coc-card-head">
        <div className="coc-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('4-Stage Chain of Custody Audit Replay')}</span>
        </div>
        <span className="coc-badge">{t(`Stage ${step + 1} / 4`)}</span>
      </div>
      <div className="coc-btn-row">
        {stages.map((s, idx) => (
          <button
            key={s.title}
            type="button"
            className={`coc-btn ${step === idx ? 'is-active' : ''}`}
            onClick={() => setStep(idx)}
          >
            {t(s.title)}
          </button>
        ))}
      </div>
      <div className="coc-stage-desc">
        <strong>{t(stages[step].title)}</strong>
        <span>{t(stages[step].detail)}</span>
      </div>
      <figcaption className="coc-caption">
        {t('Every link in the chain can be checked objectively on timestamped bars.')}
      </figcaption>
    </figure>
  );
};

export const ChainOfCustodyCalculator: React.FC<{ staticOnly?: boolean }> = () => {
  const { t } = useTranslation();
  const [rule, setRule] = useState<CustodyBiasRule>('bearish-upper-wick');
  const [arrayLow, setArrayLow] = useState(112);
  const [arrayHigh, setArrayHigh] = useState(120);
  const [intradayExtreme, setIntradayExtreme] = useState(118);
  const [intradayClose, setIntradayClose] = useState(115);
  const [fvgLow, setFvgLow] = useState(113);
  const [fvgHigh, setFvgHigh] = useState(114);
  const [dateLabel, setDateLabel] = useState('Prior D1 Session');

  const resolvedDateLabel = dateLabel === 'Prior D1 Session' ? t('Prior D1 Session') : dateLabel;

  const res = evaluateChainOfCustody({
    rule,
    arrayLow,
    arrayHigh,
    intradayExtreme,
    intradayClose,
    fvgLow,
    fvgHigh,
    dateLabel: resolvedDateLabel,
  });

  const isBearish = rule === 'bearish-upper-wick';
  const fvgLo = Math.min(fvgLow, fvgHigh);
  const fvgHi = Math.max(fvgLow, fvgHigh);
  const localizedLine1 = (
    isBearish
      ? t('1. Pre-session Daily upper wick ({date}): {low}–{high}, CE midpoint {ce}.')
      : t('1. Pre-session Daily lower wick ({date}): {low}–{high}, CE midpoint {ce}.')
  )
    .replace('{date}', resolvedDateLabel)
    .replace('{low}', String(res.lowEdge))
    .replace('{high}', String(res.highEdge))
    .replace('{ce}', res.midpointCE.toFixed(2));

  const localizedLine2 = (
    !res.touchedArray
      ? t('2. Intraday extreme {extreme} has not reached the {low}–{high} interval yet.')
      : res.qualifiedClose
        ? isBearish
          ? t('2. Intraday candle reached {extreme} and closed at {close} (below {ce} CE).')
          : t('2. Intraday candle reached {extreme} and closed at {close} (above {ce} CE).')
        : isBearish
          ? t('2. Intraday candle reached {extreme} but closed at {close} (failed to close below {ce} CE).')
          : t('2. Intraday candle reached {extreme} but closed at {close} (failed to close above {ce} CE).')
  )
    .replace('{extreme}', String(intradayExtreme))
    .replace('{low}', String(res.lowEdge))
    .replace('{high}', String(res.highEdge))
    .replace('{close}', String(intradayClose))
    .replace('{ce}', res.midpointCE.toFixed(2));

  const localizedLine3 = (
    res.qualifiedClose
      ? isBearish
        ? t('3. Observe follow-on bearish FVG at {fvgLo}–{fvgHi} and test nearer waypoint {waypoint} one event at a time.')
        : t('3. Observe follow-on bullish FVG at {fvgLo}–{fvgHi} and test nearer waypoint {waypoint} one event at a time.')
      : isBearish
        ? t('3. Handoff condition absent; do not force a bearish FVG entry or add extra rectangles in hindsight.')
        : t('3. Handoff condition absent; do not force a bullish FVG entry or add extra rectangles in hindsight.')
  )
    .replace('{fvgLo}', String(fvgLo))
    .replace('{fvgHi}', String(fvgHi))
    .replace('{waypoint}', String(isBearish ? res.lowEdge : res.highEdge));

  return (
    <figure className="coc-card" data-coc-figure="calculator">
      <div className="coc-card-head">
        <div className="coc-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Interactive CE Midpoint & Three-Line Note Generator')}</span>
        </div>
        <span className="coc-badge">{t(res.statusLabel)}</span>
      </div>
      <div className="coc-calc-grid">
        <label className="coc-field">
          <span>{t('Study Rule')}</span>
          <select value={rule} onChange={(e) => setRule(e.target.value as CustodyBiasRule)}>
            <option value="bearish-upper-wick">{t('Bearish Upper Wick (Close < CE)')}</option>
            <option value="bullish-lower-wick">{t('Bullish Lower Wick (Close > CE)')}</option>
          </select>
        </label>
        <label className="coc-field">
          <span>{t('Array Low Edge')}</span>
          <input type="number" step="0.5" value={arrayLow} onChange={(e) => setArrayLow(Number(e.target.value))} />
        </label>
        <label className="coc-field">
          <span>{t('Array High Edge')}</span>
          <input type="number" step="0.5" value={arrayHigh} onChange={(e) => setArrayHigh(Number(e.target.value))} />
        </label>
        <label className="coc-field">
          <span>{t('Intraday Touch Extreme')}</span>
          <input type="number" step="0.5" value={intradayExtreme} onChange={(e) => setIntradayExtreme(Number(e.target.value))} />
        </label>
        <label className="coc-field">
          <span>{t('Intraday Candle Close')}</span>
          <input type="number" step="0.5" value={intradayClose} onChange={(e) => setIntradayClose(Number(e.target.value))} />
        </label>
        <label className="coc-field">
          <span>{t('Local FVG Low / High')}</span>
          <span style={{ display: 'flex', gap: '0.35rem' }}>
            <input type="number" step="0.5" value={fvgLow} onChange={(e) => setFvgLow(Number(e.target.value))} aria-label={t('Local FVG Low')} />
            <input type="number" step="0.5" value={fvgHigh} onChange={(e) => setFvgHigh(Number(e.target.value))} aria-label={t('Local FVG High')} />
          </span>
        </label>
        <label className="coc-field">
          <span>{t('Daily Date Tag')}</span>
          <input type="text" value={resolvedDateLabel} onChange={(e) => setDateLabel(e.target.value)} />
        </label>
      </div>

      <div className="coc-metrics-row">
        <div className="coc-metric">
          <div className="coc-metric-label">{t('Daily Interval')}</div>
          <div className="coc-metric-val">{res.lowEdge} – {res.highEdge}</div>
        </div>
        <div className="coc-metric">
          <div className="coc-metric-label">{t('50% CE Midpoint')}</div>
          <div className="coc-metric-val">{res.midpointCE.toFixed(2)}</div>
        </div>
        <div className="coc-metric">
          <div className="coc-metric-label">{t('Touched Interval?')}</div>
          <div className="coc-metric-val">{res.touchedArray ? t('Yes') : t('No')}</div>
        </div>
        <div className="coc-metric">
          <div className="coc-metric-label">{t('Handoff Status')}</div>
          <div className="coc-metric-val">{t(res.statusLabel)}</div>
        </div>
      </div>

      <div className="coc-note-box">
        <strong>{t('Auto-Generated Three-Line Chain-of-Custody Note:')}</strong>
        {[localizedLine1, localizedLine2, localizedLine3].map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>
      <figcaption className="coc-caption">
        {t('Try changing the close from 115 to 118 to see how the second statement updates automatically without hiding the failed case.')}
      </figcaption>
    </figure>
  );
};

export const ChainOfCustodyChecklist: React.FC<{ staticOnly?: boolean }> = () => {
  const { t } = useTranslation();
  const items = [
    'Tagged Daily array date, type (wick/OB/FVG/SB), exact edges, and 50% CE pre-session',
    'Transferred identical price boundaries to intraday charts without sliding boxes',
    'Kept overlapping opening-gap/session levels distinct from independent evidence',
    'Applied pre-defined body-close rule past CE rather than counting raw touches',
    'Marked nearer intervening waypoint separately from any wider destination',
    'Logged the study as a falsifiable three-line note (including failed sequences)',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const done = checked.filter(Boolean).length;

  return (
    <figure className="coc-card" data-coc-figure="checklist">
      <div className="coc-card-head">
        <div className="coc-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate Anti-Hindsight Chain-of-Custody Checklist')}</span>
        </div>
        <span className="coc-badge">{done} / {items.length}</span>
      </div>
      <div className="coc-checklist">
        {items.map((item, idx) => (
          <label key={item} className="coc-check-item">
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
      <div className="coc-meter-track" aria-hidden="true">
        <div className="coc-meter-fill" style={{ width: `${(done / items.length) * 100}%` }} />
      </div>
      <figcaption className="coc-caption">
        {t('Traceable records replace hindsight arrows with verifiable multi-timeframe observations.')}
      </figcaption>
    </figure>
  );
};
