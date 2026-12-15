import { createElement } from 'react';
import { registerChapterModule } from '../src/components/chapterContentRegistry';
import { registerLegacyChapterSupport } from '../src/components/legacyChapterSupport';
import { registerChapterWidgets } from '../src/components/chapterWidgetsRegistry';
import { ChapterQuiz } from '../src/components/ChapterQuiz';
import { DeliveryLessonFigure } from '../src/components/DeliveryLessonFigure';
import { DeliveryLessonSupport } from '../src/components/DeliveryLessonSupport';
import { deliverySupport } from '../src/data/chapters/deliverySupport';
import { registerDeliverySupport } from '../src/data/chapters/deliverySupportLoader';
import { Mentorship2025Replay } from '../src/components/Mentorship2025Replay';
import { ChapterDiagram } from '../src/components/ChapterDiagram';
import { TopicLearningGuide } from '../src/components/TopicLearningGuide';
import { PriceMovementVisual } from '../src/components/PriceMovementVisual';
import { Mentorship2026Diagram } from '../src/components/Mentorship2026Diagram';
import { FvgBlueprint } from '../src/components/FvgBlueprint';
import { MentorshipsView } from '../src/components/MentorshipsView';
import { chapterDiagrams } from '../src/data/chapters/diagrams';
import { chapterStoryHeadings } from '../src/data/chapterStories';
import {
  AlchemyIntent,
  AlchemyRisk,
  AlchemyTakeaways,
  AlchemyAuthor,
  AlchemyLimits,
  AlchemyGlossary,
  AlchemyVerification,
} from '../src/components/Mentorship2026AlchemyContext';
import { textbookChapters, originalTextbookChapters } from '../src/data/chaptersData';
import { mergedChapterIds } from '../src/data/curriculumPhase1';
import { curriculumQuiz } from '../src/data/curriculumQuizzes';
import { curriculumReview, chapterReviewRevision } from '../src/data/curriculumReview';
import { SilverLessonContent } from '../src/components/SilverLessonContent';
import { silverLessonDates, silverLessonDocument, silverLessonScope } from '../src/data/chapters/silverBulletLesson';
import { BreakDocumentContent } from '../src/components/BreakDocumentContent';
import { breakDates, breakDocuments, breakReviewScope } from '../src/data/chapters/breakDocuments';
import { StructureDocumentContent } from '../src/components/StructureDocumentContent';
import { structureRoomDates, structureDocument, structureReviewScope } from '../src/data/chapters/structureDocument';
import { SwingDocumentContent } from '../src/components/SwingDocumentContent';
import { swingDates, swingDocument } from '../src/data/chapters/swingDocument';
import { LiquidityDocumentContent, LiquidityRelatedLinks } from '../src/components/LiquidityDocumentContent';
import { liquidityDates, liquidityDocument } from '../src/data/chapters/liquidityDocument';
import { OrderBookContent, OrderBookRelatedLinks } from '../src/components/OrderBookContent';
import { orderBookDates, orderBookDocument } from '../src/data/chapters/orderBookLesson';
import { MarketMakerContent, MarketMakerRelatedLinks } from '../src/components/MarketMakerContent';
import { marketMakerDates, marketMakerDocument } from '../src/data/chapters/marketMakerLesson';
import { Model2022Content, Model2022RelatedLinks } from '../src/components/Model2022Content';
import { model2022Dates, model2022Document } from '../src/data/chapters/model2022Lesson';
import { OteContent, OteRelatedLinks } from '../src/components/OteContent';
import { oteDates, oteDocument } from '../src/data/chapters/oteLesson';
import { HtfLiquidityContent, HtfLiquidityRelatedLinks } from '../src/components/HtfLiquidityContent';
import { htfLiquidityDates, htfLiquidityDocument } from '../src/data/chapters/htfLiquidityLesson';
import { DolContent, DolRelatedLinks } from '../src/components/DolContent';
import { drawOnLiquidityDates, drawOnLiquidityDocument } from '../src/data/chapters/drawOnLiquidityLesson';
import { TurtleSoupContent, TurtleSoupRelatedLinks } from '../src/components/TurtleSoupContent';
import { turtleSoupDates, turtleSoupDocument } from '../src/data/chapters/turtleSoupLesson';
import { LiquidityRunContent, LiquidityRunRelatedLinks } from '../src/components/LiquidityRunContent';
import { liquidityRunDates, liquidityRunDocument } from '../src/data/chapters/liquidityRunLesson';
import { BslSslContent, BslSslRelatedLinks } from '../src/components/BslSslContent';
import { bslSslDates, bslSslDocument } from '../src/data/chapters/bslSslLesson';
import { EqhEqlContent, EqhEqlRelatedLinks } from '../src/components/EqhEqlContent';
import { eqhEqlDates, eqhEqlDocument } from '../src/data/chapters/eqhEqlLesson';
import { SweepHuntContent, SweepHuntRelatedLinks } from '../src/components/SweepHuntContent';
import { sweepHuntDates, sweepHuntDocument } from '../src/data/chapters/sweepHuntLesson';
import { TrendRangeContent, TrendRangeRelatedLinks } from '../src/components/TrendRangeContent';
import { trendRangeDates, trendRangeDocument } from '../src/data/chapters/trendRangeLesson';
import { MssContent, MssRelatedLinks } from '../src/components/MssContent';
import { mssDates, mssDocument } from '../src/data/chapters/mssLesson';
import { BosChochMssContent, BosChochMssRelatedLinks } from '../src/components/BosChochMssContent';
import { bosChochMssDates, bosChochMssDocument } from '../src/data/chapters/bosChochMssLesson';
import { DealingRangeContent, DealingRangeRelatedLinks } from '../src/components/DealingRangeContent';
import { dealingRangeDates, dealingRangeDocument } from '../src/data/chapters/dealingRangeLesson';
import { RdrbContent, RdrbRelatedLinks } from '../src/components/RdrbContent';
import { rdrbDates, rdrbDocument } from '../src/data/chapters/rdrbLesson';
import { PdArrayContent, PdArrayRelatedLinks } from '../src/components/PdArrayContent';
import { pdArrayDates, pdArrayDocument } from '../src/data/chapters/pdArrayLesson';
import { SuspensionReaperContent, SuspensionReaperRelatedLinks } from '../src/components/SuspensionReaperContent';
import { suspensionReaperDates, suspensionReaperDocument } from '../src/data/chapters/suspensionReaperLesson';
import { MitigationDocumentContent, MitigationRelatedLinks } from '../src/components/MitigationDocumentContent';
import { mitigationDates, mitigationDocument } from '../src/data/chapters/mitigationDocument';
import { fvgDocumentDates, fvgDocument } from '../src/data/chapters/fvgDocument';
import { FvgDocumentContent } from '../src/components/FvgDocumentContent';
import { priceMovementDates, priceMovementLesson } from '../src/data/chapters/priceMovementLesson';
import { PriceMovementContent } from '../src/components/PriceMovementContent';
import { BreakerBlockContent, BreakerBlockRelatedLinks } from '../src/components/BreakerBlockContent';
import { breakerBlockDates, breakerBlockDocument } from '../src/data/chapters/breakerBlockLesson';
import { OrderBlockLessonContent, OrderBlockRelatedLinks } from '../src/components/OrderBlockLessonContent';
import { orderBlockDates, orderBlockDocument } from '../src/data/chapters/orderBlockLesson';
import { VenomLessonContent, VenomRelatedLinks } from '../src/components/VenomLessonContent';
import { venomModelDates, venomModelDocument } from '../src/data/chapters/venomModelLesson';
import { BreadButterLessonContent, BreadButterRelatedLinks } from '../src/components/BreadButterLessonContent';
import { breadButterDates, breadButterDocument } from '../src/data/chapters/breadButterLesson';
import { OrderMatchingContent, OrderMatchingRelatedLinks } from '../src/components/OrderMatchingContent';
import { orderMatchingDates, orderMatchingDocument } from '../src/data/chapters/orderMatchingLesson';
import { DisplacementContent, DisplacementRelatedLinks } from '../src/components/DisplacementContent';
import { displacementDates, displacementDocument } from '../src/data/chapters/displacementLesson';
import { CandlestickBasicsContent, CandlestickBasicsRelatedLinks } from '../src/components/CandlestickBasicsContent';
import { candlestickBasicsDates, candlestickBasicsDocument } from '../src/data/chapters/candlestickBasicsLesson';
import { FeedDifferencesContent, FeedDifferencesRelatedLinks } from '../src/components/FeedDifferencesContent';
import { feedDifferencesDates, feedDifferencesDocument } from '../src/data/chapters/feedDifferencesLesson';
import { ChartSetupContent, ChartSetupRelatedLinks } from '../src/components/ChartSetupContent';
import { chartSetupDates, chartSetupDocument } from '../src/data/chapters/chartSetupLesson';
import { SickSisterLessonContent, SickSisterRelatedLinks } from '../src/components/SickSisterLessonContent';
import { sickSisterDates, sickSisterDocument } from '../src/data/chapters/sickSisterLesson';
import { ImbalanceRebalancingContent, ImbalanceRebalancingRelatedLinks } from '../src/components/ImbalanceRebalancingContent';
import { imbalanceRebalancingDates, imbalanceRebalancingDocument } from '../src/data/chapters/imbalanceRebalancingLesson';
import { VolumeImbalanceContent, VolumeImbalanceRelatedLinks } from '../src/components/VolumeImbalanceContent';
import { volumeImbalanceDates, volumeImbalanceDocument } from '../src/data/chapters/volumeImbalanceLesson';
import { InverseFvgContent, InverseFvgRelatedLinks } from '../src/components/InverseFvgContent';
import { inverseFvgDates, inverseFvgDocument } from '../src/data/chapters/inverseFvgLesson';
import { PdArraysComparedContent, PdArraysComparedRelatedLinks } from '../src/components/PdArraysComparedContent';
import { pdArraysComparedDates, pdArraysComparedDocument } from '../src/data/chapters/pdArraysComparedLesson';
import { TradingSessionsContent, TradingSessionsRelatedLinks } from '../src/components/TradingSessionsContent';
import { tradingSessionsDates, tradingSessionsDocument } from '../src/data/chapters/tradingSessionsLesson';
import { KillZonesContent, KillZonesRelatedLinks } from '../src/components/KillZonesContent';
import { killZonesDates, killZonesDocument } from '../src/data/chapters/killZonesLesson';
import { AsianLondonContent, AsianLondonRelatedLinks } from '../src/components/AsianLondonContent';
import { asianLondonDates, asianLondonDocument } from '../src/data/chapters/asianLondonLesson';
import { NyLunchAfternoonContent, NyLunchAfternoonRelatedLinks } from '../src/components/NyLunchAfternoonContent';
import { nyLunchAfternoonDates, nyLunchAfternoonDocument } from '../src/data/chapters/nyLunchAfternoonLesson';
import { TopDownAnalysisContent, TopDownAnalysisRelatedLinks } from '../src/components/TopDownAnalysisContent';
import { topDownAnalysisDates, topDownAnalysisDocument } from '../src/data/chapters/topDownAnalysisLesson';
import { DailyBiasContent, DailyBiasRelatedLinks } from '../src/components/DailyBiasContent';
import { dailyBiasDates, dailyBiasDocument } from '../src/data/chapters/dailyBiasLesson';
import { TimeframeSelectionContent, TimeframeSelectionRelatedLinks } from '../src/components/TimeframeSelectionContent';
import { timeframeSelectionDates, timeframeSelectionDocument } from '../src/data/chapters/timeframeSelectionLesson';
import { IpdaLookbacksContent, IpdaLookbacksRelatedLinks } from '../src/components/IpdaLookbacksContent';
import { ipdaLookbacksDates, ipdaLookbacksDocument } from '../src/data/chapters/ipdaLookbacksLesson';
import { ChainOfCustodyContent, ChainOfCustodyRelatedLinks } from '../src/components/ChainOfCustodyContent';
import { chainOfCustodyDates, chainOfCustodyDocument } from '../src/data/chapters/chainOfCustodyLesson';
import { SmtDivergenceContent, SmtDivergenceRelatedLinks } from '../src/components/SmtDivergenceContent';
import { smtDivergenceDates, smtDivergenceDocument } from '../src/data/chapters/smtDivergenceLesson';
import { StdDevProjectionsContent, StdDevProjectionsRelatedLinks } from '../src/components/StdDevProjectionsContent';
import { stdDevProjectionsDates, stdDevProjectionsDocument } from '../src/data/chapters/stdDevProjectionsLesson';
import { MarketAlchemyContent, MarketAlchemyRelatedLinks } from '../src/components/MarketAlchemyContent';
import { marketAlchemyDates, marketAlchemyDocument } from '../src/data/chapters/marketAlchemyLesson';
import { MarketNarrativeContent, MarketNarrativeRelatedLinks } from '../src/components/MarketNarrativeContent';
import { marketNarrativeDates, marketNarrativeDocument } from '../src/data/chapters/marketNarrativeLesson';
import { CotReportsContent, CotReportsRelatedLinks } from '../src/components/CotReportsContent';
import { cotReportsDates, cotReportsDocument } from '../src/data/chapters/cotReportsLesson';
import { InducementContent, InducementRelatedLinks } from '../src/components/InducementContent';
import { inducementDates, inducementDocument } from '../src/data/chapters/inducementLesson';
import { OpeningRangeContent, OpeningRangeRelatedLinks } from '../src/components/OpeningRangeContent';
import { openingRangeDates, openingRangeDocument } from '../src/data/chapters/openingRangeLesson';
import { FirstPresentedFvgContent, FirstPresentedFvgRelatedLinks } from '../src/components/FirstPresentedFvgContent';
import { firstPresentedFvgDates, firstPresentedFvgDocument } from '../src/data/chapters/firstPresentedFvgLesson';
import { PremarketRangeContent, PremarketRangeRelatedLinks } from '../src/components/PremarketRangeContent';
import { premarketRangeDates, premarketRangeDocument } from '../src/data/chapters/premarketRangeLesson';
import { OpeningGapsContent, OpeningGapsRelatedLinks } from '../src/components/OpeningGapsContent';
import { openingGapsDates, openingGapsDocument } from '../src/data/chapters/openingGapsLesson';
import { WeeklyProfileContent, WeeklyProfileRelatedLinks } from '../src/components/WeeklyProfileContent';
import { weeklyProfileDates, weeklyProfileDocument } from '../src/data/chapters/weeklyProfileLesson';
import { WeeklyProfilesContent, WeeklyProfilesRelatedLinks } from '../src/components/WeeklyProfilesContent';
import { weeklyProfilesDates, weeklyProfilesDocument } from '../src/data/chapters/weeklyProfilesLesson';
import { DailyProfilesContent, DailyProfilesRelatedLinks } from '../src/components/DailyProfilesContent';
import { dailyProfilesDates, dailyProfilesDocument } from '../src/data/chapters/dailyProfilesLesson';
import { TimePriceGridsContent, TimePriceGridsRelatedLinks } from '../src/components/TimePriceGridsContent';
import { timePriceGridsDates, timePriceGridsDocument } from '../src/data/chapters/timePriceGridsLesson';
import { QuarterlyTheoryContent, QuarterlyTheoryRelatedLinks } from '../src/components/QuarterlyTheoryContent';
import { quarterlyTheoryDates, quarterlyTheoryDocument } from '../src/data/chapters/quarterlyTheoryLesson';
import { IntradayMacrosContent, IntradayMacrosRelatedLinks } from '../src/components/IntradayMacrosContent';
import { intradayMacrosDates, intradayMacrosDocument } from '../src/data/chapters/intradayMacrosLesson';
import { IntermarketYieldsContent, IntermarketYieldsRelatedLinks } from '../src/components/IntermarketYieldsContent';
import { intermarketYieldsDates, intermarketYieldsDocument } from '../src/data/chapters/intermarketYieldsLesson';
import { CandleRangeTheoryContent, CandleRangeTheoryRelatedLinks } from '../src/components/CandleRangeTheoryContent';
import { candleRangeTheoryDates, candleRangeTheoryDocument } from '../src/data/chapters/candleRangeTheoryLesson';
import { EntryModelAnatomyContent, EntryModelAnatomyRelatedLinks } from '../src/components/EntryModelAnatomyContent';
import { entryModelAnatomyDates, entryModelAnatomyDocument } from '../src/data/chapters/entryModelAnatomyLesson';
import { JudasSwingContent, JudasSwingRelatedLinks } from '../src/components/JudasSwingContent';
import { judasSwingDates, judasSwingDocument } from '../src/data/chapters/judasSwingLesson';
import { UnicornModelContent, UnicornModelRelatedLinks } from '../src/components/UnicornModelContent';
import { unicornModelDates, unicornModelDocument } from '../src/data/chapters/unicornModelLesson';
import { RiskManagementContent, RiskManagementRelatedLinks } from '../src/components/RiskManagementContent';
import { riskManagementDates, riskManagementDocument } from '../src/data/chapters/riskManagementLesson';
import { RiskRewardExpectancyContent, RiskRewardExpectancyRelatedLinks } from '../src/components/RiskRewardExpectancyContent';
import { riskRewardExpectancyDates, riskRewardExpectancyDocument } from '../src/data/chapters/riskRewardExpectancyLesson';
import { StopPlacementContent, StopPlacementRelatedLinks } from '../src/components/StopPlacementContent';
import { stopPlacementDates, stopPlacementDocument } from '../src/data/chapters/stopPlacementLesson';
import { TradeManagementContent, TradeManagementRelatedLinks } from '../src/components/TradeManagementContent';
import { tradeManagementDates, tradeManagementDocument } from '../src/data/chapters/tradeManagementLesson';
import { SmallAccountsContent, SmallAccountsRelatedLinks } from '../src/components/SmallAccountsContent';
import { smallAccountsDates, smallAccountsDocument } from '../src/data/chapters/smallAccountsLesson';
import { MarketConditionsContent, MarketConditionsRelatedLinks } from '../src/components/MarketConditionsContent';
import { marketConditionsDates, marketConditionsDocument } from '../src/data/chapters/marketConditionsLesson';
import { TradingPsychologyContent, TradingPsychologyRelatedLinks } from '../src/components/TradingPsychologyContent';
import { tradingPsychologyDates, tradingPsychologyDocument } from '../src/data/chapters/tradingPsychologyLesson';
import { PatienceDisciplineContent, PatienceDisciplineRelatedLinks } from '../src/components/PatienceDisciplineContent';
import { patienceDisciplineDates, patienceDisciplineDocument } from '../src/data/chapters/patienceDisciplineLesson';
import { TradingPlanContent, TradingPlanRelatedLinks } from '../src/components/TradingPlanContent';
import { tradingPlanDates, tradingPlanDocument } from '../src/data/chapters/tradingPlanLesson';
import { WeeklyPrepRoutineContent, WeeklyPrepRoutineRelatedLinks } from '../src/components/WeeklyPrepRoutineContent';
import { weeklyPrepRoutineDates, weeklyPrepRoutineDocument } from '../src/data/chapters/weeklyPrepRoutineLesson';
import { TradeJournalingContent, TradeJournalingRelatedLinks } from '../src/components/TradeJournalingContent';
import { tradeJournalingDates, tradeJournalingDocument } from '../src/data/chapters/tradeJournalingLesson';
import { BacktestingStudyContent, BacktestingStudyRelatedLinks } from '../src/components/BacktestingStudyContent';
import { backtestingStudyDates, backtestingStudyDocument } from '../src/data/chapters/backtestingStudyLesson';
import { BeginnerStudyPlanContent, BeginnerStudyPlanRelatedLinks } from '../src/components/BeginnerStudyPlanContent';
import { beginnerStudyPlanDates, beginnerStudyPlanDocument } from '../src/data/chapters/beginnerStudyPlanLesson';
import { GoldTradingContent, GoldTradingRelatedLinks } from '../src/components/GoldTradingContent';
import { goldTradingDates, goldTradingDocument } from '../src/data/chapters/goldTradingLesson';
import { NqEsPlaybookContent, NqEsPlaybookRelatedLinks } from '../src/components/NqEsPlaybookContent';
import { nqEsPlaybookDates, nqEsPlaybookDocument } from '../src/data/chapters/nqEsPlaybookLesson';
import { ForexPairsStudyContent, ForexPairsStudyRelatedLinks } from '../src/components/ForexPairsStudyContent';
import { forexPairsStudyDates, forexPairsStudyDocument } from '../src/data/chapters/forexPairsStudyLesson';
import { CryptoBtcApplicationContent, CryptoBtcApplicationRelatedLinks } from '../src/components/CryptoBtcApplicationContent';
import { cryptoBtcApplicationDates, cryptoBtcApplicationDocument } from '../src/data/chapters/cryptoBtcApplicationLesson';
import { MultiAssetAnalysisContent, MultiAssetAnalysisRelatedLinks } from '../src/components/MultiAssetAnalysisContent';
import { multiAssetAnalysisDates, multiAssetAnalysisDocument } from '../src/data/chapters/multiAssetAnalysisLesson';
import { EnigmaReaperContent, EnigmaReaperRelatedLinks } from '../src/components/EnigmaReaperContent';
import { enigmaReaperDates, enigmaReaperDocument } from '../src/data/chapters/enigmaReaperLesson';
import { ObsidianModelContent, ObsidianModelRelatedLinks } from '../src/components/ObsidianModelContent';
import { obsidianModelDates, obsidianModelDocument } from '../src/data/chapters/obsidianModelLesson';
import { IntradayScalpingContent, IntradayScalpingRelatedLinks } from '../src/components/IntradayScalpingContent';
import { intradayScalpingDates, intradayScalpingDocument } from '../src/data/chapters/intradayScalpingLesson';
import { WeeklyRangeExpansionContent, WeeklyRangeExpansionRelatedLinks } from '../src/components/WeeklyRangeExpansionContent';
import { weeklyRangeExpansionDates, weeklyRangeExpansionDocument } from '../src/data/chapters/weeklyRangeExpansionLesson';
import { SwingPositionCotContent, SwingPositionCotRelatedLinks } from '../src/components/SwingPositionCotContent';
import { swingPositionCotDates, swingPositionCotDocument } from '../src/data/chapters/swingPositionCotLesson';
import { PrecisionOsokContent, PrecisionOsokRelatedLinks } from '../src/components/PrecisionOsokContent';
import { precisionOsokDates, precisionOsokDocument } from '../src/data/chapters/precisionOsokLesson';
import { NewsVolatilityContent, NewsVolatilityRelatedLinks } from '../src/components/NewsVolatilityContent';
import { newsVolatilityDates, newsVolatilityDocument } from '../src/data/chapters/newsVolatilityLesson';
import { WeeklyOptionsContent, WeeklyOptionsRelatedLinks } from '../src/components/WeeklyOptionsContent';
import { weeklyOptionsDates, weeklyOptionsDocument } from '../src/data/chapters/weeklyOptionsLesson';

