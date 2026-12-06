import React, { useEffect, useState } from 'react';
import { Box, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type DpMode = 'classic-po3' | 'ny-reversal' | 'no-return-day';

interface DpBar {
  label: string;
  o: number;
  h: number;
  l: number;
  c: number;
}

const DP_BRANCHES: Record<
  DpMode,
  {
    label: string;
    bars: DpBar[];
    stageTitles: [string, string, string, string];
    stageNotes: [string, string, string, string];
  }
> = {
  'classic-po3': {
    label: 'Classic PO3 Bull Day',
    bars: [
      { label: 'Asia', o: 110, h: 112, l: 108, c: 110.5 },
      { label: '00:00', o: 110.5, h: 111.5, l: 109, c: 110 },
      { label: 'LDN', o: 110, h: 111, l: 103, c: 105 },
      { label: 'NY AM', o: 105, h: 119, l: 104.5, c: 118 },
      { label: 'Close', o: 118, h: 121, l: 116, c: 119.5 },
    ],
    stageTitles: ['1. Asia Accumulation', '2. London Judas < 110', '3. NY AM Distribution', '4. Daily Candle Body'],
    stageNotes: [
      'Stage 1 (Accumulation): Asian hours hold tightly between 108 and 112 around the 110 Midnight Open.',
      'Stage 2 (Manipulation): London sweeps below 108 down to 103, building the daily lower wick below 00:00.',
      'Stage 3 (Distribution): New York AM reclaims 110 and expands aggressively toward 119.',
      'Stage 4 (Close): London Close trims slightly at 121—finished daily candle prints a lower wick and solid green body.',
    ],
  },
  'ny-reversal': {
    label: 'New York Reversal Day',
    bars: [
      { label: 'Asia', o: 110, h: 112, l: 109, c: 111 },
      { label: '00:00', o: 111, h: 113, l: 110, c: 112 },
      { label: 'LDN', o: 112, h: 119, l: 111.5, c: 118.5 },
      { label: 'NY AM', o: 118.5, h: 121, l: 105, c: 106 },
      { label: 'Close', o: 106, h: 107.5, l: 102, c: 103 },
    ],
    stageTitles: ['1. Asia Balance', '2. London Rally to 119', '3. NY Sweep 121 & Flip', '4. Red Close at 103'],
    stageNotes: [
      'Stage 1: Overnight balance forms near 110–112 before London opens.',
      'Stage 2: London pushes steadily higher to 119, enticing early breakout longs.',
      'Stage 3: NY AM spikes into an HTF pool at 121 and reverses sharply below the 110 Midnight Open.',
      'Stage 4: Bearish distribution carries through afternoon to close at 103.',
    ],
  },
  'no-return-day': {
    label: 'No-Return Bearish Day',
    bars: [
      { label: 'Asia', o: 118, h: 119, l: 116.5, c: 117 },
      { label: '00:00', o: 117, h: 117.5, l: 114, c: 114.5 },
      { label: 'LDN', o: 114.5, h: 115, l: 109, c: 109.5 },
      { label: 'NY AM', o: 109.5, h: 111, l: 103, c: 104 },
      { label: 'Close', o: 104, h: 105.5, l: 101.5, c: 102.5 },
    ],
    stageTitles: ['1. 00:00 Open 117', '2. London Drops to 109', '3. 08:30 Never Retests 117', '4. Strict Filter Stands Aside'],
    stageNotes: [
      'Stage 1: Midnight Open prints at 117 after a narrow Asian range.',
      'Stage 2: London sells straight down to 109.5 without any manipulation rally above 117.',
      'Stage 3: New York AM bounces only to 111—never returning to 00:00 (117) or 08:30 open.',
      'Stage 4: A strict above-midnight short filter produces zero fills here; keep the miss logged honestly.',
    ],
  },
};

export const DailyProfilesScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<DpMode>('classic-po3');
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

  const branch = DP_BRANCHES[mode];
  const visibleBars =
    stepIndex === 0 ? 2 : stepIndex === 1 ? 3 : stepIndex === 2 ? 4 : branch.bars.length;

  const yMap = (price: number) => 196 - ((price - 99) / 25) * 150;
  const midnightPrice = branch.bars[1].o;
  const midnightY = yMap(midnightPrice);

  return (
    <figure className="dp-card" data-dp-figure="scene">
      <div className="dp-card-head">
        <div className="dp-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('Motion Study: Daily PO3 / AMD Session Construction (Synthetic Example)')}</span>
        </div>
        <span className="dp-badge">{t('Play / Step / Switch Branch')}</span>
      </div>

      {!staticOnly && (
        <div className="dp-stage-wrap">
          <div className="dp-btn-row" role="group" aria-label={t('Select daily profile scenario')}>
            {(Object.keys(DP_BRANCHES) as DpMode[]).map((k) => (
              <button
                key={k}
                type="button"
                className={`dp-btn ${mode === k ? 'active' : ''}`}
                aria-pressed={mode === k}
                onClick={() => {
                  setMode(k);
                  setStepIndex(0);
                }}
              >
                {t(DP_BRANCHES[k].label)}
              </button>
            ))}
          </div>

          <div className="dp-btn-row" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="dp-btn"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? t('Pause animation') : t('Play animation')}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="dp-btn"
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
              className="dp-btn"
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
              className="dp-btn"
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

          <div className="dp-stage-tabs" role="tablist" aria-label={t('Daily profile stages')}>
            {branch.stageTitles.map((title, idx) => (
              <button
                key={title}
                type="button"
                role="tab"
                aria-selected={stepIndex === idx}
                className={`dp-stage-tab ${stepIndex === idx ? 'active' : ''}`}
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
        className="dp-scene-svg"
        role="img"
        aria-label={t('Animated 3D-styled session bars illustrating Classic PO3 accumulation-manipulation-distribution, New York reversal, and a no-return trend day')}
      >
        <defs>
          <linearGradient id="dpBull" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <linearGradient id="dpBear" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#e11d48" />
          </linearGradient>
        </defs>

        <rect x="8" y="8" width="684" height="209" rx="8" fill="var(--rr-paper)" />
        <polygon points="54,34 654,34 636,204 36,204" fill="var(--dp-accent)" fillOpacity="0.04" />

        <line x1="48" y1={midnightY} x2="652" y2={midnightY} stroke="var(--dp-amber)" strokeWidth="1.4" strokeDasharray="5 4" />
        <text x="54" y={midnightY - 6} fill="var(--dp-amber)" fontSize="9.4" className="mono">
          {t('00:00 NY Midnight Open')} ({midnightPrice})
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
          const grad = bull ? 'url(#dpBull)' : 'url(#dpBear)';
          const sideColor = bull ? '#047857' : '#be123c';

          return (
            <g key={bar.label} opacity={visible ? 1 : 0.14}>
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
              <text x={x} y="210" textAnchor="middle" fill="var(--dp-ink)" fontSize="10" fontWeight="600">
                {t(bar.label)}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="dp-note" aria-live="polite">
        {t(branch.stageNotes[stepIndex])}
      </div>
      <figcaption className="dp-caption">
        {t('Synthetic intraday sequence: compare classic London manipulation below 00:00 ET with a mid-session NY reversal and a trend day that never retests Midnight Open.')}
      </figcaption>
    </figure>
  );
};
