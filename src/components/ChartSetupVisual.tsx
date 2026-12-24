import React, { useEffect, useId, useState } from 'react';
import { CheckSquare, Clock, Compass, Layers, Pause, Play, PlayCircle, RotateCcw, Sliders, Users } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { convertKillzonesToLocal } from '../utils/chartSetupMath';

export const ChartSetupHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  return (
    <figure className="cs-card" data-cs-figure="hero">
      <div className="cs-card-head">
        <div className="cs-card-title">
          <Clock size={16} aria-hidden="true" />
          <span>{t('24-Hour New York Killzone Map (America/New_York)')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 212" className="cs-svg" role="img" aria-labelledby={`cs-hero-${uid}`}>
        <title id={`cs-hero-${uid}`}>{t('24 hour New York killzone map')}</title>
        <rect x="10" y="10" width="700" height="192" rx="10" fill="var(--cs-paper)" stroke="var(--cs-border)" />

        {/* Session bands */}
        <rect x="28" y="34" width="120" height="132" rx="6" fill="var(--cs-slate-soft)" stroke="var(--cs-slate)" />
        <text x="88" y="54" textAnchor="middle" fill="var(--cs-ink)" fontSize="11" fontWeight="700">{t('Asian')}</text>
        <text x="88" y="70" textAnchor="middle" fill="var(--cs-muted)" fontSize="9.5" className="cs-mono">20:00–00:00</text>

        <rect x="162" y="34" width="112" height="132" rx="6" fill="var(--cs-indigo-soft)" stroke="var(--cs-indigo)" />
        <text x="218" y="54" textAnchor="middle" fill="var(--cs-indigo)" fontSize="11" fontWeight="700">{t('London')}</text>
        <text x="218" y="70" textAnchor="middle" fill="var(--cs-muted)" fontSize="9.5" className="cs-mono">02:00–05:00</text>

        <rect x="288" y="34" width="144" height="132" rx="6" fill="var(--cs-gold-soft)" stroke="var(--cs-gold)" />
        <text x="360" y="54" textAnchor="middle" fill="var(--cs-gold)" fontSize="11" fontWeight="700">{t('NY AM')}</text>
        <text x="360" y="70" textAnchor="middle" fill="var(--cs-muted)" fontSize="9.5" className="cs-mono">07:00–10:00</text>

        <rect x="446" y="34" width="108" height="132" rx="6" fill="var(--cs-teal-soft)" stroke="var(--cs-teal)" />
        <text x="500" y="54" textAnchor="middle" fill="var(--cs-teal)" fontSize="11" fontWeight="700">{t('LDN Close')}</text>
        <text x="500" y="70" textAnchor="middle" fill="var(--cs-muted)" fontSize="9.5" className="cs-mono">10:00–12:00</text>

        <rect x="568" y="34" width="124" height="132" rx="6" fill="var(--cs-emerald-soft)" stroke="var(--cs-emerald)" />
        <text x="630" y="54" textAnchor="middle" fill="var(--cs-emerald)" fontSize="11" fontWeight="700">{t('NY PM')}</text>
        <text x="630" y="70" textAnchor="middle" fill="var(--cs-muted)" fontSize="9.5" className="cs-mono">13:30–16:00</text>

        {/* Intraday price wave across Killzones */}
        <path
          d="M36 122 L88 112 L138 128 L188 126 L218 152 L264 114 L318 122 L360 88 L418 96 L500 106 L630 82 L684 90"
          fill="none"
          stroke="var(--cs-ink)"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Anchor markers */}
        <line x1="148" y1="26" x2="148" y2="170" stroke="var(--cs-gold)" strokeDasharray="4 3" />
        <line x1="360" y1="26" x2="360" y2="170" stroke="var(--cs-crimson)" strokeDasharray="4 3" />

        <text x="360" y="188" textAnchor="middle" fill="var(--cs-muted)" fontSize="10.5">
          {t('Key Price Anchors: 00:00 Midnight Open · 08:30 Macro/News · 09:30 Equities Open')}
        </text>
      </svg>
    </figure>
  );
};

