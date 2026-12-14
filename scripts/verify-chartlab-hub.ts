import fs from 'node:fs';import assert from 'node:assert/strict';import {parse} from 'parse5';
import {chartLabHubMeta,hubFaqs,CHARTLAB_HUB_PATH} from '../src/data/chartLabHub';
import {CHART_LAB_DRILL_CATALOG} from '../src/data/chartLabDrillsCatalog';
const attr=(n:any,k:string)=>n?.attrs?.find((a:any)=>a.name===k)?.value,text=(n:any):string=>n?.value||(n?.childNodes||[]).map(text).join('');const results=[];
for(const [n,locale] of ['en','ur'].entries()){
 const route=(n?'/ur':'')+CHARTLAB_HUB_PATH,html=fs.readFileSync('dist'+route+'index.html','utf8'),nodes:any[]=[];const walk=(v:any)=>{nodes.push(v);for(const c of v.childNodes||[])walk(c);};walk(parse(html));const head=nodes.find(v=>v.tagName==='head'),meta=(k:string)=>head.childNodes.find((v:any)=>v.tagName==='meta'&&(attr(v,'name')===k||attr(v,'property')===k))?.attrs.find((a:any)=>a.name==='content')?.value;
 assert.equal(text(head.childNodes.find((v:any)=>v.tagName==='title')),chartLabHubMeta.title[n]);for(const k of ['description','og:description','twitter:description'])assert.equal(meta(k),chartLabHubMeta.description[n]);
 assert.equal(nodes.filter(v=>v.tagName==='h1').length,1);assert.equal(text(nodes.find(v=>v.tagName==='h1')),chartLabHubMeta.h1[n]);assert.ok(!/noindex/.test(meta('robots')||''));
 assert.equal(attr(head.childNodes.find((v:any)=>v.tagName==='link'&&attr(v,'rel')==='canonical'),'href'),'https://learnsmc.xyz'+route);
 for(const lang of ['en','ur','x-default'])assert.equal(attr(head.childNodes.find((v:any)=>v.tagName==='link'&&attr(v,'hreflang')===lang),'href'),'https://learnsmc.xyz'+(lang==='ur'?'/ur':'')+CHARTLAB_HUB_PATH);
 assert.ok(!nodes.some(v=>attr(v,'class')?.split(' ').includes('guided-desk')),'Hub must not show the generic exercise');
 for(const f of hubFaqs)assert.ok(text(nodes.find(v=>v.tagName==='body')).includes(f.a[n]));
 const schemas=nodes.filter(v=>v.tagName==='script'&&attr(v,'type')==='application/ld+json');assert.equal(schemas.length,1);const graph=JSON.parse(text(schemas[0]))['@graph'];assert.deepEqual(graph.map((v:any)=>v['@type']).sort(),['BreadcrumbList','FAQPage','WebApplication']);
 const app=graph.find((v:any)=>v['@type']==='WebApplication');assert.equal(app.author.name,'Umer');assert.equal(app.isAccessibleForFree,true);
 assert.equal(meta('og:image'),`https://learnsmc.xyz/images/social/chartlab-hub-${locale}.png`);assert.equal(meta('twitter:image'),meta('og:image'));assert.equal(meta('twitter:image:alt'),chartLabHubMeta.h1[n]);const png=fs.readFileSync('dist'+new URL(meta('og:image')).pathname);assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),630);
 const ids=new Set(nodes.map(v=>attr(v,'id')).filter(Boolean));for(const a of nodes.filter(v=>v.tagName==='a')){const href=attr(a,'href');if(href?.startsWith('#'))assert.ok(ids.has(href.slice(1)),'Dead hub fragment '+href);if(href?.startsWith('/')&&!href.startsWith('//')){const p=href.split(/[?#]/)[0];assert.ok(fs.existsSync('dist'+p+(p.endsWith('/')?'index.html':'')),'Broken hub link '+href);}}
 assert.equal(CHART_LAB_DRILL_CATALOG.length,24,'Catalog must include all 24 drills');
 for(const d of CHART_LAB_DRILL_CATALOG){assert.ok(html.includes(d.slug),route+' missing drill '+d.slug);assert.ok(html.includes((n?'/ur':'')+'/learn/'+d.chapterSlug+'/'),route+' missing chapter link '+d.chapterSlug);}
 results.push({route,drills:CHART_LAB_DRILL_CATALOG.length,faq:hubFaqs.length,schemas:graph.map((v:any)=>v['@type']),descriptionLength:chartLabHubMeta.description[n].length});
}
assert.equal((fs.readFileSync('dist/sitemap.xml','utf8').match(/<loc>/g)||[]).length,JSON.parse(fs.readFileSync('dist/seo-manifest.json','utf8')).filter((r:any)=>r.indexable).length);fs.writeFileSync('outputs/chartlab-five/hub-static-checks.json',JSON.stringify(results,null,2));console.log('Chart Lab hub EN/UR: LabHero, 24 drills, Curriculum-matched FAQPage/WebApplication/BreadcrumbList schema, fragments and manifest-matched sitemap URLs verified.');
