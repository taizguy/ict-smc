/**
 * Read-only learner mastery & spaced-recall reader for LearnSMC Mentor.
 * Reads existing localStorage keys inside try/catch; NEVER writes to localStorage.
 */

import type { KnowledgeNode } from '../../data/knowledgeGraphData';
import { normalizeMentorRoute } from './mentorBrainClient';

export type MasteryBand = 'beginner' | 'developing' | 'advanced';

export interface OverdueRecallItem {
  nodeId: string;
  title: string;
  shortTitle: string;
  route: string;
  reason: 'overdue' | 'failed_recall' | 'unmastered';
  daysSince?: number;
}

export interface LearnerMasterySnapshot {
  band: MasteryBand;
  percent: number;
  routeBand: MasteryBand;
  completedChaptersCount: number;
  chartLabMasteredCount: number;
  kgMasteredCount: number;
  overdueRecall: OverdueRecallItem | null;
}

const ACADEMY_COMPLETED_KEY = 'ict_academy_completed_chapters';
const ACADEMY_ANSWERS_KEY = 'ict_academy_chapter_answers';
const CHARTLAB_STORAGE_KEY = 'learnsmc_chartlab_v2';
const KG_STORAGE_KEY = 'learnsmc_kg_v1';
const DAY_MS = 24 * 60 * 60 * 1000;

interface KgNodeEntry {
  openedChapter?: boolean;
  recallAttempted?: boolean;
  recallPassed?: boolean;
  manualMastered?: boolean;
  masteredAt?: string;
}

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getNodeRoute(node: KnowledgeNode): string {
  if (node.chapterSlug) return `/learn/${node.chapterSlug}/`;
  return node.glossaryPath || node.comparePath || '/tools/knowledge-graph/';
}

function percentToBand(percent: number): MasteryBand {
  if (percent < 30) return 'beginner';
  if (percent <= 60) return 'developing';
  return 'advanced';
}

/**
 * Compute learner mastery band (beginner <30%, developing 30-60%, advanced >60%)
 * and up to 1 overdue spaced-recall concept without ever mutating localStorage.
 */
