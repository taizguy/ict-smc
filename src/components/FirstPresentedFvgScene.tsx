import React, { useEffect, useState } from 'react';
import { Box, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type FpfvgMode = 'ce-retest' | 'inversion-fail' | 'no-return';

interface FpfvgBar {
  t: string;
  o: number;
  h: number;
  l: number;
  c: number;
}

const FPFVG_BRANCHES: Record<
  FpfvgMode,
  {
    label: string;
    bars: FpfvgBar[];
    stageTitles: [string, string, string, string];
    stageNotes: [string, string, string, string];
  }
> = {
  'ce-retest': {
    label: 'CE 105 Retest Hold',
    bars: [
      { t: '09:30', o: 100.5, h: 104.0, l: 99.5, c: 103.8 },
      { t: '09:31', o: 103.8, h: 106.2, l: 103.6, c: 106.0 },
      { t: '09:32', o: 106.0, h: 108.5, l: 106.0, c: 108.2 },
      { t: '09:35', o: 108.2, h: 108.3, l: 104.5, c: 106.2 },
      { t: '09:40', o: 106.2, h: 110.0, l: 106.0, c: 109.6 },
      { t: '10:30', o: 109.6, h: 116.0, l: 109.2, c: 115.2 },
    ],
    stageTitles: ['1. Prior Balance (99–104)', '2. C3 Close (09:32)', '3. 104.5 CE Pass', '4. Hold & 116 High'],
    stageNotes: [
      'Stage 1: 09:30 establishes prior balanced context (99–104); Candidate A inside balance is skipped.',
      'Stage 2: 09:32 closes at 108.2 (C3 low 106 vs C1 high 104), confirming Candidate B 104–106 (CE 105).',
      'Stage 3: 09:35 dips to 104.5, passing the 105 midpoint without closing below 104 invalidation.',
      'Stage 4: Price rallies toward 116 by 10:30, freezing the 100–116 first-hour range (D=16, +0.5D=124).',
    ],
  },
  'inversion-fail': {
    label: 'Inversion Close (<104)',
    bars: [
      { t: '09:30', o: 100.5, h: 104.0, l: 99.5, c: 103.8 },
      { t: '09:31', o: 103.8, h: 106.2, l: 103.6, c: 106.0 },
      { t: '09:32', o: 106.0, h: 108.5, l: 106.0, c: 108.2 },
      { t: '09:35', o: 108.2, h: 108.4, l: 103.0, c: 103.2 },
      { t: '09:40', o: 103.2, h: 104.2, l: 101.0, c: 101.4 },
      { t: '10:30', o: 101.4, h: 102.0, l: 98.5, c: 99.0 },
    ],
    stageTitles: ['1. Prior Balance (99–104)', '2. Bull FVG 104–106', '3. Close Below 104', '4. Invalidation & Drop'],
    stageNotes: [
      'Stage 1: Same pre-departure balance 99–104.',
      'Stage 2: Candidate B 104–106 qualifies at 09:32 bar close.',
      'Stage 3: 09:35 slices through 105 CE and closes at 103.2 below the 104 lower edge—invalidating the bullish rule.',
      'Stage 4: Reversal/inversion holds resistance near 104.2 and slides toward 99.0.',
    ],
  },
  'no-return': {
    label: 'Unfilled No-Return',
    bars: [
      { t: '09:30', o: 100.5, h: 104.0, l: 99.5, c: 103.8 },
      { t: '09:31', o: 103.8, h: 106.2, l: 103.6, c: 106.0 },
      { t: '09:32', o: 106.0, h: 108.5, l: 106.0, c: 108.2 },
      { t: '09:35', o: 108.2, h: 110.2, l: 105.5, c: 109.8 },
      { t: '09:40', o: 109.8, h: 113.0, l: 109.4, c: 112.4 },
      { t: '10:30', o: 112.4, h: 116.0, l: 112.0, c: 115.6 },
    ],
    stageTitles: ['1. Prior Balance (99–104)', '2. Bull FVG 104–106', '3. 105.5 Misses 105 CE', '4. Log Unfilled Idea'],
    stageNotes: [
      'Stage 1: Same starting balance 99–104.',
      'Stage 2: Candidate B 104–106 confirms at 09:32 (105 CE limit rule selected).',
      'Stage 3: 09:35 dips only to 105.5—entering the edge without touching a 105.0 midpoint limit.',
      'Stage 4: Market runs to 116 without filling 105—log an unfilled idea honestly instead of awarding a win.',
    ],
  },
};

export const FirstPresentedFvgScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<FpfvgMode>('ce-retest');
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

  const branch = FPFVG_BRANCHES[mode];
  const visibleCount = [1, 3, 4, 6][stepIndex] ?? 6;
  const cursorIdx = Math.min(visibleCount - 1, 5);
  const width = 720;
  const height = 290;
  const padL = 52;
  const padR = 176;
  const plotW = width - padL - padR;
  const colW = plotW / 6;

  const mapY = (p: number) => 24 + ((118 - p) / (118 - 97)) * 232;
  const activeBar = branch.bars[cursorIdx];

  const selectMode = (next: FpfvgMode) => {
    setMode(next);
    setStepIndex(2);
    setPlaying(false);
  };

  return (
    <figure className="fpfvg-card" data-fpfvg-figure="scene">
      <div className="fpfvg-card-head">
        <div className="fpfvg-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('Interactive First Presented FVG (104–106) Outcome Stage (Synthetic)')}</span>
        </div>
        <span className="fpfvg-badge">{t('Step-by-Step Replay')}</span>
      </div>

      {!staticOnly && (
        <div className="fpfvg-stage-controls">
          <div className="fpfvg-btn-row">
            {(['ce-retest', 'inversion-fail', 'no-return'] as FpfvgMode[]).map((m) => (
              <button
                key={m}
                type="button"
                className={`fpfvg-btn ${mode === m ? 'is-active' : ''}`}
                onClick={() => selectMode(m)}
              >
                {t(FPFVG_BRANCHES[m].label)}
              </button>
            ))}
          </div>
          <div className="fpfvg-stage-actions">
            <button
              type="button"
              className="fpfvg-btn"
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
              className={`fpfvg-btn ${playing ? 'is-active' : ''}`}
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? t('Pause replay') : t('Play replay')}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="fpfvg-btn"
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
              className="fpfvg-btn"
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
        <div className="fpfvg-step-pills">
          {branch.stageTitles.map((title, idx) => (
            <button
              key={title}
              type="button"
              className={`fpfvg-step-pill ${stepIndex === idx ? 'is-active' : stepIndex > idx ? 'is-done' : ''}`}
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
        className="fpfvg-svg-stage"
        role="img"
        aria-label={t('Animated candlestick replay contrasting 105 CE retest, close invalidation below 104, and an unfilled 105.5 miss')}
      >
        <rect x="0" y="0" width={width} height={height} rx="8" fill="var(--rr-paper)" stroke="var(--fpfvg-border)" />
        <rect x={padL} y="20" width={plotW} height="240" rx="6" fill="color-mix(in srgb, #7c3aed 4%, var(--rr-paper))" stroke="var(--fpfvg-border)" />

        {/* Candidate B FVG band 104-106 */}
        {stepIndex >= 1 && (
          <rect
            x={padL}
            y={mapY(106)}
            width={plotW}
            height={mapY(104) - mapY(106)}
            fill="#7c3aed24"
            stroke="#7c3aed"
          />
        )}
        <line x1={padL} y1={mapY(105)} x2={padL + plotW} y2={mapY(105)} stroke="#d97706" strokeWidth="1.2" strokeDasharray="4 3" />
        <text x={padL + 8} y={mapY(105) - 4} fill="#d97706" fontSize="9" fontWeight="700" className="mono">
          {t('CE 105 (FVG 104–106)')}
        </text>

        {branch.bars.slice(0, visibleCount).map((b, idx) => {
          const cx = padL + idx * colW + colW / 2;
          const bull = b.c >= b.o;
          const fill = bull ? '#059669' : '#e11d48';
          const top = mapY(Math.max(b.o, b.c));
          const bot = mapY(Math.min(b.o, b.c));
          return (
            <g key={b.t} className="fpfvg-candle-enter">
              <line x1={cx} y1={mapY(b.h)} x2={cx} y2={mapY(b.l)} stroke="var(--fpfvg-ink)" strokeWidth="1.6" />
              <rect x={cx - 11} y={top} width="22" height={Math.max(5, bot - top)} rx="2" fill={fill} />
              <text x={cx} y={height - 10} textAnchor="middle" fill="var(--fpfvg-muted)" fontSize="9.5" className="mono">
                {b.t}
              </text>
            </g>
          );
        })}

        <rect x={padL + plotW + 10} y="28" width="156" height="44" rx="5" fill="#7c3aed" />
        <text x={padL + plotW + 88} y="46" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700" className="mono">
          {t('FVG 104–106 | CE 105')}
        </text>
        <text x={padL + plotW + 88} y="62" textAnchor="middle" fill="#ffffff" fontSize="9">
          {t('Confirmed at C3 close')}
        </text>

        <rect x={padL + plotW + 10} y="88" width="156" height="48" rx="5" fill={mode === 'inversion-fail' && stepIndex >= 2 ? '#e11d48' : mode === 'no-return' && stepIndex >= 2 ? '#d97706' : '#059669'} />
        <text x={padL + plotW + 88} y="108" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700" className="mono">
          {activeBar.t} {t('Low')}: {activeBar.l.toFixed(1)}
        </text>
        <text x={padL + plotW + 88} y="124" textAnchor="middle" fill="#ffffff" fontSize="9">
          {mode === 'inversion-fail' && stepIndex >= 2 ? t('Invalidated <104') : mode === 'no-return' && stepIndex >= 2 ? t('105 CE unfilled') : t('Retest & hold')}
        </text>
      </svg>

      <div className="fpfvg-stage-desc">
        <strong>{t(branch.stageTitles[stepIndex])}</strong>
        <span>{t(branch.stageNotes[stepIndex])}</span>
      </div>

      <figcaption className="fpfvg-caption">
        {t('Compare CE retest fills, close-below-104 invalidations, and unfilled 105.5 misses under the same pre-declared rule.')}
      </figcaption>
    </figure>
  );
};
