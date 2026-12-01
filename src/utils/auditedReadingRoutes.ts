import {glossaryPrimaryPaths} from './glossaryPrimaryPaths';
import { withoutLocale } from '../i18n/locale';
import {legacyPracticeMetadata} from '../data/legacyPracticeMetadata';

/** Only routes whose actual reading/view components are shared with prerendering. */
export function auditedReadingRoute(pathname: string) {
  const path = withoutLocale(pathname).replace(/\/?$/, '/');
  if(legacyPracticeMetadata[path])return 'legacy-practice';
  if (/^\/tools\/chartlab\/(?:[^/]+\/)?$/.test(path)) return 'chartlab';
  if (glossaryPrimaryPaths.has(path)) return 'glossary';
  if (['/tools/delivery-suite/','/tools/simulator/','/tools/backtest/'].includes(path)) return 'practice';
  if (path === '/tools/delivery-suite/ote-calculator/') return 'ote';
  if (/^\/tools\/delivery-suite\/(macro-clock|judas-planner|learning-path)\/$/.test(path)) return 'delivery-module';
  if (/^\/masood\/lectures\/[^/]+\/$/.test(path)) return 'masood';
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
