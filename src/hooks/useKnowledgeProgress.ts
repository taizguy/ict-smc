import { useCallback, useEffect, useMemo, useState } from 'react';
import { KNOWLEDGE_EDGES, KNOWLEDGE_NODES, type KnowledgeNode } from '../data/knowledgeGraphData';

const KG_STORAGE_KEY = 'learnsmc_kg_v1';
const CHARTLAB_STORAGE_KEY = 'learnsmc_chartlab_v2';
const ACADEMY_COMPLETED_KEY = 'ict_academy_completed_chapters';
const PRACTICE_EXAMS_KEY = 'learnsmc_practice_attempts_v1';
const REVIEW_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export type NodeProgressStatus = 'mastered' | 'in_progress' | 'ready' | 'unstarted';

export interface KgNodeEntry {
  openedChapter?: boolean;
  recallAttempted?: boolean;
  recallPassed?: boolean;
  manualMastered?: boolean;
  masteredAt?: string;
}

export interface KgProgressStore {
  version: 1;
  nodes: Record<string, KgNodeEntry>;
}

export interface ExternalProgressSnapshot {
  chartLabDrills: Set<string>;
  completedChapterIds: Set<number>;
  passedExamsCount: number;
}

export interface ComputedNodeState {
  status: NodeProgressStatus;
  needsReview: boolean;
  recallPassed: boolean;
  recallAttempted: boolean;
  manualMastered: boolean;
  chapterDone: boolean;
  drillDone: boolean;
}

function emptyStore(): KgProgressStore {
  return { version: 1, nodes: {} };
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

function readKgStore(): KgProgressStore {
  const parsed = safeReadJson<Partial<KgProgressStore> | null>(KG_STORAGE_KEY, null);
  if (!parsed || parsed.version !== 1 || !parsed.nodes || typeof parsed.nodes !== 'object') {
    return emptyStore();
  }
  return { version: 1, nodes: parsed.nodes };
}

function writeKgStore(store: KgProgressStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KG_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }
}

function readExternalSnapshot(): ExternalProgressSnapshot {
  const chartLab = safeReadJson<{ masteredDrillIds?: unknown }>(CHARTLAB_STORAGE_KEY, {});
  const chartLabDrills = new Set<string>(
    Array.isArray(chartLab.masteredDrillIds)
      ? chartLab.masteredDrillIds.filter((v): v is string => typeof v === 'string')
      : [],
  );

  const completedRaw = safeReadJson<unknown>(ACADEMY_COMPLETED_KEY, []);
  const completedChapterIds = new Set<number>(
    Array.isArray(completedRaw)
      ? completedRaw.filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
      : [],
  );

  const examsRaw = safeReadJson<unknown>(PRACTICE_EXAMS_KEY, {});
  const examsMap = (
    examsRaw &&
    typeof examsRaw === 'object' &&
    !Array.isArray(examsRaw) &&
    (examsRaw as { version?: unknown; value?: unknown }).version === 1 &&
    (examsRaw as { value?: unknown }).value &&
    typeof (examsRaw as { value?: unknown }).value === 'object'
      ? (examsRaw as { value: Record<string, { score?: number; submitted?: boolean }> }).value
      : (examsRaw as Record<string, { score?: number; submitted?: boolean }>)
  );
  const passedExamsCount =
    examsMap && typeof examsMap === 'object' && !Array.isArray(examsMap)
      ? Object.values(examsMap).filter((a) => a && a.submitted && (a.score ?? 0) >= 80).length
      : 0;

  return { chartLabDrills, completedChapterIds, passedExamsCount };
}

function isValidImportPayload(data: unknown): data is KgProgressStore {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  const obj = data as Record<string, unknown>;
  if (obj.version !== 1 || !obj.nodes || typeof obj.nodes !== 'object' || Array.isArray(obj.nodes)) {
    return false;
  }
  return Object.values(obj.nodes as Record<string, unknown>).every(
    (entry) => entry && typeof entry === 'object' && !Array.isArray(entry),
  );
}

