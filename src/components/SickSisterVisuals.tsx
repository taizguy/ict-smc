import React, { useMemo, useState } from 'react';
import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { computeSickSisterRisk } from '../utils/sickSisterMath';
import { SickSisterScene } from './SickSisterScene';

interface SickSisterVisualProps {
  visualId: string;
  staticOnly?: boolean;
  checklistItems?: { id: string; label: string; detail: string }[];
}

/* 1. Stick-Figure Comic: Three Runners on the Same Track */
const TrioRacerComic: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ss71-figure" data-sick-sister-figure="trio-racer-comic">
      <div className="ss71-figure-head">
        <span className="ss71-figure-title">
          {t('Analogy Comic: Three Runners on the Same Consolidation Track')}
        </span>
        <span className="ss71-figure-meta">{t('YM Leader · ES Mid-Tier · NQ Sick Sister')}</span>
      </div>
      <svg
        className="ss71-svg"
        viewBox="0 0 720 260"
        role="img"
        aria-label={t('Stick figure comic comparing YM, ES, and lagging NQ runners on a track')}
      >
        <rect x={0} y={0} width={720} height={260} fill="var(--ss71-stage-bg)" />

        {/* Track lanes */}
        {[82, 148, 214].map((y, idx) => (
          <line
            key={y}
            x1={28}
            y1={y}
            x2={692}
            y2={y}
            stroke={idx === 2 ? 'var(--ss71-coral-border)' : 'var(--ss71-grid-line)'}
            strokeWidth={2}
          />
        ))}

        {/* Hurdle 1 & Hurdle 2 finish flags */}
        <line x1={390} y1={32} x2={390} y2={228} stroke="var(--ss71-amber)" strokeWidth={2} strokeDasharray="6 4" />
        <text x={390} y={24} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--ss71-amber)">
          {t('Hurdle 1 (Swing High A)')}
        </text>
        <line x1={575} y1={32} x2={575} y2={228} stroke="var(--ss71-indigo)" strokeWidth={2} strokeDasharray="6 4" />
        <text x={575} y={24} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--ss71-indigo)">
          {t('Hurdle 2 (Swing High B)')}
        </text>

        {/* Lane labels */}
        <text x={34} y={64} fontSize={12} fontWeight={700} fill="var(--ss71-indigo)">{t('YM (Dow)')}</text>
        <text x={34} y={130} fontSize={12} fontWeight={700} fill="var(--ss71-teal)">{t('ES (S&P 500)')}</text>
        <text x={34} y={196} fontSize={12} fontWeight={700} fill="var(--ss71-coral)">{t('NQ (Sick Sister)')}</text>

        {/* Runner 1: YM past Hurdle 2 */}
        <g transform="translate(618, 44)" className="ss71-anim-float">
          <circle cx={0} cy={8} r={7} fill="none" stroke="var(--ss71-indigo)" strokeWidth={2.4} />
          <line x1={0} y1={15} x2={-2} y2={28} stroke="var(--ss71-indigo)" strokeWidth={2.4} />
          <line x1={-2} y1={28} x2={8} y2={38} stroke="var(--ss71-indigo)" strokeWidth={2.4} />
          <line x1={-2} y1={28} x2={-10} y2={37} stroke="var(--ss71-indigo)" strokeWidth={2.4} />
          <line x1={-1} y1={19} x2={10} y2={15} stroke="var(--ss71-indigo)" strokeWidth={2.2} />
          <line x1={-1} y1={19} x2={-11} y2={23} stroke="var(--ss71-indigo)" strokeWidth={2.2} />
        </g>
        <rect x={442} y={40} width={156} height={24} rx={6} fill="var(--ss71-indigo-soft)" stroke="var(--ss71-indigo-border)" />
        <text x={520} y={56} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="var(--ss71-indigo)">
          {t('Cleared both highs (2/2)')}
        </text>

        {/* Runner 2: ES past Hurdle 1 */}
        <g transform="translate(465, 110)">
          <circle cx={0} cy={8} r={7} fill="none" stroke="var(--ss71-teal)" strokeWidth={2.4} />
          <line x1={0} y1={15} x2={-2} y2={28} stroke="var(--ss71-teal)" strokeWidth={2.4} />
          <line x1={-2} y1={28} x2={8} y2={38} stroke="var(--ss71-teal)" strokeWidth={2.4} />
          <line x1={-2} y1={28} x2={-9} y2={37} stroke="var(--ss71-teal)" strokeWidth={2.4} />
          <line x1={-1} y1={19} x2={9} y2={16} stroke="var(--ss71-teal)" strokeWidth={2.2} />
          <line x1={-1} y1={19} x2={-10} y2={23} stroke="var(--ss71-teal)" strokeWidth={2.2} />
        </g>
        <rect x={252} y={106} width={186} height={24} rx={6} fill="var(--ss71-teal-soft)" stroke="var(--ss71-teal-border)" />
        <text x={345} y={122} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="var(--ss71-teal)">
          {t('Cleared 1st high, holds bid (1/2)')}
        </text>

        {/* Runner 3: NQ crouching in discount box */}
        <rect x={165} y={172} width={115} height={42} rx={6} fill="var(--ss71-coral-soft)" stroke="var(--ss71-coral-border)" />
        <text x={222} y={187} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--ss71-coral)">
          {t('Discount OB + FVG')}
        </text>
        <g transform="translate(220, 186)">
          <circle cx={0} cy={6} r={6} fill="none" stroke="var(--ss71-coral)" strokeWidth={2.4} />
          <line x1={0} y1={12} x2={-5} y2={21} stroke="var(--ss71-coral)" strokeWidth={2.4} />
          <line x1={-5} y1={21} x2={7} y2={26} stroke="var(--ss71-coral)" strokeWidth={2.4} />
          <line x1={-5} y1={21} x2={-12} y2={27} stroke="var(--ss71-coral)" strokeWidth={2.4} />
        </g>
        <path
          d="M 284 195 L 382 195"
          fill="none"
          stroke="var(--ss71-teal)"
          strokeWidth={2.5}
          className="ss71-anim-dash"
        />
        <polygon points="386,195 377,190 377,200" fill="var(--ss71-teal)" />
        <text x={495} y={200} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="var(--ss71-ink)">
          {t('Room to catch up to Hurdle 1 if discount holds')}
        </text>
      </svg>
      <figcaption>
        {t(
          'Visual analogy: On a sideways consolidation day, the lagging runner (NQ) is not forced to quit the race. Once it steps back into a discount zone while YM and ES stay ahead, it has measurable open track toward Hurdle 1.',
        )}
      </figcaption>
    </figure>
  );
};

