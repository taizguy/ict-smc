export type DstMode = 'edt' | 'est';
export type AssetClass = 'forex' | 'indices';

export interface KillZoneClassification {
  nyTimeLabel: string;
  utcTimeLabel: string;
  londonTimeLabel: string;
  pktTimeLabel: string;
  dstLabel: string;
  activeKillZone: string;
  killZoneBadge: 'prime' | 'caution' | 'quiet';
  activeSilverBullet: string;
  macroNote: string;
  spreadAndVolumeNote: string;
  contextNote: string;
}

function pad2(n: number): string {
  return String(Math.floor(n)).padStart(2, '0');
}

function formatWrappedClock(totalMinutes: number, offsetHours: number): string {
  const shifted = totalMinutes + offsetHours * 60;
  const dayDelta = Math.floor(shifted / 1440);
  const mod = ((shifted % 1440) + 1440) % 1440;
  const h = Math.floor(mod / 60);
  const m = mod % 60;
  const base = `${pad2(h)}:${pad2(m)}`;
  if (dayDelta > 0) return `${base} (+1d)`;
  if (dayDelta < 0) return `${base} (-1d)`;
  return base;
}

/**
 * Classifies an America/New_York clock reading into active ICT Kill Zones,
 * Silver Bullet 1-hour windows, nearby 20-minute macro intervals, and world clocks
 * (UTC, London local approximation, and Pakistan PKT UTC+5).
 */
