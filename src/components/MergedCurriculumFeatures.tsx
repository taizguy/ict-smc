import { Suspense, useEffect, useState } from 'react';
import type { TextbookChapter } from '../types';
import { deliverySupport } from '../data/chapters/deliverySupport';
import { ChapterDiagram } from './ChapterDiagram';
import { hasDeliveryEdition } from '../utils/deliveryEdition';
import { getRegisteredChapterWidgets, LazyChapterQuiz, LazyDeliveryLessonFigure } from './chapterWidgetsRegistry';
import { useTranslation } from '../i18n/TranslationProvider';
import { getRegisteredLegacySupport, hasAbsorbedChapters, loadLegacyChapterSupport } from './legacyChapterSupport';

/** Retain source exercises and data, not just paragraphs, during a curriculum merge. */
export function MergedCurriculumFeatures({chapterId,staticOnly=false}:{chapterId:number;staticOnly?:boolean}){
 const {t}=useTranslation();
 const relevant=hasAbsorbedChapters(chapterId);
 const [absorbed,setAbsorbed]=useState<TextbookChapter[]>(()=>relevant?(getRegisteredLegacySupport()?.getAbsorbedChapters(chapterId)??[]):[]);
 useEffect(()=>{
  if(!relevant){setAbsorbed([]);return;}
  const sync=getRegisteredLegacySupport();
  if(sync){setAbsorbed(sync.getAbsorbedChapters(chapterId));return;}
  if(staticOnly)return;
  let active=true;
  loadLegacyChapterSupport().then(support=>{if(active)setAbsorbed(support.getAbsorbedChapters(chapterId));});
  return ()=>{active=false;};
 },[chapterId,relevant,staticOnly]);
 if(!relevant||(!absorbed.length&&chapterId!==41))return null;
 const syncWidgets=getRegisteredChapterWidgets();
 const renderFigure=(sourceId:number,idx:number,key:string)=>syncWidgets?<syncWidgets.DeliveryLessonFigure key={key} chapterId={sourceId} section={idx} staticOnly={staticOnly}/>:<Suspense key={key} fallback={null}><LazyDeliveryLessonFigure chapterId={sourceId} section={idx} staticOnly={staticOnly}/></Suspense>;
 const renderQuiz=(source:TextbookChapter)=>syncWidgets?<syncWidgets.ChapterQuiz chapter={source} staticOnly={staticOnly} heading={false}/>:<Suspense fallback={null}><LazyChapterQuiz chapter={source} staticOnly={staticOnly} heading={false}/></Suspense>;
 return <section className="rr-related-reading" aria-label={t('Additional studies and exercises')}>
 <h2>{t('Additional studies and exercises')}</h2>{chapterId===41&&<ChapterDiagram chapterId={28} illustrationSourceId={28} staticOnly={staticOnly}/>}
 {absorbed.map(source=><section data-merged-study={source.id} key={source.id} id={`merged-${source.id}-practice`}>
 <h3>{t(source.title)}</h3>
 <p>{t(source.quote)}</p>
 {hasDeliveryEdition(source.id)?<>
 {!hasDeliveryEdition(chapterId)&&source.sections.map((s,i)=>renderFigure(source.id,i,s.id))}

 </>:!(chapterId===28&&source.id===32)&&<ChapterDiagram chapterId={source.id} staticOnly={staticOnly}/>}
 {renderQuiz(source)}
 {deliverySupport[source.id]&&<>
 <h3>{t(deliverySupport[source.id].heading)}</h3>
 <div className="delivery-table-scroll" role="region" tabIndex={0} aria-label={t(deliverySupport[source.id].heading)}><table><caption>{t(deliverySupport[source.id].heading)}</caption><thead><tr>{deliverySupport[source.id].columns.map(c=><th key={c} scope="col">{t(c)}</th>)}</tr></thead><tbody>{deliverySupport[source.id].rows.map((row,i)=><tr key={i}>{row.map((v,j)=>j===0?<th scope="row" key={j}>{t(v)}</th>:<td key={j}>{t(v)}</td>)}</tr>)}</tbody></table></div><p>{t(deliverySupport[source.id].note)}</p>
 {deliverySupport[source.id].faqs.map(f=><details key={f.question}><summary>{t(f.question)}</summary><p>{t(f.answer)}</p></details>)}
 </>}
 </section>)}
 </section>;
}
