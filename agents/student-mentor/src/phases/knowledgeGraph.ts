import crypto from 'node:crypto';
import { waitForAppHydrated, type BrowserSession } from '../browser.ts';
import { saveCheckpoint } from '../checkpoint.ts';
import { normalizeForCitationMatch, verifyCitation } from '../citationVerifier.ts';
import { CorpusStore } from '../corpusStore.ts';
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

function tokenize(text: string): string[] {
  return normalizeForCitationMatch(text)
    .split(/\s+/)
    .filter((w) => w.length >= 3);
}

function scoreOptionsDeterministically(
  prompt: string,
  options: string[],
  corpus: CorpusStore,
): { bestIndex: number; bestScore: number } {
  const entries = corpus.getVisitedRoutes().map((r) => corpus.getEntry(r)!).filter(Boolean);
  const promptTokens = tokenize(prompt);
  let bestIndex = 0;
  let bestScore = 0;

  for (let i = 0; i < options.length; i++) {
    const optTokens = Array.from(new Set([...tokenize(options[i]), ...promptTokens]));
    let maxOverlap = 0;
    for (const entry of entries) {
      const hay = normalizeForCitationMatch(entry.normalizedText);
      let hits = 0;
      for (const tok of optTokens) {
        if (hay.includes(tok)) hits++;
      }
      const phrase = normalizeForCitationMatch(options[i]);
      if (phrase.length >= 12 && hay.includes(phrase)) {
        hits += 5;
      }
      if (hits > maxOverlap) maxOverlap = hits;
    }
    if (maxOverlap > bestScore) {
      bestScore = maxOverlap;
      bestIndex = i;
    }
  }
  return { bestIndex, bestScore };
}

async function pickOptionWithGemini(
  prompt: string,
  options: string[],
  corpus: CorpusStore,
  findings: AuditFinding[],
): Promise<number | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const entries = corpus.getVisitedRoutes().map((r) => corpus.getEntry(r)!).filter(Boolean);
  const queryTokens = tokenize(`${prompt} ${options.join(' ')}`);
  const ranked = entries
    .map((e) => {
      const hay = normalizeForCitationMatch(e.normalizedText);
      const score = queryTokens.reduce((acc, tok) => acc + (hay.includes(tok) ? 1 : 0), 0);
      return { entry: e, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .filter((r) => r.score > 0);

  if (ranked.length === 0) return null;

  const contextText = ranked
    .map((r) => `Route: ${r.entry.route}\n${r.entry.normalizedText.slice(0, 3500)}`)
    .join('\n\n---\n\n');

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
                'Answer this multiple-choice Recall Check strictly using the visited page excerpts below.',
                'Return chosenIndex (0-based) and a verbatim quote + route URL supporting it.',
                `Question: ${prompt}`,
                `Options:\n${options.map((o, i) => `[${i}] ${o}`).join('\n')}`,
                '--- VISITED EXCERPTS ---',
                contextText,
              ].join('\n\n'),
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.0,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            chosenIndex: { type: 'INTEGER' },
            url: { type: 'STRING' },
            quote: { type: 'STRING' },
          },
          required: ['chosenIndex', 'url', 'quote'],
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
  const parsed = JSON.parse(raw) as { chosenIndex?: number; url?: string; quote?: string };
  if (
    typeof parsed.chosenIndex !== 'number' ||
    parsed.chosenIndex < 0 ||
    parsed.chosenIndex >= options.length
  ) {
    return null;
  }
  const check = verifyCitation(
    {
      url: parsed.url || ranked[0].entry.route,
      quote: parsed.quote || '',
      capturedAt: new Date().toISOString(),
    },
    corpus,
    corpus.getVisitedRoutes(),
    findings,
  );
  return check.valid ? parsed.chosenIndex : null;
}

