import React, { useState } from 'react';
import {
  BarChart2,
  CheckSquare,
  Clock,
  Compass,
  Layers,
  PlayCircle,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { convertSessionClock, type DstRegime } from '../utils/tradingSessionsMath';

export const TradingSessionsHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="sess-card" data-sess-figure="hero">
      <div className="sess-card-head">
        <div className="sess-card-title">
          <Clock size={16} aria-hidden="true" />
          <span>{t('24-Hour Global Session Clock (America/New_York Anchor)')}</span>
        </div>
        <span className="sess-badge">{t('Winter EST Reference')}</span>
      </div>
      <svg
        viewBox="0 0 720 265"
        className="sess-svg"
        role="img"
        aria-label={t('24-hour global trading session map anchored to New York local time')}
      >
        <rect x="12" y="12" width="696" height="241" rx="10" fill="var(--rr-paper)" stroke="var(--sess-border)" />

        {/* 24-hour horizontal ruler from 18:00 ET to 18:00 ET (+1d) */}
        <line x1="48" y1="54" x2="672" y2="54" stroke="var(--sess-border)" strokeWidth="1.5" />
        {[
          { x: 48, lbl: '18:00' },
          { x: 100, lbl: '20:00' },
          { x: 204, lbl: '00:00' },
          { x: 282, lbl: '03:00' },
          { x: 412, lbl: '08:00' },
          { x: 451, lbl: '09:30' },
          { x: 516, lbl: '12:00' },
          { x: 646, lbl: '17:00', anchor: 'end' as const, dx: -3 },
          { x: 672, lbl: '18:00', anchor: 'start' as const, dx: 3 },
        ].map((tick) => (
          <g key={tick.lbl + tick.x}>
            <line x1={tick.x} y1="48" x2={tick.x} y2="60" stroke="var(--sess-muted)" strokeWidth="1.2" />
            <text
              x={tick.x + (tick.dx ?? 0)}
              y="41"
              textAnchor={tick.anchor ?? 'middle'}
              fill="var(--sess-muted)"
              fontSize="9.5"
              className="mono"
            >
              {tick.lbl}
            </text>
          </g>
        ))}

        {/* Overlap highlight column: 08:00 to 12:00 ET */}
        <rect x="412" y="64" width="104" height="145" rx="4" fill="#4f46e514" stroke="#4f46e560" strokeDasharray="4 3" />
        <text x="464" y="79" textAnchor="middle" fill="#4f46e5" fontSize="10" fontWeight="700">
          {t('London–NY Overlap')}
        </text>

        {/* CME Maintenance Break column: 17:00 to 18:00 ET */}
        <rect x="646" y="64" width="26" height="145" rx="3" fill="#e11d481a" stroke="#e11d48" strokeWidth="1.1" />
        <text x="659" y="224" textAnchor="middle" fill="#e11d48" fontSize="9.5" fontWeight="700">
          {t('CME Break')}
        </text>

        {/* Row 1: Sydney */}
        <rect x="48" y="90" width="208" height="24" rx="5" fill="#0891b226" stroke="#0891b2" />
        <text x="152" y="106" textAnchor="middle" fill="var(--sess-ink)" fontSize="11" fontWeight="600">
          {t('Sydney (~17:00–02:00 ET)')}
        </text>

        {/* Row 2: Tokyo */}
        <rect x="74" y="122" width="234" height="24" rx="5" fill="#d9770626" stroke="#d97706" />
        <text x="191" y="138" textAnchor="middle" fill="var(--sess-ink)" fontSize="11" fontWeight="600">
          {t('Tokyo (~19:00–04:00 ET)')}
        </text>

        {/* Row 3: London */}
        <rect x="282" y="154" width="234" height="24" rx="5" fill="#05966926" stroke="#059669" />
        <text x="399" y="170" textAnchor="middle" fill="var(--sess-ink)" fontSize="11" fontWeight="600">
          {t('London (~03:00–12:00 ET)')}
        </text>

        {/* Row 4: New York */}
        <rect x="412" y="186" width="234" height="24" rx="5" fill="#4f46e528" stroke="#4f46e5" />
        <text x="529" y="202" textAnchor="middle" fill="var(--sess-ink)" fontSize="11" fontWeight="600">
          {t('New York (08:00–17:00 ET)')}
        </text>

        {/* Footer legend */}
        <text x="48" y="236" fill="var(--sess-muted)" fontSize="10.5">
          {t('Timeline runs 18:00 ET → 18:00 ET (+1d) matching the CME Globex electronic trade date; 09:30 ET marks U.S. RTH cash open.')}
        </text>
      </svg>
      <figcaption className="sess-caption">
        {t('Global FX liquidity flows sequentially across Sydney, Tokyo, London, and New York; overlapping centers compress spreads and lift volume.')}
      </figcaption>
    </figure>
  );
};

