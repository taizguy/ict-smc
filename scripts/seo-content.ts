import './register-ssr-tools';
import {silverLessonDocument,silverLessonDates} from '../src/data/chapters/silverBulletLesson';
import {breakDocuments,breakDates,breakTopic} from '../src/data/chapters/breakDocuments';
import {structureDocument,structureChapter,structureDates} from '../src/data/chapters/structureDocument';
import {swingDocument,swingChapter,swingDates,swingPlain} from '../src/data/chapters/swingDocument';
import {liquidityDocument,liquidityChapter,liquidityDates} from '../src/data/chapters/liquidityDocument';
import {orderBookDocument,orderBookChapter,orderBookDates} from '../src/data/chapters/orderBookLesson';
import {marketMakerDocument,marketMakerChapter,marketMakerDates} from '../src/data/chapters/marketMakerLesson';
import {model2022Document,model2022Chapter,model2022Dates} from '../src/data/chapters/model2022Lesson';
import {oteDocument,oteChapter,oteDates} from '../src/data/chapters/oteLesson';
import {htfLiquidityDocument,htfLiquidityChapter,htfLiquidityDates} from '../src/data/chapters/htfLiquidityLesson';
import {drawOnLiquidityDocument,drawOnLiquidityChapter,drawOnLiquidityDates} from '../src/data/chapters/drawOnLiquidityLesson';
import {turtleSoupDocument,turtleSoupDates} from '../src/data/chapters/turtleSoupLesson';
import {liquidityRunDocument,liquidityRunDates} from '../src/data/chapters/liquidityRunLesson';
import {bslSslDocument,bslSslDates} from '../src/data/chapters/bslSslLesson';
import {eqhEqlDocument,eqhEqlDates} from '../src/data/chapters/eqhEqlLesson';
import {sweepHuntDocument,sweepHuntDates} from '../src/data/chapters/sweepHuntLesson';
import {trendRangeDocument,trendRangeDates} from '../src/data/chapters/trendRangeLesson';
import {mssDocument,mssDates} from '../src/data/chapters/mssLesson';
import {bosChochMssDocument,bosChochMssDates} from '../src/data/chapters/bosChochMssLesson';
import {dealingRangeDocument,dealingRangeDates} from '../src/data/chapters/dealingRangeLesson';
import {rdrbDocument,rdrbChapter,rdrbDates} from '../src/data/chapters/rdrbLesson';
import {pdArrayDocument,pdArrayChapter,pdArrayDates} from '../src/data/chapters/pdArrayLesson';
import {suspensionReaperDocument,suspensionReaperChapter,suspensionReaperDates} from '../src/data/chapters/suspensionReaperLesson';
import {mitigationDocument,mitigationChapter,mitigationDates} from '../src/data/chapters/mitigationDocument';
import {fvgDocument,fvgDocumentChapter,fvgDocumentDates} from '../src/data/chapters/fvgDocument';
import {breakerBlockDocument,breakerBlockDates} from '../src/data/chapters/breakerBlockLesson';
import {orderBlockDocument,orderBlockDates} from '../src/data/chapters/orderBlockLesson';
import {venomModelDocument,venomModelDates} from '../src/data/chapters/venomModelLesson';
import {breadButterDocument,breadButterDates} from '../src/data/chapters/breadButterLesson';
import {orderMatchingDocument,orderMatchingDates} from '../src/data/chapters/orderMatchingLesson';
import {displacementDocument,displacementDates} from '../src/data/chapters/displacementLesson';
import {candlestickBasicsDocument,candlestickBasicsDates} from '../src/data/chapters/candlestickBasicsLesson';
import {feedDifferencesDocument,feedDifferencesDates} from '../src/data/chapters/feedDifferencesLesson';
import {chartSetupDocument,chartSetupDates} from '../src/data/chapters/chartSetupLesson';
import {sickSisterDocument,sickSisterDates} from '../src/data/chapters/sickSisterLesson';
import {imbalanceRebalancingDocument,imbalanceRebalancingDates} from '../src/data/chapters/imbalanceRebalancingLesson';
import {volumeImbalanceDocument,volumeImbalanceDates} from '../src/data/chapters/volumeImbalanceLesson';
import {inverseFvgDocument,inverseFvgDates} from '../src/data/chapters/inverseFvgLesson';
import {pdArraysComparedDocument,pdArraysComparedDates} from '../src/data/chapters/pdArraysComparedLesson';
import {tradingSessionsDocument,tradingSessionsDates} from '../src/data/chapters/tradingSessionsLesson';
import {killZonesDocument,killZonesDates} from '../src/data/chapters/killZonesLesson';
import {asianLondonDocument,asianLondonDates} from '../src/data/chapters/asianLondonLesson';
import {nyLunchAfternoonDocument,nyLunchAfternoonDates} from '../src/data/chapters/nyLunchAfternoonLesson';
import {topDownAnalysisDocument,topDownAnalysisDates} from '../src/data/chapters/topDownAnalysisLesson';
import {dailyBiasDocument,dailyBiasDates} from '../src/data/chapters/dailyBiasLesson';
import {timeframeSelectionDocument,timeframeSelectionDates} from '../src/data/chapters/timeframeSelectionLesson';
import {ipdaLookbacksDocument,ipdaLookbacksDates} from '../src/data/chapters/ipdaLookbacksLesson';
import {chainOfCustodyDocument,chainOfCustodyDates} from '../src/data/chapters/chainOfCustodyLesson';
import {smtDivergenceDocument,smtDivergenceDates} from '../src/data/chapters/smtDivergenceLesson';
import {stdDevProjectionsDocument,stdDevProjectionsDates} from '../src/data/chapters/stdDevProjectionsLesson';
import {marketAlchemyDocument,marketAlchemyDates} from '../src/data/chapters/marketAlchemyLesson';
import {marketNarrativeDocument,marketNarrativeDates} from '../src/data/chapters/marketNarrativeLesson';
import {cotReportsDocument,cotReportsDates} from '../src/data/chapters/cotReportsLesson';
import {inducementDocument,inducementDates} from '../src/data/chapters/inducementLesson';
import {openingRangeDocument,openingRangeDates} from '../src/data/chapters/openingRangeLesson';
import {firstPresentedFvgDocument,firstPresentedFvgDates} from '../src/data/chapters/firstPresentedFvgLesson';
import {premarketRangeDocument,premarketRangeDates} from '../src/data/chapters/premarketRangeLesson';
import {openingGapsDocument,openingGapsDates} from '../src/data/chapters/openingGapsLesson';
import {weeklyProfileDocument,weeklyProfileDates} from '../src/data/chapters/weeklyProfileLesson';
import {weeklyProfilesDocument,weeklyProfilesDates} from '../src/data/chapters/weeklyProfilesLesson';
import {dailyProfilesDocument,dailyProfilesDates} from '../src/data/chapters/dailyProfilesLesson';
import {timePriceGridsDocument,timePriceGridsDates} from '../src/data/chapters/timePriceGridsLesson';
import {quarterlyTheoryDocument,quarterlyTheoryDates} from '../src/data/chapters/quarterlyTheoryLesson';
import {intradayMacrosDocument,intradayMacrosDates} from '../src/data/chapters/intradayMacrosLesson';
import {intermarketYieldsDocument,intermarketYieldsDates} from '../src/data/chapters/intermarketYieldsLesson';
import {candleRangeTheoryDocument,candleRangeTheoryDates} from '../src/data/chapters/candleRangeTheoryLesson';
import {entryModelAnatomyDocument,entryModelAnatomyDates} from '../src/data/chapters/entryModelAnatomyLesson';
import {judasSwingDocument,judasSwingDates} from '../src/data/chapters/judasSwingLesson';
import {unicornModelDocument,unicornModelDates} from '../src/data/chapters/unicornModelLesson';
import {riskManagementDocument,riskManagementDates} from '../src/data/chapters/riskManagementLesson';
import {riskRewardExpectancyDocument,riskRewardExpectancyDates} from '../src/data/chapters/riskRewardExpectancyLesson';
import {stopPlacementDocument,stopPlacementDates} from '../src/data/chapters/stopPlacementLesson';
import {tradeManagementDocument,tradeManagementDates} from '../src/data/chapters/tradeManagementLesson';
import {smallAccountsDocument,smallAccountsDates} from '../src/data/chapters/smallAccountsLesson';
import {marketConditionsDocument,marketConditionsDates} from '../src/data/chapters/marketConditionsLesson';
import {tradingPsychologyDocument,tradingPsychologyDates} from '../src/data/chapters/tradingPsychologyLesson';
import {patienceDisciplineDocument,patienceDisciplineDates} from '../src/data/chapters/patienceDisciplineLesson';
import {tradingPlanDocument,tradingPlanDates} from '../src/data/chapters/tradingPlanLesson';
import {weeklyPrepRoutineDocument,weeklyPrepRoutineDates} from '../src/data/chapters/weeklyPrepRoutineLesson';
import {tradeJournalingDocument,tradeJournalingDates} from '../src/data/chapters/tradeJournalingLesson';
import {backtestingStudyDocument,backtestingStudyDates} from '../src/data/chapters/backtestingStudyLesson';
import {beginnerStudyPlanDocument,beginnerStudyPlanDates} from '../src/data/chapters/beginnerStudyPlanLesson';
import {goldTradingDocument,goldTradingDates} from '../src/data/chapters/goldTradingLesson';
import {nqEsPlaybookDocument,nqEsPlaybookDates} from '../src/data/chapters/nqEsPlaybookLesson';
import {forexPairsStudyDocument,forexPairsStudyDates} from '../src/data/chapters/forexPairsStudyLesson';
import {cryptoBtcApplicationDocument,cryptoBtcApplicationDates} from '../src/data/chapters/cryptoBtcApplicationLesson';
import {multiAssetAnalysisDocument,multiAssetAnalysisDates} from '../src/data/chapters/multiAssetAnalysisLesson';
import {enigmaReaperDocument,enigmaReaperDates} from '../src/data/chapters/enigmaReaperLesson';
import {obsidianModelDocument,obsidianModelDates} from '../src/data/chapters/obsidianModelLesson';
import {intradayScalpingDocument,intradayScalpingDates} from '../src/data/chapters/intradayScalpingLesson';
import {weeklyRangeExpansionDocument,weeklyRangeExpansionDates} from '../src/data/chapters/weeklyRangeExpansionLesson';
import {swingPositionCotDocument,swingPositionCotDates} from '../src/data/chapters/swingPositionCotLesson';
import {precisionOsokDocument,precisionOsokDates} from '../src/data/chapters/precisionOsokLesson';
import {newsVolatilityDocument,newsVolatilityDates} from '../src/data/chapters/newsVolatilityLesson';
import {weeklyOptionsDocument,weeklyOptionsDates} from '../src/data/chapters/weeklyOptionsLesson';
import {priceMovementLesson,priceMovementPath,priceMovementDates} from '../src/data/chapters/priceMovementLesson';
import {curriculumTarget,curriculumMetadata,phase1ReviewedAt,mergedChapterIds} from '../src/data/curriculumPhase1';
import {publishedCurriculumChapters as activeCurriculumChapters} from '../src/data/chaptersData';
import {practicePages} from '../src/data/practiceLoopContent';
import {practiceSchema} from '../src/utils/practiceSchema';
import {masterclassCollectionPage} from '../src/data/masterclassCategoryPages';
import {masterclassCollectionSchema} from '../src/utils/masterclassCollectionSchema';
import {primaryGlossaryRoute,glossaryMetadata,glossarySchema} from '../src/utils/glossaryReference';
import {CHARTLAB_HUB_PATH} from '../src/data/chartLabHub';
import {studyForPath} from '../src/data/chartLabRemainingContent';
import { AuditedRouteBody } from '../src/components/AuditedRouteDocument';
import {MasterclassJournal,journalSchema} from '../src/components/MasterclassJournal';
import {masterclassJournalForPath} from '../src/utils/masterclassJournalRoutes';
import { MasoodLecturePage } from '../src/components/MasoodLecturePage';
import { auditedReadingRoute } from '../src/utils/auditedReadingRoutes';
import {MasterclassHub} from '../src/components/MasterclassHub';
import {masterclassHubPath,masterclassHubTitle,masterclassHubDescription,masterclassHubH1,masterclassHubLessons,masterclassHubFaqs} from '../src/data/masterclassHub';
import {getMasterclassUrl} from '../src/utils/workbenchToolRoutes';
import {alchemyDates} from '../src/data/chapters/marketAlchemyPilot';
import { lessonBreadcrumbs } from '../src/utils/lessonBreadcrumbs';
import { deliverySupport } from '../src/data/chapters/deliverySupport';
import { retiredGraphAliases } from '../src/utils/knowledgeGraphRoutes';
import { TERMS_SECTIONS, ABOUT_GUIDANCE, CONTACT_GUIDANCE, publisherPageRevision } from '../src/data/publisherPageCopy';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CurriculumReview } from '../src/components/CurriculumReview';
import { ChapterDiagram } from '../src/components/ChapterDiagram';
import { CheatSheetPage } from '../src/components/CheatSheetPage';
import { LearningFirstHome } from '../src/components/LearningFirstHome';
import { SearchFocusGuide } from '../src/components/SearchFocusGuide';
import { TopicLearningGuide, TopicJourneyLinks, GlossaryTopicLink } from '../src/components/TopicLearningGuide';
import { topicJourneys, topicJourneyRevision } from '../src/data/topicJourneys';
import { cornerstoneGlossaryRoutes, cornerstoneRevision } from '../src/data/cornerstoneGuides';
import { guidedChartRevision } from '../src/utils/guidedChartDrills';
import { focusPaths, searchFocusRevision, type SearchFocusKind } from '../src/data/searchFocus';
import { chapterIllustrationRevision } from '../src/data/chapters/diagrams';
import { ChapterQuiz } from '../src/components/ChapterQuiz';
import { ReviewedModelSource } from '../src/components/ReviewedModelSource';
import { reviewedModelSources } from '../src/data/reviewedModelSources';
import { MentorshipsView, MentorshipsTeaser } from '../src/components/MentorshipsView';
import { mentorshipTracks, mentorshipPath } from '../src/data/mentorshipTracks';
import { curriculumReview, curriculumReviewDate, chapterReviewRevision } from '../src/data/curriculumReview';
import { isEpisodeOrVideoSource, type CurriculumSource } from '../src/data/curriculumSources';

