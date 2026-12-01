import { lazy, type ComponentType } from 'react';
import type { Article } from '../../data/articles';

export interface ArticleWidgets {
  ArticleContent: ComponentType<{ article: Article; staticMode?: boolean }>;
  HistoryFigure: ComponentType<{ slug: string; index: number; staticMode?: boolean }>;
  ArticleMoment: ComponentType<{ kind: Article['sketch']; index: number; staticMode?: boolean }>;
  StudySketch: ComponentType<{ series: NonNullable<Article['visualSeries']>; index: number; staticMode?: boolean }>;
  SketchStory: ComponentType<{ kind: Article['sketch']; staticMode?: boolean }>;
}

let registeredWidgets: ArticleWidgets | undefined;

export function registerArticleWidgets(widgets: ArticleWidgets): void {
  registeredWidgets = widgets;
}

export function getRegisteredArticleWidgets(): ArticleWidgets | undefined {
  return registeredWidgets;
}

export const LazyArticleContent = lazy(() =>
  import('./ArticleContent').then((m) => ({ default: m.ArticleContent })),
);
export const LazyHistoryFigure = lazy(() =>
  import('./HistoryFigure').then((m) => ({ default: m.HistoryFigure })),
);
export const LazyArticleMoment = lazy(() =>
  import('./ArticleMoments').then((m) => ({ default: m.ArticleMoment })),
);
export const LazyStudySketch = lazy(() =>
  import('./StudySketch').then((m) => ({ default: m.StudySketch })),
);
export const LazySketchStory = lazy(() =>
  import('./ArticleSketch').then((m) => ({ default: m.SketchStory })),
);