registerLegacyChapterSupport({
  getChapter: (id) => textbookChapters.find((c) => c.id === id),
  getAbsorbedChapters: (chapterId) =>
    originalTextbookChapters.filter((c) => mergedChapterIds[c.id] === chapterId),
  getQuiz: (chapterId) => {
    const ch = textbookChapters.find((c) => c.id === chapterId);
    return ch ? curriculumQuiz(ch, originalTextbookChapters) : [];
  },
  getReview: (chapter) => {
    const full = textbookChapters.find((c) => c.id === chapter.id) ?? ({ id: chapter.id, slug: chapter.slug } as typeof textbookChapters[number]);
    return curriculumReview(full);
  },
  getReviewRevision: (id) => chapterReviewRevision(id),
  getDiagramSteps: (id) => chapterDiagrams[id === 28 ? 32 : id]?.steps ?? [],
});

registerDeliverySupport(deliverySupport);

registerChapterWidgets({
  ChapterQuiz,
  DeliveryLessonFigure,
  DeliveryLessonSupport,
  Mentorship2025Replay,
  AlchemyIntent,
  AlchemyRisk,
  AlchemyTakeaways,
  AlchemyAuthor,
  AlchemyLimits,
  AlchemyGlossary,
  AlchemyVerification,
  ChapterDiagram,
  TopicLearningGuide,
  PriceMovementVisual,
  Mentorship2026Diagram,
  FvgBlueprint,
  MentorshipsView,
  storyHeadings: chapterStoryHeadings,
});

