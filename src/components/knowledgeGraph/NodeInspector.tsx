import React, { useEffect, useMemo, useState } from 'react';
import {
  KNOWLEDGE_EDGES,
  KNOWLEDGE_NODES,
  STAGES,
  type KnowledgeNode,
} from '../../data/knowledgeGraphData';
import type { KnowledgeGraphUrduBundle } from '../../data/knowledgeGraphUrdu';
import type { ComputedNodeState } from '../../hooks/useKnowledgeProgress';
import { useTranslation } from '../../i18n/TranslationProvider';
import { MicroCandleGlyph } from './MicroCandleGlyph';

interface NodeInspectorProps {
  open: boolean;
  node: KnowledgeNode;
  state: ComputedNodeState;
  urdu: KnowledgeGraphUrduBundle | null;
  statusLabels: Record<'mastered' | 'in_progress' | 'ready' | 'unstarted', string>;
  onClose: () => void;
  onSelectNode: (id: string) => void;
  onStartTrace: (modelId: string) => void;
  onRecordRecall: (nodeId: string, passed: boolean) => void;
  onToggleManualMastered: (nodeId: string) => void;
  onMarkChapterOpened: (nodeId: string) => void;
}

const EXT = { target: '_blank', rel: 'noopener noreferrer' } as const;

