import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { TimeframeSelectionContent } from '../src/components/TimeframeSelectionContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { timeframeSelectionTranslations } from '../src/data/chapters/timeframeSelectionTranslations';
import { timeframeSelectionPath } from '../src/data/chapters/timeframeSelectionLesson';

export function localizeTimeframeSelectionDocument(html: string, pathname: string) {
  if (pathname !== timeframeSelectionPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('tfs-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 53 (ID 39) Timeframe Selection article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...timeframeSelectionTranslations, ...urdu },
      children: createElement(TimeframeSelectionContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
