import { useEffect, useRef, useState } from 'react';
import {
  getVisualExplanationsForRoute,
  type VisualInventoryItem,
} from './mentorBrainClient';

export interface ActiveViewportVisual {
  visualId: string;
  title: string;
  stepLabel?: string;
  altText?: string;
  wave2Explanation?: string;
}

export interface ActiveViewportContext {
  activeHeading: string | null;
  activeHeadingId: string | null;
  visibleExcerpt: string;
  activeVisual: ActiveViewportVisual | null;
}

export const EMPTY_VIEWPORT_CONTEXT: ActiveViewportContext = {
  activeHeading: null,
  activeHeadingId: null,
  visibleExcerpt: '',
  activeVisual: null,
};

const THROTTLE_MS = 200;
const MAX_EXCERPT_CHARS = 700;

function normalizeText(raw: string | null | undefined): string {
  return (raw || '').replace(/\s+/g, ' ').trim();
}

function slugify(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

function tokenize(raw: string): string[] {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);
}

function getDataFigureAttr(el: Element): { name: string; value: string } | null {
  for (let i = 0; i < el.attributes.length; i++) {
    const attr = el.attributes[i];
    if (/^data-.*-figure$/i.test(attr.name) && attr.value) {
      return { name: attr.name, value: attr.value };
    }
  }
  return null;
}

function isInsideDrawer(el: Element): boolean {
  return Boolean(el.closest('.mentor-drawer-root'));
}

function detectActiveHeading(root: Element, vh: number): { text: string | null; id: string | null } {
  const headings = Array.from(root.querySelectorAll('h1, h2, h3')).filter(
    (el) => !isInsideDrawer(el),
  );
  if (headings.length === 0) return { text: null, id: null };

  const centerY = vh * 0.5;
  let bestVisible: { el: Element; dist: number } | null = null;
  let bestAbove: { el: Element; dist: number } | null = null;

  for (const el of headings) {
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) continue;
    const text = normalizeText(el.textContent);
    if (!text) continue;

    const midY = (rect.top + rect.bottom) * 0.5;
    const dist = Math.abs(midY - centerY);

    if (rect.bottom > 0 && rect.top < vh) {
      if (!bestVisible || dist < bestVisible.dist) {
        bestVisible = { el, dist };
      }
    } else if (rect.top <= centerY) {
      const aboveDist = centerY - rect.bottom;
      if (!bestAbove || aboveDist < bestAbove.dist) {
        bestAbove = { el, dist: aboveDist };
      }
    }
  }

  const chosen = bestVisible?.el || bestAbove?.el || headings[0];
  const text = normalizeText(chosen.textContent) || null;
  const id = chosen.id || null;
  return { text, id };
}

function detectVisibleExcerpt(root: Element, vh: number): string {
  const blocks = Array.from(root.querySelectorAll('p, li, blockquote, .rr-callout')).filter(
    (el) => !isInsideDrawer(el),
  );
  if (blocks.length === 0) return '';

  const centerY = vh * 0.5;
  const candidates: Array<{ text: string; dist: number }> = [];
  const seenText = new Set<string>();

  for (const el of blocks) {
    if (el.closest('figure, nav, footer, header')) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) continue;
    if (rect.bottom <= 0 || rect.top >= vh) continue;

    const text = normalizeText(el.textContent);
    if (text.length < 15 || seenText.has(text)) continue;
    seenText.add(text);

    const midY = (rect.top + rect.bottom) * 0.5;
    candidates.push({ text, dist: Math.abs(midY - centerY) });
  }

  candidates.sort((a, b) => a.dist - b.dist);

  let out = '';
  for (const item of candidates) {
    const next = out ? `${out} ${item.text}` : item.text;
    if (next.length <= MAX_EXCERPT_CHARS) {
      out = next;
    } else {
      const remaining = MAX_EXCERPT_CHARS - (out ? out.length + 1 : 0);
      if (remaining > 40) {
        const sliced = item.text.slice(0, remaining - 1).trimEnd();
        out = out ? `${out} ${sliced}…` : `${sliced}…`;
      }
      break;
    }
  }

  return out;
}

function gatherVisualCandidates(root: Element, shardVisuals: VisualInventoryItem[]): Element[] {
  const set = new Set<Element>();

  for (const el of root.querySelectorAll('figure, [data-visual-id], .rr-visual, svg[aria-label], img[alt]')) {
    if (!isInsideDrawer(el)) set.add(el);
  }

  for (const vis of shardVisuals) {
    if (!vis.selector) continue;
    try {
      for (const el of root.querySelectorAll(vis.selector)) {
        if (!isInsideDrawer(el)) set.add(el);
      }
    } catch {
      // Ignore invalid selector in shard
    }
  }

  // [data-*-figure] is not valid CSS for querySelectorAll, so inspect potential containers
  for (const el of root.querySelectorAll('section, div, article')) {
    if (!isInsideDrawer(el) && getDataFigureAttr(el)) {
      set.add(el);
    }
  }

  const all = Array.from(set);
  // Collapse nested duplicates (keep outermost visual container)
  return all.filter((el) => {
    for (const other of all) {
      if (other !== el && other.contains(el)) {
        return false;
      }
    }
    return true;
  });
}

