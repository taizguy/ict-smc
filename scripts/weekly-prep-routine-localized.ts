import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { WeeklyPrepRoutineContent } from '../src/components/WeeklyPrepRoutineContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { weeklyPrepRoutineTranslations } from '../src/data/chapters/weeklyPrepRoutineTranslations';
import { weeklyPrepRoutinePath } from '../src/data/chapters/weeklyPrepRoutineLesson';

export function localizeWeeklyPrepRoutineDocument(html: string, pathname: string) {
  if (pathname !== weeklyPrepRoutinePath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('wpr-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 89 (ID 1089) Weekly Prep Routine article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...weeklyPrepRoutineTranslations, ...urdu },
      children: createElement(WeeklyPrepRoutineContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
