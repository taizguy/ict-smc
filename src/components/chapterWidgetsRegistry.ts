import { lazy, type ComponentType } from 'react';

export interface ChapterWidgets {
  ChapterQuiz: ComponentType<any>;
  DeliveryLessonFigure: ComponentType<any>;
  Mentorship2025Replay: ComponentType<any>;
  AlchemyIntent: ComponentType<any>;
  AlchemyRisk: ComponentType<any>;
  AlchemyTakeaways: ComponentType<any>;
  AlchemyAuthor: ComponentType<any>;
  AlchemyLimits: ComponentType<any>;
  AlchemyGlossary: ComponentType<any>;
}

let registeredWidgets: ChapterWidgets | undefined;

export function registerChapterWidgets(widgets: ChapterWidgets): void {
  registeredWidgets = widgets;
}

export function getRegisteredChapterWidgets(): ChapterWidgets | undefined {
  return registeredWidgets;
}

export const LazyChapterQuiz = lazy(() =>
  import('./ChapterQuiz').then((m) => ({ default: m.ChapterQuiz })),
);
export const LazyDeliveryLessonFigure = lazy(() =>
  import('./DeliveryLessonFigure').then((m) => ({ default: m.DeliveryLessonFigure })),
);
export const LazyMentorship2025Replay = lazy(() =>
  import('./Mentorship2025Replay').then((m) => ({ default: m.Mentorship2025Replay })),
);
export const LazyAlchemyIntent = lazy(() =>
  import('./Mentorship2026AlchemyContext').then((m) => ({ default: m.AlchemyIntent })),
);
export const LazyAlchemyRisk = lazy(() =>
  import('./Mentorship2026AlchemyContext').then((m) => ({ default: m.AlchemyRisk })),
);
export const LazyAlchemyTakeaways = lazy(() =>
  import('./Mentorship2026AlchemyContext').then((m) => ({ default: m.AlchemyTakeaways })),
);
export const LazyAlchemyAuthor = lazy(() =>
  import('./Mentorship2026AlchemyContext').then((m) => ({ default: m.AlchemyAuthor })),
);
export const LazyAlchemyLimits = lazy(() =>
  import('./Mentorship2026AlchemyContext').then((m) => ({ default: m.AlchemyLimits })),
);
export const LazyAlchemyGlossary = lazy(() =>
  import('./Mentorship2026AlchemyContext').then((m) => ({ default: m.AlchemyGlossary })),
);
