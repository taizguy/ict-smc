import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { ImbalanceRebalancingContent } from '../src/components/ImbalanceRebalancingContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { imbalanceRebalancingTranslations } from '../src/data/chapters/imbalanceRebalancingTranslations';
import { imbalanceRebalancingPath } from '../src/data/chapters/imbalanceRebalancingLesson';

export function localizeImbalanceRebalancingDocument(html: string, pathname: string) {
  if (pathname !== imbalanceRebalancingPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('ir-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 25 (ID 1025) Imbalance and Rebalancing article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...imbalanceRebalancingTranslations, ...urdu },
      children: createElement(ImbalanceRebalancingContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
