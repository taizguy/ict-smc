import React, { useEffect, useId, useState } from 'react';
import { Layers, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type ComparisonScenario = 'ob-fvg-nest' | 'breaker-flip' | 'ifvg-reversal';

interface PacBar {
  x: number;
  o: number;
  h: number;
  l: number;
  c: number;
  bull: boolean;
  tag?: string;
}

const SCENARIOS: Record<
  ComparisonScenario,
  {
    badge: string;
    zoneA: { y: number; h: number; label: string; color: string; fill: string };
    zoneB: { y: number; h: number; label: string; color: string; fill: string };
    steps: Array<{ title: string; desc: string; flipped?: boolean; bars: PacBar[] }>;
  }
> = {
  'ob-fvg-nest': {
    badge: 'Continuation Nest',
    zoneA: {
      y: 142,
      h: 36,
      label: 'Bullish OB (100–102)',
      color: 'var(--pac-emerald)',
      fill: 'var(--pac-emerald-bg)',
    },
    zoneB: {
      y: 106,
      h: 36,
      label: 'Nested FVG (102–104)',
      color: 'var(--pac-indigo)',
      fill: 'var(--pac-indigo-bg)',
    },
    steps: [
      {
        title: '1 / 4 · Down-Close OB Origin',
        desc: 'Final down-close candle anchors the Bullish Order Block at 100–102.',
        bars: [{ x: 96, o: 146, h: 140, l: 184, c: 176, bull: false, tag: 'OB' }],
      },
      {
        title: '2 / 4 · Displacement Prints Nested FVG',
        desc: 'Rapid buying leaves a Bullish FVG (102–104) stacked directly above the OB.',
        bars: [
          { x: 96, o: 146, h: 140, l: 184, c: 176, bull: false, tag: 'OB' },
          { x: 182, o: 176, h: 94, l: 180, c: 102, bull: true, tag: 'Impulse' },
          { x: 268, o: 102, h: 64, l: 108, c: 72, bull: true, tag: 'FVG' },
        ],
      },
      {
        title: '3 / 4 · Pullback Into OB + FVG Nest',
        desc: 'Retracement taps the shared 102 boundary where FVG CE meets OB opening.',
        bars: [
          { x: 96, o: 146, h: 140, l: 184, c: 176, bull: false, tag: 'OB' },
          { x: 182, o: 176, h: 94, l: 180, c: 102, bull: true, tag: 'Impulse' },
          { x: 268, o: 102, h: 64, l: 108, c: 72, bull: true, tag: 'FVG' },
          { x: 356, o: 72, h: 68, l: 148, c: 138, bull: false, tag: 'Retest' },
        ],
      },
      {
        title: '4 / 4 · Continuation Expansion',
        desc: 'Buy-side flow resumes from the nested PD array toward opposing liquidity.',
        bars: [
          { x: 96, o: 146, h: 140, l: 184, c: 176, bull: false, tag: 'OB' },
          { x: 182, o: 176, h: 94, l: 180, c: 102, bull: true, tag: 'Impulse' },
          { x: 268, o: 102, h: 64, l: 108, c: 72, bull: true, tag: 'FVG' },
          { x: 356, o: 72, h: 68, l: 148, c: 138, bull: false, tag: 'Retest' },
          { x: 444, o: 138, h: 48, l: 142, c: 56, bull: true, tag: 'Expand' },
        ],
      },
    ],
  },
  'breaker-flip': {
    badge: 'Post-Sweep Flip',
    zoneA: {
      y: 122,
      h: 42,
      label: 'Breaker Zone (104–106)',
      color: 'var(--pac-amber)',
      fill: 'var(--pac-amber-bg)',
    },
    zoneB: {
      y: 104,
      h: 34,
      label: 'Unicorn FVG Overlap',
      color: 'var(--pac-indigo)',
      fill: 'var(--pac-indigo-bg)',
    },
    steps: [
      {
        title: '1 / 4 · Prior Low Sweep',
        desc: 'Price sweeps sell-side liquidity beneath the prior swing low.',
        flipped: false,
        bars: [
          { x: 96, o: 146, h: 118, l: 164, c: 126, bull: true, tag: 'OB' },
          { x: 182, o: 126, h: 122, l: 196, c: 186, bull: false, tag: 'Sweep' },
        ],
      },
      {
        title: '2 / 4 · Displacement Breaks Failed OB',
        desc: 'Aggressive buying closes above the failed bearish OB, converting it into a Bullish Breaker.',
        flipped: true,
        bars: [
          { x: 96, o: 146, h: 118, l: 164, c: 126, bull: true, tag: 'OB' },
          { x: 182, o: 126, h: 122, l: 196, c: 186, bull: false, tag: 'Sweep' },
          { x: 268, o: 186, h: 72, l: 190, c: 80, bull: true, tag: 'MSS' },
        ],
      },
      {
        title: '3 / 4 · Unicorn Breaker + FVG Retest',
        desc: 'Price pulls back into the overlapping Breaker + FVG Unicorn intersection.',
        flipped: true,
        bars: [
          { x: 96, o: 146, h: 118, l: 164, c: 126, bull: true, tag: 'OB' },
          { x: 182, o: 126, h: 122, l: 196, c: 186, bull: false, tag: 'Sweep' },
          { x: 268, o: 186, h: 72, l: 190, c: 80, bull: true, tag: 'MSS' },
          { x: 356, o: 80, h: 76, l: 138, c: 128, bull: false, tag: 'Unicorn' },
        ],
      },
      {
        title: '4 / 4 · Bullish Expansion',
        desc: 'Flipped Breaker + FVG holds as support and drives price higher.',
        flipped: true,
        bars: [
          { x: 96, o: 146, h: 118, l: 164, c: 126, bull: true, tag: 'OB' },
          { x: 182, o: 126, h: 122, l: 196, c: 186, bull: false, tag: 'Sweep' },
          { x: 268, o: 186, h: 72, l: 190, c: 80, bull: true, tag: 'MSS' },
          { x: 356, o: 80, h: 76, l: 138, c: 128, bull: false, tag: 'Unicorn' },
          { x: 444, o: 128, h: 48, l: 134, c: 56, bull: true, tag: 'Expand' },
        ],
      },
    ],
  },
  'ifvg-reversal': {
    badge: 'Gap Role Reversal',
    zoneA: {
      y: 102,
      h: 44,
      label: 'Bearish FVG → Bullish IFVG',
      color: 'var(--pac-cyan)',
      fill: 'var(--pac-cyan-bg)',
    },
    zoneB: {
      y: 124,
      h: 22,
      label: '50% CE Midpoint',
      color: 'var(--pac-indigo)',
      fill: 'var(--pac-indigo-bg)',
    },
    steps: [
      {
        title: '1 / 4 · Original Bearish FVG',
        desc: 'Three bearish candles print an active Bearish FVG.',
        flipped: false,
        bars: [
          { x: 96, o: 68, h: 58, l: 102, c: 96, bull: false, tag: 'C1' },
          { x: 182, o: 96, h: 88, l: 162, c: 152, bull: false, tag: 'C2' },
          { x: 268, o: 152, h: 146, l: 188, c: 178, bull: false, tag: 'C3' },
        ],
      },
      {
        title: '2 / 4 · CISD Body Close Through FVG',
        desc: 'A strong bullish candle closes cleanly above the Bearish FVG, flipping it to a Bullish IFVG.',
        flipped: true,
        bars: [
          { x: 96, o: 68, h: 58, l: 102, c: 96, bull: false, tag: 'C1' },
          { x: 182, o: 96, h: 88, l: 162, c: 152, bull: false, tag: 'C2' },
          { x: 268, o: 152, h: 146, l: 188, c: 178, bull: false, tag: 'C3' },
          { x: 356, o: 174, h: 74, l: 180, c: 82, bull: true, tag: 'CISD' },
        ],
      },
      {
        title: '3 / 4 · Topside IFVG Retest',
        desc: 'Price pulls back into the inverted cyan IFVG band from above.',
        flipped: true,
        bars: [
          { x: 96, o: 68, h: 58, l: 102, c: 96, bull: false, tag: 'C1' },
          { x: 182, o: 96, h: 88, l: 162, c: 152, bull: false, tag: 'C2' },
          { x: 268, o: 152, h: 146, l: 188, c: 178, bull: false, tag: 'C3' },
          { x: 356, o: 174, h: 74, l: 180, c: 82, bull: true, tag: 'CISD' },
          { x: 444, o: 82, h: 78, l: 128, c: 118, bull: false, tag: 'IFVG Test' },
        ],
      },
      {
        title: '4 / 4 · Role Reversal Continuation',
        desc: 'Inverted gap supports price as buyers push toward opposing highs.',
        flipped: true,
        bars: [
          { x: 96, o: 68, h: 58, l: 102, c: 96, bull: false, tag: 'C1' },
          { x: 182, o: 96, h: 88, l: 162, c: 152, bull: false, tag: 'C2' },
          { x: 268, o: 152, h: 146, l: 188, c: 178, bull: false, tag: 'C3' },
          { x: 356, o: 174, h: 74, l: 180, c: 82, bull: true, tag: 'CISD' },
          { x: 444, o: 82, h: 78, l: 128, c: 118, bull: false, tag: 'IFVG Test' },
          { x: 516, o: 118, h: 48, l: 124, c: 56, bull: true, tag: 'Rally' },
        ],
      },
    ],
  },
};

export const PdArraysComparedScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [scenario, setScenario] = useState<ComparisonScenario>('ob-fvg-nest');
  const [stepIdx, setStepIdx] = useState(staticOnly ? 3 : 0);
  const [playing, setPlaying] = useState(!staticOnly);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (staticOnly) return;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const sync = () => {
      setReduced(mq.matches);
      if (mq.matches) {
        setPlaying(false);
        setStepIdx(3);
      }
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [staticOnly]);

  useEffect(() => {
    if (staticOnly || !playing || reduced) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % 4);
    }, 1550);
    return () => clearInterval(timer);
  }, [staticOnly, playing, reduced]);

  const activeStep = staticOnly ? 3 : stepIdx;
  const cfg = SCENARIOS[scenario];
  const stepData = cfg.steps[activeStep];

  const zoneAColor =
    scenario === 'ob-fvg-nest'
      ? cfg.zoneA.color
      : stepData.flipped
        ? cfg.zoneA.color
        : 'var(--pac-crimson)';
  const zoneAFill =
    scenario === 'ob-fvg-nest'
      ? cfg.zoneA.fill
      : stepData.flipped
        ? cfg.zoneA.fill
        : 'var(--pac-crimson-bg)';

  const rightTags = [
    { rawY: cfg.zoneB.y + cfg.zoneB.h / 2, text: t(cfg.zoneB.label), color: cfg.zoneB.color },
    { rawY: cfg.zoneA.y + cfg.zoneA.h / 2, text: t(cfg.zoneA.label), color: zoneAColor },
  ].sort((a, b) => a.rawY - b.rawY);
  const placedTags = rightTags.reduce<Array<{ rawY: number; y: number; text: string; color: string }>>((acc, item) => {
    const prevY = acc.length > 0 ? acc[acc.length - 1].y + 28 : 48;
    acc.push({ ...item, y: Math.min(204, Math.max(item.rawY, prevY)) });
    return acc;
  }, []);

  return (
    <figure className="pac-card" data-pac-figure="scene">
      <div className="pac-card-head">
        <div className="pac-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Interactive PD Array Hierarchy & Role-Flip Engine')}</span>
        </div>
        {!staticOnly && (
          <div className="pac-btn-row">
            <button
              type="button"
              className={`pac-btn ${scenario === 'ob-fvg-nest' ? 'is-active' : ''}`}
              aria-pressed={scenario === 'ob-fvg-nest'}
              onClick={() => {
                setScenario('ob-fvg-nest');
                setStepIdx(0);
              }}
            >
              {t('OB + FVG Nest')}
            </button>
            <button
              type="button"
              className={`pac-btn ${scenario === 'breaker-flip' ? 'is-active' : ''}`}
              aria-pressed={scenario === 'breaker-flip'}
              onClick={() => {
                setScenario('breaker-flip');
                setStepIdx(0);
              }}
            >
              {t('Breaker Flip')}
            </button>
            <button
              type="button"
              className={`pac-btn ${scenario === 'ifvg-reversal' ? 'is-active' : ''}`}
              aria-pressed={scenario === 'ifvg-reversal'}
              onClick={() => {
                setScenario('ifvg-reversal');
                setStepIdx(0);
              }}
            >
              {t('IFVG Reversal')}
            </button>
            <button
              type="button"
              className="pac-btn"
              disabled={reduced}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button
              type="button"
              className="pac-btn"
              onClick={() => {
                setPlaying(false);
                setStepIdx((s) => (s + 1) % 4);
              }}
            >
              <SkipForward size={13} aria-hidden="true" />
              <span>{t('Step')} <bdi dir="ltr">{activeStep + 1}/4</bdi></span>
            </button>
            <button
              type="button"
              className="pac-btn"
              onClick={() => {
                setPlaying(false);
                setStepIdx(0);
              }}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
      </div>

      <div className="pac-canvas-host" aria-label={t('Interactive PD array comparison stage')}>
        <svg viewBox="0 0 740 232" className="pac-svg" role="img" aria-labelledby={`pac-scene-${uid}`}>
          <title id={`pac-scene-${uid}`}>{t('Interactive PD Array Hierarchy & Role-Flip Engine')}</title>
          <defs>
            <pattern id={`pac-grid-${uid}`} width="36" height="36" patternUnits="userSpaceOnUse">
              <path d="M36 0H0V36" fill="none" stroke="var(--pac-grid)" strokeWidth="1" />
            </pattern>
            <pattern id={`pac-hatch-${uid}`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="8" stroke="var(--pac-indigo)" strokeWidth="1.4" strokeOpacity="0.35" />
            </pattern>
          </defs>

          <rect x="10" y="10" width="720" height="212" rx="10" fill="var(--pac-paper)" stroke="var(--pac-border)" />
          <rect x="10" y="10" width="530" height="212" rx="10" fill={`url(#pac-grid-${uid})`} />

          {/* Zone A */}
          <rect
            x="64"
            y={cfg.zoneA.y}
            width="470"
            height={cfg.zoneA.h}
            rx="4"
            fill={zoneAFill}
            stroke={zoneAColor}
            strokeWidth="1.3"
          />

          {/* Zone B */}
          <rect
            x="150"
            y={cfg.zoneB.y}
            width="384"
            height={cfg.zoneB.h}
            rx="4"
            fill={`url(#pac-hatch-${uid})`}
            stroke={cfg.zoneB.color}
            strokeDasharray="4 3"
            strokeWidth="1.3"
          />

          {/* Right-gutter labels */}
          {placedTags.map((tag, idx) => (
            <g key={idx}>
              <line x1="534" y1={tag.rawY} x2="544" y2={tag.y} stroke={tag.color} strokeWidth="1.2" />
              <text x="550" y={tag.y + 4} fill={tag.color} fontSize="11" fontWeight="700">
                {tag.text}
              </text>
            </g>
          ))}

          {/* OHLC Candles */}
          {stepData.bars.map((b, idx) => {
            const color = b.bull ? 'var(--pac-emerald)' : 'var(--pac-crimson)';
            const top = Math.min(b.o, b.c);
            const h = Math.max(5, Math.abs(b.o - b.c));
            return (
              <g key={`${scenario}-${idx}`}>
                <line x1={b.x} y1={b.h} x2={b.x} y2={b.l} stroke={color} strokeWidth="2.2" />
                <rect x={b.x - 12} y={top} width="24" height={h} rx="2.5" fill={color} />
                {b.tag && (
                  <text x={b.x} y="208" textAnchor="middle" fill="var(--pac-muted)" fontSize="10" fontWeight="700" className="mono">
                    {t(b.tag)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="pac-stage-box" style={{ marginTop: '0.75rem' }}>
        <strong>{t(stepData.title)}</strong>
        <span>{t(stepData.desc)}</span>
      </div>

      <figcaption className="pac-caption">
        {t('Synthetic 2D PD array study: switch scenarios to inspect how intact continuation zones (Emerald OB + Indigo FVG) contrast with invalidated zones that flip into Amber Breakers or Cyan IFVGs.')}
      </figcaption>
    </figure>
  );
};
