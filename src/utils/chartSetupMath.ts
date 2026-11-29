export interface KillzoneConversion {
  name: string;
  nyRange: string;
  localRange: string;
}

function formatHour(h: number): string {
  const norm = ((h % 24) + 24) % 24;
  return `${String(norm).padStart(2, '0')}:00`;
}

function formatHalfHour(h: number): string {
  const whole = Math.floor(h);
  const mins = Math.round((h - whole) * 60);
  const norm = ((whole % 24) + 24) % 24;
  return `${String(norm).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export function convertKillzonesToLocal(localUtcOffset: number, isEdt: boolean): KillzoneConversion[] {
  const nyOffset = isEdt ? -4 : -5;
  const diff = localUtcOffset - nyOffset;
  const zones = [
    { name: 'Asian Killzone', start: 20, end: 24 },
    { name: 'London Killzone', start: 2, end: 5 },
    { name: 'NY AM Killzone', start: 7, end: 10 },
    { name: 'London Close', start: 10, end: 12 },
    { name: 'NY PM Session', start: 13.5, end: 16 },
  ];
  return zones.map((z) => ({
    name: z.name,
    nyRange: `${Number.isInteger(z.start) ? formatHour(z.start) : formatHalfHour(z.start)} – ${formatHour(z.end)}`,
    localRange: `${Number.isInteger(z.start + diff) ? formatHour(z.start + diff) : formatHalfHour(z.start + diff)} – ${Number.isInteger(z.end + diff) ? formatHour(z.end + diff) : formatHalfHour(z.end + diff)}`,
  }));
}
