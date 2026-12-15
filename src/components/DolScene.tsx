import React, { useEffect, useId, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward, Target } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type DolBranch = 'irl-to-erl' | 'erl-to-irl' | 'erl-to-erl';

interface DolCandle {
  o: number;
  h: number;
  l: number;
  c: number;
  fvgNum?: string;
}

const BRANCHES: Record<
  DolBranch,
  {
    label: string;
    badge: string;
    headlinePrefix: string;
    headlineAccent: string;
    summary: string;
    fvgY: number;
    fvgH: number;
    fvgLabel: string;
    erlTopY: number;
    erlBotY: number;
    candles: DolCandle[];
    anchors: { x: number; y: number; lx: number; ly: number; text: string }[];
  }
> = {
  'irl-to-erl': {
    label: 'IRL -> ERL (Continuation)',
    badge: 'Internal FVG -> External Pool',
    headlinePrefix: 'IRL TO ERL — ',
    headlineAccent: 'CONTINUATION DELIVERY',
    summary: 'Price retraces into an Internal Range Liquidity FVG, then expands toward External Range Liquidity (BSL).',
    fvgY: 162,
    fvgH: 26,
    fvgLabel: 'IRL · Bullish FVG',
    erlTopY: 88,
    erlBotY: 238,
    candles: [
      { o: 232, h: 204, l: 238, c: 208 },
      { o: 208, h: 178, l: 214, c: 184, fvgNum: '1' },
      { o: 184, h: 126, l: 188, c: 132, fvgNum: '2' },
      { o: 132, h: 122, l: 158, c: 150, fvgNum: '3' },
      { o: 150, h: 146, l: 180, c: 174 },
      { o: 174, h: 134, l: 178, c: 138 },
      { o: 138, h: 98, l: 142, c: 104 },
      { o: 104, h: 72, l: 108, c: 82 },
    ],
    anchors: [
      { x: 256, y: 176, lx: 304, ly: 208, text: 'IRL (FVG) Tagged' },
      { x: 352, y: 82, lx: 404, ly: 66, text: 'ERL (BSL) Reached' },
    ],
  },
  'erl-to-irl': {
    label: 'ERL -> IRL (Retracement)',
    badge: 'External Sweep -> Internal FVG',
    headlinePrefix: 'ERL TO IRL — ',
    headlineAccent: 'RETRACEMENT LEG',
    summary: 'After sweeping External Range Liquidity (BSL), price seeks Internal Range Liquidity (FVG) to rebalance.',
    fvgY: 176,
    fvgH: 28,
    fvgLabel: 'IRL · Discount FVG Target',
    erlTopY: 94,
    erlBotY: 238,
    candles: [
      { o: 230, h: 196, l: 236, c: 202, fvgNum: '1' },
      { o: 202, h: 152, l: 206, c: 158, fvgNum: '2' },
      { o: 158, h: 112, l: 164, c: 118, fvgNum: '3' },
      { o: 118, h: 74, l: 124, c: 108 },
      { o: 108, h: 104, l: 152, c: 146 },
      { o: 146, h: 142, l: 190, c: 184 },
      { o: 184, h: 162, l: 194, c: 168 },
      { o: 168, h: 148, l: 174, c: 154 },
    ],
    anchors: [
      { x: 184, y: 74, lx: 224, ly: 66, text: 'ERL (BSL) Swept' },
      { x: 280, y: 188, lx: 332, ly: 214, text: 'IRL (FVG) Filled' },
    ],
  },
  'erl-to-erl': {
    label: 'ERL -> ERL (Reversal)',
    badge: 'External High -> External Low',
    headlinePrefix: 'ERL TO ERL — ',
    headlineAccent: 'FULL RANGE REVERSAL',
    summary: 'A major External High sweep + displacement shift reverses delivery all the way to the opposite External Low.',
    fvgY: 146,
    fvgH: 22,
    fvgLabel: 'Mid-Range Displacement FVG',
    erlTopY: 94,
    erlBotY: 236,
    candles: [
      { o: 174, h: 138, l: 178, c: 144 },
      { o: 144, h: 102, l: 148, c: 108 },
      { o: 108, h: 70, l: 114, c: 104 },
      { o: 104, h: 100, l: 142, c: 136, fvgNum: '1' },
      { o: 136, h: 132, l: 186, c: 180, fvgNum: '2' },
      { o: 180, h: 176, l: 212, c: 204, fvgNum: '3' },
      { o: 204, h: 198, l: 248, c: 242 },
      { o: 242, h: 220, l: 254, c: 228 },
    ],
    anchors: [
      { x: 136, y: 70, lx: 182, ly: 66, text: 'ERL High Swept' },
      { x: 328, y: 248, lx: 382, ly: 222, text: 'Opposing ERL Low' },
    ],
  },
};

