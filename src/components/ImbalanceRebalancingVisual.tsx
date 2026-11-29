import React, { useState } from 'react';
import {
  Activity,
  BarChart2,
  CheckSquare,
  Layers,
  PlayCircle,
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
        viewBox="0 0 720 245"
        className="ir-svg"
        role="img"
        aria-label={t('Two-sided auction compared with one-sided displacement imbalance')}
      >
        {/* Left field: Balanced Auction */}
        <rect x="14" y="14" width="336" height="217" rx="10" fill="var(--rr-paper)" stroke="var(--ir-border)" />
        <rect x="28" y="28" width="308" height="28" rx="6" fill="#4f46e514" />
        <text x="182" y="47" textAnchor="middle" fill="var(--ir-ink)" fontSize="13" fontWeight="700">
          {t('1. Two-Sided Auction (Balanced)')}
        </text>

        {/* Fair Value zone */}
        <rect x="44" y="92" width="276" height="58" rx="4" fill="#4f46e510" stroke="#4f46e550" strokeDasharray="4 4" />
        <line x1="44" y1="121" x2="320" y2="121" stroke="#4f46e5" strokeWidth="1.5" strokeDasharray="3 3" />
        <text x="314" y="84" textAnchor="end" fill="#4f46e5" fontSize="10" fontWeight="600" className="mono">
          {t('Fair Value ~100.00')}
        </text>

        {/* 5 Overlapping Candles */}
        <line x1="78" y1="90" x2="78" y2="148" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="68" y="103" width="20" height="32" rx="2" fill="#059669" />

        <line x1="124" y1="94" x2="124" y2="146" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="114" y="105" width="20" height="28" rx="2" fill="#e11d48" />

        <line x1="170" y1="92" x2="170" y2="149" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="160" y="106" width="20" height="29" rx="2" fill="#059669" />

        <line x1="216" y1="96" x2="216" y2="147" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="206" y="108" width="20" height="26" rx="2" fill="#e11d48" />

        <text x="182" y="182" textAnchor="middle" fill="var(--ir-ink)" fontSize="11.5" fontWeight="600">
          {t('Wicks and bodies overlap smoothly')}
        </text>
        <text x="182" y="202" textAnchor="middle" fill="var(--ir-muted)" fontSize="11">
          {t('Active bids and asks absorb order flow')}
        </text>

        {/* Right field: One-Sided Imbalance */}
        <rect x="370" y="14" width="336" height="217" rx="10" fill="var(--rr-paper)" stroke="var(--ir-border)" />
        <rect x="384" y="28" width="308" height="28" rx="6" fill="#05966916" />
        <text x="538" y="47" textAnchor="middle" fill="var(--ir-ink)" fontSize="13" fontWeight="700">
          {t('2. One-Sided Displacement (Imbalance)')}
        </text>

        {/* Highlighted BISI band between C1 High (148) and C3 Low (98) */}
        <rect x="462" y="98" width="222" height="50" fill="#05966920" stroke="#059669" strokeWidth="1.2" />
        <line x1="462" y1="123" x2="684" y2="123" stroke="#0891b2" strokeWidth="1.6" strokeDasharray="5 3" />

        {/* C1 */}
        <line x1="418" y1="148" x2="418" y2="178" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="408" y="154" width="20" height="18" rx="2" fill="#059669" />

        {/* C2 Displacement */}
        <line x1="472" y1="74" x2="472" y2="164" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="460" y="82" width="24" height="74" rx="2" fill="#059669" />

        {/* C3 */}
        <line x1="526" y1="68" x2="526" y2="98" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="516" y="74" width="20" height="18" rx="2" fill="#059669" />

        <text x="678" y="114" textAnchor="end" fill="#059669" fontSize="11" fontWeight="700" className="mono">
          {t('BISI: 100.00–102.40')}
        </text>
        <text x="678" y="138" textAnchor="end" fill="#0891b2" fontSize="11" fontWeight="700" className="mono">
          {t('50% CE = 101.20')}
        </text>

        <text x="538" y="182" textAnchor="middle" fill="var(--ir-ink)" fontSize="11.5" fontWeight="600">
          {t('C1 High & C3 Low fail to overlap')}
        </text>
        <text x="538" y="202" textAnchor="middle" fill="var(--ir-muted)" fontSize="11">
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
        viewBox="0 0 720 265"
        className="ir-svg"
        role="img"
        aria-label={t('BISI and SIBI three candle anatomy diagram')}
      >
        {/* Left panel: BISI */}
        <rect x="14" y="14" width="336" height="237" rx="10" fill="var(--rr-paper)" stroke="var(--ir-border)" />
        <text x="182" y="40" textAnchor="middle" fill="var(--ir-ink)" fontSize="13.5" fontWeight="700">
          {t('BISI — Bullish Imbalance')}
        </text>

        {/* Gap zone */}
        <rect x="48" y="106" width="144" height="58" fill="#05966920" stroke="#059669" strokeWidth="1.2" />
        <line x1="48" y1="135" x2="210" y2="135" stroke="#0891b2" strokeWidth="1.6" strokeDasharray="4 3" />

        {/* C1 */}
        <line x1="64" y1="164" x2="64" y2="200" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="54" y="172" width="20" height="20" rx="2" fill="#059669" />
        <text x="64" y="217" textAnchor="middle" fill="var(--ir-muted)" fontSize="10.5" className="mono">C1</text>

        {/* C2 */}
        <line x1="112" y1="74" x2="112" y2="184" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="100" y="84" width="24" height="88" rx="2" fill="#059669" />
        <text x="112" y="217" textAnchor="middle" fill="var(--ir-muted)" fontSize="10.5" className="mono">C2</text>

        {/* C3 */}
        <line x1="160" y1="64" x2="160" y2="106" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="150" y="72" width="20" height="24" rx="2" fill="#059669" />
        <text x="160" y="217" textAnchor="middle" fill="var(--ir-muted)" fontSize="10.5" className="mono">C3</text>

        {/* Right callout annotations for BISI */}
        <text x="204" y="109" fill="#059669" fontSize="11" fontWeight="700" className="mono">102.40</text>
        <text x="204" y="122" fill="var(--ir-muted)" fontSize="10">{t('C3 Low (Proximal)')}</text>
        <text x="215" y="139" fill="#0891b2" fontSize="11" fontWeight="700" className="mono">101.20 (50% CE)</text>
        <text x="204" y="166" fill="#059669" fontSize="11" fontWeight="700" className="mono">100.00</text>
        <text x="204" y="179" fill="var(--ir-muted)" fontSize="10">{t('C1 High (Distal)')}</text>
        <text x="182" y="238" textAnchor="middle" fill="var(--ir-muted)" fontSize="10.5">
          {t('Condition: C3 Low > C1 High')}
        </text>

        {/* Right panel: SIBI */}
        <rect x="370" y="14" width="336" height="237" rx="10" fill="var(--rr-paper)" stroke="var(--ir-border)" />
        <text x="538" y="40" textAnchor="middle" fill="var(--ir-ink)" fontSize="13.5" fontWeight="700">
          {t('SIBI — Bearish Imbalance')}
        </text>

        {/* Gap zone */}
        <rect x="404" y="96" width="144" height="58" fill="#e11d4820" stroke="#e11d48" strokeWidth="1.2" />
        <line x1="404" y1="125" x2="566" y2="125" stroke="#0891b2" strokeWidth="1.6" strokeDasharray="4 3" />

        {/* C1 */}
        <line x1="420" y1="62" x2="420" y2="96" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="410" y="68" width="20" height="20" rx="2" fill="#e11d48" />
        <text x="420" y="217" textAnchor="middle" fill="var(--ir-muted)" fontSize="10.5" className="mono">C1</text>

        {/* C2 */}
        <line x1="468" y1="76" x2="468" y2="186" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="456" y="86" width="24" height="88" rx="2" fill="#e11d48" />
        <text x="468" y="217" textAnchor="middle" fill="var(--ir-muted)" fontSize="10.5" className="mono">C2</text>

        {/* C3 */}
        <line x1="516" y1="154" x2="516" y2="196" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="506" y="164" width="20" height="22" rx="2" fill="#e11d48" />
        <text x="516" y="217" textAnchor="middle" fill="var(--ir-muted)" fontSize="10.5" className="mono">C3</text>

        {/* Right callout annotations for SIBI */}
        <text x="560" y="99" fill="#e11d48" fontSize="11" fontWeight="700" className="mono">104.00</text>
        <text x="560" y="112" fill="var(--ir-muted)" fontSize="10">{t('C1 Low (Distal)')}</text>
        <text x="571" y="129" fill="#0891b2" fontSize="11" fontWeight="700" className="mono">102.80 (50% CE)</text>
        <text x="560" y="156" fill="#e11d48" fontSize="11" fontWeight="700" className="mono">101.60</text>
        <text x="560" y="169" fill="var(--ir-muted)" fontSize="10">{t('C3 High (Proximal)')}</text>
        <text x="538" y="238" textAnchor="middle" fill="var(--ir-muted)" fontSize="10.5">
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
        <rect x="14" y="14" width="692" height="217" rx="10" fill="var(--rr-paper)" stroke="var(--ir-border)" />

        {/* SIBI full band (101.00 - 103.50) */}
        <rect x="44" y="68" width="400" height="100" rx="4" fill="#e11d4814" stroke="#e11d4870" strokeDasharray="4 3" />
        {/* BISI full band (101.80 - 104.20) */}
        <rect x="210" y="42" width="234" height="94" rx="4" fill="#05966914" stroke="#05966970" strokeDasharray="4 3" />
        {/* BPR Overlap band (101.80 - 103.50) */}
        <rect x="210" y="68" width="234" height="68" rx="4" fill="#4f46e524" stroke="#4f46e5" strokeWidth="2" />
        <line x1="210" y1="102" x2="444" y2="102" stroke="#d97706" strokeWidth="1.8" strokeDasharray="5 3" />

        {/* Bearish leg candles */}
        <line x1="78" y1="48" x2="78" y2="72" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="69" y="52" width="18" height="16" rx="2" fill="#e11d48" />
        <line x1="120" y1="62" x2="120" y2="178" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="109" y="70" width="22" height="96" rx="2" fill="#e11d48" />
        <line x1="162" y1="168" x2="162" y2="196" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="153" y="172" width="18" height="18" rx="2" fill="#e11d48" />

        {/* Bullish reversal leg candles */}
        <line x1="238" y1="136" x2="238" y2="180" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="229" y="142" width="18" height="28" rx="2" fill="#059669" />
        <line x1="286" y1="36" x2="286" y2="148" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="275" y="46" width="22" height="94" rx="2" fill="#059669" />
        <line x1="334" y1="26" x2="334" y2="46" stroke="var(--ir-ink)" strokeWidth="2" />
        <rect x="325" y="29" width="18" height="14" rx="2" fill="#059669" />

        {/* Pullback test into BPR */}
        <path
          d="M352 44 L388 98 L428 48"
          fill="none"
          stroke="#4f46e5"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="388" cy="98" r="4.5" fill="#d97706" />

        {/* Right annotation panel */}
        <rect x="466" y="34" width="220" height="176" rx="8" fill="var(--ir-surface)" stroke="var(--ir-border)" />
        <text x="480" y="58" fill="#e11d48" fontSize="11.5" fontWeight="700" className="mono">
          {t('SIBI: 101.00 – 103.50')}
        </text>
        <text x="480" y="82" fill="#059669" fontSize="11.5" fontWeight="700" className="mono">
          {t('BISI: 101.80 – 104.20')}
        </text>
        <line x1="480" y1="96" x2="672" y2="96" stroke="var(--ir-border)" />
        <text x="480" y="118" fill="#4f46e5" fontSize="12" fontWeight="700">
          {t('BPR Overlap Interval')}
        </text>
        <text x="480" y="138" fill="var(--ir-ink)" fontSize="12" fontWeight="700" className="mono">
          101.80 – 103.50
        </text>
        <text x="480" y="158" fill="#d97706" fontSize="11.5" fontWeight="600" className="mono">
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
        viewBox="0 0 720 230"
        className="ir-svg"
        role="img"
        aria-label={t('Breakaway, Measuring, and Exhaustion gap behavior comparison')}
      >
        {/* Breakaway */}
        <rect x="14" y="14" width="220" height="202" rx="10" fill="var(--rr-paper)" stroke="var(--ir-border)" />
        <rect x="26" y="26" width="196" height="26" rx="6" fill="#0891b218" />
        <text x="124" y="44" textAnchor="middle" fill="#0891b2" fontSize="12.5" fontWeight="700">
          {t('1. Breakaway Gap')}
        </text>
        <rect x="34" y="122" width="180" height="24" fill="#0891b220" stroke="#0891b2" strokeDasharray="3 3" />
        <path d="M40 160 L78 154 L108 112 L148 92 L198 64" fill="none" stroke="#0891b2" strokeWidth="2.6" />
        <text x="124" y="178" textAnchor="middle" fill="var(--ir-ink)" fontSize="11" fontWeight="600">
          {t('Leaves range after MSS/BOS')}
        </text>
        <text x="124" y="196" textAnchor="middle" fill="var(--ir-muted)" fontSize="10.5">
          {t('Often bypassed completely')}
        </text>

        {/* Measuring */}
        <rect x="250" y="14" width="220" height="202" rx="10" fill="var(--rr-paper)" stroke="var(--ir-border)" />
        <rect x="262" y="26" width="196" height="26" rx="6" fill="#05966918" />
        <text x="360" y="44" textAnchor="middle" fill="#059669" fontSize="12.5" fontWeight="700">
          {t('2. Measuring Gap')}
        </text>
        <rect x="270" y="110" width="180" height="34" fill="#05966920" stroke="#059669" />
        <line x1="270" y1="127" x2="450" y2="127" stroke="#0891b2" strokeWidth="1.4" strokeDasharray="4 3" />
        <path d="M276 164 L318 96 L354 127 L434 66" fill="none" stroke="#059669" strokeWidth="2.6" />
        <circle cx="354" cy="127" r="4" fill="#0891b2" />
        <text x="360" y="178" textAnchor="middle" fill="var(--ir-ink)" fontSize="11" fontWeight="600">
          {t('Mid-trend continuation')}
        </text>
        <text x="360" y="196" textAnchor="middle" fill="var(--ir-muted)" fontSize="10.5">
          {t('Pulls back to 50% CE & holds')}
        </text>

        {/* Exhaustion */}
        <rect x="486" y="14" width="220" height="202" rx="10" fill="var(--rr-paper)" stroke="var(--ir-border)" />
        <rect x="498" y="26" width="196" height="26" rx="6" fill="#e11d4818" />
        <text x="596" y="44" textAnchor="middle" fill="#e11d48" fontSize="12.5" fontWeight="700">
          {t('3. Exhaustion Gap')}
        </text>
        <rect x="506" y="96" width="180" height="32" fill="#e11d481e" stroke="#e11d48" />
        <path d="M512 154 L548 74 L596 142 L674 166" fill="none" stroke="#e11d48" strokeWidth="2.6" />
        <text x="596" y="178" textAnchor="middle" fill="var(--ir-ink)" fontSize="11" fontWeight="600">
          {t('Late climax into HTF liquidity')}
        </text>
        <text x="596" y="196" textAnchor="middle" fill="var(--ir-muted)" fontSize="10.5">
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
  const [step, setStep] = useState(staticOnly ? 2 : 0);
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
                className={`ir-btn ${step === idx ? 'is-active' : ''}`}
                onClick={() => setStep(idx)}
              >
                {t(`Stage ${idx + 1}`)}
              </button>
            ))}
          </div>
        )}
      </div>

      <svg
        viewBox="0 0 720 170"
        className="ir-svg"
        role="img"
        aria-label={t('Four stage imbalance and rebalancing progression')}
      >
        <rect x="14" y="10" width="692" height="150" rx="10" fill="var(--rr-paper)" stroke="var(--ir-border)" />
        {/* BISI Band */}
        <rect x="120" y="72" width="520" height="50" fill="#05966918" stroke="#05966960" />
        <line x1="120" y1="97" x2="640" y2="97" stroke="#0891b2" strokeWidth="1.5" strokeDasharray="4 3" />
        <text x="646" y="76" fill="#059669" fontSize="10.5" fontWeight="700" className="mono">102.40</text>
        <text x="646" y="101" fill="#0891b2" fontSize="10.5" fontWeight="700" className="mono">101.20 CE</text>
        <text x="646" y="125" fill="#059669" fontSize="10.5" fontWeight="700" className="mono">100.00</text>

        {/* Stage 1 Candles */}
        <rect x="70" y="122" width="18" height="20" rx="2" fill="#059669" />
        <rect x="132" y="54" width="22" height="68" rx="2" fill="#059669" />
        <rect x="194" y="44" width="18" height="24" rx="2" fill="#059669" />

        {/* Stage 2 Pullback starts */}
        {step >= 1 && (
          <path d="M212 52 L288 32 L348 70" fill="none" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" />
        )}
        {/* Stage 3 CE Touch */}
        {step >= 2 && (
          <>
            <path d="M348 70 L418 97" fill="none" stroke="#4f46e5" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="418" cy="97" r="5" fill="#4f46e5" />
          </>
        )}
        {/* Stage 4 Branching Outcomes */}
        {step >= 3 && (
          <>
            <path d="M418 97 L534 32" fill="none" stroke="#059669" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M418 97 L534 144" fill="none" stroke="#e11d48" strokeWidth="2.2" strokeDasharray="5 4" strokeLinecap="round" />
            <text x="542" y="36" fill="#059669" fontSize="11" fontWeight="700">{t('Hold → Continue')}</text>
            <text x="542" y="148" fill="#e11d48" fontSize="11" fontWeight="700">{t('Breach → IFVG')}</text>
          </>
        )}
      </svg>

      <div className="ir-stage-desc">
        <strong>{t(stages[step].label)}</strong>
        <span>{t(stages[step].desc)}</span>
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
          <div className="ir-metric-val">{metrics.ce50.toFixed(2)}</div>
        </div>
        <div className="ir-metric">
          <div className="ir-metric-label">{t('25% / 75% Quartiles')}</div>
          <div className="ir-metric-val">{metrics.q25.toFixed(2)} / {metrics.q75.toFixed(2)}</div>
        </div>
        <div className="ir-metric">
          <div className="ir-metric-label">{t('Rebalance Penetration')}</div>
          <div className="ir-metric-val">
            {metrics.penetrationPct.toFixed(1)}% ({t(zoneLabels[metrics.penetrationZone])})
          </div>
        </div>
        <div className="ir-metric">
          <div className="ir-metric-label">{t('BPR Overlap Interval')}</div>
          <div className="ir-metric-val">
            {metrics.bprLow !== null && metrics.bprHigh !== null
              ? `${metrics.bprLow.toFixed(2)} – ${metrics.bprHigh.toFixed(2)}`
              : t('No Overlap')}
          </div>
        </div>
      </div>

      <div className="ir-depth-bar-wrap">
        <div className="ir-depth-bar-labels">
          <span>{t('0% Proximal')}</span>
          <span>50% CE ({metrics.ce50.toFixed(2)})</span>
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
        <span className="ir-badge">{pct}%</span>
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
