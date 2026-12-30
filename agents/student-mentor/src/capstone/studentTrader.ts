import crypto from 'node:crypto';
import {
  GEMINI_MODEL,
  geminiFetchWithRetry,
} from '../config.ts';
import fs from 'node:fs/promises';
import path from 'node:path';
import { normalizeForCitationMatch, verifyCitation } from '../citationVerifier.ts';
import { resolvePublicBrainDir } from '../compiler.ts';
import { CorpusStore, normalizeRoutePath } from '../corpusStore.ts';
import type {
  AgentMode,
  AuditFinding,
  BrainIndex,
  BrainShard,
  CapstoneRunSummary,
  CapstoneSkippedRecord,
  CapstoneTradeRecord,
  MonthlyOutcomeSummary,
  PropChallengeArchetypeId,
  PropChallengeRulebook,
  PropChallengeState,
  PropInstrument,
} from '../types.ts';
import {
  canOpenOrder,
  closeTradingDay,
  createInitialPropState,
  evaluateIntraBarUnrealized,
  PROP_CHALLENGE_RULEBOOKS,
  PROP_POINT_VALUE,
  recordClosedTrade,
} from './propRuleEngine.ts';
import {
  BlindSessionCursor,
  getNyTimeInfo,
  type LoadedIntradayWindow,
  type OhlcvBar,
} from './sessionLoader.ts';

export const NQ_TICK_SIZE = 0.25;
export const DEFAULT_SLIPPAGE_TICKS = 1;
export const DEFAULT_COMMISSION_RT: Record<PropInstrument, number> = {
  MNQ: 1.24,
  NQ: 4.5,
  MES: 1.24,
  ES: 4.5,
};

export function roundNqTick(price: number): number {
  return Math.round(price / NQ_TICK_SIZE) * NQ_TICK_SIZE;
}

export function applyAdverseSlippage(
  price: number,
  side: 'BUY' | 'SELL',
  slippageTicks = DEFAULT_SLIPPAGE_TICKS,
): number {
  const delta = Math.max(0, slippageTicks) * NQ_TICK_SIZE;
  return roundNqTick(side === 'BUY' ? price + delta : price - delta);
}

export interface FrozenMentorBrain {
  brainHash: string;
  index: BrainIndex;
  shards: BrainShard[];
  shardsByRoute: Map<string, BrainShard>;
  normalizedTextByRoute: Map<string, string>;
}

export async function loadFrozenMentorBrain(
  agentRoot: string,
  brainDirOverride?: string,
): Promise<FrozenMentorBrain> {
  const brainDir = brainDirOverride ?? resolvePublicBrainDir(agentRoot);
  const indexPath = path.join(brainDir, 'index.json');
  let rawIndex: string;
  try {
    rawIndex = await fs.readFile(indexPath, 'utf8');
  } catch {
    throw new Error(
      `Missing compiled mentor-brain at ${indexPath}. Run Wave 1/2 curriculum compilation first.`,
    );
  }

  const index = JSON.parse(rawIndex) as BrainIndex;
  if (!index || !index.brainHash || !Array.isArray(index.shards) || index.shards.length === 0) {
    throw new Error(`Invalid or empty mentor-brain index at ${indexPath}.`);
  }

  const shards: BrainShard[] = [];
  const shardsByRoute = new Map<string, BrainShard>();
  const normalizedTextByRoute = new Map<string, string>();

  for (const entry of index.shards) {
    const shardPath = path.join(brainDir, entry.file);
    const rawShard = await fs.readFile(shardPath, 'utf8');
    const shard = JSON.parse(rawShard) as BrainShard;
    const normRoute = normalizeRoutePath(shard.route);
    shards.push(shard);
    shardsByRoute.set(normRoute, shard);

    const corpusParts: string[] = [shard.title, ...shard.headings];
    for (const c of shard.concepts) {
      corpusParts.push(c.term, c.summary, ...c.rules, ...c.citations.map((ct) => ct.quote));
    }
    normalizedTextByRoute.set(normRoute, normalizeForCitationMatch(corpusParts.join('\n')));
  }

  return {
    brainHash: index.brainHash,
    index,
    shards,
    shardsByRoute,
    normalizedTextByRoute,
  };
}

