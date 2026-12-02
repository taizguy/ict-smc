import React, { useEffect, useState } from 'react';
import { Box, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type CotMode = 'oi-expanding' | 'oi-falling' | 'contract-roll';

interface CotBar {
  w: string;
  o: number;
  h: number;
  l: number;
  c: number;
  oi: number;
  commNet: number;
  rollAlert?: boolean;
}

const COT_BRANCHES: Record<
  CotMode,
  {
    label: string;
    bars: CotBar[];
    stageTitles: [string, string, string, string];
    stageNotes: [string, string, string, string];
  }
> = {
  'oi-expanding': {
    label: 'Rising Price + Rising OI',
    bars: [
      { w: 'W1', o: 102, h: 107, l: 101, c: 106, oi: 42, commNet: 18 },
      { w: 'W2', o: 106, h: 111, l: 105, c: 110, oi: 56, commNet: 26 },
      { w: 'W3', o: 110, h: 116, l: 109, c: 115, oi: 72, commNet: 32 },
      { w: 'W4', o: 115, h: 121, l: 114, c: 120, oi: 88, commNet: 28 },
      { w: 'W5', o: 120, h: 126, l: 119, c: 125, oi: 96, commNet: 24 },
      { w: 'W6', o: 125, h: 130, l: 123, c: 129, oi: 104, commNet: 20 },
    ],
    stageTitles: ['1. Tue Snapshot Lag', '2. Expanding Contracts', '3. Fact vs. Motive', '4. Context Only'],
    stageNotes: [
      'Stage 1: CFTC captures positioning at Tuesday close, releasing it Friday 15:30 ET — wait for public Friday availability before backtesting.',
      'Stage 2: As weekly candles step higher from W1 to W3, aggregate Open Interest grows from 42k to 72k contracts.',
      'Stage 3: Rising OI measures additional active contracts (equal buyer & seller sides); it cannot prove which category initiated.',
      'Stage 4: Combine rising participation context with higher-timeframe structure and invalidation stops rather than using COT alone as an entry.',
    ],
  },
  'oi-falling': {
    label: 'Rising Price + Falling OI',
    bars: [
      { w: 'W1', o: 104, h: 110, l: 103, c: 109, oi: 92, commNet: 22 },
      { w: 'W2', o: 109, h: 115, l: 108, c: 114, oi: 78, commNet: 14 },
      { w: 'W3', o: 114, h: 120, l: 113, c: 118, oi: 62, commNet: 4 },
      { w: 'W4', o: 118, h: 122, l: 114, c: 116, oi: 48, commNet: -8 },
      { w: 'W5', o: 116, h: 117, l: 109, c: 110, oi: 41, commNet: -14 },
      { w: 'W6', o: 110, h: 112, l: 106, c: 108, oi: 38, commNet: -16 },
    ],
    stageTitles: ['1. Early OI Baseline', '2. Advance on Shrinking OI', '3. Covering Inference', '4. Require Structure'],
    stageNotes: [
      'Stage 1: W1–W2 starts with elevated aggregate Open Interest (92k contracts) as price pushes into weekly resistance.',
      'Stage 2: Price rallies toward W3 (120) while Open Interest contracts steadily from 92k down to 62k.',
      'Stage 3: Analysts often interpret rising price + falling OI as short covering or position reduction rather than aggressive fresh buying.',
      'Stage 4: Falling OI does not force an immediate top — require a weekly/daily MSS reversal before acting on any bearish thesis.',
    ],
  },
  'contract-roll': {
    label: 'Contract Roll Shift',
    bars: [
      { w: 'W1', o: 110, h: 114, l: 109, c: 113, oi: 94, commNet: 12 },
      { w: 'W2', o: 113, h: 117, l: 112, c: 116, oi: 90, commNet: 10 },
      { w: 'W3', o: 116, h: 118, l: 114, c: 117, oi: 54, commNet: 8, rollAlert: true },
      { w: 'W4', o: 117, h: 120, l: 115, c: 119, oi: 24, commNet: 6, rollAlert: true },
      { w: 'W5', o: 119, h: 122, l: 118, c: 121, oi: 98, commNet: 14, rollAlert: true },
      { w: 'W6', o: 121, h: 125, l: 120, c: 124, oi: 102, commNet: 16 },
    ],
    stageTitles: ['1. Active Front Month', '2. Expiry Unwind Drops OI', '3. Roll Into Next Contract', '4. Align Data Basis'],
    stageNotes: [
      'Stage 1: In W1–W2, the active futures contract maintains stable price structure and ~90k open contracts.',
      'Stage 2: During quarterly roll week W3–W4, single-contract OI plunges from 90k to 24k even though price never collapsed.',
      'Stage 3: By W5, open interest jumps back to 98k in the next maturity contract — a roll transfer, not panic liquidation.',
      'Stage 4: Always verify aggregate vs. single-maturity OI and match your reporting basis against the exact futures chart displayed.',
    ],
  },
};

export const CotReportsScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<CotMode>('oi-expanding');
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

  const branch = COT_BRANCHES[mode];
  const visibleCount = [2, 3, 5, 6][stepIndex] ?? 6;
  const cursorIdx = Math.min(visibleCount - 1, 5);
  const width = 720;
  const height = 330;
  const padL = 56;
  const padR = 178;
  const plotW = width - padL - padR;
  const colW = plotW / 6;

  // Top Pane (y=24..166): Weekly Price OHLC (98..132)
  const mapPriceY = (p: number) => 24 + ((132 - p) / (132 - 98)) * 142;
  // Bottom Pane (y=192..294): Open Interest (0..115k)
  const mapOiH = (oi: number) => Math.max(6, (oi / 115) * 96);

  const activeBar = branch.bars[cursorIdx];

  const selectMode = (next: CotMode) => {
    setMode(next);
    setStepIndex(2);
    setPlaying(false);
  };

  return (
    <figure className="cot-card" data-cot-figure="scene">
      <div className="cot-card-head">
        <div className="cot-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('Interactive Weekly Price & Open Interest Stage (Synthetic)')}</span>
        </div>
        <span className="cot-badge">{t('Step-by-Step Replay')}</span>
      </div>

      {!staticOnly && (
        <div className="cot-stage-controls">
          <div className="cot-btn-row">
            {(['oi-expanding', 'oi-falling', 'contract-roll'] as CotMode[]).map((m) => (
              <button
                key={m}
                type="button"
                className={`cot-btn ${mode === m ? 'is-active' : ''}`}
                onClick={() => selectMode(m)}
              >
                {t(COT_BRANCHES[m].label)}
              </button>
            ))}
          </div>
          <div className="cot-stage-actions">
            <button
              type="button"
              className="cot-btn"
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
              className={`cot-btn ${playing ? 'is-active' : ''}`}
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? t('Pause replay') : t('Play replay')}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="cot-btn"
              onClick={() => {
                setPlaying(false);
                setStepIndex((s) => Math.min(3, s + 1));
              }}
              aria-label={t('Next stage')}
            >
              <SkipForward size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="cot-btn"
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
        <div className="cot-step-pills">
          {branch.stageTitles.map((title, idx) => (
            <button
              key={title}
              type="button"
              className={`cot-step-pill ${stepIndex === idx ? 'is-active' : stepIndex > idx ? 'is-done' : ''}`}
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
        className="cot-svg-stage"
        role="img"
        aria-label={t('Animated dual-panel chart comparing weekly price candlesticks with aggregate Open Interest histogram bars across rising OI, falling OI, and contract-roll transfer')}
      >
        <rect x="0" y="0" width={width} height={height} rx="8" fill="var(--rr-paper)" stroke="var(--cot-border)" />

        {/* Price Pane & OI Pane */}
        <rect x={padL} y="20" width={plotW} height="150" rx="6" fill="color-mix(in srgb, #0891b2 4%, var(--rr-paper))" stroke="var(--cot-border)" />
        <rect x={padL} y="186" width={plotW} height="110" rx="6" fill="color-mix(in srgb, #7c3aed 4%, var(--rr-paper))" stroke="var(--cot-border)" />

        <text x="10" y="96" fill="#0891b2" fontSize="10" fontWeight="700">{t('Price')}</text>
        <text x="10" y="244" fill="#7c3aed" fontSize="10" fontWeight="700">{t('OI')}</text>

        {/* Active Week Cursor */}
        <line
          x1={padL + cursorIdx * colW + colW / 2}
          y1="20"
          x2={padL + cursorIdx * colW + colW / 2}
          y2="296"
          stroke="var(--cot-amber)"
          strokeWidth="1.4"
          strokeDasharray="3 3"
          opacity="0.7"
        />

        {/* Weekly Candlesticks + OI Bars */}
        {branch.bars.slice(0, visibleCount).map((b, idx) => {
          const cx = padL + idx * colW + colW / 2;
          const bull = b.c >= b.o;
          const pFill = bull ? '#059669' : '#e11d48';
          const top = mapPriceY(Math.max(b.o, b.c));
          const bot = mapPriceY(Math.min(b.o, b.c));
          const oiH = mapOiH(b.oi);
          const oiFill = b.rollAlert ? '#d97706' : '#7c3aed';
          return (
            <g key={b.w} className="cot-candle-enter">
              <line x1={cx} y1={mapPriceY(b.h)} x2={cx} y2={mapPriceY(b.l)} stroke="var(--cot-ink)" strokeWidth="1.6" />
              <rect x={cx - 10} y={top} width="20" height={Math.max(5, bot - top)} rx="2" fill={pFill} />
              <rect x={cx - 12} y={292 - oiH} width="24" height={oiH} rx="3" fill={oiFill} opacity="0.85" />
              <text x={cx} y={286 - oiH} textAnchor="middle" fill={oiFill} fontSize="8.8" fontWeight="700" className="mono">
                {b.oi}k
              </text>
              <text x={cx} y={height - 12} textAnchor="middle" fill="var(--cot-muted)" fontSize="9.5" className="mono">
                {b.w}
              </text>
            </g>
          );
        })}

        {/* Right Margin Live Telemetry Cards */}
        <g>
          <rect x={padL + plotW + 10} y="28" width="158" height="42" rx="5" fill="#0e7490" />
          <text x={padL + plotW + 89} y="46" textAnchor="middle" fill="#ffffff" fontSize="9.8" fontWeight="700" className="mono">
            {t('Tue Data -> Fri 15:30 ET')}
          </text>
          <text x={padL + plotW + 89} y="61" textAnchor="middle" fill="#ffffff" fontSize="9">
            {t('Respect release delay')}
          </text>
        </g>
        <g>
          <rect x={padL + plotW + 10} y="192" width="158" height="44" rx="5" fill={activeBar.rollAlert ? '#b45309' : '#6d28d9'} />
          <text x={padL + plotW + 89} y="211" textAnchor="middle" fill="#ffffff" fontSize="9.8" fontWeight="700" className="mono">
            {activeBar.w} {t('OI')}: {activeBar.oi}k
          </text>
          <text x={padL + plotW + 89} y="227" textAnchor="middle" fill="#ffffff" fontSize="9">
            {activeBar.rollAlert ? t('Roll transfer warning') : `${t('Comm Net')}: ${activeBar.commNet >= 0 ? `+${activeBar.commNet}k` : `${activeBar.commNet}k`}`}
          </text>
        </g>
      </svg>

      <div className="cot-stage-desc">
        <strong>{t(branch.stageTitles[stepIndex])}</strong>
        <span>{t(branch.stageNotes[stepIndex])}</span>
      </div>

      <figcaption className="cot-caption">
        {t('Upper pane tracks weekly price closes; lower pane tracks contract Open Interest—showing why falling OI or quarterly rolls never confirm trader intent alone.')}
      </figcaption>
    </figure>
  );
};
