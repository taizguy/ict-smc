export type DstRegime = 'est-winter' | 'edt-summer' | 'us-uk-mismatch';

export interface SessionClockConversion {
  nyTime: string;
  nyZoneLabel: string;
  utcTime: string;
  londonTime: string;
  londonZoneLabel: string;
  tokyoTime: string;
  pakistanTime: string;
  nyToLondonDiffHours: number;
  nyToPakistanDiffHours: number;
  activeCenters: string[];
  studyWindow: string;
  overlapStatus: 'london-ny' | 'tokyo-london' | 'none';
  cmeMaintenanceBreak: boolean;
  fxRolloverWindow: boolean;
  nyseRthActive: boolean;
}

/**
 * Formats a total-minutes-from-midnight value into zero-padded HH:MM
 * handling negative and >= 1440 minute wraparounds cleanly.
 */
export function formatMinutesWrap(totalMinutes: number): { hhmm: string; dayShift: -1 | 0 | 1 } {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const hh = Math.floor(normalized / 60);
  const mm = normalized % 60;
  let dayShift: -1 | 0 | 1 = 0;
  if (totalMinutes >= 1440) dayShift = 1;
  else if (totalMinutes < 0) dayShift = -1;
  return {
    hhmm: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`,
    dayShift,
  };
}

function formatWithShift(minutes: number): string {
  const { hhmm, dayShift } = formatMinutesWrap(minutes);
  if (dayShift === 1) return `${hhmm} (+1d)`;
  if (dayShift === -1) return `${hhmm} (-1d)`;
  return hhmm;
}

/**
 * Converts a New York local time (HH:MM) and DST regime into UTC, London,
 * Tokyo (JST, UTC+9 fixed), Pakistan (PKT, UTC+5 fixed), and active session flags.
 */
export function convertSessionClock(
  nyHour: number,
  nyMinute: number,
  regime: DstRegime,
): SessionClockConversion {
  const clampedHour = Math.max(0, Math.min(23, Math.floor(Number.isFinite(nyHour) ? nyHour : 0)));
  const clampedMin = Math.max(0, Math.min(59, Math.floor(Number.isFinite(nyMinute) ? nyMinute : 0)));
  const nyMins = clampedHour * 60 + clampedMin;

  // UTC offsets in hours
  const nyOffset = regime === 'est-winter' ? -5 : -4;
  const londonOffset = regime === 'edt-summer' ? 1 : 0; // mismatch means US on EDT (-4), UK still on GMT (0)
  const tokyoOffset = 9;
  const pakistanOffset = 5;

  const utcMins = nyMins - nyOffset * 60;
  const londonMins = utcMins + londonOffset * 60;
  const tokyoMins = utcMins + tokyoOffset * 60;
  const pakistanMins = utcMins + pakistanOffset * 60;

  // Wrap local hours (0..1439) for session checks
  const londonLocal = ((londonMins % 1440) + 1440) % 1440;
  const tokyoLocal = ((tokyoMins % 1440) + 1440) % 1440;
  const utcLocal = ((utcMins % 1440) + 1440) % 1440;

  // Standard 8-hour/9-hour institutional cash/dealer windows in local center clocks:
  // Sydney ~22:00-07:00 UTC (approx), Tokyo 09:00-18:00 JST, London 08:00-17:00 local, NY 08:00-17:00 NY local
  const tokyoOpen = tokyoLocal >= 9 * 60 && tokyoLocal < 18 * 60;
  const londonOpen = londonLocal >= 8 * 60 && londonLocal < 17 * 60;
  const nyOpen = nyMins >= 8 * 60 && nyMins < 17 * 60;
  const sydneyOpen = utcLocal >= 21 * 60 || utcLocal < 6 * 60;

  const activeCenters: string[] = [];
  if (sydneyOpen) activeCenters.push('Sydney');
  if (tokyoOpen) activeCenters.push('Tokyo');
  if (londonOpen) activeCenters.push('London');
  if (nyOpen) activeCenters.push('New York');

  let overlapStatus: SessionClockConversion['overlapStatus'] = 'none';
  if (londonOpen && nyOpen) overlapStatus = 'london-ny';
  else if (tokyoOpen && londonOpen) overlapStatus = 'tokyo-london';

  // ICT study windows in New York local time (Chapters 19.2 & 19.4)
  let studyWindow = 'Outside primary study windows';
  if (nyMins >= 20 * 60) {
    studyWindow = 'Asian-range study (20:00–00:00 NY)';
  } else if (nyMins >= 2 * 60 && nyMins < 5 * 60) {
    studyWindow = 'London-open study (02:00–05:00 NY)';
  } else if (nyMins >= 7 * 60 && nyMins < 10 * 60) {
    studyWindow = 'Forex NY study (07:00–10:00 NY) / AM overlap';
  } else if (nyMins >= 10 * 60 && nyMins < 11 * 60) {
    studyWindow = 'NY morning study tail (08:00–11:00 NY)';
  } else if (nyMins >= 13 * 60 + 30 && nyMins < 16 * 60) {
    studyWindow = 'Index afternoon focus (~13:30–16:00 NY)';
  }

  const cmeMaintenanceBreak = nyMins >= 17 * 60 && nyMins < 18 * 60;
  const fxRolloverWindow = nyMins >= 16 * 60 + 55 && nyMins <= 17 * 60 + 15;
  const nyseRthActive = nyMins >= 9 * 60 + 30 && nyMins < 16 * 60;

  return {
    nyTime: formatMinutesWrap(nyMins).hhmm,
    nyZoneLabel: regime === 'est-winter' ? 'EST (UTC-5)' : 'EDT (UTC-4)',
    utcTime: formatWithShift(utcMins),
    londonTime: formatWithShift(londonMins),
    londonZoneLabel: londonOffset === 1 ? 'BST (UTC+1)' : 'GMT (UTC+0)',
    tokyoTime: formatWithShift(tokyoMins),
    pakistanTime: formatWithShift(pakistanMins),
    nyToLondonDiffHours: londonOffset - nyOffset,
    nyToPakistanDiffHours: pakistanOffset - nyOffset,
    activeCenters,
    studyWindow,
    overlapStatus,
    cmeMaintenanceBreak,
    fxRolloverWindow,
    nyseRthActive,
  };
}
