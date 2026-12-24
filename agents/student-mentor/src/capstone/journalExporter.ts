import fs from 'node:fs/promises';
import path from 'node:path';
import { atomicWriteJson } from '../checkpoint.ts';
import type {
  CapstoneSkippedRecord,
  CapstoneTradeRecord,
  MonthlyOutcomeSummary,
  PropChallengeArchetypeId,
} from '../types.ts';
import type { LoadedIntradayWindow } from './sessionLoader.ts';
import type { ChallengeSimulationResult } from './studentTrader.ts';

const CHALLENGE_FILE_PREFIX: Record<PropChallengeArchetypeId, string> = {
  'intraday-trailing-50k': 'challenge-1-intraday-trailing-50k',
  'eod-trailing-50k': 'challenge-2-eod-trailing-50k',
  'static-1step-100k': 'challenge-3-static-1step-100k',
  'classic-2step-100k': 'challenge-4-classic-2step-100k',
  'micro-consistency-25k': 'challenge-5-micro-consistency-25k',
};

const VALID_JOURNAL_KILLZONES = new Set([
  'Asia',
  'London',
  'NY AM',
  'NY Silver Bullet AM',
  'NY Lunch',
  'NY PM',
  'NY Silver Bullet PM',
  'Outside KZ',
]);

export interface ExportedJournalTrade {
  id: string;
  date: string;
  time: string;
  asset: string;
  timeframe: '5m';
  direction: 'LONG' | 'SHORT';
  modelUsed: string;
  playbook: string;
  accountType: 'prop50k';
  source: 'backtest_sync';
  sourceRefId: string;
  killzone: string;
  result: 'WIN' | 'LOSS' | 'BE';
  rRealized: number;
  rMultiple: number;
  pnl: number;
  entryPrice: number;
  stopPrice: number;
  target: string;
  targetPrice: number;
  checklistScore: number;
  checklistPassed: string[];
  htfBias: string;
  liquiditySwept: string;
  entryArray: string;
  maeR: number;
  mfeR: number;
  setupQuality: 'A+' | 'B' | 'C';
  mistakeTag: 'None';
  psychologyNotes: string;
  notes: string;
}

export interface JournalBackupEnvelope {
  schemaVersion: 2;
  version: 2;
  exportedAt: string;
  entries: ExportedJournalTrade[];
}

export function toJournalV2Trade(trade: CapstoneTradeRecord): ExportedJournalTrade {
  let result: 'WIN' | 'LOSS' | 'BE';
  let signedR: number;
  let signedPnl: number;

  if (trade.netPnlUsd > 0) {
    result = 'WIN';
    signedR = Math.max(0.01, Math.round(Math.abs(trade.rRealized) * 100) / 100);
    signedPnl = Math.round(Math.abs(trade.netPnlUsd) * 100) / 100;
  } else if (trade.netPnlUsd < 0) {
    result = 'LOSS';
    signedR = -Math.max(0.01, Math.round(Math.abs(trade.rRealized) * 100) / 100);
    signedPnl = -Math.round(Math.abs(trade.netPnlUsd) * 100) / 100;
  } else {
    result = 'BE';
    signedR = 0;
    signedPnl = 0;
  }

  const passedChecks = trade.checklistPassed.slice(0, 7);
  const checklistScore = Math.max(0, Math.min(7, Math.trunc(passedChecks.length)));
  const killzone = VALID_JOURNAL_KILLZONES.has(trade.killzone)
    ? trade.killzone
    : 'Outside KZ';
  const setupQuality: 'A+' | 'B' | 'C' =
    checklistScore >= 7 ? 'A+' : checklistScore >= 5 ? 'B' : 'C';
  const playbookLabel = `${trade.playbook} [${trade.challengeId}]`;
  const citationStr = trade.citedConcepts.length
    ? `LearnSMC: ${trade.citedConcepts.join(', ')}`
    : 'LearnSMC: /tools/masterclass/';
  const fullNotes = `${trade.reviewNotes} | ${citationStr} | Phase ${trade.phase} | Exit: ${trade.exitReason}${trade.tieBreaker ? ` (${trade.tieBreaker})` : ''}`;

  return {
    id: trade.id,
    date: trade.date,
    time: `${trade.entryTimeEt} America/New_York`,
    asset: trade.instrument,
    timeframe: '5m',
    direction: trade.direction,
    modelUsed: playbookLabel,
    playbook: playbookLabel,
    accountType: 'prop50k',
    source: 'backtest_sync',
    sourceRefId: `capstone:${trade.challengeId}:${trade.id}`,
    killzone,
    result,
    rRealized: signedR,
    rMultiple: signedR,
    pnl: signedPnl,
    entryPrice: trade.entryPrice,
    stopPrice: trade.stopPrice,
    target: String(trade.targetPrice),
    targetPrice: trade.targetPrice,
    checklistScore,
    checklistPassed: passedChecks,
    htfBias: 'Prior session range bias',
    liquiditySwept: `${killzone} sweep/displacement`,
    entryArray: trade.playbook,
    maeR: Math.round(trade.maeR * 100) / 100,
    mfeR: Math.round(trade.mfeR * 100) / 100,
    setupQuality,
    mistakeTag: 'None',
    psychologyNotes: fullNotes,
    notes: fullNotes,
  };
}