export const ChartSetupEthRthDiagram: React.FC = () => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  return (
    <figure className="cs-card" data-cs-figure="eth">
      <div className="cs-card-head">
        <div className="cs-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Futures Session Mode: ETH (24h Globex) vs. RTH (09:30–16:00)')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 156" className="cs-svg" style={{ marginBottom: '0.75rem' }} role="img" aria-labelledby={`cs-eth-${uid}`}>
        <title id={`cs-eth-${uid}`}>{t('Futures Session Mode: ETH (24h Globex) vs. RTH (09:30–16:00)')}</title>
        <rect x="8" y="8" width="704" height="140" rx="10" fill="var(--cs-paper)" stroke="var(--cs-border)" />

        {/* Track 1: ETH */}
        <text x="24" y="34" fill="var(--cs-indigo)" fontSize="11" fontWeight="700" className="cs-mono">ETH (24h)</text>
        <rect x="114" y="20" width="260" height="38" rx="5" fill="var(--cs-indigo-soft)" stroke="var(--cs-indigo)" strokeDasharray="3 3" />
        <rect x="378" y="20" width="314" height="38" rx="5" fill="var(--cs-gold-soft)" stroke="var(--cs-gold)" />
        <path d="M126 44 L196 34 L268 50 L344 30 L414 38 L520 26 L674 32" fill="none" stroke="var(--cs-ink)" strokeWidth="2.2" />

        {/* Track 2: RTH */}
        <text x="24" y="102" fill="var(--cs-gold)" fontSize="11" fontWeight="700" className="cs-mono">RTH (09:30)</text>
        <rect x="114" y="86" width="260" height="38" rx="5" fill="var(--cs-panel)" stroke="var(--cs-grid)" strokeDasharray="4 4" />
        <text x="244" y="109" textAnchor="middle" fill="var(--cs-muted)" fontSize="10">{t('Overnight Candles Hidden (Cash Gap)')}</text>
        <rect x="378" y="86" width="314" height="38" rx="5" fill="var(--cs-gold-soft)" stroke="var(--cs-gold)" />
        <path d="M388 108 L460 98 L520 94 L674 100" fill="none" stroke="var(--cs-ink)" strokeWidth="2.2" />
      </svg>
      <div className="cs-metrics-row">
        <div className="cs-metric"><div className="cs-metric-label">{t('ETH (Extended Hours)')}</div><div className="cs-metric-val" style={{ fontSize: '0.9rem' }}>{t('Shows Asian & London overnight sweeps')}</div></div>
        <div className="cs-metric"><div className="cs-metric-label">{t('RTH (Regular Hours)')}</div><div className="cs-metric-val" style={{ fontSize: '0.9rem' }}>{t('Shows 09:30–16:00 NY cash gap')}</div></div>
        <div className="cs-metric"><div className="cs-metric-label">{t('Timezone Anchor')}</div><div className="cs-metric-val" style={{ fontSize: '0.9rem', color: 'var(--cs-gold)' }}><bdi dir="ltr">America/New_York</bdi></div></div>
      </div>
    </figure>
  );
};

