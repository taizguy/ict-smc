import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse, parseFragment, serialize } from 'parse5';
import { RiskRewardExpectancyContent } from '../src/components/RiskRewardExpectancyContent';
import { TranslationProvider } from '../src/i18n/TranslationProvider';
import { urdu } from '../src/i18n/urdu';
import { riskRewardExpectancyTranslations } from '../src/data/chapters/riskRewardExpectancyTranslations';
import { riskRewardExpectancyPath } from '../src/data/chapters/riskRewardExpectancyLesson';

export function localizeRiskRewardExpectancyDocument(html: string, pathname: string) {
  if (pathname !== riskRewardExpectancyPath) return html;
  const doc = parse(html) as any;
  const find = (n: any): any =>
    n.attrs?.some((a: any) => a.name === 'class' && a.value.split(' ').includes('rre-document'))
      ? n
      : (n.childNodes || []).map(find).find(Boolean);
  const old = find(doc);
  if (!old) throw new Error('Chapter 81 (ID 1081) Risk-Reward Expectancy article body missing');
  const markup = renderToStaticMarkup(
    createElement(TranslationProvider, {
      locale: 'ur',
      catalog: { ...riskRewardExpectancyTranslations, ...urdu },
      children: createElement(RiskRewardExpectancyContent, { staticOnly: true }),
    }),
  );
  const replacement = (parseFragment(markup) as any).childNodes[0];
  replacement.attrs.push({ name: 'data-native-locale', value: 'ur' });
  const parent = old.parentNode;
  replacement.parentNode = parent;
  parent.childNodes[parent.childNodes.indexOf(old)] = replacement;
  return serialize(doc);
}
