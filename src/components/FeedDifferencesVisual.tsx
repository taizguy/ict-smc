import React, { useEffect, useId, useState } from 'react';
import { Activity, CheckSquare, Globe, Layers, Pause, Play, PlayCircle, RotateCcw, Sliders, Users } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { calculateFeedMetrics } from '../utils/feedDifferencesMath';

export const FeedDifferencesHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  return (
    <figure className="fd-card" data-fd-figure="hero">
      <div className="fd-card-head">
        <div className="fd-card-title">
          <Globe size={16} aria-hidden="true" />
          <span>{t('Centralized Exchange CLOB vs. Decentralized OTC Broker Feeds')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 220" className="fd-svg" role="img" aria-labelledby={`fd-hero-${uid}`}>
        <title id={`fd-hero-${uid}`}>{t('Exchange futures vs OTC CFD architecture')}</title>

        {/* Left: Centralized CLOB */}
        <rect x="10" y="10" width="340" height="200" rx="10" fill="var(--fd-paper)" stroke="var(--fd-border)" />
        <rect x="10" y="10" width="340" height="34" rx="10" fill="var(--fd-blue-soft)" />
        <text x="180" y="32" textAnchor="middle" fill="var(--fd-blue)" fontSize="12.5" fontWeight="700">
          {t('CME / ICE Futures (Centralized)')}
        </text>
        <rect x="85" y="58" width="190" height="34" rx="6" fill="var(--fd-panel)" stroke="var(--fd-blue)" />
        <text x="180" y="79" textAnchor="middle" fill="var(--fd-ink)" fontSize="11" fontWeight="600">
          {t('One shared order book & tape worldwide')}
        </text>
        <path d="M180 92 V112 M175 107 L180 113 L185 107" fill="none" stroke="var(--fd-blue)" strokeWidth="1.8" />
        <rect x="34" y="116" width="140" height="38" rx="6" fill="var(--fd-panel)" stroke="var(--fd-grid)" />
        <text x="104" y="139" textAnchor="middle" fill="var(--fd-muted)" fontSize="10.5">{t('Real traded contract volume')}</text>
        <rect x="186" y="116" width="140" height="38" rx="6" fill="var(--fd-panel)" stroke="var(--fd-grid)" />
        <text x="256" y="139" textAnchor="middle" fill="var(--fd-muted)" fontSize="10.5">{t('Quarterly expiry (H, M, U, Z)')}</text>
        <text x="180" y="186" textAnchor="middle" fill="var(--fd-blue)" fontSize="10.5" fontWeight="700" className="fd-mono">
          {t('Identical OHLC Across All Platforms')}
        </text>

        {/* Right: OTC Dealers */}
        <rect x="370" y="10" width="340" height="200" rx="10" fill="var(--fd-paper)" stroke="var(--fd-border)" />
        <rect x="370" y="10" width="340" height="34" rx="10" fill="var(--fd-orange-soft)" />
        <text x="540" y="32" textAnchor="middle" fill="var(--fd-orange)" fontSize="12.5" fontWeight="700">
          {t('Spot FX & OTC CFDs (Dealer Feeds)')}
        </text>
        <rect x="394" y="58" width="136" height="34" rx="6" fill="var(--fd-panel)" stroke="var(--fd-orange)" />
        <text x="462" y="79" textAnchor="middle" fill="var(--fd-ink)" fontSize="10.5" fontWeight="600">{t('Broker A + LP Feed')}</text>
        <rect x="550" y="58" width="136" height="34" rx="6" fill="var(--fd-panel)" stroke="var(--fd-orange)" />
        <text x="618" y="79" textAnchor="middle" fill="var(--fd-ink)" fontSize="10.5" fontWeight="600">{t('Broker B + Markup')}</text>
        <text x="540" y="114" textAnchor="middle" fill="var(--fd-ink)" fontSize="10.5">{t('Each broker quotes its own LP + markup')}</text>
        <rect x="394" y="126" width="136" height="34" rx="6" fill="var(--fd-panel)" stroke="var(--fd-grid)" />
        <text x="462" y="147" textAnchor="middle" fill="var(--fd-muted)" fontSize="10">{t('Broker tick volume only')}</text>
        <rect x="550" y="126" width="136" height="34" rx="6" fill="var(--fd-panel)" stroke="var(--fd-grid)" />
        <text x="618" y="147" textAnchor="middle" fill="var(--fd-muted)" fontSize="10">{t('No expiry; overnight swap financing')}</text>
        <text x="540" y="186" textAnchor="middle" fill="var(--fd-orange)" fontSize="10.5" fontWeight="700" className="fd-mono">
          {t('Wicks & Spreads Vary by Dealer')}
        </text>
      </svg>
    </figure>
  );
};

