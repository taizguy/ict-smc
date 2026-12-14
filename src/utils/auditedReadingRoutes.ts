import {glossaryPrimaryPaths} from './glossaryPrimaryPaths';
import { withoutLocale } from '../i18n/locale';

/** Only routes whose actual reading/view components are shared with prerendering. */
export function auditedReadingRoute(pathname: string) {
  const path = withoutLocale(pathname).replace(/\/?$/, '/');
  if (path === '/tools/chartlab/') return 'chartlab';
  if (glossaryPrimaryPaths.has(path)) return 'glossary';
  if (['/tools/delivery-suite/','/tools/backtest/'].includes(path)) return 'practice';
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
