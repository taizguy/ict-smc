import { parse, parseFragment, serialize, defaultTreeAdapter, html, type DefaultTreeAdapterTypes as HTML } from 'parse5';
import { languageAlternates, localizedHref, SITE_ORIGIN } from '../src/i18n/locale';
import { t, type TranslationCatalog } from '../src/i18n/translate';
import { contextualFragments } from '../src/utils/contextualLinks';
import { curriculumHref } from '../src/utils/curriculumMigration';

const textAttributes = new Set(['title', 'alt', 'aria-label', 'aria-description', 'placeholder']);
const schemaTextKeys = new Set(['name', 'headline', 'description', 'text', 'articleSection', 'alternativeHeadline', 'about', 'educationalLevel', 'learningResourceType']);
const documentTypes = new Set(['WebPage', 'Article', 'BlogPosting', 'LearningResource', 'CollectionPage', 'DigitalDocument', 'WebApplication', 'ItemPage', 'DefinedTermSet', 'AboutPage', 'ContactPage', 'FAQPage']);
const escaped = (text: string) => text.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]!));
const textContent = (node: HTML.Node): string => node.nodeName === '#text' ? (node as HTML.TextNode).value : 'childNodes' in node ? node.childNodes.map(textContent).join('') : '';

/** Older static headers lack the runtime switcher; never append a second one. */
const ensureHeaderLanguage = (source:string, pathname:string, locale:'en'|'ur') => {
  source=source.replace(/<nav\b[^>]*data-static-header-language[^>]*>[\s\S]*?<\/nav>/g,'');
  if (/class="[^"]*language-toggle/.test(source)) return source;
  const control=`<nav data-static-header-language class="language-switcher language-toggle" data-language="${locale}" aria-label="${locale==='ur'?'زبان منتخب کریں':'Choose language'}" dir="ltr"><span class="language-toggle-thumb" aria-hidden="true"></span><a href="${localizedHref(pathname,'en')}" hreflang="en" lang="en" translate="no"${locale==='en'?' aria-current="page"':''}>EN</a><a href="${localizedHref(pathname,'ur')}" hreflang="ur" lang="ur" translate="no"${locale==='ur'?' aria-current="page"':''}>اردو</a></nav>`;
  return source.replace('</header>',control+'</header>');
};

const attribute = (node: HTML.Element, name: string) => node.attrs.find(a => a.name === name)?.value;
const set = (node: HTML.Element, name: string, value: string) => {
  const existing = node.attrs.find(a => a.name === name);
  if (existing) existing.value = value; else node.attrs.push({ name, value });
};