/* 2. Colour-Block Atlas: 8 May 2023 Scoreboard (YM 2/2, ES 1/2, NQ 0/2) */
const May2023Scoreboard: React.FC = () => {
  const { t } = useTranslation();
  const panels = [
    {
      sym: 'YM · Dow',
      status: '2 / 2 Highs Cleared',
      tone: 'var(--ss71-indigo)',
      soft: 'var(--ss71-indigo-soft)',
      path: 'M 18 140 L 50 112 L 76 122 L 116 74 L 146 84 L 182 40',
      note: 'Leader clears H1 & H2',
    },
    {
      sym: 'ES · S&P 500',
      status: '1 / 2 Highs Cleared',
      tone: 'var(--ss71-teal)',
      soft: 'var(--ss71-teal-soft)',
      path: 'M 18 140 L 50 118 L 76 128 L 116 82 L 146 94 L 182 72',
      note: 'Mid-tier clears H1 only',
    },
    {
      sym: 'NQ · Nasdaq (Sick Sister)',
      status: '0 / 2 Highs Cleared',
      tone: 'var(--ss71-coral)',
      soft: 'var(--ss71-coral-soft)',
      path: 'M 18 140 L 50 124 L 76 134 L 116 104 L 148 148 L 182 96',
      note: 'Pulls into discount -> H1',
    },
  ];

  return (
    <figure className="ss71-figure" data-sick-sister-figure="may-2023-scoreboard">
      <div className="ss71-figure-head">
        <span className="ss71-figure-title">
          {t('Colour-Block Atlas · 8 May 2023 Relative-Strength Scoreboard')}
        </span>
        <span className="ss71-figure-meta">{t('Aligned 09:30–10:45 NY Timestamps')}</span>
      </div>
      <svg
        className="ss71-svg"
        viewBox="0 0 720 235"
        role="img"
        aria-label={t('Three side-by-side panels comparing YM, ES, and NQ highs cleared')}
      >
        <rect x={0} y={0} width={720} height={235} fill="var(--ss71-stage-bg)" />
        {panels.map((p, idx) => {
          const ox = 20 + idx * 232;
          return (
            <g key={p.sym} transform={`translate(${ox}, 16)`}>
              <rect
                x={0}
                y={0}
                width={216}
                height={202}
                rx={10}
                fill="var(--ss71-surface)"
                stroke="var(--ss71-border)"
              />
              <rect x={0} y={0} width={216} height={36} rx={10} fill={p.soft} />
              <text x={12} y={16} fontSize={11.5} fontWeight={700} fill={p.tone}>{t(p.sym)}</text>
              <text x={12} y={30} fontSize={10} fontWeight={600} fill="var(--ss71-muted)">{t(p.status)}</text>

              {/* High 2 and High 1 reference rails */}
              <line x1={12} y1={58} x2={204} y2={58} stroke="var(--ss71-indigo)" strokeWidth={1.2} strokeDasharray="4 3" />
              <text x={202} y={54} textAnchor="end" fontSize={9.5} fill="var(--ss71-indigo)">H2</text>

              <line x1={12} y1={94} x2={204} y2={94} stroke="var(--ss71-amber)" strokeWidth={1.2} strokeDasharray="4 3" />
              <text x={202} y={90} textAnchor="end" fontSize={9.5} fill="var(--ss71-amber)">H1</text>

              {/* Discount box on NQ */}
              {idx === 2 && (
                <rect x={118} y={136} width={64} height={22} rx={4} fill="var(--ss71-teal-soft)" stroke="var(--ss71-teal-border)" />
              )}

              <path d={p.path} fill="none" stroke={p.tone} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
              <text x={108} y={190} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="var(--ss71-ink)">
                {t(p.note)}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption>
        {t(
          'Schematic study modeled on the sourced 8 May 2023 consolidation structure: Dow takes both highs, ES takes one, and Nasdaq taps a discount OB/FVG before seeking nearer buy-side reference H1.',
        )}
      </figcaption>
    </figure>
  );
};

/* 4. Interactive Toggle Atlas: Sick Sister vs Traditional SMT Divergence */
const SickSisterVsSmtAtlas: React.FC = () => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<'sick-sister' | 'smt'>('sick-sister');

  return (
    <figure className="ss71-figure" data-sick-sister-figure="sick-sister-vs-smt-atlas">
      <div className="ss71-figure-head">
        <span className="ss71-figure-title">
          {t('Interactive Regime Comparator: Sick Sister Catch-Up vs. Reversal SMT')}
        </span>
        <span className="ss71-figure-meta">{t('Same Visual Crack · Different Regime Hypothesis')}</span>
      </div>

      <div className="ss71-controls" role="group" aria-label={t('Toggle regime mode')}>
        <button
          type="button"
          className={`ss71-btn ${mode === 'sick-sister' ? 'is-active' : ''}`}
          aria-pressed={mode === 'sick-sister'}
          onClick={() => setMode('sick-sister')}
        >
          {t('Consolidation · Sick Sister Catch-Up')}
        </button>
        <button
          type="button"
          className={`ss71-btn is-teal ${mode === 'smt' ? 'is-active' : ''}`}
          aria-pressed={mode === 'smt'}
          onClick={() => setMode('smt')}
        >
          {t('HTF Trend Extreme · Reversal SMT')}
        </button>
      </div>

      <svg
        className="ss71-svg"
        viewBox="0 0 700 220"
        role="img"
        aria-label={t('Comparison diagram of Sick Sister catch-up versus SMT reversal')}
      >
        <rect x={0} y={0} width={700} height={220} fill="var(--ss71-stage-bg)" />

        {mode === 'sick-sister' ? (
          <g className="ss71-anim-enter">
            {/* Consolidation box */}
            <rect x={45} y={48} width={610} height={126} rx={8} fill="var(--ss71-indigo-soft)" stroke="var(--ss71-indigo-border)" strokeDasharray="6 4" />
            <line x1={45} y1={111} x2={655} y2={111} stroke="var(--ss71-amber)" strokeWidth={1.4} strokeDasharray="4 4" />
            <text x={58} y={40} fontSize={11.5} fontWeight={700} fill="var(--ss71-indigo)">
              {t('Sideways Consolidation Regime (Leaders Hold Bid Above 50% Midpoint)')}
            </text>
            {/* Leader ES/YM line */}
            <path d="M 65 135 L 180 96 L 265 104 L 385 38 L 520 56 L 620 42" fill="none" stroke="var(--ss71-indigo)" strokeWidth={2.8} />
            <text x={400} y={32} fontSize={10.5} fontWeight={600} fill="var(--ss71-indigo)">{t('YM / ES clear range high')}</text>
            {/* Laggard NQ line */}
            <path d="M 65 142 L 180 108 L 265 120 L 365 82 L 440 150 L 620 62" fill="none" stroke="var(--ss71-coral)" strokeWidth={2.8} />
            <circle cx={440} cy={150} r={6} fill="var(--ss71-teal)" />
            <text x={440} y={194} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ss71-teal)">
              {t('Sick Sister pulls to Discount OB/FVG -> Catch-Up Long toward Untaken High')}
            </text>
          </g>
        ) : (
          <g className="ss71-anim-enter">
            {/* HTF Liquidity Wall */}
            <line x1={45} y1={46} x2={655} y2={46} stroke="var(--ss71-coral)" strokeWidth={2} strokeDasharray="6 4" />
            <text x={58} y={36} fontSize={11.5} fontWeight={700} fill="var(--ss71-coral)">
              {t('HTF External Buy-Side Liquidity (Multi-Day Trend Exhaustion)')}
            </text>
            {/* ES sweeps higher high then dumps */}
            <path d="M 65 170 L 210 72 L 295 104 L 415 34 L 515 125 L 625 182" fill="none" stroke="var(--ss71-indigo)" strokeWidth={2.8} />
            <text x={415} y={24} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="var(--ss71-indigo)">
              {t('ES Higher High (Sweeps HTF BSL)')}
            </text>
            {/* NQ fails to make higher high & drops faster */}
            <path d="M 65 176 L 210 82 L 295 112 L 415 92 L 515 158 L 625 198" fill="none" stroke="var(--ss71-coral)" strokeWidth={2.8} />
            <circle cx={415} cy={92} r={6} fill="var(--ss71-coral)" />
            <text x={350} y={196} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ss71-coral)">
              {t('NQ Lower High SMT Crack + MSS -> Bearish Reversal Hypothesis')}
            </text>
          </g>
        )}
      </svg>
      <figcaption>
        {t(
          'Toggle between modes: identical divergence geometry predicts opposite study plans depending on whether price sits inside a sideways consolidation or at a higher-timeframe trend extreme.',
        )}
      </figcaption>
    </figure>
  );
};

/* 5. Interactive Trio Market-Selection Ranker */
const TRIO_SCENARIOS = [
  {
    id: 'bull-catchup',
    label: 'Bullish Catch-Up (8 May Style)',
    ym: { pct: 95, tag: 'Leader · 2/2 Highs', role: 'leader' as const },
    es: { pct: 72, tag: 'Mid-Tier · 1/2 Highs', role: 'mid' as const },
    nq: { pct: 34, tag: 'Sick Sister · 0/2 Highs', role: 'laggard' as const },
    verdict: 'Study NQ ONLY after it taps a discount OB/FVG below 50% Equilibrium while YM & ES remain above midpoint.',
  },
  {
    id: 'bear-ceiling',
    label: 'Bearish Ceiling Lag',
    ym: { pct: 28, tag: 'Weakest · 2/2 Lows', role: 'leader' as const },
    es: { pct: 48, tag: 'Mid-Tier · 1/2 Lows', role: 'mid' as const },
    nq: { pct: 82, tag: 'Lagging Short · 0/2 Lows', role: 'laggard' as const },
    verdict: 'YM and ES already dropped through range lows; study lagging NQ at a premium FVG/OB for downward catch-up toward untaken lows.',
  },
  {
    id: 'smt-reversal',
    label: 'HTF Reversal SMT',
    ym: { pct: 90, tag: 'Swept HTF BSL', role: 'leader' as const },
    es: { pct: 88, tag: 'Swept HTF BSL', role: 'mid' as const },
    nq: { pct: 55, tag: 'Failed High + MSS Down', role: 'laggard' as const },
    verdict: 'Not a sideways consolidation: arrival at multi-day external BSL plus bearish MSS shifts analysis to Reversal SMT, not a catch-up long.',
  },
  {
    id: 'tech-shock',
    label: 'Tech Earnings Shock (No-Trade)',
    ym: { pct: 84, tag: 'Flat / Industrial Bid', role: 'leader' as const },
    es: { pct: 66, tag: 'Mixed Broad Cap', role: 'mid' as const },
    nq: { pct: 12, tag: 'Sector Decoupling Sell-Off', role: 'laggard' as const },
    verdict: 'Stand down. Single-sector earnings repricing broke NQ through discount support — genuine fundamental decoupling invalidates catch-up symmetry.',
  },
];

const TrioRankerLab: React.FC = () => {
  const { t } = useTranslation();
  const [scenarioId, setScenarioId] = useState<string>('bull-catchup');
  const active = TRIO_SCENARIOS.find((s) => s.id === scenarioId) || TRIO_SCENARIOS[0];

  const rows = [
    { name: 'YM (Dow)', ...active.ym },
    { name: 'ES (S&P 500)', ...active.es },
    { name: 'NQ (Nasdaq)', ...active.nq },
  ];

  return (
    <figure className="ss71-figure" data-sick-sister-figure="trio-ranker-lab">
      <div className="ss71-figure-head">
        <span className="ss71-figure-title">{t('Interactive Trio Market-Selection Ranker')}</span>
        <span className="ss71-figure-meta">{t('2-Against-1 Tie-Breaker Simulation')}</span>
      </div>

      <div className="ss71-controls" role="group" aria-label={t('Select market scenario')}>
        {TRIO_SCENARIOS.map((sc) => (
          <button
            key={sc.id}
            type="button"
            className={`ss71-btn ${scenarioId === sc.id ? 'is-active' : ''}`}
            aria-pressed={scenarioId === sc.id}
            onClick={() => setScenarioId(sc.id)}
          >
            {t(sc.label)}
          </button>
        ))}
      </div>

      <div className="ss71-trio-bars">
        {rows.map((row) => (
          <div key={row.name} className="ss71-trio-row">
            <strong>{t(row.name)}</strong>
            <div className="ss71-bar-track" aria-hidden="true">
              <div
                className={`ss71-bar-fill is-${row.role}`}
                style={{ width: `${row.pct}%` }}
              />
            </div>
            <span>{t(row.tag)}</span>
          </div>
        ))}
      </div>

      <div className="ss71-step-note ss71-anim-enter" key={active.id}>
        <strong>{t('Selection Verdict')}:</strong> {t(active.verdict)}
      </div>
      <figcaption>
        {t(
          'Click any of the four scenarios to compare how identical three-index dashboards produce different market-selection decisions depending on regime and news catalysts.',
        )}
      </figcaption>
    </figure>
  );
};

/* 6. Regime Filter Map: Consolidation vs News Trend Day */
const RegimeFilterMap: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ss71-figure" data-sick-sister-figure="regime-filter-map">
      <div className="ss71-figure-head">
        <span className="ss71-figure-title">
          {t('Regime Filter Atlas: Balanced Consolidation vs. Macro Expansion Day')}
        </span>
        <span className="ss71-figure-meta">{t('When to Apply vs. When to Stand Down')}</span>
      </div>
      <svg
        className="ss71-svg"
        viewBox="0 0 700 220"
        role="img"
        aria-label={t('Side by side diagram of balanced consolidation day versus macro news trend day')}
      >
        <rect x={0} y={0} width={700} height={220} fill="var(--ss71-stage-bg)" />

        {/* Left: Balanced Consolidation */}
        <g transform="translate(18, 16)">
          <rect x={0} y={0} width={322} height={188} rx={10} fill="var(--ss71-surface)" stroke="var(--ss71-teal-border)" />
          <text x={14} y={24} fontSize={12} fontWeight={700} fill="var(--ss71-teal)">
            {t('VALID: Balanced Consolidation Day')}
          </text>
          <rect x={20} y={50} width={282} height={92} rx={6} fill="var(--ss71-teal-soft)" stroke="var(--ss71-teal-border)" strokeDasharray="5 4" />
          <line x1={20} y1={96} x2={302} y2={96} stroke="var(--ss71-amber)" strokeWidth={1.5} strokeDasharray="4 3" />
          <text x={296} y={91} textAnchor="end" fontSize={10} fontWeight={600} fill="var(--ss71-amber)">{t('Clustered NDOG / Midpoint')}</text>
          <path d="M 28 112 L 75 62 L 122 126 L 175 58 L 222 132 L 285 68" fill="none" stroke="var(--ss71-teal)" strokeWidth={2.6} />
          <text x={161} y={168} textAnchor="middle" fontSize={10.5} fill="var(--ss71-muted)">
            {t('Light news · Overlapping ranges · Ideal for Sick Sister')}
          </text>
        </g>

        {/* Right: News Trend Expansion */}
        <g transform="translate(360, 16)">
          <rect x={0} y={0} width={322} height={188} rx={10} fill="var(--ss71-surface)" stroke="var(--ss71-coral-border)" />
          <text x={14} y={24} fontSize={12} fontWeight={700} fill="var(--ss71-coral)">
            {t('STAND DOWN: CPI / NFP / FOMC Trend Day')}
          </text>
          <line x1={20} y1={52} x2={302} y2={52} stroke="var(--ss71-grid-line)" strokeWidth={1} />
          <line x1={20} y1={142} x2={302} y2={142} stroke="var(--ss71-grid-line)" strokeWidth={1} />
          <path d="M 28 54 L 68 62 L 105 98 L 155 112 L 210 144 L 294 156" fill="none" stroke="var(--ss71-coral)" strokeWidth={3} />
          <text x={161} y={168} textAnchor="middle" fontSize={10.5} fill="var(--ss71-muted)">
            {t('One-way macro repricing · Divergences stay wide for hours')}
          </text>
        </g>
      </svg>
      <figcaption>
        {t(
          'Sick Sister works inside contained, mean-reverting range regimes. High-impact macro releases reprice equity duration across sectors and invalidate symmetry catch-up assumptions.',
        )}
      </figcaption>
    </figure>
  );
};