export interface ContractSizingResult {
  contracts: number;
  riskBudgetUsd: number;
  perContractRiskUsd: number;
  skipReason?: string;
}

export function computeWholeContractSize(params: {
  state: PropChallengeState;
  instrument: PropInstrument;
  entryPrice: number;
  stopPrice: number;
  date: string;
  timestamp: string;
  minuteEt: number;
  direction: 'LONG' | 'SHORT';
  slippageTicks?: number;
}): ContractSizingResult {
  const {
    state,
    instrument,
    entryPrice,
    stopPrice,
    date,
    timestamp,
    minuteEt,
    direction,
    slippageTicks = DEFAULT_SLIPPAGE_TICKS,
  } = params;

  const pv = PROP_POINT_VALUE[instrument];
  const commissionRt = DEFAULT_COMMISSION_RT[instrument];
  const stopDistPts = Math.abs(entryPrice - stopPrice);
  const slippageUsdPerContract = slippageTicks * NQ_TICK_SIZE * pv;
  const perContractRiskUsd = stopDistPts * pv + commissionRt + slippageUsdPerContract;

  if (!Number.isFinite(perContractRiskUsd) || perContractRiskUsd <= 0) {
    return {
      contracts: 0,
      riskBudgetUsd: 0,
      perContractRiskUsd: 0,
      skipReason: '0 Contracts: invalid stop distance',
    };
  }

  const baseRiskUsd = state.rulebook.accountSizeUsd * 0.005;
  const dailyRemaining = Math.max(
    0,
    state.rulebook.maxDailyLossUsd + state.dailyRealizedPnlUsd,
  );
  const totalRemaining = Math.max(0, state.remainingDrawdownUsd);
  let riskBudgetUsd = Math.min(baseRiskUsd, dailyRemaining * 0.45, totalRemaining * 0.35);
  if (state.rulebook.maxRiskPerTradeUsd !== undefined) {
    riskBudgetUsd = Math.min(riskBudgetUsd, state.rulebook.maxRiskPerTradeUsd);
  }

  let contracts = Math.floor(riskBudgetUsd / perContractRiskUsd);

  if (state.rulebook.scalingLadder && state.rulebook.scalingLadder.length > 0) {
    const profit = state.balanceUsd - state.rulebook.accountSizeUsd;
    let maxCap = state.rulebook.scalingLadder[0].maxContracts;
    for (const tier of state.rulebook.scalingLadder) {
      if (profit >= tier.minProfitUsd) maxCap = tier.maxContracts;
    }
    contracts = Math.min(contracts, maxCap);
  }

  if (contracts <= 0) {
    return {
      contracts: 0,
      riskBudgetUsd: Math.round(riskBudgetUsd * 100) / 100,
      perContractRiskUsd: Math.round(perContractRiskUsd * 100) / 100,
      skipReason: `0 Contracts: risk budget $${riskBudgetUsd.toFixed(2)} < per-contract risk $${perContractRiskUsd.toFixed(2)}`,
    };
  }

  const check = canOpenOrder(state, {
    date,
    timestamp,
    minuteEt,
    instrument,
    contracts,
    direction,
    entryPrice,
    stopPrice,
    riskUsd: contracts * perContractRiskUsd,
  });

  if (!check.allowed) {
    return {
      contracts: 0,
      riskBudgetUsd: Math.round(riskBudgetUsd * 100) / 100,
      perContractRiskUsd: Math.round(perContractRiskUsd * 100) / 100,
      skipReason: check.reason ?? 'Order blocked by prop rulebook',
    };
  }

  return {
    contracts,
    riskBudgetUsd: Math.round(riskBudgetUsd * 100) / 100,
    perContractRiskUsd: Math.round(perContractRiskUsd * 100) / 100,
  };
}

interface CandidateSetup {
  direction: 'LONG' | 'SHORT';
  playbook: string;
  entryPrice: number;
  stopPrice: number;
  targetPrice: number;
  checklistPassed: string[];
  citation: { url: string; quote: string };
  notes: string;
}

