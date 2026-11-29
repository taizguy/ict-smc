import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, Pause, Play, RotateCcw, Ruler, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import {
  getSickSisterSceneCandles,
  type SickSisterBranch,
  type SickSisterCandle,
} from '../utils/sickSisterMath';
import type { SickSisterCameraMode } from '../utils/sickSisterSceneRenderer';

interface SickSisterSceneProps {
  staticOnly?: boolean;
}

interface BranchMeta {
  id: SickSisterBranch;
  label: string;
  badge: string;
  stepNotes: string[];
}

const BRANCHES: BranchMeta[] = [
  {
    id: 'catch-up-long',
    label: 'Branch A: Catch-Up Long (102 -> 112)',
    badge: 'Discount OB+FVG Filled · +2.86R Gross',
    stepNotes: [
      'Stage 1 (09:30–09:35 NY): All three indices establish a balanced 100.0–110.0 consolidation box (Equilibrium 105.0).',
      'Stage 2 (09:40–09:45 NY): Sibling leaders YM (2/2) and ES (1/2) clear prior highs while NQ stalls at 108.2 — isolating NQ as the Sick Sister.',
      'Stage 3 (09:50–09:55 NY): NQ retraces below 105.0 Equilibrium into the 100.8–103.2 discount OB/FVG pocket, filling a planned 102.0 limit.',
      'Stage 4 (10:00–10:05 NY): Bullish displacement reclaims Equilibrium at 106.4 and pushes through 108.8 while YM and ES remain bid.',
      'Stage 5 (10:10–10:15 NY): NQ clears nearer buy-side liquidity at 109.0 (T1 = +2.00R) and reaches 112.0 catch-up symmetry without threatening 98.5 stop.',
    ],
  },
  {
    id: 'double-purge',
    label: 'Branch B: Double-Purge Sweep (BSL -> SSL -> 111)',
    badge: 'Two-Sided Sweep Variation · +2.50R Gross',
    stepNotes: [
      'Stage 1 (09:30–09:35 NY): Tight 100.0–110.0 sideways consolidation forms ahead of a quiet morning session.',
      'Stage 2 (09:40 NY): Sweep #1 spikes above buy-side liquidity to 112.6, trapping breakout buyers before closing back inside at 109.0.',
      'Stage 3 (09:45–09:50 NY): Sharp cross-range drop pierces below 100.0 sell-side liquidity to 97.4 (Sweep #2) and snaps back above 100.6.',
      'Stage 4 (09:55–10:00 NY): Post-purge bullish displacement prints a clean discount FVG at 102.0–103.4, where a deferred retest fills.',
      'Stage 5 (10:05–10:15 NY): Price expands cleanly across Equilibrium toward 111.2. Tagged explicitly as a Selected Research Variation.',
    ],
  },
  {
    id: 'decoupling-failure',
    label: 'Branch C: Decoupling Failure (-1.00R Stop)',
    badge: 'Sector Shock Invalidation · Risk Controlled',
    stepNotes: [
      'Stage 1 (09:30–09:35 NY): Consolidation box 100.0–110.0 sets up identically to Branch A.',
      'Stage 2 (09:40–09:45 NY): YM and ES push higher while NQ lags behind at 108.2 — looking superficially like a Sick Sister candidate.',
      'Stage 3 (09:50–09:55 NY): NQ retraces to 102.0 discount OB/FVG and triggers the planned long limit with fixed stop at 98.5.',
      'Stage 4 (10:00–10:05 NY): Sector-specific selling breaks NQ straight down through 98.5 invalidation (close 98.0) while YM stays flat.',
      'Stage 5 (10:10–10:15 NY): NQ continues falling to 95.4. Honoring the pre-written -1.00R stop prevents catastrophic drawdown from forced symmetry bias.',
    ],
  },
];

