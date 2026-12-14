import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type CrtScenario = 'bullish-crt' | 'bearish-crt' | 'outside-close';

interface StageData {
  tag: string;
  note: string;
  bars: Array<{ y: number; h: number; wickTop: number; wickBot: number; up: boolean }>;
}

const SCENARIOS: Record<CrtScenario, { label: string; stages: StageData[] }> = {
  'bullish-crt': {
    label: 'Bullish Low Sweep',
    stages: [
      {
        tag: '1. C1 Range Locked (100–120)',
        note: 'Stage 1: Completed reference candle C1 fixes High = 120, Midpoint = 110, Low = 100.',
        bars: [{ y: 82, h: 56, wickTop: 64, wickBot: 158, up: false }],
      },
      {
        tag: '2. C2 Probes Below 100',
        note: 'Stage 2: Candle 2 sweeps below C1 Low (to 96) before buyers reclaim the lower boundary.',
        bars: [
          { y: 82, h: 56, wickTop: 64, wickBot: 158, up: false },
          { y: 122, h: 28, wickTop: 112, wickBot: 178, up: true },
        ],
      },
      {
        tag: '3. C2 Closes Back Inside',
        note: 'Stage 3: C2 finishes at 108—inside C1 range—validating lower-TF bullish MSS audit.',
        bars: [
          { y: 82, h: 56, wickTop: 64, wickBot: 158, up: false },
          { y: 112, h: 36, wickTop: 102, wickBot: 178, up: true },
        ],
      },
      {
        tag: '4. C3 Tests Mid & Upper Bound',
        note: 'Stage 4: C3 clears 110 midpoint and tests 119–120 conditional objective with stop below 96.',
        bars: [
          { y: 82, h: 56, wickTop: 64, wickBot: 158, up: false },
          { y: 112, h: 36, wickTop: 102, wickBot: 178, up: true },
          { y: 70, h: 48, wickTop: 62, wickBot: 126, up: true },
        ],
      },
    ],
  },
  'bearish-crt': {
    label: 'Bearish High Sweep',
    stages: [
      {
        tag: '1. C1 Range Locked (100–120)',
        note: 'Stage 1: Completed reference bar C1 sets High = 120, Midpoint = 110, Low = 100.',
        bars: [{ y: 82, h: 56, wickTop: 64, wickBot: 158, up: true }],
      },
      {
        tag: '2. C2 Purges Above 120',
        note: 'Stage 2: Candle 2 spikes above 120 to 124 before momentum stalls at resistance.',
        bars: [
          { y: 82, h: 56, wickTop: 64, wickBot: 158, up: true },
          { y: 74, h: 28, wickTop: 44, wickBot: 112, up: false },
        ],
      },
      {
        tag: '3. C2 Closes <= 120 Inside',
        note: 'Stage 3: C2 closes at 112 back inside C1 bounds, flagging bearish sweep study.',
        bars: [
          { y: 82, h: 56, wickTop: 64, wickBot: 158, up: true },
          { y: 76, h: 38, wickTop: 44, wickBot: 122, up: false },
        ],
      },
      {
        tag: '4. C3 Delivers Toward Low',
        note: 'Stage 4: C3 drops through 110 equilibrium toward 101–102 with stop safely above 124.',
        bars: [
          { y: 82, h: 56, wickTop: 64, wickBot: 158, up: true },
          { y: 76, h: 38, wickTop: 44, wickBot: 122, up: false },
          { y: 108, h: 46, wickTop: 100, wickBot: 160, up: false },
        ],
      },
    ],
  },
  'outside-close': {
    label: 'Outside-Close Breakout',
    stages: [
      {
        tag: '1. C1 Range Locked (100–120)',
        note: 'Stage 1: Prior completed bar C1 establishes 100–120 container and 110 midpoint.',
        bars: [{ y: 82, h: 56, wickTop: 64, wickBot: 158, up: true }],
      },
      {
        tag: '2. C2 Pushes Past 120',
        note: 'Stage 2: Candle 2 expands above C1 High—not every breakout is a trap.',
        bars: [
          { y: 82, h: 56, wickTop: 64, wickBot: 158, up: true },
          { y: 52, h: 44, wickTop: 42, wickBot: 108, up: true },
        ],
      },
      {
        tag: '3. C2 Closes Outside (126 > 120)',
        note: 'Stage 3: Body finishes solidly above 120—disqualifying the bearish mean-reversion rule.',
        bars: [
          { y: 82, h: 56, wickTop: 64, wickBot: 158, up: true },
          { y: 44, h: 52, wickTop: 36, wickBot: 104, up: true },
        ],
      },
      {
        tag: '4. C3 Continues Higher',
        note: 'Stage 4: Price extends to 132—proving why waiting for an inside close avoids fighting trends.',
        bars: [
          { y: 82, h: 56, wickTop: 64, wickBot: 158, up: true },
          { y: 44, h: 52, wickTop: 36, wickBot: 104, up: true },
          { y: 26, h: 36, wickTop: 20, wickBot: 70, up: true },
        ],
      },
    ],
  },
};

