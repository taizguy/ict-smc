import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium, type Browser, type BrowserContext, type Page } from 'playwright';
import { atomicWriteJson } from './checkpoint.ts';
import type { AgentConfig, AuditCategory, AuditFinding, AuditSeverity } from './types.ts';

const IGNORED_THIRD_PARTY_HOSTS = [
  'googlesyndication.com',
  'pagead2.googlesyndication.com',
  'google-analytics.com',
  'googletagmanager.com',
  'doubleclick.net',
  'adservice.google.com',
  'cloudflareinsights.com',
  'static.cloudflareinsights.com',
  'googleads.g.doubleclick.net',
];

function isIgnoredThirdPartyUrl(rawUrl: string): boolean {
  if (!rawUrl) return false;
  try {
    const hostname = new URL(rawUrl).hostname.toLowerCase();
    return IGNORED_THIRD_PARTY_HOSTS.some(
      (host) => hostname === host || hostname.endsWith(`.${host}`),
    );
  } catch {
    return IGNORED_THIRD_PARTY_HOSTS.some((host) => rawUrl.toLowerCase().includes(host));
  }
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

function makeFinding(
  severity: AuditSeverity,
  category: AuditCategory,
  route: string,
  message: string,
  details?: Record<string, unknown>,
  screenshotPath?: string,
): AuditFinding {
  return {
    id: crypto.randomUUID(),
    severity,
    category,
    route,
    message,
    ...(details ? { details } : {}),
    ...(screenshotPath ? { screenshotPath } : {}),
    timestamp: new Date().toISOString(),
  };
}

export async function waitForAppHydrated(page: Page, timeout = 20000): Promise<void> {
  await page
    .waitForFunction(
      () => document.documentElement.dataset.appStartup === 'ready',
      undefined,
      { timeout },
    )
    .catch(() => undefined);
  await page.waitForTimeout(100);
}

export async function clearOriginStorage(page: Page): Promise<void> {
  await page.evaluate(async () => {
    try {
      window.localStorage.clear();
      window.sessionStorage.clear();
    } catch {
      // Ignore storage access errors on about:blank
    }
    if (typeof indexedDB !== 'undefined' && typeof indexedDB.databases === 'function') {
      try {
        const dbs = await indexedDB.databases();
        await Promise.all(
          dbs
            .map((db) => db.name)
            .filter((name): name is string => Boolean(name))
            .map(
              (name) =>
                new Promise<void>((resolve) => {
                  const req = indexedDB.deleteDatabase(name);
                  req.onsuccess = () => resolve();
                  req.onerror = () => resolve();
                  req.onblocked = () => resolve();
                }),
            ),
        );
      } catch {
        // Ignore IndexedDB cleanup errors
      }
    }
  });
}

export async function restoreLocalStorageDump(
  page: Page,
  dumpPath: string,
  targetUrl: string,
): Promise<boolean> {
  if (!(await fileExists(dumpPath))) return false;
  const raw = await fs.readFile(dumpPath, 'utf8');
  const dump = JSON.parse(raw) as Record<string, string>;
  if (!dump || typeof dump !== 'object' || Array.isArray(dump)) return false;

  const currentUrl = page.url();
  if (!currentUrl || currentUrl === 'about:blank') {
    await page.goto(targetUrl, { waitUntil: 'domcontentloaded' });
  }

  await page.evaluate((entries: Record<string, string>) => {
    for (const [k, v] of Object.entries(entries)) {
      if (typeof v === 'string') {
        window.localStorage.setItem(k, v);
      }
    }
  }, dump);
  return true;
}

export interface BrowserSession {
  browser: Browser;
  context: BrowserContext;
  page: Page;
  findings: AuditFinding[];
  setCurrentRoute: (route: string) => void;
  runPassiveDomChecks: (route: string) => Promise<AuditFinding[]>;
  captureFailureScreenshot: (label: string) => Promise<string>;
  persistState: () => Promise<void>;
  close: () => Promise<void>;
}

export async function launchBrowserSession(config: AgentConfig): Promise<BrowserSession> {
  await fs.mkdir(config.runDir, { recursive: true });
  await fs.mkdir(config.screenshotsDir, { recursive: true });

  const browser = await chromium.launch({ headless: !config.headed });
  const hasSavedState = config.resume && (await fileExists(config.storageStatePath));

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ...(hasSavedState ? { storageState: config.storageStatePath } : {}),
  });

  const page = await context.newPage();
  const findings: AuditFinding[] = [];
  let currentRoute = '/';

  if (!config.resume) {
    // Ensure a fresh run starts with completely empty localStorage and IndexedDB.
    await page.addInitScript(() => {
      if (window.name !== '__learnsmc_fresh_cleared__') {
        window.name = '__learnsmc_fresh_cleared__';
        try {
          window.localStorage.clear();
          window.sessionStorage.clear();
        } catch {
          // Ignore on non-origin pages
        }
      }
    });
  } else if (await fileExists(config.localStorageDumpPath)) {
    // Ensure localStorage keys are deterministically hydrated on resume.
    try {
      await restoreLocalStorageDump(page, config.localStorageDumpPath, config.targetUrl);
    } catch {
      // storageState still covers origin state if localStorage dump is unavailable
    }
  }

  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const locationUrl = msg.location()?.url || '';
    const text = msg.text();
    if (isIgnoredThirdPartyUrl(locationUrl) || isIgnoredThirdPartyUrl(text)) return;
    findings.push(
      makeFinding('high', 'console_error', currentRoute, `Console error: ${text}`, {
        location: msg.location(),
      }),
    );
  });

  page.on('pageerror', (err) => {
    findings.push(
      makeFinding('critical', 'ui_bug', currentRoute, `Uncaught page error: ${err.message}`, {
        name: err.name,
        stack: err.stack,
      }),
    );
  });

  page.on('response', (response) => {
    const status = response.status();
    if (status < 400) return;
    const url = response.url();
    if (isIgnoredThirdPartyUrl(url)) return;
    findings.push(
      makeFinding(
        status >= 500 ? 'critical' : 'high',
        'network_error',
        currentRoute,
        `HTTP ${status} on ${url}`,
        {
          status,
          statusText: response.statusText(),
          url,
          resourceType: response.request().resourceType(),
        },
      ),
    );
  });

  const runPassiveDomChecks = async (route: string): Promise<AuditFinding[]> => {
    const routeFindings: AuditFinding[] = [];
    const domCheck = await page.evaluate(() => {
      const scrollWidth = document.documentElement.scrollWidth;
      const innerWidth = window.innerWidth;
      const hasOverflow = scrollWidth > innerWidth + 1;

      const bodyText = document.body?.innerText || '';
      const matches = bodyText.match(/\u25a1/g);
      const tofuCount = matches ? matches.length : 0;
      let tofuSnippet = '';
      if (tofuCount > 0) {
        const idx = bodyText.indexOf('\u25a1');
        tofuSnippet = bodyText.slice(Math.max(0, idx - 30), Math.min(bodyText.length, idx + 40));
      }
      return { scrollWidth, innerWidth, hasOverflow, tofuCount, tofuSnippet };
    });

    if (domCheck.hasOverflow) {
      const finding = makeFinding(
        'medium',
        'layout_overflow',
        route,
        `Horizontal overflow detected (scrollWidth=${domCheck.scrollWidth} > innerWidth=${domCheck.innerWidth})`,
        {
          scrollWidth: domCheck.scrollWidth,
          innerWidth: domCheck.innerWidth,
        },
      );
      findings.push(finding);
      routeFindings.push(finding);
    }

    if (domCheck.tofuCount > 0) {
      const finding = makeFinding(
        'high',
        'tofu_glyph',
        route,
        `Detected ${domCheck.tofuCount} tofu replacement glyph(s) (\\u25a1) in visible text`,
        {
          count: domCheck.tofuCount,
          snippet: domCheck.tofuSnippet,
        },
      );
      findings.push(finding);
      routeFindings.push(finding);
    }

    return routeFindings;
  };

  const captureFailureScreenshot = async (label: string): Promise<string> => {
    await fs.mkdir(config.screenshotsDir, { recursive: true });
    const safeLabel =
      label
        .toLowerCase()
        .replace(/[^a-z0-9._-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 80) || 'failure';
    const fileName = `${Date.now()}-${safeLabel}.png`;
    const outPath = path.join(config.screenshotsDir, fileName);
    await page.screenshot({ path: outPath, fullPage: true });
    return outPath;
  };

  const persistState = async (): Promise<void> => {
    await fs.mkdir(config.runDir, { recursive: true });
    await context.storageState({ path: config.storageStatePath });
    try {
      const dump = await page.evaluate(() => {
        const out: Record<string, string> = {};
        for (let i = 0; i < window.localStorage.length; i++) {
          const k = window.localStorage.key(i);
          if (k !== null) {
            const v = window.localStorage.getItem(k);
            if (v !== null) out[k] = v;
          }
        }
        return out;
      });
      await atomicWriteJson(config.localStorageDumpPath, dump);
    } catch {
      // Page may be on about:blank; storageState.json is still persisted.
    }
  };

  const close = async (): Promise<void> => {
    await context.close();
    await browser.close();
  };

  return {
    browser,
    context,
    page,
    findings,
    setCurrentRoute: (route: string) => {
      currentRoute = route;
    },
    runPassiveDomChecks,
    captureFailureScreenshot,
    persistState,
    close,
  };
}
