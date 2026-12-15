import React, { useEffect, useId, useState } from 'react';
import { BookOpen, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type IdmMode = 'bullish-idm-ob' | 'bearish-idm-fvg' | 'failed-idm-run';
type QuizChoice = 'idm' | 'poi' | null;

interface IdmBar {
  label: string;
  o: number;
  h: number;
  l: number;
  c: number;
}

const IDM_BRANCHES: Record<
  IdmMode,
  {
    label: string;
    idmPrice: number;
    poiLow: number;
    poiHigh: number;
    bars: IdmBar[];
    stageTitles: [string, string, string, string];
    stageNotes: [string, string, string, string];
  }
> = {
  'bullish-idm-ob': {
    label: 'Bullish IDM Sweep -> OB',
    idmPrice: 110.5,
    poiLow: 102.0,
    poiHigh: 104.0,
    bars: [
      { label: 'C1', o: 102.2, h: 106.5, l: 101.8, c: 106.0 },
      { label: 'C2', o: 106.0, h: 116.0, l: 105.6, c: 115.2 },
      { label: 'C3', o: 115.2, h: 115.5, l: 110.5, c: 111.8 },
      { label: 'C4', o: 111.8, h: 113.8, l: 111.2, c: 113.0 },
      { label: 'C5', o: 113.0, h: 113.2, l: 102.8, c: 104.6 },
      { label: 'C6', o: 104.6, h: 114.2, l: 104.2, c: 113.6 },
    ],
    stageTitles: ['1. Impulse + Extreme OB', '2. Minor IDM Shelf', '3. IDM Sweep into OB', '4. Bullish MSS'],
    stageNotes: [
      'Stage 1: C1–C2 establish a bullish impulse from the 102.00–104.00 Order Block up to 116.00.',
      'Stage 2: C3–C4 print a valid pullback to 110.50, creating an internal inducement shelf above the deeper OB.',
      'Stage 3: C5 sweeps below 110.50, tags 102.80 inside the 102–104 OB, and closes back above 104.00.',
      'Stage 4: C6 displaces upward through 113.80, confirming a bullish Market Structure Shift after the sweep.',
    ],
  },
  'bearish-idm-fvg': {
    label: 'Bearish IDM Trap -> FVG',
    idmPrice: 109.5,
    poiLow: 115.5,
    poiHigh: 117.5,
    bars: [
      { label: 'C1', o: 117.2, h: 118.0, l: 112.4, c: 113.0 },
      { label: 'C2', o: 113.0, h: 113.4, l: 103.0, c: 103.8 },
      { label: 'C3', o: 103.8, h: 109.5, l: 103.4, c: 108.4 },
      { label: 'C4', o: 108.4, h: 108.9, l: 106.2, c: 106.8 },
      { label: 'C5', o: 106.8, h: 116.8, l: 106.5, c: 115.0 },
      { label: 'C6', o: 115.0, h: 115.4, l: 104.8, c: 105.4 },
    ],
    stageTitles: ['1. Bearish Leg + FVG', '2. Minor High IDM', '3. Sweep into FVG', '4. Bearish MSS'],
    stageNotes: [
      'Stage 1: C1–C2 drive downward from the 115.50–117.50 premium FVG zone down to 103.00.',
      'Stage 2: C3–C4 bounce to 109.50, drawing premature short sellers below the deeper FVG.',
      'Stage 3: C5 clears 109.50 stops, wicks to 116.80 inside the FVG, and closes back below 115.50.',
      'Stage 4: C6 breaks below C4 (106.20), confirming downward delivery after clearing inducement.',
    ],
  },
  'failed-idm-run': {
    label: 'Failed IDM Continuation',
    idmPrice: 110.5,
    poiLow: 102.0,
    poiHigh: 104.0,
    bars: [
      { label: 'C1', o: 102.2, h: 106.5, l: 101.8, c: 106.0 },
      { label: 'C2', o: 106.0, h: 116.0, l: 105.6, c: 115.2 },
      { label: 'C3', o: 115.2, h: 115.5, l: 110.5, c: 111.8 },
      { label: 'C4', o: 111.8, h: 113.8, l: 111.2, c: 113.0 },
      { label: 'C5', o: 113.0, h: 113.2, l: 101.2, c: 101.6 },
      { label: 'C6', o: 101.6, h: 102.8, l: 98.5, c: 99.0 },
    ],
    stageTitles: ['1. Same Bullish Setup', '2. Minor IDM Shelf', '3. Close Below Extreme', '4. Continuation Failure'],
    stageNotes: [
      'Stage 1: Identical starting leg from 102.00–104.00 up to 116.00.',
      'Stage 2: Identical minor pullback to 110.50 attracting early longs.',
      'Stage 3: C5 clears 110.50 AND closes decisively at 101.60 below the entire 102.00 Order Block.',
      'Stage 4: C6 continues lower to 99.00—proving why waiting for post-tap MSS protects against catching a failing floor.',
    ],
  },
};

export const InducementScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [mode, setMode] = useState<IdmMode>('bullish-idm-ob');
  const [stepIndex, setStepIndex] = useState<number>(staticOnly ? 3 : 3);
  const [playing, setPlaying] = useState<boolean>(false);
  const [quizChoice, setQuizChoice] = useState<QuizChoice>(null);

  useEffect(() => {
    if (staticOnly) {
      setPlaying(false);
      setStepIndex(3);
    }
  }, [staticOnly]);

  useEffect(() => {
    if (staticOnly || !playing) return;
    const id = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % 4);
    }, 1700);
    return () => window.clearInterval(id);
  }, [playing, staticOnly]);

  const branch = IDM_BRANCHES[mode];
  const visibleCount = staticOnly ? 6 : [2, 4, 5, 6][stepIndex] ?? 6;
  const cursorIdx = Math.min(visibleCount - 1, 5);
  const width = 760;
  const height = 330;
  const padL = 72;
  const padR = 238;
  const plotW = width - padL - padR;
  const colW = plotW / 6;

  const mapY = (p: number) => 56 + ((120 - p) / (120 - 97)) * 226;
  const activeBar = branch.bars[cursorIdx];

  const selectMode = (next: IdmMode) => {
    setMode(next);
    setStepIndex(3);
    setPlaying(false);
    setQuizChoice(null);
  };

  return (
    <figure className="idm-card" data-idm-figure="scene">
      <div className="idm-card-head">
        <div className="idm-card-title">
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Notebook Quiz Stage: Inducement ("The Cheese") vs. True POI')}</span>
        </div>
        <span className="idm-badge">{t('Workbook Active Recall')}</span>
      </div>

      {!staticOnly && (
        <div className="idm-stage-controls">
          <div className="idm-btn-row">
            {(['bullish-idm-ob', 'bearish-idm-fvg', 'failed-idm-run'] as IdmMode[]).map((m) => (
              <button
                key={m}
                type="button"
                className={`idm-btn ${mode === m ? 'is-active' : ''}`}
                onClick={() => selectMode(m)}
              >
                {t(IDM_BRANCHES[m].label)}
              </button>
            ))}
          </div>
          <div className="idm-stage-actions">
            <button
              type="button"
              className="idm-btn"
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
              className={`idm-btn ${playing ? 'is-active' : ''}`}
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? t('Pause replay') : t('Play replay')}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="idm-btn"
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
              className="idm-btn"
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
        <div className="idm-step-pills">
          {branch.stageTitles.map((title, idx) => (
            <button
              key={title}
              type="button"
              className={`idm-pill ${stepIndex === idx ? 'is-active' : ''}`}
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
        className="idm-svg"
        role="img"
        aria-label={t('Notebook Quiz Stage: Inducement ("The Cheese") vs. True POI')}
      >
        <defs>
          <pattern id={`ruled-${uid}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <line x1="0" y1="23.5" x2="24" y2="23.5" stroke="#E2E8F0" strokeWidth="0.9" />
          </pattern>
        </defs>

        {/* Warm ruled-notebook paper canvas */}
        <rect x="6" y="6" width="748" height="318" rx="12" fill="#FFFDF7" stroke="#D6CFC2" strokeWidth="1.2" />
        <rect x="14" y="14" width="732" height="302" rx="8" fill={`url(#ruled-${uid})`} />
        {/* Notebook red vertical margin line + spiral rings */}
        <line x1="48" y1="14" x2="48" y2="316" stroke="#FCA5A5" strokeWidth="1.4" />
        {[46, 102, 158, 214, 270].map((cy) => (
          <circle key={cy} cx="24" cy={cy} r="5.5" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
        ))}

        {/* Notebook Header */}
        <text x="64" y="34" fontSize="10" fontWeight="800" letterSpacing="1.5" fill="#B45309">
          {t('INDUCEMENT NOTEBOOK · FIG. 05 · FIRST PULLBACK = THE CHEESE')}
        </text>
        <rect x="664" y="20" width="66" height="20" rx="10" fill="#FEF3C7" stroke="#F59E0B" />
        <text x="697" y="33.5" fontSize="10" fontWeight="800" textAnchor="middle" fill="#92400E">
          {`0${stepIndex + 1} / 04`}
        </text>

        {/* Deeper Institutional POI Box */}
        <rect
          x={padL}
          y={mapY(branch.poiHigh)}
          width={plotW}
          height={Math.max(14, mapY(branch.poiLow) - mapY(branch.poiHigh))}
          rx="4"
          fill="#06B6D4"
          fillOpacity="0.16"
          stroke="#0891B2"
          strokeWidth="1.3"
        />
        <text x={padL + plotW - 8} y={mapY(branch.poiHigh) + 12} fontSize="9.5" fontWeight="800" textAnchor="end" fill="#0E7490">
          {t('TRUE INSTITUTIONAL POI')}
        </text>

        {/* Inducement Shelf ("The Cheese") */}
        <line
          x1={padL}
          y1={mapY(branch.idmPrice)}
          x2={padL + plotW}
          y2={mapY(branch.idmPrice)}
          stroke="#D97706"
          strokeWidth="1.8"
          strokeDasharray="5 4"
        />
        <rect x={padL + plotW - 174} y={mapY(branch.idmPrice) - 21} width="166" height="16" rx="4" fill="#FEF3C7" stroke="#F59E0B" />
        <text x={padL + plotW - 91} y={mapY(branch.idmPrice) - 10} fontSize="9" fontWeight="800" textAnchor="middle" fill="#92400E">
          {t(`IDM ("THE CHEESE") · ${branch.idmPrice.toFixed(1)}`)}
        </text>

        {/* 2D Candlesticks */}
        {branch.bars.slice(0, visibleCount).map((b, idx) => {
          const cx = padL + idx * colW + colW / 2;
          const bull = b.c >= b.o;
          const fill = bull ? '#10B981' : '#1E293B';
          const stroke = bull ? '#047857' : '#0F172A';
          const top = mapY(Math.max(b.o, b.c));
          const bot = mapY(Math.min(b.o, b.c));
          return (
            <g key={b.label}>
              <line x1={cx} y1={mapY(b.h)} x2={cx} y2={mapY(b.l)} stroke={stroke} strokeWidth="1.7" />
              <rect x={cx - 11} y={top} width="22" height={Math.max(6, bot - top)} rx="2" fill={fill} stroke={stroke} strokeWidth="1.1" />
              <text x={cx} y={304} textAnchor="middle" fill="#64748B" fontSize="9.5" fontWeight="700">
                {b.label}
              </text>
            </g>
          );
        })}

        {/* Highlight circle on C4 (Trap) and C5 (Sweep) */}
        {visibleCount >= 4 && (
          <circle
            cx={padL + 3 * colW + colW / 2}
            cy={mapY(branch.idmPrice)}
            r="15"
            fill="none"
            stroke="#D97706"
            strokeWidth="1.6"
            strokeDasharray="3 3"
          />
        )}

        {/* Right Side: Notebook Quiz & Telemetry Card */}
        <rect x="536" y="54" width="194" height="248" rx="10" fill="#FFFFFF" stroke="#E2D8C5" strokeWidth="1.2" />
        <text x="550" y="76" fontSize="10" fontWeight="800" fill="#0F172A">
          {t('ACTIVE RECALL QUIZ')}
        </text>
        <text x="550" y="92" fontSize="10.2" fontWeight="600" fill="#334155">
          {t('Where do smart traders wait')}
        </text>
        <text x="550" y="109" fontSize="10.2" fontWeight="600" fill="#334155">
          {t('after C3–C4 prints a pullback?')}
        </text>

        {/* Interactive quiz options inside SVG when !staticOnly */}
        <g
          style={{ cursor: staticOnly ? 'default' : 'pointer' }}
          onClick={() => !staticOnly && setQuizChoice('idm')}
        >
          <rect
            x="550"
            y="122"
            width="166"
            height="32"
            rx="6"
            fill={quizChoice === 'idm' ? '#FFE4E6' : '#FFFBEB'}
            stroke={quizChoice === 'idm' ? '#E11D48' : '#F59E0B'}
          />
          <text x="560" y="141.5" fontSize="10" fontWeight="700" fill={quizChoice === 'idm' ? '#BE123C' : '#92400E'}>
            {t('A) Enter early at C4 (IDM)')}
          </text>
        </g>

        <g
          style={{ cursor: staticOnly ? 'default' : 'pointer' }}
          onClick={() => !staticOnly && setQuizChoice('poi')}
        >
          <rect
            x="550"
            y="162"
            width="166"
            height="32"
            rx="6"
            fill={quizChoice === 'poi' || staticOnly ? '#ECFDF5' : '#F8FAFC'}
            stroke={quizChoice === 'poi' || staticOnly ? '#10B981' : '#94A3B8'}
          />
          <text x="560" y="181.5" fontSize="10" fontWeight="700" fill={quizChoice === 'poi' || staticOnly ? '#065F46' : '#0F172A'}>
            {t('B) Wait for IDM sweep -> POI')}
          </text>
        </g>

        <rect
          x="550"
          y="206"
          width="166"
          height="36"
          rx="6"
          fill={quizChoice === 'idm' ? '#FFF1F2' : '#F0FDF4'}
          stroke={quizChoice === 'idm' ? '#FDA4AF' : '#BBF7D0'}
        />
        <text x="558" y="222" fontSize="9.5" fontWeight="800" fill={quizChoice === 'idm' ? '#BE123C' : '#166534'}>
          {quizChoice === 'idm'
            ? t('Trap! C4 is the liquidity fuel.')
            : mode === 'failed-idm-run'
            ? t('Wait for MSS: C5 closed below POI!')
            : t('Correct: Sweep IDM -> Confirm MSS.')}
        </text>
        <text x="558" y="235" fontSize="9" fontWeight="600" fill="#475569">
          {`${activeBar.label} ${t('Close')}: ${activeBar.c.toFixed(1)}`}
        </text>

        <text x="550" y="264" fontSize="9.5" fontWeight="700" fill="#0E7490">
          {`${t('Deeper POI')}: ${branch.poiLow.toFixed(0)}–${branch.poiHigh.toFixed(0)}`}
        </text>
        <text x="550" y="282" fontSize="9" fontWeight="600" fill="#64748B">
          {t('Tap A or B above to test yourself')}
        </text>
      </svg>

      <div className="idm-stage-desc">
        <strong>{t(branch.stageTitles[stepIndex])}</strong>
        <span>{t(branch.stageNotes[stepIndex])}</span>
      </div>

      <figcaption className="idm-caption">
        {t('Toggle between bullish sweep, bearish trap, and failed continuation to see why post-sweep confirmation matters.')}
      </figcaption>
    </figure>
  );
};
