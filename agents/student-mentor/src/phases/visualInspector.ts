import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { Page } from 'playwright';
import type { BrowserSession } from '../browser.ts';
import { saveCheckpoint } from '../checkpoint.ts';
import { resolvePublicBrainDir } from '../compiler.ts';
import {
  GEMINI_MODEL,
  geminiFetchWithRetry,
} from '../config.ts';
import { CorpusStore, computeSha256 } from '../corpusStore.ts';
import type {
  AgentConfig,
  AuditFinding,
  BrainIndex,
  BrainShard,
  RunCheckpoint,
  VisualInspectionResult,
  VisualInventoryItem,
} from '../types.ts';

export interface VisualInspectorPhaseResult {
  inspectedCount: number;
  skippedCount: number;
  failedCount: number;
  results: VisualInspectionResult[];
  enrichedShards: BrainShard[];
}

function makeUiFinding(
  route: string,
  message: string,
  severity: AuditFinding['severity'] = 'medium',
  details?: Record<string, unknown>,
  screenshotPath?: string,
): AuditFinding {
  return {
    id: crypto.randomUUID(),
    severity,
    category: 'ui_bug',
    route,
    message,
    ...(details ? { details } : {}),
    ...(screenshotPath ? { screenshotPath } : {}),
    timestamp: new Date().toISOString(),
  };
}

export async function loadShardsFromDisk(brainDir: string): Promise<BrainShard[]> {
  const indexPath = path.join(brainDir, 'index.json');
  const rawIndex = await fs.readFile(indexPath, 'utf8');
  const index = JSON.parse(rawIndex) as BrainIndex;
  const shards: BrainShard[] = [];
  for (const entry of index.shards) {
    const shardPath = path.join(brainDir, entry.file);
    try {
      const rawShard = await fs.readFile(shardPath, 'utf8');
      shards.push(JSON.parse(rawShard) as BrainShard);
    } catch {
      // Skip missing shard file
    }
  }
  return shards;
}

