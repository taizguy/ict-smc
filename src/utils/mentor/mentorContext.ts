/**
 * Read-only browser context builder and sessionStorage chat persistence for LearnSMC Mentor.
 * Never writes to existing learnsmc_* or ict_academy_* localStorage keys.
 */

import { normalizeMentorRoute } from './mentorBrainClient';

export const MENTOR_SESSION_KEY = 'learnsmc_mentor_session_v1';
export const MAX_MENTOR_TURNS = 20;

export type MentorPageKind =
  | 'chapter'
  | 'exam'
  | 'chartlab'
  | 'backtest'
  | 'delivery'
  | 'kg'
  | 'journal'
  | 'reference'
  | 'other';

export interface MentorChatCitation {
  route: string;
  title: string;
  quote: string;
  heading?: string;
}

export interface MentorChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: number;
  mode?: 'static' | 'live';
  engineBadge?: string;
  intent?: string;
  citations?: MentorChatCitation[];
  relatedConcepts?: Array<{
    label: string;
    route: string;
    relation: 'prereq' | 'combines' | 'confused';
  }>;
  quiz?: {
    prompt: string;
    options?: string[];
    answer: string;
    explanation?: string;
  };
}

export interface MentorPageContext {
  route: string;
  rawPathname: string;
  locale: 'en' | 'ur';
  pageKind: MentorPageKind;
  pageTitle: string;
  examLocked: boolean;
  socraticOnly: boolean;
  blindModeActive: boolean;
  chartLabSummary?: {
    masteredCount: number;
    streakDays: number;
  };
}

const CHARTLAB_STORAGE_KEY = 'learnsmc_chartlab_v2';
const BLIND_METADATA_PATTERN = /\b(?:\d{4}-\d{2}-\d{2}|NQ=F|ES=F|YM=F|RTY=F|EURUSD|GBPUSD|XAUUSD|BTCUSD|USDJPY)\b/gi;

function detectPageKind(normalizedRoute: string): MentorPageKind {
  if (normalizedRoute.startsWith('/learn/')) return 'chapter';
  if (normalizedRoute.startsWith('/tools/profile/exams/')) return 'exam';
  if (normalizedRoute.startsWith('/tools/chartlab/')) return 'chartlab';
  if (normalizedRoute.startsWith('/tools/backtest/')) return 'backtest';
  if (normalizedRoute.startsWith('/tools/delivery-suite/')) return 'delivery';
  if (normalizedRoute.startsWith('/tools/knowledge-graph/')) return 'kg';
  if (normalizedRoute.startsWith('/tools/journal/')) return 'journal';
  if (
    normalizedRoute.startsWith('/tools/compare/') ||
    normalizedRoute.startsWith('/tools/glossary/') ||
    normalizedRoute.startsWith('/tools/masterclass/') ||
    normalizedRoute.startsWith('/resources/')
  ) {
    return 'reference';
  }
  return 'other';
}

function readChartLabSummary(): MentorPageContext['chartLabSummary'] | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    const raw = window.localStorage.getItem(CHARTLAB_STORAGE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as { masteredDrillIds?: unknown; streakDays?: unknown };
    const masteredCount = Array.isArray(parsed.masteredDrillIds) ? parsed.masteredDrillIds.length : 0;
    const streakDays = typeof parsed.streakDays === 'number' && Number.isFinite(parsed.streakDays)
      ? parsed.streakDays
      : 0;
    return { masteredCount, streakDays };
  } catch {
    return undefined;
  }
}

function detectExamLocked(pageKind: MentorPageKind): boolean {
  if (pageKind !== 'exam' || typeof document === 'undefined') return false;
  const hasScoreCard = Boolean(document.querySelector('section.op-card p.op-h2.op-num'));
  return !hasScoreCard;
}

function detectBlindModeActive(pageKind: MentorPageKind): boolean {
  if (pageKind !== 'backtest' || typeof document === 'undefined') return false;
  if (document.querySelector('button[disabled][title*="Blind Mode"]')) {
    return true;
  }
  const activeButtons = document.querySelectorAll('button.studio-btn.is-active');
  for (const btn of activeButtons) {
    const title = btn.getAttribute('title') || '';
    const text = btn.textContent || '';
    if (/blind|hide date/i.test(title) || /blind mode/i.test(text)) {
      return true;
    }
  }
  return false;
}

