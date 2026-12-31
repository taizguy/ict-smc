import type { JournalTrade } from './types';

export interface JournalMetrics {
  totalTrades: number;
  wins: number;
  losses: number;
  breakevens: number;
  winRate: number;
  netR: number;
  netUsd: number;
  hasUsd: boolean;
  avgWinR: number;
  avgLossR: number;
  avgWinUsd: number;
  avgLossUsd: number;
  expectancyR: number;
  profitFactor: number | null;
  maxDrawdownR: number;
  maxDrawdownUsd: number;
  stopWideningCount: number;
  avgChecklist: number;
  onPlanPct: number;
  offPlanCostR: number;
  offPlanCostUsd: number;
}

export interface EquityPoint {
  index: number;
  id: string;
  date: string;
  asset: string;
  playbook: string;
  deltaR: number;
  deltaUsd: number;
  cumR: number;
  cumUsd: number;
  ddR: number;
  ddUsd: number;
}

export interface PropEvalMetrics {
  startBalance: number;
  targetProfit: number;
  mllOffset: number;
  dailyLossLimit: number;
  balance: number;
  peakBalance: number;
  mllFloor: number;
  mllCushion: number;
  targetProgressPct: number;
  todayPnlUsd: number;
  dailyLossRemaining: number;
  tradeCount: number;
}

export interface CalendarDayCell {
  dateIso: string;
  dayNum: number;
  inMonth: boolean;
  trades: JournalTrade[];
  netR: number;
  netUsd: number;
  count: number;
  intensity: number;
}

export interface CalendarWeekRow {
  label: string;
  days: CalendarDayCell[];
  netR: number;
  netUsd: number;
  count: number;
}

export function sortTradesChronological(trades: JournalTrade[]): JournalTrade[] {
  return [...trades].sort((a, b) => {
    const da = `${a.date} ${a.time || '00:00'}`;
    const db = `${b.date} ${b.time || '00:00'}`;
    return da.localeCompare(db);
  });
}

export function computeEquitySeries(trades: JournalTrade[]): EquityPoint[] {
  const ordered = sortTradesChronological(trades);
  let cumR = 0;
  let cumUsd = 0;
  let peakR = 0;
  let peakUsd = 0;

  return ordered.map((t, idx) => {
    const deltaR = t.rRealized;
    const deltaUsd = t.pnl ?? 0;
    cumR += deltaR;
    cumUsd += deltaUsd;
    if (cumR > peakR) peakR = cumR;
    if (cumUsd > peakUsd) peakUsd = cumUsd;
    return {
      index: idx + 1,
      id: t.id,
      date: t.date,
      asset: t.asset,
      playbook: t.playbook || t.modelUsed || 'Manual',
      deltaR,
      deltaUsd,
      cumR: Math.round(cumR * 100) / 100,
      cumUsd: Math.round(cumUsd * 100) / 100,
      ddR: Math.round((cumR - peakR) * 100) / 100,
      ddUsd: Math.round((cumUsd - peakUsd) * 100) / 100,
    };
  });
}

