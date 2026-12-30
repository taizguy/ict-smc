export type AgentMode = 'deterministic' | 'gemini';

export type Locale = 'en' | 'ur';

export type CrawlScope =
  | 'curriculum'
  | 'reference'
  | 'visuals'
  | 'kg'
  | 'delivery'
  | 'chartlab'
  | 'backtest'
  | 'journal'
  | 'exams'
  | 'capstone'
  | 'mentor'
  | 'all';

export interface VerbatimCitation {
  url: string;
  heading?: string;
  quote: string;
  capturedAt: string;
}

export interface VisualInventoryItem {
  elementId: string;
  route: string;
  type: 'svg' | 'canvas' | 'img' | 'interactive';
  selector: string;
  caption?: string;
  domHash: string;
  hasStepControls?: boolean;
  wave2Explanation?: {
    summary: string;
    keyElements: string[];
    commonMistakes: string[];
    verifiedAt: string;
    source?: AgentMode;
  };
}

export interface BrainConcept {
  id: string;
  term: string;
  summary: string;
  rules: string[];
  prerequisites: string[];
  citations: VerbatimCitation[];
}

export interface BrainShard {
  schemaVersion: 1;
  id: string;
  kind: 'chapter' | 'reference' | 'lab';
  locale: Locale;
  route: string;
  title: string;
  contentHash: string;
  learnedAt: string;
  rawTextLength: number;
  headings: string[];
  concepts: BrainConcept[];
  visuals: VisualInventoryItem[];
  rawTextForVerification?: never;
}

export interface BrainIndex {
  schemaVersion: 1;
  generatedAt: string;
  brainHash: string;
  targetUrl: string;
  totalChapters: number;
  masteredChapters: number;
  shards: Array<{
    id: string;
    kind: BrainShard['kind'];
    locale: Locale;
    route: string;
    title: string;
    file: string;
    contentHash: string;
    keywords: string[];
    visualCount: number;
  }>;
}

export type AuditSeverity = 'critical' | 'high' | 'medium' | 'low';

export type AuditCategory =
  | 'ui_bug'
  | 'console_error'
  | 'network_error'
  | 'state_sync'
  | 'curriculum_gap'
  | 'citation_leak'
  | 'layout_overflow'
  | 'tofu_glyph';

export interface AuditFinding {
  id: string;
  severity: AuditSeverity;
  category: AuditCategory;
  route: string;
  message: string;
  details?: Record<string, unknown>;
  screenshotPath?: string;
  timestamp: string;
}

export interface MasterySnapshot {
  afterRoute: string;
  readCount: number;
  profilePercent: number | null;
  timestamp: string;
}

export interface RunCheckpoint {
  runId: string;
  targetUrl: string;
  mode: AgentMode;
  locale: Locale;
  startedAt: string;
  updatedAt: string;
  storageStatePath: string;
  completedRoutes: string[];
  failedRoutes: string[];
  masterySnapshots: MasterySnapshot[];
  wave2?: {
    visualsInspected?: number;
    labsCompleted?: string[];
    labSummaries?: LabRunSummary[];
    examSummaries?: ExamRunSummary[];
  };
  wave3?: {
    capstoneSummary?: CapstoneRunSummary;
  };
}

export interface AgentConfig {
  targetUrl: string;
  mode: AgentMode;
  locale: Locale;
  runId: string;
  resume: boolean;
  incremental: boolean;
  only: CrawlScope;
  chapter?: string;
  limit?: number;
  headed: boolean;
  failOnCritical: boolean;
  capstoneDays: number;
  capstoneStart?: string;
  withCapstone: boolean;
  agentRoot: string;
  runsDir: string;
  runDir: string;
  checkpointPath: string;
  storageStatePath: string;
  localStorageDumpPath: string;
  screenshotsDir: string;
  visualsDir: string;
  visitedCorpusPath: string;
  findingsPath: string;
  brainDir: string;
}

export interface CorpusSection {
  heading: string;
  text: string;
}

export interface VisitedCorpusEntry {
  route: string;
  url: string;
  visitedAt: string;
  contentHash: string;
  normalizedText: string;
  headings: string[];
  sections: CorpusSection[];
}

export interface VisitedCorpusFile {
  schemaVersion: 1;
  runId: string;
  updatedAt: string;
  routes: Record<string, VisitedCorpusEntry>;
}

export interface RenderedDomVisual {
  tagName: string;
  id?: string;
  dataAttr?: string;
  role?: string;
  ariaLabel?: string;
  caption?: string;
  selector: string;
  outerHtmlSample: string;
  hasStepControls: boolean;
  hasCanvas: boolean;
  hasSvg: boolean;
  hasImg: boolean;
}

export interface RenderedDomDefinition {
  term: string;
  summary: string;
  heading?: string;
  quote: string;
}

export interface RenderedDomSnapshot {
  route: string;
  url: string;
  locale: Locale;
  kind: BrainShard['kind'];
  id: string;
  title: string;
  rawText: string;
  headings: string[];
  sections: CorpusSection[];
  definitions: RenderedDomDefinition[];
  takeaways: string[];
  rules: string[];
  visuals: RenderedDomVisual[];
}

// Wave 2 result contracts
export interface VisualInspectionResult {
  elementId: string;
  route: string;
  screenshots: string[];
  stepCountVerified: number;
  updatedBetweenSteps: boolean;
  explanation: NonNullable<VisualInventoryItem['wave2Explanation']>;
}

