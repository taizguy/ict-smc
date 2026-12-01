import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { ChainOfCustodyContent } from '../src/components/ChainOfCustodyContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { chainOfCustodyTranslations } from '../src/data/chapters/chainOfCustodyTranslations';
import { chainOfCustodyPath } from '../src/data/chapters/chainOfCustodyLesson';

export function localizeChainOfCustodyDocument(html: string, pathname: string) {
  if (pathname !== chainOfCustodyPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('coc-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 55 (ID 66) Chain of Custody article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...chainOfCustodyTranslations, ...urdu },
      children: createElement(ChainOfCustodyContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
