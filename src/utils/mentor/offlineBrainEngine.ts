import type { EdgeType, KnowledgeEdge, KnowledgeNode } from '../../data/knowledgeGraphData';
import {
  loadBrainIndex,
  loadBrainShard,
  normalizeMentorRoute,
  type BrainShard,
} from './mentorBrainClient';
import type { MentorChatCitation, MentorPageContext } from './mentorContext';
import type { ActiveViewportContext } from './useViewportContext';

export type MentorIntent =
  | 'explain_visual'
  | 'why_principle'
  | 'invalidation_trap'
  | 'compare'
  | 'quiz_me'
  | 'socratic_hint'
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

function truncateText(text: string, maxChars: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, Math.max(0, maxChars - 1)).trimEnd()}…`;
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
      heading: truncateText(vis.caption || 'Diagram', 80),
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

function buildRelatedConceptPills(
  primaryNode: KnowledgeNode | undefined,
  nodes: KnowledgeNode[],
  edges: KnowledgeEdge[],
): RelatedConceptPill[] {
  if (!primaryNode) return [];
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const pills: RelatedConceptPill[] = [];
  const seen = new Set<string>([primaryNode.id]);

  for (const edge of edges) {
    if (pills.length >= 3) break;
    const neighborId =
      edge.from === primaryNode.id ? edge.to : edge.to === primaryNode.id ? edge.from : null;
    if (!neighborId || seen.has(neighborId)) continue;
    const neighbor = byId.get(neighborId);
    if (!neighbor) continue;
    seen.add(neighborId);
    pills.push({
      label: neighbor.shortTitle,
      route: getNodeRoute(neighbor),
      relation: edge.type,
    });
  }

  return pills;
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

  const intent = detectMentorIntent(question, pageContext, viewportContext);
  const { rawTokens, expandedTokens, expandedPhrases } = expandIctQuery(
    [
      question,
      DEICTIC_PATTERN.test(question) && viewportContext?.activeVisual
        ? `${viewportContext.activeVisual.title} ${viewportContext.activeVisual.stepLabel || ''}`
        : '',
      DEICTIC_PATTERN.test(question) && viewportContext?.activeHeading
        ? viewportContext.activeHeading
        : '',
    ].join(' '),
  );

  const [index, kg] = await Promise.all([loadBrainIndex(), loadKnowledgeGraph()]);

  let rankedDocs: Array<{ doc: ShardDoc; score: number }> = [];

  if (index && index.shards.length > 0) {
    const hasDeictic = DEICTIC_PATTERN.test(question);
    const normCurrent = normalizeMentorRoute(pageContext.route);
    const indexDocsTokens = index.shards.map((s) =>
      tokenizeWords(`${s.title} ${s.keywords.join(' ')} ${s.route}`),
    );
    const indexBm25 = computeBm25Scores(indexDocsTokens, expandedTokens);

    const scoredEntries = index.shards.map((entry, idx) => {
      const normEntry = normalizeMentorRoute(entry.route);
      const routeBoost = normEntry === normCurrent ? (hasDeictic ? 5 : 1.5) : 0;
      const titleBoost = expandedPhrases.some((p) => p.length >= 3 && hasWholeTerm(entry.title, p)) ? 4 : 0;
      return { entry, score: indexBm25[idx] + routeBoost + titleBoost };
    });
    scoredEntries.sort((a, b) => b.score - a.score);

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

    rankedDocs = allDocs.map((doc, idx) => {
      const effectiveRouteBoost = hasDeictic || intent === 'explain_visual' ? doc.routeBoost : Math.min(doc.routeBoost, 1.5);
      let score = bm25Scores[idx] + effectiveRouteBoost + computeProximityBoost(doc.tokens, rawTokens);
      if (!doc.isVisual && intent !== 'explain_visual' && !hasDeictic) {
        score += 1.5;
      }
      const titleAndHeading = `${doc.title} ${doc.heading || ''}`;
      if (expandedPhrases.some((p) => p.length >= 3 && hasWholeTerm(titleAndHeading, p))) {
        score += 4.0;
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
      return { doc, score };
    });

    rankedDocs.sort((a, b) => b.score - a.score);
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
      quote: truncateText(item.doc.quote, 200),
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

  let quiz: OfflineQuizCard | undefined;
  const lines: string[] = [];

  if (intent === 'explain_visual' && viewportContext?.activeVisual) {
    const v = viewportContext.activeVisual;
    const visualSummary =
      v.wave2Explanation ||
      rankedDocs.find((d) => d.doc.isVisual)?.doc.summary ||
      topDoc?.summary ||
      'Inspect the structural sequence shown in this diagram.';
    lines.push(`Visual Breakdown — ${v.title}`);
    if (v.stepLabel) lines.push(`Active Step: ${v.stepLabel}`);
    lines.push(truncateText(visualSummary, 320));
    const inv = primaryNode?.invalidation || topDoc?.invalidation || topDoc?.mistakes[0];
    if (inv) lines.push(`Invalidation Rule: ${truncateText(inv, 180)}`);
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
    lines.push(`1. Structure Check: ${truncateText(rule, 200)} — What does the current bar sequence confirm?`);
    lines.push(`2. Invalidation Check: ${truncateText(inv, 200)} — Where would your thesis be objectively wrong?`);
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
        answer: truncateText(ans, 220),
        explanation: topDoc.invalidation || topDoc.mistakes[0],
      };
      lines.push(`Quick Recall Check — ${topDoc.title}`);
      lines.push(quiz.prompt);
    } else {
      lines.push('No curriculum quiz prompt matched that term yet. Try asking about FVG, MSS, or Breaker Block.');
    }
  } else if (intent === 'compare') {
    const confusedEdge = primaryNode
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
      lines.push(`• ${topDoc.title}: ${truncateText(topDoc.summary, 180)}`);
      lines.push(`• ${secondDoc.title}: ${truncateText(secondDoc.summary, 180)}`);
    } else if (topDoc) {
      lines.push(`${topDoc.title}: ${truncateText(topDoc.summary, 240)}`);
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
    lines.push(`Invalidation Trigger: ${truncateText(inv, 220)}`);
    lines.push(`Common Mistake to Avoid: ${truncateText(mistake, 220)}`);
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
      lines.push(`Core Principle: ${truncateText(core, 240)}`);
      if (trap) lines.push(`Why Traders Get Trapped: ${truncateText(trap, 220)}`);
      if (relatedConcepts.length > 0) {
        lines.push(`Connected Concepts: ${relatedConcepts.map((c) => c.label).join(' · ')}`);
      }
    }
  } else {
    // general
    const core = topDoc?.summary || primaryNode?.definition;
    if (core) {
      lines.push(`Core Takeaway (${primaryNode?.shortTitle || topDoc?.title || 'LearnSMC'}): ${truncateText(core, 240)}`);
      if (topDoc?.rules[0]) {
        lines.push(`Key Rule: ${truncateText(topDoc.rules[0], 200)}`);
      }
      const inv = primaryNode?.invalidation || topDoc?.invalidation || topDoc?.mistakes[0];
      if (inv) {
        lines.push(`Watch-Out / Invalidation: ${truncateText(inv, 180)}`);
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
    tier: 'tier1_offline',
    confidence,
  };
}
