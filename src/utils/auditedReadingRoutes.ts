import {glossaryPrimaryPaths} from './glossaryPrimaryPaths';
import { withoutLocale } from '../i18n/locale';

const LEGACY_PRACTICE_PATHS = new Set([
  '/tools/simulator/ict-2022-model/',
  '/tools/simulator/silver-bullet-short/',
  '/tools/simulator/london-judas-swing/',
  '/tools/simulator/failed-ob-breaker/',
  '/tools/simulator/ote-expansion-long/',
  '/tools/simulator/news-driver-reversal/',
  '/tools/backtest/2022-mentorship-model/',
  '/tools/backtest/charter-model-1/',
  '/tools/backtest/charter-model-8/',
  '/tools/backtest/charter-model-9/',
  '/tools/backtest/silver-bullet/',
  '/tools/backtest/breaker-reversal/',
]);

/** Only routes whose actual reading/view components are shared with prerendering. */
export function auditedReadingRoute(pathname: string) {
  const path = withoutLocale(pathname).replace(/\/?$/, '/');
  if(LEGACY_PRACTICE_PATHS.has(path))return 'legacy-practice';
  if (/^\/tools\/chartlab\/(?:[^/]+\/)?$/.test(path)) return 'chartlab';
  if (glossaryPrimaryPaths.has(path)) return 'glossary';
  if (['/tools/delivery-suite/','/tools/simulator/','/tools/backtest/'].includes(path)) return 'practice';
  if (path === '/tools/delivery-suite/ote-calculator/') return 'ote';
  if (/^\/tools\/delivery-suite\/(macro-clock|judas-planner|learning-path)\/$/.test(path)) return 'delivery-module';
  if (/^\/masood\/lectures\/[^/]+\/$/.test(path)) return 'masood';
  if (
    path === '/masood/' ||
    path === '/masood/animations/' ||
    path === '/masood/bias-calculator/' ||
    path === '/masood/golden-rules/' ||
    /^\/masood\/playlists\/[^/]+\/$/.test(path)
  ) return 'masood-hub';
  if (path === '/tools/') return 'tools-overview';
  if (/^\/tools\/compare\/(?:[^/]+\/)?$/.test(path)) return 'compare';
  if (/^\/(?:about|disclaimer|privacy|terms|contact|adsense)\/$/.test(path)) return 'legal';
  if (path === '/resources/ict-smc-cheat-sheet/') return 'resources';
  if (/^\/tools\/journal\/(?:[^/]+\/)?$/.test(path)) return 'journal';
  if (path === '/tools/knowledge-graph/') return 'graph';
  if (/^\/tools\/profile\/(?:roadmap\/|exams\/(?:[^/]+\/)?)?$/.test(path)) return 'profile';
  return null;
}

/** Routes whose prerendered DOM may stay visible while React enhances offscreen. */
export function progressiveReadingRoute(pathname: string): boolean {
  if (auditedReadingRoute(pathname)) return true;
  const path = withoutLocale(pathname).replace(/\/?$/, '/');
  return (
    path === '/' ||
    path === '/curriculum/' ||
    path.startsWith('/curriculum/') ||
    /^\/learn\/[^/]+\/$/.test(path) ||
    path === '/articles/' ||
    path.startsWith('/articles/') ||
    path === '/masood/' ||
    path.startsWith('/masood/') ||
    path === '/tools/' ||
    path.startsWith('/tools/') ||
    path === '/workbench/' ||
    path.startsWith('/workbench/') ||
    path === '/resources/ict-smc-cheat-sheet/' ||
    /^\/(?:about|contact|disclaimer|privacy|terms|adsense)\/$/.test(path)
  );
}
