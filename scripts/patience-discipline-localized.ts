import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { PatienceDisciplineContent } from '../src/components/PatienceDisciplineContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { patienceDisciplineTranslations } from '../src/data/chapters/patienceDisciplineTranslations';
import { patienceDisciplinePath } from '../src/data/chapters/patienceDisciplineLesson';

export function localizePatienceDisciplineDocument(html: string, pathname: string) {
  if (pathname !== patienceDisciplinePath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('pd-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 87 (ID 1087) Patience Discipline article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...patienceDisciplineTranslations, ...urdu },
      children: createElement(PatienceDisciplineContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
