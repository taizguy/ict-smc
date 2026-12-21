import React, { useMemo } from 'react';
import { BookOpen } from 'lucide-react';
import { useTranslation } from '../../i18n/TranslationProvider';
import { currentDocumentHref } from '../../i18n/navigation';
import {
  computeCriterionImpacts,
  computeProcessOutcomeMatrix,
  formatSignedR,
  formatSignedUsd,
} from '../../utils/journal/analyticsMath';
import { getChecklistRemediation } from '../../utils/journal/curriculumRemediation';
import type { JournalTrade } from '../../utils/journal/types';
import { SEVEN_POINT_CHECKS } from './TradeLoggerDrawer';

export interface JournalAuditWorkspaceProps {
  trades: JournalTrade[];
  privacyMode: boolean;
}

export const JournalAuditWorkspace: React.FC<JournalAuditWorkspaceProps> = ({
  trades,
  privacyMode,
}) => {
  const { t } = useTranslation();
  const matrix = useMemo(() => computeProcessOutcomeMatrix(trades), [trades]);
  const { rows: criteriaRows, weakestCriterion } = useMemo(
    () => computeCriterionImpacts(trades, SEVEN_POINT_CHECKS),
    [trades],
  );

  const weakestRemediation = weakestCriterion
    ? getChecklistRemediation(weakestCriterion.criterion)
    : null;

  const quadrants = [
    {
      key: 'earnedEdge',
      title: 'Earned Edge',
      subtitle: 'On-Plan (≥ 5/7) + Win',
      tone: 'is-earned',
      data: matrix.earnedEdge,
    },
    {
      key: 'validVariance',
      title: 'Valid Variance',
      subtitle: 'On-Plan (≥ 5/7) + Loss · Normal statistical dispersion',
      tone: 'is-variance',
      data: matrix.validVariance,
    },
    {
      key: 'luckyWin',
      title: 'Lucky Win (Danger)',
      subtitle: 'Off-Plan (< 5/7) + Win · Reinforces bad habits',
      tone: 'is-lucky',
      data: matrix.luckyWin,
    },
    {
      key: 'ruleBreakLeak',
      title: 'Rule-Break Leak',
      subtitle: 'Off-Plan (< 5/7) + Loss · Direct process cost',
      tone: 'is-leak',
      data: matrix.ruleBreakLeak,
    },
  ] as const;

  return (
    <div className="space-y-5">
      {/* 1. 2x2 Process vs. Outcome Matrix */}
      <section className="jrn-card space-y-4" aria-label={t('2×2 Process Quality vs. Outcome Matrix')}>
        <div className="jrn-canvas-header" style={{ marginBottom: 0 }}>
          <div>
            <h2 className="jrn-canvas-title">{t('2×2 Process Quality vs. Outcome Matrix')}</h2>
            <p className="jrn-prop-sub" style={{ margin: 0 }}>
              {t('Separates execution discipline (≥ 5/7 checklist rules) from short-term outcome variance.')}
            </p>
          </div>
          <span className="jrn-prop-sub jrn-tabular">
            <bdi dir="ltr">{matrix.totalDecided}</bdi> {t(matrix.totalDecided === 1 ? 'trade' : 'trades')}
          </span>
        </div>

        <div className="jrn-matrix-2x2">
          {quadrants.map((q) => (
            <article key={q.key} className={`jrn-quadrant ${q.tone}`}>
              <div className="flex items-center justify-between gap-2">
                <strong>{t(q.title)}</strong>
                <span className="jrn-badge jrn-tabular">
                  <bdi dir="ltr">{q.data.count}</bdi> {t(q.data.count === 1 ? 'trade' : 'trades')} (<bdi dir="ltr">{q.data.pct.toFixed(0)}%</bdi>)
                </span>
              </div>
              <p className="jrn-prop-sub" style={{ margin: 0 }}>
                {t(q.subtitle)}
              </p>
              <div className="flex items-baseline justify-between gap-2 jrn-tabular">
                <strong className="jrn-kpi-value"><bdi dir="ltr">{formatSignedR(q.data.totalR)}</bdi></strong>
                <span className={`jrn-prop-sub ${privacyMode ? 'jrn-blur-usd' : ''}`}>
                  <bdi dir="ltr">{formatSignedUsd(q.data.totalUsd)}</bdi>
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 2. Per-Criterion Completion Bars & R-Impact */}
      <section className="jrn-card space-y-4" aria-label={t('7-Point Criterion Adherence & R-Impact')}>
        <div className="jrn-canvas-header" style={{ marginBottom: 0 }}>
          <div>
            <h2 className="jrn-canvas-title">{t('7-Point Criterion Adherence & R-Impact')}</h2>
            <p className="jrn-prop-sub" style={{ margin: 0 }}>
              {t('Checklist completion is a self-report, not proof of an edge. Record absent observations honestly.')}
            </p>
          </div>
          {weakestCriterion && weakestRemediation && (
            <a
              className="jrn-remediation-link is-urgent"
              href={currentDocumentHref(weakestRemediation.path)}
            >
              <BookOpen size={13} aria-hidden="true" />
              {t('Weakest rule')} (<bdi dir="ltr">{weakestCriterion.completionPct.toFixed(0)}%</bdi>): {t(weakestRemediation.title)}
            </a>
          )}
        </div>

        <div className="space-y-3">
          {criteriaRows.map((row) => {
            const rem = getChecklistRemediation(row.criterion);
            return (
              <div key={row.criterion} className="jrn-inspector-item">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong>{t(row.criterion)}</strong>
                  <span className="jrn-tabular text-xs">
                    <bdi dir="ltr">{row.checkedCount}/{row.totalCount} ({row.completionPct.toFixed(0)}%)</bdi>
                  </span>
                </div>
                <div className="jrn-progress-track">
                  <div className="jrn-progress-fill" style={{ width: `${row.completionPct}%` }} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs jrn-tabular">
                  <span className="jrn-prop-sub">
                    {t('Checked Avg')}:{' '}
                    <strong className={row.avgRChecked !== null && row.avgRChecked > 0 ? 'jrn-text-win' : ''}>
                      <bdi dir="ltr">{row.avgRChecked !== null ? formatSignedR(row.avgRChecked) : '—'}</bdi>
                    </strong>{' '}
                    · {t('Unchecked Avg')}:{' '}
                    <strong className={row.avgRUnchecked !== null && row.avgRUnchecked < 0 ? 'jrn-text-loss' : ''}>
                      <bdi dir="ltr">{row.avgRUnchecked !== null ? formatSignedR(row.avgRUnchecked) : '—'}</bdi>
                    </strong>
                  </span>
                  <a className="jrn-remediation-link" href={currentDocumentHref(rem.path)}>
                    <BookOpen size={12} aria-hidden="true" />
                    {t(rem.title)}
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
