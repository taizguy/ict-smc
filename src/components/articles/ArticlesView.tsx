import { useTranslation } from '../../i18n/TranslationProvider';
import { matchesSearch as matchesLocalizedSearch } from '../../i18n/search';
import React, { Suspense, useEffect, useState } from 'react';
import type { Article } from '../../data/articles';
import { articleIndex } from '../../data/articleIndex.generated';
import { getLoadedArticle, loadArticleBySlug } from '../../data/articleLoader';
import { getRegisteredArticleWidgets, LazyArticleContent } from './articleWidgetsRegistry';
import { ArticleHeadline } from './ArticleHeadline';

export function ArticlesView({ slug, staticMode = false, initialArticle }: { slug?: string; staticMode?: boolean; initialArticle?: Article }) {
  const { t, href } = useTranslation();
  const [topic, setTopic] = useState(slug === 'history' ? 'History' : 'All');
  const [query, setQuery] = useState('');
  const [loadedArticle, setLoadedArticle] = useState<Article | undefined>(() => initialArticle ?? getLoadedArticle(slug));
  useEffect(() => {
    if (initialArticle) { setLoadedArticle(initialArticle); return; }
    if (!slug || slug === 'history') { setLoadedArticle(undefined); return; }
    const sync = getLoadedArticle(slug);
    if (sync) { setLoadedArticle(sync); return; }
    let active = true;
    void loadArticleBySlug(slug).then(a => { if (active) setLoadedArticle(a); });
    return () => { active = false; };
  }, [slug, initialArticle]);
  const article = initialArticle ?? loadedArticle ?? getLoadedArticle(slug);
  const articleMeta = slug ? articleIndex.find(a => a.slug === slug) : undefined;
  const related = articleIndex.filter(a => a.slug !== slug && (!articleMeta?.historyOrder || a.historyOrder)).sort((a,b) => articleMeta?.historyOrder ? Math.abs((a.historyOrder || 0)-articleMeta.historyOrder)-Math.abs((b.historyOrder || 0)-articleMeta.historyOrder) : 0).slice(0,6);
  if (slug && slug!=='history' && !articleMeta) return <section><h1>Article not found</h1><a href={href('/articles/')}>Browse all articles</a></section>;
  if (article || articleMeta) {
    const meta = article ?? articleMeta!;
    const syncWidgets = getRegisteredArticleWidgets();
    return <div className="article-layout"><article className="fieldnotes article-detail">
      <header className="article-title-block"><nav aria-label="Article breadcrumb"><a href={href('/articles/')}>{t('← All articles')}</a><span>{meta.historyOrder?<a href="/articles/history/">History · {meta.historyOrder}/20</a>:meta.topic}</span></nav><p className="notes-eyebrow">{meta.historyOrder?'LearnSMC / History of money and trading':'LearnSMC / Field notes'}</p><h1><ArticleHeadline article={meta}/></h1><p className="article-deck">{meta.description}</p></header>
      {article ? (syncWidgets ? <syncWidgets.ArticleContent article={article} staticMode={staticMode} /> : <Suspense fallback={null}><LazyArticleContent article={article} staticMode={staticMode} /></Suspense>) : null}
    </article><aside className="article-sidebar" aria-labelledby="more-articles-heading"><div className="article-sidebar-inner"><p className="notes-eyebrow">Keep exploring</p><h2 id="more-articles-heading">Other articles</h2><nav aria-label="Other articles">{related.map(a => <a translate={a.historyOrder?'no':undefined} lang={a.historyOrder?'en':undefined} className="sidebar-article" key={a.slug} href={`/articles/${a.slug}/`}><img src={`/images/articles/${a.imageKey}.svg`} alt={a.coverAlt} width="720" height="400" loading="lazy" /><span className="notes-label">{a.topic} · {a.readingMinutes} min</span><strong>{a.title}</strong></a>)}</nav><a className="notes-read" href={href('/articles/')}>Browse all articles →</a></div></aside></div>;
  }
  const featured = articleIndex[0];
  const showFeatured = slug !== 'history' && topic === 'All' && !query.trim();
  const visible = articleIndex.filter(a => (slug==='history' ? a.topic==='History' : (topic === 'All' || a.topic === topic)) && (!showFeatured || a.slug !== featured.slug) && matchesLocalizedSearch(query, [a.title, a.description, a.topic], t));
  return <div className="fieldnotes articles-index">
    {slug!=='history'&&<header className="notes-masthead"><p className="notes-eyebrow">LearnSMC / An illustrated trading journal</p><h1>Markets are complicated.<br/><em>Let’s draw them out.</em></h1><p>Thoughtful articles about trading, the decisions behind it, and the data we sometimes trust a little too much.</p><div className="notes-edition"><span>Issue 02 · From patterns to practice</span><a href="/articles/feed.xml">RSS feed ↗</a></div></header>}
    {showFeatured&&<section className="notes-feature" aria-label="Featured article"><a className="notes-feature-art" href={`/articles/${featured.slug}/`} aria-label={`Read ${featured.title}`}><img src={`/images/articles/${featured.imageKey}.svg`} alt={featured.coverAlt} width="720" height="400" fetchPriority="high" /></a><div><span className="notes-label">Start here / {featured.topic}</span><h2><a href={`/articles/${featured.slug}/`}><ArticleHeadline article={featured}/></a></h2><p>{featured.description}</p><p className="notes-meta">Umer · {featured.readingMinutes} min</p><a className="notes-read" href={`/articles/${featured.slug}/`}>Follow the thought <span aria-hidden="true">→</span></a></div></section>}
    <section className="history-series-intro" translate="no" lang="en"><p className="notes-label">History · A connected 20-part series</p>{slug==='history'?<h1>The history of money and trading</h1>:<h2>How did we get from a gift to an order book?</h2>}<p>From early sharing and obligations to coins, credit and electronic markets. Follow twenty connected chapters, with parallel histories and returns to earlier periods clearly signposted.</p><a className="notes-read" href={slug==='history'?'/articles/before-money-gifts-sharing-and-trust/':'/articles/history/'}>{slug==='history'?'Start with Part 1':'Explore the History series'} →</a></section>
    <section className="notes-library" aria-labelledby="browse-articles"><div className="notes-library-heading"><h2 id="browse-articles">{slug==='history'?'Twenty chapters, one connected story.':'A few things worth thinking about.'}</h2><p>Original essays. Small drawings. Room for doubt.</p></div><div className="notes-filters">{slug!=='history'&&<div role="group" aria-label="Filter articles by topic">{['All', ...new Set(articleIndex.map(a => a.topic))].map(t => <button type="button" key={t} aria-pressed={topic === t} onClick={() => setTopic(t)}>{t}</button>)}</div>}<label>Find an article<input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Try risk, liquidity, Bitcoin…" /></label></div><p className="notes-result-count" role="status"><bdi>{visible.length}</bdi> <span>{visible.length === 1 ? 'article' : 'articles'}</span></p><div className="notes-grid">{visible.map(a => <article translate={a.historyOrder?'no':undefined} lang={a.historyOrder?'en':undefined} className="notes-card" key={a.slug}><a className="notes-card-link" href={`/articles/${a.slug}/`}><img src={`/images/articles/${a.imageKey}.svg`} alt={a.coverAlt} width="720" height="400" loading="lazy" /><div className="notes-card-text"><p className="notes-label">{a.topic} <span> / {String(a.historyOrder || articleIndex.indexOf(a) + 1).padStart(2, '0')}</span></p><h3><ArticleHeadline article={a}/></h3><p>{a.description}</p><p className="notes-meta">{a.readingMinutes} min read · {a.historyOrder?'Sourced history · English':'Illustrated essay'}</p></div></a></article>)}</div>{!visible.length && <div className="notes-empty"><h3>No articles match that thought yet.</h3><button type="button" onClick={() => { setQuery(''); setTopic('All'); }}>Show all articles</button></div>}</section>
    <aside className="notes-editor-note" aria-labelledby="notes-editor-note-heading"><h2 id="notes-editor-note-heading">A note from the desk.</h2><p>This is a place to slow an idea down until it becomes understandable. The stories use clearly labeled fictional examples; the drawings are original. Sources and uncertainty travel with the explanation.</p><p>Written by <a href="/about/#author">Umer</a>. Have a question worth drawing? <a href="/contact/">Send it in.</a></p><p className="notes-meta">Educational writing, not investment advice. <a href="/disclaimer/">Risk disclosure</a> · <a href="/about/#editorial-policy">Editorial policy</a></p></aside>
  </div>;
}
