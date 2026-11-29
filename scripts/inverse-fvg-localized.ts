import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { InverseFvgContent } from '../src/components/InverseFvgContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { inverseFvgTranslations } from '../src/data/chapters/inverseFvgTranslations';
import { inverseFvgPath } from '../src/data/chapters/inverseFvgLesson';

export function localizeInverseFvgDocument(html: string, pathname: string) {
  if (pathname !== inverseFvgPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('ifvg-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 28 (ID 14) Inverse FVG article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      // Keep ...urdu last so baseline Chapter 14 translations from delivery-edition-urdu.json remain exact.
      catalog: { ...inverseFvgTranslations, ...urdu },
      children: createElement(InverseFvgContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