export const TradingSessionsDstDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="sess-card" data-sess-figure="dst">
      <div className="sess-card-head">
        <div className="sess-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('DST Alignment: EST Winter vs. EDT Summer vs. US–UK Mismatch Weeks')}</span>
        </div>
        <span className="sess-badge">{t('2026 Calendar Matrix')}</span>
      </div>
      <svg
        viewBox="0 0 720 245"
        className="sess-svg"
        role="img"
        aria-label={t('Daylight saving comparison across New York, London, Tokyo, and Pakistan clocks')}
      >
        {/* Card 1: Winter EST */}
        <rect x="14" y="14" width="222" height="217" rx="10" fill="var(--rr-paper)" stroke="var(--sess-border)" />
        <rect x="26" y="26" width="198" height="28" rx="6" fill="#0891b21a" />
        <text x="125" y="45" textAnchor="middle" fill="#0891b2" fontSize="12" fontWeight="700">
          {t('1. Winter Standard (Jan)')}
        </text>
        <text x="30" y="76" fill="var(--sess-muted)" fontSize="10.5">{t('New York: EST (UTC-5)')}</text>
        <text x="30" y="96" fill="var(--sess-muted)" fontSize="10.5">{t('London: GMT (UTC+0)')}</text>
        <text x="30" y="116" fill="var(--sess-ink)" fontSize="11" fontWeight="700" className="mono">
          {t('NY → London: +5h')}
        </text>
        <line x1="30" y1="130" x2="220" y2="130" stroke="var(--sess-border)" />
        <text x="30" y="150" fill="var(--sess-ink)" fontSize="10.5" className="mono">09:30 NY = 14:30 LON</text>
        <text x="30" y="170" fill="var(--sess-ink)" fontSize="10.5" className="mono">09:30 NY = 19:30 PKT</text>
        <text x="30" y="190" fill="var(--sess-ink)" fontSize="10.5" className="mono">09:30 NY = 23:30 JST</text>
        <text x="30" y="214" fill="var(--sess-muted)" fontSize="10">{t('NY → PKT gap = +10h')}</text>

        {/* Card 2: US-UK Mismatch */}
        <rect x="249" y="14" width="222" height="217" rx="10" fill="var(--rr-paper)" stroke="#d97706" strokeWidth="1.4" />
        <rect x="261" y="26" width="198" height="28" rx="6" fill="#d9770620" />
        <text x="360" y="45" textAnchor="middle" fill="#d97706" fontSize="12" fontWeight="700">
          {t('2. Mismatch (Mar 8–28)')}
        </text>
        <text x="265" y="76" fill="var(--sess-muted)" fontSize="10.5">{t('New York: EDT (UTC-4)')}</text>
        <text x="265" y="96" fill="var(--sess-muted)" fontSize="10.5">{t('London: GMT (UTC+0)')}</text>
        <text x="265" y="116" fill="#d97706" fontSize="11" fontWeight="700" className="mono">
          {t('NY → London: +4h (!)')}
        </text>
        <line x1="265" y1="130" x2="455" y2="130" stroke="var(--sess-border)" />
        <text x="265" y="150" fill="var(--sess-ink)" fontSize="10.5" className="mono">09:30 NY = 13:30 LON</text>
        <text x="265" y="170" fill="var(--sess-ink)" fontSize="10.5" className="mono">09:30 NY = 18:30 PKT</text>
        <text x="265" y="190" fill="var(--sess-ink)" fontSize="10.5" className="mono">09:30 NY = 22:30 JST</text>
        <text x="265" y="214" fill="#d97706" fontSize="10" fontWeight="600">{t('08:00 LON = 04:00 EDT')}</text>

        {/* Card 3: Summer EDT */}
        <rect x="484" y="14" width="222" height="217" rx="10" fill="var(--rr-paper)" stroke="var(--sess-border)" />
        <rect x="496" y="26" width="198" height="28" rx="6" fill="#0596691a" />
        <text x="595" y="45" textAnchor="middle" fill="#059669" fontSize="12" fontWeight="700">
          {t('3. Summer Daylight (Jul)')}
        </text>
        <text x="500" y="76" fill="var(--sess-muted)" fontSize="10.5">{t('New York: EDT (UTC-4)')}</text>
        <text x="500" y="96" fill="var(--sess-muted)" fontSize="10.5">{t('London: BST (UTC+1)')}</text>
        <text x="500" y="116" fill="var(--sess-ink)" fontSize="11" fontWeight="700" className="mono">
          {t('NY → London: +5h')}
        </text>
        <line x1="500" y1="130" x2="690" y2="130" stroke="var(--sess-border)" />
        <text x="500" y="150" fill="var(--sess-ink)" fontSize="10.5" className="mono">09:30 NY = 14:30 LON</text>
        <text x="500" y="170" fill="var(--sess-ink)" fontSize="10.5" className="mono">09:30 NY = 18:30 PKT</text>
        <text x="500" y="190" fill="var(--sess-ink)" fontSize="10.5" className="mono">09:30 NY = 22:30 JST</text>
        <text x="500" y="214" fill="var(--sess-muted)" fontSize="10">{t('NY → PKT gap = +9h')}</text>
      </svg>
      <figcaption className="sess-caption">
        {t('Because Pakistan (PKT) and Japan (JST) stay fixed year-round while US and UK shift on different Sundays, only America/New_York keeps historical offsets accurate.')}
      </figcaption>
    </figure>
  );
};

