import React, { useEffect, useId, useState } from 'react';
import {
  BarChart2,
  CheckSquare,
  Layers,
  Pause,
  Play,
  PlayCircle,
  RotateCcw,
  SkipForward,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { calculateImbalanceMetrics } from '../utils/imbalanceRebalancingMath';

export const ImbalanceRebalancingHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ir-card" data-ir-figure="hero">
      <div className="ir-card-head">
        <div className="ir-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Balanced Two-Sided Auction vs. One-Sided Price Imbalance')}</span>
        </div>
        <span className="ir-badge">{t('Synthetic Illustration')}</span>
      </div>
      <svg
        viewBox="0 0 720 250"
        className="ir-svg"
        role="img"
        aria-label={t('Two-sided auction compared with one-sided displacement imbalance')}
      >
        {/* Left field: Balanced Auction + Volume Profile Histogram */}
        <rect x="14" y="14" width="336" height="222" rx="10" fill="var(--ir-paper)" stroke="var(--ir-border)" />
        <rect x="28" y="26" width="308" height="28" rx="6" fill="var(--ir-accent-soft)" />
        <text x="182" y="45" textAnchor="middle" fill="var(--ir-ink)" fontSize="13" fontWeight="700">
          {t('1. Two-Sided Auction (Balanced)')}
        </text>

        {/* Fair Value zone */}
        <rect x="40" y="92" width="210" height="58" rx="4" fill="var(--ir-accent-soft)" stroke="var(--ir-accent)" strokeDasharray="4 4" />
        <line x1="40" y1="121" x2="250" y2="121" stroke="var(--ir-accent)" strokeWidth="1.5" strokeDasharray="3 3" />
        <text x="328" y="82" textAnchor="end" fill="var(--ir-accent)" fontSize="10" fontWeight="700" className="mono">
          {t('Fair Value ~100.00')}
        </text>

        {/* Bell-curve Auction Volume Profile bars on right of left panel */}
        {[
          { y: 92, w: 18 },
          { y: 103, w: 34 },
          { y: 114, w: 50 },
          { y: 125, w: 42 },
          { y: 136, w: 24 },
        ].map((row, idx) => (
          <rect
            key={idx}
            x={268}
            y={row.y}
            width={row.w}
            height="8"
            rx="2"
            fill="var(--ir-accent)"
            fillOpacity="0.45"
          />
        ))}

        {/* 4 Overlapping Candles */}
        <line x1="72" y1="90" x2="72" y2="148" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="62" y="103" width="20" height="32" rx="2" fill="var(--ir-emerald)" />

        <line x1="118" y1="94" x2="118" y2="146" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="108" y="105" width="20" height="28" rx="2" fill="var(--ir-crimson)" />

        <line x1="164" y1="92" x2="164" y2="149" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="154" y="106" width="20" height="29" rx="2" fill="var(--ir-emerald)" />

        <line x1="210" y1="96" x2="210" y2="147" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="200" y="108" width="20" height="26" rx="2" fill="var(--ir-crimson)" />

        <text x="182" y="186" textAnchor="middle" fill="var(--ir-ink)" fontSize="11.5" fontWeight="600">
          {t('Wicks and bodies overlap smoothly')}
        </text>
        <text x="182" y="206" textAnchor="middle" fill="var(--ir-muted)" fontSize="11">
          {t('Active bids and asks absorb order flow')}
        </text>

        {/* Right field: One-Sided Imbalance */}
        <rect x="370" y="14" width="336" height="222" rx="10" fill="var(--ir-paper)" stroke="var(--ir-border)" />
        <rect x="384" y="26" width="308" height="28" rx="6" fill="var(--ir-emerald-soft)" />
        <text x="538" y="45" textAnchor="middle" fill="var(--ir-ink)" fontSize="13" fontWeight="700">
          {t('2. One-Sided Displacement (Imbalance)')}
        </text>

        {/* Highlighted BISI band between C1 High (148) and C3 Low (98) */}
        <rect x="462" y="98" width="222" height="50" fill="var(--ir-emerald-soft)" stroke="var(--ir-emerald)" strokeWidth="1.2" />
        <line x1="462" y1="123" x2="684" y2="123" stroke="var(--ir-cyan)" strokeWidth="1.6" strokeDasharray="5 3" />

        {/* C1 */}
        <line x1="418" y1="148" x2="418" y2="176" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="408" y="154" width="20" height="18" rx="2" fill="var(--ir-emerald)" />

        {/* C2 Displacement */}
        <line x1="472" y1="74" x2="472" y2="164" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="460" y="82" width="24" height="74" rx="2" fill="var(--ir-emerald)" />

        {/* C3 */}
        <line x1="526" y1="68" x2="526" y2="98" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="516" y="74" width="20" height="18" rx="2" fill="var(--ir-emerald)" />

        <text x="678" y="114" textAnchor="end" fill="var(--ir-emerald)" fontSize="11" fontWeight="700" className="mono">
          {t('BISI: 100.00–102.40')}
        </text>
        <text x="678" y="138" textAnchor="end" fill="var(--ir-cyan)" fontSize="11" fontWeight="700" className="mono">
          {t('50% CE = 101.20')}
        </text>

        <text x="538" y="186" textAnchor="middle" fill="var(--ir-ink)" fontSize="11.5" fontWeight="600">
          {t('C1 High & C3 Low fail to overlap')}
        </text>
        <text x="538" y="206" textAnchor="middle" fill="var(--ir-muted)" fontSize="11">
          {t('Fast discovery leaves a visible price gap')}
        </text>
      </svg>
      <figcaption className="ir-caption">
        {t('Synthetic comparison: balanced auctions show overlapping bars around value, whereas rapid one-sided displacement leaves a measurable three-candle gap.')}
      </figcaption>
    </figure>
  );
};

export const ImbalanceRebalancingBisiSibiDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ir-card" data-ir-figure="bisi-sibi">
      <div className="ir-card-head">
        <div className="ir-card-title">
          <BarChart2 size={16} aria-hidden="true" />
          <span>{t('3-Candle Measurement: BISI (Bullish) vs. SIBI (Bearish)')}</span>
        </div>
        <span className="ir-badge">{t('Synthetic Scale')}</span>
      </div>
      <svg
        viewBox="0 0 720 268"
        className="ir-svg"
        role="img"
        aria-label={t('BISI and SIBI three candle anatomy diagram')}
      >
        {/* Left panel: BISI */}
        <rect x="14" y="14" width="336" height="240" rx="10" fill="var(--ir-paper)" stroke="var(--ir-border)" />
        <text x="182" y="40" textAnchor="middle" fill="var(--ir-ink)" fontSize="13.5" fontWeight="700">
          {t('BISI — Bullish Imbalance')}
        </text>

        {/* Gap zone + orthogonal caliper */}
        <rect x="48" y="106" width="144" height="58" fill="var(--ir-emerald-soft)" stroke="var(--ir-emerald)" strokeWidth="1.2" />
        <line x1="48" y1="135" x2="210" y2="135" stroke="var(--ir-cyan)" strokeWidth="1.6" strokeDasharray="4 3" />
        <path d="M196 106 h8 v58 h-8" fill="none" stroke="var(--ir-emerald)" strokeWidth="1.5" />

        {/* C1 */}
        <line x1="64" y1="164" x2="64" y2="200" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="54" y="172" width="20" height="20" rx="2" fill="var(--ir-emerald)" />
        <text x="64" y="217" textAnchor="middle" fill="var(--ir-muted)" fontSize="10.5" className="mono">C1</text>

        {/* C2 */}
        <line x1="112" y1="74" x2="112" y2="184" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="100" y="84" width="24" height="88" rx="2" fill="var(--ir-emerald)" />
        <text x="112" y="217" textAnchor="middle" fill="var(--ir-muted)" fontSize="10.5" className="mono">C2</text>

        {/* C3 */}
        <line x1="160" y1="64" x2="160" y2="106" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="150" y="72" width="20" height="24" rx="2" fill="var(--ir-emerald)" />
        <text x="160" y="217" textAnchor="middle" fill="var(--ir-muted)" fontSize="10.5" className="mono">C3</text>

        {/* Right callout annotations for BISI */}
        <text x="214" y="109" fill="var(--ir-emerald)" fontSize="11" fontWeight="700" className="mono">102.40</text>
        <text x="214" y="122" fill="var(--ir-muted)" fontSize="10">{t('C3 Low (Proximal)')}</text>
        <text x="214" y="139" fill="var(--ir-cyan)" fontSize="11" fontWeight="700" className="mono">101.20 (50% CE)</text>
        <text x="214" y="166" fill="var(--ir-emerald)" fontSize="11" fontWeight="700" className="mono">100.00</text>
        <text x="214" y="179" fill="var(--ir-muted)" fontSize="10">{t('C1 High (Distal)')}</text>
        <text x="182" y="240" textAnchor="middle" fill="var(--ir-muted)" fontSize="10.5">
          {t('Condition: C3 Low > C1 High')}
        </text>

        {/* Right panel: SIBI */}
        <rect x="370" y="14" width="336" height="240" rx="10" fill="var(--ir-paper)" stroke="var(--ir-border)" />
        <text x="538" y="40" textAnchor="middle" fill="var(--ir-ink)" fontSize="13.5" fontWeight="700">
          {t('SIBI — Bearish Imbalance')}
        </text>

        {/* Gap zone + orthogonal caliper */}
        <rect x="404" y="96" width="144" height="58" fill="var(--ir-crimson-soft)" stroke="var(--ir-crimson)" strokeWidth="1.2" />
        <line x1="404" y1="125" x2="566" y2="125" stroke="var(--ir-cyan)" strokeWidth="1.6" strokeDasharray="4 3" />
        <path d="M552 96 h8 v58 h-8" fill="none" stroke="var(--ir-crimson)" strokeWidth="1.5" />

        {/* C1 */}
        <line x1="420" y1="62" x2="420" y2="96" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="410" y="68" width="20" height="20" rx="2" fill="var(--ir-crimson)" />
        <text x="420" y="217" textAnchor="middle" fill="var(--ir-muted)" fontSize="10.5" className="mono">C1</text>

        {/* C2 */}
        <line x1="468" y1="76" x2="468" y2="186" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="456" y="86" width="24" height="88" rx="2" fill="var(--ir-crimson)" />
        <text x="468" y="217" textAnchor="middle" fill="var(--ir-muted)" fontSize="10.5" className="mono">C2</text>

        {/* C3 */}
        <line x1="516" y1="154" x2="516" y2="196" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="506" y="164" width="20" height="22" rx="2" fill="var(--ir-crimson)" />
        <text x="516" y="217" textAnchor="middle" fill="var(--ir-muted)" fontSize="10.5" className="mono">C3</text>

        {/* Right callout annotations for SIBI */}
        <text x="570" y="99" fill="var(--ir-crimson)" fontSize="11" fontWeight="700" className="mono">104.00</text>
        <text x="570" y="112" fill="var(--ir-muted)" fontSize="10">{t('C1 Low (Distal)')}</text>
        <text x="570" y="129" fill="var(--ir-cyan)" fontSize="11" fontWeight="700" className="mono">102.80 (50% CE)</text>
        <text x="570" y="156" fill="var(--ir-crimson)" fontSize="11" fontWeight="700" className="mono">101.60</text>
        <text x="570" y="169" fill="var(--ir-muted)" fontSize="10">{t('C3 High (Proximal)')}</text>
        <text x="538" y="240" textAnchor="middle" fill="var(--ir-muted)" fontSize="10.5">
          {t('Condition: C3 High < C1 Low')}
        </text>
      </svg>
      <figcaption className="ir-caption">
        {t('Proximal edge = first boundary touched during a pullback. Distal edge = opposite boundary where a candle body close signals invalidation.')}
      </figcaption>
    </figure>
  );
};

