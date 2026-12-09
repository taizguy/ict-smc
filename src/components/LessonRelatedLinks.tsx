import { useTranslation } from '../i18n/TranslationProvider';
import { relatedChapters } from '../utils/contextualLinks';

export function LessonRelatedLinks({ chapterId }: { chapterId: number }) {
  const { t, href } = useTranslation();
  const chapters = relatedChapters(chapterId);
  if (chapters.length === 0) return null;

  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying Related Chapters')}>
      <h2>{t('Continue Studying Related Chapters')}</h2>
      <ul>
        {chapters.map((c) => (
          <li key={c.id}>
            <a href={href(`/learn/${c.slug}/`)} className="rr-inline-link">
              {t(c.title)}
            </a>
          </li>
        ))}
      </ul>
      <a href={href('/curriculum/')} className="rr-inline-link">
        {t('Browse all topic clusters')}
      </a>
    </nav>
  );
}
