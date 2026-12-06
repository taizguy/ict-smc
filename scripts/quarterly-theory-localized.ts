import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { QuarterlyTheoryContent } from '../src/components/QuarterlyTheoryContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { quarterlyTheoryTranslations } from '../src/data/chapters/quarterlyTheoryTranslations';
import { quarterlyTheoryPath } from '../src/data/chapters/quarterlyTheoryLesson';

export function localizeQuarterlyTheoryDocument(html: string, pathname: string) {
  if (pathname !== quarterlyTheoryPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('qt-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 49 (ID 1049) Quarterly Theory article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...quarterlyTheoryTranslations, ...urdu },
      children: createElement(QuarterlyTheoryContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
