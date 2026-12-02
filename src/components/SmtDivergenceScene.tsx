import React, { useEffect, useState } from 'react';
import { Box, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type SmtMode = 'bearish-smt' | 'bullish-smt' | 'erased-window';

interface SmtCandle {
  t: string;
  o: number;
  h: number;
  l: number;
  c: number;
  tag?: 'anchor' | 'sweep' | 'nonconfirm' | 'catchup' | 'mss';
}

const BRANCH_DATA: Record<
  SmtMode,
  {
    label: string;
    anchorNq: number;
    anchorEs: number;
    yMin: number;
    yMax: number;
    esMin: number;
    esMax: number;
    nq: SmtCandle[];
    es: SmtCandle[];
    stageTitles: [string, string, string, string];
    stageNotes: [string, string, string, string];
  }
> = {
  'bearish-smt': {
    label: 'Bearish SMT (Highs)',
    anchorNq: 100,
    anchorEs: 200,
    yMin: 94,
    yMax: 104,
    esMin: 194,
    esMax: 204,
    nq: [
      { t: '09:30', o: 97.2, h: 100.0, l: 96.8, c: 99.4, tag: 'anchor' },
      { t: '09:45', o: 99.4, h: 99.6, l: 97.4, c: 97.8 },
      { t: '10:00', o: 97.8, h: 102.0, l: 97.6, c: 101.2, tag: 'sweep' },
      { t: '10:15', o: 101.2, h: 101.5, l: 98.2, c: 98.6 },
      { t: '10:30', o: 98.6, h: 99.1, l: 95.8, c: 96.2, tag: 'mss' },
      { t: '10:45', o: 96.2, h: 97.0, l: 94.8, c: 95.2 },
    ],
    es: [
      { t: '09:30', o: 197.4, h: 200.0, l: 197.0, c: 199.4, tag: 'anchor' },
      { t: '09:45', o: 199.4, h: 199.5, l: 197.6, c: 198.0 },
      { t: '10:00', o: 198.0, h: 199.0, l: 197.8, c: 198.5, tag: 'nonconfirm' },
      { t: '10:15', o: 198.5, h: 198.7, l: 196.4, c: 196.8 },
      { t: '10:30', o: 196.8, h: 197.2, l: 195.2, c: 195.6, tag: 'mss' },
      { t: '10:45', o: 195.6, h: 196.1, l: 194.5, c: 194.9 },
    ],
    stageTitles: ['1. Mark Anchors', '2. Pullback', '3. Crack Forms', '4. MSS Down'],
    stageNotes: [
      'Stage 1: Mark paired highs before expansion — NQ anchor stands at 100.0 and ES anchor stands at 200.0 at identical 09:30 NY timestamps.',
      'Stage 2: Both index futures retrace simultaneously into 09:45 discount while keeping the 100.0 / 200.0 liquidity anchors intact.',
      'Stage 3: At 10:00 NY, NQ sweeps to a Higher High (102.0) while ES stalls at a Lower High (199.0) — creating a verified Bearish SMT crack.',
      'Stage 4: Separate displacement closes lower through swing support (MSS Down), confirming the intermarket non-confirmation with follow-through.',
    ],
  },
  'bullish-smt': {
    label: 'Bullish SMT (Lows)',
    anchorNq: 100,
    anchorEs: 200,
    yMin: 96,
    yMax: 106,
    esMin: 197,
    esMax: 207,
    nq: [
      { t: '09:30', o: 102.8, h: 103.2, l: 100.0, c: 100.6, tag: 'anchor' },
      { t: '09:45', o: 100.6, h: 102.5, l: 100.4, c: 102.1 },
      { t: '10:00', o: 102.1, h: 102.3, l: 98.0, c: 99.1, tag: 'sweep' },
      { t: '10:15', o: 99.1, h: 102.6, l: 98.9, c: 102.2 },
      { t: '10:30', o: 102.2, h: 104.5, l: 101.9, c: 104.1, tag: 'mss' },
      { t: '10:45', o: 104.1, h: 105.5, l: 103.7, c: 105.2 },
    ],
    es: [
      { t: '09:30', o: 202.8, h: 203.2, l: 200.0, c: 200.7, tag: 'anchor' },
      { t: '09:45', o: 200.7, h: 202.4, l: 200.5, c: 202.0 },
      { t: '10:00', o: 202.0, h: 202.3, l: 201.0, c: 201.6, tag: 'nonconfirm' },
      { t: '10:15', o: 201.6, h: 203.9, l: 201.4, c: 203.6 },
      { t: '10:30', o: 203.6, h: 205.2, l: 203.3, c: 204.9, tag: 'mss' },
      { t: '10:45', o: 204.9, h: 206.3, l: 204.5, c: 205.9 },
    ],
    stageTitles: ['1. Mark Anchors', '2. Bounce', '3. Crack Forms', '4. MSS Up'],
    stageNotes: [
      'Stage 1: Mark paired lows before expansion — NQ anchor low sits at 100.0 and ES anchor low sits at 200.0.',
      'Stage 2: Both instruments bounce modestly at 09:45 before testing below session lows.',
      'Stage 3: At 10:00 NY, NQ raids sell-side stops down to 98.0 (LL) while ES holds a Higher Low at 201.0 — signaling Bullish SMT non-confirmation.',
      'Stage 4: Upward displacement shifts structure cleanly higher above the 09:45 swing high, validating bullish SMT context.',
    ],
  },
  'erased-window': {
    label: 'Erased (Catch-Up)',
    anchorNq: 100,
    anchorEs: 200,
    yMin: 94,
    yMax: 104,
    esMin: 194,
    esMax: 204,
    nq: [
      { t: '09:30', o: 97.2, h: 100.0, l: 96.8, c: 99.4, tag: 'anchor' },
      { t: '09:45', o: 99.4, h: 99.6, l: 97.8, c: 98.3 },
      { t: '10:00', o: 98.3, h: 102.0, l: 98.1, c: 101.4, tag: 'sweep' },
      { t: '10:15', o: 101.4, h: 102.2, l: 100.4, c: 101.8 },
      { t: '10:30', o: 101.8, h: 102.9, l: 101.2, c: 102.6, tag: 'catchup' },
      { t: '10:45', o: 102.6, h: 103.4, l: 102.1, c: 103.1 },
    ],
    es: [
      { t: '09:30', o: 197.4, h: 200.0, l: 197.0, c: 199.4, tag: 'anchor' },
      { t: '09:45', o: 199.4, h: 199.5, l: 198.1, c: 198.6 },
      { t: '10:00', o: 198.6, h: 199.0, l: 198.2, c: 198.9, tag: 'nonconfirm' },
      { t: '10:15', o: 198.9, h: 200.2, l: 198.7, c: 200.0 },
      { t: '10:30', o: 200.0, h: 201.4, l: 199.8, c: 201.1, tag: 'catchup' },
      { t: '10:45', o: 201.1, h: 202.3, l: 200.7, c: 202.0 },
    ],
    stageTitles: ['1. Mark Anchors', '2. Snapshot Crack', '3. ES Catches Up', '4. Erased Claim'],
    stageNotes: [
      'Stage 1: Anchor highs set identically at NQ 100.0 and ES 200.0 inside an open observation window.',
      'Stage 2: At 10:00 NY, NQ trades 102.0 while ES stalls at 199.0 — an initial snapshot divergence exists at that timestamp.',
      'Stage 3: Inside the same open window at 10:30, ES catches up to 201.4 above 200.0 without printing an intervening bearish MSS.',
      'Stage 4: Both anchors are now broken: log that the snapshot existed earlier, while the continuing divergence claim has been erased.',
    ],
  },
};

export const SmtDivergenceScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<SmtMode>('bearish-smt');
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

  const data = BRANCH_DATA[mode];
  const visibleCount = [2, 3, 4, 6][stepIndex] ?? 6;
  const cursorIdx = Math.min(visibleCount - 1, 5);

  const width = 720;
  const height = 328;
  const padL = 56;
  const padR = 172;
  const plotW = width - padL - padR;
  const colW = plotW / 6;

  // Two stacked panes: NQ (y=28..146), ES (y=172..290)
  const mapNqY = (p: number) => 28 + ((data.yMax - p) / (data.yMax - data.yMin)) * 118;
  const mapEsY = (p: number) => 172 + ((data.esMax - p) / (data.esMax - data.esMin)) * 118;

  const selectMode = (next: SmtMode) => {
    setMode(next);
    setStepIndex(2);
    setPlaying(false);
  };

  return (
    <figure className="smt-card" data-smt-figure="scene">
      <div className="smt-card-head">
        <div className="smt-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('Interactive Dual-Pane NQ vs. ES Candlestick Stage (Synthetic)')}</span>
        </div>
        <span className="smt-badge">{t('Step-by-Step Replay')}</span>
      </div>

      {!staticOnly && (
        <div className="smt-stage-controls">
          <div className="smt-btn-row">
            {(['bearish-smt', 'bullish-smt', 'erased-window'] as SmtMode[]).map((m) => (
              <button
                key={m}
                type="button"
                className={`smt-btn ${mode === m ? 'is-active' : ''}`}
                onClick={() => selectMode(m)}
              >
                {t(BRANCH_DATA[m].label)}
              </button>
            ))}
          </div>
          <div className="smt-stage-actions">
            <button
              type="button"
              className="smt-btn"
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
              className={`smt-btn ${playing ? 'is-active' : ''}`}
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? t('Pause replay') : t('Play replay')}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="smt-btn"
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
              className="smt-btn"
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
        <div className="smt-step-pills">
          {data.stageTitles.map((title, idx) => (
            <button
              key={title}
              type="button"
              className={`smt-step-pill ${stepIndex === idx ? 'is-active' : stepIndex > idx ? 'is-done' : ''}`}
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
        className="smt-svg-stage"
        role="img"
        aria-label={t('Synchronized dual-pane NQ and ES OHLC candlestick animation comparing anchor breaks, non-confirmation, and erased catch-up')}
      >
        <rect x="0" y="0" width={width} height={height} rx="8" fill="var(--rr-paper)" stroke="var(--smt-border)" />

        {/* Pane Frames */}
        <rect x={padL} y="24" width={plotW} height="124" rx="6" fill="color-mix(in srgb, #2563eb 4%, var(--rr-paper))" stroke="var(--smt-border)" />
        <rect x={padL} y="168" width={plotW} height="124" rx="6" fill="color-mix(in srgb, #0891b2 4%, var(--rr-paper))" stroke="var(--smt-border)" />

        {/* Left axis pane tags */}
        <text x="12" y="88" fill="#2563eb" fontSize="11" fontWeight="700" className="mono">{t('NQ')}</text>
        <text x="12" y="232" fill="#0891b2" fontSize="11" fontWeight="700" className="mono">{t('ES')}</text>

        {/* Timestamp Sweep Cursor */}
        <line
          x1={padL + cursorIdx * colW + colW / 2}
          y1="24"
          x2={padL + cursorIdx * colW + colW / 2}
          y2="292"
          stroke="var(--smt-amber)"
          strokeWidth="1.4"
          strokeDasharray="3 3"
          opacity="0.7"
        />

        {/* Anchor Lines */}
        <line x1={padL} y1={mapNqY(data.anchorNq)} x2={padL + plotW} y2={mapNqY(data.anchorNq)} stroke="#2563eb" strokeDasharray="5 3" strokeWidth="1.4" />
        <line x1={padL} y1={mapEsY(data.anchorEs)} x2={padL + plotW} y2={mapEsY(data.anchorEs)} stroke="#0891b2" strokeDasharray="5 3" strokeWidth="1.4" />

        {/* Right margin anchor badges */}
        <rect x={padL + plotW + 10} y={mapNqY(data.anchorNq) - 11} width="152" height="22" rx="4" fill="#1e40af" />
        <text x={padL + plotW + 86} y={mapNqY(data.anchorNq) + 4} textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700" className="mono">
          {t('NQ Anchor')}: {data.anchorNq.toFixed(0)}
        </text>
        <rect x={padL + plotW + 10} y={mapEsY(data.anchorEs) - 11} width="152" height="22" rx="4" fill="#0e7490" />
        <text x={padL + plotW + 86} y={mapEsY(data.anchorEs) + 4} textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700" className="mono">
          {t('ES Anchor')}: {data.anchorEs.toFixed(0)}
        </text>

        {/* NQ & ES Candlesticks */}
        {data.nq.slice(0, visibleCount).map((c, idx) => {
          const cx = padL + idx * colW + colW / 2;
          const bull = c.c >= c.o;
          const fill = c.tag === 'sweep' ? '#d97706' : c.tag === 'catchup' ? '#7c3aed' : bull ? '#059669' : '#e11d48';
          const top = mapNqY(Math.max(c.o, c.c));
          const bot = mapNqY(Math.min(c.o, c.c));
          return (
            <g key={`nq-${c.t}`} className="smt-candle-enter">
              <line x1={cx} y1={mapNqY(c.h)} x2={cx} y2={mapNqY(c.l)} stroke="var(--smt-ink)" strokeWidth="1.6" />
              <rect x={cx - 10} y={top} width="20" height={Math.max(5, bot - top)} rx="2" fill={fill} />
            </g>
          );
        })}

        {data.es.slice(0, visibleCount).map((c, idx) => {
          const cx = padL + idx * colW + colW / 2;
          const bull = c.c >= c.o;
          const fill = c.tag === 'nonconfirm' ? '#0891b2' : c.tag === 'catchup' ? '#7c3aed' : bull ? '#059669' : '#e11d48';
          const top = mapEsY(Math.max(c.o, c.c));
          const bot = mapEsY(Math.min(c.o, c.c));
          return (
            <g key={`es-${c.t}`} className="smt-candle-enter">
              <line x1={cx} y1={mapEsY(c.h)} x2={cx} y2={mapEsY(c.l)} stroke="var(--smt-ink)" strokeWidth="1.6" />
              <rect x={cx - 10} y={top} width="20" height={Math.max(5, bot - top)} rx="2" fill={fill} />
              <text x={cx} y="312" textAnchor="middle" fill="var(--smt-muted)" fontSize="9.5" className="mono">{c.t}</text>
            </g>
          );
        })}

        {/* Outcome Highlight Badge in Right Margin once Stage >= 2 (or 1 in erased-window) */}
        {(visibleCount >= 3) && (
          <g>
            <rect
              x={padL + plotW + 10}
              y={mode === 'bullish-smt' ? 112 : 240}
              width="152"
              height="44"
              rx="6"
              fill={mode === 'erased-window' && visibleCount >= 5 ? '#7c3aed' : mode === 'bullish-smt' ? '#059669' : '#e11d48'}
            />
            <text
              x={padL + plotW + 86}
              y={mode === 'bullish-smt' ? 128 : 256}
              textAnchor="middle"
              fill="#ffffff"
              fontSize="10"
              fontWeight="700"
            >
              {mode === 'erased-window' && visibleCount >= 5
                ? t('Divergence Erased')
                : mode === 'bullish-smt'
                  ? t('NQ 98 LL vs ES 201 HL')
                  : t('NQ 102 HH vs ES 199 LH')}
            </text>
            <text
              x={padL + plotW + 86}
              y={mode === 'bullish-smt' ? 148 : 276}
              textAnchor="middle"
              fill="#ffffff"
              fontSize="8.8"
            >
              {mode === 'erased-window' && visibleCount >= 5
                ? t('ES broke 201 above anchor')
                : visibleCount >= 5
                  ? t('Confirmed with MSS')
                  : t('Snapshot Crack Active')}
            </text>
          </g>
        )}
      </svg>

      <div className="smt-stage-desc">
        <strong>{t(data.stageTitles[stepIndex])}</strong>
        <span>{t(data.stageNotes[stepIndex])}</span>
      </div>

      <figcaption className="smt-caption">
        {t('Compare matched 09:30–10:45 candle highs or lows across NQ and ES; switch branches to observe how catch-up breaks erase live non-confirmation.')}
      </figcaption>
    </figure>
  );
};
