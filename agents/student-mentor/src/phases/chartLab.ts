import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { Page } from 'playwright';
import { waitForAppHydrated, type BrowserSession } from '../browser.ts';
import { saveCheckpoint } from '../checkpoint.ts';
import { normalizeRoutePath } from '../corpusStore.ts';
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

async function waitForCanvasBox(page: Page): Promise<{ x: number; y: number; width: number; height: number } | null> {
  try {
    await page.waitForFunction(() => {
      const c = document.querySelector('.studio-canvas-stage canvas') as HTMLCanvasElement | null;
      if (!c) return false;
      const r = c.getBoundingClientRect();
      return r.width > 50 && r.height > 50;
    }, undefined, { timeout: 15000 });
    return await page.locator('.studio-canvas-stage canvas').first().boundingBox();
  } catch {
    return null;
  }
}

async function askGeminiForCanvasAction(
  screenshotPath: string,
  missionText: string,
): Promise<{ action: 'DRAW' | 'NO_TRADE'; x1Pct: number; y1Pct: number; x2Pct: number; y2Pct: number } | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const buf = await fs.readFile(screenshotPath);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: [
                'You are solving an interactive Chart Lab drill. Given the chart screenshot and mission prompt, return either NO_TRADE or normalized canvas drag coordinates (0.1 to 0.9).',
                `Mission: ${missionText}`,
              ].join('\n\n'),
            },
            { inlineData: { mimeType: 'image/png', data: buf.toString('base64') } },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            action: { type: 'STRING', enum: ['DRAW', 'NO_TRADE'] },
            x1Pct: { type: 'NUMBER' },
            y1Pct: { type: 'NUMBER' },
            x2Pct: { type: 'NUMBER' },
            y2Pct: { type: 'NUMBER' },
          },
          required: ['action', 'x1Pct', 'y1Pct', 'x2Pct', 'y2Pct'],
        },
      },
    }),
  });

  if (!res.ok) return null;
  const json = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const raw = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) return null;
  return JSON.parse(raw) as { action: 'DRAW' | 'NO_TRADE'; x1Pct: number; y1Pct: number; x2Pct: number; y2Pct: number };
}

