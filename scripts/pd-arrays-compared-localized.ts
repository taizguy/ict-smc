import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { PdArraysComparedContent } from '../src/components/PdArraysComparedContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { pdArraysComparedTranslations } from '../src/data/chapters/pdArraysComparedTranslations';
import { pdArraysComparedPath } from '../src/data/chapters/pdArraysComparedLesson';

export function localizePdArraysComparedDocument(html: string, pathname: string) {
  if (pathname !== pdArraysComparedPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('pac-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 36 (ID 1036) PD Arrays Compared article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...pdArraysComparedTranslations, ...urdu },
      children: createElement(PdArraysComparedContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