export function computeJournalMetrics(trades: JournalTrade[]): JournalMetrics {
  const totalTrades = trades.length;
  if (totalTrades === 0) {
    return {
      totalTrades: 0,
      wins: 0,
      losses: 0,
      breakevens: 0,
      winRate: 0,
      netR: 0,
      netUsd: 0,
      hasUsd: false,
      avgWinR: 0,
      avgLossR: 0,
      avgWinUsd: 0,
      avgLossUsd: 0,
      expectancyR: 0,
      profitFactor: null,
      maxDrawdownR: 0,
      maxDrawdownUsd: 0,
      stopWideningCount: 0,
      avgChecklist: 0,
      onPlanPct: 0,
      offPlanCostR: 0,
      offPlanCostUsd: 0,
    };
  }

  const winTrades = trades.filter((t) => t.result === 'WIN');
  const lossTrades = trades.filter((t) => t.result === 'LOSS');
  const beTrades = trades.filter((t) => t.result === 'BE');

  const netR = trades.reduce((acc, t) => acc + t.rRealized, 0);
  const hasUsd = trades.some((t) => t.pnl !== undefined);
  const netUsd = trades.reduce((acc, t) => acc + (t.pnl ?? 0), 0);

  const sumWinR = winTrades.reduce((acc, t) => acc + t.rRealized, 0);
  const sumLossAbsR = lossTrades.reduce((acc, t) => acc + Math.abs(t.rRealized), 0);
  const sumWinUsd = winTrades.reduce((acc, t) => acc + (t.pnl ?? 0), 0);
  const sumLossAbsUsd = lossTrades.reduce((acc, t) => acc + Math.abs(t.pnl ?? 0), 0);
  const sumWinPnl = trades.reduce((acc, t) => acc + ((t.pnl ?? 0) > 0 ? (t.pnl ?? 0) : 0), 0);
  const sumLossAbsPnl = Math.abs(
    trades.reduce((acc, t) => acc + ((t.pnl ?? 0) < 0 ? (t.pnl ?? 0) : 0), 0),
  );

  const series = computeEquitySeries(trades);
  const maxDrawdownR = series.reduce((min, p) => Math.min(min, p.ddR), 0);
  const maxDrawdownUsd = series.reduce((min, p) => Math.min(min, p.ddUsd), 0);

  const stopWideningCount = trades.filter((t) => t.rRealized < -1.0 || t.mistakeTag === 'Moved SL').length;
  const avgChecklist = trades.reduce((acc, t) => acc + t.checklistScore, 0) / totalTrades;
  const onPlanTrades = trades.filter(
    (t) => t.checklistScore >= 5 && (!t.mistakeTag || t.mistakeTag === 'None'),
  );
  const offPlanTrades = trades.filter(
    (t) => t.checklistScore < 5 || (t.mistakeTag && t.mistakeTag !== 'None'),
  );

  return {
    totalTrades,
    wins: winTrades.length,
    losses: lossTrades.length,
    breakevens: beTrades.length,
    winRate: (winTrades.length / totalTrades) * 100,
    netR,
    netUsd,
    hasUsd,
    avgWinR: winTrades.length ? sumWinR / winTrades.length : 0,
    avgLossR: lossTrades.length ? -(sumLossAbsR / lossTrades.length) : 0,
    avgWinUsd: winTrades.length ? sumWinUsd / winTrades.length : 0,
    avgLossUsd: lossTrades.length ? -(sumLossAbsUsd / lossTrades.length) : 0,
    expectancyR: netR / totalTrades,
    profitFactor: hasUsd
      ? sumLossAbsPnl > 0
        ? sumWinPnl / sumLossAbsPnl
        : sumWinPnl > 0
          ? Infinity
          : null
      : sumLossAbsR > 0
        ? sumWinR / sumLossAbsR
        : winTrades.length > 0
          ? Infinity
          : null,
    maxDrawdownR,
    maxDrawdownUsd,
    stopWideningCount,
    avgChecklist,
    onPlanPct: (onPlanTrades.length / totalTrades) * 100,
    offPlanCostR: offPlanTrades.reduce((acc, t) => acc + t.rRealized, 0),
    offPlanCostUsd: offPlanTrades.reduce((acc, t) => acc + (t.pnl ?? 0), 0),
  };
}

export function computePropEvalMetrics(trades: JournalTrade[]): PropEvalMetrics {
  const startBalance = 50000;
  const targetProfit = 3000;
  const mllOffset = 2000;
  const dailyLossLimit = 1000;
  const ordered = sortTradesChronological(trades);

  let balance = startBalance;
  let peakBalance = startBalance;
  for (const t of ordered) {
    balance += t.pnl ?? t.rRealized * 250;
    if (balance > peakBalance) peakBalance = balance;
  }

  const mllFloor = Math.min(startBalance, Math.max(startBalance - mllOffset, peakBalance - mllOffset));
  const mllCushion = Math.max(0, balance - mllFloor);
  const netProfit = balance - startBalance;
  const targetProgressPct = Math.max(0, Math.min(100, (netProfit / targetProfit) * 100));

  const todayIso = new Date().toLocaleDateString('en-CA');
  const todayPnlUsd = ordered
    .filter((t) => t.date === todayIso)
    .reduce((acc, t) => acc + (t.pnl ?? t.rRealized * 250), 0);
  const dailyLossRemaining = Math.max(0, dailyLossLimit + Math.min(0, todayPnlUsd));

  return {
    startBalance,
    targetProfit,
    mllOffset,
    dailyLossLimit,
    balance,
    peakBalance,
    mllFloor,
    mllCushion,
    targetProgressPct,
    todayPnlUsd,
    dailyLossRemaining,
    tradeCount: trades.length,
  };
}

