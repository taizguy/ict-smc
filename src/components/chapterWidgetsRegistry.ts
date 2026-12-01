import { Suspense, createElement, lazy, useEffect, useRef, useState, type ComponentType } from 'react';

export interface ChapterWidgets {
  ChapterQuiz: ComponentType<any>;
  DeliveryLessonFigure: ComponentType<any>;
  DeliveryLessonSupport: ComponentType<any>;
  Mentorship2025Replay: ComponentType<any>;
  AlchemyIntent: ComponentType<any>;
  AlchemyRisk: ComponentType<any>;
  AlchemyTakeaways: ComponentType<any>;
  AlchemyAuthor: ComponentType<any>;
  AlchemyLimits: ComponentType<any>;
  AlchemyGlossary: ComponentType<any>;
  AlchemyVerification?: ComponentType<any>;
  ChapterDiagram: ComponentType<any>;
  TopicLearningGuide: ComponentType<any>;
  PriceMovementVisual: ComponentType<any>;
  Mentorship2026Diagram: ComponentType<any>;
  FvgBlueprint: ComponentType<any>;
  MentorshipsView?: ComponentType<any>;
  storyHeadings?: Record<number, { en: string }[]>;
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
export const LazyDeliveryLessonSupport = lazy(() =>
  import('./DeliveryLessonSupport').then((m) => ({ default: m.DeliveryLessonSupport })),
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
export const LazyAlchemyVerification = lazy(() =>
  import('./Mentorship2026AlchemyContext').then((m) => ({ default: m.AlchemyVerification })),
);
export const LazyChapterDiagram = lazy(() =>
  import('./ChapterDiagram').then((m) => ({ default: m.ChapterDiagram })),
);
export const LazyTopicLearningGuide = lazy(() =>
  import('./TopicLearningGuide').then((m) => ({ default: m.TopicLearningGuide })),
);
export const LazyPriceMovementVisual = lazy(() =>
  import('./PriceMovementVisual').then((m) => ({ default: m.PriceMovementVisual })),
);
export const LazyMentorship2026Diagram = lazy(() =>
  import('./Mentorship2026Diagram').then((m) => ({ default: m.Mentorship2026Diagram })),
);
export const LazyFvgBlueprint = lazy(() =>
  import('./FvgBlueprint').then((m) => ({ default: m.FvgBlueprint })),
);
export const LazyMentorshipsView = lazy(() =>
  import('./MentorshipsView').then((m) => ({ default: m.MentorshipsView })),
);

export function ViewportLazyDiagram(props: {
  chapterId: number;
  thumbnail?: boolean;
  staticOnly?: boolean;
  onPractice?: () => void;
  illustrationSourceId?: number;
}) {
  const sync = getRegisteredChapterWidgets();
  const [visible, setVisible] = useState(
    () => Boolean(props.staticOnly) || Boolean(sync) || typeof IntersectionObserver === 'undefined',
  );
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sync || visible) return;
    const node = hostRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [sync, visible]);

  if (sync) {
    return createElement(sync.ChapterDiagram, props);
  }
  if (visible) {
    return createElement(
      Suspense,
      { fallback: null },
      createElement(LazyChapterDiagram, props),
    );
  }
  return createElement('div', {
    ref: hostRef,
    className: 'chapter-diagram-placeholder',
    style: { minHeight: props.thumbnail ? 140 : 280 },
    'aria-hidden': 'true',
  });
}
