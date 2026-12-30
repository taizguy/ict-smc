import type { MentorPageContext } from './mentorContext';
import type { MentorIntent, RelatedConceptPill } from './offlineBrainEngine';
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
  intent?: MentorIntent;
  signal?: AbortSignal;
}

export interface ChromeBuiltInAiResult {
  answer: string;
  tier: 'on_device';
  badge: string;
}

type PromptInput =
  | string
  | Array<{
      role: 'system' | 'user' | 'assistant';
      content: string | Array<{ type: 'text' | 'image'; value: string | ImageBitmap }>;
    }>;

interface ChromeLanguageModelSession {
  prompt: (
    input: PromptInput,
    options?: { signal?: AbortSignal; responseConstraint?: Record<string, unknown> },
  ) => Promise<string>;
  promptStreaming?: (
    input: PromptInput,
    options?: { signal?: AbortSignal; responseConstraint?: Record<string, unknown> },
  ) => AsyncIterable<string> | ReadableStream<string>;
  clone?: (options?: { signal?: AbortSignal }) => Promise<ChromeLanguageModelSession>;
  measureContextUsage?: (input: PromptInput) => Promise<number>;
  contextUsage?: number;
  contextWindow?: number;
  destroy?: () => void;
}

interface ChromeLanguageModelStatic {
  availability?: (options?: Record<string, unknown>) => Promise<string>;
  create?: (options?: Record<string, unknown>) => Promise<ChromeLanguageModelSession>;
}

interface ChromeTranslatorInstance {
  translate: (text: string) => Promise<string>;
  destroy?: () => void;
}

interface ChromeTranslatorStatic {
  availability?: (options: { sourceLanguage: string; targetLanguage: string }) => Promise<string>;
  create?: (options: {
    sourceLanguage: string;
    targetLanguage: string;
  }) => Promise<ChromeTranslatorInstance>;
}

const CHROME_AI_FIRST_TOKEN_TIMEOUT_MS = 6000;
const CHROME_AI_OVERALL_TIMEOUT_MS = 20000;
const MAX_VISION_SIDE_PX = 640;
const BLIND_METADATA_PATTERN = /\b(?:\d{4}-\d{2}-\d{2}|NQ=F|ES=F|YM=F|RTY=F|EURUSD|GBPUSD|XAUUSD|BTCUSD|USDJPY)\b/gi;
const URDU_BDI_TOKEN_RE =
  /\b(?:[A-Z]{2,6}(?:\/[A-Z]{2,6})?|\d+(?:[.,:/-]\d+)*%?(?:[smhdwSMHDW]|R|ET)?)\b/g;

const BASE_SYSTEM_PROMPT = [
  'You are the LearnSMC Cyber-Fox Study Mentor — a crisp, disciplined trading desk coach.',
  'Answer ONLY using the provided LearnSMC curriculum chunks, [ACTIVE_SCREEN], [ACTIVE_VISUAL], and 1-hop Knowledge Graph links. Do NOT use outside knowledge.',
  'When the student asks about "this", "here", "this image", or "this diagram", prioritize [ACTIVE_VISUAL] and [ACTIVE_SCREEN] first.',
  'Cite the exact LearnSMC chapter title and route in your answer.',
  'Strictly refuse live trade signals, buy/sell calls, price predictions, or financial advice.',
].join('\n');

const QUIZ_RESPONSE_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    question: { type: 'string' },
    answer: { type: 'string' },
    explanation: { type: 'string' },
  },
  required: ['question', 'answer'],
  additionalProperties: false,
};

let cachedSessionPromise: Promise<ChromeLanguageModelSession | null> | null = null;
let cachedTranslatorPromise: Promise<ChromeTranslatorInstance | null> | null = null;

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

