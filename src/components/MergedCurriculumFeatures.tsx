import { useEffect, useState } from 'react';
import type { TextbookChapter } from '../types';
import { getRegisteredLegacySupport, hasAbsorbedChapters, loadLegacyChapterSupport } from './legacyChapterSupport';

const SELF_ANCHORED_MERGED_CHAPTERS = new Set([21, 25, 28, 30, 33, 50, 61, 62]);

/** Retain source fragment anchors without rendering legacy bottom study blocks. */
export function MergedCurriculumFeatures({chapterId,staticOnly=false}:{chapterId:number;staticOnly?:boolean}){
 const relevant=hasAbsorbedChapters(chapterId)&&!SELF_ANCHORED_MERGED_CHAPTERS.has(chapterId);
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
 if(!relevant||!absorbed.length)return null;
 return <>{absorbed.map((source)=><span key={source.id} id={`merged-${source.id}`} aria-hidden="true"/>)}</>;
}
