import React, { useEffect, useId, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward, Sparkles } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type MssBranch = 'bull-mss' | 'bear-mss' | 'pullback';

interface Candle {
  x: number;
  o: number;
  c: number;
  h: number;
  l: number;
  bull: boolean;
}

const BRANCH_CONFIG: Record<
  MssBranch,
  {
    label: string;
    badge: string;
    summary: string;
    color: string;
    soft: string;
    swingY: number;
    raidY: number;
    fvg?: { y1: number; y2: number };
    candles: Candle[];
    steps: string[];
  }
> = {
  'bull-mss': {
    label: 'Bullish Sweep + MSS + FVG',
    badge: 'SSL Sweep -> Shift Up',
    summary: 'Price sweeps SSL, displaces through the prior swing high, and leaves an FVG.',
    color: 'var(--mss-emerald)',
    soft: 'var(--mss-emerald-soft)',
    swingY: 112,
    raidY: 186,
    fvg: { y1: 86, y2: 126 },
    candles: [
      { x: 96, o: 138, c: 118, h: 112, l: 146, bull: true },
      { x: 174, o: 118, c: 162, h: 116, l: 170, bull: false },
      { x: 252, o: 162, c: 178, h: 156, l: 204, bull: false },
      { x: 330, o: 178, c: 142, h: 136, l: 186, bull: true },
      { x: 408, o: 142, c: 64, h: 58, l: 148, bull: true },
      { x: 486, o: 64, c: 76, h: 52, l: 86, bull: false },
      { x: 564, o: 76, c: 96, h: 72, l: 108, bull: false },
      { x: 642, o: 96, c: 46, h: 40, l: 102, bull: true },
    ],
    steps: [
      '1 / 4 · Pre-marked Swing High and Sell-Side Liquidity (SSL) resting below.',
      '2 / 4 · Sweep candle raids SSL below 186 before snapping back inside.',
      '3 / 4 · Energetic displacement closes above Swing High, leaving an FVG.',
      '4 / 4 · Retest taps into the FVG before expanding higher.',
    ],
  },
  'bear-mss': {
    label: 'Bearish Sweep + MSS',
    badge: 'BSL Sweep -> Shift Down',
    summary: 'Price sweeps BSL, displaces lower through the prior swing low, and expands.',
    color: 'var(--mss-crimson)',
    soft: 'var(--mss-crimson-soft)',
    swingY: 136,
    raidY: 64,
    fvg: { y1: 116, y2: 156 },
    candles: [
      { x: 96, o: 110, c: 130, h: 102, l: 136, bull: false },
      { x: 174, o: 130, c: 88, h: 80, l: 134, bull: true },
      { x: 252, o: 88, c: 72, h: 44, l: 94, bull: true },
      { x: 330, o: 72, c: 108, h: 66, l: 116, bull: false },
      { x: 408, o: 108, c: 184, h: 102, l: 192, bull: false },
      { x: 486, o: 184, c: 172, h: 162, l: 194, bull: true },
      { x: 564, o: 172, c: 148, h: 136, l: 178, bull: true },
      { x: 642, o: 148, c: 204, h: 142, l: 210, bull: false },
    ],
    steps: [
      '1 / 4 · Pre-marked Swing Low and Buy-Side Liquidity (BSL) resting above.',
      '2 / 4 · Sweep candle probes BSL above 64 and rejects lower.',
      '3 / 4 · Displacement candle breaks and closes below the Swing Low.',
      '4 / 4 · Retest into bearish FVG launches continuation lower.',
    ],
  },
  pullback: {
    label: 'Intraday Pullback Only',
    badge: 'Local Shift Inside HTF',
    summary: 'A 5m MSS can occur as a brief pullback inside an intact 4H trend.',
    color: 'var(--mss-accent)',
    soft: 'var(--mss-accent-soft)',
    swingY: 124,
    raidY: 56,
    candles: [
      { x: 96, o: 176, c: 132, h: 124, l: 182, bull: true },
      { x: 174, o: 132, c: 88, h: 82, l: 138, bull: true },
      { x: 252, o: 88, c: 62, h: 50, l: 94, bull: true },
      { x: 330, o: 62, c: 96, h: 58, l: 104, bull: false },
      { x: 408, o: 96, c: 138, h: 90, l: 146, bull: false },
      { x: 486, o: 138, c: 112, h: 104, l: 144, bull: true },
      { x: 564, o: 112, c: 78, h: 72, l: 118, bull: true },
      { x: 642, o: 78, c: 44, h: 38, l: 84, bull: true },
    ],
    steps: [
      '1 / 4 · 4H bullish trend expands upward into local resistance.',
      '2 / 4 · 5m prints a minor counter-trend MSS pullback leg.',
      '3 / 4 · Pullback reaches 4H Discount without breaking 4H protected low.',
      '4 / 4 · 4H trend resumes upward; 5m MSS was only a retracement leg.',
    ],
  },
};

