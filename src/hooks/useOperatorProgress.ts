import { useEffect, useState } from 'react';
import { quizzes } from '../data/quizzesData';
import { topicClusters } from '../utils/topicClusters';
import { MASTERY_EXAMS, type MasteryExamMeta } from '../utils/workbenchToolRoutes';
import { computeProcessScore, type BacktestSessionStoreData } from '../utils/practiceV2/backtestSessionStore';
import { downloadJson, useToolStorage } from './useToolStorage';

export const PASS_THRESHOLD = 80;
export const CHART_LAB_TOTAL_DRILLS = 24;

const K_DONE = 'ict_academy_completed_chapters';
const REVIEW_MS = 2592000000;
const PUBLISHED_CLUSTERS = topicClusters.map((c) => ({ ...c, chapters: c.chapters.filter((ch) => ch.status === 'published') }));
const PUBLISHED_IDS = new Set(PUBLISHED_CLUSTERS.flatMap((c) => c.chapters.map((ch) => ch.id)));

export interface ExamAttempt {
  answers: Record<string, number>;
  submitted: boolean;
  score: number;
  passed?: boolean;
  date: string;
}

export const isExamAttemptsMap = (v: unknown): v is Record<string, ExamAttempt> =>
  Boolean(v && typeof v === 'object' && !Array.isArray(v)) &&
  Object.values(v as Record<string, Partial<ExamAttempt> | null>).every(
    (x) => Boolean(x && typeof x.submitted === 'boolean' && Number.isFinite(x.score) && typeof x.date === 'string' && x.answers && typeof x.answers === 'object' && !Array.isArray(x.answers) && Object.values(x.answers).every(Number.isInteger)),
  );

export interface PartProgressSummary {
  slug: string;
  part: string;
  completedCount: number;
  totalCount: number;
  percent: number;
  status: 'completed' | 'in_progress' | 'not_started';
  chapters: { id: number; slug: string; title: string }[];
  nextUnfinishedChapter: { id: number; slug: string; title: string } | null;
  examIndex: number;
  mappedExam: { exam: MasteryExamMeta; route: string };
  examScore: number | null;
  examPassed: boolean;
  isExamReady: boolean;
}

export interface ExamStatusSummary {
  idx: number;
  meta: MasteryExamMeta;
  attempt: ExamAttempt | null;
  submitted: boolean;
  passed: boolean;
  score: number | null;
  route: string;
}

const EMPTY_TEL = {
  chartLab: { masteredCount: 0, totalCount: CHART_LAB_TOTAL_DRILLS, streakDays: 0 },
  knowledgeGraph: { recallPassedCount: 0, reviewDueCount: 0 },
  backtestLab: { closedTradesCount: 0, blindSessionsCount: 0, processScore: 100 },
};

function readJson<T>(key: string, fb: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw && raw.trim() ? (JSON.parse(raw) as T) : fb;
  } catch {
    return fb;
  }
}

function readTelemetry() {
  if (typeof window === 'undefined') return EMPTY_TEL;
  const ch = readJson<Record<string, unknown>>('learnsmc_chartlab_v2', {});
  const masteredCount = Math.min(24, Array.isArray(ch.masteredDrillIds) ? new Set(ch.masteredDrillIds.filter((v): v is string => typeof v === 'string')).size : 0);
  const streakDays = typeof ch.streakDays === 'number' && Number.isFinite(ch.streakDays) ? Math.max(0, Math.floor(ch.streakDays)) : 0;

  const kg = readJson<{ version?: unknown; nodes?: Record<string, { recallPassed?: boolean; manualMastered?: boolean; masteredAt?: string }> }>('learnsmc_kg_v1', {});
  const now = Date.now();
  let recallPassedCount = 0;
  let reviewDueCount = 0;
  for (const n of kg?.version === 1 && kg.nodes ? Object.values(kg.nodes) : []) {
    if (!n || typeof n !== 'object') continue;
    if (n.recallPassed) recallPassedCount++;
    if ((n.manualMastered || n.recallPassed) && n.masteredAt && now - Date.parse(n.masteredAt) > REVIEW_MS) reviewDueCount++;
  }

  const btRaw = readJson<unknown>('learnsmc_backtest_journal_v2', []);
  const trades = Array.isArray(btRaw) ? btRaw.filter((t): t is { entryEpoch: number; netPnl: number; quality?: string; mistake?: string } => typeof (t as { netPnl?: unknown })?.netPnl === 'number') : [];
  const bts = readJson<Partial<BacktestSessionStoreData> | null>('learnsmc_backtest_sessions_v1', null);
  return {
    chartLab: { masteredCount, totalCount: 24, streakDays },
    knowledgeGraph: { recallPassedCount, reviewDueCount },
    backtestLab: { closedTradesCount: trades.length, blindSessionsCount: typeof bts?.blindSessionCount === 'number' ? Math.max(0, Math.floor(bts.blindSessionCount)) : 0, processScore: computeProcessScore(trades, Array.isArray(bts?.skippedSetups) ? bts.skippedSetups : [], true).score },
  };
}