export const TradingSessionsMacroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="sess-card" data-sess-figure="macro">
      <div className="sess-card-head">
        <div className="sess-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('20-Minute Macro Study Bracket (09:50–10:10 ET) vs. Scientific Testing')}</span>
        </div>
        <span className="sess-badge">{t('Observation Filter')}</span>
      </div>
      <svg
        viewBox="0 0 720 225"
        className="sess-svg"
        role="img"
        aria-label={t('20-minute macro bracket anatomy and out-of-window comparison method')}
      >
        {/* Left: Bracket Anatomy */}
        <rect x="14" y="14" width="336" height="197" rx="10" fill="var(--rr-paper)" stroke="var(--sess-border)" />
        <text x="182" y="38" textAnchor="middle" fill="var(--sess-ink)" fontSize="13" fontWeight="700">
          {t('1. Fixed Clock Bracket (:50 → :10)')}
        </text>
        <line x1="42" y1="108" x2="322" y2="108" stroke="var(--sess-border)" strokeWidth="2" />
        {/* 09:50 - 10:10 shaded bracket */}
        <rect x="122" y="72" width="120" height="72" rx="6" fill="#4f46e51c" stroke="#4f46e5" strokeWidth="1.6" />
        <line x1="182" y1="62" x2="182" y2="152" stroke="#d97706" strokeWidth="1.5" strokeDasharray="4 3" />
        <text x="122" y="164" textAnchor="middle" fill="#4f46e5" fontSize="10.5" fontWeight="700" className="mono">09:50</text>
        <text x="182" y="56" textAnchor="middle" fill="#d97706" fontSize="10.5" fontWeight="700" className="mono">10:00 ET</text>
        <text x="242" y="164" textAnchor="middle" fill="#4f46e5" fontSize="10.5" fontWeight="700" className="mono">10:10</text>
        <text x="182" y="188" textAnchor="middle" fill="var(--sess-muted)" fontSize="10.5">
          {t('Boundary is fixed before replay—never moved after seeing candles')}
        </text>

        {/* Right: Control Comparison */}
        <rect x="370" y="14" width="336" height="197" rx="10" fill="var(--rr-paper)" stroke="var(--sess-border)" />
        <text x="538" y="38" textAnchor="middle" fill="var(--sess-ink)" fontSize="13" fontWeight="700">
          {t('2. Inside vs. Outside Window Control')}
        </text>
        <rect x="394" y="58" width="288" height="40" rx="6" fill="#05966914" stroke="#05966970" />
        <text x="408" y="75" fill="#059669" fontSize="11" fontWeight="700">{t('Inside 09:50–10:10 Sample')}</text>
        <text x="408" y="91" fill="var(--sess-muted)" fontSize="10">{t('Log wins + losses + no-entry days')}</text>

        <rect x="394" y="110" width="288" height="40" rx="6" fill="#0891b214" stroke="#0891b270" />
        <text x="408" y="127" fill="#0891b2" fontSize="11" fontWeight="700">{t('Outside Window Control (e.g. 10:20–10:40)')}</text>
        <text x="408" y="143" fill="var(--sess-muted)" fontSize="10">{t('Test identical entry & horizon rules')}</text>

        <text x="538" y="182" textAnchor="middle" fill="var(--sess-muted)" fontSize="10.5">
          {t('A clock window filters data; it does not force price delivery.')}
        </text>
      </svg>
      <figcaption className="sess-caption">
        {t('Evaluating any 20-minute macro window requires fixed entry rules and an out-of-window control sample, including losing and no-entry days.')}
      </figcaption>
    </figure>
  );
};

