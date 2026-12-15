import React, { useEffect, useState } from 'react';
import { Layers, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type AtlasBranch = 'daily-to-m15' | 'h4-to-m5' | 'route-a-vs-b';

const BRANCHES: Record<
  AtlasBranch,
  {
    label: string;
    badge: string;
    htfPill: string;
    ltfPill: string;
    summary: string;
    footerRule: string;
    htfLevelTop: string;
    htfLevelBot: string;
    htfCandles: { o: number; h: number; l: number; c: number; sweep?: boolean }[];
    ltfCandles: { o: number; h: number; l: number; c: number; key?: boolean }[];
    cisdY: number;
    fvgY: number;
    fvgH: number;
  }
> = {
  'daily-to-m15': {
    label: 'Daily Sweep -> M15 Shift',
    badge: 'Daily PDL -> M15 Entry',
    htfPill: 'HTF · DAILY',
    ltfPill: 'LTF · M15 DELIVERY',
    summary: 'Daily candle wicks below PDL to sweep sell-stops, while M15 unpacks that single wick into Sweep -> CISD -> FVG.',
    footerRule: 'HTF Sweep (Daily PDL) + LTF CISD + M15 FVG = Aligned Delivery',
    htfLevelTop: 'PDH · Opposing BSL',
    htfLevelBot: 'PDL · Daily Sellside Pool',
    htfCandles: [
      { o: 124, h: 104, l: 158, c: 150 },
      { o: 150, h: 144, l: 214, c: 204 },
      { o: 204, h: 112, l: 246, c: 120, sweep: true },
    ],
    ltfCandles: [
      { o: 186, h: 180, l: 218, c: 212 },
      { o: 212, h: 206, l: 246, c: 224, key: true },
      { o: 224, h: 184, l: 228, c: 188 },
      { o: 188, h: 154, l: 192, c: 158, key: true },
      { o: 158, h: 154, l: 184, c: 178 },
      { o: 178, h: 132, l: 182, c: 136 },
      { o: 136, h: 102, l: 140, c: 108 },
    ],
    cisdY: 186,
    fvgY: 168,
    fvgH: 18,
  },
  'h4-to-m5': {
    label: 'H4 Pool -> M5 Entry',
    badge: 'H4 Sweep -> M5 Repricing',
    htfPill: 'HTF · H4',
    ltfPill: 'LTF · M5 DELIVERY',
    summary: 'An H4 sweep of equal highs triggers an M5 bearish CISD and FVG continuation into opposing H4 liquidity.',
    footerRule: 'HTF Sweep (H4 BSL) + M5 CISD + M5 FVG = High-Precision Short',
    htfLevelTop: 'H4 Equal Highs (BSL)',
    htfLevelBot: 'H4 Discount SSL Target',
    htfCandles: [
      { o: 204, h: 162, l: 210, c: 168 },
      { o: 168, h: 118, l: 174, c: 124 },
      { o: 124, h: 86, l: 208, c: 198, sweep: true },
    ],
    ltfCandles: [
      { o: 142, h: 114, l: 146, c: 120 },
      { o: 120, h: 86, l: 124, c: 112, key: true },
      { o: 112, h: 108, l: 156, c: 150 },
      { o: 150, h: 144, l: 186, c: 180, key: true },
      { o: 180, h: 148, l: 184, c: 154 },
      { o: 154, h: 150, l: 202, c: 196 },
      { o: 196, h: 190, l: 234, c: 226 },
    ],
    cisdY: 144,
    fvgY: 148,
    fvgH: 18,
  },
  'route-a-vs-b': {
    label: 'Route A Top-Down Alignment',
    badge: 'HTF Draw Governs LTF',
    summary: 'Route A anchors Weekly/Daily Draw on Liquidity first so LTF entries never fight the HTF expansion leg.',
    htfPill: 'ROUTE A · HTF DRAW',
    ltfPill: 'CLOCK · LTF TRIGGER',
    footerRule: 'Never mix Route A HTF bias with an opposing Route B LTF entry',
    htfLevelTop: 'Weekly / Daily BSL Draw',
    htfLevelBot: 'HTF Discount FVG Origin',
    htfCandles: [
      { o: 228, h: 194, l: 236, c: 200 },
      { o: 200, h: 152, l: 206, c: 158 },
      { o: 158, h: 104, l: 164, c: 112, sweep: true },
    ],
    ltfCandles: [
      { o: 214, h: 208, l: 236, c: 228 },
      { o: 228, h: 198, l: 232, c: 204 },
      { o: 204, h: 174, l: 208, c: 180, key: true },
      { o: 180, h: 176, l: 198, c: 192 },
      { o: 192, h: 148, l: 196, c: 154 },
      { o: 154, h: 118, l: 158, c: 124 },
      { o: 124, h: 98, l: 128, c: 106 },
    ],
    cisdY: 198,
    fvgY: 180,
    fvgH: 16,
  },
};

export function HtfLiquidityScene({ staticOnly = false }: { staticOnly?: boolean }) {
  const { t } = useTranslation();
  const [branch, setBranch] = useState<AtlasBranch>('daily-to-m15');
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

  const visibleLtf = staticOnly ? 7 : Math.min(7, step * 2);

  return (
    <figure className="hlm-figure hlm-3d-wrap" data-hlm-figure="hlm-3d-atlas">
      <div className="hlm-figure-head">
        <span className="hlm-head-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('2-Pane HTF <-> LTF Liquidity Sync Map')}</span>
        </span>
        <span className="hlm-badge">{t(active.badge)}</span>
      </div>

      <div className="hlm-controls-row" role="group" aria-label={t('2-Pane HTF <-> LTF Liquidity Sync Map')}>
        {(Object.keys(BRANCHES) as AtlasBranch[]).map((key) => (
          <button
            key={key}
            type="button"
            className={`hlm-btn ${branch === key ? 'is-active' : ''}`}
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
              className="hlm-btn"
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
              className="hlm-btn is-primary"
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="hlm-btn"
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
              className="hlm-btn"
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
        viewBox="0 0 760 365"
        className="hlm-svg"
        role="img"
        aria-label={t('2-Pane HTF <-> LTF Liquidity Sync Map')}
      >
        {/* Matte Charcoal Outer Canvas (@sixlots_ style) */}
        <rect x="6" y="6" width="748" height="353" rx="14" fill="#1E1E1E" stroke="#333333" strokeWidth="1.2" />

        {/* Two-tone split header */}
        <text x="28" y="34" fontSize="15" fontWeight="800" fill="#8A76B8">
          {t('HTF')}
          <tspan fill="#FFFFFF"> {t('Liquidity Sync')}</tspan>
        </text>
        <text x="732" y="34" fontSize="10.5" fontWeight="700" textAnchor="end" fill="#A0A0A0">
          {`0${step} / 04`}
        </text>

        {/* Left Elevated Card: HTF Candles */}
        <rect x="22" y="50" width="248" height="252" rx="10" fill="#252525" stroke="#383838" />
        <rect x="34" y="62" width="118" height="22" rx="11" fill="#8A76B8" fillOpacity="0.22" stroke="#8A76B8" />
        <text x="93" y="76.5" fontSize="10" fontWeight="800" textAnchor="middle" fill="#D8CCF2">
          {t(active.htfPill)}
        </text>

        {active.htfCandles.map((c, idx) => {
          const cx = 74 + idx * 64;
          const bull = c.c < c.o;
          const top = Math.min(c.o, c.c);
          const bodyH = Math.max(8, Math.abs(c.c - c.o));
          return (
            <g key={idx}>
              <line x1={cx} y1={c.h} x2={cx} y2={c.l} stroke={c.sweep ? '#38BDF8' : '#D4D4D8'} strokeWidth="2" />
              <rect
                x={cx - 14}
                y={top}
                width="28"
                height={bodyH}
                rx="2"
                fill={bull ? '#FFFFFF' : '#7B68A8'}
                stroke={c.sweep ? '#38BDF8' : '#E4E4E7'}
                strokeWidth={c.sweep ? '1.8' : '1'}
              />
            </g>
          );
        })}

        {/* Right Elevated Card: Zoomed-in LTF Delivery */}
        <rect x="284" y="50" width="454" height="252" rx="10" fill="#252525" stroke="#383838" />
        <rect x="298" y="62" width="136" height="22" rx="11" fill="#06B6D4" fillOpacity="0.2" stroke="#22D3EE" />
        <text x="366" y="76.5" fontSize="10" fontWeight="800" textAnchor="middle" fill="#67E8F9">
          {t(active.ltfPill)}
        </text>

        {/* Cross-pane dashed OHLC projection lines linking HTF -> LTF */}
        <line x1="36" y1="106" x2="722" y2="106" stroke="#8A76B8" strokeWidth="1.2" strokeDasharray="5 4" />
        <text x="718" y="100" fontSize="9.5" fontWeight="700" textAnchor="end" fill="#C4B5FD">
          {t(active.htfLevelTop)}
        </text>

        <line x1="36" y1="242" x2="722" y2="242" stroke="#22D3EE" strokeWidth="1.2" strokeDasharray="5 4" />
        <text x="718" y="256" fontSize="9.5" fontWeight="700" textAnchor="end" fill="#67E8F9">
          {t(active.htfLevelBot)}
        </text>

        {/* Lavender FVG box inside LTF pane */}
        <rect
          x="336"
          y={active.fvgY}
          width="368"
          height={active.fvgH}
          rx="3"
          fill="#8A76B8"
          fillOpacity="0.25"
          stroke="#A78BFA"
          strokeWidth="1"
        />
        <text x="698" y={active.fvgY + 12.5} fontSize="9" fontWeight="800" textAnchor="end" fill="#DDD6FE">
          {t('LTF FVG Entry Zone')}
        </text>

        {/* Yellow CISD Trigger Line */}
        <line x1="354" y1={active.cisdY} x2="704" y2={active.cisdY} stroke="#FACC15" strokeWidth="1.8" strokeDasharray="4 3" />
        <text x="304" y={active.cisdY + 3.5} fontSize="9.5" fontWeight="800" fill="#FDE047">
          {t('CISD')}
        </text>

        {/* LTF Candles */}
        {active.ltfCandles.slice(0, visibleLtf).map((c, idx) => {
          const cx = 344 + idx * 54;
          const bull = c.c < c.o;
          const top = Math.min(c.o, c.c);
          const bodyH = Math.max(6, Math.abs(c.c - c.o));
          return (
            <g key={idx}>
              <line x1={cx} y1={c.h} x2={cx} y2={c.l} stroke={c.key ? '#22D3EE' : '#D4D4D8'} strokeWidth="1.6" />
              <rect
                x={cx - 9}
                y={top}
                width="18"
                height={bodyH}
                rx="2"
                fill={bull ? '#FFFFFF' : '#7B68A8'}
                stroke={c.key ? '#22D3EE' : '#E4E4E7'}
                strokeWidth={c.key ? '1.5' : '0.9'}
              />
            </g>
          );
        })}

        {/* Bottom Summary Pill */}
        <rect x="22" y="314" width="716" height="32" rx="8" fill="#2A2A2A" stroke="#3F3F46" />
        <text x="380" y="334" fontSize="10.5" fontWeight="700" textAnchor="middle" fill="#E4E4E7">
          {t(active.footerRule)}
        </text>
      </svg>

      <figcaption className="hlm-caption">
        {t(active.summary)} — <em>{t('Synthetic illustration — not live quotes.')}</em>
      </figcaption>
    </figure>
  );
}
