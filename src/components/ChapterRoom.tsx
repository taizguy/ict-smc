import {
  getRegisteredChapterModule,
  hasRebuiltChapterContent,
  loadChapterModule,
  type LoadedChapterModule,
} from './chapterContentRegistry';
import { getRegisteredLegacySupport, loadLegacyChapterSupport } from './legacyChapterSupport';
import { LegacyChapterVisual } from './LegacyChapterVisual';
import {isDocumentLesson} from '../utils/documentLessons';
import {LessonExtract} from './LessonExtract';
import {getLenis} from '../hooks/useSmoothScroll';
import {CurriculumPlaceholder} from './CurriculumPlaceholder';
import {displayChapterNumber,phase1Entry} from '../data/curriculumPhase1';
import { chapterDirectory as activeCurriculumChapters, allChapterMeta as textbookChapters } from '../data/catalog.generated';
import {MergedCurriculumFeatures} from './MergedCurriculumFeatures';
import {
  getRegisteredChapterWidgets,
  LazyAlchemyAuthor,
  LazyAlchemyGlossary,
  LazyAlchemyIntent,
  LazyAlchemyLimits,
  LazyAlchemyRisk,
  LazyAlchemyTakeaways,
  LazyChapterQuiz,
  LazyDeliveryLessonFigure,
  LazyDeliveryLessonSupport,
} from './chapterWidgetsRegistry';
import {
  alchemyDates,
  hasDeliveryEdition,
  hasMentorship2025Edition,
  hasMentorship2026Edition,
} from '../utils/deliveryEdition';
import { contextualFragments } from '../utils/contextualLinks';
import { deliverySupportLabels } from '../data/chapters/deliverySupportLabels';
import {lessonParagraphs} from '../utils/lessonText';
import {ReadingRoomLayout,ReadingTitle,readingPartTitle} from './ReadingRoomLayout';
import {useTranslation} from '../i18n/TranslationProvider';
import { conciseHeading } from '../utils/searchHeading';
import { studyTopics } from '../data/searchTopics';
import { FinancialDisclaimer } from './FinancialDisclaimer';
import { CurriculumReview } from './CurriculumReview';
import { LazyTopicLearningGuide } from './chapterWidgetsRegistry';
import { MentorshipLessonNav } from './MentorshipLessonNav';
import { mentorshipTracks, mentorshipLessonPath, selectedMentorship } from '../data/mentorshipTracks';
import { currentDocumentHref } from '../i18n/navigation';
import { LessonRelatedLinks } from './LessonRelatedLinks';
import React, { Suspense, useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Award,
  Zap,
  ChevronDown,
  Sparkles,
  Share2,
  Check,
  Bookmark,
  BookmarkCheck,
  ShieldAlert,
  Edit3,
  Save,
  AlertTriangle
} from 'lucide-react';
import { getLessonCanonicalUrl } from '../utils/url';
import type { TextbookChapter } from '../types';
import { ContextualInternalLinker } from './ContextualInternalLinker';
import { ChapterTakeaways } from './ChapterTakeaways';
import { applyDefaultHighlights, linkClassForUrl } from '../utils/lessonRichText';
import { useVisualExplainBridge } from './mentor/useVisualExplainBridge';

const OWN_TAKEAWAY_CHAPTER_IDS = new Set([
  1, 3, 4, 7, 9, 10, 11, 13, 18, 28, 29, 30, 33, 34, 36, 55, 56, 59, 60, 62, 63, 68, 69,
  1010, 1011, 1015, 1016, 1017, 1018, 1019, 1023, 1024, 1031, 1034, 1064,
]);

interface ChapterRoomProps {
  chapterId: number;
  onSelectChapter: (chapterId: number, slug?: string) => void;
  onReturnToMap: () => void;
  onCompleteChapter?: (chapterId: number) => void;
  isCompleted?: boolean;
  staticOnly?: boolean;
}

