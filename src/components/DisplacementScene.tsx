import React, { useEffect, useId, useState } from 'react';
import { Flame, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type DisplacementScenario = 'bullish' | 'bearish' | 'drift';

interface CandleBar {
  x: number;
  o: number;
  c: number;
  h: number;
  l: number;
  role: 'muted' | 'bull' | 'bear';
  tag?: string;
}

const SCENARIO_DATA: Record<
  DisplacementScenario,
  {
    title: string;
    bodyPct: string;
    rangeMult: string;
    fvg?: { y1: number; y2: number; label: string };
    swingY: number;
    swingLabel: string;
    candles: CandleBar[];
    notes: string[];
  }
> = {
  bullish: {
    title: 'Bullish Displacement + FVG',
    bodyPct: '84% Body',
    rangeMult: '1.9x Avg Range',
    fvg: { y1: 112, y2: 162, label: 'Unmitigated Bullish FVG' },
    swingY: 136,
    swingLabel: 'Prior Swing High',
    candles: [
      { x: 130, o: 214, c: 196, h: 186, l: 222, role: 'muted' },
      { x: 225, o: 196, c: 208, h: 190, l: 218, role: 'muted' },
      { x: 320, o: 208, c: 174, h: 162, l: 214, role: 'bull', tag: 'C1' },
      { x: 415, o: 174, c: 92, h: 86, l: 180, role: 'bull', tag: 'C2' },
      { x: 510, o: 92, c: 76, h: 68, l: 112, role: 'bull', tag: 'C3' },
    ],
    notes: [
      '1 / 4 · Consolidation before expansion below prior swing high.',
      '2 / 4 · Candle 1 sets the upper wick anchor (bottom of future gap).',
      '3 / 4 · Candle 2 surges through the swing level with an 84% body.',
      '4 / 4 · Candle 3 low holds above Candle 1 high, confirming the FVG.',
    ],
  },
  bearish: {
    title: 'Bearish Displacement + FVG',
    bodyPct: '81% Body',
    rangeMult: '1.8x Avg Range',
    fvg: { y1: 118, y2: 168, label: 'Unmitigated Bearish FVG' },
    swingY: 146,
    swingLabel: 'Prior Swing Low',
    candles: [
      { x: 130, o: 84, c: 100, h: 76, l: 108, role: 'muted' },
      { x: 225, o: 100, c: 88, h: 82, l: 106, role: 'muted' },
      { x: 320, o: 88, c: 110, h: 82, l: 118, role: 'bear', tag: 'C1' },
      { x: 415, o: 110, c: 194, h: 106, l: 200, role: 'bear', tag: 'C2' },
      { x: 510, o: 194, c: 214, h: 168, l: 222, role: 'bear', tag: 'C3' },
    ],
    notes: [
      '1 / 4 · Price pauses above prior swing low before sell-side expansion.',
      '2 / 4 · Candle 1 sets the lower wick anchor (top of future gap).',
      '3 / 4 · Candle 2 drives decisively below the swing low with minimal wicks.',
      '4 / 4 · Candle 3 high stays below Candle 1 low, leaving an open FVG.',
    ],
  },
  drift: {
    title: 'Weak Wicky Drift (No Displacement)',
    bodyPct: '26% Body',
    rangeMult: '0.7x Avg Range',
    swingY: 136,
    swingLabel: 'Prior Swing High',
    candles: [
      { x: 130, o: 190, c: 180, h: 162, l: 204, role: 'muted' },
      { x: 225, o: 180, c: 170, h: 148, l: 196, role: 'muted' },
      { x: 320, o: 170, c: 160, h: 132, l: 188, role: 'muted', tag: 'C1' },
      { x: 415, o: 160, c: 152, h: 124, l: 182, role: 'muted', tag: 'C2' },
      { x: 510, o: 152, c: 168, h: 128, l: 184, role: 'muted', tag: 'C3' },
    ],
    notes: [
      '1 / 4 · Overlapping candles grind slowly with long two-sided wicks.',
      '2 / 4 · Each candle overlaps the prior body; no imbalance forms.',
      '3 / 4 · A wick probes the swing high without a strong body close.',
      '4 / 4 · Zero Fair Value Gap and weak conviction; prone to snapback.',
    ],
  },
};

export const DisplacementScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [scenario, setScenario] = useState<DisplacementScenario>('bullish');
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
    const timer = setInterval(() => {
      setStepIdx((s) => (s + 1) % 4);
    }, 1450);
    return () => clearInterval(timer);
  }, [staticOnly, playing, reduced]);

  const data = SCENARIO_DATA[scenario];
  const activeStep = staticOnly ? 3 : stepIdx;
  const visibleCount = activeStep === 0 ? 2 : activeStep === 1 ? 3 : activeStep === 2 ? 4 : 5;

  return (
    <figure className="dc-card" data-dc-figure="scene">
      <div className="dc-card-head">
        <div className="dc-card-title">
          <Flame size={16} aria-hidden="true" />
          <span>{t('Displacement Expansion Stage')}</span>
        </div>
        {!staticOnly && (
          <div className="dc-btn-row">
            <button
              type="button"
              className={`dc-btn ${scenario === 'bullish' ? 'is-active' : ''}`}
              onClick={() => {
                setScenario('bullish');
                setStepIdx(0);
              }}
            >
              {t('Bullish Displacement')}
            </button>
            <button
              type="button"
              className={`dc-btn ${scenario === 'bearish' ? 'is-active' : ''}`}
              onClick={() => {
                setScenario('bearish');
                setStepIdx(0);
              }}
            >
              {t('Bearish Displacement')}
            </button>
            <button
              type="button"
              className={`dc-btn ${scenario === 'drift' ? 'is-active' : ''}`}
              onClick={() => {
                setScenario('drift');
                setStepIdx(0);
              }}
            >
              {t('Weak Wicky Drift')}
            </button>
            <button type="button" className="dc-btn" disabled={reduced} onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button
              type="button"
              className="dc-btn"
              aria-label={t('Previous step')}
              onClick={() => {
                setPlaying(false);
                setStepIdx((s) => (s + 3) % 4);
              }}
            >
              <SkipBack size={13} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="dc-btn"
              onClick={() => {
                setPlaying(false);
                setStepIdx((s) => (s + 1) % 4);
              }}
            >
              <SkipForward size={13} aria-hidden="true" />
              <span>{t('Step')}</span>
            </button>
            <button
              type="button"
              className="dc-btn"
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

      <div className="dc-canvas-host" aria-label={t('Displacement expansion model')}>
        <svg viewBox="0 0 720 300" className="dc-svg" role="img" aria-label={t('Displacement expansion model')}>
          <defs>
            <pattern id={`dc-grid-${uid}`} width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="var(--dc-grid)" strokeWidth="0.65" />
            </pattern>
          </defs>

          <rect x="0" y="0" width="720" height="300" fill="var(--dc-panel)" />
          <rect x="10" y="10" width="700" height="280" rx="8" fill={`url(#dc-grid-${uid})`} opacity="0.5" />

          {/* Header zone */}
          <text x="26" y="34" fill="var(--dc-emerald)" fontSize="11.5" fontWeight="700">
            {t(data.title)}
          </text>
          <rect x="448" y="18" width="112" height="24" rx="12" fill="var(--dc-paper)" stroke="var(--dc-border)" />
          <text x="504" y="34" textAnchor="middle" fill="var(--dc-ink)" fontSize="10.5" fontWeight="700" className="dc-mono">
            {t(data.bodyPct)}
          </text>
          <rect x="570" y="18" width="124" height="24" rx="12" fill="var(--dc-paper)" stroke="var(--dc-border)" />
          <text x="632" y="34" textAnchor="middle" fill="var(--dc-ink)" fontSize="10.5" fontWeight="700" className="dc-mono">
            {t(data.rangeMult)}
          </text>

          {/* Chart Stage */}
          <rect x="26" y="54" width="668" height="184" rx="8" fill="var(--dc-paper)" stroke="var(--dc-border)" />

          {/* Prior Swing Level */}
          <line x1="42" y1={data.swingY} x2="678" y2={data.swingY} stroke="var(--dc-slate)" strokeWidth="1.4" strokeDasharray="5 4" />
          <text x="48" y={data.swingY - 7} fill="var(--dc-muted)" fontSize="10.5" fontWeight="600">
            {t(data.swingLabel)}
          </text>

          {/* FVG Band on step >= 3 */}
          {data.fvg && visibleCount >= 5 && (
            <>
              <rect
                x="320"
                y={data.fvg.y1}
                width="342"
                height={data.fvg.y2 - data.fvg.y1}
                rx="4"
                fill="var(--dc-amber-soft)"
                stroke="var(--dc-amber)"
                strokeDasharray="4 3"
              />
              <text x="652" y={(data.fvg.y1 + data.fvg.y2) / 2 + 4} textAnchor="end" fill="var(--dc-amber)" fontSize="10.5" fontWeight="700">
                {t(data.fvg.label)}
              </text>
            </>
          )}

          {/* Candles */}
          {data.candles.slice(0, visibleCount).map((cd) => {
            const top = Math.min(cd.o, cd.c);
            const h = Math.max(5, Math.abs(cd.c - cd.o));
            const col =
              cd.role === 'bull'
                ? 'var(--dc-emerald)'
                : cd.role === 'bear'
                  ? 'var(--dc-crimson)'
                  : 'var(--dc-slate)';
            return (
              <g key={cd.x}>
                <line x1={cd.x} y1={cd.h} x2={cd.x} y2={cd.l} stroke={col} strokeWidth="2.4" />
                <rect x={cd.x - 14} y={top} width="28" height={h} rx="3" fill={col} opacity={cd.role === 'muted' ? 0.55 : 1} />
                {cd.tag && (
                  <text x={cd.x} y={cd.l + 15} textAnchor="middle" fill={col} fontSize="10.5" fontWeight="700" className="dc-mono">
                    {cd.tag}
                  </text>
                )}
              </g>
            );
          })}

          {/* Footer narration */}
          <rect x="26" y="248" width="668" height="36" rx="8" fill="var(--dc-paper)" stroke="var(--dc-border)" />
          <text x="360" y="270" textAnchor="middle" fill="var(--dc-ink)" fontSize="11.5" fontWeight="600">
            {t(data.notes[activeStep])}
          </text>
        </svg>
      </div>

      <figcaption className="dc-caption">
        {t('Compare energetic one-sided displacement leaving an unmitigated amber Fair Value Gap against slow, overlapping drift candles.')}
      </figcaption>
    </figure>
  );
};
