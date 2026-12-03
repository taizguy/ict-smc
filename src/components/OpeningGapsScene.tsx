import React, { useEffect, useState } from 'react';
import { Box, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type OgMode = 'ce-reject' | 'cisd-full-fill' | 'untouched-away';

interface OgBar {
  t: string;
  o: number;
  h: number;
  l: number;
  c: number;
}

const OG_BRANCHES: Record<
  OgMode,
  {
    label: string;
    bars: OgBar[];
    stageTitles: [string, string, string, string];
    stageNotes: [string, string, string, string];
  }
> = {
  'ce-reject': {
    label: 'CE 114 Half-Gap Rejection',
    bars: [
      { t: 'Prev', o: 117, h: 120.5, l: 116.5, c: 120 },
      { t: 'Open', o: 108, h: 111.5, l: 107.2, c: 111.0 },
      { t: 'B2', o: 111.0, h: 113.0, l: 109.5, c: 110.2 },
      { t: 'B3', o: 110.2, h: 114.2, l: 110.0, c: 113.6 },
      { t: 'B4', o: 113.6, h: 114.0, l: 108.4, c: 108.8 },
      { t: 'B5', o: 108.8, h: 109.2, l: 105.0, c: 105.6 },
    ],
    stageTitles: ['1. Discount Gap (120->108)', '2. Bearish Run (112)', '3. Half-Gap CE (114)', '4. Rejection Away'],
    stageNotes: [
      'Stage 1: Prior close 120 opens at 108—a 12-point discount opening gap with CE at 114.',
      'Stage 2: Bearish run open marks 112; price hovers below 112 while developing.',
      'Stage 3: B3 reaches 114.2 (half-gap CE), NOT a full fill to 120.',
      'Stage 4: Price rejects from 114 CE down to 105.6 without reaching the 120 far edge.',
    ],
  },
  'cisd-full-fill': {
    label: 'CISD (>112) + Full 120 Fill',
    bars: [
      { t: 'Prev', o: 117, h: 120.5, l: 116.5, c: 120 },
      { t: 'Open', o: 108, h: 111.5, l: 107.2, c: 110.8 },
      { t: 'B2', o: 110.8, h: 113.2, l: 110.5, c: 113.0 },
      { t: 'B3', o: 113.0, h: 116.8, l: 112.8, c: 116.2 },
      { t: 'B4', o: 116.2, h: 119.0, l: 115.6, c: 118.4 },
      { t: 'B5', o: 118.4, h: 120.4, l: 117.8, c: 119.8 },
    ],
    stageTitles: ['1. Discount Gap (120->108)', '2. Close >112 (CISD)', '3. Clear 114 CE', '4. Full Traversal (120)'],
    stageNotes: [
      'Stage 1: Same 108–120 discount opening gap (CE 114, bearish run open 112).',
      'Stage 2: B2 closes cleanly at 113.0 above 112—satisfying the bullish CISD condition.',
      'Stage 3: B3 pushes through 114 CE and upper quarter 117.',
      'Stage 4: B5 touches 120.4, completing full traversal across the entire 108–120 gap.',
    ],
  },
  'untouched-away': {
    label: 'Untouched Gap Expansion',
    bars: [
      { t: 'Prev', o: 117, h: 120.5, l: 116.5, c: 120 },
      { t: 'Open', o: 108, h: 108.4, l: 105.8, c: 106.2 },
      { t: 'B2', o: 106.2, h: 107.0, l: 104.2, c: 104.6 },
      { t: 'B3', o: 104.6, h: 105.2, l: 102.5, c: 103.0 },
      { t: 'B4', o: 103.0, h: 103.8, l: 101.2, c: 101.6 },
      { t: 'B5', o: 101.6, h: 102.2, l: 100.2, c: 100.8 },
    ],
    stageTitles: ['1. Discount Gap (120->108)', '2. Immediate Drop (<108)', '3. CE 114 Untouched', '4. Log in Gap Register'],
    stageNotes: [
      'Stage 1: Session opens at 108 below 120 prior close (108–120 gap, CE 114).',
      'Stage 2: Price drops immediately below 108 without testing the 112 CISD open or 114 CE.',
      'Stage 3: Both 114 and 120 remain untouched as trend accelerates lower.',
      'Stage 4: Keep 108–120 logged as "untouched" in your Gap Register—never delete it.',
    ],
  },
};

export const OpeningGapsScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<OgMode>('ce-reject');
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

  const branch = OG_BRANCHES[mode];
  const visibleCount = [2, 3, 4, 6][stepIndex] ?? 6;
  const cursorIdx = Math.min(visibleCount - 1, 5);
  const width = 720;
  const height = 290;
  const padL = 52;
  const padR = 176;
  const plotW = width - padL - padR;
  const colW = plotW / 6;

  const mapY = (p: number) => 24 + ((122 - p) / (122 - 99)) * 232;
  const activeBar = branch.bars[cursorIdx];

  const selectMode = (next: OgMode) => {
    setMode(next);
    setStepIndex(2);
    setPlaying(false);
  };

  return (
    <figure className="og-card" data-og-figure="scene">
      <div className="og-card-head">
        <div className="og-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('Interactive Opening Gap (108–120) & CISD (112) Stage (Synthetic)')}</span>
        </div>
        <span className="og-badge">{t('Step-by-Step Replay')}</span>
      </div>

      {!staticOnly && (
        <div className="og-stage-controls">
          <div className="og-btn-row">
            {(['ce-reject', 'cisd-full-fill', 'untouched-away'] as OgMode[]).map((m) => (
              <button
                key={m}
                type="button"
                className={`og-btn ${mode === m ? 'is-active' : ''}`}
                onClick={() => selectMode(m)}
              >
                {t(OG_BRANCHES[m].label)}
              </button>
            ))}
          </div>
          <div className="og-stage-actions">
            <button
              type="button"
              className="og-btn"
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
              className={`og-btn ${playing ? 'is-active' : ''}`}
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? t('Pause replay') : t('Play replay')}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="og-btn"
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
              className="og-btn"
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
        <div className="og-step-pills">
          {branch.stageTitles.map((title, idx) => (
            <button
              key={title}
              type="button"
              className={`og-step-pill ${stepIndex === idx ? 'is-active' : stepIndex > idx ? 'is-done' : ''}`}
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
        className="og-svg-stage"
        role="img"
        aria-label={t('Animated candlestick replay of the 108–120 opening gap showing 114 CE rejection, 112 CISD full traversal to 120, and an untouched gap drop')}
      >
        <rect x="0" y="0" width={width} height={height} rx="8" fill="var(--rr-paper)" stroke="var(--og-border)" />
        <rect x={padL} y="20" width={plotW} height="240" rx="6" fill="color-mix(in srgb, #059669 4%, var(--rr-paper))" stroke="var(--og-border)" />

        <rect x={padL} y={mapY(120)} width={plotW} height={mapY(108) - mapY(120)} fill="#0891b214" stroke="#0891b2" />
        <line x1={padL} y1={mapY(114)} x2={padL + plotW} y2={mapY(114)} stroke="#d97706" strokeWidth="1.3" strokeDasharray="4 3" />
        <text x={padL + 8} y={mapY(114) - 4} fill="#d97706" fontSize="9" fontWeight="700" className="mono">
          {t('CE 114')}
        </text>
        <line x1={padL} y1={mapY(112)} x2={padL + plotW} y2={mapY(112)} stroke="#7c3aed" strokeWidth="1.2" strokeDasharray="3 3" />
        <text x={padL + plotW - 6} y={mapY(112) + 11} textAnchor="end" fill="#7c3aed" fontSize="9" fontWeight="700" className="mono">
          {t('CISD Open 112')}
        </text>

        {branch.bars.slice(0, visibleCount).map((b, idx) => {
          const cx = padL + idx * colW + colW / 2;
          const bull = b.c >= b.o;
          const fill = bull ? '#059669' : '#e11d48';
          const top = mapY(Math.max(b.o, b.c));
          const bot = mapY(Math.min(b.o, b.c));
          return (
            <g key={b.t} className="og-candle-enter">
              <line x1={cx} y1={mapY(b.h)} x2={cx} y2={mapY(b.l)} stroke="var(--og-ink)" strokeWidth="1.6" />
              <rect x={cx - 11} y={top} width="22" height={Math.max(5, bot - top)} rx="2" fill={fill} />
              <text x={cx} y={height - 10} textAnchor="middle" fill="var(--og-muted)" fontSize="9.5" className="mono">
                {b.t}
              </text>
            </g>
          );
        })}

        <rect x={padL + plotW + 10} y="28" width="156" height="44" rx="5" fill="#0891b2" />
        <text x={padL + plotW + 88} y="46" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700" className="mono">
          {t('RTH Gap: 108–120')}
        </text>
        <text x={padL + plotW + 88} y="62" textAnchor="middle" fill="#ffffff" fontSize="9">
          {t('CE 114 (50%)')}
        </text>

        <rect x={padL + plotW + 10} y="88" width="156" height="48" rx="5" fill={mode === 'cisd-full-fill' && stepIndex >= 1 ? '#059669' : '#d97706'} />
        <text x={padL + plotW + 88} y="108" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700" className="mono">
          {activeBar.t} {t('Close')}: {activeBar.c.toFixed(1)}
        </text>
        <text x={padL + plotW + 88} y="124" textAnchor="middle" fill="#ffffff" fontSize="9">
          {t(branch.stageTitles[stepIndex])}
        </text>
      </svg>

      <div className="og-stage-desc">
        <strong>{t(branch.stageTitles[stepIndex])}</strong>
        <span>{t(branch.stageNotes[stepIndex])}</span>
      </div>

      <figcaption className="og-caption">
        {t('Separate half-gap CE touches from full 120 traversals, and verify whether price closes past the 112 CISD run open.')}
      </figcaption>
    </figure>
  );
};