export const FeedDifferencesBasisDiagram: React.FC = () => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  return (
    <figure className="fd-card" data-fd-figure="basis">
      <div className="fd-card-head">
        <div className="fd-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Futures Basis & Continuous 1! Rollover Offset')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 190" className="fd-svg" role="img" aria-labelledby={`fd-basis-${uid}`}>
        <title id={`fd-basis-${uid}`}>{t('Futures basis offset')}</title>
        <rect x="10" y="10" width="700" height="170" rx="10" fill="var(--fd-paper)" stroke="var(--fd-border)" />

        {/* Shaded basis corridor */}
        <polygon points="60,54 620,98 620,130 60,130" fill="var(--fd-blue-soft)" opacity="0.55" />
        <line x1="60" y1="54" x2="620" y2="98" stroke="var(--fd-blue)" strokeWidth="3" />
        <line x1="60" y1="130" x2="620" y2="130" stroke="var(--fd-orange)" strokeWidth="3" />

        {/* Basis vertical bracket */}
        <path d="M120 58 H110 V126 H120" fill="none" stroke="var(--fd-ink)" strokeWidth="1.5" />
        <text x="132" y="96" fill="var(--fd-ink)" fontSize="11.5" fontWeight="700">
          {t('Basis = +120 pts (Cost of Carry)')}
        </text>

        <text x="64" y="42" fill="var(--fd-blue)" fontSize="11.5" fontWeight="700" className="fd-mono">
          {t('NQ1! Futures Price (e.g., 21,120.00)')}
        </text>
        <text x="64" y="152" fill="var(--fd-orange)" fontSize="11.5" fontWeight="700" className="fd-mono">
          {t('NAS100 Cash CFD (e.g., 21,000.00)')}
        </text>

        {/* Expiry convergence marker */}
        <line x1="620" y1="36" x2="620" y2="154" stroke="var(--fd-slate)" strokeDasharray="4 4" />
        <text x="620" y="168" textAnchor="middle" fill="var(--fd-muted)" fontSize="10" className="fd-mono">
          {t('Quarterly Expiry (H/M/U/Z)')}
        </text>
      </svg>
    </figure>
  );
};

export const FeedDifferencesWickDiagram: React.FC = () => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  return (
    <figure className="fd-card" data-fd-figure="wicks">
      <div className="fd-card-head">
        <div className="fd-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Bid-Only Chart vs. Ask Execution (Why Stops Trigger Differently)')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 175" className="fd-svg" style={{ marginBottom: '0.75rem' }} role="img" aria-labelledby={`fd-wick-${uid}`}>
        <title id={`fd-wick-${uid}`}>{t('Bid-Only Chart vs. Ask Execution (Why Stops Trigger Differently)')}</title>
        <rect x="8" y="8" width="704" height="159" rx="10" fill="var(--fd-paper)" stroke="var(--fd-border)" />

        {/* Short Stop Line */}
        <line x1="32" y1="54" x2="688" y2="54" stroke="var(--fd-crimson)" strokeWidth="2" strokeDasharray="6 4" />
        <text x="40" y="44" fill="var(--fd-crimson)" fontSize="11" fontWeight="700">
          {t('Short Stop-Loss Level (Executes on Ask)')}
        </text>

        {/* Bid-plotted candle stopping short */}
        <line x1="220" y1="74" x2="220" y2="144" stroke="var(--fd-orange)" strokeWidth="3" />
        <rect x="204" y="92" width="32" height="38" rx="3" fill="var(--fd-orange)" />
        <text x="220" y="158" textAnchor="middle" fill="var(--fd-orange)" fontSize="10" fontWeight="700">
          {t('Bid Wick Stops Below Line')}
        </text>

        {/* Ask spread halo extending above stop */}
        <rect x="440" y="38" width="120" height="36" rx="4" fill="var(--fd-crimson-soft)" stroke="var(--fd-crimson)" />
        <line x1="500" y1="74" x2="500" y2="144" stroke="var(--fd-orange)" strokeWidth="3" />
        <rect x="484" y="92" width="32" height="38" rx="3" fill="var(--fd-orange)" />
        <text x="500" y="30" textAnchor="middle" fill="var(--fd-crimson)" fontSize="10.5" fontWeight="700">
          {t('Ask Quote Crosses Stop → Filled')}
        </text>
      </svg>
      <div className="fd-metrics-row">
        <div className="fd-metric"><div className="fd-metric-label">{t('Long Entry / Short Stop')}</div><div className="fd-metric-val" style={{ fontSize: '0.9rem' }}>{t('Fills on Ask Price')}</div></div>
        <div className="fd-metric"><div className="fd-metric-label">{t('Short Entry / Long Stop')}</div><div className="fd-metric-val" style={{ fontSize: '0.9rem' }}>{t('Fills on Bid Price')}</div></div>
        <div className="fd-metric"><div className="fd-metric-label">{t('17:00 NY Rollover')}</div><div className="fd-metric-val" style={{ fontSize: '0.9rem', color: 'var(--fd-orange)' }}>{t('Spreads Often Widen')}</div></div>
      </div>
    </figure>
  );
};

export const FeedDifferencesAnimatedSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [step, setStep] = useState(staticOnly ? 2 : 0);
  const [playing, setPlaying] = useState(!staticOnly);
  const [reduced, setReduced] = useState(false);

  const steps = [
    { label: '1. Calm London/NY Session', desc: 'Spread is tight (1–2 ticks); NQ1! tracks NAS100 closely minus the steady basis.' },
    { label: '2. 08:30 CPI Spread Spike', desc: 'OTC CFD spreads widen temporarily, triggering nearby short stops on Ask even if Bid candles never touch.' },
    { label: '3. Quarterly Contract Rollover', desc: 'Unadjusted continuous futures jump when front-month volume shifts from H to M contract.' },
  ];

  useEffect(() => {
    if (staticOnly) return;
    const q = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReduced(q.matches);
      if (q.matches) {
        setPlaying(false);
        setStep(2);
      }
    };
    update();
    q.addEventListener('change', update);
    return () => q.removeEventListener('change', update);
  }, [staticOnly]);

  useEffect(() => {
    if (staticOnly || !playing || reduced) return;
    const timer = setInterval(() => {
      setStep((s) => (s + 1) % 3);
    }, 1700);
    return () => clearInterval(timer);
  }, [staticOnly, playing, reduced]);

  const active = staticOnly ? 2 : step;

  return (
    <figure className="fd-card" data-fd-figure="animated">
      <div className="fd-card-head">
        <div className="fd-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Feed Divergence Scenarios')}</span>
        </div>
        {!staticOnly && (
          <div className="fd-btn-row">
            <button type="button" className="fd-btn is-primary" onClick={() => setPlaying((p) => !p)} disabled={reduced}>
              {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button
              type="button"
              className="fd-btn"
              onClick={() => {
                setPlaying(false);
                setStep((s) => (s + 1) % 3);
              }}
            >
              <span>{t('Step')}</span>
            </button>
            <button
              type="button"
              className="fd-btn"
              onClick={() => {
                setPlaying(false);
                setStep(0);
              }}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
            {steps.map((s, idx) => (
              <button
                key={s.label}
                type="button"
                className={`fd-btn ${active === idx ? 'is-active' : ''}`}
                onClick={() => {
                  setPlaying(false);
                  setStep(idx);
                }}
              >
                {t((['Event 1', 'Event 2', 'Event 3'] as const)[idx])}
              </button>
            ))}
          </div>
        )}
      </div>

      <svg viewBox="0 0 720 156" className="fd-svg" style={{ marginBottom: '0.75rem' }} role="img" aria-labelledby={`fd-seq-${uid}`}>
        <title id={`fd-seq-${uid}`}>{t('Feed Divergence Scenarios')}</title>
        <rect x="8" y="8" width="704" height="140" rx="10" fill="var(--fd-paper)" stroke="var(--fd-border)" />

        {/* Left: NQ1! Futures */}
        <text x="28" y="34" fill="var(--fd-blue)" fontSize="11.5" fontWeight="700" className="fd-mono">NQ1! Futures</text>
        <path
          d={active === 2 ? 'M28 76 H340 L340 44 H684' : 'M28 66 L190 54 L350 62 L520 48 L684 56'}
          fill="none"
          stroke="var(--fd-blue)"
          strokeWidth="2.8"
        />

        {/* Right: NAS100 CFD */}
        <text x="28" y="102" fill="var(--fd-orange)" fontSize="11.5" fontWeight="700" className="fd-mono">NAS100 CFD</text>
        {active === 1 && (
          <rect x="28" y="86" width="656" height="36" rx="4" fill="var(--fd-crimson-soft)" stroke="var(--fd-crimson)" />
        )}
        <path
          d="M28 116 L190 108 L350 114 L520 102 L684 110"
          fill="none"
          stroke="var(--fd-orange)"
          strokeWidth="2.8"
        />
        <text x="684" y="34" textAnchor="end" fill={active === 1 ? 'var(--fd-crimson)' : 'var(--fd-emerald)'} fontSize="11" fontWeight="700" className="fd-mono">
          {active === 0 ? t('Tight 1–2 Tick Spread') : active === 1 ? t('CPI Ask Spread Spike') : t('H → M Contract Roll')}
        </text>
      </svg>

      <div className="fd-metric">
        <div className="fd-metric-label">{t(steps[active].label)}</div>
        <div className="fd-metric-val" style={{ fontSize: '0.9rem', fontWeight: 500 }}>{t(steps[active].desc)}</div>
      </div>
    </figure>
  );
};

