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
    <a onClick={event=>switchLanguage(event,'ur')} href={localizedHref(urFallback ?? path, 'ur')} title={isEnglishOnlyHistory(pathname)?'Urdu articles — this series is currently in English':undefined} hrefLang="ur" lang="ur" translate="no" style={{ fontFamily: "'Noto Naskh Arabic', 'Noto Sans Arabic', 'Urdu Typesetting', 'Noto Nastaliq Urdu', 'Geeza Pro', 'DejaVu Sans', 'Segoe UI', Tahoma, Arial, 'Noto Naskh Arabic Fallback', sans-serif", letterSpacing: 0, fontWeight: 500, fontStyle: 'normal' }} aria-current={locale === 'ur' ? 'page' : undefined}>اردو</a>
  </nav>;
}