export const CandleRangeTheoryScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<CrtScenario>('bullish-crt');
  const [stageIdx, setStageIdx] = useState(0);
  const [playing, setPlaying] = useState(!staticOnly);

  useEffect(() => {
    if (staticOnly || !playing) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => setStageIdx((p) => (p + 1) % 4), 2400);
    return () => window.clearInterval(timer);
  }, [playing, staticOnly, scenario]);

  const current = SCENARIOS[scenario].stages[stageIdx];
  const xs = [160, 315, 470];

  return (
    <figure className="crt-card" data-crt-figure="scene">
      <div className="crt-card-head">
        <div className="crt-card-title">
          <span>{t('Motion Study: Reference Candle Sweeps vs. Outside Closes')}</span>
        </div>
        <span className="crt-badge">{t('Play / Step / Switch Mode')}</span>
      </div>

      {!staticOnly && (
        <div className="crt-controls">
          <div className="crt-mode-tabs" role="tablist" aria-label={t('Select CRT outcome branch')}>
            {(Object.keys(SCENARIOS) as CrtScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`crt-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="crt-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="crt-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="crt-icon-btn"
              aria-label={t('Previous stage')}
              onClick={() => {
                setPlaying(false);
                setStageIdx((i) => (i + 3) % 4);
              }}
            >
              <SkipBack size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="crt-icon-btn"
              aria-label={t('Step')}
              onClick={() => {
                setPlaying(false);
                setStageIdx((i) => (i + 1) % 4);
              }}
            >
              <SkipForward size={14} aria-hidden="true" />
              <span>{t('Step')}</span>
            </button>
            <button
              type="button"
              className="crt-icon-btn"
              aria-label={t('Reset animation')}
              onClick={() => {
                setPlaying(false);
                setStageIdx(0);
              }}
            >
              <RotateCcw size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <svg
        viewBox="0 0 720 215"
        className="crt-svg"
        role="img"
        aria-label={t('Three-bar Candle Range Theory animation contrasting bullish low sweep, bearish high sweep, and outside close trend continuation')}
      >
        <rect x="10" y="10" width="700" height="195" rx="10" fill="var(--rr-paper)" stroke="var(--crt-border)" />

        <line x1="70" y1="64" x2="660" y2="64" stroke="#e11d48" strokeDasharray="4 4" />
        <rect x="530" y="54" width="118" height="18" rx="4" fill="var(--rr-paper)" />
        <text x="589" y="66" textAnchor="middle" fill="#e11d48" fontSize="8.8" className="mono">{t('C1 High (120)')}</text>

        <line x1="70" y1="111" x2="660" y2="111" stroke="#d97706" strokeDasharray="3 4" />
        <rect x="530" y="101" width="118" height="18" rx="4" fill="var(--rr-paper)" />
        <text x="589" y="113" textAnchor="middle" fill="#d97706" fontSize="8.8" className="mono">{t('50% Mid (110)')}</text>

        <line x1="70" y1="158" x2="660" y2="158" stroke="#059669" strokeDasharray="4 4" />
        <rect x="530" y="148" width="118" height="18" rx="4" fill="var(--rr-paper)" />
        <text x="589" y="160" textAnchor="middle" fill="#059669" fontSize="8.8" className="mono">{t('C1 Low (100)')}</text>

        {current.bars.map((bar, idx) => {
          const cx = xs[idx];
          const fill = bar.up ? '#059669' : '#e11d48';
          return (
            <g key={idx}>
              <line x1={cx} y1={bar.wickTop} x2={cx} y2={bar.wickBot} stroke={fill} strokeWidth="2.4" />
              <rect x={cx - 18} y={bar.y} width="36" height={bar.h} rx="4" fill={fill} opacity="0.9" />
              <text x={cx} y="194" textAnchor="middle" fill="var(--crt-muted)" fontSize="9" className="mono">
                {`C${idx + 1}`}
              </text>
            </g>
          );
        })}

        <rect x="28" y="22" width="248" height="24" rx="6" fill="color-mix(in srgb, var(--crt-accent) 12%, transparent)" />
        <text x="152" y="38" textAnchor="middle" fill="var(--crt-accent)" fontSize="9.6" fontWeight="700">
          {t(current.tag)}
        </text>
      </svg>

      <div className="crt-stage-note">{t(current.note)}</div>
      <figcaption className="crt-caption">
        {t('Candle 2 body close relative to C1 extremes distinguishes inside-close CRT candidates from trend-expansion closes outside.')}
      </figcaption>
    </figure>
  );
};
