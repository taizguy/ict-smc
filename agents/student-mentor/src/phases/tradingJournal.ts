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

  const form = session.page.locator('.jrn-drawer-foot').locator('xpath=ancestor::form');
  await form.locator('input[name="asset"]').fill('MNQ');
  await form.locator('input[name="time"]').fill('09:45');
  await form.locator('input[name="r"]').fill('2.5');
  await form.locator('input[name="pnl"]').fill('250');

  const fieldUpdates = await session.page.evaluate(() => {
    const formEl = document.querySelector('.jrn-drawer-foot')?.closest('form');
    if (!formEl) return { ok: false, hasAsset: false, hasTime: false, hasR: false };
    const hasAsset = Boolean(formEl.querySelector('input[name="asset"]'));
    const hasTime = Boolean(formEl.querySelector('input[name="time"]'));
    const hasR = Boolean(formEl.querySelector('input[name="r"]'));
    return { ok: hasAsset && hasTime && hasR, hasAsset, hasTime, hasR };
  });

  if (!(await submitBtn.isDisabled().catch(() => true))) {
    await submitBtn.click({ timeout: 4000 });
    try {
      await session.page.locator('.jrn-drawer-backdrop').waitFor({ state: 'hidden', timeout: 5000 });
    } catch {
      session.findings.push(
        makeFinding(
          'high',
          'ui_bug',
          route,
          'Trade logger drawer (.jrn-drawer-backdrop) remained visible after clicking Save Execution',
        ),
      );
    }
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
