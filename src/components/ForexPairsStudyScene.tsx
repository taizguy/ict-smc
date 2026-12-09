import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type FxScenario = 'london-judas' | 'eurgbp-filter' | 'rollover-spread';

interface FxStage {
  tag: string;
  note: string;
  badge: string;
  prices: number[];
}

const SCENARIOS: Record<FxScenario, { label: string; stages: FxStage[] }> = {
  'london-judas': {
    label: 'DXY Anchor -> London Judas',
    stages: [
      {
        tag: '1. Asian Range (1.0810–1.0835)',
        note: 'Stage 1: EUR/USD consolidates overnight inside 1.0810–1.0835 while DXY nears a 4H Fair Value Gap.',
        badge: 'Asian 1.0810–35',
        prices: [1.0824, 1.0831, 1.0816, 1.0826, 1.0822],
      },
      {
        tag: '2. 03:10 London Sweep (1.0804)',
        note: 'Stage 2: London spikes below 1.0810 Asian Low to 1.0804 just as DXY taps resistance, then shifts upward.',
        badge: 'Sweep 1.0804',
        prices: [1.0824, 1.0804, 1.0832, 1.0832, 1.0832],
      },
      {
        tag: '3. Bullish FVG Pullback (1.0820)',
        note: 'Stage 3: Price retraces into 1.0820 FVG (12-pip stop below 1.0808) sized cleanly at 0.38 lots.',
        badge: 'Entry 1.0820',
        prices: [1.0824, 1.0804, 1.0832, 1.0820, 1.0820],
      },
      {
        tag: '4. NY Overlap Delivery (1.0862)',
        note: 'Stage 4: London-NY overlap continues toward prior daily high 1.0862 (+42 pips).',
        badge: '+42 pips @1.0862',
        prices: [1.0824, 1.0804, 1.0832, 1.0820, 1.0862],
      },
    ],
  },
  'eurgbp-filter': {
    label: 'EUR/GBP Pair Selection',
    stages: [
      {
        tag: '1. DXY Turns Bearish at 07:30',
        note: 'Stage 1: DXY sweeps a daily high and shifts down—signaling potential upside on EU or GU.',
        badge: 'DXY Weakens',
        prices: [1.0820, 1.0825, 1.0828, 1.0828, 1.0828],
      },
      {
        tag: '2. Check EUR/GBP Cross',
        note: 'Stage 2: EUR/GBP breaks lower strongly—showing Pound outperforming Euro across cross flows.',
        badge: 'EUR/GBP Falling',
        prices: [1.0820, 1.0825, 1.0830, 1.0831, 1.0831],
      },
      {
        tag: '3. Avoid Weak EUR/USD Lag',
        note: 'Stage 3: EUR/USD grinds sideways in a tight 15-pip coil while GBP/USD breaks cleanly higher.',
        badge: 'EU Sluggish',
        prices: [1.0820, 1.0825, 1.0830, 1.0827, 1.0832],
      },
      {
        tag: '4. Focus Single Best Pair',
        note: 'Stage 4: Filtering via EUR/GBP avoids splitting risk across two correlated pairs and focuses on the leader.',
        badge: '1 Clean Risk',
        prices: [1.0820, 1.0825, 1.0830, 1.0827, 1.0836],
      },
    ],
  },
  'rollover-spread': {
    label: '17:00 NY Rollover Trap',
    stages: [
      {
        tag: '1. Tight 6-Pip Stop Left Open',
        note: 'Stage 1: Midday position sits at 1.0830 with a tight stop just below 1.0824 entering 16:55 NY.',
        badge: 'Pre-17:00 NY',
        prices: [1.0822, 1.0836, 1.0832, 1.0830, 1.0830],
      },
      {
        tag: '2. 17:00 Spread Widens 5x',
        note: 'Stage 2: At 17:00 NY bank rollover, mid-price barely moves while bid-ask spread widens from 0.4 to 4.5 pips.',
        badge: 'Spread 4.5p',
        prices: [1.0822, 1.0836, 1.0832, 1.0823, 1.0828],
      },
      {
        tag: '3. Stop Triggered by Ask/Bid',
        note: 'Stage 3: Widened spread clips the 1.0824 stop even though normal session price never broke the swing.',
        badge: 'Rollover Stop',
        prices: [1.0822, 1.0836, 1.0832, 1.0823, 1.0834],
      },
      {
        tag: '4. Flatten Before 17:00 Settlement',
        note: 'Stage 4: Closing or widening intraday stops ahead of 17:00 NY avoids artificial rollover stop-outs.',
        badge: 'Rollover Safe',
        prices: [1.0822, 1.0836, 1.0832, 1.0830, 1.0838],
      },
    ],
  },
};

