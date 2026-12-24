import React, { useEffect, useId, useState } from 'react';
import { Compass, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type PhaseBranch = 'bullish' | 'range' | 'transition';

interface PhasePoint {
  x: number;
  y: number;
  tag: string;
}

const BRANCH_CONFIG: Record<
  PhaseBranch,
  {
    label: string;
    badge: string;
    summary: string;
    color: string;
    soft: string;
    points: PhasePoint[];
    steps: string[];
  }
> = {
  bullish: {
    label: 'Bullish Trend Staircase',
    badge: 'HH / HL Sequence',
    summary: 'Higher highs and higher lows step upward cleanly along the trend channel.',
    color: 'var(--tr-emerald)',
    soft: 'var(--tr-emerald-soft)',
    points: [
      { x: 64, y: 204, tag: 'HL 1' },
      { x: 146, y: 142, tag: 'HH 1' },
      { x: 222, y: 168, tag: 'HL 2' },
      { x: 314, y: 104, tag: 'HH 2' },
      { x: 394, y: 132, tag: 'HL 3' },
      { x: 486, y: 66, tag: 'HH 3' },
      { x: 566, y: 94, tag: 'HL 4' },
      { x: 654, y: 42, tag: 'HH 4' },
    ],
    steps: [
      '1 / 4 · Initial swing sets HL 1 and HH 1.',
      '2 / 4 · Higher Low (HL 2) holds above prior base before HH 2.',
      '3 / 4 · Pullback into HL 3 respects ascending trend channel.',
      '4 / 4 · Expansion prints HH 4, confirming intact bullish staircase.',
    ],
  },
  range: {
    label: 'Consolidation Box',
    badge: 'EQH / EQL Box',
    summary: 'Price rotates horizontally between fixed resistance and support shelves.',
    color: 'var(--tr-amber)',
    soft: 'var(--tr-amber-soft)',
    points: [
      { x: 64, y: 184, tag: 'EQL' },
      { x: 152, y: 74, tag: 'EQH' },
      { x: 238, y: 182, tag: 'EQL' },
      { x: 326, y: 76, tag: 'EQH' },
      { x: 414, y: 180, tag: 'EQL' },
      { x: 502, y: 74, tag: 'EQH' },
      { x: 588, y: 184, tag: 'EQL' },
      { x: 656, y: 122, tag: 'Mid' },
    ],
    steps: [
      '1 / 4 · Initial swing establishes range floor and ceiling.',
      '2 / 4 · Price rejects ceiling and rotates back to equal lows.',
      '3 / 4 · Liquidity builds above EQH and below EQL shelves.',
      '4 / 4 · Oscillation continues inside the box until a close breaks out.',
    ],
  },
  transition: {
    label: 'Transition Break',
    badge: 'Box -> Breakout',
    summary: 'Price compresses inside a box, breaks above the ceiling, and retests it.',
    color: 'var(--tr-accent)',
    soft: 'var(--tr-accent-soft)',
    points: [
      { x: 64, y: 186, tag: 'L1' },
      { x: 138, y: 118, tag: 'H1' },
      { x: 212, y: 182, tag: 'L2' },
      { x: 286, y: 120, tag: 'H2' },
      { x: 360, y: 178, tag: 'L3' },
      { x: 462, y: 68, tag: 'Break' },
      { x: 544, y: 116, tag: 'Retest' },
      { x: 654, y: 42, tag: 'HH' },
    ],
    steps: [
      '1 / 4 · Price compresses horizontally inside a tight box.',
      '2 / 4 · Equilibrium tightens as swings coil beneath ceiling.',
      '3 / 4 · Displacement candle closes decisively above box ceiling.',
      '4 / 4 · Broken ceiling holds on retest and expands into a new HH.',
    ],
  },
};

export function TrendRangeScene({ staticOnly = false }: { staticOnly?: boolean }) {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [branch, setBranch] = useState<PhaseBranch>('bullish');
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
  const visibleCount = [2, 4, 6, 8][activeStep];
  const shown = cfg.points.slice(0, visibleCount);
  const poly = shown.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');

  return (
    <figure className="tr-figure" data-tr-figure="tr-3d-state">
      <div className="tr-figure-head">
        <span className="tr-head-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Market-Phase State Machine')}</span>
        </span>
        <span className="tr-badge">{t(cfg.badge)}</span>
      </div>

      {!staticOnly && (
        <div className="tr-controls-row">
          {(Object.keys(BRANCH_CONFIG) as PhaseBranch[]).map((key) => (
            <button
              key={key}
              type="button"
              className={`tr-btn ${branch === key ? 'is-active' : ''}`}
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

      <div className="tr-canvas-host" aria-label={t('Market-Phase State Machine')}>
        <svg viewBox="0 0 720 248" className="tr-svg" role="img" aria-labelledby={`tr-scene-${uid}`}>
          <title id={`tr-scene-${uid}`}>{t('Market-Phase State Machine')}</title>
          <rect x="10" y="10" width="700" height="228" rx="10" fill="var(--tr-paper)" stroke="var(--tr-border)" />

          {/* Background phase zone */}
          {branch === 'bullish' && (
            <polygon points="48,176 668,24 668,94 48,220" fill={cfg.soft} opacity="0.45" />
          )}
          {branch === 'range' && (
            <>
              <rect x="48" y="74" width="620" height="110" rx="6" fill={cfg.soft} opacity="0.4" />
              <line x1="48" y1="74" x2="668" y2="74" stroke={cfg.color} strokeDasharray="5 4" />
              <line x1="48" y1="184" x2="668" y2="184" stroke={cfg.color} strokeDasharray="5 4" />
            </>
          )}
          {branch === 'transition' && (
            <>
              <rect x="48" y="118" width="350" height="68" rx="5" fill="var(--tr-amber-soft)" opacity="0.45" />
              <line x1="48" y1="118" x2="668" y2="118" stroke="var(--tr-amber)" strokeDasharray="5 4" />
              <rect x="408" y="34" width="260" height="84" rx="5" fill={cfg.soft} opacity="0.35" />
            </>
          )}

          {/* Structural path & pivot nodes */}
          <path d={poly} fill="none" stroke={cfg.color} strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round" />
          {shown.map((p) => (
            <g key={`${p.x}-${p.tag}`}>
              <circle cx={p.x} cy={p.y} r="5.5" fill="var(--tr-paper)" stroke={cfg.color} strokeWidth="2.5" />
              <text
                x={p.x}
                y={p.y < 120 ? p.y - 12 : p.y + 18}
                textAnchor="middle"
                fill={cfg.color}
                fontSize="10.5"
                fontWeight="700"
                className="tr-mono"
              >
                {p.tag}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {!staticOnly && (
        <div className="tr-controls-row" style={{ marginTop: '0.75rem', marginBottom: 0, alignItems: 'center' }}>
          <button type="button" className="tr-btn is-primary" onClick={() => setPlaying((p) => !p)} disabled={reduced}>
            {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            <span>{t(playing ? 'Pause' : 'Play')}</span>
          </button>
          <button
            type="button"
            className="tr-btn"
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
            className="tr-btn"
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
            className="tr-btn"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>{t('Reset')}</span>
          </button>
          <span style={{ fontSize: '0.84rem', color: 'var(--tr-muted)', marginInlineStart: 'auto' }}>
            {t(cfg.steps[activeStep])}
          </span>
        </div>
      )}

      <figcaption className="tr-caption">
        <span>{t(cfg.summary)}</span> — <em>{t('Synthetic illustration — not live quotes.')}</em>
      </figcaption>
    </figure>
  );
}