export const FeedDifferencesComics: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="fd-card" data-fd-figure="comics">
      <div className="fd-card-head">
        <div className="fd-card-title">
          <Users size={16} aria-hidden="true" />
          <span>{t('Multi-Feed Charting Mistakes')}</span>
        </div>
      </div>
      <div className="fd-comic-grid">
        <div className="fd-comic-panel">
          <svg viewBox="0 0 220 92" className="fd-mini-svg" aria-hidden="true">
            <line x1="20" y1="28" x2="200" y2="28" stroke="var(--fd-blue)" strokeWidth="2.2" />
            <text x="24" y="22" fill="var(--fd-blue)" fontSize="9.5" fontWeight="700" className="fd-mono">NQ1! 21,120</text>
            <line x1="20" y1="68" x2="200" y2="68" stroke="var(--fd-orange)" strokeWidth="2.2" />
            <text x="24" y="82" fill="var(--fd-orange)" fontSize="9.5" fontWeight="700" className="fd-mono">NAS100 21,000</text>
            <path d="M150 30 V66" stroke="var(--fd-crimson)" strokeDasharray="3 2" strokeWidth="1.5" />
            <text x="156" y="52" fill="var(--fd-crimson)" fontSize="9" fontWeight="700" className="fd-mono">-120 pts</text>
          </svg>
          <strong>{t('1. Copying NQ1! Prices to NAS100')}</strong>
          <p>{t('Trader pastes an NQ1! FVG level directly onto a NAS100 CFD order without subtracting the 120-point basis.')}</p>
        </div>
        <div className="fd-comic-panel">
          <svg viewBox="0 0 220 92" className="fd-mini-svg" aria-hidden="true">
            {[28, 52, 76, 100, 124, 148, 172].map((x, idx) => (
              <rect
                key={x}
                x={x}
                y={64 - ((idx * 17) % 36)}
                width="14"
                height={18 + ((idx * 17) % 36)}
                rx="2"
                fill={idx % 2 === 0 ? 'var(--fd-orange)' : 'var(--fd-slate)'}
                opacity="0.7"
              />
            ))}
            <text x="110" y="18" textAnchor="middle" fill="var(--fd-crimson)" fontSize="9.5" fontWeight="700">
              {t('Broker Tick Count ≠ Global Depth')}
            </text>
          </svg>
          <strong>{t('2. Broker Volume Illusion')}</strong>
          <p>{t('Using a CFD broker’s tick-volume indicator and assuming it represents global institutional order flow.')}</p>
        </div>
        <div className="fd-comic-panel">
          <svg viewBox="0 0 220 92" className="fd-mini-svg" aria-hidden="true">
            <rect x="20" y="24" width="84" height="44" rx="5" fill="var(--fd-blue-soft)" stroke="var(--fd-blue)" />
            <text x="62" y="50" textAnchor="middle" fill="var(--fd-blue)" fontSize="10" fontWeight="700" className="fd-mono">17:00 NY</text>
            <rect x="116" y="24" width="84" height="44" rx="5" fill="var(--fd-orange-soft)" stroke="var(--fd-orange)" />
            <text x="158" y="50" textAnchor="middle" fill="var(--fd-orange)" fontSize="10" fontWeight="700" className="fd-mono">00:00 GMT</text>
            <text x="110" y="83" textAnchor="middle" fill="var(--fd-muted)" fontSize="9">{t('Different 4H / 1D Candle Splits')}</text>
          </svg>
          <strong>{t('3. Mismatched Daily Close')}</strong>
          <p>{t('Comparing a GMT+0 crypto/CFD Daily candle against a 17:00 NY Daily candle and wondering why the 4H FVG moved.')}</p>
        </div>
      </div>
    </figure>
  );
};

