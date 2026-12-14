import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type JswScenario = 'bullish-judas' | 'bearish-judas' | 'real-breakout';

interface StageData {
  tag: string;
  note: string;
  points: Array<[number, number]>;
}

const SCENARIOS: Record<JswScenario, { label: string; stages: StageData[] }> = {
  'bullish-judas': {
    label: 'Bullish London Judas',
    stages: [
      {
        tag: '1. Asian Balance Around 110',
        note: 'Stage 1: Asian consolidation locks 106–114 around the 00:00 Midnight Open (110).',
        points: [[90, 114], [150, 102], [210, 118], [260, 110]],
      },
      {
        tag: '2. 02:45 ET Fake Dive to 103',
        note: 'Stage 2: London Open raids Asian Low 106 down to 103, triggering sell stops & breakout shorts.',
        points: [[90, 114], [150, 102], [210, 118], [260, 110], [340, 166]],
      },
      {
        tag: '3. Reclaim 110 + MSS Displacement',
        note: 'Stage 3: Price snaps back above 110 Midnight Open and breaks 112 with clean FVG 108–110.',
        points: [[90, 114], [150, 102], [210, 118], [260, 110], [340, 166], [430, 96]],
      },
      {
        tag: '4. Distribution Clears 114 High',
        note: 'Stage 4: Pullback fills FVG then expands through 114 Asian High toward HTF draw.',
        points: [[90, 114], [150, 102], [210, 118], [260, 110], [340, 166], [430, 96], [490, 116], [610, 56]],
      },
    ],
  },
  'bearish-judas': {
    label: 'Bearish NY 08:30 Judas',
    stages: [
      {
        tag: '1. Overnight Equilibrium (110)',
        note: 'Stage 1: Balance rests around 00:00 Midnight Open (110) beneath buy-side resting liquidity.',
        points: [[90, 108], [150, 118], [210, 102], [260, 110]],
      },
      {
        tag: '2. 08:35 ET Spike Above High',
        note: 'Stage 2: NY Open releases upward spike above 114 Asian High to clear resting buy stops.',
        points: [[90, 108], [150, 118], [210, 102], [260, 110], [340, 54]],
      },
      {
        tag: '3. Drop Below Midnight + MSS',
        note: 'Stage 3: Sharp reversal cracks below 110 and breaks internal swing low with bearish FVG.',
        points: [[90, 108], [150, 118], [210, 102], [260, 110], [340, 54], [430, 128]],
      },
      {
        tag: '4. Bearish Distribution Below 106',
        note: 'Stage 4: Retest into premium FVG fuels breakdown through Asian Low 106 toward lower targets.',
        points: [[90, 108], [150, 118], [210, 102], [260, 110], [340, 54], [430, 128], [490, 108], [610, 170]],
      },
    ],
  },
  'real-breakout': {
    label: 'Real Trend Breakout',
    stages: [
      {
        tag: '1. Asian Range Compression',
        note: 'Stage 1: Tight pre-London range sets 106–114 around 110 Midnight Open.',
        points: [[90, 112], [150, 104], [210, 116], [260, 110]],
      },
      {
        tag: '2. Energetic Breakout Above 114',
        note: 'Stage 2: London breaks above 114 cleanly with strong acceptance—watch before assuming a fade.',
        points: [[90, 112], [150, 104], [210, 116], [260, 110], [340, 74]],
      },
      {
        tag: '3. Zero Reclaim Below Midnight',
        note: 'Stage 3: Price holds above 114 (creating support, NOT an MSS reversal)—blind short sellers suffer.',
        points: [[90, 112], [150, 104], [210, 116], [260, 110], [340, 74], [440, 80]],
      },
      {
        tag: '4. No-Return Trend Continues',
        note: 'Stage 4: Market trends to 128 without returning to 110—MSS filter kept you out of a losing fade.',
        points: [[90, 112], [150, 104], [210, 116], [260, 110], [340, 74], [440, 80], [600, 42]],
      },
    ],
  },
};

export const JudasSwingScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<JswScenario>('bullish-judas');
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
  const color = scenario === 'bearish-judas' ? '#e11d48' : scenario === 'bullish-judas' ? '#059669' : '#d97706';

  return (
    <figure className="jsw-card" data-jsw-figure="scene">
      <div className="jsw-card-head">
        <div className="jsw-card-title">
          <span>{t('Motion Study: Judas Swing Reversals vs. Real Trend Breakouts')}</span>
        </div>
        <span className="jsw-badge">{t('Play / Step / Switch Mode')}</span>
      </div>

      {!staticOnly && (
        <div className="jsw-controls">
          <div className="jsw-mode-tabs" role="tablist" aria-label={t('Select session outcome mode')}>
            {(Object.keys(SCENARIOS) as JswScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`jsw-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="jsw-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="jsw-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="jsw-icon-btn"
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
              className="jsw-icon-btn"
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
              className="jsw-icon-btn"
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
        className="jsw-svg"
        role="img"
        aria-label={t('Interactive price path stage contrasting London bullish Judas reversal, NY bearish Judas spike, and unshifted trend breakout')}
      >
        <rect x="10" y="10" width="700" height="195" rx="10" fill="var(--rr-paper)" stroke="var(--jsw-border)" />
        <rect x="75" y="88" width="195" height="46" rx="4" fill="#4f46e512" stroke="#4f46e5" strokeDasharray="3 3" />

        <line x1="60" y1="88" x2="660" y2="88" stroke="#e11d48" strokeDasharray="4 4" />
        <rect x="530" y="78" width="120" height="18" rx="4" fill="var(--rr-paper)" />
        <text x="590" y="90" textAnchor="middle" fill="#e11d48" fontSize="8.6" className="mono">{t('Asian High (114)')}</text>

        <line x1="60" y1="111" x2="660" y2="111" stroke="#4f46e5" strokeDasharray="3 3" />
        <rect x="524" y="101" width="132" height="18" rx="4" fill="var(--rr-paper)" />
        <text x="590" y="113" textAnchor="middle" fill="#4f46e5" fontSize="8.6" className="mono">{t('00:00 Open (110)')}</text>

        <line x1="60" y1="134" x2="660" y2="134" stroke="#059669" strokeDasharray="4 4" />
        <rect x="530" y="124" width="120" height="18" rx="4" fill="var(--rr-paper)" />
        <text x="590" y="136" textAnchor="middle" fill="#059669" fontSize="8.6" className="mono">{t('Asian Low (106)')}</text>

        <polyline points={current.points.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke={color} strokeWidth="2.8" />
        {current.points.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="4.5" fill={color} />
        ))}

        <rect x="28" y="22" width="248" height="24" rx="6" fill="color-mix(in srgb, var(--jsw-accent) 12%, transparent)" />
        <text x="152" y="38" textAnchor="middle" fill="var(--jsw-accent)" fontSize="9.6" fontWeight="700">
          {t(current.tag)}
        </text>
      </svg>

      <div className="jsw-stage-note">{t(current.note)}</div>
      <figcaption className="jsw-caption">
        {t('Always demand sweep + Midnight Open reclaim + MSS displacement before treating an opening breakout as a Judas Swing reversal.')}
      </figcaption>
    </figure>
  );
};
