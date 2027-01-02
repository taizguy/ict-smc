import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  formatEpochInTz,
  getNyDateIso,
  getNyMinutesOfDay,
  INDICES_SESSION_WINDOWS,
  isMinuteInRange,
  type SessionId,
} from '../../data/marketData/sessionWindows';
import type { OhlcvBar } from '../../data/marketData/ndx100Store';
import { useTranslation } from '../../i18n/TranslationProvider';

export interface FilmstripTradeMarker {
  id: string;
  direction: 'LONG' | 'SHORT';
  entryEpoch: number;
  exitEpoch?: number;
  netPnl?: number;
  isOpen?: boolean;
}

export interface ReplayEventFilmstripProps {
  bars: OhlcvBar[];
  cursorIdx: number;
  cursorTs: number;
  trades: FilmstripTradeMarker[];
  blindMode?: boolean;
  hideDollars?: boolean;
  onFocusEpoch: (epoch: number) => void;
}

const FILMSTRIP_SESSION_ORDER: readonly {
  id: SessionId;
  shortLabel: string;
  lightFill: string;
  darkFill: string;
  lightInk: string;
  darkInk: string;
}[] = [
  {
    id: 'asia',
    shortLabel: 'ASIA',
    lightFill: 'rgba(100, 116, 139, 0.08)',
    darkFill: 'rgba(148, 163, 184, 0.09)',
    lightInk: 'rgba(71, 85, 105, 0.72)',
    darkInk: 'rgba(148, 163, 184, 0.75)',
  },
  {
    id: 'london',
    shortLabel: 'LDN',
    lightFill: 'rgba(0, 113, 227, 0.07)',
    darkFill: 'rgba(41, 151, 255, 0.09)',
    lightInk: 'rgba(0, 102, 204, 0.75)',
    darkInk: 'rgba(100, 181, 255, 0.78)',
  },
  {
    id: 'ny-am',
    shortLabel: 'NY AM',
    lightFill: 'rgba(52, 199, 89, 0.08)',
    darkFill: 'rgba(48, 209, 88, 0.09)',
    lightInk: 'rgba(21, 128, 61, 0.78)',
    darkInk: 'rgba(74, 222, 128, 0.80)',
  },
  {
    id: 'ny-sb-am',
    shortLabel: 'SB',
    lightFill: 'rgba(255, 149, 0, 0.11)',
    darkFill: 'rgba(255, 159, 10, 0.12)',
    lightInk: 'rgba(180, 83, 9, 0.82)',
    darkInk: 'rgba(251, 191, 36, 0.85)',
  },
  {
    id: 'ny-pm',
    shortLabel: 'NY PM',
    lightFill: 'rgba(99, 102, 241, 0.07)',
    darkFill: 'rgba(129, 140, 248, 0.09)',
    lightInk: 'rgba(67, 56, 202, 0.75)',
    darkInk: 'rgba(165, 180, 252, 0.78)',
  },
];

const SESSION_DEF_MAP = new Map(
  INDICES_SESSION_WINDOWS.map((w) => [w.id as SessionId, w]),
);

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function findNearestBarIndex(bars: OhlcvBar[], epoch: number): number {
  if (!bars.length) return -1;
  let lo = 0;
  let hi = bars.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (bars[mid].time < epoch) lo = mid + 1;
    else hi = mid;
  }
  if (lo > 0 && Math.abs(bars[lo - 1].time - epoch) < Math.abs(bars[lo].time - epoch)) {
    return lo - 1;
  }
  return lo;
}

