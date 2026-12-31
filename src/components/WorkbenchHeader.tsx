import {useEffect,useRef, type ReactNode} from 'react';
import {ChevronDown} from 'lucide-react';
import {useTranslation} from '../i18n/TranslationProvider';
import {workbenchNavigation} from '../data/workbenchNavigation';
import {RoleLine,LoopStrip} from './practice/PracticeLoop';
export function WorkbenchHeader({activeTool,heading,hideHeading=false,extraControls,rightControls,breadcrumb}:{activeTool:string;heading:string;hideHeading?:boolean;extraControls?:ReactNode;rightControls?:ReactNode;breadcrumb?:ReactNode}){
 const {t,href,locale}=useTranslation(),switcher=useRef<HTMLDetailsElement>(null);
 useEffect(()=>{
  const dismiss=(event:PointerEvent)=>{if(switcher.current?.open&&!switcher.current.contains(event.target as Node))switcher.current.open=false;};
  const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'&&switcher.current?.open){switcher.current.open=false;switcher.current.querySelector('summary')?.focus();}};
  document.addEventListener('pointerdown',dismiss);document.addEventListener('keydown',escape);
  return()=>{document.removeEventListener('pointerdown',dismiss);document.removeEventListener('keydown',escape);};
 },[]);
 return <header className="workbench-header rounded-2xl border border-ink/10 bg-surface p-4 sm:p-5 space-y-3">
  <div className="wb-header-top flex flex-wrap items-center justify-between gap-3 text-sm">
   <div className="flex items-center gap-4 min-w-0">
    {breadcrumb ?? <a href={href('/tools/')} className={hideHeading ? 'cmp-all-tools' : 'wb-back-link underline text-teal'}><span className="wb-back-arrow" aria-hidden="true">{locale==='ur'?'→':'←'}</span> {t('All tools')}</a>}
    {extraControls}
   </div>
   <div className="flex flex-wrap items-center gap-3">
    {rightControls}
    <details ref={switcher} className="workbench-switcher relative"><summary className="wb-switch-pill cursor-pointer rounded-lg border border-ink/20 px-3 py-2 whitespace-nowrap">{t('Switch tool')}<ChevronDown size={15} strokeWidth={1.75} aria-hidden="true"/></summary>
     <nav aria-label={t('Switch tool')} className="absolute end-0 top-full mt-2 z-30 flex flex-col gap-2 w-64 max-w-[80vw] max-h-[65vh] overflow-y-auto rounded-xl border border-ink/20 bg-surface p-3 shadow-2xl">{workbenchNavigation.map(tool=><a key={tool.id} href={href('/tools/'+tool.slug+'/')} aria-current={activeTool===tool.id?'page':undefined} className="rounded-lg border border-ink/15 px-3 py-2 text-sm hover:bg-ink/10">{t(tool.name)}</a>)}</nav>
    </details>
   </div>
  </div>
  {!hideHeading&&<h1 className="wb-header-title text-xl sm:text-2xl font-semibold tracking-tight">{heading}</h1>}
  {(activeTool==='chartlab'||activeTool==='journal')&&<><RoleLine tool={activeTool}/><LoopStrip tool={activeTool}/></>}
 </header>;
}
