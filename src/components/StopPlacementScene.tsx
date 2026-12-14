import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type SpiScenario = 'beyond-sweep' | 'retail-pool' | 'hard-invalidation';

interface SpiStage {
  tag: string;
  note: string;
  stopLabel: string;
  statusLabel: string;
  candleY: number[];
  stopY: number;
}

const SCENARIOS: Record<SpiScenario, { label: string; stages: SpiStage[] }> = {
  'beyond-sweep': {
    label: 'Beyond Sweep + Buffer',
    stages: [
      {
        tag: '1. Prior Swing Low Pool',
        note: 'Stage 1: Resting stops cluster directly beneath the old equal low (dashed line at y=148).',
        stopLabel: 'Pool: 1.0840',
        statusLabel: 'Waiting for Sweep',
        candleY: [108, 118, 126, 134, 140, 144],
        stopY: 176,
      },
      {
        tag: '2. Liquidity Sweep & Reclaim',
        note: 'Stage 2: Price wicks down to 1.0832, triggers retail pool stops, and snaps back above 1.0840.',
        stopLabel: 'Stop: 1.0829',
        statusLabel: 'MSS Confirmed',
        candleY: [108, 122, 136, 164, 132, 114],
        stopY: 176,
      },
      {
        tag: '3. Retest Into Entry FVG',
        note: 'Stage 3: Deep wick retest probes the FVG cleanly—protected stop sits below the sweep extreme + buffer.',
        stopLabel: 'Stop: 1.0829',
        statusLabel: 'Protected Hold',
        candleY: [108, 136, 164, 120, 144, 124],
        stopY: 176,
      },
      {
        tag: '4. Expansion Toward Liquidity',
        note: 'Stage 4: Because invalidation sat beyond the sweep wick rather than inside noise, price expands cleanly.',
        stopLabel: '1R Risk Locked',
        statusLabel: 'Target Reached',
        candleY: [108, 164, 120, 144, 102, 74],
        stopY: 176,
      },
    ],
  },
  'retail-pool': {
    label: 'Choked Retail Stop',
    stages: [
      {
        tag: '1. Entry Too Close to Pool',
        note: 'Stage 1: Trader buys early support and parks a tight arbitrary stop right at 1.0839 inside equal lows.',
        stopLabel: 'Stop: 1.0839',
        statusLabel: 'Exposed to Sweep',
        candleY: [118, 124, 132, 138, 142, 144],
        stopY: 150,
      },
      {
        tag: '2. Routine Wick Clips Stop',
        note: 'Stage 2: A minor 7-pip liquidity probe triggers the tight stop at 1.0839 before reversing upward.',
        stopLabel: 'Stopped (-1R)',
        statusLabel: 'Pool Swept Out',
        candleY: [118, 128, 140, 158, 136, 124],
        stopY: 150,
      },
      {
        tag: '3. Price Reclaims Without Trader',
        note: 'Stage 3: Setup thesis plays out cleanly, yet the account booked -1R because the stop sat inside liquidity.',
        stopLabel: 'Missed Move',
        statusLabel: 'Thesis Right / Stop Wrong',
        candleY: [118, 140, 158, 126, 106, 90],
        stopY: 150,
      },
      {
        tag: '4. Fix: Size to True Anchor',
        note: 'Stage 4: Anchoring beyond the sweep wick and scaling lot size down avoids premature liquidity tags.',
        stopLabel: 'Adjust Lots Down',
        statusLabel: 'Structure First',
        candleY: [118, 140, 158, 126, 98, 76],
        stopY: 150,
      },
    ],
  },
  'hard-invalidation': {
    label: 'True Invalidation Exit',
    stages: [
      {
        tag: '1. Valid Anchor + Buffer',
        note: 'Stage 1: Long setup enters after reclaim with a hard stop safely below the sweep extreme at 1.0829.',
        stopLabel: 'Stop: 1.0829',
        statusLabel: '1R Armed',
        candleY: [118, 132, 160, 128, 136, 132],
        stopY: 174,
      },
      {
        tag: '2. Sellers Push Through Low',
        note: 'Stage 2: Instead of bouncing, strong bearish bodies drive straight back down toward the sweep extreme.',
        stopLabel: 'Stop: 1.0829',
        statusLabel: 'Approaching Break',
        candleY: [118, 160, 128, 146, 162, 170],
        stopY: 174,
      },
      {
        tag: '3. Hard Stop Triggers at -1R',
        note: 'Stage 3: Price breaks below 1.0829; the hard stop exits automatically at -1R—never widened.',
        stopLabel: 'Exited (-1R)',
        statusLabel: 'Thesis Invalidated',
        candleY: [118, 128, 146, 162, 180, 188],
        stopY: 174,
      },
      {
        tag: '4. Capital Saved From Collapse',
        note: 'Stage 4: Trend continues lower; obeying the hard invalidation stop prevented a -4R runaway loss.',
        stopLabel: 'Capital Safe',
        statusLabel: 'No Widening',
        candleY: [118, 146, 162, 180, 194, 198],
        stopY: 174,
      },
    ],
  },
};

