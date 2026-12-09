import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { ForexPairsStudyContent } from '../src/components/ForexPairsStudyContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { forexPairsStudyTranslations } from '../src/data/chapters/forexPairsStudyTranslations';
import { forexPairsStudyPath } from '../src/data/chapters/forexPairsStudyLesson';

export function localizeForexPairsStudyDocument(html: string, pathname: string) {
  if (pathname !== forexPairsStudyPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('fx-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 95 (ID 1095) Forex Pairs Study article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...forexPairsStudyTranslations, ...urdu },
      children: createElement(ForexPairsStudyContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
