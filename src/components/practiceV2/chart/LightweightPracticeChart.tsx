import React, { useEffect, useRef, useState } from 'react';
import {
  CandlestickSeries,
  ColorType,
  createChart,
  createSeriesMarkers,
  LineStyle,
  TickMarkType,
  type IChartApi,
  type IPriceLine,
  type ISeriesApi,
  type ISeriesMarkersPluginApi,
  type SeriesMarker,
  type Time,
  type UTCTimestamp,
} from 'lightweight-charts';
import type {
  ContextOverlay,
  DrillTarget,
  GradeResult,
  OhlcBar,
  SpotlightRange,
  ToolMode,
  UserMark,
} from '../../../types/practiceV2';
import { timeToBarIndex } from '../../../utils/practiceV2/drillGrader';
import { getDocumentFontFamily, resolveTimeX } from './primitives/primitiveUtils';
import { SessionBoxPrimitive, type SessionBandItem } from './primitives/SessionBoxPrimitive';
import { ZoneBoxPrimitive, type ZoneBoxItem } from './primitives/ZoneBoxPrimitive';
import {
  HorizontalRayPrimitive,
  type HorizontalRayItem,
  type PointPinItem,
} from './primitives/HorizontalRayPrimitive';
import { OrderLinePrimitive, type OrderLineConfig } from './primitives/OrderLinePrimitive';
import { SignalMarkerPrimitive, type SignalOverlayConfig } from './primitives/SignalMarkerPrimitive';
import { PositionBoxPrimitive, type PositionBoxConfig } from './primitives/PositionBoxPrimitive';

export interface LightweightPracticeChartProps {
  boardId: string;
  bars: readonly OhlcBar[];
  priceDecimals: number;
  tickSize: number;
  instrument: string;
  timeframe: string;
  contextOverlays?: readonly ContextOverlay[];
  spotlightRange?: SpotlightRange;
  activeTool: ToolMode;
  magnetEnabled: boolean;
  marks: readonly UserMark[];
  selectedMarkId: string | null;
  gradeResult: GradeResult | null;
  showSolution: boolean;
  solutionTargets?: readonly DrillTarget[];
  locale: 'en' | 'ur';
  orderLines?: OrderLineConfig | null;
  signalOverlay?: SignalOverlayConfig | null;
  positionBox?: PositionBoxConfig | null;
  focusRange?: { startBar: number; endBar: number } | null;
  preserveViewportOnBarsChange?: boolean;
  onPriceClick?: (click: { time: number; price: number; barIndex: number }) => void;
  onAddMark: (mark: UserMark) => void;
  onUpdateMark: (mark: UserMark) => void;
  onSelectMark: (id: string | null) => void;
}

let markSeq = 1;
function makeId(prefix: string): string {
  markSeq += 1;
  return `${prefix}-${Date.now().toString(36)}-${markSeq}`;
}

function formatNyClock(tsSeconds: number): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(tsSeconds * 1000));
}