/* 7. Discount & Premium Catch-Up Entry Anatomy */
const DiscountEntryAnatomy: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ss71-figure" data-sick-sister-figure="discount-entry-anatomy">
      <div className="ss71-figure-head">
        <span className="ss71-figure-title">
          {t('Precision Blueprint: Discount OB + FVG Entry vs. Nearer Untaken Liquidity')}
        </span>
        <span className="ss71-figure-meta">{t('Synthetic 100.0–110.0 Dealing Range')}</span>
      </div>
      <svg
        className="ss71-svg"
        viewBox="0 0 700 265"
        role="img"
        aria-label={t('Discount entry blueprint showing equilibrium, FVG, Order Block, stop, and targets')}
      >
        <rect x={0} y={0} width={700} height={265} fill="var(--ss71-stage-bg)" />

        {/* Premium zone */}
        <rect x={65} y={42} width={575} height={74} fill="var(--ss71-coral-soft)" opacity={0.55} />
        <text x={78} y={60} fontSize={11} fontWeight={600} fill="var(--ss71-coral)">{t('Premium Half (50%–100%) · Avoid Chasing Longs')}</text>

        {/* Equilibrium */}
        <line x1={65} y1={116} x2={640} y2={116} stroke="var(--ss71-amber)" strokeWidth={1.8} strokeDasharray="6 4" />
        <text x={632} y={110} textAnchor="end" fontSize={11} fontWeight={700} fill="var(--ss71-amber)">{t('Equilibrium 105.0 (50%)')}</text>

        {/* Discount zone */}
        <rect x={65} y={116} width={575} height={76} fill="var(--ss71-teal-soft)" opacity={0.45} />
        {/* Discount FVG + OB Overlap */}
        <rect x={235} y={142} width={225} height={36} rx={5} fill="var(--ss71-teal-soft)" stroke="var(--ss71-teal)" strokeWidth={1.6} />
        <text x={348} y={164} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ss71-teal)">
          {t('Discount OB + FVG Entry Zone (101.6–103.0)')}
        </text>

        {/* Target 1 & Target 2 lines */}
        <line x1={65} y1={56} x2={640} y2={56} stroke="var(--ss71-indigo)" strokeWidth={1.6} strokeDasharray="5 4" />
        <text x={632} y={50} textAnchor="end" fontSize={11} fontWeight={700} fill="var(--ss71-indigo)">{t('Target 1: Nearer High 109.0 (+2.00R)')}</text>
        <line x1={65} y1={26} x2={640} y2={26} stroke="var(--ss71-indigo)" strokeWidth={1.2} strokeDasharray="3 3" />
        <text x={632} y={21} textAnchor="end" fontSize={10.5} fontWeight={600} fill="var(--ss71-muted)">{t('Target 2: Sibling High 112.5 (+3.00R)')}</text>

        {/* Invalidation stop */}
        <line x1={65} y1={212} x2={640} y2={212} stroke="var(--ss71-coral)" strokeWidth={2} />
        <text x={632} y={228} textAnchor="end" fontSize={11} fontWeight={700} fill="var(--ss71-coral)">{t('Invalidation Stop 98.5 (-1.00R)')}</text>

        {/* Price trajectory */}
        <path
          d="M 85 178 L 165 76 L 245 112 L 330 162 L 455 96 L 548 56 L 615 28"
          fill="none"
          stroke="var(--ss71-ink)"
          strokeWidth={2.8}
          strokeLinejoin="round"
        />
        <circle cx={330} cy={162} r={6} fill="var(--ss71-teal)" />
        <text x={330} y={196} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--ss71-ink)">
          {t('Planned Limit 102.0')}
        </text>
      </svg>
      <figcaption>
        {t(
          'Waiting for a discount pullback below Equilibrium (105.0) aligns favorable reward-to-risk toward the nearer untaken high (109.0) rather than chasing in premium.',
        )}
      </figcaption>
    </figure>
  );
};

/* 8. Interactive 5-Stage Double Purge Animator */
const DOUBLE_PURGE_STAGES = [
  {
    title: 'Stage 1: Tight Consolidation Box (100.0–110.0)',
    note: 'Sideways range builds resting buy-stops above 110.0 and sell-stops below 100.0. Mark both boundaries before reveal.',
    points: 'M 60 120 L 120 82 L 175 152 L 225 90',
    sweep1: false,
    sweep2: false,
    retest: false,
  },
  {
    title: 'Stage 2: Sweep #1 — BSL Trap Above 110.0 (High 112.5)',
    note: 'Price spikes above 110.0, triggering breakout longs and short stop-losses, then closes back inside the box.',
    points: 'M 60 120 L 120 82 L 175 152 L 225 90 L 285 38 L 325 92',
    sweep1: true,
    sweep2: false,
    retest: false,
  },
  {
    title: 'Stage 3: Cross-Range Reversal Through Equilibrium (105.0)',
    note: 'Violent reversal drives straight down through 105.0 Equilibrium, trapping late breakout buyers.',
    points: 'M 60 120 L 120 82 L 175 152 L 225 90 L 285 38 L 325 92 L 385 148',
    sweep1: true,
    sweep2: false,
    retest: false,
  },
  {
    title: 'Stage 4: Sweep #2 — SSL Trap Below 100.0 (Low 97.5)',
    note: 'Second purge pierces below 100.0 to 97.5, stopping out early longs and luring breakdown sellers.',
    points: 'M 60 120 L 120 82 L 175 152 L 225 90 L 285 38 L 325 92 L 385 148 L 440 202 L 485 146',
    sweep1: true,
    sweep2: true,
    retest: false,
  },
  {
    title: 'Stage 5: Post-Purge Displacement & Discount FVG Retest',
    note: 'Only after bullish displacement reclaims the box and prints an FVG at 102.0 do researchers log a conditional entry—preserving continuation losses separately.',
    points: 'M 60 120 L 120 82 L 175 152 L 225 90 L 285 38 L 325 92 L 385 148 L 440 202 L 485 146 L 545 104 L 580 140 L 648 64',
    sweep1: true,
    sweep2: true,
    retest: true,
  },
];