export function computeMonthlyCalendar(
  trades: JournalTrade[],
  year: number,
  monthIndex: number,
): CalendarWeekRow[] {
  const byDate = new Map<string, JournalTrade[]>();
  for (const t of trades) {
    const list = byDate.get(t.date) ?? [];
    list.push(t);
    byDate.set(t.date, list);
  }

  const firstOfMonth = new Date(Date.UTC(year, monthIndex, 1));
  const mondayOffset = (firstOfMonth.getUTCDay() + 6) % 7; // Mon=0..Sun=6
  const startCursor = new Date(Date.UTC(year, monthIndex, 1 - mondayOffset));

  const weeks: CalendarWeekRow[] = [];
  for (let w = 0; w < 6; w++) {
    const days: CalendarDayCell[] = [];
    let weekR = 0;
    let weekUsd = 0;
    let weekCount = 0;
    let hasMonthDay = false;

    for (let d = 0; d < 7; d++) {
      const cellDate = new Date(startCursor.getTime() + (w * 7 + d) * 86400000);
      const y = cellDate.getUTCFullYear();
      const m = cellDate.getUTCMonth();
      const dayNum = cellDate.getUTCDate();
      const dateIso = `${y}-${String(m + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      const inMonth = y === year && m === monthIndex;
      if (inMonth) hasMonthDay = true;

      const dayTrades = byDate.get(dateIso) ?? [];
      const netR = dayTrades.reduce((acc, t) => acc + t.rRealized, 0);
      const netUsd = dayTrades.reduce((acc, t) => acc + (t.pnl ?? 0), 0);
      const count = dayTrades.length;

      if (inMonth) {
        weekR += netR;
        weekUsd += netUsd;
        weekCount += count;
      }

      days.push({
        dateIso,
        dayNum,
        inMonth,
        trades: dayTrades,
        netR: Math.round(netR * 100) / 100,
        netUsd: Math.round(netUsd * 100) / 100,
        count,
        intensity: count > 0 ? Math.min(1, Math.abs(netR) / 4) : 0,
      });
    }

    if (!hasMonthDay && w >= 4) break;
    weeks.push({
      label: `W${w + 1}`,
      days,
      netR: Math.round(weekR * 100) / 100,
      netUsd: Math.round(weekUsd * 100) / 100,
      count: weekCount,
    });
  }

  return weeks;
}

export function formatSignedR(r: number): string {
  const rounded = Math.round(r * 100) / 100;
  return `${rounded > 0 ? '+' : ''}${rounded.toFixed(2)}R`;
}

export function formatSignedUsd(usd: number): string {
  const rounded = Math.round(usd * 100) / 100;
  const absFormatted = Math.abs(rounded).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${rounded > 0 ? '+' : rounded < 0 ? '-' : ''}$${absFormatted}`;
}

export type NyKillzoneId =
  | 'Asia'
  | 'London'
  | 'NY AM'
  | 'NY Silver Bullet AM'
  | 'NY Lunch'
  | 'NY PM'
  | 'NY Silver Bullet PM';

export interface KillzoneSessionRow {
  id: NyKillzoneId;
  label: string;
  count: number;
  winRate: number;
  expectancyR: number;
  totalR: number;
  netUsd: number;
}

export const NY_KILLZONE_SPECS: readonly { id: NyKillzoneId; label: string }[] = [
  { id: 'Asia', label: 'Asia Range (20:00–00:00 ET)' },
  { id: 'London', label: 'London (02:00–05:00 ET)' },
  { id: 'NY AM', label: 'NY AM Indices (08:30–11:00 ET)' },
  { id: 'NY Silver Bullet AM', label: 'NY Silver Bullet AM (10:00–11:00 ET)' },
  { id: 'NY Lunch', label: 'NY Lunch (12:00–13:30 ET)' },
  { id: 'NY PM', label: 'NY PM (13:30–16:00 ET)' },
  { id: 'NY Silver Bullet PM', label: 'NY Silver Bullet PM (14:00–15:00 ET)' },
];

function formatEtMinutes(dt: Date): number | null {
  if (Number.isNaN(dt.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(dt);
  const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 'NaN') % 24;
  const m = Number(parts.find((p) => p.type === 'minute')?.value ?? 'NaN');
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return h * 60 + m;
}

function classifyMinutesEt(minEt: number): NyKillzoneId | null {
  if (minEt >= 20 * 60) return 'Asia';
  if (minEt >= 2 * 60 && minEt < 5 * 60) return 'London';
  if (minEt >= 10 * 60 && minEt < 11 * 60) return 'NY Silver Bullet AM';
  if (minEt >= 8 * 60 + 30 && minEt < 11 * 60) return 'NY AM';
  if (minEt >= 12 * 60 && minEt < 13 * 60 + 30) return 'NY Lunch';
  if (minEt >= 14 * 60 && minEt < 15 * 60) return 'NY Silver Bullet PM';
  if (minEt >= 13 * 60 + 30 && minEt < 16 * 60) return 'NY PM';
  return null;
}

export function classifyTradeNyKillzone(trade: JournalTrade): NyKillzoneId | null {
  if (trade.killzone && trade.killzone !== 'Outside KZ') {
    return trade.killzone;
  }
  const timeMatch = trade.time?.match(/^(\d{2}):(\d{2})(?::(\d{2}))?(?:\s+(.*))?$/);
  if (timeMatch) {
    const [, hh, mm, ss = '00', tz = ''] = timeMatch;
    if (tz.includes('New_York') || tz.includes('ET')) {
      return classifyMinutesEt(Number(hh) * 60 + Number(mm));
    }
    if (tz.toUpperCase() === 'UTC' || tz.toUpperCase() === 'GMT') {
      const dt = new Date(`${trade.date}T${hh}:${mm}:${ss}Z`);
      const minEt = formatEtMinutes(dt);
      if (minEt !== null) return classifyMinutesEt(minEt);
    }
    const localDt = new Date(`${trade.date}T${hh}:${mm}:${ss}`);
    const minEt = formatEtMinutes(localDt);
    if (minEt !== null) return classifyMinutesEt(minEt);
  }
  return null;
}

export function computeKillzoneMatrix(trades: JournalTrade[]): KillzoneSessionRow[] {
  const buckets = new Map<NyKillzoneId, JournalTrade[]>();
  for (const spec of NY_KILLZONE_SPECS) buckets.set(spec.id, []);

  for (const t of trades) {
    const kz = classifyTradeNyKillzone(t);
    if (kz && buckets.has(kz)) {
      buckets.get(kz)!.push(t);
    }
  }

  return NY_KILLZONE_SPECS.map((spec) => {
    const list = buckets.get(spec.id)!;
    const count = list.length;
    const wins = list.filter((x) => x.result === 'WIN').length;
    const totalR = list.reduce((a, x) => a + x.rRealized, 0);
    const netUsd = list.reduce((a, x) => a + (x.pnl ?? 0), 0);
    return {
      id: spec.id,
      label: spec.label,
      count,
      winRate: count ? (wins / count) * 100 : 0,
      expectancyR: count ? totalR / count : 0,
      totalR,
      netUsd,
    };
  });
}

export interface MaeMfeStats {
  winnerMaeSamples: number;
  avgWinnerMaeR: number | null;
  avgWinnerMfeR: number | null;
  captureEfficiencyPct: number | null;
  stopWidenedTrades: JournalTrade[];
}

export function computeMaeMfeStats(trades: JournalTrade[]): MaeMfeStats {
  const winners = trades.filter((t) => t.result === 'WIN');
  const maeVals = winners.map((t) => t.maeR).filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  const mfeVals = winners.map((t) => t.mfeR).filter((v): v is number => typeof v === 'number' && Number.isFinite(v));

  const avgWinnerMaeR = maeVals.length ? maeVals.reduce((a, b) => a + b, 0) / maeVals.length : null;
  const avgWinnerMfeR = mfeVals.length ? mfeVals.reduce((a, b) => a + b, 0) / mfeVals.length : null;

  const avgWinR = winners.length ? winners.reduce((a, t) => a + t.rRealized, 0) / winners.length : 0;
  const captureEfficiencyPct =
    avgWinnerMfeR !== null && avgWinnerMfeR > 0 ? (avgWinR / avgWinnerMfeR) * 100 : null;

  return {
    winnerMaeSamples: Math.max(maeVals.length, mfeVals.length),
    avgWinnerMaeR,
    avgWinnerMfeR,
    captureEfficiencyPct,
    stopWidenedTrades: trades.filter((t) => t.rRealized < -1.0),
  };
}

export interface MistakeTaxRow {
  tag: string;
  count: number;
  totalR: number;
  totalUsd: number;
}

export function computeMistakeTax(trades: JournalTrade[]): MistakeTaxRow[] {
  const map = new Map<string, JournalTrade[]>();
  for (const t of trades) {
    if (!t.mistakeTag || t.mistakeTag === 'None') continue;
    const arr = map.get(t.mistakeTag) ?? [];
    arr.push(t);
    map.set(t.mistakeTag, arr);
  }
  return [...map.entries()]
    .map(([tag, list]) => ({
      tag,
      count: list.length,
      totalR: list.reduce((a, x) => a + x.rRealized, 0),
      totalUsd: list.reduce((a, x) => a + (x.pnl ?? 0), 0),
    }))
    .sort((a, b) => a.totalR - b.totalR);
}

export interface PlaybookAttributionRow {
  name: string;
  count: number;
  isProvisional: boolean;
  winRate: number;
  expectancyR: number;
  totalR: number;
  netUsd: number;
}

export function computePlaybookAttribution(trades: JournalTrade[]): PlaybookAttributionRow[] {
  const map = new Map<string, JournalTrade[]>();
  for (const t of trades) {
    const key = t.playbook || t.modelUsed || 'Manual';
    const arr = map.get(key) ?? [];
    arr.push(t);
    map.set(key, arr);
  }
  return [...map.entries()]
    .map(([name, list]) => {
      const count = list.length;
      const wins = list.filter((x) => x.result === 'WIN').length;
      const totalR = list.reduce((a, x) => a + x.rRealized, 0);
      const netUsd = list.reduce((a, x) => a + (x.pnl ?? 0), 0);
      return {
        name,
        count,
        isProvisional: count < 50,
        winRate: count ? (wins / count) * 100 : 0,
        expectancyR: count ? totalR / count : 0,
        totalR,
        netUsd,
      };
    })
    .sort((a, b) => b.totalR - a.totalR);
}

export interface ProcessOutcomeQuadrant {
  count: number;
  pct: number;
  totalR: number;
  totalUsd: number;
}

export interface ProcessOutcomeMatrix {
  totalDecided: number;
  breakevenCount: number;
  earnedEdge: ProcessOutcomeQuadrant;
  validVariance: ProcessOutcomeQuadrant;
  luckyWin: ProcessOutcomeQuadrant;
  ruleBreakLeak: ProcessOutcomeQuadrant;
}

export function computeProcessOutcomeMatrix(trades: JournalTrade[]): ProcessOutcomeMatrix {
  const decided = trades.filter((t) => t.result === 'WIN' || t.result === 'LOSS');
  const totalDecided = decided.length;
  const breakevenCount = trades.filter((t) => t.result === 'BE').length;

  const summarize = (list: JournalTrade[]): ProcessOutcomeQuadrant => ({
    count: list.length,
    pct: totalDecided ? (list.length / totalDecided) * 100 : 0,
    totalR: list.reduce((a, x) => a + x.rRealized, 0),
    totalUsd: list.reduce((a, x) => a + (x.pnl ?? 0), 0),
  });

  const isOnPlan = (t: JournalTrade) => t.checklistScore >= 5;

  return {
    totalDecided,
    breakevenCount,
    earnedEdge: summarize(decided.filter((t) => isOnPlan(t) && t.result === 'WIN')),
    validVariance: summarize(decided.filter((t) => isOnPlan(t) && t.result === 'LOSS')),
    luckyWin: summarize(decided.filter((t) => !isOnPlan(t) && t.result === 'WIN')),
    ruleBreakLeak: summarize(decided.filter((t) => !isOnPlan(t) && t.result === 'LOSS')),
  };
}

export interface CriterionImpactRow {
  criterion: string;
  checkedCount: number;
  totalCount: number;
  completionPct: number;
  avgRChecked: number | null;
  avgRUnchecked: number | null;
}

export function computeCriterionImpacts(
  trades: JournalTrade[],
  criteria: readonly string[],
): { rows: CriterionImpactRow[]; weakestCriterion: CriterionImpactRow | null } {
  const totalCount = trades.length;
  const rows = criteria.map((criterion) => {
    const checked = trades.filter((t) => t.checklistPassed?.includes(criterion));
    const unchecked = trades.filter((t) => !t.checklistPassed?.includes(criterion));
    return {
      criterion,
      checkedCount: checked.length,
      totalCount,
      completionPct: totalCount ? (checked.length / totalCount) * 100 : 0,
      avgRChecked: checked.length ? checked.reduce((a, x) => a + x.rRealized, 0) / checked.length : null,
      avgRUnchecked: unchecked.length
        ? unchecked.reduce((a, x) => a + x.rRealized, 0) / unchecked.length
        : null,
    };
  });

  const weakestCriterion =
    totalCount > 0 ? [...rows].sort((a, b) => a.completionPct - b.completionPct)[0] ?? null : null;

  return { rows, weakestCriterion };
}
