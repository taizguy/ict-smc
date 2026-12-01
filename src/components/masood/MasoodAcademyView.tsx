import { withoutLocale } from '../../i18n/locale';
import { useTranslation } from '../../i18n/TranslationProvider';
import React, { useState, useMemo, useEffect, useRef, lazy, Suspense } from 'react';
import {
  playlistCatalog as masoodPlaylistsData,
  masoodLectureCount,
  masoodPlaylistCount,
  syndicateLectureCount,
} from '../../data/routeCatalog.generated';
import { MasoodPlaylistId } from '../../types';
import type { AnimationKind } from './MasoodAnimatedExplainer';
const MasoodAnimatedExplainer = lazy(() => import('./MasoodAnimatedExplainer').then(m => ({ default: m.MasoodAnimatedExplainer })));
const MasoodLecturesPanel = lazy(() => import('./MasoodLecturesPanel').then(m => ({ default: m.MasoodLecturesPanel })));
import {
  BookOpen, Sparkles, CheckCircle2, AlertTriangle,
  ExternalLink, Search, Zap, Shield, ArrowRight, X, Heart, Grid2X2, List
} from 'lucide-react';
import { getLenis } from '../../hooks/useSmoothScroll';
import { FinancialDisclaimer } from '../FinancialDisclaimer';
import { MasoodStage } from './MasoodStage';
import { getRegisteredMasoodPanels } from './masoodPanelRegistry';

const VALID_ANIMATION_KINDS: readonly AnimationKind[] = [
  'po3_expansion', 'seek_and_destroy', 'smt_divergence', 'mmxm_curve',
  'volume_imbalance', 'session_clock', 'timeframe_fractal', 'prop_drawdown',
  'gold_smc', 'tape_reading', 'godfather_laws',
];

const PLAYLIST_META: Record<string, { count: number; summary: string }> = {
  beginners: {
    count: 8,
    summary: 'Onboarding notes covering TradingView setup, order types, candlestick anatomy, economic calendars, sessions, and swing mapping.',
  },
  advanced: {
    count: 19,
    summary: 'Study notes on index selection, daily range profiling, FOMC volatility, Seek & Destroy chop, and PD array context.',
  },
  daily_bias: {
    count: 19,
    summary: 'Structured notes on multi-index correlation, SMT divergence, DXY context, OTE anchors, IPDA lookbacks, and daily bias.',
  },
  godfather: {
    count: 9,
    summary: 'Reflections and discipline frameworks on capital preservation, daily routines, emotional steadiness, and patience.',
  },
  psychology: {
    count: 19,
    summary: 'Study notes on drawdown limits, fixed fractional risk, revenge-trading prevention, Gold SMC examples, and Model 2022.',
  },
  syndicate: {
    count: 44,
    summary: 'Live-session study notes examining US100, US500, and Gold tape reading, news context, SMT, and Silver Bullet windows.',
  },
};

export interface MasoodAcademyViewProps {
  documentPath?: string;
  initialSubTab?: 'lectures' | 'animations' | 'bias_calc' | 'rules';
  initialLectureId?: string;
  onSubTabChange?: (subTab: 'lectures' | 'animations' | 'bias_calc' | 'rules') => void;
  onLectureSelect?: (lectureId: string | null) => void;
  onOpenTribute?: () => void;
}

