import { TakeawaysMeta } from './ChapterTakeaways';
import type{ReactNode}from'react';
import{useTranslation}from'../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import { SwingVisual, type SwingVisualKind } from './SwingVisual';
import{swingDocument as lesson,swingPlain,swingSources,type SwingBlock}from'../data/chapters/swingDocument';
import {isEpisodeOrVideoSource}from'../data/curriculumSources';
import {applyDefaultHighlights} from '../utils/lessonRichText';
const visuals:Record<number,SwingVisualKind[]>={1:['atom'],2:['validator'],3:['auction'],4:['wick'],6:['hierarchy'],7:['protected'],8:['states'],11:['fractal'],13:['session']};
const sources:Record<number,number[]>={2:[2],3:[4],4:[4],10:[0,1],11:[2],13:[0,1,3],15:[2]};
const terms:Array<[string[],string]>=[
 [['Swing Highs','Swing Lows','Swing High','Swing Low','سوئنگ ہائی','سوئنگ لو'],'/tools/glossary/structure/market-structure-bos-mss-choch/'],
 [['Break of Structure','BOS','بریک آف اسٹرکچر'],'/learn/break-of-structure-bos-trend-continuation/'],
 [['Change of Character','CHoCH','چینج آف کریکٹر'],'/learn/change-of-character-choch-the-first-warning/'],
 [['liquidity sweep','لیکویڈیٹی سویپ'],'/learn/liquidity-engineering-and-liquidity-runs/'],
 [['Fair Value Gap','FVG','فیئر ویلیو گیپ'],'/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
 [['Buy-Side Liquidity','BSL','بائی سائیڈ لیکویڈیٹی'],'/tools/glossary/liquidity/buy-side-liquidity/'],
 [['Sell-Side Liquidity','SSL','سیل سائیڈ لیکویڈیٹی'],'/tools/glossary/liquidity/sell-side-liquidity/'],
 [['order book','آرڈر بک'],'/learn/the-order-book-in-depth/'],
 [['Dealing Range','Premium vs. Discount','ڈیلنگ رینج','پریمیم بمقابلہ ڈسکاؤنٹ'],'/tools/glossary/structure/market-structure-bos-mss-choch/'],
 [['LearnSMC Chart Lab','LearnSMC چارٹ لیب'],'/tools/chartlab/'],
 [['Candlestick Basics for SMC: OHLC, Wicks, Timeframes','SMC کے لیے کینڈل اسٹک کی بنیادیں: OHLC، وِکس، ٹائم فریم'],'/learn/candlestick-basics-for-smc/'],
 [['Internal vs. External Structure','اندرونی بمقابلہ بیرونی اسٹرکچر'],'/learn/internal-vs-external-structure/'],
 [['BOS vs. CHOCH vs. MSS: A Side-by-Side Guide','BOS، CHOCH اور MSS: تقابلی رہنما'],'/learn/bos-vs-choch-vs-mss/'],
];
export function SwingDocumentContent({staticOnly=false}:{staticOnly?:boolean}){
 const{t,href}=useTranslation(),linked=new Set<string>(),marked=new Set<string>();
 const linkText=(text:string)=>{const hits=terms.flatMap(([names,url])=>linked.has(url)?[]:names.flatMap(name=>{const i=text.toLowerCase().indexOf(name.toLowerCase());return i<0?[]:[{i,name,url}]})).sort((a,b)=>a.i-b.i||b.name.length-a.name.length);const hit=hits[0];if(hit){linked.add(hit.url);return <>{text.slice(0,hit.i)}<a className="fvg-context-link" href={href(hit.url)}>{text.slice(hit.i,hit.i+hit.name.length)}</a>{text.slice(hit.i+hit.name.length)}</>};const m=['C3 closes','strictly','not visible','different definitions','تصدیق','قیاس'][marked.size%6];if(text.includes(m)&&!marked.has(m)){marked.add(m);const i=text.indexOf(m);return <>{text.slice(0,i)}<mark className={`fvg-mark fvg-mark-${marked.size%3} hl-key`}>{m}</mark>{text.slice(i+m.length)}</>};return applyDefaultHighlights(text,marked);};
 const decorate=(value:string,links:boolean):ReactNode[]=>value.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|\$[^$]+\$)/g).filter(Boolean).map((v,i)=>v.startsWith('**')?<strong key={i}>{decorate(v.slice(2,-2),links)}</strong>:v.startsWith('`')?<code key={i}><bdi>{v.slice(1,-1)}</bdi></code>:v.startsWith('*')?<em key={i}>{decorate(v.slice(1,-1),links)}</em>:v.startsWith('$')?<bdi key={i}>{v.slice(1,-1)}</bdi>:<span key={i}>{links?linkText(v):v}</span>);
 const inline=(source:string,links=true)=><span translate="no">{decorate(t(source),links)}</span>;
 const block=(b:SwingBlock,i:number)=>b.type==='h3'?<h3 key={i}>{t(swingPlain(b.text!))}</h3>:b.type==='code'?<pre tabIndex={0} aria-label={t('Closed-bar swing detection code')} key={i} dir="ltr"><code>{b.text}</code></pre>:b.type==='table'?<div className="fvg-table-scroll" tabIndex={0} role="region" aria-label={b.rows![0].map(s=>t(swingPlain(s))).join(' / ')} key={i}><table><thead><tr>{b.rows![0].map((v,j)=><th key={j} scope="col">{inline(v,false)}</th>)}</tr></thead><tbody>{b.rows!.slice(1).map((row,j)=><tr key={j}>{row.map((v,k)=>k===0?<th key={k} scope="row">{inline(v,false)}</th>:<td key={k}>{inline(v)}</td>)}</tr>)}</tbody></table></div>:b.type==='list'?b.ordered?<ol start={b.start} key={i}>{b.items!.map((v,j)=><li key={j}>{inline(v)}</li>)}</ol>:<ul key={i}>{b.items!.map((v,j)=><li key={j}>{inline(v)}</li>)}</ul>:<p data-lesson-content="" key={i}>{inline(b.text!)}</p>;
 return <div className="fvg-document swing-document"><section id="key-takeaways" className="fvg-takeaways"><h2>{t('Key Takeaways')}</h2><ul>{lesson.takeaways.map(v=><li key={v}>{inline(v)}</li>)}</ul><TakeawaysMeta chapterId={7} /></section><nav className="liquidity-toc" aria-label={t('Table of Contents')}><details><summary>{t('Table of Contents')}</summary><ol>{lesson.sections.map((s,i)=><li key={s.number}><a className="rr-inline-link" href={`#rr-section-${i}`}>{t(s.title)}</a></li>)}</ol></details></nav>{lesson.sections.map((s,i)=>{const secSrc=(sources[s.number]||[]).filter(n=>!isEpisodeOrVideoSource(swingSources[n]));return <section key={s.number} id={`rr-section-${i}`} className="rr-text-section fvg-document-section"><h2>{t(s.title)}</h2>{s.blocks.map((b,j)=>s.number===21&&b.type==='paragraph'?<aside className="ymyl-disclaimer sw-risk" aria-label={t('Financial education and risk notice')} key={j}>{block(b,j)}<a className="rr-inline-link" href={href('/disclaimer/')}>{t('Read the full risk disclosure')}</a></aside>:s.number===2&&b.type==='table'?<LessonExtract key={j} name="Strict three-candle swing inequalities" kind="formula"><div itemProp="description">{block(b,j)}</div></LessonExtract>:s.number===2&&b.type==='paragraph'&&j===0?<LessonExtract key={j} name="Strict three-candle swing convention"><p itemProp="description">{inline(b.text!)}</p></LessonExtract>:block(b,j))}{visuals[s.number]?.map(kind=><SwingVisual key={kind} kind={kind} staticOnly={staticOnly}/>)}{secSrc.length>0&&<aside className="sw-section-sources" aria-label={t('Official specifications and reference documentation')}><strong>{t('Official specifications and reference documentation')}</strong><ul>{secSrc.map(n=><li key={n}><a className="rr-inline-link rr-link-ext" href={swingSources[n].url}>{t(swingSources[n].title)}</a></li>)}</ul></aside>}{s.number===20&&<div className="fvg-faq" id="swing-faq">{lesson.faqs.map((q,j)=><LessonFaq key={j} id={`swing-faq-${j}`} group="swing-faq" question={t(q.question)} className="fvg-faq-card"><p>{inline(q.answer)}</p></LessonFaq>)}</div>}</section>;})}</div>;
}
