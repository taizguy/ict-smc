import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AreaSeries,
  ColorType,
  createChart,
  createSeriesMarkers,
  type IChartApi,
  type ISeriesApi,
  type Time,
  type UTCTimestamp,
} from 'lightweight-charts';
import { Sliders, Upload } from 'lucide-react';
import '../../styles/practice-v2.css';
import { useTranslation } from '../../i18n/TranslationProvider';
import {
  BACKTEST_PRESETS,
  parseBacktestCsv,
  runBacktestV2,
  type BacktestDataset,
  type BacktestRuleConfig,
  type BacktestTrade,
  type BtEntryArray,
  type BtSessionFilter,
  type BtStructureTrigger,
} from '../../utils/practiceV2/backtestEngineV2';
import { LightweightPracticeChart } from './chart/LightweightPracticeChart';
import { getDocumentFontFamily } from './chart/primitives/primitiveUtils';
import type { SignalOverlayConfig } from './chart/primitives/SignalMarkerPrimitive';
import type { PositionBoxConfig } from './chart/primitives/PositionBoxPrimitive';

export interface BacktestLabWorkspaceProps {
  initialPresetSlug?: string;
}

const DATASET_IDS = ['nq-5m-60d', 'nq-15m-60d', 'nq-1m-7d'] as const;

function nyFmt(tsSeconds: number): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(tsSeconds * 1000));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return `${get('month')}-${get('day')} ${get('hour')}:${get('minute')} NY`;
}