function sanitizePageTitle(rawTitle: string, blindModeActive: boolean): string {
  const cleaned = rawTitle.replace(/\s*\|\s*LearnSMC.*$/i, '').trim();
  if (!blindModeActive) return cleaned || 'LearnSMC';
  const stripped = cleaned.replace(BLIND_METADATA_PATTERN, '').replace(/\s{2,}/g, ' ').trim();
  return stripped ? `Backtest Lab (Blind Mode) — ${stripped}` : 'Backtest Lab (Blind Mode)';
}

/** Build a safe, read-only MentorPageContext from the current browser DOM & route. */
export function getMentorPageContext(): MentorPageContext {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      route: '/',
      rawPathname: '/',
      locale: 'en',
      pageKind: 'other',
      pageTitle: 'LearnSMC',
      examLocked: false,
      socraticOnly: false,
      blindModeActive: false,
    };
  }

  const rawPathname = window.location.pathname || '/';
  const locale: 'en' | 'ur' =
    rawPathname === '/ur' ||
    rawPathname.startsWith('/ur/') ||
    document.documentElement.lang === 'ur'
      ? 'ur'
      : 'en';

  const route = normalizeMentorRoute(rawPathname);
  const pageKind = detectPageKind(route);
  const examLocked = detectExamLocked(pageKind);
  const socraticOnly = pageKind === 'chartlab';
  const blindModeActive = detectBlindModeActive(pageKind);
  const pageTitle = sanitizePageTitle(document.title || '', blindModeActive);
  const chartLabSummary = pageKind === 'chartlab' ? readChartLabSummary() : undefined;

  return {
    route,
    rawPathname,
    locale,
    pageKind,
    pageTitle,
    examLocked,
    socraticOnly,
    blindModeActive,
    chartLabSummary,
  };
}

function contextSignature(c: MentorPageContext): string {
  return `${c.rawPathname}|${c.locale}|${c.pageKind}|${c.examLocked}|${c.socraticOnly}|${c.blindModeActive}|${c.pageTitle}`;
}

/** Subscribe to SPA route transitions, exam lock/submit changes, and DOM updates. */
export function subscribeMentorPageContext(
  onChange: (ctx: MentorPageContext) => void,
): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  let lastSig = contextSignature(getMentorPageContext());
  let rafId = 0;
  let timerId = 0;

  const check = () => {
    const next = getMentorPageContext();
    const sig = contextSignature(next);
    if (sig !== lastSig) {
      lastSig = sig;
      onChange(next);
    }
  };

  const scheduleCheck = () => {
    if (rafId) return;
    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      check();
    });
  };

  const onRouteEvent = () => {
    check();
    scheduleCheck();
  };

  const onClick = () => {
    window.clearTimeout(timerId);
    timerId = window.setTimeout(check, 0);
  };

  window.addEventListener('popstate', onRouteEvent);
  window.addEventListener('hashchange', onRouteEvent);
  window.addEventListener('click', onClick, { passive: true });

  let domObs: MutationObserver | null = null;
  if (typeof MutationObserver !== 'undefined') {
    domObs = new MutationObserver(scheduleCheck);
    domObs.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'disabled'],
    });
  }

  return () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    window.clearTimeout(timerId);
    window.removeEventListener('popstate', onRouteEvent);
    window.removeEventListener('hashchange', onRouteEvent);
    window.removeEventListener('click', onClick);
    domObs?.disconnect();
  };
}

function isValidTurn(value: unknown): value is MentorChatTurn {
  if (!value || typeof value !== 'object') return false;
  const t = value as Partial<MentorChatTurn>;
  return (
    typeof t.id === 'string' &&
    (t.role === 'user' || t.role === 'assistant') &&
    typeof t.text === 'string' &&
    typeof t.createdAt === 'number'
  );
}

export type FoxSide = 'end' | 'start';

export interface PendingTeachBackState {
  route?: string;
  conceptTitle: string;
  conceptRoute: string;
  nodeId?: string;
  coreThesis: string;
  invalidation?: string;
  rules: string[];
  expectedTerms: string[];
}