async function scrollToHydrate(page: Page): Promise<void> {
  const totalHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  const steps = 6;
  for (let s = 1; s <= steps; s++) {
    const targetY = Math.round((totalHeight * s) / steps);
    await page.evaluate((y) => window.scrollTo(0, y), targetY);
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(150);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(80);
}

interface ExtractedVisualDomDetails {
  ariaLabel: string;
  figcaption: string;
  headings: string[];
  svgLabels: string[];
  stepCaptions: string[];
  snapshotHash: string;
}

async function readVisualDomDetails(
  page: Page,
  selector: string,
): Promise<ExtractedVisualDomDetails | null> {
  return page.evaluate((sel: string) => {
    const el = document.querySelector(sel) as HTMLElement | null;
    if (!el) return null;

    const ariaLabel = (el.getAttribute('aria-label') ?? '').replace(/\s+/g, ' ').trim();
    const figcapEl = el.querySelector('figcaption');
    const figcaption = ((figcapEl as HTMLElement | null)?.innerText ?? figcapEl?.textContent ?? '')
      .replace(/\s+/g, ' ')
      .trim();

    const headings = Array.from(el.querySelectorAll('h2, h3, h4, .chapter-diagram-heading strong'))
      .map((h) => (h.textContent ?? '').replace(/\s+/g, ' ').trim())
      .filter(Boolean);

    const svgLabels = Array.from(el.querySelectorAll('svg text'))
      .map((t) => (t.textContent ?? '').replace(/\s+/g, ' ').trim())
      .filter((t) => t.length >= 2);

    const stepCaptions = Array.from(
      el.querySelectorAll('.diagram-steps li, .delivery-stage, [data-step-caption], figcaption p'),
    )
      .map((c) => ((c as HTMLElement).innerText ?? c.textContent ?? '').replace(/\s+/g, ' ').trim())
      .filter(Boolean);

    const combined = [ariaLabel, figcaption, headings.join('|'), svgLabels.join('|'), stepCaptions.join('|'), el.innerHTML.slice(0, 2000)].join('::');
    return {
      ariaLabel,
      figcaption,
      headings: Array.from(new Set(headings)).slice(0, 8),
      svgLabels: Array.from(new Set(svgLabels)).slice(0, 24),
      stepCaptions: Array.from(new Set(stepCaptions)).slice(0, 10),
      snapshotHash: combined,
    };
  }, selector);
}

function buildDeterministicExplanation(
  item: VisualInventoryItem,
  details: ExtractedVisualDomDetails | null,
  shardTitle: string,
): NonNullable<VisualInventoryItem['wave2Explanation']> {
  const title =
    item.caption ||
    details?.headings[0] ||
    details?.ariaLabel ||
    `Visual ${item.elementId}`;

  const keyElements: string[] = [];
  if (details?.svgLabels.length) {
    keyElements.push(...details.svgLabels.slice(0, 8));
  }
  if (details?.stepCaptions.length) {
    keyElements.push(...details.stepCaptions.slice(0, 4));
  }
  if (keyElements.length === 0 && details?.headings.length) {
    keyElements.push(...details.headings);
  }
  if (keyElements.length === 0) {
    keyElements.push(`${item.type.toUpperCase()} element (${item.selector})`);
  }

  const summaryParts = [
    `${title} on "${shardTitle}".`,
    details?.figcaption ? details.figcaption : '',
    item.hasStepControls ? 'Includes interactive step/playback controls.' : '',
  ].filter(Boolean);

  const commonMistakes = [
    'Treating schematic examples as live market signals rather than structural illustrations.',
    ...(item.hasStepControls
      ? ['Evaluating the final step without stepping through the preceding sequence states.']
      : []),
  ];

  return {
    summary: summaryParts.join(' ').slice(0, 450),
    keyElements: Array.from(new Set(keyElements)).slice(0, 10),
    commonMistakes,
    verifiedAt: new Date().toISOString(),
  };
}

async function buildGeminiVisualExplanation(
  item: VisualInventoryItem,
  screenshotPaths: string[],
  pageText: string,
  apiKey: string,
  model = GEMINI_MODEL,
): Promise<NonNullable<VisualInventoryItem['wave2Explanation']>> {
  const parts: Array<Record<string, unknown>> = [
    {
      text: [
        'You are inspecting a chart/diagram screenshot from a trading education page.',
        'Explain strictly what is visible in the image(s) and grounded in the page text below. Do not invent external claims.',
        `Route: ${item.route} | Element: ${item.elementId} | Caption: ${item.caption ?? 'N/A'}`,
        '--- PAGE TEXT EXCERPT ---',
        pageText.slice(0, 12000),
      ].join('\n\n'),
    },
  ];

  for (const shotPath of screenshotPaths.slice(0, 3)) {
    const buf = await fs.readFile(shotPath);
    parts.push({
      inlineData: {
        mimeType: 'image/png',
        data: buf.toString('base64'),
      },
    });
  }

  const res = await geminiFetchWithRetry(
    {
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            summary: { type: 'STRING' },
            keyElements: { type: 'ARRAY', items: { type: 'STRING' } },
            commonMistakes: { type: 'ARRAY', items: { type: 'STRING' } },
          },
          required: ['summary', 'keyElements', 'commonMistakes'],
        },
      },
    },
    { apiKey, model },
  );

  if (!res.ok) {
    throw new Error(`Gemini multimodal request failed with HTTP ${res.status}`);
  }
  const json = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const raw = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) throw new Error('Gemini multimodal response was empty');

  const parsed = JSON.parse(raw) as {
    summary?: string;
    keyElements?: string[];
    commonMistakes?: string[];
  };
  return {
    summary: (parsed.summary || item.caption || item.elementId).trim(),
    keyElements: Array.isArray(parsed.keyElements)
      ? parsed.keyElements.map((s) => String(s).trim()).filter(Boolean)
      : [],
    commonMistakes: Array.isArray(parsed.commonMistakes)
      ? parsed.commonMistakes.map((s) => String(s).trim()).filter(Boolean)
      : [],
    verifiedAt: new Date().toISOString(),
  };
}

