import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type UniScenario = 'bullish-uni' | 'bearish-uni' | 'disjoint-fail';

interface StageData {
  tag: string;
  note: string;
  points: Array<[number, number]>;
  showOverlap: boolean;
}

const SCENARIOS: Record<UniScenario, { label: string; stages: StageData[] }> = {
  'bullish-uni': {
    label: 'Bullish Unicorn',
    stages: [
      {
        tag: '1. Swing Low -> High (108) -> Raid 101',
        note: 'Stage 1: Price prints swing High 108, then dips sharply to 101 sweeping sell stops.',
        points: [[75, 140], [150, 96], [235, 168]],
        showOverlap: false,
      },
      {
        tag: '2. Displacement MSS Above 108',
        note: 'Stage 2: Energetic rally breaks 108 cleanly—forging Bullish Breaker 104–108 + FVG 105–111.',
        points: [[75, 140], [150, 96], [235, 168], [355, 58]],
        showOverlap: true,
      },
      {
        tag: '3. Retrace Into 105–108 Overlap',
        note: 'Stage 3: Controlled pullback taps shared Breaker × FVG zone (106.50 CE midpoint).',
        points: [[75, 140], [150, 96], [235, 168], [355, 58], [445, 108]],
        showOverlap: true,
      },
      {
        tag: '4. Expansion Toward 116 Liquidity',
        note: 'Stage 4: Rally extends toward overhead buy-side liquidity while 100.50 stop holds.',
        points: [[75, 140], [150, 96], [235, 168], [355, 58], [445, 108], [600, 38]],
        showOverlap: true,
      },
    ],
  },
  'bearish-uni': {
    label: 'Bearish Unicorn',
    stages: [
      {
        tag: '1. Swing High -> Low -> Raid Higher High',
        note: 'Stage 1: Market sweeps prior high to harvest buy-side liquidity ahead of breakdown.',
        points: [[75, 78], [150, 128], [235, 48]],
        showOverlap: false,
      },
      {
        tag: '2. Displacement Breakdown Forms Overlap',
        note: 'Stage 2: Impulsive drop cracks intervening swing low, overlapping Bearish Breaker + FVG.',
        points: [[75, 78], [150, 128], [235, 48], [355, 158]],
        showOverlap: true,
      },
      {
        tag: '3. Retest Into Shared Resistance Box',
        note: 'Stage 3: Pullback taps overlapping Breaker × FVG band inside Premium.',
        points: [[75, 78], [150, 128], [235, 48], [355, 158], [445, 110]],
        showOverlap: true,
      },
      {
        tag: '4. Selloff Expands Toward SSL Pool',
        note: 'Stage 4: Rejection delivers downward toward discount liquidity with stop above sweep top.',
        points: [[75, 78], [150, 128], [235, 48], [355, 158], [445, 110], [600, 180]],
        showOverlap: true,
      },
    ],
  },
  'disjoint-fail': {
    label: 'No-Overlap / Adverse HTF',
    stages: [
      {
        tag: '1. Weak Sweep Against HTF Bear Flow',
        note: 'Stage 1: Counter-trend bounce sweeps minor low while Daily HTF draws aggressively lower.',
        points: [[75, 132], [150, 98], [235, 150]],
        showOverlap: false,
      },
      {
        tag: '2. Breaker [100–104] & Disjoint FVG',
        note: 'Stage 2: Breaker sits way below FVG—zero real intersection and opposing HTF resistance sits close.',
        points: [[75, 132], [150, 98], [235, 150], [355, 86]],
        showOverlap: false,
      },
      {
        tag: '3. Retest Slices Straight Down',
        note: 'Stage 3: Sellers overwhelm the disjoint pullback zone cleanly.',
        points: [[75, 132], [150, 98], [235, 150], [355, 86], [460, 134]],
        showOverlap: false,
      },
      {
        tag: '4. Stop Hit — Filter Protected Capital',
        note: 'Stage 4: Price breaks 101 raid low; checking overlap math and HTF alignment flags the trap early.',
        points: [[75, 132], [150, 98], [235, 150], [355, 86], [460, 134], [600, 182]],
        showOverlap: false,
      },
    ],
  },
};

export const UnicornModelScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<UniScenario>('bullish-uni');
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
  const stroke = scenario === 'bullish-uni' ? '#059669' : '#e11d48';

  return (
    <figure className="uni-card" data-uni-figure="scene">
      <div className="uni-card-head">
        <div className="uni-card-title">
          <span>{t('Motion Study: Unicorn Sweep, Breaker × FVG Overlap & Failure')}</span>
        </div>
        <span className="uni-badge">{t('Play / Step / Switch Mode')}</span>
      </div>

      {!staticOnly && (
        <div className="uni-controls">
          <div className="uni-mode-tabs" role="tablist" aria-label={t('Select Unicorn scenario')}>
            {(Object.keys(SCENARIOS) as UniScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`uni-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="uni-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="uni-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="uni-icon-btn"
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
              className="uni-icon-btn"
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
              className="uni-icon-btn"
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
        className="uni-svg"
        role="img"
        aria-label={t('Interactive price swing sequence showing Bullish Unicorn overlap, Bearish Unicorn overlap, and Disjoint failure')}
      >
        <rect x="10" y="10" width="700" height="195" rx="10" fill="var(--rr-paper)" stroke="var(--uni-border)" />

        {current.showOverlap && (
          <g>
            <rect x="130" y="96" width="510" height="28" rx="4" fill="#7c3aed22" stroke="#7c3aed" strokeDasharray="4 3" />
            <rect x="498" y="101" width="136" height="18" rx="4" fill="var(--rr-paper)" />
            <text x="566" y="113" textAnchor="middle" fill="#7c3aed" fontSize="8.6" fontWeight="700" className="mono">
              {t('Breaker × FVG Overlap')}
            </text>
          </g>
        )}

        <polyline points={current.points.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke={stroke} strokeWidth="2.8" />
        {current.points.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="4.5" fill={stroke} />
        ))}

        <rect x="28" y="22" width="276" height="24" rx="6" fill="color-mix(in srgb, var(--uni-accent) 12%, transparent)" />
        <text x="166" y="38" textAnchor="middle" fill="var(--uni-accent)" fontSize="9.4" fontWeight="700">
          {t(current.tag)}
        </text>
      </svg>

      <div className="uni-stage-note">{t(current.note)}</div>
      <figcaption className="uni-caption">
        {t('True Unicorn overlap pairs a sweep-born Breaker Block with an intersecting displacement FVG inside an aligned higher-timeframe draw.')}
      </figcaption>
    </figure>
  );
};