export function useOperatorProgress() {
  const [mounted, setMounted] = useState(false);
  const [completedChapterIds, setCompletedChapterIds] = useState<number[]>([]);
  const [telemetry, setTelemetry] = useState(EMPTY_TEL);

  const attemptsStorage = useToolStorage<Record<string, ExamAttempt>>('learnsmc_practice_attempts_v1', {}, isExamAttemptsMap);

  const refresh = () => {
    const raw = readJson<unknown>(K_DONE, []);
    setCompletedChapterIds(Array.isArray(raw) ? Array.from(new Set(raw.filter((id): id is number => typeof id === 'number' && PUBLISHED_IDS.has(id)))) : []);
    setTelemetry(readTelemetry());
  };

  useEffect(() => {
    setMounted(true);
    refresh();
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, []);

  const completedSet = new Set(completedChapterIds);
  const examSummaries: ExamStatusSummary[] = MASTERY_EXAMS.map((meta, idx) => {
    const attempt = attemptsStorage.value[meta.id] || null;
    const submitted = Boolean(attempt?.submitted);
    const qs = quizzes[idx]?.questions || [];
    const score = submitted && qs.length
      ? (qs.filter((q) => attempt!.answers[q.id] === q.correctIndex).length / qs.length) * 100
      : null;
    return { idx, meta, attempt, submitted, passed: score !== null && score >= PASS_THRESHOLD, score, route: `/tools/profile/exams/${meta.slug}/` };
  });

  const partSummaries: PartProgressSummary[] = PUBLISHED_CLUSTERS.map((cluster, idx) => {
    const chapters = cluster.chapters;
    const completedCount = chapters.filter((ch) => completedSet.has(ch.id)).length;
    const totalCount = chapters.length;
    const percent = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;
    const status = completedCount >= totalCount && totalCount ? 'completed' : completedCount ? 'in_progress' : 'not_started';
    const examIndex = idx >> 1;
    const exam = MASTERY_EXAMS[examIndex];
    const mappedExam = { exam, route: `/tools/profile/exams/${exam.slug}/` };
    const ex = examSummaries[examIndex];
    const examPassed = Boolean(ex?.passed);
    return {
      slug: cluster.slug,
      part: cluster.part,
      completedCount,
      totalCount,
      percent,
      status,
      chapters,
      nextUnfinishedChapter: chapters.find((ch) => !completedSet.has(ch.id)) || null,
      examIndex,
      mappedExam,
      examScore: ex?.score ?? null,
      examPassed,
      isExamReady: !examPassed && (status === 'completed' || completedCount > 0),
    };
  });

  const totalChapters = partSummaries.reduce((s, p) => s + p.totalCount, 0);
  const completedChaptersCount = completedChapterIds.length;
  const curriculumPercent = totalChapters ? Math.round((completedChaptersCount / totalChapters) * 100) : 0;
  const passedExamsCount = examSummaries.filter((e) => e.passed).length;
  const submittedExams = examSummaries.filter((e) => e.submitted && e.score !== null);
  const averageExamScore = submittedExams.length ? Math.round(submittedExams.reduce((s, e) => s + (e.score ?? 0), 0) / submittedExams.length) : null;
  const nextUnfinishedChapter = partSummaries.find((p) => p.nextUnfinishedChapter)?.nextUnfinishedChapter || null;
  const isZeroState = mounted && !completedChaptersCount && !submittedExams.length && !telemetry.chartLab.masteredCount;
  const operatorTierLevel = curriculumPercent >= 90 ? 5 : curriculumPercent >= 70 ? 4 : curriculumPercent >= 45 ? 3 : curriculumPercent >= 25 ? 2 : curriculumPercent >= 10 ? 1 : 0;

  const iso = () => new Date().toISOString();
  const backupPayload = () => ({ schema: 'learnsmc-operator-backup-v1', version: 1, exportedAt: iso(), completedChapterIds, examAttempts: attemptsStorage.value });

  return {
    mounted,
    totalChapters,
    completedChaptersCount,
    curriculumPercent,
    completedSet,
    partSummaries,
    examSummaries,
    passedExamsCount,
    averageExamScore,
    nextUnfinishedChapter,
    isZeroState,
    operatorTierLevel,
    telemetry,
    storageError: attemptsStorage.error,
    storageUnreadable: attemptsStorage.unreadable,
    saveExamAttempt: (examId: string, answers: Record<string, number>, submitted: boolean, score: number) =>
      attemptsStorage.save({ ...attemptsStorage.value, [examId]: { answers, submitted, score, passed: submitted && score >= PASS_THRESHOLD, date: iso() } }),
    downloadBackup: () => downloadJson(`learnsmc-operator-backup-${iso().slice(0, 10)}.json`, backupPayload()),
    copyBackup: async () => {
      try { await navigator.clipboard.writeText(JSON.stringify(backupPayload(), null, 2)); return true; } catch { return false; }
    },
    importBackup: (rawJson: string): { ok: true; chapters: number; exams: number; error?: undefined } | { ok: false; error: string; chapters?: undefined; exams?: undefined } => {
      try {
        const obj = JSON.parse(rawJson) as Record<string, unknown>;
        if (obj?.schema !== 'learnsmc-operator-backup-v1' || obj.version !== 1 || !Array.isArray(obj.completedChapterIds) || !isExamAttemptsMap(obj.examAttempts)) {
          return { ok: false, error: 'Invalid.' };
        }
        const ids = Array.from(new Set(obj.completedChapterIds.filter((id): id is number => typeof id === 'number' && PUBLISHED_IDS.has(id))));
        window.localStorage.setItem(K_DONE, JSON.stringify(ids));
        if (!attemptsStorage.replace(obj.examAttempts)) return { ok: false, error: 'Failed.' };
        setCompletedChapterIds(ids);
        refresh();
        return { ok: true, chapters: ids.length, exams: Object.keys(obj.examAttempts).length };
      } catch {
        return { ok: false, error: 'Bad JSON.' };
      }
    },
    resetAllProgress: () => {
      try {
        window.localStorage.removeItem(K_DONE);
        window.localStorage.removeItem('ict_academy_chapter_answers');
        attemptsStorage.reset();
        setCompletedChapterIds([]);
        refresh();
        return true;
      } catch {
        return false;
      }
    },
  };
}