const DoublePurgeSequencer: React.FC = () => {
  const { t } = useTranslation();
  const [stageIdx, setStageIdx] = useState<number>(4);
  const [playing, setPlaying] = useState<boolean>(false);

  React.useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStageIdx((prev) => {
        if (prev >= DOUBLE_PURGE_STAGES.length - 1) {
          setPlaying(false);
          return DOUBLE_PURGE_STAGES.length - 1;
        }
        return prev + 1;
      });
    }, 1100);
    return () => window.clearInterval(id);
  }, [playing]);

  const stage = DOUBLE_PURGE_STAGES[stageIdx];

  return (
    <figure className="ss71-figure" data-sick-sister-figure="double-purge-sequencer">
      <div className="ss71-figure-head">
        <span className="ss71-figure-title">{t('Interactive Animator · 5-Stage Two-Sided Sweep (Double Purge)')}</span>
        <span className="ss71-figure-meta">{t('Descriptive Research Specification')}</span>
      </div>

      <div className="ss71-controls" role="group" aria-label={t('Double purge stage controls')}>
        <button
          type="button"
          className="ss71-btn is-primary"
          onClick={() => {
            if (!playing && stageIdx >= DOUBLE_PURGE_STAGES.length - 1) setStageIdx(0);
            setPlaying((p) => !p);
          }}
        >
          {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
          <span>{t(playing ? 'Pause' : 'Play')}</span>
        </button>
        <button
          type="button"
          className="ss71-btn"
          disabled={stageIdx >= DOUBLE_PURGE_STAGES.length - 1}
          onClick={() => {
            setPlaying(false);
            setStageIdx((p) => Math.min(DOUBLE_PURGE_STAGES.length - 1, p + 1));
          }}
        >
          <SkipForward size={15} aria-hidden="true" />
          <span>{t('Next Stage')}</span>
        </button>
        <button
          type="button"
          className="ss71-btn"
          onClick={() => {
            setPlaying(false);
            setStageIdx(0);
          }}
        >
          <RotateCcw size={15} aria-hidden="true" />
          <span>{t('Reset')}</span>
        </button>
        {DOUBLE_PURGE_STAGES.map((_, idx) => (
          <button
            key={idx}
            type="button"
            className={`ss71-btn ${stageIdx === idx ? 'is-active' : ''}`}
            aria-pressed={stageIdx === idx}
            onClick={() => {
              setPlaying(false);
              setStageIdx(idx);
            }}
          >
            {`${idx + 1}`}
          </button>
        ))}
      </div>

      <svg
        className="ss71-svg"
        viewBox="0 0 700 235"
        role="img"
        aria-label={t('Animated 5-stage two-sided sweep sequence diagram')}
      >
        <rect x={0} y={0} width={700} height={235} fill="var(--ss71-stage-bg)" />

        {/* Box boundaries 110 (y=70) and 100 (y=170) */}
        <rect x={50} y={70} width={610} height={100} fill="var(--ss71-indigo-soft)" />
        <line x1={50} y1={70} x2={660} y2={70} stroke="var(--ss71-indigo)" strokeWidth={1.8} strokeDasharray="6 4" />
        <text x={58} y={63} fontSize={10.5} fontWeight={700} fill="var(--ss71-indigo)">{t('Box High / BSL 110.0')}</text>

        <line x1={50} y1={120} x2={660} y2={120} stroke="var(--ss71-amber)" strokeWidth={1.2} strokeDasharray="4 4" />
        <text x={652} y={115} textAnchor="end" fontSize={10} fill="var(--ss71-amber)">{t('Equilibrium 105.0')}</text>

        <line x1={50} y1={170} x2={660} y2={170} stroke="var(--ss71-coral)" strokeWidth={1.8} strokeDasharray="6 4" />
        <text x={58} y={185} fontSize={10.5} fontWeight={700} fill="var(--ss71-coral)">{t('Box Low / SSL 100.0')}</text>

        {/* Animated price path */}
        <path
          d={stage.points}
          fill="none"
          stroke="var(--ss71-ink)"
          strokeWidth={3}
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {stage.sweep1 && (
          <g>
            <circle cx={285} cy={38} r={7} fill="var(--ss71-coral)" />
            <text x={285} y={24} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ss71-coral)">
              {t('Sweep #1 (BSL 112.5)')}
            </text>
          </g>
        )}
        {stage.sweep2 && (
          <g>
            <circle cx={440} cy={202} r={7} fill="var(--ss71-coral)" />
            <text x={440} y={222} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ss71-coral)">
              {t('Sweep #2 (SSL 97.5)')}
            </text>
          </g>
        )}
        {stage.retest && (
          <g>
            <rect x={546} y={128} width={66} height={22} rx={4} fill="var(--ss71-teal-soft)" stroke="var(--ss71-teal)" />
            <circle cx={580} cy={140} r={5.5} fill="var(--ss71-teal)" />
            <text x={580} y={163} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--ss71-teal)">
              {t('FVG Retest')}
            </text>
          </g>
        )}
      </svg>

      <div className="ss71-step-note ss71-anim-enter" key={stageIdx}>
        <strong>{t(stage.title)}:</strong> {t(stage.note)}
      </div>
      <figcaption>
        {t(
          'Explicit synthetic example: Two-sided sweeps describe price crossing both edges of a range; they do not prove an empty order book or guarantee the post-sweep move will hold.',
        )}
      </figcaption>
    </figure>
  );
};

/* 9. Combined Sick Sister + Two-Sided Sweep Blueprint */
const CombinedBlueprintSvg: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ss71-figure" data-sick-sister-figure="combined-blueprint-svg">
      <div className="ss71-figure-head">
        <span className="ss71-figure-title">
          {t('Synchronized Dual-Pane Study: Leader Hold + Sick Sister Two-Sided Sweep')}
        </span>
        <span className="ss71-figure-meta">{t('Selected Research Variation · 09:30–10:45 NY')}</span>
      </div>
      <svg
        className="ss71-svg"
        viewBox="0 0 700 230"
        role="img"
        aria-label={t('Dual pane synchronized chart showing ES leader holding high while NQ completes two-sided sweep')}
      >
        <rect x={0} y={0} width={700} height={230} fill="var(--ss71-stage-bg)" />

        {/* Left Pane: ES Leader */}
        <g transform="translate(18, 16)">
          <rect x={0} y={0} width={322} height={196} rx={10} fill="var(--ss71-surface)" stroke="var(--ss71-indigo-border)" />
          <text x={14} y={24} fontSize={12} fontWeight={700} fill="var(--ss71-indigo)">{t('Pane A: Leader (ES / YM)')}</text>
          <line x1={16} y1={62} x2={306} y2={62} stroke="var(--ss71-indigo)" strokeWidth={1.4} strokeDasharray="5 4" />
          <line x1={16} y1={146} x2={306} y2={146} stroke="var(--ss71-grid-line)" strokeWidth={1.4} />
          <path d="M 24 130 L 82 78 L 138 96 L 194 46 L 244 82 L 298 40" fill="none" stroke="var(--ss71-indigo)" strokeWidth={2.8} />
          <text x={161} y={176} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="var(--ss71-indigo)">
            {t('Clears high & holds above range low')}
          </text>
        </g>

        {/* Right Pane: NQ Sick Sister + Double Purge */}
        <g transform="translate(360, 16)">
          <rect x={0} y={0} width={322} height={196} rx={10} fill="var(--ss71-surface)" stroke="var(--ss71-teal-border)" />
          <text x={14} y={24} fontSize={12} fontWeight={700} fill="var(--ss71-coral)">{t('Pane B: Sick Sister (NQ Two-Sided Sweep)')}</text>
          <line x1={16} y1={62} x2={306} y2={62} stroke="var(--ss71-indigo)" strokeWidth={1.4} strokeDasharray="5 4" />
          <line x1={16} y1={146} x2={306} y2={146} stroke="var(--ss71-coral)" strokeWidth={1.4} strokeDasharray="5 4" />
          <path d="M 24 130 L 76 54 L 130 112 L 178 164 L 222 104 L 248 126 L 298 58" fill="none" stroke="var(--ss71-coral)" strokeWidth={2.8} />
          <circle cx={76} cy={54} r={5} fill="var(--ss71-amber)" />
          <circle cx={178} cy={164} r={5.5} fill="var(--ss71-coral)" />
          <circle cx={248} cy={126} r={5.5} fill="var(--ss71-teal)" />
          <text x={161} y={182} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="var(--ss71-teal)">
            {t('Sweep #1 -> Sweep #2 -> Discount FVG Entry')}
          </text>
        </g>
      </svg>
      <figcaption>
        {t(
          'Research variation: Cross-market leader stability (Pane A) combined with a local two-sided sweep into discount on the lagging market (Pane B). Log separately from pure 8 May consolidation examples.',
        )}
      </figcaption>
    </figure>
  );
};