const FallbackRulerSvg: React.FC<{
  candles: SickSisterCandle[];
  stepIndex: number;
  cameraMode: SickSisterCameraMode;
  t: (text: string) => string;
}> = ({ candles, stepIndex, cameraMode, t }) => {
  const width = 680;
  const height = 310;
  const padL = 62;
  const padR = 32;
  const padT = 26;
  const padB = 34;
  const pMin = 93.5;
  const pMax = 114.5;
  const visibleCount = Math.min(candles.length, Math.max(2, stepIndex + 2));

  const toY = (price: number) => padT + ((pMax - price) / (pMax - pMin)) * (height - padT - padB);
  const toX = (idx: number) => padL + ((idx + 0.5) / candles.length) * (width - padL - padR);

  const levels = [
    { price: 110.0, label: 'Range High 110.0', color: 'var(--ss71-indigo)' },
    { price: 105.0, label: 'Equilibrium 105.0', color: 'var(--ss71-amber)' },
    { price: 102.0, label: 'Discount Entry 102.0', color: 'var(--ss71-teal)' },
    { price: 98.5, label: 'Invalidation 98.5', color: 'var(--ss71-coral)' },
  ];

  return (
    <svg
      className="ss71-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={t('Synthetic Sick Sister candlestick and ruler measurement chart')}
    >
      <rect x={0} y={0} width={width} height={height} fill="var(--ss71-stage-bg)" />

      {/* Consolidation 100-110 subtle band */}
      <rect
        x={padL}
        y={toY(110.0)}
        width={width - padL - padR}
        height={toY(100.0) - toY(110.0)}
        fill="var(--ss71-indigo-soft)"
      />
      {/* Discount OB+FVG 100.8-103.2 band */}
      <rect
        x={padL}
        y={toY(103.2)}
        width={width - padL - padR}
        height={toY(100.8) - toY(103.2)}
        fill="var(--ss71-teal-soft)"
      />

      {/* Price grid & right labels */}
      {[112, 110, 108, 105, 102, 100, 98.5, 96].map((lvl) => {
        const y = toY(lvl);
        return (
          <g key={lvl}>
            <line
              x1={padL}
              y1={y}
              x2={width - padR}
              y2={y}
              stroke="var(--ss71-grid-line)"
              strokeWidth={1}
            />
            <text
              x={padL - 8}
              y={y + 4}
              textAnchor="end"
              fontSize={10.5}
              fill="var(--ss71-muted)"
            >
              {lvl.toFixed(1)}
            </text>
          </g>
        );
      })}

      {/* Key horizontal rails */}
      {levels.map((lv) => {
        const y = toY(lv.price);
        return (
          <g key={lv.label}>
            <line
              x1={padL}
              y1={y}
              x2={width - padR}
              y2={y}
              stroke={lv.color}
              strokeWidth={1.5}
              strokeDasharray="6 4"
            />
            <text
              x={width - padR - 4}
              y={y - 4}
              textAnchor="end"
              fontSize={10.5}
              fontWeight={600}
              fill={lv.color}
            >
              {t(lv.label)}
            </text>
          </g>
        );
      })}

      {/* Candlesticks */}
      {candles.slice(0, visibleCount).map((c) => {
        const cx = toX(c.index);
        const bull = c.close >= c.open;
        const yTop = toY(Math.max(c.open, c.close));
        const yBot = toY(Math.min(c.open, c.close));
        const bodyH = Math.max(4, yBot - yTop);
        const fill = bull
          ? c.role === 'displacement' || c.role === 'outcome'
            ? 'var(--ss71-teal)'
            : 'var(--ss71-indigo)'
          : c.role === 'sweep'
            ? 'var(--ss71-coral)'
            : 'var(--ss71-amber)';

        return (
          <g key={c.index}>
            <line
              x1={cx}
              y1={toY(c.high)}
              x2={cx}
              y2={toY(c.low)}
              stroke="var(--ss71-muted)"
              strokeWidth={1.8}
            />
            <rect
              x={cx - 12}
              y={yTop}
              width={24}
              height={bodyH}
              rx={3}
              fill={fill}
            />
            <text
              x={cx}
              y={height - 12}
              textAnchor="middle"
              fontSize={10}
              fill="var(--ss71-muted)"
            >
              {c.time}
            </text>
          </g>
        );
      })}

      {/* Mode label */}
      <text x={padL + 4} y={16} fontSize={11} fontWeight={600} fill="var(--ss71-muted)">
        {t(
          cameraMode === 'ruler'
            ? 'Straight-On Ruler View · Synthetic NY 5m Bars'
            : '3D Stage Blueprint Fallback · Synthetic NY 5m Bars',
        )}
      </text>
    </svg>
  );
};

