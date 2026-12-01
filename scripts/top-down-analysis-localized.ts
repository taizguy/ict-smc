import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { TopDownAnalysisContent } from '../src/components/TopDownAnalysisContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { topDownAnalysisTranslations } from '../src/data/chapters/topDownAnalysisTranslations';
import { topDownAnalysisPath } from '../src/data/chapters/topDownAnalysisLesson';

export function localizeTopDownAnalysisDocument(html: string, pathname: string) {
  if (pathname !== topDownAnalysisPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('tda-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 51 (ID 22) Top-Down Analysis article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...topDownAnalysisTranslations, ...urdu },
      children: createElement(TopDownAnalysisContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