/* 10. Interactive Asset-Class Switcher: Futures vs Forex */
const ForexVsFuturesAtlas: React.FC = () => {
  const { t } = useTranslation();
  const [assetClass, setAssetClass] = useState<'futures' | 'forex'>('futures');

  return (
    <figure className="ss71-figure" data-sick-sister-figure="forex-vs-futures-atlas">
      <div className="ss71-figure-head">
        <span className="ss71-figure-title">{t('Interactive Asset-Class Switcher: Index Futures vs. Major Forex')}</span>
        <span className="ss71-figure-meta">{t('Positive Sympathy vs. Inverse Dollar Anchor')}</span>
      </div>

      <div className="ss71-controls" role="group" aria-label={t('Select asset class')}>
        <button
          type="button"
          className={`ss71-btn ${assetClass === 'futures' ? 'is-active' : ''}`}
          aria-pressed={assetClass === 'futures'}
          onClick={() => setAssetClass('futures')}
        >
          {t('U.S. Index Futures (YM / ES / NQ)')}
        </button>
        <button
          type="button"
          className={`ss71-btn is-teal ${assetClass === 'forex' ? 'is-active' : ''}`}
          aria-pressed={assetClass === 'forex'}
          onClick={() => setAssetClass('forex')}
        >
          {t('Forex Trio (DXY Inverted vs. EUR/USD & GBP/USD)')}
        </button>
      </div>

      <svg
        className="ss71-svg"
        viewBox="0 0 700 205"
        role="img"
        aria-label={t('Asset class correlation alignment diagram')}
      >
        <rect x={0} y={0} width={700} height={205} fill="var(--ss71-stage-bg)" />
        {assetClass === 'futures' ? (
          <g className="ss71-anim-enter">
            {[
              { x: 22, title: 'YM (Dow · $0.50/pt)', dir: '↑ Leader (2/2 Highs)', path: 'M 18 118 L 75 74 L 130 82 L 185 38', col: 'var(--ss71-indigo)' },
              { x: 248, title: 'ES (S&P · $5.00/pt)', dir: '↑ Mid-Tier (1/2 Highs)', path: 'M 18 118 L 75 84 L 130 92 L 185 60', col: 'var(--ss71-teal)' },
              { x: 474, title: 'NQ (Nasdaq · $2.00/pt)', dir: '↑ Sick Sister (Discount)', path: 'M 18 118 L 75 96 L 128 128 L 185 72', col: 'var(--ss71-coral)' },
            ].map((card) => (
              <g key={card.title} transform={`translate(${card.x}, 20)`}>
                <rect x={0} y={0} width={204} height={164} rx={10} fill="var(--ss71-surface)" stroke="var(--ss71-border)" />
                <text x={12} y={22} fontSize={11.5} fontWeight={700} fill={card.col}>{t(card.title)}</text>
                <text x={12} y={38} fontSize={10} fontWeight={600} fill="var(--ss71-muted)">{t(card.dir)}</text>
                <path d={card.path} fill="none" stroke={card.col} strokeWidth={2.8} strokeLinecap="round" />
                <text x={102} y={150} textAnchor="middle" fontSize={10} fill="var(--ss71-muted)">{t('Positive Correlation (+)')}</text>
              </g>
            ))}
          </g>
        ) : (
          <g className="ss71-anim-enter">
            {[
              { x: 22, title: 'DXY (Dollar Anchor)', dir: '↓ Breaks Lower (Inverse)', path: 'M 18 52 L 75 82 L 128 74 L 185 128', col: 'var(--ss71-amber)' },
              { x: 248, title: 'EUR/USD (Leader)', dir: '↑ Clears London High', path: 'M 18 122 L 75 80 L 128 88 L 185 42', col: 'var(--ss71-indigo)' },
              { x: 474, title: 'GBP/USD (Sick Sister)', dir: '↑ Lags into Discount FVG', path: 'M 18 122 L 75 96 L 128 126 L 185 66', col: 'var(--ss71-coral)' },
            ].map((card) => (
              <g key={card.title} transform={`translate(${card.x}, 20)`}>
                <rect x={0} y={0} width={204} height={164} rx={10} fill="var(--ss71-surface)" stroke="var(--ss71-border)" />
                <text x={12} y={22} fontSize={11.5} fontWeight={700} fill={card.col}>{t(card.title)}</text>
                <text x={12} y={38} fontSize={10} fontWeight={600} fill="var(--ss71-muted)">{t(card.dir)}</text>
                <path d={card.path} fill="none" stroke={card.col} strokeWidth={2.8} strokeLinecap="round" />
                <text x={102} y={150} textAnchor="middle" fontSize={10} fill="var(--ss71-muted)">
                  {t(card.x === 22 ? 'Inverse Dollar Sign (-)' : 'Mirrors DXY Drop (+)')}
                </text>
              </g>
            ))}
          </g>
        )}
      </svg>
      <figcaption>
        {t(
          'In Forex, always check DXY in the opposite direction of EUR/USD and GBP/USD, and verify no country-specific central bank release is creating fundamental decoupling.',
        )}
      </figcaption>
    </figure>
  );
};

/* 11. NY Session Clock & Contract Alignment Map */
const NySessionClockMap: React.FC = () => {
  const { t } = useTranslation();
  const windows = [
    { x: 28, w: 120, time: '08:30–09:29', name: 'Pre-Market Box', tone: 'var(--ss71-amber)', bg: 'var(--ss71-amber-soft)' },
    { x: 156, w: 145, time: '09:30–10:30', name: 'NY Open Prime', tone: 'var(--ss71-indigo)', bg: 'var(--ss71-indigo-soft)' },
    { x: 309, w: 132, time: '10:00–11:00', name: 'Silver Bullet', tone: 'var(--ss71-teal)', bg: 'var(--ss71-teal-soft)' },
    { x: 449, w: 112, time: '12:00–13:30', name: 'Lunch Caution', tone: 'var(--ss71-coral)', bg: 'var(--ss71-coral-soft)' },
    { x: 569, w: 105, time: '13:30–15:00', name: 'PM Session', tone: 'var(--ss71-indigo)', bg: 'var(--ss71-indigo-soft)' },
  ];

  return (
    <figure className="ss71-figure" data-sick-sister-figure="ny-session-clock-map">
      <div className="ss71-figure-head">
        <span className="ss71-figure-title">
          {t('Session Alignment Map (America/New_York · ETH Front-Month Contracts)')}
        </span>
        <span className="ss71-figure-meta">{t('EDT / EST Automatic DST Handling')}</span>
      </div>
      <svg
        className="ss71-svg"
        viewBox="0 0 700 175"
        role="img"
        aria-label={t('New York trading session alignment timeline for Sick Sister')}
      >
        <rect x={0} y={0} width={700} height={175} fill="var(--ss71-stage-bg)" />
        <line x1={28} y1={116} x2={674} y2={116} stroke="var(--ss71-border)" strokeWidth={2} />
        {windows.map((w) => (
          <g key={w.time}>
            <rect x={w.x} y={24} width={w.w} height={74} rx={8} fill={w.bg} stroke={w.tone} strokeWidth={1.3} />
            <text x={w.x + w.w / 2} y={50} textAnchor="middle" fontSize={11} fontWeight={700} fill={w.tone}>
              {w.time}
            </text>
            <text x={w.x + w.w / 2} y={72} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="var(--ss71-ink)">
              {t(w.name)}
            </text>
            <circle cx={w.x + w.w / 2} cy={116} r={4.5} fill={w.tone} />
          </g>
        ))}
        <text x={350} y={150} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--ss71-muted)">
          {t('Feed Check: Never mix RTH with ETH, or unadjusted continuous contracts with front-month charts during roll week.')}
        </text>
      </svg>
      <figcaption>
        {t(
          'Align all three sibling charts to identical America/New_York timestamps and Extended Trading Hours (ETH) front-month futures feeds so no phantom gaps distort the ranking.',
        )}
      </figcaption>
    </figure>
  );
};

/* 12. Interactive Case Study A: Bullish NQ Catch-Up Long */
const BULLISH_CASE_STEPS = [
  { label: '09:35 Box Locked', price: '105.00', rMult: '0.00R', note: 'Synthetic NQ range locked 100.0–110.0 (Eq 105.0); nearer high 109.0 and outer high 112.5 marked.' },
  { label: '09:45 Trio Split', price: '108.20', rMult: 'Pending', note: 'YM clears 2/2 highs and ES clears 1/2 highs, while NQ stalls at 108.2 (0/2) — Sick Sister identified.' },
  { label: '09:55 Discount Fill', price: '102.00', rMult: 'Active (Risk 3.5pt)', note: 'NQ retraces into 100.8–103.0 OB+FVG overlap; planned limit fills at 102.00 with fixed stop at 98.50.' },
  { label: '10:25 T1 & T2 Hit', price: '112.50', rMult: '+2.00R / +3.00R Gross', note: 'NQ reclaims Equilibrium and tags Target 1 (109.0 = +2.00R) then Target 2 (112.5 = +3.00R gross before costs).' },
];

