import React, { useEffect, useState } from 'react';
import { Box, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type PmrMode = 'sweep-reversal' | 'trend-continuation' | 'news-0830-cutoff';

interface PmrBar {
  t: string;
  o: number;
  h: number;
  l: number;
  c: number;
}

const PMR_BRANCHES: Record<
  PmrMode,
  {
    label: string;
    bars: PmrBar[];
    stageTitles: [string, string, string, string];
    stageNotes: [string, string, string, string];
  }
> = {
  'sweep-reversal': {
    label: '116 Sweep + 114 FVG Short',
    bars: [
      { t: '07:30', o: 101, h: 108, l: 100, c: 107 },
      { t: '08:59', o: 107, h: 116, l: 106, c: 115 },
      { t: '09:30', o: 115, h: 117.2, l: 112.5, c: 113.0 },
      { t: '09:35', o: 113.0, h: 114.6, l: 112.0, c: 112.4 },
      { t: '09:45', o: 112.4, h: 112.8, l: 108.0, c: 108.4 },
      { t: '10:00', o: 108.4, h: 109.0, l: 103.5, c: 104.2 },
    ],
    stageTitles: ['1. Freeze 100–116', '2. 116 Sweep + 113 Close', '3. 113–115 @ 114 Octant', '4. Midpoint 108 Delivery'],
    stageNotes: [
      'Stage 1: 07:00–08:59 bars freeze H=116, L=100, midpoint 108, and upper eighth octant 114.',
      'Stage 2: At 09:30, price sweeps above 116 to 117.2 and closes back at 113.0 (Event).',
      'Stage 3: Displacement forms a 113–115 bearish FVG overlapping the 114 octant (Location) with >117 stop.',
      'Stage 4: Retest near 114 rejects down through midpoint 108 toward 104.2.',
    ],
  },
  'trend-continuation': {
    label: 'Trending Continuation',
    bars: [
      { t: '07:30', o: 101, h: 108, l: 100, c: 107 },
      { t: '08:59', o: 107, h: 116, l: 106, c: 115 },
      { t: '09:30', o: 115, h: 117.8, l: 114.6, c: 117.4 },
      { t: '09:35', o: 117.4, h: 119.2, l: 116.4, c: 118.8 },
      { t: '09:45', o: 118.8, h: 120.4, l: 118.0, c: 120.0 },
      { t: '10:00', o: 120.0, h: 121.6, l: 119.2, c: 121.2 },
    ],
    stageTitles: ['1. Freeze 100–116', '2. Acceptance Above 116', '3. 117 Invalidated Short', '4. Continued Expansion'],
    stageNotes: [
      'Stage 1: Identical 100–116 trending pre-market range.',
      'Stage 2: 09:30 breaks 116 and closes cleanly at 117.4 without snapping back inside.',
      'Stage 3: Any blind short assuming a trending pre-market must reverse gets invalidated past 117.',
      'Stage 4: Price keeps expanding to 121.2—confirming continuation is a necessary contrasting outcome.',
    ],
  },
  'news-0830-cutoff': {
    label: '08:30 Event Cutoff',
    bars: [
      { t: '07:30', o: 102, h: 109, l: 100, c: 108 },
      { t: '08:29', o: 108, h: 112, l: 106, c: 111 },
      { t: '08:30', o: 111, h: 118, l: 104, c: 115 },
      { t: '09:00', o: 115, h: 116, l: 111.5, c: 112 },
      { t: '09:35', o: 112, h: 113, l: 107.5, c: 108 },
      { t: '10:00', o: 108, h: 109, l: 105.0, c: 106 },
    ],
    stageTitles: ['1. Pre-News 07:00–08:29', '2. Explicit 08:30 Freeze', '3. 08:30 Volatility Spike', '4. Label Sample Separately'],
    stageNotes: [
      'Stage 1: On scheduled 08:30 release days, track only 07:00–08:29 bars ahead of the report.',
      'Stage 2: Freeze the pre-event boundary (100–112, mid 106) at 08:30 instead of absorbing the news spike.',
      'Stage 3: 08:30 prints a violent 104–118 spike outside the pre-report range.',
      'Stage 4: Label 08:30 cutoff days explicitly so they never mix silently with standard 07:00–09:00 days.',
    ],
  },
};

export const PremarketRangeScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<PmrMode>('sweep-reversal');
  const [stepIndex, setStepIndex] = useState<number>(staticOnly ? 3 : 0);
  const [playing, setPlaying] = useState<boolean>(!staticOnly);

  useEffect(() => {
    if (staticOnly) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setPlaying(false);
      setStepIndex(3);
    }
  }, [staticOnly]);

  useEffect(() => {
    if (staticOnly || !playing) return;
    const id = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % 4);
    }, 1850);
    return () => window.clearInterval(id);
  }, [playing, staticOnly]);

  const branch = PMR_BRANCHES[mode];
  const visibleCount = [2, 3, 4, 6][stepIndex] ?? 6;
  const cursorIdx = Math.min(visibleCount - 1, 5);
  const width = 720;
  const height = 290;
  const padL = 52;
  const padR = 176;
  const plotW = width - padL - padR;
  const colW = plotW / 6;

  const mapY = (p: number) => 24 + ((123 - p) / (123 - 98)) * 232;
  const activeBar = branch.bars[cursorIdx];

  const selectMode = (next: PmrMode) => {
    setMode(next);
    setStepIndex(2);
    setPlaying(false);
  };

  return (
    <figure className="pmr-card" data-pmr-figure="scene">
      <div className="pmr-card-head">
        <div className="pmr-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('Interactive 7–9 AM Pre-Market Octant & Outcome Stage (Synthetic)')}</span>
        </div>
        <span className="pmr-badge">{t('Step-by-Step Replay')}</span>
      </div>

      {!staticOnly && (
        <div className="pmr-stage-controls">
          <div className="pmr-btn-row">
            {(['sweep-reversal', 'trend-continuation', 'news-0830-cutoff'] as PmrMode[]).map((m) => (
              <button
                key={m}
                type="button"
                className={`pmr-btn ${mode === m ? 'is-active' : ''}`}
                onClick={() => selectMode(m)}
              >
                {t(PMR_BRANCHES[m].label)}
              </button>
            ))}
          </div>
          <div className="pmr-stage-actions">
            <button
              type="button"
              className="pmr-btn"
              onClick={() => {
                setPlaying(false);
                setStepIndex((s) => Math.max(0, s - 1));
              }}
              aria-label={t('Previous stage')}
            >
              <SkipBack size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={`pmr-btn ${playing ? 'is-active' : ''}`}
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? t('Pause replay') : t('Play replay')}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="pmr-btn"
              onClick={() => {
                setPlaying(false);
                setStepIndex((s) => Math.min(3, s + 1));
              }}
              aria-label={t('Step forward')}
            >
              <SkipForward size={14} aria-hidden="true" />
              <span>{t('Step')}</span>
            </button>
            <button
              type="button"
              className="pmr-btn"
              onClick={() => {
                setStepIndex(0);
                setPlaying(true);
              }}
              aria-label={t('Reset replay')}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        </div>
      )}

      {!staticOnly && (
        <div className="pmr-step-pills">
          {branch.stageTitles.map((title, idx) => (
            <button
              key={title}
              type="button"
              className={`pmr-step-pill ${stepIndex === idx ? 'is-active' : stepIndex > idx ? 'is-done' : ''}`}
              onClick={() => {
                setPlaying(false);
                setStepIndex(idx);
              }}
            >
              {t(title)}
            </button>
          ))}
        </div>
      )}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="pmr-svg-stage"
        role="img"
        aria-label={t('Animated candlestick replay of the 100–116 pre-market range showing 114 octant overlap reversal, trending continuation, and 08:30 cutoff')}
      >
        <rect x="0" y="0" width={width} height={height} rx="8" fill="var(--rr-paper)" stroke="var(--pmr-border)" />
        <rect x={padL} y="20" width={plotW} height="240" rx="6" fill="color-mix(in srgb, #0891b2 4%, var(--rr-paper))" stroke="var(--pmr-border)" />

        <line x1={padL} y1={mapY(116)} x2={padL + plotW} y2={mapY(116)} stroke="#059669" strokeWidth="1.3" />
        <line x1={padL} y1={mapY(114)} x2={padL + plotW} y2={mapY(114)} stroke="#7c3aed" strokeWidth="1.2" strokeDasharray="4 3" />
        <text x={padL + 8} y={mapY(114) - 4} fill="#7c3aed" fontSize="9" fontWeight="700" className="mono">
          {t('7/8 Octant (114)')}
        </text>
        <line x1={padL} y1={mapY(108)} x2={padL + plotW} y2={mapY(108)} stroke="#d97706" strokeWidth="1.2" strokeDasharray="3 3" />
        <text x={padL + 8} y={mapY(108) - 4} fill="#d97706" fontSize="9" fontWeight="700" className="mono">
          {t('Midpoint (108)')}
        </text>

        {branch.bars.slice(0, visibleCount).map((b, idx) => {
          const cx = padL + idx * colW + colW / 2;
          const bull = b.c >= b.o;
          const fill = bull ? '#059669' : '#e11d48';
          const top = mapY(Math.max(b.o, b.c));
          const bot = mapY(Math.min(b.o, b.c));
          return (
            <g key={b.t} className="pmr-candle-enter">
              <line x1={cx} y1={mapY(b.h)} x2={cx} y2={mapY(b.l)} stroke="var(--pmr-ink)" strokeWidth="1.6" />
              <rect x={cx - 11} y={top} width="22" height={Math.max(5, bot - top)} rx="2" fill={fill} />
              <text x={cx} y={height - 10} textAnchor="middle" fill="var(--pmr-muted)" fontSize="9.5" className="mono">
                {b.t}
              </text>
            </g>
          );
        })}

        <rect x={padL + plotW + 10} y="28" width="156" height="44" rx="5" fill="#0891b2" />
        <text x={padL + plotW + 88} y="46" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700" className="mono">
          {mode === 'news-0830-cutoff' ? t('08:30 Cutoff: 100–112') : t('09:00 Cutoff: 100–116')}
        </text>
        <text x={padL + plotW + 88} y="62" textAnchor="middle" fill="#ffffff" fontSize="9">
          {t('Octant Step = 2 pts')}
        </text>

        <rect x={padL + plotW + 10} y="88" width="156" height="48" rx="5" fill={mode === 'trend-continuation' && stepIndex >= 2 ? '#e11d48' : '#7c3aed'} />
        <text x={padL + plotW + 88} y="108" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700" className="mono">
          {activeBar.t} {t('Close')}: {activeBar.c.toFixed(1)}
        </text>
        <text x={padL + plotW + 88} y="124" textAnchor="middle" fill="#ffffff" fontSize="9">
          {t(branch.stageTitles[stepIndex])}
        </text>
      </svg>

      <div className="pmr-stage-desc">
        <strong>{t(branch.stageTitles[stepIndex])}</strong>
        <span>{t(branch.stageNotes[stepIndex])}</span>
      </div>

      <figcaption className="pmr-caption">
        {t('Compare post-sweep 114 FVG reversal, trend continuation beyond 117, and 08:30 report-day cutoff adjustments.')}
      </figcaption>
    </figure>
  );
};
