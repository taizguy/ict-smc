import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, X, ListFilter } from 'lucide-react';
import { conceptComparisons } from '../data/comparisonsData';
import type { CompareTrackId, ConceptComparison } from '../types';
import { getComparisonSlug, getComparisonUrl } from '../utils/comparisonRoutes';
import { useTranslation } from '../i18n/TranslationProvider';
import { SEO } from './SEO';
import { WorkbenchHeader } from './WorkbenchHeader';
import { FinancialDisclaimer } from './FinancialDisclaimer';
import { CompareMicrostructureLab } from './CompareMicrostructureLab';

export interface CompareViewProps {
  initialComparisonSlug?: string;
  onNavigateUrl?: (url: string) => void;
}

const TRACK_ORDER: CompareTrackId[] = [
  'pd-arrays',
  'structure-liquidity',
  'execution-models',
  'time-narrative',
  'markets-management',
];

const TRACK_META: { id: 'all' | CompareTrackId; label: string }[] = [
  { id: 'all', label: 'All 20 Pairings' },
  { id: 'pd-arrays', label: 'PD Arrays & Imbalances (7)' },
  { id: 'structure-liquidity', label: 'Structure & Liquidity (4)' },
  { id: 'execution-models', label: 'Execution & Entry Models (7)' },
  { id: 'time-narrative', label: 'Time, Sessions & Narrative (2)' },
];

const TRACK_LABELS: Record<CompareTrackId, string> = {
  'pd-arrays': 'PD Arrays & Imbalances',
  'structure-liquidity': 'Structure & Liquidity',
  'execution-models': 'Execution & Entry Models',
  'time-narrative': 'Time, Sessions & Narrative',
  'markets-management': 'Markets & Trade Management',
};

function cleanArrows(text: string): string {
  return text.replace(/\s*->\s*/g, ' → ');
}

function defaultSpecRows(c: ConceptComparison) {
  return [
    {
      dimension: 'Core Role',
      conceptAValue: c.conceptA.summary,
      conceptBValue: c.conceptB.summary,
      diff: true,
    },
    {
      dimension: 'Primary Attribute',
      conceptAValue: c.conceptA.keyPoints[0] || c.conceptA.summary,
      conceptBValue: c.conceptB.keyPoints[0] || c.conceptB.summary,
      diff: true,
    },
    {
      dimension: 'Secondary Detail',
      conceptAValue: c.conceptA.keyPoints[1] || c.conceptA.idealCondition,
      conceptBValue: c.conceptB.keyPoints[1] || c.conceptB.idealCondition,
      diff: true,
    },
    {
      dimension: 'Ideal Study Context',
      conceptAValue: c.conceptA.idealCondition,
      conceptBValue: c.conceptB.idealCondition,
      diff: true,
    },
    {
      dimension: 'Operational Distinction',
      conceptAValue: c.keyDifference,
      conceptBValue: c.decisionRule,
      diff: false,
    },
  ];
}

function defaultTapeCheck(c: ConceptComparison) {
  return {
    prompt: `Which statement best separates ${c.conceptA.name} from ${c.conceptB.name}?`,
    options: [
      c.keyDifference,
      c.commonConfusion,
      'Both terms describe identical chart events with no invalidation difference.',
    ],
    correctIndex: 0,
    explanation: c.decisionRule,
  };
}

