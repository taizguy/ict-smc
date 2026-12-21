import React, { useMemo } from 'react';
import { AlertTriangle, BookOpen, Pencil } from 'lucide-react';
import { useTranslation } from '../../i18n/TranslationProvider';
import { currentDocumentHref } from '../../i18n/navigation';
import {
  computeKillzoneMatrix,
  computeMaeMfeStats,
  computeMistakeTax,
  computePlaybookAttribution,
  formatSignedR,
  formatSignedUsd,
} from '../../utils/journal/analyticsMath';
import {
  getMistakeRemediation,
  getPlaybookRemediation,
} from '../../utils/journal/curriculumRemediation';
import type { JournalTrade } from '../../utils/journal/types';

export interface JournalEdgeWorkspaceProps {
  trades: JournalTrade[];
  privacyMode: boolean;
  onEditTrade: (trade: JournalTrade) => void;
}

export const JournalEdgeWorkspace: React.FC<JournalEdgeWorkspaceProps> = ({
  trades,
  privacyMode,
  onEditTrade,
}) => {
  const { t } = useTranslation();
  const killzones = useMemo(() => computeKillzoneMatrix(trades), [trades]);
  const maeMfe = useMemo(() => computeMaeMfeStats(trades), [trades]);
  const mistakes = useMemo(() => computeMistakeTax(trades), [trades]);
  const playbooks = useMemo(() => computePlaybookAttribution(trades), [trades]);

  return (
    <div className="space-y-5">
      {/* 1. NY ET DST-Safe Killzone Session Matrix */}
      <section className="jrn-card space-y-3" aria-label={t('NY ET Killzone Session Matrix')}>
        <div className="jrn-canvas-header" style={{ marginBottom: 0 }}>
          <h2 className="jrn-canvas-title">{t('NY ET Killzone Session Matrix')}</h2>
          <span className="jrn-prop-sub">{t('DST-safe America/New_York classification')}</span>
        </div>
        <div className="jrn-table-wrap">
          <table className="jrn-table jrn-tabular">
            <thead>
              <tr>
                <th>{t('Session Window (ET)')}</th>
                <th>{t('Trades')}</th>
                <th>{t('Win %')}</th>
                <th>{t('Expectancy (R)')}</th>
                <th>{t('Total R')}</th>
                <th>{t('Net USD')}</th>
              </tr>
            </thead>
            <tbody>
              {killzones.map((row) => (
                <tr key={row.id}>
                  <td>{t(row.label)}</td>
                  <td><bdi dir="ltr">{row.count}</bdi> {t(row.count === 1 ? 'trade' : 'trades')}</td>
                  <td>{row.count ? <bdi dir="ltr">{row.winRate.toFixed(1)}%</bdi> : '—'}</td>
                  <td
                    className={
                      row.expectancyR > 0
                        ? 'jrn-text-win'
                        : row.expectancyR < 0
                          ? 'jrn-text-loss'
                          : ''
                    }
                  >
                    {row.count ? <bdi dir="ltr">{formatSignedR(row.expectancyR)}</bdi> : '—'}
                  </td>
                  <td
                    className={
                      row.totalR > 0 ? 'jrn-text-win' : row.totalR < 0 ? 'jrn-text-loss' : ''
                    }
                  >
                    {row.count ? <bdi dir="ltr">{formatSignedR(row.totalR)}</bdi> : '—'}
                  </td>
                  <td className={privacyMode ? 'jrn-blur-usd' : undefined}>
                    {row.count ? <bdi dir="ltr">{formatSignedUsd(row.netUsd)}</bdi> : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. MAE / MFE Stop Precision & Mistake Tax Leaderboard */}
      <div className="grid lg:grid-cols-2 gap-5">
        <section className="jrn-card space-y-4" aria-label={t('MAE / MFE Stop Precision')}>
          <div className="jrn-canvas-header" style={{ marginBottom: 0 }}>
            <h2 className="jrn-canvas-title">{t('MAE / MFE Stop Precision')}</h2>
            <span className="jrn-prop-sub jrn-tabular">
              <bdi dir="ltr">{maeMfe.winnerMaeSamples}</bdi> {t('winner excursion samples')}
            </span>
          </div>

          <div className="jrn-stat-3">
            <div className="jrn-inspector-item">
              <span className="jrn-prop-label">{t('AVG WINNER MAE')}</span>
              <strong className="jrn-kpi-value jrn-tabular">
                <bdi dir="ltr">{maeMfe.avgWinnerMaeR !== null ? `${maeMfe.avgWinnerMaeR.toFixed(2)}R` : '—'}</bdi>
              </strong>
              <span className="jrn-prop-sub">{t('Heat absorbed')}</span>
            </div>
            <div className="jrn-inspector-item">
              <span className="jrn-prop-label">{t('AVG WINNER MFE')}</span>
              <strong className="jrn-kpi-value jrn-tabular">
                <bdi dir="ltr">{maeMfe.avgWinnerMfeR !== null ? `${maeMfe.avgWinnerMfeR.toFixed(2)}R` : '—'}</bdi>
              </strong>
              <span className="jrn-prop-sub">{t('Peak favorable run')}</span>
            </div>
            <div className="jrn-inspector-item">
              <span className="jrn-prop-label">{t('CAPTURE EFFICIENCY')}</span>
              <strong className="jrn-kpi-value jrn-tabular">
                <bdi dir="ltr">
                  {maeMfe.captureEfficiencyPct !== null
                    ? `${maeMfe.captureEfficiencyPct.toFixed(1)}%`
                    : '—'}
                </bdi>
              </strong>
              <span className="jrn-prop-sub">{t('Avg Win R / MFE')}</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="jrn-prop-label">{t('STOP-WIDENED EXECUTIONS (R < -1.0)')}</span>
              <span
                className={`jrn-badge jrn-tabular ${
                  maeMfe.stopWidenedTrades.length > 0 ? 'is-loss' : 'is-win'
                }`}
              >
                <bdi dir="ltr">{maeMfe.stopWidenedTrades.length}</bdi>{' '}{t('flagged')}
              </span>
            </div>

            {maeMfe.stopWidenedTrades.length === 0 ? (
              <p className="jrn-prop-sub">{t('No executions exceeded -1.0R risk.')}</p>
            ) : (
              <div className="space-y-2">
                {maeMfe.stopWidenedTrades.slice(0, 5).map((trade) => (
                  <div
                    key={trade.id}
                    className="jrn-inspector-item"
                    style={{ padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}
                  >
                    <span className="jrn-tabular text-xs">
                      <AlertTriangle size={12} style={{ display: 'inline', marginInlineEnd: 6 }} aria-hidden="true" />
                      <strong>{trade.asset}</strong> · <bdi dir="ltr">{trade.date}</bdi> ·{' '}
                      <span className="jrn-text-loss"><bdi dir="ltr">{formatSignedR(trade.rRealized)}</bdi></span>
                    </span>
                    <button type="button" className="jrn-pill" onClick={() => onEditTrade(trade)}>
                      <Pencil size={12} aria-hidden="true" />
                      {t('Inspect')}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="jrn-card space-y-3" aria-label={t('Mistake Tax Leaderboard')}>
          <div className="jrn-canvas-header" style={{ marginBottom: 0 }}>
            <h2 className="jrn-canvas-title">{t('Mistake Tax Leaderboard')}</h2>
            <span className="jrn-prop-sub">{t('Non-plan behavioral cost')}</span>
          </div>

          {mistakes.length === 0 ? (
            <p className="jrn-prop-sub">
              {t('No mistake tags recorded yet. Tag behavioral leaks in the Slide-Over Logger to track their R and USD cost.')}
            </p>
          ) : (
            <div className="jrn-table-wrap">
              <table className="jrn-table jrn-tabular">
                <thead>
                  <tr>
                    <th>{t('Mistake Tag')}</th>
                    <th>{t('Count')}</th>
                    <th>{t('R Impact')}</th>
                    <th>{t('USD Tax')}</th>
                    <th>{t('Study')}</th>
                  </tr>
                </thead>
                <tbody>
                  {mistakes.map((row) => {
                    const rem = getMistakeRemediation(row.tag);
                    return (
                      <tr key={row.tag}>
                        <td>
                          <strong>{t(row.tag)}</strong>
                        </td>
                        <td>{row.count}</td>
                        <td className={row.totalR < 0 ? 'jrn-text-loss' : 'jrn-text-win'}>
                          <bdi dir="ltr">{formatSignedR(row.totalR)}</bdi>
                        </td>
                        <td className={privacyMode ? 'jrn-blur-usd' : undefined}>
                          <bdi dir="ltr">{formatSignedUsd(row.totalUsd)}</bdi>
                        </td>
                        <td>
                          <a className="jrn-remediation-link" href={currentDocumentHref(rem.path)}>
                            <BookOpen size={12} aria-hidden="true" />
                            {t(rem.title)}
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* 3. Playbook Expectancy & Curriculum Remediation Table */}
      <section className="jrn-card space-y-3" aria-label={t('Playbook Expectancy & Curriculum Remediation')}>
        <div className="jrn-canvas-header" style={{ marginBottom: 0 }}>
          <h2 className="jrn-canvas-title">{t('Playbook Expectancy & Curriculum Remediation')}</h2>
          <span className="jrn-prop-sub">{t('Provisional flag when sample size n < 50')}</span>
        </div>

        {playbooks.length === 0 ? (
          <p className="jrn-prop-sub">{t('Log or sync trades to evaluate playbook expectancy.')}</p>
        ) : (
          <div className="jrn-table-wrap">
            <table className="jrn-table jrn-tabular">
              <thead>
                <tr>
                  <th>{t('Playbook')}</th>
                  <th>{t('Sample')}</th>
                  <th>{t('Win %')}</th>
                  <th>{t('Expectancy')}</th>
                  <th>{t('Total R')}</th>
                  <th>{t('Net USD')}</th>
                  <th>{t('Curriculum Link')}</th>
                </tr>
              </thead>
              <tbody>
                {playbooks.map((row) => {
                  const rem = getPlaybookRemediation(row.name);
                  const isNegative = row.expectancyR < 0;
                  return (
                    <tr key={row.name}>
                      <td>
                        <strong>{t(row.name)}</strong>
                      </td>
                      <td>
                        <span><bdi dir="ltr">{row.count}</bdi> {t(row.count === 1 ? 'trade' : 'trades')}</span>{' '}
                        {row.isProvisional && (
                          <span className="jrn-badge is-amber" title={t('Small sample size: fewer than 50 trades')}>
                            <bdi dir="ltr">Provisional (n &lt; 50)</bdi>
                          </span>
                        )}
                      </td>
                      <td><bdi dir="ltr">{row.winRate.toFixed(1)}%</bdi></td>
                      <td
                        className={
                          row.expectancyR > 0
                            ? 'jrn-text-win'
                            : row.expectancyR < 0
                              ? 'jrn-text-loss'
                              : ''
                        }
                      >
                        <bdi dir="ltr">{formatSignedR(row.expectancyR)}</bdi>
                      </td>
                      <td
                        className={
                          row.totalR > 0 ? 'jrn-text-win' : row.totalR < 0 ? 'jrn-text-loss' : ''
                        }
                      >
                        <bdi dir="ltr">{formatSignedR(row.totalR)}</bdi>
                      </td>
                      <td className={privacyMode ? 'jrn-blur-usd' : undefined}>
                        <bdi dir="ltr">{formatSignedUsd(row.netUsd)}</bdi>
                      </td>
                      <td>
                        <a
                          className={`jrn-remediation-link ${isNegative ? 'is-urgent' : ''}`}
                          href={currentDocumentHref(rem.path)}
                        >
                          <BookOpen size={12} aria-hidden="true" />
                          {isNegative ? `${t('Review')}: ${t(rem.title)}` : t(rem.title)}
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
