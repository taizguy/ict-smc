import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { EntryModelAnatomyContent } from '../src/components/EntryModelAnatomyContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { entryModelAnatomyTranslations } from '../src/data/chapters/entryModelAnatomyTranslations';
import { entryModelAnatomyPath } from '../src/data/chapters/entryModelAnatomyLesson';

export function localizeEntryModelAnatomyDocument(html: string, pathname: string) {
  if (pathname !== entryModelAnatomyPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('ema-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 63 (ID 1063) Entry Model Anatomy article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...entryModelAnatomyTranslations, ...urdu },
      children: createElement(EntryModelAnatomyContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
