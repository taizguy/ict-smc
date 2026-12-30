import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckSquare,
  Compass,
  Layers,
  Pause,
  Play,
  PlayCircle,
  Repeat,
  RotateCcw,
  ShieldCheck,
  SkipForward,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import {
  calculateInverseFvgMetrics,
  type IfvgDirection,
  type IfvgEntryMode,
} from '../utils/inverseFvgMath';

export const InverseFvgHeroDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ifvg-card" data-ifvg-figure="hero">
      <div className="ifvg-card-head">
        <div className="ifvg-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Role Reversal Geometry: Fixed 100–104 Box Before & After Breach')}</span>
        </div>
        <span className="ifvg-badge">{t('Synthetic Example')}</span>
      </div>
      <svg viewBox="0 0 740 265" className="ifvg-svg" role="img" aria-label={t('Bullish FVG 100 to 104 breached at 99 and retested from below at 101')}>
        <rect x="12" y="12" width="716" height="241" rx="12" fill="var(--ifvg-paper)" stroke="var(--ifvg-border)" />

        {/* Phase backdrop bands */}
        <rect x="28" y="26" width="215" height="212" rx="8" fill="var(--ifvg-teal-soft)" />
        <rect x="255" y="26" width="220" height="212" rx="8" fill="var(--ifvg-crimson-soft)" />
        <rect x="487" y="26" width="225" height="212" rx="8" fill="var(--ifvg-indigo-soft)" />

        <text x="135" y="46" textAnchor="middle" fill="var(--ifvg-teal)" fontSize="11.5" fontWeight="700">{t('1. Bullish FVG (100–104)')}</text>
        <text x="365" y="46" textAnchor="middle" fill="var(--ifvg-crimson)" fontSize="11.5" fontWeight="700">{t('2. Close-Through (99)')}</text>
        <text x="600" y="46" textAnchor="middle" fill="var(--ifvg-accent)" fontSize="11.5" fontWeight="700">{t('3. Bearish IFVG Retest (101)')}</text>

        {/* Continuous saved 100-104 interval across all 3 stages */}
        <rect x="114" y="96" width="588" height="58" rx="4" fill="var(--ifvg-amber-soft)" stroke="var(--ifvg-amber)" strokeWidth="1.5" strokeDasharray="5 4" />
        <line x1="114" y1="125" x2="702" y2="125" stroke="var(--ifvg-amber)" strokeWidth="1.2" strokeDasharray="3 3" />

        {/* Price coordinate pills in dedicated left gutter */}
        <text x="108" y="100" textAnchor="end" fill="var(--ifvg-amber)" fontSize="10.5" fontWeight="700" className="mono">104.00</text>
        <text x="108" y="129" textAnchor="end" fill="var(--ifvg-muted)" fontSize="10" fontWeight="600" className="mono">102.00 CE</text>
        <text x="108" y="158" textAnchor="end" fill="var(--ifvg-amber)" fontSize="10.5" fontWeight="700" className="mono">100.00</text>

        {/* Stage 1: 3-candle Bullish FVG */}
        <line x1="138" y1="148" x2="138" y2="196" stroke="var(--ifvg-teal)" strokeWidth="2" />
        <rect x="130" y="154" width="16" height="32" rx="2" fill="var(--ifvg-teal)" />
        <line x1="176" y1="84" x2="176" y2="162" stroke="var(--ifvg-teal)" strokeWidth="2" />
        <rect x="168" y="92" width="16" height="64" rx="2" fill="var(--ifvg-teal)" />
        <line x1="214" y1="62" x2="214" y2="108" stroke="var(--ifvg-teal)" strokeWidth="2" />
        <rect x="206" y="70" width="16" height="26" rx="2" fill="var(--ifvg-teal)" />

        {/* Stage 2: Breach candle closing at 99 (< 100) */}
        <line x1="312" y1="74" x2="312" y2="112" stroke="var(--ifvg-crimson)" strokeWidth="2" />
        <rect x="303" y="82" width="18" height="24" rx="2" fill="var(--ifvg-crimson)" />
        <line x1="365" y1="100" x2="365" y2="192" stroke="var(--ifvg-crimson)" strokeWidth="2.2" />
        <rect x="355" y="106" width="20" height="72" rx="2" fill="var(--ifvg-crimson)" />
        <circle cx="365" cy="178" r="4" fill="var(--ifvg-ink)" />
        <text x="394" y="182" fill="var(--ifvg-crimson)" fontSize="10.5" fontWeight="700" className="mono">{t('Close 99')}</text>

        {/* Stage 3: Retest to 101 from underneath and rejection */}
        <line x1="544" y1="168" x2="544" y2="204" stroke="var(--ifvg-teal)" strokeWidth="2" />
        <rect x="535" y="176" width="18" height="20" rx="2" fill="var(--ifvg-teal)" />
        <line x1="588" y1="138" x2="588" y2="184" stroke="var(--ifvg-teal)" strokeWidth="2" />
        <rect x="579" y="144" width="18" height="32" rx="2" fill="var(--ifvg-teal)" />
        <text x="588" y="86" textAnchor="middle" fill="var(--ifvg-accent)" fontSize="10" fontWeight="700" className="mono">{t('Retest 101')}</text>
        <line x1="636" y1="140" x2="636" y2="214" stroke="var(--ifvg-crimson)" strokeWidth="2.2" />
        <rect x="627" y="146" width="18" height="54" rx="2" fill="var(--ifvg-crimson)" />
        <line x1="678" y1="192" x2="678" y2="228" stroke="var(--ifvg-crimson)" strokeWidth="2.2" />
        <rect x="669" y="198" width="18" height="24" rx="2" fill="var(--ifvg-crimson)" />
      </svg>
      <figcaption className="ifvg-caption">
        {t('The saved 100–104 coordinates never shift. After a completed candle closes at 99 (below 100), a subsequent rally to 101 tests the same box from underneath as potential resistance.')}
      </figcaption>
    </figure>
  );
};

