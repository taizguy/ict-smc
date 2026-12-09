import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { NqEsPlaybookContent } from '../src/components/NqEsPlaybookContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { nqEsPlaybookTranslations } from '../src/data/chapters/nqEsPlaybookTranslations';
import { nqEsPlaybookPath } from '../src/data/chapters/nqEsPlaybookLesson';

export function localizeNqEsPlaybookDocument(html: string, pathname: string) {
  if (pathname !== nqEsPlaybookPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('nq-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 94 (ID 1094) NQ/ES Playbook article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...nqEsPlaybookTranslations, ...urdu },
      children: createElement(NqEsPlaybookContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