export const ImbalanceRebalancingBprDiagram: React.FC = () => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  return (
    <figure className="ir-card" data-ir-figure="bpr">
      <div className="ir-card-head">
        <div className="ir-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Balanced Price Range (BPR): Opposing SIBI + BISI Overlap')}</span>
        </div>
        <span className="ir-badge">{t('Synthetic Overlap')}</span>
      </div>
      <svg
        viewBox="0 0 720 245"
        className="ir-svg"
        role="img"
        aria-label={t('Balanced Price Range created by overlapping bearish SIBI and bullish BISI')}
      >
        <defs>
          <pattern id={`bpr-hatch-${uid}`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="var(--ir-accent)" strokeWidth="1.5" strokeOpacity="0.35" />
          </pattern>
        </defs>
        <rect x="14" y="14" width="692" height="217" rx="10" fill="var(--ir-paper)" stroke="var(--ir-border)" />

        {/* SIBI full band (101.00 - 103.50) */}
        <rect x="44" y="68" width="400" height="100" rx="4" fill="var(--ir-crimson-soft)" stroke="var(--ir-crimson)" strokeDasharray="4 3" />
        {/* BISI full band (101.80 - 104.20) */}
        <rect x="210" y="42" width="234" height="94" rx="4" fill="var(--ir-emerald-soft)" stroke="var(--ir-emerald)" strokeDasharray="4 3" />
        {/* BPR Overlap band (101.80 - 103.50) */}
        <rect x="210" y="68" width="234" height="68" rx="4" fill={`url(#bpr-hatch-${uid})`} stroke="var(--ir-accent)" strokeWidth="2" />
        <line x1="210" y1="102" x2="444" y2="102" stroke="var(--ir-amber)" strokeWidth="1.8" strokeDasharray="5 3" />

        {/* Bearish leg candles */}
        <line x1="78" y1="48" x2="78" y2="72" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="69" y="52" width="18" height="16" rx="2" fill="var(--ir-crimson)" />
        <line x1="120" y1="62" x2="120" y2="178" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="109" y="70" width="22" height="96" rx="2" fill="var(--ir-crimson)" />
        <line x1="162" y1="168" x2="162" y2="196" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="153" y="172" width="18" height="18" rx="2" fill="var(--ir-crimson)" />

        {/* Bullish reversal leg candles */}
        <line x1="238" y1="136" x2="238" y2="180" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="229" y="142" width="18" height="28" rx="2" fill="var(--ir-emerald)" />
        <line x1="286" y1="36" x2="286" y2="148" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="275" y="46" width="22" height="94" rx="2" fill="var(--ir-emerald)" />
        <line x1="334" y1="26" x2="334" y2="46" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="325" y="29" width="18" height="14" rx="2" fill="var(--ir-emerald)" />

        {/* Pullback test into BPR */}
        <line x1="388" y1="52" x2="388" y2="108" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="379" y="58" width="18" height="36" rx="2" fill="var(--ir-crimson)" />
        <line x1="426" y1="40" x2="426" y2="104" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="417" y="46" width="18" height="46" rx="2" fill="var(--ir-emerald)" />
        <circle cx="388" cy="102" r="4.5" fill="var(--ir-amber)" />

        {/* Right annotation panel */}
        <rect x="466" y="34" width="220" height="176" rx="8" fill="var(--ir-surface)" stroke="var(--ir-border)" />
        <text x="480" y="58" fill="var(--ir-crimson)" fontSize="11.5" fontWeight="700" className="mono">
          {t('SIBI: 101.00 – 103.50')}
        </text>
        <text x="480" y="82" fill="var(--ir-emerald)" fontSize="11.5" fontWeight="700" className="mono">
          {t('BISI: 101.80 – 104.20')}
        </text>
        <line x1="480" y1="96" x2="672" y2="96" stroke="var(--ir-border)" />
        <text x="480" y="118" fill="var(--ir-accent)" fontSize="12" fontWeight="700">
          {t('BPR Overlap Interval')}
        </text>
        <text x="480" y="138" fill="var(--ir-ink)" fontSize="12" fontWeight="700" className="mono">
          101.80 – 103.50
        </text>
        <text x="480" y="158" fill="var(--ir-amber)" fontSize="11.5" fontWeight="600" className="mono">
          {t('Midpoint: 102.65')}
        </text>
        <text x="480" y="182" fill="var(--ir-muted)" fontSize="10.5">
          {t('Width = 1.70 (refined band)')}
        </text>
      </svg>
      <figcaption className="ir-caption">
        {t('A Balanced Price Range isolates the exact intersection where two rapid opposing displacements passed through the same prices.')}
      </figcaption>
    </figure>
  );
};

export const ImbalanceRebalancingTaxonomyDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ir-card" data-ir-figure="taxonomy">
      <div className="ir-card-head">
        <div className="ir-card-title">
          <TrendingUp size={16} aria-hidden="true" />
          <span>{t('Gap Taxonomy: Breakaway vs. Measuring vs. Exhaustion Outcomes')}</span>
        </div>
        <span className="ir-badge">{t('3 Outcome Branches')}</span>
      </div>
      <svg
        viewBox="0 0 720 232"
        className="ir-svg"
        role="img"
        aria-label={t('Breakaway, Measuring, and Exhaustion gap behavior comparison')}
      >
        {/* 1. Breakaway */}
        <rect x="14" y="14" width="220" height="204" rx="10" fill="var(--ir-paper)" stroke="var(--ir-border)" />
        <rect x="26" y="26" width="196" height="26" rx="6" fill="var(--ir-cyan-soft)" />
        <text x="124" y="44" textAnchor="middle" fill="var(--ir-cyan)" fontSize="12.5" fontWeight="700">
          {t('1. Breakaway Gap')}
        </text>
        <rect x="34" y="118" width="180" height="24" fill="var(--ir-cyan-soft)" stroke="var(--ir-cyan)" strokeDasharray="3 3" />
        {/* Miniature OHLC candles bypassing above */}
        <rect x="44" y="144" width="12" height="16" rx="1.5" fill="var(--ir-cyan)" />
        <rect x="78" y="100" width="12" height="34" rx="1.5" fill="var(--ir-cyan)" />
        <rect x="112" y="84" width="12" height="22" rx="1.5" fill="var(--ir-cyan)" />
        <rect x="146" y="70" width="12" height="18" rx="1.5" fill="var(--ir-cyan)" />
        <rect x="180" y="58" width="12" height="18" rx="1.5" fill="var(--ir-cyan)" />
        <text x="124" y="180" textAnchor="middle" fill="var(--ir-ink)" fontSize="11" fontWeight="600">
          {t('Leaves range after MSS/BOS')}
        </text>
        <text x="124" y="198" textAnchor="middle" fill="var(--ir-muted)" fontSize="10.5">
          {t('Often bypassed completely')}
        </text>

        {/* 2. Measuring */}
        <rect x="250" y="14" width="220" height="204" rx="10" fill="var(--ir-paper)" stroke="var(--ir-border)" />
        <rect x="262" y="26" width="196" height="26" rx="6" fill="var(--ir-emerald-soft)" />
        <text x="360" y="44" textAnchor="middle" fill="var(--ir-emerald)" fontSize="12.5" fontWeight="700">
          {t('2. Measuring Gap')}
        </text>
        <rect x="270" y="108" width="180" height="34" fill="var(--ir-emerald-soft)" stroke="var(--ir-emerald)" />
        <line x1="270" y1="125" x2="450" y2="125" stroke="var(--ir-cyan)" strokeWidth="1.4" strokeDasharray="4 3" />
        {/* Miniature OHLC candles dipping to CE and continuing */}
        <rect x="280" y="144" width="12" height="16" rx="1.5" fill="var(--ir-emerald)" />
        <rect x="312" y="96" width="12" height="38" rx="1.5" fill="var(--ir-emerald)" />
        <line x1="350" y1="92" x2="350" y2="127" stroke="var(--ir-crimson)" strokeWidth="1.6" />
        <rect x="344" y="98" width="12" height="20" rx="1.5" fill="var(--ir-crimson)" />
        <circle cx="350" cy="125" r="3.5" fill="var(--ir-cyan)" />
        <rect x="382" y="84" width="12" height="30" rx="1.5" fill="var(--ir-emerald)" />
        <rect x="416" y="64" width="12" height="26" rx="1.5" fill="var(--ir-emerald)" />
        <text x="360" y="180" textAnchor="middle" fill="var(--ir-ink)" fontSize="11" fontWeight="600">
          {t('Mid-trend continuation')}
        </text>
        <text x="360" y="198" textAnchor="middle" fill="var(--ir-muted)" fontSize="10.5">
          {t('Pulls back to 50% CE & holds')}
        </text>

        {/* 3. Exhaustion */}
        <rect x="486" y="14" width="220" height="204" rx="10" fill="var(--ir-paper)" stroke="var(--ir-border)" />
        <rect x="498" y="26" width="196" height="26" rx="6" fill="var(--ir-crimson-soft)" />
        <text x="596" y="44" textAnchor="middle" fill="var(--ir-crimson)" fontSize="12.5" fontWeight="700">
          {t('3. Exhaustion Gap')}
        </text>
        <rect x="506" y="94" width="180" height="30" fill="var(--ir-crimson-soft)" stroke="var(--ir-crimson)" />
        {/* Miniature OHLC candles climaxing and breaking through */}
        <rect x="518" y="128" width="12" height="18" rx="1.5" fill="var(--ir-emerald)" />
        <rect x="550" y="74" width="12" height="34" rx="1.5" fill="var(--ir-emerald)" />
        <rect x="584" y="82" width="12" height="54" rx="1.5" fill="var(--ir-crimson)" />
        <rect x="618" y="124" width="12" height="24" rx="1.5" fill="var(--ir-crimson)" />
        <rect x="652" y="138" width="12" height="22" rx="1.5" fill="var(--ir-crimson)" />
        <text x="596" y="180" textAnchor="middle" fill="var(--ir-ink)" fontSize="11" fontWeight="600">
          {t('Late climax into HTF liquidity')}
        </text>
        <text x="596" y="198" textAnchor="middle" fill="var(--ir-muted)" fontSize="10.5">
          {t('Full fill → Breach / IFVG flip')}
        </text>
      </svg>
      <figcaption className="ir-caption">
        {t('Context separates breakaway bypasses from measuring continuation pullbacks and late-trend exhaustion failures.')}
      </figcaption>
    </figure>
  );
};

