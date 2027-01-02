import {
  classifyNySession,
  getTradeNetR,
  type AnalyticsTrade,
} from '../studioChart/backtestAnalytics';

export type GtoNodeId =
  | 'htf-bias-dol'
  | 'liquidity-sweep'
  | 'mss-cisd'
  | 'fvg-ob-entry'
  | 'sl-tp-mgmt';

export type GtoGrade = 'Optimal' | 'Inaccuracy' | 'Mistake' | 'Blunder';
export type LeakCauseTag = 'Canonical rule break' | 'Market variance';

export interface GtoNodeEvaluation {
  nodeId: GtoNodeId;
  nodeLabel: string;
  grade: GtoGrade;
  causeTag: LeakCauseTag;
  expectedRLoss: number;
  reason: string;
}

export interface TradeDecisionAudit {
  tradeId: string;
  entryEpoch: number;
  playbookId: string;
  netR: number;
  processScore: number;
  worstGrade: GtoGrade;
  primaryCause: LeakCauseTag;
  nodes: GtoNodeEvaluation[];
}

export interface RankedGtoLeak {
  key: string;
  nodeId: GtoNodeId;
  nodeLabel: string;
  grade: Exclude<GtoGrade, 'Optimal'>;
  causeTag: LeakCauseTag;
  occurrences: number;
  frequencyPct: number;
  avgExpectedRLoss: number;
  totalExpectedRLoss: number;
  impactScore: number;
  sampleReason: string;
}

export interface GtoLeakAnalysis {
  totalTrades: number;
  avgProcessScore: number;
  audits: TradeDecisionAudit[];
  rankedLeaks: RankedGtoLeak[];
}

const GRADE_RANK: Record<GtoGrade, number> = {
  Optimal: 0,
  Inaccuracy: 1,
  Mistake: 2,
  Blunder: 3,
};

const GRADE_PENALTY: Record<GtoGrade, number> = {
  Optimal: 0,
  Inaccuracy: 5,
  Mistake: 12,
  Blunder: 25,
};

/**
 * Pure 5-node ICT Decision-Tree Grader decoupled from win/loss outcome:
 * 1. HTF Bias/DOL -> 2. Liquidity Sweep -> 3. MSS/CISD -> 4. FVG/OB Entry -> 5. SL/TP Mgmt.
 */
