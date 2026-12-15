import {localizeSilverLessonDocument} from './silver-lesson-localized';
import {silverLessonPath} from '../src/data/chapters/silverBulletLesson';
import {silverLessonTranslations} from '../src/data/chapters/silverLessonTranslations';
import {localizeBreakDocument} from './break-localized-document';
import {breakTranslations} from '../src/data/chapters/breakTranslations';
import {breakPaths} from '../src/data/chapters/breakDocuments';
import {localizeStructureDocument} from './structure-localized-document';
import {structureTranslations} from '../src/data/chapters/structureTranslations';
import {structurePath} from '../src/data/chapters/structureDocument';
import {localizeSwingDocument} from './swing-localized-document';
import {swingTranslations} from '../src/data/chapters/swingTranslations';
import {swingPath} from '../src/data/chapters/swingDocument';
import {localizeLiquidityDocument} from './liquidity-localized-document';
import {liquidityTranslations} from '../src/data/chapters/liquidityTranslations';
import {liquidityPath} from '../src/data/chapters/liquidityDocument';
import {localizeOrderBookDocument} from './order-book-localized';
import {orderBookTranslations} from '../src/data/chapters/orderBookTranslations';
import {orderBookPath} from '../src/data/chapters/orderBookLesson';
import {localizeMarketMakerDocument} from './market-maker-localized';
import {marketMakerTranslations} from '../src/data/chapters/marketMakerTranslations';
import {marketMakerPath} from '../src/data/chapters/marketMakerLesson';
import {localizeModel2022Document} from './model-2022-localized';
import {model2022Translations} from '../src/data/chapters/model2022Translations';
import {model2022Path} from '../src/data/chapters/model2022Lesson';
import {localizeOteDocument} from './ote-localized';
import {oteTranslations} from '../src/data/chapters/oteTranslations';
import {otePath} from '../src/data/chapters/oteLesson';
import {localizeHtfLiquidityDocument} from './htf-liquidity-localized';
import {htfLiquidityTranslations} from '../src/data/chapters/htfLiquidityTranslations';
import {htfLiquidityPath} from '../src/data/chapters/htfLiquidityLesson';
import {localizeDolDocument} from './dol-localized';
import {drawOnLiquidityTranslations} from '../src/data/chapters/drawOnLiquidityTranslations';
import {drawOnLiquidityPath} from '../src/data/chapters/drawOnLiquidityLesson';
import {localizeTurtleSoupDocument} from './turtle-soup-localized';
import {turtleSoupTranslations} from '../src/data/chapters/turtleSoupTranslations';
import {turtleSoupPath} from '../src/data/chapters/turtleSoupLesson';
import {localizeLiquidityRunDocument} from './liquidity-run-localized';
import {liquidityRunTranslations} from '../src/data/chapters/liquidityRunTranslations';
import {liquidityRunPath} from '../src/data/chapters/liquidityRunLesson';
import {localizeBslSslDocument} from './bsl-ssl-localized';
import {bslSslTranslations} from '../src/data/chapters/bslSslTranslations';
import {bslSslPath} from '../src/data/chapters/bslSslLesson';
import {localizeEqhEqlDocument} from './eqh-eql-localized';
import {eqhEqlTranslations} from '../src/data/chapters/eqhEqlTranslations';
import {eqhEqlPath} from '../src/data/chapters/eqhEqlLesson';
import {localizeSweepHuntDocument} from './sweep-hunt-localized';
import {sweepHuntTranslations} from '../src/data/chapters/sweepHuntTranslations';
import {sweepHuntPath} from '../src/data/chapters/sweepHuntLesson';
import {localizeTrendRangeDocument} from './trend-range-localized';
import {trendRangeTranslations} from '../src/data/chapters/trendRangeTranslations';
import {trendRangePath} from '../src/data/chapters/trendRangeLesson';
import {localizeMssDocument} from './mss-localized';
import {mssTranslations} from '../src/data/chapters/mssTranslations';
import {mssPath} from '../src/data/chapters/mssLesson';
import {localizeBosChochMssDocument} from './bos-choch-mss-localized';
import {bosChochMssTranslations} from '../src/data/chapters/bosChochMssTranslations';
import {bosChochMssPath} from '../src/data/chapters/bosChochMssLesson';
import {localizeDealingRangeDocument} from './dealing-range-localized';
import {dealingRangeTranslations} from '../src/data/chapters/dealingRangeTranslations';
import {dealingRangePath} from '../src/data/chapters/dealingRangeLesson';
import {localizeRdrbDocument} from './rdrb-localized';
import {rdrbTranslations} from '../src/data/chapters/rdrbTranslations';
import {rdrbPath} from '../src/data/chapters/rdrbLesson';
import {localizePdArrayDocument} from './pd-array-localized';
import {pdArrayTranslations} from '../src/data/chapters/pdArrayTranslations';
import {pdArrayPath} from '../src/data/chapters/pdArrayLesson';
import {localizeSuspensionReaperDocument} from './suspension-reaper-localized';
import {suspensionReaperTranslations} from '../src/data/chapters/suspensionReaperTranslations';
import {suspensionReaperPath} from '../src/data/chapters/suspensionReaperLesson';
import {localizeBreakerBlockDocument} from './breaker-block-localized';
import {breakerBlockTranslations} from '../src/data/chapters/breakerBlockTranslations';
import {breakerBlockPath} from '../src/data/chapters/breakerBlockLesson';
import {localizeOrderBlockDocument} from './order-block-localized';
import {orderBlockTranslations} from '../src/data/chapters/orderBlockTranslations';
import {orderBlockPath} from '../src/data/chapters/orderBlockLesson';
import {localizeVenomModelDocument} from './venom-model-localized';
import {venomModelTranslations} from '../src/data/chapters/venomModelTranslations';
import {venomModelPath} from '../src/data/chapters/venomModelLesson';
import {localizeBreadButterDocument} from './bread-butter-localized';
import {breadButterTranslations} from '../src/data/chapters/breadButterTranslations';
import {breadButterPath} from '../src/data/chapters/breadButterLesson';
import {localizeOrderMatchingDocument} from './order-matching-localized';
import {orderMatchingTranslations} from '../src/data/chapters/orderMatchingTranslations';
import {orderMatchingPath} from '../src/data/chapters/orderMatchingLesson';
import {localizeDisplacementDocument} from './displacement-localized';
import {displacementTranslations} from '../src/data/chapters/displacementTranslations';
import {displacementPath} from '../src/data/chapters/displacementLesson';
import {localizeCandlestickBasicsDocument} from './candlestick-basics-localized';
import {candlestickBasicsTranslations} from '../src/data/chapters/candlestickBasicsTranslations';
import {candlestickBasicsPath} from '../src/data/chapters/candlestickBasicsLesson';
import {localizeFeedDifferencesDocument} from './feed-differences-localized';
import {feedDifferencesTranslations} from '../src/data/chapters/feedDifferencesTranslations';
import {feedDifferencesPath} from '../src/data/chapters/feedDifferencesLesson';
import {localizeChartSetupDocument} from './chart-setup-localized';
import {chartSetupTranslations} from '../src/data/chapters/chartSetupTranslations';
import {chartSetupPath} from '../src/data/chapters/chartSetupLesson';
import {localizeSickSisterDocument} from './sick-sister-localized';
import {sickSisterTranslations} from '../src/data/chapters/sickSisterTranslations';
import {sickSisterPath} from '../src/data/chapters/sickSisterLesson';
import {localizeImbalanceRebalancingDocument} from './imbalance-rebalancing-localized';
import {imbalanceRebalancingTranslations} from '../src/data/chapters/imbalanceRebalancingTranslations';
import {imbalanceRebalancingPath} from '../src/data/chapters/imbalanceRebalancingLesson';
import {localizeVolumeImbalanceDocument} from './volume-imbalance-localized';
import {volumeImbalanceTranslations} from '../src/data/chapters/volumeImbalanceTranslations';
import {volumeImbalancePath} from '../src/data/chapters/volumeImbalanceLesson';
import {localizeInverseFvgDocument} from './inverse-fvg-localized';
import {inverseFvgTranslations} from '../src/data/chapters/inverseFvgTranslations';
import {inverseFvgPath} from '../src/data/chapters/inverseFvgLesson';
import {localizePdArraysComparedDocument} from './pd-arrays-compared-localized';
import {pdArraysComparedTranslations} from '../src/data/chapters/pdArraysComparedTranslations';
import {pdArraysComparedPath} from '../src/data/chapters/pdArraysComparedLesson';
import {localizeTradingSessionsDocument} from './trading-sessions-localized';
import {tradingSessionsTranslations} from '../src/data/chapters/tradingSessionsTranslations';
import {tradingSessionsPath} from '../src/data/chapters/tradingSessionsLesson';
import {localizeKillZonesDocument} from './kill-zones-localized';
import {killZonesTranslations} from '../src/data/chapters/killZonesTranslations';
import {killZonesPath} from '../src/data/chapters/killZonesLesson';
import {localizeAsianLondonDocument} from './asian-london-localized';
import {asianLondonTranslations} from '../src/data/chapters/asianLondonTranslations';
import {asianLondonPath} from '../src/data/chapters/asianLondonLesson';
import {localizeNyLunchAfternoonDocument} from './ny-lunch-afternoon-localized';
import {nyLunchAfternoonTranslations} from '../src/data/chapters/nyLunchAfternoonTranslations';
import {nyLunchAfternoonPath} from '../src/data/chapters/nyLunchAfternoonLesson';
import {localizeTopDownAnalysisDocument} from './top-down-analysis-localized';
import {topDownAnalysisTranslations} from '../src/data/chapters/topDownAnalysisTranslations';
import {topDownAnalysisPath} from '../src/data/chapters/topDownAnalysisLesson';
import {localizeDailyBiasDocument} from './daily-bias-localized';
import {dailyBiasTranslations} from '../src/data/chapters/dailyBiasTranslations';
import {dailyBiasPath} from '../src/data/chapters/dailyBiasLesson';
import {localizeTimeframeSelectionDocument} from './timeframe-selection-localized';
import {timeframeSelectionTranslations} from '../src/data/chapters/timeframeSelectionTranslations';
import {timeframeSelectionPath} from '../src/data/chapters/timeframeSelectionLesson';
import {localizeIpdaLookbacksDocument} from './ipda-lookbacks-localized';
import {ipdaLookbacksTranslations} from '../src/data/chapters/ipdaLookbacksTranslations';
import {ipdaLookbacksPath} from '../src/data/chapters/ipdaLookbacksLesson';
import {localizeChainOfCustodyDocument} from './chain-of-custody-localized';
import {chainOfCustodyTranslations} from '../src/data/chapters/chainOfCustodyTranslations';
import {chainOfCustodyPath} from '../src/data/chapters/chainOfCustodyLesson';
import {localizeSmtDivergenceDocument} from './smt-divergence-localized';
import {smtDivergenceTranslations} from '../src/data/chapters/smtDivergenceTranslations';
import {smtDivergencePath} from '../src/data/chapters/smtDivergenceLesson';
import {localizeStdDevProjectionsDocument} from './std-dev-projections-localized';
import {stdDevProjectionsTranslations} from '../src/data/chapters/stdDevProjectionsTranslations';
import {stdDevProjectionsPath} from '../src/data/chapters/stdDevProjectionsLesson';
import {localizeMarketAlchemyDocument} from './market-alchemy-localized';
import {marketAlchemyTranslations} from '../src/data/chapters/marketAlchemyTranslations';
import {marketAlchemyPath} from '../src/data/chapters/marketAlchemyLesson';
import {localizeMarketNarrativeDocument} from './market-narrative-localized';
import {marketNarrativeTranslations} from '../src/data/chapters/marketNarrativeTranslations';
import {marketNarrativePath} from '../src/data/chapters/marketNarrativeLesson';
import {localizeCotReportsDocument} from './cot-reports-localized';
import {cotReportsTranslations} from '../src/data/chapters/cotReportsTranslations';
import {cotReportsPath} from '../src/data/chapters/cotReportsLesson';
import {localizeInducementDocument} from './inducement-localized';
import {inducementTranslations} from '../src/data/chapters/inducementTranslations';
import {inducementPath} from '../src/data/chapters/inducementLesson';
import {localizeOpeningRangeDocument} from './opening-range-localized';
import {openingRangeTranslations} from '../src/data/chapters/openingRangeTranslations';
import {openingRangePath} from '../src/data/chapters/openingRangeLesson';
import {localizeFirstPresentedFvgDocument} from './first-presented-fvg-localized';
import {firstPresentedFvgTranslations} from '../src/data/chapters/firstPresentedFvgTranslations';
import {firstPresentedFvgPath} from '../src/data/chapters/firstPresentedFvgLesson';
import {localizePremarketRangeDocument} from './premarket-range-localized';
import {premarketRangeTranslations} from '../src/data/chapters/premarketRangeTranslations';
import {premarketRangePath} from '../src/data/chapters/premarketRangeLesson';
import {localizeOpeningGapsDocument} from './opening-gaps-localized';
import {openingGapsTranslations} from '../src/data/chapters/openingGapsTranslations';
import {openingGapsPath} from '../src/data/chapters/openingGapsLesson';
import {localizeWeeklyProfileDocument} from './weekly-profile-localized';
import {weeklyProfileTranslations} from '../src/data/chapters/weeklyProfileTranslations';
import {weeklyProfilePath} from '../src/data/chapters/weeklyProfileLesson';
import {localizeWeeklyProfilesDocument} from './weekly-profiles-localized';
import {weeklyProfilesTranslations} from '../src/data/chapters/weeklyProfilesTranslations';
import {weeklyProfilesPath} from '../src/data/chapters/weeklyProfilesLesson';
import {localizeDailyProfilesDocument} from './daily-profiles-localized';
import {dailyProfilesTranslations} from '../src/data/chapters/dailyProfilesTranslations';
import {dailyProfilesPath} from '../src/data/chapters/dailyProfilesLesson';
import {localizeTimePriceGridsDocument} from './time-price-grids-localized';
import {timePriceGridsTranslations} from '../src/data/chapters/timePriceGridsTranslations';
import {timePriceGridsPath} from '../src/data/chapters/timePriceGridsLesson';
import {localizeQuarterlyTheoryDocument} from './quarterly-theory-localized';
import {quarterlyTheoryTranslations} from '../src/data/chapters/quarterlyTheoryTranslations';
import {quarterlyTheoryPath} from '../src/data/chapters/quarterlyTheoryLesson';
import {localizeIntradayMacrosDocument} from './intraday-macros-localized';
import {intradayMacrosTranslations} from '../src/data/chapters/intradayMacrosTranslations';
import {intradayMacrosPath} from '../src/data/chapters/intradayMacrosLesson';
import {localizeIntermarketYieldsDocument} from './intermarket-yields-localized';
import {intermarketYieldsTranslations} from '../src/data/chapters/intermarketYieldsTranslations';
import {intermarketYieldsPath} from '../src/data/chapters/intermarketYieldsLesson';
import {localizeCandleRangeTheoryDocument} from './candle-range-theory-localized';
import {candleRangeTheoryTranslations} from '../src/data/chapters/candleRangeTheoryTranslations';
import {candleRangeTheoryPath} from '../src/data/chapters/candleRangeTheoryLesson';
import {localizeEntryModelAnatomyDocument} from './entry-model-anatomy-localized';
import {entryModelAnatomyTranslations} from '../src/data/chapters/entryModelAnatomyTranslations';
import {entryModelAnatomyPath} from '../src/data/chapters/entryModelAnatomyLesson';
import {localizeJudasSwingDocument} from './judas-swing-localized';
import {judasSwingTranslations} from '../src/data/chapters/judasSwingTranslations';
import {judasSwingPath} from '../src/data/chapters/judasSwingLesson';
import {localizeUnicornModelDocument} from './unicorn-model-localized';
import {unicornModelTranslations} from '../src/data/chapters/unicornModelTranslations';
import {unicornModelPath} from '../src/data/chapters/unicornModelLesson';
import {localizeRiskManagementDocument} from './risk-management-localized';
import {riskManagementTranslations} from '../src/data/chapters/riskManagementTranslations';
import {riskManagementPath} from '../src/data/chapters/riskManagementLesson';
import {localizeRiskRewardExpectancyDocument} from './risk-reward-expectancy-localized';
import {riskRewardExpectancyTranslations} from '../src/data/chapters/riskRewardExpectancyTranslations';
import {riskRewardExpectancyPath} from '../src/data/chapters/riskRewardExpectancyLesson';
import {localizeStopPlacementDocument} from './stop-placement-localized';
import {stopPlacementTranslations} from '../src/data/chapters/stopPlacementTranslations';
import {stopPlacementPath} from '../src/data/chapters/stopPlacementLesson';
import {localizeTradeManagementDocument} from './trade-management-localized';
import {tradeManagementTranslations} from '../src/data/chapters/tradeManagementTranslations';
import {tradeManagementPath} from '../src/data/chapters/tradeManagementLesson';
import {localizeSmallAccountsDocument} from './small-accounts-localized';
import {smallAccountsTranslations} from '../src/data/chapters/smallAccountsTranslations';
import {smallAccountsPath} from '../src/data/chapters/smallAccountsLesson';
import {localizeMarketConditionsDocument} from './market-conditions-localized';
import {marketConditionsTranslations} from '../src/data/chapters/marketConditionsTranslations';
import {marketConditionsPath} from '../src/data/chapters/marketConditionsLesson';
import {localizeTradingPsychologyDocument} from './trading-psychology-localized';
import {tradingPsychologyTranslations} from '../src/data/chapters/tradingPsychologyTranslations';
import {tradingPsychologyPath} from '../src/data/chapters/tradingPsychologyLesson';
import {localizePatienceDisciplineDocument} from './patience-discipline-localized';
import {patienceDisciplineTranslations} from '../src/data/chapters/patienceDisciplineTranslations';
import {patienceDisciplinePath} from '../src/data/chapters/patienceDisciplineLesson';
import {localizeTradingPlanDocument} from './trading-plan-localized';
import {tradingPlanTranslations} from '../src/data/chapters/tradingPlanTranslations';
import {tradingPlanPath} from '../src/data/chapters/tradingPlanLesson';
import {localizeWeeklyPrepRoutineDocument} from './weekly-prep-routine-localized';
import {weeklyPrepRoutineTranslations} from '../src/data/chapters/weeklyPrepRoutineTranslations';
import {weeklyPrepRoutinePath} from '../src/data/chapters/weeklyPrepRoutineLesson';
import {localizeTradeJournalingDocument} from './trade-journaling-localized';
import {tradeJournalingTranslations} from '../src/data/chapters/tradeJournalingTranslations';
import {tradeJournalingPath} from '../src/data/chapters/tradeJournalingLesson';
import {localizeBacktestingStudyDocument} from './backtesting-study-localized';
import {backtestingStudyTranslations} from '../src/data/chapters/backtestingStudyTranslations';
import {backtestingStudyPath} from '../src/data/chapters/backtestingStudyLesson';
import {localizeBeginnerStudyPlanDocument} from './beginner-study-plan-localized';
import {beginnerStudyPlanTranslations} from '../src/data/chapters/beginnerStudyPlanTranslations';
import {beginnerStudyPlanPath} from '../src/data/chapters/beginnerStudyPlanLesson';
import {localizeGoldTradingDocument} from './gold-trading-localized';
import {goldTradingTranslations} from '../src/data/chapters/goldTradingTranslations';
import {goldTradingPath} from '../src/data/chapters/goldTradingLesson';
import {localizeNqEsPlaybookDocument} from './nq-es-playbook-localized';
import {nqEsPlaybookTranslations} from '../src/data/chapters/nqEsPlaybookTranslations';
import {nqEsPlaybookPath} from '../src/data/chapters/nqEsPlaybookLesson';
import {localizeForexPairsStudyDocument} from './forex-pairs-study-localized';
import {forexPairsStudyTranslations} from '../src/data/chapters/forexPairsStudyTranslations';
import {forexPairsStudyPath} from '../src/data/chapters/forexPairsStudyLesson';
import {localizeCryptoBtcApplicationDocument} from './crypto-btc-application-localized';
import {cryptoBtcApplicationTranslations} from '../src/data/chapters/cryptoBtcApplicationTranslations';
import {cryptoBtcApplicationPath} from '../src/data/chapters/cryptoBtcApplicationLesson';
import {localizeMultiAssetAnalysisDocument} from './multi-asset-analysis-localized';
import {multiAssetAnalysisTranslations} from '../src/data/chapters/multiAssetAnalysisTranslations';
import {multiAssetAnalysisPath} from '../src/data/chapters/multiAssetAnalysisLesson';
import {localizeEnigmaReaperDocument} from './enigma-reaper-localized';
import {enigmaReaperTranslations} from '../src/data/chapters/enigmaReaperTranslations';
import {enigmaReaperPath} from '../src/data/chapters/enigmaReaperLesson';
import {localizeObsidianModelDocument} from './obsidian-model-localized';
import {obsidianModelTranslations} from '../src/data/chapters/obsidianModelTranslations';
import {obsidianModelPath} from '../src/data/chapters/obsidianModelLesson';
import {localizeIntradayScalpingDocument} from './intraday-scalping-localized';
import {intradayScalpingTranslations} from '../src/data/chapters/intradayScalpingTranslations';
import {intradayScalpingPath} from '../src/data/chapters/intradayScalpingLesson';
import {localizeWeeklyRangeExpansionDocument} from './weekly-range-expansion-localized';
import {weeklyRangeExpansionTranslations} from '../src/data/chapters/weeklyRangeExpansionTranslations';
import {weeklyRangeExpansionPath} from '../src/data/chapters/weeklyRangeExpansionLesson';
import {localizeSwingPositionCotDocument} from './swing-position-cot-localized';
import {swingPositionCotTranslations} from '../src/data/chapters/swingPositionCotTranslations';
import {swingPositionCotPath} from '../src/data/chapters/swingPositionCotLesson';
import {localizePrecisionOsokDocument} from './precision-osok-localized';
import {precisionOsokTranslations} from '../src/data/chapters/precisionOsokTranslations';
import {precisionOsokPath} from '../src/data/chapters/precisionOsokLesson';
import {localizeNewsVolatilityDocument} from './news-volatility-localized';
import {newsVolatilityTranslations} from '../src/data/chapters/newsVolatilityTranslations';
import {newsVolatilityPath} from '../src/data/chapters/newsVolatilityLesson';
import {localizeWeeklyOptionsDocument} from './weekly-options-localized';
import {weeklyOptionsTranslations} from '../src/data/chapters/weeklyOptionsTranslations';
import {weeklyOptionsPath} from '../src/data/chapters/weeklyOptionsLesson';
import {localizeMitigationDocument} from './mitigation-localized-document';
import {localizeFvgDocument} from './fvg-localized-document';
import {localizePriceMovementDocument} from './price-movement-localized-document';
import {practicePages} from '../src/data/practiceLoopContent';
import {practiceSchema} from '../src/utils/practiceSchema';
import {masterclassCollectionPage} from '../src/data/masterclassCategoryPages';
import {masterclassCollectionSchema} from '../src/utils/masterclassCollectionSchema';
import {primaryGlossaryRoute,glossaryMetadata,glossarySchema} from '../src/utils/glossaryReference';
import {chartLabHubSchema,CHARTLAB_HUB_PATH} from '../src/data/chartLabHub';
import {studyForPath} from '../src/data/chartLabRemainingContent';
import {remainingSchema} from '../src/data/chartLabRemainingSchema';
import {localizeMasterclassDocument} from './masterclass-localized-document';
import { isEnglishOnlyHistory, englishOnlyHistoryPaths } from '../src/data/history-paths';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { localizeHtml, addEnglishAlternates, addLanguageAlternates } from './localized-html';
import { languageAlternates, localizedHref, SITE_ORIGIN } from '../src/i18n/locale';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { t } from '../src/i18n/translate';
import { URDU_PUBLISHED } from '../src/i18n/release';
import { articles, articleImageKey } from '../src/data/articles';
import { StudySketchSvg } from '../src/components/articles/StudySketch';
import { SketchSvg } from '../src/components/articles/ArticleSketch';
import type { RouteMeta } from './prerender';
import { orderRedirectRules } from './redirect-rules';
import { replaceAuditedReadingRoot } from './audited-reading-document';
import { auditedReadingRoute } from '../src/utils/auditedReadingRoutes';
import { BREAKER_PATH } from '../src/data/breakerStudy';
import { breakerSchema } from '../src/data/breakerSchema';
import { SILVER_PATH } from '../src/data/silverBulletStudy';
import { silverSchema } from '../src/data/silverBulletSchema';