export const NodeInspector: React.FC<NodeInspectorProps> = ({
  open,
  node,
  state,
  urdu,
  statusLabels,
  onClose,
  onSelectNode,
  onStartTrace,
  onRecordRecall,
  onToggleManualMastered,
  onMarkChapterOpened,
}) => {
  const { href } = useTranslation();
  const [pickedOption, setPickedOption] = useState<number | null>(null);

  useEffect(() => {
    setPickedOption(null);
  }, [node.id]);

  const stageMeta = STAGES.find((s) => s.id === node.stage)!;
  const urNode = urdu?.nodes[node.id];
  const title = urNode?.title || node.title;
  const definition = urNode?.definition || node.definition;
  const invalidation = urNode?.invalidation || node.invalidation;
  const recall = urNode?.recall || node.recall;
  const stageTitle = urdu?.stages[node.stage]?.title || stageMeta.title;

  const connections = useMemo(() => {
    const byId = new Map(KNOWLEDGE_NODES.map((n) => [n.id, n]));
    const prereq: KnowledgeNode[] = [];
    const downstream: KnowledgeNode[] = [];
    const combines: KnowledgeNode[] = [];
    const confused: KnowledgeNode[] = [];

    for (const edge of KNOWLEDGE_EDGES) {
      if (edge.from !== node.id && edge.to !== node.id) continue;
      const otherId = edge.from === node.id ? edge.to : edge.from;
      const other = byId.get(otherId);
      if (!other) continue;
      if (edge.type === 'prereq') {
        if (edge.to === node.id) prereq.push(other);
        else downstream.push(other);
      } else if (edge.type === 'combines') combines.push(other);
      else confused.push(other);
    }

    return { prereq, downstream, combines, confused };
  }, [node.id]);

  if (!open) return null;

  const handleAnswer = (index: number) => {
    setPickedOption(index);
    onRecordRecall(node.id, index === recall.correctIndex);
  };

  const ui = urdu?.ui;

  return (
    <>
      <div className="kg-drawer-backdrop" onClick={onClose} aria-hidden="true" />
      <aside className="kg-inspector" role="dialog" aria-label={title}>
        <div className="kg-inspector-head">
          <div className="kg-inspector-kicker">
            <span>
              {stageMeta.code} · {stageTitle}
            </span>
            <button
              type="button"
              className="kg-inspector-close"
              onClick={onClose}
              aria-label={ui?.closeInspector || 'Close inspector'}
            >
              ×
            </button>
          </div>

          <div className="kg-inspector-preview">
            <MicroCandleGlyph kind={node.glyph} size="preview" />
          </div>

          <h2 className="kg-inspector-title">{title}</h2>

          <div className="kg-inspector-status-row">
            <div className="kg-status-inline">
              <span className={`kg-dot is-${state.status}`} aria-hidden="true" />
              <span>{statusLabels[state.status]}</span>
              {state.needsReview && (
                <span className="kg-review-note">· {ui?.reviewDot || 'Review (30d+)'}</span>
              )}
            </div>

            <button
              type="button"
              className={`kg-pill-secondary is-compact ${state.manualMastered ? 'is-active' : ''}`}
              onClick={() => onToggleManualMastered(node.id)}
            >
              {state.manualMastered ? ui?.markedKnown || 'Known ✓' : ui?.markKnown || 'Mark as Known'}
            </button>
          </div>

          {node.stage === 5 && node.recipe && node.recipe.length > 0 && (
            <button
              type="button"
              className="kg-pill-primary kg-trace-cta"
              onClick={() => onStartTrace(node.id)}
            >
              {ui?.traceSetupCta || 'Trace Setup ▶'}
            </button>
          )}
        </div>

        <div className="kg-inspector-section">
          <h3>{ui?.definitionHeading || 'Definition'}</h3>
          <p>{definition}</p>
        </div>

        <div className="kg-inspector-section">
          <h3>{ui?.invalidationHeading || 'Invalidation'}</h3>
          <p>{invalidation}</p>
        </div>

        <div className="kg-inspector-section kg-recall">
          <h3>{ui?.recallHeading || 'Recall Check'}</h3>
          <p className="kg-recall-prompt">{recall.prompt}</p>
          <div className="kg-recall-options">
            {recall.options.map((opt, idx) => {
              const isPicked = pickedOption === idx;
              const isRight = idx === recall.correctIndex;
              const showOutcome = pickedOption !== null;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleAnswer(idx)}
                  className={[
                    'kg-recall-opt',
                    isPicked ? 'is-picked' : '',
                    showOutcome && isRight ? 'is-correct' : '',
                    showOutcome && isPicked && !isRight ? 'is-wrong' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {pickedOption !== null && (
            <p
              className={`kg-recall-feedback ${pickedOption === recall.correctIndex ? 'is-correct' : 'is-wrong'}`}
              role="status"
            >
              <strong>
                {pickedOption === recall.correctIndex
                  ? ui?.recallCorrect || 'Correct.'
                  : ui?.recallIncorrect || 'Not quite.'}
              </strong>{' '}
              {recall.explanation}
            </p>
          )}
        </div>

        {(connections.prereq.length > 0 ||
          connections.downstream.length > 0 ||
          connections.combines.length > 0 ||
          connections.confused.length > 0) && (
          <div className="kg-inspector-section">
            <h3>{ui?.connectionsHeading || 'Connected Concepts'}</h3>
            <div className="kg-conn-groups">
              {(
                [
                  [connections.prereq, ui?.prereqGroup || 'Prerequisites'],
                  [connections.downstream, ui?.downstreamGroup || 'Next Step'],
                  [connections.combines, ui?.combinesGroup || 'Combines With'],
                  [connections.confused, ui?.confusedGroup || 'Commonly Confused'],
                ] as const
              ).map(
                ([list, label]) =>
                  list.length > 0 && (
                    <div key={label} className="kg-conn-group">
                      <span className="kg-conn-label">{label}</span>
                      <div className="kg-inline-links">
                        {list.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            className="kg-text-link"
                            onClick={() => onSelectNode(c.id)}
                          >
                            {urdu?.nodes[c.id]?.shortTitle || c.shortTitle}
                          </button>
                        ))}
                      </div>
                    </div>
                  ),
              )}
            </div>
          </div>
        )}

        {(node.chapterSlug ||
          node.glossaryPath ||
          node.comparePath ||
          node.chartLabDrillSlug ||
          node.toolLink) && (
          <div className="kg-inspector-section">
            <h3>{ui?.ecosystemHeading || 'Study & Practice'}</h3>
            <nav className="kg-eco-links" aria-label={ui?.ecosystemHeading || 'Study & Practice'}>
              {node.chapterSlug && node.chapterNumber !== null && (
                <a
                  {...EXT}
                  href={href(`/learn/${node.chapterSlug}/`)}
                  className="kg-text-link"
                  onClick={() => onMarkChapterOpened(node.id)}
                >
                  {(ui?.readChapter || 'Read Ch. {n} ↗').replace('{n}', String(node.chapterNumber))}
                </a>
              )}
              {node.glossaryPath && (
                <a {...EXT} href={href(node.glossaryPath)} className="kg-text-link">
                  {ui?.openGlossary || 'Glossary ↗'}
                </a>
              )}
              {node.comparePath && (
                <a {...EXT} href={href(node.comparePath)} className="kg-text-link">
                  {ui?.openCompare || 'Compare Matrix ↗'}
                </a>
              )}
              {node.chartLabDrillSlug && (
                <a
                  {...EXT}
                  href={href(`/tools/chartlab/?drill=${node.chartLabDrillSlug}`)}
                  className="kg-text-link"
                >
                  {ui?.openChartLab || 'Chart Lab ↗'}
                </a>
              )}
              {node.toolLink && (
                <a {...EXT} href={href(node.toolLink.path)} className="kg-text-link">
                  {node.toolLink.label} ↗
                </a>
              )}
            </nav>
          </div>
        )}
      </aside>
    </>
  );
};
