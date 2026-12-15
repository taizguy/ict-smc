import React, { useEffect, useId, useState } from 'react';
import { Activity, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type NewsBranch = 'two-stage' | 'hrlr-route' | 'slippage';

interface NewsBar {
  o: number;
  h: number;
  l: number;
  c: number;
  highlight?: boolean;
}

const BRANCHES: Record<
  NewsBranch,
  {
    label: string;
    badge: string;
    headline: string;
    subline: string;
    cardATitle: string;
    cardALine1: string;
    cardALine2: string;
    cardBTitle: string;
    cardBLine1: string;
    cardBLine2: string;
    candles: NewsBar[];
  }
> = {
  'two-stage': {
    label: 'Two-Stage Event Reversal',
    badge: 'FOMC 14:00 → 14:30',
    headline: 'LAB LOG · STATEMENT SPIKE VS. PRESSER REVERSAL',
    subline: 'STAGE 1 DISPLACEMENT ≠ STAGE 2 CONTINUATION · FREEZE EACH TIMESTAMP',
    cardATitle: 'STAGE 1 (STATEMENT)',
    cardALine1: 'Initial spike clears buy-stops.',
    cardALine2: 'Wide FVG may never retrace.',
    cardBTitle: 'STAGE 2 (PRESSER)',
    cardBLine1: 'Remarks shift expectations.',
    cardBLine2: 'Second leg reverses Stage 1.',
    candles: [
      { o: 186, h: 174, l: 194, c: 178 },
      { o: 178, h: 168, l: 186, c: 174 },
      { o: 174, h: 86, l: 178, c: 96, highlight: true },
      { o: 96, h: 84, l: 132, c: 124 },
      { o: 124, h: 118, l: 188, c: 180, highlight: true },
      { o: 180, h: 174, l: 224, c: 216 },
    ],
  },
  'hrlr-route': {
    label: 'HRLR Route Obstacles',
    badge: '108 → 120 Path',
    headline: 'LAB LOG · HIGH RESISTANCE LIQUIDITY RUN',
    subline: 'OPPOSING LEVELS AT 110, 113 & 116 CREATE OVERLAPPING SWINGS',
    cardATitle: 'INTERVENING ARRAYS',
    cardALine1: '108→114→109→117 overlap.',
    cardALine2: 'Nearer objective ≠ full target.',
    cardBTitle: 'ROUTE MAPPING',
    cardBLine1: 'List obstacles in price order.',
    cardBLine2: 'Label HRLR after path forms.',
    candles: [
      { o: 214, h: 186, l: 220, c: 190 },
      { o: 190, h: 152, l: 196, c: 158, highlight: true },
      { o: 158, h: 150, l: 204, c: 198 },
      { o: 198, h: 134, l: 202, c: 140, highlight: true },
      { o: 140, h: 132, l: 174, c: 168 },
      { o: 168, h: 112, l: 172, c: 118 },
    ],
  },
  slippage: {
    label: 'Slippage & Spread Shock',
    badge: '1.25R Realised',
    headline: 'LAB LOG · PLANNED -1R VS. REALISED -1.25R',
    subline: 'ENTRY 100 · PLANNED STOP 98 · FAST-MARKET FILL 97.5 = 2.5 PTS LOSS',
    cardATitle: 'PLANNED STOP (98.0)',
    cardALine1: '2.0 pts planned risk.',
    cardALine2: 'OHLC cannot prove fill order.',
    cardBTitle: 'REALISED FILL (97.5)',
    cardBLine1: '2.5 pts loss = -1.25R pre-fee.',
    cardBLine2: 'NQ $20/pt vs. MNQ $2/pt.',
    candles: [
      { o: 176, h: 158, l: 182, c: 164 },
      { o: 164, h: 146, l: 170, c: 152 },
      { o: 152, h: 122, l: 226, c: 214, highlight: true },
      { o: 214, h: 198, l: 234, c: 206 },
      { o: 206, h: 182, l: 216, c: 188 },
      { o: 188, h: 168, l: 198, c: 174 },
    ],
  },
};

const KEYS: NewsBranch[] = ['two-stage', 'hrlr-route', 'slippage'];

export const NewsVolatilityScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [branch, setBranch] = useState<NewsBranch>('two-stage');
  const [step, setStep] = useState(staticOnly ? 5 : 2);
  const [playing, setPlaying] = useState(false);

  const active = BRANCHES[branch];
  const visibleCount = staticOnly ? active.candles.length : Math.min(active.candles.length, step + 1);

  useEffect(() => {
    if (staticOnly) { setPlaying(false); setStep(5); }
  }, [staticOnly]);

  useEffect(() => {
    if (!playing || staticOnly) return;
    const timer = window.setInterval(() => {
      setStep((prev) => {
        if (prev >= active.candles.length - 1) { setPlaying(false); return prev; }
        return prev + 1;
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, [playing, staticOnly, active.candles.length]);

  return (
    <div className="nvn-scene-shell" data-nvn-figure="scene">
      <div className="nvn-scene-header">
        <span className="nvn-scene-title">
          <Activity size={16} aria-hidden="true" />
          {t('Archival News Volatility & HRLR Stage')}
        </span>
        <div className="nvn-branch-tabs" role="tablist">
          {KEYS.map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={branch === key}
              className={`nvn-branch-btn ${branch === key ? 'is-active' : ''}`}
              onClick={() => { setBranch(key); setPlaying(false); setStep(staticOnly ? 5 : 2); }}
            >
              {t(BRANCHES[key].label)}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 640 295" className="nvn-svg-stage" role="img" aria-label={t(active.label)}>
        <defs>
          <pattern id={`paper-${uid}`} width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E7E5E4" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="640" height="295" rx="12" fill="#F5F2EB" stroke="#D6D3CD" />
        <rect x="0" y="0" width="640" height="295" rx="12" fill={`url(#paper-${uid})`} />

        <text x="20" y="28" fill="#C2410C" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">{active.headline}</text>
        <text x="20" y="45" fill="#57534E" fontSize="9.5" fontFamily="var(--font-sans)">{active.subline}</text>
        <rect x="468" y="16" width="152" height="24" rx="12" fill="#FFF7ED" stroke="#C2410C" />
        <text x="544" y="32" textAnchor="middle" fill="#9A3412" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">{active.badge}</text>

        {active.candles.slice(0, visibleCount).map((c, i) => {
          const x = 62 + i * 50;
          const top = Math.min(c.o, c.c);
          const h = Math.max(6, Math.abs(c.c - c.o));
          const col = c.highlight ? '#EA580C' : '#64748B';
          return (
            <g key={i}>
              <line x1={x} y1={c.h} x2={x} y2={c.l} stroke={col} strokeWidth="1.8" />
              <rect x={x - 9} y={top} width="18" height={h} rx="2" fill={col} />
              <text x={x} y="256" textAnchor="middle" fill="#78716C" fontSize="9.5" fontFamily="var(--font-mono)">{`T${i + 1}`}</text>
            </g>
          );
        })}

        <rect x="376" y="114" width="244" height="68" rx="8" fill="#FFFFFF" stroke="#D6D3CD" />
        <text x="390" y="135" fill="#78716C" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">{active.cardATitle}</text>
        <text x="390" y="153" fill="#1C1917" fontSize="10.5" fontFamily="var(--font-sans)">{active.cardALine1}</text>
        <text x="390" y="169" fill="#57534E" fontSize="10" fontFamily="var(--font-sans)">{active.cardALine2}</text>

        <rect x="376" y="196" width="244" height="68" rx="8" fill="#FFF7ED" stroke="#EA580C" />
        <text x="390" y="217" fill="#C2410C" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">{active.cardBTitle}</text>
        <text x="390" y="235" fill="#1C1917" fontSize="10.5" fontFamily="var(--font-sans)">{active.cardBLine1}</text>
        <text x="390" y="251" fill="#57534E" fontSize="10" fontFamily="var(--font-sans)">{active.cardBLine2}</text>
      </svg>

      {!staticOnly && (
        <div className="nvn-scene-controls">
          <button type="button" className="nvn-ctrl-btn" onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            <span>{playing ? t('Pause') : t('Play')}</span>
          </button>
          <button type="button" className="nvn-ctrl-btn" onClick={() => { setPlaying(false); setStep((s) => Math.max(0, s - 1)); }}>
            <SkipBack size={14} aria-hidden="true" />
            <span>{t('Step Back')}</span>
          </button>
          <button type="button" className="nvn-ctrl-btn" onClick={() => { setPlaying(false); setStep((s) => Math.min(active.candles.length - 1, s + 1)); }}>
            <SkipForward size={14} aria-hidden="true" />
            <span>{t('Step Forward')}</span>
          </button>
          <button type="button" className="nvn-ctrl-btn" onClick={() => { setPlaying(false); setStep(0); }}>
            <RotateCcw size={14} aria-hidden="true" />
            <span>{t('Reset')}</span>
          </button>
          <span className="nvn-step-counter">{`${visibleCount} / ${active.candles.length}`}</span>
        </div>
      )}
    </div>
  );
};
