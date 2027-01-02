import { CHART_LAB_DRILLS, type DrillSlug } from '../../utils/studioChart/smcRuleEngine';

export const FSRS_TRAPS_STORAGE_KEY = 'learnsmc_fsrs_traps_v1';
export const FSRS_DESIRED_RETENTION = 0.9;

const DAY_MS = 86_400_000;
const EXTRA_TRAP_SLUGS: ReadonlySet<DrillSlug> = new Set([
  'bos-close',
  'mss-choch',
  'sweep-vs-breakout',
  'ifvg-reversal',
  'breaker-block',
  'mitigation-block',
  'pd-array-matrix',
  'po3-amd',
]);

/** 1=Again, 2=Hard, 3=Good, 4=Easy */
export type FsrsRating = 1 | 2 | 3 | 4;

export interface FsrsTrapCard {
  id: string;
  drillSlug: DrillSlug;
  track: 1 | 2 | 3 | 4;
  title: string;
  trapPrompt: string;
  difficulty: number;
  stability: number;
  retrievability: number;
  dueTs: number;
  lastReviewTs: number | null;
  reps: number;
  lapses: number;
}

export interface FsrsStoreState {
  version: 1;
  desiredRetention: number;
  cards: FsrsTrapCard[];
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/** Power-law FSRS forgetting curve: yields 0.90 when elapsedDays === stability. */
export function computeRetrievability(elapsedDays: number, stability: number): number {
  if (stability <= 0) return 0;
  if (elapsedDays <= 0) return 1;
  return clamp(Math.pow(1 + (19 / 81) * (elapsedDays / stability), -0.5), 0, 1);
}

/** Solves R(t, S) = desiredRetention for next interval t in days. */
export function intervalForRetention(
  stability: number,
  desiredRetention = FSRS_DESIRED_RETENTION,
): number {
  const r = clamp(desiredRetention, 0.5, 0.99);
  return Math.max(0.25, stability * (81 / 19) * (Math.pow(r, -2) - 1));
}

export function buildSeedTrapCards(nowMs = Date.now()): FsrsTrapCard[] {
  return CHART_LAB_DRILLS.filter((d) => d.track === 4 || EXTRA_TRAP_SLUGS.has(d.slug)).map((d) => ({
    id: `fsrs_${d.slug}`,
    drillSlug: d.slug,
    track: d.track,
    title: d.title,
    trapPrompt: d.guide.commonTraps[0] ?? d.missionPrompt,
    difficulty: d.track === 4 ? 5.5 : 4.5,
    stability: 1,
    retrievability: 1,
    dueTs: nowMs,
    lastReviewTs: null,
    reps: 0,
    lapses: 0,
  }));
}

export function reviewFsrsCard(
  card: FsrsTrapCard,
  rating: FsrsRating,
  nowMs = Date.now(),
  desiredRetention = FSRS_DESIRED_RETENTION,
): FsrsTrapCard {
  const elapsedDays =
    card.lastReviewTs !== null ? Math.max(0, (nowMs - card.lastReviewTs) / DAY_MS) : 0;
  const rNow = card.reps === 0 ? 1 : computeRetrievability(elapsedDays, card.stability);

  // Update difficulty D in [1, 10]
  const diffDelta = rating === 1 ? 1.15 : rating === 2 ? 0.45 : rating === 3 ? -0.15 : -0.65;
  const nextD = clamp(Math.round((card.difficulty + diffDelta) * 100) / 100, 1, 10);

  let nextS: number;
  let nextLapses = card.lapses;

  if (card.reps === 0) {
    nextS = rating === 1 ? 0.4 : rating === 2 ? 1.2 : rating === 3 ? 2.5 : 4.5;
    if (rating === 1) nextLapses += 1;
  } else if (rating === 1) {
    nextS = Math.max(0.35, card.stability * 0.35);
    nextLapses += 1;
  } else {
    const ratingBoost = rating === 2 ? 0.85 : rating === 3 ? 1.35 : 1.9;
    const growth =
      1 + (11 - nextD) * 0.14 * Math.pow(card.stability, -0.2) * (1 + (1 - rNow) * 1.8) * ratingBoost;
    nextS = Math.max(0.4, card.stability * growth);
  }

  nextS = Math.round(nextS * 100) / 100;
  const intervalDays = rating === 1 ? 0.25 : intervalForRetention(nextS, desiredRetention);

  return {
    ...card,
    difficulty: nextD,
    stability: nextS,
    retrievability: Math.round(rNow * 1000) / 1000,
    lastReviewTs: nowMs,
    dueTs: Math.round(nowMs + intervalDays * DAY_MS),
    reps: card.reps + 1,
    lapses: nextLapses,
  };
}

function isValidCard(v: unknown): v is FsrsTrapCard {
  if (!v || typeof v !== 'object') return false;
  const c = v as Record<string, unknown>;
  return (
    typeof c.id === 'string' &&
    typeof c.drillSlug === 'string' &&
    typeof c.difficulty === 'number' &&
    Number.isFinite(c.difficulty) &&
    typeof c.stability === 'number' &&
    Number.isFinite(c.stability) &&
    typeof c.dueTs === 'number' &&
    Number.isFinite(c.dueTs)
  );
}

/** Read-only loader: returns seeded defaults in memory if unset; never mutates localStorage on read. */
export function loadFsrsTrapState(nowMs = Date.now()): FsrsStoreState {
  const seed = buildSeedTrapCards(nowMs);
  if (typeof window === 'undefined') {
    return { version: 1, desiredRetention: FSRS_DESIRED_RETENTION, cards: seed };
  }
  try {
    const raw = window.localStorage.getItem(FSRS_TRAPS_STORAGE_KEY);
    if (!raw) {
      return { version: 1, desiredRetention: FSRS_DESIRED_RETENTION, cards: seed };
    }
    const parsed = JSON.parse(raw) as Partial<FsrsStoreState>;
    const savedCards = Array.isArray(parsed.cards) ? parsed.cards.filter(isValidCard) : [];
    const byId = new Map(savedCards.map((c) => [c.id, c]));
    const merged = seed.map((s) => {
      const existing = byId.get(s.id);
      if (!existing) return s;
      const elapsedDays =
        existing.lastReviewTs !== null ? Math.max(0, (nowMs - existing.lastReviewTs) / DAY_MS) : 0;
      return {
        ...existing,
        retrievability:
          existing.reps === 0
            ? 1
            : Math.round(computeRetrievability(elapsedDays, existing.stability) * 1000) / 1000,
      };
    });
    return {
      version: 1,
      desiredRetention:
        typeof parsed.desiredRetention === 'number' ? parsed.desiredRetention : FSRS_DESIRED_RETENTION,
      cards: merged,
    };
  } catch {
    return { version: 1, desiredRetention: FSRS_DESIRED_RETENTION, cards: seed };
  }
}

export function saveFsrsTrapState(state: FsrsStoreState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FSRS_TRAPS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota / private mode errors
  }
}

export function recordFsrsTrapReview(
  cardId: string,
  rating: FsrsRating,
  nowMs = Date.now(),
): FsrsStoreState {
  const current = loadFsrsTrapState(nowMs);
  const nextCards = current.cards.map((c) =>
    c.id === cardId ? reviewFsrsCard(c, rating, nowMs, current.desiredRetention) : c,
  );
  const next: FsrsStoreState = { ...current, cards: nextCards };
  saveFsrsTrapState(next);
  return next;
}

export function getDueFsrsCards(
  state: FsrsStoreState,
  nowMs = Date.now(),
): FsrsTrapCard[] {
  return state.cards
    .filter((c) => c.dueTs <= nowMs)
    .sort((a, b) => a.dueTs - b.dueTs || a.retrievability - b.retrievability);
}