export const TradingSessionsFeedsDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="sess-card" data-sess-figure="feeds">
      <div className="sess-card-head">
        <div className="sess-card-title">
          <BarChart2 size={16} aria-hidden="true" />
          <span>{t('Three Distinct Product Clocks: CME Futures vs. Spot FX vs. NYSE RTH')}</span>
        </div>
        <span className="sess-badge">{t('Feed Architecture')}</span>
      </div>
      <svg
        viewBox="0 0 720 225"
        className="sess-svg"
        role="img"
        aria-label={t('Comparison of CME Globex futures hours, Spot FX rollover, and NYSE regular trading hours')}
      >
        {/* CME Globex */}
        <rect x="14" y="14" width="222" height="197" rx="10" fill="var(--rr-paper)" stroke="var(--sess-border)" />
        <rect x="26" y="26" width="198" height="26" rx="6" fill="#4f46e51c" />
        <text x="125" y="44" textAnchor="middle" fill="#4f46e5" fontSize="12" fontWeight="700">
          {t('CME Globex Futures')}
        </text>
        <text x="30" y="76" fill="var(--sess-ink)" fontSize="11" fontWeight="700" className="mono">18:00 – 17:00 ET</text>
        <text x="30" y="94" fill="var(--sess-muted)" fontSize="10">{t('Centralized exchange order book')}</text>
        <rect x="30" y="112" width="190" height="38" rx="6" fill="#e11d4816" stroke="#e11d4860" />
        <text x="40" y="129" fill="#e11d48" fontSize="10.5" fontWeight="700">{t('Daily Pause: 17:00–18:00 ET')}</text>
        <text x="40" y="143" fill="var(--sess-muted)" fontSize="9.8">{t('60-min maintenance; new trade date')}</text>
        <text x="30" y="176" fill="var(--sess-muted)" fontSize="10">{t('Closed Fri 17:00 → Sun 18:00 ET')}</text>
        <text x="30" y="195" fill="var(--sess-muted)" fontSize="10">{t('18:00 ET open can print real gaps')}</text>

        {/* Spot FX */}
        <rect x="249" y="14" width="222" height="197" rx="10" fill="var(--rr-paper)" stroke="var(--sess-border)" />
        <rect x="261" y="26" width="198" height="26" rx="6" fill="#0891b21c" />
        <text x="360" y="44" textAnchor="middle" fill="#0891b2" fontSize="12" fontWeight="700">
          {t('Spot FX (OTC 24/5)')}
        </text>
        <text x="265" y="76" fill="var(--sess-ink)" fontSize="11" fontWeight="700" className="mono">24h Continuous (Sun–Fri)</text>
        <text x="265" y="94" fill="var(--sess-muted)" fontSize="10">{t('Decentralized broker/LP quotes')}</text>
        <rect x="265" y="112" width="190" height="38" rx="6" fill="#d9770618" stroke="#d9770660" />
        <text x="275" y="129" fill="#d97706" fontSize="10.5" fontWeight="700">{t('17:00 ET Swap Rollover')}</text>
        <text x="275" y="143" fill="var(--sess-muted)" fontSize="9.8">{t('No halt; spreads widen briefly')}</text>
        <text x="265" y="176" fill="var(--sess-muted)" fontSize="10">{t('07:00–10:00 ET NY FX study')}</text>
        <text x="265" y="195" fill="var(--sess-muted)" fontSize="10">{t('Broker feed ticks can vary slightly')}</text>

        {/* NYSE Cash Equities */}
        <rect x="484" y="14" width="222" height="197" rx="10" fill="var(--rr-paper)" stroke="var(--sess-border)" />
        <rect x="496" y="26" width="198" height="26" rx="6" fill="#0596691c" />
        <text x="595" y="44" textAnchor="middle" fill="#059669" fontSize="12" fontWeight="700">
          {t('NYSE / Nasdaq RTH')}
        </text>
        <text x="500" y="76" fill="var(--sess-ink)" fontSize="11" fontWeight="700" className="mono">09:30 – 16:00 ET</text>
        <text x="500" y="94" fill="var(--sess-muted)" fontSize="10">{t('Official U.S. stock & ETF session')}</text>
        <rect x="500" y="112" width="190" height="38" rx="6" fill="#05966916" stroke="#05966960" />
        <text x="510" y="129" fill="#059669" fontSize="10.5" fontWeight="700">{t('09:30 ET Core Opening Bell')}</text>
        <text x="510" y="143" fill="var(--sess-muted)" fontSize="9.8">{t('Surge in index futures alignment')}</text>
        <text x="500" y="176" fill="var(--sess-muted)" fontSize="10">{t('12:00–13:30 ET typical midday lull')}</text>
        <text x="500" y="195" fill="var(--sess-muted)" fontSize="10">{t('16:00 ET official closing auction')}</text>
      </svg>
      <figcaption className="sess-caption">
        {t('Always tag the instrument and feed: 17:00 ET is a hard exchange pause on CME Globex, a spread-widening rollover in spot FX, and post-close on NYSE RTH.')}
      </figcaption>
    </figure>
  );
};

