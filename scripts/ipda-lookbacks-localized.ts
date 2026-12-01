import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { IpdaLookbacksContent } from '../src/components/IpdaLookbacksContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { ipdaLookbacksTranslations } from '../src/data/chapters/ipdaLookbacksTranslations';
import { ipdaLookbacksPath } from '../src/data/chapters/ipdaLookbacksLesson';

export function localizeIpdaLookbacksDocument(html: string, pathname: string) {
  if (pathname !== ipdaLookbacksPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('ipda-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 54 (ID 41) IPDA Lookbacks article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...ipdaLookbacksTranslations, ...urdu },
      children: createElement(IpdaLookbacksContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