export const MasoodAcademyView: React.FC<MasoodAcademyViewProps> = ({
  documentPath,
  initialSubTab = 'lectures',
  initialLectureId,
  onSubTabChange,
  onLectureSelect: _onLectureSelect,
  onOpenTribute
}) => {
  const { t: translateSearch, href, message } = useTranslation();
  const currentPath = withoutLocale(documentPath || (typeof window !== 'undefined' ? window.location.pathname : ''));
  const syncPanels = getRegisteredMasoodPanels();
  const activePlaylistId: 'all' | MasoodPlaylistId =
    (masoodPlaylistsData.find(p => currentPath === `/masood/playlists/${p.id}/`)?.id as MasoodPlaylistId | undefined) || 'all';
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [activeAnimation] = useState<AnimationKind>(() => {
    if (typeof window === 'undefined') return 'po3_expansion';
    const hash = window.location.hash.replace(/^#/, '') as AnimationKind;
    return VALID_ANIMATION_KINDS.includes(hash) ? hash : 'po3_expansion';
  });
  const [activeTab, setActiveTab] = useState<'lectures' | 'animations' | 'bias_calc' | 'rules'>(initialSubTab);

  // Sync initial sub-tab if modified externally
  useEffect(() => {
    if (initialSubTab && initialSubTab !== activeTab) {
      setActiveTab(initialSubTab);
    }
  }, [initialSubTab]);

  // Keyboard "/" focus shortcut matching MasterclassHub
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        event.key !== '/' ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.isComposing ||
        target?.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"]')
      ) {
        return;
      }
      if (searchInputRef.current) {
        event.preventDefault();
        searchInputRef.current.focus();
      }
    };
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, []);

  // Bias calculator state
  const [calcStep1, setCalcStep1] = useState<'bullish' | 'bearish' | 'unclear'>('bullish');
  const [calcStep2, setCalcStep2] = useState<'discount' | 'premium' | 'at_open'>('discount');
  const [calcStep3, setCalcStep3] = useState<'swept_low' | 'swept_high' | 'no_sweep'>('swept_low');
  const [calcStep4, setCalcStep4] = useState<'clear' | 'red_folder_now'>('clear');

  // Daily bias score logic
  const biasScore = useMemo(() => {
    let score = 0;
    if (calcStep1 === 'bullish') score += 35;
    if (calcStep1 === 'bearish') score -= 35;

    if (calcStep2 === 'discount' && calcStep1 === 'bullish') score += 25;
    if (calcStep2 === 'premium' && calcStep1 === 'bearish') score -= 25;

    if (calcStep3 === 'swept_low' && calcStep1 === 'bullish') score += 25;
    if (calcStep3 === 'swept_high' && calcStep1 === 'bearish') score -= 25;

    if (calcStep4 === 'red_folder_now') score = 0; // Red folder invalidates execution

    return score;
  }, [calcStep1, calcStep2, calcStep3, calcStep4]);

  if (initialLectureId) {
    return syncPanels ? (
      <syncPanels.MasoodLecturesPanel activePlaylistId={activePlaylistId} initialLectureId={initialLectureId} searchQuery={searchQuery} />
    ) : (
      <Suspense fallback={null}>
        <MasoodLecturesPanel activePlaylistId={activePlaylistId} initialLectureId={initialLectureId} searchQuery={searchQuery} />
      </Suspense>
    );
  }

  const activePlaylist = masoodPlaylistsData.find(p => p.id === activePlaylistId);
  const heroHeading = activePlaylist
    ? activePlaylist.title
    : activeTab === 'animations'
    ? 'Animated ICT & SMC Explainers'
    : activeTab === 'bias_calc'
    ? 'Daily Bias Calculator'
    : activeTab === 'rules'
    ? 'Golden Trading Rules'
    : 'Abdullah Masood Academy';

  const heroTagline = activePlaylist
    ? activePlaylist.badge
    : activeTab === 'animations'
    ? 'Visualise the sequence before studying the chart.'
    : activeTab === 'bias_calc'
    ? 'Four gates before looking for an entry.'
    : activeTab === 'rules'
    ? 'Capital protection before market opportunity.'
    : 'Structured study notes. Real chart discipline.';

  const heroIntro = activePlaylist
    ? (PLAYLIST_META[activePlaylist.id]?.summary || `Independent study notes for ${activePlaylist.title}.`)
    : `Independently written study guides accompanying Trader Abdullah Masood’s videos across ${masoodPlaylistCount} series and the ${syndicateLectureCount}-session SMC Syndicate.`;

  const scrollToStudies = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById('ms-studies');
    if (!target) return;
    event.preventDefault();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const offset = window.innerWidth <= 640 ? -140 : -90;
    const lenis = getLenis();
    if (lenis) {
      lenis.resize();
      lenis.scrollTo(window.scrollY + target.getBoundingClientRect().top + offset, { immediate: true, force: true });
    } else {
      window.scrollTo({ top: window.scrollY + target.getBoundingClientRect().top + offset, behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  const activeSubLabel = activePlaylist
    ? activePlaylist.title.split(' - ')[0]
    : activeTab === 'animations'
    ? 'Animated Explainers'
    : activeTab === 'bias_calc'
    ? 'Bias Calculator'
    : activeTab === 'rules'
    ? 'Golden Rules'
    : null;

  const isBeginnersPlaylist = activePlaylistId === 'beginners';

  return (
    <div className="ms-collection masood-pages" data-masood-tab={activeTab}>
      <nav className="ms-breadcrumbs" aria-label={translateSearch('Breadcrumb')}>
        <a href={href('/')}>{translateSearch('Home')}</a>
        <span aria-hidden="true">/</span>
        {activeSubLabel ? (
          <>
            <a href={href('/masood/')}>{translateSearch('Masood Academy')}</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{translateSearch(activeSubLabel)}</span>
          </>
        ) : (
          <span aria-current="page">{translateSearch('Masood Academy')}</span>
        )}
      </nav>

      {/* Editorial Hero matching MasterclassHub */}
      <section className="ms-editorial-hero" aria-labelledby="ms-hub-heading">
        <div className="ms-hero-copy">
          <h1 id="ms-hub-heading">{translateSearch(heroHeading)}</h1>
          <p className="ms-tagline">{translateSearch(heroTagline)}</p>
          <p className="ms-hero-intro">{heroIntro}</p>
          <div className="ms-hero-actions">
            <a className="ms-text-link" href="#ms-studies" onClick={scrollToStudies}>
              {activeTab === 'lectures'
                ? message('Explore the {count} lectures', {
                    count: activePlaylist ? (PLAYLIST_META[activePlaylist.id]?.count ?? masoodLectureCount) : masoodLectureCount,
                  })
                : translateSearch('Explore the workspace')}
              <ArrowRight size={19} aria-hidden="true" />
            </a>
            <div className="ms-hero-meta-links">
              {onOpenTribute && (
                <button
                  type="button"
                  onClick={onOpenTribute}
                  aria-haspopup="dialog"
                  className="ms-tribute-link"
                >
                  <Heart size={14} strokeWidth={1.8} aria-hidden="true" />
                  <span>{translateSearch('A tribute to Abdullah Masood')}</span>
                </button>
              )}
              <a
                href="https://www.youtube.com/@TraderAbdullahMasood"
                target="_blank"
                rel="noopener noreferrer"
                className="ms-yt-link"
              >
                <span>{translateSearch('YouTube Channel')}</span>
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
        <MasoodStage />
      </section>

      {/* Orientation Section matching MasterclassHub */}
      <section className="ms-orientation" aria-label={translateSearch('How to study this library')}>
        <div className="ms-real-intro">
          <p>
            {translateSearch(
              `These independent LearnSMC study notes accompany Trader Abdullah Masood’s video library across ${masoodPlaylistCount} structured series: the Beginner’s Guide, Advanced Systems, 2025 Daily Bias, The Godfather’s Sanctum, Prop Risk & Psychology, and the ${syndicateLectureCount}-session SMC Syndicate.`
            )}
          </p>
          <p>
            {translateSearch(
              'Kept distinct from the core ICT textbook for clarity, each lecture page pairs the source recording with written takeaways, checklist rules, and explicit risk boundaries. Use the Animated Explainers, 4-Step Daily Bias Engine, and Golden Rules below as study companions rather than trading signals.'
            )}
          </p>
        </div>
        <aside className="ms-foundations">
          <span>{translateSearch(isBeginnersPlaylist ? 'Core curriculum' : 'New to the series?')}</span>
          <h2>{translateSearch(isBeginnersPlaylist ? 'Build the foundations first.' : 'Start with the Beginner’s Guide.')}</h2>
          <p>
            {translateSearch(
              isBeginnersPlaylist
                ? 'Pair these videos with the foundational textbook chapters on candles, exchange order matching, and liquidity.'
                : 'Cover TradingView setup, candlestick anatomy, order flow, session timing, and market structure before moving into daily bias.'
            )}
          </p>
          <a href={href(isBeginnersPlaylist ? '/curriculum/market-foundations/' : '/masood/playlists/beginners/')}>
            {translateSearch(isBeginnersPlaylist ? 'Open Market Foundations' : 'Open the Beginner’s Guide')}
            <ArrowRight size={18} aria-hidden="true" />
          </a>
        </aside>
      </section>

      {/* Main Section matching MasterclassHub */}
      <section className="ms-studies" id="ms-studies" aria-labelledby="ms-studies-heading">
        <div className="ms-collection-toolbar">
          <div>
            <h2 id="ms-studies-heading">
              {translateSearch(
                activeTab === 'lectures'
                  ? 'Find your next lecture'
                  : activeTab === 'animations'
                  ? 'Interactive concept animations'
                  : activeTab === 'bias_calc'
                  ? 'Daily Bias study engine'
                  : 'Ten discipline & risk rules'
              )}
            </h2>
            <p>
              {activePlaylist
                ? message('{count} lectures in this series', { count: PLAYLIST_META[activePlaylist.id]?.count ?? 0 })
                : message('{lectures} lectures across {series} series', {
                    lectures: masoodLectureCount,
                    series: masoodPlaylistCount,
                  })}
            </p>
          </div>
          {activeTab === 'lectures' && (
            <label className="ms-search">
              <Search size={19} aria-hidden="true" />
              <span className="sr-only">{translateSearch('Search lectures & rules')}</span>
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={translateSearch('Search lectures & rules...')}
                aria-controls="ms-catalogue"
              />
              {searchQuery ? (
                <button
                  type="button"
                  className="ms-search-clear"
                  onClick={() => {
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label={translateSearch('Clear search')}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              ) : (
                <kbd aria-hidden="true">/</kbd>
              )}
            </label>
          )}
        </div>

        {/* Mode Switcher */}
        <nav className="ms-mode-tabs" aria-label={translateSearch('Masood Academy sections')}>
          {[
            { id: 'lectures', path: '/masood/', label: `Lecture Library (${masoodLectureCount})`, icon: BookOpen },
            { id: 'animations', path: '/masood/animations/', label: 'Animated Explainers', icon: Sparkles },
            { id: 'bias_calc', path: '/masood/bias-calculator/', label: 'Bias Calculator', icon: Zap },
            { id: 'rules', path: '/masood/golden-rules/', label: 'Golden Rules', icon: Shield },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <a
                key={tab.id}
                href={href(`${tab.path}#ms-studies`)}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  if (isActive && currentPath.replace(/\/?$/, '/') === tab.path) {
                    scrollToStudies(e);
                    return;
                  }
                  if (onSubTabChange && tab.id !== activeTab) {
                    e.preventDefault();
                    onSubTabChange(tab.id as 'lectures' | 'animations' | 'bias_calc' | 'rules');
                  }
                }}
              >
                <Icon size={15} aria-hidden="true" />
                <span>{translateSearch(tab.label)}</span>
              </a>
            );
          })}
        </nav>

        {/* Playlist Filters & Grid/List Toggle when browsing Lectures */}
        {activeTab === 'lectures' && (
          <div className="ms-browse-controls">
            <nav className="ms-filters" aria-label={translateSearch('Lecture series')}>
              <a href={href('/masood/#ms-studies')} aria-current={activePlaylistId === 'all' ? 'page' : undefined}>
                {translateSearch('All')}
                <span>{masoodLectureCount}</span>
              </a>
              {masoodPlaylistsData.map((pl) => (
                <a
                  key={pl.id}
                  href={href(`/masood/playlists/${pl.id}/#ms-studies`)}
                  aria-current={activePlaylistId === pl.id ? 'page' : undefined}
                >
                  {translateSearch(pl.title.split(' - ')[0])}
                  <span>{PLAYLIST_META[pl.id]?.count ?? ''}</span>
                </a>
              ))}
            </nav>
            <div className="ms-view-toggle" role="group" aria-label={translateSearch('Lecture display')}>
              <button
                type="button"
                aria-label={translateSearch('Grid view')}
                aria-pressed={view === 'grid'}
                onClick={() => setView('grid')}
              >
                <Grid2X2 size={18} aria-hidden="true" />
                <span>{translateSearch('Grid')}</span>
              </button>
              <button
                type="button"
                aria-label={translateSearch('List view')}
                aria-pressed={view === 'list'}
                onClick={() => setView('list')}
              >
                <List size={19} aria-hidden="true" />
                <span>{translateSearch('List')}</span>
              </button>
            </div>
          </div>
        )}

        {/* VIEW 1: LECTURE LIBRARY */}
        {activeTab === 'lectures' && (
          <div id="ms-catalogue" aria-labelledby="ms-studies-heading">
            {syncPanels ? (
              <syncPanels.MasoodLecturesPanel
                activePlaylistId={activePlaylistId}
                initialLectureId={initialLectureId}
                searchQuery={searchQuery}
                view={view}
              />
            ) : (
              <Suspense fallback={null}>
                <MasoodLecturesPanel
                  activePlaylistId={activePlaylistId}
                  initialLectureId={initialLectureId}
                  searchQuery={searchQuery}
                  view={view}
                />
              </Suspense>
            )}
          </div>
        )}

        {/* VIEW 2: ANIMATED DEMONSTRATORS */}
        {activeTab === 'animations' && (
          <div className="ms-panel-wrap space-y-6">
            <div className="ms-panel-surface p-5 text-xs flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-teal shrink-0 mt-0.5" />
              <div>
                <strong className="block text-sm font-semibold uppercase tracking-wider mb-1 text-ink">
                  Dynamic Visual Learning Engine
                </strong>
                <span className="text-ink-secondary">
                  Animated simulations illustrating Trader Abdullah Masood’s core teachings: Power of 3 (PO3), Seek &amp; Destroy stop runs, SMT Divergences, Market Maker Models (MMXM), Volume Imbalances, and the 24-Hour Killzone clock.
                </span>
              </div>
            </div>

            {syncPanels ? (
              <syncPanels.MasoodAnimatedExplainer initialType={activeAnimation} />
            ) : (
              <Suspense fallback={null}>
                <MasoodAnimatedExplainer initialType={activeAnimation} />
              </Suspense>
            )}
          </div>
        )}

        {/* VIEW 3: DAILY BIAS CALCULATOR */}
        {activeTab === 'bias_calc' && (
          <div className="ms-panel-wrap">
            <div className="ms-panel-surface p-6 sm:p-10 space-y-8">
              <div className="border-b border-ink/[0.07] pb-4">
                <span className="px-2.5 py-0.5 rounded-full text-[0.8125rem] font-sans tabular-nums uppercase bg-brand/10 text-brand border border-brand/20">
                  Gate Matrix Calculator
                </span>
                <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-ink mt-2">
                  Abdullah Masood 4-Step Daily Bias Engine
                </h3>
                <p className="text-xs sm:text-sm text-ink-secondary mt-1">
                  Select today's market conditions across the 4 institutional gates to calculate objective daily directional bias.
                </p>
              </div>

              <div className="space-y-6 text-sm">
                {/* Gate 1 */}
                <div className="space-y-2">
                  <label className="text-ink-secondary uppercase font-sans tabular-nums text-xs block">
                    Gate 1: Higher Timeframe (Daily/4H) Draw on Liquidity
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { id: 'bullish', label: 'BULLISH (TARGETING BSL / DAILY FVG)', desc: 'Seeking Old Highs' },
                      { id: 'bearish', label: 'BEARISH (TARGETING SSL / DAILY FVG)', desc: 'Seeking Old Lows' },
                      { id: 'unclear', label: 'UNCLEAR / MIDDLE OF RANGE', desc: 'High Risk Chop' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setCalcStep1(opt.id as any)}
                        className={`p-4 rounded-xl border text-left text-xs transition-[color,background-color,border-color,box-shadow,opacity,transform] cursor-pointer ${
                          calcStep1 === opt.id
                            ? 'bg-brand/15 border-brand text-ink'
                            : 'bg-surface-raised border-ink/[0.06] text-ink-secondary hover:text-ink hover:bg-ink/[0.04]'
                        }`}
                      >
                        <div className="font-semibold uppercase tracking-tight text-xs">{opt.label}</div>
                        <div className="text-[0.8125rem] font-sans tabular-nums mt-1 text-ink-muted">
                          {opt.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Gate 2 */}
                <div className="space-y-2">
                  <label className="text-ink-secondary uppercase font-sans tabular-nums text-xs block">
                    Gate 2: Location Relative to 00:00 Midnight NY Open
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { id: 'discount', label: 'IN DISCOUNT (BELOW MIDNIGHT OPEN)', desc: 'Ideal for Bullish Entries' },
                      { id: 'premium', label: 'IN PREMIUM (ABOVE MIDNIGHT OPEN)', desc: 'Ideal for Bearish Entries' },
                      { id: 'at_open', label: 'AT MIDNIGHT OPEN', desc: 'Awaiting Judas Swing' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setCalcStep2(opt.id as any)}
                        className={`p-4 rounded-xl border text-left text-xs transition-[color,background-color,border-color,box-shadow,opacity,transform] cursor-pointer ${
                          calcStep2 === opt.id
                            ? 'bg-brand/15 border-brand text-ink'
                            : 'bg-surface-raised border-ink/[0.06] text-ink-secondary hover:text-ink hover:bg-ink/[0.04]'
                        }`}
                      >
                        <div className="font-semibold uppercase tracking-tight text-xs">{opt.label}</div>
                        <div className="text-[0.8125rem] font-sans tabular-nums mt-1 text-ink-muted">
                          {opt.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Gate 3 */}
                <div className="space-y-2">
                  <label className="text-ink-secondary uppercase font-sans tabular-nums text-xs block">
                    Gate 3: Pre-Market &amp; Session Liquidity Sweep Status
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { id: 'swept_low', label: 'SWEPT ASIAN / LONDON LOW', desc: 'Accumulation Complete' },
                      { id: 'swept_high', label: 'SWEPT ASIAN / LONDON HIGH', desc: 'Distribution Complete' },
                      { id: 'no_sweep', label: 'NO SWEEP YET', desc: 'Patience Required' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setCalcStep3(opt.id as any)}
                        className={`p-4 rounded-xl border text-left text-xs transition-[color,background-color,border-color,box-shadow,opacity,transform] cursor-pointer ${
                          calcStep3 === opt.id
                            ? 'bg-brand/15 border-brand text-ink'
                            : 'bg-surface-raised border-ink/[0.06] text-ink-secondary hover:text-ink hover:bg-ink/[0.04]'
                        }`}
                      >
                        <div className="font-semibold uppercase tracking-tight text-xs">{opt.label}</div>
                        <div className="text-[0.8125rem] font-sans tabular-nums mt-1 text-ink-muted">
                          {opt.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Gate 4 */}
                <div className="space-y-2">
                  <label className="text-ink-secondary uppercase font-sans tabular-nums text-xs block">
                    Gate 4: High-Impact Red Folder Economic Calendar
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { id: 'clear', label: 'CALENDAR CLEAR (OR >15 MINS AWAY)', desc: 'Safe for Algorithmic Execution' },
                      { id: 'red_folder_now', label: 'RED FOLDER WITHIN 5 MINS (CPI/NFP/FOMC)', desc: 'STAND ASIDE & PRESERVE CAPITAL' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setCalcStep4(opt.id as any)}
                        className={`p-4 rounded-xl border text-left text-xs transition-[color,background-color,border-color,box-shadow,opacity,transform] cursor-pointer ${
                          calcStep4 === opt.id
                            ? 'bg-negative/15 border-negative text-ink'
                            : 'bg-surface-raised border-ink/[0.06] text-ink-secondary hover:text-ink hover:bg-ink/[0.04]'
                        }`}
                      >
                        <div className="font-semibold uppercase tracking-tight text-xs">{opt.label}</div>
                        <div className="text-[0.8125rem] font-sans tabular-nums mt-1 text-ink-muted">
                          {opt.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Result Output Card */}
              <div className="p-6 rounded-xl bg-surface-muted border border-ink/[0.08] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-sans tabular-nums uppercase text-ink-muted">
                    Calculated Output
                  </span>
                  <span className="text-xs font-sans tabular-nums text-teal bg-teal/10 px-2.5 py-0.5 rounded border border-teal/20">
                    CONFIDENCE: {Math.abs(biasScore)}%
                  </span>
                </div>

                <div className="text-xl sm:text-2xl font-semibold tracking-tight flex items-center gap-2">
                  {calcStep4 === 'red_folder_now' ? (
                    <span className="text-negative flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5" />
                      STAND ASIDE — RED FOLDER NEWS TRAP
                    </span>
                  ) : biasScore >= 60 ? (
                    <span className="text-teal flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5" />
                      STRONG BULLISH BIAS (DISCOUNT LONGS)
                    </span>
                  ) : biasScore <= -60 ? (
                    <span className="text-negative flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5" />
                      STRONG BEARISH BIAS (PREMIUM SHORTS)
                    </span>
                  ) : (
                    <span className="text-amber flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5" />
                      NEUTRAL / AMBIGUOUS (WAIT FOR 15M DISPLACEMENT)
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                  {calcStep4 === 'red_folder_now'
                    ? "Abdullah Masood's Golden Rule: Never be in a trade 5 minutes before or after a Red Folder news event. Let the market sweep liquidity and wait for the subsequent FVG retest."
                    : biasScore >= 60
                    ? "All 4 institutional gates align for Bullish expansion. Wait for the 09:30 AM New York cash open, identify a 1M/5M Market Structure Shift with displacement, and enter on the first discount Fair Value Gap."
                    : biasScore <= -60
                    ? "All 4 institutional gates align for Bearish expansion. Look for price to rally into a premium PD Array, confirm 5M MSS downward, and target resting Sell-Side Liquidity."
                    : "Gates are conflicting. Do not force trades in ambiguous conditions; wait for lower timeframe structure to break with authority."}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 4: ABDULLAH MASOOD GOLDEN RULES */}
        {activeTab === 'rules' && (
          <div className="ms-panel-wrap">
            <div className="ms-panel-surface p-6 sm:p-10 space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-ink/[0.07]">
                <span className="w-2.5 h-2.5 rounded-full bg-brand" />
                <h3 className="text-xl sm:text-2xl font-semibold text-ink tracking-tight">
                  TRADER ABDULLAH MASOOD: 10 IRONCLAD TRADING RULES
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                These 10 mechanical rules form the bedrock of Trader Abdullah Masood’s personal study discipline and funded-account risk approach.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {[
                  {
                    num: 1,
                    rule: 'Max 2 Losses Per Day Rule',
                    desc: 'If you take 2 consecutive losses in a session, shut down TradingView immediately. Never attempt to "make it back" on the same day.'
                  },
                  {
                    num: 2,
                    rule: 'The Midnight New York Open Filter',
                    desc: 'If your daily bias is Bullish, NEVER buy above the 00:00 Midnight NY Open. Wait for the Judas Swing to dip into Discount.'
                  },
                  {
                    num: 3,
                    rule: 'The 5-Minute Red Folder Silence',
                    desc: 'Never enter a trade 5 minutes before or 5 minutes after a Red Folder event (CPI, NFP, FOMC). Let the whip complete, then trade the displacement.'
                  },
                  {
                    num: 4,
                    rule: 'Never Trade Consolidation After Big Moves',
                    desc: 'After an outsized 200+ point trend day, expect the next day to consolidate or form an Inside Day. Cut position size by 75% or stay flat.'
                  },
                  {
                    num: 5,
                    rule: 'The 3-Candle Institutional Swing Rule',
                    desc: 'A swing high or low is only valid if formed by 3 distinct fractal candles. Never eyeball random 1-minute chart wiggles.'
                  },
                  {
                    num: 6,
                    rule: 'Order Blocks Require Displacement & FVGs',
                    desc: 'An Order Block without an energetic Market Structure Shift and an accompanying Fair Value Gap is merely retail noise, not an institutional level.'
                  },
                  {
                    num: 7,
                    rule: 'Avoid Seek & Destroy Chop Days',
                    desc: 'When morning price action sweeps both the session high and session low with zero expansion, declare Seek & Destroy and step away.'
                  },
                  {
                    num: 8,
                    rule: 'SMT Divergence Confirmation',
                    desc: 'Always cross-check US100 (NQ) with US500 (ES). When one sweeps a swing point and the other fails, smart money is accumulating.'
                  },
                  {
                    num: 9,
                    rule: 'Candle Bodies vs. Wicks Principle',
                    desc: 'Candle bodies tell the true story of institutional volume; candle wicks do the damage by sweeping stops. A structural break requires a body close.'
                  },
                  {
                    num: 10,
                    rule: 'Fixed 0.5% - 1.0% Risk Capital Rule',
                    desc: 'Never risk more than 1% of your account per trade. Size your contracts according to the point distance to your invalidation stop loss.'
                  }
                ].map((item) => (
                  <div
                    key={item.num}
                    className="p-5 rounded-xl bg-surface-raised border border-ink/[0.06] space-y-2 hover:border-ink/20 transition-[color,background-color,border-color,box-shadow,opacity,transform]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-lg bg-brand/15 text-brand border border-brand/20 font-sans tabular-nums text-xs flex items-center justify-center font-semibold shrink-0">
                        {String(item.num).padStart(2, '0')}
                      </span>
                      <span className="font-semibold text-ink text-sm">
                        {item.rule}
                      </span>
                    </div>
                    <p className="text-xs text-ink-secondary leading-relaxed pl-10">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      <FinancialDisclaimer />
    </div>
  );
};

export default MasoodAcademyView;
