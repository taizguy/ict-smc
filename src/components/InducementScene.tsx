import React, { useEffect, useState } from 'react';
import { Box, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type IdmMode = 'bullish-idm-ob' | 'bearish-idm-fvg' | 'failed-idm-run';

interface IdmBar {
  label: string;
  o: number;
  h: number;
  l: number;
  c: number;
}

const IDM_BRANCHES: Record<
  IdmMode,
  {
    label: string;
    idmPrice: number;
    poiLow: number;
    poiHigh: number;
    bars: IdmBar[];
    stageTitles: [string, string, string, string];
    stageNotes: [string, string, string, string];
  }
> = {
  'bullish-idm-ob': {
    label: 'Bullish IDM Sweep -> OB',
    idmPrice: 110.5,
    poiLow: 102.0,
    poiHigh: 104.0,
    bars: [
      { label: 'C1', o: 102.2, h: 106.5, l: 101.8, c: 106.0 },
      { label: 'C2', o: 106.0, h: 116.0, l: 105.6, c: 115.2 },
      { label: 'C3', o: 115.2, h: 115.5, l: 110.5, c: 111.8 },
      { label: 'C4', o: 111.8, h: 113.8, l: 111.2, c: 113.0 },
      { label: 'C5', o: 113.0, h: 113.2, l: 102.8, c: 104.6 },
      { label: 'C6', o: 104.6, h: 114.2, l: 104.2, c: 113.6 },
    ],
    stageTitles: ['1. Impulse + Extreme OB', '2. Minor IDM Shelf', '3. IDM Sweep into OB', '4. Bullish MSS'],
    stageNotes: [
      'Stage 1: C1–C2 establish a bullish impulse from the 102.00–104.00 Order Block up to 116.00.',
      'Stage 2: C3–C4 print a valid pullback to 110.50, creating an internal inducement shelf above the deeper OB.',
      'Stage 3: C5 sweeps below 110.50, tags 102.80 inside the 102–104 OB, and closes back above 104.00.',
      'Stage 4: C6 displaces upward through 113.80, confirming a bullish Market Structure Shift after the sweep.',
    ],
  },
  'bearish-idm-fvg': {
    label: 'Bearish IDM Trap -> FVG',
    idmPrice: 109.5,
    poiLow: 115.5,
    poiHigh: 117.5,
    bars: [
      { label: 'C1', o: 117.2, h: 118.0, l: 112.4, c: 113.0 },
      { label: 'C2', o: 113.0, h: 113.4, l: 103.0, c: 103.8 },
      { label: 'C3', o: 103.8, h: 109.5, l: 103.4, c: 108.4 },
      { label: 'C4', o: 108.4, h: 108.9, l: 106.2, c: 106.8 },
      { label: 'C5', o: 106.8, h: 116.8, l: 106.5, c: 115.0 },
      { label: 'C6', o: 115.0, h: 115.4, l: 104.8, c: 105.4 },
    ],
    stageTitles: ['1. Bearish Leg + FVG', '2. Minor High IDM', '3. Sweep into FVG', '4. Bearish MSS'],
    stageNotes: [
      'Stage 1: C1–C2 drive downward from the 115.50–117.50 premium FVG zone down to 103.00.',
      'Stage 2: C3–C4 bounce to 109.50, drawing premature short sellers below the deeper FVG.',
      'Stage 3: C5 clears 109.50 stops, wicks to 116.80 inside the FVG, and closes back below 115.50.',
      'Stage 4: C6 breaks below C4 (106.20), confirming downward delivery after clearing inducement.',
    ],
  },
  'failed-idm-run': {
    label: 'Failed IDM Continuation',
    idmPrice: 110.5,
    poiLow: 102.0,
    poiHigh: 104.0,
    bars: [
      { label: 'C1', o: 102.2, h: 106.5, l: 101.8, c: 106.0 },
      { label: 'C2', o: 106.0, h: 116.0, l: 105.6, c: 115.2 },
      { label: 'C3', o: 115.2, h: 115.5, l: 110.5, c: 111.8 },
      { label: 'C4', o: 111.8, h: 113.8, l: 111.2, c: 113.0 },
      { label: 'C5', o: 113.0, h: 113.2, l: 101.2, c: 101.6 },
      { label: 'C6', o: 101.6, h: 102.8, l: 98.5, c: 99.0 },
    ],
    stageTitles: ['1. Same Bullish Setup', '2. Minor IDM Shelf', '3. Close Below Extreme', '4. Continuation Failure'],
    stageNotes: [
      'Stage 1: Identical starting leg from 102.00–104.00 up to 116.00.',
      'Stage 2: Identical minor pullback to 110.50 attracting early longs.',
      'Stage 3: C5 clears 110.50 AND closes decisively at 101.60 below the entire 102.00 Order Block.',
      'Stage 4: C6 continues lower to 99.00—proving why waiting for post-tap MSS protects against catching a failing floor.',
    ],
  },
};

export const InducementScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<IdmMode>('bullish-idm-ob');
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

  const branch = IDM_BRANCHES[mode];
  const visibleCount = [2, 4, 5, 6][stepIndex] ?? 6;
  const cursorIdx = Math.min(visibleCount - 1, 5);
  const width = 720;
  const height = 290;
  const padL = 52;
  const padR = 176;
  const plotW = width - padL - padR;
  const colW = plotW / 6;

  const mapY = (p: number) => 24 + ((120 - p) / (120 - 97)) * 232;
  const activeBar = branch.bars[cursorIdx];

  const selectMode = (next: IdmMode) => {
    setMode(next);
    setStepIndex(2);
    setPlaying(false);
  };

  return (
    <figure className="idm-card" data-idm-figure="scene">
      <div className="idm-card-head">
        <div className="idm-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('Interactive Inducement Sweep vs. Failure Stage (Synthetic)')}</span>
        </div>
        <span className="idm-badge">{t('Step-by-Step Replay')}</span>
      </div>

      {!staticOnly && (
        <div className="idm-stage-controls">
          <div className="idm-btn-row">
            {(['bullish-idm-ob', 'bearish-idm-fvg', 'failed-idm-run'] as IdmMode[]).map((m) => (
              <button
                key={m}
                type="button"
                className={`idm-btn ${mode === m ? 'is-active' : ''}`}
                onClick={() => selectMode(m)}
              >
                {t(IDM_BRANCHES[m].label)}
              </button>
            ))}
          </div>
          <div className="idm-stage-actions">
            <button
              type="button"
              className="idm-btn"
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
              className={`idm-btn ${playing ? 'is-active' : ''}`}
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? t('Pause replay') : t('Play replay')}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="idm-btn"
              onClick={() => {
                setPlaying(false);
                setStepIndex((s) => Math.min(3, s + 1));
              }}
              aria-label={t('Step forward')}
            >
              <SkipForward size={14} aria-hidden="true" />
              <span>{t('Step')}</span>
            </button>
            <button
              type="button"
              className="idm-btn"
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
        <div className="idm-step-pills">
          {branch.stageTitles.map((title, idx) => (
            <button
              key={title}
              type="button"
              className={`idm-step-pill ${stepIndex === idx ? 'is-active' : stepIndex > idx ? 'is-done' : ''}`}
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
        className="idm-svg-stage"
        role="img"
        aria-label={t('Animated candlestick replay contrasting valid bullish and bearish inducement sweeps into deeper zones against a failed continuation break')}
      >
        <rect x="0" y="0" width={width} height={height} rx="8" fill="var(--rr-paper)" stroke="var(--idm-border)" />
        <rect x={padL} y="20" width={plotW} height="240" rx="6" fill="color-mix(in srgb, #0891b2 4%, var(--rr-paper))" stroke="var(--idm-border)" />

        {/* Extreme POI band */}
        <rect
          x={padL}
          y={mapY(branch.poiHigh)}
          width={plotW}
          height={Math.max(8, mapY(branch.poiLow) - mapY(branch.poiHigh))}
          fill="#0891b224"
          stroke="#0891b2"
          strokeWidth="1"
        />

        {/* IDM shelf line */}
        <line
          x1={padL}
          y1={mapY(branch.idmPrice)}
          x2={padL + plotW}
          y2={mapY(branch.idmPrice)}
          stroke="#d97706"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <text x={padL - 6} y={mapY(branch.idmPrice) + 3} textAnchor="end" fill="#d97706" fontSize="9" fontWeight="700" className="mono">
          {branch.idmPrice.toFixed(1)}
        </text>

        {/* Candles */}
        {branch.bars.slice(0, visibleCount).map((b, idx) => {
          const cx = padL + idx * colW + colW / 2;
          const bull = b.c >= b.o;
          const fill = bull ? '#059669' : '#e11d48';
          const top = mapY(Math.max(b.o, b.c));
          const bot = mapY(Math.min(b.o, b.c));
          return (
            <g key={b.label} className="idm-candle-enter">
              <line x1={cx} y1={mapY(b.h)} x2={cx} y2={mapY(b.l)} stroke="var(--idm-ink)" strokeWidth="1.6" />
              <rect x={cx - 11} y={top} width="22" height={Math.max(5, bot - top)} rx="2" fill={fill} />
              <text x={cx} y={height - 10} textAnchor="middle" fill="var(--idm-muted)" fontSize="9.5" className="mono">
                {b.label}
              </text>
            </g>
          );
        })}

        {/* Right telemetry badges */}
        <rect x={padL + plotW + 10} y="28" width="156" height="44" rx="5" fill="#d97706" />
        <text x={padL + plotW + 88} y="46" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700">
          {t('IDM Shelf')}: {branch.idmPrice.toFixed(1)}
        </text>
        <text x={padL + plotW + 88} y="62" textAnchor="middle" fill="#ffffff" fontSize="9">
          {t('Avoid early entries')}
        </text>

        <rect x={padL + plotW + 10} y="88" width="156" height="48" rx="5" fill={mode === 'failed-idm-run' && stepIndex >= 2 ? '#e11d48' : '#059669'} />
        <text x={padL + plotW + 88} y="108" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700" className="mono">
          {activeBar.label} {t('Close')}: {activeBar.c.toFixed(1)}
        </text>
        <text x={padL + plotW + 88} y="124" textAnchor="middle" fill="#ffffff" fontSize="9">
          {mode === 'failed-idm-run' && stepIndex >= 2 ? t('POI failed on close') : t('Wait for MSS confirm')}
        </text>

        <rect x={padL + plotW + 10} y="152" width="156" height="44" rx="5" fill="#0891b2" />
        <text x={padL + plotW + 88} y="171" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700">
          {t('Deeper POI')}
        </text>
        <text x={padL + plotW + 88} y="187" textAnchor="middle" fill="#ffffff" fontSize="9.2" className="mono">
          {branch.poiLow.toFixed(0)}–{branch.poiHigh.toFixed(0)}
        </text>
      </svg>

      <div className="idm-stage-desc">
        <strong>{t(branch.stageTitles[stepIndex])}</strong>
        <span>{t(branch.stageNotes[stepIndex])}</span>
      </div>

      <figcaption className="idm-caption">
        {t('Toggle between bullish sweep, bearish trap, and failed continuation to see why post-sweep confirmation matters.')}
      </figcaption>
    </figure>
  );
};
