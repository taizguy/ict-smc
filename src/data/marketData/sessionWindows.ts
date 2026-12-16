export type SessionId =
  | 'asia'
  | 'london'
  | 'ny-am'
  | 'ny-sb-am'
  | 'ny-lunch'
  | 'ny-pm'
  | 'ny-sb-pm';

export type MacroId =
  | 'london-early'
  | 'ny-preopen'
  | 'ny-am-1'
  | 'ny-am-2'
  | 'ny-lunch-macro'
  | 'ny-pm-1'
  | 'ny-pm-2'
  | 'ny-close';

export type DisplayTimezone = 'ET' | 'PKT' | 'UTC';

export interface SessionWindowDef {
  id: SessionId | 'forex-ny-am';
  label: string;
  labelUr: string;
  /** NY Eastern Time start in minutes from 00:00 (0..1439) */
  startMin: number;
  /** NY Eastern Time end in minutes from 00:00 (0..1440; 1440 = 00:00 next day) */
  endMin: number;
  startEt: string;
  endEt: string;
  instrumentScope: 'indices' | 'forex';
}

export interface MacroWindowDef {
  id: MacroId;
  label: string;
  labelUr: string;
  startMin: number;
  endMin: number;
  startEt: string;
  endEt: string;
}

export const IANA_TIMEZONE: Record<DisplayTimezone, string> = {
  ET: 'America/New_York',
  PKT: 'Asia/Karachi',
  UTC: 'UTC',
};

/**
 * Single source of truth for ICT/SMC Indices (NDX100 / NQ / ES) session windows
 * in New York Eastern Time (America/New_York, DST-aware).
 */
export const INDICES_SESSION_WINDOWS: readonly SessionWindowDef[] = [
  {
    id: 'asia',
    label: 'Asia Range',
    labelUr: 'ایشیا رینج',
    startMin: 20 * 60,
    endMin: 24 * 60,
    startEt: '20:00',
    endEt: '00:00',
    instrumentScope: 'indices',
  },
  {
    id: 'london',
    label: 'London Killzone',
    labelUr: 'لندن کل زون',
    startMin: 2 * 60,
    endMin: 5 * 60,
    startEt: '02:00',
    endEt: '05:00',
    instrumentScope: 'indices',
  },
  {
    id: 'ny-am',
    label: 'NY AM Killzone (Indices)',
    labelUr: 'نیویارک AM کل زون (انڈیکس)',
    startMin: 8 * 60 + 30,
    endMin: 11 * 60,
    startEt: '08:30',
    endEt: '11:00',
    instrumentScope: 'indices',
  },
  {
    id: 'ny-sb-am',
    label: 'NY Silver Bullet AM',
    labelUr: 'نیویارک سلور بُلٹ AM',
    startMin: 10 * 60,
    endMin: 11 * 60,
    startEt: '10:00',
    endEt: '11:00',
    instrumentScope: 'indices',
  },
  {
    id: 'ny-lunch',
    label: 'NY Lunch',
    labelUr: 'نیویارک لنچ',
    startMin: 12 * 60,
    endMin: 13 * 60 + 30,
    startEt: '12:00',
    endEt: '13:30',
    instrumentScope: 'indices',
  },
  {
    id: 'ny-pm',
    label: 'NY PM Killzone',
    labelUr: 'نیویارک PM کل زون',
    startMin: 13 * 60 + 30,
    endMin: 16 * 60,
    startEt: '13:30',
    endEt: '16:00',
    instrumentScope: 'indices',
  },
  {
    id: 'ny-sb-pm',
    label: 'NY Silver Bullet PM',
    labelUr: 'نیویارک سلور بُلٹ PM',
    startMin: 14 * 60,
    endMin: 15 * 60,
    startEt: '14:00',
    endEt: '15:00',
    instrumentScope: 'indices',
  },
] as const;

/**
 * Separate Forex-only NY AM reference window (07:00–10:00 ET).
 * Never mix with Indices NY AM (08:30–11:00 ET).
 */
export const FOREX_NY_AM: SessionWindowDef = {
  id: 'forex-ny-am',
  label: 'NY AM Killzone (Forex)',
  labelUr: 'نیویارک AM کل زون (فاریکس)',
  startMin: 7 * 60,
  endMin: 10 * 60,
  startEt: '07:00',
  endEt: '10:00',
  instrumentScope: 'forex',
} as const;

