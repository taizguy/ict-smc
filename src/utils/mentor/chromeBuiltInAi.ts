import type { MentorPageContext } from './mentorContext';
import type { RelatedConceptPill } from './offlineBrainEngine';
import type { ActiveViewportContext } from './useViewportContext';

export type MentorEngineTier = 'live' | 'on_device' | 'static_brain';

export const MENTOR_ENGINE_BADGES: Record<MentorEngineTier, string> = {
  live: 'Live Flash',
  on_device: 'On-Device AI',
  static_brain: 'Static Brain · 222 Shards',
};

export interface MentorContextSnippet {
  title: string;
  route: string;
  snippet: string;
  quote?: string;
  heading?: string;
}

export interface ChromeBuiltInAiParams {
  question: string;
  pageContext: MentorPageContext;
  viewportContext?: ActiveViewportContext | null;
  snippets: MentorContextSnippet[];
  relatedConcepts?: RelatedConceptPill[];
}

export interface ChromeBuiltInAiResult {
  answer: string;
  tier: 'on_device';
  badge: string;
}

interface ChromeLanguageModelSession {
  prompt: (input: string, options?: { signal?: AbortSignal }) => Promise<string>;
  destroy?: () => void;
}

interface ChromeLanguageModelStatic {
  availability?: (options?: Record<string, unknown>) => Promise<string>;
  create?: (options?: Record<string, unknown>) => Promise<ChromeLanguageModelSession>;
}

const CHROME_AI_TIMEOUT_MS = 6000;
const BLIND_METADATA_PATTERN = /\b(?:\d{4}-\d{2}-\d{2}|NQ=F|ES=F|YM=F|RTY=F|EURUSD|GBPUSD|XAUUSD|BTCUSD|USDJPY)\b/gi;

let cachedSessionPromise: Promise<ChromeLanguageModelSession | null> | null = null;

