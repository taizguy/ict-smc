import React, { useEffect, useState } from 'react';
import { Box, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type QtMode = 'amdx-bull' | 'xamd-shift' | 'flat-chop';

interface QtBar {
  quarter: string;
  o: number;
  h: number;
  l: number;
  c: number;
}

const QT_BRANCHES: Record<
  QtMode,
  {
    label: string;
    bars: QtBar[];
    trueOpen: number;
    stageTitles: [string, string, string, string];
    stageNotes: [string, string, string, string];
  }
> = {
  'amdx-bull': {
    label: 'Standard AMDX Bull Cycle',
    trueOpen: 110,
    bars: [
      { quarter: 'Q1', o: 109, h: 111.5, l: 108, c: 110 },
      { quarter: 'Q2', o: 110, h: 111, l: 103, c: 108 },
      { quarter: 'Q3', o: 108, h: 121, l: 107.5, c: 120 },
      { quarter: 'Q4', o: 120, h: 123, l: 117, c: 118.5 },
    ],
    stageTitles: ['1. Q1 Accumulation', '2. Q2 Manipulation < True Open', '3. Q3 Distribution', '4. Q4 X-Wrap'],
    stageNotes: [
      'Stage 1 (Q1): Initial narrow balance forms between 108 and 111.5 before the Q2 True Open at 110.',
      'Stage 2 (Q2): After Q2 opens at 110 (True Open), price sweeps below Q1 down to 103 to purge sell-side liquidity.',
      'Stage 3 (Q3): Distribution expands through 110 up to 121 as market structure shifts bullish.',
      'Stage 4 (Q4): Final quarter trims modestly toward 118.5 and prepares the next cycle balance.',
    ],
  },
  'xamd-shift': {
    label: 'Shifted XAMD Cycle',
    trueOpen: 116,
    bars: [
      { quarter: 'Q1 (X)', o: 104, h: 117, l: 103.5, c: 116 },
      { quarter: 'Q2 (A)', o: 116, h: 118, l: 114.5, c: 116.5 },
      { quarter: 'Q3 (M)', o: 116.5, h: 117.5, l: 111.5, c: 115 },
      { quarter: 'Q4 (D)', o: 115, h: 124, l: 114.5, c: 123 },
    ],
    stageTitles: ['1. Q1 Early Impulse (X)', '2. Q2 Accumulation', '3. Q3 Manipulation Sweep', '4. Q4 Late Distribution'],
    stageNotes: [
      'Stage 1 (Q1 = X): An early spillover surge from 104 to 116 defines Q1 as expansion rather than tight balance.',
      'Stage 2 (Q2 = A): Q2 holds sideways around 114.5–118 near the 116 True Open—no Judas sweep yet.',
      'Stage 3 (Q3 = M): Manipulation arrives one quarter later, dipping below 114.5 to 111.5.',
      'Stage 4 (Q4 = D): Final quarter delivers the main directional leg up to 124.',
    ],
  },
  'flat-chop': {
    label: 'Failed / Range-Bound Cycle',
    trueOpen: 112,
    bars: [
      { quarter: 'Q1', o: 111, h: 114, l: 110, c: 112 },
      { quarter: 'Q2', o: 112, h: 115.5, l: 109.5, c: 113 },
      { quarter: 'Q3', o: 113, h: 115, l: 109, c: 111 },
      { quarter: 'Q4', o: 111, h: 114.5, l: 110, c: 112.5 },
    ],
    stageTitles: ['1. Q1 Balance', '2. Q2 Minor Whipsaw', '3. Q3 Fails to Expand', '4. Flat Cycle Logged'],
    stageNotes: [
      'Stage 1: Q1 establishes a narrow 110–114 range around the 112 True Open.',
      'Stage 2: Q2 pokes both above 114 and below 110 without decisive displacement.',
      'Stage 3: Q3 fails to break away into sustained distribution—staying trapped inside 109–115.',
      'Stage 4: Q4 finishes flat near 112.5; logging flat cycles prevents overstating AMDX reliability.',
    ],
  },
};

export const QuarterlyTheoryScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<QtMode>('amdx-bull');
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

  const branch = QT_BRANCHES[mode];
  const visibleBars = stepIndex + 1;
  const yMap = (price: number) => 196 - ((price - 101) / 26) * 150;
  const trueOpenY = yMap(branch.trueOpen);

  return (
    <figure className="qt-card" data-qt-figure="scene">
      <div className="qt-card-head">
        <div className="qt-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('Motion Study: 4-Quarter Cycle Branches (AMDX, XAMD & Balanced Cycle)')}</span>
        </div>
        <span className="qt-badge">{t('Play / Step / Switch Branch')}</span>
      </div>

      {!staticOnly && (
        <div className="qt-stage-wrap">
          <div className="qt-btn-row" role="group" aria-label={t('Select quarterly cycle mode')}>
            {(Object.keys(QT_BRANCHES) as QtMode[]).map((k) => (
              <button
                key={k}
                type="button"
                className={`qt-btn ${mode === k ? 'active' : ''}`}
                aria-pressed={mode === k}
                onClick={() => {
                  setMode(k);
                  setStepIndex(0);
                }}
              >
                {t(QT_BRANCHES[k].label)}
              </button>
            ))}
          </div>

          <div className="qt-btn-row" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="qt-btn"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? t('Pause animation') : t('Play animation')}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="qt-btn"
              onClick={() => {
                setPlaying(false);
                setStepIndex((s) => (s + 3) % 4);
              }}
              aria-label={t('Previous stage')}
            >
              <SkipBack size={14} aria-hidden="true" />
              <span>{t('Prev')}</span>
            </button>
            <button
              type="button"
              className="qt-btn"
              onClick={() => {
                setPlaying(false);
                setStepIndex((s) => (s + 1) % 4);
              }}
              aria-label={t('Step forward')}
            >
              <SkipForward size={14} aria-hidden="true" />
              <span>{t('Step')}</span>
            </button>
            <button
              type="button"
              className="qt-btn"
              onClick={() => {
                setPlaying(false);
                setStepIndex(0);
              }}
              aria-label={t('Reset animation')}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>

          <div className="qt-stage-tabs" role="tablist" aria-label={t('Quarter stages')}>
            {branch.stageTitles.map((title, idx) => (
              <button
                key={title}
                type="button"
                role="tab"
                aria-selected={stepIndex === idx}
                className={`qt-stage-tab ${stepIndex === idx ? 'active' : ''}`}
                onClick={() => {
                  setPlaying(false);
                  setStepIndex(idx);
                }}
              >
                {t(title)}
              </button>
            ))}
          </div>
        </div>
      )}

      <svg
        viewBox="0 0 700 225"
        className="qt-scene-svg"
        role="img"
        aria-label={t('Animated 3D-styled four-quarter candlesticks illustrating AMDX expansion, XAMD shifted distribution, and a range-bound cycle')}
      >
        <defs>
          <linearGradient id="qtBull" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <linearGradient id="qtBear" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#e11d48" />
          </linearGradient>
        </defs>

        <rect x="8" y="8" width="684" height="209" rx="8" fill="var(--rr-paper)" />
        <polygon points="56,34 654,34 636,204 38,204" fill="var(--qt-accent)" fillOpacity="0.04" />

        <line x1="48" y1={trueOpenY} x2="652" y2={trueOpenY} stroke="var(--qt-amber)" strokeWidth="1.4" strokeDasharray="5 4" />
        <text x="54" y={trueOpenY - 6} fill="var(--qt-amber)" fontSize="9.4" className="mono">
          {t('Q2 True Open')} ({branch.trueOpen})
        </text>

        {branch.bars.map((bar, idx) => {
          const x = 140 + idx * 140;
          const visible = idx < visibleBars;
          const bull = bar.c >= bar.o;
          const yHigh = yMap(bar.h);
          const yLow = yMap(bar.l);
          const yTop = yMap(Math.max(bar.o, bar.c));
          const yBot = yMap(Math.min(bar.o, bar.c));
          const h = Math.max(8, yBot - yTop);
          const grad = bull ? 'url(#qtBull)' : 'url(#qtBear)';
          const sideColor = bull ? '#047857' : '#be123c';

          return (
            <g key={bar.quarter} opacity={visible ? 1 : 0.14}>
              <line x1={x} y1={yHigh} x2={x} y2={yLow} stroke={sideColor} strokeWidth="2.4" />
              <rect x={x - 18} y={yTop} width="36" height={h} rx="3" fill={grad} />
              <polygon
                points={`${x + 18},${yTop} ${x + 26},${yTop - 5} ${x + 26},${yTop + h - 5} ${x + 18},${yTop + h}`}
                fill={sideColor}
                opacity="0.72"
              />
              <polygon
                points={`${x - 18},${yTop} ${x - 10},${yTop - 5} ${x + 26},${yTop - 5} ${x + 18},${yTop}`}
                fill={bull ? '#6ee7b7' : '#fda4af'}
                opacity="0.82"
              />
              <text x={x} y="210" textAnchor="middle" fill="var(--qt-ink)" fontSize="10" fontWeight="700" className="mono">
                {t(bar.quarter)}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="qt-note" aria-live="polite">
        {t(branch.stageNotes[stepIndex])}
      </div>
      <figcaption className="qt-caption">
        {t('Synthetic four-quarter study: distinguish standard AMDX timing from shifted XAMD sequences and range-bound cycles.')}
      </figcaption>
    </figure>
  );
};
