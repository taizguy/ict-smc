import { Suspense, useEffect, useState } from 'react';
import { useTranslation } from '../i18n/TranslationProvider';
import { hasMentorship2025Edition, hasMentorship2026Edition } from '../utils/deliveryEdition';
import { getRegisteredChapterWidgets, LazyAlchemyVerification } from './chapterWidgetsRegistry';
import type { TextbookChapter } from '../types';
import { curriculumReviewCopy as copy, isEpisodeOrVideoSource, type CurriculumSource } from '../data/curriculumSources';
import { getRegisteredLegacySupport, loadLegacyChapterSupport } from './legacyChapterSupport';
import { hasRebuiltChapterContent } from './chapterContentRegistry';

interface LoadedReview {
  sources: CurriculumSource[];
  interpretation: string;
}

export function CurriculumReview({
  chapter,
  review: providedReview,
  reviewScope: providedScope,
  revision: providedRevision,
}: {
  chapter: Pick<TextbookChapter, 'id' | 'slug'>;
  review?: LoadedReview;
  reviewScope?: string;
  revision?: { iso: string; label: string };
}) {
  const { t, href } = useTranslation();
  const syncSupport = getRegisteredLegacySupport();
  const [lazyData, setLazyData] = useState<{ review: LoadedReview; revision: { iso: string; label: string } } | undefined>(() =>
    providedReview && providedRevision
      ? { review: providedReview, revision: providedRevision }
      : syncSupport
        ? { review: syncSupport.getReview(chapter), revision: syncSupport.getReviewRevision(chapter.id) }
        : undefined,
  );

  useEffect(() => {
    if (providedReview && providedRevision) {
      setLazyData({ review: providedReview, revision: providedRevision });
      return;
    }
    const sync = getRegisteredLegacySupport();
    if (sync) {
      setLazyData({ review: sync.getReview(chapter), revision: sync.getReviewRevision(chapter.id) });
      return;
    }
    let active = true;
    loadLegacyChapterSupport().then(support => {
      if (active) {
        setLazyData({
          review: providedReview ?? support.getReview(chapter),
          revision: providedRevision ?? support.getReviewRevision(chapter.id),
        });
      }
    });
    return () => { active = false; };
  }, [chapter.id, chapter.slug, providedReview, providedRevision]);

  const review = providedReview ?? lazyData?.review;
  const revision = providedRevision ?? lazyData?.revision;
  if (!review || !revision) return null;

  const syncWidgets = getRegisteredChapterWidgets();
  const isCleanStandalone = [26, 42, 49, 1057, 1059].includes(chapter.id);
  const cleanSources = review.sources.filter((s) => !isEpisodeOrVideoSource(s));
  return <aside className="curriculum-review" aria-labelledby="curriculum-review-heading">
    <h2 id="curriculum-review-heading">{t(chapter.id===49 && !hasRebuiltChapterContent(chapter.id)?'Sources':isCleanStandalone?'Scope and limitations':copy.heading)}</h2>
    <p className="curriculum-review-date"><span>{t(copy.date)}</span>: <time dateTime={revision.iso}>{t(revision.label)}</time></p>
    <p>{t(providedScope ?? (chapter.id===7?'All swing examples are illustrative, with invented prices. Sources establish contract details and indicator conventions, not hidden orders or expected trading outcomes.':chapter.id===4?'All example prices and quantities are invented. The displayed books are teaching snapshots, not live market data.':chapter.id===3?'All example prices, book snapshots, OBI scores, and auction sizes are illustrative synthetic teaching figures, not historical trades or live venue quotes.':chapter.id===26?'All NQ/ES 100–200 and DXY/EUR/USD divergence examples, dual-lane visuals, and interactive verification stages are original educational illustrations separating chart non-confirmation from trader intent.':chapter.id===42?'All COT net-position calculations, Open Interest quadrants, and seasonal swing workflows in this chapter are educational illustrations distinguishing aggregate CFTC data from individual participant intent.':chapter.id===1057?'All NQ 20,100–20,140 legs, linear Fibonacci projections (-1.0 to -4.0), and stage animations are synthetic educational calculations, not statistical variance proofs or live quotes.':chapter.id===1059?'All top-down timeframe hierarchies, ERL/IRL liquidity cycles, Killzone spotlights, and narrative readiness scores are educational study frameworks rather than live trading signals.':chapter.id===33?'All synthetic EUR/USD and index curves, Equilibrium thresholds, and teaching illustrations are original educational diagrams, not live quotes, verified returns, or proof of dealer positioning.':chapter.id===36?'All synthetic sequence diagrams, session time grids, OTE metrics, and checklist examples are original educational illustrations, not live quotes or historical executions.':chapter.id===55?'All synthetic NQ and EUR/USD Suspension Block candles, Reaper IFVG overlaps, futures contract basis offsets, and comic panels are original educational illustrations, not live quotes or execution records.':chapter.id===56?'All synthetic NQ and EUR/USD BPR examples, RDRB revisit diagrams, and Enigma 1.25x anchor studies are original educational illustrations, not live quotes or execution records.':chapter.id===59?'All synthetic NQ, EUR/USD, and index Dealing Range examples, PD Array matrices, Suspension gap comparisons, and stick-figure comics are original educational illustrations, not live quotes or execution records.':chapter.id===1034?'All synthetic NQ and EUR/USD OTE examples, Fibonacci grids, and extension charts are original educational illustrations, not live quotes or execution records.':chapter.id===1031?'All prices are invented to show arithmetic. They are not market data.':chapter.id===1?'Original explanations and invented numerical examples describe mechanisms and possible drivers. Sources support the definitions and limits; none of these examples is presented as a historical execution.':chapter.id===49?'All RTH opening-gap calculations, linear projection ladders, Event Horizon midpoints, and MNQ stop illustrations are standalone educational chart examples that simplify intrabar execution and order fills.':hasMentorship2025Edition(chapter.id)?'Standalone explanations and invented worked prices are accompanied by separately labelled historical market replays. Each replay identifies its feed, dates, timeframe and limits; none is a verified trade execution.':chapter.id===13?'The numerical examples in this chapter are illustrative teaching data, not historical trades or verified performance records.':((chapter.id>=14&&chapter.id<=16)||hasMentorship2025Edition(chapter.id)||hasMentorship2026Edition(chapter.id))?'These standalone lessons use original explanations, invented worked prices and LearnSMC illustrations rather than live quotes or verified executions.':copy.scope))}</p>
    {chapter.id===49 && !hasRebuiltChapterContent(chapter.id) && (syncWidgets?.AlchemyVerification?<syncWidgets.AlchemyVerification/>:<Suspense fallback={null}><LazyAlchemyVerification/></Suspense>)}
    <h3>{t(copy.subjectivity)}</h3>
    <p>{t(review.interpretation)}</p>
    <p>{t(chapter.id===1?'Write the feed, date, timezone, time window and observed change. Record alternative explanations and missing information before deciding how confident the account should be.':copy.exercise)}</p>
    {cleanSources.length > 0 && ![3,26,33,36,42,49,55,56,59,1034,1057,1059].includes(chapter.id) && <><h3>{t(copy.primary)}</h3><ul>{cleanSources.map(source => <li key={source.url}><a href={source.url} className="rr-inline-link rr-link-ext">{t(source.title)}</a><p>{t(source.scope)}</p>{source.passages && <ul>{source.passages.map(passage => <li key={passage.url}><a href={passage.url} className="rr-inline-link rr-link-ext">{t(passage.label)}</a><p>{t(passage.note)}</p></li>)}</ul>}</li>)}</ul></>}
    <a href={href('/contact/')} className="rr-inline-link">{t(copy.corrections)}</a>
  </aside>;
}
