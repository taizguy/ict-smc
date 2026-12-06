import React, { useEffect, useState } from 'react';
import { Box, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type ImwMode = 'expansion-0950' | 'rebalance-1050' | 'lunch-chop';

interface ImwBar {
  t: string;
  o: number;
  h: number;
  l: number;
  c: number;
}

const IMW_BRANCHES: Record<
  ImwMode,
  {
    label: string;
    bars: ImwBar[];
    poolLevel: number;
    poolLabel: string;
    stageTitles: [string, string, string, string];
    stageNotes: [string, string, string, string];
  }
> = {
  'expansion-0950': {
    label: '09:50–10:10 Sweep & Expansion',
    poolLevel: 108,
    poolLabel: 'Pre-Macro Sell-Side Pool (108)',
    bars: [
      { t: '09:45', o: 111, h: 112.5, l: 108.5, c: 109.5 },
      { t: '09:50', o: 109.5, h: 110, l: 106.5, c: 109 },
      { t: '09:55', o: 109, h: 114.5, l: 108.5, c: 114 },
      { t: '10:00', o: 114, h: 118, l: 113, c: 117.5 },
      { t: '10:10', o: 117.5, h: 121, l: 116.5, c: 120 },
    ],
    stageTitles: ['1. 09:45 Pool at 108', '2. 09:50 Sweep < 108', '3. 09:55 FVG Displacement', '4. 10:10 Delivery -> 120'],
    stageNotes: [
      'Stage 1: Before 09:50 ET opens, visible sell-side liquidity rests just below 108 while HTF bias is bullish.',
      'Stage 2: Inside the 09:50 macro open, price sweeps below 108 to 106.5 and snaps back to 109.',
      'Stage 3: Strong bullish displacement expands through 114, printing a clear 1m/5m Fair Value Gap.',
      'Stage 4: By 10:10 ET close, price delivers toward 120—completing the 20-minute expansion macro.',
    ],
  },
  'rebalance-1050': {
    label: '10:50–11:10 PD Array Rebalance',
    poolLevel: 113,
    poolLabel: 'Discount FVG / CE (113)',
    bars: [
      { t: '10:45', o: 117, h: 118.5, l: 115.5, c: 116 },
      { t: '10:50', o: 116, h: 116.5, l: 112.5, c: 113.5 },
      { t: '10:55', o: 113.5, h: 116.5, l: 113, c: 116 },
      { t: '11:05', o: 116, h: 120, l: 115.5, c: 119.5 },
      { t: '11:10', o: 119.5, h: 122, l: 118.5, c: 121 },
    ],
    stageTitles: ['1. Approach 10:50 Open', '2. Macro Dips Into 113 FVG', '3. Reclaim Above 115', '4. Continuation to 121'],
    stageNotes: [
      'Stage 1: Late-morning pullback drifts toward a pre-marked 113 discount FVG ahead of 10:50 ET.',
      'Stage 2: At 10:50 ET, price taps 112.5 inside the FVG and closes back above 113.',
      'Stage 3: Rebalance completes cleanly with an intraday structure shift above 115.',
      'Stage 4: Follow-through reaches 121 into the 11:10 ET macro close.',
    ],
  },
  'lunch-chop': {
    label: '11:50–12:10 Consolidation Macro',
    poolLevel: 114,
    poolLabel: 'Midday Equilibrium (114)',
    bars: [
      { t: '11:45', o: 113.5, h: 115.5, l: 112.5, c: 114.5 },
      { t: '11:50', o: 114.5, h: 115.8, l: 113, c: 113.5 },
      { t: '11:55', o: 113.5, h: 115.2, l: 112.8, c: 114.8 },
      { t: '12:05', o: 114.8, h: 115.4, l: 113.1, c: 113.8 },
      { t: '12:10', o: 113.8, h: 115.1, l: 113.2, c: 114.2 },
    ],
    stageTitles: ['1. Tight Pre-Lunch', '2. 11:50 Overlapping Wick', '3. Zero Displacement', '4. Stand Aside Disciplined'],
    stageNotes: [
      'Stage 1: Entering 11:50 ET Lunch, candles already overlap tightly between 112.5 and 115.5.',
      'Stage 2: 11:50–11:55 shows small two-sided pokes with zero displacement away from 114.',
      'Stage 3: 12:05 stays locked inside the exact same 2-point band.',
      'Stage 4: Consolidation Macro produces no valid FVG or sweep follow-through—standing aside saves capital.',
    ],
  },
};

export const IntradayMacrosScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<ImwMode>('expansion-0950');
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

  const branch = IMW_BRANCHES[mode];
  const visibleBars =
    stepIndex === 0 ? 1 : stepIndex === 1 ? 2 : stepIndex === 2 ? 3 : branch.bars.length;

  const yMap = (price: number) => 196 - ((price - 105) / 19) * 150;
  const poolY = yMap(branch.poolLevel);

  return (
    <figure className="imw-card" data-imw-figure="scene">
      <div className="imw-card-head">
        <div className="imw-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('Motion Study: Inside 20-Minute Intraday Macro Windows (Synthetic Example)')}</span>
        </div>
        <span className="imw-badge">{t('Play / Step / Switch Branch')}</span>
      </div>

      {!staticOnly && (
        <div className="imw-stage-wrap">
          <div className="imw-btn-row" role="group" aria-label={t('Select macro behavior')}>
            {(Object.keys(IMW_BRANCHES) as ImwMode[]).map((k) => (
              <button
                key={k}
                type="button"
                className={`imw-btn ${mode === k ? 'active' : ''}`}
                aria-pressed={mode === k}
                onClick={() => {
                  setMode(k);
                  setStepIndex(0);
                }}
              >
                {t(IMW_BRANCHES[k].label)}
              </button>
            ))}
          </div>

          <div className="imw-btn-row" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="imw-btn"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? t('Pause animation') : t('Play animation')}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="imw-btn"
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
              className="imw-btn"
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
              className="imw-btn"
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

          <div className="imw-stage-tabs" role="tablist" aria-label={t('Macro stages')}>
            {branch.stageTitles.map((title, idx) => (
              <button
                key={title}
                type="button"
                role="tab"
                aria-selected={stepIndex === idx}
                className={`imw-stage-tab ${stepIndex === idx ? 'active' : ''}`}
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
        className="imw-scene-svg"
        role="img"
        aria-label={t('Animated 3D-styled 5-minute bars illustrating a 09:50 expansion macro, a 10:50 PD array rebalance macro, and a quiet 11:50 lunch consolidation macro')}
      >
        <defs>
          <linearGradient id="imwBull" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <linearGradient id="imwBear" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#e11d48" />
          </linearGradient>
        </defs>

        <rect x="8" y="8" width="684" height="209" rx="8" fill="var(--rr-paper)" />
        <rect x="175" y="24" width="465" height="172" rx="8" fill="var(--imw-cyan)" fillOpacity="0.06" stroke="var(--imw-cyan)" strokeDasharray="4 4" />
        <text x="407" y="40" textAnchor="middle" fill="var(--imw-cyan)" fontSize="9.2" fontWeight="700">
          {t('Active 20-Min Macro Window')}
        </text>

        <line x1="48" y1={poolY} x2="652" y2={poolY} stroke="var(--imw-amber)" strokeWidth="1.4" strokeDasharray="5 4" />
        <text x="54" y={poolY - 5} fill="var(--imw-amber)" fontSize="9.2" className="mono">
          {t(branch.poolLabel)}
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
          const grad = bull ? 'url(#imwBull)' : 'url(#imwBear)';
          const sideColor = bull ? '#047857' : '#be123c';

          return (
            <g key={bar.t} opacity={visible ? 1 : 0.14}>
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
              <text x={x} y="210" textAnchor="middle" fill="var(--imw-ink)" fontSize="10" fontWeight="600" className="mono">
                {bar.t}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="imw-note" aria-live="polite">
        {t(branch.stageNotes[stepIndex])}
      </div>
      <figcaption className="imw-caption">
        {t('Synthetic macro execution study: require a sweep or PD-array tap plus displacement rather than trading blindly at the start minute.')}
      </figcaption>
    </figure>
  );
};
