import React, { useEffect, useId, useState } from 'react';
import { Pause, Play, Repeat, RotateCcw, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type IfvgScenario = 'bearish-ifvg' | 'bullish-ifvg' | 'failed-retest';

interface CandleSpec {
  x: number;
  o: number;
  h: number;
  l: number;
  c: number;
  bull: boolean;
  tag?: string;
}

const SCENARIO_DATA: Record<
  IfvgScenario,
  {
    badge: string;
    highLabel: string;
    ceLabel: string;
    lowLabel: string;
    steps: Array<{
      title: string;
      desc: string;
      flipped: boolean;
      invalidated?: boolean;
      bars: CandleSpec[];
    }>;
  }
> = {
  'bearish-ifvg': {
    badge: '100–104 Flip',
    highLabel: '104.00',
    ceLabel: '102.00 CE',
    lowLabel: '100.00',
    steps: [
      {
        title: '1 / 4 · Original Bullish FVG (100–104)',
        desc: 'Three bullish candles establish a fixed 100–104 Fair Value Gap with 50% CE at 102.',
        flipped: false,
        bars: [
          { x: 96, o: 170, h: 140, l: 182, c: 148, bull: true, tag: 'C1' },
          { x: 162, o: 148, h: 74, l: 156, c: 84, bull: true, tag: 'C2' },
          { x: 228, o: 84, h: 52, l: 94, c: 62, bull: true, tag: 'C3' },
        ],
      },
      {
        title: '2 / 4 · Close-Through Breach (99)',
        desc: 'A completed bearish bar closes at 99 (< 100), breaking the bullish FVG and flipping it to a Bearish IFVG.',
        flipped: true,
        bars: [
          { x: 96, o: 170, h: 140, l: 182, c: 148, bull: true, tag: 'C1' },
          { x: 162, o: 148, h: 74, l: 156, c: 84, bull: true, tag: 'C2' },
          { x: 228, o: 84, h: 52, l: 94, c: 62, bull: true, tag: 'C3' },
          { x: 326, o: 88, h: 80, l: 172, c: 162, bull: false, tag: 'Close 99' },
        ],
      },
      {
        title: '3 / 4 · Underside Retest (101)',
        desc: 'Price rallies back from below into 101, testing the fixed 100–104 zone as new resistance.',
        flipped: true,
        bars: [
          { x: 96, o: 170, h: 140, l: 182, c: 148, bull: true, tag: 'C1' },
          { x: 162, o: 148, h: 74, l: 156, c: 84, bull: true, tag: 'C2' },
          { x: 228, o: 84, h: 52, l: 94, c: 62, bull: true, tag: 'C3' },
          { x: 326, o: 88, h: 80, l: 172, c: 162, bull: false, tag: 'Close 99' },
          { x: 432, o: 162, h: 112, l: 168, c: 120, bull: true, tag: 'Retest 101' },
        ],
      },
      {
        title: '4 / 4 · Bearish Rejection & Continuation',
        desc: 'Sellers reject the underside of the Bearish IFVG and expand lower toward target liquidity.',
        flipped: true,
        bars: [
          { x: 96, o: 170, h: 140, l: 182, c: 148, bull: true, tag: 'C1' },
          { x: 162, o: 148, h: 74, l: 156, c: 84, bull: true, tag: 'C2' },
          { x: 228, o: 84, h: 52, l: 94, c: 62, bull: true, tag: 'C3' },
          { x: 326, o: 88, h: 80, l: 172, c: 162, bull: false, tag: 'Close 99' },
          { x: 432, o: 162, h: 112, l: 168, c: 120, bull: true, tag: 'Retest 101' },
          { x: 536, o: 120, h: 116, l: 194, c: 184, bull: false, tag: 'Reject' },
        ],
      },
    ],
  },
  'bullish-ifvg': {
    badge: '106–110 Flip',
    highLabel: '110.00',
    ceLabel: '108.00 CE',
    lowLabel: '106.00',
    steps: [
      {
        title: '1 / 4 · Original Bearish FVG (106–110)',
        desc: 'Three bearish candles leave a fixed 106–110 bearish FVG with 50% CE at 108.',
        flipped: false,
        bars: [
          { x: 96, o: 58, h: 48, l: 92, c: 82, bull: false, tag: 'C1' },
          { x: 162, o: 82, h: 74, l: 156, c: 146, bull: false, tag: 'C2' },
          { x: 228, o: 146, h: 138, l: 182, c: 172, bull: false, tag: 'C3' },
        ],
      },
      {
        title: '2 / 4 · Upside Breach Close (111)',
        desc: 'A completed bullish candle closes at 111 (> 110), inverting the gap into a Bullish IFVG.',
        flipped: true,
        bars: [
          { x: 96, o: 58, h: 48, l: 92, c: 82, bull: false, tag: 'C1' },
          { x: 162, o: 82, h: 74, l: 156, c: 146, bull: false, tag: 'C2' },
          { x: 228, o: 146, h: 138, l: 182, c: 172, bull: false, tag: 'C3' },
          { x: 326, o: 150, h: 66, l: 158, c: 74, bull: true, tag: 'Close 111' },
        ],
      },
      {
        title: '3 / 4 · Topside Retest (108 CE)',
        desc: 'Price pulls back from above to 108 CE inside the inverted zone.',
        flipped: true,
        bars: [
          { x: 96, o: 58, h: 48, l: 92, c: 82, bull: false, tag: 'C1' },
          { x: 162, o: 82, h: 74, l: 156, c: 146, bull: false, tag: 'C2' },
          { x: 228, o: 146, h: 138, l: 182, c: 172, bull: false, tag: 'C3' },
          { x: 326, o: 150, h: 66, l: 158, c: 74, bull: true, tag: 'Close 111' },
          { x: 432, o: 74, h: 70, l: 124, c: 114, bull: false, tag: 'Retest 108' },
        ],
      },
      {
        title: '4 / 4 · Support Hold & Expansion',
        desc: 'Buyers defend the Bullish IFVG and expand higher above 111.',
        flipped: true,
        bars: [
          { x: 96, o: 58, h: 48, l: 92, c: 82, bull: false, tag: 'C1' },
          { x: 162, o: 82, h: 74, l: 156, c: 146, bull: false, tag: 'C2' },
          { x: 228, o: 146, h: 138, l: 182, c: 172, bull: false, tag: 'C3' },
          { x: 326, o: 150, h: 66, l: 158, c: 74, bull: true, tag: 'Close 111' },
          { x: 432, o: 74, h: 70, l: 124, c: 114, bull: false, tag: 'Retest 108' },
          { x: 536, o: 114, h: 44, l: 120, c: 52, bull: true, tag: 'Rally' },
        ],
      },
    ],
  },
  'failed-retest': {
    badge: 'Invalidated > 104',
    highLabel: '104.00',
    ceLabel: '102.00 CE',
    lowLabel: '100.00',
    steps: [
      {
        title: '1 / 4 · Original Bullish FVG (100–104)',
        desc: 'Fixed 100–104 FVG forms on three bullish candles.',
        flipped: false,
        bars: [
          { x: 96, o: 170, h: 140, l: 182, c: 148, bull: true, tag: 'C1' },
          { x: 162, o: 148, h: 74, l: 156, c: 84, bull: true, tag: 'C2' },
          { x: 228, o: 84, h: 52, l: 94, c: 62, bull: true, tag: 'C3' },
        ],
      },
      {
        title: '2 / 4 · Initial Breach Close (99)',
        desc: 'Candle closes at 99 (< 100), activating the Bearish IFVG watch.',
        flipped: true,
        bars: [
          { x: 96, o: 170, h: 140, l: 182, c: 148, bull: true, tag: 'C1' },
          { x: 162, o: 148, h: 74, l: 156, c: 84, bull: true, tag: 'C2' },
          { x: 228, o: 84, h: 52, l: 94, c: 62, bull: true, tag: 'C3' },
          { x: 326, o: 88, h: 80, l: 172, c: 162, bull: false, tag: 'Close 99' },
        ],
      },
      {
        title: '3 / 4 · Retest Pushes Deep Into Box',
        desc: 'Price rallies into the upper half of 100–104 without showing bearish rejection.',
        flipped: true,
        bars: [
          { x: 96, o: 170, h: 140, l: 182, c: 148, bull: true, tag: 'C1' },
          { x: 162, o: 148, h: 74, l: 156, c: 84, bull: true, tag: 'C2' },
          { x: 228, o: 84, h: 52, l: 94, c: 62, bull: true, tag: 'C3' },
          { x: 326, o: 88, h: 80, l: 172, c: 162, bull: false, tag: 'Close 99' },
          { x: 432, o: 162, h: 90, l: 166, c: 96, bull: true, tag: 'Deep Test' },
        ],
      },
      {
        title: '4 / 4 · Close Back Above 104 (Invalidated)',
        desc: 'A completed candle closes above 104, invalidating the Bearish IFVG thesis completely.',
        flipped: false,
        invalidated: true,
        bars: [
          { x: 96, o: 170, h: 140, l: 182, c: 148, bull: true, tag: 'C1' },
          { x: 162, o: 148, h: 74, l: 156, c: 84, bull: true, tag: 'C2' },
          { x: 228, o: 84, h: 52, l: 94, c: 62, bull: true, tag: 'C3' },
          { x: 326, o: 88, h: 80, l: 172, c: 162, bull: false, tag: 'Close 99' },
          { x: 432, o: 162, h: 90, l: 166, c: 96, bull: true, tag: 'Deep Test' },
          { x: 536, o: 96, h: 40, l: 102, c: 50, bull: true, tag: 'Invalidated' },
        ],
      },
    ],
  },
};

export const InverseFvgScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [scenario, setScenario] = useState<IfvgScenario>('bearish-ifvg');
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
  const cfg = SCENARIO_DATA[scenario];
  const stepData = cfg.steps[activeStep];

  const zoneFill = stepData.invalidated
    ? 'var(--ifvg-crimson-soft)'
    : stepData.flipped
      ? scenario === 'bullish-ifvg'
        ? 'var(--ifvg-teal-soft)'
        : 'var(--ifvg-indigo-soft)'
      : 'var(--ifvg-amber-soft)';
  const zoneStroke = stepData.invalidated
    ? 'var(--ifvg-crimson)'
    : stepData.flipped
      ? scenario === 'bullish-ifvg'
        ? 'var(--ifvg-teal)'
        : 'var(--ifvg-accent)'
      : 'var(--ifvg-amber)';

  return (
    <figure className="ifvg-card" data-ifvg-figure="scene">
      <div className="ifvg-card-head">
        <div className="ifvg-card-title">
          <Repeat size={16} aria-hidden="true" />
          <span>{t('Role-Reversal Motion Study: IFVG Breach, Retest & Invalidation')}</span>
        </div>
        <span className="ifvg-badge">{t(cfg.badge)}</span>
      </div>

      {!staticOnly && (
        <div className="ifvg-btn-row" style={{ marginBottom: '0.75rem' }}>
          <button
            type="button"
            className={`ifvg-btn ${scenario === 'bearish-ifvg' ? 'is-active' : ''}`}
            aria-pressed={scenario === 'bearish-ifvg'}
            onClick={() => {
              setScenario('bearish-ifvg');
              setStepIdx(0);
            }}
          >
            {t('Bearish IFVG')}
          </button>
          <button
            type="button"
            className={`ifvg-btn ${scenario === 'bullish-ifvg' ? 'is-active' : ''}`}
            aria-pressed={scenario === 'bullish-ifvg'}
            onClick={() => {
              setScenario('bullish-ifvg');
              setStepIdx(0);
            }}
          >
            {t('Bullish IFVG')}
          </button>
          <button
            type="button"
            className={`ifvg-btn ${scenario === 'failed-retest' ? 'is-active' : ''}`}
            aria-pressed={scenario === 'failed-retest'}
            onClick={() => {
              setScenario('failed-retest');
              setStepIdx(0);
            }}
          >
            {t('Failed Retest')}
          </button>
          <button
            type="button"
            className="ifvg-btn"
            disabled={reduced}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
            <span>{t(playing ? 'Pause' : 'Play')}</span>
          </button>
          <button
            type="button"
            className="ifvg-btn"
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
            className="ifvg-btn"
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

      <div className="ifvg-canvas-host" aria-label={t('Interactive IFVG role reversal candlestick model')}>
        <svg viewBox="0 0 720 232" className="ifvg-svg" role="img" aria-labelledby={`ifvg-scene-title-${uid}`}>
          <title id={`ifvg-scene-title-${uid}`}>
            {t('Role-Reversal Motion Study: IFVG Breach, Retest & Invalidation')}
          </title>
          <defs>
            <pattern id={`ifvg-grid-${uid}`} width="36" height="36" patternUnits="userSpaceOnUse">
              <path d="M36 0H0V36" fill="none" stroke="var(--ifvg-grid)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect x="10" y="10" width="700" height="212" rx="10" fill="var(--ifvg-paper)" stroke="var(--ifvg-border)" />
          <rect x="10" y="10" width="700" height="212" rx="10" fill={`url(#ifvg-grid-${uid})`} />

          {/* Fixed 3-candle box */}
          <rect
            x="64"
            y="88"
            width="548"
            height="56"
            rx="4"
            fill={zoneFill}
            stroke={zoneStroke}
            strokeDasharray="5 3"
            strokeWidth="1.5"
          />
          <line x1="64" y1="116" x2="612" y2="116" stroke={zoneStroke} strokeWidth="1.2" strokeDasharray="3 3" />

          <text x="694" y="92" textAnchor="end" fill={zoneStroke} fontSize="10.5" fontWeight="700" className="mono">
            {cfg.highLabel}
          </text>
          <text x="694" y="120" textAnchor="end" fill="var(--ifvg-muted)" fontSize="10" fontWeight="700" className="mono">
            {cfg.ceLabel}
          </text>
          <text x="694" y="148" textAnchor="end" fill={zoneStroke} fontSize="10.5" fontWeight="700" className="mono">
            {cfg.lowLabel}
          </text>

          {/* Candlesticks */}
          {stepData.bars.map((b, idx) => {
            const color = b.bull ? 'var(--ifvg-teal)' : 'var(--ifvg-crimson)';
            const top = Math.min(b.o, b.c);
            const h = Math.max(5, Math.abs(b.o - b.c));
            return (
              <g key={`${scenario}-${idx}`}>
                <line x1={b.x} y1={b.h} x2={b.x} y2={b.l} stroke={color} strokeWidth="2.2" />
                <rect x={b.x - 12} y={top} width="24" height={h} rx="2" fill={color} />
                {b.tag && (
                  <text x={b.x} y="208" textAnchor="middle" fill="var(--ifvg-muted)" fontSize="10" fontWeight="700" className="mono">
                    {t(b.tag)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="ifvg-metrics-row">
        <div className="ifvg-metric">
          <div className="ifvg-metric-label">{t(stepData.title)}</div>
          <div className="ifvg-metric-sub">{t(stepData.desc)}</div>
        </div>
      </div>

      <figcaption className="ifvg-caption">
        {t('Fixed 3-candle FVG coordinates with 50% CE midpoint line. Switch modes to compare a Bearish IFVG rejection, Bullish IFVG bounce, and a Failed Retest closing back across the far boundary.')}
      </figcaption>
    </figure>
  );
};
