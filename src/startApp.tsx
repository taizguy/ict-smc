import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { showChunkRetryBanner } from './utils/chunkRetryBanner';
import { TranslationProvider } from './i18n/TranslationProvider';
import { localeFromPath } from './i18n/locale';
import { URDU_PUBLISHED } from './i18n/release';
import { progressiveReadingRoute } from './utils/auditedReadingRoutes';

const CHUNK_LOAD_ERROR_RE = /ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i;

function isChunkLoadError(message: string, name?: string): boolean {
  return CHUNK_LOAD_ERROR_RE.test(`${name ?? ''} ${message}`);
}

function registerGlobalErrorHooks(): void {
  if (typeof window === 'undefined') return;
  const win = window as Window & { __learnsmcErrorHooksInstalled?: boolean };
  if (win.__learnsmcErrorHooksInstalled) return;
  win.__learnsmcErrorHooksInstalled = true;

  window.addEventListener('error', (event: ErrorEvent) => {
    const err = event.error instanceof Error ? event.error : undefined;
    const message = err?.message || event.message || 'Unknown error';
    if (isChunkLoadError(message, err?.name)) {
      showChunkRetryBanner();
    }
    if (import.meta.env.PROD) {
      console.error({
        type: 'window.error',
        route: window.location.pathname,
        message,
        stack: err?.stack,
      });
    }
  });

  window.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
    const reason = event.reason;
    const err = reason instanceof Error ? reason : undefined;
    const message = err?.message || (typeof reason === 'string' ? reason : 'Unhandled promise rejection');
    if (isChunkLoadError(message, err?.name)) {
      showChunkRetryBanner();
    }
    if (import.meta.env.PROD) {
      console.error({
        type: 'window.unhandledrejection',
        route: window.location.pathname,
        message,
        reason: err?.stack ?? reason,
      });
    }
  });
}

registerGlobalErrorHooks();

// Review builds only; publication waits for the complete Urdu catalog.
const languagePreview = !URDU_PUBLISHED && import.meta.env.VITE_URDU_PREVIEW === 'true';
const locale = languagePreview || URDU_PUBLISHED ? localeFromPath(window.location.pathname) : 'en';
document.documentElement.lang = locale;
document.documentElement.dir = locale === 'ur' ? 'rtl' : 'ltr';
const catalog = locale === 'ur'
  ? (await Promise.all([
      import('./styles/urdu.css'),
      import('./i18n/loadCatalog').then(m => m.loadUrduCatalog(window.location.pathname)),
    ]))[1]
  : undefined;

const container = document.getElementById('root')!;
// Preserve the original document for script/network failures; no-JS visitors use it directly.
const readingHtml = container.innerHTML;
const hasReadingFallback = !!readingHtml.trim();
const progressive = document.documentElement.dataset.readingEnhancement === 'true' && progressiveReadingRoute(window.location.pathname) && hasReadingFallback;
if (document.documentElement.dataset.appStartup !== 'fallback' || progressive || !hasReadingFallback) {
  // Verified routes retain their real reading DOM until the complete view commits.
  // This is a staged createRoot enhancement, not hydration of a different tree.
  const mount = progressive ? document.createElement('div') : container;
  if (progressive) {
    mount.id = 'app-enhancement';
    mount.setAttribute('aria-hidden', 'true');
    mount.inert = true;
    Object.assign(mount.style, {position:'absolute',top:'0',left:'-200vw',width:'100%',visibility:'hidden',pointerEvents:'none'});
    container.after(mount);
  }
  const appRoot = createRoot(mount);
  let hasReadyCommitted = false;
  const restoreReadingView = () => {
    appRoot.unmount();
    if (progressive) mount.remove(); else container.innerHTML = readingHtml;
    window.removeEventListener('learnsmc:page-ready', finishStartup);
  };
  const finishStartup = () => {
    hasReadyCommitted = true;
    window.removeEventListener('learnsmc:startup-timeout', restoreReadingView);
    if (progressive) {
      // Promote the mounted container itself so React's event delegation stays intact.
      const focused = document.activeElement;
      const href = focused instanceof HTMLAnchorElement ? focused.getAttribute('href') : null;
      const normalizeSummary = (el: HTMLDetailsElement) =>
        el.querySelector('summary')?.textContent?.replace(/\s+/g, ' ').trim() || '';
      const sourceDetails = Array.from(container.querySelectorAll<HTMLDetailsElement>('details'));
      const openSnapshots = sourceDetails
        .map((el, index) => (el.open ? { id: el.id, summary: normalizeSummary(el), index } : null))
        .filter((item): item is { id: string; summary: string; index: number } => item !== null);
      if (openSnapshots.length > 0) {
        const targetDetails = Array.from(mount.querySelectorAll<HTMLDetailsElement>('details'));
        for (const snap of openSnapshots) {
          const match =
            (snap.id ? targetDetails.find(d => d.id === snap.id) : undefined) ??
            (snap.summary ? targetDetails.find(d => normalizeSummary(d) === snap.summary) : undefined) ??
            targetDetails[snap.index];
          if (match) match.open = true;
        }
      }
      mount.removeAttribute('style'); mount.removeAttribute('aria-hidden'); mount.inert = false;
      container.replaceWith(mount); mount.id = 'root';
      if (href) Array.from(mount.querySelectorAll<HTMLAnchorElement>('a[href]')).find(link => link.getAttribute('href') === href)?.focus({preventScroll:true});
    }
  };
  const handlePreservePrerender = () => {
    if (!hasReadyCommitted && hasReadingFallback) {
      window.removeEventListener('learnsmc:startup-timeout', restoreReadingView);
      document.documentElement.dataset.appStartup = 'fallback';
      queueMicrotask(restoreReadingView);
    }
    showChunkRetryBanner();
  };
  // Clean up timed-out enhancement roots on progressive routes too, keeping the static reading view intact.
  if (hasReadingFallback) window.addEventListener('learnsmc:startup-timeout', restoreReadingView, { once: true });
  window.addEventListener('learnsmc:page-ready', finishStartup, { once: true });
  appRoot.render(
    <StrictMode>
      <TranslationProvider locale={locale} catalog={catalog} preview={languagePreview}>
        <ErrorBoundary fallbackHtml={hasReadingFallback ? readingHtml : undefined} onPreservePrerender={handlePreservePrerender}><App /></ErrorBoundary>
      </TranslationProvider>
    </StrictMode>,
  );
}