function getTranslatorApi(): ChromeTranslatorStatic | undefined {
  return (globalThis as { Translator?: ChromeTranslatorStatic }).Translator;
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

/** Feature-detect multimodal image input support without triggering a download. */
export async function isChromeMultimodalAiAvailable(): Promise<boolean> {
  const LM = getLanguageModelApi();
  if (!LM || typeof LM.availability !== 'function' || typeof LM.create !== 'function') {
    return false;
  }
  try {
    const status = await LM.availability({
      expectedInputs: [{ type: 'text', languages: ['en'] }, { type: 'image' }],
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
      initialPrompts: [{ role: 'system', content: BASE_SYSTEM_PROMPT }],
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
 * Lazily pre-warm the base Gemini Nano session when Cyber-Deck opens on desktop EN.
 * Strictly checks availability === 'available' first so it never triggers a download.
 */
export async function prewarmChromeBuiltInAi(): Promise<boolean> {
  try {
    const available = await isChromeBuiltInAiAvailable();
    if (!available) return false;
    const session = await getOrCreateSession();
    return Boolean(session);
  } catch {
    return false;
  }
}

function findTargetVisualElement(visualId?: string): HTMLCanvasElement | SVGSVGElement | null {
  if (typeof document === 'undefined') return null;
  const root = document.querySelector('main') || document.body;
  if (!root) return null;

  if (visualId) {
    const cleanId = visualId.replace(/[^a-zA-Z0-9_-]/g, '');
    if (cleanId) {
      const container =
        root.querySelector(`[data-visual-id="${cleanId}"]`) ||
        root.querySelector(`#${cleanId}`);
      if (container && !container.closest('.mentor-drawer-root')) {
        const inner = container.querySelector('canvas, svg');
        if (inner instanceof HTMLCanvasElement || inner instanceof SVGSVGElement) {
          return inner;
        }
      }
    }
  }

  const vh = window.innerHeight || 900;
  const centerY = vh * 0.5;
  const candidates = Array.from(root.querySelectorAll('canvas, svg')).filter((el) => {
    if (el.closest('.mentor-drawer-root')) return false;
    const rect = el.getBoundingClientRect();
    return rect.width >= 80 && rect.height >= 60 && rect.bottom > 0 && rect.top < vh;
  });

  let best: { el: HTMLCanvasElement | SVGSVGElement; dist: number } | null = null;
  for (const el of candidates) {
    if (!(el instanceof HTMLCanvasElement) && !(el instanceof SVGSVGElement)) continue;
    const rect = el.getBoundingClientRect();
    const dist = Math.abs((rect.top + rect.bottom) * 0.5 - centerY);
    if (!best || dist < best.dist) {
      best = { el, dist };
    }
  }
  return best?.el || null;
}

/**
 * Capture the active chart <canvas> or <svg> as a bounded ImageBitmap (<= 640px max side).
 * Callers MUST call bitmap.close() in finally.
 */
export async function captureActiveVisualBitmap(
  visualId?: string,
  examLocked = false,
): Promise<ImageBitmap | null> {
  if (
    examLocked ||
    typeof window === 'undefined' ||
    typeof document === 'undefined' ||
    typeof createImageBitmap !== 'function'
  ) {
    return null;
  }

  try {
    const el = findTargetVisualElement(visualId);
    if (!el) return null;

    if (el instanceof HTMLCanvasElement) {
      if (el.width === 0 || el.height === 0) return null;
      return await createImageBitmap(el);
    }

    const rect = el.getBoundingClientRect();
    const rawW = Math.max(1, Math.round(rect.width));
    const rawH = Math.max(1, Math.round(rect.height));
    const scale = Math.min(1, MAX_VISION_SIDE_PX / Math.max(rawW, rawH));
    const outW = Math.max(1, Math.round(rawW * scale));
    const outH = Math.max(1, Math.round(rawH * scale));

    const serializer = new XMLSerializer();
    const svgClone = el.cloneNode(true) as SVGSVGElement;
    if (!svgClone.getAttribute('xmlns')) {
      svgClone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    }
    svgClone.setAttribute('width', String(outW));
    svgClone.setAttribute('height', String(outH));

    const svgBlob = new Blob([serializer.serializeToString(svgClone)], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const url = URL.createObjectURL(svgBlob);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('SVG rasterize failed'));
        image.src = url;
      });
      const offscreen = document.createElement('canvas');
      offscreen.width = outW;
      offscreen.height = outH;
      const ctx2d = offscreen.getContext('2d');
      if (!ctx2d) return null;
      ctx2d.fillStyle = '#FFFFFF';
      ctx2d.fillRect(0, 0, outW, outH);
      ctx2d.drawImage(img, 0, 0, outW, outH);
      return await createImageBitmap(offscreen);
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch {
    return null;
  }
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

function buildPromptText(params: ChromeBuiltInAiParams): string {
  const { question, pageContext, viewportContext, snippets, relatedConcepts = [] } = params;
  const screenSnippets = buildActiveScreenSnippets(viewportContext, pageContext);
  const kgSummary = relatedConcepts.length
    ? relatedConcepts.map((c) => `${c.label} (${c.relation}: ${c.route})`).join(', ')
    : 'None';

  const modeRules = [
    pageContext.socraticOnly
      ? 'CHART LAB SOCRATIC MODE: Guide strictly with rules and diagnostic questions. Never reveal answers or exact bar/price coordinates.'
      : '',
    pageContext.blindModeActive
      ? 'BACKTEST BLIND MODE: Never mention dates, years, ticker symbols, or future bars.'
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  return [
    modeRules,
    `Current Page: ${pageContext.pageTitle} (${pageContext.route})`,
    screenSnippets.length ? `Screen Context:\n${JSON.stringify(screenSnippets)}` : '',
    `Curriculum Chunks:\n${JSON.stringify(snippets.slice(0, 4))}`,
    `1-Hop Related Concepts: ${kgSummary}`,
    `Student Question: ${question}`,
  ]
    .filter(Boolean)
    .join('\n\n');
}

function isReadableStream(value: unknown): value is ReadableStream<string> {
  return Boolean(value && typeof (value as ReadableStream<string>).getReader === 'function');
}

async function consumeTextStream(
  stream: AsyncIterable<string> | ReadableStream<string>,
  onFirstToken: () => void,
  onChunk: (accumulated: string) => void,
): Promise<string> {
  let accumulated = '';
  let sawFirst = false;

  const pushPart = (chunk: string) => {
    if (!chunk) return;
    if (!sawFirst) {
      sawFirst = true;
      onFirstToken();
    }
    accumulated = chunk.startsWith(accumulated) ? chunk : `${accumulated}${chunk}`;
    onChunk(accumulated);
  };

  if (isReadableStream(stream)) {
    const reader = stream.getReader();
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (typeof value === 'string') pushPart(value);
      }
    } finally {
      reader.releaseLock();
    }
    return accumulated;
  }

  for await (const chunk of stream) {
    if (typeof chunk === 'string') pushPart(chunk);
  }
  return accumulated;
}

/**
 * Tier 2 Zero-Download On-Device AI Streaming (Chrome Built-in Gemini Nano).
 * Supports session.clone(), live promptStreaming, optional structured JSON for quiz_me,
 * multimodal chart bitmap input for explain_visual, and user AbortSignal cancellation.
 */
export async function tryChromeBuiltInAiStream(
  params: ChromeBuiltInAiParams,
  onChunk: (accumulatedText: string) => void,
): Promise<ChromeBuiltInAiResult | null> {
  const { pageContext, viewportContext, intent, signal: externalSignal } = params;

  if (pageContext.examLocked || pageContext.locale !== 'en' || externalSignal?.aborted) {
    return null;
  }

  const LM = getLanguageModelApi();
  if (!LM || typeof LM.create !== 'function') return null;

  const available = await isChromeBuiltInAiAvailable();
  if (!available) return null;

  const promptText = buildPromptText(params);
  const controller = new AbortController();
  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

  let firstTokenTimer: ReturnType<typeof setTimeout> | undefined = setTimeout(() => {
    controller.abort();
  }, CHROME_AI_FIRST_TOKEN_TIMEOUT_MS);
  const overallTimer = setTimeout(() => {
    controller.abort();
  }, CHROME_AI_OVERALL_TIMEOUT_MS);

  const clearFirstTokenTimer = () => {
    if (firstTokenTimer !== undefined) {
      clearTimeout(firstTokenTimer);
      firstTokenTimer = undefined;
    }
  };

  let clonedSession: ChromeLanguageModelSession | null = null;
  let multimodalSession: ChromeLanguageModelSession | null = null;
  let bitmap: ImageBitmap | null = null;
  let accumulated = '';

  try {
    // Multimodal path for explain_visual when image input is available
    if (intent === 'explain_visual' && (await isChromeMultimodalAiAvailable())) {
      bitmap = await captureActiveVisualBitmap(
        viewportContext?.activeVisual?.visualId,
        pageContext.examLocked,
      );
      if (bitmap) {
        multimodalSession = await LM.create({
          samplingMode: 'predictable',
          initialPrompts: [{ role: 'system', content: BASE_SYSTEM_PROMPT }],
          expectedInputs: [{ type: 'text', languages: ['en'] }, { type: 'image' }],
          expectedOutputs: [{ type: 'text', languages: ['en'] }],
          signal: controller.signal,
        });
        const mmInput: PromptInput = [
          {
            role: 'user',
            content: [
              { type: 'text', value: promptText },
              { type: 'image', value: bitmap },
            ],
          },
        ];
        if (typeof multimodalSession.promptStreaming === 'function') {
          const stream = multimodalSession.promptStreaming(mmInput, { signal: controller.signal });
          accumulated = await consumeTextStream(stream, clearFirstTokenTimer, onChunk);
        } else {
          const raw = await multimodalSession.prompt(mmInput, { signal: controller.signal });
          clearFirstTokenTimer();
          accumulated = typeof raw === 'string' ? raw : '';
          if (accumulated) onChunk(accumulated);
        }
        const cleanMm = accumulated.trim();
        if (cleanMm) {
          return {
            answer: cleanMm,
            tier: 'on_device',
            badge: MENTOR_ENGINE_BADGES.on_device,
          };
        }
      }
    }

    const baseSession = await getOrCreateSession();
    if (!baseSession) return null;

    const activeSession =
      typeof baseSession.clone === 'function'
        ? (clonedSession = await baseSession.clone({ signal: controller.signal }))
        : baseSession;

    // Optional structured JSON output for quiz_me when context budget fits
    if (intent === 'quiz_me') {
      try {
        let withinBudget = true;
        if (
          typeof activeSession.measureContextUsage === 'function' &&
          typeof activeSession.contextWindow === 'number'
        ) {
          const used = await activeSession.measureContextUsage(promptText);
          withinBudget = used < activeSession.contextWindow * 0.85;
        }
        if (withinBudget) {
          const rawJson = await activeSession.prompt(promptText, {
            signal: controller.signal,
            responseConstraint: QUIZ_RESPONSE_SCHEMA,
          });
          clearFirstTokenTimer();
          const parsed = JSON.parse(rawJson) as {
            question?: string;
            answer?: string;
            explanation?: string;
          };
          if (parsed?.question && parsed?.answer) {
            const formatted = [
              `Quick Recall Check: ${parsed.question}`,
              `Answer: ${parsed.answer}`,
              parsed.explanation ? `Why: ${parsed.explanation}` : '',
            ]
              .filter(Boolean)
              .join('\n\n');
            onChunk(formatted);
            return {
              answer: formatted,
              tier: 'on_device',
              badge: MENTOR_ENGINE_BADGES.on_device,
            };
          }
        }
      } catch {
        // Fall through cleanly to plain streaming
      }
    }

    if (typeof activeSession.promptStreaming === 'function') {
      const stream = activeSession.promptStreaming(promptText, { signal: controller.signal });
      accumulated = await consumeTextStream(stream, clearFirstTokenTimer, onChunk);
    } else {
      const raw = await activeSession.prompt(promptText, { signal: controller.signal });
      clearFirstTokenTimer();
      accumulated = typeof raw === 'string' ? raw : '';
      if (accumulated) onChunk(accumulated);
    }

    const answer = accumulated.trim();
    if (!answer) return null;

    return {
      answer,
      tier: 'on_device',
      badge: MENTOR_ENGINE_BADGES.on_device,
    };
  } catch {
    if (externalSignal?.aborted && accumulated.trim()) {
      return {
        answer: accumulated.trim(),
        tier: 'on_device',
        badge: MENTOR_ENGINE_BADGES.on_device,
      };
    }
    if (!externalSignal?.aborted && !clonedSession) {
      destroyChromeBuiltInAiSession();
    }
    return null;
  } finally {
    clearFirstTokenTimer();
    clearTimeout(overallTimer);
    externalSignal?.removeEventListener('abort', onExternalAbort);
    try {
      bitmap?.close();
    } catch {
      // Ignore bitmap close errors
    }
    try {
      clonedSession?.destroy?.();
    } catch {
      // Ignore clone destroy errors
    }
    try {
      multimodalSession?.destroy?.();
    } catch {
      // Ignore multimodal destroy errors
    }
  }
}

/** Non-streaming convenience wrapper delegating to tryChromeBuiltInAiStream. */
export async function tryChromeBuiltInAiReply(
  params: ChromeBuiltInAiParams,
): Promise<ChromeBuiltInAiResult | null> {
  return tryChromeBuiltInAiStream(params, () => {});
}

/** Feature-detect Chrome's Built-in Translator API (en -> ur) without triggering a download. */
export async function isOnDeviceUrduTranslatorAvailable(): Promise<boolean> {
  const T = getTranslatorApi();
  if (!T || typeof T.availability !== 'function' || typeof T.create !== 'function') {
    return false;
  }
  try {
    const status = await T.availability({ sourceLanguage: 'en', targetLanguage: 'ur' });
    return status === 'available';
  } catch {
    return false;
  }
}

async function getOrCreateUrduTranslator(): Promise<ChromeTranslatorInstance | null> {
  const T = getTranslatorApi();
  if (!T || typeof T.create !== 'function') return null;
  if (!cachedTranslatorPromise) {
    cachedTranslatorPromise = T.create({
      sourceLanguage: 'en',
      targetLanguage: 'ur',
    }).catch(() => {
      cachedTranslatorPromise = null;
      return null;
    });
  }
  return cachedTranslatorPromise;
}

/**
 * Translate English fallback text into Urdu using Chrome's on-device Translator API.
 * Strictly requires Translator.availability(...) === 'available'; returns null silently otherwise.
 */
export async function tryOnDeviceUrduTranslate(text: string): Promise<string | null> {
  const clean = text.trim();
  if (!clean) return null;
  try {
    const available = await isOnDeviceUrduTranslatorAvailable();
    if (!available) return null;
    const translator = await getOrCreateUrduTranslator();
    if (!translator) return null;
    const translated = await translator.translate(clean);
    if (typeof translated !== 'string' || !translated.trim()) return null;
    return translated.trim().replace(URDU_BDI_TOKEN_RE, (m) => `<bdi dir="ltr">${m}</bdi>`);
  } catch {
    return null;
  }
}
