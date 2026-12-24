import crypto from 'node:crypto';
import { waitForAppHydrated, type BrowserSession } from '../browser.ts';
import { recordMasterySnapshot, saveCheckpoint } from '../checkpoint.ts';
import { normalizeForCitationMatch, verifyCitation } from '../citationVerifier.ts';
import { CorpusStore, normalizeRoutePath } from '../corpusStore.ts';
import type {
  AgentConfig,
  AuditCategory,
  AuditFinding,
  AuditSeverity,
  ExamQuestionAttempt,
  ExamRunSummary,
  RunCheckpoint,
} from '../types.ts';

export const EXPECTED_EXAM_SLUGS = [
  'foundations-mechanics',
  'imbalances-fvg-ce',
  'order-blocks-breakers',
  '2026-advanced-mastery',
  'final-certification',
] as const;

export interface FinalMasteryAudit {
  displayedOverallPercent: number | null;
  expectedOverallPercent: number;
  curriculumDone: number;
  curriculumTotal: number;
  examsPassed: number;
  examsTotal: number;
  chartLabDone: number;
  chartLabTotal: number;
  achieved100Pct: boolean;
  blockers: string[];
}

export interface ExamsPhaseResult {
  examSummaries: ExamRunSummary[];
  finalMastery: FinalMasteryAudit;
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

function tokenize(text: string): string[] {
  return normalizeForCitationMatch(text)
    .split(/\s+/)
    .filter((w) => w.length >= 3);
}

function scoreOptionsDeterministically(
  question: string,
  options: string[],
  corpus: CorpusStore,
): { bestIndex: number; bestScore: number } {
  const entries = corpus.getVisitedRoutes().map((r) => corpus.getEntry(r)!).filter(Boolean);
  const qTokens = tokenize(question);
  let bestIndex = 0;
  let bestScore = 0;

  for (let i = 0; i < options.length; i++) {
    const tokens = Array.from(new Set([...tokenize(options[i]), ...qTokens]));
    let maxOverlap = 0;
    for (const entry of entries) {
      const hay = normalizeForCitationMatch(entry.normalizedText);
      let hits = 0;
      for (const tok of tokens) {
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

async function pickExamOptionWithGemini(
  question: string,
  options: string[],
  corpus: CorpusStore,
  findings: AuditFinding[],
): Promise<{ chosenIndex: number; citedRoutes: string[] } | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const entries = corpus.getVisitedRoutes().map((r) => corpus.getEntry(r)!).filter(Boolean);
  const qTokens = tokenize(`${question} ${options.join(' ')}`);
  const ranked = entries
    .map((e) => {
      const hay = normalizeForCitationMatch(e.normalizedText);
      const score = qTokens.reduce((acc, tok) => acc + (hay.includes(tok) ? 1 : 0), 0);
      return { entry: e, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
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
                'Answer this exam question strictly using ONLY the visited page excerpts below.',
                'Return chosenIndex (0-based) and a verbatim { url, quote } citation copied from the excerpts.',
                `Question: ${question}`,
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

  const citedUrl = parsed.url || ranked[0].entry.route;
  const check = verifyCitation(
    {
      url: citedUrl,
      quote: parsed.quote || '',
      capturedAt: new Date().toISOString(),
    },
    corpus,
    corpus.getVisitedRoutes(),
    findings,
  );
  if (!check.valid) return null;
  return { chosenIndex: parsed.chosenIndex, citedRoutes: [normalizeRoutePath(citedUrl)] };
}

export async function runExamsAndMasteryPhase(params: {
  session: BrowserSession;
  config: AgentConfig;
  checkpoint: RunCheckpoint;
  corpus: CorpusStore;
}): Promise<ExamsPhaseResult> {
  const { session, config, checkpoint, corpus } = params;
  const prefix = config.locale === 'ur' ? '/ur' : '';
  const examsIndexRoute = `${prefix}/tools/profile/exams/`;

  session.setCurrentRoute(examsIndexRoute);
  await session.page.goto(`${config.targetUrl}${examsIndexRoute}`, {
    waitUntil: 'domcontentloaded',
    timeout: 30000,
  });
  await waitForAppHydrated(session.page);
  await session.page.waitForSelector('main', { state: 'visible', timeout: 20000 });
  await session.runPassiveDomChecks(examsIndexRoute);

  const discoveredExamRoutes = await session.page.evaluate(() => {
    const links = Array.from(
      document.querySelectorAll('a[href*="/tools/profile/exams/"]'),
    ) as HTMLAnchorElement[];
    const unique = new Set<string>();
    for (const a of links) {
      const href = a.getAttribute('href') || '';
      if (!href || /\/tools\/profile\/exams\/?$/.test(href)) continue;
      unique.add(href.endsWith('/') ? href : `${href}/`);
    }
    return Array.from(unique);
  });

  for (const slug of EXPECTED_EXAM_SLUGS) {
    if (!discoveredExamRoutes.some((r) => r.includes(`/exams/${slug}/`))) {
      session.findings.push(
        makeFinding('high', 'curriculum_gap', examsIndexRoute, `Exam route missing from index: ${slug}`),
      );
    }
  }

  const orderedRoutes = EXPECTED_EXAM_SLUGS.map((slug) => `${prefix}/tools/profile/exams/${slug}/`).filter(
    (r) => discoveredExamRoutes.some((d) => normalizeRoutePath(d) === r) || discoveredExamRoutes.length === 0,
  );
  const targetExamRoutes =
    config.limit !== undefined ? orderedRoutes.slice(0, config.limit) : orderedRoutes;

  const examSummaries: ExamRunSummary[] = [];

  for (const examRoute of targetExamRoutes) {
    const slug = examRoute.split('/').filter(Boolean).pop() || 'exam';
    session.setCurrentRoute(examRoute);
    await session.page.goto(`${config.targetUrl}${examRoute}`, {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
    await waitForAppHydrated(session.page);
    await session.page.waitForSelector('form.op-stack fieldset.op-card', {
      state: 'visible',
      timeout: 20000,
    });
    await session.runPassiveDomChecks(examRoute);

    const questions = await session.page.evaluate(() => {
      return Array.from(document.querySelectorAll('form.op-stack fieldset.op-card')).map((fs, qIdx) => {
        const legend = (fs.querySelector('legend.op-h3')?.textContent ?? '').replace(/\s+/g, ' ').trim();
        const firstInput = fs.querySelector('input[type="radio"]') as HTMLInputElement | null;
        const name = firstInput?.name || `q-${qIdx}`;
        const options = Array.from(fs.querySelectorAll('label.op-option-card span.op-opt')).map((s) =>
          (s.textContent ?? '').replace(/\s+/g, ' ').trim(),
        );
        return { name, legend, options };
      });
    });

    const attempts: ExamQuestionAttempt[] = [];
    const submitBtn = session.page.locator('form.op-stack button[type="submit"].op-pill-primary').first();
    const alreadySubmitted = await submitBtn.isDisabled().catch(() => false);
    const fieldsets = session.page.locator('form.op-stack fieldset.op-card');

    if (!alreadySubmitted || (await session.page.locator('section.op-card .op-badge--pass, section.op-card .op-badge--fail').count()) === 0) {
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        let chosenIndex = 0;
        let citedRoutes: string[] | undefined;

        if (config.mode === 'gemini') {
          const geminiPick = await pickExamOptionWithGemini(q.legend, q.options, corpus, session.findings);
          if (geminiPick) {
            chosenIndex = geminiPick.chosenIndex;
            citedRoutes = geminiPick.citedRoutes;
          } else {
            session.findings.push(
              makeFinding(
                'low',
                'curriculum_gap',
                examRoute,
                `INSUFFICIENT_SITE_KNOWLEDGE for exam question "${q.legend.slice(0, 80)}"`,
                { questionId: q.name },
              ),
            );
            chosenIndex = scoreOptionsDeterministically(q.legend, q.options, corpus).bestIndex;
          }
        } else {
          const det = scoreOptionsDeterministically(q.legend, q.options, corpus);
          chosenIndex = det.bestIndex;
          if (det.bestScore === 0 && corpus.getVisitedRoutes().length > 0) {
            session.findings.push(
              makeFinding(
                'low',
                'curriculum_gap',
                examRoute,
                `INSUFFICIENT_SITE_KNOWLEDGE (0 token overlap) for "${q.legend.slice(0, 80)}"`,
                { questionId: q.name },
              ),
            );
          }
        }

        const optLabel = fieldsets.nth(i).locator('label.op-option-card').nth(chosenIndex);
        if ((await optLabel.count()) > 0) {
          await optLabel.click({ timeout: 3000 });
        }

        attempts.push({
          questionId: q.name,
          question: q.legend,
          chosenIndex,
          correct: false,
          ...(citedRoutes ? { citedRoutes } : {}),
        });
      }

      if (!(await submitBtn.isDisabled().catch(() => true))) {
        await submitBtn.click({ timeout: 5000 });
        await session.page
          .waitForSelector('section.op-card p.op-h2.op-num', { state: 'visible', timeout: 5000 })
          .catch(() => undefined);
        await session.page.waitForTimeout(250);
      }
    }

    const graded = await session.page.evaluate(() => {
      const scoreText = (document.querySelector('section.op-card p.op-h2.op-num')?.textContent ?? '')
        .replace(/\s+/g, ' ')
        .trim();
      const pctMatch = scoreText.match(/([\d.]+)%/);
      const fracMatch = scoreText.match(/\((\d+)\s*\/\s*(\d+)\)/);
      const passed = Boolean(document.querySelector('section.op-card span.op-badge.op-badge--pass'));
      const perQuestion = Array.from(document.querySelectorAll('form.op-stack fieldset.op-card')).map((fs) => {
        const selectedCorrect = Boolean(fs.querySelector('label.op-option-card--correct input:checked'));
        return selectedCorrect;
      });
      return {
        score: pctMatch ? Number.parseFloat(pctMatch[1]) : 0,
        correctCount: fracMatch ? Number.parseInt(fracMatch[1], 10) : 0,
        totalQuestions: fracMatch ? Number.parseInt(fracMatch[2], 10) : perQuestion.length,
        passed,
        perQuestion,
      };
    });

    for (let i = 0; i < attempts.length; i++) {
      attempts[i].correct = Boolean(graded.perQuestion[i]);
    }

    // Reload exam page and verify learnsmc_practice_attempts_v1 persisted without hydration errors
    await session.page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
    await waitForAppHydrated(session.page);
    await session.page.waitForSelector('form.op-stack fieldset.op-card', {
      state: 'visible',
      timeout: 20000,
    });

    const reloadCheck = await session.page.evaluate(() => {
      const submit = document.querySelector('form.op-stack button[type="submit"].op-pill-primary') as HTMLButtonElement | null;
      const alertBanner = document.querySelector('[role="alert"]');
      let storedRaw: string | null = null;
      try {
        storedRaw = window.localStorage.getItem('learnsmc_practice_attempts_v1');
      } catch {
        storedRaw = null;
      }
      return {
        submitDisabled: Boolean(submit?.disabled),
        hasScoreBanner: Boolean(document.querySelector('section.op-card p.op-h2.op-num')),
        alertText: alertBanner ? (alertBanner.textContent ?? '').trim() : null,
        hasStoredAttempts: Boolean(storedRaw),
      };
    });

    if (!reloadCheck.hasStoredAttempts || !reloadCheck.hasScoreBanner || reloadCheck.alertText) {
      const shot = await session.captureFailureScreenshot(`exam-reload-${slug}`).catch(() => undefined);
      session.findings.push(
        makeFinding(
          'critical',
          'state_sync',
          examRoute,
          `Exam state persistence check failed after reload on ${slug}`,
          reloadCheck,
          shot,
        ),
      );
    }

    examSummaries.push({
      examSlug: slug,
      route: examRoute,
      attemptedAt: new Date().toISOString(),
      score: graded.score,
      passed: graded.passed,
      totalQuestions: graded.totalQuestions,
      correctCount: graded.correctCount,
      attempts,
    });
  }

  // Final Mastery Profile Cockpit Verification (/tools/profile/)
  const profileRoute = `${prefix}/tools/profile/`;
  session.setCurrentRoute(profileRoute);
  await session.page.goto(`${config.targetUrl}${profileRoute}`, {
    waitUntil: 'domcontentloaded',
    timeout: 30000,
  });
  await waitForAppHydrated(session.page);
  await session.page.waitForSelector('.op-gauge-wrap', { state: 'visible', timeout: 20000 });
  await session.runPassiveDomChecks(profileRoute);

  const profileData = await session.page.evaluate(() => {
    const alertBanner = Array.from(document.querySelectorAll('[role="alert"], .op-badge--fail'))
      .map((el) => (el.textContent ?? '').replace(/\s+/g, ' ').trim())
      .find((txt) => /saved data could not be read|storage|could not be loaded/i.test(txt)) || null;

    const gaugePctText = (document.querySelector('svg.op-gauge-svg text.op-num')?.textContent ?? '').trim();
    const displayedOverallPercent = gaugePctText.endsWith('%')
      ? Number.parseInt(gaugePctText.slice(0, -1), 10)
      : null;

    const cMatch = (document.querySelector('.op-ring-btn:has(.op-ring-dot--c)')?.textContent ?? '')
      .replace(/\s+/g, ' ')
      .match(/(\d+)\s*\/\s*(\d+)/);
    const eMatch = (document.querySelector('.op-ring-btn:has(.op-ring-dot--e)')?.textContent ?? '')
      .replace(/\s+/g, ' ')
      .match(/(\d+)\s*\/\s*(\d+)/);
    const lMatch = (document.querySelector('.op-ring-btn:has(.op-ring-dot--l)')?.textContent ?? '')
      .replace(/\s+/g, ' ')
      .match(/(\d+)\s*\/\s*(\d+)/);

    const curriculumDone = cMatch ? Number.parseInt(cMatch[1], 10) : 0;
    const curriculumTotal = cMatch ? Number.parseInt(cMatch[2], 10) : 0;
    const examsPassed = eMatch ? Number.parseInt(eMatch[1], 10) : 0;
    const examsTotal = eMatch ? Number.parseInt(eMatch[2], 10) : 0;
    const chartLabDone = lMatch ? Number.parseInt(lMatch[1], 10) : 0;
    const chartLabTotal = lMatch ? Number.parseInt(lMatch[2], 10) : 0;

    return {
      alertBanner,
      displayedOverallPercent,
      curriculumDone,
      curriculumTotal,
      examsPassed,
      examsTotal,
      chartLabDone,
      chartLabTotal,
    };
  });

  if (profileData.alertBanner) {
    session.findings.push(
      makeFinding('critical', 'state_sync', profileRoute, `Mastery Profile hydration alert: ${profileData.alertBanner}`),
    );
  }

  const expectedOverallPercent = Math.round(
    ((profileData.curriculumDone / Math.max(1, profileData.curriculumTotal)) * 0.5 +
      (profileData.examsPassed / Math.max(1, profileData.examsTotal)) * 0.3 +
      (profileData.chartLabDone / Math.max(1, profileData.chartLabTotal)) * 0.2) *
      100,
  );

  if (profileData.displayedOverallPercent !== expectedOverallPercent) {
    const shot = await session.captureFailureScreenshot('mastery-formula-mismatch').catch(() => undefined);
    session.findings.push(
      makeFinding(
        'critical',
        'state_sync',
        profileRoute,
        `Mastery Profile overall % mismatch: displayed ${profileData.displayedOverallPercent}%, expected ${expectedOverallPercent}%`,
        { profileData, expectedOverallPercent },
        shot,
      ),
    );
  }

  const blockers: string[] = [];
  if (profileData.curriculumDone < profileData.curriculumTotal) {
    blockers.push(`Curriculum chapters: ${profileData.curriculumDone}/${profileData.curriculumTotal}`);
  }
  if (profileData.examsPassed < profileData.examsTotal) {
    blockers.push(`Mastery exams passed: ${profileData.examsPassed}/${profileData.examsTotal}`);
  }
  if (profileData.chartLabDone < profileData.chartLabTotal) {
    blockers.push(`Chart Lab drills mastered: ${profileData.chartLabDone}/${profileData.chartLabTotal}`);
  }

  const finalMastery: FinalMasteryAudit = {
    displayedOverallPercent: profileData.displayedOverallPercent,
    expectedOverallPercent,
    curriculumDone: profileData.curriculumDone,
    curriculumTotal: profileData.curriculumTotal,
    examsPassed: profileData.examsPassed,
    examsTotal: profileData.examsTotal,
    chartLabDone: profileData.chartLabDone,
    chartLabTotal: profileData.chartLabTotal,
    achieved100Pct: expectedOverallPercent === 100 && blockers.length === 0,
    blockers,
  };

  await recordMasterySnapshot(config.checkpointPath, checkpoint, {
    afterRoute: profileRoute,
    readCount: profileData.curriculumDone,
    profilePercent: profileData.displayedOverallPercent,
  });

  checkpoint.wave2 = {
    ...checkpoint.wave2,
    examSummaries: [...(checkpoint.wave2?.examSummaries ?? []), ...examSummaries],
  };
  await saveCheckpoint(config.checkpointPath, checkpoint);
  await session.persistState();

  return {
    examSummaries,
    finalMastery,
  };
}