export function generateUrduPages(dist: string, routes: RouteMeta[]) {
  const preview = !URDU_PUBLISHED;
  if (preview && process.env.URDU_FULL_PREVIEW !== 'true') return;
  const urduCss = fs.readdirSync(path.join(dist, 'assets')).find(f => /^urdu-.*\.css$/.test(f));
  if (!urduCss) throw new Error('Missing emitted urdu-*.css asset');
  const urduCssLink = `<link rel="stylesheet" crossorigin href="/assets/${urduCss}">`;
  const bundlePath = path.resolve('outputs/practice-performance/latest/bundle.json');
  const bundleChunks: { file: string; entry: boolean; imports: string[]; modules: { id: string }[] }[] =
    fs.existsSync(bundlePath) ? JSON.parse(fs.readFileSync(bundlePath, 'utf8')) : [];
  const bundleByFile = new Map(bundleChunks.map(c => [c.file, c]));
  const urduPreloadsFor = (englishPath: string): string[] => {
    const deferredKind = auditedReadingRoute(englishPath);
    if (deferredKind && ['practice', 'chartlab', 'legacy-practice'].includes(deferredKind)) return [];
    const markers = ['src/i18n/runtime/shared.json'];
    const p = englishPath.replace(/\/?$/, '/');
    const lessonMatch = p.match(/^\/learn\/([^/]+)\/$/);
    if (p.startsWith('/curriculum/')) {
      markers.push('src/i18n/runtime/curriculum-directory.json');
    } else if (lessonMatch) {
      markers.push('src/i18n/runtime/chapter-common.json', `src/i18n/runtime/lessons/${lessonMatch[1]}.json`);
    } else if (p.startsWith('/tools/') || p.startsWith('/workbench/')) {
      markers.push('src/i18n/runtime/tools.json');
      if (p.startsWith('/tools/masterclass/')) markers.push('src/i18n/runtime/tools-masterclass.json');
      else if (p.startsWith('/tools/compare/')) markers.push('src/i18n/runtime/tools-glossary.json', 'src/i18n/runtime/glossary/compare.json');
      else if (p.startsWith('/tools/glossary/') || p.startsWith('/tools/concepts/')) {
        markers.push('src/i18n/runtime/tools-glossary.json');
        const catMatch = p.match(/^\/tools\/glossary\/([^/]+)\//);
        if (catMatch) markers.push(`src/i18n/runtime/glossary/${catMatch[1]}.json`);
      }
    } else if (p.startsWith('/articles/')) {
      markers.push('src/i18n/runtime/articles.json');
      const artMatch = p.match(/^\/articles\/([^/]+)\/$/);
      if (artMatch && artMatch[1] !== 'history') markers.push(`src/i18n/runtime/articles/${artMatch[1]}.json`);
    } else if (p.startsWith('/masood/')) {
      markers.push('src/i18n/runtime/masood.json');
      const lecMatch = p.match(/^\/masood\/lectures\/([^/]+)\/$/);
      if (lecMatch) markers.push(`src/i18n/runtime/masood/${lecMatch[1]}.json`);
    } else if (/^\/(?:about|privacy|terms|contact|disclaimer|adsense)\//.test(p)) {
      markers.push('src/i18n/runtime/publisher.json');
    }
    const files = new Set<string>();
    for (const c of bundleChunks) {
      if (
        !c.entry &&
        fs.existsSync(path.join(dist, c.file)) &&
        c.modules.some(m => {
          const id = m.id.replace(/\\/g, '/');
          return markers.some(marker => id.endsWith(marker));
        })
      ) {
        files.add(c.file);
      }
    }
    return [...files];
  };
  const withUrduHeadAssets = (doc: string, englishPath?: string) => {
    const tags: string[] = [];
    if (!doc.includes(`/assets/${urduCss}`)) tags.push(urduCssLink);
    if (englishPath) {
      for (const file of urduPreloadsFor(englishPath)) {
        if (!doc.includes(`/${file}`)) tags.push(`<link rel="modulepreload" crossorigin href="/${file}">`);
      }
    }
    return tags.length ? doc.replace('</head>', `  ${tags.join('\n    ')}\n  </head>`) : doc;
  };
  const available = new Set(routes.map(route => new URL(route.canonical).pathname));
  const missing = new Map<string, Set<string>>();
  const manifest = JSON.parse(fs.readFileSync(path.join(dist, 'seo-manifest.json'), 'utf8'));
  for (const route of routes) {
    const englishPath = new URL(route.canonical).pathname;
    const sourcePath = path.join(dist, route.outputPath);
    const source = fs.readFileSync(sourcePath, 'utf8');
    if (isEnglishOnlyHistory(englishPath)) {
      if (!preview) fs.writeFileSync(sourcePath, addLanguageAlternates(source, englishPath, !route.isNoindex));
      continue;
    }
    let html = localizeHtml(localizeWeeklyOptionsDocument(localizeNewsVolatilityDocument(localizePrecisionOsokDocument(localizeSwingPositionCotDocument(localizeWeeklyRangeExpansionDocument(localizeIntradayScalpingDocument(localizeObsidianModelDocument(localizeEnigmaReaperDocument(localizeMultiAssetAnalysisDocument(localizeCryptoBtcApplicationDocument(localizeForexPairsStudyDocument(localizeNqEsPlaybookDocument(localizeGoldTradingDocument(localizeBeginnerStudyPlanDocument(localizeBacktestingStudyDocument(localizeTradeJournalingDocument(localizeWeeklyPrepRoutineDocument(localizeTradingPlanDocument(localizePatienceDisciplineDocument(localizeTradingPsychologyDocument(localizeMarketConditionsDocument(localizeSmallAccountsDocument(localizeTradeManagementDocument(localizeStopPlacementDocument(localizeRiskRewardExpectancyDocument(localizeRiskManagementDocument(localizeUnicornModelDocument(localizeJudasSwingDocument(localizeEntryModelAnatomyDocument(localizeCandleRangeTheoryDocument(localizeIntermarketYieldsDocument(localizeIntradayMacrosDocument(localizeQuarterlyTheoryDocument(localizeTimePriceGridsDocument(localizeDailyProfilesDocument(localizeWeeklyProfilesDocument(localizeWeeklyProfileDocument(localizeOpeningGapsDocument(localizePremarketRangeDocument(localizeFirstPresentedFvgDocument(localizeOpeningRangeDocument(localizeInducementDocument(localizeCotReportsDocument(localizeMarketNarrativeDocument(localizeMarketAlchemyDocument(localizeStdDevProjectionsDocument(localizeSmtDivergenceDocument(localizeChainOfCustodyDocument(localizeIpdaLookbacksDocument(localizeTimeframeSelectionDocument(localizeDailyBiasDocument(localizeTopDownAnalysisDocument(localizeNyLunchAfternoonDocument(localizeAsianLondonDocument(localizeKillZonesDocument(localizeTradingSessionsDocument(localizePdArraysComparedDocument(localizeInverseFvgDocument(localizeVolumeImbalanceDocument(localizeImbalanceRebalancingDocument(localizeSickSisterDocument(localizeChartSetupDocument(localizeFeedDifferencesDocument(localizeCandlestickBasicsDocument(localizeDisplacementDocument(localizeOrderMatchingDocument(localizeBreadButterDocument(localizeVenomModelDocument(localizeOrderBlockDocument(localizeBreakerBlockDocument(localizeDealingRangeDocument(localizeBosChochMssDocument(localizeMssDocument(localizeTrendRangeDocument(localizeSweepHuntDocument(localizeEqhEqlDocument(localizeBslSslDocument(localizeLiquidityRunDocument(localizeTurtleSoupDocument(localizeDolDocument(localizeHtfLiquidityDocument(localizeSuspensionReaperDocument(localizePdArrayDocument(localizeRdrbDocument(localizeOteDocument(localizeModel2022Document(localizeMarketMakerDocument(localizeOrderBookDocument(localizeLiquidityDocument(localizeMitigationDocument(localizeFvgDocument(localizePriceMovementDocument(localizeMasterclassDocument(localizeSwingDocument(localizeStructureDocument(localizeSilverLessonDocument(localizeBreakDocument(source,englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath),englishPath), englishPath, englishPath===silverLessonPath?{...urdu,...silverLessonTranslations}:Object.values(breakPaths).includes(englishPath)?{...urdu,...breakTranslations}:englishPath===structurePath?{...urdu,...structureTranslations}:englishPath===swingPath?{...urdu,...swingTranslations}:englishPath===liquidityPath?{...urdu,...liquidityTranslations}:englishPath===orderBookPath?{...urdu,...orderBookTranslations}:englishPath===marketMakerPath?{...urdu,...marketMakerTranslations}:englishPath===model2022Path?{...urdu,...model2022Translations}:englishPath===otePath?{...urdu,...oteTranslations}:englishPath===htfLiquidityPath?{...urdu,...htfLiquidityTranslations}:englishPath===drawOnLiquidityPath?{...urdu,...drawOnLiquidityTranslations}:englishPath===turtleSoupPath?{...urdu,...turtleSoupTranslations}:englishPath===liquidityRunPath?{...urdu,...liquidityRunTranslations}:englishPath===bslSslPath?{...urdu,...bslSslTranslations}:englishPath===eqhEqlPath?{...urdu,...eqhEqlTranslations}:englishPath===sweepHuntPath?{...urdu,...sweepHuntTranslations}:englishPath===trendRangePath?{...urdu,...trendRangeTranslations}:englishPath===mssPath?{...urdu,...mssTranslations}:englishPath===bosChochMssPath?{...urdu,...bosChochMssTranslations}:englishPath===dealingRangePath?{...urdu,...dealingRangeTranslations}:englishPath===rdrbPath?{...urdu,...rdrbTranslations}:englishPath===pdArrayPath?{...urdu,...pdArrayTranslations}:englishPath===suspensionReaperPath?{...urdu,...suspensionReaperTranslations}:englishPath===breakerBlockPath?{...breakerBlockTranslations,...urdu}:englishPath===orderBlockPath?{...orderBlockTranslations,...urdu}:englishPath===venomModelPath?{...venomModelTranslations,...urdu}:englishPath===breadButterPath?{...breadButterTranslations,...urdu}:englishPath===sickSisterPath?{...sickSisterTranslations,...urdu}:englishPath===imbalanceRebalancingPath?{...imbalanceRebalancingTranslations,...urdu}:englishPath===volumeImbalancePath?{...volumeImbalanceTranslations,...urdu}:englishPath===inverseFvgPath?{...inverseFvgTranslations,...urdu}:englishPath===pdArraysComparedPath?{...pdArraysComparedTranslations,...urdu}:englishPath===tradingSessionsPath?{...tradingSessionsTranslations,...urdu}:englishPath===killZonesPath?{...killZonesTranslations,...urdu}:englishPath===asianLondonPath?{...asianLondonTranslations,...urdu}:englishPath===nyLunchAfternoonPath?{...nyLunchAfternoonTranslations,...urdu}:englishPath===topDownAnalysisPath?{...topDownAnalysisTranslations,...urdu}:englishPath===dailyBiasPath?{...dailyBiasTranslations,...urdu}:englishPath===timeframeSelectionPath?{...timeframeSelectionTranslations,...urdu}:englishPath===ipdaLookbacksPath?{...ipdaLookbacksTranslations,...urdu}:englishPath===chainOfCustodyPath?{...chainOfCustodyTranslations,...urdu}:englishPath===smtDivergencePath?{...smtDivergenceTranslations,...urdu}:englishPath===stdDevProjectionsPath?{...stdDevProjectionsTranslations,...urdu}:englishPath===marketAlchemyPath?{...marketAlchemyTranslations,...urdu}:englishPath===marketNarrativePath?{...marketNarrativeTranslations,...urdu}:englishPath===cotReportsPath?{...cotReportsTranslations,...urdu}:englishPath===inducementPath?{...inducementTranslations,...urdu}:englishPath===openingRangePath?{...openingRangeTranslations,...urdu}:englishPath===firstPresentedFvgPath?{...firstPresentedFvgTranslations,...urdu}:englishPath===premarketRangePath?{...premarketRangeTranslations,...urdu}:englishPath===openingGapsPath?{...openingGapsTranslations,...urdu}:englishPath===weeklyProfilePath?{...weeklyProfileTranslations,...urdu}:englishPath===weeklyProfilesPath?{...weeklyProfilesTranslations,...urdu}:englishPath===dailyProfilesPath?{...dailyProfilesTranslations,...urdu}:englishPath===timePriceGridsPath?{...timePriceGridsTranslations,...urdu}:englishPath===quarterlyTheoryPath?{...quarterlyTheoryTranslations,...urdu}:englishPath===intradayMacrosPath?{...intradayMacrosTranslations,...urdu}:englishPath===intermarketYieldsPath?{...intermarketYieldsTranslations,...urdu}:englishPath===candleRangeTheoryPath?{...candleRangeTheoryTranslations,...urdu}:englishPath===entryModelAnatomyPath?{...entryModelAnatomyTranslations,...urdu}:englishPath===judasSwingPath?{...judasSwingTranslations,...urdu}:englishPath===unicornModelPath?{...unicornModelTranslations,...urdu}:englishPath===riskManagementPath?{...riskManagementTranslations,...urdu}:englishPath===riskRewardExpectancyPath?{...riskRewardExpectancyTranslations,...urdu}:englishPath===stopPlacementPath?{...stopPlacementTranslations,...urdu}:englishPath===tradeManagementPath?{...tradeManagementTranslations,...urdu}:englishPath===smallAccountsPath?{...smallAccountsTranslations,...urdu}:englishPath===marketConditionsPath?{...marketConditionsTranslations,...urdu}:englishPath===tradingPsychologyPath?{...tradingPsychologyTranslations,...urdu}:englishPath===patienceDisciplinePath?{...patienceDisciplineTranslations,...urdu}:englishPath===tradingPlanPath?{...tradingPlanTranslations,...urdu}:englishPath===weeklyPrepRoutinePath?{...weeklyPrepRoutineTranslations,...urdu}:englishPath===tradeJournalingPath?{...tradeJournalingTranslations,...urdu}:englishPath===backtestingStudyPath?{...backtestingStudyTranslations,...urdu}:englishPath===beginnerStudyPlanPath?{...beginnerStudyPlanTranslations,...urdu}:englishPath===goldTradingPath?{...goldTradingTranslations,...urdu}:englishPath===nqEsPlaybookPath?{...nqEsPlaybookTranslations,...urdu}:englishPath===forexPairsStudyPath?{...forexPairsStudyTranslations,...urdu}:englishPath===cryptoBtcApplicationPath?{...cryptoBtcApplicationTranslations,...urdu}:englishPath===multiAssetAnalysisPath?{...multiAssetAnalysisTranslations,...urdu}:englishPath===enigmaReaperPath?{...enigmaReaperTranslations,...urdu}:englishPath===obsidianModelPath?{...obsidianModelTranslations,...urdu}:englishPath===intradayScalpingPath?{...intradayScalpingTranslations,...urdu}:englishPath===weeklyRangeExpansionPath?{...weeklyRangeExpansionTranslations,...urdu}:englishPath===swingPositionCotPath?{...swingPositionCotTranslations,...urdu}:englishPath===precisionOsokPath?{...precisionOsokTranslations,...urdu}:englishPath===newsVolatilityPath?{...newsVolatilityTranslations,...urdu}:englishPath===weeklyOptionsPath?{...weeklyOptionsTranslations,...urdu}:englishPath===orderMatchingPath?{...orderMatchingTranslations,...urdu}:englishPath===displacementPath?{...displacementTranslations,...urdu}:englishPath===candlestickBasicsPath?{...candlestickBasicsTranslations,...urdu}:englishPath===feedDifferencesPath?{...feedDifferencesTranslations,...urdu}:englishPath===chartSetupPath?{...chartSetupTranslations,...urdu}:urdu, { preview, indexable: !route.isNoindex, availablePaths: available, nativeReadingRoot: !!auditedReadingRoute(englishPath), onMissing(text) {
      if (!text) return;
      if (!missing.has(text)) missing.set(text, new Set());
      missing.get(text)!.add(englishPath);
    } });
    html = replaceAuditedReadingRoot(html, localizedHref(englishPath, 'ur'), route.heading);
    if(englishPath===BREAKER_PATH) html=html.replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/i,`<script type="application/ld+json">${JSON.stringify(breakerSchema('ur')).replace(/</g,'\\u003c')}</script>`);
    if(englishPath===CHARTLAB_HUB_PATH)html=html.replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/i,`<script type="application/ld+json">${JSON.stringify(chartLabHubSchema('ur')).replace(/</g,'\\u003c')}</script>`);
    const dedicated=studyForPath(englishPath);
    if(dedicated)html=html.replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/i,`<script type="application/ld+json">${JSON.stringify(remainingSchema(dedicated,'ur')).replace(/</g,'\\u003c')}</script>`);
    if(primaryGlossaryRoute(englishPath)){const meta=glossaryMetadata(englishPath,'ur');const tr=(value:string)=>t(value,'ur',urdu);html=html.replace(/<title>[\s\S]*?<\/title>/,'<title>'+tr(meta.title)+'</title>').replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*(")/g,(_all,a,b)=>a+tr(meta.description).replaceAll('&','&amp;').replaceAll('"','&quot;')+b).replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*(")/g,(_all,a,b)=>a+tr(meta.title).replaceAll('&','&amp;').replaceAll('"','&quot;')+b).replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/i,'<script type="application/ld+json">'+JSON.stringify(glossarySchema(englishPath,'ur',tr)).replace(/</g,'\\u003c')+'</script>');}
    if(masterclassCollectionPage(englishPath)){const tr=(v:string)=>t(v,'ur',urdu);html=html.replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/i,'<script type="application/ld+json">'+JSON.stringify(masterclassCollectionSchema(englishPath,'ur',tr)).replace(/</g,'\\u003c')+'</script>');}
    const practiceTool=englishPath==='/tools/delivery-suite/'?'delivery':englishPath==='/tools/backtest/'?'backtest':null;
    if(practiceTool)html=html.replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/i,'<script type="application/ld+json">'+JSON.stringify(practiceSchema(practiceTool,'ur')).replace(/</g,'\\u003c')+'</script>');
    const outputPath = path.posix.join('ur', route.outputPath);
    if(englishPath===SILVER_PATH) html=html.replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/i,`<script type="application/ld+json">${JSON.stringify(silverSchema('ur')).replace(/</g,'\\u003c')}</script>`);
    fs.mkdirSync(path.dirname(path.join(dist, outputPath)), { recursive: true });
    fs.writeFileSync(path.join(dist, outputPath), withUrduHeadAssets(html, englishPath));
    if (!preview) fs.writeFileSync(sourcePath, addEnglishAlternates(source, englishPath, !route.isNoindex));
    manifest.push({ path: localizedHref(englishPath, 'ur'), outputPath, title: primaryGlossaryRoute(englishPath)?t(glossaryMetadata(englishPath,'ur').title,'ur',urdu):t(route.title, 'ur', urdu), description: primaryGlossaryRoute(englishPath)?t(glossaryMetadata(englishPath,'ur').description,'ur',urdu):t(route.description, 'ur', urdu), indexable: !preview && !route.isNoindex, locale: 'ur' });
  }
  if (fs.existsSync(path.join(dist, '404.html'))) {
    const ur404Title = '404 - صفحہ موجود نہیں | LearnSMC';
    const ur404Description = 'مطلوبہ ٹریڈنگ باب، ماڈیول یا پریکٹس لیب ٹول موجود نہیں ہے۔ LearnSMC پر 97 ابواب پر مشتمل مکمل ادارہ جاتی نصاب دیکھیں۔';
    const ur404 = withUrduHeadAssets(
      localizeHtml(fs.readFileSync(path.join(dist, '404.html'), 'utf8'), '/404.html', urdu, { preview, indexable: false, availablePaths: available })
        .replaceAll(`${SITE_ORIGIN}/404.html`, `${SITE_ORIGIN}/ur/404.html`)
        .replaceAll(`${SITE_ORIGIN}/404"`, `${SITE_ORIGIN}/ur/404"`)
        .replace(/<title>[\s\S]*?<\/title>/, `<title>${ur404Title}</title>`)
        .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*(")/g, `$1${ur404Description}$2`)
        .replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*(")/g, `$1${ur404Title}$2`)
    );
    fs.writeFileSync(path.join(dist, 'ur/404.html'), ur404);
  }

  // Standalone cover SVGs cannot inherit the document font. Embed the local Urdu face.
  const font = fs.readFileSync('public/fonts/noto-naskh-arabic.woff2').toString('base64');
  for (const article of articles.filter(a=>!a.historyOrder)) {
    const svg = renderToStaticMarkup(<TranslationProvider locale="ur" catalog={urdu}>{article.visualSeries ? <StudySketchSvg series={article.visualSeries} /> : <SketchSvg kind={article.sketch} cover />}</TranslationProvider>);
    fs.writeFileSync(path.join(dist, `images/articles/${articleImageKey(article)}-ur.svg`), svg.replace(/(<svg[^>]*>)/, `$1<style>@font-face{font-family:'Noto Naskh Arabic';src:url(data:font/woff2;base64,${font}) format('woff2')}:root{--font-sans:'Noto Naskh Arabic',sans-serif}</style>`));
  }
  const feed = fs.readFileSync(path.join(dist, 'articles/feed.xml'), 'utf8');
  const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const translatedFeed = feed.replace(/<item>[\s\S]*?<\/item>/g, item => englishOnlyHistoryPaths.some(p => item.includes(`${SITE_ORIGIN}${p}`)) ? '' : item);
  const urduFeed = translatedFeed.replace(/<language>en<\/language>/, '<language>ur</language>')
    .replace(/<(title|description|category)>([\s\S]*?)<\/\1>/g, (_all, tag, text) => `<${tag}>${escape(t(text.replace(/&amp;/g, '&').replace(/&apos;/g, "'").replace(/&quot;/g, '"'), 'ur', urdu))}</${tag}>`)
    .replaceAll(`${SITE_ORIGIN}/articles/`, `${SITE_ORIGIN}/ur/articles/`);
  fs.writeFileSync(path.join(dist, 'ur/articles/feed.xml'), urduFeed);
  if (!preview) {
    const languages = '\n## Languages\n\nEnglish: https://learnsmc.xyz/\nUrdu: https://learnsmc.xyz/ur/\nUse the language switcher to open the equivalent page in either language.\n';
    fs.appendFileSync(path.join(dist, 'llms.txt'), languages);
    fs.appendFileSync(path.join(dist, 'llms-full.txt'), languages + '\n## Urdu page directory\n\n' + routes.filter(route => !route.isNoindex && !isEnglishOnlyHistory(new URL(route.canonical).pathname)).map(route => `- [${t(route.heading, 'ur', urdu)}](${SITE_ORIGIN + localizedHref(new URL(route.canonical).pathname, 'ur')}): ${t(route.description, 'ur', urdu)}`).join('\n') + '\n');
    const sitemapPath = path.join(dist, 'sitemap.xml');
    let sitemap = fs.readFileSync(sitemapPath, 'utf8').replace('<urlset ', '<urlset xmlns:xhtml="http://www.w3.org/1999/xhtml" ');
    const originals = [...sitemap.matchAll(/  <url>[\s\S]*?<\/url>/g)].map(match => match[0]);
    const localizedEntries: string[] = [];
    for (const entry of originals) {
      const englishUrl = entry.match(/<loc>([^<]+)<\/loc>/)![1];
      const pathname = new URL(englishUrl).pathname;
      const alternates = languageAlternates(pathname).map(a => `    <xhtml:link rel="alternate" hreflang="${a.language}" href="${a.href}" />`).join('\n');
      sitemap = sitemap.replace(entry, entry.replace('</url>', `${alternates}\n  </url>`));
      if(isEnglishOnlyHistory(pathname)) continue;
      localizedEntries.push(entry.replace(englishUrl, SITE_ORIGIN + localizedHref(pathname, 'ur')).replace('</url>', `${alternates}\n  </url>`));
    }
    sitemap = sitemap.replace('</urlset>', `${localizedEntries.join('\n')}\n</urlset>`);
    fs.writeFileSync(sitemapPath, sitemap);
    const redirectsPath = path.join(dist, '_redirects');
    const redirects = fs.readFileSync(redirectsPath, 'utf8');
    const localizedRedirects = redirects.split('\n').flatMap(line => {
      const parts = line.trim().split(/\s+/);
      if (parts.length !== 3 || !parts[0].startsWith('/') || !parts[1].startsWith('/')) return [];
      return [`/ur${parts[0]} ${localizedHref(parts[1], 'ur')} ${parts[2]}`];
    });
    fs.writeFileSync(redirectsPath, orderRedirectRules(`${redirects}\n# Urdu legacy aliases\n${localizedRedirects.join('\n')}\n# English-first history; no untranslated Urdu duplicates\n${englishOnlyHistoryPaths.map(p => `/ur${p} ${p} 302`).join('\n')}\n`));
  }
  fs.writeFileSync(path.join(dist, 'seo-manifest.json'), JSON.stringify(manifest, null, 2));
  fs.mkdirSync('outputs/urdu-localization', { recursive: true });
  fs.writeFileSync('outputs/urdu-localization/rendered-missing.json', JSON.stringify([...missing].map(([english, pages]) => ({ english, pages: [...pages] })), null, 2));
  const unchangedReferences = new Set(['LearnSMC', 'RDRB', 'MSS', 'FVG', 'FVGs', 'BOS', 'OTE', 'BSL', 'SSL', 'IFVG', 'BISI / SIBI', 'MSS / CHoCH', 'ATR', 'EQH', 'EQL', 'NQ LRLR', 'MVRV = 2', 'NUPL = 0.5']);
  const unresolved = [...missing.keys()].filter(text => !unchangedReferences.has(text) && !/^(?:https?:\/\/|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}$)/.test(text));
  if (!preview && unresolved.length) throw new Error(`Urdu publication stopped: ${unresolved.length} untranslated text segments. Review outputs/urdu-localization/rendered-missing.json.`);
  console.log(`Urdu ${preview ? 'noindex review' : 'public'} documents generated: ${routes.filter(route => !isEnglishOnlyHistory(new URL(route.canonical).pathname)).length}. Unmatched text segments require review: ${missing.size}.`);
}