export const TradingSessionsSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [stage, setStage] = useState(staticOnly ? 2 : 0);

  const stages = [
    {
      label: '1. Asian Consolidation (20:00–00:00 ET)',
      desc: 'Tokyo and Sydney handle regional bank flow while North American and European desks are closed. Ranges are often tighter, forming clear overnight highs and lows for subsequent sessions to reference.',
    },
    {
      label: '2. London Open Sweep (02:00–05:00 ET)',
      desc: 'European liquidity enters around 03:00 ET (08:00 London local time, shifting to 04:00 EDT during US–UK mismatch weeks). Increased participation frequently tests or sweeps the Asian range boundaries.',
    },
    {
      label: '3. NY AM Overlap Peak (08:00–12:00 ET)',
      desc: 'London and New York overlap simultaneously alongside 08:30 ET macro economic releases and the 09:30 ET U.S. equity cash open—typically creating the deepest intraday order book and tightest spreads.',
    },
    {
      label: '4. Late-Day & CME Break (17:00–18:00 ET)',
      desc: 'London closes around 12:00 ET, U.S. equities close at 16:00 ET, and at 17:00 ET CME Globex enters its 60-minute maintenance pause while spot FX experiences thin rollover spreads.',
    },
  ];

  const activeX = [108, 260, 444, 616][stage];

  return (
    <figure className="sess-card" data-sess-figure="sequence">
      <div className="sess-card-head">
        <div className="sess-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('4-Stage Intraday Liquidity Handoff Simulator')}</span>
        </div>
        {!staticOnly && (
          <div className="sess-btn-row">
            {stages.map((s, idx) => (
              <button
                key={s.label}
                type="button"
                className={`sess-btn ${stage === idx ? 'is-active' : ''}`}
                onClick={() => setStage(idx)}
              >
                {t(`Stage ${idx + 1}`)}
              </button>
            ))}
          </div>
        )}
      </div>

      <svg
        viewBox="0 0 720 175"
        className="sess-svg"
        role="img"
        aria-label={t('Four stage session liquidity handoff across Asia, London, New York overlap, and maintenance break')}
      >
        <rect x="14" y="10" width="692" height="155" rx="10" fill="var(--rr-paper)" stroke="var(--sess-border)" />
        {/* Baseline */}
        <line x1="40" y1="132" x2="680" y2="132" stroke="var(--sess-border)" strokeWidth="1.5" />

        {/* Liquidity depth profile bars */}
        <rect x="52" y="102" width="112" height="30" rx="4" fill={stage === 0 ? '#0891b2' : '#0891b235'} />
        <text x="108" y="148" textAnchor="middle" fill="var(--sess-muted)" fontSize="10" className="mono">20:00–00:00</text>

        <rect x="204" y="72" width="112" height="60" rx="4" fill={stage === 1 ? '#059669' : '#05966935'} />
        <text x="260" y="148" textAnchor="middle" fill="var(--sess-muted)" fontSize="10" className="mono">02:00–05:00</text>

        <rect x="356" y="38" width="176" height="94" rx="4" fill={stage === 2 ? '#4f46e5' : '#4f46e535'} />
        <text x="444" y="148" textAnchor="middle" fill="var(--sess-muted)" fontSize="10" className="mono">08:00–12:00 ET</text>

        <rect x="568" y="114" width="96" height="18" rx="4" fill={stage === 3 ? '#e11d48' : '#e11d4835'} />
        <text x="616" y="148" textAnchor="middle" fill="var(--sess-muted)" fontSize="10" className="mono">17:00–18:00</text>

        {/* Active stage pulse marker */}
        <circle cx={activeX} cy="24" r="6" fill="#d97706" />
        <text x="40" y="28" fill="var(--sess-ink)" fontSize="11" fontWeight="700">
          {t('Relative Liquidity Depth Profile')}
        </text>
      </svg>

      <div className="sess-stage-desc">
        <strong>{t(stages[stage].label)}</strong>
        <span>{t(stages[stage].desc)}</span>
      </div>
    </figure>
  );
};

