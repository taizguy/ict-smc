import type { JournalKillzone, JournalTrade } from './types';

export type CsvImportFormat = 'tradovate' | 'tradingview' | 'generic';

export interface CsvImportPreview {
  format: CsvImportFormat;
  trades: JournalTrade[];
  skippedRows: number;
  warnings: string[];
}

function parseCsvRows(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\r') {
      if (clean[i + 1] === '\n') i += 1;
      row.push(cell.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  row.push(cell.trim());
  if (row.some((c) => c !== '')) rows.push(row);
  return rows;
}

function normalizeHeader(h: string): string {
  return h.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function detectFormat(headers: string[]): CsvImportFormat {
  const set = new Set(headers);
  if ((set.has('boughttimestamp') || set.has('soldtimestamp')) && (set.has('buyprice') || set.has('sellprice'))) {
    return 'tradovate';
  }
  if (set.has('trade') && (set.has('datetime') || set.has('dateandtime')) && (set.has('profit') || set.has('profitusd') || set.has('pnl'))) {
    return 'tradingview';
  }
  return 'generic';
}

function parseNumber(raw: string | undefined): number | undefined {
  if (!raw) return undefined;
  const cleaned = raw.replace(/[$,\s]/g, '').replace(/^\((.*)\)$/, '-$1');
  if (!cleaned) return undefined;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : undefined;
}

function parseDateAndTime(raw: string | undefined): { date: string; time: string } {
  const fallbackDate = new Date().toLocaleDateString('en-CA');
  if (!raw) return { date: fallbackDate, time: '09:30' };

  const isoMatch = raw.match(/(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s]+(\d{1,2}):(\d{2}))?/);
  if (isoMatch) {
    const [, y, m, d, hh = '09', mm = '30'] = isoMatch;
    return {
      date: `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`,
      time: `${hh.padStart(2, '0')}:${mm}`,
    };
  }

  const usMatch = raw.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/);
  if (usMatch) {
    const [, m, d, y, hh = '09', mm = '30'] = usMatch;
    return {
      date: `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`,
      time: `${hh.padStart(2, '0')}:${mm}`,
    };
  }

  return { date: fallbackDate, time: '09:30' };
}

function hashSignature(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function normalizeDirection(raw: string | undefined, fallbackBoughtBeforeSold?: boolean): 'LONG' | 'SHORT' {
  const v = (raw || '').toLowerCase();
  if (v.includes('short') || v === 'sell' || v === 's') return 'SHORT';
  if (v.includes('long') || v === 'buy' || v === 'b') return 'LONG';
  return fallbackBoughtBeforeSold === false ? 'SHORT' : 'LONG';
}

const VALID_KZ = new Set<JournalKillzone>([
  'Asia',
  'London',
  'NY AM',
  'NY Silver Bullet AM',
  'NY Lunch',
  'NY PM',
  'NY Silver Bullet PM',
  'Outside KZ',
]);

export function parseJournalCsv(rawText: string): CsvImportPreview {
  const rows = parseCsvRows(rawText);
  if (rows.length < 2) {
    return { format: 'generic', trades: [], skippedRows: 0, warnings: ['CSV must include a header row and at least one trade row.'] };
  }

  const normHeaders = rows[0].map(normalizeHeader);
  const format = detectFormat(normHeaders);
  const colIndex = (candidates: string[]): number => {
    for (const c of candidates) {
      const idx = normHeaders.indexOf(c);
      if (idx >= 0) return idx;
    }
    return -1;
  };

  const getCell = (r: string[], candidates: string[]): string | undefined => {
    const idx = colIndex(candidates);
    return idx >= 0 ? r[idx] : undefined;
  };

  const trades: JournalTrade[] = [];
  const seenRefs = new Set<string>();
  let skippedRows = 0;
  const warnings: string[] = [];

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const asset =
      getCell(r, ['symbol', 'contract', 'asset', 'instrument', 'ticker', 'pair'])?.trim() ||
      (format === 'tradingview' ? 'NQ' : '');
    if (!asset) {
      skippedRows += 1;
      continue;
    }

    const boughtTs = getCell(r, ['boughttimestamp', 'entrytime', 'opentime']);
    const soldTs = getCell(r, ['soldtimestamp', 'exittime', 'closetime']);
    const boughtMs = boughtTs ? Date.parse(boughtTs) : NaN;
    const soldMs = soldTs ? Date.parse(soldTs) : NaN;
    const boughtFirst = Number.isFinite(boughtMs) && Number.isFinite(soldMs) ? boughtMs <= soldMs : true;

    const direction = normalizeDirection(getCell(r, ['direction', 'side', 'type']), boughtFirst);
    const rawDate = getCell(r, ['date', 'datetime', 'dateandtime']) || boughtTs || soldTs;
    const { date, time: parsedTime } = parseDateAndTime(rawDate);
    const explicitTime = getCell(r, ['time']);
    const timeStr = explicitTime && /^\d{2}:\d{2}/.test(explicitTime) ? explicitTime : parsedTime;

    const pnl = parseNumber(getCell(r, ['pnl', 'netpnl', 'profit', 'profitusd', 'netprofit']));
    const explicitR = parseNumber(getCell(r, ['r', 'rrealized', 'rmultiple']));
    let rRealized = explicitR;
    if (rRealized === undefined) {
      if (pnl !== undefined) {
        rRealized = pnl > 0 ? 1 : pnl < 0 ? -1 : 0;
      } else {
        skippedRows += 1;
        continue;
      }
    }

    const result: 'WIN' | 'LOSS' | 'BE' = rRealized > 0 ? 'WIN' : rRealized < 0 ? 'LOSS' : 'BE';
    const timeframe = getCell(r, ['timeframe', 'tf']) || '5m';
    const playbook = getCell(r, ['playbook', 'model', 'modelused', 'setup']) || '2022 Model';
    const rawKz = getCell(r, ['killzone', 'session']);
    const killzone = rawKz && VALID_KZ.has(rawKz as JournalKillzone) ? (rawKz as JournalKillzone) : undefined;
    const notes = getCell(r, ['notes', 'psychologynotes', 'comment']) || `Imported via ${format.toUpperCase()} CSV.`;
    const entryPrice = parseNumber(getCell(r, ['entryprice', 'buyprice', 'price']));

    const sig = hashSignature(`${format}|${asset}|${date}|${timeStr}|${direction}|${rRealized}|${pnl ?? ''}|${i}`);
    const sourceRefId = `csv:${sig}`;
    if (seenRefs.has(sourceRefId)) {
      skippedRows += 1;
      continue;
    }
    seenRefs.add(sourceRefId);

    trades.push({
      id: `csv_${sig}`,
      sourceRefId,
      accountType: 'live',
      source: 'csv_import',
      date,
      time: timeStr,
      asset,
      timeframe,
      direction,
      modelUsed: playbook,
      playbook,
      killzone,
      result,
      rRealized,
      rMultiple: rRealized,
      pnl,
      entryPrice,
      checklistScore: 0,
      checklistPassed: [],
      htfBias: getCell(r, ['htfbias', 'bias']) || '',
      liquiditySwept: getCell(r, ['liquidity', 'liquidityswept']) || '',
      entryArray: getCell(r, ['entryarray', 'entry']) || '',
      psychologyNotes: notes,
    });
  }

  if (trades.length === 0) {
    warnings.push('No valid trade rows found. Ensure symbol and R-multiple or P&L columns exist.');
  }
  return { format, trades, skippedRows, warnings };
}
