import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { BeginnerStudyPlanContent } from '../src/components/BeginnerStudyPlanContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { beginnerStudyPlanTranslations } from '../src/data/chapters/beginnerStudyPlanTranslations';
import { beginnerStudyPlanPath } from '../src/data/chapters/beginnerStudyPlanLesson';

export function localizeBeginnerStudyPlanDocument(html: string, pathname: string) {
  if (pathname !== beginnerStudyPlanPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('bsp-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 92 (ID 47) Beginner Study Plan article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...beginnerStudyPlanTranslations, ...urdu },
      children: createElement(BeginnerStudyPlanContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