export const CompareView: React.FC<CompareViewProps> = ({
  initialComparisonSlug,
}) => {
  const { t, href } = useTranslation();

  // Sequential 01..40 order grouped by the 5 tracks so sidebar, index, and prev/next never jump
  const orderedComparisons = useMemo(() => {
    const byTrack = new Map<CompareTrackId, ConceptComparison[]>();
    for (const tr of TRACK_ORDER) byTrack.set(tr, []);
    for (const c of conceptComparisons) {
      const tr = c.track || 'pd-arrays';
      byTrack.get(tr)?.push(c);
    }
    return TRACK_ORDER.flatMap((tr) => byTrack.get(tr) || []);
  }, []);

  const resolvedComparison = initialComparisonSlug
    ? orderedComparisons.find(
        (c) => getComparisonSlug(c.id) === initialComparisonSlug || c.id === initialComparisonSlug,
      )
    : orderedComparisons[0];

  const [selectedComparisonId, setSelectedComparisonId] = useState<string>(
    resolvedComparison ? resolvedComparison.id : orderedComparisons[0].id,
  );
  const [activeTrack, setActiveTrack] = useState<'all' | CompareTrackId>('all');
  const [sidebarQuery, setSidebarQuery] = useState('');
  const [modalQuery, setModalQuery] = useState('');
  const [matrixMode, setMatrixMode] = useState<'all' | 'diff'>('all');

  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [drillScore, setDrillScore] = useState({ correct: 0, total: 0 });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const modalInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (initialComparisonSlug) {
      const match = orderedComparisons.find(
        (c) => getComparisonSlug(c.id) === initialComparisonSlug || c.id === initialComparisonSlug,
      );
      if (match && match.id !== selectedComparisonId) {
        setSelectedComparisonId(match.id);
        setSelectedAnswer(null);
      }
    }
  }, [initialComparisonSlug, orderedComparisons]);

  const activeIndex = Math.max(
    0,
    orderedComparisons.findIndex((c) => c.id === selectedComparisonId),
  );
  const comparison = orderedComparisons[activeIndex] || orderedComparisons[0];
  const comparisonSlug = getComparisonSlug(comparison.id);
  const isHubRoute = !initialComparisonSlug;
  const canonicalPath = isHubRoute ? '/tools/compare/' : `/tools/compare/${comparisonSlug}/`;

  const prevComparison =
    orderedComparisons[(activeIndex - 1 + orderedComparisons.length) % orderedComparisons.length];
  const nextComparison =
    orderedComparisons[(activeIndex + 1) % orderedComparisons.length];

  const sameTrackPairings = useMemo(
    () =>
      orderedComparisons
        .map((c, idx) => ({ item: c, index: idx }))
        .filter(({ item }) => (item.track || 'pd-arrays') === (comparison.track || 'pd-arrays') && item.id !== comparison.id)
        .slice(0, 4),
    [orderedComparisons, comparison],
  );

  const selectComparison = (id: string) => {
    setSelectedComparisonId(id);
    setSelectedAnswer(null);
    if (typeof window !== 'undefined') {
      const targetUrl = href(getComparisonUrl(id));
      if (window.location.pathname !== targetUrl) {
        window.history.pushState({}, '', targetUrl);
      }
    }
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
  };

  const openQuickJump = () => {
    setModalQuery('');
    const dlg = dialogRef.current;
    if (dlg && !dlg.open) {
      dlg.showModal();
      setTimeout(() => modalInputRef.current?.focus(), 20);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      openQuickJump();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg || 'closedBy' in HTMLDialogElement.prototype) return;
    const onBackdropClick = (event: MouseEvent) => {
      if (event.target !== dlg) return;
      const rect = dlg.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dlg.close();
    };
    dlg.addEventListener('click', onBackdropClick);
    return () => dlg.removeEventListener('click', onBackdropClick);
  }, []);

  const filteredSidebarGroups = useMemo(() => {
    const q = sidebarQuery.trim().toLowerCase();
    return TRACK_ORDER
      .filter((tr) => activeTrack === 'all' || activeTrack === tr)
      .map((tr) => {
        const items = orderedComparisons
          .map((c, idx) => ({ item: c, index: idx }))
          .filter(({ item }) => (item.track || 'pd-arrays') === tr)
          .filter(({ item }) => {
            if (!q) return true;
            return (
              item.title.toLowerCase().includes(q) ||
              (item.shortTitle || '').toLowerCase().includes(q) ||
              item.conceptA.name.toLowerCase().includes(q) ||
              item.conceptB.name.toLowerCase().includes(q)
            );
          });
        return { track: tr, label: TRACK_LABELS[tr], items };
      })
      .filter((g) => g.items.length > 0);
  }, [activeTrack, sidebarQuery, orderedComparisons]);

  const filteredCount = useMemo(
    () => filteredSidebarGroups.reduce((acc, g) => acc + g.items.length, 0),
    [filteredSidebarGroups],
  );

  const modalResults = useMemo(() => {
    const q = modalQuery.trim().toLowerCase();
    return orderedComparisons
      .map((c, idx) => ({ item: c, index: idx }))
      .filter(({ item }) => {
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          (item.shortTitle || '').toLowerCase().includes(q) ||
          item.conceptA.name.toLowerCase().includes(q) ||
          item.conceptB.name.toLowerCase().includes(q)
        );
      });
  }, [modalQuery, orderedComparisons]);

  const allSpecRows = comparison.specRows?.length ? comparison.specRows : defaultSpecRows(comparison);
  const visibleSpecRows =
    matrixMode === 'diff' ? allSpecRows.filter((r) => r.diff) : allSpecRows;

  const tapeCheck = comparison.tapeCheck || defaultTapeCheck(comparison);
  const padIndex = (i: number) => String(i + 1).padStart(2, '0');
  const totalCount = String(orderedComparisons.length).padStart(2, '0');
  const shortPairName = comparison.shortTitle || comparison.title.split(':')[0];
  const nextShortName = nextComparison.shortTitle || nextComparison.title.split(':')[0];

  const handleAnswer = (idx: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(idx);
    setDrillScore((prev) => ({
      correct: prev.correct + (idx === tapeCheck.correctIndex ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  return (
    <div className="compare-matrix-shell space-y-8">
      <SEO
        title={
          isHubRoute
            ? 'Concept Comparison Matrix — 20 SMC & ICT Pairings | LearnSMC'
            : `${comparison.title} — Compare Matrix | LearnSMC`
        }
        description={
          isHubRoute
            ? 'Side-by-side technical contrast of 20 Smart Money & ICT pairings across PD Arrays, Structure, Execution Models, and Time.'
            : `Key Difference: ${comparison.keyDifference} Side-by-side comparison of ${comparison.conceptA.name} and ${comparison.conceptB.name}.`
        }
        path={canonicalPath}
        canonicalPath={canonicalPath}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Curriculum', path: '/curriculum/' },
          { name: 'Compare Concepts', path: '/tools/compare/' },
          ...(isHubRoute ? [] : [{ name: comparison.title, path: canonicalPath }]),
        ]}
        schema={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'LearnSMC Concept Comparison Matrix',
          url: `https://learnsmc.xyz${canonicalPath}`,
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'All',
          description:
            'Comparative matrix contrasting 20 overlapping and commonly confused Smart Money Concepts.',
          educationalUse: 'Technical definition disambiguation and execution rules',
          provider: {
            '@type': 'Organization',
            name: 'LearnSMC',
            url: 'https://learnsmc.xyz/',
          },
        }}
      />

      {/* Practice Lab Sub-Bar */}
      <WorkbenchHeader
        activeTool="compare"
        heading=""
        hideHeading
        breadcrumb={
          <nav aria-label={t('Breadcrumb')} className="wb-breadcrumb">
            <a href={href('/')}>{t('Home')}</a>
            <span aria-hidden="true">/</span>
            <a href={href('/curriculum/')}>{t('Curriculum')}</a>
            <span aria-hidden="true">/</span>
            {isHubRoute ? (
              <span aria-current="page">{t('Compare Concepts')}</span>
            ) : (
              <>
                <a href={href('/tools/compare/')}>{t('Compare Concepts')}</a>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{t(comparison.title)}</span>
              </>
            )}
          </nav>
        }
        rightControls={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openQuickJump}
              className="cmp-link cmp-tabular text-xs sm:text-sm"
              aria-label={t('Open comparison index')}
            >
              <span>
                {padIndex(activeIndex)} / {totalCount} {t('Index')} ›
              </span>
            </button>
            <a
              href={href(getComparisonUrl(prevComparison.id))}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  selectComparison(prevComparison.id);
                }
              }}
              className="cmp-pill cmp-pill-compact"
              aria-label={t('Previous pairing')}
              title={prevComparison.title}
            >
              <ChevronLeft size={15} aria-hidden="true" />
            </a>
            <a
              href={href(getComparisonUrl(nextComparison.id))}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  selectComparison(nextComparison.id);
                }
              }}
              className="cmp-pill cmp-pill-compact"
              aria-label={t('Next pairing')}
              title={nextComparison.title}
            >
              <ChevronRight size={15} aria-hidden="true" />
            </a>
          </div>
        }
      />

      {/* Editorial Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 flex flex-col gap-5 py-1">
          <div className="space-y-3">
            <p
              className="text-[0.6875rem] uppercase tracking-[0.08em] font-medium"
              style={{ color: 'var(--cmp-ink-3)' }}
            >
              {t('Curriculum · Microstructure Reference · 20 ICT Pairings')}
            </p>
            <h1 className="cmp-h1">
              {isHubRoute ? t('ICT & Smart Money Concept Comparison Matrix') : t(comparison.title)}
            </h1>
            <p className="text-base leading-relaxed max-w-2xl" style={{ color: 'var(--cmp-ink-2)' }}>
              {t(
                'Pinpoint the exact structural line between setups that look alike on the surface—body close vs. wick, sweep vs. breakout, continuation vs. polarity flip—across 20 curriculum-grounded pairings.',
              )}
            </p>
          </div>

          {/* 5-Track Filter Pills */}
          <div className="flex flex-wrap gap-2" role="group" aria-label={t('Filter by curriculum track')}>
            {TRACK_META.map((tr) => (
              <button
                key={tr.id}
                type="button"
                className="cmp-pill"
                aria-pressed={activeTrack === tr.id}
                onClick={() => setActiveTrack(tr.id)}
              >
                {t(tr.label)}
              </button>
            ))}
          </div>
        </div>

        {/* Desk Reference Spec Card */}
        <aside className="lg:col-span-4 cmp-card p-5 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-2 text-[0.6875rem] uppercase tracking-[0.08em] font-medium">
            <span style={{ color: 'var(--cmp-ink-3)' }}>
              {t('Desk Reference Spec')}
            </span>
            <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--cmp-bull-ink)' }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 'var(--cmp-bull)' }} aria-hidden="true" />
              {t('Live Interactive')}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="cmp-inset p-3 text-center">
              <div className="text-lg font-semibold cmp-tabular" style={{ color: 'var(--cmp-ink)' }}>
                {orderedComparisons.length}
              </div>
              <div className="text-[0.6875rem] uppercase tracking-[0.06em] font-medium" style={{ color: 'var(--cmp-ink-3)' }}>
                {t('Pairings')}
              </div>
            </div>
            <div className="cmp-inset p-3 text-center">
              <div className="text-lg font-semibold cmp-tabular" style={{ color: 'var(--cmp-ink)' }}>
                4
              </div>
              <div className="text-[0.6875rem] uppercase tracking-[0.06em] font-medium" style={{ color: 'var(--cmp-ink-3)' }}>
                {t('Tracks')}
              </div>
            </div>
            <div className="cmp-inset p-3 text-center">
              <div className="text-lg font-semibold cmp-tabular" style={{ color: 'var(--cmp-bull-ink)' }}>
                0px
              </div>
              <div className="text-[0.6875rem] uppercase tracking-[0.06em] font-medium" style={{ color: 'var(--cmp-ink-3)' }}>
                {t('Sharp SVG')}
              </div>
            </div>
          </div>

          <a
            href={isHubRoute ? '#compare-directory' : '#microstructure-lab'}
            className="cmp-btn-primary cmp-btn-hero w-full justify-between"
          >
            <span>
              {isHubRoute ? t('Browse all 20 comparisons') : `${t('Inspect')} ${t(shortPairName)} ${t('Live')}`}
            </span>
            <span aria-hidden="true">→</span>
          </a>

          <div className="flex items-center justify-between gap-3 text-xs">
            <span style={{ color: 'var(--cmp-ink-3)' }}>
              {t('Press')} <kbd className="font-mono px-1.5 py-0.5 rounded bg-black/5">/</kbd> {t('to jump pairs')}
            </span>
            <a href="#compare-methodology" className="cmp-link text-xs">
              {t('Methodology')} ›
            </a>
          </div>
        </aside>
      </section>

      {/* Mobile Index Trigger */}
      <div className="lg:hidden flex items-center justify-between gap-3">
        <button type="button" onClick={openQuickJump} className="cmp-pill w-full justify-between py-2.5 px-4">
          <span className="flex items-center gap-2">
            <ListFilter size={15} aria-hidden="true" />
            <span>{t('Browse 20 Pairings')}</span>
          </span>
          <span className="cmp-tabular text-xs" style={{ color: 'var(--cmp-ink-3)' }}>
            {padIndex(activeIndex)} / {totalCount} ›
          </span>
        </button>
      </div>

      {isHubRoute ? (
        <section id="compare-directory" className="space-y-6">
          <div className="cmp-card p-5 sm:p-6 space-y-4">
            <div className="space-y-1">
              <h2 className="cmp-h2">{t('Side-by-Side Comparison Directory')}</h2>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--cmp-ink-2)' }}>
                {t('Choose a pairing below to inspect its structural distinction, specification table, invalidation rule, and 10-second tape check.')}
              </p>
            </div>
            <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={t('Comparison directory table')}>
              <table className="cmp-table w-full text-sm">
                <thead>
                  <tr>
                    <th scope="col">{t('Pairing')}</th>
                    <th scope="col">{t('Track')}</th>
                    <th scope="col">{t('Key Operational Distinction')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSidebarGroups.flatMap((group) =>
                    group.items.map(({ item }) => (
                      <tr key={item.id}>
                        <th scope="row" className="text-start font-medium">
                          <a href={href(getComparisonUrl(item.id))} className="cmp-link">
                            {t(item.title)}
                          </a>
                        </th>
                        <td>{t(group.label)}</td>
                        <td>{cleanArrows(t(item.keyDifference))}</td>
                      </tr>
                    )),
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <details id="compare-methodology" className="cmp-card cmp-methodology">
            <summary className="cursor-pointer flex items-center justify-between gap-4">
              <span className="text-[0.6875rem] uppercase tracking-[0.08em] font-medium" style={{ color: 'var(--cmp-ink-3)' }}>
                {t('Methodology & Study Standards')}
              </span>
              <span className="cmp-link text-xs sm:text-sm">{t('Inspect standards')} ›</span>
            </summary>
            <div className="px-6 pb-6 pt-1 space-y-3 text-sm leading-relaxed border-t cmp-divider" style={{ color: 'var(--cmp-ink-2)' }}>
              <p className="pt-3">
                {t(
                  'Every pairing in the LearnSMC Comparison Matrix separates overlapping concepts by structural origin, confirmation criterion, and invalidation boundary. Charts use synthetic 0px Sharp SVG schematics for educational inspection and do not represent live order-book feeds or profit guarantees.',
                )}
              </p>
              <FinancialDisclaimer />
            </div>
          </details>
        </section>
      ) : (
      /* Main 2-Column Workspace */
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sticky Left Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-6">
          <div className="cmp-card p-4 space-y-3.5 max-h-[82vh] flex flex-col">
            <div className="flex items-center justify-between gap-2 px-1">
              <span
                className="text-[0.6875rem] uppercase tracking-[0.08em] font-medium"
                style={{ color: 'var(--cmp-ink-3)' }}
              >
                {t('Comparison Index')}
              </span>
              <a href={href('/tools/compare/')} className="cmp-link text-xs">
                {t('All 20')} ›
              </a>
            </div>

            {hydrated ? (
              <>
                <div className="relative">
                  <Search
                    size={15}
                    aria-hidden="true"
                    className="cmp-search-icon absolute top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: 'var(--cmp-ink-3)' }}
                  />
                  <input
                    type="search"
                    value={sidebarQuery}
                    onChange={(e) => setSidebarQuery(e.target.value)}
                    placeholder={t('Filter pairings...')}
                    aria-label={t('Filter pairings')}
                    className="cmp-input"
                  />
                </div>

                <nav aria-label={t('Concept pairings index')} className="cmp-sidebar-scroll overflow-y-auto space-y-4 pe-1">
                  {filteredSidebarGroups.map((group) => (
                    <div key={group.track} className="space-y-1">
                      <div
                        className="px-2.5 text-[0.6875rem] uppercase tracking-[0.06em] font-medium"
                        style={{ color: 'var(--cmp-ink-3)' }}
                      >
                        {t(group.label)}
                      </div>
                      <ul className="space-y-0.5">
                        {group.items.map(({ item, index }) => {
                          const isCurrent = item.id === comparison.id;
                          return (
                            <li key={item.id}>
                              <a
                                href={href(getComparisonUrl(item.id))}
                                aria-current={isCurrent ? 'page' : undefined}
                                onClick={(e) => {
                                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                                    e.preventDefault();
                                    selectComparison(item.id);
                                  }
                                }}
                                className="cmp-sidebar-row"
                              >
                                <span className="cmp-sidebar-idx">{padIndex(index)}</span>
                                <span>{t(item.shortTitle || item.title)}</span>
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </nav>
              </>
            ) : (
              <nav aria-label={t('Related pairings')} className="space-y-3">
                <ul className="space-y-1">
                  <li>
                    <a href={href(getComparisonUrl(prevComparison.id))} className="cmp-sidebar-row">
                      <span className="cmp-sidebar-idx">←</span>
                      <span>{t(prevComparison.shortTitle || prevComparison.title)}</span>
                    </a>
                  </li>
                  <li>
                    <a href={href(getComparisonUrl(nextComparison.id))} className="cmp-sidebar-row">
                      <span className="cmp-sidebar-idx">→</span>
                      <span>{t(nextComparison.shortTitle || nextComparison.title)}</span>
                    </a>
                  </li>
                  {sameTrackPairings.map(({ item, index }) => (
                    <li key={item.id}>
                      <a href={href(getComparisonUrl(item.id))} className="cmp-sidebar-row">
                        <span className="cmp-sidebar-idx">{padIndex(index)}</span>
                        <span>{t(item.shortTitle || item.title)}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
        </aside>

        {/* Main Detail Column */}
        <div key={comparison.id} className="cmp-tab-panel lg:col-span-9 space-y-6">
          {/* Open Editorial Pairing Header (Directly on Page Ground — Not a Card) */}
          <div className="space-y-2.5 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className="text-[0.6875rem] uppercase tracking-[0.08em] font-medium cmp-tabular flex items-center gap-2"
              >
                <span style={{ color: 'var(--cmp-link)' }}>
                  {t(TRACK_LABELS[comparison.track || 'pd-arrays'])}
                </span>
                <span style={{ color: 'var(--cmp-ink-3)' }}>·</span>
                <span style={{ color: 'var(--cmp-ink-3)' }}>
                  {t('PLATE')} {padIndex(activeIndex)} / {totalCount}
                </span>
              </div>
              <a href="#tape-check" className="cmp-link text-xs">
                {t('Jump to 10-Sec Tape Check')} ›
              </a>
            </div>
            <h2 className="cmp-h2 text-2xl sm:text-[1.75rem]">
              {isHubRoute ? t(comparison.title) : t('Key Operational Distinction')}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed max-w-3xl" style={{ color: 'var(--cmp-ink-2)' }}>
              {cleanArrows(t(comparison.keyDifference))}
            </p>
          </div>

          {/* Interactive Microstructure Lab */}
          <CompareMicrostructureLab comparison={comparison} />

          {/* Unified Structural Specification Matrix */}
          <section className="cmp-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div
                  className="text-[0.6875rem] uppercase tracking-[0.08em] font-medium"
                  style={{ color: 'var(--cmp-ink-3)' }}
                >
                  {t('Attribute Breakdown')}
                </div>
                <h2 className="cmp-h2">{t('Structural Specification Matrix')}</h2>
              </div>

              <div
                className="cmp-seg-track"
                data-index={matrixMode === 'all' ? '0' : '1'}
                role="group"
                aria-label={t('Matrix row filter')}
              >
                <span className="cmp-seg-thumb" aria-hidden="true" />
                <button
                  type="button"
                  className="cmp-seg-btn"
                  aria-pressed={matrixMode === 'all'}
                  onClick={() => setMatrixMode('all')}
                >
                  {t('All Dimensions')}
                </button>
                <button
                  type="button"
                  className="cmp-seg-btn"
                  aria-pressed={matrixMode === 'diff'}
                  onClick={() => setMatrixMode('diff')}
                >
                  {t('Differences Only')}
                </button>
              </div>
            </div>

            <div
              className="overflow-x-auto"
              tabIndex={0}
              role="region"
              aria-label={t('Comparison specification table')}
            >
              <table className="cmp-table w-full text-sm">
                <caption className="sr-only">
                  {t(comparison.title)}: {t('Structural Specification Matrix')}
                </caption>
                <thead>
                  <tr>
                    <th
                      scope="col"
                      className="w-1/5 text-[0.6875rem] uppercase tracking-[0.06em] font-medium"
                      style={{ color: 'var(--cmp-ink-3)' }}
                    >
                      {t('Dimension')}
                    </th>
                    <th
                      scope="col"
                      className="w-2/5 text-[0.6875rem] uppercase tracking-[0.06em] font-medium"
                      style={{ color: 'var(--cmp-ink-2)' }}
                    >
                      {t(comparison.conceptA.name)}
                    </th>
                    <th
                      scope="col"
                      className="w-2/5 text-[0.6875rem] uppercase tracking-[0.06em] font-medium"
                      style={{ color: 'var(--cmp-ink-2)' }}
                    >
                      {t(comparison.conceptB.name)}
                    </th>
                  </tr>
                </thead>
                <tbody key={matrixMode} className="cmp-tab-panel">
                  {visibleSpecRows.map((row) => (
                    <tr key={row.dimension}>
                      <th scope="row" className="font-semibold" style={{ color: 'var(--cmp-ink)' }}>
                        {t(row.dimension)}
                      </th>
                      <td style={{ color: 'var(--cmp-ink-2)' }}>{cleanArrows(t(row.conceptAValue))}</td>
                      <td style={{ color: 'var(--cmp-ink-2)' }}>{cleanArrows(t(row.conceptBValue))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Paired Execution Plates */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="cmp-card p-5 sm:p-6 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-[0.6875rem] uppercase tracking-[0.08em] font-medium"
                  style={{ color: 'var(--cmp-bull-ink)' }}
                >
                  {t('Desk Execution Rule')}
                </span>
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: 'var(--cmp-bull)' }}
                  aria-hidden="true"
                />
              </div>
              <h3 className="text-base font-semibold" style={{ color: 'var(--cmp-ink)' }}>
                {t('Confirmation & Entry Protocol')}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--cmp-ink-2)' }}>
                {cleanArrows(t(comparison.decisionRule))}
              </p>
            </div>

            <div className="cmp-card p-5 sm:p-6 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-[0.6875rem] uppercase tracking-[0.08em] font-medium"
                  style={{ color: 'var(--cmp-red-ink)' }}
                >
                  {t('Common Retail Trap')}
                </span>
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: 'var(--cmp-red)' }}
                  aria-hidden="true"
                />
              </div>
              <h3 className="text-base font-semibold" style={{ color: 'var(--cmp-ink)' }}>
                {t('Misread & Premature Invalidation')}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--cmp-ink-2)' }}>
                {cleanArrows(t(comparison.commonConfusion))}
              </p>
            </div>
          </section>

          {/* 10-Second Tape Check Drill */}
          <section id="tape-check" className="cmp-card p-5 sm:p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div
                  className="text-[0.6875rem] uppercase tracking-[0.08em] font-medium"
                  style={{ color: 'var(--cmp-ink-3)' }}
                >
                  {t('10-Second Tape Check')}
                </div>
                <h3 className="cmp-h2 text-lg sm:text-xl">{t('Verify Your Structural Read')}</h3>
              </div>
              <span
                className="text-xs cmp-tabular font-medium shrink-0 pt-1"
                style={{ color: 'var(--cmp-ink-3)' }}
              >
                {t('Score')}: {drillScore.correct} / {drillScore.total}
              </span>
            </div>

            <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--cmp-ink)' }}>
              {t(tapeCheck.prompt)}
            </p>

            <div className="flex flex-wrap gap-2.5">
              {tapeCheck.options.map((opt, idx) => {
                const isPicked = selectedAnswer === idx;
                const isRight = idx === tapeCheck.correctIndex;
                let statusCls = '';
                if (selectedAnswer !== null) {
                  if (isRight) statusCls = 'cmp-status-bull';
                  else if (isPicked) statusCls = 'cmp-status-red';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleAnswer(idx)}
                    disabled={selectedAnswer !== null}
                    className={`cmp-quiz-opt ${statusCls}`}
                  >
                    {t(opt)}
                  </button>
                );
              })}
            </div>

            {selectedAnswer !== null && (
              <div
                className={`p-4 rounded-xl text-sm leading-relaxed ${
                  selectedAnswer === tapeCheck.correctIndex ? 'cmp-status-bull' : 'cmp-status-red'
                }`}
              >
                <strong className="me-1.5">
                  {selectedAnswer === tapeCheck.correctIndex ? t('Correct:') : t('Review:')}
                </strong>
                <span>{cleanArrows(t(tapeCheck.explanation))}</span>
              </div>
            )}

            <div className="pt-4 border-t cmp-divider flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => selectComparison(nextComparison.id)}
                  className="cmp-link"
                >
                  {t('Next scenario')} ›
                </button>
                {comparison.relatedChapters?.length ? (
                  <span className="text-xs" style={{ color: 'var(--cmp-ink-3)' }}>
                    {t('Related Chapters')}:
                  </span>
                ) : null}
                {comparison.relatedChapters?.map((ch) => (
                  <a
                    key={ch.slug}
                    href={href(`/learn/${ch.slug}/`)}
                    className="cmp-link text-xs sm:text-sm"
                  >
                    {t(ch.label)} ›
                  </a>
                ))}
              </div>

              <a
                href={href(getComparisonUrl(nextComparison.id))}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    selectComparison(nextComparison.id);
                  }
                }}
                className="cmp-btn-primary"
              >
                {t('Next Pairing')}: {t(nextShortName)} →
              </a>
            </div>
          </section>

          {/* Collapsible Methodology Colophon */}
          <details id="compare-methodology" className="cmp-card cmp-methodology">
            <summary className="cursor-pointer flex items-center justify-between gap-4">
              <span
                className="text-[0.6875rem] uppercase tracking-[0.08em] font-medium"
                style={{ color: 'var(--cmp-ink-3)' }}
              >
                {t('Methodology & Study Standards')}
              </span>
              <span className="cmp-link text-xs sm:text-sm">
                {t('Inspect standards')} ›
              </span>
            </summary>
            <div className="px-6 pb-6 pt-1 space-y-3 text-sm leading-relaxed border-t cmp-divider" style={{ color: 'var(--cmp-ink-2)' }}>
              <p className="pt-3">
                {t(
                  'Every pairing in the LearnSMC Comparison Matrix separates overlapping concepts by structural origin, confirmation criterion, and invalidation boundary. Charts use synthetic 0px Sharp SVG schematics for educational inspection and do not represent live order-book feeds or profit guarantees.',
                )}
              </p>
              <FinancialDisclaimer />
            </div>
          </details>
        </div>
      </div>
      )}

      {/* Quick-Jump Modal */}
      {hydrated && (
      <dialog
        ref={dialogRef}
        {...({ closedby: 'any' } as any)}
        aria-labelledby="cmp-quickjump-title"
        className="cmp-dialog"
      >
        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 id="cmp-quickjump-title" className="text-base font-semibold" style={{ color: 'var(--cmp-ink)' }}>
              {t('Jump to Comparison Pairing')} ({orderedComparisons.length})
            </h2>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="cmp-pill cmp-pill-compact"
              aria-label={t('Close')}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="relative">
            <Search
              size={15}
              aria-hidden="true"
              className="cmp-search-icon absolute top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--cmp-ink-3)' }}
            />
            <input
              ref={modalInputRef}
              type="search"
              value={modalQuery}
              onChange={(e) => setModalQuery(e.target.value)}
              placeholder={t('Search all 20 pairings (e.g. IFVG, Breaker, Silver Bullet)...')}
              aria-label={t('Search all 20 pairings')}
              className="cmp-input"
            />
          </div>

          <div className="cmp-sidebar-scroll max-h-[48vh] overflow-y-auto space-y-1 pe-1">
            {modalResults.map(({ item, index }) => (
              <a
                key={item.id}
                href={href(getComparisonUrl(item.id))}
                aria-current={item.id === comparison.id ? 'page' : undefined}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    selectComparison(item.id);
                  }
                }}
                className="cmp-sidebar-row"
              >
                <span className="cmp-sidebar-idx">{padIndex(index)}</span>
                <span className="flex-1">{t(item.title)}</span>
                <span className="text-[0.6875rem]" style={{ color: 'var(--cmp-ink-3)' }}>
                  {t(TRACK_LABELS[item.track || 'pd-arrays'])}
                </span>
              </a>
            ))}
          </div>
        </div>
      </dialog>
      )}
    </div>
  );
};

export default CompareView;
