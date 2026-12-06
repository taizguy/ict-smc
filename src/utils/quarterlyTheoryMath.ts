export interface QuarterlyClockStatus {
  valid: boolean;
  etTimeLabel: string;
  sessionQuarter: string;
  sessionTrueOpenNote: string;
  ninetyMinQuarter: string;
  microQuarter: string;
  guidance: string;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function fmtMin(totalMin: number): string {
  const m = ((totalMin % 1440) + 1440) % 1440;
  return `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`;
}

export function analyzeQuarterlyClock(timeStr: string, cycleMode: 'AMDX' | 'XAMD'): QuarterlyClockStatus {
  const match = /^(\d{1,2}):(\d{2})$/.exec(timeStr.trim());
  if (!match) {
    return {
      valid: false,
      etTimeLabel: '—',
      sessionQuarter: 'Invalid HH:MM format',
      sessionTrueOpenNote: '—',
      ninetyMinQuarter: '—',
      microQuarter: '—',
      guidance: 'Enter a valid 24-hour America/New_York time such as 09:30.',
    };
  }

  const hh = Number(match[1]);
  const mm = Number(match[2]);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) {
    return {
      valid: false,
      etTimeLabel: '—',
      sessionQuarter: 'Out-of-range clock',
      sessionTrueOpenNote: '—',
      ninetyMinQuarter: '—',
      microQuarter: '—',
      guidance: 'Hours must be 00–23 and minutes 00–59.',
    };
  }

  const mins = hh * 60 + mm;
  // Trading day cycles start at 18:00 ET (1080 min)
  const shifted = (mins - 1080 + 1440) % 1440; // 0 .. 1439 across 4 x 360-min blocks
  const sessionIdx = Math.floor(shifted / 360); // 0: Asia, 1: London, 2: NY AM, 3: NY PM
  const sessionNames = [
    'Q1 — Asian Session (18:00–00:00 ET)',
    'Q2 — London Session (00:00–06:00 ET)',
    'Q3 — New York AM (06:00–12:00 ET)',
    'Q4 — New York PM (12:00–18:00 ET)',
  ];
  const sessionTrueOpenNote =
    sessionIdx === 0
      ? 'Pre-Daily True Open (awaiting 00:00 ET Q2 Open)'
      : '00:00 ET Daily True Open active for current 24h cycle';

  const insideSession = shifted % 360;
  const block90Idx = Math.floor(insideSession / 90);
  const blockStart = (1080 + sessionIdx * 360 + block90Idx * 90) % 1440;
  const blockEnd = (blockStart + 90) % 1440;
  const trueOpen90 = (1080 + sessionIdx * 360 + 90) % 1440;

  const inside90 = insideSession % 90;
  const microIdx = Math.floor(inside90 / 22.5);
  const microLabels = ['Q1 (0–22.5m)', 'Q2 (22.5–45m)', 'Q3 (45–67.5m)', 'Q4 (67.5–90m)'];

  const rolesAmdx = ['Accumulation (A)', 'Manipulation (M)', 'Distribution (D)', 'Continuation / Reversal (X)'];
  const rolesXamd = ['Early Turn / Spillover (X)', 'Accumulation (A)', 'Manipulation (M)', 'Distribution (D)'];
  const roleList = cycleMode === 'AMDX' ? rolesAmdx : rolesXamd;

  return {
    valid: true,
    etTimeLabel: `${pad2(hh)}:${pad2(mm)} America/New_York`,
    sessionQuarter: `${sessionNames[sessionIdx]} — ${roleList[sessionIdx]}`,
    sessionTrueOpenNote: `${sessionTrueOpenNote} | 90-Min True Open: ${fmtMin(trueOpen90)} ET`,
    ninetyMinQuarter: `Q${block90Idx + 1} (${fmtMin(blockStart)}–${fmtMin(blockEnd)} ET) — ${roleList[block90Idx]}`,
    microQuarter: `${microLabels[microIdx]} — ${roleList[microIdx]}`,
    guidance:
      'Use quarterly roles to time liquidity sweeps and displacement checks—never initiate blind entries solely because a clock quarter changed.',
  };
}
