import {TakeawayBlock,NextStepBar,TrustFooter} from '../practice/PracticeLoop';
import {LabHero} from '../practice/LabHero';
import {LessonFaq} from '../LessonFaq';
import {lazy,Suspense,useEffect,useState} from 'react';
import {ArrowRight,BookOpen} from 'lucide-react';
import {useTranslation} from '../../i18n/TranslationProvider';
import {chartLabHubMeta,chartLabHubSchema,chartLabStudies,hubIntro,hubFaqs,hubSources,CHARTLAB_HUB_PATH} from '../../data/chartLabHub';
import type {Pair} from '../../data/bilingual';
import {SEO} from '../SEO';
import {CHART_LAB_DRILL_CATALOG,CHART_LAB_TRACKS} from '../../data/chartLabDrillsCatalog';

const ChartLabWorkspace = lazy(() => import('../practiceV2/ChartLabWorkspace'));

function readDrillParam(): string | null {
  return typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('drill')
    : null;
}

export function ChartLabHub(){
 const {locale,href}=useTranslation(),ur=locale==='ur',n=ur?1:0,T=(en:string,u:string)=>ur?u:en,P=(v:Pair)=>v[n];
 const [activeDrillSlug,setActiveDrillSlug]=useState<string|null>(readDrillParam);
 const [trackFilter,setTrackFilter]=useState<'all'|1|2|3|4>('all');
 const [mounted,setMounted]=useState(false);
 useEffect(()=>{setMounted(true);},[]);
 useEffect(()=>{const sync=()=>setActiveDrillSlug(readDrillParam());window.addEventListener('popstate',sync);return()=>window.removeEventListener('popstate',sync);},[]);
 useEffect(()=>{
  if(!mounted||!activeDrillSlug)return;
  const raf=window.requestAnimationFrame(()=>{
   document.getElementById('practice-workspace')?.scrollIntoView({
    behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',
    block:'start',
   });
  });
  return()=>window.cancelAnimationFrame(raf);
 },[mounted,activeDrillSlug]);
 const activeDrill = activeDrillSlug ? CHART_LAB_DRILL_CATALOG.find(d => d.slug === activeDrillSlug) : undefined;
 const activeTrackGroup = activeDrill ? CHART_LAB_TRACKS.find(g => g.track === activeDrill.track) : undefined;
 const seoTag = <SEO exactMetadata title={P(chartLabHubMeta.title)} description={P(chartLabHubMeta.description)} canonicalPath={(ur?'/ur':'')+CHARTLAB_HUB_PATH} schema={chartLabHubSchema(ur?'ur':'en')} image={{url:`https://learnsmc.xyz/images/social/chartlab-hub-${ur?'ur':'en'}.png`,alt:P(chartLabHubMeta.h1)}}/>;

 const handleSelectDrill = (nextSlug: string) => {
  window.history.pushState({}, '', href(`${CHARTLAB_HUB_PATH}?drill=${nextSlug}`));
  setActiveDrillSlug(nextSlug);
  document.getElementById('practice-workspace')?.scrollIntoView({
   behavior: typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
   block: 'start',
  });
 };

 const visibleTracks = trackFilter === 'all'
  ? CHART_LAB_TRACKS
  : CHART_LAB_TRACKS.filter(g => g.track === trackFilter);

 return <div className="chartlab-hub">
 {seoTag}
 <nav className="breaker-breadcrumbs" aria-label={T('Breadcrumbs','رہنمائی کا راستہ')}>
  <a href={href('/')}>{T('Home','ابتدا')}</a> /{' '}
  <a href={href('/tools/')}>{T('Practice Lab','پریکٹس لیب')}</a> /{' '}
  {activeDrill ? (
   <>
    <a
     href={href(CHARTLAB_HUB_PATH)}
     onClick={e => {
      if (!e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
       e.preventDefault();
       window.history.pushState({}, '', href(CHARTLAB_HUB_PATH));
       setActiveDrillSlug(null);
      }
     }}
    >
     {T('Chart Lab','چارٹ لیب')}
    </a>{' '}
    / {activeTrackGroup ? <span className="chartlab-crumb-track">{activeTrackGroup.label[n]}</span> : null}
    {activeTrackGroup ? ' / ' : null}
    <span>{activeDrill.title[n]}</span>
   </>
  ) : (
   <span>{T('Chart Lab','چارٹ لیب')}</span>
  )}
 </nav>
 <LabHero
  variant="chartlab"
  kicker={T('Chart Lab','چارٹ لیب')}
  meta="24 DRILLS · 4 TRACKS"
  eyebrow={T('See it. Mark it. Verify it.','دیکھیں۔ نشان لگائیں۔ تصدیق کریں۔')}
  title={P(chartLabHubMeta.h1)}
  description={P(hubIntro[0])}
  primaryHref="#practice-workspace"
  primaryLabel={T('Launch Chart Terminal','چارٹ ٹرمینل کھولیں')}
  secondaryHref="#chartlab-drills"
  secondaryLabel={T('Browse 24 drills','24 مشقیں دیکھیں')}
 />
 {mounted && (
  <div id="practice-workspace" style={{ marginBottom: 24 }}>
   <Suspense fallback={<div className="chartlab-drill-loading">{T('Loading interactive chart drill…','انٹرایکٹو چارٹ ڈرل لوڈ ہو رہی ہے…')}</div>}>
    <ChartLabWorkspace
     slug={activeDrillSlug || 'fvg-ce'}
     onSelectDrill={handleSelectDrill}
    />
   </Suspense>
  </div>
 )}
 {!mounted && (
  <div id="practice-workspace" style={{ marginBottom: 24 }}>
   <noscript>
    <div className="pv2-loading">
     {T('Interactive Chart Lab terminal (24 ICT & SMC drills across 4 tracks on NQ=F) activates when JavaScript runs.','انٹرایکٹو چارٹ لیب ٹرمینل (NQ=F پر 4 ٹریکس میں 24 ICT اور SMC مشقیں) JavaScript کے ساتھ لوڈ ہوتا ہے۔')}
    </div>
   </noscript>
  </div>
 )}
 <aside className="chartlab-beginner"><div><h2>{T('New to these concepts? Build the foundations first.','یہ تصورات نئے ہیں؟ پہلے بنیادیں سمجھیں۔')}</h2><p>{T('Learn candle prices, FVG boundaries and the difference between observing a sweep and predicting a reversal.','کینڈل کی قیمتیں، FVG کی حدیں اور سویپ دیکھنے اور ریورسل کی پیش گوئی کرنے کا فرق سمجھیں۔')}</p></div><a href={href('/curriculum/market-foundations/')}>{T('Open Market Foundations','مارکیٹ کی بنیادیں پڑھیں')}<ArrowRight size={17} aria-hidden="true"/></a></aside>
 <section id="chartlab-drills" className="chartlab-drills">
  <header className="chartlab-drills-header">
   <div>
    <h2>{T('24 Interactive Chart-Marking Drills','24 انٹرایکٹو چارٹ مارکنگ مشقیں')}</h2>
    <p>{T('Pin swings, draw FVG boxes and test body-close rules across 4 progressive tracks on continuous multi-year NQ=F data.','مسلسل کثیر سالہ NQ=F ڈیٹا پر 4 تدریجی ٹریکس میں سوئنگ، FVG باکس اور کلوز شرائط نشان زد کریں۔')}</p>
   </div>
   <div className="chartlab-track-filters" role="group" aria-label={T('Filter drills by track','ٹریک کے مطابق مشقیں چھانٹیں')}>
    <button type="button" className="chartlab-track-pill" aria-pressed={trackFilter === 'all'} onClick={() => setTrackFilter('all')}>
     {T('All 24 Drills','تمام 24 مشقیں')}
    </button>
    {CHART_LAB_TRACKS.map(g => (
     <button key={g.track} type="button" className="chartlab-track-pill" aria-pressed={trackFilter === g.track} onClick={() => setTrackFilter(g.track)}>
      {T(`Track ${g.track}`,`ٹریک ${g.track}`)}
     </button>
    ))}
   </div>
  </header>
  {visibleTracks.map(group => {
   const groupDrills = CHART_LAB_DRILL_CATALOG.filter(d => d.track === group.track);
   return (
    <div key={group.track} className="chartlab-track-group">
     <div className="chartlab-track-group-head">
      <h3>{group.label[n]}</h3>
      <p>{group.subtitle[n]}</p>
     </div>
     <div className="chartlab-drills-grid">
      {groupDrills.map(d => {
       const isCurrent = (activeDrillSlug || 'fvg-ce') === d.slug;
       return (
        <article key={d.slug} className={`chartlab-drill-card${isCurrent ? ' is-active' : ''}`}>
         <div className="chartlab-drill-top">
          <span className="chartlab-drill-meta" style={ur ? { fontFamily: 'var(--font-urdu, "Noto Naskh Arabic", Tahoma, sans-serif)' } : undefined}>
           <span dir="ltr" style={{ fontFamily: 'var(--font-mono)' }}>NQ=F · {d.tf.toUpperCase()}</span>
          </span>
          <span className="chartlab-drill-tag" style={ur ? { fontFamily: 'var(--font-urdu, "Noto Naskh Arabic", Tahoma, sans-serif)' } : undefined}>
           {d.toolTag[n]}
          </span>
         </div>
         <strong>{d.title[n]}</strong>
         <p>{d.summary[n]}</p>
         <div className="chartlab-drill-chapter-row">
          <BookOpen size={13} aria-hidden="true" />
          <span>{T('Chapter:','باب:')} </span>
          <a href={href(`/learn/${d.chapterSlug}/`)} className="chartlab-drill-chapter-link">
           {d.chapterTitle[n]}
          </a>
         </div>
         <div className="chartlab-drill-footer">
          <span className="chartlab-drill-modes" style={ur ? { fontFamily: 'var(--font-urdu, "Noto Naskh Arabic", Tahoma, sans-serif)' } : undefined}>
           {T('NQ=F Continuous','NQ=F مسلسل ڈیٹا')}
          </span>
          <a
           href={href(`${CHARTLAB_HUB_PATH}?drill=${d.slug}`)}
           className="chartlab-drill-cta"
           onClick={e => {
            if (!e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
             e.preventDefault();
             handleSelectDrill(d.slug);
            }
           }}
          >
           {T('Launch drill','مشق شروع کریں')}<ArrowRight size={15} aria-hidden="true"/>
          </a>
         </div>
        </article>
       );
      })}
     </div>
    </div>
   );
  })}
 </section>
 <TakeawayBlock tool="chartlab"/><NextStepBar tool="chartlab"/>
 <section id="chartlab-faq" className="lab-faq-section" aria-labelledby="chartlab-faq-heading">
  <h2 id="chartlab-faq-heading" className="lab-faq-heading">{T('Frequently asked questions','اکثر پوچھے جانے والے سوالات')}</h2>
  <div className="fvg-faq">
   {hubFaqs.map((f,i)=>(
    <LessonFaq key={i} id={`chartlab-faq-${i+1}`} group="chartlab-hub-faq" question={P(f.q)} className="fvg-faq-card">
     <p>{P(f.a)}</p>
    </LessonFaq>
   ))}
  </div>
 </section>
 <TrustFooter reviewedAt="2026-11-04" sources={hubSources}/>
 </div>;
}
export function ChartLabStudyNavigation({slug}:{slug:string}){const {locale,href}=useTranslation(),n=locale==='ur'?1:0,i=chartLabStudies.findIndex(s=>s.slug===slug);return <nav className="chartlab-study-navigation" aria-label={n?'مطالعات کے درمیان جائیں':'Navigate chart studies'}><a className="chartlab-hub-back" href={href(CHARTLAB_HUB_PATH)}>{n?'چارٹ لیب کے تمام مطالعات':'All Chart Lab studies'}</a><div>{[i>0?chartLabStudies[i-1]:null,i<chartLabStudies.length-1?chartLabStudies[i+1]:null].map((s,j)=>s&&<a key={s.slug} href={href(CHARTLAB_HUB_PATH+s.slug+'/')} rel={j?'next':'prev'}><span>{j?(n?'اگلا مطالعہ':'Next study'):(n?'پچھلا مطالعہ':'Previous study')}</span><strong>{s.name[n]}</strong><ArrowRight size={18} aria-hidden="true"/></a>)}</div></nav>;}