export function classifyKillZoneTime(
  nyHourInput: number,
  nyMinuteInput: number,
  dstMode: DstMode,
  assetClass: AssetClass,
): KillZoneClassification {
  const nyHour = Math.max(0, Math.min(23, Math.floor(Number.isFinite(nyHourInput) ? nyHourInput : 0)));
  const nyMinute = Math.max(0, Math.min(59, Math.floor(Number.isFinite(nyMinuteInput) ? nyMinuteInput : 0)));
  const mins = nyHour * 60 + nyMinute;

  // America/New_York offset: EDT = UTC-4, EST = UTC-5.
  // London (standard GMT = UTC+0, BST = UTC+1; note UK/US DST transition dates differ by 1-3 weeks).
  // Pakistan PKT = UTC+5 year-round (no DST).
  const nyUtcOffset = dstMode === 'edt' ? -4 : -5;
  const londonUtcOffset = dstMode === 'edt' ? 1 : 0;
  const pktUtcOffset = 5;

  const nyToUtc = -nyUtcOffset; // +4 in EDT, +5 in EST
  const nyToLondon = londonUtcOffset - nyUtcOffset; // +5 when aligned
  const nyToPkt = pktUtcOffset - nyUtcOffset; // +9 in EDT, +10 in EST

  const nyTimeLabel = `${pad2(nyHour)}:${pad2(nyMinute)} ET`;
  const utcTimeLabel = `${formatWrappedClock(mins, nyToUtc)} UTC`;
  const londonTimeLabel = `${formatWrappedClock(mins, nyToLondon)} ${dstMode === 'edt' ? 'BST' : 'GMT'}`;
  const pktTimeLabel = `${formatWrappedClock(mins, nyToPkt)} PKT`;
  const dstLabel = dstMode === 'edt' ? 'EDT (UTC-4, Summer)' : 'EST (UTC-5, Winter)';

  // Active Kill Zone classification
  let activeKillZone = 'Outside Primary Kill Zones (Transition / Dead Zone)';
  let killZoneBadge: 'prime' | 'caution' | 'quiet' = 'quiet';

  if (mins >= 20 * 60) {
    activeKillZone = 'Asia Kill Zone (20:00–00:00 ET)';
    killZoneBadge = assetClass === 'forex' ? 'caution' : 'quiet';
  } else if (mins >= 2 * 60 && mins < 5 * 60) {
    activeKillZone = 'London Open Kill Zone (02:00–05:00 ET)';
    killZoneBadge = assetClass === 'forex' ? 'prime' : 'caution';
  } else if (assetClass === 'forex' && mins >= 7 * 60 && mins < 10 * 60) {
    activeKillZone = 'New York AM Kill Zone — Forex (07:00–10:00 ET)';
    killZoneBadge = 'prime';
  } else if (assetClass === 'indices' && mins >= 8 * 60 + 30 && mins < 11 * 60) {
    activeKillZone = 'New York AM Kill Zone — Indices (08:30–11:00 ET)';
    killZoneBadge = 'prime';
  } else if (mins >= 10 * 60 && mins < 12 * 60) {
    activeKillZone = 'London Close Kill Zone (10:00–12:00 ET)';
    killZoneBadge = 'prime';
  } else if (mins >= 12 * 60 && mins < 13 * 60 + 30) {
    activeKillZone = 'NY Lunch Lull (12:00–13:30 ET — Low-Trend Chop Risk)';
    killZoneBadge = 'quiet';
  } else if (mins >= 13 * 60 + 30 && mins < 16 * 60) {
    activeKillZone = 'New York PM Continuation Context (13:30–16:00 ET)';
    killZoneBadge = assetClass === 'indices' ? 'prime' : 'caution';
  } else if (mins >= 17 * 60 && mins < 18 * 60) {
    activeKillZone = 'FX Rollover / Futures Maintenance (17:00–18:00 ET)';
    killZoneBadge = 'quiet';
  }

  // Note London Close overlap with late NY AM Indices (10:00–11:00)
  if (assetClass === 'indices' && mins >= 10 * 60 && mins < 11 * 60) {
    activeKillZone = 'NY AM Indices + London Close Overlap (10:00–11:00 ET)';
    killZoneBadge = 'prime';
  }

  // Silver Bullet 1-hour precision windows
  let activeSilverBullet = 'None — Outside 1-Hour Silver Bullet Windows';
  if (mins >= 3 * 60 && mins < 4 * 60) {
    activeSilverBullet = 'London Open Silver Bullet (03:00–04:00 ET)';
  } else if (mins >= 10 * 60 && mins < 11 * 60) {
    activeSilverBullet = 'New York AM Silver Bullet (10:00–11:00 ET)';
  } else if (mins >= 14 * 60 && mins < 15 * 60) {
    activeSilverBullet = 'New York PM Silver Bullet (14:00–15:00 ET)';
  }

  // Nearest 20-minute Macro reference (:50 to :10 around key hours, plus 09:50–10:10 / 10:50–11:10 / 13:50–14:10)
  const macroWindows: Array<{ start: number; end: number; label: string }> = [
    { start: 2 * 60 + 50, end: 3 * 60 + 10, label: '02:50–03:10 ET (London Top-of-Hour Macro)' },
    { start: 7 * 60 + 50, end: 8 * 60 + 10, label: '07:50–08:10 ET (Pre-08:30 NY Macro)' },
    { start: 8 * 60 + 50, end: 9 * 60 + 10, label: '08:50–09:10 ET (Pre-Cash Open Macro)' },
    { start: 9 * 60 + 50, end: 10 * 60 + 10, label: '09:50–10:10 ET (Post-Bell / SB Open Macro)' },
    { start: 10 * 60 + 50, end: 11 * 60 + 10, label: '10:50–11:10 ET (London Close Transition Macro)' },
    { start: 13 * 60 + 50, end: 14 * 60 + 10, label: '13:50–14:10 ET (NY PM Silver Bullet Macro)' },
  ];

  const activeMacro = macroWindows.find((mw) => mins >= mw.start && mins <= mw.end);
  const macroNote = activeMacro
    ? `Inside Macro Reference: ${activeMacro.label}`
    : 'Outside standard :50–:10 Macro reference windows';

  // Spread & Volatility Note
  let spreadAndVolumeNote = 'Moderate off-peak participation; verify spread width before marking LTF gaps.';
  if (mins >= 17 * 60 && mins < 18 * 60) {
    spreadAndVolumeNote = 'Rollover / maintenance window: FX spreads often widen sharply and futures pause.';
  } else if (mins >= 12 * 60 && mins < 13 * 60 + 30) {
    spreadAndVolumeNote = 'Midday NY lunch lull: directional volume often fades into overlapping range chop.';
  } else if (mins >= 20 * 60) {
    spreadAndVolumeNote = 'Asian session range formation: tighter FX ranges on EUR/GBP; active on JPY/AUD.';
  } else if (mins >= 2 * 60 && mins < 5 * 60) {
    spreadAndVolumeNote =
      assetClass === 'forex'
        ? 'Peak European FX participation: tight spreads and frequent sweeps of the Asian range.'
        : 'Overnight futures session: NQ/ES volume stays lighter than the 09:30 ET cash open.';
  } else if (mins >= 7 * 60 && mins < 11 * 60) {
    spreadAndVolumeNote =
      assetClass === 'indices' && mins < 8 * 60 + 30
        ? 'Pre-08:30 NY macro prep: wait for 08:30 data and 09:30 NYSE cash bell for full index volume.'
        : 'Peak transatlantic / U.S. morning participation: elevated volatility around 08:30 news and 09:30 bell.';
  } else if (mins >= 11 * 60 && mins < 12 * 60) {
    spreadAndVolumeNote = 'Late London Close window: European desk profit-taking and intraday rebalancing.';
  } else if (mins >= 13 * 60 + 30 && mins < 16 * 60) {
    spreadAndVolumeNote =
      assetClass === 'indices'
        ? 'Active U.S. afternoon session leading into the 16:00 ET cash equity close.'
        : 'Post-London FX afternoon: thinner currency liquidity than London/NY morning overlap.';
  }

  // Educational Context Note (claims-safe, probabilistic framing)
  let contextNote =
    'A clock window is an observation filter only—require a clear liquidity sweep, structural shift (MSS), and valid PD array before taking risk.';
  if (killZoneBadge === 'quiet') {
    contextNote =
      'Low-priority observation hour for this asset class. Stand aside or mark higher-timeframe levels instead of forcing LTF setups.';
  } else if (activeSilverBullet !== 'None — Outside 1-Hour Silver Bullet Windows') {
    contextNote =
      'Both Kill Zone and 1-Hour Silver Bullet filters are active: observe whether a liquidity sweep produces displacement and a clean FVG retest, knowing setups can still fail.';
  }

  return {
    nyTimeLabel,
    utcTimeLabel,
    londonTimeLabel,
    pktTimeLabel,
    dstLabel,
    activeKillZone,
    killZoneBadge,
    activeSilverBullet,
    macroNote,
    spreadAndVolumeNote,
    contextNote,
  };
}
