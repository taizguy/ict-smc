import React, { useEffect, useId, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Calculator,
  GitCompare,
  Layers,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { computeHtfRangeMetrics, htfPresets } from '../utils/htfLiquidityMath';
import { HtfLiquidityScene } from './HtfLiquidityScene';

export type HtfLiquidityVisualKind =
  | 'hlm-comic-intro'
  | 'hlm-3d-atlas'
  | 'hlm-hierarchy-atlas'
  | 'hlm-irl-erl-cycle'
  | 'hlm-sequence-simulator'
  | 'hlm-target-calculator'
  | 'hlm-mistakes-comic';

const tierData = [
  {
    id: 'pmh',
    name: 'Tier 1: PMH / PML (Monthly)',
    weight: 100,
    color: '#A78BFA',
    stops1: 'Multi-month swing stops &',
    stops2: 'macro institutional rebalancing',
    invalidation1: 'Monthly or Weekly candle close',
    invalidation2: 'decisively beyond PMH/PML',
  },
  {
    id: 'pwh',
    name: 'Tier 2: PWH / PWL (Weekly)',
    weight: 85,
    color: '#38BDF8',
    stops1: 'Multi-day swing stops &',
    stops2: 'weekly expansion targets',
    invalidation1: '4H or Daily candle close',
    invalidation2: 'holding beyond swept PWH/PWL',
  },
  {
    id: 'pdh',
    name: 'Tier 3: PDH / PDL (Daily)',
    weight: 70,
    color: '#FBBF24',
    stops1: 'Intraday overnight stops &',
    stops2: 'London/NY breakout entries',
    invalidation1: '15M or 1H body close',
    invalidation2: 'holding beyond PDH/PDL',
  },
  {
    id: 'h4',
    name: 'Tier 4: 4H Swing High / Low',
    weight: 55,
    color: '#34D399',
    stops1: 'Dealing-range structural stops',
    stops2: '& IRL/ERL swing pivots',
    invalidation1: '1H candle close beyond the',
    invalidation2: '4H dealing-range extreme',
  },
  {
    id: 'eqh',
    name: 'Tier 5: EQH / EQL Clusters',
    weight: 40,
    color: '#FB7185',
    stops1: 'Tight equal-level retail stop',
    stops2: 'pools on 15M–4H charts',
    invalidation1: '15M body acceptance beyond',
    invalidation2: 'the swept EQH/EQL cluster',
  },
];

const simScenarios = {
  sweep: {
    label: 'PDL Sweep -> PWH',
    steps: [
      { title: '1. PDL Swept', note: 'Price sweeps PDL sell-stops at London/NY open.' },
      { title: '2. 5M MSS', note: 'Displacement candle breaks 5M swing high with FVG.' },
      { title: '3. Retest FVG', note: 'Price pulls back into Discount FVG launchpad.' },
      { title: '4. PWH Reached', note: 'Expansion delivers cleanly into Weekly BSL.' },
    ],
    pts: [
      [70, 118],
      [190, 174],
      [320, 102],
      [440, 134],
      [630, 48],
    ],
  },
  lrlr: {
    label: 'LRLR Clean Run',
    steps: [
      { title: '1. 4H FVG Tap', note: 'Price taps 4H Discount FVG after external sweep.' },
      { title: '2. Clean Steps', note: 'Internal highs form stepping stones toward PWH.' },
      { title: '3. Fast Delivery', note: 'No opposing HTF OBs block the corridor.' },
      { title: '4. ERL Tagged', note: 'PWH liquidity pool swept cleanly.' },
    ],
    pts: [
      [70, 160],
      [210, 126],
      [350, 138],
      [490, 84],
      [650, 46],
    ],
  },
  hrlr: {
    label: 'HRLR Chop Warning',
    steps: [
      { title: '1. Mid-Range Entry', note: 'Entering near 50% Equilibrium without HTF sweep.' },
      { title: '2. Opposing -OB', note: 'Price stalls at stacked 4H bearish Order Blocks.' },
      { title: '3. Deep Pullback', note: 'Erratic overlap sweeps both early longs & shorts.' },
      { title: '4. Sit Aside', note: 'Wait for clear HTF pool sweep before committing.' },
    ],
    pts: [
      [70, 146],
      [190, 96],
      [310, 142],
      [440, 88],
      [580, 134],
    ],
  },
};

export function HtfLiquidityVisual({
  kind,
  staticOnly = false,
}: {
  kind: HtfLiquidityVisualKind;
  staticOnly?: boolean;
}) {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [selectedTierId, setSelectedTierId] = useState<string>('pwh');
  const [dolDirection, setDolDirection] = useState<'bullish' | 'bearish'>('bullish');
  const [seqMode, setSeqMode] = useState<'sweep' | 'lrlr' | 'hrlr'>('sweep');
  const [seqStep, setSeqStep] = useState<number>(staticOnly ? 3 : 3);
  const [seqPlaying, setSeqPlaying] = useState<boolean>(false);
  const [presetId, setPresetId] = useState<string>(htfPresets[0].id);
  const [customHigh, setCustomHigh] = useState<number>(htfPresets[0].input.rangeHigh);
  const [customLow, setCustomLow] = useState<number>(htfPresets[0].input.rangeLow);
  const [customPrice, setCustomPrice] = useState<number>(htfPresets[0].input.currentPrice);
  const [customInvalidation, setCustomInvalidation] = useState<number>(htfPresets[0].input.invalidationPrice);

  useEffect(() => {
    if (staticOnly) {
      setSeqPlaying(false);
      setSeqStep(3);
    }
  }, [staticOnly]);

  useEffect(() => {
    if (!seqPlaying || staticOnly) return;
    const timer = window.setInterval(() => {
      setSeqStep((prev) => (prev + 1) % 4);
    }, 1500);
    return () => window.clearInterval(timer);
  }, [seqPlaying, staticOnly]);

  if (kind === 'hlm-3d-atlas') {
    return <HtfLiquidityScene staticOnly={staticOnly} />;
  }

  /* 1. Side-by-Side Unmapped 1M vs HTF Map (@sixlots_ Matte Charcoal) */
  if (kind === 'hlm-comic-intro') {
    return (
      <figure className="hlm-figure" data-hlm-figure="hlm-comic-intro">
        <div className="hlm-figure-head">
          <span className="hlm-head-title">
            <Layers size={16} aria-hidden="true" />
            <span>{t('Unmapped 1M Trader vs. HTF Liquidity Cartographer')}</span>
          </span>
          <span className="hlm-badge">{t('Route A Discipline')}</span>
        </div>
        <svg viewBox="0 0 760 245" className="hlm-svg" role="img" aria-label={t('Unmapped 1M Trader vs. HTF Liquidity Cartographer')}>
          <rect x="6" y="6" width="748" height="233" rx="14" fill="#1E1E1E" stroke="#333333" strokeWidth="1.2" />

          <rect x="20" y="20" width="350" height="205" rx="10" fill="#252525" stroke="#FB7185" strokeWidth="1.3" />
          <rect x="34" y="32" width="194" height="20" rx="5" fill="#4C1D24" stroke="#FB7185" />
          <text x="131" y="45.5" fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#FECDD3">
            {t('NO HTF MAP · 1M TUNNEL VISION')}
          </text>
          <line x1="34" y1="138" x2="354" y2="138" stroke="#FB7185" strokeWidth="1.6" strokeDasharray="5 4" />
          <text x="350" y="130" fontSize="9" fontWeight="800" textAnchor="end" fill="#FDA4AF">
            {t('Unmapped PDL (SSL Pool)')}
          </text>
          <polyline points="48,98 112,134 176,122 232,174 310,104" fill="none" stroke="#FB7185" strokeWidth="2.6" />
          <circle cx="232" cy="174" r="5" fill="#FB7185" />
          <text x="34" y="208" fontSize="9.8" fontWeight="700" fill="#FECDD3">
            {t('Buys 1m "support" right above PDL -> Swept.')}
          </text>

          <rect x="390" y="20" width="350" height="205" rx="10" fill="#252525" stroke="#22D3EE" strokeWidth="1.3" />
          <rect x="404" y="32" width="198" height="20" rx="5" fill="#164E63" stroke="#22D3EE" />
          <text x="503" y="45.5" fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#A5F3FC">
            {t('HTF MAP · PWH & PDL ANCHORED')}
          </text>
          <line x1="404" y1="86" x2="724" y2="86" stroke="#A78BFA" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x="720" y="78" fontSize="9" fontWeight="800" textAnchor="end" fill="#DDD6FE">
            {t('PWH Target (BSL)')}
          </text>
          <line x1="404" y1="158" x2="724" y2="158" stroke="#FBBF24" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x="720" y="172" fontSize="9" fontWeight="800" textAnchor="end" fill="#FDE68A">
            {t('PDL Swept (SSL)')}
          </text>
          <polyline points="418,126 492,172 566,124 686,88" fill="none" stroke="#34D399" strokeWidth="2.6" />
          <circle cx="492" cy="172" r="5" fill="#FBBF24" />
          <circle cx="686" cy="88" r="5" fill="#34D399" />
          <text x="404" y="208" fontSize="9.8" fontWeight="700" fill="#A5F3FC">
            {t('Waits for PDL sweep + 5m MSS -> Targets PWH.')}
          </text>
        </svg>
      </figure>
    );
  }

  /* 2. HTF Hierarchy Atlas (Interactive Tier Inspector) */
  if (kind === 'hlm-hierarchy-atlas') {
    const activeTier = tierData.find((item) => item.id === selectedTierId) || tierData[1];
    return (
      <figure className="hlm-figure" data-hlm-figure="hlm-hierarchy-atlas">
        <div className="hlm-figure-head">
          <span className="hlm-head-title">
            <Layers size={16} aria-hidden="true" />
            <span>{t('5-Tier HTF Liquidity Hierarchy Atlas')}</span>
          </span>
          <span className="hlm-badge">{t(activeTier.name)}</span>
        </div>
        <div className="hlm-controls-row">
          {tierData.map((tier) => (
            <button
              key={tier.id}
              type="button"
              className={`hlm-btn ${tier.id === activeTier.id ? 'is-active' : ''}`}
              onClick={() => setSelectedTierId(tier.id)}
            >
              {tier.id.toUpperCase()}
            </button>
          ))}
        </div>
        <svg viewBox="0 0 760 225" className="hlm-svg" role="img" aria-label={t('5-Tier HTF Liquidity Hierarchy Atlas')}>
          <rect x="6" y="6" width="748" height="213" rx="14" fill="#1E1E1E" stroke="#333333" strokeWidth="1.2" />
          {tierData.map((tier, idx) => {
            const y = 24 + idx * 36;
            const isSel = tier.id === activeTier.id;
            return (
              <g key={tier.id}>
                <rect x="24" y={y} width="410" height="28" rx="6" fill={isSel ? '#2A2A2A' : '#252525'} stroke={isSel ? tier.color : '#383838'} strokeWidth={isSel ? '1.6' : '1'} />
                <rect x="30" y={y + 6} width={tier.weight * 2.1} height="16" rx="4" fill={tier.color} fillOpacity="0.25" />
                <text x="38" y={y + 18} fontSize="10" fontWeight="800" fill={isSel ? tier.color : '#E4E4E7'}>
                  {t(tier.name)}
                </text>
              </g>
            );
          })}
          <rect x="450" y="24" width="286" height="172" rx="10" fill="#252525" stroke={activeTier.color} strokeWidth="1.4" />
          <text x="466" y="50" fontSize="11" fontWeight="800" fill={activeTier.color}>
            {t(activeTier.name)}
          </text>
          <text x="466" y="78" fontSize="9.5" fontWeight="800" fill="#94A3B8">
            {t('RESTING PARTICIPANTS')}
          </text>
          <text x="466" y="96" fontSize="9.8" fontWeight="600" fill="#F8FAFC">
            {t(activeTier.stops1)}
          </text>
          <text x="466" y="112" fontSize="9.8" fontWeight="600" fill="#F8FAFC">
            {t(activeTier.stops2)}
          </text>
          <text x="466" y="140" fontSize="9.5" fontWeight="800" fill="#94A3B8">
            {t('INVALIDATION RULE')}
          </text>
          <text x="466" y="158" fontSize="9.5" fontWeight="600" fill="#CBD5E1">
            {t(activeTier.invalidation1)}
          </text>
          <text x="466" y="174" fontSize="9.5" fontWeight="600" fill="#CBD5E1">
            {t(activeTier.invalidation2)}
          </text>
        </svg>
      </figure>
    );
  }

  /* 3. HTF IRL <-> ERL Cycle */
  if (kind === 'hlm-irl-erl-cycle') {
    const isBull = dolDirection === 'bullish';
    return (
      <figure className="hlm-figure" data-hlm-figure="hlm-irl-erl-cycle">
        <div className="hlm-figure-head">
          <span className="hlm-head-title">
            <GitCompare size={16} aria-hidden="true" />
            <span>{t('HTF IRL <-> ERL Delivery Cycle')}</span>
          </span>
        </div>
        <div className="hlm-controls-row">
          <button type="button" className={`hlm-btn ${isBull ? 'is-active' : ''}`} onClick={() => setDolDirection('bullish')}>
            {t('Bullish Cycle (PDL -> FVG -> PWH)')}
          </button>
          <button type="button" className={`hlm-btn ${!isBull ? 'is-active' : ''}`} onClick={() => setDolDirection('bearish')}>
            {t('Bearish Cycle (PWH -> FVG -> PDL)')}
          </button>
        </div>
        <svg viewBox="0 0 760 210" className="hlm-svg" role="img" aria-label={t('HTF IRL <-> ERL Delivery Cycle')}>
          <rect x="6" y="6" width="748" height="198" rx="14" fill="#1E1E1E" stroke="#333333" strokeWidth="1.2" />
          <line x1="36" y1="54" x2="724" y2="54" stroke="#A78BFA" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x="44" y="44" fontSize="10" fontWeight="800" fill="#DDD6FE">
            {isBull ? t('PWH · External Target (ERL)') : t('PWH · Swept Origin (ERL)')}
          </text>
          <rect x="460" y="96" width="224" height="26" rx="4" fill="#8A76B8" fillOpacity="0.25" stroke="#A78BFA" />
          <text x="572" y="113" fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#EDE9FE">
            {t('4H / Daily FVG (IRL Launchpad)')}
          </text>
          <line x1="36" y1="164" x2="724" y2="164" stroke="#22D3EE" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x="44" y="180" fontSize="10" fontWeight="800" fill="#67E8F9">
            {isBull ? t('PDL · Swept Origin (ERL)') : t('PDL · External Target (ERL)')}
          </text>
          <polyline
            points={isBull ? '64,128 164,174 298,108 388,120 660,54' : '64,86 164,44 298,112 388,96 660,164'}
            fill="none"
            stroke={isBull ? '#34D399' : '#FB7185'}
            strokeWidth="3"
          />
        </svg>
      </figure>
    );
  }

  /* 4. Sequence Simulator */
  if (kind === 'hlm-sequence-simulator') {
    const active = simScenarios[seqMode];
    const vis = Math.min(active.pts.length, seqStep + 2);
    const poly = active.pts.slice(0, vis).map((p) => `${p[0]},${p[1]}`).join(' ');
    const cur = active.steps[seqStep] || active.steps[0];
    return (
      <figure className="hlm-figure" data-hlm-figure="hlm-sequence-simulator">
        <div className="hlm-figure-head">
          <span className="hlm-head-title">
            <Activity size={16} aria-hidden="true" />
            <span>{t('HTF-to-LTF Liquidity Delivery Simulator')}</span>
          </span>
          <span className="hlm-badge">{`Step ${seqStep + 1} / 4`}</span>
        </div>
        <div className="hlm-controls-row">
          {(Object.keys(simScenarios) as Array<'sweep' | 'lrlr' | 'hrlr'>).map((m) => (
            <button key={m} type="button" className={`hlm-btn ${seqMode === m ? 'is-active' : ''}`} onClick={() => setSeqMode(m)}>
              {t(simScenarios[m].label)}
            </button>
          ))}
          {!staticOnly && (
            <>
              <button type="button" className="hlm-btn is-primary" onClick={() => setSeqPlaying((p) => !p)}>
                {seqPlaying ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
                <span>{seqPlaying ? t('Pause') : t('Play')}</span>
              </button>
              <button type="button" className="hlm-btn" onClick={() => { setSeqPlaying(false); setSeqStep(0); }}>
                <RotateCcw size={14} aria-hidden="true" />
                <span>{t('Reset')}</span>
              </button>
            </>
          )}
        </div>
        <svg viewBox="0 0 760 210" className="hlm-svg" role="img" aria-label={t('HTF-to-LTF Liquidity Delivery Simulator')}>
          <rect x="6" y="6" width="748" height="198" rx="14" fill="#1E1E1E" stroke="#333333" strokeWidth="1.2" />
          <line x1="36" y1="52" x2="724" y2="52" stroke="#A78BFA" strokeWidth="1.4" strokeDasharray="5 4" />
          <line x1="36" y1="168" x2="724" y2="168" stroke="#22D3EE" strokeWidth="1.4" strokeDasharray="5 4" />
          <polyline points={poly} fill="none" stroke={seqMode === 'hrlr' ? '#FBBF24' : '#34D399'} strokeWidth="3" />
          {active.pts.slice(0, vis).map((pt, idx) => (
            <circle key={idx} cx={pt[0]} cy={pt[1]} r={idx === vis - 1 ? 6 : 4} fill={idx === vis - 1 ? '#FFFFFF' : '#22D3EE'} />
          ))}
        </svg>
        <figcaption className="hlm-caption">
          <strong>{t(cur.title)}:</strong> {t(cur.note)}
        </figcaption>
      </figure>
    );
  }

  /* 5. Calculator (Preserved) */
  if (kind === 'hlm-target-calculator') {
    const preset = htfPresets.find((p) => p.id === presetId) || htfPresets[0];
    const metrics = computeHtfRangeMetrics({
      rangeHigh: customHigh,
      rangeLow: customLow,
      currentPrice: customPrice,
      invalidationPrice: customInvalidation,
      tickSize: preset.input.tickSize,
      tickValue: preset.input.tickValue,
      targetPrice: preset.input.targetPrice,
    });
    return (
      <figure className="hlm-figure" data-hlm-figure="hlm-target-calculator">
        <div className="hlm-figure-head">
          <span className="hlm-head-title">
            <Calculator size={16} aria-hidden="true" />
            <span>{t('HTF Dealing Range & External DOL Calculator')}</span>
          </span>
          <span className="hlm-badge">{`${metrics.rewardToRisk.toFixed(2)}R`}</span>
        </div>
        <div className="hlm-controls-row">
          {htfPresets.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`hlm-btn ${item.id === presetId ? 'is-active' : ''}`}
              onClick={() => {
                setPresetId(item.id);
                setCustomHigh(item.input.rangeHigh);
                setCustomLow(item.input.rangeLow);
                setCustomPrice(item.input.currentPrice);
                setCustomInvalidation(item.input.invalidationPrice);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="hlm-calc-grid">
          <label className="hlm-calc-field">
            <span>HTF High (BSL)</span>
            <input type="number" step="0.25" value={customHigh} onChange={(e) => setCustomHigh(Number(e.target.value) || 0)} />
          </label>
          <label className="hlm-calc-field">
            <span>HTF Low (SSL)</span>
            <input type="number" step="0.25" value={customLow} onChange={(e) => setCustomLow(Number(e.target.value) || 0)} />
          </label>
          <label className="hlm-calc-field">
            <span>Current / Entry Price</span>
            <input type="number" step="0.25" value={customPrice} onChange={(e) => setCustomPrice(Number(e.target.value) || 0)} />
          </label>
          <label className="hlm-calc-field">
            <span>Close Invalidation</span>
            <input type="number" step="0.25" value={customInvalidation} onChange={(e) => setCustomInvalidation(Number(e.target.value) || 0)} />
          </label>
        </div>
        <div className="hlm-stat-grid">
          <div className="hlm-stat"><small>Zone Position</small><strong>{metrics.zone} ({metrics.pctInRange.toFixed(1)}%)</strong></div>
          <div className="hlm-stat"><small>50% Equilibrium</small><strong>{metrics.equilibrium.toFixed(2)}</strong></div>
          <div className="hlm-stat"><small>Primary DOL Target</small><strong>{preset.input.targetPrice.toFixed(2)}</strong></div>
          <div className="hlm-stat"><small>Reward / Risk</small><strong>{metrics.rewardToRisk.toFixed(2)}R</strong></div>
        </div>
      </figure>
    );
  }

  /* 6. 3 HTF Mapping Traps + Hatched Warning */
  const traps = [
    { title: '1. Ignoring Weekly / Daily', trap: 'Trading 1m swings blind to PWH/PDL.', fix: 'Map PMH, PWH, and PDH before 15m/1m.' },
    { title: '2. Mid-Range Entries', trap: 'Entering at 50% Equilibrium chop.', fix: 'Wait for sweep of range edge or FVG.' },
    { title: '3. Mixing Route A & B', trap: 'Taking LTF clock entries vs. HTF draw.', fix: 'Align LTF triggers with HTF Direction.' },
  ];
  return (
    <figure className="hlm-figure" data-hlm-figure="hlm-mistakes-comic">
      <div className="hlm-figure-head">
        <span className="hlm-head-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('3 HTF Mapping Traps & When NOT to Trade')}</span>
        </span>
      </div>
      <svg viewBox="0 0 760 235" className="hlm-svg" role="img" aria-label={t('3 HTF Mapping Traps & When NOT to Trade')}>
        <defs>
          <pattern id={`hlm-hatch-${uid}`} width="10" height="10" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="10" stroke="#FB7185" strokeWidth="1.8" strokeOpacity="0.2" />
          </pattern>
        </defs>
        <rect x="6" y="6" width="748" height="223" rx="14" fill="#1E1E1E" stroke="#333333" strokeWidth="1.2" />
        {traps.map((item, idx) => {
          const x = 20 + idx * 244;
          return (
            <g key={item.title}>
              <rect x={x} y="20" width="232" height="148" rx="8" fill="#252525" stroke="#383838" />
              <text x={x + 12} y="42" fontSize="10.5" fontWeight="800" fill="#F8FAFC">{t(item.title)}</text>
              <rect x={x + 12} y="54" width="208" height="44" rx="5" fill="#3B1820" stroke="#FB7185" />
              <text x={x + 20} y="70" fontSize="9" fontWeight="800" fill="#FDA4AF">{t('✗ TRAP')}</text>
              <text x={x + 20} y="86" fontSize="9" fontWeight="600" fill="#FECDD3">{t(item.trap)}</text>
              <rect x={x + 12} y="106" width="208" height="48" rx="5" fill="#132A24" stroke="#34D399" />
              <text x={x + 20} y="122" fontSize="9" fontWeight="800" fill="#6EE7B7">{t('✓ FIX')}</text>
              <text x={x + 20} y="138" fontSize="9" fontWeight="600" fill="#D1FAE5">{t(item.fix)}</text>
            </g>
          );
        })}
        <rect x="20" y="180" width="720" height="34" rx="6" fill={`url(#hlm-hatch-${uid})`} stroke="#FB7185" strokeWidth="1.2" />
        <text x="380" y="201" fontSize="10" fontWeight="800" textAnchor="middle" fill="#FECDD3">
          {t('WHEN NOT TO TRADE: Skip LTF setups that fight an active Daily/Weekly expansion leg.')}
        </text>
      </svg>
    </figure>
  );
}