const CaseStudyBullishNq: React.FC = () => {
  const { t } = useTranslation();
  const [step, setStep] = useState<number>(3);
  const current = BULLISH_CASE_STEPS[step];
  const paths = [
    'M 65 150 L 145 76 L 210 116',
    'M 65 150 L 145 76 L 210 116 L 285 84 L 330 108',
    'M 65 150 L 145 76 L 210 116 L 285 84 L 330 108 L 395 162',
    'M 65 150 L 145 76 L 210 116 L 285 84 L 330 108 L 395 162 L 515 70 L 620 34',
  ];

  return (
    <figure className="ss71-figure" data-sick-sister-figure="case-study-bullish-nq">
      <div className="ss71-figure-head">
        <span className="ss71-figure-title">{t('Interactive Case Study A: Synthetic Bullish NQ Catch-Up Long')}</span>
        <span className="ss71-figure-meta">{`${t('Price')}: ${current.price} · ${t(current.rMult)}`}</span>
      </div>

      <div className="ss71-controls" role="group" aria-label={t('Walkthrough steps')}>
        {BULLISH_CASE_STEPS.map((st, idx) => (
          <button
            key={st.label}
            type="button"
            className={`ss71-btn ${step === idx ? 'is-active' : ''}`}
            aria-pressed={step === idx}
            onClick={() => setStep(idx)}
          >
            {t(st.label)}
          </button>
        ))}
      </div>

      <svg
        className="ss71-svg"
        viewBox="0 0 680 225"
        role="img"
        aria-label={t('Worked bullish NQ Sick Sister catch-up case study diagram')}
      >
        <rect x={0} y={0} width={680} height={225} fill="var(--ss71-stage-bg)" />
        <line x1={50} y1={34} x2={640} y2={34} stroke="var(--ss71-indigo)" strokeWidth={1.3} strokeDasharray="4 4" />
        <text x={634} y={28} textAnchor="end" fontSize={10.5} fontWeight={600} fill="var(--ss71-indigo)">{t('Target 2: 112.50 (+3.00R)')}</text>
        <line x1={50} y1={70} x2={640} y2={70} stroke="var(--ss71-indigo)" strokeWidth={1.6} strokeDasharray="6 4" />
        <text x={634} y={64} textAnchor="end" fontSize={10.5} fontWeight={700} fill="var(--ss71-indigo)">{t('Target 1: 109.00 (+2.00R)')}</text>
        <line x1={50} y1={116} x2={640} y2={116} stroke="var(--ss71-amber)" strokeWidth={1.3} strokeDasharray="4 4" />
        <text x={58} y={110} fontSize={10} fill="var(--ss71-amber)">{t('Equilibrium 105.00')}</text>
        <rect x={345} y={146} width={105} height={28} rx={5} fill="var(--ss71-teal-soft)" stroke="var(--ss71-teal)" />
        <text x={398} y={164} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--ss71-teal)">{t('Entry 102.00')}</text>
        <line x1={50} y1={194} x2={640} y2={194} stroke="var(--ss71-coral)" strokeWidth={1.8} />
        <text x={634} y={210} textAnchor="end" fontSize={10.5} fontWeight={700} fill="var(--ss71-coral)">{t('Stop 98.50 (-1.00R)')}</text>

        <path d={paths[step]} fill="none" stroke="var(--ss71-ink)" strokeWidth={2.9} strokeLinecap="round" strokeLinejoin="round" />
        {step >= 2 && <circle cx={395} cy={162} r={6} fill="var(--ss71-teal)" />}
        {step >= 3 && <circle cx={515} cy={70} r={5.5} fill="var(--ss71-indigo)" />}
      </svg>

      <div className="ss71-step-note ss71-anim-enter" key={step}>
        <strong>{t(current.label)}:</strong> {t(current.note)}
      </div>
      <figcaption>
        {t('Explicit synthetic teaching numbers (MNQ $2/pt). Slippage and commissions reduce net realized R below gross R.')}
      </figcaption>
    </figure>
  );
};

/* 13. Interactive Case Study B: Bearish Double-Purge vs Decoupling Failure */
const CaseStudyBearishFailure: React.FC = () => {
  const { t } = useTranslation();
  const [branch, setBranch] = useState<'bearish' | 'failure'>('bearish');

  return (
    <figure className="ss71-figure" data-sick-sister-figure="case-study-bearish-failure">
      <div className="ss71-figure-head">
        <span className="ss71-figure-title">
          {t('Interactive Case Study B: Bearish Double-Purge Short vs. Decoupling Failure')}
        </span>
        <span className="ss71-figure-meta">
          {t(branch === 'bearish' ? 'Short 107.5 -> 100.0 (+2.50R Gross)' : 'Long 102.0 -> 98.5 Stop (-1.00R)')}
        </span>
      </div>

      <div className="ss71-controls" role="group" aria-label={t('Select case study branch')}>
        <button
          type="button"
          className={`ss71-btn ${branch === 'bearish' ? 'is-active' : ''}`}
          aria-pressed={branch === 'bearish'}
          onClick={() => setBranch('bearish')}
        >
          {t('Worked Bearish Double Purge (+2.50R)')}
        </button>
        <button
          type="button"
          className={`ss71-btn is-teal ${branch === 'failure' ? 'is-active' : ''}`}
          aria-pressed={branch === 'failure'}
          onClick={() => setBranch('failure')}
        >
          {t('Decoupling Failure Stop-Out (-1.00R)')}
        </button>
      </div>

      <svg
        className="ss71-svg"
        viewBox="0 0 680 220"
        role="img"
        aria-label={t('Comparison of bearish double purge short versus decoupling stop-out')}
      >
        <rect x={0} y={0} width={680} height={220} fill="var(--ss71-stage-bg)" />
        {branch === 'bearish' ? (
          <g className="ss71-anim-enter">
            <line x1={48} y1={52} x2={636} y2={52} stroke="var(--ss71-coral)" strokeWidth={1.8} />
            <text x={630} y={45} textAnchor="end" fontSize={10.5} fontWeight={700} fill="var(--ss71-coral)">{t('Stop 110.50 (3.0pt Risk)')}</text>
            <rect x={365} y={76} width={110} height={26} rx={5} fill="var(--ss71-amber-soft)" stroke="var(--ss71-amber)" />
            <text x={420} y={93} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--ss71-amber)">{t('Premium FVG 107.50')}</text>
            <line x1={48} y1={174} x2={636} y2={174} stroke="var(--ss71-teal)" strokeWidth={1.6} strokeDasharray="6 4" />
            <text x={630} y={190} textAnchor="end" fontSize={10.5} fontWeight={700} fill="var(--ss71-teal)">{t('Target 100.00 (+7.5pt = 2.50R Gross)')}</text>
            <path d="M 65 130 L 145 30 L 245 190 L 340 120 L 420 88 L 595 174" fill="none" stroke="var(--ss71-ink)" strokeWidth={2.9} strokeLinejoin="round" />
            <circle cx={420} cy={88} r={6} fill="var(--ss71-amber)" />
          </g>
        ) : (
          <g className="ss71-anim-enter">
            <line x1={48} y1={66} x2={636} y2={66} stroke="var(--ss71-indigo)" strokeWidth={1.3} strokeDasharray="5 4" />
            <text x={630} y={59} textAnchor="end" fontSize={10.5} fill="var(--ss71-indigo)">{t('YM / ES remain flat above box')}</text>
            <rect x={230} y={114} width={116} height={26} rx={5} fill="var(--ss71-teal-soft)" stroke="var(--ss71-teal)" />
            <text x={288} y={131} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--ss71-teal)">{t('Discount Long 102.00')}</text>
            <line x1={48} y1={164} x2={636} y2={164} stroke="var(--ss71-coral)" strokeWidth={2} />
            <text x={630} y={158} textAnchor="end" fontSize={10.5} fontWeight={700} fill="var(--ss71-coral)">{t('Stop Hit at 98.50 (-1.00R Loss)')}</text>
            <path d="M 65 110 L 165 86 L 288 128 L 410 164 L 580 202" fill="none" stroke="var(--ss71-coral)" strokeWidth={3} strokeLinejoin="round" />
            <circle cx={410} cy={164} r={6.5} fill="var(--ss71-coral)" />
            <text x={210} y={196} fontSize={11} fontWeight={700} fill="var(--ss71-coral)">
              {t('Sector shock breaks support — honor -1.00R exit, never average down')}
            </text>
          </g>
        )}
      </svg>
      <figcaption>
        {t(
          'Explicit synthetic scenarios: Logging real decoupling failures alongside successful setups keeps expectations grounded in risk math rather than hindsight bias.',
        )}
      </figcaption>
    </figure>
  );
};