export const ChartSetupDstDiagram: React.FC = () => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  return (
    <figure className="cs-card" data-cs-figure="dst">
      <div className="cs-card-head">
        <div className="cs-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Daylight Saving Time: EST (UTC-5) vs. EDT (UTC-4)')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 132" className="cs-svg" style={{ marginBottom: '0.75rem' }} role="img" aria-labelledby={`cs-dst-${uid}`}>
        <title id={`cs-dst-${uid}`}>{t('Daylight Saving Time: EST (UTC-5) vs. EDT (UTC-4)')}</title>
        <rect x="8" y="8" width="704" height="116" rx="10" fill="var(--cs-paper)" stroke="var(--cs-border)" />

        {/* America/New_York auto-aligns */}
        <text x="24" y="42" fill="var(--cs-emerald)" fontSize="11" fontWeight="700" className="cs-mono">America/New_York</text>
        <rect x="190" y="24" width="500" height="28" rx="5" fill="var(--cs-emerald-soft)" stroke="var(--cs-emerald)" />
        <line x1="440" y1="18" x2="440" y2="112" stroke="var(--cs-gold)" strokeWidth="2" strokeDasharray="4 3" />
        <text x="440" y="42" textAnchor="middle" fill="var(--cs-emerald)" fontSize="11" fontWeight="700" className="cs-mono">
          {t('09:30 NY Locked Year-Round')}
        </text>

        {/* Fixed UTC-4 drifts */}
        <text x="24" y="92" fill="var(--cs-crimson)" fontSize="11" fontWeight="700" className="cs-mono">{t('Fixed UTC-4')}</text>
        <rect x="190" y="74" width="500" height="28" rx="5" fill="var(--cs-crimson-soft)" stroke="var(--cs-crimson)" />
        <text x="530" y="92" textAnchor="middle" fill="var(--cs-crimson)" fontSize="11" fontWeight="700" className="cs-mono">
          {t('10:30 Winter Drift (+1h Late!)')}
        </text>
      </svg>
      <div className="cs-metrics-row">
        <div className="cs-metric"><div className="cs-metric-label">{t('Winter (EST = UTC-5)')}</div><div className="cs-metric-val" style={{ fontSize: '0.92rem' }}><bdi dir="ltr">09:30 NY = 14:30 UTC</bdi></div></div>
        <div className="cs-metric"><div className="cs-metric-label">{t('Summer (EDT = UTC-4)')}</div><div className="cs-metric-val" style={{ fontSize: '0.92rem' }}><bdi dir="ltr">09:30 NY = 13:30 UTC</bdi></div></div>
        <div className="cs-metric"><div className="cs-metric-label">{t('Best Practice')}</div><div className="cs-metric-val" style={{ fontSize: '0.92rem', color: 'var(--cs-emerald)' }}>{t('Auto via America/New_York')}</div></div>
      </div>
    </figure>
  );
};

export const ChartSetupAnimatedSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [step, setStep] = useState(staticOnly ? 3 : 0);
  const [playing, setPlaying] = useState(!staticOnly);
  const [reduced, setReduced] = useState(false);

  const steps = [
    { label: '00:00 NY — Midnight Open', desc: 'Daily opening price anchor marks the divide between premium and discount intraday swings.' },
    { label: '02:00–05:00 NY — London Killzone', desc: 'Often sweeps the 20:00–00:00 Asian range extreme before setting the London directional swing.' },
    { label: '08:30 & 09:30 NY — NY AM Open', desc: 'Major US macro releases (08:30) and NYSE equities open (09:30) drive peak intraday liquidity.' },
    { label: '13:30–16:00 NY — NY PM Session', desc: 'Afternoon index continuation or reversal toward the 16:00 cash settlement.' },
  ];

  useEffect(() => {
    if (staticOnly) return;
    const q = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReduced(q.matches);
      if (q.matches) {
        setPlaying(false);
        setStep(3);
      }
    };
    update();
    q.addEventListener('change', update);
    return () => q.removeEventListener('change', update);
  }, [staticOnly]);

  useEffect(() => {
    if (staticOnly || !playing || reduced) return;
    const timer = setInterval(() => {
      setStep((s) => (s + 1) % 4);
    }, 1600);
    return () => clearInterval(timer);
  }, [staticOnly, playing, reduced]);

  const active = staticOnly ? 3 : step;
  const activeX = [88, 250, 428, 608][active];

  return (
    <figure className="cs-card" data-cs-figure="animated">
      <div className="cs-card-head">
        <div className="cs-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('24-Hour New York Institutional Timeline')}</span>
        </div>
        {!staticOnly && (
          <div className="cs-btn-row">
            <button type="button" className="cs-btn is-primary" onClick={() => setPlaying((p) => !p)} disabled={reduced}>
              {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button
              type="button"
              className="cs-btn"
              onClick={() => {
                setPlaying(false);
                setStep((s) => (s + 1) % 4);
              }}
            >
              <span>{t('Step')}</span>
            </button>
            <button
              type="button"
              className="cs-btn"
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
                className={`cs-btn ${active === idx ? 'is-active' : ''}`}
                onClick={() => {
                  setPlaying(false);
                  setStep(idx);
                }}
              >
                {t((['Window 1', 'Window 2', 'Window 3', 'Window 4'] as const)[idx])}
              </button>
            ))}
          </div>
        )}
      </div>

      <svg viewBox="0 0 720 120" className="cs-svg" style={{ marginBottom: '0.75rem' }} role="img" aria-labelledby={`cs-seq-${uid}`}>
        <title id={`cs-seq-${uid}`}>{t('24-Hour New York Institutional Timeline')}</title>
        <rect x="8" y="8" width="704" height="104" rx="10" fill="var(--cs-paper)" stroke="var(--cs-border)" />
        <line x1="40" y1="62" x2="680" y2="62" stroke="var(--cs-grid)" strokeWidth="3" />
        <line x1="40" y1="62" x2={activeX} y2="62" stroke="var(--cs-gold)" strokeWidth="3.5" />
        {[
          { x: 88, time: '00:00', name: 'Midnight' },
          { x: 250, time: '02–05', name: 'London' },
          { x: 428, time: '08:30 / 09:30', name: 'NY AM' },
          { x: 608, time: '13:30–16:00', name: 'NY PM' },
        ].map((node, idx) => (
          <g key={node.time}>
            <circle
              cx={node.x}
              cy="62"
              r={idx === active ? 10 : 6}
              fill={idx <= active ? 'var(--cs-gold)' : 'var(--cs-paper)'}
              stroke={idx <= active ? 'var(--cs-gold)' : 'var(--cs-slate)'}
              strokeWidth="2.5"
            />
            <text x={node.x} y="36" textAnchor="middle" fill={idx === active ? 'var(--cs-ink)' : 'var(--cs-muted)'} fontSize="11" fontWeight="700" className="cs-mono">
              {node.time}
            </text>
            <text x={node.x} y="94" textAnchor="middle" fill={idx === active ? 'var(--cs-gold)' : 'var(--cs-muted)'} fontSize="10.5" fontWeight="600">
              {t(node.name)}
            </text>
          </g>
        ))}
      </svg>

      <div className="cs-metric">
        <div className="cs-metric-label">{t(steps[active].label)}</div>
        <div className="cs-metric-val" style={{ fontSize: '0.9rem', fontWeight: 500 }}>{t(steps[active].desc)}</div>
      </div>
    </figure>
  );
};

