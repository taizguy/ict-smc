import React, { useEffect, useId, useState } from 'react';
import { Layers, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type FractalView = '1d' | '4h' | '15m';

interface SubBar {
  x: number;
  o: number;
  c: number;
  h: number;
  l: number;
  role: 'manip' | 'exp' | 'close';
  tag: string;
}

const FOUR_H_BARS: SubBar[] = [
  { x: 300, o: 162, c: 174, h: 154, l: 184, role: 'manip', tag: '00–04' },
  { x: 368, o: 174, c: 196, h: 170, l: 214, role: 'manip', tag: '04–08' },
  { x: 436, o: 196, c: 146, h: 138, l: 202, role: 'exp', tag: '08–12' },
  { x: 504, o: 146, c: 96, h: 88, l: 154, role: 'exp', tag: '12–16' },
  { x: 572, o: 96, c: 64, h: 52, l: 104, role: 'exp', tag: '16–20' },
  { x: 640, o: 64, c: 76, h: 56, l: 86, role: 'close', tag: '20–24' },
];

const LTF_BARS: SubBar[] = [
  { x: 274, o: 162, c: 168, h: 156, l: 176, role: 'manip', tag: '00:00' },
  { x: 314, o: 168, c: 182, h: 164, l: 190, role: 'manip', tag: '02:00' },
  { x: 354, o: 182, c: 204, h: 178, l: 214, role: 'manip', tag: '03:30' },
  { x: 394, o: 204, c: 188, h: 182, l: 210, role: 'exp', tag: '04:15' },
  { x: 434, o: 188, c: 158, h: 150, l: 194, role: 'exp', tag: '08:30' },
  { x: 474, o: 158, c: 122, h: 114, l: 164, role: 'exp', tag: '09:30' },
  { x: 514, o: 122, c: 94, h: 86, l: 128, role: 'exp', tag: '10:30' },
  { x: 554, o: 94, c: 72, h: 64, l: 102, role: 'exp', tag: '13:30' },
  { x: 594, o: 72, c: 58, h: 52, l: 80, role: 'exp', tag: '15:00' },
  { x: 634, o: 58, c: 76, h: 54, l: 84, role: 'close', tag: '16:00' },
];

const STEP_NOTES: Record<FractalView, string[]> = {
  '1d': [
    '1 / 4 · Midnight Open (00:00 NY) sets the Daily open anchor.',
    '2 / 4 · Lower wick prints as London sweeps sell-side liquidity.',
    '3 / 4 · NY AM drives the bullish body cleanly above Open.',
    '4 / 4 · Daily closes near its High, hiding the intraday path inside OHLC.',
  ],
  '4h': [
    '1 / 4 · First two 4H bars dip below Midnight Open (OLHC manipulation).',
    '2 / 4 · 04–08 4H bar carves the exact Daily Low at the SSL sweep.',
    '3 / 4 · Three 4H expansion bars reclaim Open and drive to the High.',
    '4 / 4 · Final 4H bar consolidates slightly below High to form the Daily Close.',
  ],
  '15m': [
    '1 / 4 · Asian/London 15m sequence drifts lower into 03:30 SSL sweep.',
    '2 / 4 · 04:15 15m bar shifts structure upward from the Daily Low.',
    '3 / 4 · 08:30–10:30 NY AM 15m wave delivers the core expansion leg.',
    '4 / 4 · 16:00 close locks in the Daily body while 15m shows every entry.',
  ],
};

export const CandlestickBasicsScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [view, setView] = useState<FractalView>('4h');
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
    }, 1500);
    return () => clearInterval(timer);
  }, [staticOnly, playing, reduced]);

  const activeStep = staticOnly ? 3 : stepIdx;
  const activeBars = view === '4h' ? FOUR_H_BARS : LTF_BARS;
  const visibleCount =
    view === '1d'
      ? 1
      : view === '4h'
        ? [2, 3, 5, 6][activeStep]
        : [3, 4, 8, 10][activeStep];

  const parentLowY = activeStep >= 1 ? 214 : 162;
  const parentHighY = activeStep >= 2 ? 52 : 162;
  const parentCloseY = activeStep >= 3 ? 76 : activeStep >= 2 ? 96 : 162;

  const barColor = (role: SubBar['role']) =>
    role === 'manip' ? 'var(--cb-crimson)' : role === 'exp' ? 'var(--cb-emerald)' : 'var(--cb-teal)';

  return (
    <figure className="cb-card" data-cb-figure="scene">
      <div className="cb-card-head">
        <div className="cb-card-title">
          <Layers size={16} aria-hidden="true" />
          <span>{t('Fractal Candle Unpacker (1D → 4H → 15m)')}</span>
        </div>
        {!staticOnly && (
          <div className="cb-btn-row">
            <button
              type="button"
              className={`cb-btn ${view === '1d' ? 'is-active' : ''}`}
              onClick={() => {
                setView('1d');
                setStepIdx(0);
              }}
            >
              {t('1D Single Candle')}
            </button>
            <button
              type="button"
              className={`cb-btn ${view === '4h' ? 'is-active' : ''}`}
              onClick={() => {
                setView('4h');
                setStepIdx(0);
              }}
            >
              {t('6 × 4H Breakdown')}
            </button>
            <button
              type="button"
              className={`cb-btn ${view === '15m' ? 'is-active' : ''}`}
              onClick={() => {
                setView('15m');
                setStepIdx(0);
              }}
            >
              {t('LTF Entry Wave')}
            </button>
          </div>
        )}
      </div>

      <div className="cb-canvas-host" aria-label={t('Fractal candle unpacker')}>
        <svg viewBox="0 0 720 265" className="cb-svg" role="img" aria-labelledby={`cb-scene-${uid}`}>
          <title id={`cb-scene-${uid}`}>{t('Fractal Candle Unpacker (1D → 4H → 15m)')}</title>

          {/* Left Pane: Parent 1D Candle */}
          <rect x="12" y="12" width="196" height="241" rx="10" fill="var(--cb-paper)" stroke="var(--cb-border)" />
          <text x="110" y="34" textAnchor="middle" fill="var(--cb-ink)" fontSize="12" fontWeight="700">
            {t('Parent 1D Candle')}
          </text>
          <text x="110" y="48" textAnchor="middle" fill="var(--cb-muted)" fontSize="10" className="cb-mono">
            {t('OLHC Summary')}
          </text>

          {/* Horizontal OHLC projection rails across both panes */}
          <line x1="88" y1="52" x2="692" y2="52" stroke="var(--cb-grid)" strokeDasharray="4 4" />
          <line x1="88" y1="76" x2="692" y2="76" stroke="var(--cb-emerald)" strokeDasharray="4 4" opacity="0.6" />
          <line x1="88" y1="162" x2="692" y2="162" stroke="var(--cb-amber)" strokeDasharray="5 4" opacity="0.85" />
          <line x1="88" y1="214" x2="692" y2="214" stroke="var(--cb-crimson)" strokeDasharray="4 4" opacity="0.65" />

          {/* Parent 1D wick & body */}
          <line x1="110" y1={parentHighY} x2="110" y2={parentLowY} stroke="var(--cb-teal)" strokeWidth="3.5" />
          <rect
            x="88"
            y={Math.min(162, parentCloseY)}
            width="44"
            height={Math.max(4, Math.abs(162 - parentCloseY))}
            rx="4"
            fill="var(--cb-teal)"
          />

          <text x="24" y="56" fill="var(--cb-muted)" fontSize="10" className="cb-mono">H</text>
          <text x="24" y="80" fill="var(--cb-emerald)" fontSize="10" fontWeight="700" className="cb-mono">C</text>
          <text x="24" y="166" fill="var(--cb-amber)" fontSize="10" fontWeight="700" className="cb-mono">O</text>
          <text x="24" y="218" fill="var(--cb-crimson)" fontSize="10" fontWeight="700" className="cb-mono">L</text>

          {/* Connector arrow */}
          <path d="M212 132 H224 M219 127 L225 132 L219 137" fill="none" stroke="var(--cb-teal)" strokeWidth="2" />

          {/* Right Pane: Unpacked Sub-candles */}
          <rect x="230" y="12" width="478" height="241" rx="10" fill="var(--cb-paper)" stroke="var(--cb-border)" />
          <text x="246" y="34" fill="var(--cb-ink)" fontSize="12" fontWeight="700">
            {view === '1d'
              ? t('1D Compressed View (Hidden Sequence)')
              : view === '4h'
                ? t('6 × 4H Intraday Sequence')
                : t('15m Entry Wave Inside Daily Wick')}
          </text>
          <text x="692" y="34" textAnchor="end" fill="var(--cb-amber)" fontSize="10.5" fontWeight="600" className="cb-mono">
            {t('00:00 Midnight Open')}
          </text>

          {view === '1d' ? (
            <g>
              <rect x="266" y="56" width="406" height="156" rx="8" fill="var(--cb-panel)" stroke="var(--cb-grid)" strokeDasharray="4 4" />
              <line x1="469" y1={parentHighY} x2="469" y2={parentLowY} stroke="var(--cb-teal)" strokeWidth="4" />
              <rect
                x="441"
                y={Math.min(162, parentCloseY)}
                width="56"
                height={Math.max(6, Math.abs(162 - parentCloseY))}
                rx="5"
                fill="var(--cb-teal)"
              />
              <text x="469" y="232" textAnchor="middle" fill="var(--cb-muted)" fontSize="11">
                {t('Switch to 4H or LTF to reveal the sweep-and-shift path')}
              </text>
            </g>
          ) : (
            <g>
              {/* Manipulation zone shading */}
              <rect x="246" y="162" width="446" height="52" rx="4" fill="var(--cb-crimson-soft)" opacity="0.45" />
              <text x="686" y="206" textAnchor="end" fill="var(--cb-crimson)" fontSize="10" fontWeight="700">
                {t('Judas Wick Zone')}
              </text>
              {activeBars.slice(0, visibleCount).map((b) => {
                const top = Math.min(b.o, b.c);
                const h = Math.max(4, Math.abs(b.c - b.o));
                const w = view === '4h' ? 28 : 16;
                const col = barColor(b.role);
                return (
                  <g key={b.tag}>
                    <line x1={b.x} y1={b.h} x2={b.x} y2={b.l} stroke={col} strokeWidth="2.2" />
                    <rect x={b.x - w / 2} y={top} width={w} height={h} rx="3" fill={col} />
                    <text x={b.x} y="238" textAnchor="middle" fill="var(--cb-muted)" fontSize="9.5" className="cb-mono">
                      {b.tag}
                    </text>
                  </g>
                );
              })}
            </g>
          )}
        </svg>
      </div>

      {!staticOnly && (
        <div className="cb-btn-row" style={{ marginTop: '0.75rem', alignItems: 'center' }}>
          <button type="button" className="cb-btn is-primary" onClick={() => setPlaying((p) => !p)} disabled={reduced}>
            {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
            <span>{t(playing ? 'Pause' : 'Play')}</span>
          </button>
          <button
            type="button"
            className="cb-btn"
            onClick={() => {
              setPlaying(false);
              setStepIdx((s) => (s + 3) % 4);
            }}
          >
            <SkipBack size={13} aria-hidden="true" />
            <span>{t('Prev')}</span>
          </button>
          <button
            type="button"
            className="cb-btn"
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
            className="cb-btn"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span>{t('Reset')}</span>
          </button>
          <span style={{ fontSize: '0.84rem', color: 'var(--cb-muted)', marginInlineStart: 'auto' }}>
            {t(STEP_NOTES[view][activeStep])}
          </span>
        </div>
      )}

      <figcaption className="cb-caption">
        {t('Switch between 1D, 4H, and LTF views to see how a single Daily manipulation wick is actually a full lower-timeframe sweep-and-shift sequence.')}
      </figcaption>
    </figure>
  );
};
