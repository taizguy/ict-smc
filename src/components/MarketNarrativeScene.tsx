import React, { useEffect, useState } from 'react';
import { Box, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type NarrativeMode = 'aligned-cycle' | 'off-hours-trap' | 'htf-invalidated';

interface MnCandle {
  t: string;
  o: number;
  h: number;
  l: number;
  c: number;
  tag?: 'sweep' | 'fvg' | 'rebalance' | 'target' | 'break';
}

const MN_BRANCHES: Record<
  NarrativeMode,
  {
    label: string;
    pillars: [string, string, string];
    candles: MnCandle[];
    stageTitles: [string, string, string, string];
    stageNotes: [string, string, string, string];
  }
> = {
  'aligned-cycle': {
    label: '3-Pillar Aligned',
    pillars: ['HTF: Bullish ✓', 'Liquidity: ERL->IRL ✓', 'Time: NY AM ✓'],
    candles: [
      { t: '06:30', o: 103.5, h: 104.2, l: 101.6, c: 102.0 },
      { t: '07:15', o: 102.0, h: 102.4, l: 98.8, c: 101.4, tag: 'sweep' },
      { t: '07:45', o: 101.4, h: 106.2, l: 101.2, c: 105.6, tag: 'fvg' },
      { t: '08:15', o: 105.6, h: 105.9, l: 102.8, c: 104.8, tag: 'rebalance' },
      { t: '08:45', o: 104.8, h: 108.4, l: 104.4, c: 108.0 },
      { t: '09:30', o: 108.0, h: 111.4, l: 107.6, c: 110.8, tag: 'target' },
    ],
    stageTitles: ['1. Mark HTF Draw', '2. Killzone ERL Sweep', '3. IRL FVG Rebalance', '4. Reach Opposing ERL'],
    stageNotes: [
      'Stage 1 (Timeframe): Higher-timeframe bias identifies Opposing Buy-Side ERL (110.5) as the draw and 98.0 as invalidation.',
      'Stage 2 (Liquidity + Time): Inside NY AM Killzone (07:00–10:00 NY), Candle 2 sweeps Sell-Side ERL down to 98.8 and snaps back.',
      'Stage 3 (IRL Cycle): Displacement carves an Internal Bullish FVG (102.4–104.2), which Candle 4 rebalances cleanly.',
      'Stage 4 (Expansion): All three pillars aligned — price draws smoothly from internal rebalancing into Opposing Buy-Side ERL.',
    ],
  },
  'off-hours-trap': {
    label: 'Off-Hours Chop',
    pillars: ['HTF: Bullish ✓', 'Liquidity: Mixed —', 'Time: 12:15 Lunch ✗'],
    candles: [
      { t: '11:45', o: 104.2, h: 105.2, l: 103.1, c: 103.6 },
      { t: '12:00', o: 103.6, h: 105.8, l: 103.4, c: 105.3 },
      { t: '12:15', o: 105.3, h: 105.6, l: 102.6, c: 103.1 },
      { t: '12:30', o: 103.1, h: 105.1, l: 102.4, c: 104.6 },
      { t: '12:45', o: 104.6, h: 105.2, l: 102.9, c: 103.4 },
      { t: '13:00', o: 103.4, h: 104.4, l: 102.2, c: 103.8 },
    ],
    stageTitles: ['1. HTF Map Ready', '2. Midday Time Inactive', '3. Both Sides Whipped', '4. Stand Aside'],
    stageNotes: [
      'Stage 1: HTF bias remains intact, yet price sits far from pre-marked extremes in midday territory.',
      'Stage 2 (Time Gate Inactive): Between 12:00–13:00 NY lunch chop, thin participation produces overlapping FVG signals.',
      'Stage 3: Short-term highs and lows whip both sides repeatedly without delivering clean displacement.',
      'Stage 4: Accepting "no trade" when Pillar 3 (Time) is inactive preserves capital and keeps study data uncorrupted.',
    ],
  },
  'htf-invalidated': {
    label: 'HTF Invalidated',
    pillars: ['HTF: Broken ✗', 'Liquidity: Violated ✗', 'Time: NY AM ✓'],
    candles: [
      { t: '07:00', o: 102.4, h: 103.0, l: 99.8, c: 100.4 },
      { t: '07:30', o: 100.4, h: 101.8, l: 99.4, c: 101.2 },
      { t: '08:00', o: 101.2, h: 101.5, l: 97.4, c: 97.8, tag: 'break' },
      { t: '08:30', o: 97.8, h: 98.4, l: 95.8, c: 96.2, tag: 'break' },
      { t: '09:00', o: 96.2, h: 97.0, l: 94.6, c: 95.0 },
      { t: '09:30', o: 95.0, h: 95.8, l: 93.8, c: 94.2 },
    ],
    stageTitles: ['1. Approach Level', '2. Weak Bounce', '3. Close Below 98.0', '4. Thesis Suspended'],
    stageNotes: [
      'Stage 1: Pre-session plan defines 98.0 as the structural invalidation floor for the bullish HTF thesis.',
      'Stage 2: Inside NY AM Killzone, price prints a feeble bounce without displacing above internal swings.',
      'Stage 3: Candle 3 closes decisively BELOW 98.0 — Pillar 1 breaks into crimson Invalidation.',
      'Stage 4: Suspend the bullish narrative immediately rather than averaging down or revenge-flipping without fresh structure.',
    ],
  },
};

export const MarketNarrativeScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<NarrativeMode>('aligned-cycle');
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

  const branch = MN_BRANCHES[mode];
  const visibleCount = [1, 2, 4, 6][stepIndex] ?? 6;
  const width = 720;
  const height = 326;
  const padL = 56;
  const padR = 176;
  const padT = 50;
  const padB = 34;
  const plotW = width - padL - padR;
  const innerH = height - padT - padB;
  const pMin = 93;
  const pMax = 113;
  const mapY = (p: number) => padT + ((pMax - p) / (pMax - pMin)) * innerH;
  const colW = plotW / 6;

  const selectMode = (next: NarrativeMode) => {
    setMode(next);
    setStepIndex(2);
    setPlaying(false);
  };

  return (
    <figure className="mn-card" data-mn-figure="scene">
      <div className="mn-card-head">
        <div className="mn-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('Interactive Timeframe–Liquidity–Time Narrative Stage (Synthetic)')}</span>
        </div>
        <span className="mn-badge">{t('Step-by-Step Replay')}</span>
      </div>

      {!staticOnly && (
        <div className="mn-stage-controls">
          <div className="mn-btn-row">
            {(['aligned-cycle', 'off-hours-trap', 'htf-invalidated'] as NarrativeMode[]).map((m) => (
              <button
                key={m}
                type="button"
                className={`mn-btn ${mode === m ? 'is-active' : ''}`}
                onClick={() => selectMode(m)}
              >
                {t(MN_BRANCHES[m].label)}
              </button>
            ))}
          </div>
          <div className="mn-stage-actions">
            <button
              type="button"
              className="mn-btn"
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
              className={`mn-btn ${playing ? 'is-active' : ''}`}
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? t('Pause replay') : t('Play replay')}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="mn-btn"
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
              className="mn-btn"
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
        <div className="mn-step-pills">
          {branch.stageTitles.map((title, idx) => (
            <button
              key={title}
              type="button"
              className={`mn-step-pill ${stepIndex === idx ? 'is-active' : stepIndex > idx ? 'is-done' : ''}`}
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
        className="mn-svg-stage"
        role="img"
        aria-label={t('Three-pillar market narrative animation showing Killzone sweep of Sell-Side ERL, Internal FVG rebalancing, Opposing ERL draw, midday chop, and HTF invalidation')}
      >
        <rect x="0" y="0" width={width} height={height} rx="8" fill="var(--rr-paper)" stroke="var(--mn-border)" />

        {/* Live 3-Pillar Indicator Header inside SVG */}
        {branch.pillars.map((pill, idx) => {
          const x = padL + idx * ((plotW - 16) / 3 + 8);
          const w = (plotW - 16) / 3;
          const bad = pill.includes('✗');
          const warn = pill.includes('—');
          const color = bad ? '#e11d48' : warn ? '#d97706' : '#059669';
          const lit = stepIndex >= idx || stepIndex === 3;
          return (
            <g key={pill} opacity={lit ? 1 : 0.45}>
              <rect x={x} y="12" width={w} height="26" rx="5" fill={`${color}18`} stroke={color} />
              <text x={x + w / 2} y="29" textAnchor="middle" fill={color} fontSize="9.5" fontWeight="700">
                {t(pill)}
              </text>
            </g>
          );
        })}

        {/* Active Killzone Vertical Window */}
        {stepIndex >= 1 && (
          <rect
            x={padL + colW}
            y={padT}
            width={colW * 3}
            height={innerH}
            fill={mode === 'off-hours-trap' ? '#d9770610' : '#05966910'}
            stroke={mode === 'off-hours-trap' ? '#d97706' : '#059669'}
            strokeDasharray="4 3"
          />
        )}

        {/* IRL Bullish FVG Zone in Aligned Cycle */}
        {mode === 'aligned-cycle' && visibleCount >= 3 && (
          <g>
            <rect
              x={padL + colW * 2}
              y={mapY(104.2)}
              width={colW * 2.5}
              height={mapY(102.4) - mapY(104.2)}
              fill="#7c3aed22"
              stroke="#7c3aed"
            />
          </g>
        )}

        {/* ERL Target Ceiling & Invalidation Floor */}
        <line x1={padL} y1={mapY(110.5)} x2={padL + plotW} y2={mapY(110.5)} stroke="#0891b2" strokeDasharray="5 3" strokeWidth="1.4" />
        <rect x={padL + plotW + 10} y={mapY(110.5) - 10} width="156" height="20" rx="4" fill="#0891b2" />
        <text x={padL + plotW + 88} y={mapY(110.5) + 4} textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700">
          {t('Opposing ERL High')}
        </text>

        <line x1={padL} y1={mapY(103.3)} x2={padL + plotW} y2={mapY(103.3)} stroke="#7c3aed" strokeDasharray="3 3" strokeWidth="1.15" />
        <rect x={padL + plotW + 10} y={mapY(103.3) - 10} width="156" height="20" rx="4" fill="#7c3aed" />
        <text x={padL + plotW + 88} y={mapY(103.3) + 4} textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700">
          {t('IRL Rebalance Zone')}
        </text>

        <line x1={padL} y1={mapY(99.5)} x2={padL + plotW} y2={mapY(99.5)} stroke="#059669" strokeDasharray="5 3" strokeWidth="1.4" />
        <rect x={padL + plotW + 10} y={mapY(99.5) - 10} width="156" height="20" rx="4" fill="#059669" />
        <text x={padL + plotW + 88} y={mapY(99.5) + 4} textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700">
          {t('Sell-Side ERL Sweep')}
        </text>

        <line x1={padL} y1={mapY(98.0)} x2={padL + plotW} y2={mapY(98.0)} stroke="#e11d48" strokeDasharray="4 3" strokeWidth="1.4" />
        <rect x={padL + plotW + 10} y={mapY(98.0) - 10} width="156" height="20" rx="4" fill="#e11d48" />
        <text x={padL + plotW + 88} y={mapY(98.0) + 4} textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700">
          {t('HTF Invalidation Floor')}
        </text>

        {/* Candlesticks */}
        {branch.candles.slice(0, visibleCount).map((c, idx) => {
          const cx = padL + idx * colW + colW / 2;
          const bull = c.c >= c.o;
          const fill = c.tag === 'break' ? '#e11d48' : c.tag === 'sweep' ? '#d97706' : bull ? '#059669' : '#e11d48';
          const top = mapY(Math.max(c.o, c.c));
          const bot = mapY(Math.min(c.o, c.c));
          return (
            <g key={c.t} className="mn-candle-enter">
              <line x1={cx} y1={mapY(c.h)} x2={cx} y2={mapY(c.l)} stroke="var(--mn-ink)" strokeWidth="1.7" />
              <rect x={cx - 11} y={top} width="22" height={Math.max(5, bot - top)} rx="2" fill={fill} />
              <text x={cx} y={height - 12} textAnchor="middle" fill="var(--mn-muted)" fontSize="9.5" className="mono">
                {c.t}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mn-stage-desc">
        <strong>{t(branch.stageTitles[stepIndex])}</strong>
        <span>{t(branch.stageNotes[stepIndex])}</span>
      </div>

      <figcaption className="mn-caption">
        {t('Follow how Timeframe context, Liquidity rotation (ERL <-> IRL), and active Killzone Time gate setups—and why broken structure or off-hours drift demands stepping aside.')}
      </figcaption>
    </figure>
  );
};
