import fs from 'node:fs';
import assert from 'node:assert/strict';
import {parse} from 'parse5';
import {activeCurriculumChapters} from '../src/data/chaptersData';
const manifest=JSON.parse(fs.readFileSync('dist/seo-manifest.json','utf8'));
const nodes=(n:any):any[]=>[n,...(n.childNodes||[]).flatMap(nodes)];
const attr=(n:any,key:string)=>n.attrs?.find((a:any)=>a.name===key)?.value;
const text=(n:any):string=>n.nodeName==='#text'?n.value:(n.childNodes||[]).map(text).join('');
const norm=(s:string)=>s.replace(/\s+/g,' ').trim();
assert.equal(activeCurriculumChapters.length,97);
const evidence=[];
for(const chapter of activeCurriculumChapters)for(const language of ['en','ur']){
 const route=(language==='ur'?'/ur':'')+'/learn/'+chapter.slug+'/';
 const record=manifest.find((r:any)=>r.path===route);assert.ok(record,route+' emitted');
 const all=nodes(parse(fs.readFileSync('dist/'+record.outputPath,'utf8')));
 const oldPanels=all.filter(n=>(attr(n,'class')||'').split(' ').some((c:string)=>['rr-visual-section','rr-terms','rr-summary','rr-section-actions'].includes(c)));
 assert.equal(oldPanels.length,0,route+' removed standalone panels and obsolete actions');
 const nav=all.find(n=>attr(n,'id')==='rr-scenes');
 if(chapter.status==='in-progress'){assert.ok(!nav,route+' no empty placeholder tabs');evidence.push({route,status:chapter.status,tabs:0});continue;}
 assert.ok(nav,route+' section nav');const buttons=nodes(nav).filter(n=>n.tagName==='button');assert.equal(buttons.length,2,route+' exactly two section buttons');
 const labels=buttons.map(n=>norm(text(n)));assert.match(labels[0],/^1[.۔]/);assert.match(labels[1],/^2[.۔]/);
 assert.ok(!labels.some(label=>/Interactive Diagram|Key Terms|Summary Briefing/.test(label)));
 assert.ok(all.some(n=>attr(n,'class')==='rr-text-content'),route+' complete static textbook');
 assert.ok(all.some(n=>attr(n,'class')==='rr-quiz'),route+' static practice quiz');
 assert.ok(all.some(n=>attr(n,'data-chapter-quiz')===String(chapter.id)),route+' correct quiz');
 const expectedFigures:Record<number,[string,number]>={1:['data-price-figure',10],2:['data-om-figure',9],4:['data-liquidity-figure',16],5:['data-dc-figure',8],7:['data-swing-figure',9],9:['data-break-figure',13],10:['data-break-figure',13],14:['data-ifvg-figure',8],15:['data-ob-figure',18],16:['data-bb-figure',19],20:['data-wp-figure',8],21:['data-dp-figure',8],23:['data-gt-figure',8],24:['data-or-figure',8],25:['data-fpfvg-figure',8],27:['data-wp12-figure',8],33:['data-market-maker-figure',8],36:['data-model-2022-figure',8],37:['data-mc-figure',8],38:['data-sa-figure',8],46:['data-mat-figure',8],47:['data-bsp-figure',8],64:['data-tj-figure',8],70:['data-bt-figure',8],1086:['data-tp-figure',8],1087:['data-pd-figure',8],1088:['data-tpl-figure',8],1089:['data-wpr-figure',8],1094:['data-nq-figure',8],1095:['data-fx-figure',8],1096:['data-btc-figure',8],45:['data-bread-butter-figure',19],48:['data-pmr-figure',8],50:['data-og-figure',8],53:['data-venom-figure',19],55:['data-sr-figure',9],56:['data-rdrb-figure',9],57:['data-sick-sister-figure',19],59:['data-pd-array-figure',9],67:['data-tpg-figure',8],1006:['data-cb-figure',8],1007:['data-fd-figure',8],1008:['data-cs-figure',8],1010:['data-structure-figure',11],13:['data-fvg-figure',11],1021:['data-idm-figure',8],1025:['data-ir-figure',8],1027:['data-vi-figure',8],1031:['data-mitigation-figure',9],1034:['data-ote-figure',9],1036:['data-pac-figure',8],19:['data-sess-figure',8],1038:['data-kz-figure',8],1039:['data-al-figure',8],61:['data-ny-figure',8],22:['data-tda-figure',8],1049:['data-qt-figure',8],1050:['data-imw-figure',8],40:['data-iy-figure',8],54:['data-crt-figure',8],1063:['data-ema-figure',8],1065:['data-jsw-figure',8],1066:['data-uni-figure',8],1080:['data-rm-figure',8],1081:['data-rre-figure',8],1082:['data-spi-figure',8],1083:['data-tm-figure',8],1052:['data-db-figure',8],39:['data-tfs-figure',8],41:['data-ipda-figure',8],66:['data-coc-figure',8],26:['data-smt-figure',8],1057:['data-sdp-figure',8],49:['data-ma-figure',8],1059:['data-mn-figure',8],42:['data-cot-figure',8],1024:['data-hlm-figure',7],1023:['data-dol-figure',6],60:['data-ts-figure',11],18:['data-lr-figure',11],1017:['data-bsl-figure',11],1018:['data-eq-figure',11],1019:['data-sh-figure',11],1011:['data-tr-figure',9],11:['data-mss-figure',9],1015:['data-bcm-figure',9],1016:['data-dr-figure',9],68:['data-err-figure',8],69:['data-obs-figure',8],28:['data-isc-figure',8],29:['data-wre-figure',8],30:['data-spc-figure',8],34:['data-pos-figure',8],62:['data-nvn-figure',8],63:['data-wop-figure',8]};
 if(expectedFigures[chapter.id]){const [attribute,count]=expectedFigures[chapter.id];assert.equal(all.filter(n=>attr(n,attribute)!==undefined).length,count,route+' textbook illustrations preserved exactly once');}
 evidence.push({route,status:chapter.status,tabs:labels});
}
assert.equal(evidence.length,194);
fs.mkdirSync('outputs/chapter-two-tabs',{recursive:true});fs.writeFileSync('outputs/chapter-two-tabs/static-verification.json',JSON.stringify(evidence,null,2));
console.log(`Chapter sections passed: all ${2*activeCurriculumChapters.length} EN/UR lesson documents; ${2*activeCurriculumChapters.filter(c=>c.status==='published').length} published pages have only textbook + practice/quiz; ${2*activeCurriculumChapters.filter(c=>c.status==='in-progress').length} placeholders remain notice-only; removed panels/actions absent; inline illustrations retained.`);