const safeCitations = (sources: CurriculumSource[]) => {
  const filtered = sources.filter(
    (s) =>
      !isEpisodeOrVideoSource(s) &&
      !/youtube\.com\/watch|youtu\.be\/|playlist\?list=|Episode\s+\d+|Mentorship\s+—\s+Episode/i.test(`${s.title} ${s.url}`),
  );
  const list =
    filtered.length > 0
      ? filtered
      : [{ title: 'Editorial policy', url: 'https://learnsmc.xyz/about/#editorial-policy' }];
  return list.map((source) => ({ '@type': 'CreativeWork', name: source.title, url: source.url }));
};
import { searchTitle, searchDescription, conciseHeading, studyTopics } from '../src/utils/searchMetadata';
import { toolStudyGuide } from '../src/utils/toolStudyGuides';
import { correctToolDocument } from './tools-content';
import { BREAKER_PATH } from '../src/data/breakerStudy';
import { SILVER_PATH } from '../src/data/silverBulletStudy';
import { textbookChapters } from '../src/data/chaptersData';
import { masoodPlaylistsData } from '../src/data/masoodData';
import { contextualFragments, relatedChapters } from '../src/utils/contextualLinks';
import { topicClusters } from '../src/utils/topicClusters';
import { publisher, lessonAuthor, financialDisclaimer, authorContact, authorProfileRevision } from '../src/utils/publisher';
import { conceptComparisons } from '../src/data/comparisonsData';
import { getComparisonSlug } from '../src/utils/workbenchToolRoutes';
import type { RouteMeta } from './prerender';

export const escape = (value: unknown) => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]!));
export function renderContextualText(text: string, path: string) {
  return contextualFragments(text, path).map(f => f.href
    ? `<a href="${escape(f.href)}">${escape(f.text)}</a>` : escape(f.text)).join('');
}
const link = (path: string, text: string) => `<a href="${escape(path)}">${escape(text)}</a>`;
const list = (items: string[]) => `<ul>${items.map(s => `<li>${s}</li>`).join('')}</ul>`;
const section = (title: string, content: string) => `<section><h2>${escape(title)}</h2>${content}</section>`;
const notice = `<aside class="ymyl-disclaimer" aria-label="Financial education and risk notice" style="margin-top:2rem;padding:1.25rem;border:1px solid #a97829;border-radius:8px;background:#ffffff"><h2>Financial education and risk notice</h2><p>${escape(financialDisclaimer)}</p>${link('/disclaimer/', 'Full risk disclosure')}</aside>`;
const byline = `<p>Written study notes by ${link('/about/#author', lessonAuthor.name)}. Published independently by LearnSMC.</p>`;
const source = `<p>Video source: <a href="https://www.youtube.com/@TraderAbdullahMasood" rel="noopener noreferrer">Trader Abdullah Masood on YouTube</a>. Notes are independently written; the source educator is not the author or reviewer of these notes.</p>`;
const masoodLectureTopic = (lec: { id: string; title: string }) =>
  studyTopics[`/masood/lectures/${lec.id}/`] || conciseHeading(lec.title);

const masoodLectureWordCount = (lec: {
  shortSummary?: string;
  keyTakeaways?: string[];
  coreRules?: string[];
  tradingChecklist?: string[];
  commonMistakes?: string[];
  practicalExercise?: string;
  bilingualNotes?: string;
  practitionerNote?: string;
}) => {
  const wc = (s?: string) => (s ? s.trim().split(/\s+/).filter(Boolean).length : 0);
  const arrWc = (a?: string[]) => (a || []).reduce((sum, item) => sum + wc(item), 0);
  return (
    wc(lec.shortSummary) +
    arrWc(lec.keyTakeaways) +
    arrWc(lec.coreRules) +
    arrWc(lec.tradingChecklist) +
    arrWc(lec.commonMistakes) +
    wc(lec.practicalExercise) +
    wc(lec.bilingualNotes) +
    wc(lec.practitionerNote)
  );
};

function route(path: string, title: string, description: string, bodyHtml: string): RouteMeta {
  return { url: `https://learnsmc.xyz${path}`, canonical: `https://learnsmc.xyz${path}`,
    outputPath: `${path.slice(1)}index.html`, title: `${title} | LearnSMC`, description,
    heading: title, subheading: description, badge: 'Study guide', bodyHtml };
}

