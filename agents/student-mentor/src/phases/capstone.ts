import crypto from 'node:crypto';
import path from 'node:path';
import { waitForAppHydrated, type BrowserSession } from '../browser.ts';
import { exportCapstoneArtifacts, type CapstoneExportResult } from '../capstone/journalExporter.ts';
import { PROP_CHALLENGE_LIST } from '../capstone/propRuleEngine.ts';
import { loadIntradayWindow } from '../capstone/sessionLoader.ts';
import {
  loadFrozenMentorBrain,
  simulateChallengeWindow,
  type ChallengeSimulationResult,
} from '../capstone/studentTrader.ts';
import { saveCheckpoint } from '../checkpoint.ts';
import type { CorpusStore } from '../corpusStore.ts';
import type { AgentConfig, CapstoneRunSummary, RunCheckpoint } from '../types.ts';

export interface CapstonePhaseResult {
  brainHash: string;
  startDate: string;
  endDate: string;
  tradingDays: number;
  results: ChallengeSimulationResult[];
  summaries: CapstoneRunSummary[];
  exportResult: CapstoneExportResult;
  journalImportVerified: boolean;
  importedTradeCount: number;
  screenshotPath?: string;
}

export async function runCapstonePhase(params: {
  session: BrowserSession;
  config: AgentConfig;
  checkpoint: RunCheckpoint;
  corpus?: CorpusStore;
}): Promise<CapstonePhaseResult> {
  const { session, config, checkpoint, corpus } = params;
  const effectiveDays =
    config.limit !== undefined
      ? Math.min(config.capstoneDays, config.limit)
      : config.capstoneDays;

  const brain = await loadFrozenMentorBrain(config.agentRoot);
  const intradayWindow = await loadIntradayWindow({
    agentRoot: config.agentRoot,
    requestedDays: effectiveDays,
    startDate: config.capstoneStart,
  });

  const results: ChallengeSimulationResult[] = [];
  for (const rulebook of PROP_CHALLENGE_LIST) {
    const res = await simulateChallengeWindow({
      rulebook,
      challengeId: rulebook.id,
      window: intradayWindow,
      brain,
      mode: config.mode,
      corpus,
    });
    results.push(res);
    session.findings.push(...res.findings);
  }

  const outDir = path.join(config.runDir, 'capstone-prop-challenges');
  const exportResult = await exportCapstoneArtifacts({
    outDir,
    runId: config.runId,
    window: intradayWindow,
    results,
    brainHash: brain.brainHash,
  });

  const summaries: CapstoneRunSummary[] = results.map((r) => ({
    ...r.summary,
    journalExportPath: exportResult.journalPaths[r.challengeId],
  }));

  // Live /tools/journal/ Browser Import Verification in an isolated Playwright context
  const prefix = config.locale === 'ur' ? '/ur' : '';
  const journalRoute = `${prefix}/tools/journal/`;
  const journalUrl = `${config.targetUrl}${journalRoute}`;
  const expectedCount = results[0]?.trades.length ?? 0;
  let importedTradeCount = 0;
  let journalImportVerified = false;
  const screenshotPath = path.join(config.screenshotsDir, 'capstone-journal-verified.png');

  const isolatedContext = await session.browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  try {
    const page = await isolatedContext.newPage();
    await page.goto(journalUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await waitForAppHydrated(page);
    await page.waitForSelector('section.jrn-card.jrn-command-bar', {
      state: 'visible',
      timeout: 20000,
    });

    const fileInput = page
      .locator('section[aria-label="Local backup and CSV import"] input[type="file"][accept*="json"]')
      .first();
    await fileInput.setInputFiles(exportResult.challenge1JournalPath);

    await page
      .waitForFunction(
        (exp: number) => {
          try {
            const raw = window.localStorage.getItem('learnsmc_journal_v2');
            if (!raw) return exp === 0;
            const parsed = JSON.parse(raw) as { entries?: unknown[] };
            return Array.isArray(parsed?.entries) && parsed.entries.length === exp;
          } catch {
            return false;
          }
        },
        expectedCount,
        { timeout: 6000 },
      )
      .catch(() => undefined);

    const alertText = await page.evaluate(() => {
      const el = document.querySelector('[role="alert"]');
      return el ? (el.textContent ?? '').trim() : null;
    });

    importedTradeCount = await page.evaluate(() => {
      try {
        const raw = window.localStorage.getItem('learnsmc_journal_v2');
        if (!raw) return 0;
        const parsed = JSON.parse(raw) as { entries?: unknown[] };
        return Array.isArray(parsed?.entries) ? parsed.entries.length : 0;
      } catch {
        return 0;
      }
    });

    // Switch to Trade Log tab to verify rendered table rows
    const tradeLogTab = page.locator('nav.jrn-tabs a.jrn-pill').nth(1);
    if ((await tradeLogTab.count()) > 0) {
      await tradeLogTab.click({ timeout: 3000 });
      await page.waitForTimeout(200);
    }

    const renderedRows = await page.locator('table.jrn-table tbody tr').count();
    await page.screenshot({ path: screenshotPath, fullPage: false });

    const countMatches = importedTradeCount === expectedCount;
    const uiMatches = expectedCount === 0 || renderedRows === expectedCount;
    journalImportVerified = !alertText && countMatches && uiMatches;

    if (!journalImportVerified) {
      session.findings.push({
        id: crypto.randomUUID(),
        severity: 'critical',
        category: 'state_sync',
        route: journalRoute,
        message: `Capstone journal import verification failed (alert=${alertText ?? 'none'}, expected=${expectedCount}, stored=${importedTradeCount}, uiRows=${renderedRows})`,
        screenshotPath,
        timestamp: new Date().toISOString(),
      });
    }
  } finally {
    await isolatedContext.close();
  }

  checkpoint.wave3 = {
    ...checkpoint.wave3,
    capstoneSummary: summaries[0],
  };
  await saveCheckpoint(config.checkpointPath, checkpoint);

  return {
    brainHash: brain.brainHash,
    startDate: intradayWindow.startDate,
    endDate: intradayWindow.endDate,
    tradingDays: intradayWindow.sessions.length,
    results,
    summaries,
    exportResult,
    journalImportVerified,
    importedTradeCount,
    screenshotPath,
  };
}
