import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CandlestickSeries,
  ColorType,
  createChart,
  TickMarkType,
  type IChartApi,
  type ISeriesApi,
  type Time,
  type UTCTimestamp,
} from 'lightweight-charts';
import {
  Clock,
  Crosshair,
  Magnet,
  Maximize2,
  MousePointer,
  RotateCcw,
  Ruler,
  TrendingUp,
} from 'lucide-react';
import '../../styles/practice-v2.css';
import { useTranslation } from '../../i18n/TranslationProvider';
import type { OhlcBar } from '../../types/practiceV2';
import {
  calculateOte,
  finite,
  instrumentSpecs,
  newYorkParts,
  tickPrice,
  type ToolInstrument,
} from '../../utils/toolMath';
import { newYorkInstant } from '../../utils/practiceSessionTime';
import { getDocumentFontFamily } from './chart/primitives/primitiveUtils';
import {
  SessionBoxPrimitive,
  type SessionBandItem,
} from './chart/primitives/SessionBoxPrimitive';
import { FibExtensionPrimitive } from './chart/primitives/FibExtensionPrimitive';

export type DeliverySuiteTab = 'ote-calculator' | 'judas-planner' | 'macro-clock';

export interface DeliverySuiteWorkspaceProps {
  initialTab?: DeliverySuiteTab;
}

interface DeliverySession {
  id: string;
  timeframe: 'M1' | 'M5';
  sessionType: string;
  label: [string, string];
  startNy: string;
  endNy: string;
  barCount: number;
  bars: OhlcBar[];
}

interface DeliverySessionsPayload {
  fetchedAt: string;
  source: string;
  sourceUrl: string;
  symbol: string;
  tickSize: number;
  sessions: DeliverySession[];
}

const DELIVERY_INSTRUMENTS: readonly ToolInstrument[] = [
  'NQ',
  'ES',
  'MNQ',
  'MES',
  'XAUUSD',
  'EURUSD',
];

const MACRO_WINDOWS: ReadonlyArray<{
  start: string;
  end: string;
  label: [string, string];
}> = [
  { start: '02:33', end: '03:00', label: ['Early London Macro', 'ابتدائی لندن میکرو'] },
  { start: '08:50', end: '09:10', label: ['Pre-Open Macro', 'اوپن سے قبل میکرو'] },
  { start: '09:50', end: '10:10', label: ['Morning Macro', 'صبح کا میکرو'] },
  { start: '10:50', end: '11:10', label: ['Late Morning Macro', 'تاخیرِ صبح میکرو'] },
  { start: '11:50', end: '12:10', label: ['Midday Macro', 'دوپہر کا میکرو'] },
  { start: '13:10', end: '13:40', label: ['Afternoon Macro', 'سہ پہر کا میکرو'] },
  { start: '14:50', end: '15:10', label: ['Late Afternoon Macro', 'آخری سیشن میکرو'] },
  { start: '15:50', end: '16:00', label: ['Pre-Close Macro', 'بندش سے قبل میکرو'] },
];

const SESSION_BLOCKS: ReadonlyArray<{
  id: string;
  start: string;
  end: string;
  tone: 'asia' | 'london' | 'ny' | 'silver' | 'pm';
  label: [string, string];
}> = [
  { id: 'london', start: '02:00', end: '05:00', tone: 'london', label: ['London Killzone', 'لندن کل زون'] },
  { id: 'ny-am', start: '07:00', end: '10:00', tone: 'ny', label: ['NY AM Killzone', 'نیویارک AM کل زون'] },
  { id: 'silver', start: '10:00', end: '11:00', tone: 'silver', label: ['Silver Bullet (10–11)', 'سلور بُلٹ (10–11)'] },
  { id: 'ny-pm', start: '13:30', end: '16:00', tone: 'pm', label: ['NY PM Session', 'نیویارک PM سیشن'] },
  { id: 'asia', start: '20:00', end: '24:00', tone: 'asia', label: ['Asia Range', 'ایشیا رینج'] },
];

function toMin(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function nyClock(tsSeconds: number): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(tsSeconds * 1000));
}

function nyDateStr(tsSeconds: number): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(tsSeconds * 1000));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

function nyMinutesOfDay(tsSeconds: number): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(tsSeconds * 1000));
  const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
  const m = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  return h * 60 + m;
}

function formatNyWindowInLocalTz(
  nyYmd: string,
  startHhmm: string,
  endHhmm: string,
  localTz: string,
): string {
  try {
    const startDate = newYorkInstant(nyYmd, startHhmm);
    const endDate =
      endHhmm === '24:00'
        ? new Date(newYorkInstant(nyYmd, '00:00').getTime() + 86400_000)
        : newYorkInstant(nyYmd, endHhmm);
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: localTz,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    });
    return `${fmt.format(startDate)}–${fmt.format(endDate)}`;
  } catch {
    return `${startHhmm}–${endHhmm}`;
  }
}

function deriveDefaultSwing(bars: readonly OhlcBar[], bullish: boolean) {
  if (!bars.length) return { high: 20500, low: 20400, startTime: 0, endTime: 0 };
  let hiIdx = 0;
  let loIdx = 0;
  for (let i = 1; i < bars.length; i++) {
    if (bars[i].high > bars[hiIdx].high) hiIdx = i;
    if (bars[i].low < bars[loIdx].low) loIdx = i;
  }
  const startIdx = bullish ? Math.min(loIdx, hiIdx) : Math.min(hiIdx, loIdx);
  const endIdx = Math.max(loIdx, hiIdx, startIdx + 1);
  return {
    high: bars[hiIdx].high,
    low: bars[loIdx].low,
    startTime: bars[Math.max(0, startIdx)].time,
    endTime: bars[Math.min(bars.length - 1, endIdx)].time,
  };
}