export const ImbalanceRebalancingAnimatedSequence: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(staticOnly ? 3 : 0);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (staticOnly) return;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const sync = () => {
      setReduced(mq.matches);
      if (mq.matches) {
        setPlaying(false);
        setStep(3);
      }
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [staticOnly]);

  useEffect(() => {
    if (staticOnly || !playing || reduced) return;
    const timer = setInterval(() => {
      setStep((s) => (s + 1) % 4);
    }, 1500);
    return () => clearInterval(timer);
  }, [staticOnly, playing, reduced]);

  const stages = [
    {
      label: '1. Displacement Prints Gap',
      desc: 'Rapid buying pushes Candle 2 higher so Candle 3 Low (102.40) stays above Candle 1 High (100.00), forming a 2.40-point BISI.',
    },
    {
      label: '2. Initiative Flow Cools',
      desc: 'After reaching 104.20, aggressive buying pauses and short-term profit taking rotates price back toward the proximal edge (102.40).',
    },
    {
      label: '3. 50% CE Rebalance Test',
      desc: 'Price dips to Consequent Encroachment (101.20), testing resting passive bids without closing below the distal 100.00 boundary.',
    },
    {
      label: '4. Continuation or Breach',
      desc: 'If resting demand absorbs the pullback, trend resumes above 104.20; if a body closes below 100.00, the BISI invalidates into an IFVG.',
    },
  ];

  const activeStep = staticOnly ? 3 : step;

  return (
    <figure className="ir-card" data-ir-figure="sequence">
      <div className="ir-card-head">
        <div className="ir-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('4-Stage Imbalance & Rebalancing Cycle')}</span>
        </div>
        {!staticOnly && (
          <div className="ir-btn-row">
            {stages.map((s, idx) => (
              <button
                key={s.label}
                type="button"
                className={`ir-btn ${activeStep === idx ? 'is-active' : ''}`}
                aria-pressed={activeStep === idx}
                onClick={() => {
                  setPlaying(false);
                  setStep(idx);
                }}
              >
                {t(`Stage ${idx + 1}`)}
              </button>
            ))}
            <button
              type="button"
              className="ir-btn"
              disabled={reduced}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button
              type="button"
              className="ir-btn"
              onClick={() => {
                setPlaying(false);
                setStep((s) => (s + 1) % 4);
              }}
            >
              <SkipForward size={13} aria-hidden="true" />
              <span>{t('Step')}</span>
            </button>
            <button
              type="button"
              className="ir-btn"
              onClick={() => {
                setPlaying(false);
                setStep(0);
              }}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
      </div>

      <svg
        viewBox="0 0 720 176"
        className="ir-svg"
        role="img"
        aria-label={t('Four stage imbalance and rebalancing progression')}
      >
        <rect x="14" y="10" width="692" height="156" rx="10" fill="var(--ir-paper)" stroke="var(--ir-border)" />
        {/* BISI Band */}
        <rect x="112" y="72" width="510" height="50" fill="var(--ir-emerald-soft)" stroke="var(--ir-emerald)" strokeWidth="1" />
        <line x1="112" y1="97" x2="622" y2="97" stroke="var(--ir-cyan)" strokeWidth="1.5" strokeDasharray="4 3" />
        <text x="692" y="76" textAnchor="end" fill="var(--ir-emerald)" fontSize="10.5" fontWeight="700" className="mono">102.40</text>
        <text x="692" y="101" textAnchor="end" fill="var(--ir-cyan)" fontSize="10.5" fontWeight="700" className="mono">101.20 CE</text>
        <text x="692" y="125" textAnchor="end" fill="var(--ir-emerald)" fontSize="10.5" fontWeight="700" className="mono">100.00</text>

        {/* Stage 1 Candles */}
        <line x1="79" y1="118" x2="79" y2="148" stroke="var(--ir-emerald)" strokeWidth="2" />
        <rect x="70" y="122" width="18" height="20" rx="2" fill="var(--ir-emerald)" />
        <line x1="143" y1="48" x2="143" y2="128" stroke="var(--ir-emerald)" strokeWidth="2" />
        <rect x="132" y="54" width="22" height="68" rx="2" fill="var(--ir-emerald)" />
        <line x1="203" y1="36" x2="203" y2="72" stroke="var(--ir-emerald)" strokeWidth="2" />
        <rect x="194" y="44" width="18" height="24" rx="2" fill="var(--ir-emerald)" />

        {/* Stage 2 Pullback starts */}
        {activeStep >= 1 && (
          <g>
            <line x1="274" y1="28" x2="274" y2="60" stroke="var(--ir-amber)" strokeWidth="2" />
            <rect x="265" y="34" width="18" height="20" rx="2" fill="var(--ir-amber)" />
            <line x1="334" y1="48" x2="334" y2="82" stroke="var(--ir-amber)" strokeWidth="2" />
            <rect x="325" y="54" width="18" height="22" rx="2" fill="var(--ir-amber)" />
          </g>
        )}
        {/* Stage 3 CE Touch */}
        {activeStep >= 2 && (
          <g>
            <line x1="398" y1="70" x2="398" y2="104" stroke="var(--ir-accent)" strokeWidth="2" />
            <rect x="389" y="74" width="18" height="23" rx="2" fill="var(--ir-accent)" />
            <circle cx="398" cy="97" r="4.5" fill="var(--ir-cyan)" />
          </g>
        )}
        {/* Stage 4 Branching Outcomes */}
        {activeStep >= 3 && (
          <g>
            <path d="M408 97 L518 32" fill="none" stroke="var(--ir-emerald)" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M408 97 L518 148" fill="none" stroke="var(--ir-crimson)" strokeWidth="2.2" strokeDasharray="5 4" strokeLinecap="round" />
            <text x="526" y="36" fill="var(--ir-emerald)" fontSize="11" fontWeight="700">{t('Hold → Continue')}</text>
            <text x="526" y="152" fill="var(--ir-crimson)" fontSize="11" fontWeight="700">{t('Breach → IFVG')}</text>
          </g>
        )}
      </svg>

      <div className="ir-stage-desc">
        <strong>{t(stages[activeStep].label)}</strong>
        <span>{t(stages[activeStep].desc)}</span>
      </div>
    </figure>
  );
};

export const ImbalanceRebalancingCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [direction, setDirection] = useState<'bisi' | 'sibi'>('bisi');
  const [gapLow, setGapLow] = useState(100.0);
  const [gapHigh, setGapHigh] = useState(102.4);
  const [testPrice, setTestPrice] = useState(101.2);
  const [oppLow, setOppLow] = useState(100.6);
  const [oppHigh, setOppHigh] = useState(101.9);

  const metrics = calculateImbalanceMetrics(gapLow, gapHigh, direction, testPrice, oppLow, oppHigh, 2);

  const zoneLabels: Record<typeof metrics.penetrationZone, string> = {
    untested: 'Untested (0%)',
    shallow: 'Shallow Rebalance',
    'ce-zone': '50% CE Zone',
    deep: 'Deep / Full Fill',
    invalidated: 'Breached (>100%)',
  };

  const clampedBar = Math.min(100, Math.max(0, metrics.penetrationPct));

  return (
    <figure className="ir-card" data-ir-figure="calculator">
      <div className="ir-card-head">
        <div className="ir-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Rebalance Depth, 50% CE & BPR Overlap Calculator')}</span>
        </div>
        <span className="ir-badge">{t('Synthetic Sandbox')}</span>
      </div>

      {!staticOnly && (
        <div className="ir-calc-grid">
          <label className="ir-field">
            <span>{t('Imbalance Type')}</span>
            <select value={direction} onChange={(e) => setDirection(e.target.value as 'bisi' | 'sibi')}>
              <option value="bisi">{t('BISI (Bullish Gap)')}</option>
              <option value="sibi">{t('SIBI (Bearish Gap)')}</option>
            </select>
          </label>
          <label className="ir-field">
            <span>{t('Gap Low')}</span>
            <input type="number" step="0.05" value={gapLow} onChange={(e) => setGapLow(Number(e.target.value) || 0)} />
          </label>
          <label className="ir-field">
            <span>{t('Gap High')}</span>
            <input type="number" step="0.05" value={gapHigh} onChange={(e) => setGapHigh(Number(e.target.value) || 0)} />
          </label>
          <label className="ir-field">
            <span>{t('Test Pullback Price')}</span>
            <input type="number" step="0.05" value={testPrice} onChange={(e) => setTestPrice(Number(e.target.value) || 0)} />
          </label>
          <label className="ir-field">
            <span>{t('Opposing Gap Low')}</span>
            <input type="number" step="0.05" value={oppLow} onChange={(e) => setOppLow(Number(e.target.value) || 0)} />
          </label>
          <label className="ir-field">
            <span>{t('Opposing Gap High')}</span>
            <input type="number" step="0.05" value={oppHigh} onChange={(e) => setOppHigh(Number(e.target.value) || 0)} />
          </label>
        </div>
      )}

      <div className="ir-metrics-row">
        <div className="ir-metric">
          <div className="ir-metric-label">{t('50% Consequent Encroachment')}</div>
          <div className="ir-metric-val">
            <bdi dir="ltr">{metrics.ce50.toFixed(2)}</bdi>
          </div>
        </div>
        <div className="ir-metric">
          <div className="ir-metric-label">{t('25% / 75% Quartiles')}</div>
          <div className="ir-metric-val">
            <bdi dir="ltr">{metrics.q25.toFixed(2)} / {metrics.q75.toFixed(2)}</bdi>
          </div>
        </div>
        <div className="ir-metric">
          <div className="ir-metric-label">{t('Rebalance Penetration')}</div>
          <div className="ir-metric-val">
            <bdi dir="ltr">{metrics.penetrationPct.toFixed(1)}%</bdi> ({t(zoneLabels[metrics.penetrationZone])})
          </div>
        </div>
        <div className="ir-metric">
          <div className="ir-metric-label">{t('BPR Overlap Interval')}</div>
          <div className="ir-metric-val">
            {metrics.bprLow !== null && metrics.bprHigh !== null ? (
              <bdi dir="ltr">{metrics.bprLow.toFixed(2)} – {metrics.bprHigh.toFixed(2)}</bdi>
            ) : (
              t('No Overlap')
            )}
          </div>
        </div>
      </div>

      <div className="ir-depth-bar-wrap">
        <div className="ir-depth-bar-labels">
          <span>{t('0% Proximal')}</span>
          <span><bdi dir="ltr">50% CE ({metrics.ce50.toFixed(2)})</bdi></span>
          <span>{t('100% Distal')}</span>
        </div>
        <div className="ir-meter-track">
          <div className="ir-meter-fill" style={{ width: `${clampedBar}%` }} />
        </div>
      </div>
    </figure>
  );
};