function selectBrainCitation(
  brain: FrozenMentorBrain,
  preferredKeywords: string[],
): { url: string; quote: string } {
  let bestShard = brain.shards[0];
  let bestScore = -1;
  for (const shard of brain.shards) {
    const hay = `${shard.route} ${shard.title}`.toLowerCase();
    let score = 0;
    for (const kw of preferredKeywords) {
      if (hay.includes(kw)) score += 2;
    }
    if (shard.concepts.length > 0 && shard.concepts[0].citations.length > 0) score += 1;
    if (score > bestScore) {
      bestScore = score;
      bestShard = shard;
    }
  }

  const concept = bestShard.concepts[0];
  const quote =
    concept?.citations[0]?.quote?.trim() ||
    concept?.summary?.trim() ||
    bestShard.title;
  return { url: bestShard.route, quote };
}

function detectDeterministicSmcSetup(
  cursor: BlindSessionCursor,
  priorHigh: number | null,
  priorLow: number | null,
  priorClose: number | null,
  brain: FrozenMentorBrain,
): CandidateSetup | null {
  const kz = cursor.getCurrentKillzone();
  if (kz === 'Outside') return null;

  const visible = cursor.getVisibleBars(30);
  if (visible.length < 8) return null;

  const cur = visible[visible.length - 1];
  const prev1 = visible[visible.length - 2];
  const prev2 = visible[visible.length - 3];

  // Collect confirmed 3-bar swing highs & lows strictly within visible history
  const swingHighs: number[] = [];
  const swingLows: number[] = [];
  for (let i = 1; i < visible.length - 2; i++) {
    if (visible[i].high > visible[i - 1].high && visible[i].high > visible[i + 1].high) {
      swingHighs.push(visible[i].high);
    }
    if (visible[i].low < visible[i - 1].low && visible[i].low < visible[i + 1].low) {
      swingLows.push(visible[i].low);
    }
  }

  const recentLow = swingLows.length ? swingLows[swingLows.length - 1] : null;
  const recentHigh = swingHighs.length ? swingHighs[swingHighs.length - 1] : null;

  // HTF bias from prior session range
  const bullishBias =
    priorHigh === null ||
    priorLow === null ||
    priorClose === null ||
    priorClose >= priorLow + 0.3 * (priorHigh - priorLow);
  const bearishBias =
    priorHigh === null ||
    priorLow === null ||
    priorClose === null ||
    priorClose <= priorHigh - 0.3 * (priorHigh - priorLow);

  const bullFvg = cur.low > prev2.high && cur.close > cur.open;
  const bearFvg = cur.high < prev2.low && cur.close < cur.open;

  const sweptLowRecently =
    recentLow !== null &&
    (prev1.low < recentLow || prev2.low < recentLow || cur.low < recentLow) &&
    cur.close > recentLow;

  const sweptHighRecently =
    recentHigh !== null &&
    (prev1.high > recentHigh || prev2.high > recentHigh || cur.high > recentHigh) &&
    cur.close < recentHigh;

  const rr = kz === 'Silver Bullet' ? 1.5 : 2.0;

  if (bullishBias && (bullFvg || sweptLowRecently)) {
    const entryPrice = bullFvg
      ? roundNqTick((cur.low + prev2.high) / 2)
      : roundNqTick(cur.close - 2 * NQ_TICK_SIZE);
    const rawStop = Math.min(prev2.low, prev1.low, cur.low) - NQ_TICK_SIZE;
    const stopPrice = roundNqTick(rawStop);
    const riskPts = entryPrice - stopPrice;
    if (riskPts >= 2 && riskPts <= 45) {
      const targetPrice = roundNqTick(entryPrice + riskPts * rr);
      const playbook = kz === 'Silver Bullet' ? 'Silver Bullet' : '2022 Model';
      const citation = selectBrainCitation(brain, ['fvg', 'ifvg', 'liquidity', 'entry']);
      return {
        direction: 'LONG',
        playbook,
        entryPrice,
        stopPrice,
        targetPrice,
        checklistPassed: [
          'Higher timeframe thesis recorded',
          'Entry location described',
          'Liquidity observation recorded',
          'Confirmation or absence recorded',
          'Entry area defined',
          'Stop and risk defined',
          'Session and timezone recorded',
        ],
        citation,
        notes: `${kz} bullish ${bullFvg ? 'FVG' : 'sweep'} setup (${rr}R target).`,
      };
    }
  }

  if (bearishBias && (bearFvg || sweptHighRecently)) {
    const entryPrice = bearFvg
      ? roundNqTick((prev2.low + cur.high) / 2)
      : roundNqTick(cur.close + 2 * NQ_TICK_SIZE);
    const rawStop = Math.max(prev2.high, prev1.high, cur.high) + NQ_TICK_SIZE;
    const stopPrice = roundNqTick(rawStop);
    const riskPts = stopPrice - entryPrice;
    if (riskPts >= 2 && riskPts <= 45) {
      const targetPrice = roundNqTick(entryPrice - riskPts * rr);
      const playbook = kz === 'Silver Bullet' ? 'Silver Bullet' : '2022 Model';
      const citation = selectBrainCitation(brain, ['fvg', 'ifvg', 'liquidity', 'entry']);
      return {
        direction: 'SHORT',
        playbook,
        entryPrice,
        stopPrice,
        targetPrice,
        checklistPassed: [
          'Higher timeframe thesis recorded',
          'Entry location described',
          'Liquidity observation recorded',
          'Confirmation or absence recorded',
          'Entry area defined',
          'Stop and risk defined',
          'Session and timezone recorded',
        ],
        citation,
        notes: `${kz} bearish ${bearFvg ? 'FVG' : 'sweep'} setup (${rr}R target).`,
      };
    }
  }

  return null;
}

