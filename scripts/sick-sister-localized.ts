import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { SickSisterLessonContent } from '../src/components/SickSisterLessonContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { sickSisterTranslations } from '../src/data/chapters/sickSisterTranslations';
import { sickSisterPath } from '../src/data/chapters/sickSisterLesson';

/** Translate Chapter 71 (ID 57) Sick Sister document body into native Urdu. */
export function localizeSickSisterDocument(html: string, pathname: string) {
  if (pathname !== sickSisterPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('ss71-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 71 (ID 57) Sick Sister article body missing');
  const mergedCatalog = { ...sickSisterTranslations, ...urdu };
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: mergedCatalog,
      children: createElement(SickSisterLessonContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