interface MentorSessionEnvelope {
  turns: MentorChatTurn[];
  foxParked?: boolean;
  foxSide?: FoxSide;
  foxSnoozed?: boolean;
  tappedRoutes?: string[];
  confusionMisses?: number;
  pendingTeachBack?: PendingTeachBackState | null;
}

const MENTOR_PREFS_EVENT = 'learnsmc:mentor-prefs';

function readRawSessionEnvelope(): MentorSessionEnvelope {
  if (typeof window === 'undefined') return { turns: [] };
  try {
    const raw = window.sessionStorage.getItem(MENTOR_SESSION_KEY);
    if (!raw) return { turns: [] };
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return { turns: parsed.filter(isValidTurn).slice(-MAX_MENTOR_TURNS) };
    }
    if (parsed && typeof parsed === 'object') {
      const env = parsed as Partial<MentorSessionEnvelope>;
      const turns = Array.isArray(env.turns)
        ? env.turns.filter(isValidTurn).slice(-MAX_MENTOR_TURNS)
        : [];
      return {
        turns,
        ...(typeof env.foxParked === 'boolean' ? { foxParked: env.foxParked } : {}),
        ...(env.foxSide === 'start' || env.foxSide === 'end' ? { foxSide: env.foxSide } : {}),
        ...(typeof env.foxSnoozed === 'boolean' ? { foxSnoozed: env.foxSnoozed } : {}),
        ...(Array.isArray(env.tappedRoutes)
          ? { tappedRoutes: env.tappedRoutes.filter((r): r is string => typeof r === 'string').slice(-30) }
          : {}),
        ...(typeof env.confusionMisses === 'number' ? { confusionMisses: env.confusionMisses } : {}),
        ...(env.pendingTeachBack && typeof env.pendingTeachBack === 'object'
          ? { pendingTeachBack: env.pendingTeachBack }
          : {}),
      };
    }
    return { turns: [] };
  } catch {
    return { turns: [] };
  }
}

