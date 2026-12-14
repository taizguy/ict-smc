import {loopTools} from '../components/practice/PracticeLoop';
import {practicePages} from '../data/practiceLoopContent';
import type {PracticeTool} from '../data/practiceCases';
import {publisher,lessonAuthor} from './publisher';
export function practiceSchema(tool:Exclude<PracticeTool,'chartlab'>,locale:'en'|'ur'='en'){
 const n=locale==='ur'?1:0,prefix=n?'/ur':'',stage=loopTools.find(s=>s.id===tool),path=stage?stage.path:`/tools/${tool}/`,name=stage?stage.name[n]:tool,url='https://learnsmc.xyz'+prefix+path,page=practicePages[tool];
 return {'@context':'https://schema.org','@graph':[
  lessonAuthor,
  {'@type':'WebApplication','@id':url+'#app',url,name:page.h1[n],description:page.description[n],inLanguage:locale,applicationCategory:'EducationalApplication',operatingSystem:'Any',isAccessibleForFree:true,author:{'@id':lessonAuthor['@id']},publisher,dateModified:'2026-11-04'},
  {'@type':'FAQPage','@id':url+'#faq',url:url+'#practice-faq',inLanguage:locale,mainEntity:page.faq.map((f,i)=>({'@type':'Question','@id':`${url}#question-${i+1}`,name:f.q[n],acceptedAnswer:{'@type':'Answer',text:f.a[n]}}))},
  {'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:[[n?'ابتدا':'Home','/'],[n?'پریکٹس لیب':'Practice Lab','/tools/'],[name,path]].map(([label,p],i)=>({'@type':'ListItem',position:i+1,name:label,item:'https://learnsmc.xyz'+prefix+p}))}
 ]};
}