export const ReplayEventFilmstrip: React.FC<ReplayEventFilmstripProps> = ({
  bars,
  cursorIdx,
  cursorTs,
  trades,
  blindMode = false,
  hideDollars = false,
  onFocusEpoch,
}) => {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDraggingRef = useRef(false);
  const [size, setSize] = useState<{ width: number; height: number }>({ width: 640, height: 36 });
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' &&
    document.documentElement.getAttribute('data-theme') === 'dark',
  );
  const [hoverInfo, setHoverInfo] = useState<{
    x: number;
    label: string;
    pnlText?: string;
    locked: boolean;
  } | null>(null);

  const safeCursorIdx = useMemo(() => {
    if (!bars.length) return -1;
    return clamp(cursorIdx, 0, bars.length - 1);
  }, [bars.length, cursorIdx]);

  // Observe container width & theme
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      setSize({
        width: Math.max(120, Math.floor(rect.width)),
        height: 36,
      });
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);

    const mo = new MutationObserver(() => {
      setIsDark(document.documentElement.getAttribute('data-theme') === 'dark');
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, []);

  // Precompute blind day numbers for bars
  const blindDayByBar = useMemo(() => {
    const out: number[] = new Array(bars.length);
    let dayNum = 0;
    let prevDate = '';
    for (let i = 0; i < bars.length; i++) {
      const d = getNyDateIso(bars[i].time);
      if (d !== prevDate) {
        dayNum += 1;
        prevDate = d;
      }
      out[i] = dayNum;
    }
    return out;
  }, [bars]);

  // Precompute visible past trade marker positions (anti-spoiler: strictly <= cursorTs)
  const revealedMarkers = useMemo(() => {
    if (!bars.length || safeCursorIdx < 0) return [];
    const maxIdx = bars.length - 1;
    const out: Array<{
      id: string;
      kind: 'entry' | 'exit';
      direction: 'LONG' | 'SHORT';
      epoch: number;
      barIdx: number;
      ratio: number;
      netPnl?: number;
      isOpen?: boolean;
    }> = [];

    for (const tr of trades) {
      if (tr.entryEpoch <= cursorTs) {
        const idx = clamp(findNearestBarIndex(bars, tr.entryEpoch), 0, safeCursorIdx);
        out.push({
          id: `${tr.id}_in`,
          kind: 'entry',
          direction: tr.direction,
          epoch: bars[idx]?.time ?? tr.entryEpoch,
          barIdx: idx,
          ratio: maxIdx > 0 ? idx / maxIdx : 0,
          netPnl: tr.netPnl,
          isOpen: tr.isOpen,
        });
      }
      if (tr.exitEpoch !== undefined && tr.exitEpoch <= cursorTs) {
        const idx = clamp(findNearestBarIndex(bars, tr.exitEpoch), 0, safeCursorIdx);
        out.push({
          id: `${tr.id}_out`,
          kind: 'exit',
          direction: tr.direction,
          epoch: bars[idx]?.time ?? tr.exitEpoch,
          barIdx: idx,
          ratio: maxIdx > 0 ? idx / maxIdx : 0,
          netPnl: tr.netPnl,
          isOpen: false,
        });
      }
    }
    return out;
  }, [bars, safeCursorIdx, cursorTs, trades]);

  // Draw canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2.5) : 1;
    const w = size.width;
    const h = size.height;
    if (canvas.width !== Math.floor(w * dpr)) canvas.width = Math.floor(w * dpr);
    if (canvas.height !== Math.floor(h * dpr)) canvas.height = Math.floor(h * dpr);

    ctx.save();
    ctx.scale(dpr, dpr);
    (ctx as CanvasRenderingContext2D & { direction?: string }).direction = 'ltr';

    const bgRevealed = isDark ? '#141414' : '#FFFFFF';
    const bgLocked = isDark ? '#0D0E10' : '#F4F4F2';
    const dividerColor = isDark ? '#2A2A2A' : '#E2E8F0';
    const cursorColor = isDark ? '#FFFFFF' : '#1D1D1F';
    const boundaryLine = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.10)';
    const fontMono =
      getComputedStyle(document.documentElement).getPropertyValue('--font-mono').trim() ||
      'monospace';

    ctx.fillStyle = bgRevealed;
    ctx.fillRect(0, 0, w, h);

    if (!bars.length || safeCursorIdx < 0) {
      ctx.restore();
      return;
    }

    const total = bars.length;
    const maxIdx = Math.max(1, total - 1);
    const cursorX = total === 1 ? w : (safeCursorIdx / maxIdx) * w;

    // 1. Locked future region (anti-spoiler: muted track, no candles/outcomes/trades)
    if (cursorX < w) {
      ctx.fillStyle = bgLocked;
      ctx.fillRect(cursorX, 0, w - cursorX, h);
    }

    // 2. Revealed Killzone bands (strictly 0 .. safeCursorIdx)
    for (const band of FILMSTRIP_SESSION_ORDER) {
      const def = SESSION_DEF_MAP.get(band.id);
      if (!def) continue;
      let runStart = -1;
      for (let i = 0; i <= safeCursorIdx; i++) {
        const inWin = isMinuteInRange(getNyMinutesOfDay(bars[i].time), def.startMin, def.endMin);
        if (inWin && runStart < 0) {
          runStart = i;
        } else if ((!inWin || i === safeCursorIdx) && runStart >= 0) {
          const endIdx = inWin && i === safeCursorIdx ? i : i - 1;
          const x0 = (runStart / maxIdx) * w;
          const x1 = Math.min(cursorX, ((endIdx + 1) / maxIdx) * w);
          const bw = Math.max(1, x1 - x0);
          ctx.fillStyle = isDark ? band.darkFill : band.lightFill;
          ctx.fillRect(x0, 0, bw, h);
          if (bw >= 34) {
            ctx.fillStyle = isDark ? band.darkInk : band.lightInk;
            ctx.font = `600 9px ${fontMono}`;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            ctx.fillText(band.shortLabel, x0 + 4, 3);
          }
          runStart = -1;
        }
      }
    }

    // 3. Scheduled session boundaries (allowed across full timeline: Asia 20:00, London 02:00, NY AM 08:30, NY PM 13:30)
    const boundaryMins = [20 * 60, 2 * 60, 8 * 60 + 30, 13 * 60 + 30];
    ctx.strokeStyle = boundaryLine;
    ctx.lineWidth = 1;
    for (let i = 1; i < total; i++) {
      const prevMin = getNyMinutesOfDay(bars[i - 1].time);
      const curMin = getNyMinutesOfDay(bars[i].time);
      const sameDay = getNyDateIso(bars[i - 1].time) === getNyDateIso(bars[i].time);
      let crossed = false;
      for (const bMin of boundaryMins) {
        if ((sameDay && prevMin < bMin && curMin >= bMin) || (!sameDay && curMin >= bMin)) {
          crossed = true;
          break;
        }
      }
      if (crossed) {
        const bx = Math.round((i / maxIdx) * w) + 0.5;
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx, h);
        ctx.stroke();
      }
    }

    // 4. Progress hairline along bottom of revealed track
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.16)' : 'rgba(0,113,227,0.22)';
    ctx.fillRect(0, h - 2, cursorX, 2);

    // 5. Revealed trade markers (strictly <= cursorTs)
    for (const m of revealedMarkers) {
      const mx = clamp(m.ratio * w, 5, Math.max(5, cursorX - 2));
      if (m.kind === 'entry') {
        const isLong = m.direction === 'LONG';
        ctx.fillStyle = isLong
          ? isDark
            ? '#30D158'
            : '#16A34A'
          : isDark
            ? '#FF453A'
            : '#DC2626';
        ctx.beginPath();
        if (isLong) {
          ctx.moveTo(mx, h - 14);
          ctx.lineTo(mx - 4.5, h - 6);
          ctx.lineTo(mx + 4.5, h - 6);
        } else {
          ctx.moveTo(mx, h - 6);
          ctx.lineTo(mx - 4.5, h - 14);
          ctx.lineTo(mx + 4.5, h - 14);
        }
        ctx.closePath();
        ctx.fill();
      } else {
        const win = (m.netPnl ?? 0) >= 0;
        ctx.fillStyle = win ? (isDark ? '#30D158' : '#16A34A') : isDark ? '#FF453A' : '#DC2626';
        ctx.beginPath();
        ctx.arc(mx, h - 10, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isDark ? '#141414' : '#FFFFFF';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    // 6. Cursor playhead divider
    const cx = clamp(Math.round(cursorX) + 0.5, 0.5, w - 0.5);
    ctx.strokeStyle = cursorColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();

    // Top & bottom subtle borders
    ctx.fillStyle = dividerColor;
    ctx.fillRect(0, 0, w, 1);

    ctx.restore();
  }, [bars, safeCursorIdx, size, isDark, revealedMarkers]);

  const scrubAtClientX = useCallback(
    (clientX: number) => {
      if (!bars.length || safeCursorIdx < 0 || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = clientX - rect.left;
      const w = Math.max(1, rect.width);
      const maxIdx = Math.max(1, bars.length - 1);
      const cursorX = bars.length === 1 ? w : (safeCursorIdx / maxIdx) * w;

      // Anti-spoiler: ignore clicks in the locked future region
      if (x > cursorX + 2) return;

      // Snap to nearby revealed trade marker if within 8px
      for (const m of revealedMarkers) {
        const mx = m.ratio * w;
        if (Math.abs(x - mx) <= 8) {
          onFocusEpoch(m.epoch);
          return;
        }
      }

      const idx = clamp(Math.round((x / w) * maxIdx), 0, safeCursorIdx);
      if (bars[idx]) onFocusEpoch(bars[idx].time);
    },
    [bars, safeCursorIdx, revealedMarkers, onFocusEpoch],
  );

  const updateHoverAtClientX = useCallback(
    (clientX: number) => {
      if (!bars.length || safeCursorIdx < 0 || !containerRef.current) {
        setHoverInfo(null);
        return;
      }
      const rect = containerRef.current.getBoundingClientRect();
      const x = clamp(clientX - rect.left, 0, rect.width);
      const w = Math.max(1, rect.width);
      const maxIdx = Math.max(1, bars.length - 1);
      const cursorX = bars.length === 1 ? w : (safeCursorIdx / maxIdx) * w;

      if (x > cursorX + 2) {
        setHoverInfo({
          x,
          label: t('Unrevealed future bars'),
          locked: true,
        });
        return;
      }

      for (const m of revealedMarkers) {
        const mx = m.ratio * w;
        if (Math.abs(x - mx) <= 8) {
          const tsLabel = blindMode
            ? `Day ${blindDayByBar[m.barIdx] ?? 1} · ${formatEpochInTz(m.epoch, 'ET', false)} ET`
            : `${formatEpochInTz(m.epoch, 'ET', false)} ET`;
          const pnlPart =
            m.kind === 'exit' && m.netPnl !== undefined
              ? hideDollars
                ? '••••'
                : `${m.netPnl >= 0 ? '+' : '-'}$${Math.abs(m.netPnl).toFixed(0)}`
              : undefined;
          setHoverInfo({
            x: clamp(mx, 44, w - 44),
            label: `${m.direction} ${m.kind === 'entry' ? 'Entry' : 'Exit'} · ${tsLabel}`,
            pnlText: pnlPart,
            locked: false,
          });
          return;
        }
      }

      const idx = clamp(Math.round((x / w) * maxIdx), 0, safeCursorIdx);
      const bar = bars[idx];
      if (!bar) return;
      const label = blindMode
        ? `Day ${blindDayByBar[idx] ?? 1} · ${formatEpochInTz(bar.time, 'ET', false)} ET`
        : `${formatEpochInTz(bar.time, 'ET', false)} ET`;
      setHoverInfo({ x: clamp(x, 44, w - 44), label, locked: false });
    },
    [bars, safeCursorIdx, revealedMarkers, blindMode, blindDayByBar, hideDollars, t],
  );

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={t('Replay Event Filmstrip')}
      style={{
        position: 'relative',
        width: '100%',
        height: 36,
        background: isDark ? '#141414' : '#FFFFFF',
        borderBottom: isDark ? '1px solid #2A2A2A' : '1px solid #E2E8F0',
        userSelect: 'none',
        cursor: hoverInfo?.locked ? 'not-allowed' : 'pointer',
        direction: 'ltr',
      }}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        isDraggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        scrubAtClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        updateHoverAtClientX(e.clientX);
        if (isDraggingRef.current) scrubAtClientX(e.clientX);
      }}
      onPointerUp={(e) => {
        isDraggingRef.current = false;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      }}
      onPointerLeave={() => {
        isDraggingRef.current = false;
        setHoverInfo(null);
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
        }}
      />
      {hoverInfo && (
        <div
          className="studio-num"
          style={{
            position: 'absolute',
            bottom: 40,
            left: hoverInfo.x,
            transform: 'translateX(-50%)',
            padding: '3px 7px',
            borderRadius: 5,
            fontSize: 10.5,
            fontWeight: 600,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            zIndex: 40,
            background: isDark ? '#1F1F1F' : '#1D1D1F',
            color: '#FFFFFF',
            border: isDark ? '1px solid #2A2A2A' : 'none',
            boxShadow: isDark ? 'none' : '0 4px 12px rgba(15,23,42,0.16)',
            opacity: hoverInfo.locked ? 0.8 : 1,
          }}
        >
          {hoverInfo.label}
          {hoverInfo.pnlText && (
            <>
              {' · '}
              <bdi dir="ltr">{hoverInfo.pnlText}</bdi>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default ReplayEventFilmstrip;