registerChapterModule(1064, {
  Content: SilverLessonContent,
  dates: silverLessonDates,
  tocSections: silverLessonDocument.sections.map((sec, i) => ({
    id: `1064.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: `rr-section-${i}`,
  })),
  quickAnswer: silverLessonDocument.quickAnswer,
  reviewScope: silverLessonScope,
});
registerChapterModule(9, {
  Content: (props) => createElement(BreakDocumentContent, { topic: 'bos', ...props }),
  dates: breakDates,
  tocSections: breakDocuments.bos.sections.map((sec, i) => ({
    id: `9.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: `rr-section-${i}`,
  })),
  quickAnswer: breakDocuments.bos.quickAnswer,
  reviewScope: breakReviewScope,
});
registerChapterModule(10, {
  Content: (props) => createElement(BreakDocumentContent, { topic: 'choch', ...props }),
  dates: breakDates,
  tocSections: breakDocuments.choch.sections.map((sec, i) => ({
    id: `10.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: `rr-section-${i}`,
  })),
  quickAnswer: breakDocuments.choch.quickAnswer,
  reviewScope: breakReviewScope,
});
registerChapterModule(1010, { Content: StructureDocumentContent, dates: structureRoomDates, tocSections: structureDocument.sections.map((sec, i) => ({ id: `1010.toc.${sec.number}`, title: sec.title, stableAnchor: `rr-section-${i}` })), quickAnswer: structureDocument.quickAnswer, reviewScope: structureReviewScope });
registerChapterModule(7, { Content: SwingDocumentContent, dates: swingDates, tocSections: swingDocument.sections.map((sec, i) => ({ id: `7.toc.${sec.number}`, title: sec.title, stableAnchor: `rr-section-${i}` })), quickAnswer: swingDocument.quickAnswer });
registerChapterModule(4, { Content: LiquidityDocumentContent, RelatedLinks: LiquidityRelatedLinks, dates: liquidityDates, tocSections: liquidityDocument.sections.map((sec, i) => ({ id: `4.toc.${sec.number}`, title: sec.title, stableAnchor: `rr-section-${i}` })), quickAnswer: liquidityDocument.quickAnswer });
registerChapterModule(3, { Content: OrderBookContent, RelatedLinks: OrderBookRelatedLinks, dates: orderBookDates, tocSections: orderBookDocument.sections.map((sec, i) => ({ id: `3.toc.${sec.number}`, title: sec.title, stableAnchor: `rr-section-${i}` })), quickAnswer: orderBookDocument.quickAnswer });
registerChapterModule(33, {
  Content: MarketMakerContent,
  RelatedLinks: MarketMakerRelatedLinks,
  dates: marketMakerDates,
  tocSections: marketMakerDocument.sections.map((sec, i) => ({
    id: `33.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: `rr-section-${i}`,
  })),
  quickAnswer: marketMakerDocument.quickAnswer,
});
registerChapterModule(36, {
  Content: Model2022Content,
  RelatedLinks: Model2022RelatedLinks,
  dates: model2022Dates,
  tocSections: model2022Document.sections.map((sec, i) => ({
    id: `36.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: `rr-section-${i}`,
  })),
  quickAnswer: model2022Document.quickAnswer,
});
registerChapterModule(55, {
  Content: SuspensionReaperContent,
  RelatedLinks: SuspensionReaperRelatedLinks,
  dates: suspensionReaperDates,
  tocSections: suspensionReaperDocument.sections.map((sec, i) => ({
    id: `55.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: `rr-section-${i}`,
  })),
  quickAnswer: suspensionReaperDocument.quickAnswer,
});
registerChapterModule(56, {
  Content: RdrbContent,
  RelatedLinks: RdrbRelatedLinks,
  dates: rdrbDates,
  tocSections: rdrbDocument.sections.map((sec, i) => ({
    id: `56.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: `rr-section-${i}`,
  })),
  quickAnswer: rdrbDocument.quickAnswer,
});
registerChapterModule(59, {
  Content: PdArrayContent,
  RelatedLinks: PdArrayRelatedLinks,
  dates: pdArrayDates,
  tocSections: pdArrayDocument.sections.map((sec, i) => ({
    id: `59.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: `rr-section-${i}`,
  })),
  quickAnswer: pdArrayDocument.quickAnswer,
});
registerChapterModule(60, {
  Content: TurtleSoupContent,
  RelatedLinks: TurtleSoupRelatedLinks,
  dates: turtleSoupDates,
  tocSections: turtleSoupDocument.sections.map((sec, i) => ({
    id: `60.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: `rr-section-${i}`,
  })),
  quickAnswer: turtleSoupDocument.quickAnswer,
});
registerChapterModule(18, {
  Content: LiquidityRunContent,
  RelatedLinks: LiquidityRunRelatedLinks,
  dates: liquidityRunDates,
  tocSections: liquidityRunDocument.sections.map((sec, i) => ({
    id: `18.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: `rr-section-${i}`,
  })),
  quickAnswer: liquidityRunDocument.quickAnswer,
});
registerChapterModule(1017, {
  Content: BslSslContent,
  RelatedLinks: BslSslRelatedLinks,
  dates: bslSslDates,
  tocSections: bslSslDocument.sections.map((sec, i) => ({
    id: `1017.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: `rr-section-${i}`,
  })),
  quickAnswer: bslSslDocument.quickAnswer,
});
registerChapterModule(1018, {
  Content: EqhEqlContent,
  RelatedLinks: EqhEqlRelatedLinks,
  dates: eqhEqlDates,
  tocSections: eqhEqlDocument.sections.map((sec, i) => ({
    id: `1018.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: `rr-section-${i}`,
  })),
  quickAnswer: eqhEqlDocument.quickAnswer,
});
registerChapterModule(1019, {
  Content: SweepHuntContent,
  RelatedLinks: SweepHuntRelatedLinks,
  dates: sweepHuntDates,
  tocSections: sweepHuntDocument.sections.map((sec, i) => ({
    id: `1019.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: `rr-section-${i}`,
  })),
  quickAnswer: sweepHuntDocument.quickAnswer,
});
registerChapterModule(1011, {
  Content: TrendRangeContent,
  RelatedLinks: TrendRangeRelatedLinks,
  dates: trendRangeDates,
  tocSections: trendRangeDocument.sections.map((sec, i) => ({
    id: `1011.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: `rr-section-${i}`,
  })),
  quickAnswer: trendRangeDocument.quickAnswer,
});
registerChapterModule(11, {
  Content: MssContent,
  RelatedLinks: MssRelatedLinks,
  dates: mssDates,
  tocSections: mssDocument.sections.map((sec, i) => ({
    id: `11.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: `rr-section-${i}`,
  })),
  quickAnswer: mssDocument.quickAnswer,
});
registerChapterModule(1015, {
  Content: BosChochMssContent,
  RelatedLinks: BosChochMssRelatedLinks,
  dates: bosChochMssDates,
  tocSections: bosChochMssDocument.sections.map((sec, i) => ({
    id: `1015.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: `rr-section-${i}`,
  })),
  quickAnswer: bosChochMssDocument.quickAnswer,
});
registerChapterModule(1016, {
  Content: DealingRangeContent,
  RelatedLinks: DealingRangeRelatedLinks,
  dates: dealingRangeDates,
  tocSections: dealingRangeDocument.sections.map((sec, i) => ({
    id: `1016.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: `rr-section-${i}`,
  })),
  quickAnswer: dealingRangeDocument.quickAnswer,
});
registerChapterModule(1023, {
  Content: DolContent,
  RelatedLinks: DolRelatedLinks,
  dates: drawOnLiquidityDates,
  tocSections: drawOnLiquidityDocument.sections.map((sec, i) => ({
    id: `1023.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: `rr-section-${i}`,
  })),
  quickAnswer: drawOnLiquidityDocument.quickAnswer,
});
registerChapterModule(1024, {
  Content: HtfLiquidityContent,
  RelatedLinks: HtfLiquidityRelatedLinks,
  dates: htfLiquidityDates,
  tocSections: htfLiquidityDocument.sections.map((sec, i) => ({
    id: `1024.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: `rr-section-${i}`,
  })),
  quickAnswer: htfLiquidityDocument.quickAnswer,
});
registerChapterModule(1034, {
  Content: OteContent,
  RelatedLinks: OteRelatedLinks,
  dates: oteDates,
  tocSections: oteDocument.sections.map((sec, i) => ({
    id: `1034.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: `rr-section-${i}`,
  })),
  quickAnswer: oteDocument.quickAnswer,
});
registerChapterModule(1031, { Content: MitigationDocumentContent, RelatedLinks: MitigationRelatedLinks, dates: mitigationDates, tocSections: mitigationDocument.sections.map((sec, i) => ({ id: `1031.toc.${sec.number}`, title: sec.title, stableAnchor: `rr-section-${i}` })), quickAnswer: mitigationDocument.quickAnswer });
registerChapterModule(1, { Content: PriceMovementContent, dates: priceMovementDates, tocSections: priceMovementLesson.sections.map((sec, i) => ({ id: `1.toc.${sec.id}`, title: sec.title[0], stableAnchor: `rr-section-${i}` })), quickAnswer: priceMovementLesson.quickAnswer[0] });
registerChapterModule(13, { Content: FvgDocumentContent, dates: fvgDocumentDates, tocSections: fvgDocument.sections.map((sec, i) => ({ id: `13.toc.${sec.number}`, title: sec.title, stableAnchor: `rr-section-${i}` })), quickAnswer: fvgDocument.quickAnswer });
registerChapterModule(15, {
  Content: OrderBlockLessonContent,
  RelatedLinks: OrderBlockRelatedLinks,
  dates: orderBlockDates,
  tocSections: orderBlockDocument.sections.map((sec, i) => ({
    id: `15.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.faqs?.length ? 'order-block-faq' : `rr-section-${i}`,
  })),
  quickAnswer: orderBlockDocument.quickAnswer,
});
registerChapterModule(16, {
  Content: BreakerBlockContent,
  RelatedLinks: BreakerBlockRelatedLinks,
  dates: breakerBlockDates,
  tocSections: breakerBlockDocument.sections.map((sec, i) => ({
    id: `16.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.faqs?.length ? 'breaker-block-faq' : `rr-section-${i}`,
  })),
  quickAnswer: breakerBlockDocument.quickAnswer,
});
registerChapterModule(53, {
  Content: VenomLessonContent,
  RelatedLinks: VenomRelatedLinks,
  dates: venomModelDates,
  tocSections: venomModelDocument.sections.map((sec, i) => ({
    id: `53.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.faqs?.length ? 'venom-model-faq' : `rr-section-${i}`,
  })),
  quickAnswer: venomModelDocument.quickAnswer,
});
registerChapterModule(45, {
  Content: BreadButterLessonContent,
  RelatedLinks: BreadButterRelatedLinks,
  dates: breadButterDates,
  tocSections: breadButterDocument.sections.map((sec, i) => ({
    id: `45.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.faqs?.length ? 'bread-butter-faq' : `rr-section-${i}`,
  })),
  quickAnswer: breadButterDocument.quickAnswer,
});
registerChapterModule(2, {
  Content: OrderMatchingContent,
  RelatedLinks: OrderMatchingRelatedLinks,
  dates: orderMatchingDates,
  tocSections: orderMatchingDocument.sections.map((sec, i) => ({
    id: `2.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.number === 9 ? 'order-matching-faq' : `rr-section-${i}`,
  })),
  quickAnswer: orderMatchingDocument.quickAnswer,
});
registerChapterModule(5, {
  Content: DisplacementContent,
  RelatedLinks: DisplacementRelatedLinks,
  dates: displacementDates,
  tocSections: displacementDocument.sections.map((sec, i) => ({
    id: `5.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.number === 8 ? 'displacement-faq' : `rr-section-${i}`,
  })),
  quickAnswer: displacementDocument.quickAnswer,
});
registerChapterModule(1006, {
  Content: CandlestickBasicsContent,
  RelatedLinks: CandlestickBasicsRelatedLinks,
  dates: candlestickBasicsDates,
  tocSections: candlestickBasicsDocument.sections.map((sec, i) => ({
    id: `1006.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.number === 8 ? 'candlestick-basics-faq' : `rr-section-${i}`,
  })),
  quickAnswer: candlestickBasicsDocument.quickAnswer,
});
registerChapterModule(1007, {
  Content: FeedDifferencesContent,
  RelatedLinks: FeedDifferencesRelatedLinks,
  dates: feedDifferencesDates,
  tocSections: feedDifferencesDocument.sections.map((sec, i) => ({
    id: `1007.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.number === 8 ? 'feed-differences-faq' : `rr-section-${i}`,
  })),
  quickAnswer: feedDifferencesDocument.quickAnswer,
});
registerChapterModule(1008, {
  Content: ChartSetupContent,
  RelatedLinks: ChartSetupRelatedLinks,
  dates: chartSetupDates,
  tocSections: chartSetupDocument.sections.map((sec, i) => ({
    id: `1008.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.number === 8 ? 'chart-setup-faq' : `rr-section-${i}`,
  })),
  quickAnswer: chartSetupDocument.quickAnswer,
});
registerChapterModule(57, {
  Content: SickSisterLessonContent,
  RelatedLinks: SickSisterRelatedLinks,
  dates: sickSisterDates,
  tocSections: sickSisterDocument.sections.map((sec) => ({
    id: `57.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.anchor,
  })),
  quickAnswer: sickSisterDocument.quickAnswer,
});
registerChapterModule(1025, {
  Content: ImbalanceRebalancingContent,
  RelatedLinks: ImbalanceRebalancingRelatedLinks,
  dates: imbalanceRebalancingDates,
  tocSections: imbalanceRebalancingDocument.sections.map((sec, i) => ({
    id: `1025.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.number === 9 ? 'imbalance-rebalancing-faq' : `rr-section-${i}`,
  })),
  quickAnswer: imbalanceRebalancingDocument.quickAnswer,
});
registerChapterModule(1027, {
  Content: VolumeImbalanceContent,
  RelatedLinks: VolumeImbalanceRelatedLinks,
  dates: volumeImbalanceDates,
  tocSections: volumeImbalanceDocument.sections.map((sec, i) => ({
    id: `1027.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.number === 9 ? 'volume-imbalance-faq' : `rr-section-${i}`,
  })),
  quickAnswer: volumeImbalanceDocument.quickAnswer,
});
registerChapterModule(14, {
  Content: InverseFvgContent,
  RelatedLinks: InverseFvgRelatedLinks,
  dates: inverseFvgDates,
  tocSections: inverseFvgDocument.sections.map((sec, i) => ({
    id: `14.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.number === 9 ? 'ifvg-faq' : `rr-section-${i}`,
  })),
  quickAnswer: inverseFvgDocument.quickAnswer,
});
registerChapterModule(1036, {
  Content: PdArraysComparedContent,
  RelatedLinks: PdArraysComparedRelatedLinks,
  dates: pdArraysComparedDates,
  tocSections: pdArraysComparedDocument.sections.map((sec, i) => ({
    id: `1036.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.number === 9 ? 'pd-arrays-compared-faq' : `rr-section-${i}`,
  })),
  quickAnswer: pdArraysComparedDocument.quickAnswer,
});
registerChapterModule(19, {
  Content: TradingSessionsContent,
  RelatedLinks: TradingSessionsRelatedLinks,
  dates: tradingSessionsDates,
  tocSections: tradingSessionsDocument.sections.map((sec, i) => ({
    id: `19.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.number === 9 ? 'trading-sessions-faq' : `rr-section-${i}`,
  })),
  quickAnswer: tradingSessionsDocument.quickAnswer,
});
registerChapterModule(1038, {
  Content: KillZonesContent,
  RelatedLinks: KillZonesRelatedLinks,
  dates: killZonesDates,
  tocSections: killZonesDocument.sections.map((sec, i) => ({
    id: `1038.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.number === 9 ? 'kill-zones-faq' : `rr-section-${i}`,
  })),
  quickAnswer: killZonesDocument.quickAnswer,
});
registerChapterModule(1039, {
  Content: AsianLondonContent,
  RelatedLinks: AsianLondonRelatedLinks,
  dates: asianLondonDates,
  tocSections: asianLondonDocument.sections.map((sec, i) => ({
    id: `1039.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.number === 9 ? 'asian-london-faq' : `rr-section-${i}`,
  })),
  quickAnswer: asianLondonDocument.quickAnswer,
});
registerChapterModule(61, {
  Content: NyLunchAfternoonContent,
  RelatedLinks: NyLunchAfternoonRelatedLinks,
  dates: nyLunchAfternoonDates,
  tocSections: nyLunchAfternoonDocument.sections.map((sec, i) => ({
    id: `61.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.anchorId ?? (sec.number === 14 ? 'ny-lunch-afternoon-faq' : `rr-section-${i}`),
  })),
  quickAnswer: nyLunchAfternoonDocument.quickAnswer,
});
registerChapterModule(22, {
  Content: TopDownAnalysisContent,
  RelatedLinks: TopDownAnalysisRelatedLinks,
  dates: topDownAnalysisDates,
  tocSections: topDownAnalysisDocument.sections.map((sec, i) => ({
    id: `22.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.number === 8 ? 'top-down-analysis-faq' : `rr-section-${i}`,
  })),
  quickAnswer: topDownAnalysisDocument.quickAnswer,
});
registerChapterModule(1052, {
  Content: DailyBiasContent,
  RelatedLinks: DailyBiasRelatedLinks,
  dates: dailyBiasDates,
  tocSections: dailyBiasDocument.sections.map((sec, i) => ({
    id: `1052.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.number === 7 ? 'daily-bias-faq' : `rr-section-${i}`,
  })),
  quickAnswer: dailyBiasDocument.quickAnswer,
});
registerChapterModule(39, {
  Content: TimeframeSelectionContent,
  RelatedLinks: TimeframeSelectionRelatedLinks,
  dates: timeframeSelectionDates,
  tocSections: timeframeSelectionDocument.sections.map((sec, i) => ({
    id: `39.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.number === 7 ? 'timeframe-selection-faq' : `rr-section-${i}`,
  })),
  quickAnswer: timeframeSelectionDocument.quickAnswer,
});
registerChapterModule(41, {
  Content: IpdaLookbacksContent,
  RelatedLinks: IpdaLookbacksRelatedLinks,
  dates: ipdaLookbacksDates,
  tocSections: ipdaLookbacksDocument.sections.map((sec, i) => ({
    id: `41.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.number === 8 ? 'ipda-lookbacks-faq' : `rr-section-${i}`,
  })),
  quickAnswer: ipdaLookbacksDocument.quickAnswer,
});
registerChapterModule(66, {
  Content: ChainOfCustodyContent,
  RelatedLinks: ChainOfCustodyRelatedLinks,
  dates: chainOfCustodyDates,
  tocSections: chainOfCustodyDocument.sections.map((sec, i) => ({
    id: `66.toc.${sec.number}`,
    title: sec.title,
    stableAnchor: sec.number === 9 ? 'chain-of-custody-faq' : `rr-section-${i}`,
  })),
  quickAnswer: chainOfCustodyDocument.quickAnswer,
});
registerChapterModule(26, {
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
});
registerChapterModule(1057, {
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
});
registerChapterModule(49, {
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
});
registerChapterModule(1059, {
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
});
registerChapterModule(42, {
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
});