const linkClassForUrl = (url: string) => {
  if (/^https?:\/\//i.test(url)) return 'rr-inline-link rr-link-ext';
  const clean = url.replace(/^\/ur(?=\/)/, '');
  if (clean.startsWith('/tools/glossary/')) return 'rr-inline-link rr-link-glossary';
  if (clean.startsWith('/tools/') || clean.startsWith('/practice/')) return 'rr-inline-link rr-link-tool';
  return 'rr-inline-link';
};

const URDU_HIGHLIGHT_RULES: ReadonlyArray<[string, 'key' | 'level' | 'confirm' | 'warn']> = [
  ['فیئر ویلیو گیپ', 'key'],
  ['آرڈر بلاک', 'key'],
  ['بریکر بلاک', 'key'],
  ['مارکیٹ اسٹرکچر شفٹ', 'key'],
  ['مارکیٹ اسٹرکچر', 'key'],
  ['لیکویڈیٹی سویپ', 'key'],
  ['بائی سائیڈ لیکویڈیٹی', 'level'],
  ['سیل سائیڈ لیکویڈیٹی', 'level'],
  ['لیکویڈیٹی', 'key'],
  ['ڈیلنگ رینج', 'key'],
  ['ایکویلبریم', 'level'],
  ['اوپننگ رینج', 'level'],
  ['بریک آف اسٹرکچر', 'confirm'],
  ['ڈسپلیسمنٹ', 'confirm'],
  ['تخفیف', 'confirm'],
  ['کینڈل اسٹک', 'key'],
  ['ابطال', 'warn'],
  ['اسٹاپ لاس', 'warn'],
  ['سلپیج', 'warn'],
  ['ڈرا ڈاؤن', 'warn'],
  ['مڈنائٹ اوپن', 'level'],
  ['نیویارک وقت', 'level'],
  ['کِل زون', 'key'],
  ['سوئنگ ہائی', 'level'],
  ['سوئنگ لو', 'level'],
  ['آرڈر بک', 'key'],
  ['اسپریڈ', 'warn'],
  ['سپریڈ', 'warn'],
  ['فیوچرز', 'level'],
  ['رسک مینجمنٹ', 'warn'],
  ['سیشن', 'level'],
  ['پریمیم', 'level'],
  ['ڈسکاؤنٹ', 'level'],
  ['آرڈر بلاکس', 'key'],
  ['فیئر ویلیو گیپس', 'key'],
  ['لمٹ آرڈرز', 'key'],
  ['Fair Value Gap', 'key'],
  ['Order Block', 'key'],
  ['Liquidity', 'key'],
  ['Displacement', 'confirm'],
  ['Consolidation', 'level'],
  ['Model 2', 'key'],
  ['OSOK', 'key'],
  ['COT', 'level'],
  ['FVG', 'key'],
];

const applyUrduHighlightHtml = (plainEscaped: string, used: Set<string>): string => {
  for (const [term, tone] of URDU_HIGHLIGHT_RULES) {
    if (used.has(term)) continue;
    const idx = plainEscaped.indexOf(term);
    if (idx < 0) continue;
    const prev = idx > 0 ? plainEscaped[idx - 1] : ' ';
    const next = idx + term.length < plainEscaped.length ? plainEscaped[idx + term.length] : ' ';
    if (/[\p{L}\p{N}]/u.test(prev) || /[\p{L}\p{N}]/u.test(next)) continue;
    used.add(term);
    return `${plainEscaped.slice(0, idx)}<mark class="hl-${tone}">${term}</mark>${plainEscaped.slice(idx + term.length)}`;
  }
  return plainEscaped;
};

/** Parse real HTML rather than replacing strings inside scripts, JSON, IDs or attributes. */
export function localizeHtml(source: string, pathname: string, catalog: TranslationCatalog, options: { preview?: boolean; indexable?: boolean; availablePaths?: ReadonlySet<string>; nativeReadingRoot?: boolean; onMissing?: (text: string) => void } = {}): string {
  const document = parse(ensureHeaderLanguage(source.replace(/<nav\b[^>]*data-language-switcher[^>]*>[\s\S]*?<\/nav>/g, ''),pathname,'ur'));
  const translate = (text: string) => {
    const result = t(text, 'ur', catalog);
    const normalized = text.replace(/\s+/g, ' ').trim();
    if (result === text && /[a-z]{3}/i.test(text) && !Object.hasOwn(catalog, normalized)) options.onMissing?.(normalized);
    return result;
  };
  const localizedPath = localizedHref(pathname, 'ur');
  const lessonLinkedUrls = new Set<string>();
  const usedUrduHighlights = new Set<string>();
  const localLink = (href: string) => {
    if (href === '/articles/feed.xml') return '/ur/articles/feed.xml';
    const canonical = curriculumHref(href);
    let url: URL;
    try { url = new URL(canonical, SITE_ORIGIN); } catch { return canonical; }
    if (url.origin !== SITE_ORIGIN || (options.availablePaths && !options.availablePaths.has(url.pathname))) return canonical;
    const target = localizedHref(canonical, 'ur');
    return canonical.startsWith('https:') && !target.startsWith('https:') ? SITE_ORIGIN + target : target;
  };
  function schema(value: any, key = '', identity = false): any {
    if (Array.isArray(value)) return value.map(v => schema(v, key, identity));
    if (value && typeof value === 'object') {
      const isIdentity = ['Person', 'Organization', 'WebSite'].includes(value['@type']);
      const result = Object.fromEntries(Object.entries(value).map(([k, v]) => [k, k === 'inLanguage' && value['@type'] === 'MediaObject' ? v : schema(v, k, isIdentity)]));
      if (documentTypes.has(value['@type'])) result.inLanguage = 'ur';
      if (value['@type'] === 'WebSite') result.inLanguage = ['en', 'ur'];
      return result;
    }
    if (typeof value !== 'string') return value;
    if (key === '@id' && /#(?:organization|website|author|person)$/.test(value)) return value;
    if (key === 'inLanguage') return 'ur';
    if (schemaTextKeys.has(key) && !identity) return translate(value);
    if (!identity && ['url', '@id', 'item', 'mainEntityOfPage'].includes(key) && value.startsWith(SITE_ORIGIN)) return localLink(value);
    return value;
  }
  let head: HTML.Element | undefined;
  function visit(node: HTML.Node, skip = false) {
    // These bodies are replaced by native locale rendering, not translated text nodes.
    // Continue validating the head; discarded English fragments are not missing Urdu.
    if ('tagName' in node && attribute(node, 'data-native-locale') === 'ur') return;
    if (options.nativeReadingRoot && 'tagName' in node && attribute(node, 'id') === 'root') return;
    if ('tagName' in node) {
      if (node.tagName === 'html') { set(node, 'lang', 'ur'); set(node, 'dir', 'rtl'); }
      if (node.tagName === 'svg' && attribute(node, 'class')?.split(' ').includes('chapter-diagram-canvas')) set(node, 'lang', 'ur');
      if (node.tagName === 'head') {
        head = node;
        node.childNodes = node.childNodes.filter(child => !('tagName' in child && child.tagName === 'link' && attribute(child, 'hreflang')));
      }
      const accentSource = attribute(node, 'data-accent-source');
      if (accentSource) {
        const sentence = translate(accentSource);
        const focus = attribute(node, 'data-accent-focus-ur') || translate(attribute(node, 'data-accent-focus') || '');
        const index = sentence.toLowerCase().indexOf(focus.toLowerCase());
        const tone = ['sage', 'coral', 'violet'].includes(attribute(node, 'data-accent-tone') || '') ? attribute(node, 'data-accent-tone')! : 'sage';
        const markup = index < 0 || !focus ? escaped(sentence) : `${escaped(sentence.slice(0, index))}<span class="ink-accent ink-accent--${tone}">${escaped(sentence.slice(index, index + focus.length))}</span>${escaped(sentence.slice(index + focus.length))}`;
        const replacement = parseFragment(markup);
        node.childNodes = [];
        for (const child of [...replacement.childNodes]) defaultTreeAdapter.appendChild(node, child);
        set(node, 'translate', 'no');
      }
      if (attribute(node, 'data-reading-source')) {
        const translated=translate(attribute(node, 'data-reading-source')!).replace(/^\d+\.\d+\s*/,'');
        node.childNodes=[];
        defaultTreeAdapter.appendChild(node,defaultTreeAdapter.createTextNode(translated));
        set(node,'translate','no');
      }
      if (node.tagName === 'div' && (attribute(node, 'class') || '').includes('rr-text-content')) {
        const walkAnchors = (el: HTML.Node) => {
          if ('tagName' in el && el.tagName === 'a') {
            const h = attribute(el, 'href') || '';
            if (h.startsWith('/')) {
              const clean = h.split('?')[0].split('#')[0];
              lessonLinkedUrls.add(clean);
              lessonLinkedUrls.add(localLink(clean));
            }
          }
          if ('childNodes' in el) el.childNodes.forEach(walkAnchors);
        };
        walkAnchors(node);
      }
      if (node.tagName === 'p' && attribute(node, 'data-lesson-content') !== undefined) {
        const translated = translate(textContent(node));
        const isDelivery = attribute(node, 'data-delivery-content') !== undefined;
        const is2025 = /data-mentorship-2025/.test(source);
        const parts = contextualFragments(translated, pathname, is2025 ? 4 : isDelivery ? 3 : 4, lessonLinkedUrls);
        parts.forEach(part => {
          if (part.href) {
            const clean = part.href.split('?')[0].split('#')[0];
            lessonLinkedUrls.add(clean);
            lessonLinkedUrls.add(localLink(clean));
          }
        });
        const fragments = parts.map(fragment => fragment.href ? `<a class="${linkClassForUrl(fragment.href)}" href="${escaped(fragment.href)}">${escaped(fragment.text)}</a>` : applyUrduHighlightHtml(escaped(fragment.text), usedUrduHighlights)).join('');
        const replacement = parseFragment(fragments);
        node.childNodes = [];
        for (const child of [...replacement.childNodes]) defaultTreeAdapter.appendChild(node, child);
        set(node, 'translate', 'no');
      }
      if (!skip && (node.tagName === 'p' || node.tagName === 'li') && attribute(node, 'data-lesson-content') === undefined && attribute(node, 'translate') !== 'no') {
        const directTexts = node.childNodes
          .filter((child): child is HTML.TextNode => child.nodeName === '#text')
          .map(child => child.value.replace(/\s+/g, ' ').trim())
          .filter(value => value.length >= 8 && /[a-z]{3}/i.test(value));
        const hasUrduAlready = /[\u0600-\u06FF]/.test(textContent(node));
        const hasInlineHighlightOrLink = node.childNodes.some(child => 'tagName' in child && (child.tagName === 'mark' || child.tagName === 'a'));
        if (!hasUrduAlready && hasInlineHighlightOrLink && directTexts.some(v => v.length >= 16) && directTexts.every(v => translate(v) === v)) {
          skip = true;
        }
      }
      if (attribute(node, 'translate') === 'no') skip = true;
      for (const attr of node.attrs) if (!skip && textAttributes.has(attr.name)) attr.value = translate(attr.value);
      if (node.tagName === 'a' && attribute(node, 'href') && !attribute(node, 'hreflang')) set(node, 'href', localLink(attribute(node, 'href')!));
      if (node.tagName === 'img' && /^\/images\/articles\/[^/]+\.svg$/.test(attribute(node, 'src') || '')) set(node, 'src', attribute(node, 'src')!.replace(/\.svg$/, '-ur.svg'));
      if (node.tagName === 'link') {
        const rel = attribute(node, 'rel');
        if (rel === 'canonical') set(node, 'href', SITE_ORIGIN + localizedPath);
        if (rel === 'alternate' && attribute(node, 'type') === 'application/rss+xml') set(node, 'href', SITE_ORIGIN + '/ur/articles/feed.xml');
      }
      if (node.tagName === 'meta') {
        const key = attribute(node, 'name') || attribute(node, 'property') || '';
        const content = attribute(node, 'content') || '';
        if (['description', 'og:title', 'og:description', 'og:image:alt', 'twitter:image:alt', 'twitter:title', 'twitter:description', 'learnsmc-heading'].includes(key)) set(node, 'content', translate(content));
        if (key === 'og:url') set(node, 'content', SITE_ORIGIN + localizedPath);
        if (key === 'og:locale') set(node, 'content', 'ur_PK');
        if (key === 'robots' && (options.preview || options.indexable === false)) set(node, 'content', 'noindex, follow');
      }
      if (node.tagName === 'script') {
        if (attribute(node, 'type') === 'application/ld+json') {
          const text = node.childNodes.find(child => child.nodeName === '#text') as HTML.TextNode | undefined;
          if (text) text.value = JSON.stringify(schema(JSON.parse(text.value))).replace(/</g, '\\u003c');
        }
        return;
      }
      if (['style', 'pre', 'code'].includes(node.tagName)) return;
    }
    if (node.nodeName === '#text' && !skip) (node as HTML.TextNode).value = translate((node as HTML.TextNode).value);
    if ('childNodes' in node) node.childNodes.forEach(child => visit(child, skip));
  }
  visit(document);
  if (head) defaultTreeAdapter.appendChild(head, defaultTreeAdapter.createElement('link', html.NS.HTML, [
    { name: 'rel', value: 'preload' }, { name: 'as', value: 'font' }, { name: 'type', value: 'font/woff2' },
    { name: 'href', value: '/fonts/noto-naskh-arabic.woff2' }, { name: 'crossorigin', value: '' },
  ]));
  if (head && !options.preview && options.indexable !== false) {
    for (const alternate of languageAlternates(pathname)) {
      const link = defaultTreeAdapter.createElement('link', html.NS.HTML, [
        { name: 'rel', value: 'alternate' }, { name: 'hreflang', value: alternate.language }, { name: 'href', value: alternate.href },
      ]);
      defaultTreeAdapter.appendChild(head, link);
    }
  }
  return serialize(document);
}

/** Include the current language even when an editorial series has no translation yet. */
export function addLanguageAlternates(source: string, pathname: string, indexable = true): string {
  const links = indexable ? languageAlternates(pathname).map(item => `<link rel="alternate" hreflang="${item.language}" href="${item.href}" />`).join('') : '';
  return source.replace(/<link\b[^>]*hreflang="[^"]+"[^>]*>/g, '').replace('</head>', `${links}</head>`);
}

export function addEnglishAlternates(source: string, pathname: string, indexable = true): string {
  return ensureHeaderLanguage(addLanguageAlternates(source, pathname, indexable).replace(/<nav\b[^>]*data-language-switcher[^>]*>[\s\S]*?<\/nav>/g, ''),pathname,'en');
}
