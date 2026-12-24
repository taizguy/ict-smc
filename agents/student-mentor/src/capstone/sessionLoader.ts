import fs from 'node:fs/promises';
import path from 'node:path';

export interface OhlcvBar {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type CapstoneKillzone = 'London' | 'NY AM' | 'Silver Bullet' | 'PM' | 'Outside';

export type JournalKillzone =
  | 'Asia'
  | 'London'
  | 'NY AM'
  | 'NY Silver Bullet AM'
  | 'NY Lunch'
  | 'NY PM'
  | 'NY Silver Bullet PM'
  | 'Outside KZ';

export interface NyTimeInfo {
  dateIso: string;
  minuteOfDay: number;
  hhmm: string;
  dayOfWeek: number;
}

export interface IntradaySession {
  date: string;
  bars: OhlcvBar[];
  priorHigh: number | null;
  priorLow: number | null;
  priorClose: number | null;
}

export interface LoadedIntradayWindow {
  datasetId: string;
  symbol: string;
  timeframe: '5m';
  source: string;
  rawBarCount: number;
  cleanBarCount: number;
  rollGapDroppedCount: number;
  allValidDates: string[];
  selectedDates: string[];
  startDate: string;
  endDate: string;
  requestedDays: number;
  sessions: IntradaySession[];
}

export interface BlindPromptSnapshot {
  sessionNumber: number;
  barIndex: number;
  timeEt: string;
  killzone: CapstoneKillzone;
  lastPrice: number;
  sessionHighSoFar: number;
  sessionLowSoFar: number;
  priorHigh: number | null;
  priorLow: number | null;
  priorClose: number | null;
  recentBars: Array<{
    relBar: number;
    timeEt: string;
    open: number;
    high: number;
    low: number;
    close: number;
  }>;
}

const NY_FORMATTER = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function getNyTimeInfo(epochSec: number): NyTimeInfo {
  const parts = NY_FORMATTER.formatToParts(new Date(epochSec * 1000));
  const get = (t: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === t)?.value ?? '00';
  const y = Number(get('year'));
  const m = Number(get('month'));
  const d = Number(get('day'));
  const hh = Number(get('hour')) % 24;
  const mm = Number(get('minute'));
  const dateIso = `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const dayOfWeek = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return {
    dateIso,
    minuteOfDay: hh * 60 + mm,
    hhmm: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`,
    dayOfWeek,
  };
}

export function classifyCapstoneKillzone(minuteOfDay: number): CapstoneKillzone {
  if (minuteOfDay >= 2 * 60 && minuteOfDay < 5 * 60) return 'London';
  if (
    (minuteOfDay >= 10 * 60 && minuteOfDay < 11 * 60) ||
    (minuteOfDay >= 14 * 60 && minuteOfDay < 15 * 60)
  ) {
    return 'Silver Bullet';
  }
  if (minuteOfDay >= 8 * 60 + 30 && minuteOfDay < 10 * 60) return 'NY AM';
  if (minuteOfDay >= 13 * 60 + 30 && minuteOfDay < 16 * 60) return 'PM';
  return 'Outside';
}

export function classifyJournalKillzone(minuteOfDay: number): JournalKillzone {
  if (minuteOfDay >= 20 * 60) return 'Asia';
  if (minuteOfDay >= 2 * 60 && minuteOfDay < 5 * 60) return 'London';
  if (minuteOfDay >= 10 * 60 && minuteOfDay < 11 * 60) return 'NY Silver Bullet AM';
  if (minuteOfDay >= 8 * 60 + 30 && minuteOfDay < 11 * 60) return 'NY AM';
  if (minuteOfDay >= 12 * 60 && minuteOfDay < 13 * 60 + 30) return 'NY Lunch';
  if (minuteOfDay >= 14 * 60 && minuteOfDay < 15 * 60) return 'NY Silver Bullet PM';
  if (minuteOfDay >= 13 * 60 + 30 && minuteOfDay < 16 * 60) return 'NY PM';
  return 'Outside KZ';
}

