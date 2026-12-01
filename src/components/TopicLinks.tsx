import { useTranslation } from '../i18n/TranslationProvider';

const TOPIC_PATHS = [
  {
    chapterId: 13,
    path: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/',
    title: 'Fair value gaps: measure the outer candles',
    purpose: 'Learn the range relationship here; use the comparison essay to distinguish gaps from blocks and inversions.',
  },
  {
    chapterId: 15,
    path: '/learn/order-blocks-ob-and-mitigation/',
    title: 'Order blocks: define the candle run before the retest',
    purpose: 'This lesson studies reference selection and mitigation. It does not identify a bank’s inventory or promise an entry that will hold.',
  },
  {
    chapterId: 18,
    path: '/learn/liquidity-engineering-and-liquidity-runs/',
    title: 'Liquidity sweeps: observe the break, then the response',
    purpose: 'Learn to describe a price excursion without assuming a reversal or hidden intent. The linked essay explains the difference between visible references and actual orders.',
  },
] as const;

export function TopicJourneyLinks() {
  const { t, href } = useTranslation();
  return (
    <section className="topic-journey-index">
      <h2>{t('Three concepts, three learning paths')}</h2>
      <ul>
        {TOPIC_PATHS.map(journey => (
          <li key={journey.chapterId}>
            <a href={href(journey.path)}>{t(journey.title)}</a>
            <p>{t(journey.purpose)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ArticleTopicLinks({ slug }: { slug: string }) {
  const { t, href } = useTranslation();
  const ids = slug === 'pd-arrays-fvg-order-blocks-and-inversions' ? [13, 15] : slug === 'liquidity-is-not-a-magnet' ? [18] : [];
  if (!ids.length) return null;
  return (
    <section className="topic-journey-index">
      <h2>{t(ids.includes(18) ? 'Try it before revealing the answer' : 'Choose your next step')}</h2>
      <ul>
        {TOPIC_PATHS.filter(journey => ids.includes(journey.chapterId)).map(journey => (
          <li key={journey.chapterId}>
            <a href={href(journey.path + ([13, 15].includes(journey.chapterId) ? '' : '#topic-practice'))}>{t(journey.title)}</a>
            <p>{t(journey.purpose)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
