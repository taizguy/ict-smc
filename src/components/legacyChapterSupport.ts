import type { TextbookChapter } from '../types';
import type { ChapterQuizQuestion } from '../utils/quizRotate';
import type { CurriculumSource } from '../data/curriculumSources';
import { mergedChapterIds } from '../data/curriculumPhase1';

export interface LegacyChapterSupport {
  getChapter: (id: number) => TextbookChapter | undefined;
  getAbsorbedChapters: (chapterId: number) => TextbookChapter[];
  getQuiz: (chapterId: number) => ChapterQuizQuestion[];
  getReview: (chapter: { id: number; slug: string }) => { sources: CurriculumSource[]; interpretation: string };
  getReviewRevision: (id: number) => { iso: string; label: string };
}

let registered: LegacyChapterSupport | undefined;
let inflight: Promise<LegacyChapterSupport> | undefined;

export function registerLegacyChapterSupport(support: LegacyChapterSupport): void {
  registered = support;
}

export function getRegisteredLegacySupport(): LegacyChapterSupport | undefined {
  return registered;
}

export function hasAbsorbedChapters(chapterId: number): boolean {
  return chapterId === 41 || Object.values(mergedChapterIds).includes(chapterId);
}

export async function loadLegacyChapterSupport(): Promise<LegacyChapterSupport> {
  if (registered) return registered;
  if (!inflight) {
    inflight = Promise.all([
      import('../data/chaptersData'),
      import('../data/curriculumQuizzes'),
      import('../data/curriculumReview'),
    ]).then(([chaptersMod, quizzesMod, reviewMod]) => {
      const support: LegacyChapterSupport = {
        getChapter: (id) => chaptersMod.textbookChapters.find(c => c.id === id),
        getAbsorbedChapters: (chapterId) =>
          chaptersMod.originalTextbookChapters.filter(c => mergedChapterIds[c.id] === chapterId),
        getQuiz: (chapterId) => {
          const ch = chaptersMod.textbookChapters.find(c => c.id === chapterId);
          return ch ? quizzesMod.curriculumQuiz(ch) : [];
        },
        getReview: (chapter) => {
          const full = chaptersMod.textbookChapters.find(c => c.id === chapter.id) ?? ({ id: chapter.id, slug: chapter.slug } as TextbookChapter);
          return reviewMod.curriculumReview(full);
        },
        getReviewRevision: (id) => reviewMod.chapterReviewRevision(id),
      };
      registered = support;
      return support;
    }).finally(() => {
      inflight = undefined;
    });
  }
  return inflight;
}