export function evaluateTradeDecisionTree(trade: AnalyticsTrade): TradeDecisionAudit {
  const netR = getTradeNetR(trade);
  const maeR = Math.max(0, typeof trade.maeR === 'number' && Number.isFinite(trade.maeR) ? trade.maeR : 0);
  const mfeR = Math.max(0, typeof trade.mfeR === 'number' && Number.isFinite(trade.mfeR) ? trade.mfeR : 0);
  const session = classifyNySession(trade.entryEpoch);
  const mistake = trade.mistake ?? 'None';
  const quality = trade.quality ?? 'A+';

  // Node 1: HTF Bias / DOL & Session Alignment
  const node1: GtoNodeEvaluation =
    mistake === 'Overtraded'
      ? {
          nodeId: 'htf-bias-dol',
          nodeLabel: '1. HTF Bias / DOL',
          grade: 'Blunder',
          causeTag: 'Canonical rule break',
          expectedRLoss: 0.55,
          reason: 'Overtraded outside daily bias/session quota.',
        }
      : session === 'NY Lunch' || session === 'Other'
        ? {
            nodeId: 'htf-bias-dol',
            nodeLabel: '1. HTF Bias / DOL',
            grade: 'Mistake',
            causeTag: 'Canonical rule break',
            expectedRLoss: 0.35,
            reason: `Executed in low-probability ${session} window.`,
          }
        : session === 'Asia'
          ? {
              nodeId: 'htf-bias-dol',
              nodeLabel: '1. HTF Bias / DOL',
              grade: 'Inaccuracy',
              causeTag: 'Market variance',
              expectedRLoss: 0.1,
              reason: 'Asia session carries thinner follow-through.',
            }
          : {
              nodeId: 'htf-bias-dol',
              nodeLabel: '1. HTF Bias / DOL',
              grade: 'Optimal',
              causeTag: 'Market variance',
              expectedRLoss: 0,
              reason: `Aligned with ${session} institutional killzone.`,
            };

  // Node 2: Liquidity Sweep & Pre-Trade Checklist
  const node2: GtoNodeEvaluation =
    mistake === 'Rule Break: Unchecked'
      ? {
          nodeId: 'liquidity-sweep',
          nodeLabel: '2. Liquidity Sweep',
          grade: 'Blunder',
          causeTag: 'Canonical rule break',
          expectedRLoss: 0.6,
          reason: 'Entered with pre-trade checklist unchecked.',
        }
      : quality === 'C'
        ? {
            nodeId: 'liquidity-sweep',
            nodeLabel: '2. Liquidity Sweep',
            grade: 'Mistake',
            causeTag: 'Canonical rule break',
            expectedRLoss: 0.3,
            reason: 'C-grade setup without clean liquidity sweep.',
          }
        : quality === 'B'
          ? {
              nodeId: 'liquidity-sweep',
              nodeLabel: '2. Liquidity Sweep',
              grade: 'Inaccuracy',
              causeTag: 'Market variance',
              expectedRLoss: 0.1,
              reason: 'B-grade sweep confirmation.',
            }
          : {
              nodeId: 'liquidity-sweep',
              nodeLabel: '2. Liquidity Sweep',
              grade: 'Optimal',
              causeTag: 'Market variance',
              expectedRLoss: 0,
              reason: 'Verified liquidity sweep and checklist.',
            };

  // Node 3: MSS / CISD Displacement Timing
  const node3: GtoNodeEvaluation =
    mistake === 'Early Entry'
      ? {
          nodeId: 'mss-cisd',
          nodeLabel: '3. MSS / CISD',
          grade: 'Blunder',
          causeTag: 'Canonical rule break',
          expectedRLoss: 0.5,
          reason: 'Front-ran MSS / CISD confirmation (Early Entry).',
        }
      : quality === 'C'
        ? {
            nodeId: 'mss-cisd',
            nodeLabel: '3. MSS / CISD',
            grade: 'Inaccuracy',
            causeTag: 'Canonical rule break',
            expectedRLoss: 0.15,
            reason: 'Weak displacement on structure shift.',
          }
        : {
            nodeId: 'mss-cisd',
            nodeLabel: '3. MSS / CISD',
            grade: 'Optimal',
            causeTag: 'Market variance',
            expectedRLoss: 0,
            reason: 'Waited for confirmed displacement shift.',
          };

  // Node 4: FVG / OB Entry Precision (MAE noise check)
  const node4: GtoNodeEvaluation =
    mistake === 'Chased'
      ? {
          nodeId: 'fvg-ob-entry',
          nodeLabel: '4. FVG / OB Entry',
          grade: 'Blunder',
          causeTag: 'Canonical rule break',
          expectedRLoss: 0.55,
          reason: 'Chased extended price away from FVG/OB.',
        }
      : maeR >= 0.85 && mfeR < 0.5
        ? {
            nodeId: 'fvg-ob-entry',
            nodeLabel: '4. FVG / OB Entry',
            grade: 'Inaccuracy',
            causeTag: 'Market variance',
            expectedRLoss: 0.15,
            reason: 'Immediate adverse excursion (>= 0.85R MAE) before reaction.',
          }
        : {
            nodeId: 'fvg-ob-entry',
            nodeLabel: '4. FVG / OB Entry',
            grade: 'Optimal',
            causeTag: 'Market variance',
            expectedRLoss: 0,
            reason: 'Clean PD array entry precision.',
          };

  // Node 5: SL / TP Management (stop adherence & MFE capture)
  const node5: GtoNodeEvaluation =
    mistake === 'Moved SL'
      ? {
          nodeId: 'sl-tp-mgmt',
          nodeLabel: '5. SL / TP Mgmt',
          grade: 'Blunder',
          causeTag: 'Canonical rule break',
          expectedRLoss: 0.75,
          reason: 'Widened or moved stop-loss after entry.',
        }
      : maeR > 1.15
        ? {
            nodeId: 'sl-tp-mgmt',
            nodeLabel: '5. SL / TP Mgmt',
            grade: 'Blunder',
            causeTag: 'Canonical rule break',
            expectedRLoss: 0.65,
            reason: `Adverse excursion (${maeR.toFixed(2)}R) exceeded 1R stop boundary.`,
          }
        : mfeR >= 2.0 && netR < mfeR * 0.4
          ? {
              nodeId: 'sl-tp-mgmt',
              nodeLabel: '5. SL / TP Mgmt',
              grade: 'Mistake',
              causeTag: 'Market variance',
              expectedRLoss: 0.35,
              reason: `Captured < 40% of +${mfeR.toFixed(2)}R MFE.`,
            }
          : mfeR >= 1.5 && netR < mfeR * 0.5
            ? {
                nodeId: 'sl-tp-mgmt',
                nodeLabel: '5. SL / TP Mgmt',
                grade: 'Inaccuracy',
                causeTag: 'Market variance',
                expectedRLoss: 0.15,
                reason: `Left > 50% of +${mfeR.toFixed(2)}R MFE on the table.`,
              }
            : {
                nodeId: 'sl-tp-mgmt',
                nodeLabel: '5. SL / TP Mgmt',
                grade: 'Optimal',
                causeTag: 'Market variance',
                expectedRLoss: 0,
                reason: 'Disciplined stop & target management.',
              };

  const nodes = [node1, node2, node3, node4, node5];
  let penaltySum = 0;
  let worstGrade: GtoGrade = 'Optimal';
  let hasRuleBreak = false;

  for (const n of nodes) {
    penaltySum += GRADE_PENALTY[n.grade];
    if (GRADE_RANK[n.grade] > GRADE_RANK[worstGrade]) worstGrade = n.grade;
    if (n.grade !== 'Optimal' && n.causeTag === 'Canonical rule break') {
      hasRuleBreak = true;
    }
  }

  return {
    tradeId: trade.id,
    entryEpoch: trade.entryEpoch,
    playbookId: trade.playbookId,
    netR: Math.round(netR * 100) / 100,
    processScore: Math.max(0, 100 - penaltySum),
    worstGrade,
    primaryCause: hasRuleBreak ? 'Canonical rule break' : 'Market variance',
    nodes,
  };
}

