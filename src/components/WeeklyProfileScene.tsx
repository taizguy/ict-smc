import React, { useEffect, useState } from 'react';
import { Box, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type WpMode = 'classic-expansion' | 'midweek-reversal' | 'pre-nfp-compression';

interface WpDayBar {
  day: string;
  o: number;
  h: number;
  l: number;
  c: number;
}

const WP_BRANCHES: Record<
  WpMode,
  {
    label: string;
    bars: WpDayBar[];
    stageTitles: [string, string, string, string];
    stageNotes: [string, string, string, string];
  }
> = {
  'classic-expansion': {
    label: 'Classic Tue LOW Expansion',
    bars: [
      { day: 'Mon', o: 108, h: 112, l: 105, c: 107 },
      { day: 'Tue', o: 107, h: 115, l: 102, c: 114 },
      { day: 'Wed', o: 114, h: 122, l: 112, c: 121 },
      { day: 'Thu', o: 121, h: 128, l: 118, c: 126 },
      { day: 'Fri', o: 126, h: 129, l: 121, c: 123 },
    ],
    stageTitles: ['1. Sun/Mon Open 108', '2. Tue Sweep 102 -> Close 114', '3. Wed–Thu Expansion', '4. Fri Trim -> 123'],
    stageNotes: [
      'Stage 1: Weekly Open sits at 108 while Monday trades cleanly between 105 and 112.',
      'Stage 2: Tuesday dips below 105 to 102 (possible LOW) and closes strongly back at 114.',
      'Stage 3: Wednesday and Thursday carry price through 122 toward 128.',
      'Stage 4: Friday stalls at 129 and trims slightly to close near 123.',
    ],
  },
  'midweek-reversal': {
    label: 'Wednesday Midweek Reversal',
    bars: [
      { day: 'Mon', o: 110, h: 116, l: 108, c: 115 },
      { day: 'Tue', o: 115, h: 123, l: 114, c: 122 },
      { day: 'Wed', o: 122, h: 127, l: 111, c: 113 },
      { day: 'Thu', o: 113, h: 115, l: 104, c: 105 },
      { day: 'Fri', o: 105, h: 108, l: 101, c: 103 },
    ],
    stageTitles: ['1. Mon–Tue Rally', '2. Wed 127 Catalyst Reversal', '3. Thu Breakdown Below 108', '4. Fri Close at 103'],
    stageNotes: [
      'Stage 1: Monday and Tuesday expand steadily upward from 110 to 122.',
      'Stage 2: Wednesday sweeps 127 (HOW) around a midweek release and closes down at 113.',
      'Stage 3: Calling Tuesday a guaranteed bullish low fails as Thursday breaks Monday’s 108 low.',
      'Stage 4: Weekly candle resolves red near 103—Wednesday, not Tuesday, set the weekly high.',
    ],
  },
  'pre-nfp-compression': {
    label: 'Pre-NFP Compression -> Fri',
    bars: [
      { day: 'Mon', o: 112, h: 115, l: 109, c: 113 },
      { day: 'Tue', o: 113, h: 116, l: 110, c: 111 },
      { day: 'Wed', o: 111, h: 115, l: 109, c: 114 },
      { day: 'Thu', o: 114, h: 116, l: 110, c: 112 },
      { day: 'Fri', o: 112, h: 127, l: 111, c: 125 },
    ],
    stageTitles: ['1. Tight Mon–Tue Band', '2. Wed–Thu Overlapping Range', '3. Fri 08:30 NFP Break', '4. Late-Week Range Built'],
    stageNotes: [
      'Stage 1: Monday and Tuesday hold inside a compressed 109–116 weekly range.',
      'Stage 2: Wednesday and Thursday whipsaw between 109 and 116 without directional expansion.',
      'Stage 3: Friday 08:30 ET payroll data releases volatility above 116 toward 127.',
      'Stage 4: Friday generates most of the weekly body—illustrating why calendar context comes first.',
    ],
  },
};

export const WeeklyProfileScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<WpMode>('classic-expansion');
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

  const branch = WP_BRANCHES[mode];
  const visibleBars =
    stepIndex === 0 ? 1 : stepIndex === 1 ? 2 : stepIndex === 2 ? 4 : branch.bars.length;

  const yMap = (price: number) => 196 - ((price - 98) / 34) * 150;
  const openPrice = branch.bars[0].o;

  return (
    <figure className="wp-card" data-wp-figure="scene">
      <div className="wp-card-head">
        <div className="wp-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('Motion Study: 5-Day Candlestick Construction Stage')}</span>
        </div>
        <span className="wp-badge">{t('Play / Step / Switch Branch')}</span>
      </div>

      {!staticOnly && (
        <div className="wp-stage-wrap">
          <div className="wp-btn-row" role="group" aria-label={t('Select weekly profile scenario')}>
            {(Object.keys(WP_BRANCHES) as WpMode[]).map((k) => (
              <button
                key={k}
                type="button"
                className="wp-btn"
                aria-pressed={mode === k}
                onClick={() => {
                  setMode(k);
                  setStepIndex(0);
                }}
              >
                {t(WP_BRANCHES[k].label)}
              </button>
            ))}
          </div>

          <div className="wp-btn-row" role="group" aria-label={t('Animation playback controls')}>
            <button
              type="button"
              className="wp-btn"
              onClick={() => setPlaying((p) => !p)}
              aria-pressed={playing}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button
              type="button"
              className="wp-btn"
              onClick={() => {
                setPlaying(false);
                setStepIndex((s) => (s + 3) % 4);
              }}
            >
              <SkipBack size={14} aria-hidden="true" />
              <span>{t('Step Back')}</span>
            </button>
            <button
              type="button"
              className="wp-btn"
              onClick={() => {
                setPlaying(false);
                setStepIndex((s) => (s + 1) % 4);
              }}
            >
              <SkipForward size={14} aria-hidden="true" />
              <span>{t('Step Forward')}</span>
            </button>
            <button
              type="button"
              className="wp-btn"
              onClick={() => {
                setPlaying(false);
                setStepIndex(0);
              }}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        </div>
      )}

      <div className="wp-stage-tabs" role="tablist" aria-label={t('Weekly progression stages')}>
        {branch.stageTitles.map((title, idx) => (
          <button
            key={title}
            type="button"
            role="tab"
            aria-selected={stepIndex === idx}
            className={`wp-stage-tab${stepIndex === idx ? ' active' : ''}`}
            onClick={() => {
              if (staticOnly) return;
              setPlaying(false);
              setStepIndex(idx);
            }}
          >
            {t(title)}
          </button>
        ))}
      </div>

      <svg
        viewBox="0 0 720 230"
        className="wp-scene-svg"
        role="img"
        aria-label={t('3D-styled isometric five-day weekly candlestick progression comparing expansion, midweek reversal, and Friday NFP compression')}
      >
        <defs>
          <linearGradient id="wpGridFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--wp-accent)" stopOpacity="0.06" />
            <stop offset="100%" stopColor="var(--wp-accent)" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect x="0" y="0" width="720" height="230" fill="url(#wpGridFade)" />

        {[105, 115, 125].map((lv) => (
          <g key={lv}>
            <line x1="60" y1={yMap(lv)} x2="660" y2={yMap(lv)} stroke="var(--wp-border)" strokeDasharray="3 4" />
            <text x="48" y={yMap(lv) + 3} textAnchor="end" fill="var(--wp-muted)" fontSize="9.5" className="mono">
              {lv}
            </text>
          </g>
        ))}

        {/* Weekly Open dashed anchor */}
        <line
          x1="60"
          y1={yMap(openPrice)}
          x2="650"
          y2={yMap(openPrice)}
          stroke="var(--wp-accent)"
          strokeWidth="1.5"
          strokeDasharray="6 4"
        />
        <text x="650" y={yMap(openPrice) - 6} textAnchor="end" fill="var(--wp-accent)" fontSize="9.2" className="mono">
          {t('Weekly Open')}
        </text>

        {branch.bars.slice(0, visibleBars).map((bar, i) => {
          const x = 115 + i * 110;
          const bull = bar.c >= bar.o;
          const color = bull ? '#059669' : '#e11d48';
          const sideColor = bull ? '#047857' : '#be123c';
          const yTop = yMap(Math.max(bar.o, bar.c));
          const yBot = yMap(Math.min(bar.o, bar.c));
          const bodyH = Math.max(8, yBot - yTop);
          return (
            <g key={bar.day}>
              <line x1={x} y1={yMap(bar.h)} x2={x} y2={yMap(bar.l)} stroke={color} strokeWidth="2.5" />
              <rect x={x - 16} y={yTop} width="26" height={bodyH} rx="2" fill={color} />
              <polygon
                points={`${x + 10},${yTop} ${x + 18},${yTop - 5} ${x + 18},${yTop + bodyH - 5} ${x + 10},${yTop + bodyH}`}
                fill={sideColor}
                opacity="0.88"
              />
              <polygon
                points={`${x - 16},${yTop} ${x - 8},${yTop - 5} ${x + 18},${yTop - 5} ${x + 10},${yTop}`}
                fill={color}
                opacity="0.72"
              />
              <text x={x} y="216" textAnchor="middle" fill="var(--wp-ink)" fontSize="10.2" fontWeight="600">
                {t(bar.day)}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="wp-note">{t(branch.stageNotes[stepIndex])}</div>
      <figcaption className="wp-caption">
        {t('Switch branches above to watch how the same early Monday–Tuesday start diverges between classic expansion, midweek reversal, and Friday NFP compression.')}
      </figcaption>
    </figure>
  );
};
