import type { EdgeType, KnowledgeEdge, KnowledgeNode } from '../../data/knowledgeGraphData';
import { readLearnerMastery, type MasteryBand } from './masteryReader';
import {
  loadBrainIndex,
  loadBrainShard,
  normalizeMentorRoute,
  type BrainIndexEntry,
  type BrainShard,
} from './mentorBrainClient';
import {
  loadConfusionMisses,
  loadPendingTeachBack,
  saveConfusionMisses,
  savePendingTeachBack,
  type MentorChatCitation,
  type MentorPageContext,
  type PendingTeachBackState,
} from './mentorContext';
import type { ActiveViewportContext } from './useViewportContext';

export type MentorIntent =
  | 'explain_visual'
  | 'why_principle'
  | 'invalidation_trap'
  | 'compare'
  | 'quiz_me'
  | 'socratic_hint'
  | 'teach_back'
  | 'general';

export interface RelatedConceptPill {
  label: string;
  route: string;
  relation: EdgeType;
}

export interface OfflineQuizCard {
  prompt: string;
  options?: string[];
  answer: string;
  explanation?: string;
}

export interface OfflineBrainReply {
  intent: MentorIntent;
  text: string;
  citations: MentorChatCitation[];
  relatedConcepts: RelatedConceptPill[];
  quiz?: OfflineQuizCard;
  matchedNodeId?: string;
  masteryBand?: MasteryBand;
  teachBackActive?: boolean;
  tier: 'tier1_offline';
  confidence: number;
}

interface ShardDoc {
  id: string;
  route: string;
  title: string;
  heading?: string;
  text: string;
  summary: string;
  rules: string[];
  invalidation?: string;
  mistakes: string[];
  quote: string;
  isVisual: boolean;
  visualId?: string;
  routeBoost: number;
  tokens: string[];
}

interface KgBundle {
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
}

const BM25_K1 = 1.5;
const BM25_B = 0.75;
const PROXIMITY_WINDOW_WORDS = 10;
const DEICTIC_PATTERN = /\b(this|image|diagram|chart|figure|visual|screen|here)\b|یہ|تصویر/i;
const BLIND_METADATA_PATTERN = /\b(?:\d{4}-\d{2}-\d{2}|NQ=F|ES=F|YM=F|RTY=F|EURUSD|GBPUSD|XAUUSD|BTCUSD|USDJPY)\b/gi;

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'do', 'does', 'for', 'from',
  'how', 'in', 'is', 'it', 'of', 'on', 'or', 'that', 'the', 'this', 'to',
  'was', 'what', 'when', 'where', 'which', 'who', 'why', 'will', 'with',
]);

const ICT_SYNONYM_GROUPS: string[][] = [
  ['fvg', 'fair value gap', 'imbalance'],
  ['ifvg', 'inverse fair value gap', 'inverse fvg'],
  ['ob', 'order block', 'orderblock'],
  ['cisd', 'change in state of delivery', 'changing state of delivery', 'csod'],
  ['mss', 'market structure shift'],
  ['bos', 'break of structure'],
  ['choch', 'change of character'],
  ['dol', 'draw on liquidity'],
  ['ce', 'consequent encroachment', '50%'],
  ['smt', 'smart money technique', 'smt divergence'],
  ['ote', 'optimal trade entry', '0.62', '0.705', '0.79'],
  ['pd array', 'premium discount array', 'pd-array'],
  ['killzone', 'kill zone', 'killzones'],
  ['daily bias', 'htf bias', 'directional bias'],
  ['bsl', 'buyside liquidity', 'buy-side liquidity'],
  ['ssl', 'sellside liquidity', 'sell-side liquidity'],
  ['po3', 'power of three', 'amd'],
  ['idm', 'inducement'],
  ['bpr', 'balanced price range'],
];

let kgPromise: Promise<KgBundle> | null = null;

async function loadKnowledgeGraph(): Promise<KgBundle> {
  if (!kgPromise) {
    kgPromise = import('../../data/knowledgeGraphData').then((m) => ({
      nodes: m.KNOWLEDGE_NODES,
      edges: m.KNOWLEDGE_EDGES,
    }));
  }
  return kgPromise;
}

function tokenizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