export const ChartSetupComics: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="cs-card" data-cs-figure="comics">
      <div className="cs-card-head">
        <div className="cs-card-title">
          <Users size={16} aria-hidden="true" />
          <span>{t('Common Timezone & Setup Mistakes')}</span>
        </div>
      </div>
      <div className="cs-comic-grid">
        <div className="cs-comic-panel">
          <svg viewBox="0 0 220 92" className="cs-mini-svg" aria-hidden="true">
            <rect x="20" y="24" width="76" height="36" rx="4" fill="var(--cs-gold-soft)" stroke="var(--cs-gold)" />
            <text x="58" y="46" textAnchor="middle" fill="var(--cs-gold)" fontSize="9.5" fontWeight="700" className="cs-mono">09:30 NY</text>
            <rect x="124" y="24" width="76" height="36" rx="4" fill="var(--cs-crimson-soft)" stroke="var(--cs-crimson)" />
            <text x="162" y="46" textAnchor="middle" fill="var(--cs-crimson)" fontSize="9.5" fontWeight="700" className="cs-mono">10:30 (+1h)</text>
            <text x="110" y="80" textAnchor="middle" fill="var(--cs-crimson)" fontSize="9">{t('Fixed UTC-4 Drift')}</text>
          </svg>
          <strong>{t('1. Fixed UTC-4 in Winter')}</strong>
          <p>{t('Trader leaves chart on UTC-4 in November; every Killzone box sits 1 hour late and misses the 09:30 open.')}</p>
        </div>
        <div className="cs-comic-panel">
          <svg viewBox="0 0 220 92" className="cs-mini-svg" aria-hidden="true">
            <rect x="18" y="18" width="184" height="24" rx="4" fill="var(--cs-emerald-soft)" stroke="var(--cs-emerald)" />
            <text x="110" y="34" textAnchor="middle" fill="var(--cs-emerald)" fontSize="9.5" fontWeight="700" className="cs-mono">{t('Chart: America/New_York')}</text>
            <rect x="18" y="50" width="184" height="24" rx="4" fill="var(--cs-crimson-soft)" stroke="var(--cs-crimson)" />
            <text x="110" y="66" textAnchor="middle" fill="var(--cs-crimson)" fontSize="9.5" fontWeight="700" className="cs-mono">{t('Indicator: Local UTC+5')}</text>
          </svg>
          <strong>{t('2. Indicator Timezone Mismatch')}</strong>
          <p>{t('Chart is set to New York, but the Killzone indicator still defaults to Exchange or Local UTC+5.')}</p>
        </div>
        <div className="cs-comic-panel">
          <svg viewBox="0 0 220 92" className="cs-mini-svg" aria-hidden="true">
            <rect x="18" y="22" width="84" height="44" rx="4" fill="var(--cs-panel)" stroke="var(--cs-crimson)" strokeDasharray="3 3" />
            <text x="60" y="48" textAnchor="middle" fill="var(--cs-muted)" fontSize="9">{t('RTH: Blank')}</text>
            <rect x="114" y="22" width="88" height="44" rx="4" fill="var(--cs-indigo-soft)" stroke="var(--cs-indigo)" />
            <text x="158" y="48" textAnchor="middle" fill="var(--cs-indigo)" fontSize="9" fontWeight="700">{t('ETH: London Sweep')}</text>
          </svg>
          <strong>{t('3. RTH vs. ETH Confusion')}</strong>
          <p>{t('Looking for a London sweep on an RTH-only futures chart where overnight candles are hidden.')}</p>
        </div>
      </div>
    </figure>
  );
};

