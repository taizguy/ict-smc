import React, { useEffect, useId, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward, Sparkles } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type CompareBranch = 'bos' | 'choch' | 'mss';

interface NodePt {
  x: number;
  y: number;
  tag: string;
}

const BRANCH_CONFIG: Record<
  CompareBranch,
  {
    label: string;
    badge: string;
    summary: string;
    color: string;
    soft: string;
    refY: number;
    points: NodePt[];
    steps: string[];
  }
> = {
  bos: {
    label: 'BOS Continuation',
    badge: 'With-Trend Break',
    summary: 'Price breaks above the prior swing high in the direction of the trend.',
    color: 'var(--bcm-emerald)',
    soft: 'var(--bcm-emerald-soft)',
    refY: 96,
    points: [
      { x: 64, y: 200, tag: 'HL 1' },
      { x: 162, y: 142, tag: 'HH 1' },
      { x: 256, y: 168, tag: 'HL 2' },
      { x: 364, y: 96, tag: 'HH 2' },
      { x: 468, y: 126, tag: 'HL 3' },
      { x: 584, y: 54, tag: 'BOS' },
      { x: 656, y: 42, tag: 'HH 3' },
    ],
    steps: [
      '1 / 4 · Active bullish trend establishes HH 2 and HL 3.',
      '2 / 4 · Pre-marked swing high sits at HH 2 reference line.',
      '3 / 4 · Candle body closes cleanly above HH 2 (with-trend BOS).',
      '4 / 4 · Momentum continues toward HH 3.',
    ],
  },
  choch: {
    label: 'CHoCH Early Warning',
    badge: 'First Counter-Trend',
    summary: 'Price closes below the most recent internal Higher Low—flashing an early warning.',
    color: 'var(--bcm-amber)',
    soft: 'var(--bcm-amber-soft)',
    refY: 138,
    points: [
      { x: 64, y: 200, tag: 'HL 1' },
      { x: 162, y: 134, tag: 'HH 1' },
      { x: 256, y: 158, tag: 'HL 2' },
      { x: 364, y: 78, tag: 'HH 2' },
      { x: 454, y: 138, tag: 'HL 3' },
      { x: 536, y: 96, tag: 'LH' },
      { x: 648, y: 184, tag: 'CHoCH' },
    ],
    steps: [
      '1 / 4 · Bullish leg prints HH 2 and internal HL 3.',
      '2 / 4 · Lower High fails to reach HH 2.',
      '3 / 4 · First counter-trend close below HL 3 triggers CHoCH warning.',
      '4 / 4 · Reassess bullish bias; watch for follow-through or reclaim.',
    ],
  },
  mss: {
    label: 'MSS Sweep + Displacement',
    badge: 'Sweep + Displaced Shift',
    summary: 'Price sweeps BSL, then displaces sharply below the opposing swing low.',
    color: 'var(--bcm-accent)',
    soft: 'var(--bcm-accent-soft)',
    refY: 136,
    points: [
      { x: 64, y: 186, tag: 'HL' },
      { x: 164, y: 88, tag: 'BSL' },
      { x: 266, y: 136, tag: 'Swing Low' },
      { x: 374, y: 48, tag: 'Sweep' },
      { x: 492, y: 182, tag: 'MSS' },
      { x: 574, y: 136, tag: 'FVG' },
      { x: 656, y: 208, tag: 'LL' },
    ],
    steps: [
      '1 / 4 · Resting Buy-Side Liquidity (BSL) sits above prior high.',
      '2 / 4 · Sweep spikes above BSL and rejects sharply.',
      '3 / 4 · Energetic displacement closes below Swing Low (MSS + FVG).',
      '4 / 4 · Retest of FVG launches expansion into Lower Low.',
    ],
  },
};