export function buildJournalBackupEnvelope(
  trades: readonly CapstoneTradeRecord[],
  exportedAt: string,
): JournalBackupEnvelope {
  return {
    schemaVersion: 2,
    version: 2,
    exportedAt,
    entries: trades.map(toJournalV2Trade),
  };
}

function csvEscape(val: string | number | undefined): string {
  const s = val === undefined ? '' : String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function buildChallengeCsv(trades: readonly CapstoneTradeRecord[]): string {
  const headers = [
    'id',
    'challengeId',
    'phase',
    'date',
    'entryTimeEt',
    'exitTimeEt',
    'instrument',
    'contracts',
    'direction',
    'playbook',
    'killzone',
    'entryPrice',
    'stopPrice',
    'targetPrice',
    'exitPrice',
    'exitReason',
    'tieBreaker',
    'grossPnlUsd',
    'commissionUsd',
    'slippageUsd',
    'netPnlUsd',
    'rRealized',
    'maeR',
    'mfeR',
    'checklistScore',
    'citedConcepts',
    'reviewNotes',
  ];
  const rows = [headers.join(',')];
  for (const t of trades) {
    rows.push(
      [
        t.id,
        t.challengeId,
        t.phase,
        t.date,
        t.entryTimeEt,
        t.exitTimeEt,
        t.instrument,
        t.contracts,
        t.direction,
        t.playbook,
        t.killzone,
        t.entryPrice,
        t.stopPrice,
        t.targetPrice,
        t.exitPrice,
        t.exitReason,
        t.tieBreaker ?? '',
        t.grossPnlUsd,
        t.commissionUsd,
        t.slippageUsd,
        t.netPnlUsd,
        t.rRealized,
        t.maeR,
        t.mfeR,
        t.checklistScore,
        t.citedConcepts.join(';'),
        t.reviewNotes,
      ]
        .map(csvEscape)
        .join(','),
    );
  }
  return rows.join('\n') + '\n';
}

export interface MonthlyChallengeBreakdown extends MonthlyOutcomeSummary {
  monthLabel: string;
  skippedSetups: number;
}

export interface ScoreboardRow {
  challengeId: PropChallengeArchetypeId;
  firm: string;
  status: string;
  phaseReached: 1 | 2;
  daysTaken: number;
  trades: number;
  netUsd: number;
  netR: number;
  winRatePct: number;
  profitFactor: number | null;
  maxDdUsedUsd: number;
  totalFrictionUsd: number;
  skippedSetups: number;
  avgProcessScore: number;
  bestDaySharePct: number;
  breachReason?: string;
  monthly: MonthlyChallengeBreakdown[];
}

export interface CapstoneExportResult {
  outDir: string;
  summaryJsonPath: string;
  summaryMdPath: string;
  journalPaths: Record<PropChallengeArchetypeId, string>;
  csvPaths: Record<PropChallengeArchetypeId, string>;
  challenge1JournalPath: string;
}

function computeProfitFactor(trades: readonly CapstoneTradeRecord[]): number | null {
  let grossWin = 0;
  let grossLoss = 0;
  for (const t of trades) {
    if (t.netPnlUsd > 0) grossWin += t.netPnlUsd;
    else if (t.netPnlUsd < 0) grossLoss += Math.abs(t.netPnlUsd);
  }
  if (grossLoss === 0) return grossWin > 0 ? 999 : null;
  return Math.round((grossWin / grossLoss) * 100) / 100;
}

function computeMaxDdUsedUsd(trades: readonly CapstoneTradeRecord[]): number {
  let eq = 0;
  let peak = 0;
  let maxDd = 0;
  for (const t of trades) {
    eq += t.netPnlUsd;
    if (eq > peak) peak = eq;
    const dd = peak - eq;
    if (dd > maxDd) maxDd = dd;
  }
  return Math.round(maxDd * 100) / 100;
}

function buildMonthlyWithSkips(
  monthlySummaries: readonly MonthlyOutcomeSummary[],
  skipped: readonly CapstoneSkippedRecord[],
): MonthlyChallengeBreakdown[] {
  const skipsByMonth = new Map<string, number>();
  for (const s of skipped) {
    const m = s.date.slice(0, 7);
    skipsByMonth.set(m, (skipsByMonth.get(m) ?? 0) + 1);
  }
  return monthlySummaries.map((m, idx) => ({
    ...m,
    monthLabel: `Month ${idx + 1} (${m.month})`,
    skippedSetups: skipsByMonth.get(m.month) ?? 0,
  }));
}

function buildCurriculumDiagnostics(results: readonly ChallengeSimulationResult[]): string[] {
  const allTrades = results.flatMap((r) => r.trades);
  const allSkips = results.flatMap((r) => r.skipped);

  const kzStats = new Map<string, { trades: number; netUsd: number }>();
  let conservativeSlCount = 0;
  for (const t of allTrades) {
    if (t.tieBreaker === 'conservative_sl') conservativeSlCount++;
    const cur = kzStats.get(t.killzone) ?? { trades: 0, netUsd: 0 };
    cur.trades += 1;
    cur.netUsd += t.netPnlUsd;
    kzStats.set(t.killzone, cur);
  }

  const skipReasons = new Map<string, number>();
  for (const s of allSkips) {
    const key = s.reason.split(':')[0].trim();
    skipReasons.set(key, (skipReasons.get(key) ?? 0) + 1);
  }

  const lines: string[] = [];
  const sortedKz = Array.from(kzStats.entries()).sort((a, b) => a[1].netUsd - b[1].netUsd);
  if (sortedKz.length > 0) {
    const [weakKz, weakStats] = sortedKz[0];
    lines.push(
      `Weakest Killzone across challenges: **${weakKz}** (${weakStats.trades} trades, net $${weakStats.netUsd.toFixed(2)}).`,
    );
  }
  const topSkip = Array.from(skipReasons.entries()).sort((a, b) => b[1] - a[1])[0];
  if (topSkip) {
    lines.push(`Primary setup skip driver: **${topSkip[0]}** (${topSkip[1]} occurrences).`);
  }
  lines.push(
    `Conservative intrabar SL-before-TP tie-breakers triggered: **${conservativeSlCount}** across ${allTrades.length} total trades.`,
  );

  const intraday = results.find((r) => r.challengeId === 'intraday-trailing-50k');
  const eod = results.find((r) => r.challengeId === 'eod-trailing-50k');
  if (intraday && eod) {
    lines.push(
      `Intraday vs. EOD Trailing ($50k): Intraday ended **${intraday.summary.status}** ($${intraday.summary.netPnlUsd.toFixed(2)}) vs. EOD **${eod.summary.status}** ($${eod.summary.netPnlUsd.toFixed(2)}).`,
    );
  }

  return lines;
}

export async function exportCapstoneArtifacts(params: {
  outDir: string;
  runId: string;
  window: LoadedIntradayWindow;
  results: readonly ChallengeSimulationResult[];
  brainHash: string;
}): Promise<CapstoneExportResult> {
  const { outDir, runId, window, results, brainHash } = params;
  await fs.mkdir(outDir, { recursive: true });

  const exportedAt = new Date().toISOString();
  const journalPaths = {} as Record<PropChallengeArchetypeId, string>;
  const csvPaths = {} as Record<PropChallengeArchetypeId, string>;
  const scoreboard: ScoreboardRow[] = [];

  for (const res of results) {
    const prefix = CHALLENGE_FILE_PREFIX[res.challengeId];
    const journalPath = path.join(outDir, `${prefix}.journal.json`);
    const csvPath = path.join(outDir, `${prefix}.csv`);

    const envelope = buildJournalBackupEnvelope(res.trades, exportedAt);
    await atomicWriteJson(journalPath, envelope);
    await fs.writeFile(csvPath, buildChallengeCsv(res.trades), 'utf8');

    journalPaths[res.challengeId] = journalPath;
    csvPaths[res.challengeId] = csvPath;

    const totalFrictionUsd = res.trades.reduce(
      (acc, t) => acc + t.commissionUsd + t.slippageUsd,
      0,
    );
    const netR = res.trades.reduce((acc, t) => acc + t.rRealized, 0);
    const avgProcessScore = res.trades.length
      ? res.trades.reduce((acc, t) => acc + t.checklistScore, 0) / res.trades.length
      : 0;

    scoreboard.push({
      challengeId: res.challengeId,
      firm: res.summary.firm,
      status: res.summary.status,
      phaseReached: res.summary.phaseReached,
      daysTaken: res.finalState.tradingDays.length,
      trades: res.trades.length,
      netUsd: res.summary.netPnlUsd,
      netR: Math.round(netR * 100) / 100,
      winRatePct: res.summary.winRatePct,
      profitFactor: computeProfitFactor(res.trades),
      maxDdUsedUsd: computeMaxDdUsedUsd(res.trades),
      totalFrictionUsd: Math.round(totalFrictionUsd * 100) / 100,
      skippedSetups: res.skipped.length,
      avgProcessScore: Math.round(avgProcessScore * 10) / 10,
      bestDaySharePct: res.summary.bestDaySharePct,
      ...(res.summary.breachReason ? { breachReason: res.summary.breachReason } : {}),
      monthly: buildMonthlyWithSkips(res.monthlySummaries, res.skipped),
    });
  }

  const diagnostics = buildCurriculumDiagnostics(results);
  const summaryJson = {
    disclaimer:
      'Independent educational simulation on historical NQ=F 5m market data. Not financial advice, live execution, or a guarantee of prop firm funding.',
    runId,
    generatedAt: exportedAt,
    brainHash,
    dataset: {
      id: window.datasetId,
      symbol: window.symbol,
      timeframe: window.timeframe,
      source: window.source,
      startDate: window.startDate,
      endDate: window.endDate,
      tradingDays: window.sessions.length,
      rollGapDroppedCount: window.rollGapDroppedCount,
    },
    scoreboard,
    diagnostics,
  };

  const summaryJsonPath = path.join(outDir, 'capstone-summary.json');
  await atomicWriteJson(summaryJsonPath, summaryJson);

  const mdLines: string[] = [
    '# LearnSMC Student-Mentor Capstone — 5-Prop-Firm Evaluation Report',
    '',
    '> **Educational & Simulation Disclaimer:** Results below are generated by a deterministic/site-grounded educational simulation on historical `NQ=F` 5m data. They are not financial advice or a promise of prop firm funding.',
    '',
    `- **Run ID:** \`${runId}\``,
    `- **Frozen Brain Hash:** \`${brainHash}\``,
    `- **Locked Dataset Window:** \`${window.startDate}\` → \`${window.endDate}\` (**${window.sessions.length}** valid NY weekday sessions, \`${window.symbol}\` \`${window.timeframe}\`, ${window.rollGapDroppedCount} roll-gap bars filtered)`,
    '',
    '## 5-Challenge Scoreboard',
    '',
    '| Challenge | Status | Days | Trades | Net USD | Net R | Win Rate | PF | Max DD Used | Friction ($) | Skipped | Process | Breach Reason |',
    '|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|',
  ];

  for (const row of scoreboard) {
    mdLines.push(
      `| ${row.firm} | **${row.status}** (P${row.phaseReached}) | ${row.daysTaken} | ${row.trades} | $${row.netUsd.toFixed(2)} | ${row.netR.toFixed(2)}R | ${row.winRatePct.toFixed(1)}% | ${row.profitFactor === null ? '—' : row.profitFactor.toFixed(2)} | $${row.maxDdUsedUsd.toFixed(2)} | $${row.totalFrictionUsd.toFixed(2)} | ${row.skippedSetups} | ${row.avgProcessScore.toFixed(1)}/7 | ${row.breachReason ?? '—'} |`,
    );
  }

  mdLines.push('', '## Month-by-Month Progression', '');
  for (const row of scoreboard) {
    mdLines.push(`### ${row.firm} (\`${row.challengeId}\`)`, '');
    mdLines.push('| Month | Trading Days | Trades | Wins | Losses | Net USD | Net R | Max DD | Skipped |');
    mdLines.push('|---|---:|---:|---:|---:|---:|---:|---:|---:|');
    for (const m of row.monthly) {
      mdLines.push(
        `| ${m.monthLabel} | ${m.tradingDays} | ${m.trades} | ${m.wins} | ${m.losses} | $${m.netPnlUsd.toFixed(2)} | ${m.netR.toFixed(2)}R | $${m.maxDrawdownUsd.toFixed(2)} | ${m.skippedSetups} |`,
      );
    }
    mdLines.push('');
  }

  mdLines.push('## Recurring Curriculum & Rule Diagnostics', '');
  for (const d of diagnostics) {
    mdLines.push(`- ${d}`);
  }
  mdLines.push('');

  const summaryMdPath = path.join(outDir, 'capstone-summary.md');
  await fs.writeFile(summaryMdPath, mdLines.join('\n'), 'utf8');

  return {
    outDir,
    summaryJsonPath,
    summaryMdPath,
    journalPaths,
    csvPaths,
    challenge1JournalPath: journalPaths['intraday-trailing-50k'],
  };
}