interface GeminiTradeDecision {
  decision: 'TAKE' | 'SKIP';
  playbook?: string;
  reasoning?: string;
  citation?: { url?: string; quote?: string };
}

const geminiSetupDecisionCache = new Map<
  string,
  { approved: boolean; citation: { url: string; quote: string }; reason?: string }
>();

async function confirmSetupWithGemini(params: {
  cursor: BlindSessionCursor;
  setup: CandidateSetup;
  state: PropChallengeState;
  brain: FrozenMentorBrain;
  corpus?: CorpusStore;
  findings: AuditFinding[];
}): Promise<{ approved: boolean; citation: { url: string; quote: string }; reason?: string }> {
  const { cursor, setup, brain, corpus, findings } = params;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is required when running capstone in --mode=gemini.');
  }

  const barTime = cursor.getCurrentBar().time;
  const cacheKey = `${brain.brainHash}|${barTime}|${setup.playbook}|${setup.direction}`;
  const cached = geminiSetupDecisionCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const blindSnapshot = cursor.toBlindPromptSnapshot(20);
  const nyTimeEt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZoneName: 'short',
  }).format(new Date(barTime * 1000));
  const sessionWindowMap: Record<string, string> = {
    London: 'London Killzone',
    'NY AM': 'NY AM Killzone',
    'Silver Bullet': 'NY AM Silver Bullet',
    PM: 'NY PM Session',
    Outside: 'Outside Killzone',
  };
  const sessionWindow = sessionWindowMap[cursor.getCurrentKillzone()] ?? cursor.getCurrentKillzone();
  const topShards = brain.shards.slice(0, 4).map((s) => ({
    url: s.route,
    title: s.title,
    quote: s.concepts[0]?.citations[0]?.quote ?? s.concepts[0]?.summary ?? s.title,
  }));

  const prompt = [
    'You are a disciplined prop-firm student trader following LearnSMC rules strictly.',
    'Evaluate this BLIND intraday snapshot (no calendar dates or future bars) and return JSON:',
    '{"decision":"TAKE"|"SKIP","playbook":"string","reasoning":"string","citation":{"url":"string","quote":"exact verbatim quote from provided shards"}}',
    `New York Time (ET): ${nyTimeEt}`,
    `Session Window: ${sessionWindow}`,
    `Candidate Setup: ${setup.direction} ${setup.playbook} entry=${setup.entryPrice} stop=${setup.stopPrice} target=${setup.targetPrice}.`,
    `Blind Market Snapshot: ${JSON.stringify(blindSnapshot)}`,
    `Available LearnSMC Brain Citations: ${JSON.stringify(topShards)}`,
  ].join('\n');

  const res = await geminiFetchWithRetry(
    {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json',
      },
    },
    { apiKey, model: GEMINI_MODEL },
  );

  if (!res.ok) {
    return {
      approved: false,
      citation: setup.citation,
      reason: `Gemini HTTP ${res.status}`,
    };
  }

  const payload = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = payload.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  let parsed: GeminiTradeDecision;
  try {
    parsed = JSON.parse(text) as GeminiTradeDecision;
  } catch {
    const invalidRes = {
      approved: false,
      citation: setup.citation,
      reason: 'Invalid Gemini JSON response',
    };
    geminiSetupDecisionCache.set(cacheKey, invalidRes);
    return invalidRes;
  }

  if (parsed.decision !== 'TAKE') {
    const skipRes = {
      approved: false,
      citation: setup.citation,
      reason: parsed.reasoning || 'Gemini chose SKIP',
    };
    geminiSetupDecisionCache.set(cacheKey, skipRes);
    return skipRes;
  }

  const url = normalizeRoutePath(parsed.citation?.url ?? '');
  const quote = (parsed.citation?.quote ?? '').trim();

  if (corpus) {
    const check = verifyCitation(
      { url, quote, capturedAt: new Date().toISOString() },
      corpus,
      undefined,
      findings,
    );
    if (!check.valid) {
      const rejRes = {
        approved: false,
        citation: { url, quote },
        reason: `Citation failed corpus verification (${check.reason})`,
      };
      geminiSetupDecisionCache.set(cacheKey, rejRes);
      return rejRes;
    }
  } else {
    const normCorpus = brain.normalizedTextByRoute.get(url);
    const normQuote = normalizeForCitationMatch(quote);
    if (!normCorpus || !normQuote || !normCorpus.includes(normQuote)) {
      findings.push({
        id: crypto.randomUUID(),
        severity: 'high',
        category: 'citation_leak',
        route: url || '/tools/journal/',
        message: `Rejected ungrounded Gemini capstone citation for ${url || '(empty route)'}`,
        details: { url, quote },
        timestamp: new Date().toISOString(),
      });
      const rejRes = {
        approved: false,
        citation: { url, quote },
        reason: 'Citation failed frozen mentor-brain verification',
      };
      geminiSetupDecisionCache.set(cacheKey, rejRes);
      return rejRes;
    }
  }

  const approvedRes = { approved: true, citation: { url, quote } };
  geminiSetupDecisionCache.set(cacheKey, approvedRes);
  return approvedRes;
}

