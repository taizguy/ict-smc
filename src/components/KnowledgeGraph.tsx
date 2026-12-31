import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  KNOWLEDGE_NODES,
  PINNED_TRACE_MODEL_IDS,
} from '../data/knowledgeGraphData';
import type { KnowledgeGraphUrduBundle } from '../data/knowledgeGraphUrdu';
import { useKnowledgeProgress } from '../hooks/useKnowledgeProgress';
import { useTranslation } from '../i18n/TranslationProvider';
import { LiveSessionClock } from './knowledgeGraph/LiveSessionClock';
import { NodeInspector } from './knowledgeGraph/NodeInspector';
import { PipelineCanvas, type WireLens } from './knowledgeGraph/PipelineCanvas';
import { SetupBuilderDrawer } from './knowledgeGraph/SetupBuilderDrawer';

export interface KnowledgeGraphProps {
  initialViewMode?: 'pipeline' | 'network';
  initialStep?: number;
  initialNodeId?: string;
  onSelectConcept: (id: string) => void;
  onNavigateUrl?: (url: string) => void;
}

let cachedUrdu: KnowledgeGraphUrduBundle | null = null;
export function setKnowledgeGraphUrdu(bundle: KnowledgeGraphUrduBundle | null) {
  cachedUrdu = bundle;
}

