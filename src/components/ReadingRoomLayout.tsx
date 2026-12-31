import {isDocumentLesson} from '../utils/documentLessons';
import {displayChapterNumber} from '../data/curriculumPhase1';
import { lessonBreadcrumbs } from '../utils/lessonBreadcrumbs';
import {useEffect,useRef,useState,lazy,Suspense,type ReactNode,type MouseEvent} from 'react';
import {Search,Library,X,ChevronDown,ArrowUpRight,PanelLeftClose,PanelLeft,SlidersHorizontal} from 'lucide-react';
import {chapterDirectory as textbookChapters} from '../data/catalog.generated';
import {topicClusters} from '../utils/topicClusters';
import {useTranslation} from '../i18n/TranslationProvider';
import {withoutLocale} from '../i18n/locale';
import {matchesSearch} from '../i18n/search';
import {conciseHeading} from '../utils/searchHeading';

const LazyReturnBanner=lazy(()=>import('./ReturnToSectionBanner').then(m=>({default:m.ReturnToSectionBanner})));

export const readingPartTitle=(part:string)=>part.replace(/^Part\s+[IVXLCDM]+\s*[-–—:]\s*/i,'');
export function ReadingTitle({text,display}:{text:string;display?:string}){const {t}=useTranslation();const translated=t(text);return <span data-reading-source={text}>{translated===text?(display||conciseHeading(text)):translated.replace(/^\d+\.\d+\s*/,'')}</span>;}
export function ReadingRoomLayout({children,path:providedPath}:{children:ReactNode;path?:string}){
 const {t,href,locale}=useTranslation();
 const path=withoutLocale(providedPath||(typeof window==='undefined'?'/curriculum/':window.location.pathname));
 const chapter=textbookChapters.find(c=>path===`/learn/${c.slug}/`);
 const [query,setQuery]=useState(''),[open,setOpen]=useState(false),[focus,setFocus]=useState(false),[settings,setSettings]=useState(false),[size,setSize]=useState(21),[wide,setWide]=useState(false),[hasFromParam,setHasFromParam]=useState(false);
 const drawer=useRef<HTMLElement>(null),opener=useRef<HTMLButtonElement>(null);
 const found=textbookChapters.filter(c=>matchesSearch(query,[c.title,c.part,...c.keyTerms],t));
 useEffect(()=>{setQuery('');setOpen(false);setFocus(false);setHasFromParam(typeof window!=='undefined'&&window.location.search.includes('from='));},[path]);
 const handleContentLinkClick=(e:MouseEvent<HTMLElement>)=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const target=e.target as HTMLElement|null;
  const anchor=target?.closest?.('a[href]') as HTMLAnchorElement|null;
  if(!anchor||anchor.target==='_blank'||anchor.hasAttribute('download'))return;
  if(!anchor.closest('.rr-text-content,.rr-related-reading'))return;
  const rawHref=anchor.getAttribute('href')||'';
  if(!rawHref.startsWith('/')||rawHref.startsWith('//'))return;
  const dest=new URL(rawHref,window.location.origin);
  if(dest.pathname===window.location.pathname||dest.searchParams.has('from'))return;
  const secEl=anchor.closest('section[id], [id]:not(.rr-text-content):not(#main-content)') as HTMLElement|null;
  const fromVal=window.location.pathname+(secEl?.id?`#${secEl.id}`:'');
  dest.searchParams.set('from',fromVal);
  e.preventDefault();
  window.location.assign(`${dest.pathname}${dest.search}${dest.hash}`);
 };
 useEffect(()=>{
  const container=drawer.current;
  if(!container)return;
  const raf=requestAnimationFrame(()=>{
   const active=container.querySelector<HTMLElement>('.rr-index-lesson[aria-current="page"]');
   if(!active)return;
   const cRect=container.getBoundingClientRect();
   const aRect=active.getBoundingClientRect();
   if(cRect.height===0||aRect.height===0)return;
   const targetTop=container.scrollTop+(aRect.top-cRect.top)-(cRect.height-aRect.height)/2;
   container.scrollTop=Math.max(0,targetTop);
  });
  return()=>cancelAnimationFrame(raf);
 },[path,open]);
 useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem('learnsmc_reading_preferences')||'{}');if(Number.isFinite(saved.size))setSize(Math.max(18,Math.min(26,saved.size)));if(typeof saved.wide==='boolean')setWide(saved.wide);}catch{}},[]);
 const saveSettings=(nextSize:number,nextWide:boolean)=>{setSize(nextSize);setWide(nextWide);try{localStorage.setItem('learnsmc_reading_preferences',JSON.stringify({size:nextSize,wide:nextWide}));}catch{}};
 useEffect(()=>{if(!open)return;const old=document.body.style.overflow;document.body.style.overflow='hidden';drawer.current?.querySelector<HTMLButtonElement>('button')?.focus();const keyboard=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false);if(e.key!=='Tab')return;const elements=Array.from(drawer.current?.querySelectorAll<HTMLElement>('a[href],button,input,summary')||[]).filter(el=>el.getClientRects().length>0);const first=elements[0],last=elements[elements.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}};document.addEventListener('keydown',keyboard);return()=>{document.body.style.overflow=old;document.removeEventListener('keydown',keyboard);opener.current?.focus();};},[open]);
 useEffect(()=>{const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')setSettings(false);};document.addEventListener('keydown',escape);return()=>document.removeEventListener('keydown',escape);},[]);
 const search=(id:string)=><label className="rr-search" htmlFor={id}><Search size={17}/><input id={id} type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={t('Search lessons')} aria-label={t('Search lessons')}/>{query&&<button type="button" aria-label={t('Clear search')} onClick={()=>setQuery('')}><X size={15}/></button>}</label>;
 const contentFirst=isDocumentLesson(chapter?.id),Page=contentFirst?'main':'div';
 const library=(<aside ref={drawer} id="rr-library" className={`rr-library ${open?'is-open':''}`} aria-label={t('Learning library')}><button type="button" className="rr-drawer-close" onClick={()=>setOpen(false)} aria-label={t('Close')}><X size={19}/></button><div className="rr-library-title"><Library size={19}/><span>{t('Learning library')}</span></div>{search('rr-library-search')}
   <nav className="rr-root-links" aria-label={t('Curriculum navigation')}><a href={href('/curriculum/')} aria-current={path==='/curriculum/'?'page':undefined}>{t('Overview')}</a><a href={href('/curriculum/mentorships/')} aria-current={path.includes('/mentorships/')?'page':undefined}>{t('Mentorships')}</a><a href={href('/tools/masterclass/')} aria-current={path.startsWith('/tools/masterclass/')?'page':undefined}>{t('Masterclasses')}</a><a href={href('/tools/compare/')} aria-current={path.startsWith('/tools/compare/')?'page':undefined}>{t('Compare Concepts')}</a><a href={href('/tools/knowledge-graph/')} aria-current={path.startsWith('/tools/knowledge-graph/')?'page':undefined}>{t('Knowledge Graph')}</a></nav>
   <p className="rr-eyebrow">{t('Chapter index')}</p>
   <nav className="rr-chapter-index" aria-label={t('All chapters')}>{topicClusters.filter(p=>!query||p.chapters.some(c=>found.includes(c))).map(p=><details key={`${p.slug}-${path}-${!!query}`} open={!!query||p.part===chapter?.part||path===`/curriculum/${p.slug}/`||undefined}><summary>{t(readingPartTitle(p.part))}<ChevronDown size={14}/></summary><a className="rr-part-link" href={href(`/curriculum/${p.slug}/`)}>{t('Topic overview')} <ArrowUpRight size={12}/></a>{p.chapters.filter(c=>!query||found.includes(c)).map(c=><a className="rr-index-lesson" key={c.id} href={href(`/learn/${c.slug}/`)} aria-current={c.id===chapter?.id?'page':undefined}><span>{String(displayChapterNumber(c.id)).padStart(2,'0')}</span><span className="rr-index-copy"><ReadingTitle text={c.title}/>{c.status==='in-progress'&&<small className="rr-progress-label">{t('In progress')}</small>}</span></a>)}</details>)}</nav>
   {query&&!found.length&&<p className="rr-empty" role="status">{t('No chapters match your search.')}</p>}
   <p className="rr-library-note">{t('Keep the context. Question the pattern.')}</p>
  </aside>);
 return <div className={`reading-room ${contentFirst?'rr-content-first':''} ${focus?'rr-focus':''} ${wide?'rr-wide':''}`} lang={locale} style={{'--rr-size':`${size}px`} as React.CSSProperties}>
  <div className="rr-mobile"><button type="button" ref={opener} onClick={()=>setOpen(true)} aria-expanded={open} aria-controls="rr-library"><Library size={18}/>{t('Chapter index')}<ChevronDown size={15}/></button>{search('rr-mobile-search')}</div>
  {open&&<button type="button" className="rr-backdrop" onClick={()=>setOpen(false)} aria-label={t('Close')}/>}
  {!contentFirst&&library}
  <Page className="rr-page" id={contentFirst?'main-content':undefined} tabIndex={contentFirst?-1:undefined} onClick={handleContentLinkClick}><div className="rr-toolbar"><nav aria-label={t('Breadcrumb')}>{chapter?lessonBreadcrumbs(chapter).map((crumb,i,all)=><span className="rr-crumb" key={crumb.path}>{i>0&&<span aria-hidden="true">/</span>}{i===all.length-1?<span aria-current="page">{t(crumb.name)}</span>:<a href={href(crumb.path)}>{t(crumb.name)}</a>}</span>):<a href={href('/curriculum/')}>{t('Curriculum')}</a>}</nav><div className="rr-controls"><button type="button" onClick={()=>setFocus(!focus)} aria-pressed={focus} aria-label={t(focus?'Leave focus mode':'Focus mode')}>{focus?<PanelLeft size={17}/>:<PanelLeftClose size={17}/>}<span>{t('Focus mode')}</span></button><button type="button" onClick={()=>setSettings(!settings)} aria-expanded={settings} aria-label={t('Reading settings')}><SlidersHorizontal size={17}/></button>{settings&&<div className="rr-settings"><strong>{t('Reading settings')}</strong><label>{t('Text size')}<output>{size}px</output><input aria-label={t('Text size')} type="range" min="18" max="26" value={size} onChange={e=>saveSettings(Number(e.target.value),wide)}/></label><div><button type="button" onClick={()=>saveSettings(size,false)} aria-pressed={!wide}>{t('Comfort')}</button><button type="button" onClick={()=>saveSettings(size,true)} aria-pressed={wide}>{t('Wide')}</button></div></div>}</div></div>{hasFromParam&&<Suspense fallback={null}><LazyReturnBanner/></Suspense>}{children}</Page>{contentFirst&&library}
 </div>;
}
