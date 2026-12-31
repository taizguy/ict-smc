/**
 * Client-side lazy loader and hybrid retriever for /data/mentor-brain/ shards.
 * Pure TypeScript with zero external dependencies so it never bloats initial bundles.
 */

export interface BrainIndexEntry {
  id: string;
  kind: string;
  locale: string;
  route: string;
  title: string;
  file: string;
  contentHash: string;
  keywords: string[];
  visualCount: number;
}

export interface BrainIndex {
  schemaVersion: number;
  generatedAt: string;
  brainHash: string;
  targetUrl?: string;
  totalChapters: number;
  masteredChapters: number;
  shards: BrainIndexEntry[];
}

export interface BrainCitation {
  url: string;
  heading: string;
  quote: string;
  capturedAt?: string;
}

export interface BrainConcept {
  id: string;
  term: string;
  summary: string;
  rules: string[];
  prerequisites: string[];
  citations: BrainCitation[];
}

export interface Wave2VisualExplanation {
  summary: string;
  keyElements: string[];
  commonMistakes: string[];
  verifiedAt?: string;
}

export interface VisualInventoryItem {
  elementId: string;
  route: string;
  type: string;
  selector: string;
  caption: string;
  domHash?: string;
  hasStepControls: boolean;
  wave2Explanation?: Wave2VisualExplanation;
}

export interface BrainShard {
  schemaVersion: number;
  id: string;
  kind: string;
  locale: string;
  route: string;
  title: string;
  contentHash: string;
  learnedAt?: string;
  rawTextLength?: number;
  headings: string[];
  concepts: BrainConcept[];
  visuals: VisualInventoryItem[];
}

export interface MentorSearchCitation {
  route: string;
  title: string;
  quote: string;
  heading?: string;
}

export interface MentorSearchResult {
  shardId: string;
  route: string;
  title: string;
  kind: string;
  score: number;
  snippet: string;
  citation: MentorSearchCitation;
}

const BRAIN_BASE_PATH = '/data/mentor-brain';
const MAX_SEARCH_PAYLOAD_BYTES = 4096;

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'do', 'does', 'for', 'from',
  'how', 'in', 'is', 'it', 'of', 'on', 'or', 'that', 'the', 'this', 'to',
  'was', 'what', 'when', 'where', 'which', 'who', 'why', 'will', 'with',
]);

let indexPromise: Promise<BrainIndex | null> | null = null;
const shardCache = new Map<string, Promise<BrainShard | null>>();

