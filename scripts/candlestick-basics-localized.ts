import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { CandlestickBasicsContent } from '../src/components/CandlestickBasicsContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { candlestickBasicsTranslations } from '../src/data/chapters/candlestickBasicsTranslations';
import { candlestickBasicsPath } from '../src/data/chapters/candlestickBasicsLesson';

export function localizeCandlestickBasicsDocument(html: string, pathname: string) {
  if (pathname !== candlestickBasicsPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('cb-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 6 (ID 1006) Candlestick Basics article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...candlestickBasicsTranslations, ...urdu },
      children: createElement(CandlestickBasicsContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