export const canonicalAliases: Record<string, string> = {
  ...retiredGraphAliases,
  '/tools/graph/': '/tools/knowledge-graph/',
  '/tools/dashboard/': '/tools/profile/',
  '/tools/ict-suite/': '/tools/delivery-suite/',
  '/tools/ict_suite/': '/tools/delivery-suite/',
  '/masood/lectures/': '/masood/',
  '/masood/bias_calc/': '/masood/bias-calculator/',
  '/masood/rules/': '/masood/golden-rules/',
};

export function prepareRoutes(routes: RouteMeta[]) {
  for(let i=routes.length-1;i>=0;i--)if(curriculumTarget(new URL(routes[i].canonical).pathname))routes.splice(i,1);
  const cheat = route('/resources/ict-smc-cheat-sheet/', 'Free ICT/SMC Glossary & Cheat Sheet PDF',
    'Download free English and Urdu ICT/SMC glossary PDFs with 20 definitions, original diagrams, risk examples and an observation checklist.',
    renderToStaticMarkup(createElement(CheatSheetPage, {staticOnly:true})));
  cheat.schemaJson = {'@type':'DigitalDocument',name:'ICT/SMC Glossary & Cheat Sheet',url:cheat.canonical,author:lessonAuthor,publisher,datePublished:'2026-10-20',dateModified:'2026-10-20',isAccessibleForFree:true,
    encoding:['en','ur'].map(language=>({'@type':'MediaObject',encodingFormat:'application/pdf',inLanguage:language,contentUrl:`https://learnsmc.xyz/downloads/learnsmc-ict-smc-cheat-sheet-${language}.pdf`}))};
  routes.push(cheat);
  const mentorshipHub = route('/curriculum/mentorships/', 'Compare ICT Mentorships & Study Paths',
    'Compare six ICT mentorships, choose a study path and find related lessons, original recordings, prerequisites and clearly stated review coverage.',
    renderToStaticMarkup(createElement(MentorshipsView, { embedded: true })));
  mentorshipHub.heading = 'Which ICT mentorship should I study?';
  mentorshipHub.schemaJson = { '@type':'CollectionPage', name:'ICT mentorship study paths', mainEntity:{ '@type':'ItemList', itemListElement:mentorshipTracks.map((track,index) => ({'@type':'ListItem',position:index+1,name:track.title,url:'https://learnsmc.xyz'+mentorshipPath(track.slug)})) } };
  routes.push(mentorshipHub, ...mentorshipTracks.map(track => {
    const page = route(mentorshipPath(track.slug), `${track.title}: Learning Path`,
      `Explore ${track.title} with related study notes, original source recordings, preparation guidance and review coverage.`,
      renderToStaticMarkup(createElement(MentorshipsView, { slug:track.slug, embedded:true })));
    page.heading = track.title;
    page.schemaJson = { '@type':'CollectionPage', name:track.title, about:track.focus, isAccessibleForFree:true, dateModified:'2026-10-19' };
    return page;
  }));
  for (const r of routes) {
    const old = new URL(r.canonical).pathname;
    if (canonicalAliases[old]) {
      r.canonical = r.url = `https://learnsmc.xyz${canonicalAliases[old]}`;
      r.outputPath = `${canonicalAliases[old].slice(1)}index.html`;
    }
  }
  routes.push(...topicClusters.map(cluster => route(`/curriculum/${cluster.slug}/`, cluster.part,
    `Study ${cluster.chapters.length} lessons in ${cluster.part.replace(/^Part [IVXLCDM]+ - /, '')}, with definitions, worked explanations and practice questions.`,
    (cluster.guidance.length ? section('How to use this learning path', [cluster.question,...cluster.guidance].map(p => `<p>${escape(p)}</p>`).join('')) : '') +
    section('Learning path', list(cluster.chapters.map(c => link(`/learn/${c.slug}/`, c.title)))) +
    cluster.chapters.map(c => section(c.title, renderToStaticMarkup(createElement(ChapterDiagram, { chapterId:c.id, thumbnail:true, staticOnly:true })) + `<p>${escape(c.summary[0])}</p>` + list(c.summary.slice(1).map(escape)) + link(`/learn/${c.slug}/`, 'Read the complete lesson'))).join(''))));
  routes.push(...masoodPlaylistsData.map(p => route(`/masood/playlists/${p.id}/`, `${p.badge} — Abdullah Masood lectures`,
    `${p.subtitle}. Browse ${p.lectures.length} Abdullah Masood video study guides with notes, exercises and source links.`,
    `<p>${escape(p.description)}</p><p>${escape(p.targetAudience)}</p>` + source +
    section('Before you start', list(p.prerequisites.map(escape))) +
    section('Lecture directory', list(p.lectures.map(l => link(`/masood/lectures/${l.id}/`, masoodLectureTopic(l))))) +
    p.lectures.map(l => section(masoodLectureTopic(l), `<p>${escape(l.shortSummary)}</p>` + list(l.keyTakeaways.map(escape)) + link(`/masood/lectures/${l.id}/`, 'Read the study notes'))).join(''))));
  const root = routes.find(r => r.canonical === 'https://learnsmc.xyz/curriculum/')!;
  root.bodyHtml = renderToStaticMarkup(createElement(MentorshipsTeaser)) + root.bodyHtml;
  root.bodyHtml += `<div class="static-diagram-directory">${activeCurriculumChapters.map(c => `<a href="/learn/${escape(c.slug)}/">${renderToStaticMarkup(createElement(ChapterDiagram, { chapterId:c.id, thumbnail:true, staticOnly:true }))}</a>`).join('')}</div>`;
  root.bodyHtml += section('Browse by topic', list(topicClusters.map(c => link(`/curriculum/${c.slug}/`, c.part))));

  const hub = routes.find(r => r.canonical === 'https://learnsmc.xyz/masood/')!;
  const lectures = masoodPlaylistsData.flatMap(p => p.lectures);
  hub.title = `Abdullah Masood ICT & SMC Lectures and Study Notes | LearnSMC`;
  hub.description = `Explore ${lectures.length} Abdullah Masood video study guides across ${masoodPlaylistsData.length} series: ICT, SMC, daily bias, trading psychology and risk management.`;
  hub.subheading = hub.description;
  hub.bodyHtml = source + masoodPlaylistsData.map(p => section(p.title,
    `<p>${escape(p.description)}</p>` + link(`/masood/playlists/${p.id}/`, `Browse all ${p.lectures.length} lectures`) +
    list(p.lectures.map(l => link(`/masood/lectures/${l.id}/`, masoodLectureTopic(l)))))).join('');

  for (const p of masoodPlaylistsData) for (const lec of p.lectures) {
    const path = `/masood/lectures/${lec.id}/`;
    const r = routes.find(r => r.canonical === `https://learnsmc.xyz${path}`)!;
    r.heading = masoodLectureTopic(lec);
    r.description = `${lec.shortSummary} Study notes, practice exercise and the original Abdullah Masood video.`;
    r.bodyHtml = renderToStaticMarkup(createElement(MasoodLecturePage,{lecture:lec}));
    if (lec.playlistType === 'syndicate' && masoodLectureWordCount(lec) < 350) {
      r.isNoindex = true;
    }
    r.schemaJson = {
      '@type': 'LearningResource', name: masoodLectureTopic(lec), description: lec.shortSummary,
      url: r.canonical, learningResourceType: 'Study notes', author: lessonAuthor, publisher,
      isPartOf: { '@type': 'CollectionPage', name: p.title, url: `https://learnsmc.xyz/masood/playlists/${p.id}/` },
      citation: { '@type': 'CreativeWork', name: lec.title, url: `https://www.youtube.com/watch?v=${lec.youtubeId}`,
        creator: { '@type': 'Person', name: 'Abdullah Masood', sameAs: ['https://www.youtube.com/@TraderAbdullahMasood'] } },
    };
  }

  const animations = routes.find(r => r.canonical.endsWith('/masood/animations/'))!;
  animations.bodyHtml += section('Animation study directory', list(lectures.filter(l => l.animationType).map(l =>
    `${link(`/masood/lectures/${l.id}/`, masoodLectureTopic(l))} — ${escape(l.shortSummary)}`)));
  const bias = routes.find(r => r.canonical.endsWith('/masood/bias-calculator/'))!;
  bias.bodyHtml += section('How to use the four inputs', list([
    'Choose a higher timeframe direction from the chart; choose unclear when evidence conflicts.',
    'Locate price inside the selected range. Premium and discount describe relative location, not a guarantee of reversal.',
    'Record whether a prior high or low has been swept. A sweep alone does not confirm a trade.',
    'Check upcoming economic releases. The output is a training heuristic, not a forecast or a validated probability.',
  ].map(escape))) + section('Study the underlying lessons', list(lectures.filter(l => /bias|news|premium/i.test(l.title)).map(l => link(`/masood/lectures/${l.id}/`, masoodLectureTopic(l)))));
  const rules = routes.find(r => r.canonical.endsWith('/masood/golden-rules/'))!;
  rules.bodyHtml += section('Source-linked rule study', list(lectures.filter(l => /risk|psychology|golden|rules/i.test(l.title)).map(l => `${link(`/masood/lectures/${l.id}/`, masoodLectureTopic(l))}: ${escape(l.shortSummary)}`)));

  const home = routes.find(r => r.canonical === 'https://learnsmc.xyz/')!;
  home.bodyHtml += section('What are ICT and Smart Money Concepts?', '<p>ICT stands for Inner Circle Trader, a trading education framework associated with Michael J. Huddleston. Smart Money Concepts is a broader collection of chart-reading terms covering market structure, liquidity, order blocks and price imbalances. LearnSMC explains these ideas as study frameworks. A chart pattern does not establish that a bank placed an order or that a future move is certain.</p>') +
    section('Choose a study path', '<p>Begin with market foundations in the curriculum, then study liquidity and market structure before entry patterns. Read a definition in the glossary, compare similar concepts, and use chart exercises to test whether you can identify the required conditions without looking ahead. The Abdullah Masood directory provides independently written notes and links to the original videos.</p>') +
    section('A practice example', '<p>If price moves above a previous high and returns below it, record it as a possible liquidity sweep. Do not assume that a reversal follows. Write down the timeframe, the prior range, the next structural level and the condition that would invalidate your interpretation. Compare the idea with a case where price continues higher. Use historical charts or a demo account, not money needed for living expenses.</p>') + byline + notice;
  root.bodyHtml += section('How to study a chapter', '<p>Read the definition first, identify its conditions on a historical chart, and record at least one example where the pattern fails. Hide future candles during practice to reduce hindsight bias. Keep observations separate from assumptions about institutional intent. Revisit market foundations whenever a later entry model depends on an unfamiliar term.</p>');
  for (const r of routes.filter(r => r.canonical.includes('/tools/compare/'))) {
    const selected = conceptComparisons.find(c => r.canonical.endsWith('/' + getComparisonSlug(c.id) + '/'));
    const entries = selected ? [selected] : conceptComparisons;
    r.bodyHtml += entries.map(c => section(selected ? 'Definitions and study conditions' : c.title, `<div style="overflow-x:auto"><table><caption>${escape(c.title)}: definitions and study conditions</caption><thead><tr><th scope="col">Feature</th><th scope="col">${escape(c.conceptA.name)}</th><th scope="col">${escape(c.conceptB.name)}</th></tr></thead><tbody><tr><th scope="row">Definition</th><td>${escape(c.conceptA.summary)}</td><td>${escape(c.conceptB.summary)}</td></tr><tr><th scope="row">Study condition</th><td>${escape(c.conceptA.idealCondition)}</td><td>${escape(c.conceptB.idealCondition)}</td></tr></tbody></table></div><p>${escape(c.commonConfusion)}</p>`)).join('');
  }
  const contact = routes.find(r => r.canonical.endsWith('/contact/'))!;
  const contactHtml = `<address><p>${escape(lessonAuthor.name)}</p><p><a href="mailto:${escape(authorContact.email)}">${escape(authorContact.email)}</a></p><p><a href="tel:${escape(authorContact.telephone)}">${escape(authorContact.telephone)}</a></p><p>${escape(authorContact.streetAddress)}, Daska, Pakistan</p></address>`;
  contact.bodyHtml = section('Contact the author and publisher', contactHtml);
  contact.bodyHtml += section('How to report an issue', '<p>For a lesson correction, include the full page URL, the passage in question and any supporting source. For a technical problem, include the URL, browser name and the steps that produced the issue. Do not send account passwords, trading account details or private financial records.</p>') +
    section('Copyright and source inquiries', '<p>If you own material referenced by this site, identify the work and the page where it appears so the publisher can review the request. Video links lead to third-party services; this site does not host those videos.</p>');
  const privacy = routes.find(r => r.canonical.endsWith('/privacy/'))!;
  privacy.bodyHtml += section('Advertising choices', '<p>Optional advertising does not load until you allow it in Privacy choices. You can withdraw that choice using the same control. If advertising is enabled, Google and its partners may use cookies and process device information. Regional consent messages, where required, are provided through the configured advertising consent service.</p><p><a href="https://policies.google.com/technologies/ads">How Google uses advertising information</a>. Embedded videos connect to YouTube only when loaded.</p>');
  const about = routes.find(r => r.canonical.endsWith('/about/'))!;
  about.bodyHtml = `<section id="author"><h2>Author and publisher</h2><p>Umer writes and maintains the LearnSMC lessons and study notes. LearnSMC is an independent educational project. Linked third-party videos retain their original authorship.</p><ul>${lessonAuthor.sameAs.map((url, index) => `<li><a href="${escape(url)}" rel="me">${index === 0 ? 'GitHub: taizguy' : 'X: @ChiefAnt_'}</a></li>`).join('')}</ul></section>` +
    `<section id="editorial-policy"><h2>Editorial policy</h2>` + '<p>These pages explain trading frameworks for study. Framework claims and simulated examples are not proof of profitable outcomes. Test assumptions independently and check the original video sources. Named expert or peer review is not claimed.</p>' + '</section>' +
    section('Corrections and contact', `<p>${link('/contact/', 'Send a correction, source reference or copyright inquiry')}.</p>`) + notice;
  about.bodyHtml += section('Publisher contact', contactHtml);
  about.bodyHtml += section('How to use LearnSMC', ABOUT_GUIDANCE.map(text => `<p>${escape(text)}</p>`).join(''));
  const terms = routes.find(r => r.canonical.endsWith('/terms/'))!;
  terms.bodyHtml = TERMS_SECTIONS.map(item => section(item.title, `<p>${escape(item.text)}</p>`)).join('');
  contact.bodyHtml += section('How to send a useful inquiry', CONTACT_GUIDANCE.map(text => `<p>${escape(text)}</p>`).join(''));
  about.schemaJson = { '@type': 'AboutPage', name: 'About LearnSMC', mainEntity: lessonAuthor, publisher };
}