export async function runKnowledgeGraphPhase(params: {
  session: BrowserSession;
  config: AgentConfig;
  checkpoint: RunCheckpoint;
  corpus: CorpusStore;
}): Promise<LabRunSummary> {
  const { session, config, checkpoint, corpus } = params;
  const prefix = config.locale === 'ur' ? '/ur' : '';
  const route = `${prefix}/tools/knowledge-graph/`;
  const url = `${config.targetUrl}${route}`;

  session.setCurrentRoute(route);
  await session.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await waitForAppHydrated(session.page);
  await session.page.waitForSelector('.kg-segmented', { state: 'visible', timeout: 20000 });
  await session.runPassiveDomChecks(route);

  // 1. Test Core Spine | All Topics toggle
  const coreCount = await session.page.locator('[data-node-id]').count();
  const allTopicsBtn = session.page.locator(
    '.kg-segmented[aria-label="Curriculum scope"] button:has-text("All Topics")',
  );
  let allCount = coreCount;
  if ((await allTopicsBtn.count()) > 0) {
    await allTopicsBtn.first().click({ timeout: 3000 });
    await session.page.waitForTimeout(150);
    allCount = await session.page.locator('[data-node-id]').count();
    if (allCount <= coreCount) {
      session.findings.push(
        makeFinding(
          'medium',
          'ui_bug',
          route,
          `All Topics toggle did not expand node count (core=${coreCount}, all=${allCount})`,
        ),
      );
    }
  } else {
    session.findings.push(
      makeFinding('high', 'ui_bug', route, 'Missing "All Topics" scope toggle in Knowledge Graph'),
    );
  }

  // 2. Collect node IDs (capped by --limit)
  const allNodeIds = await session.page.evaluate(() =>
    Array.from(document.querySelectorAll('[data-node-id]'))
      .map((el) => el.getAttribute('data-node-id') || '')
      .filter(Boolean),
  );
  const targetNodeIds = config.limit !== undefined ? allNodeIds.slice(0, config.limit) : allNodeIds;

  let recallsAttempted = 0;
  let recallsPassed = 0;
  let traceExercised = false;

  for (const nodeId of targetNodeIds) {
    const nodeBtn = session.page.locator(`[data-node-id="${nodeId}"]`).first();
    if ((await nodeBtn.count()) === 0) continue;
    await nodeBtn.scrollIntoViewIfNeeded().catch(() => undefined);
    await nodeBtn.click({ timeout: 4000 });

    const inspector = session.page.locator('aside.kg-inspector[role="dialog"]');
    await inspector.waitFor({ state: 'visible', timeout: 5000 }).catch(() => undefined);
    if ((await inspector.count()) === 0) {
      session.findings.push(
        makeFinding('high', 'ui_bug', route, `Clicking node "${nodeId}" did not open .kg-inspector`),
      );
      continue;
    }

    // Recall check if present
    const optionLocator = inspector.locator('.kg-recall-options button.kg-recall-opt');
    const optionCount = await optionLocator.count();
    if (optionCount > 0) {
      const promptText =
        (await inspector.locator('.kg-recall-prompt').textContent().catch(() => ''))?.trim() || '';
      const optionTexts: string[] = [];
      for (let i = 0; i < optionCount; i++) {
        optionTexts.push(((await optionLocator.nth(i).textContent()) || '').trim());
      }

      let chosenIdx: number | null = null;
      if (config.mode === 'gemini') {
        chosenIdx = await pickOptionWithGemini(promptText, optionTexts, corpus, session.findings);
      }
      if (chosenIdx === null) {
        const det = scoreOptionsDeterministically(promptText, optionTexts, corpus);
        chosenIdx = det.bestIndex;
        if (det.bestScore === 0 && corpus.getVisitedRoutes().length > 0) {
          session.findings.push(
            makeFinding(
              'low',
              'curriculum_gap',
              route,
              `Knowledge Graph recall for "${nodeId}" had 0 token overlap with visited corpus`,
              { nodeId, promptText },
            ),
          );
        }
      }

      await optionLocator.nth(chosenIdx).click({ timeout: 3000 });
      recallsAttempted++;
      const feedback = inspector.locator('.kg-recall-feedback');
      await feedback.waitFor({ state: 'visible', timeout: 3000 }).catch(() => undefined);
      if ((await feedback.count()) === 0) {
        session.findings.push(
          makeFinding('high', 'ui_bug', route, `Recall feedback missing after clicking option on "${nodeId}"`),
        );
      } else {
        const cls = (await feedback.getAttribute('class')) || '';
        if (cls.includes('is-correct')) recallsPassed++;
      }
    }

    // Exercise Trace Setup playback once when available
    if (!traceExercised) {
      const traceBtn = inspector.locator('button:has-text("Trace Setup")');
      if ((await traceBtn.count()) > 0 && (await traceBtn.first().isVisible().catch(() => false))) {
        await traceBtn.first().click({ timeout: 3000 });
        const captionBar = session.page.locator('.kg-caption-bar[aria-label="Setup Trace Playback"]');
        if ((await captionBar.count()) > 0) {
          traceExercised = true;
        } else {
          session.findings.push(
            makeFinding('medium', 'ui_bug', route, 'Trace Setup did not render .kg-caption-bar playback'),
          );
        }
      }
    }

    const closeBtn = inspector.locator('button[aria-label*="Close" i]').first();
    if ((await closeBtn.count()) > 0) {
      await closeBtn.click({ timeout: 3000 }).catch(() => undefined);
    }
  }

  // 3. Test Build a Setup drawer
  let builderTested = false;
  const buildBtn = session.page.locator('button:has-text("Build a Setup")').first();
  if ((await buildBtn.count()) > 0 && (await buildBtn.isVisible().catch(() => false))) {
    await buildBtn.click({ timeout: 3000 });
    const drawer = session.page.locator('[aria-label*="Build a Setup"]').first();
    await drawer.waitFor({ state: 'visible', timeout: 4000 }).catch(() => undefined);
    if ((await drawer.count()) > 0) {
      const chips = drawer.locator('button[aria-pressed]');
      const chipCount = Math.min(await chips.count(), 2);
      for (let i = 0; i < chipCount; i++) {
        await chips.nth(i).click({ timeout: 2000 }).catch(() => undefined);
      }
      builderTested = true;
      await drawer.locator('button[aria-label*="Close" i]').first().click({ timeout: 3000 }).catch(() => undefined);
    } else {
      session.findings.push(
        makeFinding('medium', 'ui_bug', route, 'Build a Setup button did not open SetupBuilderDrawer'),
      );
    }
  }

  // 4. Reload & verify learnsmc_kg_v1 persistence
  await session.page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
  await waitForAppHydrated(session.page);
  await session.page.waitForSelector('.kg-segmented', { state: 'visible', timeout: 20000 });

  const persistedKg = await session.page.evaluate(() => {
    try {
      const raw = window.localStorage.getItem('learnsmc_kg_v1');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const persistedNodesCount =
    persistedKg && persistedKg.version === 1 && persistedKg.nodes
      ? Object.keys(persistedKg.nodes).length
      : 0;

  if (recallsAttempted > 0 && persistedNodesCount === 0) {
    const shot = await session.captureFailureScreenshot('kg-persistence-failed').catch(() => undefined);
    session.findings.push(
      makeFinding(
        'critical',
        'state_sync',
        route,
        'learnsmc_kg_v1 did not persist completed Recall Checks across reload',
        { recallsAttempted, persistedKg },
        shot,
      ),
    );
  }

  await session.persistState();

  const summary: LabRunSummary = {
    labId: 'knowledge-graph',
    route,
    completedAt: new Date().toISOString(),
    passed: persistedNodesCount > 0 || recallsAttempted === 0,
    metrics: {
      coreNodeCount: coreCount,
      allNodeCount: allCount,
      inspectedNodes: targetNodeIds.length,
      recallsAttempted,
      recallsPassed,
      traceExercised,
      builderTested,
      persistedNodesCount,
    },
  };

  checkpoint.wave2 = {
    ...checkpoint.wave2,
    labsCompleted: Array.from(new Set([...(checkpoint.wave2?.labsCompleted ?? []), 'knowledge-graph'])),
    labSummaries: [...(checkpoint.wave2?.labSummaries ?? []), summary],
  };
  await saveCheckpoint(config.checkpointPath, checkpoint);

  return summary;
}