function writeRawSessionEnvelope(env: MentorSessionEnvelope): void {
  if (typeof window === 'undefined') return;
  try {
    const capped: MentorSessionEnvelope = {
      turns: env.turns.slice(-MAX_MENTOR_TURNS),
      ...(typeof env.foxParked === 'boolean' ? { foxParked: env.foxParked } : {}),
      ...(env.foxSide === 'start' || env.foxSide === 'end' ? { foxSide: env.foxSide } : {}),
      ...(typeof env.foxSnoozed === 'boolean' ? { foxSnoozed: env.foxSnoozed } : {}),
      ...(Array.isArray(env.tappedRoutes) && env.tappedRoutes.length > 0
        ? { tappedRoutes: env.tappedRoutes.slice(-30) }
        : {}),
      ...(typeof env.confusionMisses === 'number' && env.confusionMisses > 0
        ? { confusionMisses: env.confusionMisses }
        : {}),
      ...(env.pendingTeachBack ? { pendingTeachBack: env.pendingTeachBack } : {}),
    };
    window.sessionStorage.setItem(MENTOR_SESSION_KEY, JSON.stringify(capped));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

/** Read Mentor chat history from sessionStorage (capped at 20 turns). */
export function loadMentorSession(): MentorChatTurn[] {
  return readRawSessionEnvelope().turns;
}

/** Persist Mentor chat history to sessionStorage only (never localStorage), capped at 20 turns. */
export function saveMentorSession(turns: MentorChatTurn[]): void {
  const existing = readRawSessionEnvelope();
  writeRawSessionEnvelope({
    ...existing,
    turns: turns.slice(-MAX_MENTOR_TURNS),
  });
}

/** Clear Mentor chat history from sessionStorage (preserving fox UI preferences). */
export function clearMentorSession(): void {
  if (typeof window === 'undefined') return;
  const existing = readRawSessionEnvelope();
  if (existing.foxParked || existing.foxSide || existing.foxSnoozed || existing.tappedRoutes?.length) {
    writeRawSessionEnvelope({
      turns: [],
      ...(typeof existing.foxParked === 'boolean' ? { foxParked: existing.foxParked } : {}),
      ...(existing.foxSide ? { foxSide: existing.foxSide } : {}),
      ...(typeof existing.foxSnoozed === 'boolean' ? { foxSnoozed: existing.foxSnoozed } : {}),
      ...(existing.tappedRoutes ? { tappedRoutes: existing.tappedRoutes } : {}),
    });
    return;
  }
  try {
    window.sessionStorage.removeItem(MENTOR_SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

/** Read persisted foxParked state from sessionStorage (never localStorage). */
export function loadFoxParked(): boolean {
  return Boolean(readRawSessionEnvelope().foxParked);
}

/** Persist foxParked state inside learnsmc_mentor_session_v1 in sessionStorage. */
export function saveFoxParked(parked: boolean): void {
  const existing = readRawSessionEnvelope();
  writeRawSessionEnvelope({
    ...existing,
    foxParked: parked,
  });
}

/** Read consecutive confusion misses count from sessionStorage. */
export function loadConfusionMisses(): number {
  return readRawSessionEnvelope().confusionMisses || 0;
}

/** Save consecutive confusion misses count inside sessionStorage. */
export function saveConfusionMisses(count: number): void {
  const existing = readRawSessionEnvelope();
  writeRawSessionEnvelope({
    ...existing,
    confusionMisses: Math.max(0, Math.floor(count)),
  });
}

/** Read active Feynman Teach-the-Fox state from sessionStorage. */
export function loadPendingTeachBack(): PendingTeachBackState | null {
  return readRawSessionEnvelope().pendingTeachBack || null;
}

/** Save or clear active Feynman Teach-the-Fox state inside sessionStorage. */
export function savePendingTeachBack(state: PendingTeachBackState | null): void {
  const existing = readRawSessionEnvelope();
  writeRawSessionEnvelope({
    ...existing,
    pendingTeachBack: state,
  });
}

function notifyMentorPrefs(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(MENTOR_PREFS_EVENT));
  }
}

/** Read Cyber-Fox corner preference ('end' default or 'start') from sessionStorage. */
export function loadFoxSide(): FoxSide {
  return readRawSessionEnvelope().foxSide === 'start' ? 'start' : 'end';
}

/** Persist Cyber-Fox corner preference inside sessionStorage. */
export function saveFoxSide(side: FoxSide): void {
  const existing = readRawSessionEnvelope();
  writeRawSessionEnvelope({
    ...existing,
    foxSide: side,
  });
  notifyMentorPrefs();
}

/** Read whether the Cyber-Fox companion is snoozed for this visit. */
export function loadFoxSnoozed(): boolean {
  return Boolean(readRawSessionEnvelope().foxSnoozed);
}

/** Persist Cyber-Fox snooze state inside sessionStorage. */
export function saveFoxSnoozed(snoozed: boolean): void {
  const existing = readRawSessionEnvelope();
  writeRawSessionEnvelope({
    ...existing,
    foxSnoozed: snoozed,
  });
  notifyMentorPrefs();
}

/** Return true if a shoulder-tap prompt has already fired on this normalized route in this session. */
export function hasShoulderTappedRoute(route: string): boolean {
  const norm = normalizeMentorRoute(route);
  return Boolean(readRawSessionEnvelope().tappedRoutes?.includes(norm));
}

/** Record that a shoulder-tap prompt has fired on this normalized route in this session. */
export function markShoulderTappedRoute(route: string): void {
  const norm = normalizeMentorRoute(route);
  const existing = readRawSessionEnvelope();
  const prev = existing.tappedRoutes || [];
  if (prev.includes(norm)) return;
  writeRawSessionEnvelope({
    ...existing,
    tappedRoutes: [...prev, norm].slice(-30),
  });
}

/** Subscribe to session-only Cyber-Fox UI preference updates (foxSide / foxSnoozed). */
export function subscribeMentorPrefs(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(MENTOR_PREFS_EVENT, onChange);
  return () => window.removeEventListener(MENTOR_PREFS_EVENT, onChange);
}

let explicitVisualsTabRequested = false;

export function setExplicitVisualsTab(val: boolean): void {
  explicitVisualsTabRequested = val;
}

export function consumeExplicitVisualsTab(): boolean {
  const val = explicitVisualsTabRequested;
  explicitVisualsTabRequested = false;
  return val;
}
