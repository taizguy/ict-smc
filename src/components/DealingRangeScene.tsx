import React, { useEffect, useId, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward, Sparkles } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type RangeBranch = 'external' | 'internal' | 'breakout';

interface RangePt {
  x: number;
  y: number;
  tag: string;
}

const BRANCH_CONFIG: Record<
  RangeBranch,
  {
    label: string;
    badge: string;
    summary: string;
    color: string;
    soft: string;
    points: RangePt[];
    steps: string[];
  }
> = {
  external: {
    label: 'External Bullish Range',
    badge: '0% -> 100% -> 50% EQ',
    summary: 'Price displaces from 0% SSL to 100% BSL, pulls back below 50% EQ, and expands.',
    color: 'var(--dr-accent)',
    soft: 'var(--dr-accent-soft)',
    points: [
      { x: 120, y: 206, tag: '0% SSL' },
      { x: 250, y: 44, tag: '100% BSL' },
      { x: 350, y: 125, tag: '50% EQ' },
      { x: 430, y: 168, tag: '25% Disc' },
      { x: 540, y: 96, tag: 'Rally' },
      { x: 656, y: 38, tag: 'Target' },
    ],
    steps: [
      '1 / 4 · Sweep low anchors 0% SSL; displacement rallies to 100% BSL.',
      '2 / 4 · 50% Equilibrium divides Discount below from Premium above.',
      '3 / 4 · Pullback dips below 50% EQ into 25% Deep Discount.',
      '4 / 4 · Expansion resumes from Discount toward 100% BSL.',
    ],
  },
  internal: {
    label: 'Internal Sub-Range',
    badge: 'Nested Inside 4H',
    summary: 'A smaller internal dealing range rotates inside the larger 4H external range.',
    color: 'var(--dr-emerald)',
    soft: 'var(--dr-emerald-soft)',
    points: [
      { x: 120, y: 196, tag: '4H 0%' },
      { x: 240, y: 54, tag: '4H 100%' },
      { x: 326, y: 146, tag: '15m 0%' },
      { x: 420, y: 84, tag: '15m 100%' },
      { x: 500, y: 124, tag: '15m Disc' },
      { x: 636, y: 68, tag: '15m BSL' },
    ],
    steps: [
      '1 / 4 · 4H External Dealing Range frames the macro 0%–100% boundary.',
      '2 / 4 · A smaller 15m sub-range forms inside the 4H pullback.',
      '3 / 4 · 15m retraces into its own Discount below internal 50% EQ.',
      '4 / 4 · Internal expansion aligns with the 4H external draw.',
    ],
  },
  breakout: {
    label: 'Range Expansion Break',
    badge: 'Re-Anchor Required',
    summary: 'Candle bodies close above 100%, requiring a fresh dealing-range anchor.',
    color: 'var(--dr-amber)',
    soft: 'var(--dr-amber-soft)',
    points: [
      { x: 120, y: 196, tag: 'Old 0%' },
      { x: 246, y: 74, tag: 'Old 100%' },
      { x: 344, y: 138, tag: '50% EQ' },
      { x: 454, y: 56, tag: 'Close > 100%' },
      { x: 556, y: 78, tag: 'New Retrace' },
      { x: 656, y: 26, tag: 'New 100%' },
    ],
    steps: [
      '1 / 4 · Old Dealing Range spans 0% low to 100% high.',
      '2 / 4 · Price pulls back to 50% EQ before surging.',
      '3 / 4 · Candle bodies close decisively above Old 100% boundary.',
      '4 / 4 · Old anchors expire; re-anchor the ruler to the new leg.',
    ],
  },
};

