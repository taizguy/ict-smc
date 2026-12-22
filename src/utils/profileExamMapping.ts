import { MASTERY_EXAMS, type MasteryExamMeta } from './workbenchToolRoutes';

export const PART_TO_EXAM_SLUG: Record<string, string> = {
  'market-foundations': 'foundations-mechanics',
  'price-structure': 'foundations-mechanics',
  'liquidity': 'imbalances-fvg-ce',
  'price-delivery': 'imbalances-fvg-ce',
  'time-and-sessions': 'order-blocks-breakers',
  'narrative-and-bias': 'order-blocks-breakers',
  'entry-models': '2026-advanced-mastery',
  'risk-management': '2026-advanced-mastery',
  'process-and-psychology': 'final-certification',
  'markets-and-instruments': 'final-certification',
};

export interface MappedExamInfo {
  exam: MasteryExamMeta;
  route: string;
}

export function getExamForPartSlug(partSlug: string): MappedExamInfo {
  const examSlug = PART_TO_EXAM_SLUG[partSlug] || MASTERY_EXAMS[0].slug;
  const exam = MASTERY_EXAMS.find((e) => e.slug === examSlug) || MASTERY_EXAMS[0];
  return {
    exam,
    route: `/tools/profile/exams/${exam.slug}/`,
  };
}
