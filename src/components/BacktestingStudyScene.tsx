import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type BtScenario = 'partial-15r' | 'missed-10225' | 'partial-be-05r';

interface BtStage {
  tag: string;
  note: string;
  badge: string;
  prices: number[];
}

const SCENARIOS: Record<BtScenario, { label: string; stages: BtStage[] }> = {
  'partial-15r': {
    label: '50/50 Partial Exit (+1.5R)',
    stages: [
      {
        tag: '1. Plan Declared (102 / 98 / 110)',
        note: 'Stage 1: Entry 102, stop 98 (1R = 4 pts), first scale 106 (50%), final target 110 (50%) declared before bars reveal.',
        badge: '1R = 4 pts',
        prices: [104, 103.5, 103, 103, 103],
      },
      {
        tag: '2. Limit Filled at 102',
        note: 'Stage 2: Price dips cleanly through 102, triggering the resting limit order with 4-point initial invalidation.',
        badge: 'Filled @102',
        prices: [104, 102, 103, 103, 103],
      },
      {
        tag: '3. Half Exited at 106 (+1RLeg)',
        note: 'Stage 3: Half position closes at 106 (+4 pts on half = +0.5R banked); second half rides toward 110.',
        badge: '50% @106',
        prices: [104, 102, 106, 107.5, 107.5],
      },
      {
        tag: '4. Final Half @110 = +1.5R Gross',
        note: 'Stage 4: Remaining half reaches 110 (+8 pts on half = +1.0R); combined weighted reward equals +1.5R before costs.',
        badge: '+1.5R Weighted',
        prices: [104, 102, 106, 108.5, 110],
      },
    ],
  },
  'missed-10225': {
    label: 'Missed 102.25 Limit (No Fill)',
    stages: [
      {
        tag: '1. Resting 102 Limit Placed',
        note: 'Stage 1: Plan specifies exact 102.00 limit fill; chasing at market is forbidden.',
        badge: 'Limit 102',
        prices: [104, 103.5, 103.5, 103.5, 103.5],
      },
      {
        tag: '2. Low Prints 102.25 (Miss)',
        note: 'Stage 2: Price stalls at 102.25—quarter point shy of trigger—and reverses sharply upward.',
        badge: 'Low 102.25',
        prices: [104, 102.25, 104.5, 104.5, 104.5],
      },
      {
        tag: '3. Price Reaches 110 Without Fill',
        note: 'Stage 3: Even though 110 is hit later, execution fields remain blank in the audit row.',
        badge: 'No Fill Row',
        prices: [104, 102.25, 106, 108.5, 110],
      },
      {
        tag: '4. Realized Result = 0.0R',
        note: 'Stage 4: Keeping missed fills at 0.0R prevents inflating sample averages with phantom winners.',
        badge: '0.0R Logged',
        prices: [104, 102.25, 106, 108.5, 110],
      },
    ],
  },
  'partial-be-05r': {
    label: 'Partial + Remainder BE (+0.5R)',
    stages: [
      {
        tag: '1. Entry 102 / Stop 98',
        note: 'Stage 1: Same 102 entry and 98 stop; half scales at 106, moving remaining stop to 102 entry.',
        badge: 'Filled @102',
        prices: [104, 102, 103, 103, 103],
      },
      {
        tag: '2. Half Booked at 106 (+4 pts)',
        note: 'Stage 2: First 50% exits at 106, locking +0.5R across the total initial position size.',
        badge: '+0.5R Locked',
        prices: [104, 102, 106, 106, 106],
      },
      {
        tag: '3. Pullback Stops Remainder @102',
        note: 'Stage 3: Price pulls back to 102 before reaching 110, closing the second half at 0 points.',
        badge: 'Half @102',
        prices: [104, 102, 106, 104, 102],
      },
      {
        tag: '4. Total Position Net = +0.5R',
        note: 'Stage 4: Weighted payoff is 0.5×4 + 0.5×0 = 2 points (+0.5R), NOT 0.0R breakeven.',
        badge: '+0.5R Net',
        prices: [104, 102, 106, 104, 102],
      },
    ],
  },
};