export const TradingSessionsCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [nyHour, setNyHour] = useState(9);
  const [nyMinute, setNyMinute] = useState(30);
  const [regime, setRegime] = useState<DstRegime>('edt-summer');

  const conv = convertSessionClock(nyHour, nyMinute, regime);

  const presets: Array<{ label: string; h: number; m: number; r?: DstRegime }> = [
    { label: 'Asian 21:00 ET', h: 21, m: 0 },
    { label: 'London 03:00 ET', h: 3, m: 0 },
    { label: 'NYSE RTH 09:30 ET', h: 9, m: 30 },
    { label: 'Macro 09:55 ET', h: 9, m: 55 },
    { label: 'CME Break 17:15 ET', h: 17, m: 15 },
  ];

  const overlapLabels: Record<typeof conv.overlapStatus, string> = {
    'london-ny': 'London–NY Peak Overlap',
    'tokyo-london': 'Tokyo–London Overlap',
    none: 'Single/Off-Peak Desk',
  };

  return (
    <figure className="sess-card" data-sess-figure="calculator">
      <div className="sess-card-head">
        <div className="sess-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Global Session Clock & DST Converter (NY → UTC, London, Tokyo, Pakistan)')}</span>
        </div>
        <span className="sess-badge">{t('Date-Aware Math')}</span>
      </div>

      {!staticOnly && (
        <>
          <div className="sess-btn-row" style={{ marginBottom: '0.85rem' }}>
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                className={`sess-btn ${nyHour === p.h && nyMinute === p.m ? 'is-active' : ''}`}
                onClick={() => {
                  setNyHour(p.h);
                  setNyMinute(p.m);
                }}
              >
                {t(p.label)}
              </button>
            ))}
          </div>

          <div className="sess-calc-grid">
            <label className="sess-field">
              <span>{t('New York Hour (0–23)')}</span>
              <input
                type="number"
                min={0}
                max={23}
                value={nyHour}
                onChange={(e) => setNyHour(Math.max(0, Math.min(23, Number(e.target.value) || 0)))}
              />
            </label>
            <label className="sess-field">
              <span>{t('New York Minute (0–59)')}</span>
              <input
                type="number"
                min={0}
                max={59}
                value={nyMinute}
                onChange={(e) => setNyMinute(Math.max(0, Math.min(59, Number(e.target.value) || 0)))}
              />
            </label>
            <label className="sess-field">
              <span>{t('DST Calendar Regime')}</span>
              <select value={regime} onChange={(e) => setRegime(e.target.value as DstRegime)}>
                <option value="est-winter">{t('Winter Standard (EST UTC-5 / GMT)')}</option>
                <option value="edt-summer">{t('Summer Daylight (EDT UTC-4 / BST)')}</option>
                <option value="us-uk-mismatch">{t('US–UK Mismatch (EDT UTC-4 / GMT)')}</option>
              </select>
            </label>
          </div>
        </>
      )}

      <div className="sess-metrics-row">
        <div className="sess-metric">
          <div className="sess-metric-label">{t('New York Local')}</div>
          <div className="sess-metric-val">
            {conv.nyTime} {conv.nyZoneLabel}
          </div>
        </div>
        <div className="sess-metric">
          <div className="sess-metric-label">{t('UTC Reference')}</div>
          <div className="sess-metric-val">{conv.utcTime}</div>
        </div>
        <div className="sess-metric">
          <div className="sess-metric-label">{t('London Local')}</div>
          <div className="sess-metric-val">
            {conv.londonTime} {conv.londonZoneLabel}
          </div>
        </div>
        <div className="sess-metric">
          <div className="sess-metric-label">{t('Tokyo (JST, UTC+9)')}</div>
          <div className="sess-metric-val">{conv.tokyoTime}</div>
        </div>
        <div className="sess-metric">
          <div className="sess-metric-label">{t('Pakistan (PKT, UTC+5)')}</div>
          <div className="sess-metric-val">{conv.pakistanTime}</div>
        </div>
      </div>

      <div className="sess-stage-desc">
        <strong>
          {t('Active Window Status')}: {t(conv.studyWindow)}
        </strong>
        <span>
          {t('NY→London Gap')}: +{conv.nyToLondonDiffHours}h | {t('NY→PKT Gap')}: +{conv.nyToPakistanDiffHours}h |{' '}
          {t('Overlap')}: {t(overlapLabels[conv.overlapStatus])} |{' '}
          {conv.cmeMaintenanceBreak
            ? t('CME Globex Maintenance Break ACTIVE (17:00–18:00 ET)')
            : conv.fxRolloverWindow
              ? t('Spot FX 17:00 ET Rollover Spread Widening')
              : conv.nyseRthActive
                ? t('NYSE Cash RTH Open (09:30–16:00 ET)')
                : t('Outside NYSE RTH / Outside CME Break')}
        </span>
      </div>
    </figure>
  );
};