export const BacktestLabWorkspace: React.FC<BacktestLabWorkspaceProps> = ({
  initialPresetSlug = '2022-mentorship-model',
}) => {
  const { locale } = useTranslation();
  const ur = locale === 'ur';
  const nIdx = ur ? 1 : 0;
  const T = (en: string, u: string) => (ur ? u : en);

  const matchedPreset =
    BACKTEST_PRESETS.find((p) => p.slug === initialPresetSlug) ?? BACKTEST_PRESETS[0];

  const [presetSlug, setPresetSlug] = useState(matchedPreset.slug);
  const [rules, setRules] = useState<BacktestRuleConfig>(matchedPreset.rules);

  useEffect(() => {
    const next = BACKTEST_PRESETS.find((p) => p.slug === initialPresetSlug);
    if (next) {
      setPresetSlug(next.slug);
      setRules(next.rules);
    }
  }, [initialPresetSlug]);

  const [datasetId, setDatasetId] = useState<string>('nq-5m-60d');
  const [dataset, setDataset] = useState<BacktestDataset | null>(null);
  const [csvError, setCsvError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [splitPct, setSplitPct] = useState(65);
  const [selectedTradeId, setSelectedTradeId] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(
    () =>
      typeof document !== 'undefined' &&
      document.documentElement.dataset.theme === 'dark',
  );

  useEffect(() => {
    const obs = new MutationObserver(() => {
      setIsDark(document.documentElement.dataset.theme === 'dark');
    });
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (datasetId === 'custom-csv') return;
    const abort = new AbortController();
    setLoadError(false);
    setCsvError(null);
    fetch(`/data/practice-v2/datasets/${datasetId}.json`, { signal: abort.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Dataset unavailable');
        return res.json() as Promise<BacktestDataset>;
      })
      .then((loaded) => {
        setDataset(loaded);
        setSplitPct(Math.round((loaded.defaultSplitIndex / loaded.bars.length) * 100));
        setSelectedTradeId(null);
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') setLoadError(true);
      });
    return () => abort.abort();
  }, [datasetId]);

  const splitIndex = useMemo(() => {
    if (!dataset) return 0;
    return Math.max(
      20,
      Math.min(dataset.bars.length - 10, Math.round((dataset.bars.length * splitPct) / 100)),
    );
  }, [dataset, splitPct]);

  const result = useMemo(() => {
    if (!dataset) return null;
    return runBacktestV2(dataset.bars, rules, splitIndex);
  }, [dataset, rules, splitIndex]);

  const inspectedTrade = useMemo<BacktestTrade | null>(() => {
    if (!result || !result.trades.length) return null;
    if (selectedTradeId) {
      return result.trades.find((t) => t.id === selectedTradeId) ?? result.trades[0];
    }
    return (
      result.trades.find((t) => t.exitBarIdx - t.sweepIdx >= 8 && t.exitReason === 'tp') ??
      result.trades.find((t) => t.exitBarIdx - t.sweepIdx >= 6) ??
      result.trades[0]
    );
  }, [result, selectedTradeId]);

  // Equity Curve chart
  const eqHostRef = useRef<HTMLDivElement>(null);
  const eqChartRef = useRef<IChartApi | null>(null);
  const eqSeriesRef = useRef<ISeriesApi<'Area'> | null>(null);
  const eqMarkersRef = useRef<ReturnType<typeof createSeriesMarkers> | null>(null);

  useEffect(() => {
    const host = eqHostRef.current;
    if (!host) return;
    const bg = isDark ? '#151515' : '#ffffff';
    const ink = isDark ? '#eceef2' : '#253033';
    const grid = isDark ? 'rgba(236,238,242,0.06)' : 'rgba(37,48,51,0.07)';
    const line = isDark ? '#28b891' : '#168767';

    const chart = createChart(host, {
      autoSize: true,
      height: 170,
      layout: {
        background: { type: ColorType.Solid, color: bg },
        textColor: ink,
        fontFamily: getDocumentFontFamily(),
        fontSize: 11,
        attributionLogo: false,
      },
      grid: {
        vertLines: { color: grid },
        horzLines: { color: grid },
      },
      rightPriceScale: { borderColor: isDark ? '#3b4149' : '#d9ddd8' },
      timeScale: { borderColor: isDark ? '#3b4149' : '#d9ddd8', timeVisible: true },
    });
    const series = chart.addSeries(AreaSeries, {
      lineColor: line,
      topColor: isDark ? 'rgba(40, 184, 145, 0.28)' : 'rgba(22, 135, 103, 0.22)',
      bottomColor: 'rgba(22, 135, 103, 0.01)',
      lineWidth: 2,
    });
    const markers = createSeriesMarkers(series, []);
    eqChartRef.current = chart;
    eqSeriesRef.current = series;
    eqMarkersRef.current = markers;

    return () => {
      markers.detach();
      chart.remove();
      eqChartRef.current = null;
      eqSeriesRef.current = null;
      eqMarkersRef.current = null;
    };
  }, [isDark, Boolean(dataset)]);

  useEffect(() => {
    const chart = eqChartRef.current;
    const series = eqSeriesRef.current;
    const markers = eqMarkersRef.current;
    if (!chart || !series || !markers || !result) return;

    // Deduplicate strictly increasing timestamps for lightweight-charts AreaSeries
    const deduped: Array<{ time: UTCTimestamp; value: number; isOos: boolean }> = [];
    for (const pt of result.equityCurve) {
      const prev = deduped[deduped.length - 1];
      if (prev && prev.time === pt.time) {
        prev.value = pt.value;
      } else {
        deduped.push({ time: pt.time as UTCTimestamp, value: pt.value, isOos: pt.isOutOfSample });
      }
    }
    series.setData(deduped.map(({ time, value }) => ({ time, value })));

    const firstOos = deduped.find((d) => d.isOos);
    markers.setMarkers(
      firstOos
        ? [
            {
              time: firstOos.time,
              position: 'aboveBar',
              color: isDark ? '#ffc28c' : '#aa4e12',
              shape: 'arrowDown',
              text: 'OOS Split',
            },
          ]
        : [],
    );
    chart.timeScale().fitContent();
  }, [result, isDark]);

  const signalOverlay = useMemo<SignalOverlayConfig | null>(() => {
    if (!inspectedTrade) return null;
    const isShort = inspectedTrade.direction === 'SHORT';
    const isBull = !isShort;
    const poolType = isShort ? 'BSL' : 'SSL';
    const liqPrice = inspectedTrade.liquidityPrice ?? inspectedTrade.sweepPrice;
    return {
      activePhase: 'all',
      liquidity: {
        startTime: inspectedTrade.liquidityStartTime ?? inspectedTrade.sweepTime,
        endTime: inspectedTrade.sweepTime,
        price: liqPrice,
        label: `① ${poolType} ${liqPrice.toFixed(2)}`,
        isHigh: isShort,
      },
      sweep: {
        time: inspectedTrade.sweepTime,
        price: inspectedTrade.sweepPrice,
        label: `② Sweep ${inspectedTrade.sweepPrice.toFixed(2)}`,
        isHigh: isShort,
      },
      trigger: {
        startTime: inspectedTrade.triggerStartTime,
        endTime: inspectedTrade.triggerTime,
        price: inspectedTrade.triggerPrice,
        label: `③ ${inspectedTrade.triggerKind} ${inspectedTrade.triggerPrice.toFixed(2)}`,
        isBullish: isBull,
      },
      arrayZone: {
        startTime: inspectedTrade.zoneStartTime,
        endTime: inspectedTrade.entryTime,
        topPrice: inspectedTrade.zoneTop,
        bottomPrice: inspectedTrade.zoneBottom,
        label: `④ ${inspectedTrade.zoneLabel}`,
        isBullish: isBull,
      },
      isDark,
    };
  }, [inspectedTrade, isDark]);

  const positionBox = useMemo<PositionBoxConfig | null>(() => {
    if (!inspectedTrade) return null;
    const tone: 'win' | 'loss' | 'be' =
      inspectedTrade.exitReason === 'be'
        ? 'be'
        : inspectedTrade.netR >= 0
          ? 'win'
          : 'loss';
    const rText = `${inspectedTrade.netR >= 0 ? '+' : ''}${inspectedTrade.netR.toFixed(2)}R`;
    return {
      startTime: inspectedTrade.entryTime,
      endTime: inspectedTrade.exitTime,
      entry: inspectedTrade.entryPrice,
      stop: inspectedTrade.stopPrice,
      target: inspectedTrade.targetPrice,
      direction: inspectedTrade.direction === 'LONG' ? 'long' : 'short',
      isDark,
      exitMarker: {
        time: inspectedTrade.exitTime,
        price: inspectedTrade.exitPrice,
        label: inspectedTrade.exitReason === 'be' ? `BE (${rText})` : rText,
        tone,
      },
    };
  }, [inspectedTrade, isDark]);

  const focusRange = useMemo(() => {
    if (!inspectedTrade || !dataset) return null;
    const startBar = Math.max(0, inspectedTrade.sweepIdx - 14);
    const minEnd = Math.min(dataset.bars.length - 1, startBar + 42);
    const endBar = Math.min(dataset.bars.length - 1, Math.max(minEnd, inspectedTrade.exitBarIdx + 10));
    return { startBar, endBar };
  }, [inspectedTrade, dataset]);

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseBacktestCsv(String(reader.result ?? ''));
      if (parsed.error) {
        setCsvError(parsed.error);
        return;
      }
      setCsvError(null);
      setDatasetId('custom-csv');
      const defSplit = Math.floor(parsed.bars.length * 0.65);
      setDataset({
        id: 'custom-csv',
        symbol: file.name.replace(/\.csv$/i, ''),
        timeframe: 'CSV',
        tickSize: 0.25,
        source: `Local CSV · ${file.name}`,
        sourceUrl: 'https://learnsmc.xyz/tools/backtest/',
        label: [`Local CSV (${file.name})`, `مقامی CSV (${file.name})`],
        startIso: new Date(parsed.bars[0].time * 1000).toISOString(),
        endIso: new Date(parsed.bars[parsed.bars.length - 1].time * 1000).toISOString(),
        defaultSplitIndex: defSplit,
        bars: parsed.bars,
      });
      setSplitPct(65);
      setSelectedTradeId(null);
    };
    reader.readAsText(file);
  };

  if (loadError) {
    return (
      <div className="pv2-error">
        {T('Backtest dataset could not load.', 'بیک ٹیسٹ ڈیٹا لوڈ نہیں ہو سکا۔')}
      </div>
    );
  }

  return (
    <section
      className="pv2-terminal pv2-bt-terminal"
      aria-label={T('Visual ICT Backtest Lab', 'بصری ICT بیک ٹیسٹ لیب')}
    >
      {/* 6 Strategy Presets */}
      <div className="pv2-drill-switcher" role="tablist" aria-label={T('Strategy presets', 'اسٹریٹجی پری سیٹس')}>
        <span className="pv2-switcher-label">{T('Preset:', 'پری سیٹ:')}</span>
        {BACKTEST_PRESETS.map((p) => (
          <button
            key={p.slug}
            type="button"
            role="tab"
            aria-selected={presetSlug === p.slug}
            className={`pv2-switch-pill ${presetSlug === p.slug ? 'is-active' : ''}`}
            onClick={() => {
              setPresetSlug(p.slug);
              setRules(p.rules);
              setSelectedTradeId(null);
            }}
          >
            <span>{p.name[nIdx]}</span>
          </button>
        ))}
      </div>

      {/* Visual ICT Rule Builder & Dataset Controls */}
      <div className="pv2-bt-builder">
        <div className="pv2-bt-builder-head">
          <strong>
            <Sliders size={14} aria-hidden="true" />{' '}
            {T('Visual Rule Builder & Dataset Split', 'بصری رول بلڈر اور ڈیٹا تقسیم')}
          </strong>
          <label className="pv2-bt-csv-btn">
            <Upload size={13} aria-hidden="true" />
            <span>{T('Upload OHLC CSV (30–20k bars)', 'OHLC CSV اپ لوڈ کریں')}</span>
            <input type="file" accept=".csv,text/csv" onChange={handleCsvUpload} />
          </label>
        </div>

        <div className="pv2-delivery-controls">
          <div className="pv2-delivery-field">
            <label htmlFor="bt-dataset">{T('Historical Dataset', 'تاریخی ڈیٹا')}</label>
            <select
              id="bt-dataset"
              value={datasetId}
              onChange={(e) => setDatasetId(e.target.value)}
            >
              {DATASET_IDS.map((id) => (
                <option key={id} value={id}>
                  {id === 'nq-5m-60d'
                    ? 'NQ=F · 5m (60d)'
                    : id === 'nq-15m-60d'
                      ? 'NQ=F · 15m (60d)'
                      : 'NQ=F · 1m (7d)'}
                </option>
              ))}
              {datasetId === 'custom-csv' && <option value="custom-csv">Custom CSV</option>}
            </select>
          </div>

          <div className="pv2-delivery-field">
            <label htmlFor="bt-session">{T('Session Filter', 'سیشن فلٹر')}</label>
            <select
              id="bt-session"
              value={rules.sessionFilter}
              onChange={(e) =>
                setRules((r) => ({ ...r, sessionFilter: e.target.value as BtSessionFilter }))
              }
            >
              <option value="all">{T('All Sessions', 'تمام سیشنز')}</option>
              <option value="london">London KZ (02–05 ET)</option>
              <option value="ny-am">NY AM KZ (08–11 ET)</option>
              <option value="silver-bullet">Silver Bullet (10–11 ET)</option>
            </select>
          </div>

          <div className="pv2-delivery-field">
            <label htmlFor="bt-sweep">{T('Liquidity Sweep', 'لیکویڈیٹی سویپ')}</label>
            <select
              id="bt-sweep"
              value={rules.requireSweep ? 'yes' : 'no'}
              onChange={(e) =>
                setRules((r) => ({ ...r, requireSweep: e.target.value === 'yes' }))
              }
            >
              <option value="yes">{T('Require Sweep First', 'پہلے سویپ لازمی')}</option>
              <option value="no">{T('No Sweep Required', 'سویپ کے بغیر')}</option>
            </select>
          </div>

          <div className="pv2-delivery-field">
            <label htmlFor="bt-trigger">{T('Structure Trigger', 'ڈھانچے کی تصدیق')}</label>
            <select
              id="bt-trigger"
              value={rules.structureTrigger}
              onChange={(e) =>
                setRules((r) => ({
                  ...r,
                  structureTrigger: e.target.value as BtStructureTrigger,
                }))
              }
            >
              <option value="mss">MSS (Swing Body Close)</option>
              <option value="cisd">CISD (Delivery State)</option>
              <option value="either">MSS or CISD</option>
            </select>
          </div>

          <div className="pv2-delivery-field">
            <label htmlFor="bt-array">{T('Entry Array', 'انٹری ایرے')}</label>
            <select
              id="bt-array"
              value={rules.entryArray}
              onChange={(e) =>
                setRules((r) => ({ ...r, entryArray: e.target.value as BtEntryArray }))
              }
            >
              <option value="first-fvg">First FVG</option>
              <option value="ce-fvg">50% CE FVG</option>
              <option value="order-block">Order Block (OB)</option>
              <option value="ote">OTE (70.5%)</option>
            </select>
          </div>

          <div className="pv2-delivery-field">
            <label htmlFor="bt-target">{T('Target R', 'ہدف R')}</label>
            <select
              id="bt-target"
              value={rules.targetR}
              onChange={(e) =>
                setRules((r) => ({
                  ...r,
                  targetR: Number(e.target.value) as BacktestRuleConfig['targetR'],
                }))
              }
            >
              {[1.5, 2, 2.5, 3].map((v) => (
                <option key={v} value={v}>
                  {v}R
                </option>
              ))}
            </select>
          </div>

          <div className="pv2-delivery-field">
            <label htmlFor="bt-partial">{T('1R Partial + BE', '1R جزوی + BE')}</label>
            <select
              id="bt-partial"
              value={rules.partialAt1RMoveBe ? 'on' : 'off'}
              onChange={(e) =>
                setRules((r) => ({ ...r, partialAt1RMoveBe: e.target.value === 'on' }))
              }
            >
              <option value="on">{T('50% @ +1R + Move BE', '1R پر 50% + BE')}</option>
              <option value="off">{T('Fixed Target / SL', 'مقررہ ہدف / اسٹاپ')}</option>
            </select>
          </div>

          <div className="pv2-delivery-field">
            <label htmlFor="bt-maxday">{T('Max Trades / Day', 'روزانہ حد')}</label>
            <select
              id="bt-maxday"
              value={rules.maxTradesPerDay}
              onChange={(e) =>
                setRules((r) => ({
                  ...r,
                  maxTradesPerDay: Number(e.target.value) as BacktestRuleConfig['maxTradesPerDay'],
                }))
              }
            >
              {[1, 2, 3, 5].map((v) => (
                <option key={v} value={v}>
                  {v} / day
                </option>
              ))}
            </select>
          </div>

          <div className="pv2-delivery-field">
            <label htmlFor="bt-cost">{T('Round-Trip Cost (R)', 'لاگت (R)')}</label>
            <input
              id="bt-cost"
              type="number"
              step="0.01"
              min={0}
              max={0.5}
              value={rules.costR}
              onChange={(e) =>
                setRules((r) => ({
                  ...r,
                  costR: Math.max(0, Math.min(0.5, Number(e.target.value) || 0)),
                }))
              }
            />
          </div>

          <div className="pv2-delivery-field">
            <label htmlFor="bt-split">
              {T(`IS / OOS Split (${splitPct}% / ${100 - splitPct}%)`, `IS / OOS تقسیم (${splitPct}% / ${100 - splitPct}%)`)}
            </label>
            <input
              id="bt-split"
              type="range"
              min={30}
              max={85}
              value={splitPct}
              onChange={(e) => setSplitPct(Number(e.target.value))}
            />
          </div>
        </div>

        {csvError && (
          <p className="pv2-delivery-alert" role="alert">
            {csvError}
          </p>
        )}
      </div>

      {/* KPI Strip + Equity Curve */}
      {result && dataset && (
        <div className="pv2-bt-results">
          <div className="pv2-delivery-metrics" dir="ltr">
            <div className="pv2-metric-card">
              <span>{T('Filled / Unfilled', 'مکمل / غیر فل')}</span>
              <strong>
                {result.overall.trades} / {result.overall.unfilledLimits}
              </strong>
            </div>
            <div className="pv2-metric-card">
              <span>{T('Sample Win % (After Cost)', 'نمونہ جیت % (لاگت بعد)')}</span>
              <strong>{result.overall.winRatePct.toFixed(1)}%</strong>
            </div>
            <div className="pv2-metric-card">
              <span>{T('Expectancy (R/Trade)', 'توقع (R فی ٹریڈ)')}</span>
              <strong>
                {result.overall.expectancyR >= 0 ? '+' : ''}
                {result.overall.expectancyR.toFixed(2)}R
              </strong>
            </div>
            <div className="pv2-metric-card">
              <span>{T('Profit Factor', 'پرافٹ فیکٹر')}</span>
              <strong>
                {result.overall.profitFactor !== null
                  ? result.overall.profitFactor.toFixed(2)
                  : '—'}
              </strong>
            </div>
            <div className="pv2-metric-card is-stop">
              <span>{T('Max Drawdown (R)', 'زیادہ سے زیادہ ڈرا ڈاؤن')}</span>
              <strong>-{result.overall.maxDrawdownR.toFixed(2)}R</strong>
            </div>
            <div className="pv2-metric-card">
              <span>IS vs. OOS Net R</span>
              <strong>
                {result.inSample.netR >= 0 ? '+' : ''}
                {result.inSample.netR.toFixed(1)}R /{' '}
                {result.outOfSample.netR >= 0 ? '+' : ''}
                {result.outOfSample.netR.toFixed(1)}R
              </strong>
            </div>
          </div>

          <div className="pv2-bt-equity-wrap">
            <div className="pv2-bt-eq-head">
              <span>
                {T(
                  `Cumulative Net R Equity Curve (${dataset.bars.length.toLocaleString()} bars · ${dataset.timeframe})`,
                  `مجموعی خالص R ایکویٹی کرو (${dataset.bars.length.toLocaleString()} کینڈلز)`,
                )}
              </span>
              <span className="pv2-timeline-tz" dir="ltr">
                IS: {result.inSample.trades}t · OOS: {result.outOfSample.trades}t
              </span>
            </div>
            <div ref={eqHostRef} className="pv2-bt-equity-host" dir="ltr" />
          </div>

          {/* Full-Width 4-Phase Trade Story Breakdown Bar ABOVE Chart (prevents flex-row axis clipping) */}
          {inspectedTrade && (
            <div className="pv2-bt-breakdown" role="region" aria-label={T('Trade rule breakdown', 'ٹریڈ کے اصول کی تفصیل')}>
              <div className="pv2-bt-phases">
                <strong className={`pv2-bt-dir ${inspectedTrade.direction === 'LONG' ? 'is-long' : 'is-short'}`} dir="ltr">
                  #{inspectedTrade.index} {inspectedTrade.direction} · {inspectedTrade.day}
                </strong>
                <span className="pv2-bt-phase is-p1" dir="ltr">
                  ① {inspectedTrade.direction === 'SHORT' ? 'BSL' : 'SSL'}{' '}
                  {(inspectedTrade.liquidityPrice ?? inspectedTrade.sweepPrice).toFixed(2)}
                </span>
                <span className="pv2-bt-phase is-p2" dir="ltr">
                  ② {T('Sweep', 'سویپ')} {inspectedTrade.sweepPrice.toFixed(2)}
                </span>
                <span className="pv2-bt-phase is-p3" dir="ltr">
                  ③ {inspectedTrade.triggerKind} {inspectedTrade.triggerPrice.toFixed(2)}
                </span>
                <span className="pv2-bt-phase is-p4" dir="ltr">
                  ④ {inspectedTrade.zoneLabel}
                </span>
              </div>
              <div className="pv2-bt-outcome" dir="ltr">
                <span className="pv2-bt-prices">
                  {T('Entry', 'انٹری')} {inspectedTrade.entryPrice.toFixed(2)} · SL {inspectedTrade.stopPrice.toFixed(2)} · TP {inspectedTrade.targetPrice.toFixed(2)}
                </span>
                <span
                  className={`pv2-bt-result-pill ${
                    inspectedTrade.exitReason === 'be'
                      ? 'is-be'
                      : inspectedTrade.netR >= 0
                        ? 'is-win'
                        : 'is-loss'
                  }`}
                >
                  {inspectedTrade.exitReason === 'be' && inspectedTrade.partialTaken
                    ? T('50% @ +1R → BE Stop', '50% منافع → بریک ایون')
                    : inspectedTrade.exitReason === 'tp'
                      ? T('Target Hit', 'ہدف مکمل')
                      : inspectedTrade.exitReason === 'sl'
                        ? T('Stopped Out', 'اسٹاپ ہٹ')
                        : T('Session Close', 'سیشن اختتام')}{' '}
                  ({inspectedTrade.netR >= 0 ? '+' : ''}
                  {inspectedTrade.netR.toFixed(2)}R)
                </span>
              </div>
            </div>
          )}

          {/* Interactive Candlestick Chart + Clickable Trade Log */}
          <div className="pv2-bt-inspect-grid">
            <div className="pv2-workspace">
              <LightweightPracticeChart
                boardId={`${dataset.id}-${presetSlug}`}
                bars={dataset.bars}
                priceDecimals={2}
                tickSize={0.25}
                instrument={dataset.symbol}
                timeframe={dataset.timeframe}
                activeTool="pan"
                magnetEnabled={false}
                marks={[]}
                selectedMarkId={null}
                gradeResult={null}
                showSolution={false}
                locale={locale === 'ur' ? 'ur' : 'en'}
                signalOverlay={signalOverlay}
                positionBox={positionBox}
                focusRange={focusRange}
                preserveViewportOnBarsChange
                onAddMark={() => {}}
                onUpdateMark={() => {}}
                onSelectMark={() => {}}
              />
            </div>

            <aside className="pv2-bt-log" aria-label={T('Trade log', 'ٹریڈ لاگ')}>
              <div className="pv2-bt-log-head">
                <strong>{T('Trade Log (Click to Inspect)', 'ٹریڈ لاگ (معائنے کے لیے کلک کریں)')}</strong>
                <span>{result.trades.length}</span>
              </div>
              {result.trades.length === 0 ? (
                <p className="pv2-delivery-note">
                  {T(
                    'No qualifying filled trades under these rules. Relax Session Filter, Sweep, or Max Trades/Day.',
                    'ان شرائط کے تحت کوئی مکمل ٹریڈ نہیں ملی۔ سیشن یا سویپ کی شرط نرم کر کے دیکھیں۔',
                  )}
                </p>
              ) : (
                <div className="pv2-bt-log-scroll">
                  <table className="pv2-macro-table">
                    <thead>
                      <tr>
                        <th scope="col">#</th>
                        <th scope="col">{T('Time', 'وقت')}</th>
                        <th scope="col">{T('Side', 'سمت')}</th>
                        <th scope="col">{T('Split', 'حصہ')}</th>
                        <th scope="col">Net R</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.trades.map((tr) => (
                        <tr
                          key={tr.id}
                          className={inspectedTrade?.id === tr.id ? 'is-selected' : undefined}
                          onClick={() => setSelectedTradeId(tr.id)}
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedTradeId(tr.id);
                            }
                          }}
                        >
                          <td dir="ltr">{tr.index}</td>
                          <td dir="ltr">{nyFmt(tr.entryTime)}</td>
                          <td dir="ltr">{tr.direction}</td>
                          <td dir="ltr">{tr.isOutOfSample ? 'OOS' : 'IS'}</td>
                          <td dir="ltr" className={tr.netR >= 0 ? 'is-win' : 'is-loss'}>
                            {tr.netR >= 0 ? '+' : ''}
                            {tr.netR.toFixed(2)}R
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </aside>
          </div>
        </div>
      )}

      <footer className="pv2-footer-note">
        <span>
          {T(
            `Historical rule test (excluding slippage/gaps beyond ${rules.costR.toFixed(2)}R assumed cost; intrabar ambiguity resolves conservatively to SL). Data source: `,
            `تاریخی اصول کی جانچ (${rules.costR.toFixed(2)}R فرضی لاگت سمیت؛ کینڈل کے اندر ابہام میں احتیاطاً SL لاگو)۔ ڈیٹا ماخذ: `,
          )}
          <a
            href={dataset?.sourceUrl ?? 'https://finance.yahoo.com/quote/NQ%3DF/'}
            target="_blank"
            rel="noopener noreferrer"
            translate="no"
          >
            {dataset?.source ?? 'Yahoo Finance · NQ=F'}
          </a>
          {' · '}
          <a
            href="https://www.tradingview.com/lightweight-charts/"
            target="_blank"
            rel="noopener noreferrer"
            translate="no"
          >
            TradingView Lightweight Charts™
          </a>
        </span>
        <span>
          {T(
            'Click any Trade Log row to jump the chart to Sweep + Trigger + Entry Array',
            'چارٹ پر سویپ + ٹرگر + انٹری ایرے دیکھنے کے لیے کسی بھی ٹریڈ پر کلک کریں',
          )}
        </span>
      </footer>
    </section>
  );
};

export default BacktestLabWorkspace;