export function MssScene({ staticOnly = false }: { staticOnly?: boolean }) {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [branch, setBranch] = useState<MssBranch>('bull-mss');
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
  const shown = cfg.candles.slice(0, [2, 3, 5, 8][activeStep]);

  return (
    <figure className="mss-figure" data-mss-figure="mss-3d-engine">
      <div className="mss-figure-head">
        <span className="mss-head-title">
          <Sparkles size={16} aria-hidden="true" />
          <span>{t('Sweep-to-MSS Displacement Engine')}</span>
        </span>
        <span className="mss-badge">{t(cfg.badge)}</span>
      </div>

      {!staticOnly && (
        <div className="mss-controls-row">
          {(Object.keys(BRANCH_CONFIG) as MssBranch[]).map((key) => (
            <button
              key={key}
              type="button"
              className={`mss-btn ${branch === key ? 'is-active' : ''}`}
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

      <div className="mss-canvas-host" aria-label={t('Sweep-to-MSS Displacement Engine')}>
        <svg viewBox="0 0 720 248" className="mss-svg" role="img" aria-labelledby={`mss-scene-${uid}`}>
          <title id={`mss-scene-${uid}`}>{t('Sweep-to-MSS Displacement Engine')}</title>
          <rect x="10" y="10" width="700" height="228" rx="10" fill="var(--mss-paper)" stroke="var(--mss-border)" />

          {/* Liquidity Raid Rail */}
          <line x1="36" y1={cfg.raidY} x2="684" y2={cfg.raidY} stroke="var(--mss-amber)" strokeDasharray="5 4" strokeWidth="1.6" />
          <text x="680" y={cfg.raidY - 6} textAnchor="end" fill="var(--mss-amber)" fontSize="10.5" fontWeight="700" className="mss-mono">
            {branch === 'bull-mss' ? 'SSL' : 'BSL'}
          </text>

          {/* Swing Reference Rail */}
          <line x1="36" y1={cfg.swingY} x2="684" y2={cfg.swingY} stroke={cfg.color} strokeDasharray="6 4" strokeWidth="1.8" />
          <text x="42" y={cfg.swingY - 6} fill={cfg.color} fontSize="10.5" fontWeight="700">
            {t('Swing Reference')}
          </text>

          {/* Shaded FVG Zone */}
          {cfg.fvg && activeStep >= 2 && (
            <rect
              x="384"
              y={cfg.fvg.y1}
              width="290"
              height={cfg.fvg.y2 - cfg.fvg.y1}
              rx="4"
              fill={cfg.soft}
              stroke={cfg.color}
              strokeDasharray="3 3"
              opacity="0.7"
            />
          )}

          {/* Candles */}
          {shown.map((cd) => {
            const col = cd.bull ? 'var(--mss-emerald)' : 'var(--mss-crimson)';
            return (
              <g key={cd.x}>
                <line x1={cd.x} y1={cd.h} x2={cd.x} y2={cd.l} stroke={col} strokeWidth="2.4" />
                <rect
                  x={cd.x - 13}
                  y={Math.min(cd.o, cd.c)}
                  width="26"
                  height={Math.max(4, Math.abs(cd.c - cd.o))}
                  rx="3"
                  fill={col}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {!staticOnly && (
        <div className="mss-controls-row" style={{ marginTop: '0.75rem', marginBottom: 0, alignItems: 'center' }}>
          <button type="button" className="mss-btn is-primary" onClick={() => setPlaying((p) => !p)} disabled={reduced}>
            {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            <span>{t(playing ? 'Pause' : 'Play')}</span>
          </button>
          <button
            type="button"
            className="mss-btn"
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
            className="mss-btn"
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
            className="mss-btn"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>{t('Reset')}</span>
          </button>
          <span style={{ fontSize: '0.84rem', color: 'var(--mss-muted)', marginInlineStart: 'auto' }}>
            {t(cfg.steps[activeStep])}
          </span>
        </div>
      )}

      <figcaption className="mss-caption">
        <span>{t(cfg.summary)}</span> — <em>{t('Synthetic illustration — not live quotes.')}</em>
      </figcaption>
    </figure>
  );
}
