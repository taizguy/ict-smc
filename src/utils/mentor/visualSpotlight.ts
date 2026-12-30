/**
 * Zero-dependency live SVG/DOM spotlighting and interactive step-sync for LearnSMC Mentor.
 * Pure client-side DOM helper — never touches initial bundles or localStorage.
 */

const SPOTLIGHT_ATTR = 'data-mentor-spotlight';
const SPOTLIGHT_DURATION_MS = 3800;

let activeElement: HTMLElement | null = null;
let clearTimerId: number | null = null;

function resolveSearchRoot(): Element | null {
  if (typeof document === 'undefined') return null;
  return document.querySelector('main') || document.body;
}

function findFigureByVisualId(root: Element, visualId: string): HTMLElement | null {
  const cleanId = visualId.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!cleanId) return null;

  const byAttrOrId =
    root.querySelector(`[data-visual-id="${cleanId}"]`) ||
    root.querySelector(`#${cleanId}`);
  if (byAttrOrId instanceof HTMLElement && !byAttrOrId.closest('.mentor-drawer-root')) {
    return byAttrOrId;
  }

  // Match pattern like "data-price-figure-balance" -> figure[data-price-figure="balance"]
  const figMatch = cleanId.match(/^(data-[a-z0-9-]+-figure)-([a-z0-9-]+)$/i);
  if (figMatch) {
    const attrName = figMatch[1];
    const attrVal = figMatch[2];
    const matched = root.querySelector(`figure[${attrName}="${attrVal}"]`);
    if (matched instanceof HTMLElement && !matched.closest('.mentor-drawer-root')) {
      return matched;
    }
  }

  return null;
}

function findMostCenteredFigure(root: Element): HTMLElement | null {
  if (typeof window === 'undefined') return null;
  const vh = window.innerHeight || 900;
  const centerY = vh * 0.5;
  const figures = Array.from(root.querySelectorAll('figure')).filter(
    (el) => !el.closest('.mentor-drawer-root'),
  );
  let best: { el: HTMLElement; dist: number } | null = null;
  let firstVisibleLayout: HTMLElement | null = null;
  for (const el of figures) {
    if (!(el instanceof HTMLElement)) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) continue;
    if (!firstVisibleLayout) firstVisibleLayout = el;
    if (rect.bottom <= 0 || rect.top >= vh) continue;
    const dist = Math.abs((rect.top + rect.bottom) * 0.5 - centerY);
    if (!best || dist < best.dist) {
      best = { el, dist };
    }
  }
  return best?.el || firstVisibleLayout || null;
}

function resolveTargetFigure(target: { visualId?: string; selector?: string }): HTMLElement | null {
  const root = resolveSearchRoot();
  if (!root) return null;

  if (target.selector) {
    try {
      const el = root.querySelector(target.selector);
      if (el instanceof HTMLElement && !el.closest('.mentor-drawer-root')) {
        return el;
      }
    } catch {
      // Ignore invalid selector
    }
  }

  if (target.visualId) {
    const el = findFigureByVisualId(root, target.visualId);
    if (el) return el;
  }

  return findMostCenteredFigure(root);
}

/** Clear any active Cyber-Fox visual spotlight immediately. */
export function clearVisualSpotlight(): void {
  if (typeof window !== 'undefined' && clearTimerId !== null) {
    window.clearTimeout(clearTimerId);
    clearTimerId = null;
  }
  if (activeElement) {
    activeElement.removeAttribute(SPOTLIGHT_ATTR);
    activeElement = null;
  }
  if (typeof document !== 'undefined') {
    const lingering = document.querySelectorAll(`[${SPOTLIGHT_ATTR}]`);
    for (const el of lingering) {
      el.removeAttribute(SPOTLIGHT_ATTR);
    }
  }
}

/**
 * Scroll the target diagram/figure smoothly into view and apply a crisp emerald/cyan
 * Cyber-Fox highlight ring (`data-mentor-spotlight="active"`), auto-clearing after 3800ms.
 */
export function spotlightVisualOnPage(target: {
  visualId?: string;
  selector?: string;
  examLocked?: boolean;
}): HTMLElement | null {
  if (target.examLocked || typeof window === 'undefined' || typeof document === 'undefined') {
    return null;
  }

  const el = resolveTargetFigure(target);
  if (!el) return null;

  clearVisualSpotlight();

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  el.scrollIntoView({
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
    block: 'center',
  });

  el.setAttribute(SPOTLIGHT_ATTR, 'active');
  activeElement = el;

  clearTimerId = window.setTimeout(() => {
    clearVisualSpotlight();
  }, SPOTLIGHT_DURATION_MS);

  return el;
}

function getStepButtons(fig: HTMLElement): HTMLButtonElement[] {
  const buttons = Array.from(
    fig.querySelectorAll<HTMLButtonElement>('button[data-step], button[role="tab"], [role="tab"]'),
  ).filter((b): b is HTMLButtonElement => b instanceof HTMLButtonElement && !b.disabled);
  return buttons;
}

function findNextStepButton(fig: HTMLElement): HTMLButtonElement | null {
  const explicitNext = Array.from(fig.querySelectorAll<HTMLButtonElement>('button')).find(
    (b) =>
      !b.disabled &&
      /\bnext\b|next step|next visual|اگلا/i.test(
        `${b.textContent || ''} ${b.getAttribute('aria-label') || ''}`,
      ),
  );
  if (explicitNext) return explicitNext;

  const stepBtns = getStepButtons(fig);
  if (stepBtns.length >= 2) {
    const activeIdx = stepBtns.findIndex(
      (b) =>
        b.getAttribute('aria-selected') === 'true' ||
        b.getAttribute('aria-pressed') === 'true' ||
        b.classList.contains('is-active'),
    );
    const nextIdx = activeIdx >= 0 ? (activeIdx + 1) % stepBtns.length : 0;
    return stepBtns[nextIdx] || null;
  }
  return null;
}

/** Return true when the active visual figure exposes interactive step controls. */
export function hasActiveVisualStepControls(visualId?: string): boolean {
  const fig = resolveTargetFigure({ visualId });
  if (!fig) return false;
  return Boolean(findNextStepButton(fig));
}

/**
 * Safely advance the active visual's interactive step controls and return the new step label.
 */
export function advanceActiveVisualStep(visualId?: string): string | null {
  const fig = resolveTargetFigure({ visualId });
  if (!fig) return null;

  const nextBtn = findNextStepButton(fig);
  if (!nextBtn) return null;

  nextBtn.click();

  const stepBtns = getStepButtons(fig);
  const activeStep = stepBtns.find(
    (b) =>
      b.getAttribute('aria-selected') === 'true' ||
      b.getAttribute('aria-pressed') === 'true' ||
      b.classList.contains('is-active'),
  );
  const label = (activeStep?.textContent || nextBtn.textContent || '').replace(/\s+/g, ' ').trim();
  return label || null;
}