export const ChapterRoom: React.FC<ChapterRoomProps> = ({
  chapterId,
  onSelectChapter: selectFromApp,
  onReturnToMap,
  onCompleteChapter,
  isCompleted = false,
  staticOnly = false
}) => {
  const {t,href,locale}=useTranslation();
  const pathSlug = typeof window === 'undefined' ? null : selectedMentorship(window.location);
  const studyTrack = mentorshipTracks.find(t => t.slug === pathSlug && t.chapterIds.includes(chapterId));
  const orderedChapters = useMemo(() => studyTrack ? studyTrack.chapterIds.map(id => textbookChapters.find(c => c.id === id)).filter(Boolean) : activeCurriculumChapters, [studyTrack]);
  const onSelectChapter = (id:number, slug?:string) => {
    const selected = textbookChapters.find(c => c.id === id);
    if (studyTrack && selected && studyTrack.chapterIds.includes(id)) window.location.assign(currentDocumentHref(mentorshipLessonPath(selected.slug, studyTrack.slug)));
    else selectFromApp(id, slug);
  };
  const [activeScene, setActiveScene] = useState<'text' | 'checkpoint'>('text');
  const [quizAttempt, setQuizAttempt] = useState<Record<string, number>>({});
  const [expandedSimpler, setExpandedSimpler] = useState<Record<number, boolean>>({});
  const [hasCopiedLink, setHasCopiedLink] = useState<boolean>(false);

  // Personal Learning Workspace: Bookmarks & Study Notes (LocalStorage)
  const [isBookmarked, setIsBookmarked] = useState<boolean>(false);
  const [userNote, setUserNote] = useState<string>('');
  const [savedNoteStatus, setSavedNoteStatus] = useState<boolean>(false);

  // Instantly reset scroll to top (or jump to #anchor) and hydrate bookmarks/notes on chapter load
  useEffect(() => {
    const anchor=window.location.hash.slice(1);
    if(anchor){
      requestAnimationFrame(()=>{
        const targetEl=document.getElementById(anchor);
        if(targetEl){
          const lenis=getLenis();
          if(lenis){lenis.resize();lenis.scrollTo(targetEl,{immediate:true,force:true,offset:-100});}
          else targetEl.scrollIntoView({block:'start',behavior:'instant'});
        }
      });
    }else window.scrollTo({ top: 0, behavior: 'instant' });
    setActiveScene('text');
    setQuizAttempt({});
    setExpandedSimpler({});
    setHasCopiedLink(false);
    try {
      const raw = localStorage.getItem('learnsmc_bookmarked_chapters');
      const bmarks = raw ? JSON.parse(raw) : [];
      setIsBookmarked(Array.isArray(bmarks) && bmarks.includes(chapterId));

      const note = localStorage.getItem(`learnsmc_note_ch_${chapterId}`) || '';
      setUserNote(note);
      setSavedNoteStatus(false);
    } catch {}
  }, [chapterId]);

  const handleToggleBookmark = () => {
    try {
      const raw = localStorage.getItem('learnsmc_bookmarked_chapters');
      let bmarks: number[] = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(bmarks)) bmarks = [];
      if (bmarks.includes(chapterId)) {
        bmarks = bmarks.filter(id => id !== chapterId);
        setIsBookmarked(false);
      } else {
        bmarks.push(chapterId);
        setIsBookmarked(true);
      }
      localStorage.setItem('learnsmc_bookmarked_chapters', JSON.stringify(bmarks));
    } catch {}
  };

  const handleSaveNote = () => {
    try {
      localStorage.setItem(`learnsmc_note_ch_${chapterId}`, userNote);
      setSavedNoteStatus(true);
      setTimeout(() => setSavedNoteStatus(false), 2200);
    } catch {}
  };

  const chapter = useMemo(() => {
    return textbookChapters.find(c => c.id === chapterId) || textbookChapters[0];
  }, [chapterId]);

  useVisualExplainBridge(`/learn/${chapter.slug}/`, staticOnly);

  const needsLegacyChapter = !hasRebuiltChapterContent(chapter.id) && chapter.status !== 'in-progress';
  const [loadedChapter, setLoadedChapter] = useState<LoadedChapterModule | undefined>(() =>
    getRegisteredChapterModule(chapter.id),
  );
  const [legacyData, setLegacyData] = useState<{ full?: TextbookChapter; revision?: { iso: string; label: string }; diagramSteps?: string[] }>(() => {
    const sync = needsLegacyChapter ? getRegisteredLegacySupport() : undefined;
    return sync ? { full: sync.getChapter(chapter.id), revision: sync.getReviewRevision(chapter.id), diagramSteps: sync.getDiagramSteps(chapter.id) } : {};
  });

  useEffect(() => {
    let active = true;
    const sync = getRegisteredChapterModule(chapter.id);
    setLoadedChapter(sync);
    if (!sync && hasRebuiltChapterContent(chapter.id)) {
      loadChapterModule(chapter.id).then((mod) => {
        if (active && mod) setLoadedChapter(mod);
      });
    }
    if (needsLegacyChapter) {
      const legacySync = getRegisteredLegacySupport();
      if (legacySync) {
        setLegacyData({ full: legacySync.getChapter(chapter.id), revision: legacySync.getReviewRevision(chapter.id), diagramSteps: legacySync.getDiagramSteps(chapter.id) });
      } else {
        setLegacyData({});
        loadLegacyChapterSupport().then((support) => {
          if (active) setLegacyData({ full: support.getChapter(chapter.id), revision: support.getReviewRevision(chapter.id), diagramSteps: support.getDiagramSteps(chapter.id) });
        });
      }
    } else {
      setLegacyData({});
    }
    return () => {
      active = false;
    };
  }, [chapter.id, needsLegacyChapter]);

  const handleCopyChapterLink = () => {
    const url = getLessonCanonicalUrl(chapter.slug);
    navigator.clipboard.writeText(url).then(() => {
      setHasCopiedLink(true);
      setTimeout(() => setHasCopiedLink(false), 2000);
    }).catch(() => {});
  };

  // Chapter boundary helpers
  const prevChapter = useMemo(() => {
    const idx = orderedChapters.findIndex(c => c.id === chapter.id);
    return idx > 0 ? orderedChapters[idx - 1] : null;
  }, [chapter, orderedChapters]);

  const nextChapter = useMemo(() => {
    const idx = orderedChapters.findIndex(c => c.id === chapter.id);
    return idx < orderedChapters.length - 1 ? orderedChapters[idx + 1] : null;
  }, [chapter, orderedChapters]);

  const handleToggleSimpler = (sIdx: number) => {
    setExpandedSimpler(prev => ({
      ...prev,
      [sIdx]: !prev[sIdx]
    }));
  };

  const scenes = [
    { id: 'text', label: '1. Textbook Sections', icon: BookOpen },
    { id: 'checkpoint', label: 'Practice & Quiz', icon: Award },
  ] as const;

  const chooseScene=(scene:typeof activeScene)=>{setActiveScene(scene);requestAnimationFrame(()=>{const el=document.getElementById('rr-scenes');if(el&&el.getBoundingClientRect().top<0)el.scrollIntoView({block:'start',behavior:'instant'});});};
  const jump=(id:string)=>{setActiveScene(id==='practice-quiz'?'checkpoint':'text');requestAnimationFrame(()=>{const el=document.getElementById(id);if(!el)return;if([3,4,7,9,10,11,13,15,16,18,33,36,45,53,55,56,57,59,60,1010,1011,1015,1016,1017,1018,1019,1023,1024,1031,1034,1064].includes(chapter.id)){const lenis=getLenis();if(lenis){lenis.resize();lenis.scrollTo(el,{immediate:true,force:true,offset:-100});}else el.scrollIntoView({block:'start',behavior:'instant'});}else el.scrollIntoView({block:'start'});});};
  if(chapter.status==='in-progress')return <CurriculumPlaceholder chapter={chapter} previous={prevChapter||undefined} next={nextChapter||undefined}/>;
  const fullChapter = legacyData.full;
  if (needsLegacyChapter && !fullChapter) return null;
  const fallbackDates={published:{iso:'2026-10-15',label:'15 October 2026'},updated:{iso:'2026-10-15',label:'15 October 2026'}};
  const activeLoaded = loadedChapter ?? getRegisteredChapterModule(chapter.id);
  const revision=chapter.id===49?alchemyDates.sourceReview:(activeLoaded?.dates.updated ?? legacyData.revision ?? fallbackDates.updated);
  const deliveryLinkedUrls = new Set<string>();
  const deliveryUsedHighlights = new Set<string>();
  const deliveryParagraphLinks = needsLegacyChapter && fullChapter && hasDeliveryEdition(chapter.id) ? fullChapter.sections.map(section => lessonParagraphs(section.content).map(paragraph => {
    const fragments = contextualFragments(t(paragraph), `/learn/${chapter.slug}/`, (hasMentorship2025Edition(chapter.id)||hasMentorship2026Edition(chapter.id))?4:3, deliveryLinkedUrls);
    fragments.forEach(fragment => { if (fragment.href) deliveryLinkedUrls.add(fragment.href); });
    return fragments;
  })) : [];
  const Body=isDocumentLesson(chapter.id)?'article':'div';
  const tocSections=activeLoaded?.tocSections ?? fullChapter?.sections ?? [];
  const quickAnswerText=activeLoaded?.quickAnswer ?? fullChapter?.quote ?? '';
  const rebuiltDates=activeLoaded?.dates ?? fallbackDates;
  const LoadedContent = activeLoaded?.Content;
  const LoadedRelatedLinks = activeLoaded?.RelatedLinks;
  const showDeliveryComparison = hasDeliveryEdition(chapter.id) && !hasRebuiltChapterContent(chapter.id);
  const showDeliveryFaq = showDeliveryComparison && ![11,13,15,16,18,45,49,53,55,57,59,60,61,66,1011,1015,1016,1017,1018,1019,1023,1024].includes(chapter.id);
  const showReviewGrid = chapter.id === 1 || (!hasRebuiltChapterContent(chapter.id) && !hasDeliveryEdition(chapter.id) && ![1064,1010,7,9,10].includes(chapter.id));
  const showDeliveryChecklist = hasDeliveryEdition(chapter.id) && !hasRebuiltChapterContent(chapter.id) && chapter.id !== 49;
  const localContents=(<aside className="rr-local-contents" tabIndex={[3,4,7,9,10,11,13,15,16,18,33,36,45,53,55,56,57,59,60,1010,1011,1015,1016,1017,1018,1019,1023,1024,1031,1034,1064].includes(chapter.id)?0:undefined} aria-label={t('Chapter sections')}><p className="rr-eyebrow">{t('On this page')}</p><nav aria-label={t('Chapter sections')}>{!OWN_TAKEAWAY_CHAPTER_IDS.has(chapter.id)&&<a href="#key-takeaways" onClick={e=>{e.preventDefault();jump('key-takeaways');}}>{t('Key Takeaways')}</a>}{tocSections.map((sec,i)=><a href={`#${sec.stableAnchor||`rr-section-${i}`}`} key={sec.id} onClick={e=>{e.preventDefault();jump(sec.stableAnchor||`rr-section-${i}`);}}><ReadingTitle text={sec.title} display={sec.title.replace(/^\d+\.\d+\s*/,'')}/></a>)}{showDeliveryComparison&&<a href="#delivery-comparison" onClick={e=>{e.preventDefault();jump('delivery-comparison');}}>{t('Comparison')}</a>}{showDeliveryChecklist&&<a href="#delivery-study-checklist" onClick={e=>{e.preventDefault();jump('delivery-study-checklist');}}>{t('Worked examples and study checklist')}</a>}{showReviewGrid&&<><a href="#chapter-review-checklist" onClick={e=>{e.preventDefault();jump('chapter-review-checklist');}}>{t('Chapter Review Checklist')}</a><a href="#risk-management-protocols" onClick={e=>{e.preventDefault();jump('risk-management-protocols');}}>{t('Risk Management & Sizing Protocols')}</a></>}<a href="#practice-quiz" onClick={e=>{e.preventDefault();jump('practice-quiz');}}>{t('Practice & Quiz')}</a>{showDeliveryFaq&&<a href="#delivery-faq" onClick={e=>{e.preventDefault();jump('delivery-faq');}}>{t(deliverySupportLabels.faq)}</a>}<a href="#curriculum-review-heading" onClick={e=>{e.preventDefault();jump('curriculum-review-heading');}}>{t(chapter.id===49&&!hasRebuiltChapterContent(chapter.id)?'Sources':[26,42,49,1057,1059].includes(chapter.id)?'Scope and limitations':'Sources and interpretation')}</a>{chapter.id===49&&!hasRebuiltChapterContent(chapter.id)&&<a href="#alchemy-glossary" onClick={e=>{e.preventDefault();jump('alchemy-glossary');}}>{t('Short glossary')}</a>}</nav></aside>);
  const syncWidgets = getRegisteredChapterWidgets();
  const renderAlchemy = (slot: 'Intent' | 'Risk' | 'Takeaways' | 'Author' | 'Limits') => {
    if (syncWidgets) {
      const Cmp = syncWidgets[`Alchemy${slot}`];
      return <Cmp />;
    }
    const LazyCmp = slot === 'Intent' ? LazyAlchemyIntent : slot === 'Risk' ? LazyAlchemyRisk : slot === 'Takeaways' ? LazyAlchemyTakeaways : slot === 'Author' ? LazyAlchemyAuthor : LazyAlchemyLimits;
    return <Suspense fallback={null}><LazyCmp /></Suspense>;
  };
  const renderAlchemyGlossary = (ch: TextbookChapter) => syncWidgets
    ? <syncWidgets.AlchemyGlossary chapter={ch} />
    : <Suspense fallback={null}><LazyAlchemyGlossary chapter={ch} /></Suspense>;
  const renderDeliveryFigure = (chId: number, secIdx: number) => syncWidgets
    ? <syncWidgets.DeliveryLessonFigure chapterId={chId} section={secIdx} staticOnly={staticOnly} />
    : <Suspense fallback={null}><LazyDeliveryLessonFigure chapterId={chId} section={secIdx} staticOnly={staticOnly} /></Suspense>;
  const renderDeliverySupport = (chId: number, section: 'comparison' | 'faq' | 'links') => syncWidgets
    ? <syncWidgets.DeliveryLessonSupport chapterId={chId} section={section} />
    : <Suspense fallback={null}><LazyDeliveryLessonSupport chapterId={chId} section={section} /></Suspense>;
  const renderChapterQuiz = () => syncWidgets
    ? <syncWidgets.ChapterQuiz key={chapter.id} chapter={chapter} questions={activeLoaded?.quizzes} staticOnly={staticOnly} heading={false} attempt={quizAttempt} onAttemptChange={setQuizAttempt} />
    : <Suspense key={chapter.id} fallback={null}><LazyChapterQuiz chapter={chapter} questions={activeLoaded?.quizzes} staticOnly={staticOnly} heading={false} attempt={quizAttempt} onAttemptChange={setQuizAttempt} /></Suspense>;
  return <ReadingRoomLayout path={`/learn/${chapter.slug}/`}><div className={`rr-chapter-layout${[3,4,7,9,10,11,13,15,16,18,33,36,45,53,55,56,57,59,60,1010,1011,1015,1016,1017,1018,1019,1023,1024,1031,1034,1064].includes(chapter.id)?' fvg-reading-room':''}`}>
    {!isDocumentLesson(chapter.id)&&localContents}
    <Body className="rr-chapter-body chapter-room" data-mentorship-2025={(hasMentorship2025Edition(chapter.id)||hasMentorship2026Edition(chapter.id))?'':undefined}>
      <MentorshipLessonNav chapterId={chapter.id}/>{chapter.id===28&&<p className="rr-library-note"><a href={href(`/learn/${phase1Entry(41)!.slug}/#ipda-20-day-lookback`)}>{t('Study the 20-day IPDA lookback separately')}</a></p>}
      <nav className="rr-scenes" id="rr-scenes" aria-label={t('Chapter sections')}>{scenes.map(scene=><button type="button" key={scene.id} aria-current={activeScene===scene.id?'page':undefined} onClick={()=>chooseScene(scene.id)}>{scene.id==='checkpoint'?<><bdi>2.</bdi>{' '}{t(scene.label)}</>:t(scene.label)}</button>)}</nav>
      <header className="rr-chapter-header"><p className="rr-eyebrow"><span>{t(readingPartTitle(chapter.part))}</span> / <bdi>{String(displayChapterNumber(chapter.id)).padStart(2,'0')}</bdi></p><h1><ReadingTitle text={chapter.title} display={chapter.id===1064||chapter.id===1010||chapter.id===7||chapter.id===9||chapter.id===10||chapter.id===3||chapter.id===15||chapter.id===16||chapter.id===33||chapter.id===36||chapter.id===45||chapter.id===53||chapter.id===55||chapter.id===56||chapter.id===57||chapter.id===59||chapter.id===1034||chapter.id===1024||chapter.id===1023||chapter.id===60||chapter.id===18||chapter.id===1017||chapter.id===1018||chapter.id===1019||chapter.id===11||chapter.id===1011||chapter.id===1015||chapter.id===1016?chapter.title:studyTopics[`/learn/${chapter.slug}/`]||conciseHeading(chapter.title)}/></h1>{chapter.id===49&&!hasRebuiltChapterContent(chapter.id)&&renderAlchemy('Intent')}{isDocumentLesson(chapter.id)?<LessonExtract name={chapter.title}><h2 className="pm-quick-label">{t('Quick Answer')}</h2><p className="rr-chapter-deck" itemProp="description">{t(quickAnswerText)}</p></LessonExtract>:<p className="rr-chapter-deck">{t(quickAnswerText)}</p>}<div className="rr-byline"><span className="rr-author-mark" aria-hidden="true">U</span><div><a href={href('/about/#author')}>Umer</a>{hasRebuiltChapterContent(chapter.id)?<><small><span>{t('Published')}</span>: <time dateTime={rebuiltDates.published.iso}>{t(rebuiltDates.published.label)}</time></small><small><span>{t('Last updated')}</span>: <time dateTime={rebuiltDates.updated.iso}>{t(rebuiltDates.updated.label)}</time></small></>:<small><span>{t('Editorial review')}</span>: <time dateTime={revision.iso}>{t(revision.label)}</time></small>}{chapter.id===49&&!hasRebuiltChapterContent(chapter.id)&&<><small><span>{t('Published')}</span>: <time dateTime={alchemyDates.published.iso}>{t(alchemyDates.published.label)}</time></small><small><span>{t('Last updated')}</span>: <time dateTime={alchemyDates.updated.iso}>{t(alchemyDates.updated.label)}</time></small></>}</div><button type="button" onClick={handleToggleBookmark} aria-pressed={isBookmarked} aria-label={t(isBookmarked?'Remove chapter from bookmarks':'Bookmark this chapter for quick study')}>{isBookmarked?<BookmarkCheck size={18}/>:<Bookmark size={18}/>}</button><button type="button" onClick={handleCopyChapterLink} aria-label={t('Copy direct permanent URL for this chapter')}>{hasCopiedLink?<Check size={18}/>:<Share2 size={18}/>}</button></div></header>{chapter.id===49&&!hasRebuiltChapterContent(chapter.id)&&<>{renderAlchemy('Risk')}{renderAlchemy('Takeaways')}</>}
      {(staticOnly||activeScene==='text')&&<div className="rr-text-content">
        {!OWN_TAKEAWAY_CHAPTER_IDS.has(chapter.id)&&<ChapterTakeaways chapterId={chapter.id} quickAnswer={quickAnswerText} bullets={(fullChapter?.summary?.length??0)>=3?fullChapter!.summary.slice(0,5):chapter.summary.length>=3?chapter.summary.slice(0,5):(activeLoaded?.quizzes?.length??0)>=3?[quickAnswerText,...activeLoaded!.quizzes!.slice(0,3).map(q=>q.explanation)]:[quickAnswerText,...tocSections.filter(s=>!/\bwin[ -]rate\b/i.test(s.title)).slice(0,4).map(s=>s.title)]}/>}
        {hasRebuiltChapterContent(chapter.id)?(LoadedContent?<LoadedContent staticOnly={staticOnly}/>:null):<>{fullChapter!.sections.map((sec,i)=><section id={sec.stableAnchor||`rr-section-${i}`} key={sec.id} className="rr-text-section"><span className="rr-eyebrow">{String(i+1).padStart(2,'0')} / {String(fullChapter!.sections.length).padStart(2,'0')}</span><h2><ReadingTitle text={sec.title} display={sec.title.replace(/^\d+\.\d+\s*/,'')}/></h2><div className="rr-prose"><>{staticOnly||hasDeliveryEdition(chapter.id)?lessonParagraphs(sec.content).map((paragraph,j)=><p data-lesson-content="" data-delivery-content={hasDeliveryEdition(chapter.id)?'':undefined} key={j}>{hasDeliveryEdition(chapter.id)?<span translate={locale==='ur'?'no':undefined}>{deliveryParagraphLinks[i][j].map((fragment,k)=>fragment.href?<a key={k} href={href(fragment.href)} className={linkClassForUrl(fragment.href)}>{fragment.text}</a>:<React.Fragment key={k}>{applyDefaultHighlights(fragment.text,deliveryUsedHighlights,locale==='ur')}</React.Fragment>)}</span>:staticOnly?<>{applyDefaultHighlights(paragraph,deliveryUsedHighlights,locale==='ur')}</>:<ContextualInternalLinker text={paragraph} maxLinks={2} excludedUrls={deliveryLinkedUrls} usedHighlights={deliveryUsedHighlights}/>}</p>):<ContextualInternalLinker text={sec.content} excludedUrls={deliveryLinkedUrls} usedHighlights={deliveryUsedHighlights}/>}</></div>{hasDeliveryEdition(chapter.id)&&renderDeliveryFigure(sec.sourceChapterId||chapter.id,sec.sourceSectionIndex??i)} {sec.keyTakeaway&&<aside className="rr-takeaway"><span>{t('Key takeaway')}</span><p>{t(sec.keyTakeaway)}</p>{!hasDeliveryEdition(chapter.id)&&<details><summary>{t('Explain Simpler')}</summary><p><span>{t('Think of this simply:')}</span> <span>{t(sec.keyTakeaway)}</span></p></details>}</aside>}</section>)}
        <LegacyChapterVisual chapterId={chapter.id} staticOnly={staticOnly} />
        {(chapter.id===21||chapter.id===22)&&<p className="rr-chapter-related-study"><a href={href('/learn/ict-charter-model-13-2022-youtube-model/')} className="rr-inline-link">{t('Read the 2022 ICT model source study')}</a></p>}
        {showDeliveryComparison&&renderDeliverySupport(chapter.id,'comparison')}
        {hasDeliveryEdition(chapter.id)?chapter.id===49?renderAlchemyGlossary(fullChapter!):<section id="delivery-study-checklist" className="delivery-study-checklist"><h2>{t(chapter.id===49?'Before you call the replay complete':'Worked examples and study checklist')}</h2><p>{t(chapter.id===49?'Can another learner reproduce your anchors and distinguish observation from interpretation?':'Use these checks before revealing later candles.')}</p><ol>{fullChapter!.summary.map(point=><li key={point}>{t(point)}</li>)}</ol></section>:chapter.id===1064||chapter.id===1010||chapter.id===7||chapter.id===9||chapter.id===10?null:<>
        {syncWidgets ? <syncWidgets.TopicLearningGuide key={`topic-${chapter.id}`} chapterId={chapter.id} staticOnly={staticOnly}/> : [13,15,18].includes(chapter.id) ? <Suspense fallback={null}><LazyTopicLearningGuide key={`topic-${chapter.id}`} chapterId={chapter.id} staticOnly={staticOnly}/></Suspense> : null}
        <div className="rr-review-grid"><section id="chapter-review-checklist"><h2>{t('Chapter Review Checklist')}</h2><p>{t('Connect the explanation to the example')}</p><ol>{(legacyData.diagramSteps ?? []).map(step=><li key={step}>{step}</li>)}</ol><p>{t('Separate the visible example from any proposed trading application.')}</p></section><section id="risk-management-protocols"><h2>{t('Risk Management & Sizing Protocols')}</h2><h3>{t('Capital Preservation Architecture')}</h3><ul><li><strong>{t('Strict Capital Cap:')}</strong> {t('Choose a risk limit suitable for your circumstances. Include correlated positions, contract increments and possible losses beyond a planned stop; no percentage is universally safe.')}</li><li><strong>{t('Mechanical Stop-Loss:')}</strong> {t('Connect the planned stop to a stated invalidation and instrument rules. A stop-market order may slip; a stop-limit order may remain unfilled.')}</li><li><strong>{t('Asymmetric Payoff:')}</strong> {t('Planned reward-to-risk alone does not establish positive expectancy. Evaluate win frequency, average realized wins and losses, and costs together.')}</li></ul><p>{t('PRINCIPLE: Trade management and survival precede profit. Invalidation must be predefined before entry.')}</p></section></div>
        </>}
        </>}
        {!staticOnly&&<section className="rr-notes"><label htmlFor="rr-personal-notes">{t('Personal Learning Notes')} · {displayChapterNumber(chapter.id)}</label><textarea id="rr-personal-notes" rows={5} value={userNote} onChange={e=>setUserNote(e.target.value)} placeholder={t('Record your personal tape observations, chart invalidation takeaways, and execution reflections for this chapter...')}/><div><small>{t('Saved locally in browser storage')}</small><button type="button" className="rr-primary" onClick={handleSaveNote}><Save size={16}/>{t(savedNoteStatus?'Notes Saved!':'Save Notes')}</button></div></section>}
      </div>}
      <section id="practice-quiz" className="rr-quiz" hidden={!staticOnly&&activeScene!=='checkpoint'}><h2>{t('Practice & Quiz')}</h2>{(staticOnly||activeScene==='checkpoint')&&renderChapterQuiz()}</section>
      <div className="rr-chapter-navigation">{prevChapter?<a href={href(`/learn/${prevChapter.slug}/`)} onClick={e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();onSelectChapter(prevChapter.id,prevChapter.slug);}}}><ArrowLeft size={17}/><span>{t('Previous')}<strong><ReadingTitle text={prevChapter.title}/></strong></span></a>:<a href={href('/curriculum/')}>{t('All Chapters')}</a>}{nextChapter&&<a href={href(`/learn/${nextChapter.slug}/`)} onClick={e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();onSelectChapter(nextChapter.id,nextChapter.slug);}}}><span>{t('Next')}<strong><ReadingTitle text={nextChapter.title}/></strong></span><ArrowRight size={17}/></a>}</div>
      <MergedCurriculumFeatures chapterId={chapter.id} staticOnly={staticOnly}/>{onCompleteChapter&&<div className="mentorship-read-action"><button type="button" className="rr-primary" disabled={isCompleted} aria-label={t(isCompleted?'Chapter marked as completed':'Mark this chapter as completed')} onClick={()=>onCompleteChapter(chapter.id)}>{t(isCompleted?'Chapter completed':'Mark this chapter as completed')}</button><p>{t('Chapter completion is a personal study checklist, not a trading qualification.')}</p>{isCompleted&&<p className="rr-mastery-return"><a className="rr-inline-link" href={href('/tools/profile/')}>{t('View progress in Mastery Profile')}</a></p>}</div>}
      {chapter.id===49&&!hasRebuiltChapterContent(chapter.id)&&<>{renderAlchemy('Limits')}{renderAlchemy('Author')}</>}{![26,42,49,1057,1059].includes(chapter.id)&&<p className="rr-library-note">{t('Independent study notes; not endorsed by or affiliated with Michael Huddleston or any course provider.')}</p>}<CurriculumReview chapter={chapter} review={activeLoaded?.review} reviewScope={activeLoaded?.reviewScope} revision={activeLoaded?.dates.updated}/>{LoadedRelatedLinks?<LoadedRelatedLinks/>:hasDeliveryEdition(chapter.id)?renderDeliverySupport(chapter.id,'links'):<LessonRelatedLinks chapterId={chapter.id}/>}{showDeliveryFaq&&renderDeliverySupport(chapter.id,'faq')}{chapter.id===7?null:chapter.id===49&&!hasRebuiltChapterContent(chapter.id)?renderAlchemy('Risk'):<FinancialDisclaimer/>}
    </Body>{isDocumentLesson(chapter.id)&&localContents}
  </div></ReadingRoomLayout>;
};
export default ChapterRoom;
