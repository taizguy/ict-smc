import {useEffect,useId,useState} from 'react';
import type {ReactNode} from 'react';
import {useTranslation} from '../i18n/TranslationProvider';
import {fvgDocument} from '../data/chapters/fvgDocument';

export type FvgBlueprintKind='shelf'|'builder'|'ce'|'cycle'|'comparison'|'inversion'|'timeframes'|'plan'|'sizing'|'quality'|'confluence'|'myths';
export const blueprintCopy:Record<string,string>={
 'Illustrative, invented prices; not a historical trade.':'فرضی تدریسی قیمتیں؛ تاریخی ٹریڈ نہیں۔',
 'The skipped shelf.':'چھوڑی گئی شیلف۔',
 'Interactive diagram showing when three candles create a fair value gap.':'تین کینڈلز سے فیئر ویلیو گیپ بننے یا نہ بننے کا انٹرایکٹو خاکہ۔',
 'Animation of price testing the midpoint of a fair value gap with three possible outcomes.':'قیمت کے فیئر ویلیو گیپ کے وسط کو جانچنے اور تین ممکنہ نتائج کی اینیمیشن۔',
 'Flow diagram of the stages in the life of a fair value gap.':'فیئر ویلیو گیپ کی مختلف حالتوں کا فلو خاکہ۔',
 'Four chart panels comparing a price gap, FVG, liquidity void and volume imbalance.':'پرائس گیپ، FVG، لیکویڈیٹی وائیڈ اور والیوم امبیلنس کا موازنہ کرنے والے چار چارٹ۔',
 'Animation of a bullish fair value gap turning into a bearish inverse fair value gap.':'بلش فیئر ویلیو گیپ کے بیئرش انورس فیئر ویلیو گیپ بننے کی اینیمیشن۔',
 'Three stacked timeframes showing a fair value gap nested inside a larger one.':'تین ٹائم فریمز میں بڑے فیئر ویلیو گیپ کے اندر چھوٹا گیپ دکھایا گیا ہے۔',
 'Annotated chart showing the nine steps of a fair value gap trade plan.':'فیئر ویلیو گیپ کے ٹریڈ پلان کے نو مراحل والا چارٹ۔',
 'Position size uses account risk divided by stop distance.':'پوزیشن سائز کے لیے اکاؤنٹ رسک کو اسٹاپ فاصلے سے تقسیم کریں۔',
 'Count the chosen quality conditions; a score is not a win probability.':'منتخب معیار گنیں؛ اسکور کامیابی کا امکان نہیں۔',
 'Confluence layers are separate checks, not independent proof.':'کنفلوئنس کی تہیں الگ جانچ ہیں، آزاد ثبوت نہیں۔',
 'Open a myth to compare it with the document’s reality check.':'غلط فہمی کھول کر دستاویز کی وضاحت سے موازنہ کریں۔',
 'Candle 3 low':'کینڈل 3 کی لو','Use the slider or arrow keys.':'سلائیڈر یا تیر والے بٹن استعمال کریں۔',
 'Positive-width FVG':'مثبت چوڑائی کا FVG','Zero width':'صفر چوڑائی','Overlapping ranges':'اوورلیپ ہونے والی رینجز',
 'CE holds':'CE برقرار رہتا ہے','CE gives way':'CE ٹوٹتا ہے','Full close through':'پورے زون کے پار کلوز',
 'Wicks through, closes back':'وِک پار، کلوز واپس',
 'Play':'چلائیں','Pause':'روکیں','Replay':'دوبارہ چلائیں','Step':'مرحلہ','Reset':'ری سیٹ',
 'Fresh':'نیا','Tapped':'چھوا گیا','CE tested':'CE جانچا گیا','Filled':'بھر گیا','Inverted':'اِنورٹ ہو گیا','Breakaway':'بریک اوے',
 'Forms':'بنتا ہے','Closes through':'پار کلوز ہوتا ہے','Retests from below':'نیچے سے ری ٹیسٹ',
 'Price gap':'پرائس گیپ','Liquidity void':'لیکویڈیٹی وائیڈ','Volume imbalance':'والیوم امبیلنس',
 'Daily':'روزانہ','15-minute':'15 منٹ','1-minute':'1 منٹ',
 'Account':'اکاؤنٹ','Risk %':'رسک %','Entry':'انٹری','Stop':'اسٹاپ','Target':'ہدف','Units':'اکائیاں',
 'Risk amount':'رسک کی رقم','Stop distance':'اسٹاپ فاصلہ','Planned R before costs':'اخراجات سے پہلے منصوبہ شدہ R',
 'Use finite positive values, a stop below entry and a target above entry.':'محدود مثبت اعداد دیں، اسٹاپ انٹری کے نیچے اور ہدف انٹری کے اوپر رکھیں۔',
 'Floor to whole units; excludes costs, contract multipliers and execution limits.':'مکمل اکائی تک کم کیا گیا؛ اخراجات، کنٹریکٹ ملٹی پلائر اور فِل کی پابندیاں شامل نہیں۔',
 'Selected':'منتخب','Check a condition':'شرط منتخب کریں','Illustrative sequence, not a forecast.':'فرضی ترتیب، پیش گوئی نہیں۔',
 'Formation':'تشکیل','Retest':'ری ٹیسٹ','Failure':'ناکامی','C1 high':'C1 کی ہائی','C3 low':'C3 کی لو',
 'Gap bounds':'گیپ کی حدیں','CE midpoint':'CE وسط','Support fails':'سپورٹ ناکام','Possible resistance':'ممکنہ ریزسٹنس',
 'Bullish FVG':'بُلش FVG','Bearish IFVG':'بیئرش IFVG','Sweep & Liquidity':'لیکویڈیٹی سویپ'
};
const captions:Record<FvgBlueprintKind,string>={shelf:'The skipped shelf.',builder:'Interactive diagram showing when three candles create a fair value gap.',ce:'Animation of price testing the midpoint of a fair value gap with three possible outcomes.',cycle:'Flow diagram of the stages in the life of a fair value gap.',comparison:'Four chart panels comparing a price gap, FVG, liquidity void and volume imbalance.',inversion:'Animation of a bullish fair value gap turning into a bearish inverse fair value gap.',timeframes:'Three stacked timeframes showing a fair value gap nested inside a larger one.',plan:'Annotated chart showing the nine steps of a fair value gap trade plan.',sizing:'Position size uses account risk divided by stop distance.',quality:'Count the chosen quality conditions; a score is not a win probability.',confluence:'Confluence layers are separate checks, not independent proof.',myths:'Open a myth to compare it with the document’s reality check.'};
const figureNumbers:Record<FvgBlueprintKind,number>={shelf:1,builder:2,ce:3,cycle:4,comparison:5,inversion:6,timeframes:7,plan:8,sizing:9,quality:10,confluence:11,myths:12};
export function positionSize(account:number,risk:number,entry:number,stop:number,target:number){
 if(![account,risk,entry,stop,target].every(Number.isFinite)||account<=0||risk<=0||risk>100||stop<=0||entry<=stop||target<=entry)return null;
 const amount=account*risk/100,distance=entry-stop;return {amount,distance,units:Math.floor(amount/distance),r:(target-entry)/distance};
}
function Candle({x,o,h,l,c,tone='neutral'}:{x:number;o:number;h:number;l:number;c:number;tone?:'up'|'down'|'amber'|'neutral'}){
 const up=c<o;
 const cls=tone==='amber'?'fb-amber':tone==='up'?'fb-up':tone==='down'?'fb-down':up?'fb-up':'fb-down';
 return <g className={`fb-candle ${cls}`}><line x1={x} x2={x} y1={h} y2={l}/><rect x={x-12} width={24} y={Math.min(o,c)} height={Math.max(4,Math.abs(o-c))} rx="2" fill={up?'currentColor':'var(--fb-paper)'}/></g>;
}
export function FvgBlueprint({kind,staticOnly=false}:{kind:FvgBlueprintKind;staticOnly?:boolean}){
 const {t:translate,locale}=useTranslation(),t=(s:string)=>locale==='ur'?(blueprintCopy[s]||translate(s)):s,id=useId().replace(/:/g,'');
 const max=kind==='ce'?4:2;
 const [low,setLow]=useState(102),[outcome,setOutcome]=useState(0),[stage,setStage]=useState(staticOnly?max:0),[playing,setPlaying]=useState(false),[reduced,setReduced]=useState(false),[checks,setChecks]=useState<number[]>([]),[values,setValues]=useState([10000,1,101,99.6,106.5]);
 useEffect(()=>{const mq=matchMedia('(prefers-reduced-motion: reduce)');const change=()=>{setReduced(mq.matches);if(mq.matches){setPlaying(false);setStage(max);}};change();mq.addEventListener('change',change);return()=>mq.removeEventListener('change',change);},[max]);
 useEffect(()=>{if(!playing||reduced||staticOnly)return;const timer=setInterval(()=>setStage(s=>{if(s>=max){setPlaying(false);return s;}return s+1;}),850);return()=>clearInterval(timer);},[playing,reduced,staticOnly,max]);
 const activeStage=staticOnly?max:stage;
 const priceY=(v:number)=>275-(v-98)*28;
 const label=(x:number,y:number,text:string,anchor:'start'|'middle'|'end'='start',cls='')=><text x={x} y={y} textAnchor={anchor} className={cls||undefined}>{t(text)}</text>;
 const frame=(children:ReactNode,h=340)=><svg className="fb-sheet" viewBox={`0 0 660 ${h}`} role="img" aria-labelledby={`${id}-title ${id}-desc`}><title id={`${id}-title`}>{t(captions[kind])}</title><desc id={`${id}-desc`}>{t('Illustrative, invented prices; not a historical trade.')}</desc><defs><pattern id={`${id}-grid`} width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="var(--fb-grid)" strokeWidth=".75"/></pattern><marker id={`${id}-arrow`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="var(--fb-line)"/></marker></defs><rect width="660" height={h} rx="4" fill="var(--fb-paper)"/><rect width="660" height={h} rx="4" fill={`url(#${id}-grid)`}/>{children}</svg>;
 const zone=(x=270,y=163,w=310,h=56,variant:'amber'|'up'|'down'='amber')=><rect className={`fb-zone fb-zone-${variant}`} x={x} y={y} width={w} height={h} rx="3"/>;
 const playControls=(names:string[])=><div className="fb-controls">{names.map((n,i)=><button type="button" key={n} aria-pressed={outcome===i} onClick={()=>{setOutcome(i);setStage(0);setPlaying(false);}}>{t(n)}</button>)}<button type="button" onClick={()=>{if(stage>=max)setStage(0);setPlaying(!playing);}} disabled={reduced}>{t(playing?'Pause':stage>=max?'Replay':'Play')}</button><button type="button" onClick={()=>{setPlaying(false);setStage((stage+1)%(max+1));}}>{t('Step')} <bdi dir="ltr">{stage+1}/{max+1}</bdi></button><button type="button" onClick={()=>{setPlaying(false);setStage(0);}}>{t('Reset')}</button></div>;
 let visual:ReactNode,controls:ReactNode=null,fallback:ReactNode=null;
 if(kind==='shelf'||kind==='builder'){
  const edge=kind==='shelf'?102:low,valid=edge>100,top=priceY(edge),bot=priceY(100),mid=(top+bot)/2;
  const statusText=valid?'Positive-width FVG':edge===100?'Zero width':'Overlapping ranges';
  visual=frame(<>
   {valid&&<>{zone(145,top,430,bot-top,'up')}<line className="fb-reference" x1="145" x2="575" y1={mid} y2={mid}/><text x="582" y={mid+5} className="fb-mono-label">{((100+edge)/2).toFixed(2)} CE</text></>}
   <Candle x={135} o={priceY(99)} c={priceY(99.8)} h={priceY(100)} l={priceY(98.5)} tone="up"/>
   <Candle x={275} o={priceY(99.8)} c={priceY(103.8)} h={priceY(104)} l={priceY(99.8)} tone="amber"/>
   <Candle x={415} o={priceY(edge+.7)} c={priceY(edge+1.8)} h={priceY(edge+2)} l={top} tone="up"/>
   {label(135,312,'C1','middle','fb-mono-label')}{label(275,312,'C2','middle','fb-mono-label')}{label(415,312,'C3','middle','fb-mono-label')}
   {label(570,bot+22,'100.00','end','fb-mono-label')}{label(570,top-10,edge.toFixed(2),'end','fb-mono-label')}
   <path d={`M452 ${top}h30M452 ${bot}h30M472 ${top}V${bot}`} className="fb-measure"/>
   <rect x="24" y="20" width="210" height="28" rx="6" className={valid?'fb-pill-up':'fb-pill-down'}/>
   <text x="129" y="39" textAnchor="middle" className="fb-pill-text">{t(statusText)}</text>
  </>);
  fallback=<p>{t('C1 high')}: <bdi dir="ltr">100</bdi> · {t('C3 low')}: <bdi dir="ltr">{edge.toFixed(2)}</bdi> · <strong>{t(statusText)}</strong>{valid&&<> · CE = <bdi dir="ltr">{((100+edge)/2).toFixed(2)}</bdi></>}</p>;
  if(kind==='builder')controls=<label className="fb-range">{t('Candle 3 low')}<input aria-label={t('Candle 3 low')} type="range" min="99" max="103" step="0.25" value={low} onChange={e=>setLow(+e.target.value)}/><output aria-live="polite"><bdi dir="ltr">{low.toFixed(2)}</bdi></output><small>{t('Use the slider or arrow keys.')}</small></label>;
 }else if(kind==='ce'){
  const ceOutcomes=[
   [
    {x:100,o:215,c:145,h:132,l:224,t:'up' as const},
    {x:170,o:145,c:90,h:78,l:152,t:'up' as const},
    {x:240,o:90,c:124,h:84,l:136,t:'down' as const},
    {x:320,o:124,c:170,h:118,l:190,t:'amber' as const},
    {x:410,o:170,c:112,h:104,l:182,t:'up' as const},
    {x:500,o:112,c:62,h:52,l:118,t:'up' as const},
   ],
   [
    {x:100,o:215,c:145,h:132,l:224,t:'up' as const},
    {x:170,o:145,c:90,h:78,l:152,t:'up' as const},
    {x:240,o:90,c:130,h:84,l:142,t:'down' as const},
    {x:320,o:130,c:175,h:124,l:222,t:'amber' as const},
    {x:410,o:175,c:136,h:128,l:186,t:'up' as const},
    {x:500,o:136,c:100,h:90,l:144,t:'up' as const},
   ],
   [
    {x:100,o:215,c:145,h:132,l:224,t:'up' as const},
    {x:170,o:145,c:90,h:78,l:152,t:'up' as const},
    {x:240,o:90,c:136,h:84,l:148,t:'down' as const},
    {x:320,o:136,c:195,h:130,l:210,t:'down' as const},
    {x:410,o:195,c:254,h:186,l:268,t:'amber' as const},
    {x:500,o:254,c:276,h:240,l:288,t:'down' as const},
   ],
  ];
  const bars=ceOutcomes[outcome];
  const shownCount=Math.min(bars.length,2+activeStage);
  const verdictNames=['CE holds','Wicks through, closes back','Full close through'];
  visual=frame(<>
   {zone(60,140,520,100,outcome===2?'down':'amber')}
   <line className="fb-reference" x1="60" x2="580" y1="190" y2="190"/>
   {label(592,145,'102','start','fb-mono-label')}{label(592,195,'101 CE','start','fb-mono-label')}{label(592,245,'100','start','fb-mono-label')}
   {bars.slice(0,shownCount).map((b,idx)=><Candle key={idx} x={b.x} o={b.o} c={b.c} h={b.h} l={b.l} tone={b.t}/>)}
   <rect x="24" y="294" width="250" height="28" rx="6" className={outcome===2?'fb-pill-down':'fb-pill-up'}/>
   <text x="149" y="313" textAnchor="middle" className="fb-pill-text">{t(verdictNames[outcome])}</text>
  </>);
  controls=playControls(verdictNames);
  fallback=<p><bdi dir="ltr">100–102 · CE 101</bdi>. {t('CE holds')} / {t('Wicks through, closes back')} / {t('Full close through')}. {t('Illustrative sequence, not a forecast.')}</p>;
 }else if(kind==='cycle'){
  const states=['Fresh','Tapped','CE tested','Filled','Inverted','Breakaway'];
  const coords=[[90,170],[235,170],[380,170],[540,170],[540,278],[540,62]];
  visual=frame(<>
   <line className="fb-path" x1="106" y1="170" x2="218" y2="170" markerEnd={`url(#${id}-arrow)`}/>
   <line className="fb-path" x1="251" y1="170" x2="363" y2="170" markerEnd={`url(#${id}-arrow)`}/>
   <line className="fb-path" x1="396" y1="170" x2="523" y2="170" markerEnd={`url(#${id}-arrow)`}/>
   <path className="fb-path fb-dashed" d="M380 186 V278 H522" fill="none" markerEnd={`url(#${id}-arrow)`}/>
   <path className="fb-path fb-dashed" d="M90 154 V62 H522" fill="none" markerEnd={`url(#${id}-arrow)`}/>
   {states.map((s,i)=>{const [cx,cy]=coords[i];const active=outcome===i;return <g key={s}>{active&&<circle cx={cx} cy={cy} r="20" className="fb-node-halo"/>}<circle cx={cx} cy={cy} r="13" className={active?'fb-tip':'fb-node'}/>{label(cx,cy===62?cy-22:cy+34,s,'middle')}</g>;})}
  </>);
  controls=<div className="fb-controls">{states.map((s,i)=><button type="button" aria-pressed={outcome===i} key={s} onClick={()=>setOutcome(i)}>{t(s)}</button>)}</div>;
  fallback=<ol className="fb-inline-list">{states.map(s=><li key={s}>{t(s)}</li>)}</ol>;
 }else if(kind==='comparison'){
  visual=frame(<>{['Price gap','FVG','Liquidity void','Volume imbalance'].map((name,i)=><g key={name} transform={`translate(${i%2*330},${Math.floor(i/2)*210})`}><rect x="12" y="12" width="306" height="192" rx="8" className="fb-panel"/><rect x="24" y="22" width="160" height="24" rx="5" className="fb-pill-neutral"/><text x="104" y="39" textAnchor="middle" className="fb-pill-text">{t(name)}</text>{i===0?<><Candle x={88} o={152} c={132} h={124} l={174} tone="up"/><Candle x={212} o={90} c={68} h={56} l={100} tone="amber"/><path d="M88 124H272M88 100H272" className="fb-reference"/></>:i===1?<>{zone(88,104,180,28,'up')}<Candle x={70} o={166} c={140} h={132} l={180} tone="up"/><Candle x={148} o={150} c={85} h={75} l={170} tone="amber"/><Candle x={228} o={85} c={65} h={55} l={104} tone="up"/></>:i===2?<>{zone(65,64,195,112,'amber')}{[0,1,2,3,4].map(n=><Candle key={n} x={64+n*44} o={184-n*23} c={146-n*23} h={140-n*23} l={188-n*23} tone={n===2?'amber':'up'}/>)}</>:<>{zone(95,103,155,20,'amber')}<Candle x={95} o={155} c={123} h={76} l={180} tone="up"/><Candle x={225} o={103} c={70} h={52} l={148} tone="amber"/></>}</g>)}</>,430);
  fallback=<p>{t('Price gap')} · FVG · {t('Liquidity void')} · {t('Volume imbalance')}</p>;
 }else if(kind==='inversion'){
  const breached=activeStage>=1;
  visual=frame(<>
   {zone(45,130,565,90,breached?'down':'up')}
   <line className="fb-reference" x1="45" x2="610" y1="175" y2="175"/>
   {label(50,120,'100–102','start','fb-mono-label')}
   <Candle x={84} o={272} c={244} h={220} l={288} tone="up"/>
   <Candle x={168} o={248} c={86} h={66} l={258} tone="amber"/>
   <Candle x={252} o={90} c={66} h={52} l={130} tone="up"/>
   {activeStage>=1&&<>
    <Candle x={346} o={118} c={166} h={108} l={176} tone="down"/>
    <Candle x={428} o={160} c={260} h={150} l={275} tone="amber"/>
   </>}
   {activeStage>=2&&<>
    <Candle x={508} o={248} c={210} h={195} l={256} tone="up"/>
    <Candle x={576} o={212} c={282} h={204} l={294} tone="down"/>
    <path className="fb-measure" d="M508 195v-22h68" markerEnd={`url(#${id}-arrow)`}/>
   </>}
   <rect x="45" y="296" width="220" height="28" rx="6" className={breached?'fb-pill-down':'fb-pill-up'}/>
   <text x="155" y="315" textAnchor="middle" className="fb-pill-text">{t(['Formation','Support fails','Possible resistance'][activeStage])}</text>
  </>);
  controls=playControls([]);
  fallback=<ol>{['Forms','Closes through','Retests from below'].map(s=><li key={s}>{t(s)}</li>)}</ol>;
 }else if(kind==='timeframes'){
  const tfBars=[
   [{x:200,o:86,c:72,h:66,l:92,t:'up' as const},{x:255,o:72,c:88,h:68,l:94,t:'down' as const},{x:315,o:88,c:34,h:24,l:92,t:'amber' as const},{x:375,o:34,c:24,h:18,l:42,t:'up' as const},{x:435,o:24,c:48,h:20,l:56,t:'down' as const},{x:495,o:48,c:28,h:20,l:54,t:'up' as const}],
   [{x:200,o:60,c:76,h:54,l:84,t:'down' as const},{x:255,o:76,c:88,h:72,l:96,t:'down' as const},{x:315,o:88,c:46,h:40,l:92,t:'amber' as const},{x:375,o:46,c:32,h:26,l:52,t:'up' as const},{x:435,o:32,c:62,h:28,l:70,t:'down' as const},{x:495,o:62,c:30,h:24,l:66,t:'up' as const}],
   [{x:200,o:86,c:70,h:64,l:92,t:'up' as const},{x:255,o:70,c:90,h:66,l:96,t:'down' as const},{x:315,o:90,c:36,h:28,l:94,t:'amber' as const},{x:375,o:36,c:24,h:18,l:44,t:'up' as const},{x:435,o:24,c:50,h:20,l:58,t:'down' as const}],
  ];
  visual=frame(<>{['Daily','15-minute','1-minute'].map((n,i)=><g key={n} transform={`translate(${i*35},${i*130})`}><rect x="16" y="12" width="126" height="30" rx="6" className="fb-pill-neutral"/><text x="79" y="32" textAnchor="middle" className="fb-pill-text">{t(n)}</text><rect x="160" y="12" width={420-i*40} height="100" rx="6" className="fb-panel"/>{zone(285-i*25,36,170-i*20,54,i===2?'amber':'up')}{tfBars[i].map((b,bi)=><Candle key={bi} x={b.x} o={b.o} c={b.c} h={b.h} l={b.l} tone={b.t}/>)}{i<2&&<path className="fb-reference" d={`M${285-i*25} 90 L${285-(i+1)*25+35} 142 M${455-i*45} 90 L${455-(i+1)*45+35} 142`}/>}</g>)}</>,410);
  fallback=<p>{t('Daily')} → {t('15-minute')} → {t('1-minute')}. {t('Illustrative sequence, not a forecast.')}</p>;
 }else if(kind==='plan'){
  const plan=fvgDocument.sections.find(s=>s.number===13)!.blocks.find(b=>b.type==='list'&&b.ordered)?.items||[];
  const planCandles=[
   {x:60,o:140,c:115,h:106,l:152,t:'up' as const},
   {x:120,o:115,c:150,h:108,l:162,t:'down' as const},
   {x:185,o:150,c:242,h:144,l:258,t:'down' as const},
   {x:250,o:242,c:186,h:178,l:248,t:'up' as const},
   {x:315,o:186,c:94,h:82,l:194,t:'amber' as const},
   {x:380,o:94,c:72,h:62,l:108,t:'up' as const},
   {x:445,o:72,c:192,h:68,l:206,t:'down' as const},
   {x:515,o:192,c:110,h:98,l:198,t:'up' as const},
   {x:585,o:110,c:50,h:38,l:116,t:'up' as const},
  ];
  const badges=[[60,82],[185,282],[315,56],[380,205],[445,232],[515,74],[555,145],[585,22],[585,294]];
  visual=frame(<>
   {zone(285,172,300,56,'up')}
   <line x1="35" x2="620" y1="150" y2="150" className="fb-reference"/>
   {planCandles.map((b,bi)=><Candle key={bi} x={b.x} o={b.o} c={b.c} h={b.h} l={b.l} tone={b.t}/>)}
   {badges.map(([x,y],i)=><g key={i}><circle className="fb-number" cx={x} cy={y} r="15"/><text x={x} y={y+5} textAnchor="middle" className="fb-mono-label">{i+1}</text></g>)}
  </>);
  fallback=<ol>{plan.map(p=><li key={p}>{t(p)}</li>)}</ol>;
 }else if(kind==='sizing'){
  const result=positionSize(...values as [number,number,number,number,number]);visual=<><div className="fb-size-inputs">{['Account','Risk %','Entry','Stop','Target'].map((name,i)=><label key={name}>{t(name)}<input type="number" min="0" max={i===1?100:undefined} step="any" value={Number.isNaN(values[i])?'':values[i]} onChange={e=>setValues(v=>v.map((n,j)=>i===j?e.target.valueAsNumber:n))}/></label>)}</div><output className="fb-size-results" aria-live="polite">{result?<>{[['Risk amount',result.amount.toFixed(2)],['Stop distance',result.distance.toFixed(2)],['Units',result.units],['Planned R before costs',result.r.toFixed(2)]].map(([name,v])=><span key={name}><small>{t(String(name))}</small><strong><bdi dir="ltr">{v}</bdi></strong></span>)}</>:t('Use finite positive values, a stop below entry and a target above entry.')}</output></>;fallback=<p dir={locale==='ur'?'rtl':undefined}><bdi dir="ltr">10,000 × 1% = 100 · 101 − 99.60 = 1.40 · floor(100 / 1.40) = 71</bdi>. {t('Floor to whole units; excludes costs, contract multipliers and execution limits.')}</p>;
 }else if(kind==='quality'){
  const rows=fvgDocument.sections.find(s=>s.number===11)!.blocks.find(b=>b.type==='table')!.rows!.slice(1);visual=<div className="fb-scorecard">{rows.map((r,i)=><label key={i}><input type="checkbox" checked={checks.includes(i)} onChange={()=>setChecks(v=>v.includes(i)?v.filter(n=>n!==i):[...v,i])}/><span><b>{t(r[0]!)}</b><small>{t(r[1]!)}</small></span></label>)}<output aria-live="polite">{t('Selected')}: <bdi dir="ltr">{checks.length} / {rows.length}</bdi></output></div>;fallback=<p>{t(captions.quality)}</p>;
 }else if(kind==='confluence'){
  const rows=fvgDocument.sections.find(s=>s.number===15)!.blocks.find(b=>b.type==='table')!.rows!.slice(1);visual=<ol className="fb-layers">{rows.map((r,i)=><li key={i}><span className="fb-layer-no"><bdi dir="ltr">{String(i+1).padStart(2,'0')}</bdi></span><div><strong>{t(r[0]!)}</strong><p>{t(r[1]!)}</p></div></li>)}</ol>;fallback=<p>{t(captions.confluence)}</p>;
 }else{
  const rows=fvgDocument.sections.find(s=>s.number===21)!.blocks.find(b=>b.type==='table')!.rows!.slice(1);visual=<div className="fb-myths">{rows.map((r,i)=><details key={i}><summary>{t(r[0]!)}</summary><p>{t(r[1]!)}</p></details>)}</div>;fallback=<p>{t(captions.myths)}</p>;
 }
 return <figure id={`fvg-figure-${kind}`} className={`fvg-blueprint fb-${kind}`} data-fvg-figure={kind}><div className="fb-plate-label" aria-hidden="true"><span>FVG / <bdi dir="ltr">{String(figureNumbers[kind]).padStart(2,'0')}</bdi></span><span>LEARNSMC</span></div>{visual}{!staticOnly&&controls}<figcaption><strong><bdi dir="ltr">{String(figureNumbers[kind]).padStart(2,'0')}</bdi> · {t(captions[kind])}</strong><div className="fb-fallback">{fallback}</div><small>{t('Illustrative, invented prices; not a historical trade.')}</small></figcaption></figure>;
}
