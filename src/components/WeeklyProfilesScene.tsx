import React, { useEffect, useState } from 'react';
import { Box, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type Wp12Mode = 'tue-reversal' | 'wed-continuation' | 'seek-destroy';

interface Wp12DayBar {
  day: string;
  o: number;
  h: number;
  l: number;
  c: number;
}

const WP12_BRANCHES: Record<
  Wp12Mode,
  {
    label: string;
    bars: Wp12DayBar[];
    stageTitles: [string, string, string, string];
    stageNotes: [string, string, string, string];
  }
> = {
  'tue-reversal': {
    label: 'Tue Sweep > 120 -> Wed Reversal',
    bars: [
      { day: 'Mon', o: 116, h: 119, l: 114, c: 118 },
      { day: 'Tue', o: 118, h: 122, l: 116, c: 121 },
      { day: 'Wed', o: 121, h: 121.5, l: 113, c: 114 },
      { day: 'Thu', o: 114, h: 115, l: 106, c: 108 },
      { day: 'Fri', o: 108, h: 111, l: 101, c: 103 },
    ],
    stageTitles: ['1. Open 116 / Mon 114–119', '2. Tue Exceeds 120', '3. Wed Accepts Below 120', '4. Thu–Fri -> 103'],
    stageNotes: [
      'Stage 1: Prior week spanned 100–120. New week opens at 116; Monday prints 114–119.',
      'Stage 2: Tuesday spikes above 120 to 122. At Tuesday close, continuation and reversal both remain alive.',
      'Stage 3: Wednesday fails above 120 and closes at 114—only now can a bearish reversal toward 100 be evaluated.',
      'Stage 4: Thursday and Friday expand lower toward 101–103 inside the prior range.',
    ],
  },
  'wed-continuation': {
    label: 'Wed Holds > 120 -> 124 Run',
    bars: [
      { day: 'Mon', o: 116, h: 119, l: 114, c: 118 },
      { day: 'Tue', o: 118, h: 122, l: 116, c: 121 },
      { day: 'Wed', o: 121, h: 124.5, l: 120, c: 124 },
      { day: 'Thu', o: 124, h: 127, l: 122, c: 126 },
      { day: 'Fri', o: 126, h: 128, l: 123, c: 125 },
    ],
    stageTitles: ['1. Identical Mon 114–119', '2. Identical Tue > 120', '3. Wed Holds Above 120 -> 124', '4. Thu–Fri Extension'],
    stageNotes: [
      'Stage 1: Identical Monday start (114–119) off the 116 weekly open.',
      'Stage 2: Identical Tuesday push above 120—proving Tuesday alone never reveals the final profile.',
      'Stage 3: Wednesday holds 120 as support and expands to 124, cancelling the bearish reversal thesis.',
      'Stage 4: Thursday extends to 127 and Friday trims modestly without returning to 116.',
    ],
  },
  'seek-destroy': {
    label: 'Seek & Destroy (Two-Sided)',
    bars: [
      { day: 'Mon', o: 116, h: 119, l: 114, c: 117 },
      { day: 'Tue', o: 117, h: 121, l: 113, c: 115 },
      { day: 'Wed', o: 115, h: 121.5, l: 112.5, c: 118 },
      { day: 'Thu', o: 118, h: 122, l: 112, c: 114 },
      { day: 'Fri', o: 114, h: 119, l: 113, c: 116 },
    ],
    stageTitles: ['1. Mon Initial Range', '2. Tue Sweeps Both Sides', '3. Wed–Thu Repeated Purge', '4. Flat Close Near Open'],
    stageNotes: [
      'Stage 1: Monday establishes an initial 114–119 corridor around the 116 open.',
      'Stage 2: Tuesday sweeps above 120 and below 114 before snapping back inside.',
      'Stage 3: Wednesday and Thursday clear both buy-side and sell-side stops with overlapping bodies.',
      'Stage 4: Weekly bar ends near 116—demonstrating why Seek & Destroy rewards sitting out.',
    ],
  },
};

export const WeeklyProfilesScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<Wp12Mode>('tue-reversal');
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

  const branch = WP12_BRANCHES[mode];
  const visibleBars =
    stepIndex === 0 ? 1 : stepIndex === 1 ? 2 : stepIndex === 2 ? 3 : branch.bars.length;

  const yMap = (price: number) => 196 - ((price - 98) / 34) * 150;
  const priorHighY = yMap(120);
  const openY = yMap(116);

  return (
    <figure className="wp12-card" data-wp12-figure="scene">
      <div className="wp12-card-head">
        <div className="wp12-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('Motion Study: Worked 100–120 Scenario Branches (Synthetic Example)')}</span>
        </div>
        <span className="wp12-badge">{t('Play / Step / Switch Branch')}</span>
      </div>

      {!staticOnly && (
        <div className="wp12-stage-wrap">
          <div className="wp12-btn-row" role="group" aria-label={t('Select weekly profile branch')}>
            {(Object.keys(WP12_BRANCHES) as Wp12Mode[]).map((k) => (
              <button
                key={k}
                type="button"
                className={`wp12-btn ${mode === k ? 'active' : ''}`}
                aria-pressed={mode === k}
                onClick={() => {
                  setMode(k);
                  setStepIndex(0);
                }}
              >
                {t(WP12_BRANCHES[k].label)}
              </button>
            ))}
          </div>

          <div className="wp12-btn-row" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="wp12-btn"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? t('Pause animation') : t('Play animation')}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="wp12-btn"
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
              className="wp12-btn"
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
              className="wp12-btn"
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

          <div className="wp12-stage-tabs" role="tablist" aria-label={t('Scenario stages')}>
            {branch.stageTitles.map((title, idx) => (
              <button
                key={title}
                type="button"
                role="tab"
                aria-selected={stepIndex === idx}
                className={`wp12-stage-tab ${stepIndex === idx ? 'active' : ''}`}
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
        className="wp12-scene-svg"
        role="img"
        aria-label={t('Animated 3D-styled candlestick chart comparing Tuesday reversal below 120, Wednesday continuation to 124, and two-sided Seek and Destroy')}
      >
        <defs>
          <linearGradient id="wp12Bull" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <linearGradient id="wp12Bear" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#e11d48" />
          </linearGradient>
        </defs>

        <rect x="8" y="8" width="684" height="209" rx="8" fill="var(--rr-paper)" />
        <polygon points="56,34 654,34 636,204 38,204" fill="var(--wp12-accent)" fillOpacity="0.04" />

        <line x1="48" y1={priorHighY} x2="652" y2={priorHighY} stroke="var(--wp12-amber)" strokeWidth="1.3" strokeDasharray="5 4" />
        <text x="54" y={priorHighY - 5} fill="var(--wp12-amber)" fontSize="9.5" className="mono">
          {t('Prior Week High: 120')}
        </text>

        <line x1="48" y1={openY} x2="652" y2={openY} stroke="var(--wp12-cyan)" strokeWidth="1.2" strokeDasharray="3 4" />
        <text x="54" y={openY - 5} fill="var(--wp12-cyan)" fontSize="9.2" className="mono">
          {t('Weekly Open: 116')}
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
          const grad = bull ? 'url(#wp12Bull)' : 'url(#wp12Bear)';
          const sideColor = bull ? '#047857' : '#be123c';

          return (
            <g key={bar.day} opacity={visible ? 1 : 0.14}>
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
              <text x={x} y="210" textAnchor="middle" fill="var(--wp12-ink)" fontSize="10" fontWeight="600">
                {t(bar.day)}
              </text>
              {visible && (
                <text x={x} y={yHigh - 6} textAnchor="middle" fill="var(--wp12-muted)" fontSize="8.8" className="mono">
                  {bar.h}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <div className="wp12-note" aria-live="polite">
        {t(branch.stageNotes[stepIndex])}
      </div>
      <figcaption className="wp12-caption">
        {t('Synthetic 100–120 illustration: identical Monday–Tuesday bars can resolve into either Wednesday acceptance below 120, continuation to 124, or two-sided Seek & Destroy.')}
      </figcaption>
    </figure>
  );
};