export const ICT_MACRO_WINDOWS: readonly MacroWindowDef[] = [
  {
    id: 'london-early',
    label: 'London Macro',
    labelUr: 'لندن میکرو',
    startMin: 2 * 60 + 33,
    endMin: 3 * 60,
    startEt: '02:33',
    endEt: '03:00',
  },
  {
    id: 'ny-preopen',
    label: 'NY Pre-Open Macro',
    labelUr: 'نیویارک پری اوپن میکرو',
    startMin: 8 * 60 + 50,
    endMin: 9 * 60 + 10,
    startEt: '08:50',
    endEt: '09:10',
  },
  {
    id: 'ny-am-1',
    label: 'NY AM Macro 1',
    labelUr: 'نیویارک AM میکرو 1',
    startMin: 9 * 60 + 50,
    endMin: 10 * 60 + 10,
    startEt: '09:50',
    endEt: '10:10',
  },
  {
    id: 'ny-am-2',
    label: 'NY AM Macro 2',
    labelUr: 'نیویارک AM میکرو 2',
    startMin: 10 * 60 + 50,
    endMin: 11 * 60 + 10,
    startEt: '10:50',
    endEt: '11:10',
  },
  {
    id: 'ny-lunch-macro',
    label: 'NY Lunch Macro',
    labelUr: 'نیویارک لنچ میکرو',
    startMin: 11 * 60 + 50,
    endMin: 12 * 60 + 10,
    startEt: '11:50',
    endEt: '12:10',
  },
  {
    id: 'ny-pm-1',
    label: 'NY PM Macro 1',
    labelUr: 'نیویارک PM میکرو 1',
    startMin: 13 * 60 + 10,
    endMin: 13 * 60 + 40,
    startEt: '13:10',
    endEt: '13:40',
  },
  {
    id: 'ny-pm-2',
    label: 'NY PM Macro 2',
    labelUr: 'نیویارک PM میکرو 2',
    startMin: 14 * 60 + 50,
    endMin: 15 * 60 + 10,
    startEt: '14:50',
    endEt: '15:10',
  },
  {
    id: 'ny-close',
    label: 'NY Close Macro',
    labelUr: 'نیویارک کلوز میکرو',
    startMin: 15 * 60 + 50,
    endMin: 16 * 60,
    startEt: '15:50',
    endEt: '16:00',
  },
] as const;

const SESSION_BY_ID = new Map<SessionId, SessionWindowDef>(
  INDICES_SESSION_WINDOWS.map((w) => [w.id as SessionId, w]),
);

const nyTimePartsFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** Format a UTC epoch (seconds) in ET, PKT, or UTC. */
export function formatEpochInTz(
  epochSec: number,
  tz: DisplayTimezone,
  includeDate = false,
): string {
  const date = new Date(epochSec * 1000);
  const timeZone = IANA_TIMEZONE[tz];
  if (!includeDate) {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(date);
  }
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}`;
}

/** Format a crosshair timestamp in TradingView style, adapting to daily vs intraday timeframes. */
export function formatCrosshairTimestamp(
  epochSec: number,
  tz: DisplayTimezone,
  timeframe: '1m' | '5m' | '15m' | '1h' | '4h' | '1d',
): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: IANA_TIMEZONE[tz],
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(epochSec * 1000));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const datePart = `${get('weekday')} ${get('day')} ${get('month')} '${get('year')}`;
  if (timeframe === '1d') return datePart;
  return `${datePart}  ${get('hour')}:${get('minute')}`;
}

/** Return minutes since 00:00 in America/New_York (0..1439). */
export function getNyMinutesOfDay(epochSec: number): number {
  const parts = nyTimePartsFmt.formatToParts(new Date(epochSec * 1000));
  const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 0) % 24;
  const m = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  return h * 60 + m;
}

/** Return YYYY-MM-DD in America/New_York for a UTC epoch (seconds). */
export function getNyDateIso(epochSec: number): string {
  const parts = nyTimePartsFmt.formatToParts(new Date(epochSec * 1000));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** Check whether minuteOfDay (0..1439) falls in [startMin, endMin), handling midnight wrap. */
export function isMinuteInRange(minuteOfDay: number, startMin: number, endMin: number): boolean {
  if (endMin > startMin) {
    return minuteOfDay >= startMin && minuteOfDay < endMin;
  }
  return minuteOfDay >= startMin || minuteOfDay < endMin;
}

export function isInSessionWindow(epochSec: number, window: SessionWindowDef): boolean {
  return isMinuteInRange(getNyMinutesOfDay(epochSec), window.startMin, window.endMin);
}

export function isInSessionId(epochSec: number, id: SessionId): boolean {
  const def = SESSION_BY_ID.get(id);
  return def ? isInSessionWindow(epochSec, def) : false;
}

export function getActiveSessions(epochSec: number): SessionWindowDef[] {
  const min = getNyMinutesOfDay(epochSec);
  return INDICES_SESSION_WINDOWS.filter((w) => isMinuteInRange(min, w.startMin, w.endMin));
}

export function getActiveMacro(epochSec: number): MacroWindowDef | null {
  const min = getNyMinutesOfDay(epochSec);
  return ICT_MACRO_WINDOWS.find((m) => isMinuteInRange(min, m.startMin, m.endMin)) ?? null;
}
