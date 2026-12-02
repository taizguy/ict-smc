import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { StdDevProjectionsContent } from '../src/components/StdDevProjectionsContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { stdDevProjectionsTranslations } from '../src/data/chapters/stdDevProjectionsTranslations';
import { stdDevProjectionsPath } from '../src/data/chapters/stdDevProjectionsLesson';

export function localizeStdDevProjectionsDocument(html: string, pathname: string) {
  if (pathname !== stdDevProjectionsPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('sdp-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 57 (ID 1057) Standard Deviation Projections article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...stdDevProjectionsTranslations, ...urdu },
      children: createElement(StdDevProjectionsContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