/* 14. Interactive Risk, Position Sizing & Break-Even Calculator */
const RiskMathCalculator: React.FC = () => {
  const { t } = useTranslation();
  const [instrument, setInstrument] = useState<'MNQ' | 'MES' | 'MYM'>('MNQ');
  const [accountSize, setAccountSize] = useState<number>(10000);
  const [riskPct, setRiskPct] = useState<number>(1.0);
  const [entry, setEntry] = useState<number>(102.0);
  const [stop, setStop] = useState<number>(98.5);
  const [target, setTarget] = useState<number>(109.0);
  const [slippage, setSlippage] = useState<number>(0.5);

  const pointValue = instrument === 'MNQ' ? 2 : instrument === 'MES' ? 5 : 0.5;
  const metrics = useMemo(
    () =>
      computeSickSisterRisk({
        accountSize,
        riskPct,
        entry,
        stop,
        target,
        slippagePoints: slippage,
        pointValue,
      }),
    [accountSize, riskPct, entry, stop, target, slippage, pointValue],
  );

  return (
    <figure className="ss71-figure" data-sick-sister-figure="risk-math-calculator">
      <div className="ss71-figure-head">
        <span className="ss71-figure-title">{t('Interactive Sick Sister Risk & Break-Even Calculator')}</span>
        <span className="ss71-figure-meta">{`${instrument} ($${pointValue.toFixed(2)}/pt)`}</span>
      </div>

      <div className="ss71-controls" role="group" aria-label={t('Select micro futures contract')}>
        {(['MNQ', 'MES', 'MYM'] as const).map((sym) => (
          <button
            key={sym}
            type="button"
            className={`ss71-btn ${instrument === sym ? 'is-active' : ''}`}
            aria-pressed={instrument === sym}
            onClick={() => setInstrument(sym)}
          >
            {sym === 'MNQ'
              ? t('MNQ ($2.00/pt)')
              : sym === 'MES'
                ? t('MES ($5.00/pt)')
                : t('MYM ($0.50/pt)')}
          </button>
        ))}
      </div>

      <div className="ss71-slider-grid">
        <div className="ss71-slider-field">
          <label htmlFor="ss71-acct">
            <span>{t('Account Equity')}</span>
            <span>${accountSize.toLocaleString()}</span>
          </label>
          <input
            id="ss71-acct"
            type="range"
            min={2000}
            max={50000}
            step={1000}
            value={accountSize}
            onChange={(e) => setAccountSize(Number(e.target.value))}
          />
        </div>

        <div className="ss71-slider-field">
          <label htmlFor="ss71-risk">
            <span>{t('Risk Budget %')}</span>
            <span>{riskPct.toFixed(2)}%</span>
          </label>
          <input
            id="ss71-risk"
            type="range"
            min={0.25}
            max={2.0}
            step={0.25}
            value={riskPct}
            onChange={(e) => setRiskPct(Number(e.target.value))}
          />
        </div>

        <div className="ss71-slider-field">
          <label htmlFor="ss71-entry">
            <span>{t('Entry Price (Synthetic)')}</span>
            <span>{entry.toFixed(2)}</span>
          </label>
          <input
            id="ss71-entry"
            type="range"
            min={100.0}
            max={107.0}
            step={0.5}
            value={entry}
            onChange={(e) => setEntry(Number(e.target.value))}
          />
        </div>

        <div className="ss71-slider-field">
          <label htmlFor="ss71-stop">
            <span>{t('Invalidation Stop')}</span>
            <span>{stop.toFixed(2)}</span>
          </label>
          <input
            id="ss71-stop"
            type="range"
            min={95.0}
            max={99.5}
            step={0.5}
            value={stop}
            onChange={(e) => setStop(Number(e.target.value))}
          />
        </div>

        <div className="ss71-slider-field">
          <label htmlFor="ss71-target">
            <span>{t('Untaken Target')}</span>
            <span>{target.toFixed(2)}</span>
          </label>
          <input
            id="ss71-target"
            type="range"
            min={107.5}
            max={114.0}
            step={0.5}
            value={target}
            onChange={(e) => setTarget(Number(e.target.value))}
          />
        </div>

        <div className="ss71-slider-field">
          <label htmlFor="ss71-slip">
            <span>{t('Slippage + Fees (pts)')}</span>
            <span>{slippage.toFixed(2)} pt</span>
          </label>
          <input
            id="ss71-slip"
            type="range"
            min={0}
            max={1.5}
            step={0.25}
            value={slippage}
            onChange={(e) => setSlippage(Number(e.target.value))}
          />
        </div>
      </div>

      <div className="ss71-metrics-grid">
        <div className="ss71-metric">
          <span className="ss71-metric-label">{t('Gross R : Net R')}</span>
          <span className="ss71-metric-value">{`${metrics.grossR.toFixed(2)}R : ${metrics.netR.toFixed(2)}R`}</span>
        </div>
        <div className="ss71-metric">
          <span className="ss71-metric-label">{t('Break-Even (Gross / Net)')}</span>
          <span className="ss71-metric-value">{`${metrics.breakEvenGrossPct.toFixed(1)}% / ${metrics.breakEvenNetPct.toFixed(1)}%`}</span>
        </div>
        <div className="ss71-metric">
          <span className="ss71-metric-label">{t('Max Micro Contracts')}</span>
          <span className="ss71-metric-value">{`${metrics.contracts} ${instrument}`}</span>
        </div>
        <div className="ss71-metric">
          <span className="ss71-metric-label">{t('Planned Risk / Net Reward')}</span>
          <span className="ss71-metric-value">{`$${metrics.actualDollarRisk.toFixed(0)} / $${metrics.actualDollarReward.toFixed(0)}`}</span>
        </div>
      </div>

      <figcaption>
        {t(
          'Educational sizing arithmetic only. Try sliding Entry from 102.0 up to 106.0 to watch how chasing into premium crushes Net R and inflates break-even frequency.',
        )}
      </figcaption>
    </figure>
  );
};

/* 15A. Stick-Figure Survival Guide Comic (3 Common Mistakes) */
const MistakesStickComic: React.FC = () => {
  const { t } = useTranslation();
  const panels = [
    {
      x: 16,
      title: 'Trap 1: Shorting Discount',
      line1: 'Selling NQ at 102 because it looks',
      line2: 'weak while YM and ES hold highs.',
      badge: 'Fix: Wait for OB/FVG reaction',
    },
    {
      x: 248,
      title: 'Trap 2: Chasing the Leader',
      line1: 'Buying YM at 112 premium right',
      line2: 'as consolidation stalls at resistance.',
      badge: 'Fix: Study lagging discount',
    },
    {
      x: 480,
      title: 'Trap 3: Fighting Decoupling',
      line1: 'Adding to a falling NQ long during',
      line2: 'a tech earnings shock sell-off.',
      badge: 'Fix: Respect fixed stop',
    },
  ];

  return (
    <figure className="ss71-figure" data-sick-sister-figure="mistakes-stick-comic">
      <div className="ss71-figure-head">
        <span className="ss71-figure-title">{t('Stick-Figure Survival Strip: Three Classic Sick Sister Traps')}</span>
        <span className="ss71-figure-meta">{t('Behavioral Error -> Disciplined Rule')}</span>
      </div>
      <svg
        className="ss71-svg"
        viewBox="0 0 712 215"
        role="img"
        aria-label={t('Three panel stick figure comic showing classic Sick Sister mistakes')}
      >
        <rect x={0} y={0} width={712} height={215} fill="var(--ss71-stage-bg)" />
        {panels.map((p, idx) => (
          <g key={p.title} transform={`translate(${p.x}, 16)`}>
            <rect x={0} y={0} width={216} height={182} rx={10} fill="var(--ss71-surface)" stroke="var(--ss71-coral-border)" />
            <text x={12} y={24} fontSize={11.5} fontWeight={700} fill="var(--ss71-coral)">{t(p.title)}</text>

            {/* Stick figure trader */}
            <g transform="translate(46, 54)">
              <circle cx={0} cy={8} r={7.5} fill="none" stroke="var(--ss71-ink)" strokeWidth={2.2} />
              <line x1={0} y1={16} x2={0} y2={36} stroke="var(--ss71-ink)" strokeWidth={2.2} />
              <line x1={0} y1={36} x2={-9} y2={52} stroke="var(--ss71-ink)" strokeWidth={2.2} />
              <line x1={0} y1={36} x2={9} y2={52} stroke="var(--ss71-ink)" strokeWidth={2.2} />
              <line x1={0} y1={22} x2={-11} y2={14} stroke="var(--ss71-ink)" strokeWidth={2.2} />
              <line x1={0} y1={22} x2={12} y2={14} stroke="var(--ss71-ink)" strokeWidth={2.2} />
            </g>

            {/* Mini chart inside each panel */}
            <rect x={84} y={42} width={118} height={66} rx={6} fill="var(--ss71-stage-bg)" stroke="var(--ss71-border)" />
            {idx === 0 && <path d="M 94 58 L 125 94 L 156 84 L 192 50" fill="none" stroke="var(--ss71-teal)" strokeWidth={2.4} />}
            {idx === 1 && <path d="M 94 94 L 138 50 L 166 56 L 192 94" fill="none" stroke="var(--ss71-coral)" strokeWidth={2.4} />}
            {idx === 2 && <path d="M 94 54 L 130 66 L 160 82 L 192 102" fill="none" stroke="var(--ss71-coral)" strokeWidth={2.6} />}

            <text x={12} y={128} fontSize={9.8} fill="var(--ss71-muted)">{t(p.line1)}</text>
            <text x={12} y={142} fontSize={9.8} fill="var(--ss71-muted)">{t(p.line2)}</text>

            <rect x={12} y={152} width={192} height={20} rx={5} fill="var(--ss71-teal-soft)" />
            <text x={108} y={166} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--ss71-teal)">
              {t(p.badge)}
            </text>
          </g>
        ))}
      </svg>
      <figcaption>
        {t('Visual reminder of the three fastest behavioral errors when comparing correlated indices.')}
      </figcaption>
    </figure>
  );
};

/* 15B. Visual Red-Line Invalidation Matrix */
const InvalidationMatrixSvg: React.FC = () => {
  const { t } = useTranslation();
  const triggers = [
    { x: 18, y: 18, code: 'Trigger 1', head: 'Discount OB Close-Through', body: 'Laggard closes decisively beneath distal discount low.' },
    { x: 356, y: 18, code: 'Trigger 2', head: 'Leader Structure Break', body: 'YM or ES breaks its own bullish swing structure.' },
    { x: 18, y: 112, code: 'Trigger 3', head: 'News / Spread Expansion', body: 'Unscheduled headline or macro shock widens spreads.' },
    { x: 356, y: 112, code: 'Trigger 4', head: 'Session Window Expiry', body: '11:00 NY passes without filling planned discount limit.' },
  ];

  return (
    <figure className="ss71-figure" data-sick-sister-figure="invalidation-matrix-svg">
      <div className="ss71-figure-head">
        <span className="ss71-figure-title">{t('Red-Line Invalidation Matrix: Four Automatic Abort Conditions')}</span>
        <span className="ss71-figure-meta">{t('Pre-Defined Exit Governance')}</span>
      </div>
      <svg
        className="ss71-svg"
        viewBox="0 0 700 206"
        role="img"
        aria-label={t('Four quadrant invalidation matrix for Sick Sister setups')}
      >
        <rect x={0} y={0} width={700} height={206} fill="var(--ss71-stage-bg)" />
        {triggers.map((tr) => (
          <g key={tr.code} transform={`translate(${tr.x}, ${tr.y})`}>
            <rect x={0} y={0} width={324} height={78} rx={10} fill="var(--ss71-surface)" stroke="var(--ss71-coral-border)" />
            <text x={14} y={22} fontSize={10} fontWeight={700} fill="var(--ss71-coral)">{t(tr.code)}</text>
            <text x={14} y={42} fontSize={12.5} fontWeight={700} fill="var(--ss71-ink)">{t(tr.head)}</text>
            <text x={14} y={62} fontSize={10.5} fill="var(--ss71-muted)">{t(tr.body)}</text>
          </g>
        ))}
      </svg>
      <figcaption>
        {t('Write these four abort lines into your journal before opening any replay bar so you never negotiate with a broken setup.')}
      </figcaption>
    </figure>
  );
};

