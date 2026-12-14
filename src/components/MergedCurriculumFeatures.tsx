import { Suspense, useEffect, useState } from 'react';
import type { TextbookChapter } from '../types';
import type { DeliverySupport } from '../data/chapters/deliverySupportLabels';
import { getRegisteredDeliverySupport, loadChapterSupport } from '../data/chapters/deliverySupportLoader';
import { hasDeliveryEdition } from '../utils/deliveryEdition';
import { getRegisteredChapterWidgets, LazyChapterQuiz, LazyDeliveryLessonFigure, ViewportLazyDiagram } from './chapterWidgetsRegistry';
import { useTranslation } from '../i18n/TranslationProvider';
import { getRegisteredLegacySupport, hasAbsorbedChapters, loadLegacyChapterSupport } from './legacyChapterSupport';

/** Retain source exercises and data, not just paragraphs, during a curriculum merge. */
export function MergedCurriculumFeatures({chapterId,staticOnly=false}:{chapterId:number;staticOnly?:boolean}){
 const {t}=useTranslation();
 const relevant=hasAbsorbedChapters(chapterId);
 const [absorbed,setAbsorbed]=useState<TextbookChapter[]>(()=>relevant?(getRegisteredLegacySupport()?.getAbsorbedChapters(chapterId)??[]):[]);
 const [supportById,setSupportById]=useState<Record<number,DeliverySupport>>(()=>{
  const init:Record<number,DeliverySupport>={};
  for(const s of absorbed){const sup=getRegisteredDeliverySupport(s.id);if(sup)init[s.id]=sup;}
  return init;
 });
 useEffect(()=>{
  if(!relevant){setAbsorbed([]);return;}
  const sync=getRegisteredLegacySupport();
  if(sync){setAbsorbed(sync.getAbsorbedChapters(chapterId));return;}
  if(staticOnly)return;
  let active=true;
  loadLegacyChapterSupport().then(support=>{if(active)setAbsorbed(support.getAbsorbedChapters(chapterId));});
  return ()=>{active=false;};
 },[chapterId,relevant,staticOnly]);
 useEffect(()=>{
  const needed=absorbed.filter(s=>hasDeliveryEdition(s.id)&&!supportById[s.id]);
  if(!needed.length)return;
  const next:Record<number,DeliverySupport>={};
  let missing=false;
  for(const s of needed){const sup=getRegisteredDeliverySupport(s.id);if(sup)next[s.id]=sup;else missing=true;}
  if(Object.keys(next).length)setSupportById(prev=>({...prev,...next}));
  if(!missing||staticOnly)return;
  let active=true;
  Promise.all(needed.map(async s=>[s.id,await loadChapterSupport(s.id)] as const)).then(entries=>{
   if(!active)return;
   const loaded:Record<number,DeliverySupport>={};
   for(const [id,sup] of entries)if(sup)loaded[id]=sup;
   if(Object.keys(loaded).length)setSupportById(prev=>({...prev,...loaded}));
  });
  return ()=>{active=false;};
 },[absorbed,staticOnly]);
 if(!relevant||(!absorbed.length&&chapterId!==41))return null;
 const syncWidgets=getRegisteredChapterWidgets();
 const renderFigure=(sourceId:number,idx:number,key:string)=>syncWidgets?<syncWidgets.DeliveryLessonFigure key={key} chapterId={sourceId} section={idx} staticOnly={staticOnly}/>:<Suspense key={key} fallback={null}><LazyDeliveryLessonFigure chapterId={sourceId} section={idx} staticOnly={staticOnly}/></Suspense>;
 const renderQuiz=(source:TextbookChapter)=>syncWidgets?<syncWidgets.ChapterQuiz chapter={source} staticOnly={staticOnly} heading={false}/>:<Suspense fallback={null}><LazyChapterQuiz chapter={source} staticOnly={staticOnly} heading={false}/></Suspense>;
 return <section className="rr-related-reading" aria-label={t('Additional studies and exercises')}>
 <h2>{t('Additional studies and exercises')}</h2>{chapterId===41&&<ViewportLazyDiagram chapterId={28} illustrationSourceId={28} staticOnly={staticOnly}/>}
 {absorbed.map(source=>{const support=supportById[source.id];return <section data-merged-study={source.id} key={source.id} id={`merged-${source.id}-practice`}>
 <h3>{t(source.title)}</h3>
 <p>{t(source.quote)}</p>
 {hasDeliveryEdition(source.id)?<>
 {!hasDeliveryEdition(chapterId)&&source.sections.map((s,i)=>renderFigure(source.id,i,s.id))}

 </>:!(chapterId===28&&source.id===32)&&<ViewportLazyDiagram chapterId={source.id} staticOnly={staticOnly}/>}
 {renderQuiz(source)}
 {support&&<>
 <h3>{t(support.heading)}</h3>
 <div className="fvg-table-scroll delivery-table-scroll" role="region" tabIndex={0} aria-label={t(support.heading)}><table><caption>{t(support.heading)}</caption><thead><tr>{support.columns.map(c=><th key={c} scope="col">{t(c)}</th>)}</tr></thead><tbody>{support.rows.map((row,i)=><tr key={i}>{row.map((v,j)=>j===0?<th scope="row" key={j}>{t(v)}</th>:<td key={j}>{t(v)}</td>)}</tr>)}</tbody></table></div><p>{t(support.note)}</p>
 {support.faqs.map(f=><details key={f.question}><summary>{t(f.question)}</summary><p>{t(f.answer)}</p></details>)}
 </>}
 </section>;})}
 </section>;
}
