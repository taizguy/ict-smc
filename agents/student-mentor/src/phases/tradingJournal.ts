import crypto from 'node:crypto';
import { waitForAppHydrated, type BrowserSession } from '../browser.ts';
import { saveCheckpoint } from '../checkpoint.ts';
import type {
  AgentConfig,
  AuditCategory,
  AuditFinding,
  AuditSeverity,
  LabRunSummary,
  RunCheckpoint,
} from '../types.ts';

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

export async function runTradingJournalPhase(params: {
  session: BrowserSession;
  config: AgentConfig;
  checkpoint: RunCheckpoint;
}): Promise<LabRunSummary> {
  const { session, config, checkpoint } = params;
  const prefix = config.locale === 'ur' ? '/ur' : '';
  const route = `${prefix}/tools/journal/`;
  const url = `${config.targetUrl}${route}`;

  session.setCurrentRoute(route);
  await session.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await waitForAppHydrated(session.page);
  await session.page.waitForSelector('section.jrn-card.jrn-command-bar', {
    state: 'visible',
    timeout: 20000,
  });
  await session.runPassiveDomChecks(route);

  const hydrationAlert = await session.page.evaluate(() => {
    const alert = document.querySelector('[role="alert"]');
    return alert ? (alert.textContent ?? '').trim() : null;
  });
  if (hydrationAlert) {
    session.findings.push(
      makeFinding('critical', 'state_sync', route, `Journal storage hydration error: ${hydrationAlert}`),
    );
  }

  // 1. Open Slide-Over Trade Logger & create a valid trade
  const logTradeBtn = session.page.locator('button.jrn-cta:has-text("Log Trade")').first();
  await logTradeBtn.click({ timeout: 5000 });

  const submitBtn = session.page.locator('.jrn-drawer-foot button[type="submit"].jrn-cta').first();
  await submitBtn.waitFor({ state: 'visible', timeout: 5000 });

  const drawer = session.page.locator('.jrn-drawer-foot').locator('..');
  await drawer.locator('input').nth(0).fill('MNQ');

  // Fill required time (HH:MM) and signed R-multiple (>0 for WIN)
  const fieldUpdates = await session.page.evaluate(() => {
    const formEl = document.querySelector('.jrn-drawer-foot')?.closest('form');
    if (!formEl) return { ok: false, hasAsset: false, hasTime: false, hasR: false };
    const labels = Array.from(formEl.querySelectorAll('label'));
    const hasAsset = labels.some((l) => /Asset|Symbol/i.test(l.textContent || '') && Boolean(l.querySelector('input, select')));
    const hasTime = labels.some((l) => /Time/i.test(l.textContent || '') && Boolean(l.querySelector('input, select')));
    const hasR = labels.some((l) => /Realized R|R-Multiple/i.test(l.textContent || '') && Boolean(l.querySelector('input, select')));
    return { ok: true, hasAsset, hasTime, hasR };
  });

  // Use Playwright fill on specific inputs inside the drawer form
  const form = session.page.locator('.jrn-drawer-foot').locator('xpath=ancestor::form');
  const timeInput = form.locator('input[type="time"], label:has-text("Time") input').first();
  if ((await timeInput.count()) > 0) {
    await timeInput.fill('09:45');
  }
  const rInput = form.locator('label:has-text("R") input[type="number"], label:has-text("R-Multiple") input').first();
  if ((await rInput.count()) > 0) {
    await rInput.fill('2.5');
  }
  const pnlInput = form.locator('label:has-text("P&L") input, label:has-text("USD") input').first();
  if ((await pnlInput.count()) > 0) {
    await pnlInput.fill('250');
  }

  if (!(await submitBtn.isDisabled().catch(() => true))) {
    await submitBtn.click({ timeout: 4000 });
    await session.page.waitForTimeout(300);
  }

  // Check for "1 trades" singular/plural typo
  const bodyText = await session.page.evaluate(() => document.body.innerText || '');
  if (/\b1\s+trades\b/i.test(bodyText)) {
    session.findings.push(
      makeFinding('low', 'ui_bug', route, 'Singular/plural UI typo detected: "1 trades"'),
    );
  }

  // 2. Test Account filters & View tabs
  const propFilterBtn = session.page.locator('.jrn-seg[aria-label="Account filter"] button:has-text("Prop")').first();
  if ((await propFilterBtn.count()) > 0) await propFilterBtn.click({ timeout: 2000 }).catch(() => undefined);
  const backtestFilterBtn = session.page.locator('.jrn-seg[aria-label="Account filter"] button:has-text("Backtest")').first();
  if ((await backtestFilterBtn.count()) > 0) await backtestFilterBtn.click({ timeout: 2000 }).catch(() => undefined);
  const allFilterBtn = session.page.locator('.jrn-seg[aria-label="Account filter"] button:has-text("All")').first();
  if ((await allFilterBtn.count()) > 0) await allFilterBtn.click({ timeout: 2000 }).catch(() => undefined);

  const tabs = session.page.locator('nav.jrn-tabs a.jrn-pill');
  const tabCount = await tabs.count();
  for (let i = 0; i < tabCount; i++) {
    await tabs.nth(i).click({ timeout: 2000 }).catch(() => undefined);
  }
  if (tabCount > 0) {
    await tabs.first().click({ timeout: 2000 }).catch(() => undefined);
  }

  // 3. Exercise Export JSON backup
  let exportTriggered = false;
  const exportBtn = session.page.locator('section[aria-label="Local backup and CSV import"] button:has-text("Export JSON backup")').first();
  if ((await exportBtn.count()) > 0) {
    const [download] = await Promise.all([
      session.page.waitForEvent('download', { timeout: 4000 }).catch(() => null),
      exportBtn.click({ timeout: 3000 }),
    ]);
    exportTriggered = Boolean(download);
  }

  // 4. Reload & verify learnsmc_journal_v2 persistence
  await session.page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
  await waitForAppHydrated(session.page);
  await session.page.waitForSelector('section.jrn-card.jrn-command-bar', {
    state: 'visible',
    timeout: 20000,
  });

  const journalRaw = await session.page.evaluate(() => {
    try {
      const raw = window.localStorage.getItem('learnsmc_journal_v2');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const entriesCount = Array.isArray(journalRaw?.value)
    ? journalRaw.value.length
    : Array.isArray(journalRaw?.entries)
      ? journalRaw.entries.length
      : Array.isArray(journalRaw)
        ? journalRaw.length
        : 0;

  await session.persistState();

  const summary: LabRunSummary = {
    labId: 'journal',
    route,
    completedAt: new Date().toISOString(),
    passed: !hydrationAlert && fieldUpdates.ok,
    metrics: {
      hydrationErrorFree: !hydrationAlert,
      entriesCount,
      exportTriggered,
      tabsChecked: tabCount,
    },
  };

  checkpoint.wave2 = {
    ...checkpoint.wave2,
    labsCompleted: Array.from(new Set([...(checkpoint.wave2?.labsCompleted ?? []), 'journal'])),
    labSummaries: [...(checkpoint.wave2?.labSummaries ?? []), summary],
  };
  await saveCheckpoint(config.checkpointPath, checkpoint);

  return summary;
}
