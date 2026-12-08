export interface ReplayJournalInput {
  wins: number;
  losses: number;
  avgWinR: number;
  unfilledCount: number;
  ambiguousCount: number;
  costPerTradeR: number;
}

export interface ReplayJournalResult {
  resolvedTrades: number;
  grossResolvedR: number;
  netResolvedR: number;
  inflatedCountR: number;
  expectancyPerTradeR: number;
  postureKey: string;
  warningKey: string;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function analyzeReplaySample(input: ReplayJournalInput): ReplayJournalResult {
  const wins = Math.max(0, Math.min(200, Math.round(Number.isFinite(input.wins) ? input.wins : 3)));
  const losses = Math.max(0, Math.min(200, Math.round(Number.isFinite(input.losses) ? input.losses : 2)));
  const avgWinR = Math.max(0.5, Math.min(10, Number.isFinite(input.avgWinR) ? input.avgWinR : 2));
  const unfilled = Math.max(0, Math.min(200, Math.round(Number.isFinite(input.unfilledCount) ? input.unfilledCount : 4)));
  const ambiguous = Math.max(0, Math.min(100, Math.round(Number.isFinite(input.ambiguousCount) ? input.ambiguousCount : 1)));
  const costR = Math.max(0, Math.min(0.5, Number.isFinite(input.costPerTradeR) ? input.costPerTradeR : 0.08));

  const resolvedTrades = wins + losses;
  const grossResolvedR = round2(wins * avgWinR - losses * 1);
  const netResolvedR = round2(grossResolvedR - resolvedTrades * costR);
  const inflatedCountR = round2(grossResolvedR + unfilled * avgWinR);
  const expectancyPerTradeR = resolvedTrades > 0 ? round2(netResolvedR / resolvedTrades) : 0;

  const postureKey =
    resolvedTrades < 20
      ? 'Tiny Illustrative Sample — Accounting Check Only (Not Strategy Proof)'
      : netResolvedR > 0
        ? 'Positive Cost-Adjusted Resolved Sample — Test Untouched Holdout Next'
        : 'Negative Cost-Adjusted Sample — Audit Context Filter Before Retuning';

  const warningKey =
    unfilled > 0
      ? 'Keep unfilled limit orders and ambiguous bars outside resolved PnL; counting missed fills inflates net R artificially.'
      : ambiguous > 0
        ? 'Leave ambiguous intrabar cases unresolved or apply one predeclared conservative stop assumption across the entire sample.'
        : 'Deduct consistent spread and commission assumptions on every resolved entry before comparing rule versions.';

  return {
    resolvedTrades,
    grossResolvedR,
    netResolvedR,
    inflatedCountR,
    expectancyPerTradeR,
    postureKey,
    warningKey,
  };
}