/**
 * Aggregates decision-tree leaks across trades and ranks them by
 * Expected R-Loss * Occurrence Frequency (impactScore).
 */
export function analyzeGtoLeaks(trades: readonly AnalyticsTrade[]): GtoLeakAnalysis {
  if (!trades.length) {
    return { totalTrades: 0, avgProcessScore: 100, audits: [], rankedLeaks: [] };
  }

  const audits = trades.map(evaluateTradeDecisionTree);
  const avgProcessScore = Math.round(
    audits.reduce((acc, a) => acc + a.processScore, 0) / audits.length,
  );

  const buckets = new Map<
    string,
    {
      nodeId: GtoNodeId;
      nodeLabel: string;
      grade: Exclude<GtoGrade, 'Optimal'>;
      causeTag: LeakCauseTag;
      occurrences: number;
      totalExpectedRLoss: number;
      sampleReason: string;
    }
  >();

  for (const audit of audits) {
    for (const n of audit.nodes) {
      if (n.grade === 'Optimal') continue;
      const key = `${n.nodeId}__${n.grade}__${n.causeTag}`;
      const existing = buckets.get(key);
      if (existing) {
        existing.occurrences += 1;
        existing.totalExpectedRLoss += n.expectedRLoss;
      } else {
        buckets.set(key, {
          nodeId: n.nodeId,
          nodeLabel: n.nodeLabel,
          grade: n.grade,
          causeTag: n.causeTag,
          occurrences: 1,
          totalExpectedRLoss: n.expectedRLoss,
          sampleReason: n.reason,
        });
      }
    }
  }

  const nTrades = trades.length;
  const rankedLeaks: RankedGtoLeak[] = Array.from(buckets.entries())
    .map(([key, b]) => {
      const avgExpectedRLoss = b.totalExpectedRLoss / b.occurrences;
      const frequency = b.occurrences / nTrades;
      const impactScore = avgExpectedRLoss * frequency;
      return {
        key,
        nodeId: b.nodeId,
        nodeLabel: b.nodeLabel,
        grade: b.grade,
        causeTag: b.causeTag,
        occurrences: b.occurrences,
        frequencyPct: Math.round(frequency * 1000) / 10,
        avgExpectedRLoss: Math.round(avgExpectedRLoss * 100) / 100,
        totalExpectedRLoss: Math.round(b.totalExpectedRLoss * 100) / 100,
        impactScore: Math.round(impactScore * 1000) / 1000,
        sampleReason: b.sampleReason,
      };
    })
    .sort((a, b) => b.impactScore - a.impactScore || b.totalExpectedRLoss - a.totalExpectedRLoss);

  return {
    totalTrades: nTrades,
    avgProcessScore,
    audits,
    rankedLeaks,
  };
}
