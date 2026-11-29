import React, { useState } from 'react';
import { Activity, CheckSquare, Globe, Layers, PlayCircle, Sliders, Users } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { calculateFeedMetrics } from '../utils/feedDifferencesMath';

export const FeedDifferencesHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="fd-card" data-fd-figure="hero">
      <div className="fd-card-head">
        <div className="fd-card-title">
          <Globe size={16} aria-hidden="true" />
          <span>{t('Centralized Exchange CLOB vs. Decentralized OTC Broker Feeds')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 200" className="fd-svg" role="img" aria-label={t('Exchange futures vs OTC CFD architecture')}>
        <rect x="16" y="16" width="330" height="168" rx="10" fill="var(--rr-paper)" stroke="var(--fd-border)" />
        <text x="181" y="44" textAnchor="middle" fill="#2563eb" fontSize="13" fontWeight="700">{t('CME / ICE Futures (Centralized)')}</text>
        <text x="181" y="76" textAnchor="middle" fill="var(--fd-ink)" fontSize="11">{t('One shared order book & tape worldwide')}</text>
        <text x="181" y="102" textAnchor="middle" fill="var(--fd-muted)" fontSize="11">{t('Real traded contract volume')}</text>
        <text x="181" y="128" textAnchor="middle" fill="var(--fd-muted)" fontSize="11">{t('Quarterly expiry (H, M, U, Z)')}</text>

        <rect x="374" y="16" width="330" height="168" rx="10" fill="var(--rr-paper)" stroke="var(--fd-border)" />
        <text x="539" y="44" textAnchor="middle" fill="#ea580c" fontSize="13" fontWeight="700">{t('Spot FX & OTC CFDs (Dealer Feeds)')}</text>
        <text x="539" y="76" textAnchor="middle" fill="var(--fd-ink)" fontSize="11">{t('Each broker quotes its own LP + markup')}</text>
        <text x="539" y="102" textAnchor="middle" fill="var(--fd-muted)" fontSize="11">{t('Broker tick volume only')}</text>
        <text x="539" y="128" textAnchor="middle" fill="var(--fd-muted)" fontSize="11">{t('No expiry; overnight swap financing')}</text>
      </svg>
    </figure>
  );
};

export const FeedDifferencesBasisDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="fd-card" data-fd-figure="basis">
      <div className="fd-card-head">
        <div className="fd-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Futures Basis & Continuous 1! Rollover Offset')}</span>
        </div>
      </div>
      <svg viewBox="0 0 720 175" className="fd-svg" role="img" aria-label={t('Futures basis offset')}>
        <rect x="16" y="16" width="688" height="143" rx="10" fill="var(--rr-paper)" stroke="var(--fd-border)" />
        <line x1="60" y1="64" x2="660" y2="64" stroke="#2563eb" strokeWidth="3" />
        <text x="70" y="54" fill="#2563eb" fontSize="12" fontWeight="700">{t('NQ1! Futures Price (e.g., 21,120.00)')}</text>
        <line x1="60" y1="118" x2="660" y2="118" stroke="#ea580c" strokeWidth="3" />
        <text x="70" y="138" fill="#ea580c" fontSize="12" fontWeight="700">{t('NAS100 Cash CFD (e.g., 21,000.00)')}</text>
        <text x="480" y="96" fill="var(--fd-ink)" fontSize="12" fontWeight="700">{t('Basis = +120 pts (Cost of Carry)')}</text>
      </svg>
    </figure>
  );
};

export const FeedDifferencesWickDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="fd-card" data-fd-figure="wicks">
      <div className="fd-card-head">
        <div className="fd-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Bid-Only Chart vs. Ask Execution (Why Stops Trigger Differently)')}</span>
        </div>
      </div>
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
  const [step, setStep] = useState(0);
  const steps = [
    { label: '1. Calm London/NY Session', desc: 'Spread is tight (1–2 ticks); NQ1! tracks NAS100 closely minus the steady basis.' },
    { label: '2. 08:30 CPI Spread Spike', desc: 'OTC CFD spreads widen temporarily, triggering nearby short stops on Ask even if Bid candles never touch.' },
    { label: '3. Quarterly Contract Rollover', desc: 'Unadjusted continuous futures jump when front-month volume shifts from H to M contract.' },
  ];

  return (
    <figure className="fd-card" data-fd-figure="animated">
      <div className="fd-card-head">
        <div className="fd-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('Feed Divergence Scenarios')}</span>
        </div>
        {!staticOnly && (
          <div className="fd-btn-row">
            {steps.map((s, idx) => (
              <button key={s.label} type="button" className={`fd-btn ${step === idx ? 'is-active' : ''}`} onClick={() => setStep(idx)}>
                {t(`Event ${idx + 1}`)}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="fd-metric">
        <div className="fd-metric-label">{t(steps[step].label)}</div>
        <div className="fd-metric-val" style={{ fontSize: '0.9rem', fontWeight: 500 }}>{t(steps[step].desc)}</div>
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
          <strong>{t('1. Copying NQ1! Prices to NAS100')}</strong>
          <p>{t('Trader pastes an NQ1! FVG level directly onto a NAS100 CFD order without subtracting the 120-point basis.')}</p>
        </div>
        <div className="fd-comic-panel">
          <strong>{t('2. Broker Volume Illusion')}</strong>
          <p>{t('Using a CFD broker’s tick-volume indicator and assuming it represents global institutional order flow.')}</p>
        </div>
        <div className="fd-comic-panel">
          <strong>{t('3. Mismatched Daily Close')}</strong>
          <p>{t('Comparing a GMT+0 crypto/CFD Daily candle against a 17:00 NY Daily candle and wondering why the 4H FVG moved.')}</p>
        </div>
      </div>
    </figure>
  );
};

export const FeedDifferencesCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [fut, setFut] = useState(21120);
  const [cfd, setCfd] = useState(21000);
  const [spread, setSpread] = useState(2.5);
  const [stopDist, setStopDist] = useState(25);
  const m = calculateFeedMetrics(fut, cfd, spread, stopDist);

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
      <div className="fd-metrics-row">
        <div className="fd-metric"><div className="fd-metric-label">{t('Futures Basis Offset')}</div><div className="fd-metric-val">{m.basisOffset} pts</div></div>
        <div className="fd-metric"><div className="fd-metric-label">{t('CFD Bid / Ask')}</div><div className="fd-metric-val">{m.effectiveCfdBid} / {m.effectiveCfdAsk}</div></div>
        <div className="fd-metric"><div className="fd-metric-label">{t('Spread % of Stop')}</div><div className="fd-metric-val">{m.spreadPctOfStop}%</div></div>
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
        <span>{pct}%</span>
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