export const InverseFvgFlipDiagram: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [focusMode, setFocusMode] = useState<'both' | 'bearish' | 'bullish'>('both');

  return (
    <figure className="ifvg-card" data-ifvg-figure="flip">
      <div className="ifvg-card-head">
        <div className="ifvg-card-title">
          <Repeat size={16} aria-hidden="true" />
          <span>{t('Mirror Symmetry: Bearish IFVG vs. Bullish IFVG')}</span>
        </div>
        {!staticOnly && (
          <div className="ifvg-btn-row">
            <button type="button" className={`ifvg-btn ${focusMode === 'both' ? 'is-active' : ''}`} aria-pressed={focusMode === 'both'} onClick={() => setFocusMode('both')}>
              {t('Side by Side')}
            </button>
            <button type="button" className={`ifvg-btn ${focusMode === 'bearish' ? 'is-active' : ''}`} aria-pressed={focusMode === 'bearish'} onClick={() => setFocusMode('bearish')}>
              {t('Bearish IFVG')}
            </button>
            <button type="button" className={`ifvg-btn ${focusMode === 'bullish' ? 'is-active' : ''}`} aria-pressed={focusMode === 'bullish'} onClick={() => setFocusMode('bullish')}>
              {t('Bullish IFVG')}
            </button>
          </div>
        )}
      </div>

      <svg viewBox="0 0 740 250" className="ifvg-svg" role="img" aria-label={t('Side by side comparison of Bearish IFVG and Bullish IFVG')}>
        <rect x="12" y="12" width="716" height="226" rx="12" fill="var(--ifvg-paper)" stroke="var(--ifvg-border)" />

        {/* Left: Bearish IFVG */}
        <g opacity={focusMode === 'bullish' ? 0.3 : 1}>
          <rect x="26" y="26" width="336" height="198" rx="10" fill="var(--ifvg-crimson-soft)" stroke="var(--ifvg-crimson)" strokeWidth="1.2" />
          <text x="194" y="48" textAnchor="middle" fill="var(--ifvg-crimson)" fontSize="12.5" fontWeight="700">{t('Bearish Inversion (100–104)')}</text>
          <text x="194" y="65" textAnchor="middle" fill="var(--ifvg-muted)" fontSize="10.5">{t('Origin: Bullish FVG → Close 99 → Retest 101')}</text>

          <rect x="48" y="96" width="292" height="44" rx="4" fill="var(--ifvg-amber-soft)" stroke="var(--ifvg-amber)" strokeDasharray="4 3" />
          <text x="54" y="91" fill="var(--ifvg-ink)" fontSize="10" className="mono">104</text>
          <text x="54" y="152" fill="var(--ifvg-ink)" fontSize="10" className="mono">100</text>

          {/* OHLC Candles: Up gap -> Break down to 99 -> Rally to 101 -> Drop */}
          <line x1="76" y1="150" x2="76" y2="188" stroke="var(--ifvg-teal)" strokeWidth="2" />
          <rect x="68" y="156" width="16" height="24" rx="2" fill="var(--ifvg-teal)" />
          <line x1="120" y1="74" x2="120" y2="148" stroke="var(--ifvg-teal)" strokeWidth="2" />
          <rect x="112" y="80" width="16" height="58" rx="2" fill="var(--ifvg-teal)" />
          <line x1="176" y1="90" x2="176" y2="184" stroke="var(--ifvg-crimson)" strokeWidth="2.2" />
          <rect x="167" y="96" width="18" height="78" rx="2" fill="var(--ifvg-crimson)" />
          <text x="176" y="198" textAnchor="middle" fill="var(--ifvg-crimson)" fontSize="10" fontWeight="700" className="mono">{t('Close 99')}</text>
          <line x1="236" y1="120" x2="236" y2="174" stroke="var(--ifvg-teal)" strokeWidth="2" />
          <rect x="228" y="126" width="16" height="38" rx="2" fill="var(--ifvg-teal)" />
          <text x="236" y="114" textAnchor="middle" fill="var(--ifvg-ink)" fontSize="10" fontWeight="700" className="mono">{t('Retest 101')}</text>
          <line x1="298" y1="128" x2="298" y2="206" stroke="var(--ifvg-crimson)" strokeWidth="2.2" />
          <rect x="289" y="134" width="18" height="62" rx="2" fill="var(--ifvg-crimson)" />
        </g>

        {/* Right: Bullish IFVG */}
        <g opacity={focusMode === 'bearish' ? 0.3 : 1}>
          <rect x="378" y="26" width="336" height="198" rx="10" fill="var(--ifvg-teal-soft)" stroke="var(--ifvg-teal)" strokeWidth="1.2" />
          <text x="546" y="48" textAnchor="middle" fill="var(--ifvg-teal)" fontSize="12.5" fontWeight="700">{t('Bullish Inversion (106–110)')}</text>
          <text x="546" y="65" textAnchor="middle" fill="var(--ifvg-muted)" fontSize="10.5">{t('Origin: Bearish FVG → Close 111 → Retest 108')}</text>

          <rect x="400" y="106" width="292" height="44" rx="4" fill="var(--ifvg-amber-soft)" stroke="var(--ifvg-amber)" strokeDasharray="4 3" />
          <text x="406" y="101" fill="var(--ifvg-ink)" fontSize="10" className="mono">110</text>
          <text x="406" y="162" fill="var(--ifvg-ink)" fontSize="10" className="mono">106</text>

          {/* OHLC Candles: Down gap -> Break up to 111 -> Pullback to 108 -> Rally */}
          <line x1="428" y1="74" x2="428" y2="108" stroke="var(--ifvg-crimson)" strokeWidth="2" />
          <rect x="420" y="80" width="16" height="22" rx="2" fill="var(--ifvg-crimson)" />
          <line x1="472" y1="110" x2="472" y2="188" stroke="var(--ifvg-crimson)" strokeWidth="2" />
          <rect x="464" y="116" width="16" height="62" rx="2" fill="var(--ifvg-crimson)" />
          <line x1="528" y1="84" x2="528" y2="176" stroke="var(--ifvg-teal)" strokeWidth="2.2" />
          <rect x="519" y="92" width="18" height="72" rx="2" fill="var(--ifvg-teal)" />
          <text x="528" y="80" textAnchor="middle" fill="var(--ifvg-teal)" fontSize="10" fontWeight="700" className="mono">{t('Close 111')}</text>
          <line x1="588" y1="92" x2="588" y2="136" stroke="var(--ifvg-crimson)" strokeWidth="2" />
          <rect x="580" y="98" width="16" height="30" rx="2" fill="var(--ifvg-crimson)" />
          <text x="588" y="148" textAnchor="middle" fill="var(--ifvg-ink)" fontSize="10" fontWeight="700" className="mono">{t('Retest 108')}</text>
          <line x1="650" y1="68" x2="650" y2="132" stroke="var(--ifvg-teal)" strokeWidth="2.2" />
          <rect x="641" y="76" width="18" height="48" rx="2" fill="var(--ifvg-teal)" />
        </g>
      </svg>
      <figcaption className="ifvg-caption">
        {t('The directional label always tracks the new proposed side: a breached bullish gap creates a Bearish IFVG (left), while a breached bearish gap creates a Bullish IFVG (right).')}
      </figcaption>
    </figure>
  );
};

