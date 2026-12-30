import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AgentConfig, AgentMode, CrawlScope, Locale } from './types.ts';

export const CHAPTER_READ_BUTTON_SELECTOR = '.mentorship-read-action button.rr-primary';
export const COMPLETED_CHAPTERS_STORAGE_KEY = 'ict_academy_completed_chapters';
export const VISUAL_INVENTORY_SELECTOR =
  'main .rr-chapter-body figure, main .rr-chapter-body svg[role="img"]:not([aria-hidden="true"]), main .rr-chapter-body canvas, main .rr-chapter-body [data-scene-ready]';

export const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

export const GEMINI_MIN_INTERVAL_MS = (() => {
  const raw = process.env.GEMINI_MIN_INTERVAL_MS;
  if (raw === undefined) return 4000;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 4000;
})();

const GEMINI_RETRY_BACKOFFS_MS = [5000, 12000, 25000, 45000];
let geminiPacingTail: Promise<void> = Promise.resolve();
let lastGeminiRequestAt = 0;

function sleepMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseRetryAfterMs(headerVal: string | null): number | null {
  if (!headerVal) return null;
  const seconds = Number(headerVal.trim());
  if (Number.isFinite(seconds) && seconds >= 0) return Math.ceil(seconds * 1000);
  const dateMs = Date.parse(headerVal);
  if (Number.isFinite(dateMs)) {
    return Math.max(0, dateMs - Date.now());
  }
  return null;
}

async function waitForGeminiPacingSlot(): Promise<void> {
  if (GEMINI_MIN_INTERVAL_MS <= 0) return;
  const slot = geminiPacingTail.then(async () => {
    const elapsed = Date.now() - lastGeminiRequestAt;
    const waitMs = GEMINI_MIN_INTERVAL_MS - elapsed;
    if (waitMs > 0) {
      await sleepMs(waitMs);
    }
    lastGeminiRequestAt = Date.now();
  });
  geminiPacingTail = slot.catch(() => undefined);
  await slot;
}

