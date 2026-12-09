import type { ComponentType } from 'react';
import type { CurriculumSource } from '../data/curriculumSources';
import { rotateQuizQuestion, type ChapterQuizQuestion } from '../utils/quizRotate';

export interface ChapterDatePair {
  published: { iso: string; label: string };
  updated: { iso: string; label: string };
}

export interface ChapterTocSection {
  id: string;
  title: string;
  stableAnchor?: string;
}

export interface LoadedChapterModule {
  Content: ComponentType<{ staticOnly?: boolean }>;
  RelatedLinks?: ComponentType;
  dates: ChapterDatePair;
  tocSections?: ChapterTocSection[];
  quickAnswer?: string;
  review?: { sources: CurriculumSource[]; interpretation: string };
  reviewScope?: string;
  quizzes?: ChapterQuizQuestion[];
}

export const REBUILT_CONTENT_CHAPTER_IDS = new Set([
  1, 2, 3, 4, 5, 7, 9, 10, 11, 13, 14, 15, 16, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 33, 36, 37, 38, 39, 40, 41, 42, 45, 46, 47, 48, 49, 50, 53, 54, 55, 56, 57, 59, 60, 61, 64, 66, 67, 70, 1006, 1007, 1008, 1010, 1011, 1015, 1016, 1017, 1018, 1019, 1021, 1023, 1024, 1025, 1027, 1031, 1034, 1036, 1038, 1039, 1049, 1050, 1052, 1057, 1059, 1063, 1064, 1065, 1066, 1080, 1081, 1082, 1083, 1086, 1087, 1088, 1089, 1094, 1095, 1096,
]);

const registry = new Map<number, LoadedChapterModule>();
const inflight = new Map<number, Promise<LoadedChapterModule | undefined>>();

const mapQuiz = (
  items: Omit<ChapterQuizQuestion, 'id'>[],
  idPrefix: string,
  seedOffset = 1,
): ChapterQuizQuestion[] =>
  items.map((q, i) => rotateQuizQuestion({ ...q, id: `${idPrefix}-${i}` }, seedOffset + i));

export function registerChapterModule(chapterId: number, mod: LoadedChapterModule): void {
  registry.set(chapterId, mod);
}

export function getRegisteredChapterModule(chapterId: number): LoadedChapterModule | undefined {
  return registry.get(chapterId);
}

export function hasRebuiltChapterContent(chapterId: number): boolean {
  return REBUILT_CONTENT_CHAPTER_IDS.has(chapterId);
}