export function readLearnerMastery(params: {
  route: string;
  nodes: KnowledgeNode[];
  examLocked: boolean;
}): LearnerMasterySnapshot {
  const { route, nodes, examLocked } = params;

  const completedRaw = safeReadJson<unknown>(ACADEMY_COMPLETED_KEY, []);
  const completedSet = new Set<number>(
    Array.isArray(completedRaw)
      ? completedRaw.filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
      : [],
  );

  const answersRaw = safeReadJson<unknown>(ACADEMY_ANSWERS_KEY, {});
  const answersCount =
    answersRaw && typeof answersRaw === 'object' && !Array.isArray(answersRaw)
      ? Object.keys(answersRaw).length
      : 0;

  const chartLabRaw = safeReadJson<{ masteredDrillIds?: unknown }>(CHARTLAB_STORAGE_KEY, {});
  const chartLabDrills = new Set<string>(
    Array.isArray(chartLabRaw.masteredDrillIds)
      ? chartLabRaw.masteredDrillIds.filter((v): v is string => typeof v === 'string')
      : [],
  );

  const kgRaw = safeReadJson<{ version?: unknown; nodes?: Record<string, KgNodeEntry> }>(
    KG_STORAGE_KEY,
    {},
  );
  const kgNodes =
    kgRaw && kgRaw.version === 1 && kgRaw.nodes && typeof kgRaw.nodes === 'object'
      ? kgRaw.nodes
      : {};

  let kgMasteredCount = 0;
  let chapterNodesCount = 0;

  const normCurrent = normalizeMentorRoute(route);
  let currentNode: KnowledgeNode | undefined;

  for (const node of nodes) {
    if (node.chapterId !== null) chapterNodesCount++;
    const entry = kgNodes[node.id];
    const isMastered = Boolean(
      entry?.recallPassed ||
        entry?.manualMastered ||
        (node.chapterId !== null && completedSet.has(node.chapterId)) ||
        (node.chartLabDrillSlug !== null && chartLabDrills.has(node.chartLabDrillSlug)),
    );
    if (isMastered) kgMasteredCount++;

    if (!currentNode && normalizeMentorRoute(getNodeRoute(node)) === normCurrent) {
      currentNode = node;
    }
  }

  const totalNodes = Math.max(1, nodes.length);
  const kgRatio = kgMasteredCount / totalNodes;
  const chapRatio = Math.min(1, (completedSet.size + Math.min(10, answersCount) * 0.1) / Math.max(1, chapterNodesCount));
  const drillRatio = Math.min(1, chartLabDrills.size / 24);
  const percent = Math.round((kgRatio * 0.6 + chapRatio * 0.25 + drillRatio * 0.15) * 100);
  const band = percentToBand(percent);

  let routeBand: MasteryBand = band;
  if (currentNode) {
    const entry = kgNodes[currentNode.id];
    const currentMastered = Boolean(
      entry?.recallPassed ||
        entry?.manualMastered ||
        (currentNode.chapterId !== null && completedSet.has(currentNode.chapterId)) ||
        (currentNode.chartLabDrillSlug !== null && chartLabDrills.has(currentNode.chartLabDrillSlug)),
    );
    if (entry?.recallAttempted && !entry.recallPassed) {
      routeBand = 'beginner';
    } else if (currentMastered) {
      routeBand = band === 'beginner' ? 'developing' : 'advanced';
    } else if (entry?.openedChapter) {
      routeBand = band === 'advanced' ? 'developing' : band;
    }
  }

  let overdueRecall: OverdueRecallItem | null = null;

  if (!examLocked) {
    // Priority 1: failed recall item
    for (const node of nodes) {
      const entry = kgNodes[node.id];
      if (entry?.recallAttempted && !entry.recallPassed) {
        overdueRecall = {
          nodeId: node.id,
          title: node.title,
          shortTitle: node.shortTitle,
          route: getNodeRoute(node),
          reason: 'failed_recall',
        };
        break;
      }
    }

    // Priority 2: spaced recall (>= 20d > >= 7d > >= 3d)
    if (!overdueRecall) {
      const now = Date.now();
      let bestDays = 0;
      for (const node of nodes) {
        const entry = kgNodes[node.id];
        if (!entry?.masteredAt) continue;
        const ts = Date.parse(entry.masteredAt);
        if (!Number.isFinite(ts)) continue;
        const days = Math.floor((now - ts) / DAY_MS);
        const tier = days >= 20 ? 3 : days >= 7 ? 2 : days >= 3 ? 1 : 0;
        const bestTier = bestDays >= 20 ? 3 : bestDays >= 7 ? 2 : bestDays >= 3 ? 1 : 0;
        if (tier > 0 && (tier > bestTier || (tier === bestTier && days > bestDays))) {
          bestDays = days;
          overdueRecall = {
            nodeId: node.id,
            title: node.title,
            shortTitle: node.shortTitle,
            route: getNodeRoute(node),
            reason: 'overdue',
            daysSince: days,
          };
        }
      }
    }

    // Priority 3: studied/completed chapter not yet mastered in KG
    if (!overdueRecall) {
      for (const node of nodes) {
        const nodeRoute = getNodeRoute(node);
        if (normalizeMentorRoute(nodeRoute) === normCurrent) continue;
        const entry = kgNodes[node.id];
        const studied = Boolean(
          entry?.openedChapter ||
            (node.chapterId !== null && completedSet.has(node.chapterId)),
        );
        if (studied && !entry?.recallPassed && !entry?.manualMastered) {
          overdueRecall = {
            nodeId: node.id,
            title: node.title,
            shortTitle: node.shortTitle,
            route: nodeRoute,
            reason: 'unmastered',
          };
          break;
        }
      }
    }
  }

  return {
    band,
    percent,
    routeBand,
    completedChaptersCount: completedSet.size,
    chartLabMasteredCount: chartLabDrills.size,
    kgMasteredCount,
    overdueRecall,
  };
}