export function useKnowledgeProgress() {
  const [store, setStore] = useState<KgProgressStore>(() => readKgStore());
  const [external, setExternal] = useState<ExternalProgressSnapshot>(() => readExternalSnapshot());

  useEffect(() => {
    const sync = () => {
      setStore(readKgStore());
      setExternal(readExternalSnapshot());
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  const updateNode = useCallback((nodeId: string, patch: (prev: KgNodeEntry) => KgNodeEntry) => {
    setStore((prev) => {
      const current = prev.nodes[nodeId] || {};
      const nextEntry = patch(current);
      const next: KgProgressStore = {
        version: 1,
        nodes: {
          ...prev.nodes,
          [nodeId]: nextEntry,
        },
      };
      writeKgStore(next);
      return next;
    });
  }, []);

  const markChapterOpened = useCallback(
    (nodeId: string) => {
      updateNode(nodeId, (prev) => (prev.openedChapter ? prev : { ...prev, openedChapter: true }));
    },
    [updateNode],
  );

  const recordRecall = useCallback(
    (nodeId: string, passed: boolean) => {
      updateNode(nodeId, (prev) => ({
        ...prev,
        recallAttempted: true,
        recallPassed: prev.recallPassed || passed,
        masteredAt:
          passed && !prev.masteredAt ? new Date().toISOString() : prev.masteredAt,
      }));
    },
    [updateNode],
  );

  const toggleManualMastered = useCallback(
    (nodeId: string) => {
      updateNode(nodeId, (prev) => {
        const nextManual = !prev.manualMastered;
        return {
          ...prev,
          manualMastered: nextManual,
          masteredAt: nextManual ? prev.masteredAt || new Date().toISOString() : undefined,
        };
      });
    },
    [updateNode],
  );

  const resetProgress = useCallback(() => {
    const next = emptyStore();
    writeKgStore(next);
    setStore(next);
  }, []);

  const exportJson = useCallback((): string => {
    return JSON.stringify(store, null, 2);
  }, [store]);

  const importJson = useCallback((raw: string): boolean => {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!isValidImportPayload(parsed)) return false;
      const sanitized: KgProgressStore = {
        version: 1,
        nodes: { ...parsed.nodes },
      };
      writeKgStore(sanitized);
      setStore(sanitized);
      return true;
    } catch {
      return false;
    }
  }, []);

  const nodeStates = useMemo(() => {
    const prereqsByTarget = new Map<string, string[]>();
    for (const edge of KNOWLEDGE_EDGES) {
      if (edge.type !== 'prereq') continue;
      const list = prereqsByTarget.get(edge.to) || [];
      list.push(edge.from);
      prereqsByTarget.set(edge.to, list);
    }

    const now = Date.now();
    const preliminary = new Map<string, Omit<ComputedNodeState, 'status'> & { isMastered: boolean; isInProgress: boolean }>();

    for (const node of KNOWLEDGE_NODES) {
      const entry = store.nodes[node.id] || {};
      const chapterDone = node.chapterId !== null && external.completedChapterIds.has(node.chapterId);
      const drillDone = node.chartLabDrillSlug !== null && external.chartLabDrills.has(node.chartLabDrillSlug);
      const recallPassed = Boolean(entry.recallPassed);
      const recallAttempted = Boolean(entry.recallAttempted);
      const manualMastered = Boolean(entry.manualMastered);

      const hasExternalRequirement = node.chapterId !== null || node.chartLabDrillSlug !== null;
      const isMastered =
        manualMastered ||
        (recallPassed && (chapterDone || drillDone || !hasExternalRequirement));

      const isInProgress =
        !isMastered &&
        (Boolean(entry.openedChapter) || recallAttempted || chapterDone || drillDone);

      const masteredTime = entry.masteredAt ? Date.parse(entry.masteredAt) : NaN;
      const needsReview =
        isMastered && Number.isFinite(masteredTime) && now - masteredTime > REVIEW_AGE_MS;

      preliminary.set(node.id, {
        isMastered,
        isInProgress,
        needsReview,
        recallPassed,
        recallAttempted,
        manualMastered,
        chapterDone,
        drillDone,
      });
    }

    const result = new Map<string, ComputedNodeState>();
    for (const node of KNOWLEDGE_NODES) {
      const p = preliminary.get(node.id)!;
      let status: NodeProgressStatus;
      if (p.isMastered) {
        status = 'mastered';
      } else if (p.isInProgress) {
        status = 'in_progress';
      } else {
        const prereqs = prereqsByTarget.get(node.id) || [];
        const allPrereqsMet = prereqs.every((pid) => preliminary.get(pid)?.isMastered);
        status = allPrereqsMet ? 'ready' : 'unstarted';
      }
      result.set(node.id, {
        status,
        needsReview: p.needsReview,
        recallPassed: p.recallPassed,
        recallAttempted: p.recallAttempted,
        manualMastered: p.manualMastered,
        chapterDone: p.chapterDone,
        drillDone: p.drillDone,
      });
    }
    return result;
  }, [store, external]);

  const summary = useMemo(() => {
    let masteredCount = 0;
    let inProgressCount = 0;
    let readyCount = 0;
    for (const state of nodeStates.values()) {
      if (state.status === 'mastered') masteredCount++;
      else if (state.status === 'in_progress') inProgressCount++;
      else if (state.status === 'ready') readyCount++;
    }
    return {
      masteredCount,
      inProgressCount,
      readyCount,
      totalCount: KNOWLEDGE_NODES.length,
      chartLabCount: external.chartLabDrills.size,
      chaptersCompletedCount: external.completedChapterIds.size,
      passedExamsCount: external.passedExamsCount,
    };
  }, [nodeStates, external]);

  const getNodeState = useCallback(
    (node: KnowledgeNode): ComputedNodeState =>
      nodeStates.get(node.id) || {
        status: 'unstarted',
        needsReview: false,
        recallPassed: false,
        recallAttempted: false,
        manualMastered: false,
        chapterDone: false,
        drillDone: false,
      },
    [nodeStates],
  );

  return {
    getNodeState,
    summary,
    markChapterOpened,
    recordRecall,
    toggleManualMastered,
    resetProgress,
    exportJson,
    importJson,
  };
}
