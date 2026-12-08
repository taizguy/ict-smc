export interface StudyRoadmapInput {
  weeklyHours: number;
  sessionsLogged: number;
  lookAheadLeaks: number;
  adherencePct: number;
}

export interface StudyRoadmapResult {
  weeklyReplaySessions: number;
  estimatedPhaseWeeks: number;
  currentStageKey: string;
  readinessKey: string;
  guidanceKey: string;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export function evaluateStudyRoadmap(input: StudyRoadmapInput): StudyRoadmapResult {
  const hours = Math.max(2, Math.min(40, Number.isFinite(input.weeklyHours) ? input.weeklyHours : 6));
  const sessions = Math.max(0, Math.min(200, Math.round(Number.isFinite(input.sessionsLogged) ? input.sessionsLogged : 25)));
  const leaks = Math.max(0, Math.min(50, Math.round(Number.isFinite(input.lookAheadLeaks) ? input.lookAheadLeaks : 0)));
  const adherence = Math.max(0, Math.min(100, Number.isFinite(input.adherencePct) ? input.adherencePct : 85));

  const weeklyReplaySessions = Math.max(1, Math.floor(hours / 1.5));
  const estimatedPhaseWeeks = round1(30 / weeklyReplaySessions);

  const currentStageKey =
    sessions < 10
      ? 'Phase 1–2: OHLC, Market Structure & Clean Workspace Setup'
      : sessions < 30
        ? 'Phase 3: Daily Observation Log & Single-Window Replay'
        : 'Phase 4: Multi-Week One-Model Sample & Audit Review';

  const readinessKey =
    leaks > 0
      ? 'Look-Ahead Leaks Detected — Audit Timestamped References First'
      : sessions >= 30 && adherence >= 85
        ? 'Milestone Complete for Simulation Study (Not Live Readiness Proof)'
        : 'In Progress — Continue Logging Observation & Replay Cases';

  const guidanceKey =
    leaks > 0
      ? 'Fix look-ahead errors immediately: freeze replay before the session opens and never edit reference labels after seeing outcomes.'
      : sessions < 30
        ? 'Keep logging five-field daily observations including no-trade chop days until you complete at least 30 clean replay sessions.'
        : 'Understanding replay logs and maintaining rule adherence remain separate from risking live capital; advance slowly with small verification checks.';

  return {
    weeklyReplaySessions,
    estimatedPhaseWeeks,
    currentStageKey,
    readinessKey,
    guidanceKey,
  };
}
