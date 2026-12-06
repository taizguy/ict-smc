import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { CandleRangeTheoryContent } from '../src/components/CandleRangeTheoryContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { candleRangeTheoryTranslations } from '../src/data/chapters/candleRangeTheoryTranslations';
import { candleRangeTheoryPath } from '../src/data/chapters/candleRangeTheoryLesson';

export function localizeCandleRangeTheoryDocument(html: string, pathname: string) {
  if (pathname !== candleRangeTheoryPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('crt-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 62 (ID 54) Candle Range Theory article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...candleRangeTheoryTranslations, ...urdu },
      children: createElement(CandleRangeTheoryContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
