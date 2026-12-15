import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { WeeklyRangeExpansionContent } from '../src/components/WeeklyRangeExpansionContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { weeklyRangeExpansionTranslations } from '../src/data/chapters/weeklyRangeExpansionTranslations';
import { weeklyRangeExpansionPath } from '../src/data/chapters/weeklyRangeExpansionLesson';

export function localizeWeeklyRangeExpansionDocument(html: string, pathname: string) {
  if (pathname !== weeklyRangeExpansionPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('wre-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 75 (ID 29) Weekly Range Expansion article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...weeklyRangeExpansionTranslations, ...urdu },
      children: createElement(WeeklyRangeExpansionContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
