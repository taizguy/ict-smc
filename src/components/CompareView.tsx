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

const TRACK_META: { id: 'all' | CompareTrackId; label: string; count?: number }[] = [
  { id: 'all', label: 'All 40 Pairings' },
  { id: 'pd-arrays', label: 'PD Arrays & Imbalances (11)' },
  { id: 'structure-liquidity', label: 'Structure & Liquidity (9)' },
  { id: 'execution-models', label: 'Execution & Entry Models (10)' },
  { id: 'time-narrative', label: 'Time, Sessions & Narrative (6)' },
  { id: 'markets-management', label: 'Markets & Trade Management (4)' },
];

const TRACK_LABELS: Record<CompareTrackId, string> = {
  'pd-arrays': 'PD Arrays & Imbalances',
  'structure-liquidity': 'Structure & Liquidity',
  'execution-models': 'Execution & Entry Models',
  'time-narrative': 'Time, Sessions & Narrative',
  'markets-management': 'Markets & Trade Management',
};

function defaultSpecRows(c: ConceptComparison) {
  return [
    {
      dimension: 'Definition',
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
      `Both terms describe identical chart events with no invalidation difference.`,
    ],
    correctIndex: 0,
    explanation: c.decisionRule,
  };
}

export const CompareView: React.FC<CompareViewProps> = ({
  initialComparisonSlug,
}) => {
  const { t, href } = useTranslation();

  const resolvedComparison = initialComparisonSlug
    ? conceptComparisons.find(
        (c) => getComparisonSlug(c.id) === initialComparisonSlug || c.id === initialComparisonSlug,
      )
    : conceptComparisons[0];

  const [selectedComparisonId, setSelectedComparisonId] = useState<string>(
    resolvedComparison ? resolvedComparison.id : conceptComparisons[0].id,
  );
  const [activeTrack, setActiveTrack] = useState<'all' | CompareTrackId>('all');
  const [sidebarQuery, setSidebarQuery] = useState('');
  const [modalQuery, setModalQuery] = useState('');
  const [matrixMode, setMatrixMode] = useState<'all' | 'diff'>('all');

  // Tape Check Drill state
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [drillScore, setDrillScore] = useState({ correct: 0, total: 0 });

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const modalInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (initialComparisonSlug) {
      const match = conceptComparisons.find(
        (c) => getComparisonSlug(c.id) === initialComparisonSlug || c.id === initialComparisonSlug,
      );
      if (match && match.id !== selectedComparisonId) {
        setSelectedComparisonId(match.id);
        setSelectedAnswer(null);
      }
    }
  }, [initialComparisonSlug]);

  const activeIndex = Math.max(
    0,
    conceptComparisons.findIndex((c) => c.id === selectedComparisonId),
  );
  const comparison = conceptComparisons[activeIndex] || conceptComparisons[0];
  const comparisonSlug = getComparisonSlug(comparison.id);
  const isHubRoute = !initialComparisonSlug;
  const canonicalPath = isHubRoute ? '/tools/compare/' : `/tools/compare/${comparisonSlug}/`;

  const prevComparison =
    conceptComparisons[(activeIndex - 1 + conceptComparisons.length) % conceptComparisons.length];
  const nextComparison =
    conceptComparisons[(activeIndex + 1) % conceptComparisons.length];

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

  // Global `/` shortcut for Quick-Jump Modal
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

  // Mandatory closedby="any" fallback for Safari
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
    const trackOrder: CompareTrackId[] = [
      'pd-arrays',
      'structure-liquidity',
      'execution-models',
      'time-narrative',
      'markets-management',
    ];
    return trackOrder
      .filter((tr) => activeTrack === 'all' || activeTrack === tr)
      .map((tr) => {
        const items = conceptComparisons
          .map((c, idx) => ({ item: c, index: idx }))
          .filter(({ item }) => (item.track || 'pd-arrays') === tr)
          .filter(({ item }) => {
            if (!q) return true;
            return (
              item.title.toLowerCase().includes(q) ||
              item.conceptA.name.toLowerCase().includes(q) ||
              item.conceptB.name.toLowerCase().includes(q)
            );
          });
        return { track: tr, label: TRACK_LABELS[tr], items };
      })
      .filter((g) => g.items.length > 0);
  }, [activeTrack, sidebarQuery]);

  const modalResults = useMemo(() => {
    const q = modalQuery.trim().toLowerCase();
    return conceptComparisons
      .map((c, idx) => ({ item: c, index: idx }))
      .filter(({ item }) => {
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.conceptA.name.toLowerCase().includes(q) ||
          item.conceptB.name.toLowerCase().includes(q)
        );
      });
  }, [modalQuery]);

  const allSpecRows = comparison.specRows?.length ? comparison.specRows : defaultSpecRows(comparison);
  const visibleSpecRows =
    matrixMode === 'diff' ? allSpecRows.filter((r) => r.diff) : allSpecRows;

  const tapeCheck = comparison.tapeCheck || defaultTapeCheck(comparison);
  const padIndex = (i: number) => String(i + 1).padStart(2, '0');
  const totalCount = String(conceptComparisons.length).padStart(2, '0');
  const shortPairName = comparison.shortTitle || comparison.title.split(':')[0];

  const handleAnswer = (idx: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(idx);
    setDrillScore((prev) => ({
      correct: prev.correct + (idx === tapeCheck.correctIndex ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  return (
    <div className="compare-matrix-shell space-y-6">
      <SEO
        title={
          isHubRoute
            ? 'Concept Comparison Matrix — 40 SMC & ICT Pairings | LearnSMC'
            : `${comparison.title} — Compare Matrix | LearnSMC`
        }
        description={
          isHubRoute
            ? 'Side-by-side technical contrast of 40 Smart Money & ICT pairings across PD Arrays, Structure, Execution Models, Time, and Markets.'
            : `Key Difference: ${comparison.keyDifference} Side-by-side comparison of ${comparison.conceptA.name} and ${comparison.conceptB.name}.`
        }
        path={canonicalPath}
        canonicalPath={canonicalPath}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Practice Lab', path: '/tools/' },
          { name: 'Compare Matrix', path: '/tools/compare/' },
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
            'Comparative matrix contrasting 40 overlapping and commonly confused Smart Money Concepts.',
          educationalUse: 'Technical definition disambiguation and execution rules',
          provider: {
            '@type': 'Organization',
            name: 'LearnSMC',
            url: 'https://learnsmc.xyz/',
          },
        }}
      />

      {/* Practice Lab Sub-Bar (Preserves All Tools + 9-Tool Switcher, adds Index & Prev/Next) */}
      <WorkbenchHeader
        activeTool="compare"
        heading=""
        hideHeading
        extraControls={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openQuickJump}
              className="cmp-pill cmp-tabular"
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
              className="cmp-pill px-2.5"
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
              className="cmp-pill px-2.5"
              aria-label={t('Next pairing')}
              title={nextComparison.title}
            >
              <ChevronRight size={15} aria-hidden="true" />
            </a>
          </div>
        }
      />

      {/* Editorial Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 flex flex-col justify-between gap-5 py-1">
          <div className="space-y-3">
            <p
              className="text-xs uppercase tracking-[0.14em] font-semibold"
              style={{ color: 'var(--cmp-ink-3)' }}
            >
              {t('Practice Lab · Desk Reference')}
            </p>
            <h1 className="cmp-h1">
              {isHubRoute ? t('ICT & Smart Money Concept Comparison Matrix') : t(comparison.title)}
            </h1>
            <p className="text-base leading-relaxed max-w-2xl" style={{ color: 'var(--cmp-ink-2)' }}>
              {t(
                'Dissect subtle structural distinctions, invalidation boundaries, and execution roles across 40 curriculum-grounded pairings.',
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
        <aside className="lg:col-span-4 cmp-card p-5 flex flex-col justify-between gap-4">
          <div className="grid grid-cols-3 gap-2.5">
            <div className="cmp-inset p-3 text-center">
              <div className="text-lg font-semibold cmp-tabular" style={{ color: 'var(--cmp-ink)' }}>
                {conceptComparisons.length}
              </div>
              <div className="text-[0.6875rem]" style={{ color: 'var(--cmp-ink-2)' }}>
                {t('Pairings')}
              </div>
            </div>
            <div className="cmp-inset p-3 text-center">
              <div className="text-lg font-semibold cmp-tabular" style={{ color: 'var(--cmp-ink)' }}>
                5
              </div>
              <div className="text-[0.6875rem]" style={{ color: 'var(--cmp-ink-2)' }}>
                {t('Tracks')}
              </div>
            </div>
            <div className="cmp-inset p-3 text-center">
              <div className="text-lg font-semibold cmp-tabular" style={{ color: 'var(--cmp-ink)' }}>
                0px
              </div>
              <div className="text-[0.6875rem]" style={{ color: 'var(--cmp-ink-2)' }}>
                {t('Alltra SVG')}
              </div>
            </div>
          </div>

          <a href="#microstructure-lab" className="cmp-btn-primary w-full">
            {t('Inspect')} {shortPairName} {t('Live')} →
          </a>

          <div className="flex items-center justify-between gap-3 text-xs pt-1">
            <span style={{ color: 'var(--cmp-ink-3)' }}>
              {t('Press')} <kbd className="font-mono px-1.5 py-0.5 rounded bg-black/5">/</kbd> {t('to jump pairs')}
            </span>
            <a href="#compare-methodology" className="cmp-link text-xs">
              {t('Methodology')} ›
            </a>
          </div>
        </aside>
      </section>

      {/* Mobile Index Trigger (below lg) */}
      <div className="lg:hidden flex items-center justify-between gap-3">
        <button type="button" onClick={openQuickJump} className="cmp-pill w-full justify-between py-2.5 px-4">
          <span className="flex items-center gap-2">
            <ListFilter size={15} aria-hidden="true" />
            <span>{t('Browse 40 Pairings')}</span>
          </span>
          <span className="cmp-tabular text-xs" style={{ color: 'var(--cmp-ink-3)' }}>
            {padIndex(activeIndex)} / {totalCount} ›
          </span>
        </button>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sticky Left Sidebar (Desktop) */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-6">
          <div className="cmp-card p-4 space-y-3 max-h-[82vh] flex flex-col">
            <div className="relative">
              <Search
                size={15}
                aria-hidden="true"
                className="absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: 'var(--cmp-ink-3)' }}
              />
              <input
                type="search"
                value={sidebarQuery}
                onChange={(e) => setSidebarQuery(e.target.value)}
                placeholder={t('Filter pairings...')}
                aria-label={t('Filter pairings')}
                className="cmp-input ps-9"
              />
            </div>

            <nav aria-label={t('Concept pairings index')} className="overflow-y-auto space-y-4 pe-1">
              {filteredSidebarGroups.map((group) => (
                <div key={group.track} className="space-y-1">
                  <div
                    className="px-2.5 text-[0.6875rem] uppercase tracking-wider font-semibold"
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
          </div>
        </aside>

        {/* Main Detail Column */}
        <div className="lg:col-span-9 space-y-6">
          {/* Active Pairing Header Card */}
          <div className="cmp-card p-5 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="text-xs uppercase tracking-wider font-semibold cmp-tabular"
                style={{ color: 'var(--cmp-ink-3)' }}
              >
                {padIndex(activeIndex)} · {t(TRACK_LABELS[comparison.track || 'pd-arrays'])}
              </span>
              <span className="cmp-pill text-xs">
                {t('Side-by-Side Analysis')}
              </span>
            </div>
            <h2 className="cmp-h2">{isHubRoute ? t(comparison.title) : t('Key Operational Distinction')}</h2>
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--cmp-ink-2)' }}>
              {t(comparison.keyDifference)}
            </p>
          </div>

          {/* Interactive Microstructure Lab */}
          <CompareMicrostructureLab comparison={comparison} />

          {/* Unified Structural Specification Matrix */}
          <section className="cmp-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="cmp-h2">{t('Structural Specification Matrix')}</h2>
              <div className="cmp-seg" role="group" aria-label={t('Matrix row filter')}>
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
                    <th scope="col" className="w-1/5 font-semibold" style={{ color: 'var(--cmp-ink-3)' }}>
                      {t('Dimension')}
                    </th>
                    <th scope="col" className="w-2/5 font-semibold" style={{ color: 'var(--cmp-ink)' }}>
                      {t(comparison.conceptA.name)}
                    </th>
                    <th scope="col" className="w-2/5 font-semibold" style={{ color: 'var(--cmp-ink)' }}>
                      {t(comparison.conceptB.name)}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visibleSpecRows.map((row) => (
                    <tr key={row.dimension}>
                      <th scope="row" className="font-semibold" style={{ color: 'var(--cmp-ink-2)' }}>
                        {t(row.dimension)}
                      </th>
                      <td style={{ color: 'var(--cmp-ink)' }}>{t(row.conceptAValue)}</td>
                      <td style={{ color: 'var(--cmp-ink)' }}>{t(row.conceptBValue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Paired Execution Plates */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="cmp-card p-5 sm:p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: 'var(--cmp-bull)' }}
                  aria-hidden="true"
                />
                <h3 className="text-base font-semibold" style={{ color: 'var(--cmp-ink)' }}>
                  {t('Desk Execution Rule')}
                </h3>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--cmp-ink-2)' }}>
                {t(comparison.decisionRule)}
              </p>
            </div>

            <div className="cmp-card p-5 sm:p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: 'var(--cmp-red)' }}
                  aria-hidden="true"
                />
                <h3 className="text-base font-semibold" style={{ color: 'var(--cmp-ink)' }}>
                  {t('Common Retail Trap')}
                </h3>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--cmp-ink-2)' }}>
                {t(comparison.commonConfusion)}
              </p>
            </div>
          </section>

          {/* 10-Second Tape Check Drill & Related Chapters */}
          <section className="cmp-card p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="text-xs uppercase tracking-wider font-semibold" style={{ color: 'var(--cmp-ink-3)' }}>
                  {t('10-Second Tape Check')}
                </div>
                <h3 className="text-base font-semibold" style={{ color: 'var(--cmp-ink)' }}>
                  {t(tapeCheck.prompt)}
                </h3>
              </div>
              <span className="cmp-pill cmp-tabular text-xs">
                {t('Score')}: {drillScore.correct} / {drillScore.total}
              </span>
            </div>

            <div className="space-y-2">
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
                    className={`w-full text-start px-4 py-3 rounded-xl text-sm transition-colors cursor-pointer ${
                      statusCls || 'cmp-inset hover:opacity-90'
                    }`}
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
                <span>{t(tapeCheck.explanation)}</span>
              </div>
            )}

            <div className="pt-3 border-t cmp-divider flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => selectComparison(nextComparison.id)}
                  className="cmp-link"
                >
                  {t('Next scenario')} ›
                </button>
                {comparison.relatedChapters?.map((ch) => (
                  <a
                    key={ch.slug}
                    href={href(`/learn/${ch.slug}/`)}
                    className="cmp-link"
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
                {t('Next Pairing')} →
              </a>
            </div>
          </section>

          {/* Collapsible Methodology Colophon */}
          <details id="compare-methodology" className="cmp-card p-5 sm:p-6 space-y-3">
            <summary className="cursor-pointer font-semibold text-sm" style={{ color: 'var(--cmp-ink)' }}>
              {t('Comparison Methodology & Study Standards')}
            </summary>
            <div className="pt-3 space-y-3 text-sm leading-relaxed" style={{ color: 'var(--cmp-ink-2)' }}>
              <p>
                {t(
                  'Every pairing in the LearnSMC Comparison Matrix separates overlapping concepts by structural origin, confirmation criterion, and invalidation boundary. Charts use synthetic 0px Alltra-style schematics for educational inspection and do not represent live order-book feeds or profit guarantees.',
                )}
              </p>
              <FinancialDisclaimer />
            </div>
          </details>
        </div>
      </div>

      {/* Quick-Jump Modal (Native <dialog closedby="any"> + Safari fallback) */}
      <dialog
        ref={dialogRef}
        {...({ closedby: 'any' } as any)}
        aria-labelledby="cmp-quickjump-title"
        className="cmp-dialog"
      >
        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 id="cmp-quickjump-title" className="text-base font-semibold" style={{ color: 'var(--cmp-ink)' }}>
              {t('Jump to Comparison Pairing')} ({conceptComparisons.length})
            </h2>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="cmp-pill px-2.5 py-1.5"
              aria-label={t('Close')}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="relative">
            <Search
              size={15}
              aria-hidden="true"
              className="absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--cmp-ink-3)' }}
            />
            <input
              ref={modalInputRef}
              type="search"
              value={modalQuery}
              onChange={(e) => setModalQuery(e.target.value)}
              placeholder={t('Search all 40 pairings (e.g. IFVG, Breaker, Silver Bullet)...')}
              aria-label={t('Search all 40 pairings')}
              className="cmp-input ps-9"
            />
          </div>

          <div className="max-h-[48vh] overflow-y-auto space-y-1 pe-1">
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
    </div>
  );
};

export default CompareView;