export const SickSisterScene: React.FC<SickSisterSceneProps> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [branch, setBranch] = useState<SickSisterBranch>('catch-up-long');
  const [stepIndex, setStepIndex] = useState<number>(8);
  const [cameraMode, setCameraMode] = useState<SickSisterCameraMode>('cinema');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [webglReady, setWebglReady] = useState<boolean>(false);
  const [darkTheme, setDarkTheme] = useState<boolean>(false);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelsRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<import('../utils/sickSisterSceneRenderer').SickSisterSceneRenderer | null>(null);

  const activeBranch = useMemo(
    () => BRANCHES.find((b) => b.id === branch) || BRANCHES[0],
    [branch],
  );
  const candles = useMemo(() => getSickSisterSceneCandles(branch), [branch]);
  const noteIdx = Math.min(activeBranch.stepNotes.length - 1, Math.floor((stepIndex / 8) * activeBranch.stepNotes.length));

  const labels = useMemo(
    () => ({
      rangeHigh: t('Range High 110.0'),
      eqMid: t('Equilibrium 105.0'),
      discountZone: t('Discount Entry 102.0'),
      stopLine: t('Invalidation 98.5'),
    }),
    [t],
  );

  // Sync light/dark theme attribute on <html>
  useEffect(() => {
    if (staticOnly || typeof document === 'undefined') return;
    const syncTheme = () => {
      setDarkTheme(document.documentElement.getAttribute('data-theme') === 'dark');
    };
    syncTheme();
    const obs = new MutationObserver(syncTheme);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, [staticOnly]);

  // Dynamically load Three.js renderer only on client
  useEffect(() => {
    if (staticOnly || typeof window === 'undefined') return;
    if (!mountRef.current || !labelsRef.current) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let cancelled = false;

    import('../utils/sickSisterSceneRenderer')
      .then((mod) => {
        if (cancelled || !mountRef.current || !labelsRef.current) return;
        try {
          const instance = new mod.SickSisterSceneRenderer(mountRef.current, labelsRef.current, {
            branch,
            stepIndex,
            cameraMode,
            darkTheme: document.documentElement.getAttribute('data-theme') === 'dark',
            reducedMotion: reduced,
            labels,
          });
          rendererRef.current = instance;
          setWebglReady(true);
        } catch {
          setWebglReady(false);
        }
      })
      .catch(() => {
        if (!cancelled) setWebglReady(false);
      });

    return () => {
      cancelled = true;
      rendererRef.current?.dispose();
      rendererRef.current = null;
    };
    // Mount WebGL renderer once; state updates go through rendererRef.current.update()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [staticOnly]);

  // Push state updates into mounted 3D renderer
  useEffect(() => {
    if (!rendererRef.current) return;
    const reduced =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    rendererRef.current.update({
      branch,
      stepIndex,
      cameraMode,
      darkTheme,
      reducedMotion: reduced,
      labels,
    });
  }, [branch, stepIndex, cameraMode, darkTheme, labels]);

  // Playback timer
  useEffect(() => {
    if (!isPlaying || staticOnly) return;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= 8) {
          setIsPlaying(false);
          return 8;
        }
        return prev + 1;
      });
    }, 950);
    return () => window.clearInterval(timer);
  }, [isPlaying, staticOnly]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setIsPlaying(false);
      setStepIndex((prev) => Math.min(8, prev + 1));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setIsPlaying(false);
      setStepIndex((prev) => Math.max(0, prev - 1));
    } else if (e.key === ' ') {
      e.preventDefault();
      setIsPlaying((prev) => {
        if (!prev && stepIndex >= 8) setStepIndex(0);
        return !prev;
      });
    } else if (e.key.toLowerCase() === 'r') {
      e.preventDefault();
      setIsPlaying(false);
      setStepIndex(0);
    } else if (e.key.toLowerCase() === 'v') {
      e.preventDefault();
      setCameraMode((prev) => (prev === 'cinema' ? 'ruler' : 'cinema'));
    }
  };

  return (
    <figure
      className="ss71-figure"
      data-sick-sister-figure="motion-study-3d"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div className="ss71-figure-head">
        <span className="ss71-figure-title">
          {t('Motion Study 02 · Interactive 3D & Ruler View')}
        </span>
        <span className="ss71-figure-meta">{t(activeBranch.badge)}</span>
      </div>

      {/* Outcome branch selector */}
      <div className="ss71-controls" role="group" aria-label={t('Select authored outcome branch')}>
        {BRANCHES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`ss71-btn ${branch === item.id ? 'is-active' : ''}`}
            aria-pressed={branch === item.id}
            onClick={() => {
              setBranch(item.id);
              setIsPlaying(false);
              setStepIndex(8);
            }}
          >
            {t(item.label)}
          </button>
        ))}
      </div>

      {/* Playback & Camera Controls */}
      <div className="ss71-controls" role="group" aria-label={t('Playback and camera controls')}>
        <button
          type="button"
          className="ss71-btn is-primary"
          onClick={() => {
            if (!isPlaying && stepIndex >= 8) setStepIndex(0);
            setIsPlaying((prev) => !prev);
          }}
        >
          {isPlaying ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
          <span>{t(isPlaying ? 'Pause' : 'Play')}</span>
        </button>

        <button
          type="button"
          className="ss71-btn"
          disabled={stepIndex <= 0}
          onClick={() => {
            setIsPlaying(false);
            setStepIndex((prev) => Math.max(0, prev - 1));
          }}
        >
          <SkipBack size={15} aria-hidden="true" />
          <span>{t('Step Back')}</span>
        </button>

        <button
          type="button"
          className="ss71-btn"
          disabled={stepIndex >= 8}
          onClick={() => {
            setIsPlaying(false);
            setStepIndex((prev) => Math.min(8, prev + 1));
          }}
        >
          <SkipForward size={15} aria-hidden="true" />
          <span>{t('Step Forward')}</span>
        </button>

        <button
          type="button"
          className="ss71-btn"
          onClick={() => {
            setIsPlaying(false);
            setStepIndex(0);
          }}
        >
          <RotateCcw size={15} aria-hidden="true" />
          <span>{t('Reset')}</span>
        </button>

        <button
          type="button"
          className={`ss71-btn is-teal ${cameraMode === 'cinema' ? 'is-active' : ''}`}
          aria-pressed={cameraMode === 'cinema'}
          onClick={() => setCameraMode('cinema')}
        >
          <Camera size={15} aria-hidden="true" />
          <span>{t('Cinema 3D')}</span>
        </button>

        <button
          type="button"
          className={`ss71-btn is-teal ${cameraMode === 'ruler' ? 'is-active' : ''}`}
          aria-pressed={cameraMode === 'ruler'}
          onClick={() => setCameraMode('ruler')}
        >
          <Ruler size={15} aria-hidden="true" />
          <span>{t('Straight-On Ruler')}</span>
        </button>
      </div>

      {/* Stage viewport */}
      {staticOnly ? (
        <FallbackRulerSvg candles={candles} stepIndex={stepIndex} cameraMode={cameraMode} t={t} />
      ) : (
        <div className="ss71-3d-wrap">
          <div
            ref={mountRef}
            className="ss71-3d-canvas"
            style={{ display: webglReady ? 'block' : 'none' }}
          />
          <div
            ref={labelsRef}
            className="ss71-3d-labels"
            style={{ display: webglReady ? 'block' : 'none' }}
          />
          {!webglReady && (
            <FallbackRulerSvg candles={candles} stepIndex={stepIndex} cameraMode={cameraMode} t={t} />
          )}
        </div>
      )}

      <div className="ss71-step-note ss71-anim-enter" key={`${branch}-${noteIdx}`}>
        <strong>{t(`Bar ${Math.min(candles.length, stepIndex + 2)} / ${candles.length}`)}:</strong>{' '}
        {t(activeBranch.stepNotes[noteIdx])}
      </div>

      <figcaption>
        {t(
          'Explicit synthetic 5-minute teaching example (not observed intrabar ticks or live quotes). Keyboard controls: Left/Right arrows step bars, Space plays/pauses, R resets, V toggles Cinema 3D vs. Straight-On Ruler view.',
        )}
      </figcaption>
    </figure>
  );
};
