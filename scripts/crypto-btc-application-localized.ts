import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { CryptoBtcApplicationContent } from '../src/components/CryptoBtcApplicationContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { cryptoBtcApplicationTranslations } from '../src/data/chapters/cryptoBtcApplicationTranslations';
import { cryptoBtcApplicationPath } from '../src/data/chapters/cryptoBtcApplicationLesson';

export function localizeCryptoBtcApplicationDocument(html: string, pathname: string) {
  if (pathname !== cryptoBtcApplicationPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('btc-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 96 (ID 1096) Crypto BTC Application article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...cryptoBtcApplicationTranslations, ...urdu },
      children: createElement(CryptoBtcApplicationContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