export const InverseFvgConfirmDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ifvg-card" data-ifvg-figure="confirm">
      <div className="ifvg-card-head">
        <div className="ifvg-card-title">
          <ShieldCheck size={16} aria-hidden="true" />
          <span>{t('Breach Confirmation Rules on a 100–104 Bullish FVG')}</span>
        </div>
      </div>
      <svg viewBox="0 0 740 245" className="ifvg-svg" role="img" aria-label={t('Wick probe vs close-through vs full-body-outside candle comparison')}>
        <rect x="12" y="12" width="716" height="221" rx="12" fill="var(--ifvg-paper)" stroke="var(--ifvg-border)" />

        {/* Panel 1: Wick-only */}
        <rect x="26" y="26" width="220" height="193" rx="10" fill="var(--ifvg-surface)" stroke="var(--ifvg-border)" />
        <text x="136" y="47" textAnchor="middle" fill="var(--ifvg-amber)" fontSize="12" fontWeight="700">{t('1. Wick-Only Probe')}</text>
        <rect x="44" y="76" width="184" height="62" rx="4" fill="var(--ifvg-amber-soft)" stroke="var(--ifvg-amber)" strokeDasharray="4 3" />
        <text x="48" y="71" fill="var(--ifvg-muted)" fontSize="9.5" className="mono">104</text>
        <text x="48" y="150" fill="var(--ifvg-muted)" fontSize="9.5" className="mono">100</text>
        {/* Candle: Open 103, Low 99, Close 102 */}
        <line x1="136" y1="84" x2="136" y2="162" stroke="var(--ifvg-amber)" strokeWidth="2.2" />
        <rect x="122" y="92" width="28" height="22" rx="2" fill="var(--ifvg-amber)" />
        <text x="136" y="180" textAnchor="middle" fill="var(--ifvg-ink)" fontSize="10.5" fontWeight="600" className="mono">{t('Low 99 / Close 102')}</text>
        <text x="136" y="198" textAnchor="middle" fill="var(--ifvg-crimson)" fontSize="10.5" fontWeight="700">{t('Not Confirmed (Close Inside)')}</text>

        {/* Panel 2: Close-Through */}
        <rect x="260" y="26" width="220" height="193" rx="10" fill="var(--ifvg-surface)" stroke="var(--ifvg-accent)" strokeWidth="1.5" />
        <text x="370" y="47" textAnchor="middle" fill="var(--ifvg-accent)" fontSize="12" fontWeight="700">{t('2. Close-Through (Standard)')}</text>
        <rect x="278" y="76" width="184" height="62" rx="4" fill="var(--ifvg-amber-soft)" stroke="var(--ifvg-amber)" strokeDasharray="4 3" />
        <text x="282" y="71" fill="var(--ifvg-muted)" fontSize="9.5" className="mono">104</text>
        <text x="282" y="150" fill="var(--ifvg-muted)" fontSize="9.5" className="mono">100</text>
        {/* Candle: Open 102, Low 98.5, Close 99 */}
        <line x1="370" y1="98" x2="370" y2="168" stroke="var(--ifvg-crimson)" strokeWidth="2.2" />
        <rect x="356" y="106" width="28" height="52" rx="2" fill="var(--ifvg-crimson)" />
        <text x="370" y="180" textAnchor="middle" fill="var(--ifvg-ink)" fontSize="10.5" fontWeight="600" className="mono">{t('Open 102 / Close 99')}</text>
        <text x="370" y="198" textAnchor="middle" fill="var(--ifvg-teal)" fontSize="10.5" fontWeight="700">{t('Confirmed (Close < 100)')}</text>

        {/* Panel 3: Full-Body-Outside */}
        <rect x="494" y="26" width="220" height="193" rx="10" fill="var(--ifvg-surface)" stroke="var(--ifvg-border)" />
        <text x="604" y="47" textAnchor="middle" fill="var(--ifvg-teal)" fontSize="12" fontWeight="700">{t('3. Full-Body-Outside')}</text>
        <rect x="512" y="76" width="184" height="62" rx="4" fill="var(--ifvg-amber-soft)" stroke="var(--ifvg-amber)" strokeDasharray="4 3" />
        <text x="516" y="71" fill="var(--ifvg-muted)" fontSize="9.5" className="mono">104</text>
        <text x="516" y="150" fill="var(--ifvg-muted)" fontSize="9.5" className="mono">100</text>
        {/* Candle: Open 99.5, Low 97.5, Close 98 */}
        <line x1="604" y1="140" x2="604" y2="174" stroke="var(--ifvg-teal)" strokeWidth="2.2" />
        <rect x="590" y="143" width="28" height="24" rx="2" fill="var(--ifvg-teal)" />
        <text x="604" y="185" textAnchor="middle" fill="var(--ifvg-ink)" fontSize="10.5" fontWeight="600" className="mono">{t('Open 99.5 / Close 98')}</text>
        <text x="604" y="203" textAnchor="middle" fill="var(--ifvg-teal)" fontSize="10.5" fontWeight="700">{t('Strict Filter Confirmed')}</text>
      </svg>
      <figcaption className="ifvg-caption">
        {t('Distinguish a wick probe (Close 102 inside the gap) from a close-through bar (Open 102, Close 99) and a stricter full-body-outside bar (Open 99.5, Close 98).')}
      </figcaption>
    </figure>
  );
};