export const FeedDifferencesCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [fut, setFut] = useState(21120);
  const [cfd, setCfd] = useState(21000);
  const [spread, setSpread] = useState(2.5);
  const [stopDist, setStopDist] = useState(25);
  const m = calculateFeedMetrics(fut, cfd, spread, stopDist);
  const barPct = Math.min(100, Math.max(2, m.spreadPctOfStop));

  return (
    <figure className="fd-card" data-fd-figure="calculator">
      <div className="fd-card-head">
        <div className="fd-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Futures Basis & Spread Impact Calculator')}</span>
        </div>
      </div>
      {!staticOnly && (
        <div className="fd-calc-grid">
          <label className="fd-field"><span>{t('Futures Price')}</span><input type="number" step="1" value={fut} onChange={(e) => setFut(Number(e.target.value) || 0)} /></label>
          <label className="fd-field"><span>{t('Cash CFD Mid')}</span><input type="number" step="1" value={cfd} onChange={(e) => setCfd(Number(e.target.value) || 0)} /></label>
          <label className="fd-field"><span>{t('CFD Spread (pts)')}</span><input type="number" step="0.25" min={0} value={spread} onChange={(e) => setSpread(Number(e.target.value) || 0)} /></label>
          <label className="fd-field"><span>{t('Stop Distance (pts)')}</span><input type="number" step="1" min={1} value={stopDist} onChange={(e) => setStopDist(Number(e.target.value) || 1)} /></label>
        </div>
      )}
      <svg viewBox="0 0 720 68" className="fd-svg" style={{ marginBottom: '0.75rem' }} role="img" aria-labelledby={`fd-calc-${uid}`}>
        <title id={`fd-calc-${uid}`}>{t('Futures Basis & Spread Impact Calculator')}</title>
        <rect x="8" y="8" width="704" height="52" rx="8" fill="var(--fd-paper)" stroke="var(--fd-border)" />
        <text x="24" y="27" fill="var(--fd-muted)" fontSize="10.5" fontWeight="600">{t('Spread Drag vs. Stop Distance')}</text>
        <rect x="24" y="34" width="672" height="12" rx="4" fill="var(--fd-panel)" stroke="var(--fd-grid)" />
        <rect x="24" y="34" width={(barPct / 100) * 672} height="12" rx="4" fill={m.spreadPctOfStop > 15 ? 'var(--fd-crimson)' : 'var(--fd-blue)'} />
        <text x="696" y="27" textAnchor="end" fill="var(--fd-ink)" fontSize="10.5" fontWeight="700" className="fd-mono">
          {m.spreadPctOfStop}%
        </text>
      </svg>
      <div className="fd-metrics-row">
        <div className="fd-metric"><div className="fd-metric-label">{t('Futures Basis Offset')}</div><div className="fd-metric-val"><bdi dir="ltr">{m.basisOffset} pts</bdi></div></div>
        <div className="fd-metric"><div className="fd-metric-label">{t('CFD Bid / Ask')}</div><div className="fd-metric-val"><bdi dir="ltr">{m.effectiveCfdBid} / {m.effectiveCfdAsk}</bdi></div></div>
        <div className="fd-metric"><div className="fd-metric-label">{t('Spread % of Stop')}</div><div className="fd-metric-val"><bdi dir="ltr">{m.spreadPctOfStop}%</bdi></div></div>
      </div>
    </figure>
  );
};

export const FeedDifferencesChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const items = [
    'Confirm whether your analysis chart is centralized Futures or OTC CFD/Spot.',
    'If charting Futures and executing CFDs, calculate the live basis offset.',
    'Check whether Back-Adjustment (B-Adj) is enabled on TradingView 1! charts.',
    'Verify whether your broker chart plots Bid, Mid, or Last-Trade prices.',
    'Account for spread widening around 17:00 NY rollover and news releases.',
    'Never treat OTC broker tick volume as consolidated exchange volume.',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const pct = Math.round((checked.filter(Boolean).length / items.length) * 100);

  return (
    <figure className="fd-card" data-fd-figure="checklist">
      <div className="fd-card-head">
        <div className="fd-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate Feed & Execution Checklist')}</span>
        </div>
        <span><bdi dir="ltr">{pct}%</bdi></span>
      </div>
      <div className="fd-checklist">
        {items.map((item, idx) => (
          <label key={item} className="fd-check-item">
            <input type="checkbox" disabled={staticOnly} checked={checked[idx]} onChange={() => setChecked((p) => p.map((v, i) => (i === idx ? !v : v)))} />
            <span>{t(item)}</span>
          </label>
        ))}
      </div>
      <div className="fd-meter-track"><div className="fd-meter-fill" style={{ width: `${pct}%` }} /></div>
    </figure>
  );
};
