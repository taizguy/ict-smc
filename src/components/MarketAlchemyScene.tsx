import React, { useEffect, useState } from 'react';
import { Box, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type AlchemyMode = 'overshoot-response' | 'early-touch' | 'continued-rise';

interface MaCandle {
  t: string;
  o: number;
  h: number;
  l: number;
  c: number;
  inLunch?: boolean;
  tag?: 'gap' | 'overshoot' | 'ifvg';
}

const MA_BRANCHES: Record<
  AlchemyMode,
  {
    label: string;
    candles: MaCandle[];
    stageTitles: [string, string, string, string];
    stageNotes: [string, string, string, string];
  }
> = {
  'overshoot-response': {
    label: 'Overshoot + Response',
    candles: [
      { t: '09:30', o: 29476.25, h: 29560, l: 29476.25, c: 29548, tag: 'gap' },
      { t: '10:30', o: 29548, h: 29752, l: 29542, c: 29738 },
      { t: '11:45', o: 29738, h: 29782, l: 29732, c: 29774, inLunch: true, tag: 'overshoot' },
      { t: '12:05', o: 29774, h: 29778, l: 29724, c: 29728, inLunch: true, tag: 'ifvg' },
      { t: '12:40', o: 29728, h: 29742, l: 29674, c: 29678.5, inLunch: true },
      { t: '13:26', o: 29678.5, h: 29688, l: 29595.25, c: 29608, inLunch: true },
    ],
    stageTitles: ['1. RTH Gap Base', '2. Pre-11:30 Ignored', '3. -8 Overshoot 29,782', '4. iFVG & Event Horizon'],
    stageNotes: [
      'Stage 1: Anchor Fib 0 at 16:14 close (29,510.00) and Fib 1 at 09:30 open (29,476.25) — fixed 33.75-point RTH opening gap.',
      'Stage 2: Morning expansion blows through -6.5 (29,729.375) and -7.0 (29,746.25) before 11:30 NY — excluded outside lunch window.',
      'Stage 3: Inside 11:30–12:30 NY lunch, price overshoots -8.0 (29,780.00) by +2.00 pts to 29,782.00. Log location without blind shorting.',
      'Stage 4: Bearish displacement flips the imbalance to an Inverse FVG (29,773.25) and draws toward Event Horizon (29,678.375) and 29,595.25.',
    ],
  },
  'early-touch': {
    label: 'Early Touch (<11:30)',
    candles: [
      { t: '09:30', o: 29476.25, h: 29580, l: 29476.25, c: 29568, tag: 'gap' },
      { t: '10:15', o: 29568, h: 29780, l: 29564, c: 29758 },
      { t: '10:45', o: 29758, h: 29764, l: 29712, c: 29726 },
      { t: '11:45', o: 29726, h: 29748, l: 29714, c: 29738, inLunch: true },
      { t: '12:30', o: 29738, h: 29756, l: 29724, c: 29744, inLunch: true },
      { t: '13:15', o: 29744, h: 29760, l: 29730, c: 29752, inLunch: true },
    ],
    stageTitles: ['1. RTH Gap Base', '2. Early Morning Tag', '3. Lunch Opens Quiet', '4. Log Outside Window'],
    stageNotes: [
      'Stage 1: RTH opening gap anchors (29,510.00 and 29,476.25) remain locked ahead of the morning session.',
      'Stage 2: Price tags -7.0 / -8.0 at 10:15 NY BEFORE 11:30 — even if accurate geometrically, it fails the pre-declared time gate.',
      'Stage 3: Once 11:30–13:30 NY opens, candles consolidate below the earlier encounter with no fresh lunch-window sweep.',
      'Stage 4: Record an unqualified pre-11:30 touch cleanly rather than shifting your time boundary backward after seeing the chart.',
    ],
  },
  'continued-rise': {
    label: 'Continued Expansion',
    candles: [
      { t: '09:30', o: 29476.25, h: 29565, l: 29476.25, c: 29552, tag: 'gap' },
      { t: '10:45', o: 29552, h: 29754, l: 29548, c: 29746 },
      { t: '11:45', o: 29746, h: 29784, l: 29740, c: 29781, inLunch: true, tag: 'overshoot' },
      { t: '12:05', o: 29781, h: 29808, l: 29776, c: 29804, inLunch: true },
      { t: '12:40', o: 29804, h: 29828, l: 29798, c: 29824, inLunch: true },
      { t: '13:15', o: 29824, h: 29845, l: 29818, c: 29840, inLunch: true },
    ],
    stageTitles: ['1. RTH Gap Base', '2. Pre-Lunch Drive', '3. Closes Above -8.0', '4. No Short Shift'],
    stageNotes: [
      'Stage 1: Same fixed RTH opening gap anchors (Fib 0 = 29,510.00, Fib 1 = 29,476.25).',
      'Stage 2: Sustained record-high momentum climbs cleanly through -6.5 and -7.0 heading into NY lunch.',
      'Stage 3: Candle 3 hits 29,780.00 (-8.0) inside lunch and closes bullish above it at 29,781.00 — touch alone is never a signal.',
      'Stage 4: Zero inverse FVG response arrives; consecutive closes above 29,800 confirm why top-picking without response confirmation fails.',
    ],
  },
};

export const MarketAlchemyScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<AlchemyMode>('overshoot-response');
  const [stepIndex, setStepIndex] = useState<number>(staticOnly ? 3 : 0);
  const [playing, setPlaying] = useState<boolean>(!staticOnly);

  useEffect(() => {
    if (staticOnly) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setPlaying(false);
      setStepIndex(3);
    }
  }, [staticOnly]);

  useEffect(() => {
    if (staticOnly || !playing) return;
    const id = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % 4);
    }, 1850);
    return () => window.clearInterval(id);
  }, [playing, staticOnly]);

  const branch = MA_BRANCHES[mode];
  const visibleCount = [1, 2, 4, 6][stepIndex] ?? 6;
  const width = 720;
  const height = 320;
  const padL = 62;
  const padR = 178;
  const padT = 22;
  const padB = 34;
  const plotW = width - padL - padR;
  const innerH = height - padT - padB;
  const pMin = 29460;
  const pMax = 29858;
  const mapY = (p: number) => padT + ((pMax - p) / (pMax - pMin)) * innerH;
  const colW = plotW / 6;

  const levels = [
    { label: '-8.0', price: 29780, color: '#e11d48' },
    { label: '-7.0', price: 29746.25, color: '#d97706' },
    { label: 'Event H.', price: 29678.375, color: '#059669' },
    { label: 'Deep Low', price: 29595.5, color: '#0891b2' },
    { label: '0.0 Close', price: 29510, color: '#0284c7' },
  ];

  const selectMode = (next: AlchemyMode) => {
    setMode(next);
    setStepIndex(2);
    setPlaying(false);
  };

  return (
    <figure className="ma-card" data-ma-figure="scene">
      <div className="ma-card-head">
        <div className="ma-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('Interactive RTH Gap & −8 ATH Lunch Window Stage')}</span>
        </div>
        <span className="ma-badge">{t('Step-by-Step Replay')}</span>
      </div>

      {!staticOnly && (
        <div className="ma-stage-controls">
          <div className="ma-btn-row">
            {(['overshoot-response', 'early-touch', 'continued-rise'] as AlchemyMode[]).map((m) => (
              <button
                key={m}
                type="button"
                className={`ma-btn ${mode === m ? 'is-active' : ''}`}
                onClick={() => selectMode(m)}
              >
                {t(MA_BRANCHES[m].label)}
              </button>
            ))}
          </div>
          <div className="ma-stage-actions">
            <button
              type="button"
              className="ma-btn"
              onClick={() => {
                setPlaying(false);
                setStepIndex((s) => Math.max(0, s - 1));
              }}
              aria-label={t('Previous stage')}
            >
              <SkipBack size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={`ma-btn ${playing ? 'is-active' : ''}`}
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? t('Pause replay') : t('Play replay')}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="ma-btn"
              onClick={() => {
                setPlaying(false);
                setStepIndex((s) => Math.min(3, s + 1));
              }}
              aria-label={t('Next stage')}
            >
              <SkipForward size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="ma-btn"
              onClick={() => {
                setStepIndex(0);
                setPlaying(true);
              }}
              aria-label={t('Reset replay')}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        </div>
      )}

      {!staticOnly && (
        <div className="ma-step-pills">
          {branch.stageTitles.map((title, idx) => (
            <button
              key={title}
              type="button"
              className={`ma-step-pill ${stepIndex === idx ? 'is-active' : stepIndex > idx ? 'is-done' : ''}`}
              onClick={() => {
                setPlaying(false);
                setStepIndex(idx);
              }}
            >
              {t(title)}
            </button>
          ))}
        </div>
      )}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="ma-svg-stage"
        role="img"
        aria-label={t('Animated RTH gap candlestick sequence comparing 29,782 overshoot and iFVG response against pre-lunch early touches and continued upward expansion')}
      >
        <rect x="0" y="0" width={width} height={height} rx="8" fill="var(--rr-paper)" stroke="var(--ma-border)" />

        {/* RTH Opening Gap Shaded Box (29,476.25 to 29,510.00) */}
        <rect
          x={padL}
          y={mapY(29510)}
          width={plotW}
          height={Math.max(8, mapY(29476.25) - mapY(29510))}
          fill="#0891b226"
          stroke="#0891b2"
        />

        {/* NY Lunch Window Column (Candles 2..5: 11:30–13:30 NY) */}
        {stepIndex >= 1 && (
          <g>
            <rect
              x={padL + colW * 2}
              y={padT}
              width={colW * 4}
              height={innerH}
              fill="#d9770614"
              stroke="#d97706"
              strokeDasharray="4 3"
            />
            <text x={padL + colW * 4} y={padT + 14} textAnchor="middle" fill="#d97706" fontSize="9.5" fontWeight="700">
              {t('11:30–13:30 NY Lunch Window')}
            </text>
          </g>
        )}

        {/* iFVG flip box in overshoot-response Stage 3/4 */}
        {mode === 'overshoot-response' && visibleCount >= 4 && (
          <rect
            x={padL + colW * 2}
            y={mapY(29776)}
            width={colW * 2.5}
            height={Math.max(7, mapY(29760) - mapY(29776))}
            fill="#e11d4822"
            stroke="#e11d48"
          />
        )}

        {/* Key Price Rails */}
        {levels.map((lv) => {
          const y = mapY(lv.price);
          return (
            <g key={lv.label}>
              <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke={lv.color} strokeDasharray="4 3" strokeWidth="1.25" />
              <rect x={padL + plotW + 10} y={y - 10} width="158" height="20" rx="4" fill={lv.color} />
              <text x={padL + plotW + 89} y={y + 4} textAnchor="middle" fill="#ffffff" fontSize="9.4" fontWeight="700" className="mono">
                {t(lv.label)}: {lv.price.toFixed(2)}
              </text>
            </g>
          );
        })}

        {/* Candlesticks */}
        {branch.candles.slice(0, visibleCount).map((c, idx) => {
          const cx = padL + idx * colW + colW / 2;
          const bull = c.c >= c.o;
          const fill = c.tag === 'overshoot' ? '#d97706' : bull ? '#059669' : '#e11d48';
          const top = mapY(Math.max(c.o, c.c));
          const bot = mapY(Math.min(c.o, c.c));
          return (
            <g key={c.t} className="ma-candle-enter">
              <line x1={cx} y1={mapY(c.h)} x2={cx} y2={mapY(c.l)} stroke="var(--ma-ink)" strokeWidth="1.7" />
              <rect x={cx - 11} y={top} width="22" height={Math.max(5, bot - top)} rx="2" fill={fill} />
              <text x={cx} y={height - 12} textAnchor="middle" fill="var(--ma-muted)" fontSize="9.5" className="mono">
                {c.t}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="ma-stage-desc">
        <strong>{t(branch.stageTitles[stepIndex])}</strong>
        <span>{t(branch.stageNotes[stepIndex])}</span>
      </div>

      <figcaption className="ma-caption">
        {t('Keep the 33.75-point RTH opening gap anchors fixed while stepping through morning exclusion, -8.0 location encounters, and structural response checks.')}
      </figcaption>
    </figure>
  );
};
