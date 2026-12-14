import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type TmScenario = 'milestone-partial' | 'premature-be' | 'swing-trail';

interface TmStage {
  tag: string;
  note: string;
  stopState: string;
  realizedLabel: string;
  candleY: number[];
  stopY: number;
}

const SCENARIOS: Record<TmScenario, { label: string; stages: TmStage[] }> = {
  'milestone-partial': {
    label: '50% Partial + Runner',
    stages: [
      {
        tag: '1. Entry Armed With 1R Stop',
        note: 'Stage 1: Full 1.0 position opens with hard structural stop at -1R and planned +1.5R partial.',
        stopState: 'Stop: -1.0R',
        realizedLabel: '0.0R Banked',
        candleY: [164, 154, 144, 136, 130, 126],
        stopY: 184,
      },
      {
        tag: '2. Hit +1.5R Partial + BE Move',
        note: 'Stage 2: Price clears intermediate high (+1.5R); 50% scales out (+0.75R banked) and stop moves to BE.',
        stopState: 'Stop: Break-Even',
        realizedLabel: '+0.75R Locked',
        candleY: [164, 150, 134, 114, 122, 118],
        stopY: 158,
      },
      {
        tag: '3. Retest Holds Above Entry',
        note: 'Stage 3: Routine pullback tests the mid-range FVG cleanly—well above protected entry price.',
        stopState: 'Stop: Break-Even',
        realizedLabel: '+0.75R Locked',
        candleY: [164, 134, 114, 138, 126, 108],
        stopY: 158,
      },
      {
        tag: '4. Runner Hits +3.0R (+2.25R Net)',
        note: 'Stage 4: Remaining 50% reaches +3.0R liquidity pool, delivering +2.25R blended return smoothly.',
        stopState: 'Target Filled',
        realizedLabel: '+2.25R Blended',
        candleY: [164, 134, 114, 138, 92, 66],
        stopY: 158,
      },
    ],
  },
  'premature-be': {
    label: 'Premature BE Choke',
    stages: [
      {
        tag: '1. Small +0.5R Initial Bounce',
        note: 'Stage 1: Price nudges +0.5R off entry, tempting the trader to remove risk immediately.',
        stopState: 'Stop: -1.0R',
        realizedLabel: 'Unrealized +0.5R',
        candleY: [164, 152, 142, 146, 144, 140],
        stopY: 184,
      },
      {
        tag: '2. Stop Dragged Early to Entry',
        note: 'Stage 2: Trader moves stop straight to entry before any intermediate swing high breaks.',
        stopState: 'Premature BE!',
        realizedLabel: 'Choked Margin',
        candleY: [164, 152, 142, 146, 150, 148],
        stopY: 158,
      },
      {
        tag: '3. Normal Wick Tags BE (0R)',
        note: 'Stage 3: Routine FVG retest dips down to entry, stopping the entire trade out at 0R (minus fees).',
        stopState: 'Tagged at 0R',
        realizedLabel: '0.0R Scratch',
        candleY: [164, 142, 146, 160, 152, 140],
        stopY: 158,
      },
      {
        tag: '4. Rally Leaves Without Trader',
        note: 'Stage 4: Price rallies cleanly to +3.0R right after tagging the premature break-even stop.',
        stopState: 'Missed +3.0R',
        realizedLabel: 'Costly Choke',
        candleY: [164, 146, 160, 132, 98, 68],
        stopY: 158,
      },
    ],
  },
  'swing-trail': {
    label: 'Structural Swing Trail',
    stages: [
      {
        tag: '1. Initial Higher Low Forms',
        note: 'Stage 1: Price breaks first swing high with body close; initial stop remains below entry origin.',
        stopState: 'Origin -1.0R',
        realizedLabel: 'Swing 1 Locked',
        candleY: [168, 150, 132, 144, 126, 118],
        stopY: 182,
      },
      {
        tag: '2. Trail Step 1 After BOS',
        note: 'Stage 2: After a second Break of Structure prints, trail advances cleanly beneath the new higher low.',
        stopState: 'Trail +0.6R',
        realizedLabel: 'Protected Profit',
        candleY: [168, 132, 144, 112, 122, 102],
        stopY: 148,
      },
      {
        tag: '3. Trail Step 2 (+1.8R Locked)',
        note: 'Stage 3: Another expansion leg and confirmed higher low pull the trailing stop up to +1.8R.',
        stopState: 'Trail +1.8R',
        realizedLabel: '+1.8R Floor',
        candleY: [168, 112, 122, 90, 104, 82],
        stopY: 118,
      },
      {
        tag: '4. Trend Exhaustion Exit (+2.6R)',
        note: 'Stage 4: Reversal eventually breaks the trailed swing low, banking +2.6R without guessing the exact top.',
        stopState: 'Trailed Out',
        realizedLabel: '+2.6R Net',
        candleY: [168, 90, 104, 82, 74, 124],
        stopY: 118,
      },
    ],
  },
};