export async function runVisualInspectorPhase(params: {
  session: BrowserSession;
  config: AgentConfig;
  checkpoint: RunCheckpoint;
  corpus: CorpusStore;
  shards?: BrainShard[];
  brainDir?: string;
}): Promise<VisualInspectorPhaseResult> {
  const { session, config, checkpoint, corpus } = params;
  const brainDir = params.brainDir ?? resolvePublicBrainDir(config.agentRoot);
  const allShards = params.shards && params.shards.length > 0
    ? params.shards
    : await loadShardsFromDisk(brainDir);

  await fs.mkdir(config.visualsDir, { recursive: true });

  const shardsWithVisuals = allShards.filter((s) => s.visuals.length > 0);
  const targetShards =
    config.limit !== undefined
      ? shardsWithVisuals.slice(0, config.limit)
      : shardsWithVisuals;

  let inspectedCount = 0;
  let skippedCount = 0;
  let failedCount = 0;
  const results: VisualInspectionResult[] = [];

  for (const shard of targetShards) {
    const fullUrl = `${config.targetUrl}${shard.route}`;
    session.setCurrentRoute(shard.route);

    try {
      await session.page.goto(fullUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await session.page.waitForSelector('main', { state: 'visible', timeout: 20000 });
      await scrollToHydrate(session.page);

      const visualsToInspect =
        config.limit !== undefined
          ? shard.visuals.slice(0, Math.min(config.limit, 4))
          : shard.visuals;

      for (const item of visualsToInspect) {
        if (config.incremental && item.wave2Explanation?.verifiedAt) {
          skippedCount++;
          continue;
        }

        const locator = session.page.locator(item.selector).first();
        const count = await locator.count();
        if (count === 0) {
          failedCount++;
          session.findings.push(
            makeUiFinding(
              shard.route,
              `Visual element "${item.elementId}" not found for selector ${item.selector}`,
            ),
          );
          continue;
        }

        await locator.scrollIntoViewIfNeeded({ timeout: 5000 }).catch(() => undefined);
        const box = await locator.boundingBox();
        if (!box || box.width <= 1 || box.height <= 1) {
          failedCount++;
          const failShot = await session
            .captureFailureScreenshot(`collapsed-visual-${item.elementId}`)
            .catch(() => undefined);
          session.findings.push(
            makeUiFinding(
              shard.route,
              `Visual element "${item.elementId}" has zero/collapsed bounding box`,
              'high',
              { selector: item.selector, box },
              failShot,
            ),
          );
          continue;
        }

        const screenshots: string[] = [];
        const step0Path = path.join(config.visualsDir, `${item.elementId}-step0.png`);
        if (await locator.isVisible().catch(() => false)) {
          await locator.screenshot({ path: step0Path, animations: 'disabled' });
          screenshots.push(step0Path);
        }

        const initialDetails = await readVisualDomDetails(session.page, item.selector);
        let prevDomHash = computeSha256(initialDetails?.snapshotHash ?? '');
        let stepCountVerified = 1;
        let updatedBetweenSteps = false;

        if (item.hasStepControls) {
          const nextBtn = locator
            .locator('button[aria-label*="Next" i], button:has-text("Next"), button:has-text("Step")')
            .first();
          const hasNext = (await nextBtn.count()) > 0 && (await nextBtn.isVisible().catch(() => false));
          if (hasNext) {
            for (let step = 1; step <= 3; step++) {
              const disabled = await nextBtn.isDisabled().catch(() => true);
              if (disabled) break;
              await nextBtn.click({ timeout: 3000 }).catch(() => undefined);
              await session.page.waitForTimeout(200);

              const stepShot = path.join(config.visualsDir, `${item.elementId}-step${step}.png`);
              if (await locator.isVisible().catch(() => false)) {
                await locator.screenshot({ path: stepShot, animations: 'disabled' });
                screenshots.push(stepShot);
              }
              stepCountVerified++;

              const nextDetails = await readVisualDomDetails(session.page, item.selector);
              const nextHash = computeSha256(nextDetails?.snapshotHash ?? '');
              if (nextHash !== prevDomHash) {
                updatedBetweenSteps = true;
                prevDomHash = nextHash;
              }
            }
            if (!updatedBetweenSteps && stepCountVerified > 1) {
              session.findings.push(
                makeUiFinding(
                  shard.route,
                  `Interactive step controls on "${item.elementId}" did not update DOM/caption between steps`,
                  'medium',
                  { elementId: item.elementId, selector: item.selector },
                ),
              );
            }
          }
        }

        let explanation: NonNullable<VisualInventoryItem['wave2Explanation']>;
        if (config.mode === 'gemini') {
          const apiKey = process.env.GEMINI_API_KEY;
          if (!apiKey) {
            throw new Error('GEMINI_API_KEY is required when running visualInspector in --mode=gemini.');
          }
          const pageText = corpus.getEntry(shard.route)?.normalizedText || shard.title;
          try {
            explanation = await buildGeminiVisualExplanation(item, screenshots, pageText, apiKey);
          } catch (err) {
            session.findings.push(
              makeUiFinding(
                shard.route,
                `Gemini visual explanation failed for "${item.elementId}": ${(err as Error).message}`,
                'high',
              ),
            );
            explanation = buildDeterministicExplanation(item, initialDetails, shard.title);
          }
        } else {
          explanation = buildDeterministicExplanation(item, initialDetails, shard.title);
        }

        item.wave2Explanation = explanation;
        inspectedCount++;
        results.push({
          elementId: item.elementId,
          route: shard.route,
          screenshots,
          stepCountVerified,
          updatedBetweenSteps,
          explanation,
        });
      }
    } catch (err) {
      failedCount++;
      const failShot = await session
        .captureFailureScreenshot(`visual-phase-${shard.id}`)
        .catch(() => undefined);
      session.findings.push(
        makeUiFinding(
          shard.route,
          `Visual inspection failed on ${shard.route}: ${(err as Error).message}`,
          'high',
          undefined,
          failShot,
        ),
      );
    }
  }

  checkpoint.wave2 = {
    ...checkpoint.wave2,
    visualsInspected: (checkpoint.wave2?.visualsInspected ?? 0) + inspectedCount,
  };
  await saveCheckpoint(config.checkpointPath, checkpoint);

  return {
    inspectedCount,
    skippedCount,
    failedCount,
    results,
    enrichedShards: allShards,
  };
}
