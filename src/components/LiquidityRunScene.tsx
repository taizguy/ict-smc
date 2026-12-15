import React, { useEffect, useId, useState } from 'react';
import { GitBranch, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type CorridorBranch = 'lrlr-engineered' | 'hrlr-obstructed' | 'engineered-dol';

const BRANCHES: Record<
  CorridorBranch,
  {
    label: string;
    badge: string;
    title: string;
    needsFirst: string;
    thenRule: string;
    summary: string;
    warningBanner: string;
    pathPoints: string;
    pathColor: string;
    inflectionDots: { x: number; y: number; label: string }[];
    barriers: { x: number; y: number; w: number; h: number; text: string }[];
    targetLineY: number;
    targetLabel: string;
  }
> = {
  'lrlr-engineered': {
    label: 'LRLR (Clean Run)',
    badge: 'Low-Resistance Liquidity Run',
    title: 'LRLR · UNOBSTRUCTED ENGINEERED DELIVERY',
    needsFirst: 'HTF Sweep + Displacement Shift (MSS/CISD)',
    thenRule: 'Target clean internal swings (no major opposing OB/FVG)',
    summary: 'Once HTF liquidity is swept with displacement, internal lows/highs act as low-resistance stepping stones.',
    warningBanner: 'LRLR ONLY EXISTS AFTER HTF LIQUIDITY HAS ALREADY BEEN RAIDED',
    pathPoints: '64,236 146,188 188,208 274,158 320,176 418,124 468,142 588,88 674,68',
    pathColor: '#5EEAD4',
    inflectionDots: [
      { x: 188, y: 208, label: 'SSL Sweep' },
      { x: 274, y: 158, label: 'Eng. High 1' },
      { x: 418, y: 124, label: 'Eng. High 2' },
      { x: 588, y: 88, label: 'ERL Target' },
    ],
    barriers: [],
    targetLineY: 88,
    targetLabel: 'BSL · Clean Draw on Liquidity',
  },
  'hrlr-obstructed': {
    label: 'HRLR (Obstructed Path)',
    badge: 'High-Resistance Liquidity Run',
    title: 'HRLR · STALLED BY OPPOSING PD ARRAYS',
    needsFirst: 'Price pushes toward high WITHOUT clearing opposing HTF FVG/OB',
    thenRule: 'Expect choppy retracements, deep pullbacks & slow follow-through',
    summary: 'High-Resistance Liquidity Runs fight stacked opposing PD arrays, causing erratic overlap and stop-outs.',
    warningBanner: 'NOT EVERY HIGH IS AN EASY TARGET — CHECK OPPOSING PD ARRAYS FIRST',
    pathPoints: '64,236 154,186 218,224 306,162 362,216 456,154 514,204 610,160',
    pathColor: '#F59E0B',
    inflectionDots: [
      { x: 154, y: 186, label: 'Rejected at -OB' },
      { x: 306, y: 162, label: 'Rejected at -FVG' },
      { x: 456, y: 154, label: 'Chop / Overlap' },
    ],
    barriers: [
      { x: 120, y: 156, w: 126, h: 22, text: 'Opposing Bearish OB' },
      { x: 276, y: 132, w: 146, h: 22, text: 'Unmitigated HTF -FVG' },
      { x: 446, y: 126, w: 138, h: 22, text: 'Breaker Resistance' },
    ],
    targetLineY: 96,
    targetLabel: 'Distant BSL (High-Resistance)',
  },
  'engineered-dol': {
    label: 'Engineered Liquidity -> DOL',
    badge: 'Mid-Delivery Fuel',
    title: 'ENGINEERED LIQUIDITY · FUEL FOR THE NEXT LEG',
    needsFirst: 'Price builds clean internal lows (reL) during bullish pullback',
    thenRule: 'IFVG/CISD flips bearish → those engineered lows become the next DOL',
    summary: 'Internal swings engineered during a move become the exact fuel targeted once delivery flips.',
    warningBanner: 'INTERNAL SWINGS BUILT ON THE WAY UP BECOME TARGETS ON THE WAY DOWN',
    pathPoints: '64,230 150,164 210,192 296,120 356,158 430,94 494,146 576,198 666,238',
    pathColor: '#D96B52',
    inflectionDots: [
      { x: 210, y: 192, label: 'Eng. Low 1' },
      { x: 356, y: 158, label: 'Eng. Low 2' },
      { x: 430, y: 94, label: 'BSL + CISD Flip' },
      { x: 576, y: 198, label: 'DOL Swept' },
    ],
    barriers: [{ x: 398, y: 112, w: 110, h: 22, text: '-IFVG / CISD Flip' }],
    targetLineY: 192,
    targetLabel: 'Engineered SSL · Next Draw on Liquidity',
  },
};

export function LiquidityRunScene({ staticOnly = false }: { staticOnly?: boolean }) {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [branch, setBranch] = useState<CorridorBranch>('lrlr-engineered');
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

  const pointsArray = active.pathPoints.split(' ');
  const visiblePoints = staticOnly
    ? active.pathPoints
    : pointsArray.slice(0, Math.min(pointsArray.length, step * 2 + 1)).join(' ');

  return (
    <figure className="lr-figure" data-lr-figure="lr-3d-corridor">
      <div className="lr-figure-head">
        <span className="lr-head-title">
          <GitBranch size={16} aria-hidden="true" />
          <span>{t('Blueprint State Machine: LRLR vs. HRLR')}</span>
        </span>
        <span className="lr-badge">{t(active.badge)}</span>
      </div>

      <div className="lr-controls-row" role="group" aria-label={t('Blueprint State Machine: LRLR vs. HRLR')}>
        {(Object.keys(BRANCHES) as CorridorBranch[]).map((key) => (
          <button
            key={key}
            type="button"
            className={`lr-btn ${branch === key ? 'is-active' : ''}`}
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
              className="lr-btn"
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
              className="lr-btn is-primary"
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="lr-btn"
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
              className="lr-btn"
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
        viewBox="0 0 760 370"
        className="lr-svg"
        role="img"
        aria-label={t('Blueprint State Machine: LRLR vs. HRLR')}
      >
        <defs>
          <pattern id={`bp-grid-${uid}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1E293B" strokeWidth="0.8" />
          </pattern>
          <pattern id={`hatch-${uid}`} width="10" height="10" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="10" stroke="#D96B52" strokeWidth="1.8" strokeOpacity="0.24" />
          </pattern>
        </defs>

        {/* Deep charcoal blueprint canvas */}
        <rect x="6" y="6" width="748" height="358" rx="12" fill="#121619" stroke="#334155" strokeWidth="1.2" />
        <rect x="14" y="14" width="732" height="342" rx="8" fill={`url(#bp-grid-${uid})`} />

        {/* Monospace eyebrow + counter */}
        <text x="28" y="34" fontSize="10" fontWeight="700" fontFamily="monospace" letterSpacing="1.6" fill="#94A3B8">
          {t('LIQUIDITY RUNS · STATE MACHINE · FIG. 04')}
        </text>
        <text x="730" y="34" fontSize="10.5" fontWeight="700" fontFamily="monospace" textAnchor="end" fill="#94A3B8">
          {`0${step} / 04`}
        </text>
        <text x="28" y="56" fontSize="14.5" fontWeight="800" fill="#F8FAFC">
          {t(active.title)}
        </text>

        {/* NEEDS FIRST -> THEN state-machine bar */}
        <rect x="28" y="68" width="342" height="34" rx="6" fill="#1A2228" stroke="#2D3B45" />
        <text x="38" y="81" fontSize="8.5" fontWeight="800" fontFamily="monospace" letterSpacing="1.1" fill="#5EEAD4">
          {t('NEEDS FIRST')}
        </text>
        <text x="38" y="95" fontSize="10" fontWeight="600" fill="#E2E8F0">
          {t(active.needsFirst)}
        </text>

        <rect x="384" y="68" width="348" height="34" rx="6" fill="#1A2228" stroke="#2D3B45" />
        <text x="394" y="81" fontSize="8.5" fontWeight="800" fontFamily="monospace" letterSpacing="1.1" fill="#5EEAD4">
          {t('THEN')}
        </text>
        <text x="394" y="95" fontSize="10" fontWeight="600" fill="#E2E8F0">
          {t(active.thenRule)}
        </text>

        {/* Target liquidity line */}
        <line x1="36" y1={active.targetLineY + 34} x2="724" y2={active.targetLineY + 34} stroke="#64748B" strokeWidth="1.4" strokeDasharray="6 4" />
        <text x="44" y={active.targetLineY + 26} fontSize="10" fontWeight="700" fontFamily="monospace" fill="#94A3B8">
          {t(active.targetLabel)}
        </text>

        {/* Opposing PD array barriers (HRLR / CISD flip) */}
        {active.barriers.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={b.y + 34} width={b.w} height={b.h} rx="4" fill="#D96B52" fillOpacity="0.22" stroke="#D96B52" strokeWidth="1.2" />
            <text x={b.x + b.w / 2} y={b.y + 49} fontSize="9.5" fontWeight="700" textAnchor="middle" fill="#FCA5A5">
              {t(b.text)}
            </text>
          </g>
        ))}

        {/* Clean blueprint polyline path */}
        <g transform="translate(0, 34)">
          <polyline
            points={visiblePoints}
            fill="none"
            stroke={active.pathColor}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Coral inflection dots */}
          {active.inflectionDots.slice(0, step).map((dot, idx) => (
            <g key={idx}>
              <circle cx={dot.x} cy={dot.y} r="5.5" fill="#D96B52" stroke="#121619" strokeWidth="2" />
              <rect x={dot.x - 42} y={dot.y + 10} width="84" height="17" rx="3" fill="#1E293B" stroke="#334155" />
              <text x={dot.x} y={dot.y + 21.5} fontSize="9" fontWeight="700" textAnchor="middle" fill="#F8FAFC">
                {t(dot.label)}
              </text>
            </g>
          ))}
        </g>

        {/* Diagonal-hatched coral-bordered misconception banner */}
        <rect x="28" y="310" width="704" height="32" rx="6" fill={`url(#hatch-${uid})`} stroke="#D96B52" strokeWidth="1.3" />
        <text x="380" y="330" fontSize="10.5" fontWeight="800" fontFamily="monospace" letterSpacing="0.8" textAnchor="middle" fill="#FECACA">
          {t(active.warningBanner)}
        </text>
      </svg>

      <figcaption className="lr-caption">
        <span>{t(active.summary)}</span> — <em>{t('Synthetic illustration — not live quotes.')}</em>
      </figcaption>
    </figure>
  );
}