export const TradingSessionsChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const items = [
    'Confirm chart & spreadsheet timezone is set to IANA America/New_York (never static UTC-5).',
    'Verify today is not inside a US–UK DST mismatch week before aligning 02:00–05:00 ET with London 08:00.',
    'Check the official exchange & economic calendar for holidays, early closes, and 08:30 ET releases.',
    'Keep product clocks separate: Spot FX (17:00 ET rollover) vs. CME Globex (17:00–18:00 ET pause) vs. NYSE RTH (09:30 ET).',
    'Lock macro/session start and end minutes before replay—never nudge window edges after viewing candles.',
    'Record spread, failing trades, no-entry days, and an out-of-window control sample before claiming an edge.',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const pct = Math.round((checked.filter(Boolean).length / items.length) * 100);

  return (
    <figure className="sess-card" data-sess-figure="checklist">
      <div className="sess-card-head">
        <div className="sess-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate Pre-Session Clock & Calendar Checklist')}</span>
        </div>
        <span className="sess-badge">{pct}%</span>
      </div>
      <div className="sess-checklist">
        {items.map((item, idx) => (
          <label key={item} className="sess-check-item">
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
      <div className="sess-meter-track">
        <div className="sess-meter-fill" style={{ width: `${pct}%` }} />
      </div>
    </figure>
  );
};