/** Normalize any route or URL path by stripping query/hash and /ur locale prefix. */
export function normalizeMentorRoute(route: string): string {
  const withoutOrigin = route.replace(/^https?:\/\/[^/]+/i, '');
  const cleanPath = withoutOrigin.split(/[?#]/)[0] || '/';
  const collapsed = cleanPath.replace(/\/{2,}/g, '/').toLowerCase();
  const withoutLocale = collapsed === '/ur' || collapsed === '/ur/'
    ? '/'
    : collapsed.replace(/^\/ur(?=\/)/, '');
  const withLeading = withoutLocale.startsWith('/') ? withoutLocale : `/${withoutLocale}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

function utf8ByteLength(text: string): number {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(text).length;
  }
  return text.length * 2;
}

function tokenizeQuery(text: string): string[] {
  const rawTokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const seen = new Set<string>();
  for (const token of rawTokens) {
    if (token.length >= 2 && !STOP_WORDS.has(token)) {
      seen.add(token);
    }
  }
  return [...seen];
}

function truncateText(text: string, maxChars: number): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxChars) return normalized;
  return `${normalized.slice(0, Math.max(0, maxChars - 1)).trimEnd()}…`;
}

/** Lazy-fetch /data/mentor-brain/index.json once; returns null if offline or invalid. */
export function loadBrainIndex(): Promise<BrainIndex | null> {
  if (typeof fetch === 'undefined') return Promise.resolve(null);
  if (indexPromise) return indexPromise;

  indexPromise = fetch(`${BRAIN_BASE_PATH}/index.json`)
    .then(async (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as BrainIndex;
      if (!data || !Array.isArray(data.shards)) {
        throw new Error('Invalid mentor brain index');
      }
      return data;
    })
    .catch(() => {
      indexPromise = null;
      return null;
    });

  return indexPromise;
}

/** Lazy-fetch and cache a per-route shard by relative file path or route URL. */
export async function loadBrainShard(fileOrRoute: string): Promise<BrainShard | null> {
  if (typeof fetch === 'undefined' || !fileOrRoute) return null;

  let relativeFile = fileOrRoute.trim();
  if (relativeFile.startsWith('/') || /^https?:\/\//i.test(relativeFile)) {
    const index = await loadBrainIndex();
    if (!index) return null;
    const normalized = normalizeMentorRoute(relativeFile);
    const entry = index.shards.find((s) => normalizeMentorRoute(s.route) === normalized);
    if (!entry) return null;
    relativeFile = entry.file;
  }

  relativeFile = relativeFile.replace(/^\/+/, '');
  const existing = shardCache.get(relativeFile);
  if (existing) return existing;

  const pending = fetch(`${BRAIN_BASE_PATH}/${relativeFile}`)
    .then(async (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as BrainShard;
      if (!data || !data.id) {
        throw new Error('Invalid mentor brain shard');
      }
      return data;
    })
    .catch(() => {
      shardCache.delete(relativeFile);
      return null;
    });

  shardCache.set(relativeFile, pending);
  return pending;
}

function scoreRouteBoost(entryRoute: string, currentRoute?: string): number {
  if (!currentRoute) return 0;
  const normEntry = normalizeMentorRoute(entryRoute);
  const normCurrent = normalizeMentorRoute(currentRoute);
  if (normEntry === normCurrent) return 6;
  const entrySection = normEntry.split('/').filter(Boolean)[0];
  const currentSection = normCurrent.split('/').filter(Boolean)[0];
  if (entrySection && entrySection === currentSection) return 2;
  return 0;
}

function scoreTextOverlap(haystack: string, phrase: string, tokens: string[], weight: number): number {
  if (!haystack) return 0;
  const lower = haystack.toLowerCase();
  let score = 0;
  if (phrase.length >= 3 && lower.includes(phrase)) {
    score += weight * 2;
  }
  for (const token of tokens) {
    if (lower.includes(token)) {
      score += weight;
    }
  }
  return score;
}

/**
 * Client-side hybrid retrieval across index + matched shards.
 * Enforces a strict <= 4 KB serialized payload cap on returned results.
 */
export async function searchMentorBrain(
  query: string,
  currentRoute?: string,
  limit = 4,
): Promise<MentorSearchResult[]> {
  const index = await loadBrainIndex();
  if (!index || !index.shards.length) return [];

  const normalizedQuery = query.toLowerCase().replace(/\s+/g, ' ').trim();
  const tokens = tokenizeQuery(normalizedQuery);
  const normalizedCurrent = currentRoute ? normalizeMentorRoute(currentRoute) : undefined;

  const scoredEntries = index.shards.map((entry) => {
    const routeBoost = scoreRouteBoost(entry.route, normalizedCurrent);
    const titleScore = scoreTextOverlap(entry.title, normalizedQuery, tokens, 3);
    const keywordScore = scoreTextOverlap(entry.keywords.join(' '), normalizedQuery, tokens, 1.5);
    return {
      entry,
      score: routeBoost + titleScore + keywordScore,
    };
  });

  scoredEntries.sort((a, b) => b.score - a.score);

  const candidateCount = Math.max(limit, 5);
  const candidates = scoredEntries.slice(0, candidateCount).map((item) => item.entry);

  if (normalizedCurrent) {
    const currentEntry = index.shards.find(
      (s) => normalizeMentorRoute(s.route) === normalizedCurrent,
    );
    if (currentEntry && !candidates.some((c) => c.id === currentEntry.id)) {
      candidates.push(currentEntry);
    }
  }

  const loadedShards = await Promise.all(candidates.map((c) => loadBrainShard(c.file)));
  const rawResults: MentorSearchResult[] = [];
  const seenKeys = new Set<string>();

  for (let i = 0; i < candidates.length; i++) {
    const shard = loadedShards[i];
    if (!shard) continue;

    const routeBoost = scoreRouteBoost(shard.route, normalizedCurrent);
    const titleBoost = scoreTextOverlap(shard.title, normalizedQuery, tokens, 2);

    for (const concept of shard.concepts || []) {
      const rulesText = (concept.rules || []).join(' ');
      const matchScore =
        routeBoost +
        titleBoost +
        scoreTextOverlap(concept.term, normalizedQuery, tokens, 4) +
        scoreTextOverlap(concept.summary, normalizedQuery, tokens, 2) +
        scoreTextOverlap(rulesText, normalizedQuery, tokens, 1.5);

      if (tokens.length > 0 && matchScore <= routeBoost && routeBoost < 6) {
        continue;
      }

      const firstCitation = concept.citations?.[0];
      const quoteSource = firstCitation?.quote || concept.summary || concept.rules?.[0] || shard.title;
      const snippet = truncateText(concept.summary || quoteSource, 280);
      const quote = truncateText(quoteSource, 220);
      const dedupeKey = `${shard.id}:${concept.id}`;
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);

      rawResults.push({
        shardId: shard.id,
        route: shard.route,
        title: shard.title,
        kind: shard.kind,
        score: matchScore,
        snippet,
        citation: {
          route: firstCitation?.url || shard.route,
          title: shard.title,
          quote,
          heading: firstCitation?.heading || concept.term,
        },
      });
    }

    for (const visual of shard.visuals || []) {
      const explanationText = visual.wave2Explanation?.summary || visual.caption || '';
      if (!explanationText) continue;
      const matchScore =
        routeBoost +
        scoreTextOverlap(visual.caption, normalizedQuery, tokens, 2.5) +
        scoreTextOverlap(explanationText, normalizedQuery, tokens, 1.5);

      if (tokens.length > 0 && matchScore <= routeBoost) continue;

      const snippet = truncateText(explanationText, 260);
      const quote = truncateText(visual.caption || explanationText, 200);
      const dedupeKey = `${shard.id}:vis:${visual.elementId}`;
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);

      rawResults.push({
        shardId: shard.id,
        route: shard.route,
        title: shard.title,
        kind: shard.kind,
        score: matchScore,
        snippet,
        citation: {
          route: visual.route || shard.route,
          title: shard.title,
          quote,
          heading: truncateText(visual.caption || 'Visual Diagram', 80),
        },
      });
    }
  }

  rawResults.sort((a, b) => b.score - a.score);

  const bounded: MentorSearchResult[] = [];
  for (const item of rawResults) {
    if (bounded.length >= limit) break;
    const candidateList = [...bounded, item];
    if (utf8ByteLength(JSON.stringify(candidateList)) <= MAX_SEARCH_PAYLOAD_BYTES) {
      bounded.push(item);
      continue;
    }

    // Trim snippet/quote to fit within the 4 KB budget if this is the first or high-value item.
    const compactItem: MentorSearchResult = {
      ...item,
      snippet: truncateText(item.snippet, 160),
      citation: {
        ...item.citation,
        quote: truncateText(item.citation.quote, 120),
      },
    };
    const compactList = [...bounded, compactItem];
    if (utf8ByteLength(JSON.stringify(compactList)) <= MAX_SEARCH_PAYLOAD_BYTES) {
      bounded.push(compactItem);
    } else {
      break;
    }
  }

  return bounded;
}

/** Normalize missing spaces after punctuation or closing parens before a capital letter. */
export function normalizeCaptionSpacing(text: string): string {
  return (text || '')
    .replace(/([.!?)\]])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Format visual summary with normalized punctuation spacing and deduplicated sentences. */
export function formatVisualSummary(text: string): string {
  const normalized = normalizeCaptionSpacing(text);
  if (!normalized) return '';
  const sentences = normalized.split(/(?<=[.!?])\s+/);
  const seen = new Set<string>();
  const deduped: string[] = [];
  for (const s of sentences) {
    const trimmed = s.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(trimmed);
  }
  return deduped.join(' ');
}

/** Split concatenated visual captions (e.g. "Short TitleDescription sentence...") into title + subtitle. */
export function splitVisualCaption(rawCaption: string): { title: string; subtitle?: string } {
  const clean = (rawCaption || '').replace(/\s+/g, ' ').trim();
  if (!clean) return { title: '' };
  const match = clean.match(/^(.{8,120}?[a-z0-9)%?])([A-Z](?:[a-z]|\s+[a-z]).+)$/);
  if (match) {
    return {
      title: normalizeCaptionSpacing(match[1]),
      subtitle: normalizeCaptionSpacing(match[2]),
    };
  }
  return { title: normalizeCaptionSpacing(clean) };
}

/** Return all VisualInventoryItems (including wave2Explanation when available) for a route. */
export async function getVisualExplanationsForRoute(route: string): Promise<VisualInventoryItem[]> {
  const shard = await loadBrainShard(normalizeMentorRoute(route));
  return shard?.visuals ?? [];
}