export const KnowledgeGraph: React.FC<KnowledgeGraphProps> = ({
  initialNodeId,
}) => {
  const { t, href, locale } = useTranslation();
  const isUr = locale === 'ur';

  const [urdu, setUrdu] = useState<KnowledgeGraphUrduBundle | null>(() =>
    isUr ? cachedUrdu : null,
  );

  useEffect(() => {
    if (!isUr) {
      setUrdu(null);
      return;
    }
    if (cachedUrdu) {
      setUrdu(cachedUrdu);
      return;
    }
    let cancelled = false;
    fetch('/data/knowledge-graph-ur.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: KnowledgeGraphUrduBundle | null) => {
        if (!cancelled && data) {
          cachedUrdu = data;
          setUrdu(data);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isUr]);

  const [viewMode, setViewMode] = useState<'pipeline' | 'index'>(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) return 'index';
    return 'pipeline';
  });

  const [scope, setScope] = useState<'core' | 'all'>('core');
  const [wireLens, setWireLens] = useState<WireLens>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [progressOpen, setProgressOpen] = useState(false);
  const [modelsMenuOpen, setModelsMenuOpen] = useState(false);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);

  const hasUrlNode =
    typeof window !== 'undefined' &&
    Boolean(new URLSearchParams(window.location.search).get('node'));

  const [inspectorOpen, setInspectorOpen] = useState<boolean>(hasUrlNode);

  const [selectedId, setSelectedId] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      const qNode = new URLSearchParams(window.location.search).get('node');
      if (qNode && KNOWLEDGE_NODES.some((n) => n.id === qNode)) return qNode;
    }
    if (initialNodeId && KNOWLEDGE_NODES.some((n) => n.id === initialNodeId)) {
      return initialNodeId;
    }
    return null;
  });

  const [traceModelId, setTraceModelId] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      const qTrace = new URLSearchParams(window.location.search).get('trace');
      if (qTrace && KNOWLEDGE_NODES.some((n) => n.id === qTrace && n.stage === 5 && n.recipe)) {
        return qTrace;
      }
    }
    return null;
  });
  const [traceStepIndex, setTraceStepIndex] = useState(0);
  const [tracePlaying, setTracePlaying] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const traceTimerRef = useRef<number | null>(null);

  const {
    getNodeState,
    summary,
    markChapterOpened,
    recordRecall,
    toggleManualMastered,
    resetProgress,
    exportJson,
    importJson,
  } = useKnowledgeProgress();

  // Sync URL query params (?node= and ?trace=) without mutating pathname
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (inspectorOpen && selectedId) params.set('node', selectedId);
    else params.delete('node');

    if (traceModelId) params.set('trace', traceModelId);
    else params.delete('trace');

    const nextQuery = params.toString();
    const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${window.location.hash}`;
    window.history.replaceState({}, '', nextUrl);
  }, [inspectorOpen, selectedId, traceModelId]);

  const activeNode = useMemo(
    () => (selectedId ? KNOWLEDGE_NODES.find((n) => n.id === selectedId) || null : null),
    [selectedId],
  );

  useEffect(() => {
    if (inspectorOpen && activeNode && !activeNode.core && scope === 'core') {
      setScope('all');
    }
  }, [inspectorOpen, activeNode, scope]);

  const traceModel = useMemo(
    () => (traceModelId ? KNOWLEDGE_NODES.find((n) => n.id === traceModelId) || null : null),
    [traceModelId],
  );

  const traceRecipeIds = useMemo(
    () => (traceModel?.recipe ? traceModel.recipe.map((r) => r.nodeId) : null),
    [traceModel],
  );

  useEffect(() => {
    if (!traceRecipeIds) return;
    const hasExtended = traceRecipeIds.some((id) => {
      const n = KNOWLEDGE_NODES.find((node) => node.id === id);
      return n && !n.core;
    });
    if (hasExtended && scope === 'core') setScope('all');
  }, [traceRecipeIds, scope]);

  const clearTimer = useCallback(() => {
    if (traceTimerRef.current !== null) {
      window.clearInterval(traceTimerRef.current);
      traceTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!tracePlaying || !traceRecipeIds || traceRecipeIds.length === 0) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setTracePlaying(false);
      return;
    }
    const id = window.setInterval(() => {
      setTraceStepIndex((prev) => (prev + 1) % traceRecipeIds.length);
    }, 2200);
    traceTimerRef.current = id;
    return () => {
      window.clearInterval(id);
      if (traceTimerRef.current === id) traceTimerRef.current = null;
    };
  }, [tracePlaying, traceRecipeIds]);

  const handleSelectNode = useCallback((id: string) => {
    setSelectedId(id);
    setInspectorOpen(true);
  }, []);

  const handleStartTrace = useCallback((modelId: string) => {
    const model = KNOWLEDGE_NODES.find((n) => n.id === modelId && n.stage === 5 && n.recipe);
    if (!model) return;
    clearTimer();
    setTraceModelId(model.id);
    setTraceStepIndex(0);
    setTracePlaying(false);
    setSelectedId(model.id);
    setInspectorOpen(false);
    setBuilderOpen(false);
    setModelsMenuOpen(false);
  }, [clearTimer]);

  const handleStopTrace = useCallback(() => {
    clearTimer();
    setTracePlaying(false);
    setTraceModelId(null);
    setTraceStepIndex(0);
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search);
      if (p.has('trace')) {
        p.delete('trace');
        const q = p.toString();
        window.history.replaceState({}, '', `${window.location.pathname}${q ? `?${q}` : ''}${window.location.hash}`);
      }
    }
  }, [clearTimer]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (modelsMenuOpen) setModelsMenuOpen(false);
      else if (progressOpen) setProgressOpen(false);
      else if (inspectorOpen) setInspectorOpen(false);
      else if (traceModelId) handleStopTrace();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modelsMenuOpen, progressOpen, inspectorOpen, traceModelId, handleStopTrace]);

  const visibleNodes = useMemo(
    () => (scope === 'core' ? KNOWLEDGE_NODES.filter((n) => n.core) : KNOWLEDGE_NODES),
    [scope],
  );

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return KNOWLEDGE_NODES.filter((n) => {
      const urTitle = urdu?.nodes[n.id]?.title || '';
      const chText = n.chapterNumber ? `ch ${n.chapterNumber}` : '';
      return `${n.title} ${n.shortTitle} ${n.id} ${urTitle} ${chText}`
        .toLowerCase()
        .includes(q);
    }).slice(0, 10);
  }, [searchQuery, urdu]);

  const stage5Models = useMemo(
    () => KNOWLEDGE_NODES.filter((n) => n.stage === 5 && n.recipe && n.recipe.length > 0),
    [],
  );

  const ui = urdu?.ui;
  const statusLabels = useMemo(
    () => ({
      mastered: ui?.statusMastered || 'Mastered',
      in_progress: ui?.statusInProgress || 'In Progress',
      ready: ui?.statusReady || 'Ready',
      unstarted: ui?.statusUnstarted || 'Unstarted',
    }),
    [ui],
  );

  const activeTraceStepObj =
    traceModel?.recipe && traceModel.recipe[traceStepIndex]
      ? traceModel.recipe[traceStepIndex]
      : null;
  const activeTraceStepNode = activeTraceStepObj
    ? KNOWLEDGE_NODES.find((n) => n.id === activeTraceStepObj.nodeId) || null
    : null;
  const activeTraceRationale = activeTraceStepObj
    ? urdu?.nodes[traceModel!.id]?.recipeRationales?.[traceStepIndex] ||
      activeTraceStepObj.rationale
    : '';

  const handleExport = () => {
    const json = exportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'learnsmc-knowledge-progress.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importJson(String(reader.result || ''));
      setImportFeedback(
        ok
          ? ui?.importSuccess || 'Progress imported.'
          : ui?.importError || 'Invalid JSON file.',
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="kg-root">
      <header className="kg-masthead">
        <nav aria-label={t('Breadcrumb')} className="wb-breadcrumb kg-breadcrumb">
          <a href={href('/')}>{t('Home')}</a>
          <span aria-hidden="true">/</span>
          <a href={href('/curriculum/')}>{t('Curriculum')}</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{t('Knowledge Graph')}</span>
        </nav>
        <div className="kg-masthead-top">
          <div className="kg-title-wrap">
            <span className="kg-eyebrow">
              {ui?.eyebrow || 'CURRICULUM PIPELINE · 6 STAGES'}
            </span>
            <h1>{ui?.heading || 'ICT & SMC Knowledge Graph'}</h1>
            <p className="kg-subtitle">
              {ui?.subtitle ||
                'Structured 6-stage learning pipeline from market mechanics and liquidity to PD arrays, timing, entry models, and risk.'}
            </p>
          </div>

          <div className="kg-masthead-actions">
            <LiveSessionClock ur={isUr} sessionLabels={urdu?.sessions} />

            <div className="kg-progress-wrap">
              <button
                type="button"
                className="kg-pill-secondary"
                aria-expanded={progressOpen}
                onClick={() => setProgressOpen((v) => !v)}
              >
                <span className="kg-dot is-mastered" aria-hidden="true" />
                <span>{ui?.progressBtn || 'Progress'}</span>
                <bdi dir="ltr" className="kg-mono-num">
                  {summary.masteredCount}/{summary.totalCount}
                </bdi>
              </button>

              {progressOpen && (
                <div
                  className="kg-popover"
                  role="dialog"
                  aria-label={ui?.progressTitle || 'Unified Progress'}
                >
                  <div className="kg-popover-head">
                    <strong>{ui?.progressTitle || 'Unified Progress'}</strong>
                    <button
                      type="button"
                      className="kg-popover-close"
                      onClick={() => setProgressOpen(false)}
                      aria-label={ui?.closeBtn || 'Close'}
                    >
                      ×
                    </button>
                  </div>

                  <dl className="kg-progress-stats">
                    {[
                      [ui?.progressMastered || 'Mastered', summary.masteredCount],
                      [ui?.progressInProgress || 'In Progress', summary.inProgressCount],
                      [ui?.progressReady || 'Ready', summary.readyCount],
                      [ui?.progressChapters || 'Chapters Done', `${summary.chaptersCompletedCount}/97`],
                      [ui?.progressChartLab || 'Chart Lab Drills', `${summary.chartLabCount}/24`],
                    ].map(([label, val]) => (
                      <div key={String(label)}>
                        <dt>{label}</dt>
                        <dd><bdi dir="ltr">{val}</bdi></dd>
                      </div>
                    ))}
                  </dl>

                  <div className="kg-popover-actions">
                    <button
                      type="button"
                      className="kg-pill-secondary is-compact"
                      onClick={handleExport}
                    >
                      {ui?.exportJson || 'Export JSON'}
                    </button>
                    <button
                      type="button"
                      className="kg-pill-secondary is-compact"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {ui?.importJson || 'Import JSON'}
                    </button>
                    <button
                      type="button"
                      className="kg-text-link is-danger"
                      onClick={resetProgress}
                    >
                      {ui?.resetKg || 'Reset'}
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/json"
                      className="sr-only"
                      onChange={handleImportFile}
                    />
                  </div>
                  {importFeedback && (
                    <p className="kg-import-msg" role="status">
                      {importFeedback}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="kg-subbar">
          <div className="kg-search-box">
            <label htmlFor="kg-search-input" className="sr-only">
              {ui?.searchLabel || 'Search concepts'}
            </label>
            <input
              id="kg-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={ui?.searchPlaceholder || 'Search concepts (FVG, Silver Bullet...)'}
            />
            {searchQuery.trim() && (
              <div className="kg-search-results" role="listbox">
                {searchMatches.length > 0 ? (
                  searchMatches.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      role="option"
                      aria-selected={m.id === selectedId}
                      onClick={() => {
                        if (!m.core && scope === 'core') setScope('all');
                        handleSelectNode(m.id);
                        setSearchQuery('');
                      }}
                    >
                      <span>{urdu?.nodes[m.id]?.title || m.title}</span>
                      <small>0{m.stage}</small>
                    </button>
                  ))
                ) : (
                  <p className="kg-search-empty">{ui?.noMatches || 'No matching concepts.'}</p>
                )}
              </div>
            )}
          </div>

          <div className="kg-segmented" role="group" aria-label="View mode">
            <button
              type="button"
              aria-pressed={viewMode === 'pipeline'}
              onClick={() => setViewMode('pipeline')}
            >
              {ui?.viewPipeline || 'Pipeline'}
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'index'}
              onClick={() => setViewMode('index')}
            >
              {ui?.viewIndex || 'Index'}
            </button>
          </div>

          <div className="kg-segmented" role="group" aria-label="Curriculum scope">
            <button
              type="button"
              aria-pressed={scope === 'core'}
              onClick={() => setScope('core')}
            >
              {ui?.scopeCore || 'Core Spine'}
            </button>
            <button
              type="button"
              aria-pressed={scope === 'all'}
              onClick={() => setScope('all')}
            >
              {ui?.scopeAll || 'All Topics'}
            </button>
          </div>

          <div className="kg-lens-tabs" role="group" aria-label="Connection filter">
            {(
              [
                ['all', ui?.lensAll || 'All'],
                ['prereq', ui?.lensPrereq || 'Prerequisite'],
                ['combines', ui?.lensCombines || 'Combines'],
                ['confused', ui?.lensConfused || 'Confused'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className="kg-lens-tab"
                aria-pressed={wireLens === key}
                onClick={() => setWireLens(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="kg-trace-bar">
          <span className="kg-trace-label">{ui?.quickTraceLabel || 'Quick Trace:'}</span>
          <div className="kg-trace-chips">
            {PINNED_TRACE_MODEL_IDS.map((mid) => {
              const model = KNOWLEDGE_NODES.find((n) => n.id === mid);
              if (!model) return null;
              const isActive = traceModelId === mid;
              return (
                <button
                  key={mid}
                  type="button"
                  className={`${isActive ? 'kg-pill-primary' : 'kg-pill-secondary'} is-compact`}
                  onClick={() => (isActive ? handleStopTrace() : handleStartTrace(mid))}
                >
                  {urdu?.nodes[mid]?.shortTitle || model.shortTitle}
                </button>
              );
            })}

            <div className="kg-models-menu-wrap">
              <button
                type="button"
                className="kg-pill-secondary is-compact"
                aria-expanded={modelsMenuOpen}
                onClick={() => setModelsMenuOpen((v) => !v)}
              >
                {ui?.allModelsLabel || 'All Models ▾'}
              </button>

              {modelsMenuOpen && (
                <div className="kg-models-popover" role="menu">
                  {stage5Models.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      role="menuitem"
                      className={traceModelId === m.id ? 'is-active' : ''}
                      onClick={() => handleStartTrace(m.id)}
                    >
                      {urdu?.nodes[m.id]?.shortTitle || m.shortTitle}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            className={`${builderOpen ? 'kg-pill-primary' : 'kg-pill-secondary'} is-compact`}
            aria-expanded={builderOpen}
            onClick={() => {
              setModelsMenuOpen(false);
              setBuilderOpen((v) => !v);
            }}
          >
            {ui?.buildSetupBtn || 'Build a Setup'}
          </button>
        </div>
      </header>

      <SetupBuilderDrawer
        open={builderOpen}
        urdu={urdu}
        onClose={() => setBuilderOpen(false)}
        onSelectModel={(id) => {
          handleSelectNode(id);
          setBuilderOpen(false);
        }}
        onTraceModel={handleStartTrace}
      />

      {traceModel && traceRecipeIds && activeTraceStepNode && (
        <div className="kg-caption-bar" role="region" aria-label="Setup Trace Playback">
          <div className="kg-caption-info">
            <span className="kg-step-badge">{traceStepIndex + 1}</span>
            <div>
              <strong>
                {urdu?.nodes[activeTraceStepNode.id]?.shortTitle || activeTraceStepNode.shortTitle}
              </strong>
              <span> — {activeTraceRationale}</span>
            </div>
          </div>

          <div className="kg-caption-controls">
            <span className="kg-caption-count">
              <bdi dir="ltr">
                {traceStepIndex + 1}/{traceRecipeIds.length}
              </bdi>
            </span>
            <button
              type="button"
              className="kg-pill-secondary is-compact"
              onClick={() => {
                const prev = (traceStepIndex - 1 + traceRecipeIds.length) % traceRecipeIds.length;
                setTraceStepIndex(prev);
                setSelectedId(traceRecipeIds[prev]);
              }}
            >
              {ui?.stepCaptionPrev || 'Prev'}
            </button>
            <button
              type="button"
              className="kg-pill-secondary is-compact"
              onClick={() => {
                const next = (traceStepIndex + 1) % traceRecipeIds.length;
                setTraceStepIndex(next);
                setSelectedId(traceRecipeIds[next]);
              }}
            >
              {ui?.stepCaptionNext || 'Next'}
            </button>
            <button
              type="button"
              className="kg-pill-secondary is-compact"
              onClick={() => setTracePlaying((v) => !v)}
            >
              {tracePlaying ? ui?.stepCaptionPause || 'Pause' : ui?.stepCaptionPlay || 'Play'}
            </button>
            <button
              type="button"
              className="kg-pill-secondary is-compact"
              onClick={handleStopTrace}
            >
              {ui?.stepCaptionStop || 'Stop'}
            </button>
          </div>
        </div>
      )}

      <div className="kg-workspace">
        <PipelineCanvas
          nodes={visibleNodes}
          viewMode={viewMode}
          wireLens={wireLens}
          selectedId={selectedId}
          hoveredId={hoveredId}
          traceRecipeIds={traceRecipeIds}
          activeTraceStep={traceStepIndex}
          getNodeState={getNodeState}
          onSelect={handleSelectNode}
          onHover={setHoveredId}
          urdu={urdu}
          statusLabels={statusLabels}
        />
      </div>

      <NodeInspector
        open={inspectorOpen && Boolean(activeNode)}
        node={activeNode || KNOWLEDGE_NODES[0]}
        state={getNodeState(activeNode || KNOWLEDGE_NODES[0])}
        urdu={urdu}
        statusLabels={statusLabels}
        onClose={() => setInspectorOpen(false)}
        onSelectNode={handleSelectNode}
        onStartTrace={handleStartTrace}
        onRecordRecall={recordRecall}
        onToggleManualMastered={toggleManualMastered}
        onMarkChapterOpened={markChapterOpened}
      />
    </div>
  );
};