export function sanitizeRollGapBars(
  bars: readonly OhlcvBar[],
  atrPeriod = 14,
  maxRangeAtrMult = 10,
): { clean: OhlcvBar[]; droppedCount: number } {
  if (!bars.length) return { clean: [], droppedCount: 0 };
  const clean: OhlcvBar[] = [];
  const trWindow: number[] = [];
  let trSum = 0;
  let droppedCount = 0;

  for (let i = 0; i < bars.length; i++) {
    const b = bars[i];
    const range = b.high - b.low;
    const prevClose = clean.length > 0 ? clean[clean.length - 1].close : b.open;
    const tr = Math.max(range, Math.abs(b.high - prevClose), Math.abs(b.low - prevClose));

    if (trWindow.length >= atrPeriod) {
      const atr = trSum / trWindow.length;
      if (atr > 0 && range > maxRangeAtrMult * atr) {
        droppedCount += 1;
        continue;
      }
    }

    clean.push(b);
    trWindow.push(tr);
    trSum += tr;
    if (trWindow.length > atrPeriod) {
      trSum -= trWindow.shift() ?? 0;
    }
  }

  return { clean, droppedCount };
}

interface RawDatasetFile {
  id?: string;
  symbol?: string;
  source?: string;
  bars?: Array<{
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume?: number;
  }>;
}

export async function loadIntradayWindow(params: {
  agentRoot: string;
  requestedDays?: number;
  startDate?: string;
  datasetPath?: string;
}): Promise<LoadedIntradayWindow> {
  const { agentRoot, requestedDays = 49, startDate, datasetPath } = params;
  const resolvedPath =
    datasetPath ??
    path.resolve(agentRoot, '../..', 'public', 'data', 'practice-v2', 'datasets', 'nq-5m-60d.json');

  const rawText = await fs.readFile(resolvedPath, 'utf8');
  const parsed = JSON.parse(rawText) as RawDatasetFile;
  if (!parsed || !Array.isArray(parsed.bars) || parsed.bars.length === 0) {
    throw new Error(`Dataset at ${resolvedPath} is empty or missing bars[].`);
  }

  const sorted = parsed.bars
    .filter(
      (b) =>
        typeof b.time === 'number' &&
        Number.isFinite(b.time) &&
        typeof b.open === 'number' &&
        typeof b.high === 'number' &&
        typeof b.low === 'number' &&
        typeof b.close === 'number',
    )
    .map((b) => ({
      time: b.time,
      open: b.open,
      high: b.high,
      low: b.low,
      close: b.close,
      volume: typeof b.volume === 'number' && Number.isFinite(b.volume) ? b.volume : 0,
    }))
    .sort((a, b) => a.time - b.time);

  const deduped: OhlcvBar[] = [];
  let lastTs = -1;
  for (const b of sorted) {
    if (b.time > lastTs) {
      deduped.push(b);
      lastTs = b.time;
    }
  }

  const { clean, droppedCount } = sanitizeRollGapBars(deduped, 14, 10);
  if (clean.length === 0) {
    throw new Error(`Dataset at ${resolvedPath} yielded 0 bars after sanitization.`);
  }

  const rthCounts = new Map<string, number>();
  const barsByNyDate = new Map<string, OhlcvBar[]>();

  for (const b of clean) {
    const info = getNyTimeInfo(b.time);
    if (info.dayOfWeek === 0 || info.dayOfWeek === 6) continue;
    const list = barsByNyDate.get(info.dateIso) ?? [];
    list.push(b);
    barsByNyDate.set(info.dateIso, list);

    if (info.minuteOfDay >= 8 * 60 + 30 && info.minuteOfDay < 16 * 60) {
      rthCounts.set(info.dateIso, (rthCounts.get(info.dateIso) ?? 0) + 1);
    }
  }

  const allValidDates = Array.from(rthCounts.entries())
    .filter(([, count]) => count >= 24)
    .map(([dateIso]) => dateIso)
    .sort();

  if (allValidDates.length === 0) {
    throw new Error(`No valid NY weekday trading sessions (>=24 RTH bars) found in ${resolvedPath}.`);
  }

  let startIdx = 0;
  if (startDate) {
    const foundIdx = allValidDates.findIndex((d) => d >= startDate);
    startIdx = foundIdx >= 0 ? foundIdx : 0;
  }

  const clampedDays = Math.max(1, Math.min(requestedDays, allValidDates.length - startIdx));
  const selectedDates = allValidDates.slice(startIdx, startIdx + clampedDays);

  const sessions: IntradaySession[] = [];
  for (let idx = 0; idx < selectedDates.length; idx++) {
    const date = selectedDates[idx];
    const bars = (barsByNyDate.get(date) ?? []).filter((b) => {
      const { minuteOfDay } = getNyTimeInfo(b.time);
      return minuteOfDay >= 2 * 60 && minuteOfDay <= 16 * 60 + 55;
    });

    // Determine prior session high/low/close strictly from the preceding valid date if present
    const globalIdx = allValidDates.indexOf(date);
    const prevDate = globalIdx > 0 ? allValidDates[globalIdx - 1] : null;
    const prevBars = prevDate ? barsByNyDate.get(prevDate) ?? [] : [];
    const priorHigh = prevBars.length ? Math.max(...prevBars.map((b) => b.high)) : null;
    const priorLow = prevBars.length ? Math.min(...prevBars.map((b) => b.low)) : null;
    const priorClose = prevBars.length ? prevBars[prevBars.length - 1].close : null;

    if (bars.length > 0) {
      sessions.push({
        date,
        bars,
        priorHigh,
        priorLow,
        priorClose,
      });
    }
  }

  if (sessions.length === 0) {
    throw new Error(`Selected window ${selectedDates[0]}..${selectedDates[selectedDates.length - 1]} had 0 bars.`);
  }

  return {
    datasetId: parsed.id ?? 'nq-5m-60d',
    symbol: parsed.symbol ?? 'NQ=F',
    timeframe: '5m',
    source: parsed.source ?? 'Yahoo Finance · NQ=F',
    rawBarCount: parsed.bars.length,
    cleanBarCount: clean.length,
    rollGapDroppedCount: droppedCount,
    allValidDates,
    selectedDates: sessions.map((s) => s.date),
    startDate: sessions[0].date,
    endDate: sessions[sessions.length - 1].date,
    requestedDays,
    sessions,
  };
}