export function DealingRangeScene({ staticOnly = false }: { staticOnly?: boolean }) {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [branch, setBranch] = useState<RangeBranch>('external');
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
  const shown = cfg.points.slice(0, [2, 3, 4, 6][activeStep]);
  const poly = shown.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');

  return (
    <figure className="dr-figure" data-dr-figure="dr-3d-cube">
      <div className="dr-figure-head">
        <span className="dr-head-title">
          <Sparkles size={16} aria-hidden="true" />
          <span>{t('Dealing-Range Quadrant & Equilibrium Engine')}</span>
        </span>
        <span className="dr-badge">{t(cfg.badge)}</span>
      </div>

      {!staticOnly && (
        <div className="dr-controls-row">
          {(Object.keys(BRANCH_CONFIG) as RangeBranch[]).map((key) => (
            <button
              key={key}
              type="button"
              className={`dr-btn ${branch === key ? 'is-active' : ''}`}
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

      <div className="dr-canvas-host" aria-label={t('Dealing-Range Quadrant & Equilibrium Engine')}>
        <svg viewBox="0 0 720 248" className="dr-svg" role="img" aria-labelledby={`dr-scene-${uid}`}>
          <title id={`dr-scene-${uid}`}>{t('Dealing-Range Quadrant & Equilibrium Engine')}</title>
          <rect x="10" y="10" width="700" height="228" rx="10" fill="var(--dr-paper)" stroke="var(--dr-border)" />

          {/* Shaded Premium (top) & Discount (bottom) bands */}
          <rect x="90" y="44" width="600" height="81" fill="var(--dr-crimson-soft)" opacity="0.25" />
          <rect x="90" y="125" width="600" height="81" fill="var(--dr-emerald-soft)" opacity="0.25" />

          {/* Quadrant ruler ticks on left */}
          {[
            { y: 44, label: '100%', col: 'var(--dr-crimson)' },
            { y: 84, label: '75%', col: 'var(--dr-muted)' },
            { y: 125, label: '50% EQ', col: 'var(--dr-accent)' },
            { y: 166, label: '25%', col: 'var(--dr-muted)' },
            { y: 206, label: '0%', col: 'var(--dr-emerald)' },
          ].map((tk) => (
            <g key={tk.label}>
              <line
                x1="90"
                y1={tk.y}
                x2="690"
                y2={tk.y}
                stroke={tk.col}
                strokeDasharray={tk.label === '50% EQ' ? '6 4' : '3 4'}
                strokeWidth={tk.label === '50% EQ' ? 2 : 1.1}
              />
              <text x="80" y={tk.y + 4} textAnchor="end" fill={tk.col} fontSize="10" fontWeight="700" className="dr-mono">
                {tk.label}
              </text>
            </g>
          ))}

          {/* Delivery Path */}
          <path d={poly} fill="none" stroke={cfg.color} strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round" />
          {shown.map((p) => (
            <g key={`${p.x}-${p.tag}`}>
              <circle cx={p.x} cy={p.y} r="5.5" fill="var(--dr-paper)" stroke={cfg.color} strokeWidth="2.5" />
              <text
                x={p.x}
                y={p.y < 120 ? p.y - 13 : p.y + 22}
                textAnchor="middle"
                fill={cfg.color}
                fontSize="10.5"
                fontWeight="700"
                className="dr-mono"
              >
                {t(p.tag)}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {!staticOnly && (
        <div className="dr-controls-row" style={{ marginTop: '0.75rem', marginBottom: 0, alignItems: 'center' }}>
          <button type="button" className="dr-btn is-primary" onClick={() => setPlaying((p) => !p)} disabled={reduced}>
            {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            <span>{t(playing ? 'Pause' : 'Play')}</span>
          </button>
          <button
            type="button"
            className="dr-btn"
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
            className="dr-btn"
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
            className="dr-btn"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>{t('Reset')}</span>
          </button>
          <span style={{ fontSize: '0.84rem', color: 'var(--dr-muted)', marginInlineStart: 'auto' }}>
            {t(cfg.steps[activeStep])}
          </span>
        </div>
      )}

      <figcaption className="dr-caption">
        <span>{t(cfg.summary)}</span> — <em>{t('Synthetic illustration — not live quotes.')}</em>
      </figcaption>
    </figure>
  );
}
