import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { VolumeImbalanceContent } from '../src/components/VolumeImbalanceContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { volumeImbalanceTranslations } from '../src/data/chapters/volumeImbalanceTranslations';
import { volumeImbalancePath } from '../src/data/chapters/volumeImbalanceLesson';

export function localizeVolumeImbalanceDocument(html: string, pathname: string) {
  if (pathname !== volumeImbalancePath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('vi-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 27 (ID 1027) Volume Imbalance article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...volumeImbalanceTranslations, ...urdu },
      children: createElement(VolumeImbalanceContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
