import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Flame,
  Lock,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import { useTranslation } from '../../i18n/TranslationProvider';
import { analyzeGtoLeaks } from '../../lib/practiceV2/gtoLeakEngine';
import {
  computeMaeMfeOptimizer,
  computeMistakeCostBreakdown,
  computeOosSplit,
  computeSessionHeatmap,
  generateSampleAnalyticsTrades,
  HEATMAP_DAYS,
  HEATMAP_SESSIONS,
  runMonteCarloSimulation,
  type AnalyticsTrade,
  type MaeMfeScatterPoint,
} from '../../lib/studioChart/backtestAnalytics';
import '../../styles/backtest-wave2.css';

export interface BacktestWave2AnalyticsProps {
  closedTrades: readonly AnalyticsTrade[];
  rulesFrozenAt: number | null;
  onToggleFreezeRules: () => void;
  onJumpToEpoch?: (epoch: number) => void;
  onRetryBlunder?: (trade: AnalyticsTrade) => void;
  startBalance?: number;
  defaultRiskPct?: number;
  defaultMllPct?: number;
}

type Wave2Tab = 'monte-carlo' | 'mae-mfe' | 'heatmap' | 'gto-leaks' | 'oos-split';

const TABS: readonly { id: Wave2Tab; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { id: 'monte-carlo', label: 'Monte Carlo (1,000 Runs)', icon: Activity },
  { id: 'mae-mfe', label: 'MAE / MFE Exit Optimizer', icon: BarChart3 },
  { id: 'heatmap', label: 'Session & Killzone Heatmap', icon: Flame },
  { id: 'gto-leaks', label: 'GTO 5-Node Leaks', icon: AlertTriangle },
  { id: 'oos-split', label: 'In-Sample vs. OOS', icon: ShieldCheck },
];

function getCanvasColors(): {
  isDark: boolean;
  text: string;
  grid: string;
  p5: string;
  p50: string;
  p95: string;
  bandOuter: string;
  bandInner: string;
  win: string;
  loss: string;
  font: string;
} {
  if (typeof document === 'undefined') {
    return {
      isDark: false,
      text: '#6e6e73',
      grid: 'rgba(29,29,31,0.1)',
      p5: '#ff3b30',
      p50: '#0071e3',
      p95: '#34c759',
      bandOuter: 'rgba(0,113,227,0.08)',
      bandInner: 'rgba(0,113,227,0.16)',
      win: '#34c759',
      loss: '#ff3b30',
      font: 'sans-serif',
    };
  }
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const font = getComputedStyle(document.documentElement).fontFamily || 'sans-serif';
  return isDark
    ? {
        isDark: true,
        text: '#9ca3af',
        grid: 'rgba(255,255,255,0.1)',
        p5: '#ff453a',
        p50: '#2997ff',
        p95: '#30d158',
        bandOuter: 'rgba(41,151,255,0.10)',
        bandInner: 'rgba(41,151,255,0.20)',
        win: '#30d158',
        loss: '#ff453a',
        font,
      }
    : {
        isDark: false,
        text: '#6e6e73',
        grid: 'rgba(29,29,31,0.1)',
        p5: '#ff3b30',
        p50: '#0071e3',
        p95: '#34c759',
        bandOuter: 'rgba(0,113,227,0.08)',
        bandInner: 'rgba(0,113,227,0.16)',
        win: '#34c759',
        loss: '#ff3b30',
        font,
      };
}