function formatNyDateTime(tsSeconds: number): string {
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

function chapterChartPalette(dark: boolean) {
  return dark
    ? {
        bg: '#151515',
        ink: '#eceef2',
        grid: 'rgba(236, 238, 242, 0.06)',
        border: '#3b4149',
        up: '#28b891',
        down: '#e56b73',
        accent: '#55b7ff',
        accentFill: 'rgba(85, 183, 255, 0.16)',
        pass: '#28b891',
        passFill: 'rgba(40, 184, 145, 0.18)',
        near: '#ffc28c',
        nearFill: 'rgba(255, 194, 140, 0.18)',
        wrong: '#e56b73',
        wrongFill: 'rgba(229, 107, 115, 0.18)',
        sessionBand: 'rgba(149, 189, 255, 0.06)',
        sessionBorder: 'rgba(149, 189, 255, 0.35)',
      }
    : {
        bg: '#ffffff',
        ink: '#253033',
        grid: 'rgba(37, 48, 51, 0.07)',
        border: '#d9ddd8',
        up: '#168767',
        down: '#d4535b',
        accent: '#086ac4',
        accentFill: 'rgba(8, 106, 196, 0.14)',
        pass: '#168767',
        passFill: 'rgba(22, 135, 103, 0.16)',
        near: '#aa4e12',
        nearFill: 'rgba(170, 78, 18, 0.15)',
        wrong: '#d4535b',
        wrongFill: 'rgba(212, 83, 91, 0.16)',
        sessionBand: 'rgba(40, 100, 215, 0.05)',
        sessionBorder: 'rgba(40, 100, 215, 0.32)',
      };
}

type BoxCorner = 'tl' | 'tr' | 'bl' | 'br';

export const LightweightPracticeChart: React.FC<LightweightPracticeChartProps> = ({
  boardId,
  bars,
  priceDecimals,
  tickSize,
  instrument,
  timeframe,
  contextOverlays,
  spotlightRange,
  activeTool,
  magnetEnabled,
  marks,
  selectedMarkId,
  gradeResult,
  showSolution,
  solutionTargets,
  locale,
  orderLines,
  signalOverlay,
  positionBox,
  focusRange,
  preserveViewportOnBarsChange = false,
  onPriceClick,
  onAddMark,
  onUpdateMark,
  onSelectMark,
}) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const markersApiRef = useRef<ISeriesMarkersPluginApi<Time> | null>(null);
  const priceLinesRef = useRef<IPriceLine[]>([]);

  const sessionPrimRef = useRef<SessionBoxPrimitive | null>(null);
  const zonePrimRef = useRef<ZoneBoxPrimitive | null>(null);
  const rayPrimRef = useRef<HorizontalRayPrimitive | null>(null);
  const orderPrimRef = useRef<OrderLinePrimitive | null>(null);
  const signalPrimRef = useRef<SignalMarkerPrimitive | null>(null);
  const positionPrimRef = useRef<PositionBoxPrimitive | null>(null);
  const prevBoardIdRef = useRef<string | null>(null);

  const [hoverBar, setHoverBar] = useState<OhlcBar | null>(null);
  const [isDark, setIsDark] = useState(
    () =>
      typeof document !== 'undefined' &&
      document.documentElement.dataset.theme === 'dark',
  );
  const [isAutoScale, setIsAutoScale] = useState(true);
  const [draftBox, setDraftBox] = useState<{
    startTime: number;
    endTime: number;
    topPrice: number;
    bottomPrice: number;
  } | null>(null);

  const dragStateRef = useRef<
    | {
        mode: 'create_box';
        anchorTime: number;
        anchorPrice: number;
        startClientX: number;
        startClientY: number;
        isMouseDrag: boolean;
      }
    | {
        mode: 'resize_box';
        mark: Extract<UserMark, { tool: 'box' }>;
        corner: BoxCorner;
        fixedTime: number;
        fixedPrice: number;
      }
    | {
        mode: 'pan_click_candidate';
        startClientX: number;
        startClientY: number;
      }
    | null
  >(null);

  const latestRef = useRef({
    bars,
    priceDecimals,
    activeTool,
    magnetEnabled,
    marks,
    selectedMarkId,
    onPriceClick,
    onAddMark,
    onUpdateMark,
    onSelectMark,
  });
  latestRef.current = {
    bars,
    priceDecimals,
    activeTool,
    magnetEnabled,
    marks,
    selectedMarkId,
    onPriceClick,
    onAddMark,
    onUpdateMark,
    onSelectMark,
  };

  const nIdx = locale === 'ur' ? 1 : 0;

  useEffect(() => {
    const viewport = viewportRef.current;
    const host = hostRef.current;
    if (!viewport || !host) return;

    const getThemeOptions = () => {
      const dark = document.documentElement.dataset.theme === 'dark';
      const pal = chapterChartPalette(dark);
      return {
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
        rightPriceScale: {
          borderColor: pal.border,
          minimumWidth: 82,
        },
        timeScale: {
          borderColor: pal.border,
          timeVisible: true,
          secondsVisible: false,
          rightOffset: 6,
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
            return formatNyClock(time);
          },
        },
        localization: {
          timeFormatter: (time: Time) =>
            typeof time === 'number' ? formatNyDateTime(time) : String(time),
        },
        seriesColors: {
          upColor: pal.up,
          downColor: pal.down,
          wickUpColor: pal.up,
          wickDownColor: pal.down,
        },
      };
    };

    const initialTheme = getThemeOptions();
    const chart = createChart(host, {
      layout: initialTheme.layout,
      grid: initialTheme.grid,
      rightPriceScale: initialTheme.rightPriceScale,
      timeScale: initialTheme.timeScale,
      localization: initialTheme.localization,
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
      ...initialTheme.seriesColors,
      borderVisible: false,
      priceFormat: {
        type: 'price',
        precision: priceDecimals,
        minMove: tickSize > 0 ? tickSize : Math.pow(10, -priceDecimals),
      },
    });

    const sessionPrim = new SessionBoxPrimitive();
    const zonePrim = new ZoneBoxPrimitive();
    const rayPrim = new HorizontalRayPrimitive();
    const orderPrim = new OrderLinePrimitive();
    const signalPrim = new SignalMarkerPrimitive();
    const positionPrim = new PositionBoxPrimitive();
    series.attachPrimitive(sessionPrim);
    series.attachPrimitive(zonePrim);
    series.attachPrimitive(rayPrim);
    series.attachPrimitive(orderPrim);
    series.attachPrimitive(signalPrim);
    series.attachPrimitive(positionPrim);

    const markersApi = createSeriesMarkers(series, []);

    chartRef.current = chart;
    seriesRef.current = series;
    sessionPrimRef.current = sessionPrim;
    zonePrimRef.current = zonePrim;
    rayPrimRef.current = rayPrim;
    orderPrimRef.current = orderPrim;
    signalPrimRef.current = signalPrim;
    positionPrimRef.current = positionPrim;
    markersApiRef.current = markersApi;

    // Non-passive wheel handler on viewport: always lock page scroll and perform horizontal + vertical chart zoom
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (!e.deltaY) return;

      const hostRect = host.getBoundingClientRect();
      const relX = e.clientX - hostRect.left;
      const relY = e.clientY - hostRect.top;
      const priceScale = series.priceScale();
      const priceAxisWidth = Math.max(48, priceScale.width());
      const overPriceAxis = relX >= hostRect.width - priceAxisWidth;
      const verticalOnly = overPriceAxis || e.shiftKey || e.altKey;

      const zoomPriceVertically = () => {
        const vis = priceScale.getVisibleRange();
        if (!vis || vis.to <= vis.from) return;
        const pivot = series.coordinateToPrice(relY) ?? (vis.from + vis.to) / 2;
        const factor = e.deltaY > 0 ? 1.12 : 0.89;
        const nextFrom = pivot - (pivot - vis.from) * factor;
        const nextTo = pivot + (vis.to - pivot) * factor;
        if (nextTo > nextFrom) {
          priceScale.applyOptions({ autoScale: false });
          priceScale.setVisibleRange({ from: nextFrom, to: nextTo });
          setIsAutoScale(false);
        }
      };

      if (verticalOnly) {
        zoomPriceVertically();
        e.stopPropagation();
      } else if (!priceScale.options().autoScale) {
        // When manual vertical scale is active, wheel zooms both horizontally (native) and vertically
        zoomPriceVertically();
      }
    };

    viewport.addEventListener('wheel', handleWheel, { passive: false });

    const handleDblClick = (e: MouseEvent) => {
      const hostRect = host.getBoundingClientRect();
      const priceAxisWidth = Math.max(48, series.priceScale().width());
      if (e.clientX - hostRect.left >= hostRect.width - priceAxisWidth) {
        series.priceScale().applyOptions({ autoScale: true });
        setIsAutoScale(true);
      }
    };
    viewport.addEventListener('dblclick', handleDblClick);

    chart.subscribeCrosshairMove((param) => {
      if (typeof param.time !== 'number') {
        setHoverBar(null);
        return;
      }
      const match = latestRef.current.bars.find((b) => b.time === param.time);
      setHoverBar(match ?? null);
    });

    const themeObs = new MutationObserver(() => {
      const dark = document.documentElement.dataset.theme === 'dark';
      setIsDark(dark);
      const next = getThemeOptions();
      chart.applyOptions({
        layout: next.layout,
        grid: next.grid,
        rightPriceScale: next.rightPriceScale,
        timeScale: next.timeScale,
        localization: next.localization,
      });
      series.applyOptions(next.seriesColors);
    });
    themeObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    return () => {
      viewport.removeEventListener('wheel', handleWheel);
      viewport.removeEventListener('dblclick', handleDblClick);
      themeObs.disconnect();
      markersApi.detach();
      priceLinesRef.current = [];
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
      sessionPrimRef.current = null;
      zonePrimRef.current = null;
      rayPrimRef.current = null;
      orderPrimRef.current = null;
      signalPrimRef.current = null;
      positionPrimRef.current = null;
      markersApiRef.current = null;
    };
  }, []);

  // Update series bars & price precision whenever board changes
  useEffect(() => {
    const chart = chartRef.current;
    const series = seriesRef.current;
    if (!chart || !series) return;

    series.applyOptions({
      priceFormat: {
        type: 'price',
        precision: priceDecimals,
        minMove: tickSize > 0 ? tickSize : Math.pow(10, -priceDecimals),
      },
    });
    const boardChanged = prevBoardIdRef.current !== boardId;
    prevBoardIdRef.current = boardId;

    if (!preserveViewportOnBarsChange || boardChanged) {
      series.priceScale().applyOptions({ autoScale: true });
      setIsAutoScale(true);
    }

    series.setData(
      bars.map((b) => ({
        time: b.time as UTCTimestamp,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
      })),
    );

    for (const pl of priceLinesRef.current) {
      series.removePriceLine(pl);
    }
    priceLinesRef.current = [];

    if (contextOverlays) {
      const pal = chapterChartPalette(isDark);
      for (const ov of contextOverlays) {
        if (ov.kind === 'level') {
          priceLinesRef.current.push(
            series.createPriceLine({
              price: ov.price,
              color: pal.accent,
              lineWidth: 1,
              lineStyle: ov.style === 'solid' ? LineStyle.Solid : LineStyle.Dashed,
              axisLabelVisible: true,
              title: ov.label[nIdx],
            }),
          );
        }
      }
    }

    setDraftBox(null);
    dragStateRef.current = null;
    setHoverBar(null);

    if (bars.length > 0 && (!preserveViewportOnBarsChange || boardChanged)) {
      chart.timeScale().setVisibleLogicalRange({
        from: -2,
        to: bars.length + 3,
      });
    }
  }, [boardId, bars, priceDecimals, tickSize, contextOverlays, nIdx, isDark, preserveViewportOnBarsChange]);

  // Toggle pan vs draw scroll behavior while keeping mouseWheel zoom active
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    const allowDragPan = activeTool === 'pan';
    chart.applyOptions({
      handleScale: {
        mouseWheel: true,
        pinch: true,
        axisPressedMouseMove: { time: true, price: true },
        axisDoubleClickReset: { time: true, price: true },
      },
      handleScroll: {
        mouseWheel: true,
        pressedMouseMove: allowDragPan,
        horzTouchDrag: allowDragPan,
        vertTouchDrag: allowDragPan,
      },
    });
  }, [activeTool]);

  // Sync Hint 2 spotlight or inspect focusRange pan/zoom
  useEffect(() => {
    const chart = chartRef.current;
    const range = focusRange ?? spotlightRange;
    if (!chart || !range || !bars.length) return;
    const padL = focusRange ? 2 : 10;
    const padR = focusRange ? 3 : 12;
    const from = Math.max(-2, range.startBar - padL);
    const to = Math.min(bars.length + 4, range.endBar + padR);
    chart.timeScale().setVisibleLogicalRange({ from, to });
  }, [spotlightRange, focusRange, bars.length]);

  // Sync OrderLinePrimitive, SignalMarkerPrimitive, and PositionBoxPrimitive
  useEffect(() => {
    orderPrimRef.current?.setData(orderLines ?? null);
  }, [orderLines, bars, isDark]);

  useEffect(() => {
    signalPrimRef.current?.setData(bars, signalOverlay ?? null);
  }, [signalOverlay, bars, isDark]);

  useEffect(() => {
    positionPrimRef.current?.setData(bars, positionBox ?? null);
  }, [positionBox, bars, isDark]);

  // Sync SessionBoxPrimitive, ZoneBoxPrimitive, HorizontalRayPrimitive, and SeriesMarkers
  useEffect(() => {
    const sessionPrim = sessionPrimRef.current;
    const zonePrim = zonePrimRef.current;
    const rayPrim = rayPrimRef.current;
    const markersApi = markersApiRef.current;
    if (!sessionPrim || !zonePrim || !rayPrim || !markersApi) return;

    const pal = chapterChartPalette(isDark);
    const sessionBands: SessionBandItem[] = [];
    if (contextOverlays) {
      for (let i = 0; i < contextOverlays.length; i++) {
        const ov = contextOverlays[i];
        if (ov.kind === 'session') {
          sessionBands.push({
            id: `sess-${i}`,
            startTime: ov.startTime,
            endTime: ov.endTime,
            fill: pal.sessionBand,
            label: ov.label[nIdx],
            borderColor: pal.sessionBorder,
          });
        }
      }
    }

    const spotlightTimes =
      spotlightRange && bars.length > 0
        ? {
            startTime:
              bars[Math.max(0, Math.min(bars.length - 1, spotlightRange.startBar))].time,
            endTime:
              bars[Math.max(0, Math.min(bars.length - 1, spotlightRange.endBar))].time,
          }
        : null;

    sessionPrim.setData(bars, sessionBands, spotlightTimes);

    const markStyle = (id: string) => {
      if (gradeResult?.matchedMarkIds.includes(id)) {
        return { stroke: pal.pass, fill: pal.passFill };
      }
      if (gradeResult?.nearMissMarkIds.includes(id)) {
        return { stroke: pal.near, fill: pal.nearFill };
      }
      if (gradeResult?.wrongMarkIds.includes(id)) {
        return { stroke: pal.wrong, fill: pal.wrongFill };
      }
      return { stroke: pal.accent, fill: pal.accentFill };
    };

    const boxes: ZoneBoxItem[] = [];
    const rays: HorizontalRayItem[] = [];
    const pins: PointPinItem[] = [];
    const seriesMarkers: SeriesMarker<Time>[] = [];

    for (const m of marks) {
      const style = markStyle(m.id);
      const isSelected = m.id === selectedMarkId;

      if (m.tool === 'box') {
        boxes.push({
          id: m.id,
          startTime: m.startTime,
          endTime: m.endTime,
          topPrice: m.topPrice,
          bottomPrice: m.bottomPrice,
          stroke: style.stroke,
          fill: style.fill,
          showMidline: true,
          selected: isSelected,
        });
      } else if (m.tool === 'ray') {
        rays.push({
          id: m.id,
          startTime: m.startTime,
          price: m.price,
          color: style.stroke,
          selected: isSelected,
          label: m.price.toFixed(priceDecimals),
        });
      } else {
        pins.push({
          id: m.id,
          time: m.time,
          price: m.price,
          color: style.stroke,
          selected: isSelected,
          label: m.price.toFixed(priceDecimals),
        });
        const barIdx = timeToBarIndex(bars, m.time);
        const bar = bars[barIdx];
        const mid = bar ? (bar.high + bar.low) / 2 : m.price;
        seriesMarkers.push({
          time: (bar?.time ?? m.time) as UTCTimestamp,
          position: m.price >= mid ? 'aboveBar' : 'belowBar',
          color: style.stroke,
          shape: m.price >= mid ? 'arrowDown' : 'arrowUp',
          size: isSelected ? 1.3 : 1,
        });
      }
    }

    if (draftBox) {
      boxes.push({
        id: 'draft-box',
        startTime: draftBox.startTime,
        endTime: draftBox.endTime,
        topPrice: draftBox.topPrice,
        bottomPrice: draftBox.bottomPrice,
        stroke: pal.accent,
        fill: pal.accentFill,
        dashed: true,
        showMidline: true,
      });
    }

    if (showSolution && solutionTargets) {
      for (const t of solutionTargets) {
        if (
          t.tool === 'box' &&
          t.startTime != null &&
          t.endTime != null &&
          t.topPrice != null &&
          t.bottomPrice != null
        ) {
          boxes.push({
            id: `sol-${t.id}`,
            startTime: t.startTime,
            endTime: t.endTime,
            topPrice: t.topPrice,
            bottomPrice: t.bottomPrice,
            stroke: pal.pass,
            fill: pal.passFill,
            dashed: true,
            showMidline: true,
            label: t.label[nIdx],
          });
        } else if (t.tool === 'ray' && t.price != null) {
          rays.push({
            id: `sol-${t.id}`,
            startTime: t.startTime ?? bars[0]?.time ?? 0,
            price: t.price,
            color: pal.pass,
            dashed: true,
            label: t.label[nIdx],
          });
        } else if (t.tool === 'point' && t.time != null && t.price != null) {
          pins.push({
            id: `sol-${t.id}`,
            time: t.time,
            price: t.price,
            color: pal.pass,
            dashed: true,
            label: t.label[nIdx],
          });
          seriesMarkers.push({
            time: t.time as UTCTimestamp,
            position: 'aboveBar',
            color: pal.pass,
            shape: 'circle',
            text: t.label[nIdx],
          });
        }
      }
    }

    seriesMarkers.sort((a, b) => Number(a.time) - Number(b.time));
    zonePrim.setData(bars, boxes);
    rayPrim.setData(bars, rays, pins);
    markersApi.setMarkers(seriesMarkers);
  }, [
    bars,
    contextOverlays,
    spotlightRange,
    marks,
    selectedMarkId,
    gradeResult,
    draftBox,
    showSolution,
    solutionTargets,
    priceDecimals,
    nIdx,
    isDark,
  ]);

  const resolveAnchor = (clientX: number, clientY: number) => {
    const host = hostRef.current;
    const chart = chartRef.current;
    const series = seriesRef.current;
    const { bars: curBars, priceDecimals: dec, magnetEnabled: mag } = latestRef.current;
    if (!host || !chart || !series || !curBars.length) return null;

    const rect = host.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const priceAxisWidth = Math.max(48, series.priceScale().width());
    const paneWidth = rect.width - priceAxisWidth;
    const paneHeight = rect.height - 26;
    if (x < 0 || y < 0 || x > paneWidth || y > paneHeight) return null;

    const logical = chart.timeScale().coordinateToLogical(x);
    if (logical === null) return null;
    const barIdx = Math.max(0, Math.min(curBars.length - 1, Math.round(logical)));
    const bar = curBars[barIdx];

    const rawPrice = series.coordinateToPrice(y);
    if (rawPrice === null) return null;

    let price = Number(rawPrice.toFixed(dec));
    if (mag) {
      const ohlc = [bar.high, bar.low, bar.open, bar.close];
      let bestPrice = price;
      let bestDist = 20;
      for (const candidate of ohlc) {
        const cy = series.priceToCoordinate(candidate);
        if (cy === null) continue;
        const dist = Math.abs(cy - y);
        if (dist <= bestDist) {
          bestDist = dist;
          bestPrice = candidate;
        }
      }
      price = bestPrice;
    }

    return { time: bar.time, price, x, y, barIndex: barIdx };
  };

  const findHitBoxCorner = (x: number, y: number) => {
    const chart = chartRef.current;
    const series = seriesRef.current;
    const { marks: curMarks, selectedMarkId: selId, bars: curBars } = latestRef.current;
    if (!chart || !series || !selId) return null;
    const box = curMarks.find((m) => m.id === selId && m.tool === 'box') as
      | Extract<UserMark, { tool: 'box' }>
      | undefined;
    if (!box) return null;

    const x1 = resolveTimeX(chart, curBars, box.startTime);
    const x2 = resolveTimeX(chart, curBars, box.endTime);
    const y1 = series.priceToCoordinate(box.topPrice);
    const y2 = series.priceToCoordinate(box.bottomPrice);
    if (x1 === null || x2 === null || y1 === null || y2 === null) return null;

    const corners: { corner: BoxCorner; cx: number; cy: number; fixedTime: number; fixedPrice: number }[] = [
      { corner: 'tl', cx: x1, cy: y1, fixedTime: box.endTime, fixedPrice: box.bottomPrice },
      { corner: 'tr', cx: x2, cy: y1, fixedTime: box.startTime, fixedPrice: box.bottomPrice },
      { corner: 'bl', cx: x1, cy: y2, fixedTime: box.endTime, fixedPrice: box.topPrice },
      { corner: 'br', cx: x2, cy: y2, fixedTime: box.startTime, fixedPrice: box.topPrice },
    ];
    for (const c of corners) {
      if (Math.hypot(x - c.cx, y - c.cy) <= 12) {
        return { box, ...c };
      }
    }
    return null;
  };

  const findHitMarkId = (x: number, y: number): string | null => {
    const chart = chartRef.current;
    const series = seriesRef.current;
    const { marks: curMarks, bars: curBars } = latestRef.current;
    if (!chart || !series) return null;

    for (let i = curMarks.length - 1; i >= 0; i--) {
      const m = curMarks[i];
      if (m.tool === 'point') {
        const mx = resolveTimeX(chart, curBars, m.time);
        const my = series.priceToCoordinate(m.price);
        if (mx !== null && my !== null && Math.hypot(x - mx, y - my) <= 14) {
          return m.id;
        }
      } else if (m.tool === 'ray') {
        const mx = resolveTimeX(chart, curBars, m.startTime);
        const my = series.priceToCoordinate(m.price);
        if (mx !== null && my !== null && x >= mx - 10 && Math.abs(y - my) <= 10) {
          return m.id;
        }
      } else {
        const x1 = resolveTimeX(chart, curBars, m.startTime);
        const x2 = resolveTimeX(chart, curBars, m.endTime);
        const y1 = series.priceToCoordinate(m.topPrice);
        const y2 = series.priceToCoordinate(m.bottomPrice);
        if (x1 === null || x2 === null || y1 === null || y2 === null) continue;
        const left = Math.min(x1, x2);
        const right = Math.max(x1, x2);
        const top = Math.min(y1, y2);
        const bottom = Math.max(y1, y2);
        if (x >= left - 6 && x <= right + 6 && y >= top - 6 && y <= bottom + 6) {
          return m.id;
        }
      }
    }
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const host = hostRef.current;
    if (!host) return;
    const rect = host.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;

    if (activeTool === 'pan') {
      const cornerHit = findHitBoxCorner(relX, relY);
      if (cornerHit) {
        chartRef.current?.applyOptions({
          handleScroll: {
            mouseWheel: true,
            pressedMouseMove: false,
            horzTouchDrag: false,
            vertTouchDrag: false,
          },
        });
        dragStateRef.current = {
          mode: 'resize_box',
          mark: cornerHit.box,
          corner: cornerHit.corner,
          fixedTime: cornerHit.fixedTime,
          fixedPrice: cornerHit.fixedPrice,
        };
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
      dragStateRef.current = {
        mode: 'pan_click_candidate',
        startClientX: e.clientX,
        startClientY: e.clientY,
      };
      return;
    }

    const anchor = resolveAnchor(e.clientX, e.clientY);
    if (!anchor) return;

    if (activeTool === 'point') {
      if (latestRef.current.onPriceClick) {
        latestRef.current.onPriceClick({
          time: anchor.time,
          price: anchor.price,
          barIndex: anchor.barIndex,
        });
        return;
      }
      onAddMark({
        id: makeId('pt'),
        tool: 'point',
        time: anchor.time,
        price: anchor.price,
      });
      return;
    }

    if (activeTool === 'ray') {
      onAddMark({
        id: makeId('ray'),
        tool: 'ray',
        startTime: anchor.time,
        price: anchor.price,
      });
      return;
    }

    const curDrag = dragStateRef.current;
    if (curDrag && curDrag.mode === 'create_box') {
      const startTime = Math.min(curDrag.anchorTime, anchor.time);
      const endTime = Math.max(curDrag.anchorTime, anchor.time);
      const topPrice = Math.max(curDrag.anchorPrice, anchor.price);
      const bottomPrice = Math.min(curDrag.anchorPrice, anchor.price);
      dragStateRef.current = null;
      setDraftBox(null);
      onAddMark({
        id: makeId('box'),
        tool: 'box',
        startTime,
        endTime,
        topPrice,
        bottomPrice,
      });
      return;
    }

    dragStateRef.current = {
      mode: 'create_box',
      anchorTime: anchor.time,
      anchorPrice: anchor.price,
      startClientX: e.clientX,
      startClientY: e.clientY,
      isMouseDrag: e.pointerType === 'mouse',
    };
    setDraftBox({
      startTime: anchor.time,
      endTime: anchor.time,
      topPrice: anchor.price,
      bottomPrice: anchor.price,
    });
    if (e.pointerType === 'mouse') {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag) return;

    if (drag.mode === 'create_box') {
      const anchor = resolveAnchor(e.clientX, e.clientY);
      if (!anchor) return;
      setDraftBox({
        startTime: Math.min(drag.anchorTime, anchor.time),
        endTime: Math.max(drag.anchorTime, anchor.time),
        topPrice: Math.max(drag.anchorPrice, anchor.price),
        bottomPrice: Math.min(drag.anchorPrice, anchor.price),
      });
    } else if (drag.mode === 'resize_box') {
      const anchor = resolveAnchor(e.clientX, e.clientY);
      if (!anchor) return;
      onUpdateMark({
        ...drag.mark,
        startTime: Math.min(drag.fixedTime, anchor.time),
        endTime: Math.max(drag.fixedTime, anchor.time),
        topPrice: Math.max(drag.fixedPrice, anchor.price),
        bottomPrice: Math.min(drag.fixedPrice, anchor.price),
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag) return;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (drag.mode === 'resize_box') {
      dragStateRef.current = null;
      chartRef.current?.applyOptions({
        handleScroll: {
          mouseWheel: true,
          pressedMouseMove: true,
          horzTouchDrag: true,
          vertTouchDrag: true,
        },
      });
      return;
    }

    if (drag.mode === 'pan_click_candidate') {
      dragStateRef.current = null;
      const dist = Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY);
      if (dist <= 5 && hostRef.current) {
        const rect = hostRef.current.getBoundingClientRect();
        const hit = findHitMarkId(e.clientX - rect.left, e.clientY - rect.top);
        onSelectMark(hit);
      }
      return;
    }

    if (drag.mode === 'create_box' && drag.isMouseDrag) {
      const dist = Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY);
      if (dist <= 6) {
        dragStateRef.current = { ...drag, isMouseDrag: false };
        return;
      }
      const anchor = resolveAnchor(e.clientX, e.clientY);
      dragStateRef.current = null;
      setDraftBox(null);
      if (!anchor) return;
      onAddMark({
        id: makeId('box'),
        tool: 'box',
        startTime: Math.min(drag.anchorTime, anchor.time),
        endTime: Math.max(drag.anchorTime, anchor.time),
        topPrice: Math.max(drag.anchorPrice, anchor.price),
        bottomPrice: Math.min(drag.anchorPrice, anchor.price),
      });
    }
  };

  const legendBar = hoverBar ?? bars[bars.length - 1];

  const handleResetAutoScale = () => {
    seriesRef.current?.priceScale().applyOptions({ autoScale: true });
    setIsAutoScale(true);
  };

  const handleFitView = () => {
    if (!chartRef.current || !bars.length) return;
    seriesRef.current?.priceScale().applyOptions({ autoScale: true });
    setIsAutoScale(true);
    chartRef.current.timeScale().setVisibleLogicalRange({
      from: -2,
      to: bars.length + 3,
    });
  };

  return (
    <div
      ref={viewportRef}
      className="pv2-chart-viewport"
      data-tool-mode={activeTool}
      data-lenis-prevent=""
      dir="ltr"
    >
      {legendBar && (
        <div className="pv2-ohlc-legend" aria-hidden="true">
          <strong>{instrument}</strong>
          <span>{timeframe}</span>
          <span className="pv2-legend-time">{formatNyDateTime(legendBar.time)}</span>
          <span>
            O <b>{legendBar.open.toFixed(priceDecimals)}</b>
          </span>
          <span>
            H <b>{legendBar.high.toFixed(priceDecimals)}</b>
          </span>
          <span>
            L <b>{legendBar.low.toFixed(priceDecimals)}</b>
          </span>
          <span>
            C <b>{legendBar.close.toFixed(priceDecimals)}</b>
          </span>
          {magnetEnabled && (
            <span className="pv2-magnet-pill">MAGNET</span>
          )}
        </div>
      )}
      <div className="pv2-scale-actions">
        {!isAutoScale && (
          <button
            type="button"
            className="pv2-fit-btn"
            onClick={handleResetAutoScale}
            title={locale === 'ur' ? 'خودکار قیمت اسکیل بحال کریں' : 'Restore auto price scale'}
          >
            {locale === 'ur' ? 'آٹو' : 'Auto'}
          </button>
        )}
        <button
          type="button"
          className="pv2-fit-btn"
          onClick={handleFitView}
          title={locale === 'ur' ? 'پورا چارٹ دکھائیں' : 'Fit all bars'}
        >
          {locale === 'ur' ? 'فٹ' : 'Fit'}
        </button>
      </div>
      <div
        ref={hostRef}
        className="pv2-chart-host"
        data-lenis-prevent=""
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      />
    </div>
  );
};
