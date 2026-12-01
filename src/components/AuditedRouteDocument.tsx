import {ChartLabHubPage} from './market/ChartLabHubPage';
import {PracticeLoopPage} from './practice/PracticeLoopPage';
import {resolveGlossaryUrl} from '../utils/glossaryRoutes';
import { Header, type MainTabType } from './Header';
import { SiteFooter } from './SiteFooter';
import { TradingToolsWorkbench } from './TradingToolsWorkbench';
import { MasoodLecturePage } from './MasoodLecturePage';
import { MasoodAcademyView } from './masood/MasoodAcademyView';
import { LegalPageView, type LegalTabType } from './LegalPageView';
import { CheatSheetPage } from './CheatSheetPage';
import { masoodPlaylistsData } from '../data/masoodData';
import { auditedReadingRoute } from '../utils/auditedReadingRoutes';
import { withoutLocale } from '../i18n/locale';

/** Same route views, initial props and document geometry as App; no hand-written substitute. */
export function AuditedRouteBody({ pathname, heading }: { pathname: string; heading?: string }) {
  const path = withoutLocale(pathname), kind = auditedReadingRoute(path);
  if(kind==='legacy-practice')return <TradingToolsWorkbench documentPath={path} documentHeading={heading} initialTool={path.includes('/simulator/')?'simulator':'backtest'} simulatorModelSlug={path.includes('/simulator/')?path.split('/')[3]:undefined} backtestStrategySlug={path.includes('/backtest/')?path.split('/')[3]:undefined}/>;
  if(kind==='practice')return <PracticeLoopPage tool={path.includes('delivery-suite')?'delivery':path.includes('simulator')?'simulator':'backtest'}/>;
  if(path==='/tools/chartlab/')return <ChartLabHubPage/>;
  if (kind === 'chartlab') return <TradingToolsWorkbench documentPath={path} documentHeading={heading} initialTool="chartlab" chartScenarioSlug={path.split('/')[3]} />;
  if(kind==='glossary'){const state=resolveGlossaryUrl(path);return <TradingToolsWorkbench documentPath={path} documentHeading={heading} initialTool="concepts" glossaryCategory={state.categorySlug} glossaryConceptId={state.conceptId}/>;}
  if (kind === 'ote' || kind === 'delivery-module') return <TradingToolsWorkbench documentPath={path} documentHeading={heading} initialTool="ict_suite" deliveryModuleSlug={path.split('/')[3]} />;
  if (kind === 'masood') {
    const id = path.split('/')[3];
    const lecture = masoodPlaylistsData.flatMap(series => series.lectures).find(item => item.id === id);
    if (lecture) return <MasoodLecturePage lecture={lecture} />;
  }
  if (kind === 'masood-hub') {
    const initialSubTab =
      path === '/masood/animations/' ? 'animations'
      : path === '/masood/bias-calculator/' ? 'bias_calc'
      : path === '/masood/golden-rules/' ? 'rules'
      : 'lectures';
    return <MasoodAcademyView documentPath={path} initialSubTab={initialSubTab} />;
  }
  if (kind === 'tools-overview') return <TradingToolsWorkbench documentPath={path} documentHeading={heading} initialTool="overview" />;
  if (kind === 'compare') return <TradingToolsWorkbench documentPath={path} documentHeading={heading} initialTool="compare" comparisonSlug={path.split('/')[3] || undefined} />;
  if (kind === 'legal') {
    const tab = path.replace(/^\/|\/$/g, '') as LegalTabType;
    return <LegalPageView currentTab={tab} onTabChange={() => {}} onBackToCurriculum={() => {}} />;
  }
  if (kind === 'resources') return <CheatSheetPage />;
  if (kind === 'journal') return <TradingToolsWorkbench documentPath={path} documentHeading={heading} initialTool="journal" journalSectionSlug={path.split('/')[3] || undefined} />;
  if (kind === 'graph') return <TradingToolsWorkbench documentPath={path} documentHeading={heading} initialTool="graph" />;
  if (kind === 'profile') {
    const subTab = path.startsWith('/tools/profile/roadmap/') ? 'roadmap' : path.startsWith('/tools/profile/exams/') ? 'quiz' : undefined;
    const examSlug = path.split('/')[4] || undefined;
    return <TradingToolsWorkbench documentPath={path} documentHeading={heading} initialTool="dashboard" profileSubTab={subTab} profileExamSlug={examSlug} />;
  }
  throw new Error(`No verified reading view for ${path}`);
}

function activeTabForPath(pathname: string): MainTabType {
  const path = withoutLocale(pathname).replace(/\/?$/, '/');
  if (path.startsWith('/masood/')) return 'masood';
  if (path.startsWith('/tools/glossary/') || path.startsWith('/tools/concepts/')) return 'concepts';
  if (path.startsWith('/tools/') || path.startsWith('/workbench/')) return 'tools';
  if (path.startsWith('/resources/')) return 'resources';
  const legal = path.replace(/^\/|\/$/g, '') as LegalTabType;
  if (['about', 'disclaimer', 'privacy', 'terms', 'contact', 'adsense'].includes(legal)) return legal;
  return 'tools';
}

export function AuditedRouteDocument({ pathname, heading }: { pathname: string; heading?: string }) {
  return <div className="min-h-screen bg-canvas text-ink flex flex-col font-sans selection:bg-brand selection:text-on-brand relative overflow-x-clip">
    <a href="#main-content" className="skip-link">Skip to main content</a>
    <div className="site-wash fixed inset-0 pointer-events-none z-0" aria-hidden="true" />
    <Header documentPath={pathname} activeTab={activeTabForPath(pathname)} setActiveTab={() => {}} onOpenSearch={() => {}} onOpenMentorSpotlight={() => {}} onOpenWelcomeIntro={() => {}} progressPercent={0} />
    <main id="main-content" tabIndex={-1} className="flex-1 max-w-[1560px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 relative z-10 space-y-10 sm:space-y-14"><AuditedRouteBody pathname={pathname} heading={heading} /></main>
    <SiteFooter playground={false} />
  </div>;
}
