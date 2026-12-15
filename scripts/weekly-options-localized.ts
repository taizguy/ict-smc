import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { WeeklyOptionsContent } from '../src/components/WeeklyOptionsContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { weeklyOptionsTranslations } from '../src/data/chapters/weeklyOptionsTranslations';
import { weeklyOptionsPath } from '../src/data/chapters/weeklyOptionsLesson';

export function localizeWeeklyOptionsDocument(html: string, pathname: string) {
  if (pathname !== weeklyOptionsPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('wop-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 79 (ID 63) Weekly Options article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...weeklyOptionsTranslations, ...urdu },
      children: createElement(WeeklyOptionsContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