interface PendingLimitOrder {
  instrument: PropInstrument;
  contracts: number;
  direction: 'LONG' | 'SHORT';
  playbook: string;
  killzone: string;
  entryPrice: number;
  stopPrice: number;
  targetPrice: number;
  placedBarIdx: number;
  checklistPassed: string[];
  citation: { url: string; quote: string };
  notes: string;
}

interface ActivePosition {
  instrument: PropInstrument;
  contracts: number;
  direction: 'LONG' | 'SHORT';
  playbook: string;
  killzone: string;
  entryPrice: number;
  stopPrice: number;
  targetPrice: number;
  entryTimeEt: string;
  maePts: number;
  mfePts: number;
  checklistPassed: string[];
  citation: { url: string; quote: string };
  notes: string;
}

export interface ChallengeSimulationResult {
  challengeId: PropChallengeArchetypeId;
  brainHash: string;
  finalState: PropChallengeState;
  trades: CapstoneTradeRecord[];
  skipped: CapstoneSkippedRecord[];
  monthlySummaries: MonthlyOutcomeSummary[];
  summary: CapstoneRunSummary;
  findings: AuditFinding[];
}

function buildMonthlySummaries(
  trades: readonly CapstoneTradeRecord[],
  sessions: LoadedIntradayWindow['sessions'],
): MonthlyOutcomeSummary[] {
  const months = new Map<string, { days: Set<string>; trades: CapstoneTradeRecord[] }>();
  for (const s of sessions) {
    const m = s.date.slice(0, 7);
    if (!months.has(m)) months.set(m, { days: new Set(), trades: [] });
    months.get(m)!.days.add(s.date);
  }
  for (const t of trades) {
    const m = t.date.slice(0, 7);
    if (!months.has(m)) months.set(m, { days: new Set(), trades: [] });
    months.get(m)!.trades.push(t);
  }

  const out: MonthlyOutcomeSummary[] = [];
  for (const [month, bucket] of Array.from(months.entries()).sort((a, b) =>
    a[0].localeCompare(b[0]),
  )) {
    let wins = 0;
    let losses = 0;
    let netPnlUsd = 0;
    let netR = 0;
    let eq = 0;
    let peak = 0;
    let maxDd = 0;

    for (const t of bucket.trades) {
      if (t.netPnlUsd > 0) wins++;
      else if (t.netPnlUsd < 0) losses++;
      netPnlUsd += t.netPnlUsd;
      netR += t.rRealized;
      eq += t.netPnlUsd;
      peak = Math.max(peak, eq);
      maxDd = Math.max(maxDd, peak - eq);
    }

    out.push({
      month,
      tradingDays: bucket.days.size,
      trades: bucket.trades.length,
      wins,
      losses,
      netPnlUsd: Math.round(netPnlUsd * 100) / 100,
      netR: Math.round(netR * 100) / 100,
      maxDrawdownUsd: Math.round(maxDd * 100) / 100,
    });
  }
  return out;
}