function matchShardVisual(
  el: Element,
  visualId: string,
  title: string,
  altText: string | undefined,
  shardVisuals: VisualInventoryItem[],
): VisualInventoryItem | undefined {
  for (const vis of shardVisuals) {
    if (vis.selector) {
      try {
        if (el.matches(vis.selector)) return vis;
      } catch {
        // Ignore invalid selector
      }
    }
    if (vis.elementId && vis.elementId === visualId) return vis;
  }

  const candidateTokens = new Set(tokenize(`${title} ${altText || ''} ${visualId}`));
  if (candidateTokens.size === 0) return undefined;

  let best: VisualInventoryItem | undefined;
  let bestScore = 0;

  for (const vis of shardVisuals) {
    const targetTokens = new Set(tokenize(`${vis.caption} ${vis.elementId}`));
    if (targetTokens.size === 0) continue;

    let overlap = 0;
    for (const t of candidateTokens) {
      if (targetTokens.has(t)) overlap++;
    }
    const union = candidateTokens.size + targetTokens.size - overlap;
    const jaccard = union > 0 ? overlap / union : 0;

    if ((overlap >= 2 || jaccard >= 0.4) && overlap > bestScore) {
      bestScore = overlap;
      best = vis;
    }
  }

  return best;
}

function extractStepLabel(container: Element): string | undefined {
  const activeStep = container.querySelector(
    'button[aria-pressed="true"], button[aria-current="step"], button[aria-current="true"], [role="tab"][aria-selected="true"], [data-step-active="true"], .is-active',
  );
  if (!activeStep) return undefined;
  const label = normalizeText(activeStep.textContent || activeStep.getAttribute('aria-label'));
  return label || undefined;
}

function detectActiveVisual(
  root: Element,
  vw: number,
  vh: number,
  activeHeading: string | null,
  shardVisuals: VisualInventoryItem[],
): ActiveViewportVisual | null {
  const candidates = gatherVisualCandidates(root, shardVisuals);
  if (candidates.length === 0) return null;

  const bandTop = vh * 0.2;
  const bandBottom = vh * 0.8;

  let bestEl: Element | null = null;
  let bestArea = 0;

  for (const el of candidates) {
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) continue;

    const visW = Math.max(0, Math.min(rect.right, vw) - Math.max(rect.left, 0));
    const visH = Math.max(0, Math.min(rect.bottom, bandBottom) - Math.max(rect.top, bandTop));
    const area = visW * visH;
    if (area > bestArea) {
      bestArea = area;
      bestEl = el;
    }
  }

  if (!bestEl || bestArea <= 0) return null;

  const figcaption = bestEl.querySelector('figcaption');
  const nestedSvg = bestEl.matches('svg') ? bestEl : bestEl.querySelector('svg[aria-label]');
  const nestedImg = bestEl.matches('img') ? bestEl : bestEl.querySelector('img[alt]');
  const dataFigure = getDataFigureAttr(bestEl);

  const altText =
    normalizeText(nestedImg?.getAttribute('alt')) ||
    normalizeText(bestEl.getAttribute('aria-label')) ||
    undefined;

  const rawTitle =
    normalizeText(figcaption?.textContent) ||
    normalizeText(bestEl.getAttribute('aria-label')) ||
    normalizeText(nestedSvg?.getAttribute('aria-label')) ||
    normalizeText(nestedImg?.getAttribute('alt')) ||
    activeHeading ||
    'Diagram';

  const rawVisualId =
    normalizeText(bestEl.getAttribute('data-visual-id')) ||
    (dataFigure ? `${dataFigure.name}-${dataFigure.value}` : '') ||
    normalizeText(bestEl.id) ||
    slugify(rawTitle) ||
    'visual';

  const matchedShard = matchShardVisual(bestEl, rawVisualId, rawTitle, altText, shardVisuals);
  const visualId =
    normalizeText(bestEl.getAttribute('data-visual-id')) ||
    (dataFigure ? `${dataFigure.name}-${dataFigure.value}` : '') ||
    normalizeText(bestEl.id) ||
    matchedShard?.elementId ||
    rawVisualId;

  const title =
    normalizeText(figcaption?.textContent) ||
    normalizeText(bestEl.getAttribute('aria-label')) ||
    normalizeText(nestedSvg?.getAttribute('aria-label')) ||
    normalizeText(nestedImg?.getAttribute('alt')) ||
    normalizeText(matchedShard?.caption) ||
    activeHeading ||
    'Diagram';

  const stepLabel = extractStepLabel(bestEl);
  const wave2Explanation = normalizeText(matchedShard?.wave2Explanation?.summary) || undefined;

  return {
    visualId,
    title,
    ...(stepLabel ? { stepLabel } : {}),
    ...(altText ? { altText } : {}),
    ...(wave2Explanation ? { wave2Explanation } : {}),
  };
}

