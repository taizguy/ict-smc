export interface DisciplineScoreInput {
  aGradeTrades: number;
  bGradeTrades: number;
  cGradeImpulses: number;
  baseExpectancyR: number;
}

export interface DisciplineScoreResult {
  totalTrades: number;
  adherencePct: number;
  cleanExpectancyR: number;
  impulseDragR: number;
  netResultR: number;
  gradeKey: string;
  guidanceKey: string;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function calculateDisciplineAdherence(input: DisciplineScoreInput): DisciplineScoreResult {
  const aGrade = Math.max(0, Math.min(100, Math.round(Number.isFinite(input.aGradeTrades) ? input.aGradeTrades : 16)));
  const bGrade = Math.max(0, Math.min(50, Math.round(Number.isFinite(input.bGradeTrades) ? input.bGradeTrades : 3)));
  const cGrade = Math.max(0, Math.min(50, Math.round(Number.isFinite(input.cGradeImpulses) ? input.cGradeImpulses : 4)));
  const baseR = Math.max(-0.5, Math.min(1.5, Number.isFinite(input.baseExpectancyR) ? input.baseExpectancyR : 0.35));

  const totalTrades = Math.max(1, aGrade + bGrade + cGrade);
  const adherencePct = round2((aGrade / totalTrades) * 100);
  const cleanExpectancyR = round2(aGrade * baseR + bGrade * (baseR * 0.4));
  const impulseDragR = round2(cGrade * 0.75);
  const netResultR = round2(cleanExpectancyR - impulseDragR);

  const gradeKey =
    adherencePct >= 85
      ? 'High Rule Adherence (>= 85% A-Grade)'
      : adherencePct >= 65
        ? 'Moderate Drift (65%–84% A-Grade)'
        : 'Low Discipline (< 65% A-Grade) — Unplanned Clicks Dominate';

  const guidanceKey =
    cGrade > 2
      ? 'Eliminate C-grade boredom or impulse trades via price alerts and a hard daily trade cap before adjusting any technical indicator.'
      : bGrade > 3
        ? 'Tighten your binary pre-trade checklist so minor hesitation or premature partial exits do not dilute A-grade payoff.'
        : 'Keep logging A-grade setups cleanly across a fixed 20-to-30-trade sample before evaluating any rule revision.';

  return {
    totalTrades,
    adherencePct,
    cleanExpectancyR,
    impulseDragR,
    netResultR,
    gradeKey,
    guidanceKey,
  };
}