export async function simulateChallengeWindow(params: {
  rulebook?: PropChallengeRulebook;
  challengeId: PropChallengeArchetypeId;
  window: LoadedIntradayWindow;
  brain: FrozenMentorBrain;
  mode: AgentMode;
  corpus?: CorpusStore;
}): Promise<ChallengeSimulationResult> {
  const { challengeId, window, brain, mode, corpus } = params;
  const rulebook = params.rulebook ?? PROP_CHALLENGE_RULEBOOKS[challengeId];
  const instrument: PropInstrument = rulebook.allowedInstruments.includes('MNQ')
    ? 'MNQ'
    : rulebook.allowedInstruments[0];

  let state = createInitialPropState(rulebook);
  const trades: CapstoneTradeRecord[] = [];
  const skipped: CapstoneSkippedRecord[] = [];
  const findings: AuditFinding[] = [];

  for (let sIdx = 0; sIdx < window.sessions.length; sIdx++) {
    if (state.status === 'BREACHED' || state.status === 'PASSED') break;

    const session = window.sessions[sIdx];
    const cursor = new BlindSessionCursor(session, sIdx + 1, 0);
    let pending: PendingLimitOrder | null = null;
    let active: ActivePosition | null = null;
    let tradesToday = 0;

    const settlePosition = (
      pos: ActivePosition,
      bar: OhlcvBar,
      exitPrice: number,
      exitReason: CapstoneTradeRecord['exitReason'],
      tieBreaker?: 'conservative_sl',
      exitSlippagePts = 0,
    ) => {
      const pv = PROP_POINT_VALUE[pos.instrument];
      const sign = pos.direction === 'LONG' ? 1 : -1;
      const grossPnlUsd = (exitPrice - pos.entryPrice) * sign * pv * pos.contracts;
      const commissionUsd = DEFAULT_COMMISSION_RT[pos.instrument] * pos.contracts;
      const slippageUsd = exitSlippagePts * pv * pos.contracts;
      const netPnlUsd = Math.round((grossPnlUsd - commissionUsd) * 100) / 100;
      const riskPts = Math.max(0.25, Math.abs(pos.entryPrice - pos.stopPrice));
      const initialRiskUsd = riskPts * pv * pos.contracts;
      const rRealized = Math.round((netPnlUsd / initialRiskUsd) * 100) / 100;
      const maeR = Math.round((pos.maePts / riskPts) * 100) / 100;
      const mfeR = Math.round((pos.mfePts / riskPts) * 100) / 100;
      const nyInfo = getNyTimeInfo(bar.time);

      const record: CapstoneTradeRecord = {
        id: `cap-${challengeId}-${trades.length + 1}`,
        challengeId,
        phase: state.phase,
        date: session.date,
        entryTimeEt: pos.entryTimeEt,
        exitTimeEt: nyInfo.hhmm,
        instrument: pos.instrument,
        contracts: pos.contracts,
        direction: pos.direction,
        playbook: pos.playbook,
        killzone: pos.killzone,
        entryPrice: pos.entryPrice,
        stopPrice: pos.stopPrice,
        targetPrice: pos.targetPrice,
        exitPrice,
        exitReason,
        ...(tieBreaker ? { tieBreaker } : {}),
        grossPnlUsd: Math.round(grossPnlUsd * 100) / 100,
        commissionUsd: Math.round(commissionUsd * 100) / 100,
        slippageUsd: Math.round(slippageUsd * 100) / 100,
        netPnlUsd,
        rRealized,
        maeR,
        mfeR,
        checklistScore: pos.checklistPassed.length,
        checklistPassed: pos.checklistPassed,
        citedConcepts: [pos.citation.url],
        reviewNotes: `${pos.notes} | Cited: "${pos.citation.quote.slice(0, 120)}"`,
      };
      trades.push(record);
      state = recordClosedTrade(state, {
        date: session.date,
        timestamp: new Date(bar.time * 1000).toISOString(),
        netPnlUsd,
      });
    };

    while (true) {
      const bar = cursor.getCurrentBar();
      const nyInfo = getNyTimeInfo(bar.time);
      const isoTs = new Date(bar.time * 1000).toISOString();

      // 1. Check pending LIMIT fill (0 entry slippage on LIMIT)
      if (!active && pending) {
        if (
          (pending.direction === 'LONG' && bar.low <= pending.stopPrice) ||
          (pending.direction === 'SHORT' && bar.high >= pending.stopPrice)
        ) {
          pending = null;
        } else if (bar.low <= pending.entryPrice && bar.high >= pending.entryPrice) {
          active = {
            instrument: pending.instrument,
            contracts: pending.contracts,
            direction: pending.direction,
            playbook: pending.playbook,
            killzone: pending.killzone,
            entryPrice: pending.entryPrice,
            stopPrice: pending.stopPrice,
            targetPrice: pending.targetPrice,
            entryTimeEt: nyInfo.hhmm,
            maePts: 0,
            mfePts: 0,
            checklistPassed: pending.checklistPassed,
            citation: pending.citation,
            notes: pending.notes,
          };
          pending = null;
          tradesToday += 1;
        } else if (cursor.getCursorIndex() - pending.placedBarIdx >= 6) {
          pending = null;
        }
      }

      // 2. Evaluate open position (intra-bar prop rules + conservative_sl)
      if (active) {
        const adverse =
          active.direction === 'LONG'
            ? Math.max(0, active.entryPrice - bar.low)
            : Math.max(0, bar.high - active.entryPrice);
        const favorable =
          active.direction === 'LONG'
            ? Math.max(0, bar.high - active.entryPrice)
            : Math.max(0, active.entryPrice - bar.low);
        if (adverse > active.maePts) active.maePts = adverse;
        if (favorable > active.mfePts) active.mfePts = favorable;

        const intra = evaluateIntraBarUnrealized(
          state,
          {
            time: bar.time,
            date: session.date,
            timestamp: isoTs,
            minuteEt: nyInfo.minuteOfDay,
            open: bar.open,
            high: bar.high,
            low: bar.low,
            close: bar.close,
          },
          {
            instrument: active.instrument,
            direction: active.direction,
            contracts: active.contracts,
            entryPrice: active.entryPrice,
          },
        );
        state = intra.state;

        if (intra.mustForceFlatten) {
          const closeSide = active.direction === 'LONG' ? 'SELL' : 'BUY';
          const exitFill = applyAdverseSlippage(bar.close, closeSide, DEFAULT_SLIPPAGE_TICKS);
          settlePosition(
            active,
            bar,
            exitFill,
            state.status === 'BREACHED' ? 'SL' : 'FORCE_FLAT',
            undefined,
            DEFAULT_SLIPPAGE_TICKS * NQ_TICK_SIZE,
          );
          active = null;
          if (state.status === 'BREACHED' || state.status === 'PASSED') break;
        } else {
          const hitSl =
            active.direction === 'LONG'
              ? bar.low <= active.stopPrice
              : bar.high >= active.stopPrice;
          const hitTp =
            active.direction === 'LONG'
              ? bar.high >= active.targetPrice
              : bar.low <= active.targetPrice;

          if (hitSl) {
            const closeSide = active.direction === 'LONG' ? 'SELL' : 'BUY';
            const slFill = applyAdverseSlippage(
              active.stopPrice,
              closeSide,
              DEFAULT_SLIPPAGE_TICKS,
            );
            settlePosition(
              active,
              bar,
              slFill,
              'SL',
              hitTp ? 'conservative_sl' : undefined,
              DEFAULT_SLIPPAGE_TICKS * NQ_TICK_SIZE,
            );
            active = null;
            if (state.status === 'BREACHED' || state.status === 'PASSED') break;
          } else if (hitTp) {
            settlePosition(active, bar, active.targetPrice, 'TP', undefined, 0);
            active = null;
            if (state.status === 'BREACHED' || state.status === 'PASSED') break;
          }
        }
      }

      // 3. Evaluate new setup if flat, no pending order, and under daily trade cap (2/day)
      if (!active && !pending && tradesToday < 2 && cursor.hasNext()) {
        const setup = detectDeterministicSmcSetup(
          cursor,
          session.priorHigh,
          session.priorLow,
          session.priorClose,
          brain,
        );

        if (setup) {
          const sizing = computeWholeContractSize({
            state,
            instrument,
            entryPrice: setup.entryPrice,
            stopPrice: setup.stopPrice,
            date: session.date,
            timestamp: isoTs,
            minuteEt: nyInfo.minuteOfDay,
            direction: setup.direction,
          });

          if (sizing.contracts <= 0) {
            skipped.push({
              date: session.date,
              challengeId,
              reason: sizing.skipReason ?? '0 Contracts',
              playbook: setup.playbook,
              killzone: cursor.getCurrentJournalKillzone(),
            });
          } else {
            let approved = true;
            let finalCitation = setup.citation;

            if (mode === 'gemini') {
              const gem = await confirmSetupWithGemini({
                cursor,
                setup,
                state,
                brain,
                corpus,
                findings,
              });
              approved = gem.approved;
              finalCitation = gem.citation;
              if (!approved) {
                skipped.push({
                  date: session.date,
                  challengeId,
                  reason: gem.reason ?? 'Gemini skipped setup',
                  playbook: setup.playbook,
                  killzone: cursor.getCurrentJournalKillzone(),
                });
              }
            }

            if (approved) {
              pending = {
                instrument,
                contracts: sizing.contracts,
                direction: setup.direction,
                playbook: setup.playbook,
                killzone: cursor.getCurrentJournalKillzone(),
                entryPrice: setup.entryPrice,
                stopPrice: setup.stopPrice,
                targetPrice: setup.targetPrice,
                placedBarIdx: cursor.getCursorIndex(),
                checklistPassed: setup.checklistPassed,
                citation: finalCitation,
                notes: setup.notes,
              };
            }
          }
        }
      }

      if (!cursor.advance()) {
        // End of session: flatten any remaining open position
        if (active && state.status !== 'BREACHED' && state.status !== 'PASSED') {
          const closeSide = active.direction === 'LONG' ? 'SELL' : 'BUY';
          const exitFill = applyAdverseSlippage(bar.close, closeSide, DEFAULT_SLIPPAGE_TICKS);
          settlePosition(
            active,
            bar,
            exitFill,
            'EOD',
            undefined,
            DEFAULT_SLIPPAGE_TICKS * NQ_TICK_SIZE,
          );
          active = null;
        }
        break;
      }
    }

    state = closeTradingDay(state, session.date);
  }

  const monthlySummaries = buildMonthlySummaries(trades, window.sessions);
  const wins = trades.filter((t) => t.netPnlUsd > 0).length;
  const winRatePct = trades.length ? Math.round((wins / trades.length) * 1000) / 10 : 0;
  const netPnlUsd = Math.round((state.balanceUsd - rulebook.accountSizeUsd) * 100) / 100;

  const summary: CapstoneRunSummary = {
    challengeId,
    firm: rulebook.firm,
    status: state.status,
    phaseReached: state.phase,
    finalBalanceUsd: state.balanceUsd,
    netPnlUsd,
    totalTrades: trades.length,
    skippedSetups: skipped.length,
    winRatePct,
    bestDaySharePct: state.bestDaySharePct,
    remainingDrawdownUsd: state.remainingDrawdownUsd,
    ...(state.breachReason ? { breachReason: state.breachReason } : {}),
    monthlySummaries,
  };

  return {
    challengeId,
    brainHash: brain.brainHash,
    finalState: state,
    trades,
    skipped,
    monthlySummaries,
    summary,
    findings,
  };
}
