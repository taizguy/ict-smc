import React, { useState, useEffect, useRef } from 'react';
import { getLenis } from '../hooks/useSmoothScroll';
import { GlossaryCatalogue } from './GlossaryCatalogue';
import { conceptIndex as ictConcepts } from '../data/conceptIndex.generated';
import { resolveGlossaryUrl } from '../utils/glossaryRoutes';
import { glossaryReviewFor } from '../data/glossaryReview';
import {
  glossaryMetadata,
  glossarySchema,
  glossarySocialImage,
} from '../utils/glossaryReference';
import { useTranslation } from '../i18n/TranslationProvider';
import { withoutLocale } from '../i18n/locale';

/** Lightweight hub & category view for `/tools/glossary/` without pulling in concept SVG diagrams. */
export function GlossaryHubView({ pathname }: { pathname: string }) {
  const { locale, t, href } = useTranslation();
  const path = withoutLocale(pathname);
  const state = resolveGlossaryUrl(path);
  const category = state.categoryInfo?.id || 'all';
  const [selectedCategory, setSelectedCategory] = useState(category);
  useEffect(() => setSelectedCategory(category), [category]);

  const [query, setQuery] = useState(() =>
    typeof window !== 'undefined' ? new URLSearchParams(location.search).get('q') || '' : ''
  );
  const [debounced, setDebounced] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const previousPath = useRef(path);

  useEffect(() => {
    if (location.hash) return;
    const frame = requestAnimationFrame(() => {
      const lenis = getLenis();
      if (lenis) {
        lenis.resize();
        lenis.scrollTo(0, { immediate: true, force: true });
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, [path]);

  const meta = glossaryMetadata(path, locale);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(query.trim());
      if (typeof window !== 'undefined') {
        const u = new URL(location.href);
        if (query.trim()) u.searchParams.set('q', query.trim());
        else u.searchParams.delete('q');
        u.searchParams.delete('term');
        u.searchParams.delete('tab');
        history.replaceState({}, '', u);
      }
    }, 160);
    return () => clearTimeout(timer);
  }, [query, path]);

  useEffect(() => {
    if (previousPath.current !== path) {
      setQuery('');
      setDebounced('');
      previousPath.current = path;
    }
  }, [path]);

  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.key === '/' &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !(e.target as HTMLElement).closest('input,textarea,select,[contenteditable]')
      ) {
        e.preventDefault();
        input.current?.focus();
      }
      if (e.key === 'Escape' && document.activeElement === input.current) {
        setQuery('');
      }
    }
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, []);

  useEffect(() => {
    const canonical = 'https://learnsmc.xyz' + href(path);
    document.title = t(meta.title);
    for (const [attr, key, value] of [
      ['name', 'description', t(meta.description)],
      ['name', 'learnsmc-heading', t(meta.h1)],
      ['property', 'og:title', t(meta.title)],
      ['property', 'og:description', t(meta.description)],
      ['name', 'twitter:title', t(meta.title)],
      ['name', 'twitter:description', t(meta.description)],
      ['property', 'og:url', canonical],
      ['property', 'og:image:alt', t(meta.h1)],
      ['name', 'twitter:image:alt', t(meta.h1)],
    ]) {
      let el = document.head.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.append(el);
      }
      el.setAttribute('content', value);
    }
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonical);
    for (const lang of ['en', 'ur', 'x-default']) {
      document
        .querySelector(`link[hreflang="${lang}"]`)
        ?.setAttribute('href', 'https://learnsmc.xyz' + (lang === 'ur' ? '/ur' : '') + path);
    }
    let script = document.querySelector('script[type="application/ld+json"]');
    if (!script) {
      script = document.createElement('script');
      script.setAttribute('type', 'application/ld+json');
      document.head.append(script);
    }
    script.textContent = JSON.stringify(glossarySchema(path, locale, t));
    for (const key of ['og:image', 'twitter:image']) {
      let tag = document.querySelector(
        `meta[${key.startsWith('og:') ? 'property' : 'name'}="${key}"]`
      );
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(key.startsWith('og:') ? 'property' : 'name', key);
        document.head.append(tag);
      }
      tag.setAttribute('content', glossarySocialImage(path, locale));
    }
  }, [path, locale]);

  function navigate(e: React.MouseEvent<HTMLAnchorElement>) {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const u = new URL(e.currentTarget.href);
    if (u.origin !== location.origin) return;
    e.preventDefault();
    history.pushState({}, '', u.pathname);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }

  const visible = ictConcepts.filter(
    (c) =>
      (selectedCategory === 'all' || c.category === selectedCategory) &&
      `${t(c.name)} ${glossaryReviewFor(c.id).display.join(' ')} ${glossaryReviewFor(c.id).definition.join(' ')}`
        .toLowerCase()
        .includes(debounced.toLowerCase())
  );

  return (
    <GlossaryCatalogue
      path={path}
      category={selectedCategory}
      onSelectCategory={setSelectedCategory}
      heading={t(meta.h1)}
      query={query}
      setQuery={setQuery}
      visible={visible.map((c) => c.id)}
      input={input}
      navigate={navigate}
    />
  );
}
