import React, { useEffect, useState } from 'react';
import { Box, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type SdpMode = 'target-2-5' | 'extend-4-0' | 'invalidated';

interface SdpCandle {
  t: string;
  o: number;
  h: number;
  l: number;
  c: number;
  tag?: 'origin' | 'pivot' | 'target' | 'fail';
}

const SDP_BRANCHES: Record<
  SdpMode,
  {
    label: string;
    candles: SdpCandle[];
    stageTitles: [string, string, string, string];
    stageNotes: [string, string, string, string];
  }
> = {
  'target-2-5': {
    label: 'Reversal at -2.5',
    candles: [
      { t: '08:30', o: 20135, h: 20138, l: 20100, c: 20108, tag: 'origin' },
      { t: '08:45', o: 20108, h: 20140, l: 20106, c: 20138, tag: 'pivot' },
      { t: '09:00', o: 20138, h: 20184, l: 20134, c: 20178 },
      { t: '09:15', o: 20178, h: 20224, l: 20175, c: 20218 },
      { t: '09:30', o: 20218, h: 20242, l: 20212, c: 20224, tag: 'target' },
      { t: '09:45', o: 20224, h: 20228, l: 20188, c: 20194 },
    ],
    stageTitles: ['1. Measure Sweep Leg', '2. Project Linear Grid', '3. Enter -2.0 / -2.5', '4. Structure Shift'],
    stageNotes: [
      'Stage 1: Candle 1 sweeps down to P1 = 20,100.00 (Fib 1) and Candle 2 displaces to P0 = 20,140.00 (Fib 0) — leg width R = 40.00 pts.',
      'Stage 2: Replicate R upward: -1.0 = 20,180.00, -2.0 = 20,220.00, -2.5 = 20,240.00, and -4.0 = 20,300.00 using P0 + r × (P1 - P0).',
      'Stage 3: Price expands inside the -2.0 to -2.5 core reaction band (20,220–20,240), sweeping an overhead liquidity pool.',
      'Stage 4: A lower-timeframe displacement close back below the prior candle low signals exhaustion inside the -2.5 target zone.',
    ],
  },
  'extend-4-0': {
    label: 'Runaway to -4.0',
    candles: [
      { t: '08:30', o: 20135, h: 20138, l: 20100, c: 20108, tag: 'origin' },
      { t: '08:45', o: 20108, h: 20140, l: 20106, c: 20138, tag: 'pivot' },
      { t: '09:00', o: 20138, h: 20188, l: 20134, c: 20185 },
      { t: '09:15', o: 20185, h: 20246, l: 20182, c: 20242 },
      { t: '09:30', o: 20242, h: 20282, l: 20238, c: 20278 },
      { t: '09:45', o: 20278, h: 20304, l: 20274, c: 20296, tag: 'target' },
    ],
    stageTitles: ['1. Measure Sweep Leg', '2. Clear -1.0 Easily', '3. Slice Past -2.5', '4. Reach -4.0 Max'],
    stageNotes: [
      'Stage 1: Same fixed manipulation leg P1 = 20,100.00 (Fib 1) to P0 = 20,140.00 (Fib 0) locks a 40.00-point ruler.',
      'Stage 2: Strong displacement expands past -1.0 (20,180.00) on full-bodied bullish closes with shallow wicks.',
      'Stage 3: Candle 4 closes cleanly ABOVE -2.5 (20,240.00) with zero bearish MSS — never blind-fade a runaway candle here.',
      'Stage 4: Momentum carries price to -4.0 (20,300.00) where the 4x range target completes without moving the original anchors.',
    ],
  },
  invalidated: {
    label: 'Invalidated',
    candles: [
      { t: '08:30', o: 20135, h: 20138, l: 20100, c: 20108, tag: 'origin' },
      { t: '08:45', o: 20108, h: 20140, l: 20106, c: 20136, tag: 'pivot' },
      { t: '09:00', o: 20136, h: 20152, l: 20124, c: 20128 },
      { t: '09:15', o: 20128, h: 20131, l: 20092, c: 20096, tag: 'fail' },
      { t: '09:30', o: 20096, h: 20102, l: 20074, c: 20080, tag: 'fail' },
      { t: '09:45', o: 20080, h: 20086, l: 20066, c: 20072 },
    ],
    stageTitles: ['1. Anchor Leg', '2. Weak Attempt', '3. Break Below Fib 1', '4. Log Failed Leg'],
    stageNotes: [
      'Stage 1: Anchor leg marked P1 = 20,100.00 (Fib 1) to P0 = 20,140.00 (Fib 0) before the expansion fails.',
      'Stage 2: Price stalls well short of -1.0 (20,180.00), losing upward displacement momentum.',
      'Stage 3: Sellers drive a full candle close below the Fib 1 manipulation origin (20,100.00), invalidating the sweep hypothesis.',
      'Stage 4: Log the failure under the original anchors rather than erasing the Fib tool and hunting a larger swing afterward.',
    ],
  },
};

export const StdDevProjectionsScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<SdpMode>('target-2-5');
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

  const branch = SDP_BRANCHES[mode];
  const visibleCount = [2, 3, 4, 6][stepIndex] ?? 6;
  const width = 720;
  const height = 315;
  const padL = 72;
  const padR = 178;
  const padT = 22;
  const padB = 34;
  const plotW = width - padL - padR;
  const innerH = height - padT - padB;
  const pMin = 20060;
  const pMax = 20315;
  const mapY = (p: number) => padT + ((pMax - p) / (pMax - pMin)) * innerH;
  const colW = plotW / 6;

  const levels = [
    { ratio: '-4.0', price: 20300, color: '#059669' },
    { ratio: '-2.5', price: 20240, color: '#7c3aed' },
    { ratio: '-2.0', price: 20220, color: '#7c3aed' },
    { ratio: '-1.0', price: 20180, color: '#0891b2' },
    { ratio: '0.0 Pivot', price: 20140, color: '#0284c7' },
    { ratio: '1.0 Origin', price: 20100, color: '#d97706' },
  ];

  const selectMode = (next: SdpMode) => {
    setMode(next);
    setStepIndex(2);
    setPlaying(false);
  };

  return (
    <figure className="sdp-card" data-sdp-figure="scene">
      <div className="sdp-card-head">
        <div className="sdp-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('Interactive Manipulation-Leg SD Projection Stage (Synthetic NQ)')}</span>
        </div>
        <span className="sdp-badge">{t('Step-by-Step Replay')}</span>
      </div>

      {!staticOnly && (
        <div className="sdp-stage-controls">
          <div className="sdp-btn-row">
            {(['target-2-5', 'extend-4-0', 'invalidated'] as SdpMode[]).map((m) => (
              <button
                key={m}
                type="button"
                className={`sdp-btn ${mode === m ? 'is-active' : ''}`}
                onClick={() => selectMode(m)}
              >
                {t(SDP_BRANCHES[m].label)}
              </button>
            ))}
          </div>
          <div className="sdp-stage-actions">
            <button
              type="button"
              className="sdp-btn"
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
              className={`sdp-btn ${playing ? 'is-active' : ''}`}
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? t('Pause replay') : t('Play replay')}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="sdp-btn"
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
              className="sdp-btn"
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
        <div className="sdp-step-pills">
          {branch.stageTitles.map((title, idx) => (
            <button
              key={title}
              type="button"
              className={`sdp-step-pill ${stepIndex === idx ? 'is-active' : stepIndex > idx ? 'is-done' : ''}`}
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
        className="sdp-svg-stage"
        role="img"
        aria-label={t('Step-by-step NQ candlestick expansion showing 40-point manipulation leg caliper, -2.0/-2.5 zone reversal, -4.0 runaway extension, and Fib 1 invalidation')}
      >
        <rect x="0" y="0" width={width} height={height} rx="8" fill="var(--rr-paper)" stroke="var(--sdp-border)" />

        {/* -2.0 to -2.5 shaded reaction zone once stepIndex >= 1 */}
        {stepIndex >= 1 && (
          <rect
            x={padL}
            y={mapY(20240)}
            width={plotW}
            height={mapY(20220) - mapY(20240)}
            fill="#7c3aed22"
            stroke="#7c3aed"
            strokeDasharray="4 3"
          />
        )}

        {/* Caliper Ruler showing R = 40.00 */}
        <line x1="20" y1={mapY(20140)} x2="20" y2={mapY(20100)} stroke="#d97706" strokeWidth="2.2" />
        <line x1="14" y1={mapY(20140)} x2="26" y2={mapY(20140)} stroke="#d97706" strokeWidth="2" />
        <line x1="14" y1={mapY(20100)} x2="26" y2={mapY(20100)} stroke="#d97706" strokeWidth="2" />
        <text x="6" y={mapY(20140) - 8} textAnchor="start" fill="#d97706" fontSize="9.5" fontWeight="700" className="mono">
          {t('R=40')}
        </text>

        {/* Price Projection Levels */}
        {levels.map((lv) => {
          const isProjected = lv.price > 20140;
          if (isProjected && stepIndex < 1) return null;
          const y = mapY(lv.price);
          return (
            <g key={lv.ratio}>
              <line
                x1={padL}
                y1={y}
                x2={padL + plotW}
                y2={y}
                stroke={lv.color}
                strokeDasharray={isProjected ? '5 3' : '2 2'}
                strokeWidth="1.35"
              />
              <rect x={padL + plotW + 10} y={y - 10} width="158" height="20" rx="4" fill={lv.color} />
              <text x={padL + plotW + 89} y={y + 4} textAnchor="middle" fill="#ffffff" fontSize="9.6" fontWeight="700" className="mono">
                {t(lv.ratio)}: {lv.price.toFixed(0)}
              </text>
            </g>
          );
        })}

        {/* Invalidated warning floor */}
        {mode === 'invalidated' && visibleCount >= 4 && (
          <rect
            x={padL}
            y={mapY(20100)}
            width={plotW}
            height={mapY(20068) - mapY(20100)}
            fill="#e11d4816"
            stroke="#e11d48"
            strokeDasharray="4 3"
          />
        )}

        {/* OHLC Candlesticks */}
        {branch.candles.slice(0, visibleCount).map((c, idx) => {
          const cx = padL + idx * colW + colW / 2;
          const bull = c.c >= c.o;
          const fill = c.tag === 'fail' ? '#e11d48' : c.tag === 'origin' ? '#d97706' : bull ? '#059669' : '#e11d48';
          const top = mapY(Math.max(c.o, c.c));
          const bot = mapY(Math.min(c.o, c.c));
          return (
            <g key={c.t} className="sdp-candle-enter">
              <line x1={cx} y1={mapY(c.h)} x2={cx} y2={mapY(c.l)} stroke="var(--sdp-ink)" strokeWidth="1.7" />
              <rect x={cx - 11} y={top} width="22" height={Math.max(5, bot - top)} rx="2" fill={fill} />
              <text x={cx} y={height - 12} textAnchor="middle" fill="var(--sdp-muted)" fontSize="9.5" className="mono">
                {c.t}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="sdp-stage-desc">
        <strong>{t(branch.stageTitles[stepIndex])}</strong>
        <span>{t(branch.stageNotes[stepIndex])}</span>
      </div>

      <figcaption className="sdp-caption">
        {t('Inspect how P(r) = P0 + r × (P1 - P0) keeps all projection targets fixed while separating -2.5 reversals, -4.0 runaway expansions, and Fib 1 invalidations.')}
      </figcaption>
    </figure>
  );
};
