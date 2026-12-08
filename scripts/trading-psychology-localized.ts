import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { TradingPsychologyContent } from '../src/components/TradingPsychologyContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { tradingPsychologyTranslations } from '../src/data/chapters/tradingPsychologyTranslations';
import { tradingPsychologyPath } from '../src/data/chapters/tradingPsychologyLesson';

export function localizeTradingPsychologyDocument(html: string, pathname: string) {
  if (pathname !== tradingPsychologyPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('tp-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 86 (ID 1086) Trading Psychology article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...tradingPsychologyTranslations, ...urdu },
      children: createElement(TradingPsychologyContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
