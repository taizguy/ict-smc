import { isEnglishOnlyHistory } from '../data/history-paths';
import { useTranslation } from '../i18n/TranslationProvider';
import { localizedHref, urduFallbackPath } from '../i18n/locale';
import { URDU_PUBLISHED } from '../i18n/release';
import { useState, type MouseEvent } from 'react';

/** Switch the current document while retaining its query and section anchor. */
export function LanguageSwitcher({path:providedPath}:{path?:string}={}) {
  const { locale, preview, t } = useTranslation();
  const [destination,setDestination] = useState(locale);
  if (!preview && !URDU_PUBLISHED) return null;
  const rawPathname = providedPath?.split(/[?#]/)[0] || (typeof window === 'undefined' ? '/' : window.location.pathname);
  const isNotFoundPath = /^\/(?:ur\/)?404(?:\.html|\/)?$/i.test(rawPathname);
  const pathname = isNotFoundPath ? '/' : rawPathname;
  const hasExplicitQueryOrHash = Boolean(!isNotFoundPath && providedPath && /[?#]/.test(providedPath));
  const sameBrowserPath = !isNotFoundPath && typeof window !== 'undefined' && pathname === window.location.pathname;
  const liveSuffix = sameBrowserPath && !hasExplicitQueryOrHash ? `${window.location.search}${window.location.hash}` : '';
  const path = isNotFoundPath ? '/' : providedPath ? `${providedPath}${liveSuffix}` : (typeof window === 'undefined' ? '/' : `${pathname}${window.location.search}${window.location.hash}`);
  const switchLanguage=(event:MouseEvent<HTMLAnchorElement>,next:'en'|'ur')=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
    event.preventDefault();
    if(next===locale)return;
    setDestination(next);
    const livePath = sameBrowserPath ? `${window.location.pathname}${window.location.search}${window.location.hash}` : path;
    const liveFallback = next === 'ur' ? urduFallbackPath(sameBrowserPath ? window.location.pathname : pathname) : null;
    const target = localizedHref(liveFallback ?? livePath, next);
    window.setTimeout(()=>window.location.assign(target),window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:160);
  };
  const urFallback = urduFallbackPath(pathname);
  return <nav aria-label={t('Choose language')} className="language-switcher language-toggle" data-language={destination} dir="ltr">
    <span className="language-toggle-thumb" aria-hidden="true"/>
    <a onClick={event=>switchLanguage(event,'en')} href={localizedHref(path, 'en')} hrefLang="en" lang="en" translate="no" aria-label="EN — English" aria-current={locale === 'en' ? 'page' : undefined}>EN</a>
    <a onClick={event=>switchLanguage(event,'ur')} href={localizedHref(urFallback ?? path, 'ur')} title={isEnglishOnlyHistory(pathname)?'Urdu articles — this series is currently in English':undefined} hrefLang="ur" lang="ur" translate="no" aria-label="اردو" aria-current={locale === 'ur' ? 'page' : undefined}>
      <span className="sr-only">اردو</span>
      <svg aria-hidden="true" viewBox="0 0 38 18" width="34" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M31.5 3.5v8.5M31.5 1.8h.1" />
        <path d="M27.5 8.5c-.2 3.2-1.8 5.2-4.2 5.7" />
        <path d="M20.2 8.2c0 3.2-1.4 5.4-3.6 6" />
        <path d="M13.5 9.2c-1.8 0-3-1.1-3-2.5 0-1.5 1.3-2.5 2.7-2.5 1.3 0 2.2.9 2.2 2.4 0 3.4-1.7 6.3-4.9 7.6" />
      </svg>
    </a>
  </nav>;
}
