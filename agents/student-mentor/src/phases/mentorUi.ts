import crypto from 'node:crypto';
import { waitForAppHydrated, type BrowserSession } from '../browser.ts';
import type { AgentConfig, AuditFinding, RunCheckpoint } from '../types.ts';

export interface MentorUiPhaseResult {
  launcherVisible: boolean;
  foxCompanionLoaded: boolean;
  foxInitialState: string | null;
  perchedFoxLoaded: boolean;
  viewportContextPopulated: boolean;
  visualsCount: number;
  lookupCitationCount: number;
  offlineFallbackOk: boolean;
  offlineEngineBadge: string | null;
  offlineKgPillCount: number;
  offlineCitationCount: number;
  explainVisualOk: boolean;
  dailyBiasNoCeHijack: boolean;
  explainVisualNoCeHijack: boolean;
  enChipsNoUrduOrTofu: boolean;
  spaExamLockReactive: boolean;
  teachBackOk: boolean;
  bosVsChochOk: boolean;
  noMidWordTruncationOk: boolean;
  staleTeachBackClearedOnNavOk: boolean;
  spotlightTriggered: boolean;
  flipAndSnoozeOk: boolean;
  darkModeBg: string | null;
  urduRtlDir: string | null;
  examLockedBeforeSubmit: boolean;
  examUnlockedAfterSubmit: boolean;
  examFoxLockedBeforeSubmit: boolean;
  examFoxUnlockedAfterSubmit: boolean;
  zeroOverflowAndNoTofu: boolean;
  storageIsolated: boolean;
  sessionPersisted: boolean;
}

const PROTECTED_LOCAL_STORAGE_PREFIX = 'ict_academy_';
const PROTECTED_LOCAL_STORAGE_EXACT = new Set([
  'learnsmc_chartlab_v2',
  'learnsmc_kg_v1',
  'learnsmc_journal_v2',
]);
const VALID_FOX_STATES = new Set(['perched', 'thinking', 'walking', 'running', 'laying', 'locked']);

function makeCriticalFinding(route: string, message: string, screenshotPath?: string): AuditFinding {
  return {
    id: crypto.randomUUID(),
    severity: 'critical',
    category: 'ui_bug',
    route,
    message,
    ...(screenshotPath ? { screenshotPath } : {}),
    timestamp: new Date().toISOString(),
  };
}

async function readProtectedStorageSnapshot(session: BrowserSession): Promise<Record<string, string | null>> {
  return session.page.evaluate(
    ({ prefix, exact }) => {
      const out: Record<string, string | null> = {};
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        if (!key) continue;
        if (key.startsWith(prefix) || exact.includes(key)) {
          out[key] = window.localStorage.getItem(key);
        }
      }
      return out;
    },
    { prefix: PROTECTED_LOCAL_STORAGE_PREFIX, exact: [...PROTECTED_LOCAL_STORAGE_EXACT] },
  );
}

/**
 * Verify the live Wave 5 Cyber-Fox & Cyber-Deck Mentor UI in a real browser:
 * roaming companion, perched fox, live viewport context, Tier 1 offline synthesis + 1-hop KG pills,
 * Explain Visual, Visuals & Lookup tabs, Light/Dark themes, Urdu RTL, Exam Lock, and storage isolation.
 */