export function getGeminiGenerateContentUrl(model = GEMINI_MODEL): string {
  return `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
}

export function getGeminiRequestHeaders(apiKey: string): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    'x-goog-api-key': apiKey,
  };
}

/**
 * Shared Gemini fetch wrapper with Free-Tier-safe pacing and exponential backoff
 * on HTTP 429 / 503 and transient network/timeout errors.
 */
export async function geminiFetchWithRetry(
  body: unknown,
  opts: {
    apiKey?: string;
    model?: string;
    signal?: AbortSignal;
    timeoutMs?: number;
  } = {},
): Promise<Response> {
  const apiKey = (opts.apiKey ?? process.env.GEMINI_API_KEY)?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is required when running in --mode=gemini.');
  }
  const model = opts.model ?? GEMINI_MODEL;
  const endpoint = getGeminiGenerateContentUrl(model);
  const headers = getGeminiRequestHeaders(apiKey);
  const payload = JSON.stringify(body);
  const timeoutMs = opts.timeoutMs ?? 30000;

  for (let attempt = 0; attempt <= GEMINI_RETRY_BACKOFFS_MS.length; attempt++) {
    await waitForGeminiPacingSlot();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const onExternalAbort = () => controller.abort();
    opts.signal?.addEventListener('abort', onExternalAbort, { once: true });

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: payload,
        signal: controller.signal,
      });
      clearTimeout(timer);
      opts.signal?.removeEventListener('abort', onExternalAbort);

      if ((res.status === 429 || res.status === 503) && attempt < GEMINI_RETRY_BACKOFFS_MS.length) {
        const retryAfterMs = parseRetryAfterMs(res.headers.get('Retry-After'));
        const baseDelay = GEMINI_RETRY_BACKOFFS_MS[attempt];
        const jitter = Math.floor(Math.random() * 800);
        await sleepMs(Math.max(baseDelay + jitter, retryAfterMs ?? 0));
        continue;
      }
      return res;
    } catch (err) {
      clearTimeout(timer);
      opts.signal?.removeEventListener('abort', onExternalAbort);
      if (opts.signal?.aborted || attempt >= GEMINI_RETRY_BACKOFFS_MS.length) {
        throw err;
      }
      const baseDelay = GEMINI_RETRY_BACKOFFS_MS[attempt];
      const jitter = Math.floor(Math.random() * 800);
      await sleepMs(baseDelay + jitter);
    }
  }

  throw new Error('Gemini request exhausted retries.');
}

export async function preflightGeminiApi(
  apiKey = process.env.GEMINI_API_KEY,
  model = GEMINI_MODEL,
): Promise<void> {
  const trimmedKey = apiKey?.trim();
  if (!trimmedKey) {
    throw new Error('GEMINI_API_KEY is required when running in --mode=gemini.');
  }
  const res = await fetch(getGeminiGenerateContentUrl(model), {
    method: 'POST',
    headers: getGeminiRequestHeaders(trimmedKey),
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: 'ping' }] }],
      generationConfig: { maxOutputTokens: 8 },
    }),
  });
  if (!res.ok) {
    const body = (await res.text().catch(() => '')).slice(0, 200);
    throw new Error(`Gemini preflight failed (HTTP ${res.status}) for model "${model}": ${body}`);
  }
}

const VALID_SCOPES: readonly CrawlScope[] = [
  'curriculum',
  'reference',
  'visuals',
  'kg',
  'delivery',
  'chartlab',
  'backtest',
  'journal',
  'exams',
  'capstone',
  'mentor',
  'all',
];

function formatDefaultRunId(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const y = date.getUTCFullYear();
  const m = pad(date.getUTCMonth() + 1);
  const d = pad(date.getUTCDate());
  const hh = pad(date.getUTCHours());
  const mm = pad(date.getUTCMinutes());
  const ss = pad(date.getUTCSeconds());
  return `run-${y}${m}${d}-${hh}${mm}${ss}`;
}

function normalizeTargetUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`Invalid --target URL: "${raw}"`);
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Unsupported --target protocol "${parsed.protocol}"; expected http: or https:`);
  }
  return trimmed;
}

