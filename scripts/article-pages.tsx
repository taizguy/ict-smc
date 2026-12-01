import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { articles, articleImageKey, articlePath, articleWordCount, readingMinutes } from '../src/data/articles';
import { ArticlesView } from '../src/components/articles/ArticlesView';
import { StudySketch, StudySketchSvg } from '../src/components/articles/StudySketch';
import { SketchStory, SketchSvg } from '../src/components/articles/ArticleSketch';
import { ArticleContent } from '../src/components/articles/ArticleContent';
import { HistoryFigure } from '../src/components/articles/HistoryFigure';
import { ArticleMoment } from '../src/components/articles/ArticleMoments';
import { registerArticleWidgets } from '../src/components/articles/articleWidgetsRegistry';
import { registerArticleSync } from '../src/data/articleLoader';
import { lessonAuthor, publisher } from '../src/utils/publisher';
import type { RouteMeta } from './prerender';

registerArticleWidgets({ ArticleContent, HistoryFigure, ArticleMoment, StudySketch, SketchStory });

export function articlePages(projectRoot: string, distDir: string): RouteMeta[] {
  const base = 'https://learnsmc.xyz';
  const imageDir = path.join(distDir, 'images/articles');
  fs.mkdirSync(imageDir, { recursive: true });
  // SVG images cannot inherit the document font. Embed the small local face so
  // cards and related-article thumbnails use the same lettering on every device.
  const drawingFont = fs.readFileSync(path.join(projectRoot, 'public/fonts/patrick-hand-latin.woff2')).toString('base64');
  const fontStyle = `<style>@font-face{font-family:'Patrick Hand';src:url(data:font/woff2;base64,${drawingFont}) format('woff2')}:root{--font-hand:'Patrick Hand',sans-serif}</style>`;
  for (const a of articles) {
    if(a.historyOrder) continue;
    const svg = renderToStaticMarkup(a.visualSeries ? <StudySketchSvg series={a.visualSeries} /> : <SketchSvg kind={a.sketch} cover />);
    fs.writeFileSync(path.join(imageDir, `${articleImageKey(a)}.svg`), svg.replace(/(<svg[^>]*>)/, `$1${fontStyle}`));
  }
  const routes: RouteMeta[] = [{
    url: `${base}/articles/`, canonical: `${base}/articles/`, outputPath: 'articles/index.html',
    title: 'Illustrated Trading Articles: Psychology, Risk & Markets | LearnSMC',
    description: 'Original illustrated essays about trading psychology, risk, ICT study methods, PD arrays, session timing and market data. Read thoughtful explanations by Muhammad Umer Ijaz.',
    heading: 'Markets are complicated. Let’s draw them out.', subheading: 'Original illustrated trading essays', badge: 'Articles',
    bodyHtml: renderToStaticMarkup(<ArticlesView staticMode />),
    schemaJson: { '@type': 'CollectionPage', name: 'LearnSMC Articles', url: `${base}/articles/`, publisher, mainEntity: { '@type': 'ItemList', itemListElement: articles.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: base + articlePath(a), name: a.title })) } }
  }, {
    url:`${base}/articles/history/`,canonical:`${base}/articles/history/`,outputPath:'articles/history/index.html',title:'History of Money & Trading: 20-Part Series | LearnSMC',description:'Read the history of money and trading: early exchange, coins, credit, paper money and electronic markets in an original illustrated 20-part series.',heading:'The history of money and trading',subheading:'A connected illustrated history',badge:'History',bodyHtml:renderToStaticMarkup(<ArticlesView slug="history" staticMode/>),schemaJson:{'@type':'CollectionPage',name:'History of money and trading',url:`${base}/articles/history/`,publisher,mainEntity:{'@type':'ItemList',itemListElement:articles.filter(a=>a.historyOrder).map(a=>({'@type':'ListItem',position:a.historyOrder,url:base+articlePath(a),name:a.title}))}}
  }, ...articles.map(a => {
    registerArticleSync(a);
    return ({
    url: base + articlePath(a), canonical: base + articlePath(a), outputPath: `articles/${a.slug}/index.html`,
    title: a.seoTitle, description: a.description, heading: a.title, subheading: a.description, badge: a.topic,
    bodyHtml: renderToStaticMarkup(<ArticlesView slug={a.slug} staticMode initialArticle={a} />),
    schemaJson: { '@type': 'BlogPosting', '@id': base + articlePath(a) + '#article', headline: a.title, description: a.description,
      url: base + articlePath(a), mainEntityOfPage: base + articlePath(a), author: lessonAuthor, publisher,
      datePublished: `${a.date}T12:00:00+05:00`, dateModified: `${a.updated || a.date}T12:00:00+05:00`,
      image: [`${base}/images/articles/${articleImageKey(a)}-social.png`], inLanguage: 'en', isAccessibleForFree: true,
      articleSection: a.topic, wordCount: articleWordCount(a), timeRequired: `PT${readingMinutes(a)}M`,
      citation: a.sources.map(s => s.url), isPartOf: { '@type': 'Blog', name: 'LearnSMC Articles', url: `${base}/articles/` }
    }
  }); })];
  const xml = (s: string) => s.replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]!));
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>LearnSMC Articles</title><link>${base}/articles/</link><description>Original illustrated essays on trading, risk and market data.</description><language>en</language><atom:link href="${base}/articles/feed.xml" rel="self" type="application/rss+xml"/>${articles.map(a => `<item><title>${xml(a.title)}</title><link>${base + articlePath(a)}</link><guid isPermaLink="true">${base + articlePath(a)}</guid><description>${xml(a.description)}</description><category>${xml(a.topic)}</category><pubDate>${new Date(`${a.date}T12:00:00+05:00`).toUTCString()}</pubDate></item>`).join('')}</channel></rss>`;
  fs.mkdirSync(path.join(distDir, 'articles'), { recursive: true });
  fs.writeFileSync(path.join(distDir, 'articles/feed.xml'), feed);
  return routes;
}