export function enrichRoute(r: RouteMeta, routes: RouteMeta[]) {
  const path = new URL(r.canonical).pathname;
  const journal=masterclassJournalForPath(path);
  if(journal){
    r.title=journal.title;r.heading=journal.h1;r.description=journal.description;r.subheading=journal.subtitle;
    r.bodyHtml=renderToStaticMarkup(createElement(MasterclassJournal,{lesson:journal}));
    r.schemaJson=journalSchema(journal,path);
    return;
  }
  const collection=masterclassCollectionPage(path);
  if(collection){r.title=searchTitle(collection.title,path);r.description=collection.description;r.heading=collection.h1;r.subheading=collection.tagline;r.bodyHtml=renderToStaticMarkup(createElement(MasterclassHub,{path}));r.schemaJson=masterclassCollectionSchema(path);return;}

  correctToolDocument(r, path);
  // This route owns a complete, visible-content-matched graph. Do not wrap its
  // @graph inside a generic node or replace its actual review date.
  if (path===CHARTLAB_HUB_PATH||path===BREAKER_PATH||path===SILVER_PATH||studyForPath(path)) return;
  if (path === '/') { r.title = 'Learn ICT & Smart Money Concepts | LearnSMC'; r.description = 'Study ICT and Smart Money Concepts with free trading lessons, Abdullah Masood video notes, chart exercises and risk education.'; r.heading='Learn ICT and Smart Money Concepts'; r.bodyHtml=renderToStaticMarkup(createElement(LearningFirstHome)); }
  if (path === '/curriculum/') {r.heading='ICT and Smart Money Concepts Curriculum';r.description='Learn ICT and Smart Money Concepts through '+activeCurriculumChapters.length+' concept-led chapters in ten parts, with chart studies, risk education and practice.';r.schemaJson={'@type':'Course',name:r.heading,description:r.description,provider:publisher,isAccessibleForFree:true,hasPart:activeCurriculumChapters.map(c=>({'@type':'LearningResource',name:c.title,url:'https://learnsmc.xyz/learn/'+c.slug+'/'})),dateModified:phase1ReviewedAt};}
  r.title = searchTitle(r.title, path);
  r.description = searchDescription(r.description, r.title, path);
  if (path.startsWith('/masood/lectures/') && r.schemaJson?.['@type'] === 'LearningResource') r.schemaJson = {...r.schemaJson, description:r.description};
  if (/^\/(learn|masood\/lectures)\//.test(path)) r.heading = studyTopics[path] || conciseHeading(r.heading);
  const curriculum=curriculumMetadata(path);if(curriculum){r.title=curriculum.title;r.heading=curriculum.heading;r.description=curriculum.description;}
  if (/^\/tools\/(journal|profile)\//.test(path) || path === '/adsense/') r.isNoindex = true;
  const chapter = textbookChapters.find(c => path === `/learn/${c.slug}/`);
  if(chapter?.status==='in-progress'){r.isNoindex=true;r.schemaJson=undefined;r.bodyHtml="<p>We're working on this chapter.</p>";return;}
  if (chapter) {
    r.schemaJson={...r.schemaJson,name:r.heading,description:r.description};
    r.bodyHtml = renderToStaticMarkup(createElement(TopicLearningGuide, { chapterId: chapter.id, staticOnly: true })) + r.bodyHtml;
    const diagramHtml = renderToStaticMarkup(createElement(ChapterDiagram, { chapterId:chapter.id, staticOnly:true }));
    r.bodyHtml = chapter.id === 13 ? r.bodyHtml + diagramHtml : diagramHtml + r.bodyHtml;
    r.bodyHtml += renderToStaticMarkup(createElement(ChapterQuiz, { chapter, staticOnly:true }));
    r.bodyHtml += renderToStaticMarkup(createElement(CurriculumReview, { chapter }));
    r.bodyHtml += byline + section('Continue learning', list(relatedChapters(chapter.id).map(c => link(`/learn/${c.slug}/`, c.title)))) +
      link(`/curriculum/${topicClusters.find(c => c.part === chapter.part)!.slug}/`, `Explore ${chapter.part}`);
    r.schemaJson = { ...r.schemaJson, '@type': 'LearningResource', author: lessonAuthor, publisher,
      url: r.canonical, inLanguage: 'en', isAccessibleForFree: true, dateModified: chapterReviewRevision(chapter.id).iso,
      citation: safeCitations(curriculumReview(chapter).sources) };
  }
  const children = routes.filter(c => c !== r && new URL(c.canonical).pathname.startsWith(path) &&
    !routes.some(mid => mid !== r && mid !== c && new URL(mid.canonical).pathname.startsWith(path) && new URL(c.canonical).pathname.startsWith(new URL(mid.canonical).pathname)));
  if (children.length && path !== '/' && !path.startsWith('/articles/')) r.bodyHtml += section('Explore this topic', list(children.map(c => link(new URL(c.canonical).pathname, c.heading))));
  const guide = toolStudyGuide(path);
  if (guide && !r.bodyHtml.includes(`<h2>${escape(guide.title)}</h2>`)) r.bodyHtml += section(guide.title, guide.paragraphs.map(p => `<p>${escape(p)}</p>`).join(''));
  if (path.startsWith('/tools/')) {
    r.bodyHtml += renderToStaticMarkup(createElement(ReviewedModelSource, { modelId: path }));
    const review = reviewedModelSources(path);
    if (review) r.schemaJson = { ...r.schemaJson, dateModified: curriculumReviewDate,
      citation: safeCitations(review.sources) };
  }
  if (/^\/(learn|masood|tools)\//.test(path) && !r.isNoindex) r.bodyHtml += notice;
  const focusKind = (Object.keys(focusPaths) as SearchFocusKind[]).find(key => focusPaths[key] === path);
  if (focusKind) {
    r.bodyHtml = renderToStaticMarkup(createElement(SearchFocusGuide, { kind: focusKind })) + r.bodyHtml;
    if (r.schemaJson) r.schemaJson = { ...r.schemaJson, dateModified: searchFocusRevision.iso };
  }
  const parentRoutes = routes.filter(c => c !== r && c.canonical !== 'https://learnsmc.xyz/' &&
    path.startsWith(new URL(c.canonical).pathname)).sort((a, b) => a.canonical.length - b.canonical.length);
  const crumbs = chapter ? lessonBreadcrumbs(chapter).map(crumb => ({ name: crumb.name, url: `https://learnsmc.xyz${crumb.path}` })) : [{ name: 'Home', url: 'https://learnsmc.xyz/' },
    ...parentRoutes.map(p => ({ name: new URL(p.canonical).pathname===masterclassHubPath?`Masterclass hub: ${masterclassHubLessons.length} lessons`:p.heading, url: p.canonical })),
    ...(path === '/' ? [] : [{ name: r.heading, url: r.canonical }])];
  if (path !== '/' && !path.startsWith('/articles/')) r.bodyHtml = `<nav aria-label="Breadcrumb">${crumbs.map(c => link(new URL(c.url).pathname, c.name)).join(' / ')}</nav>` + r.bodyHtml;
  if (['/', '/curriculum/', '/about/', '/contact/'].includes(path) || path.startsWith('/tools/compare/')) {
    const revision = path === '/about/' ? authorProfileRevision : focusKind ? { iso: searchFocusRevision.iso, label: searchFocusRevision.iso } : path === '/curriculum/' || path === '/' ? chapterIllustrationRevision : publisherPageRevision;
    r.bodyHtml += `<p>Page updated: <time datetime="${revision.iso}">${revision.label}</time>. ` + link('/about/#editorial-policy', 'Editorial policy') + '</p>';
    if (r.schemaJson) r.schemaJson = { ...r.schemaJson, dateModified: revision.iso };
  }
  if (r.bodyHtml.includes('data-chapter-diagram=')) r.schemaJson = {
    ...(r.schemaJson || { '@type': children.length ? 'CollectionPage' : 'WebPage', name:r.heading, description:r.description, url:r.canonical, publisher }),
    dateModified: chapterIllustrationRevision.iso,
  };
  if (focusKind) r.schemaJson = {
    ...(r.schemaJson || { '@type': 'CollectionPage', name:r.heading, description:r.description, url:r.canonical, publisher }),
    dateModified: searchFocusRevision.iso,
  };
  if (path === '/curriculum/') r.bodyHtml += renderToStaticMarkup(createElement(TopicJourneyLinks));
  const cornerstoneGlossary = cornerstoneGlossaryRoutes.find(item => item.path === path);
  const glossaryTopic = path === '/tools/glossary/imbalances/fair-value-gap/' ? 'fair_value_gap' : path === '/tools/glossary/order-blocks/order-block/' ? 'order_block' : cornerstoneGlossary?.conceptId;
  if (glossaryTopic) {
    r.bodyHtml += renderToStaticMarkup(createElement(GlossaryTopicLink, {conceptId:glossaryTopic}));
    const sourceChapter = textbookChapters.find(c=>c.id===(cornerstoneGlossary?.chapterId ?? (glossaryTopic==='fair_value_gap' ? 13 : 15)))!;
    r.schemaJson = { ...r.schemaJson, citation: safeCitations(curriculumReview(sourceChapter).sources) };
  }
  if (topicJourneys.some(journey => journey.path === path) || glossaryTopic || ['/resources/ict-smc-cheat-sheet/','/articles/pd-arrays-fvg-order-blocks-and-inversions/','/articles/liquidity-is-not-a-magnet/'].includes(path)) {
    r.schemaJson = { ...r.schemaJson, dateModified: topicJourneyRevision };
  }
  if (path.startsWith('/tools/chartlab/')) r.schemaJson = { ...r.schemaJson, dateModified: guidedChartRevision };
  if (cornerstoneGlossary) r.schemaJson = { ...r.schemaJson, dateModified: cornerstoneRevision };
  // The chapter review includes its copy, diagrams and quizzes; older shared-widget
  // revisions must not overwrite the chapter's actual editorial revision.
  if (chapter) r.schemaJson = { ...r.schemaJson, dateModified: chapterReviewRevision(chapter.id).iso };
  if(path==='/curriculum/'||topicClusters.some(c=>path===`/curriculum/${c.slug}/`))r.schemaJson={'@type':r.schemaJson?.['@type']||'CollectionPage',name:r.heading,url:r.canonical,publisher,...r.schemaJson,dateModified:phase1ReviewedAt};
  const faqs = chapter?.id===1064?silverLessonDocument.faqs:chapter&&breakTopic(chapter.id)?breakDocuments[breakTopic(chapter.id)!].faqs:chapter?.id===1010?structureDocument.faqs:chapter?.id===7?swingDocument.faqs.map(q=>({question:q.question,answer:swingPlain(q.answer)})):chapter?.id===4?liquidityDocument.faqs:chapter?.id===3?orderBookDocument.faqs:chapter?.id===15?(orderBlockDocument.sections.find(s=>s.faqs?.length)?.faqs||[]).map(q=>({question:q.q,answer:q.a})):chapter?.id===16?(breakerBlockDocument.sections.find(s=>s.faqs?.length)?.faqs||[]).map(q=>({question:q.q,answer:q.a})):chapter?.id===33?marketMakerDocument.faqs:chapter?.id===36?model2022Document.faqs:chapter?.id===45?(breadButterDocument.sections.find(s=>s.faqs?.length)?.faqs||[]).map(q=>({question:q.q,answer:q.a})):chapter?.id===53?(venomModelDocument.sections.find(s=>s.faqs?.length)?.faqs||[]).map(q=>({question:q.q,answer:q.a})):chapter?.id===55?suspensionReaperDocument.faqs:chapter?.id===56?rdrbDocument.faqs:chapter?.id===57?(sickSisterDocument.sections.find(s=>s.faqs?.length)?.faqs||[]).map(q=>({question:q.q,answer:q.a})):chapter?.id===59?pdArrayDocument.faqs:chapter?.id===1034?oteDocument.faqs:chapter?.id===1024?htfLiquidityDocument.faqs:chapter?.id===1023?drawOnLiquidityDocument.faqs:chapter?.id===60?turtleSoupDocument.faqs:chapter?.id===18?liquidityRunDocument.faqs:chapter?.id===1017?bslSslDocument.faqs:chapter?.id===1018?eqhEqlDocument.faqs:chapter?.id===1019?sweepHuntDocument.faqs:chapter?.id===1011?trendRangeDocument.faqs:chapter?.id===11?mssDocument.faqs:chapter?.id===1015?bosChochMssDocument.faqs:chapter?.id===1016?dealingRangeDocument.faqs:chapter?.id===1031?mitigationDocument.faqs:chapter?.id===13?fvgDocument.faqs:chapter?.id===1?priceMovementLesson.faqs.map(q=>({question:q.question[0],answer:q.answer[0]})):chapter?.id===2?orderMatchingDocument.faqs:chapter?.id===5?displacementDocument.faqs:chapter?.id===1006?candlestickBasicsDocument.faqs:chapter?.id===1007?feedDifferencesDocument.faqs:chapter?.id===1008?chartSetupDocument.faqs:chapter?.id===1025?imbalanceRebalancingDocument.faqs:chapter?.id===1027?volumeImbalanceDocument.faqs:chapter?.id===14?inverseFvgDocument.faqs:chapter?.id===1036?pdArraysComparedDocument.faqs:chapter?.id===19?tradingSessionsDocument.faqs:chapter?.id===1038?killZonesDocument.faqs:chapter?.id===1039?asianLondonDocument.faqs:chapter?.id===61?nyLunchAfternoonDocument.faqs:chapter?.id===22?topDownAnalysisDocument.faqs:chapter?.id===1052?dailyBiasDocument.faqs:chapter?.id===39?timeframeSelectionDocument.faqs:chapter?.id===41?ipdaLookbacksDocument.faqs:chapter?.id===66?chainOfCustodyDocument.faqs:chapter?.id===26?smtDivergenceDocument.faqs:chapter?.id===1057?stdDevProjectionsDocument.faqs:chapter?.id===49?marketAlchemyDocument.faqs:chapter?.id===1059?marketNarrativeDocument.faqs:chapter?.id===42?cotReportsDocument.faqs:chapter?.id===1021?inducementDocument.faqs:chapter?.id===24?openingRangeDocument.faqs:chapter?.id===25?firstPresentedFvgDocument.faqs:chapter?.id===48?premarketRangeDocument.faqs:chapter?.id===50?openingGapsDocument.faqs:chapter?.id===20?weeklyProfileDocument.faqs:chapter?.id===27?weeklyProfilesDocument.faqs:chapter?.id===21?dailyProfilesDocument.faqs:chapter?.id===67?timePriceGridsDocument.faqs:chapter?.id===1049?quarterlyTheoryDocument.faqs:chapter?.id===1050?intradayMacrosDocument.faqs:chapter?.id===40?intermarketYieldsDocument.faqs:chapter?.id===54?candleRangeTheoryDocument.faqs:chapter?.id===1063?entryModelAnatomyDocument.faqs:chapter?.id===1065?judasSwingDocument.faqs:chapter?.id===1066?unicornModelDocument.faqs:chapter?.id===1080?riskManagementDocument.faqs:chapter?.id===1081?riskRewardExpectancyDocument.faqs:chapter?.id===1082?stopPlacementDocument.faqs:chapter?.id===1083?tradeManagementDocument.faqs:chapter?.id===38?smallAccountsDocument.faqs:chapter?.id===37?marketConditionsDocument.faqs:chapter?.id===1086?tradingPsychologyDocument.faqs:chapter?.id===1087?patienceDisciplineDocument.faqs:chapter?.id===1088?tradingPlanDocument.faqs:chapter?.id===1089?weeklyPrepRoutineDocument.faqs:chapter?.id===64?tradeJournalingDocument.faqs:chapter?.id===70?backtestingStudyDocument.faqs:chapter?.id===47?beginnerStudyPlanDocument.faqs:chapter ? [chapter.id,...Object.keys(mergedChapterIds).map(Number).filter(id=>mergedChapterIds[id]===chapter.id)].flatMap(id=>deliverySupport[id]?.faqs||[]).filter((q,i,a)=>a.findIndex(x=>x.question===q.question)===i) : undefined;
  if (faqs?.length) r.schemaJson = { ...r.schemaJson, '@id': r.canonical, hasPart: { '@id': `${r.canonical}#faq` } };
  r.schemaJson = { '@context': 'https://schema.org', '@graph': [publisher, lessonAuthor,
    ...(chapter?.id===1064?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:silverLessonDates.published.iso,dateModified:silverLessonDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/entry-models/'},mainEntityOfPage:{'@id':r.canonical}},{'@type':'DefinedTermSet','@id':`${r.canonical}#glossary`,name:silverLessonDocument.sections[19].title,hasDefinedTerm:chapter.keyTerms.map(term=>({'@type':'DefinedTerm',name:term.term,description:term.definition}))}]:[]),
    ...(chapter&&breakTopic(chapter.id)?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:breakDates.published.iso,dateModified:breakDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/price-structure/'},mainEntityOfPage:{'@id':r.canonical}},{'@type':'DefinedTermSet','@id':`${r.canonical}#glossary`,name:breakDocuments[breakTopic(chapter.id)!].sections[13].title,hasDefinedTerm:chapter.keyTerms.map(term=>({'@type':'DefinedTerm',name:term.term,description:term.definition}))}]:[]),
    ...(chapter?.id===1010?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,dateModified:structureDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/price-structure/'},mainEntityOfPage:{'@id':r.canonical}},{'@type':'DefinedTermSet','@id':`${r.canonical}#glossary`,name:structureDocument.sections[13].title,hasDefinedTerm:structureChapter.keyTerms.map(term=>({'@type':'DefinedTerm',name:term.term,description:term.definition}))}]:[]),
    ...(chapter?.id===7?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:swingDates.published.iso,dateModified:swingDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/price-structure/'},mainEntityOfPage:{'@id':r.canonical}},{'@type':'DefinedTermSet','@id':`${r.canonical}#glossary`,name:swingDocument.sections[18].title,hasDefinedTerm:swingChapter.keyTerms.map(term=>({'@type':'DefinedTerm',name:term.term,description:term.definition}))}]:[]),
    ...(chapter?.id===4?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:liquidityDates.published.iso,dateModified:liquidityDates.updated.iso,mainEntityOfPage:{'@id':r.canonical}},{'@type':'DefinedTermSet','@id':`${r.canonical}#glossary`,name:liquidityDocument.sections[21].title,hasDefinedTerm:liquidityChapter.keyTerms.map(term=>({'@type':'DefinedTerm',name:term.term,description:term.definition}))}]:[]),
    ...(chapter?.id===3?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:orderBookDates.published.iso,dateModified:orderBookDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/market-foundations/'},mainEntityOfPage:{'@id':r.canonical}},{'@type':'DefinedTermSet','@id':`${r.canonical}#glossary`,name:orderBookDocument.sections[18].title,hasDefinedTerm:orderBookChapter.keyTerms.map(term=>({'@type':'DefinedTerm',name:term.term,description:term.definition}))}]:[]),
    ...(chapter?.id===15?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:orderBlockDates.published.iso,dateModified:orderBlockDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/price-delivery/'},mainEntityOfPage:{'@id':r.canonical}},{'@type':'DefinedTermSet','@id':`${r.canonical}#glossary`,name:orderBlockDocument.sections.find(s=>s.glossaryTerms?.length)?.title||'Order Block Glossary',hasDefinedTerm:(orderBlockDocument.sections.find(s=>s.glossaryTerms?.length)?.glossaryTerms||[]).map(term=>({'@type':'DefinedTerm',name:term.term,description:term.definition}))}]:[]),
    ...(chapter?.id===16?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:breakerBlockDates.published.iso,dateModified:breakerBlockDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/price-delivery/'},mainEntityOfPage:{'@id':r.canonical}},{'@type':'DefinedTermSet','@id':`${r.canonical}#glossary`,name:breakerBlockDocument.sections.find(s=>s.glossaryTerms?.length)?.title||'Breaker Block Glossary',hasDefinedTerm:(breakerBlockDocument.sections.find(s=>s.glossaryTerms?.length)?.glossaryTerms||[]).map(term=>({'@type':'DefinedTerm',name:term.term,description:term.definition}))}]:[]),
    ...(chapter?.id===33?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:marketMakerDates.published.iso,dateModified:marketMakerDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/entry-models/'},mainEntityOfPage:{'@id':r.canonical}},{'@type':'DefinedTermSet','@id':`${r.canonical}#glossary`,name:marketMakerDocument.sections[19].title,hasDefinedTerm:marketMakerChapter.keyTerms.map(term=>({'@type':'DefinedTerm',name:term.term,description:term.definition}))}]:[]),
    ...(chapter?.id===36?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:model2022Dates.published.iso,dateModified:model2022Dates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/entry-models/'},mainEntityOfPage:{'@id':r.canonical}},{'@type':'DefinedTermSet','@id':`${r.canonical}#glossary`,name:model2022Document.sections[19].title,hasDefinedTerm:model2022Chapter.keyTerms.map(term=>({'@type':'DefinedTerm',name:term.term,description:term.definition}))}]:[]),
    ...(chapter?.id===45?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:breadButterDates.published.iso,dateModified:breadButterDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/entry-models/'},mainEntityOfPage:{'@id':r.canonical}},{'@type':'DefinedTermSet','@id':`${r.canonical}#glossary`,name:breadButterDocument.sections.find(s=>s.glossaryTerms?.length)?.title||'Bread-and-Butter Glossary',hasDefinedTerm:(breadButterDocument.sections.find(s=>s.glossaryTerms?.length)?.glossaryTerms||[]).map(term=>({'@type':'DefinedTerm',name:term.term,description:term.definition}))}]:[]),
    ...(chapter?.id===53?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:venomModelDates.published.iso,dateModified:venomModelDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/entry-models/'},mainEntityOfPage:{'@id':r.canonical}},{'@type':'DefinedTermSet','@id':`${r.canonical}#glossary`,name:venomModelDocument.sections.find(s=>s.glossaryTerms?.length)?.title||'Venom Model Glossary',hasDefinedTerm:(venomModelDocument.sections.find(s=>s.glossaryTerms?.length)?.glossaryTerms||[]).map(term=>({'@type':'DefinedTerm',name:term.term,description:term.definition}))}]:[]),
    ...(chapter?.id===55?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:suspensionReaperDates.published.iso,dateModified:suspensionReaperDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/price-delivery/'},mainEntityOfPage:{'@id':r.canonical}},{'@type':'DefinedTermSet','@id':`${r.canonical}#glossary`,name:suspensionReaperDocument.sections[22].title,hasDefinedTerm:suspensionReaperChapter.keyTerms.map(term=>({'@type':'DefinedTerm',name:term.term,description:term.definition}))}]:[]),
    ...(chapter?.id===56?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:rdrbDates.published.iso,dateModified:rdrbDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/price-delivery/'},mainEntityOfPage:{'@id':r.canonical}},{'@type':'DefinedTermSet','@id':`${r.canonical}#glossary`,name:rdrbDocument.sections[22].title,hasDefinedTerm:rdrbChapter.keyTerms.map(term=>({'@type':'DefinedTerm',name:term.term,description:term.definition}))}]:[]),
    ...(chapter?.id===57?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:sickSisterDates.published.iso,dateModified:sickSisterDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/entry-models/'},mainEntityOfPage:{'@id':r.canonical}},{'@type':'DefinedTermSet','@id':`${r.canonical}#glossary`,name:sickSisterDocument.sections.find(s=>s.glossaryTerms?.length)?.title||'Sick Sister Glossary',hasDefinedTerm:(sickSisterDocument.sections.find(s=>s.glossaryTerms?.length)?.glossaryTerms||[]).map(term=>({'@type':'DefinedTerm',name:term.term,description:term.definition}))}]:[]),
    ...(chapter?.id===59?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:pdArrayDates.published.iso,dateModified:pdArrayDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/price-delivery/'},mainEntityOfPage:{'@id':r.canonical}},{'@type':'DefinedTermSet','@id':`${r.canonical}#glossary`,name:pdArrayDocument.sections[22].title,hasDefinedTerm:pdArrayChapter.keyTerms.map(term=>({'@type':'DefinedTerm',name:term.term,description:term.definition}))}]:[]),
    ...(chapter?.id===1034?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:oteDates.published.iso,dateModified:oteDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/price-delivery/'},mainEntityOfPage:{'@id':r.canonical}},{'@type':'DefinedTermSet','@id':`${r.canonical}#glossary`,name:oteDocument.sections[23].title,hasDefinedTerm:oteChapter.keyTerms.map(term=>({'@type':'DefinedTerm',name:term.term,description:term.definition}))}]:[]),
    ...(chapter?.id===1024?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:htfLiquidityDates.published.iso,dateModified:htfLiquidityDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/liquidity-time/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1023?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:drawOnLiquidityDates.published.iso,dateModified:drawOnLiquidityDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/liquidity-time/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===60?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:turtleSoupDates.published.iso,dateModified:turtleSoupDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/liquidity-time/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===18?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:liquidityRunDates.published.iso,dateModified:liquidityRunDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/liquidity-time/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1017?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:bslSslDates.published.iso,dateModified:bslSslDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/liquidity/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1018?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:eqhEqlDates.published.iso,dateModified:eqhEqlDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/liquidity/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1019?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:sweepHuntDates.published.iso,dateModified:sweepHuntDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/liquidity/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1011?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:trendRangeDates.published.iso,dateModified:trendRangeDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/price-structure/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===11?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:mssDates.published.iso,dateModified:mssDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/price-structure/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1015?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:bosChochMssDates.published.iso,dateModified:bosChochMssDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/price-structure/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1016?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:dealingRangeDates.published.iso,dateModified:dealingRangeDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/price-structure/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1031?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:mitigationDates.published.iso,dateModified:mitigationDates.updated.iso,mainEntityOfPage:{'@id':r.canonical}},{'@type':'DefinedTermSet','@id':`${r.canonical}#glossary`,name:mitigationDocument.sections[17].title,hasDefinedTerm:mitigationChapter.keyTerms.map(term=>({'@type':'DefinedTerm',name:term.term,description:term.definition}))}]:[]),
    ...(chapter?.id===13?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:fvgDocumentDates.published.iso,dateModified:fvgDocumentDates.updated.iso,mainEntityOfPage:{'@id':r.canonical}}, {'@type':'DefinedTermSet','@id':`${r.canonical}#glossary`,name:fvgDocument.sections[22].title,hasDefinedTerm:fvgDocumentChapter.keyTerms.map(term=>({'@type':'DefinedTerm',name:term.term,description:term.definition}))}]:[]),
    ...(chapter?.id===1?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:priceMovementDates.published.iso,dateModified:priceMovementDates.updated.iso,mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1?[{'@type':'DefinedTermSet','@id':`${r.canonical}#glossary`,name:priceMovementLesson.sections[12].title[0],hasDefinedTerm:priceMovementLesson.terms.map(term=>({'@type':'DefinedTerm',name:term.term[0],description:term.definition[0]}))}]:[]),
    ...(chapter?.id===49?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',image:'https://learnsmc.xyz/images/lessons/market-alchemy/ict-may14-overshoot-source.jpg',author:lessonAuthor,publisher,datePublished:marketAlchemyDates.published.iso,dateModified:marketAlchemyDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/narrative-and-bias/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===2?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:orderMatchingDates.published.iso,dateModified:orderMatchingDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/market-foundations/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===5?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:displacementDates.published.iso,dateModified:displacementDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/market-foundations/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1006?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:candlestickBasicsDates.published.iso,dateModified:candlestickBasicsDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/market-foundations/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1007?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:feedDifferencesDates.published.iso,dateModified:feedDifferencesDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/market-foundations/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1008?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:chartSetupDates.published.iso,dateModified:chartSetupDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/market-foundations/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1025?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:imbalanceRebalancingDates.published.iso,dateModified:imbalanceRebalancingDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/price-delivery/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1027?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:volumeImbalanceDates.published.iso,dateModified:volumeImbalanceDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/price-delivery/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===14?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:inverseFvgDates.published.iso,dateModified:inverseFvgDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/price-delivery/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1036?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:pdArraysComparedDates.published.iso,dateModified:pdArraysComparedDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/price-delivery/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===19?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:tradingSessionsDates.published.iso,dateModified:tradingSessionsDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/time-and-sessions/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1038?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:killZonesDates.published.iso,dateModified:killZonesDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/time-and-sessions/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1039?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:asianLondonDates.published.iso,dateModified:asianLondonDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/time-and-sessions/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===61?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:nyLunchAfternoonDates.published.iso,dateModified:nyLunchAfternoonDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/time-and-sessions/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===22?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:topDownAnalysisDates.published.iso,dateModified:topDownAnalysisDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/narrative-and-bias/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1052?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:dailyBiasDates.published.iso,dateModified:dailyBiasDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/narrative-and-bias/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===39?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:timeframeSelectionDates.published.iso,dateModified:timeframeSelectionDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/narrative-and-bias/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===41?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:ipdaLookbacksDates.published.iso,dateModified:ipdaLookbacksDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/narrative-and-bias/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===66?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:chainOfCustodyDates.published.iso,dateModified:chainOfCustodyDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/narrative-and-bias/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===26?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:smtDivergenceDates.published.iso,dateModified:smtDivergenceDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/narrative-and-bias/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1057?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:stdDevProjectionsDates.published.iso,dateModified:stdDevProjectionsDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/narrative-and-bias/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1059?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:marketNarrativeDates.published.iso,dateModified:marketNarrativeDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/narrative-and-bias/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===42?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:cotReportsDates.published.iso,dateModified:cotReportsDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/narrative-and-bias/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1021?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:inducementDates.published.iso,dateModified:inducementDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/liquidity/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===24?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:openingRangeDates.published.iso,dateModified:openingRangeDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/time-and-sessions/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===25?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:firstPresentedFvgDates.published.iso,dateModified:firstPresentedFvgDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/time-and-sessions/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===48?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:premarketRangeDates.published.iso,dateModified:premarketRangeDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/time-and-sessions/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===50?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:openingGapsDates.published.iso,dateModified:openingGapsDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/time-and-sessions/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===20?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:weeklyProfileDates.published.iso,dateModified:weeklyProfileDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/time-and-sessions/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===27?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:weeklyProfilesDates.published.iso,dateModified:weeklyProfilesDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/time-and-sessions/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===21?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:dailyProfilesDates.published.iso,dateModified:dailyProfilesDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/time-and-sessions/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===67?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:timePriceGridsDates.published.iso,dateModified:timePriceGridsDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/time-and-sessions/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1049?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:quarterlyTheoryDates.published.iso,dateModified:quarterlyTheoryDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/time-and-sessions/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1050?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:intradayMacrosDates.published.iso,dateModified:intradayMacrosDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/time-and-sessions/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===40?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:intermarketYieldsDates.published.iso,dateModified:intermarketYieldsDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/narrative-and-bias/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===54?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:candleRangeTheoryDates.published.iso,dateModified:candleRangeTheoryDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/narrative-and-bias/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1063?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:entryModelAnatomyDates.published.iso,dateModified:entryModelAnatomyDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/entry-models/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1065?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:judasSwingDates.published.iso,dateModified:judasSwingDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/entry-models/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1066?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:unicornModelDates.published.iso,dateModified:unicornModelDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/entry-models/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1080?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:riskManagementDates.published.iso,dateModified:riskManagementDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/risk-management/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1081?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:riskRewardExpectancyDates.published.iso,dateModified:riskRewardExpectancyDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/risk-management/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1082?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:stopPlacementDates.published.iso,dateModified:stopPlacementDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/risk-management/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1083?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:tradeManagementDates.published.iso,dateModified:tradeManagementDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/risk-management/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===38?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:smallAccountsDates.published.iso,dateModified:smallAccountsDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/risk-management/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===37?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:marketConditionsDates.published.iso,dateModified:marketConditionsDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/risk-management/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1086?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:tradingPsychologyDates.published.iso,dateModified:tradingPsychologyDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/process-and-psychology/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1087?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:patienceDisciplineDates.published.iso,dateModified:patienceDisciplineDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/process-and-psychology/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1088?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:tradingPlanDates.published.iso,dateModified:tradingPlanDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/process-and-psychology/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1089?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:weeklyPrepRoutineDates.published.iso,dateModified:weeklyPrepRoutineDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/process-and-psychology/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===64?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:tradeJournalingDates.published.iso,dateModified:tradeJournalingDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/process-and-psychology/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===70?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:backtestingStudyDates.published.iso,dateModified:backtestingStudyDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/process-and-psychology/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===47?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:beginnerStudyPlanDates.published.iso,dateModified:beginnerStudyPlanDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/process-and-psychology/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===23?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:goldTradingDates.published.iso,dateModified:goldTradingDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/markets-and-instruments/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1094?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:nqEsPlaybookDates.published.iso,dateModified:nqEsPlaybookDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/markets-and-instruments/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1095?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:forexPairsStudyDates.published.iso,dateModified:forexPairsStudyDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/markets-and-instruments/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===1096?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:cryptoBtcApplicationDates.published.iso,dateModified:cryptoBtcApplicationDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/markets-and-instruments/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===46?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:multiAssetAnalysisDates.published.iso,dateModified:multiAssetAnalysisDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/markets-and-instruments/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===68?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:enigmaReaperDates.published.iso,dateModified:enigmaReaperDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/delivery/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===69?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:obsidianModelDates.published.iso,dateModified:obsidianModelDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/entry-models/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===28?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:intradayScalpingDates.published.iso,dateModified:intradayScalpingDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/entry-models/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===29?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:weeklyRangeExpansionDates.published.iso,dateModified:weeklyRangeExpansionDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/time-and-sessions/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===30?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:swingPositionCotDates.published.iso,dateModified:swingPositionCotDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/narrative-and-bias/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===34?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:precisionOsokDates.published.iso,dateModified:precisionOsokDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/entry-models/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===62?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:newsVolatilityDates.published.iso,dateModified:newsVolatilityDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/risk-management/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(chapter?.id===63?[{'@type':'Article','@id':`${r.canonical}#article`,headline:chapter.title,url:r.canonical,inLanguage:'en',author:lessonAuthor,publisher,datePublished:weeklyOptionsDates.published.iso,dateModified:weeklyOptionsDates.updated.iso,isPartOf:{'@id':'https://learnsmc.xyz/curriculum/markets-and-instruments/'},mainEntityOfPage:{'@id':r.canonical}}]:[]),
    ...(faqs?.length ? [{ '@type': 'FAQPage', '@id': `${r.canonical}#faq`, url: `${r.canonical}${chapter?.id===1064?'#silver-lesson-faq':chapter&&breakTopic(chapter.id)?`#${breakTopic(chapter.id)}-faq`:chapter?.id===1010?'#structure-faq':chapter?.id===7?'#swing-faq':chapter?.id===2?'#order-matching-faq':chapter?.id===3?'#order-book-faq':chapter?.id===5?'#displacement-faq':chapter?.id===1006?'#candlestick-basics-faq':chapter?.id===1007?'#feed-differences-faq':chapter?.id===1008?'#chart-setup-faq':chapter?.id===14?'#ifvg-faq':chapter?.id===1025?'#imbalance-rebalancing-faq':chapter?.id===1027?'#volume-imbalance-faq':chapter?.id===1036?'#pd-arrays-compared-faq':chapter?.id===19?'#trading-sessions-faq':chapter?.id===1038?'#kill-zones-faq':chapter?.id===1039?'#asian-london-faq':chapter?.id===61?'#ny-lunch-afternoon-faq':chapter?.id===22?'#top-down-analysis-faq':chapter?.id===1052?'#daily-bias-faq':chapter?.id===39?'#timeframe-selection-faq':chapter?.id===41?'#ipda-lookbacks-faq':chapter?.id===66?'#chain-of-custody-faq':chapter?.id===26?'#smt-divergence-faq':chapter?.id===1057?'#std-dev-projections-faq':chapter?.id===49?'#market-alchemy-faq':chapter?.id===1059?'#market-narrative-faq':chapter?.id===42?'#cot-reports-faq':chapter?.id===1021?'#inducement-faq':chapter?.id===24?'#opening-range-faq':chapter?.id===25?'#first-presented-fvg-faq':chapter?.id===48?'#premarket-range-faq':chapter?.id===50?'#opening-gaps-faq':chapter?.id===20?'#weekly-profile-faq':chapter?.id===15?'#order-block-faq':chapter?.id===16?'#breaker-block-faq':chapter?.id===33?'#market-maker-faq':chapter?.id===36?'#model-2022-faq':chapter?.id===45?'#bread-butter-faq':chapter?.id===53?'#venom-model-faq':chapter?.id===55?'#suspension-reaper-faq':chapter?.id===56?'#rdrb-faq':chapter?.id===57?'#sick-sister-faq':chapter?.id===59?'#pd-array-faq':chapter?.id===1034?'#ote-faq':chapter?.id===1024?'#htf-liquidity-faq':chapter?.id===1023?'#dol-faq':chapter?.id===60?'#turtle-soup-faq':chapter?.id===18?'#liquidity-run-faq':chapter?.id===1017?'#bsl-ssl-faq':chapter?.id===1018?'#eqh-eql-faq':chapter?.id===1019?'#sweep-hunt-faq':chapter?.id===1011?'#trend-range-faq':chapter?.id===11?'#mss-faq':chapter?.id===1015?'#bos-choch-mss-faq':chapter?.id===1016?'#dealing-range-faq':chapter?.id===40?'#intermarket-yields-faq':chapter?.id===54?'#candle-range-theory-faq':chapter?.id===1063?'#entry-model-anatomy-faq':chapter?.id===1065?'#judas-swing-faq':chapter?.id===1066?'#unicorn-model-faq':chapter?.id===1080?'#risk-management-faq':chapter?.id===1081?'#risk-reward-expectancy-faq':chapter?.id===1082?'#stop-placement-faq':chapter?.id===1083?'#trade-management-faq':chapter?.id===38?'#small-accounts-faq':chapter?.id===37?'#market-conditions-faq':chapter?.id===1086?'#trading-psychology-faq':chapter?.id===1087?'#patience-discipline-faq':chapter?.id===1088?'#building-a-trading-plan-faq':chapter?.id===1089?'#weekly-preparation-routine-faq':chapter?.id===64?'#trade-journaling-faq':chapter?.id===70?'#backtesting-study-faq':chapter?.id===47?'#beginner-study-plan-faq':chapter?.id===23?'#gold-trading-faq':chapter?.id===1094?'#nq-es-playbook-faq':chapter?.id===1095?'#forex-pairs-study-faq':chapter?.id===1096?'#crypto-btc-application-faq':chapter?.id===46?'#multi-asset-analysis-faq':chapter?.id===68?'#enigma-reaper-faq':chapter?.id===69?'#obsidian-model-faq':chapter?.id===28?'#intraday-scalping-faq':chapter?.id===29?'#weekly-range-expansion-faq':chapter?.id===30?'#swing-position-cot-faq':chapter?.id===34?'#precision-osok-faq':chapter?.id===62?'#news-volatility-faq':chapter?.id===63?'#weekly-options-faq':'#delivery-faq'}`, inLanguage: 'en', isPartOf: { '@id': r.canonical }, mainEntity: faqs.map((item, i) => ({ '@type': 'Question', '@id': `${r.canonical}#question-${i + 1}`, name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } })) }] : []),
    { '@type': 'WebSite', '@id': 'https://learnsmc.xyz/#website', name: 'LearnSMC', url: 'https://learnsmc.xyz/' },
    { '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.url })) },
    r.schemaJson || { '@type': children.length ? 'CollectionPage' : 'WebPage', name: r.heading, description: r.description, url: r.canonical, publisher, ...(['/', '/curriculum/', '/about/', '/contact/'].includes(path) || path.startsWith('/tools/compare/') ? { dateModified: publisherPageRevision.iso } : {}) },
  ] };
  if(primaryGlossaryRoute(path)){const meta=glossaryMetadata(path);r.title=meta.title;r.description=meta.description;r.heading=meta.h1;r.schemaJson=glossarySchema(path);}
  const practiceTool=path==='/tools/delivery-suite/'?'delivery':path==='/tools/backtest/'?'backtest':null;
  if(practiceTool){const page=practicePages[practiceTool];r.title=page.title[0];r.description=page.description[0];r.heading=page.h1[0];r.subheading=page.tagline[0];r.schemaJson=practiceSchema(practiceTool);}
  if (auditedReadingRoute(path)) r.bodyHtml = renderToStaticMarkup(createElement(AuditedRouteBody,{pathname:path,heading:r.heading}));

}
