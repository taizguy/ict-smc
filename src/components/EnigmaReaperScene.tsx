import React, { useEffect, useId, useState } from 'react';
import { Eye, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type VariantBranch = 'enigma' | 'reaper' | 'reflection';

interface CandleBar {
  o: number;
  h: number;
  l: number;
  c: number;
  accent?: boolean;
}

const BRANCHES: Record<
  VariantBranch,
  {
    label: string;
    badge: string;
    headline: string;
    subline: string;
    bandY: number;
    bandH: number;
    bandLabel: string;
    ceY: number;
    ceLabel: string;
    cardATitle: string;
    cardALine1: string;
    cardALine2: string;
    cardBTitle: string;
    cardBLine1: string;
    cardBLine2: string;
    candles: CandleBar[];
  }
> = {
  enigma: {
    label: 'Enigma Anchor Projection',
    badge: 'Wick vs. Body Anchor',
    headline: 'SAME IMPULSE · TWO ANCHORS',
    subline: 'FREEZE WICK (108.00) OR BODY (107.75) BEFORE TARGET',
    bandY: 112,
    bandH: 36,
    bandLabel: 'Bullish FVG 104–108',
    ceY: 130,
    ceLabel: '50% CE = 106.00',
    cardATitle: 'WICK ANCHOR (100→108)',
    cardALine1: 'Range = 8.00 · 1.25× = 110.00',
    cardALine2: 'Outer wick bounds the gap.',
    cardBTitle: 'BODY ANCHOR (100→107.75)',
    cardBLine1: 'Range = 7.75 · 1.25× = 109.69',
    cardBLine2: 'Freeze rule before outcome.',
    candles: [
      { o: 214, h: 192, l: 222, c: 196 },
      { o: 196, h: 176, l: 202, c: 180 },
      { o: 180, h: 148, l: 186, c: 152 },
      { o: 152, h: 108, l: 156, c: 112, accent: true },
      { o: 112, h: 78, l: 116, c: 84, accent: true },
      { o: 84, h: 74, l: 124, c: 118 },
      { o: 118, h: 106, l: 134, c: 110 },
      { o: 110, h: 68, l: 114, c: 74, accent: true },
    ],
  },
  reaper: {
    label: 'Reaper Breaker Trap',
    badge: 'Nested IFVG in Breaker',
    headline: 'INVERSION INSIDE A SWEEP',
    subline: 'RETAIL BUYS FIRST FLIP · BREAKER SWEEPS STOPS',
    bandY: 106,
    bandH: 32,
    bandLabel: 'Reaper IFVG (Trap)',
    ceY: 122,
    ceLabel: 'Breaker Midpoint',
    cardATitle: 'RETAIL TRAP · BLIND IFVG',
    cardALine1: 'Buys first bearish FVG close.',
    cardALine2: 'Ignores surrounding Breaker leg.',
    cardBTitle: 'SMC CONTEXT · BREAKER',
    cardBLine1: 'Waits for stop-run completion.',
    cardBLine2: 'Confirms displacement & MSS.',
    candles: [
      { o: 188, h: 156, l: 194, c: 162 },
      { o: 162, h: 132, l: 168, c: 138 },
      { o: 138, h: 104, l: 144, c: 110, accent: true },
      { o: 110, h: 102, l: 146, c: 142 },
      { o: 142, h: 112, l: 148, c: 116, accent: true },
      { o: 116, h: 114, l: 178, c: 172 },
      { o: 172, h: 168, l: 214, c: 208 },
      { o: 208, h: 200, l: 234, c: 226 },
    ],
  },
  reflection: {
    label: 'Reflection Symmetry',
    badge: 'Chronological vs. Context',
    headline: 'FIRST GAP ≠ DISPLACEMENT GAP',
    subline: 'TRACK CHRONOLOGICAL OPEN · DISPLACEMENT · OPPOSITE GAP',
    bandY: 122,
    bandH: 30,
    bandLabel: '1st Opposite Imbalance',
    ceY: 137,
    ceLabel: 'Symmetry Pivot',
    cardATitle: 'CHRONOLOGICAL FIRST',
    cardALine1: 'Early minor gap after open.',
    cardALine2: 'Log time; do not rename later.',
    cardBTitle: 'DISPLACEMENT + OPPOSITE',
    cardBLine1: 'Breaks key swing high/low.',
    cardBLine2: 'Mirrors prior impulse leg.',
    candles: [
      { o: 206, h: 186, l: 214, c: 190 },
      { o: 190, h: 168, l: 196, c: 172 },
      { o: 172, h: 164, l: 188, c: 182 },
      { o: 182, h: 148, l: 186, c: 154 },
      { o: 154, h: 118, l: 158, c: 122, accent: true },
      { o: 122, h: 86, l: 126, c: 92, accent: true },
      { o: 92, h: 82, l: 134, c: 128 },
      { o: 128, h: 118, l: 162, c: 156, accent: true },
    ],
  },
};

const BRANCH_KEYS: VariantBranch[] = ['enigma', 'reaper', 'reflection'];

export const EnigmaReaperScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [branch, setBranch] = useState<VariantBranch>('enigma');
  const [step, setStep] = useState(staticOnly ? 7 : 2);
  const [playing, setPlaying] = useState(false);

  const active = BRANCHES[branch];
  const visibleCount = staticOnly ? active.candles.length : Math.min(active.candles.length, step + 1);

  useEffect(() => {
    if (staticOnly) {
      setPlaying(false);
      setStep(7);
    }
  }, [staticOnly]);

  useEffect(() => {
    if (!playing || staticOnly) return;
    const timer = window.setInterval(() => {
      setStep((prev) => {
        if (prev >= active.candles.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, [playing, staticOnly, active.candles.length]);

  const handleSelectBranch = (b: VariantBranch) => {
    setBranch(b);
    setPlaying(false);
    setStep(staticOnly ? 7 : 2);
  };

  return (
    <div className="err-scene-shell" data-err-figure="scene">
      <div className="err-scene-header">
        <span className="err-scene-title">
          <Eye size={16} aria-hidden="true" />
          {t('Single-Hue Highlighted Variant Stage')}
        </span>
        <div className="err-branch-tabs" role="tablist" aria-label={t('Single-Hue Highlighted Variant Stage')}>
          {BRANCH_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={branch === key}
              className={`err-branch-btn ${branch === key ? 'is-active' : ''}`}
              onClick={() => handleSelectBranch(key)}
            >
              {t(BRANCHES[key].label)}
            </button>
          ))}
        </div>
      </div>

      <svg
        viewBox="0 0 640 310"
        className="err-svg-stage"
        role="img"
        aria-label={t(active.label)}
      >
        <defs>
          <pattern id={`grid-${uid}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1E293B" strokeWidth="0.6" opacity="0.45" />
          </pattern>
        </defs>

        <rect x="0" y="0" width="640" height="310" rx="12" fill="#0B1120" />
        <rect x="0" y="0" width="640" height="310" rx="12" fill={`url(#grid-${uid})`} />

        {/* Header Zone (y: 16–54) */}
        <text x="20" y="30" fill="#22D3EE" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)" letterSpacing="0.08em">
          {active.headline}
        </text>
        <text x="20" y="48" fill="#94A3B8" fontSize="10.5" fontFamily="var(--font-sans)">
          {active.subline}
        </text>
        <rect x="468" y="18" width="152" height="24" rx="12" fill="#0F172A" stroke="#22D3EE" strokeWidth="1" />
        <text x="544" y="34" textAnchor="middle" fill="#67E8F9" fontSize="10.5" fontWeight="600" fontFamily="var(--font-mono)">
          {active.badge}
        </text>

        {/* Plot Zone (y: 64–215) */}
        <rect
          x="32"
          y={active.bandY}
          width="344"
          height={active.bandH}
          rx="4"
          fill="#06B6D4"
          fillOpacity="0.14"
          stroke="#22D3EE"
          strokeWidth="1"
          strokeDasharray="4 3"
        />
        <line x1="32" y1={active.ceY} x2="376" y2={active.ceY} stroke="#38BDF8" strokeWidth="1.2" strokeDasharray="3 3" />
        <text x="384" y={active.bandY + 12} fill="#67E8F9" fontSize="10.5" fontWeight="600" fontFamily="var(--font-mono)">
          {active.bandLabel}
        </text>
        <text x="384" y={active.ceY + 4} fill="#94A3B8" fontSize="10" fontFamily="var(--font-mono)">
          {active.ceLabel}
        </text>

        {active.candles.slice(0, visibleCount).map((c, idx) => {
          const x = 58 + idx * 38;
          const top = Math.min(c.o, c.c);
          const bodyH = Math.max(6, Math.abs(c.c - c.o));
          const fill = c.accent ? '#06B6D4' : '#334155';
          const stroke = c.accent ? '#67E8F9' : '#64748B';
          return (
            <g key={idx}>
              <line x1={x} y1={c.h} x2={x} y2={c.l} stroke={stroke} strokeWidth="1.6" />
              <rect x={x - 7} y={top} width="14" height={bodyH} rx="2" fill={fill} stroke={stroke} strokeWidth="1" />
              <text x={x} y="246" textAnchor="middle" fill="#64748B" fontSize="9.5" fontFamily="var(--font-mono)">
                {`C${idx + 1}`}
              </text>
            </g>
          );
        })}

        {/* Footer Comparison Cards (y: 254–300 -> moved right-side cards cleanly outside candles or below) */}
        <rect x="384" y="158" width="236" height="58" rx="8" fill="#111827" stroke="#334155" strokeWidth="1" />
        <text x="396" y="175" fill="#94A3B8" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">
          {active.cardATitle}
        </text>
        <text x="396" y="191" fill="#E2E8F0" fontSize="10.5" fontFamily="var(--font-sans)">
          {active.cardALine1}
        </text>
        <text x="396" y="206" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">
          {active.cardALine2}
        </text>

        <rect x="384" y="226" width="236" height="58" rx="8" fill="#0F172A" stroke="#22D3EE" strokeWidth="1" />
        <text x="396" y="243" fill="#22D3EE" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">
          {active.cardBTitle}
        </text>
        <text x="396" y="259" fill="#F8FAFC" fontSize="10.5" fontFamily="var(--font-sans)">
          {active.cardBLine1}
        </text>
        <text x="396" y="274" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">
          {active.cardBLine2}
        </text>
      </svg>

      {!staticOnly && (
        <div className="err-scene-controls">
          <button
            type="button"
            className="err-ctrl-btn"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? t('Pause') : t('Play')}
          >
            {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            <span>{playing ? t('Pause') : t('Play')}</span>
          </button>
          <button
            type="button"
            className="err-ctrl-btn"
            onClick={() => {
              setPlaying(false);
              setStep((s) => Math.max(0, s - 1));
            }}
            aria-label={t('Step Back')}
          >
            <SkipBack size={14} aria-hidden="true" />
            <span>{t('Step Back')}</span>
          </button>
          <button
            type="button"
            className="err-ctrl-btn"
            onClick={() => {
              setPlaying(false);
              setStep((s) => Math.min(active.candles.length - 1, s + 1));
            }}
            aria-label={t('Step Forward')}
          >
            <SkipForward size={14} aria-hidden="true" />
            <span>{t('Step Forward')}</span>
          </button>
          <button
            type="button"
            className="err-ctrl-btn"
            onClick={() => {
              setPlaying(false);
              setStep(0);
            }}
            aria-label={t('Reset')}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>{t('Reset')}</span>
          </button>
          <span className="err-step-counter">
            {`${visibleCount} / ${active.candles.length}`}
          </span>
        </div>
      )}
    </div>
  );
};