export function BosChochMssScene({ staticOnly = false }: { staticOnly?: boolean }) {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [branch, setBranch] = useState<CompareBranch>('bos');
  const [stepIdx, setStepIdx] = useState(staticOnly ? 3 : 0);
  const [playing, setPlaying] = useState(!staticOnly);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (staticOnly) return;
    const q = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReduced(q.matches);
      if (q.matches) {
        setPlaying(false);
        setStepIdx(3);
      }
    };
    update();
    q.addEventListener('change', update);
    return () => q.removeEventListener('change', update);
  }, [staticOnly]);

  useEffect(() => {
    if (staticOnly || !playing || reduced) return;
    const timer = setInterval(() => setStepIdx((s) => (s + 1) % 4), 1550);
    return () => clearInterval(timer);
  }, [staticOnly, playing, reduced]);

  const activeStep = staticOnly ? 3 : stepIdx;
  const cfg = BRANCH_CONFIG[branch];
  const shown = cfg.points.slice(0, [3, 4, 5, 7][activeStep]);
  const poly = shown.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');

  return (
    <figure className="bcm-figure" data-bcm-figure="bcm-3d-compare">
      <div className="bcm-figure-head">
        <span className="bcm-head-title">
          <Sparkles size={16} aria-hidden="true" />
          <span>{t('Structural Break Comparator')}</span>
        </span>
        <span className="bcm-badge">{t(cfg.badge)}</span>
      </div>

      {!staticOnly && (
        <div className="bcm-controls-row">
          {(Object.keys(BRANCH_CONFIG) as CompareBranch[]).map((key) => (
            <button
              key={key}
              type="button"
              className={`bcm-btn ${branch === key ? 'is-active' : ''}`}
              onClick={() => {
                setBranch(key);
                setStepIdx(0);
              }}
            >
              {t(BRANCH_CONFIG[key].label)}
            </button>
          ))}
        </div>
      )}

      <div className="bcm-canvas-host" aria-label={t('Structural Break Comparator')}>
        <svg viewBox="0 0 720 248" className="bcm-svg" role="img" aria-labelledby={`bcm-scene-${uid}`}>
          <title id={`bcm-scene-${uid}`}>{t('Structural Break Comparator')}</title>
          <rect x="10" y="10" width="700" height="228" rx="10" fill="var(--bcm-paper)" stroke="var(--bcm-border)" />

          {/* Reference Rail */}
          <line x1="38" y1={cfg.refY} x2="682" y2={cfg.refY} stroke={cfg.color} strokeDasharray="6 4" strokeWidth="1.8" />
          <text
            x={branch === 'mss' ? 676 : 44}
            y={cfg.refY - 8}
            textAnchor={branch === 'mss' ? 'end' : 'start'}
            fill={cfg.color}
            fontSize="10.5"
            fontWeight="700"
          >
            {t('Selected Reference')}
          </text>

          {/* MSS BSL Sweep Halo */}
          {branch === 'mss' && activeStep >= 1 && (
            <circle cx="374" cy="48" r="16" fill="var(--bcm-crimson-soft)" stroke="var(--bcm-crimson)" strokeDasharray="3 2" />
          )}

          <path d={poly} fill="none" stroke={cfg.color} strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round" />
          {shown.map((p) => (
            <g key={`${p.x}-${p.tag}`}>
              <circle cx={p.x} cy={p.y} r="5.5" fill="var(--bcm-paper)" stroke={cfg.color} strokeWidth="2.5" />
              <text
                x={p.x}
                y={p.y < 120 ? p.y - 12 : p.y + 18}
                textAnchor="middle"
                fill={cfg.color}
                fontSize="10.5"
                fontWeight="700"
                className="bcm-mono"
              >
                {p.tag}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {!staticOnly && (
        <div className="bcm-controls-row" style={{ marginTop: '0.75rem', marginBottom: 0, alignItems: 'center' }}>
          <button type="button" className="bcm-btn is-primary" onClick={() => setPlaying((p) => !p)} disabled={reduced}>
            {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            <span>{t(playing ? 'Pause' : 'Play')}</span>
          </button>
          <button
            type="button"
            className="bcm-btn"
            onClick={() => {
              setPlaying(false);
              setStepIdx((s) => (s + 3) % 4);
            }}
          >
            <SkipBack size={14} aria-hidden="true" />
            <span>{t('Prev')}</span>
          </button>
          <button
            type="button"
            className="bcm-btn"
            onClick={() => {
              setPlaying(false);
              setStepIdx((s) => (s + 1) % 4);
            }}
          >
            <SkipForward size={14} aria-hidden="true" />
            <span>{t('Step')}</span>
          </button>
          <button
            type="button"
            className="bcm-btn"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>{t('Reset')}</span>
          </button>
          <span style={{ fontSize: '0.84rem', color: 'var(--bcm-muted)', marginInlineStart: 'auto' }}>
            {t(cfg.steps[activeStep])}
          </span>
        </div>
      )}

      <figcaption className="bcm-caption">
        <span>{t(cfg.summary)}</span> — <em>{t('Synthetic illustration — not live quotes.')}</em>
      </figcaption>
    </figure>
  );
}
