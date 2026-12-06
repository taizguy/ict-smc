export interface MacroWindowSpec {
  id: string;
  session: 'London' | 'NY AM' | 'Lunch' | 'NY PM' | 'Close';
  name: string;
  startMin: number;
  endMin: number;
  focus: string;
}

export const MACRO_WINDOWS: MacroWindowSpec[] = [
  {
    id: 'ldn-1',
    session: 'London',
    name: 'London Macro 1 (02:33–03:00 ET)',
    startMin: 2 * 60 + 33,
    endMin: 3 * 60,
    focus: 'Early London sweep & Judas check',
  },
  {
    id: 'ldn-2',
    session: 'London',
    name: 'London Macro 2 (04:03–04:30 ET)',
    startMin: 4 * 60 + 3,
    endMin: 4 * 60 + 30,
    focus: 'Late London continuation or pre-NY retest',
  },
  {
    id: 'ny-pre',
    session: 'NY AM',
    name: 'NY Premarket Macro (08:50–09:10 ET)',
    startMin: 8 * 60 + 50,
    endMin: 9 * 60 + 10,
    focus: 'Post-08:30 news digestion into 09:00 hour',
  },
  {
    id: 'ny-am-1',
    session: 'NY AM',
    name: 'NY AM Macro 1 (09:50–10:10 ET)',
    startMin: 9 * 60 + 50,
    endMin: 10 * 60 + 10,
    focus: '10:00 AM macro data & equity open rotation',
  },
  {
    id: 'ny-am-2',
    session: 'NY AM',
    name: 'NY AM Macro 2 (10:50–11:10 ET)',
    startMin: 10 * 60 + 50,
    endMin: 11 * 60 + 10,
    focus: 'Late-morning Silver Bullet delivery / extreme test',
  },
  {
    id: 'ny-lunch',
    session: 'Lunch',
    name: 'NY Lunch Macro (11:50–12:10 ET)',
    startMin: 11 * 60 + 50,
    endMin: 12 * 60 + 10,
    focus: 'Midday liquidity sweep or lunch consolidation',
  },
  {
    id: 'ny-pm-1',
    session: 'NY PM',
    name: 'NY PM Macro 1 (13:10–13:40 ET)',
    startMin: 13 * 60 + 10,
    endMin: 13 * 60 + 40,
    focus: 'Afternoon resumption after lunch range',
  },
  {
    id: 'ny-pm-2',
    session: 'NY PM',
    name: 'NY PM Macro 2 (14:50–15:10 ET)',
    startMin: 14 * 60 + 50,
    endMin: 15 * 60 + 10,
    focus: 'Final-hour setup & pre-MOC rotation',
  },
  {
    id: 'ny-close',
    session: 'Close',
    name: 'Closing / MOC Macro (15:15–15:45 ET)',
    startMin: 15 * 60 + 15,
    endMin: 15 * 60 + 45,
    focus: 'Closing imbalance & daily settlement repricing',
  },
];

export interface MacroWindowLookup {
  valid: boolean;
  statusLabel: string;
  activeOrNextWindow: string;
  timingDetail: string;
  focusNote: string;
}

export function lookupMacroWindow(timeStr: string, sessionFilter: 'All' | MacroWindowSpec['session']): MacroWindowLookup {
  const match = /^(\d{1,2}):(\d{2})$/.exec(timeStr.trim());
  if (!match) {
    return {
      valid: false,
      statusLabel: 'Invalid HH:MM format',
      activeOrNextWindow: '—',
      timingDetail: 'Enter 24-hour America/New_York time (e.g. 09:55).',
      focusNote: 'Check format.',
    };
  }

  const hh = Number(match[1]);
  const mm = Number(match[2]);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) {
    return {
      valid: false,
      statusLabel: 'Clock out of range',
      activeOrNextWindow: '—',
      timingDetail: 'Hours must be 00–23 and minutes 00–59.',
      focusNote: 'Check range.',
    };
  }

  const mins = hh * 60 + mm;
  const pool = sessionFilter === 'All' ? MACRO_WINDOWS : MACRO_WINDOWS.filter((w) => w.session === sessionFilter);

  const active = pool.find((w) => mins >= w.startMin && mins <= w.endMin);
  if (active) {
    const rem = active.endMin - mins;
    return {
      valid: true,
      statusLabel: `Inside Active ${active.session} Macro`,
      activeOrNextWindow: active.name,
      timingDetail: `${rem} min remaining until window close`,
      focusNote: active.focus,
    };
  }

  let next = pool.find((w) => w.startMin > mins);
  let waitMins = next ? next.startMin - mins : 0;
  if (!next && pool.length > 0) {
    next = pool[0];
    waitMins = 1440 - mins + next.startMin;
  }

  return {
    valid: true,
    statusLabel: 'Outside Macro Window (Stand-By / Context Prep)',
    activeOrNextWindow: next ? next.name : '—',
    timingDetail: next ? `Opens in ${waitMins} min` : '—',
    focusNote: next ? next.focus : 'Mark HTF bias and nearest BSL/SSL first.',
  };
}