function deriveKillzoneBands(
  bars: readonly OhlcBar[],
  ur: boolean,
  isDark: boolean,
): SessionBandItem[] {
  const ranges: Record<'london' | 'ny', { start?: number; end?: number }> = {
    london: {},
    ny: {},
  };
  for (const b of bars) {
    const m = nyMinutesOfDay(b.time);
    if (m >= 120 && m < 300) {
      ranges.london.start ??= b.time;
      ranges.london.end = b.time;
    } else if (m >= 510 && m < 660) {
      ranges.ny.start ??= b.time;
      ranges.ny.end = b.time;
    }
  }
  const bands: SessionBandItem[] = [];
  if (ranges.london.start && ranges.london.end && ranges.london.end > ranges.london.start) {
    bands.push({
      id: 'kz-london',
      startTime: ranges.london.start,
      endTime: ranges.london.end,
      label: ur ? 'لندن کل زون (02–05 NY)' : 'London Killzone (02:00–05:00 NY)',
      fill: isDark ? 'rgba(255, 194, 140, 0.08)' : 'rgba(170, 78, 18, 0.06)',
      labelColor: isDark ? '#ffc28c' : '#aa4e12',
      borderColor: isDark ? 'rgba(255, 194, 140, 0.30)' : 'rgba(170, 78, 18, 0.25)',
    });
  }
  if (ranges.ny.start && ranges.ny.end && ranges.ny.end > ranges.ny.start) {
    bands.push({
      id: 'kz-ny',
      startTime: ranges.ny.start,
      endTime: ranges.ny.end,
      label: ur ? 'نیویارک AM کل زون (08:30–11 NY)' : 'NY AM Killzone (08:30–11:00 NY)',
      fill: isDark ? 'rgba(85, 183, 255, 0.08)' : 'rgba(8, 106, 196, 0.06)',
      labelColor: isDark ? '#55b7ff' : '#086ac4',
      borderColor: isDark ? 'rgba(85, 183, 255, 0.30)' : 'rgba(8, 106, 196, 0.25)',
    });
  }
  return bands;
}

function chartPalette(dark: boolean) {
  return dark
    ? {
        bg: '#151515',
        ink: '#eceef2',
        grid: 'rgba(236, 238, 242, 0.06)',
        border: '#3b4149',
        up: '#28b891',
        down: '#e56b73',
      }
    : {
        bg: '#ffffff',
        ink: '#253033',
        grid: 'rgba(37, 48, 51, 0.07)',
        border: '#d9ddd8',
        up: '#168767',
        down: '#d4535b',
      };
}