export class BlindSessionCursor {
  private readonly bars: readonly OhlcvBar[];
  private readonly sessionNumber: number;
  private readonly priorHigh: number | null;
  private readonly priorLow: number | null;
  private readonly priorClose: number | null;
  private cursorIndex: number;

  constructor(session: IntradaySession, sessionNumber: number, initialIndex = 0) {
    if (!session.bars.length) {
      throw new Error('Cannot initialize BlindSessionCursor on an empty session.');
    }
    this.bars = session.bars;
    this.sessionNumber = sessionNumber;
    this.priorHigh = session.priorHigh;
    this.priorLow = session.priorLow;
    this.priorClose = session.priorClose;
    this.cursorIndex = Math.max(0, Math.min(initialIndex, session.bars.length - 1));
  }

  getCursorIndex(): number {
    return this.cursorIndex;
  }

  getCurrentBar(): OhlcvBar {
    return this.bars[this.cursorIndex];
  }

  getCursorTs(): number {
    return this.bars[this.cursorIndex].time;
  }

  getVisibleBars(maxLookback?: number): OhlcvBar[] {
    const end = this.cursorIndex + 1;
    const start = maxLookback !== undefined ? Math.max(0, end - maxLookback) : 0;
    return this.bars.slice(start, end);
  }

  getCurrentMinuteEt(): number {
    return getNyTimeInfo(this.getCursorTs()).minuteOfDay;
  }

  getCurrentTimeEt(): string {
    return getNyTimeInfo(this.getCursorTs()).hhmm;
  }

  getCurrentKillzone(): CapstoneKillzone {
    return classifyCapstoneKillzone(this.getCurrentMinuteEt());
  }

  getCurrentJournalKillzone(): JournalKillzone {
    return classifyJournalKillzone(this.getCurrentMinuteEt());
  }

  hasNext(): boolean {
    return this.cursorIndex < this.bars.length - 1;
  }

  advance(): boolean {
    if (!this.hasNext()) return false;
    this.cursorIndex += 1;
    return true;
  }

  toBlindPromptSnapshot(maxBars = 24): BlindPromptSnapshot {
    const visible = this.getVisibleBars(maxBars);
    const allSoFar = this.getVisibleBars();
    const cur = this.getCurrentBar();
    return {
      sessionNumber: this.sessionNumber,
      barIndex: this.cursorIndex,
      timeEt: this.getCurrentTimeEt(),
      killzone: this.getCurrentKillzone(),
      lastPrice: cur.close,
      sessionHighSoFar: Math.max(...allSoFar.map((b) => b.high)),
      sessionLowSoFar: Math.min(...allSoFar.map((b) => b.low)),
      priorHigh: this.priorHigh,
      priorLow: this.priorLow,
      priorClose: this.priorClose,
      recentBars: visible.map((b, idx) => ({
        relBar: idx - visible.length + 1,
        timeEt: getNyTimeInfo(b.time).hhmm,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
      })),
    };
  }
}