export interface LabRunSummary {
  labId: 'chartlab' | 'backtest' | 'delivery-suite' | 'knowledge-graph' | 'journal';
  route: string;
  completedAt: string;
  passed?: boolean;
  metrics: Record<string, number | string | boolean>;
  notes?: string[];
}

export interface ExamQuestionAttempt {
  questionId: string;
  question: string;
  chosenIndex: number;
  correct: boolean;
  citedRoutes?: string[];
}

export interface ExamRunSummary {
  examId?: string;
  examSlug: string;
  route: string;
  attemptedAt: string;
  score: number;
  passed: boolean;
  totalQuestions: number;
  correctCount: number;
  retryCount?: number;
  attempts?: ExamQuestionAttempt[];
}

// Wave 3 Prop Firm Capstone contracts
export type PropChallengeArchetypeId =
  | 'intraday-trailing-50k'
  | 'eod-trailing-50k'
  | 'static-1step-100k'
  | 'classic-2step-100k'
  | 'micro-consistency-25k';

export type PropInstrument = 'MNQ' | 'NQ' | 'MES' | 'ES';
export type PropDrawdownMode = 'intraday_trailing' | 'eod_trailing' | 'static';
export type PropChallengeStatus = 'ACTIVE' | 'PHASE_2' | 'PASSED' | 'BREACHED';

export interface PropScalingTier {
  minProfitUsd: number;
  maxContracts: number;
}

export interface PropChallengeRulebook {
  id: PropChallengeArchetypeId;
  name: string;
  firm: string;
  accountSizeUsd: number;
  profitTargetPct: number;
  profitTargetUsd: number;
  phase2ProfitTargetPct?: number;
  phase2ProfitTargetUsd?: number;
  drawdownMode: PropDrawdownMode;
  maxTotalDrawdownPct: number;
  maxTotalDrawdownUsd: number;
  trailingLockBalanceUsd?: number;
  maxDailyLossPct: number;
  maxDailyLossUsd: number;
  minTradingDays: number;
  consistencyCapPct?: number;
  allowedInstruments: PropInstrument[];
  maxRiskPerTradeUsd?: number;
  scalingLadder?: PropScalingTier[];
  mandatoryFlatMinuteEt?: number;
  requireStopLoss: boolean;
  rules: string[];
}

export interface PropRuleEvent {
  timestamp: string;
  date: string;
  type:
    | 'ORDER_REJECTED'
    | 'DAILY_LOCKOUT'
    | 'FORCE_FLATTEN'
    | 'FLOOR_LOCKED'
    | 'PHASE_ADVANCED'
    | 'PASSED'
    | 'BREACHED';
  reason: string;
  details?: Record<string, unknown>;
}

export interface PropChallengeState {
  rulebook: PropChallengeRulebook;
  phase: 1 | 2;
  status: PropChallengeStatus;
  breachReason?: string;
  breachedAt?: string;
  passedAt?: string;
  phase1CompletedAt?: string;
  balanceUsd: number;
  equityUsd: number;
  highWaterMarkUsd: number;
  drawdownFloorUsd: number;
  remainingDrawdownUsd: number;
  currentDate: string;
  dailyStartBalanceUsd: number;
  dailyRealizedPnlUsd: number;
  dailyLockedOut: boolean;
  dailyLockoutDate?: string;
  tradingDays: string[];
  dailyPnlByDate: Record<string, number>;
  bestDaySharePct: number;
  totalTrades: number;
  events: PropRuleEvent[];
}

export interface CapstoneTradeRecord {
  id: string;
  challengeId: PropChallengeArchetypeId;
  phase: 1 | 2;
  date: string;
  entryTimeEt: string;
  exitTimeEt: string;
  instrument: PropInstrument;
  contracts: number;
  direction: 'LONG' | 'SHORT';
  playbook: string;
  killzone: string;
  entryPrice: number;
  stopPrice: number;
  targetPrice: number;
  exitPrice: number;
  exitReason: 'TP' | 'SL' | 'FORCE_FLAT' | 'EOD';
  tieBreaker?: 'conservative_sl';
  grossPnlUsd: number;
  commissionUsd: number;
  slippageUsd: number;
  netPnlUsd: number;
  rRealized: number;
  maeR: number;
  mfeR: number;
  checklistScore: number;
  checklistPassed: string[];
  citedConcepts: string[];
  reviewNotes: string;
}

export interface CapstoneSkippedRecord {
  date: string;
  challengeId: PropChallengeArchetypeId;
  reason: string;
  playbook?: string;
  killzone?: string;
}

export interface MonthlyOutcomeSummary {
  month: string;
  tradingDays: number;
  trades: number;
  wins: number;
  losses: number;
  netPnlUsd: number;
  netR: number;
  maxDrawdownUsd: number;
}

export interface CapstoneRunSummary {
  challengeId: PropChallengeArchetypeId;
  firm: string;
  status: PropChallengeStatus;
  phaseReached: 1 | 2;
  finalBalanceUsd: number;
  netPnlUsd: number;
  totalTrades: number;
  skippedSetups: number;
  winRatePct: number;
  bestDaySharePct: number;
  remainingDrawdownUsd: number;
  breachReason?: string;
  monthlySummaries: MonthlyOutcomeSummary[];
  journalExportPath?: string;
}

export interface CapstoneJournalEntry {
  id: string;
  date: string;
  asset: string;
  direction: 'LONG' | 'SHORT';
  playbook: string;
  rRealized: number;
  ruleCompliance: boolean;
  citedConcepts: string[];
  reviewNotes: string;
}
