import { TakeawaysMeta } from './ChapterTakeaways';
import {LessonFaq} from './LessonFaq';
import {LessonExtract} from './LessonExtract';
import {fvgDocument as lesson,fvgDocumentPath} from '../data/chapters/fvgDocument';
import {useTranslation} from '../i18n/TranslationProvider';
import {contextualFragments} from '../utils/contextualLinks';
import {FvgBlueprint,type FvgBlueprintKind} from './FvgBlueprint';

const figures:Record<number,FvgBlueprintKind>={1:'shelf',2:'builder',5:'ce',6:'cycle',8:'comparison',9:'inversion',11:'quality',12:'timeframes',13:'plan',14:'sizing',15:'confluence'};
type Block={type:string;text?:string;items?:string[];ordered?:boolean;rows?:(string|null)[][]};
export function FvgDocumentContent({staticOnly=false}:{staticOnly?:boolean}){
 const {t,href}=useTranslation(),linked=new Set<string>(),marked=new Set<string>();
 const marks=['a zone, not a single line','not a guarantee of anything','not a valuation','not a universal law','not a complete trading system','زون ہے، ایک لکیر نہیں','کسی بات کی ضمانت نہیں','قدر کا تخمینہ نہیں'];
 const highlight=(s:string)=>{const found=marks.find(m=>!marked.has(m)&&s.toLowerCase().includes(m.toLowerCase()));if(!found)return s;marked.add(found);const at=s.toLowerCase().indexOf(found.toLowerCase());return <>{s.slice(0,at)}<mark className={`fvg-mark fvg-mark-${marked.size%3} hl-key`}>{s.slice(at,at+found.length)}</mark>{s.slice(at+found.length)}</>;};
 const inline=(s:string)=>contextualFragments(t(s),fvgDocumentPath,1,linked).map((f,i)=>{if(f.href)linked.add(f.href);return f.href?<a className="fvg-context-link" key={i} href={href(f.href)}>{f.text}</a>:<span key={i}>{highlight(f.text)}</span>;});
 const table=(rows:(string|null)[][],key:number)=>{const first=rows[0];return <div className="fvg-table-scroll" key={key} tabIndex={0} role="region" aria-label={first.filter(Boolean).map(s=>t(s!)).join(' / ')}><table><thead><tr>{first.map((s,i)=><th key={i} scope="col">{t(s||'')}</th>)}</tr></thead><tbody>{rows.slice(1).map((row,i,body)=><tr key={i}>{row.map((cell,j)=>{if(!cell&&j===0)return null;let span=1;if(j===0)while(body[i+span]&&!body[i+span][0])span++;return j===0?<th key={j} scope="row" rowSpan={span}>{t(cell||'')}</th>:<td key={j}>{inline(cell||'')}</td>;})}</tr>)}</tbody></table></div>;};
 const block=(b:Block,i:number)=>b.type==='h3'?<h3 key={i}>{t(b.text!)}</h3>:b.type==='table'?table(b.rows!,i):b.type==='code'?<pre key={i} className="fvg-code" dir="ltr"><code>{b.text}</code></pre>:b.type==='list'?(b.ordered?<ol key={i}>{b.items!.map((s,j)=><li key={j}>{inline(s)}</li>)}</ol>:<ul key={i}>{b.items!.map((s,j)=><li key={j}>{inline(s)}</li>)}</ul>):<p data-lesson-content="" key={i}>{inline(b.text!)}</p>;
 return <div className="fvg-document"><section id="key-takeaways" className="fvg-takeaways"><h2>{t('Key Takeaways')}</h2><ul>{lesson.takeaways.map(s=><li key={s}>{inline(s)}</li>)}</ul><TakeawaysMeta chapterId={13} /></section>{lesson.sections.map((section,i)=><section id={`rr-section-${i}`} key={section.number} className="rr-text-section fvg-document-section"><h2>{t(section.title)}</h2>{section.number===5?<><LessonExtract name="CE" kind="formula">{section.blocks.slice(0,2).map((b,j)=><p data-lesson-content="" itemProp="description" key={j}>{j===1?<code>{t(b.text!)}</code>:inline(b.text!)}</p>)}</LessonExtract>{section.blocks.slice(2).map((b,j)=>block(b,j+2))}</>:section.blocks.map((b,j)=>block(b,j))}{figures[section.number]&&<FvgBlueprint kind={figures[section.number]} staticOnly={staticOnly}/>}{section.number===24&&<div className="fvg-faq" id="delivery-faq">{lesson.faqs.map((q,j)=><LessonFaq key={j} id={`fvg-q-${j}`} group="fvg-faq" question={t(q.question)} className="fvg-faq-card"><p>{inline(q.answer)}</p></LessonFaq>)}</div>}</section>)}</div>;
}