export const DeliverySuiteWorkspace: React.FC<DeliverySuiteWorkspaceProps> = ({
  initialTab = 'ote-calculator',
}) => {
  const { locale } = useTranslation();
  const ur = locale === 'ur';
  const nIdx = ur ? 1 : 0;
  const T = (en: string, u: string) => (ur ? u : en);

  const [tab, setTab] = useState<DeliverySuiteTab>(initialTab);
  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  // Fresh Yahoo Finance NQ=F sessions
  const [payload, setPayload] = useState<DeliverySessionsPayload | null>(null);
  const [sessionIndex, setSessionIndex] = useState(0);
  const [fetchError, setFetchError] = useState(false);

  useEffect(() => {
    const abort = new AbortController();
    fetch('/data/practice-v2/delivery-sessions.json', { signal: abort.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load NQ=F sessions');
        return res.json() as Promise<DeliverySessionsPayload>;
      })
      .then((data) => {
        setPayload(data);
        setSessionIndex(0);
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') setFetchError(true);
      });
    return () => abort.abort();
  }, []);

  const activeSession = payload?.sessions[sessionIndex] ?? null;
  const bars = activeSession?.bars ?? [];

  // OTE & Position Sizer state
  const [asset, setAsset] = useState<ToolInstrument>('NQ');
  const [bullish, setBullish] = useState(true);
  const [balance, setBalance] = useState(25000);
  const [riskPct, setRiskPct] = useState(1);
  const [swingHigh, setSwingHigh] = useState(20500);
  const [swingLow, setSwingLow] = useState(20400);
  const [oteAnchorTimes, setOteAnchorTimes] = useState<{ start: number; end: number }>({
    start: 0,
    end: 0,
  });

  // Judas & Range Extension state
  const [rangeHigh, setRangeHigh] = useState(20450);
  const [rangeLow, setRangeLow] = useState(20400);
  const [judasAnchorTimes, setJudasAnchorTimes] = useState<{ start: number; end: number }>({
    start: 0,
    end: 0,
  });

  // Chart interaction state: Crosshair/Pan default, Magnet OFF by default
  const [chartTool, setChartTool] = useState<'pan' | 'anchor'>('pan');
  const [magnetEnabled, setMagnetEnabled] = useState(false);
  const [pendingClick, setPendingClick] = useState<{ time: number; price: number } | null>(null);
  const [hoverBar, setHoverBar] = useState<OhlcBar | null>(null);
  const [isDark, setIsDark] = useState(
    () =>
      typeof document !== 'undefined' &&
      document.documentElement.dataset.theme === 'dark',
  );

  // Sync default NQ=F anchors when session loads or changes
  const resetChartAnchors = useCallback(
    (sessionBars: readonly OhlcBar[], isBull: boolean) => {
      if (!sessionBars.length) return;
      const sw = deriveDefaultSwing(sessionBars, isBull);
      if (asset === 'NQ' || asset === 'MNQ') {
        setSwingHigh(sw.high);
        setSwingLow(sw.low);
      }
      setOteAnchorTimes({ start: sw.startTime, end: sw.endTime });

      // Default Judas range from first ~30% of session
      const sliceEnd = Math.min(sessionBars.length - 1, Math.max(12, Math.floor(sessionBars.length * 0.3)));
      const early = sessionBars.slice(0, sliceEnd + 1);
      const rHi = Math.max(...early.map((b) => b.high));
      const rLo = Math.min(...early.map((b) => b.low));
      setRangeHigh(rHi);
      setRangeLow(rLo);
      setJudasAnchorTimes({ start: early[0].time, end: early[early.length - 1].time });
      setPendingClick(null);
    },
    [asset],
  );

  useEffect(() => {
    if (bars.length) {
      resetChartAnchors(bars, bullish);
    }
  }, [activeSession?.id]);

  // Live NY clock state (updates every second)
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const ny = newYorkParts(now);
  const nyMinutes = ny.hour * 60 + ny.minute;
  const nyToday = useMemo(() => nyDateStr(Math.floor(now.getTime() / 1000)), [ny.hour, ny.zone]);
  const localTz = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    } catch {
      return 'UTC';
    }
  }, []);

  const activeMacro = MACRO_WINDOWS.find(
    (w) => nyMinutes >= toMin(w.start) && nyMinutes < toMin(w.end),
  );
  const nextMacro =
    MACRO_WINDOWS.find((w) => toMin(w.start) > nyMinutes) ?? MACRO_WINDOWS[0];
  const minsUntilNext = (toMin(nextMacro.start) - nyMinutes + 1440) % 1440;

  // Derived OTE & Judas calculations
  const spec = instrumentSpecs[asset];
  const oteResult = calculateOte(asset, swingHigh, swingLow, balance, riskPct, bullish);
  const validJudasRange = finite(rangeHigh, rangeLow) && rangeHigh > rangeLow && rangeLow > 0;
  const judasSpan = validJudasRange ? rangeHigh - rangeLow : 0;
  const judasMid = validJudasRange ? (rangeHigh + rangeLow) / 2 : 0;

  // Lightweight Charts refs & setup
  const viewportRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const sessionPrimRef = useRef<SessionBoxPrimitive | null>(null);
  const fibPrimRef = useRef<FibExtensionPrimitive | null>(null);

  const latestRef = useRef({
    bars,
    tab,
    chartTool,
    magnetEnabled,
    pendingClick,
    asset,
  });
  latestRef.current = {
    bars,
    tab,
    chartTool,
    magnetEnabled,
    pendingClick,
    asset,
  };

  useEffect(() => {
    const host = hostRef.current;
    const viewport = viewportRef.current;
    if (!host || !viewport || tab === 'macro-clock') return;

    const getTheme = () => {
      const dark = document.documentElement.dataset.theme === 'dark';
      const pal = chartPalette(dark);
      return {
        dark,
        pal,
        layout: {
          background: { type: ColorType.Solid, color: pal.bg },
          textColor: pal.ink,
          fontFamily: getDocumentFontFamily(),
          fontSize: 12,
          attributionLogo: false,
        },
        grid: {
          vertLines: { color: pal.grid },
          horzLines: { color: pal.grid },
        },
        rightPriceScale: { borderColor: pal.border },
        timeScale: {
          borderColor: pal.border,
          timeVisible: true,
          secondsVisible: false,
          rightOffset: 8,
          tickMarkFormatter: (time: Time, tickType: TickMarkType) => {
            if (typeof time !== 'number') return String(time);
            if (
              tickType === TickMarkType.DayOfMonth ||
              tickType === TickMarkType.Month ||
              tickType === TickMarkType.Year
            ) {
              return new Intl.DateTimeFormat('en-US', {
                timeZone: 'America/New_York',
                month: 'short',
                day: '2-digit',
              }).format(new Date(time * 1000));
            }
            return nyClock(time);
          },
        },
        localization: {
          timeFormatter: (time: Time) =>
            typeof time === 'number' ? `${nyDateStr(time)} ${nyClock(time)} NY` : String(time),
        },
      };
    };

    const t0 = getTheme();
    const chart = createChart(host, {
      layout: t0.layout,
      grid: t0.grid,
      rightPriceScale: t0.rightPriceScale,
      timeScale: t0.timeScale,
      localization: t0.localization,
      autoSize: true,
      crosshair: { mode: 0 },
      handleScale: {
        mouseWheel: true,
        pinch: true,
        axisPressedMouseMove: { time: true, price: true },
        axisDoubleClickReset: { time: true, price: true },
      },
      handleScroll: {
        mouseWheel: true,
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: true,
      },
    });

    const series = chart.addSeries(CandlestickSeries, {
      upColor: t0.pal.up,
      downColor: t0.pal.down,
      wickUpColor: t0.pal.up,
      wickDownColor: t0.pal.down,
      borderVisible: false,
      priceFormat: {
        type: 'price',
        precision: 2,
        minMove: 0.25,
      },
    });

    const sessionPrim = new SessionBoxPrimitive();
    const fibPrim = new FibExtensionPrimitive();
    series.attachPrimitive(sessionPrim);
    series.attachPrimitive(fibPrim);

    chartRef.current = chart;
    seriesRef.current = series;
    sessionPrimRef.current = sessionPrim;
    fibPrimRef.current = fibPrim;

    chart.subscribeCrosshairMove((p) => {
      if (typeof p.time !== 'number') {
        setHoverBar(null);
        return;
      }
      setHoverBar(latestRef.current.bars.find((b) => b.time === p.time) ?? null);
    });

    chart.subscribeClick((param) => {
      const state = latestRef.current;
      if (state.chartTool !== 'anchor' || !param.point || !state.bars.length) return;
      const rawPrice = series.coordinateToPrice(param.point.y);
      if (rawPrice === null || !Number.isFinite(rawPrice)) return;

      const logical = chart.timeScale().coordinateToLogical(param.point.x);
      const barIdx =
        logical !== null
          ? Math.max(0, Math.min(state.bars.length - 1, Math.round(logical)))
          : state.bars.length - 1;
      const clickedBar = state.bars[barIdx];

      let snappedPrice = tickPrice(rawPrice, 0.25);
      if (state.magnetEnabled) {
        const candidates = [clickedBar.high, clickedBar.low, clickedBar.open, clickedBar.close];
        snappedPrice = candidates.reduce((best, c) =>
          Math.abs(c - rawPrice) < Math.abs(best - rawPrice) ? c : best,
        );
      }

      const first = state.pendingClick;
      if (!first) {
        setPendingClick({ time: clickedBar.time, price: snappedPrice });
        return;
      }

      const hi = Math.max(first.price, snappedPrice);
      const lo = Math.min(first.price, snappedPrice);
      const tStart = Math.min(first.time, clickedBar.time);
      const tEnd = Math.max(first.time, clickedBar.time);
      if (hi > lo) {
        if (state.tab === 'ote-calculator') {
          if (state.asset !== 'NQ' && state.asset !== 'MNQ') {
            setAsset('NQ');
          }
          setSwingHigh(hi);
          setSwingLow(lo);
          setOteAnchorTimes({ start: tStart, end: tEnd });
        } else if (state.tab === 'judas-planner') {
          setRangeHigh(hi);
          setRangeLow(lo);
          setJudasAnchorTimes({ start: tStart, end: tEnd });
        }
      }
      setPendingClick(null);
      setChartTool('pan');
    });

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
    };
    viewport.addEventListener('wheel', handleWheel, { passive: false });

    const observer = new MutationObserver(() => {
      const next = getTheme();
      setIsDark(next.dark);
      chart.applyOptions({
        layout: next.layout,
        grid: next.grid,
        rightPriceScale: next.rightPriceScale,
        timeScale: next.timeScale,
        localization: next.localization,
      });
      series.applyOptions({
        upColor: next.pal.up,
        downColor: next.pal.down,
        wickUpColor: next.pal.up,
        wickDownColor: next.pal.down,
      });
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    return () => {
      viewport.removeEventListener('wheel', handleWheel);
      observer.disconnect();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
      sessionPrimRef.current = null;
      fibPrimRef.current = null;
    };
  }, [tab]);

  // Sync bars + overlays + FibExtensionPrimitive onto chart
  useEffect(() => {
    const chart = chartRef.current;
    const series = seriesRef.current;
    const sessionPrim = sessionPrimRef.current;
    const fibPrim = fibPrimRef.current;
    if (!chart || !series || !sessionPrim || !fibPrim || !bars.length || tab === 'macro-clock') {
      return;
    }

    series.setData(bars.map((b) => ({ ...b, time: b.time as UTCTimestamp })));

    // Killzone shading
    const kzBands = deriveKillzoneBands(bars, ur, isDark);
    sessionPrim.setData(bars, kzBands, null);

    if (tab === 'ote-calculator') {
      const isNqAsset = asset === 'NQ' || asset === 'MNQ';
      if (isNqAsset && oteResult && swingHigh > swingLow) {
        const sTime = oteAnchorTimes.start || bars[0].time;
        const eTime = oteAnchorTimes.end || bars[bars.length - 1].time;
        fibPrim.setData(bars, {
          mode: 'ote',
          startTime: sTime,
          endTime: eTime,
          high: swingHigh,
          low: swingLow,
          direction: bullish ? 'bullish' : 'bearish',
          entry: oteResult.entry,
          stop: oteResult.stop,
          tp1: oteResult.target,
          tp2: oteResult.target2,
          decimals: 2,
          isDark,
          labels: {
            entry: T('Entry', 'انٹری'),
            stop: T('Stop', 'اسٹاپ'),
            tp1: 'TP1 (-0.27)',
            tp2: 'TP2 (-0.62)',
            oteZone: 'OTE 61.8%–79%',
          },
        });
      } else {
        fibPrim.setData(bars, null);
      }
    } else if (tab === 'judas-planner') {
      if (validJudasRange) {
        const sTime = judasAnchorTimes.start || bars[0].time;
        const eTime = judasAnchorTimes.end || bars[Math.min(bars.length - 1, Math.floor(bars.length * 0.3))].time;
        fibPrim.setData(bars, {
          mode: 'extension',
          startTime: sTime,
          endTime: eTime,
          high: rangeHigh,
          low: rangeLow,
          decimals: 2,
          isDark,
          labels: {
            range: T('Ref Range', 'حوالہ رینج'),
            midpoint: T('50% Mid', '50% وسط'),
          },
        });
      } else {
        fibPrim.setData(bars, null);
      }
    }

    chart.timeScale().fitContent();
  }, [
    bars,
    tab,
    asset,
    bullish,
    swingHigh,
    swingLow,
    oteResult,
    oteAnchorTimes,
    rangeHigh,
    rangeLow,
    validJudasRange,
    judasAnchorTimes,
    isDark,
    ur,
  ]);

  const handleFitChart = () => {
    chartRef.current?.timeScale().fitContent();
    seriesRef.current?.priceScale().applyOptions({ autoScale: true });
  };

  // Keyboard shortcuts for chart tabs
  useEffect(() => {
    if (tab === 'macro-clock') return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('input,textarea,select,[contenteditable=true]')) return;
      if (e.key === 'Escape') {
        setChartTool('pan');
        setPendingClick(null);
      } else if (e.key.toLowerCase() === 'm') {
        setMagnetEnabled((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tab]);

  const activeBar = hoverBar ?? (bars.length ? bars[bars.length - 1] : null);
  const currentTimelinePct = ((nyMinutes + ny.hour * 0) / 1440) * 100;

  return (
    <section
      className="pv2-terminal pv2-delivery-terminal"
      aria-label={T('ICT Delivery Suite Terminal', 'ICT ڈیلیوری سوئٹ ٹرمینل')}
    >
      {/* Top Tab Switcher */}
      <div className="pv2-drill-switcher" role="tablist" aria-label={T('Delivery tools', 'ڈیلیوری ٹولز')}>
        <span className="pv2-switcher-label">{T('Suite:', 'سوئٹ:')}</span>
        {(
          [
            ['ote-calculator', T('OTE & Position Sizer', 'OTE اور پوزیشن سائز'), TrendingUp],
            ['judas-planner', T('Judas & Range Extensions', 'جوڈاس اور رینج ایکسٹینشن'), Ruler],
            ['macro-clock', T('NY Macro & Killzone Clock', 'NY میکرو اور کل زون گھڑی'), Clock],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`pv2-switch-pill ${tab === id ? 'is-active' : ''}`}
            onClick={() => {
              setTab(id);
              setChartTool('pan');
              setPendingClick(null);
            }}
          >
            <Icon size={14} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Live NY Clock Strip (visible across all tabs) */}
      <header className="pv2-topbar">
        <div className="pv2-top-left">
          <span className="pv2-board-badge" dir="ltr" data-live-reading="clock">
            <time dateTime={now.toISOString()}>{ny.time}</time> {ny.zone}
          </span>
          <span className="pv2-delivery-status-pill">
            {activeMacro
              ? T(`Active: ${activeMacro.label[0]} (${activeMacro.start}–${activeMacro.end} NY)`, `فعال: ${activeMacro.label[1]} (${activeMacro.start}–${activeMacro.end})`)
              : T(`Next Macro: ${nextMacro.label[0]} in ${Math.floor(minsUntilNext / 60)}h ${minsUntilNext % 60}m`, `اگلا میکرو: ${nextMacro.label[1]} (${Math.floor(minsUntilNext / 60)}h ${minsUntilNext % 60}m باقی)`)}
          </span>
        </div>

        {tab !== 'macro-clock' && payload && (
          <div className="pv2-top-actions">
            <label className="pv2-delivery-session-select">
              <span className="sr-only">{T('NQ=F Session', 'NQ=F سیشن')}</span>
              <select
                value={sessionIndex}
                onChange={(e) => setSessionIndex(Number(e.target.value))}
                aria-label={T('Select NQ=F session', 'NQ=F سیشن منتخب کریں')}
              >
                {payload.sessions.map((s, idx) => (
                  <option key={s.id} value={idx}>
                    {s.label[nIdx]}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
      </header>

      {/* TAB 1: OTE & POSITION SIZER */}
      {tab === 'ote-calculator' && (
        <div className="pv2-delivery-body">
          <div className="pv2-delivery-controls">
            <div className="pv2-delivery-field">
              <label htmlFor="pv2-ote-asset">{T('Instrument', 'آلہ')}</label>
              <select
                id="pv2-ote-asset"
                value={asset}
                onChange={(e) => {
                  const nextAsset = e.target.value as ToolInstrument;
                  setAsset(nextAsset);
                  if ((nextAsset === 'NQ' || nextAsset === 'MNQ') && bars.length) {
                    const sw = deriveDefaultSwing(bars, bullish);
                    setSwingHigh(sw.high);
                    setSwingLow(sw.low);
                    setOteAnchorTimes({ start: sw.startTime, end: sw.endTime });
                  } else {
                    setSwingHigh(instrumentSpecs[nextAsset].high);
                    setSwingLow(instrumentSpecs[nextAsset].low);
                  }
                }}
              >
                {DELIVERY_INSTRUMENTS.map((k) => (
                  <option key={k} value={k}>
                    {k} — {instrumentSpecs[k].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="pv2-delivery-field">
              <label htmlFor="pv2-ote-dir">{T('Direction', 'سمت')}</label>
              <select
                id="pv2-ote-dir"
                value={bullish ? 'bullish' : 'bearish'}
                onChange={(e) => setBullish(e.target.value === 'bullish')}
              >
                <option value="bullish">{T('Bullish OTE (Discount)', 'بلش OTE (ڈسکاؤنٹ)')}</option>
                <option value="bearish">{T('Bearish OTE (Premium)', 'بیرش OTE (پریمیم)')}</option>
              </select>
            </div>

            <div className="pv2-delivery-field">
              <label htmlFor="pv2-ote-bal">{T('Balance (USD)', 'بیلنس (USD)')}</label>
              <input
                id="pv2-ote-bal"
                type="number"
                step="any"
                min={1}
                value={Number.isFinite(balance) ? balance : ''}
                onChange={(e) => setBalance(e.target.value === '' ? NaN : Number(e.target.value))}
              />
            </div>

            <div className="pv2-delivery-field">
              <label htmlFor="pv2-ote-risk">{T('Risk (%)', 'رسک (%)')}</label>
              <input
                id="pv2-ote-risk"
                type="number"
                step="0.1"
                min={0.05}
                max={100}
                value={Number.isFinite(riskPct) ? riskPct : ''}
                onChange={(e) => setRiskPct(e.target.value === '' ? NaN : Number(e.target.value))}
              />
            </div>

            <div className="pv2-delivery-field">
              <label htmlFor="pv2-ote-high">{T('Swing High', 'سوئنگ ہائی')}</label>
              <input
                id="pv2-ote-high"
                type="number"
                step="any"
                min={0}
                value={Number.isFinite(swingHigh) ? swingHigh : ''}
                onChange={(e) => setSwingHigh(e.target.value === '' ? NaN : Number(e.target.value))}
              />
            </div>

            <div className="pv2-delivery-field">
              <label htmlFor="pv2-ote-low">{T('Swing Low', 'سوئنگ لو')}</label>
              <input
                id="pv2-ote-low"
                type="number"
                step="any"
                min={0}
                value={Number.isFinite(swingLow) ? swingLow : ''}
                onChange={(e) => setSwingLow(e.target.value === '' ? NaN : Number(e.target.value))}
              />
            </div>
          </div>

          {!oteResult ? (
            <p className="pv2-delivery-alert" role="alert">
              {T(
                'Enter positive finite values with Swing High above Swing Low and Risk between 0% and 100%.',
                'مثبت اور درست قیمتیں درج کریں جہاں سوئنگ ہائی، سوئنگ لو سے اوپر اور رسک 0% سے 100% کے درمیان ہو۔',
              )}
            </p>
          ) : (
            <div className="pv2-delivery-metrics" dir="ltr">
              <div className="pv2-metric-card">
                <span>{T('Entry (70.5%)', 'انٹری (70.5%)')}</span>
                <strong>{oteResult.entry.toFixed(spec.decimals)}</strong>
              </div>
              <div className="pv2-metric-card is-stop">
                <span>{T('Stop (-5% buffer)', 'اسٹاپ')}</span>
                <strong>{oteResult.stop.toFixed(spec.decimals)}</strong>
              </div>
              <div className="pv2-metric-card is-tp">
                <span>TP1 (-0.27)</span>
                <strong>{oteResult.target.toFixed(spec.decimals)}</strong>
              </div>
              <div className="pv2-metric-card is-tp">
                <span>TP2 (-0.62)</span>
                <strong>{oteResult.target2.toFixed(spec.decimals)}</strong>
              </div>
              <div className="pv2-metric-card">
                <span>{T('Position Size', 'پوزیشن سائز')}</span>
                <strong>
                  {oteResult.size} {spec.unit}
                </strong>
              </div>
              <div className="pv2-metric-card">
                <span>{T('Planned Risk / Budget', 'حقیقی رسک / بجٹ')}</span>
                <strong>
                  ${oteResult.actualRisk.toFixed(2)} / ${oteResult.budget.toFixed(2)} ({oteResult.rr.toFixed(2)}R)
                </strong>
              </div>
            </div>
          )}

          {oteResult && oteResult.size === 0 && (
            <p className="pv2-delivery-alert" role="status">
              {T(
                `Risk budget ($${oteResult.budget.toFixed(2)}) is smaller than 1 minimum ${spec.unit} increment for this stop distance. Use a micro contract (MNQ/MES) or stand aside.`,
                `اس اسٹاپ فاصلے کے لیے رسک بجٹ ($${oteResult.budget.toFixed(2)}) کم از کم 1 ${spec.unit} سے کم ہے۔ مائیکرو کنٹریکٹ یا انتظار منتخب کریں۔`,
              )}
            </p>
          )}

          {asset !== 'NQ' && asset !== 'MNQ' && (
            <p className="pv2-delivery-note">
              {T(
                `Calculator is set to ${asset} (${spec.label}). The live historical chart below shows NQ=F; switch Instrument to NQ or MNQ (or click Swing anchors on the chart) to plot bands directly on NQ=F candles.`,
                `کیلکولیٹر ${asset} پر سیٹ ہے۔ نیچے چارٹ NQ=F کینڈلز دکھاتا ہے؛ چارٹ پر OTE پلاٹ کرنے کے لیے NQ یا MNQ منتخب کریں۔`,
              )}
            </p>
          )}
        </div>
      )}

      {/* TAB 2: JUDAS & RANGE EXTENSIONS */}
      {tab === 'judas-planner' && (
        <div className="pv2-delivery-body">
          <div className="pv2-delivery-controls">
            <div className="pv2-delivery-field">
              <label htmlFor="pv2-judas-high">{T('Reference Range High', 'حوالہ رینج ہائی')}</label>
              <input
                id="pv2-judas-high"
                type="number"
                step="any"
                min={0}
                value={Number.isFinite(rangeHigh) ? rangeHigh : ''}
                onChange={(e) => setRangeHigh(e.target.value === '' ? NaN : Number(e.target.value))}
              />
            </div>

            <div className="pv2-delivery-field">
              <label htmlFor="pv2-judas-low">{T('Reference Range Low', 'حوالہ رینج لو')}</label>
              <input
                id="pv2-judas-low"
                type="number"
                step="any"
                min={0}
                value={Number.isFinite(rangeLow) ? rangeLow : ''}
                onChange={(e) => setRangeLow(e.target.value === '' ? NaN : Number(e.target.value))}
              />
            </div>

            <div className="pv2-delivery-field">
              <span>{T('Range Width', 'رینج کی چوڑائی')}</span>
              <output dir="ltr">{validJudasRange ? judasSpan.toFixed(2) : '—'}</output>
            </div>

            <div className="pv2-delivery-field">
              <span>{T('50% Midpoint', '50% وسط')}</span>
              <output dir="ltr">{validJudasRange ? judasMid.toFixed(2) : '—'}</output>
            </div>
          </div>

          {!validJudasRange ? (
            <p className="pv2-delivery-alert" role="alert">
              {T(
                'Enter positive finite prices with Range High above Range Low.',
                'مثبت اور درست قیمتیں درج کریں جہاں رینج ہائی، رینج لو سے اوپر ہو۔',
              )}
            </p>
          ) : (
            <div className="pv2-delivery-metrics" dir="ltr">
              {[1.5, 2.0, 2.5].map((m) => (
                <div className="pv2-metric-card" key={m}>
                  <span>+{m.toFixed(1)}× / -{m.toFixed(1)}×</span>
                  <strong>
                    {(rangeHigh + judasSpan * m).toFixed(2)} /{' '}
                    {rangeLow - judasSpan * m > 0 ? (rangeLow - judasSpan * m).toFixed(2) : 'N/A'}
                  </strong>
                </div>
              ))}
            </div>
          )}

          <p className="pv2-delivery-note">
            {T(
              'Multiples of the marked range (1.5×, 2.0×, 2.5×) are geometric distance references, not statistical standard deviations or price forecasts. Shaded bands show London and NY AM Killzones.',
              'نشان زد رینج کے 1.5×، 2.0× اور 2.5× صرف فاصلے کے حوالے ہیں، شماریاتی معیاری انحراف یا قیمت کی پیش گوئی نہیں۔ شیڈڈ حصے لندن اور نیویارک AM کل زون دکھاتے ہیں۔',
            )}
          </p>
        </div>
      )}

      {/* INTERACTIVE LIGHTWEIGHT CHARTS WORKSPACE (OTE & JUDAS) */}
      {tab !== 'macro-clock' && (
        <div className="pv2-workspace">
          <div className="pv2-tool-rail" role="toolbar" aria-label={T('Chart tools', 'چارٹ ٹولز')}>
            <button
              type="button"
              className="pv2-rail-btn"
              aria-pressed={chartTool === 'pan'}
              title={T('Crosshair / Pan [Esc]', 'کراس ہیئر / پین [Esc]')}
              aria-label={T('Crosshair / Pan [Esc]', 'کراس ہیئر / پین [Esc]')}
              onClick={() => {
                setChartTool('pan');
                setPendingClick(null);
              }}
            >
              <MousePointer size={17} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="pv2-rail-btn"
              aria-pressed={chartTool === 'anchor'}
              title={
                tab === 'ote-calculator'
                  ? T('Click Swing High & Low on chart', 'چارٹ پر سوئنگ ہائی اور لو کلک کریں')
                  : T('Click Reference Range High & Low on chart', 'چارٹ پر حوالہ رینج ہائی اور لو کلک کریں')
              }
              aria-label={
                tab === 'ote-calculator'
                  ? T('Set Swing Anchors', 'سوئنگ اینکرز منتخب کریں')
                  : T('Mark Reference Range', 'حوالہ رینج نشان زد کریں')
              }
              onClick={() => {
                setChartTool((c) => (c === 'anchor' ? 'pan' : 'anchor'));
                setPendingClick(null);
              }}
            >
              <Crosshair size={17} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="pv2-rail-btn"
              aria-pressed={magnetEnabled}
              title={T('OHLC Magnet [M] (Off by default)', 'OHLC میگنیٹ [M]')}
              aria-label={T('OHLC Magnet [M]', 'OHLC میگنیٹ [M]')}
              onClick={() => setMagnetEnabled((v) => !v)}
            >
              <Magnet size={17} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="pv2-rail-btn"
              title={T('Fit chart to window', 'چارٹ فٹ کریں')}
              aria-label={T('Fit chart to window', 'چارٹ فٹ کریں')}
              onClick={handleFitChart}
            >
              <Maximize2 size={17} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="pv2-rail-btn"
              title={T('Reset anchors to session swing', 'اینکرز ری سیٹ کریں')}
              aria-label={T('Reset anchors to session swing', 'اینکرز ری سیٹ کریں')}
              onClick={() => resetChartAnchors(bars, bullish)}
            >
              <RotateCcw size={17} aria-hidden="true" />
            </button>
          </div>

          <div
            ref={viewportRef}
            className="pv2-chart-viewport"
            data-tool={chartTool === 'anchor' ? 'point' : 'pan'}
          >
            {activeBar && (
              <div className="pv2-ohlc-bar" dir="ltr">
                <span className="pv2-ohlc-sym">
                  NQ=F · {activeSession?.timeframe ?? 'M5'}
                </span>
                <span className="pv2-ohlc-time">
                  {nyDateStr(activeBar.time)} {nyClock(activeBar.time)} NY
                </span>
                <span>
                  O <b>{activeBar.open.toFixed(2)}</b>
                </span>
                <span>
                  H <b>{activeBar.high.toFixed(2)}</b>
                </span>
                <span>
                  L <b>{activeBar.low.toFixed(2)}</b>
                </span>
                <span>
                  C <b>{activeBar.close.toFixed(2)}</b>
                </span>
              </div>
            )}

            {chartTool === 'anchor' && (
              <div className="pv2-delivery-anchor-banner" role="status">
                {pendingClick
                  ? T(
                      `Anchor 1 set at ${pendingClick.price.toFixed(2)} (${nyClock(pendingClick.time)} NY). Click the second extreme on the chart.`,
                      `پہلا اینکر ${pendingClick.price.toFixed(2)} پر لگا۔ اب چارٹ پر دوسرا کنارہ کلک کریں۔`,
                    )
                  : tab === 'ote-calculator'
                    ? T(
                        'Click Swing High and Swing Low (2 clicks) on the chart to plot OTE bands.',
                        'OTE بینڈز بنانے کے لیے چارٹ پر سوئنگ ہائی اور سوئنگ لو (2 کلکس) منتخب کریں۔',
                      )
                    : T(
                        'Click Reference Range High and Low (2 clicks) on the chart to project 1.5×–2.5× extensions.',
                        '1.5×–2.5× ایکسٹینشنز کے لیے چارٹ پر حوالہ رینج کا ہائی اور لو کلک کریں۔',
                      )}
              </div>
            )}

            {fetchError ? (
              <div className="pv2-error">
                {T('Historical NQ=F chart data could not load.', 'NQ=F چارٹ ڈیٹا لوڈ نہیں ہو سکا۔')}
              </div>
            ) : (
              <div ref={hostRef} className="pv2-chart-host" dir="ltr" />
            )}
          </div>
        </div>
      )}

      {/* TAB 3: NY MACRO & KILLZONE CLOCK WITH 24H VISUAL TIMELINE */}
      {tab === 'macro-clock' && (
        <div className="pv2-delivery-body pv2-macro-panel">
          <div className="pv2-timeline-wrap">
            <div className="pv2-timeline-head">
              <strong>
                {T(
                  '24-Hour New York Session & Macro Timeline (ET)',
                  '24 گھنٹے نیویارک سیشن اور میکرو ٹائم لائن (ET)',
                )}
              </strong>
              <span className="pv2-timeline-tz" dir="ltr">
                {T('Local timezone', 'مقامی ٹائم زون')}: {localTz}
              </span>
            </div>

            <div className="pv2-timeline-track-box" dir="ltr">
              <div className="pv2-timeline-hours">
                {[0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => (
                  <span key={h} style={{ left: `${(h / 24) * 100}%` }}>
                    {String(h).padStart(2, '0')}:00
                  </span>
                ))}
              </div>

              {/* Row 1: Killzones & Sessions */}
              <div className="pv2-timeline-row">
                <span className="pv2-timeline-row-label">{T('Sessions', 'سیشنز')}</span>
                <div className="pv2-timeline-rail">
                  {SESSION_BLOCKS.map((blk) => {
                    const s = toMin(blk.start);
                    const e = toMin(blk.end);
                    return (
                      <div
                        key={blk.id}
                        className={`pv2-timeline-seg is-${blk.tone}`}
                        style={{
                          left: `${(s / 1440) * 100}%`,
                          width: `${((e - s) / 1440) * 100}%`,
                        }}
                        title={`${blk.label[nIdx]} (${blk.start}–${blk.end} ET)`}
                      >
                        <span>{blk.label[nIdx]}</span>
                      </div>
                    );
                  })}
                  <div
                    className="pv2-timeline-now"
                    style={{ left: `${currentTimelinePct}%` }}
                    title={`Now: ${ny.time} ${ny.zone}`}
                  />
                </div>
              </div>

              {/* Row 2: 8 Macro Windows */}
              <div className="pv2-timeline-row">
                <span className="pv2-timeline-row-label">{T('8 Macros', '8 میکروز')}</span>
                <div className="pv2-timeline-rail">
                  {MACRO_WINDOWS.map((w) => {
                    const s = toMin(w.start);
                    const e = toMin(w.end);
                    const isActive = nyMinutes >= s && nyMinutes < e;
                    return (
                      <div
                        key={w.start}
                        className={`pv2-timeline-macro ${isActive ? 'is-active' : ''}`}
                        style={{
                          left: `${(s / 1440) * 100}%`,
                          width: `${Math.max(0.8, ((e - s) / 1440) * 100)}%`,
                        }}
                        title={`${w.label[nIdx]} (${w.start}–${w.end} ET)`}
                      />
                    );
                  })}
                  <div
                    className="pv2-timeline-now"
                    style={{ left: `${currentTimelinePct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pv2-macro-tables">
            <div className="delivery-table-scroll">
              <table className="pv2-macro-table">
                <caption>
                  {T(
                    `8 ICT Macro Windows (${ny.zone} & ${localTz})`,
                    `8 ICT میکرو ونڈوز (${ny.zone} اور مقامی وقت)`,
                  )}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">{T('Window', 'ونڈو')}</th>
                    <th scope="col">{T('NY Time (ET)', 'نیویارک وقت')}</th>
                    <th scope="col">{T('Your Local Time', 'آپ کا مقامی وقت')}</th>
                    <th scope="col">{T('Status', 'حالت')}</th>
                  </tr>
                </thead>
                <tbody>
                  {MACRO_WINDOWS.map((w) => {
                    const s = toMin(w.start);
                    const e = toMin(w.end);
                    const isActive = nyMinutes >= s && nyMinutes < e;
                    const localRange = formatNyWindowInLocalTz(nyToday, w.start, w.end, localTz);
                    return (
                      <tr key={w.start} className={isActive ? 'is-active' : undefined}>
                        <td>{w.label[nIdx]}</td>
                        <td dir="ltr">
                          {w.start}–{w.end}
                        </td>
                        <td dir="ltr">{localRange}</td>
                        <td>{isActive ? T('Active', 'فعال') : T('Scheduled', 'طے شدہ')}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="delivery-table-scroll">
              <table className="pv2-macro-table">
                <caption>
                  {T(
                    'Core Sessions & Silver Bullet Window',
                    'بنیادی سیشنز اور سلور بُلٹ ونڈو',
                  )}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">{T('Session', 'سیشن')}</th>
                    <th scope="col">{T('NY Time (ET)', 'نیویارک وقت')}</th>
                    <th scope="col">{T('Your Local Time', 'مقامی وقت')}</th>
                  </tr>
                </thead>
                <tbody>
                  {SESSION_BLOCKS.map((blk) => (
                    <tr key={blk.id}>
                      <td>{blk.label[nIdx]}</td>
                      <td dir="ltr">
                        {blk.start}–{blk.end}
                      </td>
                      <td dir="ltr">
                        {formatNyWindowInLocalTz(nyToday, blk.start, blk.end, localTz)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Footer with Yahoo Finance NQ=F attribution */}
      <footer className="pv2-footer-note">
        <span>
          {T(
            'Educational reference workspace — not a live order terminal, signal service, or performance guarantee. Data source: ',
            'تعلیمی حوالہ ورک اسپیس — لائیو آرڈر ٹرمینل، سگنل سروس یا منافع کی ضمانت نہیں۔ ڈیٹا ماخذ: ',
          )}
          <a
            href="https://finance.yahoo.com/quote/NQ%3DF/"
            target="_blank"
            rel="noopener noreferrer"
            translate="no"
          >
            Yahoo Finance · NQ=F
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
            'Crosshair default · Magnet OFF by default [M] · DST handled via America/New_York',
            'کراس ہیئر ڈیفالٹ · میگنیٹ بند [M] · DST خودکار America/New_York',
          )}
        </span>
      </footer>
    </section>
  );
};

export default DeliverySuiteWorkspace;