export const BacktestWave2Analytics: React.FC<BacktestWave2AnalyticsProps> = ({
  closedTrades,
  rulesFrozenAt,
  onToggleFreezeRules,
  onJumpToEpoch,
  onRetryBlunder,
  startBalance = 50000,
  defaultRiskPct = 0.5,
  defaultMllPct = 4.0,
}) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<Wave2Tab>('monte-carlo');
  const [useSamplePreview, setUseSamplePreview] = useState<boolean>(false);

  // Monte Carlo controls
  const [horizon, setHorizon] = useState<50 | 100>(50);
  const [riskPct, setRiskPct] = useState<number>(defaultRiskPct);
  const [mllPct, setMllPct] = useState<number>(defaultMllPct);
  const [mcSeed, setMcSeed] = useState<number>(202604);

  const mcCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const maeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const maeLayoutRef = useRef<Array<{ x: number; y: number; point: MaeMfeScatterPoint }>>([]);
  const [hoveredMaePt, setHoveredMaePt] = useState<{
    x: number;
    y: number;
    point: MaeMfeScatterPoint;
  } | null>(null);

  const lowSample = closedTrades.length < 10;
  const sampleTrades = useMemo(() => generateSampleAnalyticsTrades(), []);
  const activeTrades = lowSample && useSamplePreview ? sampleTrades : closedTrades;

  const gtoReport = useMemo(() => analyzeGtoLeaks(activeTrades), [activeTrades]);
  const topBlunderTrade = useMemo(() => {
    if (!activeTrades.length) return null;
    const worstAudit = [...gtoReport.audits].sort((a, b) => a.processScore - b.processScore)[0];
    if (worstAudit && worstAudit.processScore < 100) {
      return activeTrades.find((tr) => tr.id === worstAudit.tradeId) ?? null;
    }
    return [...activeTrades].sort((a, b) => (a.netR ?? a.rMultiple) - (b.netR ?? b.rMultiple))[0] ?? null;
  }, [activeTrades, gtoReport.audits]);

  useEffect(() => {
    if (!lowSample && useSamplePreview) {
      setUseSamplePreview(false);
    }
  }, [lowSample, useSamplePreview]);

  const mcResult = useMemo(
    () =>
      runMonteCarloSimulation(activeTrades, {
        runs: 1000,
        horizon,
        seed: mcSeed,
        startBalance,
        riskPct,
        mllDrawdownPct: mllPct,
      }),
    [activeTrades, horizon, mcSeed, startBalance, riskPct, mllPct],
  );

  const maeResult = useMemo(() => computeMaeMfeOptimizer(activeTrades), [activeTrades]);
  const heatmapResult = useMemo(() => computeSessionHeatmap(activeTrades), [activeTrades]);
  const mistakeCostRows = useMemo(() => computeMistakeCostBreakdown(activeTrades), [activeTrades]);
  const oosResult = useMemo(
    () => computeOosSplit(activeTrades, rulesFrozenAt),
    [activeTrades, rulesFrozenAt],
  );

  // Draw Monte Carlo Fan Chart
  useEffect(() => {
    if (activeTab !== 'monte-carlo') return;
    const canvas = mcCanvasRef.current;
    if (!canvas || !activeTrades.length) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.floor(rect.width));
    const h = 240;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    const c = getCanvasColors();
    ctx.clearRect(0, 0, w, h);

    const pad = { top: 16, right: 16, bottom: 26, left: 60 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;

    const minY = Math.min(startBalance * 0.9, ...mcResult.p5);
    const maxY = Math.max(startBalance * 1.1, ...mcResult.p95);
    const spanY = Math.max(100, maxY - minY);

    const xOf = (i: number) => pad.left + (i / mcResult.horizon) * plotW;
    const yOf = (v: number) => pad.top + plotH - ((v - minY) / spanY) * plotH;

    // Horizontal grid & labels
    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 1;
    ctx.fillStyle = c.text;
    ctx.font = `11px ${c.font}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let g = 0; g <= 4; g++) {
      const val = minY + (spanY * g) / 4;
      const y = yOf(val);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();
      ctx.fillText(`$${Math.round(val / 1000)}k`, pad.left - 8, y);
    }

    // X axis labels
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const tick of [0, Math.floor(mcResult.horizon / 2), mcResult.horizon]) {
      ctx.fillText(`${tick}`, xOf(tick), h - pad.bottom + 8);
    }

    const fillBand = (upper: number[], lower: number[], fill: string) => {
      ctx.beginPath();
      for (let i = 0; i < upper.length; i++) {
        const x = xOf(i);
        const y = yOf(upper[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let i = lower.length - 1; i >= 0; i--) {
        ctx.lineTo(xOf(i), yOf(lower[i]));
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    };

    fillBand(mcResult.p95, mcResult.p5, c.bandOuter);
    fillBand(mcResult.p75, mcResult.p25, c.bandInner);

    const strokeCurve = (arr: number[], color: string, width: number, dashed = false) => {
      ctx.beginPath();
      ctx.setLineDash(dashed ? [4, 4] : []);
      for (let i = 0; i < arr.length; i++) {
        const x = xOf(i);
        const y = yOf(arr[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
      ctx.setLineDash([]);
    };

    strokeCurve(mcResult.p5, c.p5, 1.8, true);
    strokeCurve(mcResult.p95, c.p95, 1.8, true);
    strokeCurve(mcResult.p50, c.p50, 2.5, false);
  }, [activeTab, activeTrades.length, mcResult, startBalance]);

  // Draw MAE vs MFE Scatter Plot
  useEffect(() => {
    if (activeTab !== 'mae-mfe') return;
    const canvas = maeCanvasRef.current;
    if (!canvas || !maeResult.points.length) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.floor(rect.width));
    const h = 240;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    const c = getCanvasColors();
    ctx.clearRect(0, 0, w, h);

    const pad = { top: 16, right: 16, bottom: 28, left: 46 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;

    const maxMae = Math.max(1.2, ...maeResult.points.map((p) => p.maeR));
    const maxMfe = Math.max(2.0, ...maeResult.points.map((p) => p.mfeR));

    const xOf = (mae: number) => pad.left + (mae / maxMae) * plotW;
    const yOf = (mfe: number) => pad.top + plotH - (mfe / maxMfe) * plotH;

    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 1;
    ctx.fillStyle = c.text;
    ctx.font = `11px ${c.font}`;

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let g = 0; g <= 3; g++) {
      const val = (maxMfe * g) / 3;
      const y = yOf(val);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();
      ctx.fillText(`+${val.toFixed(1)}R`, pad.left - 6, y);
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let g = 0; g <= 3; g++) {
      const val = (maxMae * g) / 3;
      ctx.fillText(`-${val.toFixed(1)}R`, xOf(val), h - pad.bottom + 8);
    }

    const plotted: Array<{ x: number; y: number; point: MaeMfeScatterPoint }> = [];
    for (const pt of maeResult.points) {
      const px = xOf(pt.maeR);
      const py = yOf(pt.mfeR);
      plotted.push({ x: px, y: py, point: pt });
      ctx.beginPath();
      ctx.arc(px, py, hoveredMaePt?.point.id === pt.id ? 6 : 4.5, 0, Math.PI * 2);
      ctx.fillStyle = pt.isWin ? c.win : c.loss;
      ctx.globalAlpha = 0.88;
      ctx.fill();
      ctx.globalAlpha = 1;
      if (hoveredMaePt?.point.id === pt.id) {
        ctx.beginPath();
        ctx.arc(px, py, 8.5, 0, Math.PI * 2);
        ctx.strokeStyle = c.p50;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
    }
    maeLayoutRef.current = plotted;
  }, [activeTab, maeResult.points, hoveredMaePt?.point.id]);

  const handleMaePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = maeCanvasRef.current;
    if (!canvas || !maeLayoutRef.current.length) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    let best: { x: number; y: number; point: MaeMfeScatterPoint; dist: number } | null = null;
    for (const item of maeLayoutRef.current) {
      const d = Math.hypot(mx - item.x, my - item.y);
      if (d <= 14 && (!best || d < best.dist)) {
        best = { ...item, dist: d };
      }
    }
    setHoveredMaePt(best ? { x: best.x, y: best.y, point: best.point } : null);
  };

  const handleMaeClick = () => {
    if (hoveredMaePt?.point.entryEpoch && onJumpToEpoch) {
      onJumpToEpoch(hoveredMaePt.point.entryEpoch);
    }
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = TABS.findIndex((tb) => tb.id === activeTab);
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const delta = e.key === 'ArrowRight' ? 1 : -1;
      const next = TABS[(idx + delta + TABS.length) % TABS.length];
      setActiveTab(next.id);
    }
  };

  return (
    <section
      id="backtest-wave2-analytics"
      className="bt-w2-shell"
      aria-labelledby="bt-w2-heading"
    >
      <div className="bt-w2-header">
        <div className="bt-w2-title-group">
          <span className="bt-w2-kicker">{t('Wave 2 · Statistical Edge Suite')}</span>
          <h2 id="bt-w2-heading" className="bt-w2-title">
            {t('Quantitative Edge & Robustness Analytics')}
          </h2>
        </div>

        <div className="bt-w2-header-actions">
          <span className="bt-w2-pill-badge">
            <bdi dir="ltr">{activeTrades.length}</bdi> {t('Closed Trades')}
          </span>
          <button
            type="button"
            aria-pressed={Boolean(rulesFrozenAt)}
            className={`bt-w2-btn-secondary${rulesFrozenAt ? ' is-active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFreezeRules();
            }}
          >
            {rulesFrozenAt ? <Lock size={14} aria-hidden="true" /> : <Unlock size={14} aria-hidden="true" />}
            <span>
              {rulesFrozenAt ? t('OOS Active · Unfreeze') : t('Freeze Rules & Start OOS')}
            </span>
          </button>
        </div>
      </div>

      {lowSample && useSamplePreview && (
        <div className="bt-w2-banner" role="status">
          <span>
            <strong>{t('Sample Preview — Log 10+ trades for your own edge')}</strong>
          </span>
          <button
            type="button"
            className="bt-w2-btn-secondary"
            onClick={() => setUseSamplePreview(false)}
          >
            {t('Exit Sample Preview')}
          </button>
        </div>
      )}

      <div
        className="bt-w2-tablist"
        role="tablist"
        aria-label={t('Statistical Edge Analytics Tabs')}
        onKeyDown={handleTabKeyDown}
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`bt-w2-tab-${tab.id}`}
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              className="bt-w2-tab"
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={14} aria-hidden="true" />
              <span>{t(tab.label)}</span>
            </button>
          );
        })}
      </div>

      <div className="bt-w2-card" role="tabpanel" aria-labelledby={`bt-w2-tab-${activeTab}`}>
        {/* TAB 1: 1,000-Run Monte Carlo Simulator */}
        {activeTab === 'monte-carlo' && (
          <div>
            {lowSample && !useSamplePreview ? (
              <div className="bt-w2-banner" role="status">
                <span>
                  {t(
                    'Need at least 10 closed trades to run a meaningful 1,000-path Monte Carlo simulation.',
                  )}{' '}
                  (<bdi dir="ltr">{closedTrades.length}/10</bdi>)
                </span>
                <button
                  type="button"
                  className="bt-w2-btn-primary"
                  onClick={() => setUseSamplePreview(true)}
                >
                  {t('Preview with Sample Data')}
                </button>
              </div>
            ) : (
              <>
                <div className="bt-w2-controls">
                  <label className="bt-w2-field">
                    <span>{t('Horizon (Trades)')}</span>
                    <select
                      className="bt-w2-select"
                      value={horizon}
                      onChange={(e) => setHorizon(Number(e.target.value) === 100 ? 100 : 50)}
                    >
                      <option value={50}>50</option>
                      <option value={100}>100</option>
                    </select>
                  </label>

                  <label className="bt-w2-field">
                    <span>{t('Risk per Trade (%)')}</span>
                    <input
                      className="bt-w2-input"
                      type="number"
                      min={0.1}
                      max={5}
                      step={0.1}
                      value={riskPct}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        if (Number.isFinite(v)) setRiskPct(Math.max(0.1, Math.min(5, v)));
                      }}
                    />
                  </label>

                  <label className="bt-w2-field">
                    <span>{t('MLL Drawdown Threshold (%)')}</span>
                    <input
                      className="bt-w2-input"
                      type="number"
                      min={1}
                      max={25}
                      step={0.5}
                      value={mllPct}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        if (Number.isFinite(v)) setMllPct(Math.max(1, Math.min(25, v)));
                      }}
                    />
                  </label>

                  <button
                    type="button"
                    className="bt-w2-btn-primary"
                    onClick={() => setMcSeed((s) => s + 17)}
                  >
                    <RefreshCw size={13} aria-hidden="true" />
                    <span>{t('Re-run Simulation')}</span>
                  </button>
                </div>

                <div className="bt-w2-kpi-grid">
                  <div className="bt-w2-kpi">
                    <span className="bt-w2-kpi-label">{t('Median Final Equity')}</span>
                    <span className="bt-w2-kpi-val">
                      <bdi dir="ltr">${mcResult.medianFinalEquity.toLocaleString('en-US')}</bdi>
                    </span>
                  </div>
                  <div className="bt-w2-kpi">
                    <span className="bt-w2-kpi-label">{t('P95 Max Drawdown')}</span>
                    <span className="bt-w2-kpi-val">
                      <bdi dir="ltr">{mcResult.p95MaxDrawdownPct.toFixed(1)}%</bdi>
                    </span>
                  </div>
                  <div className="bt-w2-kpi">
                    <span className="bt-w2-kpi-label">
                      {t('Probability of Ruin / MLL Breach')}
                    </span>
                    <span className="bt-w2-kpi-val">
                      <bdi dir="ltr">{mcResult.ruinProbPct.toFixed(1)}%</bdi>
                    </span>
                  </div>
                  <div className="bt-w2-kpi">
                    <span className="bt-w2-kpi-label">{t('Worst Losing Streak')}</span>
                    <span className="bt-w2-kpi-val">
                      <bdi dir="ltr">
                        P95 {mcResult.p95WorstLosingStreak} · Max {mcResult.maxWorstLosingStreak}
                      </bdi>
                    </span>
                  </div>
                  <div className="bt-w2-kpi">
                    <span className="bt-w2-kpi-label">{t('$50k Prop Pass Odds')}</span>
                    <span className="bt-w2-kpi-val">
                      <bdi dir="ltr">{mcResult.propPassOddsPct.toFixed(1)}%</bdi>
                    </span>
                  </div>
                </div>

                <div className="bt-w2-canvas-wrap">
                  <canvas
                    ref={mcCanvasRef}
                    className="bt-w2-canvas"
                    aria-label={t('Monte Carlo P5, P50, and P95 equity fan chart')}
                  />
                  <div className="bt-w2-legend">
                    <span className="bt-w2-legend-item">
                      <span className="bt-w2-swatch" style={{ background: '#34c759' }} />
                      <span>
                        {t('P95 Best-Case')}:{' '}
                        <bdi dir="ltr">${mcResult.p95FinalEquity.toLocaleString('en-US')}</bdi>
                      </span>
                    </span>
                    <span className="bt-w2-legend-item">
                      <span className="bt-w2-swatch" style={{ background: '#0071e3' }} />
                      <span>
                        {t('P50 Median')}:{' '}
                        <bdi dir="ltr">${mcResult.medianFinalEquity.toLocaleString('en-US')}</bdi>
                      </span>
                    </span>
                    <span className="bt-w2-legend-item">
                      <span className="bt-w2-swatch" style={{ background: '#ff3b30' }} />
                      <span>
                        {t('P5 Worst-Case')}:{' '}
                        <bdi dir="ltr">${mcResult.p5FinalEquity.toLocaleString('en-US')}</bdi>
                      </span>
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 2: MAE / MFE Exit Optimizer */}
        {activeTab === 'mae-mfe' && (
          <div>
            {!activeTrades.length ? (
              <div className="bt-w2-banner" role="status">
                <span>{t('Log closed trades or preview sample data to analyze MAE / MFE exits.')}</span>
                <button
                  type="button"
                  className="bt-w2-btn-primary"
                  onClick={() => setUseSamplePreview(true)}
                >
                  {t('Preview with Sample Data')}
                </button>
              </div>
            ) : (
              <>
                <div className="bt-w2-kpi-grid">
                  <div className="bt-w2-kpi">
                    <span className="bt-w2-kpi-label">{t('Average MAE')}</span>
                    <span className="bt-w2-kpi-val">
                      <bdi dir="ltr">-{maeResult.avgMaeR.toFixed(2)}R</bdi>
                    </span>
                  </div>
                  <div className="bt-w2-kpi">
                    <span className="bt-w2-kpi-label">{t('Average MFE')}</span>
                    <span className="bt-w2-kpi-val">
                      <bdi dir="ltr">+{maeResult.avgMfeR.toFixed(2)}R</bdi>
                    </span>
                  </div>
                  <div className="bt-w2-kpi">
                    <span className="bt-w2-kpi-label">{t('Avg Left on Table')}</span>
                    <span className="bt-w2-kpi-val">
                      <bdi dir="ltr">{maeResult.avgLeftOnTableR.toFixed(2)}R</bdi>
                    </span>
                  </div>
                  {maeResult.bestCombo && (
                    <div className="bt-w2-kpi">
                      <span className="bt-w2-kpi-label">{t('Highest-Expectancy Combo')}</span>
                      <span className="bt-w2-kpi-val">
                        <bdi dir="ltr">
                          {maeResult.bestCombo.stopR}R / {maeResult.bestCombo.targetR}R (
                          {maeResult.bestCombo.expectancyR >= 0 ? '+' : ''}
                          {maeResult.bestCombo.expectancyR.toFixed(2)}R)
                        </bdi>
                      </span>
                    </div>
                  )}
                </div>

                <div className="bt-w2-canvas-wrap" style={{ position: 'relative' }}>
                  <canvas
                    ref={maeCanvasRef}
                    className="bt-w2-canvas"
                    style={{ cursor: hoveredMaePt?.point.entryEpoch && onJumpToEpoch ? 'pointer' : 'default' }}
                    onPointerMove={handleMaePointerMove}
                    onPointerLeave={() => setHoveredMaePt(null)}
                    onClick={handleMaeClick}
                    aria-label={t('MAE versus MFE scatter plot')}
                  />
                  {hoveredMaePt && (
                    <div
                      className="bt-w2-scatter-tooltip"
                      style={{
                        left: Math.min(Math.max(8, hoveredMaePt.x + 12), 260),
                        top: Math.max(8, hoveredMaePt.y - 12),
                      }}
                    >
                      <span>
                        MAE: <bdi dir="ltr">-{hoveredMaePt.point.maeR.toFixed(2)}R</bdi> · MFE:{' '}
                        <bdi dir="ltr">+{hoveredMaePt.point.mfeR.toFixed(2)}R</bdi>
                      </span>
                      <span>
                        Net:{' '}
                        <bdi dir="ltr">
                          {hoveredMaePt.point.netR >= 0 ? '+' : ''}
                          {hoveredMaePt.point.netR.toFixed(2)}R
                        </bdi>
                      </span>
                      {hoveredMaePt.point.entryEpoch && onJumpToEpoch && (
                        <span style={{ opacity: 0.75 }}>{t('Click to inspect')}</span>
                      )}
                    </div>
                  )}
                  <div className="bt-w2-legend">
                    <span className="bt-w2-legend-item">
                      <span className="bt-w2-swatch" style={{ background: '#34c759' }} />
                      <span>{t('Winning Trades (MFE vs MAE)')}</span>
                    </span>
                    <span className="bt-w2-legend-item">
                      <span className="bt-w2-swatch" style={{ background: '#ff3b30' }} />
                      <span>{t('Losing Trades (MFE vs MAE)')}</span>
                    </span>
                  </div>
                </div>

                {closedTrades.length < 30 && (
                  <div className="bt-w2-sample-guard" role="status">
                    <span>
                      <bdi dir="ltr">n = {closedTrades.length} / 30 min</bdi> —{' '}
                      {t('Collect 30+ trades before optimizing stop/target rules.')}
                    </span>
                  </div>
                )}

                <div className="bt-w2-table-wrap" tabIndex={0} role="region" aria-label={t('Counterfactual Stop and Target Grid')}>
                  <table className="bt-w2-table">
                    <thead>
                      <tr>
                        <th>{t('Fixed Stop (R)')}</th>
                        <th>{t('Fixed Target (R)')}</th>
                        <th>{t('Sim. Win Rate')}</th>
                        <th>{t('Sim. Expectancy (R)')}</th>
                        <th>{t('Sim. Total Net (R)')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {maeResult.combos.map((row) => (
                        <tr
                          key={`${row.stopR}_${row.targetR}`}
                          className={row.isBest ? 'bt-w2-row-best' : undefined}
                        >
                          <th>
                            <bdi dir="ltr">{row.stopR.toFixed(2)}R</bdi>
                          </th>
                          <td>
                            <bdi dir="ltr">{row.targetR.toFixed(1)}R</bdi>
                          </td>
                          <td>
                            <bdi dir="ltr">{row.winRatePct.toFixed(1)}%</bdi>
                          </td>
                          <td>
                            <bdi dir="ltr">
                              {row.expectancyR >= 0 ? '+' : ''}
                              {row.expectancyR.toFixed(2)}R
                            </bdi>
                          </td>
                          <td>
                            <bdi dir="ltr">
                              {row.totalNetR >= 0 ? '+' : ''}
                              {row.totalNetR.toFixed(2)}R
                            </bdi>
                          </td>
                        </tr>
                      ))}
                      {maeResult.autoBeRows.map((row) => (
                        <tr key={`auto_be_${row.targetR}`} className="bt-w2-row-whatif">
                          <th>{t('Auto-BE at +1R')}</th>
                          <td>
                            <bdi dir="ltr">{row.targetR.toFixed(1)}R</bdi>
                          </td>
                          <td>
                            <bdi dir="ltr">{row.winRatePct.toFixed(1)}%</bdi>
                          </td>
                          <td>
                            <bdi dir="ltr">
                              {row.expectancyR >= 0 ? '+' : ''}
                              {row.expectancyR.toFixed(2)}R
                            </bdi>
                          </td>
                          <td>
                            <bdi dir="ltr">
                              {row.totalNetR >= 0 ? '+' : ''}
                              {row.totalNetR.toFixed(2)}R
                            </bdi>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 3: Session & Killzone Performance Heatmap */}
        {activeTab === 'heatmap' && (
          <div>
            {!activeTrades.length ? (
              <div className="bt-w2-banner" role="status">
                <span>{t('Log closed trades or preview sample data to view your NY ET killzone heatmap.')}</span>
                <button
                  type="button"
                  className="bt-w2-btn-primary"
                  onClick={() => setUseSamplePreview(true)}
                >
                  {t('Preview with Sample Data')}
                </button>
              </div>
            ) : (
              <>
                <div className="bt-w2-kpi-grid">
                  <div className="bt-w2-kpi">
                    <span className="bt-w2-kpi-label">{t('Strongest Window')}</span>
                    <span className="bt-w2-kpi-val">
                      {heatmapResult.strongestCell ? (
                        <>
                          {t(heatmapResult.strongestCell.session)}{' '}
                          {t(heatmapResult.strongestCell.day)} (
                          <bdi dir="ltr">
                            {heatmapResult.strongestCell.netExpectancyR >= 0 ? '+' : ''}
                            {heatmapResult.strongestCell.netExpectancyR.toFixed(2)}R
                          </bdi>
                          )
                        </>
                      ) : (
                        '—'
                      )}
                    </span>
                  </div>
                  <div className="bt-w2-kpi">
                    <span className="bt-w2-kpi-label">{t('Weakest Window')}</span>
                    <span className="bt-w2-kpi-val">
                      {heatmapResult.weakestCell ? (
                        <>
                          {t(heatmapResult.weakestCell.session)}{' '}
                          {t(heatmapResult.weakestCell.day)} (
                          <bdi dir="ltr">
                            {heatmapResult.weakestCell.netExpectancyR >= 0 ? '+' : ''}
                            {heatmapResult.weakestCell.netExpectancyR.toFixed(2)}R
                          </bdi>
                          )
                        </>
                      ) : (
                        '—'
                      )}
                    </span>
                  </div>
                </div>

                <div className="bt-w2-table-wrap" tabIndex={0} role="region" aria-label={t('Session and Killzone Performance Heatmap')}>
                  <table className="bt-w2-table">
                    <thead>
                      <tr>
                        <th>{t('ICT Session (NY ET)')}</th>
                        {HEATMAP_DAYS.map((day) => (
                          <th key={day}>{t(day)}</th>
                        ))}
                        <th>{t('Session Total')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {HEATMAP_SESSIONS.map((session) => {
                        const rowSum = heatmapResult.rowSummaries.find((r) => r.session === session);
                        return (
                          <tr key={session}>
                            <th>{t(session)}</th>
                            {HEATMAP_DAYS.map((day) => {
                              const cell = heatmapResult.cells[session][day];
                              if (cell.count === 0) {
                                return (
                                  <td key={day}>
                                    <span className="bt-w2-hm-empty">—</span>
                                  </td>
                                );
                              }
                              const tone =
                                cell.netExpectancyR >= 0.2
                                  ? 'bt-w2-hm-pos'
                                  : cell.netExpectancyR < 0
                                    ? 'bt-w2-hm-neg'
                                    : 'bt-w2-hm-flat';
                              return (
                                <td key={day}>
                                  <div className={`bt-w2-hm-cell ${tone}`}>
                                    <strong>
                                      <bdi dir="ltr">
                                        {cell.netExpectancyR >= 0 ? '+' : ''}
                                        {cell.netExpectancyR.toFixed(2)}R
                                      </bdi>
                                    </strong>
                                    <span>
                                      <bdi dir="ltr">
                                        {cell.count}t · {cell.winRatePct.toFixed(0)}%
                                      </bdi>
                                    </span>
                                  </div>
                                </td>
                              );
                            })}
                            <td>
                              {rowSum && rowSum.count > 0 ? (
                                <bdi dir="ltr">
                                  {rowSum.netExpectancyR >= 0 ? '+' : ''}
                                  {rowSum.netExpectancyR.toFixed(2)}R ({rowSum.count}t ·{' '}
                                  {rowSum.winRatePct.toFixed(0)}%)
                                </bdi>
                              ) : (
                                '—'
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {mistakeCostRows.length > 0 && (
                  <>
                    <h3 className="bt-w2-subhead">{t('Mistake-Cost Breakdown')}</h3>
                    <div
                      className="bt-w2-table-wrap"
                      tabIndex={0}
                      role="region"
                      aria-label={t('Mistake-Cost Breakdown')}
                    >
                      <table className="bt-w2-table">
                        <thead>
                          <tr>
                            <th>{t('Mistake')}</th>
                            <th>{t('Trades')}</th>
                            <th>{t('Win Rate')}</th>
                            <th>{t('Net R')}</th>
                            <th>{t('Net $')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {mistakeCostRows.map((row) => (
                            <tr key={row.mistakeTag}>
                              <th>{t(row.mistakeTag)}</th>
                              <td>
                                <bdi dir="ltr">{row.trades}</bdi>
                              </td>
                              <td>
                                <bdi dir="ltr">{row.winRatePct.toFixed(1)}%</bdi>
                              </td>
                              <td>
                                <bdi dir="ltr">
                                  {row.netR >= 0 ? '+' : ''}
                                  {row.netR.toFixed(2)}R
                                </bdi>
                              </td>
                              <td>
                                <bdi dir="ltr">
                                  {row.netPnl < 0 ? '-' : '+'}$
                                  {Math.abs(row.netPnl).toLocaleString('en-US', {
                                    maximumFractionDigits: 0,
                                  })}
                                </bdi>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        )}

        {/* TAB 4: GTO 5-Node Process Leak Breakdown */}
        {activeTab === 'gto-leaks' && (
          <div>
            {!activeTrades.length ? (
              <div className="bt-w2-banner" role="status">
                <span>{t('Log closed trades or preview sample data to inspect 5-node process leaks.')}</span>
                <button
                  type="button"
                  className="bt-w2-btn-primary"
                  onClick={() => setUseSamplePreview(true)}
                >
                  {t('Preview with Sample Data')}
                </button>
              </div>
            ) : (
              <>
                <div className="bt-w2-kpi-grid">
                  <div className="bt-w2-kpi">
                    <span className="bt-w2-kpi-label">{t('5-Node Process Score')}</span>
                    <span className="bt-w2-kpi-val">
                      <bdi dir="ltr">{gtoReport.avgProcessScore}/100</bdi>
                    </span>
                  </div>
                  <div className="bt-w2-kpi">
                    <span className="bt-w2-kpi-label">{t('Ranked Leaks Detected')}</span>
                    <span className="bt-w2-kpi-val">
                      <bdi dir="ltr">{gtoReport.rankedLeaks.length}</bdi>
                    </span>
                  </div>
                  {topBlunderTrade && onRetryBlunder && (
                    <div className="bt-w2-kpi" style={{ justifyContent: 'center' }}>
                      <button
                        type="button"
                        className="bt-w2-btn-primary"
                        onClick={() => onRetryBlunder(topBlunderTrade)}
                      >
                        <RotateCcw size={13} aria-hidden="true" />
                        <span>{t('Retry Top Blunder')}</span>
                      </button>
                    </div>
                  )}
                </div>

                {gtoReport.rankedLeaks.length === 0 ? (
                  <div className="bt-w2-banner bt-w2-banner--ok" role="status">
                    <span>{t('Zero rule-break leaks detected across all 5 ICT decision nodes.')}</span>
                  </div>
                ) : (
                  <div className="bt-w2-table-wrap" tabIndex={0} role="region" aria-label={t('5-Node Process Leak Breakdown')}>
                    <table className="bt-w2-table">
                      <thead>
                        <tr>
                          <th>{t('ICT Decision Node')}</th>
                          <th>{t('Severity')}</th>
                          <th>{t('Freq')}</th>
                          <th>{t('Expected R-Loss × Freq')}</th>
                          <th>{t('Cause')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {gtoReport.rankedLeaks.map((leak) => (
                          <tr key={leak.key}>
                            <th>{t(leak.nodeLabel)}</th>
                            <td>{t(leak.grade)}</td>
                            <td>
                              <bdi dir="ltr">
                                {leak.occurrences}t ({leak.frequencyPct.toFixed(0)}%)
                              </bdi>
                            </td>
                            <td>
                              <bdi dir="ltr">-{leak.impactScore.toFixed(3)}R</bdi>
                            </td>
                            <td>
                              <span
                                className={`bt-w2-cause-tag ${
                                  leak.causeTag === 'Canonical rule break' ? 'is-rule' : 'is-variance'
                                }`}
                              >
                                {t(leak.causeTag)}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* TAB 5: In-Sample vs. Out-of-Sample Rule-Freeze Split */}
        {activeTab === 'oos-split' && (
          <div>
            {oosResult.decayStatus === 'warning' && (
              <div className="bt-w2-banner bt-w2-banner--danger" role="alert">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <AlertTriangle size={16} aria-hidden="true" />
                  <span>
                    {t(
                      'Edge Decay / Curve-Fit Warning: Out-of-Sample expectancy dropped sharply below In-Sample.',
                    )}{' '}
                    (
                    <bdi dir="ltr">
                      {oosResult.expectancyDeltaR >= 0 ? '+' : ''}
                      {oosResult.expectancyDeltaR.toFixed(2)}R
                    </bdi>
                    )
                  </span>
                </span>
              </div>
            )}

            {oosResult.decayStatus === 'healthy' && (
              <div className="bt-w2-banner bt-w2-banner--ok" role="status">
                <span>
                  {t('Out-of-Sample expectancy is holding near In-Sample performance.')}
                </span>
              </div>
            )}

            {oosResult.decayStatus === 'insufficient' && (
              <div className="bt-w2-banner" role="status">
                <span>
                  {rulesFrozenAt
                    ? t('Rules frozen. Log at least 5 In-Sample and 5 Out-of-Sample trades to test for curve-fitting.')
                    : t('Click "Freeze Rules & Start OOS" above before logging your forward validation trades.')}
                </span>
              </div>
            )}

            <div className="bt-w2-split-grid">
              <div className="bt-w2-split-card">
                <strong>{t('In-Sample (Rule Discovery)')}</strong>
                <div className="bt-w2-split-row">
                  <span>{t('Trades')}</span>
                  <strong><bdi dir="ltr">{oosResult.inSample.trades}</bdi></strong>
                </div>
                <div className="bt-w2-split-row">
                  <span>{t('Win Rate')}</span>
                  <strong><bdi dir="ltr">{oosResult.inSample.winRatePct.toFixed(1)}%</bdi></strong>
                </div>
                <div className="bt-w2-split-row">
                  <span>{t('Net Expectancy (R)')}</span>
                  <strong>
                    <bdi dir="ltr">
                      {oosResult.inSample.netExpectancyR >= 0 ? '+' : ''}
                      {oosResult.inSample.netExpectancyR.toFixed(2)}R
                    </bdi>
                  </strong>
                </div>
                <div className="bt-w2-split-row">
                  <span>{t('Profit Factor')}</span>
                  <strong><bdi dir="ltr">{oosResult.inSample.profitFactor.toFixed(2)}</bdi></strong>
                </div>
                <div className="bt-w2-split-row">
                  <span>{t('Average Process Score')}</span>
                  <strong><bdi dir="ltr">{oosResult.inSample.avgProcessScore}/100</bdi></strong>
                </div>
              </div>

              <div className="bt-w2-split-card">
                <strong>{t('Out-of-Sample (Frozen Rules)')}</strong>
                <div className="bt-w2-split-row">
                  <span>{t('Trades')}</span>
                  <strong><bdi dir="ltr">{oosResult.outOfSample.trades}</bdi></strong>
                </div>
                <div className="bt-w2-split-row">
                  <span>{t('Win Rate')}</span>
                  <strong><bdi dir="ltr">{oosResult.outOfSample.winRatePct.toFixed(1)}%</bdi></strong>
                </div>
                <div className="bt-w2-split-row">
                  <span>{t('Net Expectancy (R)')}</span>
                  <strong>
                    <bdi dir="ltr">
                      {oosResult.outOfSample.netExpectancyR >= 0 ? '+' : ''}
                      {oosResult.outOfSample.netExpectancyR.toFixed(2)}R
                    </bdi>
                  </strong>
                </div>
                <div className="bt-w2-split-row">
                  <span>{t('Profit Factor')}</span>
                  <strong><bdi dir="ltr">{oosResult.outOfSample.profitFactor.toFixed(2)}</bdi></strong>
                </div>
                <div className="bt-w2-split-row">
                  <span>{t('Average Process Score')}</span>
                  <strong><bdi dir="ltr">{oosResult.outOfSample.avgProcessScore}/100</bdi></strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default BacktestWave2Analytics;