export const BacktestingStudyScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [scenario, setScenario] = useState<BtScenario>('partial-15r');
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
  const mapY = (p: number) => 190 - ((Math.max(97, Math.min(111, p)) - 97) / 14) * 140;
  const points = current.prices.map((v, i) => `${xs[i]},${mapY(v).toFixed(1)}`).join(' ');
  const strokeColor = scenario === 'missed-10225' ? '#d97706' : scenario === 'partial-be-05r' ? '#0891b2' : '#059669';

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
    <figure className="bt-card" data-bt-figure="scene" tabIndex={staticOnly ? undefined : 0} onKeyDown={handleKeyDown}>
      <div className="bt-card-head">
        <div className="bt-card-title">
          <span>{t('Motion Study: Worked 102 Long, Missed 102.25 Limit & Partial Management')}</span>
        </div>
        <span className="bt-badge">{t('Play / Step / Switch Mode')}</span>
      </div>

      {!staticOnly && (
        <div className="bt-controls">
          <div className="bt-mode-tabs" role="tablist" aria-label={t('Select backtest scenario')}>
            {(Object.keys(SCENARIOS) as BtScenario[]).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={scenario === k}
                className={`bt-btn ${scenario === k ? 'is-active' : ''}`}
                onClick={() => {
                  setScenario(k);
                  setStageIdx(0);
                }}
              >
                {t(SCENARIOS[k].label)}
              </button>
            ))}
          </div>
          <div className="bt-playback" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="bt-icon-btn"
              aria-label={playing ? t('Pause animation') : t('Play animation')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="bt-icon-btn"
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
              className="bt-icon-btn"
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
              className="bt-icon-btn"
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
        className="bt-svg"
        role="img"
        aria-label={t('Interactive step-through of worked 102/98/110 trade, 102.25 missed fill, and 106/102 partial exit management')}
      >
        <rect x="10" y="10" width="700" height="200" rx="10" fill="var(--rr-paper)" stroke="var(--bt-border)" />
        <line x1="48" y1={mapY(110)} x2="665" y2={mapY(110)} stroke="#05966955" strokeDasharray="4 4" />
        <text x="52" y={mapY(110) - 5} fill="#059669" fontSize="8.4" className="mono">110 (+2R)</text>
        <line x1="48" y1={mapY(106)} x2="665" y2={mapY(106)} stroke="#0891b255" strokeDasharray="3 4" />
        <text x="52" y={mapY(106) - 5} fill="#0891b2" fontSize="8.4" className="mono">106 (+1R)</text>
        <line x1="48" y1={mapY(102)} x2="665" y2={mapY(102)} stroke="var(--bt-border)" strokeDasharray="4 4" />
        <text x="52" y={mapY(102) - 5} fill="var(--bt-muted)" fontSize="8.4" className="mono">102 Entry</text>
        <line x1="48" y1={mapY(98)} x2="665" y2={mapY(98)} stroke="#e11d4855" strokeDasharray="4 4" />
        <text x="52" y={mapY(98) - 5} fill="#e11d48" fontSize="8.4" className="mono">98 Stop</text>

        <polyline points={points} fill="none" stroke={strokeColor} strokeWidth="3" strokeLinejoin="round" />
        {current.prices.map((val, idx) => (
          <circle key={idx} cx={xs[idx]} cy={mapY(val)} r="4.5" fill={strokeColor} />
        ))}
        <rect x="28" y="18" width="268" height="24" rx="6" fill="color-mix(in srgb, var(--bt-accent) 12%, transparent)" />
        <text x="162" y="34" textAnchor="middle" fill="var(--bt-accent)" fontSize="9.2" fontWeight="700">
          {t(current.tag)}
        </text>
        <rect x="525" y="18" width="168" height="24" rx="6" fill="var(--bt-surface)" stroke="var(--bt-border)" />
        <text x="609" y="34" textAnchor="middle" fill={strokeColor} fontSize="9" fontWeight="700" className="mono">
          {t(current.badge)}
        </text>
      </svg>

      <div className="bt-stage-note">{t(current.note)}</div>
      <figcaption className="bt-caption">
        {t('Synthetic backtest simulation: exact fill rules, slippage, and partial weights determine real sample arithmetic.')}
      </figcaption>
    </figure>
  );
};
