import React, { useState } from 'react';
import { CheckSquare, Clock, Compass, Layers, PlayCircle, Sliders, Users } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { convertKillzonesToLocal } from '../utils/chartSetupMath';

export const ChartSetupHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="cs-card" data-cs-figure="hero">
      <div className="cs-card-head">
        <div className="cs-card-title">
          <Clock size={16} aria-hidden="true" />
          <span>{t('24-Hour New York Killzone Map (America/New_York)')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 175" className="cs-svg" role="img" aria-label={t('24 hour New York killzone map')}>
        <rect x="16" y="16" width="688" height="143" rx="10" fill="var(--rr-paper)" stroke="var(--cs-border)" />
        <rect x="40" y="54" width="120" height="54" rx="6" fill="#64748b25" stroke="#64748b" />
        <text x="100" y="78" textAnchor="middle" fill="var(--cs-ink)" fontSize="11" fontWeight="700">{t('Asian')}</text>
        <text x="100" y="96" textAnchor="middle" fill="var(--cs-muted)" fontSize="10">20:00–00:00</text>

        <rect x="176" y="54" width="110" height="54" rx="6" fill="#4f46e525" stroke="#4f46e5" />
        <text x="231" y="78" textAnchor="middle" fill="#4f46e5" fontSize="11" fontWeight="700">{t('London')}</text>
        <text x="231" y="96" textAnchor="middle" fill="var(--cs-muted)" fontSize="10">02:00–05:00</text>

        <rect x="302" y="54" width="136" height="54" rx="6" fill="#ca8a0425" stroke="#ca8a04" />
        <text x="370" y="78" textAnchor="middle" fill="#a16207" fontSize="11" fontWeight="700">{t('NY AM')}</text>
        <text x="370" y="96" textAnchor="middle" fill="var(--cs-muted)" fontSize="10">07:00–10:00 (11)</text>

        <rect x="454" y="54" width="104" height="54" rx="6" fill="#0d948825" stroke="#0d9488" />
        <text x="506" y="78" textAnchor="middle" fill="#0d9488" fontSize="11" fontWeight="700">{t('LDN Close')}</text>
        <text x="506" y="96" textAnchor="middle" fill="var(--cs-muted)" fontSize="10">10:00–12:00</text>

        <rect x="574" y="54" width="110" height="54" rx="6" fill="#05966925" stroke="#059669" />
        <text x="629" y="78" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="700">{t('NY PM')}</text>
        <text x="629" y="96" textAnchor="middle" fill="var(--cs-muted)" fontSize="10">13:30–16:00</text>

        <text x="360" y="138" textAnchor="middle" fill="var(--cs-muted)" fontSize="11">{t('Key Price Anchors: 00:00 Midnight Open · 08:30 Macro/News · 09:30 Equities Open')}</text>
      </svg>
    </figure>
  );
};

export const ChartSetupEthRthDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="cs-card" data-cs-figure="eth">
      <div className="cs-card-head">
        <div className="cs-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Futures Session Mode: ETH (24h Globex) vs. RTH (09:30–16:00)')}</span>
        </div>
      </div>
      <div className="cs-metrics-row">
        <div className="cs-metric"><div className="cs-metric-label">{t('ETH (Extended Hours)')}</div><div className="cs-metric-val" style={{ fontSize: '0.9rem' }}>{t('Shows Asian & London overnight sweeps')}</div></div>
        <div className="cs-metric"><div className="cs-metric-label">{t('RTH (Regular Hours)')}</div><div className="cs-metric-val" style={{ fontSize: '0.9rem' }}>{t('Shows 09:30–16:00 NY cash gap')}</div></div>
        <div className="cs-metric"><div className="cs-metric-label">{t('Timezone Anchor')}</div><div className="cs-metric-val" style={{ fontSize: '0.9rem', color: 'var(--cs-gold)' }}>America/New_York</div></div>
      </div>
    </figure>
  );
};

export const ChartSetupDstDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="cs-card" data-cs-figure="dst">
      <div className="cs-card-head">
        <div className="cs-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Daylight Saving Time: EST (UTC-5) vs. EDT (UTC-4)')}</span>
        </div>
      </div>
      <div className="cs-metrics-row">
        <div className="cs-metric"><div className="cs-metric-label">{t('Winter (EST = UTC-5)')}</div><div className="cs-metric-val" style={{ fontSize: '0.92rem' }}>09:30 NY = 14:30 UTC</div></div>
        <div className="cs-metric"><div className="cs-metric-label">{t('Summer (EDT = UTC-4)')}</div><div className="cs-metric-val" style={{ fontSize: '0.92rem' }}>09:30 NY = 13:30 UTC</div></div>
        <div className="cs-metric"><div className="cs-metric-label">{t('Best Practice')}</div><div className="cs-metric-val" style={{ fontSize: '0.92rem', color: 'var(--cs-emerald)' }}>{t('Auto via America/New_York')}</div></div>
      </div>
    </figure>
  );
};

export const ChartSetupAnimatedSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const steps = [
    { label: '00:00 NY — Midnight Open', desc: 'Daily opening price anchor marks the divide between premium and discount intraday swings.' },
    { label: '02:00–05:00 NY — London Killzone', desc: 'Often sweeps the 20:00–00:00 Asian range extreme before setting the London directional swing.' },
    { label: '08:30 & 09:30 NY — NY AM Open', desc: 'Major US macro releases (08:30) and NYSE equities open (09:30) drive peak intraday liquidity.' },
    { label: '13:30–16:00 NY — NY PM Session', desc: 'Afternoon index continuation or reversal toward the 16:00 cash settlement.' },
  ];

  return (
    <figure className="cs-card" data-cs-figure="animated">
      <div className="cs-card-head">
        <div className="cs-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('24-Hour New York Institutional Timeline')}</span>
        </div>
        {!staticOnly && (
          <div className="cs-btn-row">
            {steps.map((s, idx) => (
              <button key={s.label} type="button" className={`cs-btn ${step === idx ? 'is-active' : ''}`} onClick={() => setStep(idx)}>
                {t(`Window ${idx + 1}`)}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="cs-metric">
        <div className="cs-metric-label">{t(steps[step].label)}</div>
        <div className="cs-metric-val" style={{ fontSize: '0.9rem', fontWeight: 500 }}>{t(steps[step].desc)}</div>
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
          <strong>{t('1. Fixed UTC-4 in Winter')}</strong>
          <p>{t('Trader leaves chart on UTC-4 in November; every Killzone box sits 1 hour late and misses the 09:30 open.')}</p>
        </div>
        <div className="cs-comic-panel">
          <strong>{t('2. Indicator Timezone Mismatch')}</strong>
          <p>{t('Chart is set to New York, but the Killzone indicator still defaults to Exchange or Local UTC+5.')}</p>
        </div>
        <div className="cs-comic-panel">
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
            <div className="cs-metric-label">{t(r.name)} ({r.nyRange} NY)</div>
            <div className="cs-metric-val" style={{ fontSize: '0.96rem' }}>{r.localRange} {t('Local')}</div>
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
        <span>{pct}%</span>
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