/* 16A. Interactive 8-Item Pre-Trade Checklist */
const InteractiveChecklistFigure: React.FC<{
  items: { id: string; label: string; detail: string }[];
}> = ({ items }) => {
  const { t } = useTranslation();
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const completedCount = items.filter((item) => checked[item.id]).length;
  const allComplete = items.length > 0 && completedCount === items.length;

  return (
    <figure className="ss71-figure" data-sick-sister-figure="interactive-checklist">
      <div className="ss71-figure-head">
        <span className="ss71-figure-title">{t('Interactive 8-Point Sick Sister Qualification Checklist')}</span>
        <span className="ss71-figure-meta">
          {`${completedCount} / ${items.length} ${t('Verified')} · ${t(allComplete ? 'Qualified for Replay Log' : 'Incomplete')}`}
        </span>
      </div>

      <div className="ss71-controls">
        <button
          type="button"
          className="ss71-btn"
          onClick={() => setChecked({})}
        >
          <RotateCcw size={14} aria-hidden="true" />
          <span>{t('Clear Checklist')}</span>
        </button>
      </div>

      <ul className="ss71-checklist">
        {items.map((item) => {
          const isChecked = !!checked[item.id];
          return (
            <li key={item.id}>
              <button
                type="button"
                className="ss71-check-btn"
                aria-pressed={isChecked}
                onClick={() =>
                  setChecked((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                }
              >
                <span className="ss71-check-box" aria-hidden="true">
                  {isChecked ? '✓' : ''}
                </span>
                <span>
                  <span className="ss71-check-title">{t(item.label)}</span>
                  <span className="ss71-check-detail">{t(item.detail)}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <figcaption>
        {t('Click each criterion during bar-by-bar replay; all 8 boxes should be verified before logging a qualifying Sick Sister study.')}
      </figcaption>
    </figure>
  );
};

/* 16B. Replay & Journal 4-Step Flow Diagram */
const JournalFlowDiagram: React.FC = () => {
  const { t } = useTranslation();
  const steps = [
    { x: 16, num: '01', head: 'Lock Box Pre-Open', line1: 'Freeze YM/ES/NQ lines', line2: 'before 09:30 NY.' },
    { x: 188, num: '02', head: 'Rank Aligned Trio', line1: 'Score 2/2, 1/2, 0/2', line2: 'on identical clock.' },
    { x: 360, num: '03', head: 'Tag Study Type', line1: 'Separate Sick Sister', line2: 'from Double Purge.' },
    { x: 532, num: '04', head: 'Log Every Outcome', line1: 'Include unfilled orders,', line2: 'slippage & stop-outs.' },
  ];

  return (
    <figure className="ss71-figure" data-sick-sister-figure="journal-flow-diagram">
      <div className="ss71-figure-head">
        <span className="ss71-figure-title">{t('Replay Protocol: 4-Stage Objective Journaling Workflow')}</span>
        <span className="ss71-figure-meta">{t('Eliminating Hindsight Bias')}</span>
      </div>
      <svg
        className="ss71-svg"
        viewBox="0 0 704 148"
        role="img"
        aria-label={t('Four stage objective replay and journaling workflow diagram')}
      >
        <rect x={0} y={0} width={704} height={148} fill="var(--ss71-stage-bg)" />
        {steps.map((s, idx) => (
          <g key={s.num}>
            <rect x={s.x} y={20} width={156} height={108} rx={10} fill="var(--ss71-surface)" stroke="var(--ss71-indigo-border)" />
            <text x={s.x + 12} y={42} fontSize={12} fontWeight={700} fill="var(--ss71-indigo)">{s.num}</text>
            <text x={s.x + 12} y={64} fontSize={11.5} fontWeight={700} fill="var(--ss71-ink)">{t(s.head)}</text>
            <text x={s.x + 12} y={86} fontSize={10} fill="var(--ss71-muted)">{t(s.line1)}</text>
            <text x={s.x + 12} y={102} fontSize={10} fill="var(--ss71-muted)">{t(s.line2)}</text>
            {idx < 3 && (
              <path
                d={`M ${s.x + 158} 74 L ${s.x + 170} 74`}
                stroke="var(--ss71-teal)"
                strokeWidth={2.4}
              />
            )}
          </g>
        ))}
      </svg>
      <figcaption>
        {t('Keep your sample honest: every chart reviewed during bar-by-bar replay must preserve failed catch-ups and missed limits equally with winners.')}
      </figcaption>
    </figure>
  );
};

/* 17. Visual Concept Map Connecting Key Glossary Concepts */
const GlossaryConceptMap: React.FC = () => {
  const { t } = useTranslation();
  const nodes = [
    { x: 18, y: 24, w: 152, h: 64, title: 'Correlated Trio', sub: 'YM · ES · NQ', tone: 'var(--ss71-indigo)', bg: 'var(--ss71-indigo-soft)' },
    { x: 194, y: 24, w: 152, h: 64, title: 'Sick Sister', sub: 'Lagging Market', tone: 'var(--ss71-coral)', bg: 'var(--ss71-coral-soft)' },
    { x: 370, y: 24, w: 152, h: 64, title: 'Discount Array', sub: 'OB + FVG < 50%', tone: 'var(--ss71-teal)', bg: 'var(--ss71-teal-soft)' },
    { x: 546, y: 24, w: 140, h: 64, title: 'Nearer Target', sub: 'Untaken High + Stop', tone: 'var(--ss71-amber)', bg: 'var(--ss71-amber-soft)' },
  ];

  return (
    <figure className="ss71-figure" data-sick-sister-figure="glossary-concept-map">
      <div className="ss71-figure-head">
        <span className="ss71-figure-title">{t('Visual Concept Map: How Selection, Arrays, and Sweeps Connect')}</span>
        <span className="ss71-figure-meta">{t('Selection -> Location -> Optional Sweep Filter -> Risk')}</span>
      </div>
      <svg
        className="ss71-svg"
        viewBox="0 0 704 166"
        role="img"
        aria-label={t('Concept map connecting Correlated Trio, Sick Sister, Discount Array, and Nearer Target')}
      >
        <rect x={0} y={0} width={704} height={166} fill="var(--ss71-stage-bg)" />
        {nodes.map((n, idx) => (
          <g key={n.title}>
            <rect x={n.x} y={n.y} width={n.w} height={n.h} rx={10} fill={n.bg} stroke={n.tone} strokeWidth={1.5} />
            <text x={n.x + n.w / 2} y={n.y + 28} textAnchor="middle" fontSize={12} fontWeight={700} fill={n.tone}>
              {t(n.title)}
            </text>
            <text x={n.x + n.w / 2} y={n.y + 48} textAnchor="middle" fontSize={10.5} fill="var(--ss71-ink)">
              {t(n.sub)}
            </text>
            {idx < 3 && (
              <line x1={n.x + n.w + 2} y1={56} x2={n.x + n.w + 22} y2={56} stroke="var(--ss71-muted)" strokeWidth={2} />
            )}
          </g>
        ))}

        {/* Bottom branch: Optional Research Variation */}
        <rect x={165} y={108} width={374} height={42} rx={8} fill="var(--ss71-surface)" stroke="var(--ss71-coral-border)" strokeDasharray="5 4" />
        <text x={352} y={133} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--ss71-coral)">
          {t('Separate Research Variation: Two-Sided Sweep (Double Purge) Filter')}
        </text>
        <line x1={352} y1={88} x2={352} y2={108} stroke="var(--ss71-coral)" strokeWidth={1.6} strokeDasharray="3 3" />
      </svg>
      <figcaption>
        {t('Keep the four-step core selection chain cleanly separated from the optional two-sided sweep research variation.')}
      </figcaption>
    </figure>
  );
};

export const SickSisterVisual: React.FC<SickSisterVisualProps> = ({
  visualId,
  staticOnly = false,
  checklistItems = [],
}) => {
  switch (visualId) {
    case 'trio-racer-comic':
      return <TrioRacerComic />;
    case 'may-2023-scoreboard':
      return <May2023Scoreboard />;
    case 'motion-study-3d':
      return <SickSisterScene staticOnly={staticOnly} />;
    case 'sick-sister-vs-smt-atlas':
      return <SickSisterVsSmtAtlas />;
    case 'trio-ranker-lab':
      return <TrioRankerLab />;
    case 'regime-filter-map':
      return <RegimeFilterMap />;
    case 'discount-entry-anatomy':
      return <DiscountEntryAnatomy />;
    case 'double-purge-sequencer':
      return <DoublePurgeSequencer />;
    case 'combined-blueprint-svg':
      return <CombinedBlueprintSvg />;
    case 'forex-vs-futures-atlas':
      return <ForexVsFuturesAtlas />;
    case 'ny-session-clock-map':
      return <NySessionClockMap />;
    case 'case-study-bullish-nq':
      return <CaseStudyBullishNq />;
    case 'case-study-bearish-failure':
      return <CaseStudyBearishFailure />;
    case 'risk-math-calculator':
      return <RiskMathCalculator />;
    case 'mistakes-stick-comic':
      return <MistakesStickComic />;
    case 'invalidation-matrix-svg':
      return <InvalidationMatrixSvg />;
    case 'interactive-checklist':
      return <InteractiveChecklistFigure items={checklistItems} />;
    case 'journal-flow-diagram':
      return <JournalFlowDiagram />;
    case 'glossary-concept-map':
      return <GlossaryConceptMap />;
    default:
      return null;
  }
};