export const ImbalanceRebalancingChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const items = [
    'Confirm strict 3-candle non-overlap (C3 Low > C1 High for BISI; C3 High < C1 Low for SIBI).',
    'Verify the imbalance aligns with higher-timeframe structure and a clear liquidity target.',
    'Classify context first: Breakaway (bypass risk), Measuring (CE candidate), or Exhaustion.',
    'Mark both the proximal edge, 50% Consequent Encroachment, and distal invalidation level.',
    'Check whether an opposing imbalance overlaps to narrow the zone into a BPR.',
    'Define your exit rule before entry—never assume a price gap guarantees a bounce or fill.',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const pct = Math.round((checked.filter(Boolean).length / items.length) * 100);

  return (
    <figure className="ir-card" data-ir-figure="checklist">
      <div className="ir-card-head">
        <div className="ir-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('6-Gate Pre-Session Rebalancing Checklist')}</span>
        </div>
        <span className="ir-badge"><bdi dir="ltr">{pct}%</bdi></span>
      </div>
      <div className="ir-checklist">
        {items.map((item, idx) => (
          <label key={item} className="ir-check-item">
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
      <div className="ir-meter-track">
        <div className="ir-meter-fill" style={{ width: `${pct}%` }} />
      </div>
    </figure>
  );
};