export async function runMentorUiPhase(params: {
  session: BrowserSession;
  config: AgentConfig;
  checkpoint: RunCheckpoint;
}): Promise<MentorUiPhaseResult> {
  const { session, config, checkpoint } = params;
  const page = session.page;

  const ch1Route = '/learn/what-actually-moves-price/';
  const urCh1Route = '/ur/learn/what-actually-moves-price/';
  const examRoute = '/tools/profile/exams/foundations-mechanics/';

  const fail = async (route: string, msg: string, label: string) => {
    const shot = await session.captureFailureScreenshot(label).catch(() => undefined);
    session.findings.push(makeCriticalFinding(route, msg, shot));
  };

  // 1. Chapter 1 (EN): Cyber-Fox companion, Cyber-Deck, Visuals, Lookup, Tier 1 + KG, Explain Visual, Dark mode
  session.setCurrentRoute(ch1Route);
  await page.goto(`${config.targetUrl}${ch1Route}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await waitForAppHydrated(page);
  await session.runPassiveDomChecks(ch1Route);
  if (!checkpoint.completedRoutes.includes(ch1Route)) checkpoint.completedRoutes.push(ch1Route);

  const initialStorage = await readProtectedStorageSnapshot(session);

  const launcher = page.locator('button[aria-label="Open LearnSMC Mentor"]');
  await launcher.waitFor({ state: 'visible', timeout: 15000 }).catch(() => undefined);
  const launcherVisible = await launcher.isVisible().catch(() => false);
  if (!launcherVisible) {
    await fail(ch1Route, 'Floating Cyber-Fox launcher button is not visible.', 'mentor-launcher-missing');
  }

  const foxInitialState = await launcher.getAttribute('data-fox-state').catch(() => null);
  if (!foxInitialState || !VALID_FOX_STATES.has(foxInitialState)) {
    await fail(ch1Route, `Invalid or missing data-fox-state on launcher: "${foxInitialState}".`, 'mentor-fox-state-invalid');
  }

  const foxCompanionLoaded = await page
    .waitForFunction(
      () => {
        const img = document.querySelector('button[aria-label="Open LearnSMC Mentor"] img');
        return img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0;
      },
      undefined,
      { timeout: 8000 },
    )
    .then(() => true)
    .catch(() => false);
  if (!foxCompanionLoaded) {
    await fail(ch1Route, 'Cyber-Fox companion sprite failed to load (naturalWidth === 0).', 'mentor-fox-img-failed');
  }

  // Scroll first figure into view so live viewport context detects an active visual/heading
  await page.evaluate(() => {
    const fig = document.querySelector('main figure, main h2');
    fig?.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await page.waitForTimeout(250);

  await launcher.click();
  await page.waitForSelector('.mentor-drawer', { state: 'visible', timeout: 15000 });

  const perchedFoxLoaded = await page
    .waitForFunction(
      () => {
        const img = document.querySelector('.mentor-perched-fox img');
        return img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0;
      },
      undefined,
      { timeout: 8000 },
    )
    .then(() => true)
    .catch(() => false);
  if (!perchedFoxLoaded) {
    await fail(ch1Route, 'Perched Cyber-Fox sprite on Cyber-Deck failed to load.', 'mentor-perched-fox-missing');
  }

  const viewportContextPopulated = await page
    .waitForFunction(
      () => {
        const el = document.querySelector('[data-viewport-context]');
        return Boolean(el && (el.textContent || '').trim().length > 0);
      },
      undefined,
      { timeout: 5000 },
    )
    .then(() => true)
    .catch(() => false);
  if (!viewportContextPopulated) {
    await fail(ch1Route, 'Live viewport context bar [data-viewport-context] did not populate.', 'mentor-viewport-context-missing');
  }

  // Visuals tab
  await page.waitForSelector('.mentor-vis-trigger', { state: 'visible', timeout: 10000 }).catch(() => undefined);
  const visualsCount = await page.locator('button.mentor-vis-trigger').count();
  if (visualsCount === 0) {
    await fail(ch1Route, 'Mentor Visuals tab listed 0 visuals on Chapter 1.', 'mentor-visuals-empty');
  }

  const visDetailVisible = await page.locator('.mentor-vis-detail').first().isVisible().catch(() => false);
  if (!visDetailVisible && visualsCount > 0) {
    await page.locator('button.mentor-vis-trigger').first().click();
  }
  const hasSummaryDetail = await page.locator('.mentor-vis-detail').first().isVisible().catch(() => false);
  if (!hasSummaryDetail) {
    await fail(ch1Route, 'Expanding a visual did not render wave2Explanation details.', 'mentor-vis-detail-missing');
  }

  // Lookup tab
  await page.locator('.mentor-tabs button[role="tab"]').nth(1).click();
  await page.locator('.mentor-body input.mentor-input').fill('order book');
  await page.locator('.mentor-body button[type="submit"].mentor-primary-btn').click();
  await page.waitForSelector('.mentor-body a.mentor-link', { state: 'visible', timeout: 10000 }).catch(() => undefined);
  const lookupCitationCount = await page.locator('.mentor-body a.mentor-link').count();
  if (lookupCitationCount === 0) {
    await fail(ch1Route, 'Mentor Lookup returned 0 cited LearnSMC results for "order book".', 'mentor-lookup-empty');
  }

  // Ask Mentor tab (Tier 1 Offline Synthesis + 1-Hop KG Pills)
  await page.locator('.mentor-tabs button[role="tab"]').nth(2).click();
  await page.locator('.mentor-composer input.mentor-input').fill('Why is daily bias necessary before a trade?');
  await page.locator('.mentor-composer button[type="submit"].mentor-primary-btn').click();
  await page
    .waitForFunction(
      () => {
        const nodes = document.querySelectorAll('.mentor-msg.is-assistant .mentor-msg-text');
        const last = nodes[nodes.length - 1];
        const text = last?.textContent?.trim() || '';
        return text.length > 0 && !/thinking/i.test(text);
      },
      undefined,
      { timeout: 10000 },
    )
    .catch(() => undefined);

  const lastAssistantMsg = page.locator('.mentor-msg.is-assistant').last();
  const assistantText = await lastAssistantMsg.locator('.mentor-msg-text').textContent().catch(() => '');
  const offlineEngineBadge = await page.locator('.mentor-engine-pill').first().textContent().catch(() => null);
  const offlineCitationCount = await lastAssistantMsg.locator('a.mentor-link').count();
  const offlineKgPillCount = await lastAssistantMsg.locator('[data-kg-pill]').count();

  const validEngineBadge = Boolean(
    offlineEngineBadge &&
      (/Static Brain · 222 Shards/i.test(offlineEngineBadge) || /On-Device AI/i.test(offlineEngineBadge)),
  );
  const offlineFallbackOk = Boolean(
    assistantText && assistantText.trim().length > 20 && validEngineBadge,
  );
  if (!offlineFallbackOk) {
    await fail(
      ch1Route,
      `Ask Mentor offline synthesis failed (badge="${offlineEngineBadge}", textLen=${assistantText?.length ?? 0}).`,
      'mentor-offline-synthesis-missing',
    );
  }
  const dailyBiasNoCeHijack = Boolean(
    assistantText &&
      /\b(bias|daily)\b/i.test(assistantText) &&
      !/50%\s*CE|Consequent Encroachment/i.test(assistantText),
  );
  if (!dailyBiasNoCeHijack) {
    await fail(
      ch1Route,
      `Ask Mentor Daily Bias reply failed anti-CE-hijack check: "${(assistantText || '').slice(0, 140)}".`,
      'mentor-daily-bias-ce-hijack',
    );
  }
  if (offlineCitationCount === 0) {
    await fail(ch1Route, 'Ask Mentor offline reply returned 0 clickable citations (a.mentor-link).', 'mentor-offline-citations-empty');
  }
  if (offlineKgPillCount === 0) {
    await fail(ch1Route, 'Ask Mentor offline reply returned 0 connected KG pills ([data-kg-pill]).', 'mentor-offline-kg-empty');
  }

  const enChipsNoUrduOrTofu = await page.evaluate(() => {
    const chips = Array.from(document.querySelectorAll('.mentor-arcade-chip'));
    return (
      chips.length > 0 &&
      chips.every((chip) => !/[\u0600-\u06FF\uFFFD\u25A1]/.test(chip.textContent || ''))
    );
  });
  if (!enChipsNoUrduOrTofu) {
    await fail(ch1Route, 'Detected Urdu-script or tofu glyph inside .mentor-arcade-chip on English route.', 'mentor-en-chip-tofu');
  }

  // Explain Visual arcade chip
  const prevMsgCount = await page.locator('.mentor-msg.is-assistant').count();
  const explainChip = page.locator('.mentor-arcade-chip', { hasText: /Explain Visual/i }).first();
  if (await explainChip.isVisible().catch(() => false)) {
    await explainChip.click();
  } else {
    await page.locator('.mentor-composer input.mentor-input').fill('Explain what is shown in this diagram');
    await page.locator('.mentor-composer button[type="submit"].mentor-primary-btn').click();
  }
  await page
    .waitForFunction(
      (prevCount) => {
        const nodes = document.querySelectorAll('.mentor-msg.is-assistant .mentor-msg-text');
        if (nodes.length <= prevCount) return false;
        const last = nodes[nodes.length - 1];
        const text = last?.textContent?.trim() || '';
        return text.length > 0 && !/thinking/i.test(text);
      },
      prevMsgCount,
      { timeout: 10000 },
    )
    .catch(() => undefined);
  const explainText = await page.locator('.mentor-msg.is-assistant .mentor-msg-text').last().textContent().catch(() => '');
  const explainVisualOk = Boolean(explainText && explainText.trim().length > 20);
  const explainVisualNoCeHijack = Boolean(explainText && !/50%\s*CE/i.test(explainText));
  const spotlightTriggered = await page
    .waitForSelector('[data-mentor-spotlight="active"]', { state: 'attached', timeout: 3000 })
    .then(() => true)
    .catch(() => false);
  if (!explainVisualOk) {
    await fail(ch1Route, 'Explain Visual action did not produce a grounded diagram reply.', 'mentor-explain-visual-failed');
  }
  if (!explainVisualNoCeHijack) {
    await fail(
      ch1Route,
      `Explain Visual on Chapter 1 was hijacked by 50% CE: "${(explainText || '').slice(0, 140)}".`,
      'mentor-explain-visual-ce-hijack',
    );
  }
  if (!spotlightTriggered) {
    await fail(ch1Route, 'Clicking Explain Visual did not apply [data-mentor-spotlight="active"].', 'mentor-spotlight-missing');
  }

  // Teach-the-Fox (/teach) Feynman round
  const teachPrevCount = await page.locator('.mentor-msg.is-assistant').count();
  await page.locator('.mentor-arcade-chip', { hasText: /Teach Fox/i }).first().click();
  await page
    .waitForFunction(
      (prevCount) => {
        const nodes = document.querySelectorAll('.mentor-msg.is-assistant .mentor-msg-text');
        if (nodes.length <= prevCount) return false;
        const text = nodes[nodes.length - 1]?.textContent?.trim() || '';
        return /Teach-the-Fox/i.test(text);
      },
      teachPrevCount,
      { timeout: 10000 },
    )
    .catch(() => undefined);
  const teachGradePrevCount = await page.locator('.mentor-msg.is-assistant').count();
  await page
    .locator('.mentor-composer input.mentor-input')
    .fill('Aggressive market orders consume resting limit liquidity and move price; assuming patterns move price without order flow invalidates it.');
  await page.locator('.mentor-composer button[type="submit"].mentor-primary-btn').click();
  await page
    .waitForFunction(
      (prevCount) => {
        const nodes = document.querySelectorAll('.mentor-msg.is-assistant .mentor-msg-text');
        if (nodes.length <= prevCount) return false;
        const text = nodes[nodes.length - 1]?.textContent?.trim() || '';
        return /What You Nailed|Teach-the-Fox Review/i.test(text);
      },
      teachGradePrevCount,
      { timeout: 10000 },
    )
    .catch(() => undefined);
  const teachGradeText = await page.locator('.mentor-msg.is-assistant .mentor-msg-text').last().textContent().catch(() => '');
  const teachBackOk = Boolean(teachGradeText && /What You Nailed/i.test(teachGradeText) && /Key Condition You Missed/i.test(teachGradeText));
  if (!teachBackOk) {
    await fail(ch1Route, `Teach-the-Fox grading failed: "${(teachGradeText || '').slice(0, 140)}".`, 'mentor-teach-back-failed');
  }

  // BOS vs CHoCH explicit two-sided comparison + word-boundary truncation check
  const cmpPrevCount = await page.locator('.mentor-msg.is-assistant').count();
  await page.locator('.mentor-composer input.mentor-input').fill('BOS vs CHoCH');
  await page.locator('.mentor-composer input.mentor-input').press('Enter');
  await page
    .waitForFunction(
      (prevCount) => {
        const nodes = document.querySelectorAll('.mentor-msg.is-assistant .mentor-msg-text');
        if (nodes.length <= prevCount) return false;
        const text = nodes[nodes.length - 1]?.textContent?.trim() || '';
        return text.length > 0 && !/thinking/i.test(text);
      },
      cmpPrevCount,
      { timeout: 10000 },
    )
    .catch(() => undefined);
  const bosChochText = await page.locator('.mentor-msg.is-assistant .mentor-msg-text').last().textContent().catch(() => '');
  const bosVsChochOk = Boolean(
    bosChochText &&
      /\bBOS\b/i.test(bosChochText) &&
      /\bCHoCH\b/i.test(bosChochText) &&
      !/BOS\s+vs\s+MSS|MSS\s+vs\s+BOS/i.test(bosChochText),
  );
  if (!bosVsChochOk) {
    await fail(ch1Route, `Explicit "BOS vs CHoCH" comparison failed: "${(bosChochText || '').slice(0, 160)}".`, 'mentor-bos-vs-choch-failed');
  }

  const noMidWordTruncationOk = await page.evaluate(() => {
    const paras = Array.from(document.querySelectorAll('.mentor-msg.is-assistant .mentor-msg-para'));
    return (
      paras.length > 0 &&
      paras.every((p) => {
        const txt = (p.textContent || '').trim();
        return !/\s\w{1,2}(?:\.\.\.|…)$/.test(txt);
      })
    );
  });
  if (!noMidWordTruncationOk) {
    await fail(ch1Route, 'Detected mid-word truncation (/\\s\\w{1,2}\\.\\.\\.$/) in offline mentor answer.', 'mentor-mid-word-truncation');
  }

  // Flip Corner & Hide/Snooze re-summon check
  let flipAndSnoozeOk = false;
  await page.locator('.mentor-header-actions button[aria-label="Flip"]').click();
  const flippedToStart = await page.locator('.mentor-backdrop.is-side-start').isVisible().catch(() => false);
  await page.locator('.mentor-header-actions button[aria-label="Flip"]').click();
  await page.locator('.mentor-header-actions button', { hasText: /Hide/i }).click();
  await page.waitForSelector('.mentor-drawer', { state: 'hidden', timeout: 5000 }).catch(() => undefined);
  const snoozeDot = page.locator('.mentor-fox-snooze-dot');
  const snoozeDotVisible = await snoozeDot.isVisible().catch(() => false);
  if (snoozeDotVisible) {
    await snoozeDot.click();
    await page.waitForSelector('.mentor-drawer', { state: 'visible', timeout: 8000 }).catch(() => undefined);
  }
  const reopenedFromSnooze = await page.locator('.mentor-drawer').isVisible().catch(() => false);
  flipAndSnoozeOk = flippedToStart && snoozeDotVisible && reopenedFromSnooze;
  if (!flipAndSnoozeOk) {
    await fail(
      ch1Route,
      `Flip/Snooze check failed (flipped=${flippedToStart}, snoozeDot=${snoozeDotVisible}, reopened=${reopenedFromSnooze}).`,
      'mentor-flip-snooze-failed',
    );
  }

  // Dark mode + overflow/tofu check
  await page.evaluate(() => {
    document.documentElement.dataset.theme = 'dark';
  });
  await page.waitForTimeout(80);
  const darkModeBg = await page.locator('.mentor-drawer').evaluate((el) => getComputedStyle(el).backgroundColor);
  if (darkModeBg !== 'rgb(8, 9, 10)') {
    await fail(ch1Route, `Expected Obsidian Dark drawer background rgb(8, 9, 10), got ${darkModeBg}.`, 'mentor-dark-theme');
  }
  const enLayoutCheck = await page.evaluate(() => {
    const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
    const text = document.querySelector('.mentor-drawer')?.textContent || '';
    const hasTofu = /[\uFFFD\u25A1]/.test(text);
    return { overflow, hasTofu };
  });
  await session.runPassiveDomChecks(ch1Route);
  await page.evaluate(() => {
    delete document.documentElement.dataset.theme;
  });

  await page.locator('.mentor-close-btn').click();
  await page.waitForSelector('.mentor-drawer', { state: 'hidden', timeout: 5000 }).catch(() => undefined);
  const spotlightClearedOnClose = await page.evaluate(
    () => !document.querySelector('[data-mentor-spotlight="active"]'),
  );
  if (!spotlightClearedOnClose) {
    await fail(ch1Route, 'Visual spotlight [data-mentor-spotlight="active"] did not clear when drawer closed.', 'mentor-spotlight-not-cleared');
  }

  // 2. Urdu RTL check + overflow/tofu check
  session.setCurrentRoute(urCh1Route);
  await page.goto(`${config.targetUrl}${urCh1Route}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await waitForAppHydrated(page);
  await page.locator('button[aria-label="Open LearnSMC Mentor"]').waitFor({ state: 'visible', timeout: 15000 });
  await page.locator('button[aria-label="Open LearnSMC Mentor"]').click();
  await page.waitForSelector('.mentor-drawer', { state: 'visible', timeout: 15000 });
  const urduRtlDir = await page.locator('.mentor-drawer-root').getAttribute('dir');
  if (urduRtlDir !== 'rtl') {
    await fail(urCh1Route, `Expected dir="rtl" on .mentor-drawer-root for /ur/, got "${urduRtlDir}".`, 'mentor-ur-rtl');
  }
  const urLayoutCheck = await page.evaluate(() => {
    const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
    const text = document.querySelector('.mentor-drawer')?.textContent || '';
    const hasTofu = /[\uFFFD\u25A1]/.test(text);
    return { overflow, hasTofu };
  });
  await session.runPassiveDomChecks(urCh1Route);
  await page.locator('.mentor-close-btn').click();
  await page.waitForSelector('.mentor-drawer', { state: 'hidden', timeout: 5000 }).catch(() => undefined);

  const zeroOverflowAndNoTofu =
    !enLayoutCheck.overflow && !enLayoutCheck.hasTofu && !urLayoutCheck.overflow && !urLayoutCheck.hasTofu;
  if (!zeroOverflowAndNoTofu) {
    await fail(urCh1Route, 'Detected horizontal overflow or tofu glyph inside Cyber-Deck.', 'mentor-overflow-tofu');
  }

  // 3. Exam Lock check (isolated fresh Playwright context so prior exam runs never leak submission state)
  let examLockedBeforeSubmit = false;
  let examUnlockedAfterSubmit = false;
  let examFoxLockedBeforeSubmit = false;
  let examFoxUnlockedAfterSubmit = false;
  session.setCurrentRoute(examRoute);
  const examContext = await session.browser.newContext({ viewport: { width: 1440, height: 900 } });
  try {
    const examPage = await examContext.newPage();
    await examPage.goto(`${config.targetUrl}${examRoute}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await waitForAppHydrated(examPage);
    await examPage.waitForSelector('form.op-stack fieldset.op-card', { state: 'visible', timeout: 20000 });

    const examLauncher = examPage.locator('button[aria-label="Open LearnSMC Mentor"]');
    await examLauncher.waitFor({ state: 'visible', timeout: 15000 });
    const preFoxState = await examLauncher.getAttribute('data-fox-state').catch(() => null);
    examFoxLockedBeforeSubmit = preFoxState === 'locked';
    if (!examFoxLockedBeforeSubmit) {
      await fail(examRoute, `Expected launcher data-fox-state="locked" during exam, got "${preFoxState}".`, 'mentor-exam-fox-lock-before');
    }

    await examLauncher.click();
    await examPage.waitForSelector('.mentor-drawer', { state: 'visible', timeout: 15000 });
    const perchedPreState = await examPage.locator('.mentor-perched-fox').getAttribute('data-fox-state').catch(() => null);
    if (perchedPreState !== 'locked') {
      examFoxLockedBeforeSubmit = false;
      await fail(examRoute, `Expected perched fox data-fox-state="locked" during exam, got "${perchedPreState}".`, 'mentor-exam-perched-lock-before');
    }
    await examPage.locator('.mentor-tabs button[role="tab"]').nth(2).click();
    examLockedBeforeSubmit = await examPage.locator('.mentor-composer input.mentor-input').isDisabled().catch(() => false);
    if (!examLockedBeforeSubmit) {
      await fail(examRoute, 'Exam Lock did not disable Mentor chat input before exam submission.', 'mentor-exam-lock-before');
    }
    await examPage.locator('.mentor-close-btn').click();
    await examPage.waitForSelector('.mentor-drawer', { state: 'hidden', timeout: 5000 }).catch(() => undefined);

    const fieldsets = examPage.locator('form.op-stack fieldset.op-card');
    const qCount = await fieldsets.count();
    for (let i = 0; i < qCount; i++) {
      await fieldsets.nth(i).locator('label.op-option-card').first().click();
    }
    await examPage.locator('form.op-stack button[type="submit"].op-pill-primary').first().click();
    await examPage.waitForSelector('section.op-card p.op-h2.op-num', { state: 'visible', timeout: 15000 });
    await examPage.waitForTimeout(200);

    const postFoxState = await examLauncher.getAttribute('data-fox-state').catch(() => null);
    examFoxUnlockedAfterSubmit = Boolean(postFoxState && postFoxState !== 'locked');
    if (!examFoxUnlockedAfterSubmit) {
      await fail(examRoute, `Expected launcher data-fox-state to unlock after submit, got "${postFoxState}".`, 'mentor-exam-fox-unlock-after');
    }

    await examLauncher.click();
    await examPage.waitForSelector('.mentor-drawer', { state: 'visible', timeout: 15000 });
    await examPage.locator('.mentor-tabs button[role="tab"]').nth(2).click();
    const disabledAfter = await examPage.locator('.mentor-composer input.mentor-input').isDisabled().catch(() => true);
    examUnlockedAfterSubmit = !disabledAfter;
    if (!examUnlockedAfterSubmit) {
      await fail(examRoute, 'Mentor chat input remained disabled after exam submission.', 'mentor-exam-unlock-after');
    }
    await examPage.locator('.mentor-close-btn').click();
  } finally {
    await examContext.close();
  }

  // 3b. SPA navigation Exam Lock reactivity check (Chapter 1 -> unsubmitted exam via pushState + popstate)
  let spaExamLockReactive = false;
  const spaContext = await session.browser.newContext({ viewport: { width: 1440, height: 900 } });
  try {
    const spaPage = await spaContext.newPage();
    await spaPage.goto(`${config.targetUrl}${ch1Route}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await waitForAppHydrated(spaPage);
    const spaLauncher = spaPage.locator('button[aria-label="Open LearnSMC Mentor"]');
    await spaLauncher.waitFor({ state: 'visible', timeout: 15000 });
    const preSpaState = await spaLauncher.getAttribute('data-fox-state').catch(() => null);

    await spaPage.evaluate((targetExamRoute) => {
      window.history.pushState({}, '', targetExamRoute);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }, examRoute);
    await spaPage.waitForSelector('form.op-stack fieldset.op-card', { state: 'visible', timeout: 20000 });
    await spaPage.waitForFunction(
      () =>
        document
          .querySelector('button[aria-label="Open LearnSMC Mentor"]')
          ?.getAttribute('data-fox-state') === 'locked',
      undefined,
      { timeout: 5000 },
    ).catch(() => undefined);
    const spaFoxState = await spaLauncher.getAttribute('data-fox-state').catch(() => null);

    await spaLauncher.click();
    await spaPage.waitForSelector('.mentor-drawer', { state: 'visible', timeout: 15000 });
    await spaPage.locator('.mentor-tabs button[role="tab"]').nth(2).click();
    const spaInputDisabled = await spaPage.locator('.mentor-composer input.mentor-input').isDisabled().catch(() => false);
    const spaAllChipsDisabled = await spaPage.evaluate(() => {
      const chips = Array.from(document.querySelectorAll<HTMLButtonElement>('.mentor-arcade-chip'));
      return chips.length > 0 && chips.every((c) => c.disabled);
    });

    spaExamLockReactive = Boolean(
      preSpaState &&
        preSpaState !== 'locked' &&
        spaFoxState === 'locked' &&
        spaInputDisabled &&
        spaAllChipsDisabled,
    );
    if (!spaExamLockReactive) {
      await fail(
        examRoute,
        `SPA Exam Lock reactivity failed (pre=${preSpaState}, post=${spaFoxState}, inputDisabled=${spaInputDisabled}, chipsDisabled=${spaAllChipsDisabled}).`,
        'mentor-spa-exam-lock',
      );
    }
    await spaPage.locator('.mentor-close-btn').click();
  } finally {
    await spaContext.close();
  }

  // 4. Stale /teach state cleared when navigating from Ch. 1 to /tools/chartlab/
  let staleTeachBackClearedOnNavOk = false;
  const staleTeachContext = await session.browser.newContext({ viewport: { width: 1440, height: 900 } });
  try {
    const stalePage = await staleTeachContext.newPage();
    await stalePage.goto(`${config.targetUrl}${ch1Route}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await waitForAppHydrated(stalePage);
    await stalePage.locator('button[aria-label="Open LearnSMC Mentor"]').click();
    await stalePage.waitForSelector('.mentor-drawer', { state: 'visible', timeout: 15000 });
    await stalePage.locator('.mentor-tabs button[role="tab"]').nth(2).click();
    await stalePage.locator('.mentor-arcade-chip', { hasText: /Teach Fox/i }).first().click();
    await stalePage
      .waitForFunction(
        () => {
          const nodes = document.querySelectorAll('.mentor-msg.is-assistant .mentor-msg-text');
          const text = nodes[nodes.length - 1]?.textContent?.trim() || '';
          return /Teach-the-Fox/i.test(text);
        },
        undefined,
        { timeout: 10000 },
      )
      .catch(() => undefined);

    const chartLabRoute = '/tools/chartlab/';
    await stalePage.goto(`${config.targetUrl}${chartLabRoute}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await waitForAppHydrated(stalePage);
    await stalePage.locator('button[aria-label="Open LearnSMC Mentor"]').click();
    await stalePage.waitForSelector('.mentor-drawer', { state: 'visible', timeout: 15000 });
    await stalePage.waitForSelector('.mentor-composer input.mentor-input', { state: 'visible', timeout: 10000 });
    const prevCount = await stalePage.locator('.mentor-msg.is-assistant').count();
    await stalePage.locator('.mentor-composer input.mentor-input').fill('Give me a hint on FVG');
    await stalePage.locator('.mentor-composer input.mentor-input').press('Enter');
    await stalePage
      .waitForFunction(
        (prev) => {
          const nodes = document.querySelectorAll('.mentor-msg.is-assistant .mentor-msg-text');
          if (nodes.length <= prev) return false;
          const text = nodes[nodes.length - 1]?.textContent?.trim() || '';
          return text.length > 0 && !/thinking/i.test(text);
        },
        prevCount,
        { timeout: 10000 },
      )
      .catch(() => undefined);
    const chartLabReply = await stalePage.locator('.mentor-msg.is-assistant .mentor-msg-text').last().textContent().catch(() => '');
    staleTeachBackClearedOnNavOk = Boolean(
      chartLabReply &&
        chartLabReply.trim().length > 20 &&
        !/What You Nailed|Teach-the-Fox Review/i.test(chartLabReply),
    );
    if (!staleTeachBackClearedOnNavOk) {
      await fail(
        chartLabRoute,
        `Stale /teach state leaked across navigation to Chart Lab: "${(chartLabReply || '').slice(0, 140)}".`,
        'mentor-stale-teachback-leak',
      );
    }
  } finally {
    await staleTeachContext.close();
  }

  // 5. Storage isolation & sessionStorage persistence check
  const finalStorage = await readProtectedStorageSnapshot(session);
  const storageIsolated = JSON.stringify(initialStorage) === JSON.stringify(finalStorage);
  if (!storageIsolated) {
    await fail(examRoute, 'Protected localStorage keys were modified during Mentor UI flow.', 'mentor-storage-leak');
  }

  const sessionPersisted = await page.evaluate(() => {
    const raw = window.sessionStorage.getItem('learnsmc_mentor_session_v1');
    return Boolean(raw && raw.includes('Why is daily bias necessary before a trade?'));
  });
  if (!sessionPersisted) {
    await fail(examRoute, 'Mentor sessionStorage did not persist chat history.', 'mentor-session-missing');
  }

  return {
    launcherVisible,
    foxCompanionLoaded,
    foxInitialState,
    perchedFoxLoaded,
    viewportContextPopulated,
    visualsCount,
    lookupCitationCount,
    offlineFallbackOk,
    offlineEngineBadge,
    offlineKgPillCount,
    offlineCitationCount,
    explainVisualOk,
    dailyBiasNoCeHijack,
    explainVisualNoCeHijack,
    enChipsNoUrduOrTofu,
    spaExamLockReactive,
    teachBackOk,
    bosVsChochOk,
    noMidWordTruncationOk,
    staleTeachBackClearedOnNavOk,
    spotlightTriggered,
    flipAndSnoozeOk,
    darkModeBg,
    urduRtlDir,
    examLockedBeforeSubmit,
    examUnlockedAfterSubmit,
    examFoxLockedBeforeSubmit,
    examFoxUnlockedAfterSubmit,
    zeroOverflowAndNoTofu,
    storageIsolated,
    sessionPersisted,
  };
}