export async function loadChapterModule(chapterId: number): Promise<LoadedChapterModule | undefined> {
  const existing = registry.get(chapterId);
  if (existing) return existing;
  if (!REBUILT_CONTENT_CHAPTER_IDS.has(chapterId)) return undefined;

  const pending = inflight.get(chapterId);
  if (pending) return pending;

  const promise = (async (): Promise<LoadedChapterModule | undefined> => {
    switch (chapterId) {
      case 1064: {
        const [{ SilverLessonContent }, { silverLessonDates, silverLessonDocument, silverLessonSources, silverLessonInterpretation, silverLessonScope, silverLessonQuizzes }] = await Promise.all([
          import('./SilverLessonContent'),
          import('../data/chapters/silverBulletLesson'),
        ]);
        const mod: LoadedChapterModule = {
          Content: SilverLessonContent,
          dates: silverLessonDates,
          tocSections: silverLessonDocument.sections.map((sec, i) => ({
            id: `1064.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: `rr-section-${i}`,
          })),
          quickAnswer: silverLessonDocument.quickAnswer,
          review: { sources: silverLessonSources, interpretation: silverLessonInterpretation },
          reviewScope: silverLessonScope,
          quizzes: mapQuiz(silverLessonQuizzes, 'silver-1064-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 9:
      case 10: {
        const [{ BreakDocumentContent }, { breakDates, breakDocuments, breakTopic, breakSources, breakInterpretation, breakReviewScope, breakQuizzes }] = await Promise.all([
          import('./BreakDocumentContent'),
          import('../data/chapters/breakDocuments'),
        ]);
        const topic = breakTopic(chapterId)!;
        const mod: LoadedChapterModule = {
          Content: ({ staticOnly }) => BreakDocumentContent({ topic, staticOnly }),
          dates: breakDates,
          tocSections: breakDocuments[topic].sections.map((sec, i) => ({
            id: `${chapterId}.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: `rr-section-${i}`,
          })),
          quickAnswer: breakDocuments[topic].quickAnswer,
          review: { sources: breakSources, interpretation: breakInterpretation },
          reviewScope: breakReviewScope,
          quizzes: mapQuiz(breakQuizzes[topic], `${topic}-${chapterId}-v1`),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1010: {
        const [{ StructureDocumentContent }, { structureRoomDates, structureDocument, structureSources, structureInterpretation, structureReviewScope, structureQuizzes }] = await Promise.all([
          import('./StructureDocumentContent'),
          import('../data/chapters/structureDocument'),
        ]);
        const mod: LoadedChapterModule = {
          Content: StructureDocumentContent,
          dates: structureRoomDates,
          quickAnswer: structureDocument.quickAnswer,
          review: { sources: structureSources, interpretation: structureInterpretation },
          reviewScope: structureReviewScope,
          quizzes: mapQuiz(structureQuizzes, 'structure-1010-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 7: {
        const [{ SwingDocumentContent }, { swingDates, swingDocument, swingSources, swingQuizzes }] = await Promise.all([
          import('./SwingDocumentContent'),
          import('../data/chapters/swingDocument'),
        ]);
        const mod: LoadedChapterModule = {
          Content: SwingDocumentContent,
          dates: swingDates,
          quickAnswer: swingDocument.quickAnswer,
          review: {
            sources: swingSources,
            interpretation: 'The three-candle rule and swing hierarchy are stated study conventions. Protected and weak labels describe selected structural roles; they do not reveal resting orders, prove institutional motives or guarantee a hold or break.',
          },
          quizzes: mapQuiz(swingQuizzes, 'swing-7-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 4: {
        const [{ LiquidityDocumentContent, LiquidityRelatedLinks }, { liquidityDates, liquidityDocument, liquiditySources, liquidityQuizzes }] = await Promise.all([
          import('./LiquidityDocumentContent'),
          import('../data/chapters/liquidityDocument'),
        ]);
        const mod: LoadedChapterModule = {
          Content: LiquidityDocumentContent,
          RelatedLinks: LiquidityRelatedLinks,
          dates: liquidityDates,
          quickAnswer: liquidityDocument.quickAnswer,
          review: {
            sources: liquiditySources,
            interpretation: 'All example prices and quantities are invented. The displayed books are teaching snapshots, not live market data.',
          },
          quizzes: mapQuiz(liquidityQuizzes, 'liquidity-4-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 3: {
        const [{ OrderBookContent, OrderBookRelatedLinks }, { orderBookDates, orderBookDocument, orderBookSources, orderBookQuizzes }] = await Promise.all([
          import('./OrderBookContent'),
          import('../data/chapters/orderBookLesson'),
        ]);
        const mod: LoadedChapterModule = {
          Content: OrderBookContent,
          RelatedLinks: OrderBookRelatedLinks,
          dates: orderBookDates,
          quickAnswer: orderBookDocument.quickAnswer,
          review: {
            sources: orderBookSources,
            interpretation: 'All example prices, book snapshots, OBI scores, and auction sizes in this chapter are illustrative synthetic teaching figures, not historical trades or live venue quotes. Cancellation of resting liquidity never establishes unlawful intent by itself.',
          },
          quizzes: mapQuiz(orderBookQuizzes, 'order-book-3-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 33: {
        const [{ MarketMakerContent, MarketMakerRelatedLinks }, { marketMakerDates, marketMakerDocument, marketMakerQuizzes }] = await Promise.all([
          import('./MarketMakerContent'),
          import('../data/chapters/marketMakerLesson'),
        ]);
        const mod: LoadedChapterModule = {
          Content: MarketMakerContent,
          RelatedLinks: MarketMakerRelatedLinks,
          dates: marketMakerDates,
          tocSections: marketMakerDocument.sections.map((sec, i) => ({
            id: `33.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: `rr-section-${i}`,
          })),
          quickAnswer: marketMakerDocument.quickAnswer,
          quizzes: mapQuiz(marketMakerQuizzes, 'market-maker-33-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 36: {
        const [{ Model2022Content, Model2022RelatedLinks }, { model2022Dates, model2022Document, model2022Sources, model2022Quizzes }] = await Promise.all([
          import('./Model2022Content'),
          import('../data/chapters/model2022Lesson'),
        ]);
        const mod: LoadedChapterModule = {
          Content: Model2022Content,
          RelatedLinks: Model2022RelatedLinks,
          dates: model2022Dates,
          tocSections: model2022Document.sections.map((sec, i) => ({
            id: `36.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: `rr-section-${i}`,
          })),
          quickAnswer: model2022Document.quickAnswer,
          review: {
            sources: model2022Sources,
            interpretation: 'All synthetic NQ-style 2022 sequences, Killzone clocks, OTE calculations, and stick-figure illustrations in this chapter are educational diagrams, not live market quotes, historical fills, or guaranteed setups. Completing every condition filters chart study; it never predicts profits.',
          },
          quizzes: mapQuiz(model2022Quizzes, 'model-2022-36-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 55: {
        const [{ SuspensionReaperContent, SuspensionReaperRelatedLinks }, { suspensionReaperDates, suspensionReaperDocument, suspensionReaperSources, suspensionReaperQuizzes }] = await Promise.all([
          import('./SuspensionReaperContent'),
          import('../data/chapters/suspensionReaperLesson'),
        ]);
        const mod: LoadedChapterModule = {
          Content: SuspensionReaperContent,
          RelatedLinks: SuspensionReaperRelatedLinks,
          dates: suspensionReaperDates,
          tocSections: suspensionReaperDocument.sections.map((sec, i) => ({
            id: `55.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: `rr-section-${i}`,
          })),
          quickAnswer: suspensionReaperDocument.quickAnswer,
          review: {
            sources: suspensionReaperSources,
            interpretation: 'All synthetic NQ and EUR/USD Suspension Block candles, Reaper IFVG overlaps, futures contract drift examples, and stick-figure comics in this chapter are illustrative chart-geometry studies, not live quotes or trading promises. Body gaps never guarantee a bounce or disclose participant intent.',
          },
          quizzes: mapQuiz(suspensionReaperQuizzes, 'sr-55-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 56: {
        const [{ RdrbContent, RdrbRelatedLinks }, { rdrbDates, rdrbDocument, rdrbSources, rdrbQuizzes }] = await Promise.all([
          import('./RdrbContent'),
          import('../data/chapters/rdrbLesson'),
        ]);
        const mod: LoadedChapterModule = {
          Content: RdrbContent,
          RelatedLinks: RdrbRelatedLinks,
          dates: rdrbDates,
          tocSections: rdrbDocument.sections.map((sec, i) => ({
            id: `56.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: `rr-section-${i}`,
          })),
          quickAnswer: rdrbDocument.quickAnswer,
          review: {
            sources: rdrbSources,
            interpretation: 'All synthetic NQ and EUR/USD BPR examples, RDRB visit timelines, Enigma 1.25x projections, and stick-figure comics in this chapter are illustrative chart-geometry studies, not live quotes or guaranteed outcomes.',
          },
          quizzes: mapQuiz(rdrbQuizzes, 'rdrb-56-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 59: {
        const [{ PdArrayContent, PdArrayRelatedLinks }, { pdArrayDates, pdArrayDocument, pdArraySources, pdArrayQuizzes }] = await Promise.all([
          import('./PdArrayContent'),
          import('../data/chapters/pdArrayLesson'),
        ]);
        const mod: LoadedChapterModule = {
          Content: PdArrayContent,
          RelatedLinks: PdArrayRelatedLinks,
          dates: pdArrayDates,
          tocSections: pdArrayDocument.sections.map((sec, i) => ({
            id: `59.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: `rr-section-${i}`,
          })),
          quickAnswer: pdArrayDocument.quickAnswer,
          review: {
            sources: pdArraySources,
            interpretation: 'All synthetic Dealing Range quadrants, 9-array ladders, Suspension vs. Wick FVG dissections, and MTF fractal diagrams in this chapter are illustrative chart-geometry studies, not live quotes or trading promises. Anchoring a lookback requires judgment and never predicts future returns.',
          },
          quizzes: mapQuiz(pdArrayQuizzes, 'pd-array-59-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1011: {
        const [{ TrendRangeContent, TrendRangeRelatedLinks }, { trendRangeDates, trendRangeDocument, trendRangeSources, trendRangeQuizzes }] =
          await Promise.all([
            import('./TrendRangeContent'),
            import('../data/chapters/trendRangeLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: TrendRangeContent,
          RelatedLinks: TrendRangeRelatedLinks,
          dates: trendRangeDates,
          tocSections: trendRangeDocument.sections.map((sec, i) => ({
            id: `1011.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: `rr-section-${i}`,
          })),
          quickAnswer: trendRangeDocument.quickAnswer,
          review: {
            sources: trendRangeSources,
            interpretation: 'All synthetic trend/range state machines and NQ/Asia blueprints are educational chart-reference studies, not live quotes or trade recommendations.',
          },
          quizzes: mapQuiz(trendRangeQuizzes, 'tr-1011-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 11: {
        const [{ MssContent, MssRelatedLinks }, { mssDates, mssDocument, mssSources }] =
          await Promise.all([
            import('./MssContent'),
            import('../data/chapters/mssLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: MssContent,
          RelatedLinks: MssRelatedLinks,
          dates: mssDates,
          tocSections: mssDocument.sections.map((sec, i) => ({
            id: `11.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: `rr-section-${i}`,
          })),
          quickAnswer: mssDocument.quickAnswer,
          review: {
            sources: mssSources,
            interpretation: 'All synthetic MSS displacement engines and FVG retest diagrams are educational chart-reference studies, not live quotes or trade recommendations.',
          },
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1015: {
        const [{ BosChochMssContent, BosChochMssRelatedLinks }, { bosChochMssDates, bosChochMssDocument, bosChochMssSources, bosChochMssQuizzes }] =
          await Promise.all([
            import('./BosChochMssContent'),
            import('../data/chapters/bosChochMssLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: BosChochMssContent,
          RelatedLinks: BosChochMssRelatedLinks,
          dates: bosChochMssDates,
          tocSections: bosChochMssDocument.sections.map((sec, i) => ({
            id: `1015.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: `rr-section-${i}`,
          })),
          quickAnswer: bosChochMssDocument.quickAnswer,
          review: {
            sources: bosChochMssSources,
            interpretation: 'All synthetic BOS/CHoCH/MSS comparators and NQ/NY blueprints are educational chart-reference studies, not live quotes or trade recommendations.',
          },
          quizzes: mapQuiz(bosChochMssQuizzes, 'bcm-1015-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1016: {
        const [{ DealingRangeContent, DealingRangeRelatedLinks }, { dealingRangeDates, dealingRangeDocument, dealingRangeSources, dealingRangeQuizzes }] =
          await Promise.all([
            import('./DealingRangeContent'),
            import('../data/chapters/dealingRangeLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: DealingRangeContent,
          RelatedLinks: DealingRangeRelatedLinks,
          dates: dealingRangeDates,
          tocSections: dealingRangeDocument.sections.map((sec, i) => ({
            id: `1016.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: `rr-section-${i}`,
          })),
          quickAnswer: dealingRangeDocument.quickAnswer,
          review: {
            sources: dealingRangeSources,
            interpretation: 'All synthetic dealing-range cubes, quadrant calculators, and NQ/EURUSD blueprints are educational chart-reference studies, not live quotes or trade recommendations.',
          },
          quizzes: mapQuiz(dealingRangeQuizzes, 'dr-1016-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1017: {
        const [{ BslSslContent, BslSslRelatedLinks }, { bslSslDates, bslSslDocument, bslSslSources, bslSslQuizzes }] =
          await Promise.all([
            import('./BslSslContent'),
            import('../data/chapters/bslSslLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: BslSslContent,
          RelatedLinks: BslSslRelatedLinks,
          dates: bslSslDates,
          tocSections: bslSslDocument.sections.map((sec, i) => ({
            id: `1017.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: `rr-section-${i}`,
          })),
          quickAnswer: bslSslDocument.quickAnswer,
          review: {
            sources: bslSslSources,
            interpretation: 'All synthetic BSL/SSL towers, NQ/EURUSD diagrams, and distance calculators are educational chart-reference studies, not live quotes or trade recommendations.',
          },
          quizzes: mapQuiz(bslSslQuizzes, 'bsl-1017-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1018: {
        const [{ EqhEqlContent, EqhEqlRelatedLinks }, { eqhEqlDates, eqhEqlDocument, eqhEqlSources, eqhEqlQuizzes }] =
          await Promise.all([
            import('./EqhEqlContent'),
            import('../data/chapters/eqhEqlLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: EqhEqlContent,
          RelatedLinks: EqhEqlRelatedLinks,
          dates: eqhEqlDates,
          tocSections: eqhEqlDocument.sections.map((sec, i) => ({
            id: `1018.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: `rr-section-${i}`,
          })),
          quickAnswer: eqhEqlDocument.quickAnswer,
          review: {
            sources: eqhEqlSources,
            interpretation: 'All synthetic EQH/EQL tolerance bands, cluster scores, and NQ/XAUUSD diagrams are educational chart-reference studies, not live quotes or trade recommendations.',
          },
          quizzes: mapQuiz(eqhEqlQuizzes, 'eq-1018-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1019: {
        const [{ SweepHuntContent, SweepHuntRelatedLinks }, { sweepHuntDates, sweepHuntDocument, sweepHuntSources, sweepHuntQuizzes }] =
          await Promise.all([
            import('./SweepHuntContent'),
            import('../data/chapters/sweepHuntLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: SweepHuntContent,
          RelatedLinks: SweepHuntRelatedLinks,
          dates: sweepHuntDates,
          tocSections: sweepHuntDocument.sections.map((sec, i) => ({
            id: `1019.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: `rr-section-${i}`,
          })),
          quickAnswer: sweepHuntDocument.quickAnswer,
          review: {
            sources: sweepHuntSources,
            interpretation: 'All synthetic sweep-vs-stop-hunt engines, slippage calculators, and ES/CPI diagrams are educational chart-reference studies, not live quotes or trade recommendations.',
          },
          quizzes: mapQuiz(sweepHuntQuizzes, 'sh-1019-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 18: {
        const [{ LiquidityRunContent, LiquidityRunRelatedLinks }, { liquidityRunDates, liquidityRunDocument, liquidityRunSources, liquidityRunQuizzes }] =
          await Promise.all([
            import('./LiquidityRunContent'),
            import('../data/chapters/liquidityRunLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: LiquidityRunContent,
          RelatedLinks: LiquidityRunRelatedLinks,
          dates: liquidityRunDates,
          tocSections: liquidityRunDocument.sections.map((sec, i) => ({
            id: `18.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: `rr-section-${i}`,
          })),
          quickAnswer: liquidityRunDocument.quickAnswer,
          review: {
            sources: liquidityRunSources,
            interpretation: 'All synthetic NQ and EUR/USD liquidity engineering maps, LRLR/HRLR corridor scores, and stick-figure stories are educational chart-reference studies, not live quotes or trade recommendations.',
          },
          quizzes: mapQuiz(liquidityRunQuizzes, 'lr-18-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 60: {
        const [{ TurtleSoupContent, TurtleSoupRelatedLinks }, { turtleSoupDates, turtleSoupDocument, turtleSoupSources, turtleSoupQuizzes }] =
          await Promise.all([
            import('./TurtleSoupContent'),
            import('../data/chapters/turtleSoupLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: TurtleSoupContent,
          RelatedLinks: TurtleSoupRelatedLinks,
          dates: turtleSoupDates,
          tocSections: turtleSoupDocument.sections.map((sec, i) => ({
            id: `60.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: `rr-section-${i}`,
          })),
          quickAnswer: turtleSoupDocument.quickAnswer,
          review: {
            sources: turtleSoupSources,
            interpretation: 'All synthetic 110–112 Rejection Block examples, NQ/EURUSD Turtle Soup presets, and stick-figure stories are educational chart-geometry studies, not live quotes or trade recommendations.',
          },
          quizzes: mapQuiz(turtleSoupQuizzes, 'ts-60-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1023: {
        const [{ DolContent, DolRelatedLinks }, { drawOnLiquidityDates, drawOnLiquidityDocument, drawOnLiquiditySources, drawOnLiquidityQuizzes }] =
          await Promise.all([
            import('./DolContent'),
            import('../data/chapters/drawOnLiquidityLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: DolContent,
          RelatedLinks: DolRelatedLinks,
          dates: drawOnLiquidityDates,
          tocSections: drawOnLiquidityDocument.sections.map((sec, i) => ({
            id: `1023.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: `rr-section-${i}`,
          })),
          quickAnswer: drawOnLiquidityDocument.quickAnswer,
          review: {
            sources: drawOnLiquiditySources,
            interpretation: 'All synthetic EUR/USD and NQ Draw on Liquidity maps, priority scores, and stick-figure stories are educational chart-reference illustrations, not live quotes or trade recommendations.',
          },
          quizzes: mapQuiz(drawOnLiquidityQuizzes, 'dol-1023-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1024: {
        const [{ HtfLiquidityContent, HtfLiquidityRelatedLinks }, { htfLiquidityDates, htfLiquidityDocument, htfLiquiditySources, htfLiquidityQuizzes }] =
          await Promise.all([
            import('./HtfLiquidityContent'),
            import('../data/chapters/htfLiquidityLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: HtfLiquidityContent,
          RelatedLinks: HtfLiquidityRelatedLinks,
          dates: htfLiquidityDates,
          tocSections: htfLiquidityDocument.sections.map((sec, i) => ({
            id: `1024.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: `rr-section-${i}`,
          })),
          quickAnswer: htfLiquidityDocument.quickAnswer,
          review: {
            sources: htfLiquiditySources,
            interpretation: 'All synthetic NQ, EUR/USD, and XAU/USD HTF liquidity maps, dealing-range calculations, and stick-figure stories are educational chart-reference illustrations, not live quotes or trade recommendations.',
          },
          quizzes: mapQuiz(htfLiquidityQuizzes, 'htf-liquidity-1024-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1034: {
        const [{ OteContent, OteRelatedLinks }, { oteDates, oteDocument, oteSources, oteQuizzes }] = await Promise.all([
          import('./OteContent'),
          import('../data/chapters/oteLesson'),
        ]);
        const mod: LoadedChapterModule = {
          Content: OteContent,
          RelatedLinks: OteRelatedLinks,
          dates: oteDates,
          tocSections: oteDocument.sections.map((sec, i) => ({
            id: `1034.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: `rr-section-${i}`,
          })),
          quickAnswer: oteDocument.quickAnswer,
          review: {
            sources: oteSources,
            interpretation: 'All synthetic NQ and EUR/USD OTE examples, Fibonacci grids, and stick-figure stories are educational range-arithmetic illustrations, not live quotes or trade recommendations.',
          },
          quizzes: mapQuiz(oteQuizzes, 'ote-1034-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1031: {
        const [{ MitigationDocumentContent, MitigationRelatedLinks }, { mitigationDates, mitigationDocument, mitigationSources, mitigationQuizzes }] = await Promise.all([
          import('./MitigationDocumentContent'),
          import('../data/chapters/mitigationDocument'),
        ]);
        const mod: LoadedChapterModule = {
          Content: MitigationDocumentContent,
          RelatedLinks: MitigationRelatedLinks,
          dates: mitigationDates,
          quickAnswer: mitigationDocument.quickAnswer,
          review: {
            sources: mitigationSources,
            interpretation: mitigationDocument.sections[4].blocks[0].text!,
          },
          quizzes: mapQuiz(mitigationQuizzes, 'mitigation-1031-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1: {
        const [{ PriceMovementContent }, { priceMovementDates, priceMovementLesson, priceMovementSources, priceMovementQuizzes }] = await Promise.all([
          import('./PriceMovementContent'),
          import('../data/chapters/priceMovementLesson'),
        ]);
        const mod: LoadedChapterModule = {
          Content: PriceMovementContent,
          dates: priceMovementDates,
          quickAnswer: priceMovementLesson.quickAnswer[0],
          review: {
            sources: priceMovementSources,
            interpretation: 'A chart records price behaviour, not every participant’s orders or motives. The three lenses and five-question analyser are teaching aids, not causal tests or performance models. Separate observed evidence, plausible explanations and unknowns.',
          },
          quizzes: mapQuiz(priceMovementQuizzes, 'price-movement-1-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 13: {
        const [{ FvgDocumentContent }, { fvgDocumentDates, fvgDocument }, deliveryQuizzesMod, { curriculumSources }, { reviewed2022Sources: r }] = await Promise.all([
          import('./FvgDocumentContent'),
          import('../data/chapters/fvgDocument'),
          import('../data/chapters/deliveryQuizzes.json'),
          import('../data/curriculumSources'),
          import('../data/ict2022Sources'),
        ]);
        const raw = (deliveryQuizzesMod.default as Record<string, Omit<ChapterQuizQuestion, 'id'>[]>)['13'] ?? [];
        const mod: LoadedChapterModule = {
          Content: FvgDocumentContent,
          dates: fvgDocumentDates,
          quickAnswer: fvgDocument.quickAnswer,
          review: {
            sources: [curriculumSources.gaps, r[4], r[24], curriculumSources.stops],
            interpretation: 'Wick boundaries and CE can be calculated. Range anchors, displacement filters, observation windows and the definition of a successful reaction require stated choices. Geometry alone does not establish a trading edge.',
          },
          quizzes: mapQuiz(raw, 'delivery-13-edition-1', 13),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 15: {
        const [{ OrderBlockLessonContent, OrderBlockRelatedLinks }, { orderBlockDates, orderBlockDocument, orderBlockSources, orderBlockQuizzes }, { curriculumSources }, { reviewed2022Sources: r }] =
          await Promise.all([
            import('./OrderBlockLessonContent'),
            import('../data/chapters/orderBlockLesson'),
            import('../data/curriculumSources'),
            import('../data/ict2022Sources'),
          ]);
        const mod: LoadedChapterModule = {
          Content: OrderBlockLessonContent,
          RelatedLinks: OrderBlockRelatedLinks,
          dates: orderBlockDates,
          tocSections: orderBlockDocument.sections.map((sec, i) => ({
            id: `15.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.faqs?.length ? 'order-block-faq' : `rr-section-${i}`,
          })),
          quickAnswer: orderBlockDocument.quickAnswer,
          review: {
            sources: [curriculumSources.orderBlocks2022, r[18], curriculumSources.stops, ...orderBlockSources],
            interpretation: 'Selecting one candle or a consecutive run changes the reference. Opening, body, and full-wick boundaries must be labelled before calculating mean threshold. OHLC never identifies actual institutional inventory or guarantees a hold.',
          },
          quizzes: mapQuiz(orderBlockQuizzes, 'order-block-15-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 16: {
        const [{ BreakerBlockContent, BreakerBlockRelatedLinks }, { breakerBlockDates, breakerBlockDocument, breakerBlockSources, breakerBlockQuizzes }, { curriculumSources }] =
          await Promise.all([
            import('./BreakerBlockContent'),
            import('../data/chapters/breakerBlockLesson'),
            import('../data/curriculumSources'),
          ]);
        const mod: LoadedChapterModule = {
          Content: BreakerBlockContent,
          RelatedLinks: BreakerBlockRelatedLinks,
          dates: breakerBlockDates,
          tocSections: breakerBlockDocument.sections.map((sec, i) => ({
            id: `16.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.faqs?.length ? 'breaker-block-faq' : `rr-section-${i}`,
          })),
          quickAnswer: breakerBlockDocument.quickAnswer,
          review: {
            sources: [curriculumSources.breaker2022, curriculumSources.blocks, curriculumSources.gaps, curriculumSources.stops, ...breakerBlockSources],
            interpretation: 'All synthetic EUR/USD and NQ Breaker Block sequences, Unicorn overlaps, 3D candlestick scenes, and stick-figure illustrations are educational chart-geometry models, not live market quotes or guaranteed reversals.',
          },
          quizzes: mapQuiz(breakerBlockQuizzes, 'breaker-16-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 45: {
        const [{ BreadButterLessonContent, BreadButterRelatedLinks }, { breadButterDates, breadButterDocument, breadButterSources, breadButterQuizzes }, { curriculumSources }] =
          await Promise.all([
            import('./BreadButterLessonContent'),
            import('../data/chapters/breadButterLesson'),
            import('../data/curriculumSources'),
          ]);
        const mod: LoadedChapterModule = {
          Content: BreadButterLessonContent,
          RelatedLinks: BreadButterRelatedLinks,
          dates: breadButterDates,
          tocSections: breadButterDocument.sections.map((sec, i) => ({
            id: `45.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.faqs?.length ? 'bread-butter-faq' : `rr-section-${i}`,
          })),
          quickAnswer: breadButterDocument.quickAnswer,
          review: {
            sources: [curriculumSources.twentyPipsCore, curriculumSources.routineCore, curriculumSources.reversalsCore, ...breadButterSources],
            interpretation: 'All synthetic EUR/USD, GBP/USD, and MNQ consolidation boxes, 20-pip arithmetic tables, 3D range-sweep models, and stick-figure stories are educational chart-geometry studies, not live quotes or daily profit schedules.',
          },
          quizzes: mapQuiz(breadButterQuizzes, 'bread-butter-45-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 53: {
        const [{ VenomLessonContent, VenomRelatedLinks }, { venomModelDates, venomModelDocument, venomModelSources, venomModelQuizzes }, { curriculumSources }] =
          await Promise.all([
            import('./VenomLessonContent'),
            import('../data/chapters/venomModelLesson'),
            import('../data/curriculumSources'),
          ]);
        const mod: LoadedChapterModule = {
          Content: VenomLessonContent,
          RelatedLinks: VenomRelatedLinks,
          dates: venomModelDates,
          tocSections: venomModelDocument.sections.map((sec, i) => ({
            id: `53.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.faqs?.length ? 'venom-model-faq' : `rr-section-${i}`,
          })),
          quickAnswer: venomModelDocument.quickAnswer,
          review: {
            sources: [curriculumSources.venom2025, curriculumSources.clock, curriculumSources.stops, ...venomModelSources],
            interpretation: 'All synthetic NQ and ES 08:00–09:30 NY opening-range boxes, sweep-and-fang diagrams, 3D candlestick scenes, and stick-figure stories are educational chart-geometry models, not live quotes or guaranteed setups.',
          },
          quizzes: mapQuiz(venomModelQuizzes, 'venom-53-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 2: {
        const [{ OrderMatchingContent, OrderMatchingRelatedLinks }, { orderMatchingDates, orderMatchingDocument, orderMatchingSources }] =
          await Promise.all([
            import('./OrderMatchingContent'),
            import('../data/chapters/orderMatchingLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: OrderMatchingContent,
          RelatedLinks: OrderMatchingRelatedLinks,
          dates: orderMatchingDates,
          tocSections: orderMatchingDocument.sections.map((sec, i) => ({
            id: `2.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.number === 9 ? 'order-matching-faq' : `rr-section-${i}`,
          })),
          quickAnswer: orderMatchingDocument.quickAnswer,
          review: {
            sources: orderMatchingSources,
            interpretation: 'All example prices and quantities are invented. The displayed books are teaching snapshots, not live market data.',
          },
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 5: {
        const [{ DisplacementContent, DisplacementRelatedLinks }, { displacementDates, displacementDocument, displacementSources }] =
          await Promise.all([
            import('./DisplacementContent'),
            import('../data/chapters/displacementLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: DisplacementContent,
          RelatedLinks: DisplacementRelatedLinks,
          dates: displacementDates,
          tocSections: displacementDocument.sections.map((sec, i) => ({
            id: `5.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.number === 8 ? 'displacement-faq' : `rr-section-${i}`,
          })),
          quickAnswer: displacementDocument.quickAnswer,
          review: {
            sources: displacementSources,
            interpretation: 'All example prices and quantities are invented. The displayed books are teaching snapshots, not live market data.',
          },
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1006: {
        const [{ CandlestickBasicsContent, CandlestickBasicsRelatedLinks }, { candlestickBasicsDates, candlestickBasicsDocument, candlestickBasicsSources }, { inlineLessonQuizzes }] =
          await Promise.all([
            import('./CandlestickBasicsContent'),
            import('../data/chapters/candlestickBasicsLesson'),
            import('../data/chapters/inlineLessonQuizzes'),
          ]);
        const mod: LoadedChapterModule = {
          Content: CandlestickBasicsContent,
          RelatedLinks: CandlestickBasicsRelatedLinks,
          dates: candlestickBasicsDates,
          tocSections: candlestickBasicsDocument.sections.map((sec, i) => ({
            id: `1006.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.number === 8 ? 'candlestick-basics-faq' : `rr-section-${i}`,
          })),
          quickAnswer: candlestickBasicsDocument.quickAnswer,
          review: {
            sources: candlestickBasicsSources,
            interpretation: 'All example prices and quantities are invented. The displayed books are teaching snapshots, not live market data.',
          },
          quizzes: inlineLessonQuizzes[1006],
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1007: {
        const [{ FeedDifferencesContent, FeedDifferencesRelatedLinks }, { feedDifferencesDates, feedDifferencesDocument, feedDifferencesSources }, { inlineLessonQuizzes }] =
          await Promise.all([
            import('./FeedDifferencesContent'),
            import('../data/chapters/feedDifferencesLesson'),
            import('../data/chapters/inlineLessonQuizzes'),
          ]);
        const mod: LoadedChapterModule = {
          Content: FeedDifferencesContent,
          RelatedLinks: FeedDifferencesRelatedLinks,
          dates: feedDifferencesDates,
          tocSections: feedDifferencesDocument.sections.map((sec, i) => ({
            id: `1007.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.number === 8 ? 'feed-differences-faq' : `rr-section-${i}`,
          })),
          quickAnswer: feedDifferencesDocument.quickAnswer,
          review: {
            sources: feedDifferencesSources,
            interpretation: 'All example prices and quantities are invented. The displayed books are teaching snapshots, not live market data.',
          },
          quizzes: inlineLessonQuizzes[1007],
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1008: {
        const [{ ChartSetupContent, ChartSetupRelatedLinks }, { chartSetupDates, chartSetupDocument, chartSetupSources }, { inlineLessonQuizzes }] =
          await Promise.all([
            import('./ChartSetupContent'),
            import('../data/chapters/chartSetupLesson'),
            import('../data/chapters/inlineLessonQuizzes'),
          ]);
        const mod: LoadedChapterModule = {
          Content: ChartSetupContent,
          RelatedLinks: ChartSetupRelatedLinks,
          dates: chartSetupDates,
          tocSections: chartSetupDocument.sections.map((sec, i) => ({
            id: `1008.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.number === 8 ? 'chart-setup-faq' : `rr-section-${i}`,
          })),
          quickAnswer: chartSetupDocument.quickAnswer,
          review: {
            sources: chartSetupSources,
            interpretation: 'All example prices and quantities are invented. The displayed books are teaching snapshots, not live market data.',
          },
          quizzes: inlineLessonQuizzes[1008],
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 57: {
        const [{ SickSisterLessonContent, SickSisterRelatedLinks }, { sickSisterDates, sickSisterDocument, sickSisterSources, sickSisterInterpretation, sickSisterQuizzes }] =
          await Promise.all([
            import('./SickSisterLessonContent'),
            import('../data/chapters/sickSisterLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: SickSisterLessonContent,
          RelatedLinks: SickSisterRelatedLinks,
          dates: sickSisterDates,
          tocSections: sickSisterDocument.sections.map((sec) => ({
            id: `57.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.anchor,
          })),
          quickAnswer: sickSisterDocument.quickAnswer,
          review: {
            sources: sickSisterSources,
            interpretation: sickSisterInterpretation,
          },
          quizzes: mapQuiz(sickSisterQuizzes, 'sick-sister-57-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1025: {
        const [{ ImbalanceRebalancingContent, ImbalanceRebalancingRelatedLinks }, { imbalanceRebalancingDates, imbalanceRebalancingDocument, imbalanceRebalancingSources }, { inlineLessonQuizzes }] =
          await Promise.all([
            import('./ImbalanceRebalancingContent'),
            import('../data/chapters/imbalanceRebalancingLesson'),
            import('../data/chapters/inlineLessonQuizzes'),
          ]);
        const mod: LoadedChapterModule = {
          Content: ImbalanceRebalancingContent,
          RelatedLinks: ImbalanceRebalancingRelatedLinks,
          dates: imbalanceRebalancingDates,
          tocSections: imbalanceRebalancingDocument.sections.map((sec, i) => ({
            id: `1025.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.number === 9 ? 'imbalance-rebalancing-faq' : `rr-section-${i}`,
          })),
          quickAnswer: imbalanceRebalancingDocument.quickAnswer,
          review: {
            sources: imbalanceRebalancingSources,
            interpretation: 'All synthetic EUR/USD and NQ imbalance intervals, 50% CE midpoints, and BPR overlaps are educational chart-geometry models, not live quotes or guaranteed fill schedules.',
          },
          quizzes: inlineLessonQuizzes[1025],
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1027: {
        const [{ VolumeImbalanceContent, VolumeImbalanceRelatedLinks }, { volumeImbalanceDates, volumeImbalanceDocument, volumeImbalanceSources }, { inlineLessonQuizzes }] =
          await Promise.all([
            import('./VolumeImbalanceContent'),
            import('../data/chapters/volumeImbalanceLesson'),
            import('../data/chapters/inlineLessonQuizzes'),
          ]);
        const mod: LoadedChapterModule = {
          Content: VolumeImbalanceContent,
          RelatedLinks: VolumeImbalanceRelatedLinks,
          dates: volumeImbalanceDates,
          tocSections: volumeImbalanceDocument.sections.map((sec, i) => ({
            id: `1027.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.number === 9 ? 'volume-imbalance-faq' : `rr-section-${i}`,
          })),
          quickAnswer: volumeImbalanceDocument.quickAnswer,
          review: {
            sources: volumeImbalanceSources,
            interpretation: 'All synthetic NQ, ES, and Spot FX body-gap, NWOG/NDOG, and Suspension Block examples are educational OHLC studies, not exchange depth feeds or predictive guarantees.',
          },
          quizzes: inlineLessonQuizzes[1027],
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 14: {
        const [{ InverseFvgContent, InverseFvgRelatedLinks }, { inverseFvgDates, inverseFvgDocument, inverseFvgSources }, deliveryQuizzesMod, { curriculumSources }] =
          await Promise.all([
            import('./InverseFvgContent'),
            import('../data/chapters/inverseFvgLesson'),
            import('../data/chapters/deliveryQuizzes.json'),
            import('../data/curriculumSources'),
          ]);
        const raw = (deliveryQuizzesMod.default as Record<string, Omit<ChapterQuizQuestion, 'id'>[]>)['14'] ?? [];
        const mod: LoadedChapterModule = {
          Content: InverseFvgContent,
          RelatedLinks: InverseFvgRelatedLinks,
          dates: inverseFvgDates,
          tocSections: inverseFvgDocument.sections.map((sec, i) => ({
            id: `14.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.number === 9 ? 'ifvg-faq' : `rr-section-${i}`,
          })),
          quickAnswer: inverseFvgDocument.quickAnswer,
          review: {
            sources: [curriculumSources.gaps, curriculumSources.stops, ...inverseFvgSources],
            interpretation: 'This lesson uses explicit closing conditions for role reversal. A wick-only test and a whole-body test are different conventions. Retest timing, expiry and trade execution remain separate from that classification.',
          },
          quizzes: mapQuiz(raw, 'delivery-14-edition-1', 14),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1036: {
        const [{ PdArraysComparedContent, PdArraysComparedRelatedLinks }, { pdArraysComparedDates, pdArraysComparedDocument, pdArraysComparedSources, pdArraysComparedQuizzes }] =
          await Promise.all([
            import('./PdArraysComparedContent'),
            import('../data/chapters/pdArraysComparedLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: PdArraysComparedContent,
          RelatedLinks: PdArraysComparedRelatedLinks,
          dates: pdArraysComparedDates,
          tocSections: pdArraysComparedDocument.sections.map((sec, i) => ({
            id: `1036.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.number === 9 ? 'pd-arrays-compared-faq' : `rr-section-${i}`,
          })),
          quickAnswer: pdArraysComparedDocument.quickAnswer,
          review: {
            sources: pdArraysComparedSources,
            interpretation: 'All synthetic Dealing Range, FVG, Order Block, Breaker, IFVG, and Unicorn overlap examples are educational comparison studies, never predictive signals or proof of institutional inventory.',
          },
          quizzes: mapQuiz(pdArraysComparedQuizzes, 'pac-1036-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 19: {
        const [{ TradingSessionsContent, TradingSessionsRelatedLinks }, { tradingSessionsDates, tradingSessionsDocument, tradingSessionsSources }, { curriculumSources }, { reviewed2022Sources: r }] =
          await Promise.all([
            import('./TradingSessionsContent'),
            import('../data/chapters/tradingSessionsLesson'),
            import('../data/curriculumSources'),
            import('../data/ict2022Sources'),
          ]);
        const mod: LoadedChapterModule = {
          Content: TradingSessionsContent,
          RelatedLinks: TradingSessionsRelatedLinks,
          dates: tradingSessionsDates,
          tocSections: tradingSessionsDocument.sections.map((sec, i) => ({
            id: `19.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.number === 9 ? 'trading-sessions-faq' : `rr-section-${i}`,
          })),
          quickAnswer: tradingSessionsDocument.quickAnswer,
          review: {
            sources: [r[17], r[20], curriculumSources.hours, curriculumSources.clock, ...tradingSessionsSources].filter(
              (s, i, a) => a.findIndex((x) => x.url === s.url) === i,
            ),
            interpretation: 'Session windows and opens are reference conventions. Use America/New_York for New York clock times so daylight saving is handled by date. All worked clocks, DST conversions, and 3D depth examples in this chapter are educational illustrations rather than trading signals.',
          },
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1038: {
        const [{ KillZonesContent, KillZonesRelatedLinks }, { killZonesDates, killZonesDocument, killZonesSources, killZonesQuizzes }] =
          await Promise.all([
            import('./KillZonesContent'),
            import('../data/chapters/killZonesLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: KillZonesContent,
          RelatedLinks: KillZonesRelatedLinks,
          dates: killZonesDates,
          tocSections: killZonesDocument.sections.map((sec, i) => ({
            id: `1038.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.number === 9 ? 'kill-zones-faq' : `rr-section-${i}`,
          })),
          quickAnswer: killZonesDocument.quickAnswer,
          review: {
            sources: killZonesSources,
            interpretation: 'All synthetic EUR/USD, GBP/USD, NQ, ES, and Silver Bullet session timing models in this chapter are educational time-window references, never live quotes or assured directional setups.',
          },
          quizzes: mapQuiz(killZonesQuizzes, 'kz-1038-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1039: {
        const [{ AsianLondonContent, AsianLondonRelatedLinks }, { asianLondonDates, asianLondonDocument, asianLondonSources, asianLondonQuizzes }] =
          await Promise.all([
            import('./AsianLondonContent'),
            import('../data/chapters/asianLondonLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: AsianLondonContent,
          RelatedLinks: AsianLondonRelatedLinks,
          dates: asianLondonDates,
          tocSections: asianLondonDocument.sections.map((sec, i) => ({
            id: `1039.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.number === 9 ? 'asian-london-faq' : `rr-section-${i}`,
          })),
          quickAnswer: asianLondonDocument.quickAnswer,
          review: {
            sources: asianLondonSources,
            interpretation: 'All synthetic Asian Range, CBDR, Flout, linear box-multiple projections, and Judas Swing sequences in this chapter are educational OHLC studies rather than live exchange quotes or statistical variance proofs.',
          },
          quizzes: mapQuiz(asianLondonQuizzes, 'al-1039-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 61: {
        const [{ NyLunchAfternoonContent, NyLunchAfternoonRelatedLinks }, { nyLunchAfternoonDates, nyLunchAfternoonDocument, nyLunchAfternoonSources }, m25SourcesMod, m26SourcesMod] =
          await Promise.all([
            import('./NyLunchAfternoonContent'),
            import('../data/chapters/nyLunchAfternoonLesson'),
            import('../data/chapters/mentorship2025Sources.json'),
            import('../data/chapters/mentorship2026Sources.json'),
          ]);
        const s25 = (m25SourcesMod.default as Record<string, CurriculumSource[]>)['61'] ?? [];
        const s26 = (m26SourcesMod.default as Record<string, CurriculumSource[]>)['51'] ?? [];
        const mod: LoadedChapterModule = {
          Content: NyLunchAfternoonContent,
          RelatedLinks: NyLunchAfternoonRelatedLinks,
          dates: nyLunchAfternoonDates,
          tocSections: nyLunchAfternoonDocument.sections.map((sec, i) => ({
            id: `61.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.anchorId ?? (sec.number === 14 ? 'ny-lunch-afternoon-faq' : `rr-section-${i}`),
          })),
          quickAnswer: nyLunchAfternoonDocument.quickAnswer,
          review: {
            sources: [...s25, ...s26, ...nyLunchAfternoonSources].filter(
              (s, i, a) => a.findIndex((x) => x.url === s.url) === i,
            ),
            interpretation: 'These lessons distinguish measured post-10:00 swings, 12:00–13:30 lunch windows, 15:50 ET MOC rules, and synthetic 100–124 continuation scenarios from live execution or assured reversals. Always predefine intraday expiry rules.',
          },
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 22: {
        const [{ TopDownAnalysisContent, TopDownAnalysisRelatedLinks }, { topDownAnalysisDates, topDownAnalysisDocument, topDownAnalysisSources, topDownAnalysisQuizzes }, { reviewed2022Sources: r }] =
          await Promise.all([
            import('./TopDownAnalysisContent'),
            import('../data/chapters/topDownAnalysisLesson'),
            import('../data/ict2022Sources'),
          ]);
        const mod: LoadedChapterModule = {
          Content: TopDownAnalysisContent,
          RelatedLinks: TopDownAnalysisRelatedLinks,
          dates: topDownAnalysisDates,
          tocSections: topDownAnalysisDocument.sections.map((sec, i) => ({
            id: `22.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.number === 8 ? 'top-down-analysis-faq' : `rr-section-${i}`,
          })),
          quickAnswer: topDownAnalysisDocument.quickAnswer,
          review: {
            sources: [r[5], r[22], r[26], r[41], ...topDownAnalysisSources].filter(
              (s, i, a) => a.findIndex((x) => x.url === s.url) === i,
            ),
            interpretation: 'All synthetic NQ dealing ranges, ERL/IRL diagrams, 3D multi-timeframe stacks, and cost-adjusted R:R examples are educational studies, not live quotes or trading promises. Always keep entry variants and execution costs separated.',
          },
          quizzes: mapQuiz(topDownAnalysisQuizzes, 'tda-22-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1052: {
        const [{ DailyBiasContent, DailyBiasRelatedLinks }, { dailyBiasDates, dailyBiasDocument, dailyBiasSources, dailyBiasQuizzes }] =
          await Promise.all([
            import('./DailyBiasContent'),
            import('../data/chapters/dailyBiasLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: DailyBiasContent,
          RelatedLinks: DailyBiasRelatedLinks,
          dates: dailyBiasDates,
          tocSections: dailyBiasDocument.sections.map((sec, i) => ({
            id: `1052.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.number === 7 ? 'daily-bias-faq' : `rr-section-${i}`,
          })),
          quickAnswer: dailyBiasDocument.quickAnswer,
          review: {
            sources: dailyBiasSources,
            interpretation: 'All synthetic EUR/USD Judas sweep levels, PDH/PDL diagrams, 3D daily candle paths, and conditional bias scores in this chapter are educational chart-planning tools, not live quotes or trade recommendations.',
          },
          quizzes: mapQuiz(dailyBiasQuizzes, 'db-1052-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 39: {
        const [{ TimeframeSelectionContent, TimeframeSelectionRelatedLinks }, { timeframeSelectionDates, timeframeSelectionDocument, timeframeSelectionSources, timeframeSelectionQuizzes }] =
          await Promise.all([
            import('./TimeframeSelectionContent'),
            import('../data/chapters/timeframeSelectionLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: TimeframeSelectionContent,
          RelatedLinks: TimeframeSelectionRelatedLinks,
          dates: timeframeSelectionDates,
          tocSections: timeframeSelectionDocument.sections.map((sec, i) => ({
            id: `39.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.number === 7 ? 'timeframe-selection-faq' : `rr-section-${i}`,
          })),
          quickAnswer: timeframeSelectionDocument.quickAnswer,
          review: {
            sources: timeframeSelectionSources,
            interpretation: 'All synthetic ES ceiling traps, displacement ratios, trendline breach diagrams, and 3D timeframe lenses in this chapter are educational studies separating candle geometry from unverified institutional intent.',
          },
          quizzes: mapQuiz(timeframeSelectionQuizzes, 'tfs-39-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 41: {
        const [{ IpdaLookbacksContent, IpdaLookbacksRelatedLinks }, { ipdaLookbacksDates, ipdaLookbacksDocument, ipdaLookbacksSources, ipdaLookbacksQuizzes }] =
          await Promise.all([
            import('./IpdaLookbacksContent'),
            import('../data/chapters/ipdaLookbacksLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: IpdaLookbacksContent,
          RelatedLinks: IpdaLookbacksRelatedLinks,
          dates: ipdaLookbacksDates,
          tocSections: ipdaLookbacksDocument.sections.map((sec, i) => ({
            id: `41.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.number === 8 ? 'ipda-lookbacks-faq' : `rr-section-${i}`,
          })),
          quickAnswer: ipdaLookbacksDocument.quickAnswer,
          review: {
            sources: ipdaLookbacksSources,
            interpretation: 'All synthetic EUR/USD 20/40/60-day lookbacks, quarterly shift branches, 3D range horizons, and sleeve-risk tables are educational tools. OHLC charts never reveal pending order books, and stop orders never guarantee planned fills.',
          },
          quizzes: mapQuiz(ipdaLookbacksQuizzes, 'ipda-41-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 66: {
        const [{ ChainOfCustodyContent, ChainOfCustodyRelatedLinks }, { chainOfCustodyDates, chainOfCustodyDocument, chainOfCustodySources, chainOfCustodyQuizzes }, m26SourcesMod] =
          await Promise.all([
            import('./ChainOfCustodyContent'),
            import('../data/chapters/chainOfCustodyLesson'),
            import('../data/chapters/mentorship2026Sources.json'),
          ]);
        const s26 = (m26SourcesMod.default as Record<string, CurriculumSource[]>)['66'] ?? [];
        const mod: LoadedChapterModule = {
          Content: ChainOfCustodyContent,
          RelatedLinks: ChainOfCustodyRelatedLinks,
          dates: chainOfCustodyDates,
          tocSections: chainOfCustodyDocument.sections.map((sec, i) => ({
            id: `66.toc.${sec.number}`,
            title: sec.title,
            stableAnchor: sec.number === 9 ? 'chain-of-custody-faq' : `rr-section-${i}`,
          })),
          quickAnswer: chainOfCustodyDocument.quickAnswer,
          review: {
            sources: [...s26, ...chainOfCustodySources].filter(
              (s, i, a) => a.findIndex((x) => x.url === s.url) === i,
            ),
            interpretation: 'All synthetic 112–120 wick midpoint examples, 1m close checks, 3D handoff slabs, and three-line study notes are educational chart-traceability tools, not live quotes or trading promises.',
          },
          quizzes: mapQuiz(chainOfCustodyQuizzes, 'coc-66-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 26: {
        const [{ SmtDivergenceContent, SmtDivergenceRelatedLinks }, { smtDivergenceDates, smtDivergenceDocument, smtDivergenceSources, smtDivergenceQuizzes }] =
          await Promise.all([
            import('./SmtDivergenceContent'),
            import('../data/chapters/smtDivergenceLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: SmtDivergenceContent,
          RelatedLinks: SmtDivergenceRelatedLinks,
          dates: smtDivergenceDates,
          tocSections: [
            ...smtDivergenceDocument.sections.map((sec, i) => ({
              id: `26.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '26.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'smt-divergence-faq' },
          ],
          quickAnswer: smtDivergenceDocument.quickAnswer,
          review: {
            sources: smtDivergenceSources,
            interpretation: 'All synthetic NQ/ES 100–200 examples, inverse DXY diagrams, dual-pane candlestick stages, and catch-up window studies are educational intermarket tools separating chart observation from trader intent.',
          },
          quizzes: mapQuiz(smtDivergenceQuizzes, 'smt-26-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1057: {
        const [{ StdDevProjectionsContent, StdDevProjectionsRelatedLinks }, { stdDevProjectionsDates, stdDevProjectionsDocument, stdDevProjectionsSources, stdDevProjectionsQuizzes }] =
          await Promise.all([
            import('./StdDevProjectionsContent'),
            import('../data/chapters/stdDevProjectionsLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: StdDevProjectionsContent,
          RelatedLinks: StdDevProjectionsRelatedLinks,
          dates: stdDevProjectionsDates,
          tocSections: [
            ...stdDevProjectionsDocument.sections.map((sec, i) => ({
              id: `1057.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '1057.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'std-dev-projections-faq' },
          ],
          quickAnswer: stdDevProjectionsDocument.quickAnswer,
          review: {
            sources: stdDevProjectionsSources,
            interpretation: 'All synthetic NQ 20,100–20,140 legs, linear Fibonacci levels (-1.0 to -4.0), and stage animations are educational geometric calculations, not statistical sigma bands or reversal guarantees.',
          },
          quizzes: mapQuiz(stdDevProjectionsQuizzes, 'sdp-1057-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 49: {
        const [{ MarketAlchemyContent, MarketAlchemyRelatedLinks }, { marketAlchemyDates, marketAlchemyDocument, marketAlchemySources, marketAlchemyQuizzes }] =
          await Promise.all([
            import('./MarketAlchemyContent'),
            import('../data/chapters/marketAlchemyLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: MarketAlchemyContent,
          RelatedLinks: MarketAlchemyRelatedLinks,
          dates: marketAlchemyDates,
          tocSections: [
            ...marketAlchemyDocument.sections.map((sec, i) => ({
              id: `49.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '49.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'market-alchemy-faq' },
          ],
          quickAnswer: marketAlchemyDocument.quickAnswer,
          review: {
            sources: marketAlchemySources,
            interpretation: 'These illustrative all-time-high examples separate RTH opening-gap arithmetic, New York lunch-window rules, and Event Horizon references from complete execution algorithms or guaranteed fills.',
          },
          quizzes: mapQuiz(marketAlchemyQuizzes, 'ma-49-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1059: {
        const [{ MarketNarrativeContent, MarketNarrativeRelatedLinks }, { marketNarrativeDates, marketNarrativeDocument, marketNarrativeSources, marketNarrativeQuizzes }] =
          await Promise.all([
            import('./MarketNarrativeContent'),
            import('../data/chapters/marketNarrativeLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: MarketNarrativeContent,
          RelatedLinks: MarketNarrativeRelatedLinks,
          dates: marketNarrativeDates,
          tocSections: [
            ...marketNarrativeDocument.sections.map((sec, i) => ({
              id: `1059.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '1059.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'market-narrative-faq' },
          ],
          quickAnswer: marketNarrativeDocument.quickAnswer,
          review: {
            sources: marketNarrativeSources,
            interpretation: 'All ERL/IRL diagrams, Killzone convergence models, and narrative readiness scores in this chapter are falsifiable study checklists, never predictive trading guarantees.',
          },
          quizzes: mapQuiz(marketNarrativeQuizzes, 'mn-1059-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 42: {
        const [{ CotReportsContent, CotReportsRelatedLinks }, { cotReportsDates, cotReportsDocument, cotReportsSources, cotReportsQuizzes }] =
          await Promise.all([
            import('./CotReportsContent'),
            import('../data/chapters/cotReportsLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: CotReportsContent,
          RelatedLinks: CotReportsRelatedLinks,
          dates: cotReportsDates,
          tocSections: [
            ...cotReportsDocument.sections.map((sec, i) => ({
              id: `42.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '42.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'cot-reports-faq' },
          ],
          quickAnswer: cotReportsDocument.quickAnswer,
          review: {
            sources: cotReportsSources,
            interpretation: 'All COT net-position calculations, weekly candlestick/Open Interest stages, and seasonal filter workflows are educational swing-journal studies respecting Tuesday-to-Friday publication delays.',
          },
          quizzes: mapQuiz(cotReportsQuizzes, 'cot-42-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1021: {
        const [{ InducementContent, InducementRelatedLinks }, { inducementDates, inducementDocument, inducementSources, inducementQuizzes }] =
          await Promise.all([
            import('./InducementContent'),
            import('../data/chapters/inducementLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: InducementContent,
          RelatedLinks: InducementRelatedLinks,
          dates: inducementDates,
          tocSections: [
            ...inducementDocument.sections.map((sec, i) => ({
              id: `1021.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '1021.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'inducement-faq' },
          ],
          quickAnswer: inducementDocument.quickAnswer,
          review: {
            sources: inducementSources,
            interpretation: 'All synthetic EUR/USD and NQ inducement pullbacks, deeper Order Block traps, and failed continuation branches in this chapter are educational chart-structure studies, never standalone reversal guarantees.',
          },
          quizzes: mapQuiz(inducementQuizzes, 'idm-1021-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 24: {
        const [{ OpeningRangeContent, OpeningRangeRelatedLinks }, { openingRangeDates, openingRangeDocument, openingRangeSources, openingRangeQuizzes }] =
          await Promise.all([
            import('./OpeningRangeContent'),
            import('../data/chapters/openingRangeLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: OpeningRangeContent,
          RelatedLinks: OpeningRangeRelatedLinks,
          dates: openingRangeDates,
          tocSections: [
            ...openingRangeDocument.sections.map((sec, i) => ({
              id: `24.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '24.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'opening-range-faq' },
          ],
          quickAnswer: openingRangeDocument.quickAnswer,
          review: {
            sources: openingRangeSources,
            interpretation: 'All 09:30–10:00 America/New_York opening-range intervals, midpoint calculations, and session comparisons are educational clock conventions; morning ranges never guarantee full-day direction.',
          },
          quizzes: mapQuiz(openingRangeQuizzes, 'or-24-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 25: {
        const [{ FirstPresentedFvgContent, FirstPresentedFvgRelatedLinks }, { firstPresentedFvgDates, firstPresentedFvgDocument, firstPresentedFvgSources, firstPresentedFvgQuizzes }] =
          await Promise.all([
            import('./FirstPresentedFvgContent'),
            import('../data/chapters/firstPresentedFvgLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: FirstPresentedFvgContent,
          RelatedLinks: FirstPresentedFvgRelatedLinks,
          dates: firstPresentedFvgDates,
          tocSections: [
            ...firstPresentedFvgDocument.sections.map((sec, i) => ({
              id: `25.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: sec.anchorId || `rr-section-${i}`,
            })),
            { id: '25.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'first-presented-fvg-faq' },
          ],
          quickAnswer: firstPresentedFvgDocument.quickAnswer,
          review: {
            sources: firstPresentedFvgSources,
            interpretation: 'All 09:31 First Presented FVG examples, 09:30–10:30 first-hour dealing ranges, and projection ratios are educational timing frameworks that separate gap detection from execution and invalidation rules.',
          },
          quizzes: mapQuiz(firstPresentedFvgQuizzes, 'fpfvg-25-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 48: {
        const [{ PremarketRangeContent, PremarketRangeRelatedLinks }, { premarketRangeDates, premarketRangeDocument, premarketRangeSources, premarketRangeQuizzes }] =
          await Promise.all([
            import('./PremarketRangeContent'),
            import('../data/chapters/premarketRangeLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: PremarketRangeContent,
          RelatedLinks: PremarketRangeRelatedLinks,
          dates: premarketRangeDates,
          tocSections: [
            ...premarketRangeDocument.sections.map((sec, i) => ({
              id: `48.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '48.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'premarket-range-faq' },
          ],
          quickAnswer: premarketRangeDocument.quickAnswer,
          review: {
            sources: premarketRangeSources,
            interpretation: 'All 07:00–09:00 New York pre-market ranges, 08:30 cutoff branches, octant ratios, and NQ/ES context comparisons are educational tools distinguishing completed ranges from developing intraday levels.',
          },
          quizzes: mapQuiz(premarketRangeQuizzes, 'pmr-48-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 50: {
        const [{ OpeningGapsContent, OpeningGapsRelatedLinks }, { openingGapsDates, openingGapsDocument, openingGapsSources, openingGapsQuizzes }] =
          await Promise.all([
            import('./OpeningGapsContent'),
            import('../data/chapters/openingGapsLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: OpeningGapsContent,
          RelatedLinks: OpeningGapsRelatedLinks,
          dates: openingGapsDates,
          tocSections: [
            ...openingGapsDocument.sections.map((sec, i) => ({
              id: `50.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: sec.anchorId || `rr-section-${i}`,
            })),
            { id: '50.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'opening-gaps-faq' },
          ],
          quickAnswer: openingGapsDocument.quickAnswer,
          review: {
            sources: openingGapsSources,
            interpretation: 'All NDOG, NWOG, RTH opening-gap calculations, 00:00–00:30 midnight opening range studies, and CISD bar-close rules are educational reference conventions rather than mandatory fill guarantees.',
          },
          quizzes: mapQuiz(openingGapsQuizzes, 'og-50-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 20: {
        const [{ WeeklyProfileContent, WeeklyProfileRelatedLinks }, { weeklyProfileDates, weeklyProfileDocument, weeklyProfileSources, weeklyProfileQuizzes }] =
          await Promise.all([
            import('./WeeklyProfileContent'),
            import('../data/chapters/weeklyProfileLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: WeeklyProfileContent,
          RelatedLinks: WeeklyProfileRelatedLinks,
          dates: weeklyProfileDates,
          tocSections: [
            ...weeklyProfileDocument.sections.map((sec, i) => ({
              id: `20.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '20.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'weekly-profile-faq' },
          ],
          quickAnswer: weeklyProfileDocument.quickAnswer,
          review: {
            sources: weeklyProfileSources,
            interpretation: 'All five-day weekly profile templates, developing Mon–Wed equilibrium levels, and macro-calendar scenarios are falsifiable hypotheses evaluated without post-close look-ahead filtering.',
          },
          quizzes: mapQuiz(weeklyProfileQuizzes, 'wp-20-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 27: {
        const [{ WeeklyProfilesContent, WeeklyProfilesRelatedLinks }, { weeklyProfilesDates, weeklyProfilesDocument, weeklyProfilesSources, weeklyProfilesQuizzes }] =
          await Promise.all([
            import('./WeeklyProfilesContent'),
            import('../data/chapters/weeklyProfilesLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: WeeklyProfilesContent,
          RelatedLinks: WeeklyProfilesRelatedLinks,
          dates: weeklyProfilesDates,
          tocSections: [
            ...weeklyProfilesDocument.sections.map((sec, i) => ({
              id: `27.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '27.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'weekly-profiles-faq' },
          ],
          quickAnswer: weeklyProfilesDocument.quickAnswer,
          review: {
            sources: weeklyProfilesSources,
            interpretation: 'All 12 weekly profile templates (6 bullish, 6 bearish), worked 100–120 Wednesday branches, ATH limits, and TGIF pullbacks are falsifiable scenario hypotheses rather than deterministic weekday guarantees.',
          },
          quizzes: mapQuiz(weeklyProfilesQuizzes, 'wp12-27-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 21: {
        const [{ DailyProfilesContent, DailyProfilesRelatedLinks }, { dailyProfilesDates, dailyProfilesDocument, dailyProfilesSources, dailyProfilesQuizzes }] =
          await Promise.all([
            import('./DailyProfilesContent'),
            import('../data/chapters/dailyProfilesLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: DailyProfilesContent,
          RelatedLinks: DailyProfilesRelatedLinks,
          dates: dailyProfilesDates,
          tocSections: [
            ...dailyProfilesDocument.sections.map((sec, i) => ({
              id: `21.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: sec.anchorId || `rr-section-${i}`,
            })),
            { id: '21.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'daily-profiles-faq' },
          ],
          quickAnswer: dailyProfilesDocument.quickAnswer,
          review: {
            sources: dailyProfilesSources,
            interpretation: 'All PO3/AMD phases, 00:00 America/New_York Midnight Open filters, no-return trend days, and daily session archetypes are testable chart hypotheses without unverified 70% or 20%/38.2% claims.',
          },
          quizzes: mapQuiz(dailyProfilesQuizzes, 'dp-21-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 67: {
        const [{ TimePriceGridsContent, TimePriceGridsRelatedLinks }, { timePriceGridsDates, timePriceGridsDocument, timePriceGridsSources, timePriceGridsQuizzes }] =
          await Promise.all([
            import('./TimePriceGridsContent'),
            import('../data/chapters/timePriceGridsLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: TimePriceGridsContent,
          RelatedLinks: TimePriceGridsRelatedLinks,
          dates: timePriceGridsDates,
          tocSections: [
            ...timePriceGridsDocument.sections.map((sec, i) => ({
              id: `67.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '67.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'time-price-grids-faq' },
          ],
          quickAnswer: timePriceGridsDocument.quickAnswer,
          review: {
            sources: timePriceGridsSources,
            interpretation: 'All quadrant and octant fractions via L + f(H − L), candle body/wick CE intervals, and declared America/New_York windows are reproducible measurement conventions requiring pre-locked anchors.',
          },
          quizzes: mapQuiz(timePriceGridsQuizzes, 'tpg-67-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1049: {
        const [{ QuarterlyTheoryContent, QuarterlyTheoryRelatedLinks }, { quarterlyTheoryDates, quarterlyTheoryDocument, quarterlyTheorySources, quarterlyTheoryQuizzes }] =
          await Promise.all([
            import('./QuarterlyTheoryContent'),
            import('../data/chapters/quarterlyTheoryLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: QuarterlyTheoryContent,
          RelatedLinks: QuarterlyTheoryRelatedLinks,
          dates: quarterlyTheoryDates,
          tocSections: [
            ...quarterlyTheoryDocument.sections.map((sec, i) => ({
              id: `1049.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '1049.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'quarterly-theory-faq' },
          ],
          quickAnswer: quarterlyTheoryDocument.quickAnswer,
          review: {
            sources: quarterlyTheorySources,
            interpretation: 'All Q1–Q4 fractal cycles, AMDX/XAMD classifications, True Open references, and multi-year seasonal curves are timing frameworks requiring live structure confirmation.',
          },
          quizzes: mapQuiz(quarterlyTheoryQuizzes, 'qt-1049-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1050: {
        const [{ IntradayMacrosContent, IntradayMacrosRelatedLinks }, { intradayMacrosDates, intradayMacrosDocument, intradayMacrosSources, intradayMacrosQuizzes }] =
          await Promise.all([
            import('./IntradayMacrosContent'),
            import('../data/chapters/intradayMacrosLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: IntradayMacrosContent,
          RelatedLinks: IntradayMacrosRelatedLinks,
          dates: intradayMacrosDates,
          tocSections: [
            ...intradayMacrosDocument.sections.map((sec, i) => ({
              id: `1050.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '1050.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'intraday-macros-faq' },
          ],
          quickAnswer: intradayMacrosDocument.quickAnswer,
          review: {
            sources: intradayMacrosSources,
            interpretation: 'All America/New_York macro schedules, XX:50–XX:10 windows, and Expansion/Retracement/Consolidation classifications are timing filters that never generate standalone directional bias.',
          },
          quizzes: mapQuiz(intradayMacrosQuizzes, 'imw-1050-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 40: {
        const [{ IntermarketYieldsContent, IntermarketYieldsRelatedLinks }, { intermarketYieldsDocument, intermarketYieldsDates, intermarketYieldsSources, intermarketYieldsQuizzes }] =
          await Promise.all([
            import('./IntermarketYieldsContent'),
            import('../data/chapters/intermarketYieldsLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: IntermarketYieldsContent,
          RelatedLinks: IntermarketYieldsRelatedLinks,
          dates: intermarketYieldsDates,
          tocSections: [
            ...intermarketYieldsDocument.sections.map((sec, i) => ({
              id: `40.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '40.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'intermarket-yields-faq' },
          ],
          quickAnswer: intermarketYieldsDocument.quickAnswer,
          review: {
            sources: intermarketYieldsSources,
            interpretation: 'Bond yield correlations, SMT divergences, and DXY intermarket shifts provide contextual directional bias rather than standalone entry triggers.',
          },
          quizzes: mapQuiz(intermarketYieldsQuizzes, 'iy-40-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 54: {
        const [{ CandleRangeTheoryContent, CandleRangeTheoryRelatedLinks }, { candleRangeTheoryDocument, candleRangeTheoryDates, candleRangeTheorySources, candleRangeTheoryQuizzes }] =
          await Promise.all([
            import('./CandleRangeTheoryContent'),
            import('../data/chapters/candleRangeTheoryLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: CandleRangeTheoryContent,
          RelatedLinks: CandleRangeTheoryRelatedLinks,
          dates: candleRangeTheoryDates,
          tocSections: [
            ...candleRangeTheoryDocument.sections.map((sec, i) => ({
              id: `54.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '54.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'candle-range-theory-faq' },
          ],
          quickAnswer: candleRangeTheoryDocument.quickAnswer,
          review: {
            sources: candleRangeTheorySources,
            interpretation: 'Candle Range Theory (CRT) defines HTF Accumulation, Manipulation, and Distribution windows conceptually across sessions without claiming fixed strike-rate predictability.',
          },
          quizzes: mapQuiz(candleRangeTheoryQuizzes, 'crt-54-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1063: {
        const [{ EntryModelAnatomyContent, EntryModelAnatomyRelatedLinks }, { entryModelAnatomyDocument, entryModelAnatomyDates, entryModelAnatomySources, entryModelAnatomyQuizzes }] =
          await Promise.all([
            import('./EntryModelAnatomyContent'),
            import('../data/chapters/entryModelAnatomyLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: EntryModelAnatomyContent,
          RelatedLinks: EntryModelAnatomyRelatedLinks,
          dates: entryModelAnatomyDates,
          tocSections: [
            ...entryModelAnatomyDocument.sections.map((sec, i) => ({
              id: `1063.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '1063.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'entry-model-anatomy-faq' },
          ],
          quickAnswer: entryModelAnatomyDocument.quickAnswer,
          review: {
            sources: entryModelAnatomySources,
            interpretation: 'The four-stage entry sequence (Sweep, Displacement, Shift, PD Array) organizes structural risk placement and invalidation boundaries without guaranteeing trade fills or profit targets.',
          },
          quizzes: mapQuiz(entryModelAnatomyQuizzes, 'ema-1063-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1065: {
        const [{ JudasSwingContent, JudasSwingRelatedLinks }, { judasSwingDocument, judasSwingDates, judasSwingSources, judasSwingQuizzes }] =
          await Promise.all([
            import('./JudasSwingContent'),
            import('../data/chapters/judasSwingLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: JudasSwingContent,
          RelatedLinks: JudasSwingRelatedLinks,
          dates: judasSwingDates,
          tocSections: [
            ...judasSwingDocument.sections.map((sec, i) => ({
              id: `1065.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '1065.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'judas-swing-faq' },
          ],
          quickAnswer: judasSwingDocument.quickAnswer,
          review: {
            sources: judasSwingSources,
            interpretation: 'Judas Swing studies examine opening fakeouts around Midnight Open (00:00 NY) and 09:30 NY Killzones as session-context setups subject to strong-trend invalidation.',
          },
          quizzes: mapQuiz(judasSwingQuizzes, 'jsw-1065-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1066: {
        const [{ UnicornModelContent, UnicornModelRelatedLinks }, { unicornModelDocument, unicornModelDates, unicornModelSources, unicornModelQuizzes }] =
          await Promise.all([
            import('./UnicornModelContent'),
            import('../data/chapters/unicornModelLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: UnicornModelContent,
          RelatedLinks: UnicornModelRelatedLinks,
          dates: unicornModelDates,
          tocSections: [
            ...unicornModelDocument.sections.map((sec, i) => ({
              id: `1066.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '1066.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'unicorn-model-faq' },
          ],
          quickAnswer: unicornModelDocument.quickAnswer,
          review: {
            sources: unicornModelSources,
            interpretation: 'Unicorn Model overlap conditions combine a Breaker Block and an intersecting Fair Value Gap strictly as defined execution geometry subject to HTF invalidation.',
          },
          quizzes: mapQuiz(unicornModelQuizzes, 'uni-1066-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1080: {
        const [{ RiskManagementContent, RiskManagementRelatedLinks }, { riskManagementDocument, riskManagementDates, riskManagementSources, riskManagementQuizzes }] =
          await Promise.all([
            import('./RiskManagementContent'),
            import('../data/chapters/riskManagementLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: RiskManagementContent,
          RelatedLinks: RiskManagementRelatedLinks,
          dates: riskManagementDates,
          tocSections: [
            ...riskManagementDocument.sections.map((sec, i) => ({
              id: `1080.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '1080.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'risk-management-faq' },
          ],
          quickAnswer: riskManagementDocument.quickAnswer,
          review: {
            sources: riskManagementSources,
            interpretation: 'Fractional per-trade risk budgets, cross-asset position sizing formulas, and drawdown circuit breakers manage account survival without forecasting future returns.',
          },
          quizzes: mapQuiz(riskManagementQuizzes, 'rm-1080-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1081: {
        const [{ RiskRewardExpectancyContent, RiskRewardExpectancyRelatedLinks }, { riskRewardExpectancyDocument, riskRewardExpectancyDates, riskRewardExpectancySources, riskRewardExpectancyQuizzes }] =
          await Promise.all([
            import('./RiskRewardExpectancyContent'),
            import('../data/chapters/riskRewardExpectancyLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: RiskRewardExpectancyContent,
          RelatedLinks: RiskRewardExpectancyRelatedLinks,
          dates: riskRewardExpectancyDates,
          tocSections: [
            ...riskRewardExpectancyDocument.sections.map((sec, i) => ({
              id: `1081.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '1081.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'risk-reward-expectancy-faq' },
          ],
          quickAnswer: riskRewardExpectancyDocument.quickAnswer,
          review: {
            sources: riskRewardExpectancySources,
            interpretation: 'Break-even formulas, R-multiple expectancy, and profit-factor checks require large rule-compliant samples and explicit spread, commission, and slippage costs.',
          },
          quizzes: mapQuiz(riskRewardExpectancyQuizzes, 'rre-1081-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1082: {
        const [{ StopPlacementContent, StopPlacementRelatedLinks }, { stopPlacementDocument, stopPlacementDates, stopPlacementSources, stopPlacementQuizzes }] =
          await Promise.all([
            import('./StopPlacementContent'),
            import('../data/chapters/stopPlacementLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: StopPlacementContent,
          RelatedLinks: StopPlacementRelatedLinks,
          dates: stopPlacementDates,
          tocSections: [
            ...stopPlacementDocument.sections.map((sec, i) => ({
              id: `1082.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '1082.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'stop-placement-faq' },
          ],
          quickAnswer: stopPlacementDocument.quickAnswer,
          review: {
            sources: stopPlacementSources,
            interpretation: 'Structural stop-loss anchors and spread/ATR buffers define objective setup invalidation without guaranteeing exact stop execution prices during gaps or news spikes.',
          },
          quizzes: mapQuiz(stopPlacementQuizzes, 'spi-1082-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1083: {
        const [{ TradeManagementContent, TradeManagementRelatedLinks }, { tradeManagementDocument, tradeManagementDates, tradeManagementSources, tradeManagementQuizzes }] =
          await Promise.all([
            import('./TradeManagementContent'),
            import('../data/chapters/tradeManagementLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: TradeManagementContent,
          RelatedLinks: TradeManagementRelatedLinks,
          dates: tradeManagementDates,
          tocSections: [
            ...tradeManagementDocument.sections.map((sec, i) => ({
              id: `1083.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '1083.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'trade-management-faq' },
          ],
          quickAnswer: tradeManagementDocument.quickAnswer,
          review: {
            sources: tradeManagementSources,
            interpretation: 'Pre-committed partial exits, break-even timing, and structural or ATR trailing conventions balance open equity variance against peak R payoff.',
          },
          quizzes: mapQuiz(tradeManagementQuizzes, 'tm-1083-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 38: {
        const [{ SmallAccountsContent, SmallAccountsRelatedLinks }, { smallAccountsDocument, smallAccountsDates, smallAccountsSources, smallAccountsQuizzes }] =
          await Promise.all([
            import('./SmallAccountsContent'),
            import('../data/chapters/smallAccountsLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: SmallAccountsContent,
          RelatedLinks: SmallAccountsRelatedLinks,
          dates: smallAccountsDates,
          tocSections: [
            ...smallAccountsDocument.sections.map((sec, i) => ({
              id: `38.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '38.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'small-accounts-faq' },
          ],
          quickAnswer: smallAccountsDocument.quickAnswer,
          review: {
            sources: smallAccountsSources,
            interpretation: 'Small-account compounding arithmetic, minimum contract/lot floor limits, and drawdown step-downs quantify survival boundaries without projecting guaranteed growth.',
          },
          quizzes: mapQuiz(smallAccountsQuizzes, 'sa-38-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 37: {
        const [{ MarketConditionsContent, MarketConditionsRelatedLinks }, { marketConditionsDocument, marketConditionsDates, marketConditionsSources, marketConditionsQuizzes }] =
          await Promise.all([
            import('./MarketConditionsContent'),
            import('../data/chapters/marketConditionsLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: MarketConditionsContent,
          RelatedLinks: MarketConditionsRelatedLinks,
          dates: marketConditionsDates,
          tocSections: [
            ...marketConditionsDocument.sections.map((sec, i) => ({
              id: `37.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '37.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'market-conditions-faq' },
          ],
          quickAnswer: marketConditionsDocument.quickAnswer,
          review: {
            sources: marketConditionsSources,
            interpretation: 'Consolidation, Expansion, Retracement, and Reversal labels classify relative range behavior and objective stand-aside filters without claiming hidden participant identity.',
          },
          quizzes: mapQuiz(marketConditionsQuizzes, 'mc-37-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1086: {
        const [{ TradingPsychologyContent, TradingPsychologyRelatedLinks }, { tradingPsychologyDocument, tradingPsychologyDates, tradingPsychologySources, tradingPsychologyQuizzes }] =
          await Promise.all([
            import('./TradingPsychologyContent'),
            import('../data/chapters/tradingPsychologyLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: TradingPsychologyContent,
          RelatedLinks: TradingPsychologyRelatedLinks,
          dates: tradingPsychologyDates,
          tocSections: [
            ...tradingPsychologyDocument.sections.map((sec, i) => ({
              id: `1086.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '1086.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'trading-psychology-faq' },
          ],
          quickAnswer: tradingPsychologyDocument.quickAnswer,
          review: {
            sources: tradingPsychologySources,
            interpretation: 'Emotional guardrails, post-loss cooldowns, and A/B/C process grading govern execution fidelity under uncertainty without promising emotional immunity or fixed returns.',
          },
          quizzes: mapQuiz(tradingPsychologyQuizzes, 'tp-1086-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1087: {
        const [{ PatienceDisciplineContent, PatienceDisciplineRelatedLinks }, { patienceDisciplineDocument, patienceDisciplineDates, patienceDisciplineSources, patienceDisciplineQuizzes }] =
          await Promise.all([
            import('./PatienceDisciplineContent'),
            import('../data/chapters/patienceDisciplineLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: PatienceDisciplineContent,
          RelatedLinks: PatienceDisciplineRelatedLinks,
          dates: patienceDisciplineDates,
          tocSections: [
            ...patienceDisciplineDocument.sections.map((sec, i) => ({
              id: `1087.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '1087.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'patience-discipline-faq' },
          ],
          quickAnswer: patienceDisciplineDocument.quickAnswer,
          review: {
            sources: patienceDisciplineSources,
            interpretation: 'Cold-state written binary rules, alert-based patience filters, and A-grade adherence rates measure execution discipline separately from single-trade PnL.',
          },
          quizzes: mapQuiz(patienceDisciplineQuizzes, 'pd-1087-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1088: {
        const [{ TradingPlanContent, TradingPlanRelatedLinks }, { tradingPlanDocument, tradingPlanDates, tradingPlanSources, tradingPlanQuizzes }] =
          await Promise.all([
            import('./TradingPlanContent'),
            import('../data/chapters/tradingPlanLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: TradingPlanContent,
          RelatedLinks: TradingPlanRelatedLinks,
          dates: tradingPlanDates,
          tocSections: [
            ...tradingPlanDocument.sections.map((sec, i) => ({
              id: `1088.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '1088.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'building-a-trading-plan-faq' },
          ],
          quickAnswer: tradingPlanDocument.quickAnswer,
          review: {
            sources: tradingPlanSources,
            interpretation: 'Six-pillar written plans, one-page desk cards, If-Then contingencies, and 20-to-30-trade version locks organize operational rules without forecasting market outcomes.',
          },
          quizzes: mapQuiz(tradingPlanQuizzes, 'tpl-1088-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1089: {
        const [{ WeeklyPrepRoutineContent, WeeklyPrepRoutineRelatedLinks }, { weeklyPrepRoutineDocument, weeklyPrepRoutineDates, weeklyPrepRoutineSources, weeklyPrepRoutineQuizzes }] =
          await Promise.all([
            import('./WeeklyPrepRoutineContent'),
            import('../data/chapters/weeklyPrepRoutineLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: WeeklyPrepRoutineContent,
          RelatedLinks: WeeklyPrepRoutineRelatedLinks,
          dates: weeklyPrepRoutineDates,
          tocSections: [
            ...weeklyPrepRoutineDocument.sections.map((sec, i) => ({
              id: `1089.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '1089.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'weekly-preparation-routine-faq' },
          ],
          quickAnswer: weeklyPrepRoutineDocument.quickAnswer,
          review: {
            sources: weeklyPrepRoutineSources,
            interpretation: 'Weekend calendar triage, dated HTF references, two-sided If-Then maps, and 2–4 instrument watchlists prepare conditional readiness rather than weekday forecasts.',
          },
          quizzes: mapQuiz(weeklyPrepRoutineQuizzes, 'wpr-1089-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 64: {
        const [{ TradeJournalingContent, TradeJournalingRelatedLinks }, { tradeJournalingDocument, tradeJournalingDates, tradeJournalingSources, tradeJournalingQuizzes }] =
          await Promise.all([
            import('./TradeJournalingContent'),
            import('../data/chapters/tradeJournalingLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: TradeJournalingContent,
          RelatedLinks: TradeJournalingRelatedLinks,
          dates: tradeJournalingDates,
          tocSections: [
            ...tradeJournalingDocument.sections.map((sec, i) => ({
              id: `64.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '64.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'trade-journaling-faq' },
          ],
          quickAnswer: tradeJournalingDocument.quickAnswer,
          review: {
            sources: tradeJournalingSources,
            interpretation: 'Pause-predict-reveal replay logs preserve pre-outcome expectations, separate unfilled and ambiguous cases, deduct consistent costs, and keep observed facts distinct from inferences.',
          },
          quizzes: mapQuiz(tradeJournalingQuizzes, 'tj-64-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 70: {
        const [{ BacktestingStudyContent, BacktestingStudyRelatedLinks }, { backtestingStudyDocument, backtestingStudyDates, backtestingStudySources, backtestingStudyQuizzes }] =
          await Promise.all([
            import('./BacktestingStudyContent'),
            import('../data/chapters/backtestingStudyLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: BacktestingStudyContent,
          RelatedLinks: BacktestingStudyRelatedLinks,
          dates: backtestingStudyDates,
          tocSections: [
            ...backtestingStudyDocument.sections.map((sec, i) => ({
              id: `70.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '70.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'backtesting-study-faq' },
          ],
          quickAnswer: backtestingStudyDocument.quickAnswer,
          review: {
            sources: backtestingStudySources,
            interpretation: 'Backtests measure defined samples with explicit missed-fill, slippage, cost, and weighted partial-exit rules while keeping in-sample discovery separate from untouched evaluation.',
          },
          quizzes: mapQuiz(backtestingStudyQuizzes, 'bt-70-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 47: {
        const [{ BeginnerStudyPlanContent, BeginnerStudyPlanRelatedLinks }, { beginnerStudyPlanDocument, beginnerStudyPlanDates, beginnerStudyPlanSources, beginnerStudyPlanQuizzes }] =
          await Promise.all([
            import('./BeginnerStudyPlanContent'),
            import('../data/chapters/beginnerStudyPlanLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: BeginnerStudyPlanContent,
          RelatedLinks: BeginnerStudyPlanRelatedLinks,
          dates: beginnerStudyPlanDates,
          tocSections: [
            ...beginnerStudyPlanDocument.sections.map((sec, i) => ({
              id: `47.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '47.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'beginner-study-plan-faq' },
          ],
          quickAnswer: beginnerStudyPlanDocument.quickAnswer,
          review: {
            sources: beginnerStudyPlanSources,
            interpretation: 'Structured beginner onboarding sequences foundations, three-chart workspaces, and five-field look-ahead-free replay logs without promising live trading readiness after fixed days.',
          },
          quizzes: mapQuiz(beginnerStudyPlanQuizzes, 'bsp-47-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 23: {
        const [{ GoldTradingContent, GoldTradingRelatedLinks }, { goldTradingDocument, goldTradingDates, goldTradingSources, goldTradingQuizzes }] =
          await Promise.all([
            import('./GoldTradingContent'),
            import('../data/chapters/goldTradingLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: GoldTradingContent,
          RelatedLinks: GoldTradingRelatedLinks,
          dates: goldTradingDates,
          tocSections: [
            ...goldTradingDocument.sections.map((sec, i) => ({
              id: `23.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '23.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'gold-trading-faq' },
          ],
          quickAnswer: goldTradingDocument.quickAnswer,
          review: {
            sources: goldTradingSources,
            interpretation: 'Independent study guide for XAUUSD and COMEX GC/MGC gold sessions, explicit contract specifications, testable IDM branches, and Midnight Open separation.',
          },
          quizzes: mapQuiz(goldTradingQuizzes, 'gt-23-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1094: {
        const [{ NqEsPlaybookContent, NqEsPlaybookRelatedLinks }, { nqEsPlaybookDocument, nqEsPlaybookDates, nqEsPlaybookSources, nqEsPlaybookQuizzes }] =
          await Promise.all([
            import('./NqEsPlaybookContent'),
            import('../data/chapters/nqEsPlaybookLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: NqEsPlaybookContent,
          RelatedLinks: NqEsPlaybookRelatedLinks,
          dates: nqEsPlaybookDates,
          tocSections: [
            ...nqEsPlaybookDocument.sections.map((sec, i) => ({
              id: `1094.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '1094.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'nq-es-playbook-faq' },
          ],
          quickAnswer: nqEsPlaybookDocument.quickAnswer,
          review: {
            sources: nqEsPlaybookSources,
            interpretation: 'CME NQ/MNQ/ES/MES session playbook separating ETH Globex vs RTH feeds, aligned SMT context, 09:30 sweeps, and tick-scaled micro risk.',
          },
          quizzes: mapQuiz(nqEsPlaybookQuizzes, 'nq-1094-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1095: {
        const [{ ForexPairsStudyContent, ForexPairsStudyRelatedLinks }, { forexPairsStudyDocument, forexPairsStudyDates, forexPairsStudySources, forexPairsStudyQuizzes }] =
          await Promise.all([
            import('./ForexPairsStudyContent'),
            import('../data/chapters/forexPairsStudyLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: ForexPairsStudyContent,
          RelatedLinks: ForexPairsStudyRelatedLinks,
          dates: forexPairsStudyDates,
          tocSections: [
            ...forexPairsStudyDocument.sections.map((sec, i) => ({
              id: `1095.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '1095.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'forex-pairs-study-faq' },
          ],
          quickAnswer: forexPairsStudyDocument.quickAnswer,
          review: {
            sources: forexPairsStudySources,
            interpretation: 'EUR/USD and GBP/USD study connecting DXY inverse context, EUR/GBP filtering, London/NY overlap sessions, and 17:00 NY rollover spread protection.',
          },
          quizzes: mapQuiz(forexPairsStudyQuizzes, 'fx-1095-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 1096: {
        const [{ CryptoBtcApplicationContent, CryptoBtcApplicationRelatedLinks }, { cryptoBtcApplicationDocument, cryptoBtcApplicationDates, cryptoBtcApplicationSources, cryptoBtcApplicationQuizzes }] =
          await Promise.all([
            import('./CryptoBtcApplicationContent'),
            import('../data/chapters/cryptoBtcApplicationLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: CryptoBtcApplicationContent,
          RelatedLinks: CryptoBtcApplicationRelatedLinks,
          dates: cryptoBtcApplicationDates,
          tocSections: [
            ...cryptoBtcApplicationDocument.sections.map((sec, i) => ({
              id: `1096.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '1096.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'crypto-btc-application-faq' },
          ],
          quickAnswer: cryptoBtcApplicationDocument.quickAnswer,
          review: {
            sources: cryptoBtcApplicationSources,
            interpretation: '24/7 Bitcoin SMC application covering NY/ETF volume windows, spot vs perpetual funding feeds, continuous CME futures evolution, and dollar-risk sizing.',
          },
          quizzes: mapQuiz(cryptoBtcApplicationQuizzes, 'btc-1096-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      case 46: {
        const [{ MultiAssetAnalysisContent, MultiAssetAnalysisRelatedLinks }, { multiAssetAnalysisDocument, multiAssetAnalysisDates, multiAssetAnalysisSources, multiAssetAnalysisQuizzes }] =
          await Promise.all([
            import('./MultiAssetAnalysisContent'),
            import('../data/chapters/multiAssetAnalysisLesson'),
          ]);
        const mod: LoadedChapterModule = {
          Content: MultiAssetAnalysisContent,
          RelatedLinks: MultiAssetAnalysisRelatedLinks,
          dates: multiAssetAnalysisDates,
          tocSections: [
            ...multiAssetAnalysisDocument.sections.map((sec, i) => ({
              id: `46.toc.${sec.number}`,
              title: sec.title,
              stableAnchor: `rr-section-${i}`,
            })),
            { id: '46.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'multi-asset-analysis-faq' },
          ],
          quickAnswer: multiAssetAnalysisDocument.quickAnswer,
          review: {
            sources: multiAssetAnalysisSources,
            interpretation: 'Multi-asset top-down planning aligning feeds, contracts, and timezones across bonds, USD, equities, commodities, and FX with correlation risk budgeting.',
          },
          quizzes: mapQuiz(multiAssetAnalysisQuizzes, 'mat-46-v1'),
        };
        registry.set(chapterId, mod);
        return mod;
      }
      default:
        return undefined;
    }
  })().finally(() => {
    inflight.delete(chapterId);
  });

  inflight.set(chapterId, promise);
  return promise;
}
