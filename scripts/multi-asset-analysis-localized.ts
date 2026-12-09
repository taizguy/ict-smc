import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { MultiAssetAnalysisContent } from '../src/components/MultiAssetAnalysisContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { multiAssetAnalysisTranslations } from '../src/data/chapters/multiAssetAnalysisTranslations';
import { multiAssetAnalysisPath } from '../src/data/chapters/multiAssetAnalysisLesson';

export function localizeMultiAssetAnalysisDocument(html: string, pathname: string) {
  if (pathname !== multiAssetAnalysisPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('mat-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 97 (ID 46) Multi-Asset Analysis article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...multiAssetAnalysisTranslations, ...urdu },
      children: createElement(MultiAssetAnalysisContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
