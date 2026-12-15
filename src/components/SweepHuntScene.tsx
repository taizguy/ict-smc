import React, { useEffect, useId, useState } from 'react';
import { Eye, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type EngineBranch = 'wick-sweep' | 'body-break' | 'first-retrace-trap';

interface MonoCandle {
  o: number;
  h: number;
  l: number;
  c: number;
  glow?: boolean;
}

const BRANCHES: Record<
  EngineBranch,
  {
    label: string;
    badge: string;
    hook: string;
    subHook: string;
    summary: string;
    poolY: number;
    poolLabel: string;
    pillLabel: string;
    pillX: number;
    pillY: number;
    glowX: number;
    glowY: number;
    traderATitle: string;
    traderANote1: string;
    traderANote2: string;
    traderBTitle: string;
    traderBNote1: string;
    traderBNote2: string;
    candles: MonoCandle[];
  }
> = {
  'wick-sweep': {
    label: 'Wick Sweep (Rejection)',
    badge: '1 Tick · Reversal Signal',
    hook: '1 TICK. ONE WICK.',
    subHook: 'BODIES TELL THE STORY · WICKS DO THE DAMAGE',
    summary: 'Price pierces the pool by a single wick and closes back inside, signaling institutional absorption.',
    poolY: 118,
    poolLabel: 'PDH / Resting Buy-Stops',
    pillLabel: '1 tick sweep',
    pillX: 306,
    pillY: 66,
    glowX: 306,
    glowY: 88,
    traderATitle: 'TRADER A · RETAIL',
    traderANote1: '"It broke the high! Buy the breakout."',
    traderANote2: 'Enters long into resting supply.',
    traderBTitle: 'TRADER B · SMC',
    traderBNote1: '"Wick pierced stops, body closed inside."',
    traderBNote2: 'Waits for CISD/MSS to short.',
    candles: [
      { o: 244, h: 204, l: 252, c: 210 },
      { o: 210, h: 170, l: 216, c: 176 },
      { o: 176, h: 124, l: 182, c: 136 },
      { o: 136, h: 132, l: 176, c: 170 },
      { o: 170, h: 142, l: 174, c: 148 },
      { o: 148, h: 86, l: 154, c: 134, glow: true },
      { o: 134, h: 128, l: 196, c: 190 },
      { o: 190, h: 184, l: 242, c: 234 },
      { o: 234, h: 226, l: 278, c: 270 },
    ],
  },
  'body-break': {
    label: 'Body Close (True Expansion)',
    badge: 'Displacement · Continuation',
    hook: 'NO REJECTION. FULL BODY.',
    subHook: 'CLOSING ABOVE THE POOL SIGNALS REPRICING',
    summary: 'A full-bodied displacement candle closes cleanly beyond the pool, confirming continuation rather than a sweep.',
    poolY: 164,
    poolLabel: 'Range High / Expansion Gate',
    pillLabel: 'body close',
    pillX: 306,
    pillY: 96,
    glowX: 306,
    glowY: 136,
    traderATitle: 'TRADER A · FADE TRAP',
    traderANote1: '"It tagged the high, I am shorting."',
    traderANote2: 'Fades real institutional displacement.',
    traderBTitle: 'TRADER B · SMC',
    traderBNote1: '"Full body closed above, leaving FVG."',
    traderBNote2: 'Buys pullback into displacement FVG.',
    candles: [
      { o: 256, h: 226, l: 264, c: 232 },
      { o: 232, h: 196, l: 238, c: 204 },
      { o: 204, h: 168, l: 210, c: 178 },
      { o: 178, h: 172, l: 202, c: 196 },
      { o: 196, h: 168, l: 200, c: 174 },
      { o: 174, h: 110, l: 178, c: 118, glow: true },
      { o: 118, h: 86, l: 124, c: 94 },
      { o: 94, h: 90, l: 138, c: 130 },
      { o: 130, h: 74, l: 134, c: 82 },
    ],
  },
  'first-retrace-trap': {
    label: 'First-Retracement Stop Run',
    badge: 'Early-Entry Trap',
    hook: 'SECOND SWEEP CLEARS EARLY SHORTS.',
    subHook: 'FIRST RETRACEMENT OFTEN SWEEPS EARLY DISPLACEMENT SELLERS',
    summary: 'Early traders who chase initial displacement get swept on the first retracement before the real move.',
    poolY: 138,
    poolLabel: 'Initial Swing High (Early Stops)',
    pillLabel: 'early stops swept',
    pillX: 344,
    pillY: 84,
    glowX: 344,
    glowY: 106,
    traderATitle: 'TRADER A · CHASER',
    traderANote1: '"I shorted the very first down candle!"',
    traderANote2: 'Stopped out on the 1st retracement.',
    traderBTitle: 'TRADER B · PATIENT',
    traderBNote1: '"Wait for 1st retracement to clear stops."',
    traderBNote2: 'Enters after trap sweep + MSS.',
    candles: [
      { o: 168, h: 142, l: 174, c: 148 },
      { o: 148, h: 142, l: 198, c: 192 },
      { o: 192, h: 186, l: 224, c: 216 },
      { o: 216, h: 168, l: 222, c: 174 },
      { o: 174, h: 144, l: 180, c: 150 },
      { o: 150, h: 146, l: 182, c: 176 },
      { o: 176, h: 104, l: 180, c: 146, glow: true },
      { o: 146, h: 142, l: 222, c: 216 },
      { o: 216, h: 210, l: 276, c: 268 },
    ],
  },
};

export function SweepHuntScene({ staticOnly = false }: { staticOnly?: boolean }) {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [branch, setBranch] = useState<EngineBranch>('wick-sweep');
  const [step, setStep] = useState<number>(4);
  const [playing, setPlaying] = useState(false);

  const active = BRANCHES[branch];

  useEffect(() => {
    if (staticOnly) {
      setStep(4);
      setPlaying(false);
    }
  }, [staticOnly]);

  useEffect(() => {
    if (!playing || staticOnly) return;
    const id = window.setInterval(() => {
      setStep((s) => (s >= 4 ? 1 : s + 1));
    }, 1500);
    return () => window.clearInterval(id);
  }, [playing, staticOnly]);

  const visibleCount = staticOnly ? 9 : Math.min(9, step * 2 + 1);

  return (
    <figure className="sh-figure" data-sh-figure="sh-3d-engine">
      <div className="sh-figure-head">
        <span className="sh-head-title">
          <Eye size={16} aria-hidden="true" />
          <span>{t('Monochrome Sweep Stage: Bodies vs. Wicks')}</span>
        </span>
        <span className="sh-badge">{t(active.badge)}</span>
      </div>

      <div className="sh-controls-row">
        {(Object.keys(BRANCHES) as EngineBranch[]).map((key) => (
          <button
            key={key}
            type="button"
            className={`sh-btn ${branch === key ? 'is-active' : ''}`}
            onClick={() => {
              setPlaying(false);
              setBranch(key);
              setStep(4);
            }}
          >
            {t(BRANCHES[key].label)}
          </button>
        ))}
        {!staticOnly && (
          <>
            <button
              type="button"
              className="sh-btn"
              onClick={() => {
                setPlaying(false);
                setStep((s) => (s <= 1 ? 4 : s - 1));
              }}
              aria-label={t('Previous step')}
            >
              <SkipBack size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="sh-btn is-primary"
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="sh-btn"
              onClick={() => {
                setPlaying(false);
                setStep((s) => (s >= 4 ? 1 : s + 1));
              }}
              aria-label={t('Next step')}
            >
              <SkipForward size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="sh-btn"
              onClick={() => {
                setPlaying(false);
                setStep(1);
              }}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </>
        )}
      </div>

      <svg
        viewBox="0 0 760 360"
        className="sh-svg"
        role="img"
        aria-label={t('Monochrome Sweep Stage: Bodies vs. Wicks')}
      >
        <defs>
          <radialGradient id={`wick-glow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.48" />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Pure black outer frame + dark #111111 inner stage */}
        <rect x="6" y="6" width="748" height="348" rx="14" fill="#09090B" />
        <rect x="18" y="64" width="466" height="274" rx="10" fill="#111113" stroke="#27272A" strokeWidth="1.2" />

        {/* 2-Tier Monochrome Hook Header */}
        <text x="24" y="31" fontSize="15.5" fontWeight="900" letterSpacing="1" fill="#FFFFFF">
          {t(active.hook)}
        </text>
        <rect x="24" y="40" width="38" height="2.5" fill="#FFFFFF" />
        <text x="72" y="49" fontSize="9.2" fontWeight="700" letterSpacing="1.1" fill="#A1A1AA">
          {t(active.subHook)}
        </text>

        {/* Pool line */}
        <line x1="34" y1={active.poolY} x2="468" y2={active.poolY} stroke="#71717A" strokeWidth="1.5" strokeDasharray="6 4" />
        <text x="42" y={active.poolY - 7} fontSize="10" fontWeight="700" fill="#D4D4D8">
          {t(active.poolLabel)}
        </text>

        {/* Radial glow halo behind the trigger wick/candle */}
        {visibleCount >= 6 && (
          <circle cx={active.glowX} cy={active.glowY} r="44" fill={`url(#wick-glow-${uid})`} />
        )}

        {/* Strict Monochrome Flat-Vector Candles */}
        {active.candles.slice(0, visibleCount).map((c, idx) => {
          const x = 76 + idx * 44;
          const bull = c.c < c.o;
          const top = Math.min(c.o, c.c);
          const bodyH = Math.max(6, Math.abs(c.c - c.o));
          const fill = bull ? '#FFFFFF' : '#52525B';
          const stroke = c.glow ? '#FFFFFF' : bull ? '#E4E4E7' : '#71717A';
          return (
            <g key={idx}>
              <line x1={x} y1={c.h} x2={x} y2={c.l} stroke={stroke} strokeWidth={c.glow ? '2.2' : '1.5'} />
              <rect
                x={x - 9}
                y={top}
                width="18"
                height={bodyH}
                rx="1.5"
                fill={fill}
                stroke={stroke}
                strokeWidth={c.glow ? '1.8' : '1'}
              />
            </g>
          );
        })}

        {/* Solid white pill badge pointing to key sweep/break */}
        {visibleCount >= 6 && (
          <g>
            <rect x={active.pillX - 46} y={active.pillY - 11} width="92" height="20" rx="10" fill="#FFFFFF" />
            <text x={active.pillX} y={active.pillY + 2.5} fontSize="10" fontWeight="800" textAnchor="middle" fill="#09090B">
              {t(active.pillLabel)}
            </text>
          </g>
        )}

        {/* Right Side: "Same Wick, Two Traders" Split Comparison */}
        <rect x="498" y="64" width="244" height="130" rx="10" fill="#18181B" stroke="#27272A" strokeWidth="1.2" />
        <rect x="512" y="76" width="128" height="20" rx="4" fill="#27272A" />
        <text x="520" y="89.5" fontSize="9.5" fontWeight="800" fill="#A1A1AA">
          {t(active.traderATitle)}
        </text>
        <text x="512" y="120" fontSize="11" fontWeight="700" fill="#F4F4F5">
          {t(active.traderANote1)}
        </text>
        <text x="512" y="146" fontSize="10.5" fontWeight="500" fill="#A1A1AA">
          {t(active.traderANote2)}
        </text>

        <rect x="498" y="206" width="244" height="132" rx="10" fill="#18181B" stroke="#FFFFFF" strokeWidth="1.4" />
        <rect x="512" y="218" width="122" height="20" rx="4" fill="#FFFFFF" />
        <text x="520" y="231.5" fontSize="9.5" fontWeight="900" fill="#09090B">
          {t(active.traderBTitle)}
        </text>
        <text x="512" y="264" fontSize="11" fontWeight="700" fill="#FFFFFF">
          {t(active.traderBNote1)}
        </text>
        <text x="512" y="290" fontSize="10.5" fontWeight="500" fill="#D4D4D8">
          {t(active.traderBNote2)}
        </text>
        <text x="512" y="322" fontSize="9.5" fontWeight="700" fill="#71717A">
          {t(`Stage ${step} of 4`)}
        </text>
      </svg>

      <figcaption className="sh-caption">
        <span>{t(active.summary)}</span> — <em>{t('Synthetic illustration — not live quotes.')}</em>
      </figcaption>
    </figure>
  );
}
