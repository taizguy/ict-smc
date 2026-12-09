import React from 'react';
import { contextualFragments } from '../utils/contextualLinks';
import { useTranslation } from '../i18n/TranslationProvider';
import { lessonParagraphs } from '../utils/lessonText';
import { applyDefaultHighlights, linkClassForUrl } from '../utils/lessonRichText';

interface Props {
  text: string | string[];
  className?: string;
  maxLinks?: number;
  excludedUrls?: Set<string>;
  usedHighlights?: Set<string>;
  onNavigate?: (url: string) => void;
}

export const ContextualInternalLinker: React.FC<Props> = ({
  text,
  className = '',
  maxLinks = 4,
  excludedUrls,
  usedHighlights,
}) => {
  const { t, locale, href } = useTranslation();
  const localized = lessonParagraphs(Array.isArray(text) ? text.join('\n\n') : text).map(t).join('\n\n');
  const fragments = contextualFragments(
    localized,
    typeof location === 'undefined' ? '' : location.pathname,
    maxLinks,
    excludedUrls,
  );
  if (excludedUrls) {
    fragments.forEach((fragment) => {
      if (fragment.href) excludedUrls.add(fragment.href);
    });
  }
  return (
    <span translate={locale === 'ur' ? 'no' : undefined} className={className}>
      {fragments.map((fragment, i) =>
        fragment.href ? (
          <a key={i} href={href(fragment.href)} className={linkClassForUrl(fragment.href)}>
            {fragment.text}
          </a>
        ) : (
          <React.Fragment key={i}>
            {usedHighlights ? applyDefaultHighlights(fragment.text, usedHighlights, locale === 'ur') : fragment.text}
          </React.Fragment>
        ),
      )}
    </span>
  );
};