export const ForexPairsStudyScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<FxScenario>('london-judas');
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
  const xs = [75, 215, 355, 495, 635];
  const mapY = (p: number) => 195 - ((Math.max(1.08, Math.min(1.087, p)) - 1.08) / 0.007) * 140;
  const points = current.prices.map((v, i) => `${xs[i]},${mapY(v).toFixed(1)}`).join(' ');
  const strokeColor = scenario === 'rollover-spread' ? '#e11d48' : scenario === 'eurgbp-filter' ? '#4f46e5' : '#0f766e';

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
    <figure className="fx-card" data-fx-figure="scene" tabIndex={staticOnly ? undefined : 0} onKeyDown={handleKeyDown}>
      <div className="fx-card-head">
        <div className="fx-card-title">
          <span>{t('Motion Study: Synthetic EUR/USD Session & Rollover Dynamics')}</span>
        </div>
        <span className="fx-badge">{t('Play / Step / Switch Mode')}</span>
      </div>

      {!staticOnly && (
        <div className="fx-controls">
          <div className="fx-mode-tabs" role="tablist" aria-label={t('Select forex study scenario')}>
            {(Object.keys(SCENARIOS) as FxScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`fx-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="fx-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="fx-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="fx-icon-btn"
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
              className="fx-icon-btn"
              aria-label={t('Next stage')}
              onClick={() => {
                setPlaying(false);
                setStageIdx((i) => (i + 1) % 4);
              }}
            >
              <SkipForward size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="fx-icon-btn"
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
        className="fx-svg"
        role="img"
        aria-label={t('Interactive step-through of synthetic EUR/USD London Judas sweep, EUR/GBP selection, and 17:00 NY rollover spread')}
      >
        <rect x="10" y="10" width="700" height="200" rx="10" fill="var(--rr-paper)" stroke="var(--fx-border)" />
        <line x1="48" y1={mapY(1.0862)} x2="665" y2={mapY(1.0862)} stroke="#05966955" strokeDasharray="4 4" />
        <text x="52" y={mapY(1.0862) - 5} fill="#059669" fontSize="8.4" className="mono">{t('PDH 1.0862')}</text>
        <line x1="48" y1={mapY(1.0810)} x2="665" y2={mapY(1.0810)} stroke="#d9770666" strokeDasharray="4 4" />
        <text x="52" y={mapY(1.0810) - 5} fill="#d97706" fontSize="8.4" className="mono">{t('Asian Low 1.0810')}</text>

        <polyline points={points} fill="none" stroke={strokeColor} strokeWidth="3" strokeLinejoin="round" />
        {current.prices.map((val, idx) => (
          <circle key={idx} cx={xs[idx]} cy={mapY(val)} r="4.5" fill={strokeColor} />
        ))}
        <rect x="28" y="18" width="268" height="24" rx="6" fill="color-mix(in srgb, var(--fx-accent) 12%, transparent)" />
        <text x="162" y="34" textAnchor="middle" fill="var(--fx-accent)" fontSize="9.2" fontWeight="700">
          {t(current.tag)}
        </text>
        <rect x="525" y="18" width="168" height="24" rx="6" fill="var(--fx-surface)" stroke="var(--fx-border)" />
        <text x="609" y="34" textAnchor="middle" fill={strokeColor} fontSize="9" fontWeight="700" className="mono">
          {t(current.badge)}
        </text>
      </svg>

      <div className="fx-stage-note">{t(current.note)}</div>
      <figcaption className="fx-caption">
        {t('Synthetic EUR/USD quotes (1.0804–1.0862): illustrating London sweep mechanics, EUR/GBP filtering, and 17:00 rollover spread risk.')}
      </figcaption>
    </figure>
  );
};