export const InverseFvgSequenceSimulator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [stage, setStage] = useState(staticOnly ? 3 : 0);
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
        setStage(3);
      }
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [staticOnly]);

  useEffect(() => {
    if (staticOnly || !playing || reduced) return;
    const timer = setInterval(() => {
      setStage((s) => (s + 1) % 4);
    }, 1500);
    return () => clearInterval(timer);
  }, [staticOnly, playing, reduced]);

  const stages = [
    {
      badge: 'Stage 1: Formation',
      title: '1. Save Completed Bullish FVG (100–104)',
      known: 'Three-candle gap coordinates (100–104, CE 102) are fixed. Future bars remain hidden.',
      action: 'No inversion exists yet; monitor price from above as a standard bullish FVG.',
    },
    {
      badge: 'Stage 2: Breach',
      title: '2. First Qualifying Close Below Far Edge (99)',
      known: 'A completed bar closes at 99 (< 100), breaking the bullish premise and activating a Bearish IFVG reference.',
      action: 'Wait for a return into 100–104 if your plan uses a retest rule; do not invent an entry if price drops straight away.',
    },
    {
      badge: 'Stage 3: Retest',
      title: '3. Opposite-Side Approach Back Into 101',
      known: 'Price climbs from underneath into 101 (between 100 near edge and 102 CE).',
      action: 'Distinguish a blind limit fill at 100–101 from waiting for a confirmed rejection close below 100.',
    },
    {
      badge: 'Stage 4: Response',
      title: '4. Rejection Close (< 100) vs. Failure (> 104)',
      known: 'A rejection close back below 100 triggers confirmation; a close above 104 invalidates the bearish IFVG study.',
      action: 'Log exact entry, stop (105), target (93), or pattern invalidation without moving the original 100–104 box.',
    },
  ];

  const activeStage = staticOnly ? 3 : stage;
  const active = stages[activeStage];

  return (
    <figure className="ifvg-card" data-ifvg-figure="sequence">
      <div className="ifvg-card-head">
        <div className="ifvg-card-title">
          <PlayCircle size={16} aria-hidden="true" />
          <span>{t('4-Stage IFVG Lifecycle Simulator (Progressive Reveal)')}</span>
        </div>
        {!staticOnly && (
          <div className="ifvg-btn-row">
            {stages.map((s, idx) => (
              <button
                key={s.badge}
                type="button"
                className={`ifvg-btn ${activeStage === idx ? 'is-active' : ''}`}
                aria-pressed={activeStage === idx}
                onClick={() => {
                  setPlaying(false);
                  setStage(idx);
                }}
              >
                {t(`Stage ${idx + 1}`)}
              </button>
            ))}
            <button
              type="button"
              className="ifvg-btn"
              disabled={reduced}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button
              type="button"
              className="ifvg-btn"
              onClick={() => {
                setPlaying(false);
                setStage((s) => (s + 1) % 4);
              }}
            >
              <SkipForward size={13} aria-hidden="true" />
              <span>{t('Step')}</span>
            </button>
            <button
              type="button"
              className="ifvg-btn"
              onClick={() => {
                setPlaying(false);
                setStage(0);
              }}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
      </div>

      <svg viewBox="0 0 740 205" className="ifvg-svg" role="img" aria-label={t('Four-stage IFVG progressive lifecycle chart')}>
        <rect x="12" y="12" width="716" height="181" rx="10" fill="var(--ifvg-paper)" stroke="var(--ifvg-border)" />
        <rect x="44" y="64" width="652" height="54" rx="4" fill="var(--ifvg-amber-soft)" stroke="var(--ifvg-amber)" strokeDasharray="4 3" />
        <line x1="44" y1="91" x2="696" y2="91" stroke="var(--ifvg-amber)" strokeDasharray="3 3" strokeWidth="1" />
        <text x="50" y="58" fill="var(--ifvg-amber)" fontSize="10" fontWeight="700" className="mono">104</text>
        <text x="50" y="87" fill="var(--ifvg-muted)" fontSize="9.5" className="mono">102 (CE)</text>
        <text x="50" y="131" fill="var(--ifvg-amber)" fontSize="10" fontWeight="700" className="mono">100</text>

        {/* Stage 1 always visible */}
        <line x1="115" y1="108" x2="115" y2="154" stroke="var(--ifvg-teal)" strokeWidth="2" />
        <rect x="106" y="116" width="18" height="30" rx="2" fill="var(--ifvg-teal)" />
        <line x1="158" y1="54" x2="158" y2="126" stroke="var(--ifvg-teal)" strokeWidth="2" />
        <rect x="149" y="62" width="18" height="58" rx="2" fill="var(--ifvg-teal)" />
        <line x1="201" y1="36" x2="201" y2="74" stroke="var(--ifvg-teal)" strokeWidth="2" />
        <rect x="192" y="42" width="18" height="24" rx="2" fill="var(--ifvg-teal)" />

        {/* Stage 2+ */}
        {activeStage >= 1 ? (
          <g>
            <line x1="305" y1="68" x2="305" y2="156" stroke="var(--ifvg-crimson)" strokeWidth="2.2" />
            <rect x="295" y="74" width="20" height="72" rx="2" fill="var(--ifvg-crimson)" />
            <text x="305" y="172" textAnchor="middle" fill="var(--ifvg-crimson)" fontSize="10" fontWeight="700" className="mono">{t('Breach Close 99')}</text>
          </g>
        ) : (
          <rect x="255" y="24" width="435" height="156" rx="8" fill="var(--ifvg-surface)" stroke="var(--ifvg-border)" strokeDasharray="4 4" />
        )}

        {/* Stage 3+ */}
        {activeStage >= 2 && (
          <g>
            <line x1="435" y1="128" x2="435" y2="164" stroke="var(--ifvg-teal)" strokeWidth="2" />
            <rect x="426" y="134" width="18" height="22" rx="2" fill="var(--ifvg-teal)" />
            <line x1="482" y1="98" x2="482" y2="142" stroke="var(--ifvg-teal)" strokeWidth="2" />
            <rect x="473" y="104" width="18" height="32" rx="2" fill="var(--ifvg-teal)" />
            <text x="482" y="92" textAnchor="middle" fill="var(--ifvg-accent)" fontSize="10" fontWeight="700" className="mono">{t('Retest 101')}</text>
          </g>
        )}

        {/* Stage 4 */}
        {activeStage >= 3 && (
          <g>
            <line x1="575" y1="102" x2="575" y2="166" stroke="var(--ifvg-crimson)" strokeWidth="2.2" />
            <rect x="566" y="108" width="18" height="46" rx="2" fill="var(--ifvg-crimson)" />
            <line x1="628" y1="146" x2="628" y2="180" stroke="var(--ifvg-crimson)" strokeWidth="2.2" />
            <rect x="619" y="152" width="18" height="22" rx="2" fill="var(--ifvg-crimson)" />
            <text x="612" y="48" textAnchor="middle" fill="var(--ifvg-teal)" fontSize="10.5" fontWeight="700">{t('Rejection Confirmed')}</text>
          </g>
        )}

        {activeStage === 0 && (
          <text x="472" y="106" textAnchor="middle" fill="var(--ifvg-muted)" fontSize="12" fontWeight="600">{t('Future candles hidden until Stage 2–4')}</text>
        )}
      </svg>

      <div className="ifvg-metrics-row">
        <div className="ifvg-metric">
          <div className="ifvg-metric-label">{t(active.title)}</div>
          <div className="ifvg-metric-sub">{t(active.known)}</div>
        </div>
        <div className="ifvg-metric">
          <div className="ifvg-metric-label">{t('Rule & Journaling Discipline')}</div>
          <div className="ifvg-metric-sub">{t(active.action)}</div>
        </div>
      </div>
    </figure>
  );
};

export const InverseFvgContextDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="ifvg-card" data-ifvg-figure="context">
      <div className="ifvg-card-head">
        <div className="ifvg-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Context Filter: High-Confluence Sweep vs. Consolidation Chop')}</span>
        </div>
      </div>
      <svg viewBox="0 0 740 218" className="ifvg-svg" role="img" aria-label={t('High context liquidity sweep plus MSS IFVG vs low context chop')}>
        <rect x="12" y="12" width="716" height="194" rx="12" fill="var(--ifvg-paper)" stroke="var(--ifvg-border)" />

        {/* Left: High-Context */}
        <rect x="26" y="26" width="336" height="166" rx="10" fill="var(--ifvg-teal-soft)" stroke="var(--ifvg-teal)" strokeWidth="1.2" />
        <text x="194" y="48" textAnchor="middle" fill="var(--ifvg-teal)" fontSize="12" fontWeight="700">{t('High-Context IFVG Sequence')}</text>
        <line x1="48" y1="84" x2="195" y2="84" stroke="var(--ifvg-muted)" strokeDasharray="4 3" strokeWidth="1.2" />
        <text x="52" y="79" fill="var(--ifvg-muted)" fontSize="9.5">{t('Prior BSL High')}</text>
        <rect x="148" y="106" width="144" height="22" rx="3" fill="var(--ifvg-amber-soft)" stroke="var(--ifvg-amber)" />
        {/* OHLC Candles: Rally -> Sweep -> MSS Breach -> Retest -> Drop */}
        <rect x="64" y="104" width="12" height="28" rx="1.5" fill="var(--ifvg-teal)" />
        <rect x="104" y="84" width="12" height="24" rx="1.5" fill="var(--ifvg-teal)" />
        <line x1="154" y1="62" x2="154" y2="104" stroke="var(--ifvg-crimson)" strokeWidth="1.8" />
        <rect x="148" y="74" width="12" height="26" rx="1.5" fill="var(--ifvg-crimson)" />
        <rect x="204" y="102" width="12" height="44" rx="1.5" fill="var(--ifvg-crimson)" />
        <rect x="252" y="114" width="12" height="22" rx="1.5" fill="var(--ifvg-teal)" />
        <rect x="304" y="122" width="12" height="36" rx="1.5" fill="var(--ifvg-crimson)" />
        <text x="194" y="178" textAnchor="middle" fill="var(--ifvg-ink)" fontSize="10.5">{t('1. BSL Sweep → 2. MSS + Breach → 3. Killzone Retest')}</text>

        {/* Right: Low-Context Chop */}
        <rect x="378" y="26" width="336" height="166" rx="10" fill="var(--ifvg-crimson-soft)" stroke="var(--ifvg-crimson)" strokeWidth="1.2" />
        <text x="546" y="48" textAnchor="middle" fill="var(--ifvg-crimson)" fontSize="12" fontWeight="700">{t('Low-Context Range Whipsaw')}</text>
        <rect x="404" y="96" width="284" height="32" rx="3" fill="var(--ifvg-amber-soft)" stroke="var(--ifvg-amber)" />
        {/* Whipsaw overlapping OHLC candles */}
        {[
          { x: 420, y: 92, h: 36, bull: true },
          { x: 462, y: 88, h: 46, bull: false },
          { x: 504, y: 86, h: 44, bull: true },
          { x: 546, y: 90, h: 42, bull: false },
          { x: 588, y: 88, h: 40, bull: true },
          { x: 630, y: 90, h: 42, bull: false },
          { x: 668, y: 92, h: 34, bull: true },
        ].map((c, idx) => (
          <rect
            key={idx}
            x={c.x}
            y={c.y}
            width="12"
            height={c.h}
            rx="1.5"
            fill={c.bull ? 'var(--ifvg-teal)' : 'var(--ifvg-crimson)'}
          />
        ))}
        <text x="546" y="178" textAnchor="middle" fill="var(--ifvg-ink)" fontSize="10.5">{t('Repeated crossings inside tight chop — skip or log expiry')}</text>
      </svg>
    </figure>
  );
};

