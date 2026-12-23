import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  KNOWLEDGE_EDGES,
  STAGES,
  type EdgeType,
  type KnowledgeNode,
  type StageId,
} from '../../data/knowledgeGraphData';
import type { KnowledgeGraphUrduBundle } from '../../data/knowledgeGraphUrdu';
import type { ComputedNodeState } from '../../hooks/useKnowledgeProgress';
import { MicroCandleGlyph } from './MicroCandleGlyph';

export type WireLens = 'all' | EdgeType;

interface PipelineCanvasProps {
  nodes: KnowledgeNode[];
  viewMode: 'pipeline' | 'index';
  wireLens: WireLens;
  selectedId: string | null;
  hoveredId: string | null;
  traceRecipeIds: string[] | null;
  activeTraceStep: number;
  getNodeState: (node: KnowledgeNode) => ComputedNodeState;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  urdu: KnowledgeGraphUrduBundle | null;
  statusLabels: Record<'mastered' | 'in_progress' | 'ready' | 'unstarted', string>;
}

interface WirePath {
  id: string;
  d: string;
  type: EdgeType;
  highlighted: boolean;
  dimmed: boolean;
  isTraceEdge: boolean;
}

function buildGutterElbow(x1: number, y1: number, x2: number, y2: number): string {
  const dy = y2 - y1;
  if (Math.abs(dy) < 2) {
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }
  const midX = (x1 + x2) / 2;
  const dirX = x2 >= x1 ? 1 : -1;
  const dirY = dy >= 0 ? 1 : -1;
  const r = Math.min(8, Math.abs(midX - x1) * 0.45, Math.abs(dy) * 0.45);
  return [
    `M ${x1.toFixed(1)} ${y1.toFixed(1)}`,
    `L ${(midX - dirX * r).toFixed(1)} ${y1.toFixed(1)}`,
    `Q ${midX.toFixed(1)} ${y1.toFixed(1)} ${midX.toFixed(1)} ${(y1 + dirY * r).toFixed(1)}`,
    `L ${midX.toFixed(1)} ${(y2 - dirY * r).toFixed(1)}`,
    `Q ${midX.toFixed(1)} ${y2.toFixed(1)} ${(midX + dirX * r).toFixed(1)} ${y2.toFixed(1)}`,
    `L ${x2.toFixed(1)} ${y2.toFixed(1)}`,
  ].join(' ');
}