function sanitizeText(raw: string, maxChars: number, blindModeActive: boolean): string {
  let clean = raw.replace(/\s+/g, ' ').trim();
  if (blindModeActive) {
    clean = clean.replace(BLIND_METADATA_PATTERN, '[hidden]').replace(/\s{2,}/g, ' ').trim();
  }
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, Math.max(0, maxChars - 1)).trimEnd()}…`;
}

function getLanguageModelApi(): ChromeLanguageModelStatic | undefined {
  return (globalThis as { LanguageModel?: ChromeLanguageModelStatic }).LanguageModel;
}

/**
 * Safely feature-detect Chrome's Built-in Prompt API (Gemini Nano).
 * Returns true ONLY when status === 'available' (never triggers a background download).
 */
export async function isChromeBuiltInAiAvailable(): Promise<boolean> {
  const LM = getLanguageModelApi();
  if (!LM || typeof LM.availability !== 'function' || typeof LM.create !== 'function') {
    return false;
  }
  try {
    const status = await LM.availability({
      expectedInputs: [{ type: 'text', languages: ['en'] }],
      expectedOutputs: [{ type: 'text', languages: ['en'] }],
    });
    return status === 'available';
  } catch {
    return false;
  }
}

/** Destroy any cached Chrome Built-in AI session. */
export function destroyChromeBuiltInAiSession(): void {
  if (!cachedSessionPromise) return;
  cachedSessionPromise
    .then((session) => {
      try {
        session?.destroy?.();
      } catch {
        // Ignore cleanup errors
      }
    })
    .catch(() => {});
  cachedSessionPromise = null;
}

async function getOrCreateSession(): Promise<ChromeLanguageModelSession | null> {
  const LM = getLanguageModelApi();
  if (!LM || typeof LM.create !== 'function') return null;

  if (!cachedSessionPromise) {
    cachedSessionPromise = LM.create({
      samplingMode: 'predictable',
      expectedInputs: [{ type: 'text', languages: ['en'] }],
      expectedOutputs: [{ type: 'text', languages: ['en'] }],
    }).catch(() => {
      cachedSessionPromise = null;
      return null;
    });
  }
  return cachedSessionPromise;
}

/**
 * Build compact [ACTIVE_SCREEN] and [ACTIVE_VISUAL] context snippets for Tier 2 & Worker payloads.
 * Returns [] immediately when examLocked is true.
 */
export function buildActiveScreenSnippets(
  viewportContext: ActiveViewportContext | null | undefined,
  pageContext: MentorPageContext,
): MentorContextSnippet[] {
  if (pageContext.examLocked || !viewportContext) return [];

  const blocks: MentorContextSnippet[] = [];
  const heading = viewportContext.activeHeading
    ? sanitizeText(viewportContext.activeHeading, 120, pageContext.blindModeActive)
    : undefined;
  const excerpt = viewportContext.visibleExcerpt
    ? sanitizeText(viewportContext.visibleExcerpt, 500, pageContext.blindModeActive)
    : '';

  if (heading || excerpt) {
    blocks.push({
      title: '[ACTIVE_SCREEN]',
      route: pageContext.route,
      ...(heading ? { heading } : {}),
      snippet: excerpt || heading || pageContext.pageTitle,
    });
  }

  if (viewportContext.activeVisual) {
    const v = viewportContext.activeVisual;
    const visHeading = sanitizeText(
      v.stepLabel ? `${v.title} (Step: ${v.stepLabel})` : v.title,
      140,
      pageContext.blindModeActive,
    );
    const visDetail = sanitizeText(
      v.wave2Explanation || v.altText || v.title,
      450,
      pageContext.blindModeActive,
    );
    blocks.push({
      title: '[ACTIVE_VISUAL]',
      route: pageContext.route,
      heading: visHeading,
      snippet: visDetail,
    });
  }

  return blocks;
}

/**
 * Prepend compact [ACTIVE_SCREEN] / [ACTIVE_VISUAL] chunks while keeping serialized JSON <= maxTotalChars.
 */
export function prependActiveScreenChunks(
  snippets: MentorContextSnippet[],
  viewportContext: ActiveViewportContext | null | undefined,
  pageContext: MentorPageContext,
  maxTotalChars = 5800,
): MentorContextSnippet[] {
  const screenBlocks = buildActiveScreenSnippets(viewportContext, pageContext);
  const combined = [...screenBlocks, ...snippets];
  const kept: MentorContextSnippet[] = [];

  for (const item of combined) {
    const candidate = [...kept, item];
    if (JSON.stringify(candidate).length <= maxTotalChars) {
      kept.push(item);
    } else if (kept.length === 0) {
      kept.push({
        ...item,
        snippet: item.snippet.slice(0, 300),
        ...(item.quote ? { quote: item.quote.slice(0, 150) } : {}),
      });
    }
  }

  return kept;
}

/**
 * Tier 2 Zero-Download On-Device AI (Chrome Built-in Gemini Nano).
 * Returns null silently on unavailability, non-EN locale, examLock, or 6000ms timeout.
 */
export async function tryChromeBuiltInAiReply(
  params: ChromeBuiltInAiParams,
): Promise<ChromeBuiltInAiResult | null> {
  const { question, pageContext, viewportContext, snippets, relatedConcepts = [] } = params;

  if (pageContext.examLocked || pageContext.locale !== 'en') {
    return null;
  }

  const available = await isChromeBuiltInAiAvailable();
  if (!available) return null;

  const session = await getOrCreateSession();
  if (!session) return null;

  const screenSnippets = buildActiveScreenSnippets(viewportContext, pageContext);
  const kgSummary = relatedConcepts.length
    ? relatedConcepts.map((c) => `${c.label} (${c.relation}: ${c.route})`).join(', ')
    : 'None';

  const systemInstruction = [
    'You are the LearnSMC Cyber-Fox Study Mentor — a crisp, disciplined trading desk coach.',
    'Answer ONLY using the provided LearnSMC curriculum chunks, [ACTIVE_SCREEN], [ACTIVE_VISUAL], and 1-hop Knowledge Graph links below. Do NOT use outside knowledge.',
    'When the student asks about "this", "here", "this image", or "this diagram", prioritize [ACTIVE_VISUAL] and [ACTIVE_SCREEN] first.',
    'Cite the exact LearnSMC chapter title and route in your answer.',
    'Strictly refuse live trade signals, buy/sell calls, price predictions, or financial advice.',
    pageContext.socraticOnly
      ? 'CHART LAB SOCRATIC MODE: Guide strictly with rules and diagnostic questions. Never reveal answers or exact bar/price coordinates.'
      : '',
    pageContext.blindModeActive
      ? 'BACKTEST BLIND MODE: Never mention dates, years, ticker symbols, or future bars.'
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const prompt = [
    systemInstruction,
    `Current Page: ${pageContext.pageTitle} (${pageContext.route})`,
    screenSnippets.length ? `Screen Context:\n${JSON.stringify(screenSnippets)}` : '',
    `Curriculum Chunks:\n${JSON.stringify(snippets.slice(0, 4))}`,
    `1-Hop Related Concepts: ${kgSummary}`,
    `Student Question: ${question}`,
  ]
    .filter(Boolean)
    .join('\n\n');

  const controller = new AbortController();
  let timerId: ReturnType<typeof setTimeout> | undefined;

  try {
    const timeoutPromise = new Promise<never>((_, reject) => {
      timerId = setTimeout(() => {
        controller.abort();
        reject(new Error('Chrome Built-in AI timeout'));
      }, CHROME_AI_TIMEOUT_MS);
    });

    const raw = await Promise.race([
      session.prompt(prompt, { signal: controller.signal }),
      timeoutPromise,
    ]);

    if (timerId !== undefined) clearTimeout(timerId);
    const answer = typeof raw === 'string' ? raw.trim() : '';
    if (!answer) return null;

    return {
      answer,
      tier: 'on_device',
      badge: MENTOR_ENGINE_BADGES.on_device,
    };
  } catch {
    if (timerId !== undefined) clearTimeout(timerId);
    destroyChromeBuiltInAiSession();
    return null;
  }
}