export const InverseFvgCalculator: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [direction, setDirection] = useState<IfvgDirection>('bearish');
  const [gapLow, setGapLow] = useState(100);
  const [gapHigh, setGapHigh] = useState(104);
  const [breachOpen, setBreachOpen] = useState(102);
  const [breachClose, setBreachClose] = useState(99);
  const [entryMode, setEntryMode] = useState<IfvgEntryMode>('custom');
  const [customEntry, setCustomEntry] = useState(101);
  const [stopPrice, setStopPrice] = useState(105);
  const [targetPrice, setTargetPrice] = useState(93);

  const loadPreset = (dir: IfvgDirection) => {
    setDirection(dir);
    if (dir === 'bearish') {
      setGapLow(100);
      setGapHigh(104);
      setBreachOpen(102);
      setBreachClose(99);
      setEntryMode('custom');
      setCustomEntry(101);
      setStopPrice(105);
      setTargetPrice(93);
    } else {
      setGapLow(106);
      setGapHigh(110);
      setBreachOpen(109);
      setBreachClose(111);
      setEntryMode('ce');
      setCustomEntry(108);
      setStopPrice(105);
      setTargetPrice(116);
    }
  };

  const res = calculateInverseFvgMetrics({
    direction,
    gapLow,
    gapHigh,
    breachOpen,
    breachClose,
    entryMode,
    customEntry,
    stopPrice,
    targetPrice,
  });

  const breachLabel =
    res.breachStatus === 'full-body-outside'
      ? 'Full-Body-Outside (Confirmed)'
      : res.breachStatus === 'close-through'
        ? 'Close-Through (Confirmed)'
        : 'Wick-Only / Unconfirmed';

  return (
    <figure className="ifvg-card" data-ifvg-figure="calculator">
      <div className="ifvg-card-head">
        <div className="ifvg-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Interactive IFVG Risk, R-Multiple & Invalidation Calculator')}</span>
        </div>
        {!staticOnly && (
          <div className="ifvg-btn-row">
            <button type="button" className={`ifvg-btn ${direction === 'bearish' ? 'is-active' : ''}`} aria-pressed={direction === 'bearish'} onClick={() => loadPreset('bearish')}>
              {t('Bearish Preset (100–104)')}
            </button>
            <button type="button" className={`ifvg-btn ${direction === 'bullish' ? 'is-active' : ''}`} aria-pressed={direction === 'bullish'} onClick={() => loadPreset('bullish')}>
              {t('Bullish Preset (106–110)')}
            </button>
          </div>
        )}
      </div>

      {!staticOnly && (
        <div className="ifvg-calc-grid">
          <label className="ifvg-field">
            <span>{t('Saved Gap Low')}</span>
            <input type="number" step="0.5" value={gapLow} onChange={(e) => setGapLow(Number(e.target.value) || 0)} />
          </label>
          <label className="ifvg-field">
            <span>{t('Saved Gap High')}</span>
            <input type="number" step="0.5" value={gapHigh} onChange={(e) => setGapHigh(Number(e.target.value) || 0)} />
          </label>
          <label className="ifvg-field">
            <span>{t('Breach Bar Open')}</span>
            <input type="number" step="0.5" value={breachOpen} onChange={(e) => setBreachOpen(Number(e.target.value) || 0)} />
          </label>
          <label className="ifvg-field">
            <span>{t('Breach Bar Close')}</span>
            <input type="number" step="0.5" value={breachClose} onChange={(e) => setBreachClose(Number(e.target.value) || 0)} />
          </label>
          <label className="ifvg-field">
            <span>{t('Entry Assumption')}</span>
            <select value={entryMode} onChange={(e) => setEntryMode(e.target.value as IfvgEntryMode)}>
              <option value="edge">{t('Near Edge')}</option>
              <option value="ce">{t('CE 50% Midpoint')}</option>
              <option value="custom">{t('Custom / Close Entry')}</option>
            </select>
          </label>
          {entryMode === 'custom' && (
            <label className="ifvg-field">
              <span>{t('Custom Entry Price')}</span>
              <input type="number" step="0.5" value={customEntry} onChange={(e) => setCustomEntry(Number(e.target.value) || 0)} />
            </label>
          )}
          <label className="ifvg-field">
            <span>{t('Protective Stop Price')}</span>
            <input type="number" step="0.5" value={stopPrice} onChange={(e) => setStopPrice(Number(e.target.value) || 0)} />
          </label>
          <label className="ifvg-field">
            <span>{t('Target Price')}</span>
            <input type="number" step="0.5" value={targetPrice} onChange={(e) => setTargetPrice(Number(e.target.value) || 0)} />
          </label>
        </div>
      )}

      <div className="ifvg-metrics-row">
        <div className="ifvg-metric">
          <div className="ifvg-metric-label">{t('Fixed Box / CE (50%)')}</div>
          <div className="ifvg-metric-val"><bdi dir="ltr">{res.low}–{res.high} / {res.ce}</bdi></div>
        </div>
        <div className="ifvg-metric">
          <div className="ifvg-metric-label">{t('Breach Qualification')}</div>
          <div className="ifvg-metric-val" style={{ fontSize: '0.92rem' }}>{t(breachLabel)}</div>
        </div>
        <div className="ifvg-metric">
          <div className="ifvg-metric-label">{t('Entry / Risk / Reward')}</div>
          <div className="ifvg-metric-val"><bdi dir="ltr">{res.assumedEntry} / {res.riskPoints} / {res.rewardPoints}</bdi></div>
        </div>
        <div className="ifvg-metric">
          <div className="ifvg-metric-label">{t('Planned R (Before Costs)')}</div>
          <div className="ifvg-metric-val">{res.rMultiple !== null ? <bdi dir="ltr">{res.rMultiple}R</bdi> : t('Invalid')}</div>
        </div>
        <div className="ifvg-metric">
          <div className="ifvg-metric-label">{t('Pattern Invalidation Close')}</div>
          <div className="ifvg-metric-val">
            <bdi dir="ltr">{direction === 'bearish' ? `> ${res.invalidationPrice}` : `< ${res.invalidationPrice}`}</bdi>{' '}
            <span className="ifvg-metric-note">
              ({t(res.stopOutsideInvalidation ? 'Stop outside box' : 'Stop inside box')})
            </span>
          </div>
        </div>
      </div>
      <figcaption className="ifvg-caption">
        {t('Hypothetical paper math only. Changing from a limit entry inside the box to a post-rejection close entry changes initial risk distance and requires recalculating R.')}
      </figcaption>
    </figure>
  );
};