export const PipelineCanvas: React.FC<PipelineCanvasProps> = ({
  nodes,
  viewMode,
  wireLens,
  selectedId,
  hoveredId,
  traceRecipeIds,
  activeTraceStep,
  getNodeState,
  onSelect,
  onHover,
  urdu,
  statusLabels,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [wires, setWires] = useState<WirePath[]>([]);
  const [svgBox, setSvgBox] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  const setCardRef = useCallback(
    (id: string) => (el: HTMLButtonElement | null) => {
      if (el) cardRefs.current.set(id, el);
      else cardRefs.current.delete(id);
    },
    [],
  );

  const visibleIdSet = useMemo(() => new Set(nodes.map((n) => n.id)), [nodes]);

  const nodesByStage = useMemo(() => {
    const map = new Map<StageId, KnowledgeNode[]>();
    for (const st of STAGES) map.set(st.id, []);
    for (const n of nodes) map.get(n.stage)?.push(n);
    return map;
  }, [nodes]);

  const focusId = hoveredId || selectedId;

  const connectedIdSet = useMemo(() => {
    const set = new Set<string>();
    if (traceRecipeIds && traceRecipeIds.length > 0) {
      for (const id of traceRecipeIds) set.add(id);
      return set;
    }
    if (!focusId) return set;
    set.add(focusId);
    for (const edge of KNOWLEDGE_EDGES) {
      if (wireLens !== 'all' && edge.type !== wireLens) continue;
      if (edge.from === focusId) set.add(edge.to);
      if (edge.to === focusId) set.add(edge.from);
    }
    return set;
  }, [focusId, wireLens, traceRecipeIds]);

  const computeWires = useCallback(() => {
    const container = containerRef.current;
    if (!container || viewMode !== 'pipeline') {
      setWires([]);
      return;
    }

    const cRect = container.getBoundingClientRect();
    const w = container.scrollWidth;
    const h = container.scrollHeight;
    setSvgBox({ w, h });

    const traceSet = traceRecipeIds ? new Set(traceRecipeIds) : null;
    const tracePairs = new Set<string>();
    if (traceRecipeIds && traceRecipeIds.length > 1) {
      for (let i = 0; i < traceRecipeIds.length - 1; i++) {
        tracePairs.add(`${traceRecipeIds[i]}->${traceRecipeIds[i + 1]}`);
      }
    }

    const scrollLeft = container.scrollLeft;
    const scrollTop = container.scrollTop;

    const getAnchor = (el: HTMLButtonElement) => {
      const r = el.getBoundingClientRect();
      return {
        left: r.left - cRect.left + scrollLeft,
        right: r.right - cRect.left + scrollLeft,
        cx: r.left - cRect.left + scrollLeft + r.width / 2,
        cy: r.top - cRect.top + scrollTop + r.height / 2,
      };
    };

    const nextWires: WirePath[] = [];

    const drawWire = (fromId: string, toId: string, type: EdgeType, isTraceEdge: boolean) => {
      if (!visibleIdSet.has(fromId) || !visibleIdSet.has(toId)) return;
      const fromEl = cardRefs.current.get(fromId);
      const toEl = cardRefs.current.get(toId);
      if (!fromEl || !toEl) return;

      const a = getAnchor(fromEl);
      const b = getAnchor(toEl);
      const sameColumn = Math.abs(a.cx - b.cx) < 24;

      let d: string;
      if (sameColumn) {
        // Route intra-column wires slightly outside the right edge so they stay clear of text
        const gutterX = Math.max(a.right, b.right) + 8;
        d = `M ${a.right.toFixed(1)} ${a.cy.toFixed(1)} L ${gutterX.toFixed(1)} ${a.cy.toFixed(1)} L ${gutterX.toFixed(1)} ${b.cy.toFixed(1)} L ${b.right.toFixed(1)} ${b.cy.toFixed(1)}`;
      } else {
        const x1 = a.cx < b.cx ? a.right : a.left;
        const x2 = a.cx < b.cx ? b.left : b.right;
        d = buildGutterElbow(x1, a.cy, x2, b.cy);
      }

      const isRelevant = isTraceEdge || (!traceSet && Boolean(focusId) && (fromId === focusId || toId === focusId));
      const dimmed = traceSet ? !isTraceEdge : !isRelevant && Boolean(focusId);

      nextWires.push({
        id: `${fromId}->${toId}-${type}-${isTraceEdge ? 't' : 'n'}`,
        d,
        type,
        highlighted: isRelevant,
        dimmed,
        isTraceEdge,
      });
    };

    for (const edge of KNOWLEDGE_EDGES) {
      if (wireLens !== 'all' && edge.type !== wireLens) continue;
      drawWire(edge.from, edge.to, edge.type, tracePairs.has(`${edge.from}->${edge.to}`));
    }

    if (traceRecipeIds && traceRecipeIds.length > 1) {
      for (let i = 0; i < traceRecipeIds.length - 1; i++) {
        const aId = traceRecipeIds[i];
        const bId = traceRecipeIds[i + 1];
        if (!nextWires.some((wire) => wire.id.startsWith(`${aId}->${bId}-`))) {
          drawWire(aId, bId, 'prereq', true);
        }
      }
    }

    setWires(nextWires);
  }, [viewMode, visibleIdSet, wireLens, focusId, traceRecipeIds]);

  useLayoutEffect(() => {
    computeWires();
  }, [computeWires, nodes]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => computeWires());
    ro.observe(el);
    window.addEventListener('resize', computeWires);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', computeWires);
    };
  }, [computeWires]);

  const activeTraceNodeId =
    traceRecipeIds && traceRecipeIds[activeTraceStep] ? traceRecipeIds[activeTraceStep] : null;

  return (
    <div ref={containerRef} className={`kg-canvas ${viewMode === 'index' ? 'is-index' : 'is-pipeline'}`}>
      {viewMode === 'pipeline' && svgBox.w > 0 && (
        <svg
          className="kg-wires-svg"
          width={svgBox.w}
          height={svgBox.h}
          viewBox={`0 0 ${svgBox.w} ${svgBox.h}`}
          aria-hidden="true"
        >
          {wires.map((wire) => (
            <path
              key={wire.id}
              d={wire.d}
              className={[
                'kg-wire',
                `is-${wire.type}`,
                wire.highlighted ? 'is-active' : '',
                wire.dimmed ? 'is-dim' : '',
                wire.isTraceEdge ? 'is-trace' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            />
          ))}
        </svg>
      )}

      <div className={`kg-stages ${viewMode === 'index' ? 'is-index' : 'is-pipeline'}`}>
        {STAGES.map((stage) => {
          const stageNodes = nodesByStage.get(stage.id) || [];
          const stageText = urdu?.stages[stage.id];
          return (
            <section key={stage.id} className="kg-stage" aria-labelledby={`kg-stage-head-${stage.id}`}>
              <header className="kg-stage-head">
                <span className="kg-stage-code">{stage.code}</span>
                <h2 id={`kg-stage-head-${stage.id}`}>{stageText?.title || stage.title}</h2>
                <span className="kg-stage-count">
                  <bdi dir="ltr">{stageNodes.length}</bdi>
                </span>
              </header>

              <div className="kg-stage-list">
                {stageNodes.map((node) => {
                  const state = getNodeState(node);
                  const urNode = urdu?.nodes[node.id];
                  const title = urNode?.shortTitle || node.shortTitle;
                  const isSelected = node.id === selectedId;
                  const traceStepIndex = traceRecipeIds ? traceRecipeIds.indexOf(node.id) : -1;
                  const isTraceNode = traceStepIndex !== -1;
                  const isCurrentTrace = activeTraceNodeId === node.id;
                  const isDimmed =
                    traceRecipeIds && traceRecipeIds.length > 0
                      ? !isTraceNode
                      : hoveredId
                        ? !connectedIdSet.has(node.id)
                        : false;

                  return (
                    <button
                      key={node.id}
                      ref={setCardRef(node.id)}
                      type="button"
                      data-node-id={node.id}
                      aria-pressed={isSelected}
                      onClick={() => onSelect(node.id)}
                      onMouseEnter={() => onHover(node.id)}
                      onMouseLeave={() => onHover(null)}
                      onFocus={() => onHover(node.id)}
                      onBlur={() => onHover(null)}
                      className={[
                        'kg-node-card',
                        isSelected ? 'is-selected' : '',
                        isTraceNode ? 'is-trace-step' : '',
                        isCurrentTrace ? 'is-trace-current' : '',
                        isDimmed ? 'is-dim' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      <div className="kg-card-top">
                        <MicroCandleGlyph kind={node.glyph} size="card" className="kg-card-glyph" />
                        {isTraceNode ? (
                          <span className="kg-step-badge">{traceStepIndex + 1}</span>
                        ) : (
                          node.chapterNumber !== null && (
                            <span className="kg-card-ch">
                              <bdi dir="ltr">Ch. {node.chapterNumber}</bdi>
                            </span>
                          )
                        )}
                      </div>

                      <div className="kg-card-title">{title}</div>

                      <div className="kg-card-meta">
                        <span className={`kg-dot is-${state.status}`} aria-hidden="true" />
                        <span className="kg-card-status">{statusLabels[state.status]}</span>
                        {state.needsReview && (
                          <span
                            className="kg-dot is-review"
                            title={urdu?.ui.reviewDot || 'Review recommended (30d+)'}
                            aria-label={urdu?.ui.reviewDot || 'Review recommended'}
                          />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
