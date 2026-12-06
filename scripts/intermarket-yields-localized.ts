import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { IntermarketYieldsContent } from '../src/components/IntermarketYieldsContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { intermarketYieldsTranslations } from '../src/data/chapters/intermarketYieldsTranslations';
import { intermarketYieldsPath } from '../src/data/chapters/intermarketYieldsLesson';

export function localizeIntermarketYieldsDocument(html: string, pathname: string) {
  if (pathname !== intermarketYieldsPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('iy-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 61 (ID 40) Intermarket Yields article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...intermarketYieldsTranslations, ...urdu },
      children: createElement(IntermarketYieldsContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