export function DolScene({ staticOnly = false }: { staticOnly?: boolean }) {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [branch, setBranch] = useState<DolBranch>('irl-to-erl');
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

  const visibleCount = staticOnly ? 8 : Math.min(8, step * 2);

  return (
    <figure className="dol-figure dol-3d-wrap" data-dol-figure="dol-3d-compass">
      <div className="dol-figure-head">
        <span className="dol-head-title">
          <Target size={16} aria-hidden="true" />
          <span>{t('Research Infographic: Draw on Liquidity (IRL <-> ERL)')}</span>
        </span>
        <span className="dol-badge">{t(active.badge)}</span>
      </div>

      <div className="dol-controls-row" role="group" aria-label={t('Research Infographic: Draw on Liquidity (IRL <-> ERL)')}>
        {(Object.keys(BRANCHES) as DolBranch[]).map((key) => (
          <button
            key={key}
            type="button"
            className={`dol-btn ${branch === key ? 'is-active' : ''}`}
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
              className="dol-btn"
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
              className="dol-btn is-primary"
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="dol-btn"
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
              className="dol-btn"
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
        viewBox="0 0 760 385"
        className="dol-svg"
        role="img"
        aria-label={t('Research Infographic: Draw on Liquidity (IRL <-> ERL)')}
      >
        <defs>
          <pattern id={`dol-grid-${uid}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#F1F5F9" strokeWidth="1" />
          </pattern>
        </defs>

        {/* Fintech Research Paper White Canvas */}
        <rect x="8" y="8" width="744" height="369" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />

        {/* Tracked Eyebrow + Step Counter */}
        <text x="28" y="32" fontSize="9.5" fontWeight="800" letterSpacing="1.8" fill="#64748B">
          {t('ICT MARKET STRUCTURE STUDY · FIG. 07')}
        </text>
        <text x="732" y="32" fontSize="10.5" fontWeight="800" textAnchor="end" fill="#0D9488">
          {`0${step} / 04`}
        </text>

        {/* Headline with Single Teal Accent */}
        <text x="28" y="54" fontSize="15" fontWeight="900" fill="#0F172A">
          {t(active.headlinePrefix)}
          <tspan fill="#0D9488">{t(active.headlineAccent)}</tspan>
        </text>

        {/* Chart Panel */}
        <rect x="28" y="68" width="704" height="202" rx="8" fill={`url(#dol-grid-${uid})`} stroke="#E2E8F0" />

        {/* ERL Top & Bottom Bands */}
        <rect x="34" y={active.erlTopY - 12} width="692" height="18" rx="3" fill="#E0F2FE" fillOpacity="0.7" />
        <line x1="34" y1={active.erlTopY} x2="726" y2={active.erlTopY} stroke="#0284C7" strokeWidth="1.4" strokeDasharray="5 4" />
        <text x="720" y={active.erlTopY - 3} fontSize="9.5" fontWeight="800" textAnchor="end" fill="#0369A1">
          {t('ERL · RANGE HIGH (BSL)')}
        </text>

        <rect x="34" y={active.erlBotY - 6} width="692" height="18" rx="3" fill="#FFE4E6" fillOpacity="0.7" />
        <line x1="34" y1={active.erlBotY} x2="726" y2={active.erlBotY} stroke="#E11D48" strokeWidth="1.4" strokeDasharray="5 4" />
        <text x="720" y={active.erlBotY + 9} fontSize="9.5" fontWeight="800" textAnchor="end" fill="#BE123C">
          {t('ERL · RANGE LOW (SSL)')}
        </text>

        {/* Translucent Teal IRL FVG Box */}
        <rect
          x="64"
          y={active.fvgY}
          width="396"
          height={active.fvgH}
          rx="3"
          fill="#14B8A6"
          fillOpacity="0.16"
          stroke="#0D9488"
          strokeWidth="1.1"
        />
        <text x="454" y={active.fvgY + 15} fontSize="9.5" fontWeight="800" textAnchor="end" fill="#0F766E">
          {t(active.fvgLabel)}
        </text>

        {/* Flat-Vector Emerald & Charcoal Candles + 1-2-3 FVG Markers */}
        {active.candles.slice(0, visibleCount).map((c, idx) => {
          const cx = 88 + idx * 48;
          const bull = c.c < c.o;
          const top = Math.min(c.o, c.c);
          const bodyH = Math.max(6, Math.abs(c.c - c.o));
          const fill = bull ? '#10B981' : '#1F2937';
          return (
            <g key={idx}>
              <line x1={cx} y1={c.h} x2={cx} y2={c.l} stroke="#1F2937" strokeWidth="1.6" />
              <rect x={cx - 8} y={top} width="16" height={bodyH} rx="1.5" fill={fill} />
              {c.fvgNum && (
                <g>
                  <circle cx={cx} cy={c.l + 12} r="7.5" fill="#0F172A" />
                  <text x={cx} y={c.l + 15} fontSize="9" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
                    {c.fvgNum}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Open-circle anchor dots + rounded pointer lines */}
        {active.anchors.slice(0, Math.max(1, Math.floor(step / 2))).map((a, idx) => (
          <g key={idx}>
            <polyline points={`${a.x},${a.y} ${a.lx},${a.ly}`} fill="none" stroke="#0F172A" strokeWidth="1.3" />
            <circle cx={a.x} cy={a.y} r="3.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
            <rect x={a.lx} y={a.ly - 10} width="118" height="18" rx="4" fill="#FFFFFF" stroke="#CBD5E1" />
            <text x={a.lx + 7} y={a.ly + 2.5} fontSize="9.5" fontWeight="800" fill="#0F172A">
              {t(a.text)}
            </text>
          </g>
        ))}

        {/* Bottom 2-Column ERL vs IRL Summary Card */}
        <rect x="28" y="282" width="344" height="82" rx="8" fill="#F8FAFC" stroke="#CBD5E1" />
        <rect x="40" y="294" width="8" height="8" rx="2" fill="#0D9488" />
        <text x="54" y="302" fontSize="10.5" fontWeight="800" fill="#0F172A">
          {t('IRL · Internal Range Liquidity')}
        </text>
        <text x="40" y="322" fontSize="10" fontWeight="600" fill="#475569">
          {t('FVGs, internal swing highs/lows & BPRs inside')}
        </text>
        <text x="40" y="338" fontSize="10" fontWeight="600" fill="#475569">
          {t('the dealing range that launch the next ERL run.')}
        </text>

        <rect x="388" y="282" width="344" height="82" rx="8" fill="#F8FAFC" stroke="#CBD5E1" />
        <rect x="400" y="294" width="8" height="8" rx="2" fill="#0284C7" />
        <text x="414" y="302" fontSize="10.5" fontWeight="800" fill="#0F172A">
          {t('ERL · External Range Liquidity')}
        </text>
        <text x="400" y="322" fontSize="10" fontWeight="600" fill="#475569">
          {t('Range highs/lows & old BSL/SSL pools outside')}
        </text>
        <text x="400" y="338" fontSize="10" fontWeight="600" fill="#475569">
          {t('the range — where price either reverses or expands.')}
        </text>
      </svg>

      <figcaption className="dol-caption">
        {t(active.summary)} — <em>{t('Synthetic illustration — not live quotes.')}</em>
      </figcaption>
    </figure>
  );
}