/** Trim text cleanly at a sentence or word boundary without cutting mid-word. */
export function trimAtWordBoundary(text: string, maxChars: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return clean;
  const budget = Math.max(12, maxChars - 3);
  const slice = clean.slice(0, budget);

  // Prefer a natural sentence end within the last 30% of the budget.
  const minSentenceIdx = Math.floor(budget * 0.7);
  for (let i = slice.length - 1; i >= minSentenceIdx; i--) {
    const ch = slice[i];
    if ((ch === '.' || ch === '!') && (i === slice.length - 1 || /\s/.test(clean[i + 1] || ''))) {
      return slice.slice(0, i + 1).trimEnd();
    }
  }

  const lastSpace = slice.lastIndexOf(' ');
  let trimmed = (lastSpace > 12 ? slice.slice(0, lastSpace) : slice)
    .replace(/[,;:\-–—]+$/g, '')
    .trimEnd();
  while (/\s\w{1,2}$/.test(trimmed) && trimmed.length > 20) {
    trimmed = trimmed
      .replace(/\s\w{1,2}$/, '')
      .replace(/[,;:\-–—]+$/g, '')
      .trimEnd();
  }
  return `${trimmed}...`;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasWholeTerm(haystack: string, term: string): boolean {
  if (!haystack || !term) return false;
  const re = new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(term)}(?=$|[^a-z0-9])`, 'i');
  return re.test(haystack);
}

/** Expand ICT acronyms and synonyms bidirectionally. */
export function expandIctQuery(rawQuery: string): {
  rawTokens: string[];
  expandedTokens: string[];
  expandedPhrases: string[];
} {
  const lower = rawQuery.toLowerCase().replace(/\s+/g, ' ').trim();
  const rawTokens = tokenizeWords(lower);
  const expandedTokens = new Set<string>(rawTokens);
  const expandedPhrases = new Set<string>();

  for (const group of ICT_SYNONYM_GROUPS) {
    const matched = group.some((term) => hasWholeTerm(lower, term));
    if (matched) {
      for (const term of group) {
        expandedPhrases.add(term);
        for (const tok of tokenizeWords(term)) {
          expandedTokens.add(tok);
        }
      }
    }
  }

  return {
    rawTokens,
    expandedTokens: [...expandedTokens],
    expandedPhrases: [...expandedPhrases],
  };
}

function computeBm25Scores(docsTokens: string[][], queryTokens: string[]): number[] {
  const n = docsTokens.length;
  if (n === 0 || queryTokens.length === 0) return new Array(n).fill(0);

  let totalLen = 0;
  for (const tokens of docsTokens) totalLen += tokens.length;
  const avgLen = Math.max(1, totalLen / n);

  const uniqueQ = [...new Set(queryTokens)];
  const idf = new Map<string, number>();
  for (const q of uniqueQ) {
    let df = 0;
    for (const tokens of docsTokens) {
      if (tokens.includes(q)) df++;
    }
    idf.set(q, Math.log(1 + (n - df + 0.5) / (df + 0.5)));
  }

  return docsTokens.map((tokens) => {
    const dl = tokens.length;
    if (dl === 0) return 0;
    const tfMap = new Map<string, number>();
    for (const t of tokens) tfMap.set(t, (tfMap.get(t) || 0) + 1);

    let score = 0;
    for (const q of uniqueQ) {
      const tf = tfMap.get(q) || 0;
      if (tf === 0) continue;
      const termIdf = idf.get(q) || 0;
      const denom = tf + BM25_K1 * (1 - BM25_B + BM25_B * (dl / avgLen));
      score += termIdf * ((tf * (BM25_K1 + 1)) / denom);
    }
    return score;
  });
}

function computeProximityBoost(docTokens: string[], queryTokens: string[]): number {
  if (docTokens.length === 0 || queryTokens.length < 2) return 0;
  const qSet = new Set(queryTokens);
  const hits: Array<{ pos: number; term: string }> = [];

  for (let i = 0; i < docTokens.length; i++) {
    if (qSet.has(docTokens[i])) {
      hits.push({ pos: i, term: docTokens[i] });
    }
  }

  for (let i = 0; i < hits.length; i++) {
    const seen = new Set<string>([hits[i].term]);
    for (let j = i + 1; j < hits.length; j++) {
      if (hits[j].pos - hits[i].pos > PROXIMITY_WINDOW_WORDS) break;
      seen.add(hits[j].term);
      if (seen.size >= 2) return 3.0;
    }
  }
  return 0;
}

function buildDocsFromShard(shard: BrainShard, currentRoute: string): ShardDoc[] {
  const docs: ShardDoc[] = [];
  const normShard = normalizeMentorRoute(shard.route);
  const normCurrent = normalizeMentorRoute(currentRoute);
  const routeBoost = normShard === normCurrent ? 4.5 : 0;

  const extra = shard as BrainShard & {
    coreThesis?: string;
    invalidation?: string;
    commonMistakes?: string[];
    examTraps?: string[];
  };

  for (const concept of shard.concepts || []) {
    const rules = Array.isArray(concept.rules) ? concept.rules : [];
    const mistakes = [
      ...(Array.isArray(extra.commonMistakes) ? extra.commonMistakes : []),
      ...(Array.isArray(extra.examTraps) ? extra.examTraps : []),
    ];
    const summary = concept.summary || extra.coreThesis || shard.title;
    const firstCit = concept.citations?.[0];
    const quote = firstCit?.quote || summary || rules[0] || shard.title;
    const fullText = [
      shard.title,
      concept.term,
      summary,
      ...rules,
      extra.invalidation || '',
      ...mistakes,
      ...(shard.headings || []),
    ].join(' ');

    docs.push({
      id: `${shard.id}:${concept.id}`,
      route: firstCit?.url || shard.route,
      title: shard.title,
      heading: firstCit?.heading || concept.term,
      text: fullText,
      summary,
      rules,
      invalidation: extra.invalidation,
      mistakes,
      quote,
      isVisual: false,
      routeBoost,
      tokens: tokenizeWords(fullText),
    });
  }

  for (const vis of shard.visuals || []) {
    const w2 = vis.wave2Explanation;
    const summary = w2?.summary || vis.caption || '';
    if (!summary) continue;
    const keyEls = Array.isArray(w2?.keyElements) ? w2.keyElements : [];
    const mistakes = Array.isArray(w2?.commonMistakes) ? w2.commonMistakes : [];
    const fullText = [shard.title, vis.caption, summary, ...keyEls, ...mistakes].join(' ');

    docs.push({
      id: `${shard.id}:vis:${vis.elementId}`,
      route: vis.route || shard.route,
      title: shard.title,
      heading: trimAtWordBoundary(vis.caption || 'Diagram', 80),
      text: fullText,
      summary,
      rules: keyEls,
      mistakes,
      quote: vis.caption || summary,
      isVisual: true,
      visualId: vis.elementId,
      routeBoost,
      tokens: tokenizeWords(fullText),
    });
  }

  return docs;
}

function getNodeRoute(node: KnowledgeNode): string {
  if (node.chapterSlug) return `/learn/${node.chapterSlug}/`;
  return node.glossaryPath || node.comparePath || '/tools/knowledge-graph/';
}

function findBestKgMatches(
  nodes: KnowledgeNode[],
  expandedTokens: string[],
  expandedPhrases: string[],
  currentRoute: string,
  topDocRoute?: string,
): KnowledgeNode[] {
  const normCurrent = normalizeMentorRoute(currentRoute);
  const normTop = topDocRoute ? normalizeMentorRoute(topDocRoute) : undefined;
  const slugMatch = normCurrent.match(/^\/learn\/([^/]+)\//)?.[1];
  const topSlugMatch = normTop?.match(/^\/learn\/([^/]+)\//)?.[1];

  const scored = nodes.map((node) => {
    const titleLower = `${node.title} ${node.shortTitle}`.toLowerCase();
    const haystack = `${node.title} ${node.shortTitle} ${node.definition} ${node.invalidation}`.toLowerCase();
    let score = 0;

    if (normTop && normalizeMentorRoute(getNodeRoute(node)) === normTop) {
      score += 6;
    } else if (topSlugMatch && node.chapterSlug === topSlugMatch) {
      score += 6;
    } else if ((!normTop || normTop === normCurrent) && slugMatch && node.chapterSlug === slugMatch) {
      score += 5;
    }

    for (const phrase of expandedPhrases) {
      if (phrase.length >= 2 && hasWholeTerm(haystack, phrase)) {
        score += hasWholeTerm(titleLower, phrase) ? 4 : 3;
      }
    }
    for (const tok of expandedTokens) {
      if (hasWholeTerm(titleLower, tok)) score += 2.5;
      else if (hasWholeTerm(haystack, tok)) score += 1;
    }
    return { node, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.filter((s) => s.score >= 2.5).slice(0, 3).map((s) => s.node);
}

const EDGE_PRIORITY: Record<EdgeType, number> = {
  prereq: 0,
  combines: 1,
  confused: 2,
};

const CONFUSION_RESCUE_PATTERN =
  /\b(just tell me|explain simply|i don'?t know|idk|confused|lost|give me the answer|plain english|simple terms)\b|سمجھ نہیں|آسان/i;
const UNCERTAIN_REPLY_PATTERN = /\b(not sure|maybe|guess|no idea)\b|\?{2,}/i;
const TEACH_BACK_PATTERN =
  /^\/teach\b|\b(teach\s*(?:the\s*)?fox|teach[\s-]?back|quiz me by teach[\s-]?back|let me explain|i(?:'ll| will) explain)\b/i;

function computeIndexExactPinScore(
  entry: BrainIndexEntry,
  rawQuery: string,
  expandedPhrases: string[],
): number {
  const cleanQ = rawQuery.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').replace(/\s+/g, ' ').trim();
  const titleLower = entry.title.toLowerCase();
  const routeSlug = normalizeMentorRoute(entry.route).split('/').filter(Boolean).pop() || '';
  if (cleanQ.length >= 2 && (titleLower === cleanQ || routeSlug.replace(/-/g, ' ') === cleanQ)) {
    return 2;
  }
  for (const phrase of expandedPhrases) {
    if (phrase.length >= 2 && (hasWholeTerm(titleLower, phrase) || hasWholeTerm(routeSlug.replace(/-/g, ' '), phrase))) {
      return 1;
    }
  }
  return 0;
}

function computeDocExactPinScore(
  doc: ShardDoc,
  rawQuery: string,
  expandedPhrases: string[],
): number {
  if (doc.isVisual) return 0;
  const cleanQ = rawQuery.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').replace(/\s+/g, ' ').trim();
  const titleLower = doc.title.toLowerCase();
  const headingLower = (doc.heading || '').toLowerCase();
  if (cleanQ.length >= 2 && (headingLower === cleanQ || titleLower === cleanQ)) {
    return 2;
  }
  for (const phrase of expandedPhrases) {
    if (phrase.length >= 2 && (hasWholeTerm(headingLower, phrase) || hasWholeTerm(titleLower, phrase))) {
      return 1;
    }
  }
  return 0;
}

function buildRelatedConceptPills(
  primaryNode: KnowledgeNode | undefined,
  nodes: KnowledgeNode[],
  edges: KnowledgeEdge[],
): RelatedConceptPill[] {
  if (!primaryNode) return [];
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const pills: RelatedConceptPill[] = [];
  const seen = new Set<string>([primaryNode.id]);

  const sortedEdges = [...edges].sort(
    (a, b) => EDGE_PRIORITY[a.type] - EDGE_PRIORITY[b.type],
  );

  // 1-hop neighbors ordered prereq -> combines -> confused
  const hop1Ids: string[] = [];
  for (const edge of sortedEdges) {
    if (pills.length >= 3) break;
    const neighborId =
      edge.from === primaryNode.id ? edge.to : edge.to === primaryNode.id ? edge.from : null;
    if (!neighborId || seen.has(neighborId)) continue;
    const neighbor = byId.get(neighborId);
    if (!neighbor) continue;
    seen.add(neighborId);
    hop1Ids.push(neighborId);
    pills.push({
      label: neighbor.shortTitle,
      route: getNodeRoute(neighbor),
      relation: edge.type,
    });
  }

  // 2-hop expansion if 1-hop yielded < 2 neighbors
  if (pills.length < 2) {
    for (const h1Id of hop1Ids) {
      if (pills.length >= 3) break;
      for (const edge of sortedEdges) {
        if (pills.length >= 3) break;
        const hop2Id = edge.from === h1Id ? edge.to : edge.to === h1Id ? edge.from : null;
        if (!hop2Id || seen.has(hop2Id)) continue;
        const neighbor = byId.get(hop2Id);
        if (!neighbor) continue;
        seen.add(hop2Id);
        pills.push({
          label: neighbor.shortTitle,
          route: getNodeRoute(neighbor),
          relation: edge.type,
        });
      }
    }
  }

  return pills;
}

const GENERIC_TEACH_WORDS = new Set([
  'price', 'order', 'orders', 'market', 'trade', 'trading', 'setup', 'level',
  'zone', 'candle', 'candles', 'chart', 'time', 'move', 'moves', 'trend',
  'bias', 'high', 'low', 'entry', 'target',
]);
const EXPLICIT_INVALIDATION_PATTERN =
  /\b(invalidat\w*|fail\w*|void\w*|wrong|false|break(?:s|ing)?|broken|violat\w*|negat\w*|cancel\w*|disrespect\w*|without|no\s+displacement|wick\s+only|sweep\s+only|stop(?:ped)?|against)\b/i;
const NEW_QUESTION_OR_COMMAND_PATTERN =
  /[?؟]$|^\s*(?:\/|give me|how|what|why|when|where|explain|compare|hint)\b/i;

/** Determine whether a pending Teach-the-Fox session is stale and should be cleared. */
export function shouldClearPendingTeachBack(
  pending: PendingTeachBackState | null,
  pageContext: MentorPageContext,
  question?: string,
): boolean {
  if (!pending) return false;
  if (pageContext.socraticOnly || pageContext.blindModeActive || pageContext.examLocked) {
    return true;
  }
  const pendingRoute = normalizeMentorRoute(pending.route || pending.conceptRoute);
  const currentRoute = normalizeMentorRoute(pageContext.route);
  if (pendingRoute !== currentRoute) {
    return true;
  }
  if (question && NEW_QUESTION_OR_COMMAND_PATTERN.test(question.trim())) {
    return true;
  }
  return false;
}

interface CompareSideMatch {
  id: string;
  label: string;
  summary: string;
  invalidation?: string;
  route: string;
  title: string;
}

function parseExplicitComparison(rawQuery: string): { sideA: string; sideB: string } | null {
  const stripped = rawQuery
    .trim()
    .replace(/^(?:compare|contrast|what(?:'s| is) the difference between|difference between|explain)\s+/i, '')
    .trim();
  const vsMatch = stripped.match(/^(.+?)\s+(?:vs\.?|versus|compared to|against)\s+(.+?)(?:[?.!]*)$/i);
  if (vsMatch) {
    return { sideA: vsMatch[1].trim(), sideB: vsMatch[2].trim() };
  }
  if (/^(?:compare|contrast|what(?:'s| is) the difference between|difference between)\b/i.test(rawQuery.trim())) {
    const andMatch = stripped.match(/^(.+?)\s+and\s+(.+?)(?:[?.!]*)$/i);
    if (andMatch) {
      return { sideA: andMatch[1].trim(), sideB: andMatch[2].trim() };
    }
  }
  return null;
}

function resolveCompareSide(
  sideText: string,
  nodes: KnowledgeNode[],
  docs: Array<{ doc: ShardDoc; score: number }>,
  excludeId?: string,
): CompareSideMatch | null {
  const cleanSide = sideText
    .toLowerCase()
    .replace(/^(?:a|an|the)\s+/i, '')
    .replace(/[?.!]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleanSide) return null;

  const { expandedTokens, expandedPhrases } = expandIctQuery(cleanSide);

  let bestNode: { node: KnowledgeNode; score: number } | null = null;
  for (const node of nodes) {
    if (excludeId && node.id === excludeId) continue;
    const titleLower = node.title.toLowerCase();
    const shortLower = node.shortTitle.toLowerCase();
    const defLower = node.definition.toLowerCase();
    let score = 0;

    if (shortLower === cleanSide || titleLower === cleanSide) score += 20;
    if (hasWholeTerm(shortLower, cleanSide)) score += 10;
    if (hasWholeTerm(titleLower, cleanSide)) score += 8;

    for (const phrase of expandedPhrases) {
      if (phrase.length < 2) continue;
      if (hasWholeTerm(shortLower, phrase) || hasWholeTerm(titleLower, phrase)) score += 8;
      else if (hasWholeTerm(defLower, phrase)) score += 2;
    }
    for (const tok of expandedTokens) {
      if (hasWholeTerm(shortLower, tok) || hasWholeTerm(titleLower, tok)) score += 3;
      else if (hasWholeTerm(defLower, tok)) score += 1;
    }

    if (/\s+vs\.?\s+|\s+\/\s+/i.test(node.title) || node.shortTitle.includes(' / ')) {
      score -= 8;
    }
    if (!bestNode || score > bestNode.score) {
      bestNode = { node, score };
    }
  }

  if (bestNode && bestNode.score >= 4) {
    return {
      id: bestNode.node.id,
      label: bestNode.node.shortTitle,
      summary: bestNode.node.definition,
      invalidation: bestNode.node.invalidation,
      route: getNodeRoute(bestNode.node),
      title: bestNode.node.title,
    };
  }

  let bestDoc: { doc: ShardDoc; score: number } | null = null;
  for (const item of docs) {
    const d = item.doc;
    if (d.isVisual || (excludeId && d.id === excludeId)) continue;
    const headingLower = (d.heading || '').toLowerCase();
    const titleLower = d.title.toLowerCase();
    const summaryLower = d.summary.toLowerCase();
    let score = 0;

    if (headingLower === cleanSide || titleLower === cleanSide) score += 16;
    if (hasWholeTerm(headingLower, cleanSide) || hasWholeTerm(titleLower, cleanSide)) score += 8;
    for (const phrase of expandedPhrases) {
      if (phrase.length < 2) continue;
      if (hasWholeTerm(headingLower, phrase) || hasWholeTerm(titleLower, phrase)) score += 6;
      else if (hasWholeTerm(summaryLower, phrase)) score += 2;
    }
    for (const tok of expandedTokens) {
      if (hasWholeTerm(headingLower, tok) || hasWholeTerm(titleLower, tok)) score += 2.5;
      else if (hasWholeTerm(summaryLower, tok)) score += 1;
    }
    if (!bestDoc || score > bestDoc.score) {
      bestDoc = { doc: d, score };
    }
  }

  if (bestDoc && bestDoc.score >= 4) {
    return {
      id: bestDoc.doc.id,
      label: bestDoc.doc.heading || bestDoc.doc.title,
      summary: bestDoc.doc.summary,
      invalidation: bestDoc.doc.invalidation || bestDoc.doc.mistakes[0],
      route: bestDoc.doc.route,
      title: bestDoc.doc.title,
    };
  }

  return null;
}

/** Detect the user's coaching intent from question + page/viewport context. */
export function detectMentorIntent(
  question: string,
  pageContext: MentorPageContext,
  viewportContext?: ActiveViewportContext | null,
): MentorIntent {
  if (
    pageContext.socraticOnly ||
    pageContext.pageKind === 'chartlab' ||
    pageContext.pageKind === 'backtest'
  ) {
    return 'socratic_hint';
  }

  const q = question.trim();
  if (TEACH_BACK_PATTERN.test(q)) {
    return 'teach_back';
  }
  if (/\b(quiz|test me|check my|question me|ask me)\b/i.test(q)) {
    return 'quiz_me';
  }
  if (/\b(vs\.?|versus|compare|difference between|contrast)\b/i.test(q)) {
    return 'compare';
  }
  if (/\b(invalidat|fail|fails|failure|trap|mistake|avoid|wrong|stop)\b/i.test(q)) {
    return 'invalidation_trap';
  }
  if (
    (DEICTIC_PATTERN.test(q) && Boolean(viewportContext?.activeVisual)) ||
    /\b(explain|walk through|what is in)\b.*\b(diagram|figure|visual|chart|image)\b/i.test(q)
  ) {
    return 'explain_visual';
  }
  if (/\b(why|principle|mechanics|how does|what causes|what moves)\b/i.test(q)) {
    return 'why_principle';
  }
  return 'general';
}

/** Wrap tickers, numbers, percentages, timeframes, and uppercase ICT acronyms in <bdi dir="ltr"> for Urdu RTL. */
export function wrapUrduLtrTokens(text: string): string {
  const tokenRe =
    /\b(?:[A-Z]{2,6}(?:\/[A-Z]{2,6})?|\d+(?:[.,:/-]\d+)*%?(?:[smhdwSMHDW]|R|ET)?)\b/g;
  return text.replace(tokenRe, (match) => `<bdi dir="ltr">${match}</bdi>`);
}

function sanitizeForBlindMode(text: string, blindModeActive: boolean): string {
  if (!blindModeActive) return text;
  return text.replace(BLIND_METADATA_PATTERN, '[hidden]').replace(/\s{2,}/g, ' ').trim();
}

export async function runOfflineBrain(params: {
  question: string;
  pageContext: MentorPageContext;
  viewportContext?: ActiveViewportContext | null;
}): Promise<OfflineBrainReply> {
  const { question, pageContext, viewportContext } = params;

  if (pageContext.examLocked) {
    savePendingTeachBack(null);
    return {
      intent: 'general',
      text:
        pageContext.locale === 'ur'
          ? 'امتحان جاری ہے — باب وار جائزہ کھولنے کے لیے پہلے اپنا امتحان جمع کرائیں۔'
          : 'Exam in progress — submit your exam first to unlock question-by-question chapter review.',
      citations: [],
      relatedConcepts: [],
      tier: 'tier1_offline',
      confidence: 1,
    };
  }

  let pendingTeachBack = loadPendingTeachBack();
  const isRescue = CONFUSION_RESCUE_PATTERN.test(question);
  const isNewSlashOrCommand = /^\/(teach|quiz|visual|cite|ur)\b/i.test(question.trim());

  if (shouldClearPendingTeachBack(pendingTeachBack, pageContext, question)) {
    savePendingTeachBack(null);
    pendingTeachBack = null;
  }

  const [index, kg] = await Promise.all([loadBrainIndex(), loadKnowledgeGraph()]);
  const mastery = readLearnerMastery({
    route: pageContext.route,
    nodes: kg.nodes,
    examLocked: pageContext.examLocked,
  });

  // Grade active Feynman Teach-the-Fox response if awaiting learner's explanation
  if (pendingTeachBack && !isNewSlashOrCommand && !isRescue) {
    const userExp = expandIctQuery(question);
    const userTextLower = `${question} ${userExp.expandedPhrases.join(' ')}`.toLowerCase();

    const thesisTerms = tokenizeWords(pendingTeachBack.coreThesis).slice(0, 6);
    const thesisTermSet = new Set(thesisTerms);
    const ruleTerms = tokenizeWords(pendingTeachBack.rules.join(' ')).slice(0, 6);
    const distinctInvTerms = tokenizeWords(pendingTeachBack.invalidation || '')
      .filter((t) => t.length >= 4 && !GENERIC_TEACH_WORDS.has(t) && !thesisTermSet.has(t))
      .slice(0, 8);

    const matchedThesis = thesisTerms.filter((t) => hasWholeTerm(userTextLower, t));
    const matchedRules = ruleTerms.filter((t) => hasWholeTerm(userTextLower, t));
    const matchedInv = distinctInvTerms.filter((t) => hasWholeTerm(userTextLower, t));
    const coveredInvalidation = Boolean(
      pendingTeachBack.invalidation &&
        (EXPLICIT_INVALIDATION_PATTERN.test(question) ||
          matchedInv.length >= 2 ||
          (distinctInvTerms.length > 0 && distinctInvTerms.length <= 2 && matchedInv.length >= 1)),
    );

    const nailedParts: string[] = [];
    if (matchedThesis.length > 0) nailedParts.push(`core mechanics (${matchedThesis.slice(0, 3).join(', ')})`);
    if (matchedRules.length > 0) nailedParts.push(`execution rules (${matchedRules.slice(0, 3).join(', ')})`);
    if (coveredInvalidation) {
      nailedParts.push(
        matchedInv.length > 0
          ? `invalidation condition (${matchedInv.slice(0, 3).join(', ')})`
          : 'invalidation condition',
      );
    }

    const missedParts: string[] = [];
    if (matchedThesis.length === 0) missedParts.push(`Core thesis: ${trimAtWordBoundary(pendingTeachBack.coreThesis, 180)}`);
    if (pendingTeachBack.invalidation && !coveredInvalidation) {
      missedParts.push(`Invalidation rule: ${trimAtWordBoundary(pendingTeachBack.invalidation, 180)}`);
    } else if (pendingTeachBack.rules[0] && matchedRules.length === 0) {
      missedParts.push(`Key rule: ${trimAtWordBoundary(pendingTeachBack.rules[0], 180)}`);
    }

    const gradeLines: string[] = [
      `Teach-the-Fox Review — ${pendingTeachBack.conceptTitle}`,
      nailedParts.length > 0
        ? `What You Nailed: You captured ${nailedParts.join(' and ')}.`
        : 'What You Nailed: Good attempt framing the concept in your own words.',
      missedParts.length > 0
        ? `Key Condition You Missed: ${missedParts.join(' · ')}`
        : 'Key Condition You Missed: None — solid coverage of both mechanics and invalidation!',
    ];

    savePendingTeachBack(null);
    const tbNode = pendingTeachBack.nodeId
      ? kg.nodes.find((n) => n.id === pendingTeachBack.nodeId)
      : undefined;
    const tbRelated = buildRelatedConceptPills(tbNode, kg.nodes, kg.edges);

    let gradedText = sanitizeForBlindMode(gradeLines.join('\n\n'), pageContext.blindModeActive);
    if (pageContext.locale === 'ur') gradedText = wrapUrduLtrTokens(gradedText);

    return {
      intent: 'teach_back',
      text: gradedText,
      citations: [
        {
          route: pendingTeachBack.conceptRoute,
          title: pendingTeachBack.conceptTitle,
          quote: trimAtWordBoundary(pendingTeachBack.coreThesis, 200),
        },
      ],
      relatedConcepts: tbRelated,
      ...(tbNode ? { matchedNodeId: tbNode.id } : {}),
      masteryBand: mastery.routeBand,
      teachBackActive: false,
      tier: 'tier1_offline',
      confidence: 1,
    };
  }

  const intent = detectMentorIntent(question, pageContext, viewportContext);
  const effectiveQuery =
    intent === 'teach_back'
      ? question.replace(/^\/teach\s*/i, '').trim() || pageContext.pageTitle
      : question;

  const { rawTokens, expandedTokens, expandedPhrases } = expandIctQuery(
    [
      effectiveQuery,
      DEICTIC_PATTERN.test(effectiveQuery) && viewportContext?.activeVisual
        ? `${viewportContext.activeVisual.title} ${viewportContext.activeVisual.stepLabel || ''}`
        : '',
      DEICTIC_PATTERN.test(effectiveQuery) && viewportContext?.activeHeading
        ? viewportContext.activeHeading
        : '',
    ].join(' '),
  );

  let rankedDocs: Array<{ doc: ShardDoc; score: number }> = [];

  if (index && index.shards.length > 0) {
    const hasDeictic = DEICTIC_PATTERN.test(effectiveQuery);
    const normCurrent = normalizeMentorRoute(pageContext.route);
    const indexDocsTokens = index.shards.map((s) =>
      tokenizeWords(`${s.title} ${s.keywords.join(' ')} ${s.route}`),
    );
    const indexBm25 = computeBm25Scores(indexDocsTokens, expandedTokens);

    const scoredEntries = index.shards.map((entry, idx) => {
      const normEntry = normalizeMentorRoute(entry.route);
      const routeBoost = normEntry === normCurrent ? (hasDeictic ? 5 : 1.5) : 0;
      const pin = !hasDeictic && intent !== 'explain_visual'
        ? computeIndexExactPinScore(entry, effectiveQuery, expandedPhrases)
        : 0;
      return { entry, pin, score: indexBm25[idx] + routeBoost + pin * 4 };
    });
    scoredEntries.sort((a, b) => (b.pin !== a.pin ? b.pin - a.pin : b.score - a.score));

    const candidateFiles = new Set<string>();
    const currentEntry = index.shards.find((s) => normalizeMentorRoute(s.route) === normCurrent);
    if (currentEntry) candidateFiles.add(currentEntry.file);
    for (const item of scoredEntries.slice(0, 4)) {
      candidateFiles.add(item.entry.file);
    }

    const loadedShards = await Promise.all([...candidateFiles].map((f) => loadBrainShard(f)));
    const allDocs: ShardDoc[] = [];
    for (const shard of loadedShards) {
      if (shard) allDocs.push(...buildDocsFromShard(shard, pageContext.route));
    }

    const bm25Scores = computeBm25Scores(
      allDocs.map((d) => d.tokens),
      expandedTokens,
    );

    const scoredDocs = allDocs.map((doc, idx) => {
      const effectiveRouteBoost = hasDeictic || intent === 'explain_visual' ? doc.routeBoost : Math.min(doc.routeBoost, 1.5);
      const pin = !hasDeictic && intent !== 'explain_visual'
        ? computeDocExactPinScore(doc, effectiveQuery, expandedPhrases)
        : 0;
      let score = bm25Scores[idx] + effectiveRouteBoost + computeProximityBoost(doc.tokens, rawTokens) + pin * 4;
      if (!doc.isVisual && intent !== 'explain_visual' && !hasDeictic) {
        score += 1.5;
      }
      if (hasDeictic && viewportContext?.activeVisual) {
        if (doc.visualId && doc.visualId === viewportContext.activeVisual.visualId) {
          score += 8;
        } else if (
          doc.isVisual &&
          viewportContext.activeVisual.title &&
          doc.title.toLowerCase().includes(viewportContext.activeVisual.title.toLowerCase().slice(0, 12))
        ) {
          score += 4;
        }
      }
      if (hasDeictic && viewportContext?.activeHeading) {
        const hToks = tokenizeWords(viewportContext.activeHeading);
        const overlap = hToks.filter((t) => doc.tokens.includes(t)).length;
        score += overlap * 1.2;
      }
      return { doc, pin, score };
    });

    scoredDocs.sort((a, b) => (b.pin !== a.pin ? b.pin - a.pin : b.score - a.score));
    rankedDocs = scoredDocs.map(({ doc, score }) => ({ doc, score }));
  }

  const topDoc = rankedDocs[0]?.doc;
  const secondDoc = rankedDocs.find((d) => d.doc.title !== topDoc?.title)?.doc;
  const topScore = rankedDocs[0]?.score || 0;

  const kgMatches = findBestKgMatches(
    kg.nodes,
    expandedTokens,
    expandedPhrases,
    pageContext.route,
    intent === 'explain_visual' ? pageContext.route : topDoc?.route,
  );
  let primaryNode = kgMatches[0];
  if (intent === 'explain_visual' && primaryNode) {
    const currentSlug = normalizeMentorRoute(pageContext.route).match(/^\/learn\/([^/]+)\//)?.[1];
    const visualTitle = viewportContext?.activeVisual?.title || '';
    const visualTokens = tokenizeWords(visualTitle);
    const matchesChapter = Boolean(currentSlug && primaryNode.chapterSlug === currentSlug);
    const matchesVisualTitle = visualTokens.some((tok) =>
      hasWholeTerm(`${primaryNode!.title} ${primaryNode!.shortTitle}`, tok),
    );
    if (!matchesChapter && !matchesVisualTitle) {
      primaryNode = undefined;
    }
  }
  const relatedConcepts = buildRelatedConceptPills(primaryNode, kg.nodes, kg.edges);

  const citations: MentorChatCitation[] = [];
  const seenRoutes = new Set<string>();
  for (const item of rankedDocs) {
    if (citations.length >= 3) break;
    if (seenRoutes.has(item.doc.route)) continue;
    seenRoutes.add(item.doc.route);
    citations.push({
      route: item.doc.route,
      title: item.doc.title,
      quote: trimAtWordBoundary(item.doc.quote, 200),
      heading: item.doc.heading,
    });
  }
  if (citations.length === 0 && primaryNode) {
    citations.push({
      route: getNodeRoute(primaryNode),
      title: primaryNode.title,
      quote: primaryNode.definition,
      heading: primaryNode.shortTitle,
    });
  }

  const confusionMisses = loadConfusionMisses();
  let rescueDirect = isRescue || confusionMisses >= 2;
  if (isRescue) {
    saveConfusionMisses(0);
  } else if (mastery.routeBand === 'advanced' && UNCERTAIN_REPLY_PATTERN.test(question)) {
    const nextMisses = confusionMisses + 1;
    saveConfusionMisses(nextMisses);
    if (nextMisses >= 2) {
      rescueDirect = true;
      saveConfusionMisses(0);
    }
  }
  const effectiveBand: MasteryBand = rescueDirect ? 'beginner' : mastery.routeBand;

  let quiz: OfflineQuizCard | undefined;
  let teachBackActive = false;
  const lines: string[] = [];

  if (intent === 'teach_back') {
    const conceptTitle = primaryNode?.shortTitle || topDoc?.heading || topDoc?.title || pageContext.pageTitle;
    const conceptRoute = topDoc?.route || (primaryNode ? getNodeRoute(primaryNode) : pageContext.route);
    const coreThesis = topDoc?.summary || primaryNode?.definition || pageContext.pageTitle;
    const invalidation = primaryNode?.invalidation || topDoc?.invalidation || topDoc?.mistakes[0];
    const rules = topDoc?.rules || [];

    const state: PendingTeachBackState = {
      route: normalizeMentorRoute(pageContext.route),
      conceptTitle,
      conceptRoute,
      ...(primaryNode ? { nodeId: primaryNode.id } : {}),
      coreThesis,
      ...(invalidation ? { invalidation } : {}),
      rules,
      expectedTerms: tokenizeWords(`${coreThesis} ${invalidation || ''} ${rules.join(' ')}`).slice(0, 12),
    };
    savePendingTeachBack(state);
    teachBackActive = true;

    lines.push(`Teach-the-Fox Mode — ${conceptTitle}`);
    lines.push(
      `Explain ${conceptTitle} to me in 1–2 sentences: how does it work, and what invalidates it?`,
    );
  } else if (intent === 'explain_visual' && viewportContext?.activeVisual) {
    const v = viewportContext.activeVisual;
    const visualSummary =
      v.wave2Explanation ||
      rankedDocs.find((d) => d.doc.isVisual)?.doc.summary ||
      topDoc?.summary ||
      'Inspect the structural sequence shown in this diagram.';
    lines.push(`Visual Breakdown — ${v.title}`);
    if (v.stepLabel) lines.push(`Active Step: ${v.stepLabel}`);
    lines.push(trimAtWordBoundary(visualSummary, 320));
    const inv = primaryNode?.invalidation || topDoc?.invalidation || topDoc?.mistakes[0];
    if (inv) lines.push(`Invalidation Rule: ${trimAtWordBoundary(inv, 180)}`);
  } else if (intent === 'socratic_hint') {
    const rule =
      primaryNode?.definition ||
      topDoc?.rules[0] ||
      topDoc?.summary ||
      'Anchor your analysis to HTF draw on liquidity, session timing, and clean displacement.';
    const inv =
      primaryNode?.invalidation ||
      topDoc?.invalidation ||
      'Check whether candle bodies confirm or reject the level before committing.';
    lines.push('Socratic Desk Coach (Rules & Hints Only)');
    lines.push(`1. Structure Check: ${trimAtWordBoundary(rule, 200)} — What does the current bar sequence confirm?`);
    lines.push(`2. Invalidation Check: ${trimAtWordBoundary(inv, 200)} — Where would your thesis be objectively wrong?`);
  } else if (intent === 'quiz_me') {
    if (primaryNode?.recall) {
      const r = primaryNode.recall;
      quiz = {
        prompt: r.prompt,
        options: [...r.options],
        answer: r.options[r.correctIndex],
        explanation: r.explanation,
      };
      lines.push(`Quick Recall Check — ${primaryNode.shortTitle}`);
      lines.push(r.prompt);
    } else if (topDoc) {
      const ans = topDoc.rules[0] || topDoc.summary;
      quiz = {
        prompt: `What is the core rule for ${topDoc.heading || topDoc.title}?`,
        answer: trimAtWordBoundary(ans, 220),
        explanation: topDoc.invalidation || topDoc.mistakes[0],
      };
      lines.push(`Quick Recall Check — ${topDoc.title}`);
      lines.push(quiz.prompt);
    } else {
      lines.push('No curriculum quiz prompt matched that term yet. Try asking about FVG, MSS, or Breaker Block.');
    }
  } else if (intent === 'compare') {
    const explicitPair = parseExplicitComparison(effectiveQuery);
    const sideA = explicitPair ? resolveCompareSide(explicitPair.sideA, kg.nodes, rankedDocs) : null;
    const sideB = explicitPair
      ? resolveCompareSide(explicitPair.sideB, kg.nodes, rankedDocs, sideA?.id)
      : null;

    if (sideA && sideB) {
      lines.push(`Side-by-Side: ${sideA.label} vs ${sideB.label}`);
      lines.push(
        `• ${sideA.label}: ${trimAtWordBoundary(sideA.summary, 180)}${sideA.invalidation ? ` (Invalidation: ${trimAtWordBoundary(sideA.invalidation, 140)})` : ''}`,
      );
      lines.push(
        `• ${sideB.label}: ${trimAtWordBoundary(sideB.summary, 180)}${sideB.invalidation ? ` (Invalidation: ${trimAtWordBoundary(sideB.invalidation, 140)})` : ''}`,
      );
      for (const side of [sideA, sideB]) {
        if (citations.length < 4 && !citations.some((c) => normalizeMentorRoute(c.route) === normalizeMentorRoute(side.route))) {
          citations.push({
            route: side.route,
            title: side.title,
            quote: trimAtWordBoundary(side.summary, 200),
            heading: side.label,
          });
        }
      }
    } else {
      const confusedEdge = !explicitPair && primaryNode
        ? kg.edges.find(
            (e) =>
              e.type === 'confused' &&
              (e.from === primaryNode.id || e.to === primaryNode.id),
          )
        : undefined;
      const confusedPartner = confusedEdge
        ? kg.nodes.find(
            (n) => n.id === (confusedEdge.from === primaryNode!.id ? confusedEdge.to : confusedEdge.from),
          )
        : undefined;
      const nodeA = primaryNode;
      const nodeB = confusedPartner || kgMatches[1];

      if (nodeA && nodeB) {
        lines.push(`Side-by-Side: ${nodeA.shortTitle} vs ${nodeB.shortTitle}`);
        lines.push(`• ${nodeA.shortTitle}: ${nodeA.definition} (Invalidation: ${nodeA.invalidation})`);
        lines.push(`• ${nodeB.shortTitle}: ${nodeB.definition} (Invalidation: ${nodeB.invalidation})`);
      } else if (topDoc && secondDoc) {
        lines.push(`Side-by-Side: ${topDoc.title} vs ${secondDoc.title}`);
        lines.push(`• ${topDoc.title}: ${trimAtWordBoundary(topDoc.summary, 180)}`);
        lines.push(`• ${secondDoc.title}: ${trimAtWordBoundary(secondDoc.summary, 180)}`);
      } else if (topDoc) {
        lines.push(`${topDoc.title}: ${trimAtWordBoundary(topDoc.summary, 240)}`);
      }
    }
  } else if (intent === 'invalidation_trap') {
    const inv =
      primaryNode?.invalidation ||
      topDoc?.invalidation ||
      'A decisive body close beyond the structural invalidation edge voids the setup.';
    const mistake =
      topDoc?.mistakes[0] ||
      'Entering on wick probes or against HTF draw without displacement.';
    lines.push(`Invalidation & Trap Guard — ${primaryNode?.shortTitle || topDoc?.title || 'Curriculum Rule'}`);
    lines.push(`Invalidation Trigger: ${trimAtWordBoundary(inv, 220)}`);
    lines.push(`Common Mistake to Avoid: ${trimAtWordBoundary(mistake, 220)}`);
  } else if (intent === 'why_principle') {
    const primaryMatchesTopDoc = Boolean(
      primaryNode &&
        topDoc &&
        normalizeMentorRoute(getNodeRoute(primaryNode)) === normalizeMentorRoute(topDoc.route),
    );
    const core =
      primaryMatchesTopDoc || !topDoc
        ? primaryNode?.definition || topDoc?.summary
        : topDoc.summary || primaryNode?.definition;
    const trap =
      primaryMatchesTopDoc || !topDoc
        ? primaryNode?.invalidation || topDoc?.mistakes[0]
        : topDoc.invalidation || topDoc.mistakes[0] || primaryNode?.invalidation;
    if (core) {
      if (effectiveBand === 'advanced') {
        lines.push(`Trap Check (${primaryNode?.shortTitle || topDoc?.title || 'Concept'}): ${trimAtWordBoundary(trap || core, 220)}`);
        lines.push('What structural condition invalidates this setup before entry? (Say "explain simply" for a direct breakdown.)');
      } else if (effectiveBand === 'developing') {
        lines.push(`Core Principle: ${trimAtWordBoundary(core, 220)}`);
        lines.push(`Quick Check: Based on this rule, what invalidates ${primaryNode?.shortTitle || topDoc?.title || 'this setup'}?`);
      } else {
        lines.push(`Core Principle: ${trimAtWordBoundary(core, 240)}`);
        if (trap) lines.push(`Why Traders Get Trapped: ${trimAtWordBoundary(trap, 220)}`);
        if (relatedConcepts.length > 0) {
          lines.push(`Connected Concepts: ${relatedConcepts.map((c) => c.label).join(' · ')}`);
        }
      }
    }
  } else {
    // general
    const core = topDoc?.summary || primaryNode?.definition;
    if (core) {
      const inv = primaryNode?.invalidation || topDoc?.invalidation || topDoc?.mistakes[0];
      if (effectiveBand === 'advanced') {
        lines.push(`Trap Check (${primaryNode?.shortTitle || topDoc?.title || 'LearnSMC'}): ${trimAtWordBoundary(inv || core, 220)}`);
        lines.push('Before acting on this, what invalidation edge must hold? (Say "explain simply" for a direct summary.)');
      } else if (effectiveBand === 'developing') {
        lines.push(`Core Takeaway (${primaryNode?.shortTitle || topDoc?.title || 'LearnSMC'}): ${trimAtWordBoundary(core, 220)}`);
        lines.push(`Check Your Read: What would invalidate ${primaryNode?.shortTitle || topDoc?.title || 'this setup'}?`);
      } else {
        lines.push(`Core Takeaway (${primaryNode?.shortTitle || topDoc?.title || 'LearnSMC'}): ${trimAtWordBoundary(core, 240)}`);
        if (topDoc?.rules[0]) {
          lines.push(`Key Rule: ${trimAtWordBoundary(topDoc.rules[0], 200)}`);
        }
        if (inv) {
          lines.push(`Watch-Out / Invalidation: ${trimAtWordBoundary(inv, 180)}`);
        }
      }
    }
  }

  if (lines.length === 0) {
    lines.push(
      pageContext.locale === 'ur'
        ? 'کوئی متعلقہ نصابی نوٹ نہیں ملا۔ کسی ICT/SMC اصطلاح کے ساتھ دوبارہ کوشش کریں۔'
        : 'No matching curriculum notes found. Try rephrasing with an ICT/SMC term.',
    );
  } else {
    const prefix =
      pageContext.locale === 'ur'
        ? 'LearnSMC کے آف لائن نصابی انڈیکس سے براہِ راست جواب دیا گیا۔'
        : "Answered directly from LearnSMC's offline curriculum index.";
    lines.push(prefix);
  }

  let finalText = sanitizeForBlindMode(lines.join('\n\n'), pageContext.blindModeActive);
  if (pageContext.locale === 'ur') {
    finalText = wrapUrduLtrTokens(finalText);
  }

  const confidence = Math.min(1, Number((topScore / 12 + (primaryNode ? 0.25 : 0)).toFixed(2)));

  return {
    intent,
    text: finalText,
    citations,
    relatedConcepts,
    ...(quiz ? { quiz } : {}),
    ...(primaryNode ? { matchedNodeId: primaryNode.id } : {}),
    masteryBand: effectiveBand,
    ...(teachBackActive ? { teachBackActive: true } : {}),
    tier: 'tier1_offline',
    confidence,
  };
}
