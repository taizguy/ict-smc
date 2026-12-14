import React from 'react';
import { useTranslation } from '../i18n/TranslationProvider';
import { chapterDirectory } from '../data/catalog.generated';
import { topicClusters } from '../utils/topicClusters';
import { conciseHeading } from '../utils/searchHeading';
import { studyTopics } from '../data/searchTopics';
import { readingPartTitle } from './ReadingRoomLayout';

interface TakeawaysMetaProps {
  chapterId: number;
  quickAnswer?: string;
}

export const TakeawaysMeta: React.FC<TakeawaysMetaProps> = ({ chapterId, quickAnswer }) => {
  const { t, href } = useTranslation();
  const chapter = chapterDirectory.find((c) => c.id === chapterId);
  if (!chapter) return null;
  const cluster = topicClusters.find((c) => c.part === chapter.part);
  const partTitle = readingPartTitle(chapter.part);
  const topicLabel = studyTopics[`/learn/${chapter.slug}/`] || conciseHeading(chapter.title);
  const firstTerm = 'keyTerms' in chapter && Array.isArray(chapter.keyTerms) ? chapter.keyTerms[0] : undefined;
  const tipTerm = firstTerm || topicLabel;
  const tipDef = quickAnswer || chapter.summary?.[0] || chapter.title;

  return (
    <p className="fvg-takeaways-meta">
      <mark className="hl-key">{t(topicLabel)}</mark>
      <abbr className="fvg-term-tip" title={t(tipDef)}>
        {t(tipTerm)}
      </abbr>
      {cluster && (
        <a className="rr-inline-link" href={href(`/curriculum/${cluster.slug}/`)}>
          {t(partTitle)}
        </a>
      )}
    </p>
  );
};

interface ChapterTakeawaysProps {
  chapterId: number;
  bullets: string[];
  quickAnswer?: string;
}

export const ChapterTakeaways: React.FC<ChapterTakeawaysProps> = ({ chapterId, bullets, quickAnswer }) => {
  const { t } = useTranslation();
  const items = bullets.filter(Boolean).slice(0, 5);
  if (items.length === 0) return null;

  return (
    <section id="key-takeaways" className="fvg-takeaways">
      <h2>{t('Key Takeaways')}</h2>
      <ul>
        {items.map((item, idx) => (
          <li key={idx}>{t(item)}</li>
        ))}
      </ul>
      <TakeawaysMeta chapterId={chapterId} quickAnswer={quickAnswer} />
    </section>
  );
};
