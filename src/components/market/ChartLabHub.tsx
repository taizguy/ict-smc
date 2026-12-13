import {CaseCard,TakeawayBlock,NextStepBar,TrustFooter} from '../practice/PracticeLoop';
import {spineCaseSummaries} from '../../data/practiceCaseCatalog';
import {lazy,Suspense,useEffect,useRef,useState} from 'react';
import {ArrowRight,Search,LayoutGrid,List,Pause,Play} from 'lucide-react';
import {useTranslation} from '../../i18n/TranslationProvider';
import {chartLabStudies,chartLabHubMeta,chartLabHubSchema,hubIntro,hubFaqs,hubSources,CHARTLAB_HUB_PATH,type HubStudy} from '../../data/chartLabHub';
import type {Pair} from '../../data/bilingual';
import artwork from '../../data/chartHubArtwork.generated.json';
import {ChartStudyLinks} from './ChartStudyLinks';
import {SEO} from '../SEO';
import {DRILL_PACK_SUMMARIES} from '../../data/practiceV2/drills';

const ChartLabWorkspace = lazy(() => import('../practiceV2/ChartLabWorkspace'));

function readDrillParam(): string | null {
  return typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('drill')
    : null;
}

export function ChartLabHub(){const {locale,href}=useTranslation(),ur=locale==='ur',n=ur?1:0,T=(en:string,u:string)=>ur?u:en,P=(v:Pair)=>v[n];
 const [query,setQuery]=useState(''),[group,setGroup]=useState('all'),[view,setView]=useState<'grid'|'list'>('grid'),[playing,setPlaying]=useState(false),input=useRef<HTMLInputElement>(null);
 const [activeDrillSlug,setActiveDrillSlug]=useState<string|null>(readDrillParam);
 const [mounted,setMounted]=useState(false);
 useEffect(()=>{setMounted(true);},[]);
 useEffect(()=>{const sync=()=>setActiveDrillSlug(readDrillParam());window.addEventListener('popstate',sync);return()=>window.removeEventListener('popstate',sync);},[]);
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!(e.target instanceof HTMLElement&&e.target.closest('input,textarea,select,[contenteditable=true]'))){e.preventDefault();input.current?.focus();}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[]);
 const activeDrill = activeDrillSlug ? DRILL_PACK_SUMMARIES.find(d => d.slug === activeDrillSlug) : undefined;
 const seoTag = <SEO exactMetadata title={P(chartLabHubMeta.title)} description={P(chartLabHubMeta.description)} canonicalPath={(ur?'/ur':'')+CHARTLAB_HUB_PATH} schema={chartLabHubSchema(ur?'ur':'en')} image={{url:`https://learnsmc.xyz/images/social/chartlab-hub-${ur?'ur':'en'}.png`,alt:P(chartLabHubMeta.h1)}}/>;
 if(activeDrill){
  return <div className="chartlab-hub">
   {seoTag}
   <div id="practice-workspace">
    <Suspense fallback={<div className="chartlab-drill-loading">{T('Loading interactive chart drill…','انٹرایکٹو چارٹ ڈرل لوڈ ہو رہی ہے…')}</div>}>
     <ChartLabWorkspace
      slug={activeDrill.slug}
      onBackToHub={() => {
       window.history.pushState({}, '', href(CHARTLAB_HUB_PATH));
       setActiveDrillSlug(null);
      }}
      onSelectDrill={(nextSlug) => {
       window.history.pushState({}, '', href(`${CHARTLAB_HUB_PATH}?drill=${nextSlug}`));
       setActiveDrillSlug(nextSlug);
       window.scrollTo({ top: 0, behavior: 'auto' });
      }}
     />
    </Suspense>
   </div>
  </div>;
 }
 const matches=(s:HubStudy)=>(group==='all'||s.group===group)&&`${s.name.join(' ')} ${s.summary.join(' ')} ${s.instrument}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
 const shown=chartLabStudies.filter(matches).length,featured=chartLabStudies[0],total=chartLabStudies.reduce((sum,s)=>sum+s.cases,0);
 return <div className="chartlab-hub">
 {seoTag}
 <nav className="breaker-breadcrumbs" aria-label={T('Breadcrumbs','رہنمائی کا راستہ')}><a href={href('/')}>{T('Home','ابتدا')}</a> / <a href={href('/tools/')}>{T('Practice Lab','پریکٹس لیب')}</a> / <span>{T('Chart Lab','چارٹ لیب')}</span></nav>
 {mounted && (
  <div id="practice-workspace" style={{ marginBottom: 24 }}>
   <Suspense fallback={<div className="chartlab-drill-loading">{T('Loading interactive chart drill…','انٹرایکٹو چارٹ ڈرل لوڈ ہو رہی ہے…')}</div>}>
    <ChartLabWorkspace
     slug="fvg-ce"
     onSelectDrill={(nextSlug) => {
      window.history.pushState({}, '', href(`${CHARTLAB_HUB_PATH}?drill=${nextSlug}`));
      setActiveDrillSlug(nextSlug);
      window.scrollTo({ top: 0, behavior: 'auto' });
     }}
    />
   </Suspense>
  </div>
 )}
 {!mounted && (
 <section className="chartlab-hub-hero"><div><h2>{T('Read the chart. Explain the decision.','چارٹ پڑھیں۔ فیصلے کی وجہ سمجھیں۔')}</h2>{hubIntro.map((v,i)=><p key={i}><ChartStudyLinks text={P(v)}/></p>)}<a className="chartlab-hub-primary" href="#chartlab-studies">{T('Choose a chart study','چارٹ مطالعہ منتخب کریں')}<ArrowRight size={18} aria-hidden="true"/></a><p className="chartlab-hub-byline">{T('By','تحریر:')} <a href={href('/about/#author')}>Umer</a> · {T('Reviewed 4 November 2026','نظرِ ثانی: 4 نومبر 2026')} · <a href="#chartlab-hub-sources">{T('Sources','ذرائع')}</a> · <a href={href('/contact/')}>{T('Report a correction','تصحیح کی اطلاع دیں')}</a></p></div>
 <figure className="chartlab-feature"><div className="chartlab-feature-toolbar"><span>{T('Synthetic XAUUSD · M5','فرضی XAUUSD · M5')}</span><button onClick={()=>setPlaying(v=>!v)} aria-pressed={playing} aria-label={T(playing?'Pause candle emphasis':'Play candle emphasis',playing?'کینڈل کی حرکت روکیں':'کینڈل کی حرکت چلائیں')}>{playing?<Pause size={16}/>:<Play size={16}/>}<span>{T(playing?'Pause':'Play',playing?'روکیں':'چلائیں')}</span></button></div><HubChart study={featured} ur={ur} playing={playing}/><figcaption><h3>{T('Follow the wick. Check the close.','وِک دیکھیں۔ بندش جانچیں۔')}</h3><p>{T('A wick crosses the midpoint. The candle closes above it. Does that break the chosen rule?','وِک وسط سے نیچے جاتی ہے، مگر کینڈل اوپر بند ہے۔ کیا منتخب شرط ٹوٹی؟')}</p><a href={href(CHARTLAB_HUB_PATH+featured.slug+'/')}>{T('Start the Gold midpoint study','گولڈ کے وسط کی مشق شروع کریں')}<ArrowRight size={16} aria-hidden="true"/></a></figcaption></figure></section>
 )}
 <aside className="chartlab-beginner"><div><h2>{T('New to these concepts? Build the foundations first.','یہ تصورات نئے ہیں؟ پہلے بنیادیں سمجھیں۔')}</h2><p>{T('Learn candle prices, FVG boundaries and the difference between observing a sweep and predicting a reversal.','کینڈل کی قیمتیں، FVG کی حدیں اور سویپ دیکھنے اور ریورسل کی پیش گوئی کرنے کا فرق سمجھیں۔')}</p></div><a href={href('/curriculum/market-foundations/')}>{T('Open Market Foundations','مارکیٹ کی بنیادیں پڑھیں')}<ArrowRight size={17} aria-hidden="true"/></a></aside>
 <section id="chartlab-drills" className="chartlab-drills">
  <header className="chartlab-drills-header">
   <div>
    <h2>{T('Interactive Chart-Marking Drills','انٹرایکٹو چارٹ مارکنگ مشقیں')}</h2>
    <p>{T('Pin swings, draw FVG boxes and test body-close rules directly on synthetic OHLC charts with instant 3-tier feedback.','فرضی OHLC چارٹس پر براہِ راست سوئنگ، FVG باکس اور کلوز شرائط نشان زد کریں اور فوری 3-سطحی فیڈبیک حاصل کریں۔')}</p>
   </div>
  </header>
  <div className="chartlab-drills-grid">
   {DRILL_PACK_SUMMARIES.map((d, idx) => (
    <a
     key={d.slug}
     href={href(`${CHARTLAB_HUB_PATH}?drill=${d.slug}`)}
     className="chartlab-drill-card"
     onClick={e => {
      if (!e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
       e.preventDefault();
       window.history.pushState({}, '', href(`${CHARTLAB_HUB_PATH}?drill=${d.slug}`));
       setActiveDrillSlug(d.slug);
       window.scrollTo({ top: 0, behavior: 'auto' });
      }
     }}
    >
     <div className="chartlab-drill-top">
      <span className="chartlab-drill-meta" style={ur ? { fontFamily: 'var(--font-urdu, "Noto Naskh Arabic", Tahoma, sans-serif)' } : undefined}><span dir="ltr" style={{ fontFamily: 'var(--font-mono)' }}>{d.instrument}</span> · {d.boardCount} {T('boards','بورڈز')}</span>
      <span className="chartlab-drill-tag" style={ur ? { fontFamily: 'var(--font-urdu, "Noto Naskh Arabic", Tahoma, sans-serif)' } : undefined}>{d.toolTag ? d.toolTag[n] : (idx === 3 ? T('Box + Ray','باکس + رے') : idx === 0 ? T('Pin','پن') : T('Pin + Ray','پن + رے'))}</span>
     </div>
     <strong>{d.title[n]}</strong>
     <p>{d.summary[n]}</p>
     <span className="chartlab-drill-modes" style={ur ? { fontFamily: 'var(--font-urdu, "Noto Naskh Arabic", Tahoma, sans-serif)' } : undefined}>{d.modeBadge ? d.modeBadge[n] : T('4 Synthetic + 2 Real NQ=F Boards','4 فرضی + 2 حقیقی NQ=F بورڈز')}</span>
     <span className="chartlab-drill-cta">{T('Launch interactive terminal','انٹرایکٹو ٹرمینل کھولیں')}<ArrowRight size={15} aria-hidden="true"/></span>
    </a>
   ))}
  </div>
 </section>
 <section id="chartlab-studies" className="chartlab-directory"><header><div><h2>{T('Find your next chart study','اگلا چارٹ مطالعہ تلاش کریں')}</h2><p>{T(`${chartLabStudies.length} studies · ${total} contrasting cases · exact rules and prices`,`${chartLabStudies.length} مطالعات · ${total} مختلف کیسز · واضح شرائط اور قیمتیں`)}</p></div><div className="chartlab-view" role="group" aria-label={T('Study layout','مطالعے کی ترتیب')}><button aria-label={T('Grid view','گرڈ منظر')} aria-pressed={view==='grid'} onClick={()=>setView('grid')}><LayoutGrid size={18}/></button><button aria-label={T('List view','فہرست منظر')} aria-pressed={view==='list'} onClick={()=>setView('list')}><List size={18}/></button></div></header>
 <div className="chartlab-directory-controls"><div className="chartlab-search"><Search size={18} aria-hidden="true"/><label className="sr-only" htmlFor="chartlab-search">{T('Search chart studies','چارٹ مطالعات تلاش کریں')}</label><input id="chartlab-search" ref={input} value={query} onChange={e=>setQuery(e.target.value)} placeholder={T('Search concept or market…','تصور یا مارکیٹ تلاش کریں…')} type="search"/>{query&&<button onClick={()=>{setQuery('');input.current?.focus();}}>{T('Clear','صاف کریں')}</button>}</div><div className="chartlab-filters" role="group" aria-label={T('Filter by learning goal','مقصد کے مطابق چھانٹیں')}>{[['all',T('All studies','تمام مطالعات')],['formation',T('Formations & failure','تشکیل اور ناکامی')],['timing',T('Time & sessions','وقت اور سیشن')],['sequence',T('Whole-model sequence','پورے ماڈل کی ترتیب')]].map(([id,label])=><button key={id} aria-pressed={group===id} onClick={()=>setGroup(id)}>{label}<span>{id==='all'?chartLabStudies.length:chartLabStudies.filter(s=>s.group===id).length}</span></button>)}</div></div>
 <p className="chartlab-results" role="status">{T(`${shown} of ${chartLabStudies.length} studies shown`,`${chartLabStudies.length} میں سے ${shown} مطالعات نظر آ رہے ہیں`)}</p>
 <ul className="chartlab-study-grid" data-view={view}>{chartLabStudies.map(s=><li key={s.slug} hidden={!matches(s)}><CaseCard caseFile={spineCaseSummaries.find(c=>c.slug===s.slug)!} tool="chartlab"><div className="chartlab-study-image"><HubChart study={s} ur={ur}/></div><p className="practice-case-note">{s.cases} {T('cases','کیسز')} · {s.stages} {T('stages','مراحل')}</p></CaseCard></li>)}</ul>
 {shown===0&&<div className="chartlab-no-results"><h3>{T('No matching study','کوئی موزوں مطالعہ نہیں')}</h3><p>{T('Try FVG, Bitcoin, Gold or a different learning goal.','FVG، Bitcoin، Gold یا دوسرا مقصد آزمائیں۔')}</p><button onClick={()=>{setGroup('all');setQuery('');input.current?.focus();}}>{T('Show all studies','تمام مطالعات دکھائیں')}</button></div>}</section>
 <section className="chartlab-how"><h2>{T('How to use a study','مطالعہ کیسے کریں')}</h2><ol>{[[T('Inspect the reference','حوالہ جانچیں'),T('Read the earlier context and the stated convention. Select a candle to inspect its exact OHLC.','سابقہ پس منظر اور واضح شرط پڑھیں۔ اصل OHLC دیکھنے کے لیے کینڈل منتخب کریں۔')],[T('Explain the evidence','شواہد کی وجہ سمجھیں'),T('Answer the current question and read the feedback. Keep price arithmetic separate from eligibility.','موجودہ سوال کا جواب اور رائے پڑھیں۔ قیمت کا حساب اہلیت کی شرط سے الگ رکھیں۔')],[T('Compare the alternative','دوسری مثال سے ملائیں'),T('Open a failed, late or unfilled case. Explain what changed instead of memorising the winning picture.','ناکام، دیر کی یا بغیر انٹری مثال کھولیں۔ کامیاب تصویر یاد کرنے کے بجائے بتائیں کیا بدلا۔')]].map(([heading,copy],i)=><li key={heading}><span aria-hidden="true">{i+1}</span><div><h3>{heading}</h3><p>{copy}</p></div></li>)}</ol></section>
 <TakeawayBlock tool="chartlab"/><NextStepBar tool="chartlab"/>
 <section className="chartlab-hub-faq"><h2>{T('Frequently asked questions','اکثر پوچھے جانے والے سوالات')}</h2>{hubFaqs.map((f,i)=><details key={i} name="chartlab-hub-faq"><summary>{P(f.q)}</summary><div><p><ChartStudyLinks text={P(f.a)}/></p></div></details>)}</section>
 <section id="chartlab-hub-sources" className="chartlab-hub-sources"><h2>{T('Sources and honest limits','ذرائع اور واضح حدود')}</h2><p>{T('The studies explain selected ICT concepts using original teaching data. Their source lists distinguish the teaching from LearnSMC’s chosen rules. Source videos do not supply these invented prices.','مطالعات منتخب ICT تصورات کو اصل تدریسی ڈیٹا سے سمجھاتے ہیں۔ ماخذ کی فہرستیں تعلیم اور LearnSMC کی منتخب شرائط الگ کرتی ہیں۔ ویڈیوز ان فرضی قیمتوں کا ماخذ نہیں۔')}</p><ul>{hubSources.map(s=><li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a></li>)}</ul><p>{T('Independent education by Umer. Not affiliated with or endorsed by ICT. No live orders, verified fills, performance statistics or investment advice.','عمر کی آزاد تعلیمی تحریر۔ ICT سے وابستگی یا توثیق نہیں۔ لائیو آرڈر، تصدیق شدہ فل، کارکردگی کے اعداد یا سرمایہ کاری کا مشورہ نہیں۔')} <a href={href('/disclaimer/')}>{T('Read the risk disclosure','رسک کی مکمل وضاحت پڑھیں')}</a></p></section>
 <TrustFooter reviewedAt="2026-11-04" sources={hubSources} sourceId="chartlab-hub-sources"/>
 </div>;
}
export function HubChart({study:s,ur=false,playing=false}:{study:HubStudy;ur?:boolean;playing?:boolean}){let svg=artwork[s.slug as keyof typeof artwork][ur?'ur':'en'];if(!playing)svg=svg.replace('data-playing="true"','data-playing="false"').replaceAll(' class="chartlab-demo-candle"','');return <span style={{display:'contents'}} dangerouslySetInnerHTML={{__html:svg}}/>;}
export function ChartLabStudyNavigation({slug}:{slug:string}){const {locale,href}=useTranslation(),n=locale==='ur'?1:0,i=chartLabStudies.findIndex(s=>s.slug===slug);return <nav className="chartlab-study-navigation" aria-label={n?'مطالعات کے درمیان جائیں':'Navigate chart studies'}><a className="chartlab-hub-back" href={href(CHARTLAB_HUB_PATH)}>{n?'چارٹ لیب کے تمام مطالعات':'All Chart Lab studies'}</a><div>{[i>0?chartLabStudies[i-1]:null,i<chartLabStudies.length-1?chartLabStudies[i+1]:null].map((s,j)=>s&&<a key={s.slug} href={href(CHARTLAB_HUB_PATH+s.slug+'/')} rel={j?'next':'prev'}><span>{j?(n?'اگلا مطالعہ':'Next study'):(n?'پچھلا مطالعہ':'Previous study')}</span><strong>{s.name[n]}</strong><ArrowRight size={18} aria-hidden="true"/></a>)}</div></nav>;}
