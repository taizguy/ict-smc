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

export async function runDeliverySuitePhase(params: {
  session: BrowserSession;
  config: AgentConfig;
  checkpoint: RunCheckpoint;
}): Promise<LabRunSummary> {
  const { session, config, checkpoint } = params;
  const prefix = config.locale === 'ur' ? '/ur' : '';
  const route = `${prefix}/tools/delivery-suite/`;
  const url = `${config.targetUrl}${route}`;

  session.setCurrentRoute(route);
  await session.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await waitForAppHydrated(session.page);
  await session.page.waitForSelector('.dd-desk[data-delivery-desk="live-premarket"]', {
    state: 'visible',
    timeout: 20000,
  });
  await session.runPassiveDomChecks(route);

  // 1. Verify ET, PKT, and UTC live clock tiles
  const clockTiles = await session.page.evaluate(() => {
    return Array.from(document.querySelectorAll('.dd-clocks .dd-clock-tile')).map((tile) =>
      (tile.textContent ?? '').replace(/\s+/g, ' ').trim(),
    );
  });

  const hasEt = clockTiles.some((t) => /America\/New_York/i.test(t) && /\d{2}:\d{2}:\d{2}/.test(t));
  const hasPkt = clockTiles.some((t) => /Asia\/Karachi|PKT/i.test(t) && /\d{2}:\d{2}:\d{2}/.test(t));
  const hasUtc = clockTiles.some((t) => /UTC/i.test(t) && /\d{2}:\d{2}:\d{2}/.test(t));
  if (!hasEt || !hasPkt || !hasUtc) {
    session.findings.push(
      makeFinding(
        'high',
        'ui_bug',
        route,
        'Delivery Suite live clock missing one or more required timezone tiles (ET/PKT/UTC)',
        { clockTiles, hasEt, hasPkt, hasUtc },
      ),
    );
  }

  // 2. Test OTE & whole-contract calculator across MNQ, NQ, MES, ES
  const contractSelect = session.page.locator('label.dd-field:has-text("Contract") select.dd-select').first();
  for (const sym of ['MNQ', 'NQ', 'MES', 'ES']) {
    await contractSelect.selectOption(sym);
  }

  // Explicit 0 Contracts edge case: NQ ($20/pt), $50 budget, 100pt span (stop ~70.5 pts -> $1410 > $50)
  await contractSelect.selectOption('NQ');
  const riskInput = session.page.locator('label.dd-field:has-text("Risk Budget") input.dd-input').first();
  const lowInput = session.page.locator('label.dd-field:has-text("Anchor Low") input.dd-input').first();
  const highInput = session.page.locator('label.dd-field:has-text("Anchor High") input.dd-input').first();

  await riskInput.fill('50');
  await lowInput.fill('21000');
  await highInput.fill('21100');
  await session.page.waitForTimeout(100);

  const zeroWarn = session.page.locator('.dd-alert.dd-alert--warn[role="status"]');
  const zeroContractsWarned = (await zeroWarn.count()) > 0 && (await zeroWarn.first().isVisible());
  if (!zeroContractsWarned) {
    const shot = await session.captureFailureScreenshot('delivery-zero-contracts-missing').catch(() => undefined);
    session.findings.push(
      makeFinding(
        'high',
        'ui_bug',
        route,
        'Expected "Zero whole contracts" warning (.dd-alert--warn) did not appear for 0-contract edge case',
        undefined,
        shot,
      ),
    );
  }

  // Negative numeric input clamping check
  await riskInput.fill('-100');
  await riskInput.blur();
  const clampedRiskVal = Number(await riskInput.inputValue());
  if (!Number.isFinite(clampedRiskVal) || clampedRiskVal < 0) {
    session.findings.push(
      makeFinding(
        'medium',
        'ui_bug',
        route,
        `Risk Budget input accepted negative value (${clampedRiskVal}) instead of clamping to >= 0`,
      ),
    );
  }
  await riskInput.fill('250');

  // Exercise Bearish/Bullish OTE direction & percent risk mode
  await session.page.locator('.dd-seg[aria-label="OTE direction"] button:has-text("Bearish")').first().click();
  await session.page.locator('.dd-seg[aria-label="Risk budget mode"] button:has-text("Account Balance + Risk")').first().click();
  await session.page.locator('.dd-seg[aria-label="Risk budget mode"] button:has-text("Risk ($)")').first().click();

  // 3. Mutate Daily Bias & Session Plan card, verify auto-save + reload persistence
  const targetDol = 'Wave2 Audit PDL Target';
  await session.page.locator('.dd-seg[aria-label="Daily Bias"] button:has-text("Bearish")').first().click();
  await session.page.locator('label.dd-field:has-text("DOL") input.dd-input').first().fill(targetDol);
  await session.page.locator('label.dd-field:has-text("Watch Level") select.dd-select').first().selectOption('NDOG/NWOG');
  await session.page.locator('.dd-seg[aria-label="News Caution"] button:has-text("CPI")').first().click();
  await session.page.waitForTimeout(250);

  await session.page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
  await waitForAppHydrated(session.page);
  await session.page.waitForSelector('.dd-desk[data-delivery-desk="live-premarket"]', {
    state: 'visible',
    timeout: 20000,
  });

  const persisted = await session.page.evaluate(() => {
    try {
      const raw = window.localStorage.getItem('learnsmc_premarket_desk_v1');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const dolValueAfterReload = await session.page
    .locator('label.dd-field:has-text("DOL") input.dd-input')
    .first()
    .inputValue();

  const planPersisted =
    Boolean(persisted) &&
    persisted.version === 1 &&
    persisted.bias === 'Bearish' &&
    persisted.dol === targetDol &&
    dolValueAfterReload === targetDol;

  if (!planPersisted) {
    const shot = await session.captureFailureScreenshot('delivery-plan-not-persisted').catch(() => undefined);
    session.findings.push(
      makeFinding(
        'critical',
        'state_sync',
        route,
        'learnsmc_premarket_desk_v1 did not persist Daily Bias & Session Plan across reload',
        { persisted, dolValueAfterReload },
        shot,
      ),
    );
  }

  await session.persistState();

  const summary: LabRunSummary = {
    labId: 'delivery-suite',
    route,
    completedAt: new Date().toISOString(),
    passed: hasEt && hasPkt && hasUtc && zeroContractsWarned && planPersisted,
    metrics: {
      hasEt,
      hasPkt,
      hasUtc,
      zeroContractsWarned,
      negativeRiskClamped: clampedRiskVal >= 0,
      planPersisted,
    },
  };

  checkpoint.wave2 = {
    ...checkpoint.wave2,
    labsCompleted: Array.from(new Set([...(checkpoint.wave2?.labsCompleted ?? []), 'delivery-suite'])),
    labSummaries: [...(checkpoint.wave2?.labSummaries ?? []), summary],
  };
  await saveCheckpoint(config.checkpointPath, checkpoint);

  return summary;
}
