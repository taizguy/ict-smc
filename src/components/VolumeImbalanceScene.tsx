import React, { useEffect, useId, useState } from 'react';
import { Layers, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type GapScenario = 'volume-imbalance' | 'liquidity-void' | 'true-gap';

interface BarSpec {
  x: number;
  o: number;
  h: number;
  l: number;
  c: number;
  color: string;
  tag?: string;
}

const SCENARIOS: Record<
  GapScenario,
  {
    badge: string;
    zoneY: number;
    zoneH: number;
    ceY: number;
    zoneColor: string;
    zoneFill: string;
    steps: Array<{ title: string; desc: string; bars: BarSpec[] }>;
  }
> = {
  'volume-imbalance': {
    badge: '2-Bar Body Gap',
    zoneY: 96,
    zoneH: 36,
    ceY: 114,
    zoneColor: 'var(--vi-accent)',
    zoneFill: 'var(--vi-accent-soft)',
    steps: [
      {
        title: '1 / 4 · C1 Establishes Upper Wick',
        desc: 'Candle 1 closes at 5000.00 with an upper wick reaching 5003.00.',
        bars: [{ x: 185, o: 174, h: 90, l: 188, c: 132, color: 'var(--vi-emerald)', tag: 'C1' }],
      },
      {
        title: '2 / 4 · C2 Opens Above C1 Close',
        desc: 'Candle 2 opens at 5002.00—above C1 body—leaving a 2-point body gap.',
        bars: [
          { x: 185, o: 174, h: 90, l: 188, c: 132, color: 'var(--vi-emerald)', tag: 'C1' },
          { x: 340, o: 96, h: 72, l: 102, c: 78, color: 'var(--vi-emerald)', tag: 'C2' },
        ],
      },
      {
        title: '3 / 4 · Overlapping Wick Probe',
        desc: 'C2 wicks down into C1 upper shadow, hiding the Volume Imbalance from outer-wick scanners.',
        bars: [
          { x: 185, o: 174, h: 90, l: 188, c: 132, color: 'var(--vi-emerald)', tag: 'C1' },
          { x: 340, o: 96, h: 46, l: 140, c: 56, color: 'var(--vi-emerald)', tag: 'C2 (VI)' },
        ],
      },
      {
        title: '4 / 4 · Retest at 50% CE Pivot',
        desc: 'Price later taps the 50% CE (5001.00) inside the [5000.00–5002.00] body gap and holds.',
        bars: [
          { x: 185, o: 174, h: 90, l: 188, c: 132, color: 'var(--vi-emerald)', tag: 'C1' },
          { x: 340, o: 96, h: 46, l: 140, c: 56, color: 'var(--vi-emerald)', tag: 'C2 (VI)' },
          { x: 495, o: 68, h: 58, l: 114, c: 74, color: 'var(--vi-cyan)', tag: 'CE Test' },
        ],
      },
    ],
  },
  'liquidity-void': {
    badge: 'Multi-Bar Air Pocket',
    zoneY: 64,
    zoneH: 106,
    ceY: 117,
    zoneColor: 'var(--vi-emerald)',
    zoneFill: 'var(--vi-emerald-soft)',
    steps: [
      {
        title: '1 / 4 · Base Consolidation',
        desc: 'Candle 1 anchors the origin before rapid multi-candle expansion.',
        bars: [{ x: 130, o: 194, h: 162, l: 204, c: 170, color: 'var(--vi-emerald)', tag: 'C1' }],
      },
      {
        title: '2 / 4 · First Impulse Leg',
        desc: 'Candle 2 expands sharply upward with minimal pullback wick.',
        bars: [
          { x: 130, o: 194, h: 162, l: 204, c: 170, color: 'var(--vi-emerald)', tag: 'C1' },
          { x: 260, o: 170, h: 112, l: 176, c: 118, color: 'var(--vi-emerald)', tag: 'C2' },
        ],
      },
      {
        title: '3 / 4 · Stacked Expansion Corridor',
        desc: 'Candle 3 stacks another wide range bar, forming a broad Liquidity Void.',
        bars: [
          { x: 130, o: 194, h: 162, l: 204, c: 170, color: 'var(--vi-emerald)', tag: 'C1' },
          { x: 260, o: 170, h: 112, l: 176, c: 118, color: 'var(--vi-emerald)', tag: 'C2' },
          { x: 390, o: 118, h: 58, l: 124, c: 64, color: 'var(--vi-cyan)', tag: 'C3' },
        ],
      },
      {
        title: '4 / 4 · Macro Expansion Complete',
        desc: 'Four stacked bars leave a wide thin-participation corridor with 50% CE at the midpoint.',
        bars: [
          { x: 130, o: 194, h: 162, l: 204, c: 170, color: 'var(--vi-emerald)', tag: 'C1' },
          { x: 260, o: 170, h: 112, l: 176, c: 118, color: 'var(--vi-emerald)', tag: 'C2' },
          { x: 390, o: 118, h: 58, l: 124, c: 64, color: 'var(--vi-cyan)', tag: 'C3' },
          { x: 520, o: 64, h: 36, l: 72, c: 44, color: 'var(--vi-emerald)', tag: 'Void Leg' },
        ],
      },
    ],
  },
  'true-gap': {
    badge: 'Zero Overlap',
    zoneY: 94,
    zoneH: 52,
    ceY: 120,
    zoneColor: 'var(--vi-amber)',
    zoneFill: 'var(--vi-amber-soft)',
    steps: [
      {
        title: '1 / 4 · Pre-Break Settlement Close',
        desc: 'Session closes at C1 (20100.00) with high at 20102.00 before market halt.',
        bars: [{ x: 185, o: 184, h: 146, l: 194, c: 156, color: 'var(--vi-emerald)', tag: 'Close' }],
      },
      {
        title: '2 / 4 · Reopen Prints Disconnected',
        desc: 'Next session opens at 20140.00, leaving total empty chart space.',
        bars: [
          { x: 185, o: 184, h: 146, l: 194, c: 156, color: 'var(--vi-emerald)', tag: 'Close' },
          { x: 345, o: 84, h: 48, l: 94, c: 56, color: 'var(--vi-amber)', tag: 'Open' },
        ],
      },
      {
        title: '3 / 4 · Zero Wick or Body Overlap',
        desc: 'Neither bodies nor wicks overlap between C1 High and C2 Low.',
        bars: [
          { x: 185, o: 184, h: 146, l: 194, c: 156, color: 'var(--vi-emerald)', tag: 'Close' },
          { x: 345, o: 84, h: 48, l: 94, c: 56, color: 'var(--vi-amber)', tag: 'Open' },
        ],
      },
      {
        title: '4 / 4 · CE Midpoint Reference',
        desc: '50% CE divides the true opening gap as an equilibrium reference.',
        bars: [
          { x: 185, o: 184, h: 146, l: 194, c: 156, color: 'var(--vi-emerald)', tag: 'Close' },
          { x: 345, o: 84, h: 48, l: 94, c: 56, color: 'var(--vi-amber)', tag: 'Open' },
          { x: 505, o: 60, h: 52, l: 120, c: 70, color: 'var(--vi-emerald)', tag: 'CE Touch' },
        ],
      },
    ],
  },
};

export const VolumeImbalanceScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [scenario, setScenario] = useState<GapScenario>('volume-imbalance');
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
    }, 1500);
    return () => clearInterval(timer);
  }, [staticOnly, playing, reduced]);

  const activeStep = staticOnly ? 3 : stepIdx;
  const cfg = SCENARIOS[scenario];
  const stepData = cfg.steps[activeStep];

  return (
    <figure className="vi-card" data-vi-figure="scene">
      <div className="vi-card-head">
        <div className="vi-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Gap & Liquidity Void Motion Stage (Synthetic 2D Study)')}</span>
        </div>
        <span className="ir-badge">{t(cfg.badge)}</span>
      </div>

      {!staticOnly && (
        <div className="vi-btn-row" style={{ marginBottom: '0.75rem' }}>
          <button
            type="button"
            className={`vi-btn ${scenario === 'volume-imbalance' ? 'is-active' : ''}`}
            aria-pressed={scenario === 'volume-imbalance'}
            onClick={() => {
              setScenario('volume-imbalance');
              setStepIdx(0);
            }}
          >
            {t('Volume Imbalance')}
          </button>
          <button
            type="button"
            className={`vi-btn ${scenario === 'liquidity-void' ? 'is-active' : ''}`}
            aria-pressed={scenario === 'liquidity-void'}
            onClick={() => {
              setScenario('liquidity-void');
              setStepIdx(0);
            }}
          >
            {t('Liquidity Void')}
          </button>
          <button
            type="button"
            className={`vi-btn ${scenario === 'true-gap' ? 'is-active' : ''}`}
            aria-pressed={scenario === 'true-gap'}
            onClick={() => {
              setScenario('true-gap');
              setStepIdx(0);
            }}
          >
            {t('True Opening Gap')}
          </button>
          <button
            type="button"
            className="vi-btn"
            disabled={reduced}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
            <span>{t(playing ? 'Pause' : 'Play')}</span>
          </button>
          <button
            type="button"
            className="vi-btn"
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
            className="vi-btn"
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

      <div className="vi-canvas-host" aria-label={t('Interactive candle gap and liquidity void model')}>
        <svg viewBox="0 0 720 228" className="vi-svg" role="img" aria-labelledby={`vi-scene-title-${uid}`}>
          <title id={`vi-scene-title-${uid}`}>{t('Gap & Liquidity Void Motion Stage (Synthetic 2D Study)')}</title>
          <defs>
            <pattern id={`vi-grid-${uid}`} width="36" height="36" patternUnits="userSpaceOnUse">
              <path d="M36 0H0V36" fill="none" stroke="var(--vi-grid)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect x="10" y="10" width="700" height="208" rx="10" fill="var(--vi-paper)" stroke="var(--vi-border)" />
          <rect x="10" y="10" width="700" height="208" rx="10" fill={`url(#vi-grid-${uid})`} />

          {/* Active zone band & 50% CE */}
          <rect
            x="70"
            y={cfg.zoneY}
            width="540"
            height={cfg.zoneH}
            rx="4"
            fill={cfg.zoneFill}
            stroke={cfg.zoneColor}
            strokeDasharray="4 3"
          />
          <line x1="70" y1={cfg.ceY} x2="610" y2={cfg.ceY} stroke="var(--vi-amber)" strokeWidth="1.6" strokeDasharray="4 3" />
          <text x="692" y={cfg.ceY + 4} textAnchor="end" fill="var(--vi-amber)" fontSize="10.5" fontWeight="700" className="mono">
            50% CE
          </text>

          {/* Bars */}
          {stepData.bars.map((b, idx) => {
            const top = Math.min(b.o, b.c);
            const h = Math.max(6, Math.abs(b.o - b.c));
            return (
              <g key={`${scenario}-${idx}`}>
                <line x1={b.x} y1={b.h} x2={b.x} y2={b.l} stroke={b.color} strokeWidth="2.6" />
                <rect x={b.x - 16} y={top} width="32" height={h} rx="3" fill={b.color} />
                {b.tag && (
                  <text x={b.x} y="206" textAnchor="middle" fill="var(--vi-muted)" fontSize="10.5" fontWeight="700" className="mono">
                    {t(b.tag)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="vi-metrics-row" style={{ marginTop: '0.75rem' }}>
        <div className="vi-metric">
          <div className="vi-metric-label">{t(stepData.title)}</div>
          <div className="vi-metric-prose">{t(stepData.desc)}</div>
        </div>
      </div>

      <figcaption className="vi-caption">
        {t('Synthetic 2D candle study: switch between Volume Imbalance (2-candle body gap with overlapping wicks), Liquidity Void (multi-candle expansion leg), and True Opening Gap (zero overlap). Shaded band marks the active zone; amber line marks 50% CE.')}
      </figcaption>
    </figure>
  );
};
