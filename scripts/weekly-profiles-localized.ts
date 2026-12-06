import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { WeeklyProfilesContent } from '../src/components/WeeklyProfilesContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { weeklyProfilesTranslations } from '../src/data/chapters/weeklyProfilesTranslations';
import { weeklyProfilesPath } from '../src/data/chapters/weeklyProfilesLesson';

export function localizeWeeklyProfilesDocument(html: string, pathname: string) {
  if (pathname !== weeklyProfilesPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('wp12-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 46 (ID 27) Weekly Profiles article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...weeklyProfilesTranslations, ...urdu },
      children: createElement(WeeklyProfilesContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