registerChapterModule(1021, {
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
});

registerChapterModule(24, {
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
});

registerChapterModule(25, {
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
});

registerChapterModule(48, {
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
});

registerChapterModule(50, {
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
});

registerChapterModule(20, {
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
});

registerChapterModule(27, {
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
});

registerChapterModule(21, {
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
});

registerChapterModule(67, {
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
});

registerChapterModule(1049, {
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
});

registerChapterModule(1050, {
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
});

registerChapterModule(40, {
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
});

registerChapterModule(54, {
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
});

registerChapterModule(1063, {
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
});

registerChapterModule(1065, {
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
});

registerChapterModule(1066, {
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
});

registerChapterModule(1080, {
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
});

registerChapterModule(1081, {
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
});

registerChapterModule(1082, {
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
});

registerChapterModule(1083, {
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
});

registerChapterModule(38, {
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
});

registerChapterModule(37, {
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
});

registerChapterModule(1086, {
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
});

registerChapterModule(1087, {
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
});

registerChapterModule(1088, {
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
});

registerChapterModule(1089, {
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
});

registerChapterModule(64, {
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
});

registerChapterModule(70, {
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
});

registerChapterModule(47, {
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
});

registerChapterModule(23, {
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
});

registerChapterModule(1094, {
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
});

registerChapterModule(1095, {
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
});