export const InverseFvgFailureAndChecklist: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const items = [
    'Verify the original 3-candle FVG outer-wick boundaries without shifting them.',
    'Confirm a completed candle close beyond the far edge on your chosen timeframe.',
    'Check higher-timeframe bias and whether a liquidity sweep preceded the breach.',
    'Declare entry type upfront (near edge, CE 50%, or post-rejection close).',
    'Place the protective stop with room for probes and separate it from closing invalidation.',
    'Log no-retest runs, stop-outs, and repeated whipsaws honestly in your sample.',
  ];
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const pct = Math.round((checked.filter(Boolean).length / items.length) * 100);

  return (
    <figure className="ifvg-card" data-ifvg-figure="checklist">
      <div className="ifvg-card-head">
        <div className="ifvg-card-title">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{t('3 Failure Branches & 6-Gate IFVG Audit Checklist')}</span>
        </div>
        <span className="ifvg-mono-badge"><bdi dir="ltr">{pct}%</bdi></span>
      </div>

      <div className="ifvg-case-grid">
        <div className="ifvg-case-panel">
          <strong>{t('1. No Retest (Straight Run)')}</strong>
          <p>{t('Price closes at 99 and drops directly to 93. Under a retest rule this is strictly no trade—never invent a 99 entry afterward.')}</p>
        </div>
        <div className="ifvg-case-panel">
          <strong>{t('2. Intrabar Stop vs. Close Rule')}</strong>
          <p>{t('A rally tags a 105 stop intrabar before closing at 103. Your trade lost even though the 104 closing-rule thesis stayed intact.')}</p>
        </div>
        <div className="ifvg-case-panel">
          <strong>{t('3. Repeated Flip Whipsaw')}</strong>
          <p>{t('Multiple closes above 104 and below 100 inside tight chop signal noise—expire the zone instead of inventing new labels.')}</p>
        </div>
      </div>

      <div className="ifvg-checklist-head">
        <CheckSquare size={15} aria-hidden="true" />
        <span>{t('Pre-Trade 6-Gate Verification')}</span>
      </div>

      <div className="ifvg-checklist">
        {items.map((item, idx) => (
          <label key={item} className="ifvg-check-item">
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
      <div className="ifvg-meter-track">
        <div className="ifvg-meter-fill" style={{ width: `${pct}%` }} />
      </div>
    </figure>
  );
};

export const InverseFvgConfluenceBadge: React.FC = () => {
  const { t } = useTranslation();
  return (
    <div className="ifvg-inline-note">
      <Activity size={15} aria-hidden="true" />
      <span>{t('Always separate the base IFVG breach definition from extra model filters such as MSS, SMT, or Killzone timing.')}</span>
    </div>
  );
};