function contextsEqual(a: ActiveViewportContext, b: ActiveViewportContext): boolean {
  if (
    a.activeHeading !== b.activeHeading ||
    a.activeHeadingId !== b.activeHeadingId ||
    a.visibleExcerpt !== b.visibleExcerpt
  ) {
    return false;
  }
  if (a.activeVisual === b.activeVisual) return true;
  if (!a.activeVisual || !b.activeVisual) return false;
  return (
    a.activeVisual.visualId === b.activeVisual.visualId &&
    a.activeVisual.title === b.activeVisual.title &&
    a.activeVisual.stepLabel === b.activeVisual.stepLabel &&
    a.activeVisual.altText === b.activeVisual.altText &&
    a.activeVisual.wave2Explanation === b.activeVisual.wave2Explanation
  );
}

/**
 * Live active-viewport & active-image context hook for MentorDrawer.
 * Returns empty context immediately when disabled or when examLocked is true.
 */
export function useViewportContext(
  enabled: boolean,
  examLocked: boolean,
): ActiveViewportContext {
  const [ctx, setCtx] = useState<ActiveViewportContext>(EMPTY_VIEWPORT_CONTEXT);
  const shardVisualsRef = useRef<VisualInventoryItem[]>([]);

  useEffect(() => {
    if (!enabled || examLocked || typeof window === 'undefined' || typeof document === 'undefined') {
      setCtx((prev) => (contextsEqual(prev, EMPTY_VIEWPORT_CONTEXT) ? prev : EMPTY_VIEWPORT_CONTEXT));
      return;
    }

    let cancelled = false;
    let timerId: number | null = null;
    let lastMeasureAt = 0;

    const measure = () => {
      if (cancelled) return;
      lastMeasureAt = Date.now();
      const root = document.querySelector('main') || document.body;
      const vw = window.innerWidth || document.documentElement.clientWidth || 1280;
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;

      const heading = detectActiveHeading(root, vh);
      const visibleExcerpt = detectVisibleExcerpt(root, vh);
      const activeVisual = detectActiveVisual(
        root,
        vw,
        vh,
        heading.text,
        shardVisualsRef.current,
      );

      const next: ActiveViewportContext = {
        activeHeading: heading.text,
        activeHeadingId: heading.id,
        visibleExcerpt,
        activeVisual,
      };
      setCtx((prev) => (contextsEqual(prev, next) ? prev : next));
    };

    const scheduleMeasure = () => {
      if (cancelled) return;
      const elapsed = Date.now() - lastMeasureAt;
      if (elapsed >= THROTTLE_MS) {
        if (timerId !== null) {
          window.clearTimeout(timerId);
          timerId = null;
        }
        measure();
      } else if (timerId === null) {
        timerId = window.setTimeout(() => {
          timerId = null;
          measure();
        }, THROTTLE_MS - elapsed);
      }
    };

    getVisualExplanationsForRoute(window.location.pathname)
      .then((items) => {
        if (cancelled) return;
        shardVisualsRef.current = items;
        measure();
      })
      .catch(() => {
        if (!cancelled) measure();
      });

    measure();

    window.addEventListener('scroll', scheduleMeasure, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });

    const root = document.querySelector('main') || document.body;
    root.addEventListener('click', scheduleMeasure, { passive: true });

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(() => scheduleMeasure(), {
        threshold: [0, 0.25, 0.5, 0.75, 1],
      });
      for (const el of root.querySelectorAll('h1, h2, h3, figure, [data-visual-id], .rr-visual')) {
        if (!isInsideDrawer(el)) observer.observe(el);
      }
    }

    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
      window.removeEventListener('scroll', scheduleMeasure);
      window.removeEventListener('resize', scheduleMeasure);
      root.removeEventListener('click', scheduleMeasure);
      observer?.disconnect();
    };
  }, [enabled, examLocked]);

  if (!enabled || examLocked) {
    return EMPTY_VIEWPORT_CONTEXT;
  }

  return ctx;
}