registerChapterModule(1096, {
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
});

registerChapterModule(46, {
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
});

registerChapterModule(68, {
  Content: EnigmaReaperContent,
  RelatedLinks: EnigmaReaperRelatedLinks,
  dates: enigmaReaperDates,
  tocSections: [
    ...enigmaReaperDocument.sections.map((sec, i) => ({
      id: `68.toc.${sec.number}`,
      title: sec.title,
      stableAnchor: `rr-section-${i}`,
    })),
    { id: '68.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'enigma-reaper-faq' },
  ],
  quickAnswer: enigmaReaperDocument.quickAnswer,
});

registerChapterModule(69, {
  Content: ObsidianModelContent,
  RelatedLinks: ObsidianModelRelatedLinks,
  dates: obsidianModelDates,
  tocSections: [
    ...obsidianModelDocument.sections.map((sec, i) => ({
      id: `69.toc.${sec.number}`,
      title: sec.title,
      stableAnchor: `rr-section-${i}`,
    })),
    { id: '69.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'obsidian-model-faq' },
  ],
  quickAnswer: obsidianModelDocument.quickAnswer,
});

registerChapterModule(28, {
  Content: IntradayScalpingContent,
  RelatedLinks: IntradayScalpingRelatedLinks,
  dates: intradayScalpingDates,
  tocSections: [
    ...intradayScalpingDocument.sections.map((sec, i) => ({
      id: `28.toc.${sec.number}`,
      title: sec.title,
      stableAnchor: sec.anchorId || `rr-section-${i}`,
    })),
    { id: '28.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'intraday-scalping-faq' },
  ],
  quickAnswer: intradayScalpingDocument.quickAnswer,
});

registerChapterModule(29, {
  Content: WeeklyRangeExpansionContent,
  RelatedLinks: WeeklyRangeExpansionRelatedLinks,
  dates: weeklyRangeExpansionDates,
  tocSections: [
    ...weeklyRangeExpansionDocument.sections.map((sec, i) => ({
      id: `29.toc.${sec.number}`,
      title: sec.title,
      stableAnchor: `rr-section-${i}`,
    })),
    { id: '29.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'weekly-range-expansion-faq' },
  ],
  quickAnswer: weeklyRangeExpansionDocument.quickAnswer,
});

registerChapterModule(30, {
  Content: SwingPositionCotContent,
  RelatedLinks: SwingPositionCotRelatedLinks,
  dates: swingPositionCotDates,
  tocSections: [
    ...swingPositionCotDocument.sections.map((sec, i) => ({
      id: `30.toc.${sec.number}`,
      title: sec.title,
      stableAnchor: sec.anchorId || `rr-section-${i}`,
    })),
    { id: '30.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'swing-position-cot-faq' },
  ],
  quickAnswer: swingPositionCotDocument.quickAnswer,
});

registerChapterModule(34, {
  Content: PrecisionOsokContent,
  RelatedLinks: PrecisionOsokRelatedLinks,
  dates: precisionOsokDates,
  tocSections: [
    ...precisionOsokDocument.sections.map((sec, i) => ({
      id: `34.toc.${sec.number}`,
      title: sec.title,
      stableAnchor: `rr-section-${i}`,
    })),
    { id: '34.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'precision-osok-faq' },
  ],
  quickAnswer: precisionOsokDocument.quickAnswer,
});

registerChapterModule(62, {
  Content: NewsVolatilityContent,
  RelatedLinks: NewsVolatilityRelatedLinks,
  dates: newsVolatilityDates,
  tocSections: [
    ...newsVolatilityDocument.sections.map((sec, i) => ({
      id: `62.toc.${sec.number}`,
      title: sec.title,
      stableAnchor: sec.anchorId || `rr-section-${i}`,
    })),
    { id: '62.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'news-volatility-faq' },
  ],
  quickAnswer: newsVolatilityDocument.quickAnswer,
});

registerChapterModule(63, {
  Content: WeeklyOptionsContent,
  RelatedLinks: WeeklyOptionsRelatedLinks,
  dates: weeklyOptionsDates,
  tocSections: [
    ...weeklyOptionsDocument.sections.map((sec, i) => ({
      id: `63.toc.${sec.number}`,
      title: sec.title,
      stableAnchor: `rr-section-${i}`,
    })),
    { id: '63.toc.faq', title: 'Frequently Asked Questions', stableAnchor: 'weekly-options-faq' },
  ],
  quickAnswer: weeklyOptionsDocument.quickAnswer,
});
