import { Suspense } from 'react';
import {displayChapterNumber,curriculumMetadata} from '../data/curriculumPhase1';
import {chapterDirectory as textbookChapters} from '../data/catalog.generated';
import {chapterCount} from '../utils/catalogCounts';
import {topicClusters} from '../utils/topicClusters';
import {ArrowRight,ArrowUpRight} from 'lucide-react';
import {withoutLocale} from '../i18n/locale';
import {useTranslation} from '../i18n/TranslationProvider';
import { MentorshipsTeaser } from './MentorshipsTeaser';
import { getRegisteredChapterWidgets, LazyMentorshipsView } from './chapterWidgetsRegistry';
import {TopicJourneyLinks} from './TopicLinks';
import {SearchFocusGuide} from './SearchFocusGuide';
import {ReadingRoomLayout,ReadingTitle,readingPartTitle} from './ReadingRoomLayout';
import {conciseHeading} from '../utils/searchHeading';
import {AccentText} from './AccentText';
import { audit4Headings } from '../data/audit4Headings';
interface CurriculumViewProps{onSelectChapter:(id:number,slug?:string)=>void;onOpenSearch:()=>void;path?:string;}
function FvgBookThumbnail(){
 const {t,locale}=useTranslation();
 return <figure className="chapter-diagram chapter-diagram--thumbnail" data-chapter-diagram={13} data-illustration-source={13}>
  <div className="chapter-diagram-heading"><span>{t('Chapter illustration')}</span><strong>{t('A three-candle bullish FVG')}</strong></div>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 220" width={400} height={220} role="img" aria-label={t('A three-candle bullish FVG')} className="chapter-diagram-canvas" lang={locale}>
   <title>{t('A three-candle bullish FVG')}</title>
   <desc>{t('Schematic example, not a trading signal.')}</desc>
   <g className="diagram-grid" aria-hidden="true"><line x1="24" x2="376" y1="55" y2="55"/><line x1="24" x2="376" y1="105" y2="105"/><line x1="24" x2="376" y1="155" y2="155"/></g>
   <g className="diagram-tone-teal"><line x1={85} y1={112} x2={85} y2={168}/><rect x={76} y={126} width={18} height={25} rx={2} fill="currentColor" stroke="none"/></g>
   <g className="diagram-tone-ink"><text x={85} y={191} textAnchor="middle" stroke="none" fill="currentColor" direction="ltr">1</text></g>
   <g className="diagram-tone-teal"><line x1={155} y1={51} x2={155} y2={138}/><rect x={146} y={65} width={18} height={60} rx={2} fill="currentColor" stroke="none"/></g>
   <g className="diagram-tone-ink"><text x={155} y={184} textAnchor="middle" stroke="none" fill="currentColor" direction="ltr">2</text></g>
   <g className="diagram-tone-teal"><line x1={225} y1={30} x2={225} y2={82}/><rect x={216} y={45} width={18} height={19} rx={2} fill="currentColor" stroke="none"/></g>
   <g className="diagram-tone-ink"><text x={225} y={24} textAnchor="middle" stroke="none" fill="currentColor" direction="ltr">3</text></g>
   <g className="diagram-tone-teal"><rect x={70} y={82} width={280} height={30} rx={5} className="diagram-zone"/><line x1={70} y1={97} x2={350} y2={97} strokeDasharray="5 6"/></g>
   <g className="diagram-tone-ink"><text x={306} y={70} textAnchor="middle" stroke="none" fill="currentColor">FVG</text><text x={309} y={135} textAnchor="middle" stroke="none" fill="currentColor" direction="ltr">50%</text></g>
  </svg>
 </figure>;
}
export function CurriculumView({onSelectChapter,onOpenSearch,path:providedPath}:CurriculumViewProps){
 const {t,href}=useTranslation();
 const path=withoutLocale(providedPath||(typeof window==='undefined'?'/curriculum/':window.location.pathname));
 const mentorship=path.match(/^\/curriculum\/mentorships(?:\/([^/]+))?\/?$/);
 const topic=topicClusters.find(p=>path===`/curriculum/${p.slug}/`);
 const is2026=topic?.slug==='the-2026-ict-smart-money-concepts-master-lectures-tape-reading-series';
 const groups=topic?[topic]:topicClusters;
 const topicPublished=topic?topic.chapters.filter(c=>c.status==='published').length:chapterCount;
 const lesson=(c:typeof textbookChapters[number])=><a key={c.id} className="rr-lesson-row" href={href(`/learn/${c.slug}/`)} onClick={e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&e.button===0){e.preventDefault();onSelectChapter(c.id,c.slug);}}}><span className="rr-number">{String(displayChapterNumber(c.id)).padStart(2,'0')}</span><span className="rr-lesson-copy"><ReadingTitle text={c.title}/>{c.status==='in-progress'&&<span className="rr-progress-label">{t('In progress')}</span>}<small>{t(curriculumMetadata(`/learn/${c.slug}/`)!.description)}</small></span><ArrowUpRight size={16}/></a>;
 const syncWidgets=getRegisteredChapterWidgets();
 return <ReadingRoomLayout path={path}>{mentorship?(syncWidgets?.MentorshipsView?<syncWidgets.MentorshipsView slug={mentorship[1]}/>:<Suspense fallback={null}><LazyMentorshipsView slug={mentorship[1]}/></Suspense>):<div className="rr-curriculum">
  <div className="rr-masthead"><span><span translate="no">LearnSMC</span> / <span>{t('The open textbook')}</span></span><span>{topic?(topicPublished<topic.chapters.length?<><bdi>{topicPublished}</bdi> / <bdi>{topic.chapters.length}</bdi> <span>{t('Chapters')}</span></>:<><bdi>{topic.chapters.length}</bdi> <span>{t('Chapters')}</span></>):<><bdi>{chapterCount}</bdi> <span>{t('Published chapters')}</span> · <bdi>{textbookChapters.length}</bdi> <span>{t('Planned')}</span></>} · <bdi>{topic?1:topicClusters.length}</bdi> <span>{t('Parts')}</span></span></div>
  {topic?<header className="rr-topic-hero"><p className="rr-eyebrow">{t('Learning paths')}</p><h1>{t(is2026?'ICT 2026 Mentorship: From Preparation to Replay':readingPartTitle(topic.part))}</h1><p>{t(topic.question)}</p>{topic.guidance.map((p,i)=><p key={i}>{t(p)}</p>)}{is2026&&<p><a href={href('/curriculum/mentorships/2026/')}>{t('Explore the original 2026 source library')}</a> · <span>{t('Editorial review')}</span>: <time dateTime="2026-10-27">{t('27 October 2026')}</time></p>}{topic.slug==='ict-2025-official-mentorship-curriculum'&&<p><a href={href('/curriculum/mentorships/2025/')}>{t('Explore all 83 original recordings')}</a> · <span>{t('Editorial review')}</span>: <time dateTime="2026-10-26">{t('26 October 2026')}</time></p>}</header>:<header className="rr-hub-hero"><div><p className="rr-eyebrow">{t('Curriculum')}</p><h1>{t(audit4Headings['/curriculum/'].en)}</h1><p className="rr-tagline"><AccentText text='A quieter place to understand price.' focus='price.' urduFocus='قیمت' tone='coral'/></p><p>{t('A textbook to read slowly. A set of ideas to question. Begin with the basics, then follow the parts in order or find the concept you need.')}</p><a className="rr-primary" href={href(`/learn/${textbookChapters[0].slug}/`)}>{t('Start with the foundations')}<ArrowRight size={18}/></a></div><a className="rr-book" href={href('/learn/fair-value-gaps-fvg-and-consequent-encroachment/')} aria-label={t('Open chapter')}><small translate="no">LearnSMC / IV</small><strong>{t('See the space between.')}</strong><FvgBookThumbnail/><span><span>{t('Price Delivery')}</span> · <span translate="no">FVG</span> <ArrowUpRight size={20}/></span></a></header>}
  <p className="rr-library-note">{t('Independent study notes; not endorsed by or affiliated with Michael Huddleston or any course provider.')}</p><div className="rr-contents-heading"><h2>{t('Table of contents')}</h2><button onClick={onOpenSearch}>{t('Search')} <span aria-hidden="true">⌘K</span></button></div>
  <div className="rr-parts">{groups.map(p=><section className="rr-part" key={p.slug}><div><a href={href(`/curriculum/${p.slug}/`)}><span className="rr-number">{String(topicClusters.indexOf(p)+1).padStart(2,'0')}</span><h2>{topic?t('Chapters'):t(readingPartTitle(p.part))}</h2></a><p><bdi>{p.chapters.length}</bdi> <span>{t('Chapters')}</span></p></div><div>{p.chapters.map(lesson)}</div></section>)}</div>
  <div className="rr-support"><MentorshipsTeaser/><TopicJourneyLinks/><SearchFocusGuide kind="curriculum"/><section><h2>{t('How to study a chapter')}</h2><p>{t('Read the definition, identify its conditions on a historical chart, and record an example where the pattern fails. Hide future candles to reduce hindsight bias. Keep observations separate from assumptions about institutional intent.')}</p><p>{t('Page updated')}: <time dateTime="2026-11-10">{t('10 November 2026')}</time>. <a href={href('/about/#editorial-policy')}>{t('Editorial policy')}</a>.</p></section></div>
 </div>}</ReadingRoomLayout>;
}
export default CurriculumView;
