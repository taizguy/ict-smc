import React, { useEffect, useId, useState } from 'react';
import { Activity, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type RebalanceScenario = 'ce-rebalance' | 'bpr-overlap' | 'breakaway-bypass';

interface OhlcBar {
  x: number;
  o: number;
  h: number;
  l: number;
  c: number;
  bull: boolean;
  tag?: string;
}

const SCENARIO_DATA: Record<
  RebalanceScenario,
  {
    badge: string;
    bars: OhlcBar[][];
    steps: Array<{ title: string; desc: string }>;
  }
> = {
  'ce-rebalance': {
    badge: '50% CE Pivot',
    bars: [
      [
        { x: 96, o: 174, h: 148, l: 184, c: 154, bull: true, tag: 'C1' },
        { x: 158, o: 154, h: 80, l: 162, c: 88, bull: true, tag: 'C2' },
        { x: 220, o: 88, h: 58, l: 96, c: 68, bull: true, tag: 'C3' },
      ],
      [
        { x: 282, o: 68, h: 56, l: 94, c: 88, bull: false },
        { x: 344, o: 88, h: 82, l: 112, c: 102, bull: false },
      ],
      [
        { x: 406, o: 102, h: 98, l: 128, c: 122, bull: false, tag: '50% CE' },
        { x: 468, o: 122, h: 96, l: 126, c: 102, bull: true },
      ],
      [
        { x: 530, o: 102, h: 66, l: 108, c: 74, bull: true },
        { x: 592, o: 74, h: 40, l: 82, c: 48, bull: true, tag: 'Resume' },
      ],
    ],
    steps: [
      {
        title: '1 / 4 · BISI Displacement Gap',
        desc: 'Candle 2 rallies aggressively, leaving C1 High (100.00) below C3 Low (102.40) with 50% CE at 101.20.',
      },
      {
        title: '2 / 4 · Initiative Cooling',
        desc: 'After peaking, short-term profit taking rotates price back toward the proximal 102.40 boundary.',
      },
      {
        title: '3 / 4 · 50% CE Midpoint Test',
        desc: 'Price dips to 101.20 CE where passive resting bids absorb selling without closing below 100.00.',
      },
      {
        title: '4 / 4 · Continuation Leg',
        desc: 'Buy-side flow resumes from the 50% CE pivot, expanding above the prior swing high.',
      },
    ],
  },
  'bpr-overlap': {
    badge: 'BPR Intersection',
    bars: [
      [
        { x: 96, o: 170, h: 146, l: 182, c: 152, bull: true, tag: 'C1' },
        { x: 158, o: 152, h: 78, l: 160, c: 86, bull: true, tag: 'C2' },
        { x: 220, o: 86, h: 58, l: 96, c: 68, bull: true, tag: 'C3' },
      ],
      [
        { x: 282, o: 68, h: 62, l: 102, c: 96, bull: false },
        { x: 344, o: 96, h: 90, l: 118, c: 112, bull: false },
      ],
      [
        { x: 406, o: 112, h: 104, l: 124, c: 108, bull: true, tag: 'BPR' },
        { x: 468, o: 108, h: 92, l: 114, c: 96, bull: true },
      ],
      [
        { x: 530, o: 96, h: 62, l: 102, c: 68, bull: true },
        { x: 592, o: 68, h: 38, l: 74, c: 44, bull: true, tag: 'Expand' },
      ],
    ],
    steps: [
      {
        title: '1 / 4 · Primary BISI Formed',
        desc: 'Upward displacement establishes a 100.00–102.40 BISI corridor.',
      },
      {
        title: '2 / 4 · Opposing SIBI Overlap',
        desc: 'A sharp pullback prints an opposing SIBI across 100.60–101.90, isolating a tighter BPR overlap.',
      },
      {
        title: '3 / 4 · BPR Core Rejection',
        desc: 'Price finds immediate support inside the cross-hatched BPR overlap without needing a deep 100.00 test.',
      },
      {
        title: '4 / 4 · Dual-Imbalance Launch',
        desc: 'BPR acts as a refined institutional reference as price breaks higher.',
      },
    ],
  },
  'breakaway-bypass': {
    badge: 'No Pullback Fill',
    bars: [
      [
        { x: 96, o: 174, h: 148, l: 184, c: 154, bull: true, tag: 'C1' },
        { x: 158, o: 154, h: 80, l: 162, c: 88, bull: true, tag: 'C2' },
        { x: 220, o: 88, h: 58, l: 96, c: 68, bull: true, tag: 'C3' },
      ],
      [
        { x: 282, o: 68, h: 54, l: 82, c: 60, bull: true },
        { x: 344, o: 60, h: 48, l: 70, c: 54, bull: true },
      ],
      [
        { x: 406, o: 54, h: 42, l: 64, c: 48, bull: true, tag: 'Bypass' },
        { x: 468, o: 48, h: 36, l: 58, c: 40, bull: true },
      ],
      [
        { x: 530, o: 40, h: 28, l: 48, c: 32, bull: true },
        { x: 592, o: 32, h: 20, l: 40, c: 24, bull: true, tag: 'Open Gap' },
      ],
    ],
    steps: [
      {
        title: '1 / 4 · Breakaway Displacement',
        desc: 'Fresh structural expansion prints a 100.00–102.40 BISI immediately out of consolidation.',
      },
      {
        title: '2 / 4 · Shallow Consolidation Only',
        desc: 'Strong trend demand absorbs minor pauses above 102.40 without returning to the proximal edge.',
      },
      {
        title: '3 / 4 · Gap Bypassed Completely',
        desc: 'Waiters for a 50% CE limit fill are left behind as price continues trending higher.',
      },
      {
        title: '4 / 4 · Probabilistic Proof',
        desc: 'Breakaway gaps show why imbalances never carry a 100% mandatory fill rule.',
      },
    ],
  },
};

export const ImbalanceRebalancingScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [scenario, setScenario] = useState<RebalanceScenario>('ce-rebalance');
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
  const cfg = SCENARIO_DATA[scenario];
  const visibleBars = cfg.bars.slice(0, activeStep + 1).flat();
  const stepInfo = cfg.steps[activeStep];

  return (
    <figure className="ir-card" data-ir-figure="scene">
      <div className="ir-card-head">
        <div className="ir-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Interactive Rebalancing Engine: CE Test, BPR Overlap & Breakaway Bypass')}</span>
        </div>
        <span className="ir-badge">{t(cfg.badge)}</span>
      </div>

      {!staticOnly && (
        <div className="ir-btn-row" style={{ marginBottom: '0.75rem' }}>
          <button
            type="button"
            className={`ir-btn ${scenario === 'ce-rebalance' ? 'is-active' : ''}`}
            aria-pressed={scenario === 'ce-rebalance'}
            onClick={() => {
              setScenario('ce-rebalance');
              setStepIdx(0);
            }}
          >
            {t('CE 50% Rebalance')}
          </button>
          <button
            type="button"
            className={`ir-btn ${scenario === 'bpr-overlap' ? 'is-active' : ''}`}
            aria-pressed={scenario === 'bpr-overlap'}
            onClick={() => {
              setScenario('bpr-overlap');
              setStepIdx(0);
            }}
          >
            {t('BPR Overlap')}
          </button>
          <button
            type="button"
            className={`ir-btn ${scenario === 'breakaway-bypass' ? 'is-active' : ''}`}
            aria-pressed={scenario === 'breakaway-bypass'}
            onClick={() => {
              setScenario('breakaway-bypass');
              setStepIdx(0);
            }}
          >
            {t('Breakaway Bypass')}
          </button>
          <button
            type="button"
            className="ir-btn"
            disabled={reduced}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
            <span>{t(playing ? 'Pause' : 'Play')}</span>
          </button>
          <button
            type="button"
            className="ir-btn"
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
            className="ir-btn"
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

      <div className="ir-canvas-host" aria-label={t('Interactive imbalance rebalancing simulation')}>
        <svg viewBox="0 0 720 236" className="ir-svg" role="img" aria-labelledby={`ir-scene-title-${uid}`}>
          <title id={`ir-scene-title-${uid}`}>
            {t('Interactive Rebalancing Engine: CE Test, BPR Overlap & Breakaway Bypass')}
          </title>
          <defs>
            <pattern id={`ir-grid-${uid}`} width="36" height="36" patternUnits="userSpaceOnUse">
              <path d="M36 0H0V36" fill="none" stroke="var(--ir-grid)" strokeWidth="1" />
            </pattern>
            <pattern id={`ir-hatch-${uid}`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="8" stroke="var(--ir-amber)" strokeWidth="1.5" strokeOpacity="0.45" />
            </pattern>
          </defs>

          <rect x="10" y="10" width="700" height="216" rx="10" fill="var(--ir-paper)" stroke="var(--ir-border)" />
          <rect x="10" y="10" width="700" height="216" rx="10" fill={`url(#ir-grid-${uid})`} />

          {/* BISI Gap Band (96 - 148) */}
          <rect
            x="80"
            y="96"
            width="548"
            height="52"
            rx="4"
            fill="var(--ir-emerald-soft)"
            stroke="var(--ir-emerald)"
            strokeWidth="1.2"
          />
          {/* 50% CE Line (122) */}
          <line x1="80" y1="122" x2="628" y2="122" stroke="var(--ir-cyan)" strokeWidth="1.6" strokeDasharray="5 4" />

          {/* BPR Overlap Band when active */}
          {scenario === 'bpr-overlap' && activeStep >= 1 && (
            <rect
              x="255"
              y="104"
              width="373"
              height="28"
              rx="3"
              fill={`url(#ir-hatch-${uid})`}
              stroke="var(--ir-amber)"
              strokeWidth="1.4"
            />
          )}

          {/* Right-aligned price labels */}
          <text x="694" y="100" textAnchor="end" fill="var(--ir-emerald)" fontSize="10.5" fontWeight="700" className="mono">
            102.40
          </text>
          <text x="694" y="126" textAnchor="end" fill="var(--ir-cyan)" fontSize="10.5" fontWeight="700" className="mono">
            101.20 CE
          </text>
          <text x="694" y="152" textAnchor="end" fill="var(--ir-emerald)" fontSize="10.5" fontWeight="700" className="mono">
            100.00
          </text>

          {/* Candlesticks */}
          {visibleBars.map((bar, idx) => {
            const color = bar.bull ? 'var(--ir-emerald)' : 'var(--ir-crimson)';
            const top = Math.min(bar.o, bar.c);
            const height = Math.max(4, Math.abs(bar.o - bar.c));
            return (
              <g key={`${scenario}-${idx}`}>
                <line x1={bar.x} y1={bar.h} x2={bar.x} y2={bar.l} stroke={color} strokeWidth="2.2" />
                <rect x={bar.x - 11} y={top} width="22" height={height} rx="2" fill={color} />
                {bar.tag && (
                  <text
                    x={bar.x}
                    y={bar.l + 15 > 214 ? bar.h - 8 : bar.l + 15}
                    textAnchor="middle"
                    fill="var(--ir-muted)"
                    fontSize="10"
                    fontWeight="700"
                    className="mono"
                  >
                    {t(bar.tag)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="ir-stage-desc">
        <strong>{t(stepInfo.title)}</strong>
        <span>{t(stepInfo.desc)}</span>
      </div>
      <figcaption className="ir-caption">
        {t('Synthetic 2D rebalancing study: switch between 50% CE Pivot, BPR Intersection, and Breakaway Bypass to see why price revisits some imbalances and ignores others.')}
      </figcaption>
    </figure>
  );
};
