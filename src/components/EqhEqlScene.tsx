import React, { useEffect, useState } from 'react';
import { Crosshair, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type ShelfBranch = 'exact-eqh' | 'relative-eqh' | 'eql-trendline';

interface EqCandle {
  o: number;
  h: number;
  l: number;
  c: number;
  highlight?: boolean;
}

const BRANCHES: Record<
  ShelfBranch,
  {
    label: string;
    badge: string;
    summary: string;
    keyPointTitle: string;
    keyPoint1a: string;
    keyPoint1b: string;
    keyPoint2a: string;
    keyPoint2b: string;
    bandY: number;
    bandH: number;
    isTrendline?: boolean;
    poolText: string;
    candles: EqCandle[];
  }
> = {
  'exact-eqh': {
    label: 'Exact Equal Highs (EQH)',
    badge: 'Double-Top Stop Cluster',
    summary: 'Identical swing highs concentrate retail resistance stops in one thin band before a sharp sweep.',
    keyPointTitle: 'KEY POINTS · EXACT EQH',
    keyPoint1a: 'Multiple highs touch the exact',
    keyPoint1b: 'same overhead price ceiling.',
    keyPoint2a: 'Retail sells resistance; stops',
    keyPoint2b: 'stack directly above the shelf.',
    bandY: 84,
    bandH: 14,
    poolText: '$$$  EQH Buy-Stop Pool',
    candles: [
      { o: 210, h: 176, l: 218, c: 182 },
      { o: 182, h: 132, l: 186, c: 138 },
      { o: 138, h: 90, l: 144, c: 102, highlight: true },
      { o: 102, h: 98, l: 158, c: 150 },
      { o: 150, h: 144, l: 188, c: 180 },
      { o: 180, h: 128, l: 184, c: 134 },
      { o: 134, h: 90, l: 140, c: 104, highlight: true },
      { o: 104, h: 100, l: 154, c: 148 },
      { o: 148, h: 112, l: 152, c: 118 },
      { o: 118, h: 56, l: 122, c: 96, highlight: true },
      { o: 96, h: 92, l: 176, c: 170 },
      { o: 170, h: 164, l: 224, c: 218 },
    ],
  },
  'relative-eqh': {
    label: 'Relative Equal Highs (reH)',
    badge: 'Near-Equal Tolerance Band',
    summary: 'Highs within a tight tolerance band form Relative Equal Highs (reH) and still act as one magnetic pool.',
    keyPointTitle: 'KEY POINTS · RELATIVE EQH (reH)',
    keyPoint1a: 'Slightly staggered highs still',
    keyPoint1b: 'trap the same retail stops.',
    keyPoint2a: 'Never ignore a pool just',
    keyPoint2b: 'because it misses by ticks.',
    bandY: 82,
    bandH: 22,
    poolText: '$$$  reH Tolerance Band',
    candles: [
      { o: 214, h: 178, l: 220, c: 186 },
      { o: 186, h: 140, l: 192, c: 146 },
      { o: 146, h: 92, l: 150, c: 108, highlight: true },
      { o: 108, h: 104, l: 166, c: 160 },
      { o: 160, h: 148, l: 182, c: 154 },
      { o: 154, h: 118, l: 158, c: 124 },
      { o: 124, h: 86, l: 130, c: 102, highlight: true },
      { o: 102, h: 98, l: 152, c: 146 },
      { o: 146, h: 112, l: 150, c: 120 },
      { o: 120, h: 52, l: 124, c: 98, highlight: true },
      { o: 98, h: 94, l: 184, c: 176 },
      { o: 176, h: 170, l: 232, c: 226 },
    ],
  },
  'eql-trendline': {
    label: 'Equal Lows & Trendline Pool',
    badge: 'EQL + Diagonal Stops',
    summary: 'Clean equal lows and rising trendline touches stack retail sell-stops that get swept in one impulse.',
    keyPointTitle: 'KEY POINTS · EQL & TRENDLINE',
    keyPoint1a: 'Clean touches invite retail',
    keyPoint1b: 'trendline & support buyers.',
    keyPoint2a: 'One sweep clears all trailing',
    keyPoint2b: 'stops resting below the shelf.',
    bandY: 226,
    bandH: 18,
    isTrendline: true,
    poolText: '$$$  EQL / Trendline Sell-Stops',
    candles: [
      { o: 110, h: 104, l: 158, c: 152 },
      { o: 152, h: 146, l: 204, c: 196 },
      { o: 196, h: 184, l: 238, c: 214, highlight: true },
      { o: 214, h: 154, l: 218, c: 162 },
      { o: 162, h: 158, l: 212, c: 204 },
      { o: 204, h: 192, l: 236, c: 216, highlight: true },
      { o: 216, h: 148, l: 220, c: 156 },
      { o: 156, h: 152, l: 234, c: 224, highlight: true },
      { o: 224, h: 214, l: 274, c: 226, highlight: true },
      { o: 226, h: 164, l: 230, c: 170 },
      { o: 170, h: 120, l: 176, c: 126 },
      { o: 126, h: 86, l: 132, c: 92 },
    ],
  },
};

export function EqhEqlScene({ staticOnly = false }: { staticOnly?: boolean }) {
  const { t } = useTranslation();
  const [branch, setBranch] = useState<ShelfBranch>('exact-eqh');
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

  const visibleCount = staticOnly ? 12 : Math.min(12, step * 3);

  return (
    <figure className="eq-figure" data-eq-figure="eq-3d-shelf">
      <div className="eq-figure-head">
        <span className="eq-head-title">
          <Crosshair size={16} aria-hidden="true" />
          <span>{t('Liquidity Pools: Single-Hue Highlight Map')}</span>
        </span>
        <span className="eq-badge">{t(active.badge)}</span>
      </div>

      <div className="eq-controls-row">
        {(Object.keys(BRANCHES) as ShelfBranch[]).map((key) => (
          <button
            key={key}
            type="button"
            className={`eq-btn ${branch === key ? 'is-active' : ''}`}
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
              className="eq-btn"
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
              className="eq-btn is-primary"
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="eq-btn"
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
              className="eq-btn"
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
        viewBox="0 0 760 350"
        className="eq-svg"
        role="img"
        aria-label={t('Liquidity Pools: Single-Hue Highlight Map')}
      >
        {/* Warm ivory editorial paper canvas */}
        <rect x="8" y="8" width="744" height="334" rx="12" fill="#FAF6EE" stroke="#E5DCCB" strokeWidth="1.2" />

        <text x="28" y="34" fontSize="10" fontWeight="700" letterSpacing="1.6" fill="#0891B2">
          {t('LIQUIDITY POOLS · FIG. 02 · SINGLE-HUE ISOLATION')}
        </text>
        <text x="28" y="54" fontSize="14" fontWeight="800" fill="#1E293B">
          {t(active.label)}
        </text>

        {/* Cyan tolerance / liquidity band */}
        <rect
          x="32"
          y={active.bandY}
          width="454"
          height={active.bandH}
          rx="4"
          fill="#06B6D4"
          fillOpacity="0.16"
          stroke="#06B6D4"
          strokeWidth="1"
          strokeDasharray="4 3"
        />
        <line
          x1="32"
          y1={active.bandY + active.bandH / 2}
          x2="486"
          y2={active.bandY + active.bandH / 2}
          stroke="#0891B2"
          strokeWidth="1.6"
          strokeDasharray="5 4"
        />
        {active.isTrendline && (
          <line x1="128" y1="238" x2="404" y2="230" stroke="#0E7490" strokeWidth="1.6" strokeDasharray="3 3" />
        )}
        <text x="38" y={active.bandY - 6} fontSize="10.5" fontWeight="800" fill="#0E7490">
          {t(active.poolText)}
        </text>

        {/* Single-Hue Isolated Candlesticks (neutral slate vs bright cyan key candles) */}
        {active.candles.slice(0, visibleCount).map((c, idx) => {
          const x = 62 + idx * 36;
          const top = Math.min(c.o, c.c);
          const bodyH = Math.max(6, Math.abs(c.c - c.o));
          const isKey = Boolean(c.highlight);
          const fill = isKey ? '#06B6D4' : c.c < c.o ? '#CBD5E1' : '#334155';
          const stroke = isKey ? '#0E7490' : '#1E293B';
          return (
            <g key={idx}>
              <line x1={x} y1={c.h} x2={x} y2={c.l} stroke={stroke} strokeWidth={isKey ? '2.2' : '1.5'} />
              <rect
                x={x - 7.5}
                y={top}
                width="15"
                height={bodyH}
                rx="2"
                fill={fill}
                stroke={stroke}
                strokeWidth={isKey ? '1.6' : '1'}
              />
            </g>
          );
        })}

        {/* Embedded "Key Points" workbook card inside right whitespace */}
        <rect x="506" y="72" width="226" height="214" rx="10" fill="#FFFFFF" stroke="#E2D8C5" strokeWidth="1.2" />
        <rect x="518" y="84" width="202" height="24" rx="5" fill="#ECFEFF" stroke="#A5F3FC" />
        <text x="619" y="100" fontSize="10" fontWeight="800" textAnchor="middle" fill="#0E7490">
          {t(active.keyPointTitle)}
        </text>

        <circle cx="528" cy="134" r="7" fill="#06B6D4" />
        <text x="528" y="137.5" fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
          1
        </text>
        <text x="542" y="136" fontSize="10" fontWeight="600" fill="#1E293B">
          {t(active.keyPoint1a)}
        </text>
        <text x="542" y="151" fontSize="10" fontWeight="600" fill="#1E293B">
          {t(active.keyPoint1b)}
        </text>

        <circle cx="528" cy="182" r="7" fill="#0F172A" />
        <text x="528" y="185.5" fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
          2
        </text>
        <text x="542" y="184" fontSize="10" fontWeight="600" fill="#1E293B">
          {t(active.keyPoint2a)}
        </text>
        <text x="542" y="199" fontSize="10" fontWeight="600" fill="#1E293B">
          {t(active.keyPoint2b)}
        </text>

        {/* Color legend inside card */}
        <line x1="520" y1="222" x2="718" y2="222" stroke="#E2E8F0" />
        <rect x="522" y="236" width="12" height="12" rx="2" fill="#06B6D4" stroke="#0E7490" />
        <text x="540" y="246" fontSize="10" fontWeight="700" fill="#0F172A">
          {t('Cyan = Swing Pool & Sweep Candles')}
        </text>
        <rect x="522" y="256" width="12" height="12" rx="2" fill="#334155" />
        <text x="540" y="266" fontSize="10" fontWeight="600" fill="#64748B">
          {t('Slate = Background Delivery')}
        </text>

        <text x="28" y="324" fontSize="10" fontWeight="700" fill="#64748B">
          {t(`Stage ${step} of 4 · Highlighting only liquidity-defining candles removes visual clutter.`)}
        </text>
      </svg>

      <figcaption className="eq-caption">
        <span>{t(active.summary)}</span> — <em>{t('Synthetic illustration — not live quotes.')}</em>
      </figcaption>
    </figure>
  );
}