export const ChartSetupCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [utcOffset, setUtcOffset] = useState(5);
  const [isEdt, setIsEdt] = useState(true);
  const rows = convertKillzonesToLocal(utcOffset, isEdt);

  return (
    <figure className="cs-card" data-cs-figure="calculator">
      <div className="cs-card-head">
        <div className="cs-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('NY Killzone to Local Clock Converter')}</span>
        </div>
      </div>
      {!staticOnly && (
        <div className="cs-calc-grid">
          <label className="cs-field">
            <span>{t('Your Local UTC Offset')}</span>
            <input type="number" min={-12} max={14} step="1" value={utcOffset} onChange={(e) => setUtcOffset(Number(e.target.value) || 0)} />
          </label>
          <label className="cs-field">
            <span>{t('US Clock Mode')}</span>
            <select value={isEdt ? 'edt' : 'est'} onChange={(e) => setIsEdt(e.target.value === 'edt')}>
              <option value="edt">{t('Summer EDT (UTC-4)')}</option>
              <option value="est">{t('Winter EST (UTC-5)')}</option>
            </select>
          </label>
        </div>
      )}
      <div className="cs-metrics-row">
        {rows.map((r) => (
          <div key={r.name} className="cs-metric">
            <div className="cs-metric-label">{t(r.name)} (<bdi dir="ltr">{r.nyRange} NY</bdi>)</div>
            <div className="cs-metric-val" style={{ fontSize: '0.96rem' }}><bdi dir="ltr">{r.localRange}</bdi> {t('Local')}</div>
          </div>
        ))}
      </div>
    </figure>
  );
};

export const ChartSetupChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const items = [
    'Set TradingView bottom-right clock explicitly to New York (America/New_York).',
    'Confirm all Killzone/Session indicators use America/New_York internally.',
    'Choose ETH (24h) or RTH (09:30–16:00) intentionally on futures charts.',
    'Mark 00:00 NY Midnight Open as the daily reference anchor.',
    'Check the economic calendar for 08:30 NY and 14:00 NY FOMC events.',
    'Keep the same primary data feed consistent across your journal.',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const pct = Math.round((checked.filter(Boolean).length / items.length) * 100);

  return (
    <figure className="cs-card" data-cs-figure="checklist">
      <div className="cs-card-head">
        <div className="cs-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate Chart Setup Checklist')}</span>
        </div>
        <span><bdi dir="ltr">{pct}%</bdi></span>
      </div>
      <div className="cs-checklist">
        {items.map((item, idx) => (
          <label key={item} className="cs-check-item">
            <input type="checkbox" disabled={staticOnly} checked={checked[idx]} onChange={() => setChecked((p) => p.map((v, i) => (i === idx ? !v : v)))} />
            <span>{t(item)}</span>
          </label>
        ))}
      </div>
      <div className="cs-meter-track"><div className="cs-meter-fill" style={{ width: `${pct}%` }} /></div>
    </figure>
  );
};
