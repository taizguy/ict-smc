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

// Reserved Wave 3 extension interfaces
export interface PropChallengeRulebook {
  firm: string;
  accountSizeUsd: number;
  profitTargetPct: number;
  maxDailyLossPct: number;
  maxTotalDrawdownPct: number;
  minTradingDays?: number;
  rules: string[];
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
