import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { NyLunchAfternoonContent } from '../src/components/NyLunchAfternoonContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { nyLunchAfternoonTranslations } from '../src/data/chapters/nyLunchAfternoonTranslations';
import { nyLunchAfternoonPath } from '../src/data/chapters/nyLunchAfternoonLesson';

export function localizeNyLunchAfternoonDocument(html: string, pathname: string) {
  if (pathname !== nyLunchAfternoonPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('ny-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 40 (ID 61) NY Lunch & Afternoon article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...nyLunchAfternoonTranslations, ...urdu },
      children: createElement(NyLunchAfternoonContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
