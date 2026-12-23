import React, { useMemo, useState } from 'react';
import {
  SETUP_CLUES,
  scoreSetupModels,
  type SetupClueId,
} from '../../data/knowledgeGraphData';
import type { KnowledgeGraphUrduBundle } from '../../data/knowledgeGraphUrdu';
import { useTranslation } from '../../i18n/TranslationProvider';

interface SetupBuilderDrawerProps {
  open: boolean;
  urdu: KnowledgeGraphUrduBundle | null;
  onClose: () => void;
  onSelectModel: (id: string) => void;
  onTraceModel: (id: string) => void;
}

export const SetupBuilderDrawer: React.FC<SetupBuilderDrawerProps> = ({
  open,
  urdu,
  onClose,
  onSelectModel,
  onTraceModel,
}) => {
  const { href } = useTranslation();
  const [selectedClues, setSelectedClues] = useState<SetupClueId[]>([
    'htf_draw',
    'session_killzone',
    'liquidity_sweep',
  ]);

  const toggleClue = (id: SetupClueId) => {
    setSelectedClues((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  };

  const results = useMemo(() => scoreSetupModels(selectedClues), [selectedClues]);
  const hasAnyWarning = selectedClues.some(
    (id) => SETUP_CLUES.find((c) => c.id === id)?.isWarning,
  );

  if (!open) return null;

  const ui = urdu?.ui;
  const groups: Array<{
    key: 'context' | 'structure' | 'timing' | 'warning';
    label: string;
  }> = [
    { key: 'context', label: ui?.groupContext || 'Context & Liquidity' },
    { key: 'structure', label: ui?.groupStructure || 'Structure & PD Arrays' },
    { key: 'timing', label: ui?.groupTiming || 'Time & Session' },
    { key: 'warning', label: ui?.groupWarning || 'Ch. 85 Condition Warnings' },
  ];

  const clueLabel = (id: SetupClueId) =>
    urdu?.clues[id] || SETUP_CLUES.find((c) => c.id === id)?.label || id;

  return (
    <section
      className="kg-builder"
      aria-label={ui?.setupBuilderTitle || 'Build a Setup'}
    >
      <div className="kg-builder-head">
        <div>
          <h2>{ui?.setupBuilderTitle || 'Build a Setup — Confluence Pathfinder'}</h2>
          <p>
            {ui?.setupBuilderSubtitle ||
              'Check the market conditions you observe; Stage 05 models rank by required clues, bonuses, and Ch. 85 warnings.'}
          </p>
        </div>
        <div className="kg-builder-actions">
          <button
            type="button"
            className="kg-pill-secondary is-compact"
            onClick={() => setSelectedClues([])}
          >
            {ui?.setupClearAll || 'Clear all'}
          </button>
          <button
            type="button"
            className="kg-pill-secondary is-compact"
            onClick={onClose}
            aria-label={ui?.closeBtn || 'Close'}
          >
            ×
          </button>
        </div>
      </div>

      {hasAnyWarning && (
        <div className="kg-builder-warning" role="alert">
          <span className="kg-dot is-warn" aria-hidden="true" />
          <span>
            {ui?.setupWarningBanner ||
              'Ch. 85 Condition Warning: Active conflict clues (NY Lunch, Red-Folder News, Choppy HRLR, or Counter-HTF Bias) degrade setup quality.'}{' '}
            <a
              target="_blank"
              rel="noopener noreferrer"
              href={href('/learn/core-content-month-1-elements-of-trade-setup/')}
              className="kg-text-link"
            >
              {ui?.setupWarningLink || 'Read Ch. 85: When Not to Trade ↗'}
            </a>
          </span>
        </div>
      )}

      <div className="kg-builder-grid">
        <div className="kg-builder-clues">
          {groups.map((g) => (
            <div key={g.key} className="kg-clue-group">
              <h3>{g.label}</h3>
              <div className="kg-clue-chips">
                {SETUP_CLUES.filter((c) => c.group === g.key).map((clue) => {
                  const active = selectedClues.includes(clue.id);
                  return (
                    <button
                      key={clue.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleClue(clue.id)}
                      className={[
                        'kg-clue-chip',
                        active ? 'is-active' : '',
                        clue.isWarning ? 'is-warning' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      {clueLabel(clue.id)}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="kg-builder-results">
          {selectedClues.length === 0 ? (
            <p className="kg-builder-empty">
              {ui?.setupEmptyPrompt || 'Select 2+ chart clues to match Stage 05 entry models'}
            </p>
          ) : (
            results.slice(0, 6).map((res) => {
              const title = urdu?.nodes[res.node.id]?.shortTitle || res.node.shortTitle;
              const isFullCore = res.requiredMissing.length === 0 && res.activeWarnings.length === 0;
              return (
                <div key={res.node.id} className="kg-score-card">
                  <div className="kg-score-top">
                    <strong>{title}</strong>
                    <span className="kg-score-pct">
                      <bdi dir="ltr">
                        {isFullCore ? `100% ${ui?.setupCoreMatch || 'Core'}` : `${res.scorePercent}%`}
                      </bdi>
                    </span>
                  </div>
                  <div className="kg-score-meta">
                    <span>
                      {ui?.setupRequiredMet || 'Required'}:{' '}
                      <bdi dir="ltr">
                        {res.requiredMet.length}/{res.node.requiredClues?.length ?? 0}
                      </bdi>
                    </span>
                    {res.bonusMet.length > 0 && (
                      <span>
                        {' '}· +{res.bonusMet.length} {ui?.setupBonusMet || 'Bonus'}
                      </span>
                    )}
                  </div>
                  {res.requiredMissing.length > 0 && (
                    <p className="kg-score-missing">
                      {ui?.setupMissing || 'Missing:'}{' '}
                      {res.requiredMissing.map(clueLabel).join(', ')}
                    </p>
                  )}
                  {res.activeWarnings.length > 0 && (
                    <p className="kg-score-warn">
                      ⚠ {res.activeWarnings.map(clueLabel).join(', ')}
                    </p>
                  )}
                  <div className="kg-score-actions">
                    <button
                      type="button"
                      className="kg-pill-primary is-compact"
                      onClick={() => onTraceModel(res.node.id)}
                    >
                      {ui?.setupTraceAction || 'Trace ▶'}
                    </button>
                    <button
                      type="button"
                      className="kg-text-link"
                      onClick={() => onSelectModel(res.node.id)}
                    >
                      {ui?.setupInspectAction || 'Inspect'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};
