import { ArrowRight, ChevronDown } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

/** Native exclusive disclosure: works identically before, after, or without JavaScript. */
export function LearningFAQ({ items }: { items: string[][] }) {
 const { t, href } = useTranslation();
 return <section className="learning-faq"><h2>{t('Questions people ask first')}</h2><div className="faq-cluster">{items.map(([question, answer]) => (
  <details className="faq-item" name="home-faq" key={question}>
   <summary><h3>{t(question)}</h3><ChevronDown size={18} aria-hidden="true"/></summary>
   <div className="faq-answer"><div><p>{t(answer)}</p>{question==='Where should a beginner start?'&&<a href={href('/curriculum/')}>{t('Start learning')}<ArrowRight size={16}/></a>}</div></div>
  </details>
 ))}</div></section>;
}