export const TradeManagementScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<TmScenario>('milestone-partial');
  const [stageIdx, setStageIdx] = useState(0);
  const [playing, setPlaying] = useState(!staticOnly);

  useEffect(() => {
    if (staticOnly || !playing) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setStageIdx((prev) => (prev + 1) % 4);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [playing, staticOnly, scenario]);

  const current = SCENARIOS[scenario].stages[stageIdx];
  const xs = [180, 248, 316, 384, 452, 515];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (staticOnly) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPlaying(false);
      setStageIdx((i) => (i + 1) % 4);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPlaying(false);
      setStageIdx((i) => (i + 3) % 4);
    } else if (e.key === ' ' && e.target === e.currentTarget) {
      e.preventDefault();
      setPlaying((p) => !p);
    }
  };

  return (
    <figure className="tm-card" data-tm-figure="scene" tabIndex={staticOnly ? undefined : 0} onKeyDown={handleKeyDown}>
      <div className="tm-card-head">
        <div className="tm-card-title">
          <span>{t('Motion Study: Milestone Partials vs. Premature Break-Even & Swing Trail')}</span>
        </div>
        <span className="tm-badge">{t('Play / Step / Switch Mode')}</span>
      </div>

      {!staticOnly && (
        <div className="tm-controls">
          <div className="tm-mode-tabs" role="tablist" aria-label={t('Select management scenario')}>
            {(Object.keys(SCENARIOS) as TmScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`tm-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="tm-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="tm-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="tm-icon-btn"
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
              className="tm-icon-btn"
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
              className="tm-icon-btn"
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
        viewBox="0 0 720 220"
        style={{ direction: 'ltr' }}
        className="tm-svg"
        role="img"
        aria-label={t('Interactive management stage showing milestone partial scaling, premature break-even choke, and structural swing trailing')}
      >
        <rect x="10" y="10" width="700" height="200" rx="10" fill="var(--rr-paper)" stroke="var(--tm-border)" />
        <line x1="24" y1="158" x2="696" y2="158" stroke="var(--tm-cyan)" strokeDasharray="4 4" />
        <text x="692" y="152" textAnchor="end" fill="var(--tm-cyan)" fontSize="8.4" className="mono">{t('Entry Price (0R)')}</text>

        <line x1="24" y1={current.stopY} x2="696" y2={current.stopY} stroke="#e11d48" strokeWidth="2" strokeDasharray="5 3" />
        <text x="26" y={current.stopY - 5} textAnchor="start" fill="#e11d48" fontSize="8.6" fontWeight="700" className="mono">
          {t('Active Stop Level')}
        </text>

        {current.candleY.map((cy, idx) => {
          const cx = xs[idx];
          const active = idx <= stageIdx + 2;
          const up = idx === 0 ? true : cy < current.candleY[idx - 1];
          const fill = !active ? 'var(--tm-border)' : up ? '#059669' : '#e11d48';
          return (
            <g key={idx}>
              <line x1={cx} y1={cy - 14} x2={cx} y2={cy + 20} stroke={fill} strokeWidth="2" />
              <rect x={cx - 13} y={cy - 5} width="26" height="16" rx="3" fill={fill} opacity={active ? 0.9 : 0.35} />
            </g>
          );
        })}

        <rect x="538" y="20" width="158" height="54" rx="6" fill="var(--tm-surface)" stroke="var(--tm-border)" />
        <text x="617" y="40" textAnchor="middle" fill="var(--tm-ink)" fontSize="9.2" fontWeight="700" className="mono">
          {t(current.stopState)}
        </text>
        <text x="617" y="59" textAnchor="middle" fill="var(--tm-accent)" fontSize="9" className="mono">
          {t(current.realizedLabel)}
        </text>

        <rect x="28" y="22" width="278" height="26" rx="6" fill="color-mix(in srgb, var(--tm-accent) 12%, transparent)" />
        <text x="167" y="39" textAnchor="middle" fill="var(--tm-accent)" fontSize="9.6" fontWeight="700">
          {t(current.tag)}
        </text>
      </svg>

      <div className="tm-stage-note">{t(current.note)}</div>
      <figcaption className="tm-caption">
        {t('Synthetic management walkthrough: wait for structural confirmation before moving to break-even, and size partial splits around true expectancy.')}
      </figcaption>
    </figure>
  );
};