export function parseAgentConfig(argv: string[] = process.argv.slice(2)): AgentConfig {
  let targetUrl = 'http://localhost:3000';
  let mode: AgentMode = 'deterministic';
  let locale: Locale = 'en';
  let runId = '';
  let resume = false;
  let incremental = false;
  let only: CrawlScope = 'all';
  let chapter: string | undefined;
  let limit: number | undefined;
  let headed = false;
  let failOnCritical = false;
  let capstoneDays = 49;
  let capstoneStart: string | undefined;
  let withCapstone = false;

  const takeValue = (flag: string, inline: string | undefined, i: number): [string, number] => {
    if (inline !== undefined) {
      if (!inline.length) throw new Error(`Flag ${flag} requires a non-empty value.`);
      return [inline, i];
    }
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) {
      throw new Error(`Flag ${flag} requires a value.`);
    }
    return [next, i + 1];
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith('--')) {
      throw new Error(`Unexpected positional argument: "${arg}"`);
    }
    const eqIdx = arg.indexOf('=');
    const flag = eqIdx >= 0 ? arg.slice(0, eqIdx) : arg;
    const inlineVal = eqIdx >= 0 ? arg.slice(eqIdx + 1) : undefined;

    switch (flag) {
      case '--target': {
        const [val, nextI] = takeValue(flag, inlineVal, i);
        targetUrl = normalizeTargetUrl(val);
        i = nextI;
        break;
      }
      case '--mode': {
        const [val, nextI] = takeValue(flag, inlineVal, i);
        if (val !== 'deterministic' && val !== 'gemini') {
          throw new Error(`Invalid --mode "${val}". Expected "deterministic" or "gemini".`);
        }
        mode = val;
        i = nextI;
        break;
      }
      case '--locale': {
        const [val, nextI] = takeValue(flag, inlineVal, i);
        if (val !== 'en' && val !== 'ur') {
          throw new Error(`Invalid --locale "${val}". Expected "en" or "ur".`);
        }
        locale = val;
        i = nextI;
        break;
      }
      case '--run-id': {
        const [val, nextI] = takeValue(flag, inlineVal, i);
        if (!/^[a-zA-Z0-9._-]+$/.test(val)) {
          throw new Error(`Invalid --run-id "${val}". Use alphanumeric, dot, underscore, or hyphen characters.`);
        }
        runId = val;
        i = nextI;
        break;
      }
      case '--resume':
        if (inlineVal !== undefined) throw new Error(`Flag --resume does not take a value.`);
        resume = true;
        break;
      case '--incremental':
        if (inlineVal !== undefined) throw new Error(`Flag --incremental does not take a value.`);
        incremental = true;
        break;
      case '--only': {
        const [val, nextI] = takeValue(flag, inlineVal, i);
        if (!VALID_SCOPES.includes(val as CrawlScope)) {
          throw new Error(`Invalid --only "${val}". Expected one of: ${VALID_SCOPES.join(', ')}.`);
        }
        only = val as CrawlScope;
        i = nextI;
        break;
      }
      case '--chapter': {
        const [val, nextI] = takeValue(flag, inlineVal, i);
        chapter = val.trim();
        i = nextI;
        break;
      }
      case '--limit': {
        const [val, nextI] = takeValue(flag, inlineVal, i);
        const parsed = Number(val);
        if (!Number.isInteger(parsed) || parsed <= 0) {
          throw new Error(`Invalid --limit "${val}". Expected a positive integer.`);
        }
        limit = parsed;
        i = nextI;
        break;
      }
      case '--headed':
        if (inlineVal !== undefined) throw new Error(`Flag --headed does not take a value.`);
        headed = true;
        break;
      case '--fail-on-critical':
        if (inlineVal !== undefined) throw new Error(`Flag --fail-on-critical does not take a value.`);
        failOnCritical = true;
        break;
      case '--capstone-days': {
        const [val, nextI] = takeValue(flag, inlineVal, i);
        const parsed = Number(val);
        if (!Number.isInteger(parsed) || parsed <= 0) {
          throw new Error(`Invalid --capstone-days "${val}". Expected a positive integer.`);
        }
        capstoneDays = parsed;
        i = nextI;
        break;
      }
      case '--capstone-start': {
        const [val, nextI] = takeValue(flag, inlineVal, i);
        const trimmed = val.trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
          throw new Error(`Invalid --capstone-start "${val}". Expected YYYY-MM-DD.`);
        }
        capstoneStart = trimmed;
        i = nextI;
        break;
      }
      case '--with-capstone':
        if (inlineVal !== undefined) throw new Error(`Flag --with-capstone does not take a value.`);
        withCapstone = true;
        break;
      default:
        throw new Error(`Unknown CLI flag: "${flag}"`);
    }
  }

  if (resume && !runId) {
    throw new Error('--resume requires --run-id=<id> so the prior run directory can be located.');
  }

  const resolvedRunId = runId || formatDefaultRunId();
  const agentRoot = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
  const runsDir = path.join(agentRoot, 'runs');
  const runDir = path.join(runsDir, resolvedRunId);

  return {
    targetUrl,
    mode,
    locale,
    runId: resolvedRunId,
    resume,
    incremental,
    only,
    chapter,
    limit,
    headed,
    failOnCritical,
    capstoneDays,
    capstoneStart,
    withCapstone,
    agentRoot,
    runsDir,
    runDir,
    checkpointPath: path.join(runDir, 'checkpoint.json'),
    storageStatePath: path.join(runDir, 'storageState.json'),
    localStorageDumpPath: path.join(runDir, 'localStorage.json'),
    screenshotsDir: path.join(runDir, 'screenshots'),
    visualsDir: path.join(runDir, 'visuals'),
    visitedCorpusPath: path.join(runDir, 'visited-corpus.json'),
    findingsPath: path.join(runDir, 'findings.json'),
    brainDir: path.join(agentRoot, 'mentor-brain'),
  };
}