export const StopPlacementScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<SpiScenario>('beyond-sweep');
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
  const xs = [110, 195, 280, 365, 450, 535];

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
    <figure className="spi-card" data-spi-figure="scene" tabIndex={staticOnly ? undefined : 0} onKeyDown={handleKeyDown}>
      <div className="spi-card-head">
        <div className="spi-card-title">
          <span>{t('Motion Study: Protected Beyond-Sweep Stop vs. Retail Pool Bait')}</span>
        </div>
        <span className="spi-badge">{t('Play / Step / Switch Mode')}</span>
      </div>

      {!staticOnly && (
        <div className="spi-controls">
          <div className="spi-mode-tabs" role="tablist" aria-label={t('Select stop scenario')}>
            {(Object.keys(SCENARIOS) as SpiScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`spi-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="spi-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="spi-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="spi-icon-btn"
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
              className="spi-icon-btn"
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
              className="spi-icon-btn"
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
        className="spi-svg"
        role="img"
        aria-label={t('Interactive candlestick stage comparing protected invalidation stops beyond sweep wicks against tight stops inside liquidity pools')}
      >
        <rect x="10" y="10" width="700" height="200" rx="10" fill="var(--rr-paper)" stroke="var(--spi-border)" />
        <line x1="60" y1="146" x2="590" y2="146" stroke="var(--spi-amber)" strokeDasharray="4 4" />
        <text x="64" y="140" fill="var(--spi-amber)" fontSize="8.4" className="mono">{t('Equal Low Liquidity Pool')}</text>

        <line x1="60" y1={current.stopY} x2="590" y2={current.stopY} stroke="#e11d48" strokeWidth="2" strokeDasharray="5 3" />
        <text x="64" y={current.stopY - 5} fill="#e11d48" fontSize="8.6" fontWeight="700" className="mono">
          {t('Protective Stop Line')}
        </text>

        {current.candleY.map((cy, idx) => {
          const cx = xs[idx];
          const active = idx <= stageIdx + 2;
          const up = idx === 0 ? true : cy < current.candleY[idx - 1];
          const fill = !active ? 'var(--spi-border)' : up ? '#059669' : '#e11d48';
          return (
            <g key={idx}>
              <line x1={cx} y1={cy - 14} x2={cx} y2={cy + 20} stroke={fill} strokeWidth="2" />
              <rect x={cx - 13} y={cy - 5} width="26" height="16" rx="3" fill={fill} opacity={active ? 0.9 : 0.35} />
            </g>
          );
        })}

        <rect x="525" y="22" width="170" height="58" rx="6" fill="var(--spi-surface)" stroke="var(--spi-border)" />
        <text x="610" y="42" textAnchor="middle" fill="var(--spi-ink)" fontSize="9.2" fontWeight="700" className="mono">
          {t(current.stopLabel)}
        </text>
        <text x="610" y="62" textAnchor="middle" fill="var(--spi-accent)" fontSize="8.9" className="mono">
          {t(current.statusLabel)}
        </text>

        <rect x="28" y="22" width="278" height="26" rx="6" fill="color-mix(in srgb, var(--spi-accent) 12%, transparent)" />
        <text x="167" y="39" textAnchor="middle" fill="var(--spi-accent)" fontSize="9.6" fontWeight="700">
          {t(current.tag)}
        </text>
      </svg>

      <div className="spi-stage-note">{t(current.note)}</div>
      <figcaption className="spi-caption">
        {t('Synthetic invalidation exercise: place stops beyond confirmed sweep extremes plus spread buffer, and honor hard exits without widening.')}
      </figcaption>
    </figure>
  );
};
