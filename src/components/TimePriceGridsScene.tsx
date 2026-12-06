import React, { useEffect, useState } from 'react';
import { Box, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type TpgMode = 'octant-respect' | 'anchor-shift' | 'overcrowded-fail';

interface TpgBar {
  step: string;
  o: number;
  h: number;
  l: number;
  c: number;
}

const TPG_BRANCHES: Record<
  TpgMode,
  {
    label: string;
    bars: TpgBar[];
    refLine: number;
    refLabel: string;
    stageTitles: [string, string, string, string];
    stageNotes: [string, string, string, string];
  }
> = {
  'octant-respect': {
    label: '62.5% Octant + FVG Respect',
    refLine: 125,
    refLabel: '62.5% Octant (125) / FVG 124–126',
    bars: [
      { step: '08:30', o: 112, h: 121, l: 110, c: 120 },
      { step: '09:30', o: 120, h: 132, l: 119, c: 130 },
      { step: '09:50', o: 130, h: 131, l: 124.5, c: 126 },
      { step: '10:30', o: 126, h: 136, l: 125, c: 135 },
      { step: '11:00', o: 135, h: 140, l: 133, c: 138 },
    ],
    stageTitles: ['1. Lock 100–140 Anchor', '2. Rally Leaves FVG 124–126', '3. 09:50 Touch at 125 Octant', '4. Body Closes Respect 125'],
    stageNotes: [
      'Stage 1: Prior range 100–140 is locked before 09:30 ET (midpoint 120, upper quarter 130, octant 5 at 125).',
      'Stage 2: Displacement through 120–130 leaves an FVG spanning 124–126 right over the 125 octant.',
      'Stage 3: Inside the declared 09:50–10:10 window, price wicks to 124.5 and closes cleanly at 126.',
      'Stage 4: Follow-through carries toward the 135 octant and 140 range high.',
    ],
  },
  'anchor-shift': {
    label: 'Anchor Shift Trap (140 vs 180)',
    refLine: 132,
    refLabel: 'Fixed Price 132 (80% of 140 / 40% of 180)',
    bars: [
      { step: '08:30', o: 118, h: 126, l: 116, c: 125 },
      { step: '09:30', o: 125, h: 133, l: 124, c: 132 },
      { step: '09:50', o: 132, h: 134, l: 130, c: 132 },
      { step: '10:30', o: 132, h: 139, l: 131, c: 138 },
      { step: '11:00', o: 138, h: 144, l: 137, c: 142 },
    ],
    stageTitles: ['1. Price Reaches 132', '2. 100–140 Calls 132 Premium', '3. 100–180 Calls 132 Discount', '4. Price Never Changed'],
    stageNotes: [
      'Stage 1: Price advances cleanly from 118 to 132 during early New York trading.',
      'Stage 2: On 100–140, 132 sits above 130 (75% upper quarter)—appearing stretched in premium.',
      'Stage 3: Swap the high anchor to 180 and equilibrium rises to 140—making 132 a 40% discount reading.',
      'Stage 4: Price pushes to 142; fix range endpoints before reading premium/discount so bias cannot flip retroactively.',
    ],
  },
  'overcrowded-fail': {
    label: 'Wick Cross & Overcrowded Grid',
    refLine: 125,
    refLabel: '125 Line Broken Without Acceptance',
    bars: [
      { step: '08:30', o: 128, h: 131, l: 124, c: 129 },
      { step: '09:30', o: 129, h: 130, l: 123, c: 125.5 },
      { step: '09:50', o: 125.5, h: 127, l: 119, c: 120 },
      { step: '10:30', o: 120, h: 122, l: 113, c: 114 },
      { step: '11:00', o: 114, h: 116, l: 109, c: 110 },
    ],
    stageTitles: ['1. Bounce Near 125', '2. Wick Crosses 125', '3. Body Closes Below 120', '4. Octant Fails -> 110'],
    stageNotes: [
      'Stage 1: First pullback tests 124–125 and appears to hold.',
      'Stage 2: Second test wicks through 125 down to 123 and closes weakly at 125.5.',
      'Stage 3: At 09:50, body expansion drives right through 125 and 120 equilibrium without respecting either octant.',
      'Stage 4: Price drops to the 110 lower quadrant—proving grid lines do not force turns by themselves.',
    ],
  },
};

export const TimePriceGridsScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<TpgMode>('octant-respect');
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

  const branch = TPG_BRANCHES[mode];
  const visibleBars =
    stepIndex === 0 ? 1 : stepIndex === 1 ? 2 : stepIndex === 2 ? 3 : branch.bars.length;

  const yMap = (price: number) => 196 - ((price - 104) / 42) * 150;
  const refY = yMap(branch.refLine);
  const eqY = yMap(120);

  return (
    <figure className="tpg-card" data-tpg-figure="scene">
      <div className="tpg-card-head">
        <div className="tpg-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('Motion Study: Price Grid Reactions, Anchor Shifts & Failures')}</span>
        </div>
        <span className="tpg-badge">{t('Play / Step / Switch Branch')}</span>
      </div>

      {!staticOnly && (
        <div className="tpg-stage-wrap">
          <div className="tpg-btn-row" role="group" aria-label={t('Select grid scenario')}>
            {(Object.keys(TPG_BRANCHES) as TpgMode[]).map((k) => (
              <button
                key={k}
                type="button"
                className={`tpg-btn ${mode === k ? 'active' : ''}`}
                aria-pressed={mode === k}
                onClick={() => {
                  setMode(k);
                  setStepIndex(0);
                }}
              >
                {t(TPG_BRANCHES[k].label)}
              </button>
            ))}
          </div>

          <div className="tpg-btn-row" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="tpg-btn"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? t('Pause animation') : t('Play animation')}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="tpg-btn"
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
              className="tpg-btn"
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
              className="tpg-btn"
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

          <div className="tpg-stage-tabs" role="tablist" aria-label={t('Grid stages')}>
            {branch.stageTitles.map((title, idx) => (
              <button
                key={title}
                type="button"
                role="tab"
                aria-selected={stepIndex === idx}
                className={`tpg-stage-tab ${stepIndex === idx ? 'active' : ''}`}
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
        className="tpg-scene-svg"
        role="img"
        aria-label={t('Animated 3D-styled candlestick chart showing octant respect, anchor sensitivity at 132, and a failed grid break')}
      >
        <defs>
          <linearGradient id="tpgBull" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <linearGradient id="tpgBear" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#e11d48" />
          </linearGradient>
        </defs>

        <rect x="8" y="8" width="684" height="209" rx="8" fill="var(--rr-paper)" />
        <polygon points="54,34 654,34 636,204 36,204" fill="var(--tpg-accent)" fillOpacity="0.04" />

        <line x1="48" y1={refY} x2="652" y2={refY} stroke="var(--tpg-amber)" strokeWidth="1.4" strokeDasharray="5 4" />
        <text x="54" y={refY - 5} fill="var(--tpg-amber)" fontSize="9.2" className="mono">
          {t(branch.refLabel)}
        </text>

        <line x1="48" y1={eqY} x2="652" y2={eqY} stroke="var(--tpg-cyan)" strokeWidth="1.2" strokeDasharray="3 4" />
        <text x="54" y={eqY + 11} fill="var(--tpg-cyan)" fontSize="9" className="mono">
          {t('50% Midpoint (120)')}
        </text>

        {branch.bars.map((bar, idx) => {
          const x = 115 + idx * 118;
          const visible = idx < visibleBars;
          const bull = bar.c >= bar.o;
          const yHigh = yMap(bar.h);
          const yLow = yMap(bar.l);
          const yTop = yMap(Math.max(bar.o, bar.c));
          const yBot = yMap(Math.min(bar.o, bar.c));
          const h = Math.max(8, yBot - yTop);
          const grad = bull ? 'url(#tpgBull)' : 'url(#tpgBear)';
          const sideColor = bull ? '#047857' : '#be123c';

          return (
            <g key={bar.step} opacity={visible ? 1 : 0.14}>
              <line x1={x} y1={yHigh} x2={x} y2={yLow} stroke={sideColor} strokeWidth="2.4" />
              <rect x={x - 16} y={yTop} width="32" height={h} rx="3" fill={grad} />
              <polygon
                points={`${x + 16},${yTop} ${x + 23},${yTop - 5} ${x + 23},${yTop + h - 5} ${x + 16},${yTop + h}`}
                fill={sideColor}
                opacity="0.72"
              />
              <polygon
                points={`${x - 16},${yTop} ${x - 9},${yTop - 5} ${x + 23},${yTop - 5} ${x + 16},${yTop}`}
                fill={bull ? '#6ee7b7' : '#fda4af'}
                opacity="0.82"
              />
              <text x={x} y="210" textAnchor="middle" fill="var(--tpg-ink)" fontSize="10" fontWeight="600" className="mono">
                {bar.step}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="tpg-note" aria-live="polite">
        {t(branch.stageNotes[stepIndex])}
      </div>
      <figcaption className="tpg-caption">
        {t('Synthetic 100–140 grid stage: evaluate body closes vs. wick crosses on identical pre-locked anchors before adding finer subdivisions.')}
      </figcaption>
    </figure>
  );
};