export async function runChartLabPhase(params: {
  session: BrowserSession;
  config: AgentConfig;
  checkpoint: RunCheckpoint;
}): Promise<LabRunSummary> {
  const { session, config, checkpoint } = params;
  const prefix = config.locale === 'ur' ? '/ur' : '';
  const hubRoute = `${prefix}/tools/chartlab/`;
  const hubUrl = `${config.targetUrl}${hubRoute}`;

  session.setCurrentRoute(hubRoute);
  await session.page.goto(hubUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await waitForAppHydrated(session.page);
  await session.page.waitForSelector('main', { state: 'visible', timeout: 20000 });
  await session.runPassiveDomChecks(hubRoute);

  // If on hub, navigate into the first drill workspace
  const hasWorkspace = (await session.page.locator('button[aria-label="Select Chart Lab drill"]').count()) > 0;
  if (!hasWorkspace) {
    const firstDrillLink = session.page.locator('main a[href*="/tools/chartlab/"]').first();
    if ((await firstDrillLink.count()) > 0) {
      await firstDrillLink.click({ timeout: 5000 });
      await waitForAppHydrated(session.page);
      await session.page.waitForSelector('button[aria-label="Select Chart Lab drill"]', {
        state: 'visible',
        timeout: 20000,
      });
    }
  }

  // Enumerate drills from the 4-track popover (<button role="option" class="studio-tracks-option">)
  const drillTrigger = session.page.locator('button[aria-label="Select Chart Lab drill"]').first();
  let drillTitles: string[] = [];
  if ((await drillTrigger.count()) > 0) {
    await drillTrigger.click({ timeout: 4000 });
    const popover = session.page.locator('.studio-tracks-popover[aria-label="Chart Lab tracks and drills"]');
    await popover.waitFor({ state: 'visible', timeout: 5000 }).catch(() => undefined);

    drillTitles = await session.page.evaluate(() => {
      const pop = document.querySelector('.studio-tracks-popover');
      if (!pop) return [];
      const opts = Array.from(pop.querySelectorAll('button.studio-tracks-option')) as HTMLButtonElement[];
      return opts
        .map((b) => (b.querySelector('.studio-tracks-option-title')?.textContent ?? b.textContent ?? '').trim())
        .filter(Boolean);
    });

    // Close popover
    await drillTrigger.click({ timeout: 3000 }).catch(() => undefined);
  }

  const targetDrills =
    config.limit !== undefined ? drillTitles.slice(0, config.limit) : drillTitles;

  let drillsVisited = 0;
  let canvasReadyCount = 0;
  let popoverVerifiedCount = 0;
  let feedbacksFired = 0;

  for (let dIdx = 0; dIdx < targetDrills.length; dIdx++) {
    const drillTitle = targetDrills[dIdx];
    if (dIdx > 0 && (await drillTrigger.count()) > 0) {
      await drillTrigger.click({ timeout: 4000 });
      const popover = session.page.locator('.studio-tracks-popover[aria-label="Chart Lab tracks and drills"]');
      await popover.waitFor({ state: 'visible', timeout: 5000 }).catch(() => undefined);
      const optBtn = popover.locator('button.studio-tracks-option').nth(dIdx);
      if ((await optBtn.count()) > 0) {
        await optBtn.click({ timeout: 4000 });
        await session.page.waitForTimeout(300);
      }
    }

    const route = normalizeRoutePath(new URL(session.page.url()).pathname);
    session.setCurrentRoute(route);

    const box = await waitForCanvasBox(session.page);
    drillsVisited++;
    if (!box) {
      const shot = await session.captureFailureScreenshot(`chartlab-no-canvas-${drillsVisited}`).catch(() => undefined);
      session.findings.push(
        makeFinding('critical', 'ui_bug', route, 'Chart Lab .studio-canvas-stage canvas did not render with non-zero dimensions', undefined, shot),
      );
      continue;
    }
    canvasReadyCount++;
    await session.runPassiveDomChecks(route);

    // Hover & click canvas center to verify .studio-ohlc-popover renders, then dismiss it
    const cx = box.x + box.width * 0.5;
    const cy = box.y + box.height * 0.5;
    await session.page.mouse.move(cx, cy);
    await session.page.mouse.click(cx, cy);
    await session.page.waitForTimeout(150);

    const ohlcPopover = session.page.locator('.studio-ohlc-popover[role="status"]');
    if ((await ohlcPopover.count()) > 0 && (await ohlcPopover.first().isVisible().catch(() => false))) {
      popoverVerifiedCount++;
      const closePopoverBtn = session.page.locator('button.studio-ohlc-close[aria-label="Close candle details"]').first();
      if ((await closePopoverBtn.count()) > 0) {
        await closePopoverBtn.click({ timeout: 2000 }).catch(() => undefined);
      }
    }

    // Exercise 1 Example and X-Ray [X]
    const exampleBtn = session.page.locator('button:has-text("1 Example")').first();
    if ((await exampleBtn.count()) > 0 && (await exampleBtn.isVisible().catch(() => false))) {
      await exampleBtn.click({ timeout: 2000 }).catch(() => undefined);
      await exampleBtn.click({ timeout: 2000 }).catch(() => undefined);
    }

    const xrayBtn = session.page.locator('button:has-text("X-Ray [X]")').first();
    if ((await xrayBtn.count()) > 0 && (await xrayBtn.isVisible().catch(() => false))) {
      await xrayBtn.click({ timeout: 2000 }).catch(() => undefined);
      await xrayBtn.click({ timeout: 2000 }).catch(() => undefined);
    }

    const missionText =
      (await session.page.locator('.studio-canvas-stage').locator('..').textContent().catch(() => ''))?.slice(0, 300) ||
      route;

    const noTradeBtn = session.page.locator('button:has-text("No Trade")').first();
    const hasNoTrade = (await noTradeBtn.count()) > 0 && (await noTradeBtn.isVisible().catch(() => false));

    if (config.mode === 'gemini') {
      await fs.mkdir(config.visualsDir, { recursive: true });
      for (let attempt = 1; attempt <= 3; attempt++) {
        if (attempt === 2 && (await exampleBtn.count()) > 0) {
          await exampleBtn.click({ timeout: 2000 }).catch(() => undefined);
        }
        const shotPath = path.join(config.visualsDir, `chartlab-drill-${drillsVisited}-attempt${attempt}.png`);
        await session.page.locator('.studio-canvas-stage').first().screenshot({ path: shotPath });
        const plan = await askGeminiForCanvasAction(shotPath, missionText);
        if (plan?.action === 'NO_TRADE' && hasNoTrade) {
          await noTradeBtn.click({ timeout: 2000 });
          break;
        }
        const x1 = box.x + box.width * Math.min(0.85, Math.max(0.15, plan?.x1Pct ?? 0.35));
        const y1 = box.y + box.height * Math.min(0.85, Math.max(0.15, plan?.y1Pct ?? 0.35));
        const x2 = box.x + box.width * Math.min(0.85, Math.max(0.15, plan?.x2Pct ?? 0.65));
        const y2 = box.y + box.height * Math.min(0.85, Math.max(0.15, plan?.y2Pct ?? 0.65));

        const toolBtn = session.page.locator('aside.tool-rail button.tool-rail-btn').nth(1);
        if ((await toolBtn.count()) > 0) await toolBtn.click({ timeout: 2000 }).catch(() => undefined);
        await session.page.mouse.move(x1, y1);
        await session.page.mouse.down();
        await session.page.mouse.move(x2, y2, { steps: 6 });
        await session.page.mouse.up();
        await session.page.waitForTimeout(200);
        if ((await session.page.locator('[role="status"] button[aria-label="Dismiss feedback"]').count()) > 0) {
          feedbacksFired++;
          break;
        }
      }
    } else if (hasNoTrade) {
      await noTradeBtn.click({ timeout: 2000 }).catch(() => undefined);
      await session.page.waitForTimeout(150);
      if ((await session.page.locator('[role="status"] button[aria-label="Dismiss feedback"]').count()) > 0) {
        feedbacksFired++;
      }
    } else {
      const toolBtn = session.page.locator('aside.tool-rail button.tool-rail-btn').nth(1);
      if ((await toolBtn.count()) > 0) {
        await toolBtn.click({ timeout: 2000 }).catch(() => undefined);
      }
      await session.page.mouse.move(box.x + box.width * 0.35, box.y + box.height * 0.4);
      await session.page.mouse.down();
      await session.page.mouse.move(box.x + box.width * 0.65, box.y + box.height * 0.6, { steps: 6 });
      await session.page.mouse.up();
      await session.page.waitForTimeout(200);
      if ((await session.page.locator('[role="status"] button[aria-label="Dismiss feedback"]').count()) > 0) {
        feedbacksFired++;
      }
    }

    const dismissBtn = session.page.locator('[role="status"] button[aria-label="Dismiss feedback"]').first();
    if ((await dismissBtn.count()) > 0) {
      await dismissBtn.click({ timeout: 2000 }).catch(() => undefined);
    }
  }

  // Reload last drill and check learnsmc_chartlab_v2 schema
  await session.page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
  await waitForCanvasBox(session.page);
  const storedChartLab = await session.page.evaluate(() => {
    try {
      const raw = window.localStorage.getItem('learnsmc_chartlab_v2');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  if (storedChartLab !== null && !Array.isArray(storedChartLab.masteredDrillIds)) {
    session.findings.push(
      makeFinding('high', 'state_sync', hubRoute, 'learnsmc_chartlab_v2 has invalid masteredDrillIds schema', {
        storedChartLab,
      }),
    );
  }

  await session.persistState();

  const summary: LabRunSummary = {
    labId: 'chartlab',
    route: hubRoute,
    completedAt: new Date().toISOString(),
    passed: drillsVisited > 0 && canvasReadyCount === drillsVisited,
    metrics: {
      discoveredDrills: drillTitles.length,
      drillsVisited,
      canvasReadyCount,
      popoverVerifiedCount,
      feedbacksFired,
      masteredCount: Array.isArray(storedChartLab?.masteredDrillIds)
        ? storedChartLab.masteredDrillIds.length
        : 0,
    },
  };

  checkpoint.wave2 = {
    ...checkpoint.wave2,
    labsCompleted: Array.from(new Set([...(checkpoint.wave2?.labsCompleted ?? []), 'chartlab'])),
    labSummaries: [...(checkpoint.wave2?.labSummaries ?? []), summary],
  };
  await saveCheckpoint(config.checkpointPath, checkpoint);

  return summary;
}
