import React, { useEffect, useState } from 'react';
import { Box, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type OrMode = 'acceptance-above' | 'rejection-below' | 'unresolved-chop';

interface OrBar {
  t: string;
  o: number;
  h: number;
  l: number;
  c: number;
}

const OR_BRANCHES: Record<
  OrMode,
  {
    label: string;
    bars: OrBar[];
    stageTitles: [string, string, string, string];
    stageNotes: [string, string, string, string];
  }
> = {
  'acceptance-above': {
    label: 'Sustained Acceptance (>106)',
    bars: [
      { t: '09:30', o: 100, h: 102, l: 98.5, c: 101.5 },
      { t: '09:40', o: 101.5, h: 103, l: 98, c: 102.5 },
      { t: '09:52', o: 102.5, h: 106, l: 102, c: 105.5 },
      { t: '10:00', o: 105.5, h: 107.2, l: 105, c: 107.0 },
      { t: '10:15', o: 107.0, h: 107.5, l: 105.8, c: 106.8 },
      { t: '10:30', o: 106.8, h: 109.4, l: 106.4, c: 109.0 },
    ],
    stageTitles: ['1. 09:30 Open (100)', '2. 09:52 High (106)', '3. 10:00 Break (107)', '4. Sustained Hold'],
    stageNotes: [
      'Stage 1: 09:30 opens at 100 and rotates 98–103 by 09:40; final range is still developing.',
      'Stage 2: 09:52 expands to 106; at 10:00 the opening range freezes at 98–106 (midpoint 102).',
      'Stage 3: Post-10:00 pushes to 107 and closes above the frozen 106 upper boundary.',
      'Stage 4: Price retests 105.8–106.4 and continues to 109.0—consistent with acceptance above 106.',
    ],
  },
  'rejection-below': {
    label: 'False-Break Rejection (<106)',
    bars: [
      { t: '09:30', o: 100, h: 102, l: 98.5, c: 101.5 },
      { t: '09:40', o: 101.5, h: 103, l: 98, c: 102.5 },
      { t: '09:52', o: 102.5, h: 106, l: 102, c: 105.5 },
      { t: '10:00', o: 105.5, h: 107.2, l: 104.2, c: 104.6 },
      { t: '10:15', o: 104.6, h: 105.0, l: 101.6, c: 102.0 },
      { t: '10:30', o: 102.0, h: 102.4, l: 98.4, c: 99.0 },
    ],
    stageTitles: ['1. 09:30 Open (100)', '2. 09:52 High (106)', '3. 107 Wick Snapback', '4. Midpoint & Low Test'],
    stageNotes: [
      'Stage 1: Same 09:30 open at 100 and 09:40 span 98–103.',
      'Stage 2: 09:52 reaches 106, freezing the 10:00 range at 98–106 with midpoint 102.',
      'Stage 3: Price pokes to 107.2 above 106, then closes back down at 104.6 inside the frozen box.',
      'Stage 4: Follow-through breaks back through midpoint 102 toward the 98 lower boundary.',
    ],
  },
  'unresolved-chop': {
    label: 'Unresolved Inside Range',
    bars: [
      { t: '09:30', o: 100, h: 102, l: 98.5, c: 101.5 },
      { t: '09:40', o: 101.5, h: 103, l: 98, c: 102.5 },
      { t: '09:52', o: 102.5, h: 106, l: 102, c: 104.8 },
      { t: '10:00', o: 104.8, h: 105.4, l: 101.2, c: 102.0 },
      { t: '10:15', o: 102.0, h: 104.2, l: 100.6, c: 103.5 },
      { t: '10:30', o: 103.5, h: 104.0, l: 101.4, c: 102.2 },
    ],
    stageTitles: ['1. 09:30 Open (100)', '2. Freeze 98–106', '3. Midpoint Rotation', '4. Stand Aside'],
    stageNotes: [
      'Stage 1: Early morning prints 98–103 while the window remains open.',
      'Stage 2: 09:52 reaches 106 and 10:00 freezes the 98–106 interval (midpoint 102).',
      'Stage 3: Post-10:00 candles cross 102 repeatedly without touching 98 or breaking 106.',
      'Stage 4: Unresolved balance—treat no-trade as a valid result rather than forcing a breakout.',
    ],
  },
};

export const OpeningRangeScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<OrMode>('acceptance-above');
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

  const branch = OR_BRANCHES[mode];
  const visibleCount = [2, 3, 4, 6][stepIndex] ?? 6;
  const cursorIdx = Math.min(visibleCount - 1, 5);
  const width = 720;
  const height = 290;
  const padL = 52;
  const padR = 176;
  const plotW = width - padL - padR;
  const colW = plotW / 6;

  const mapY = (p: number) => 24 + ((111 - p) / (111 - 96)) * 232;
  const activeBar = branch.bars[cursorIdx];

  const selectMode = (next: OrMode) => {
    setMode(next);
    setStepIndex(2);
    setPlaying(false);
  };

  return (
    <figure className="or-card" data-or-figure="scene">
      <div className="or-card-head">
        <div className="or-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('Interactive 09:30–10:00 Freeze & Post-10:00 Response Stage (Synthetic)')}</span>
        </div>
        <span className="or-badge">{t('Step-by-Step Replay')}</span>
      </div>

      {!staticOnly && (
        <div className="or-stage-controls">
          <div className="or-btn-row">
            {(['acceptance-above', 'rejection-below', 'unresolved-chop'] as OrMode[]).map((m) => (
              <button
                key={m}
                type="button"
                className={`or-btn ${mode === m ? 'is-active' : ''}`}
                onClick={() => selectMode(m)}
              >
                {t(OR_BRANCHES[m].label)}
              </button>
            ))}
          </div>
          <div className="or-stage-actions">
            <button
              type="button"
              className="or-btn"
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
              className={`or-btn ${playing ? 'is-active' : ''}`}
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? t('Pause replay') : t('Play replay')}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="or-btn"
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
              className="or-btn"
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
        <div className="or-step-pills">
          {branch.stageTitles.map((title, idx) => (
            <button
              key={title}
              type="button"
              className={`or-step-pill ${stepIndex === idx ? 'is-active' : stepIndex > idx ? 'is-done' : ''}`}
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
        className="or-svg-stage"
        role="img"
        aria-label={t('Animated candlestick replay showing the 09:30–10:00 range developing to 98–106, freezing at 10:00, and resolving into acceptance, rejection, or unresolved balance')}
      >
        <rect x="0" y="0" width={width} height={height} rx="8" fill="var(--rr-paper)" stroke="var(--or-border)" />
        <rect x={padL} y="20" width={plotW} height="240" rx="6" fill="color-mix(in srgb, #0891b2 4%, var(--rr-paper))" stroke="var(--or-border)" />

        {/* Frozen 98–106 box once stepIndex >= 1 */}
        {stepIndex >= 1 && (
          <rect
            x={padL}
            y={mapY(106)}
            width={plotW}
            height={mapY(98) - mapY(106)}
            fill="#0891b214"
            stroke="#0891b2"
            strokeDasharray={stepIndex >= 2 ? undefined : '4 3'}
          />
        )}
        <line x1={padL} y1={mapY(102)} x2={padL + plotW} y2={mapY(102)} stroke="#d97706" strokeWidth="1.2" strokeDasharray="4 3" />
        <text x={padL + 8} y={mapY(102) - 4} fill="#d97706" fontSize="9" fontWeight="700" className="mono">
          {t('Midpoint 102')}
        </text>

        {branch.bars.slice(0, visibleCount).map((b, idx) => {
          const cx = padL + idx * colW + colW / 2;
          const bull = b.c >= b.o;
          const fill = bull ? '#059669' : '#e11d48';
          const top = mapY(Math.max(b.o, b.c));
          const bot = mapY(Math.min(b.o, b.c));
          return (
            <g key={b.t} className="or-candle-enter">
              <line x1={cx} y1={mapY(b.h)} x2={cx} y2={mapY(b.l)} stroke="var(--or-ink)" strokeWidth="1.6" />
              <rect x={cx - 11} y={top} width="22" height={Math.max(5, bot - top)} rx="2" fill={fill} />
              <text x={cx} y={height - 10} textAnchor="middle" fill="var(--or-muted)" fontSize="9.5" className="mono">
                {b.t}
              </text>
            </g>
          );
        })}

        <rect x={padL + plotW + 10} y="28" width="156" height="44" rx="5" fill={stepIndex >= 2 ? '#0891b2' : '#d97706'} />
        <text x={padL + plotW + 88} y="46" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700">
          {stepIndex >= 2 ? t('Frozen: 98–106') : t('Developing Range')}
        </text>
        <text x={padL + plotW + 88} y="62" textAnchor="middle" fill="#ffffff" fontSize="9">
          {stepIndex >= 2 ? t('10:00 ET locked') : t('Wait for 10:00 close')}
        </text>

        <rect x={padL + plotW + 10} y="88" width="156" height="48" rx="5" fill="#059669" />
        <text x={padL + plotW + 88} y="108" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700" className="mono">
          {activeBar.t} {t('Close')}: {activeBar.c.toFixed(1)}
        </text>
        <text x={padL + plotW + 88} y="124" textAnchor="middle" fill="#ffffff" fontSize="9">
          {t(branch.stageTitles[stepIndex])}
        </text>
      </svg>

      <div className="or-stage-desc">
        <strong>{t(branch.stageTitles[stepIndex])}</strong>
        <span>{t(branch.stageNotes[stepIndex])}</span>
      </div>

      <figcaption className="or-caption">
        {t('Freeze the 98–106 boundaries at 10:00 ET before classifying later bars as acceptance, rejection, or unresolved chop.')}
      </figcaption>
    </figure>
  );
};
