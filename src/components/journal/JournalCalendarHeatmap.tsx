import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-react';
import { useTranslation } from '../../i18n/TranslationProvider';
import {
  computeMonthlyCalendar,
  formatSignedR,
  formatSignedUsd,
} from '../../utils/journal/analyticsMath';
import type { JournalTrade } from '../../utils/journal/types';

export interface JournalCalendarHeatmapProps {
  trades: JournalTrade[];
  unit: 'r' | 'usd';
  privacyMode: boolean;
  onEditTrade: (trade: JournalTrade) => void;
  onDeleteTrade: (trade: JournalTrade) => void;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const JournalCalendarHeatmap: React.FC<JournalCalendarHeatmapProps> = ({
  trades,
  unit,
  privacyMode,
  onEditTrade,
  onDeleteTrade,
}) => {
  const { t } = useTranslation();
  const initialDate = useMemo(() => {
    if (trades.length > 0) {
      const sorted = [...trades].sort((a, b) => b.date.localeCompare(a.date));
      const [y, m] = sorted[0].date.split('-').map(Number);
      if (y && m) return { year: y, month: m - 1, dateIso: sorted[0].date };
    }
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth(),
      dateIso: now.toLocaleDateString('en-CA'),
    };
  }, [trades.length]);

  const [cursor, setCursor] = useState<{ year: number; month: number }>({
    year: initialDate.year,
    month: initialDate.month,
  });
  const [selectedDateIso, setSelectedDateIso] = useState<string>(initialDate.dateIso);

  const weeks = useMemo(
    () => computeMonthlyCalendar(trades, cursor.year, cursor.month),
    [trades, cursor.year, cursor.month],
  );

  const monthLabel = new Date(Date.UTC(cursor.year, cursor.month, 1)).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  const shiftMonth = (delta: number) => {
    const dt = new Date(Date.UTC(cursor.year, cursor.month + delta, 1));
    setCursor({ year: dt.getUTCFullYear(), month: dt.getUTCMonth() });
  };

  const selectedTrades = useMemo(
    () => trades.filter((t) => t.date === selectedDateIso),
    [trades, selectedDateIso],
  );

  const selectedNetR = selectedTrades.reduce((acc, t) => acc + t.rRealized, 0);
  const selectedNetUsd = selectedTrades.reduce((acc, t) => acc + (t.pnl ?? 0), 0);

  return (
    <div className="jrn-calendar-layout">
      <section className="jrn-card" aria-label="Monthly P&L calendar heatmap">
        <div className="jrn-cal-header">
          <h2 className="jrn-canvas-title">{monthLabel}</h2>
          <div className="jrn-controls">
            <button
              type="button"
              className="jrn-pill"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
            >
              <ChevronLeft size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="jrn-pill"
              onClick={() => {
                const now = new Date();
                setCursor({ year: now.getFullYear(), month: now.getMonth() });
                setSelectedDateIso(now.toLocaleDateString('en-CA'));
              }}
            >
              {t('Today')}
            </button>
            <button
              type="button"
              className="jrn-pill"
              onClick={() => shiftMonth(1)}
              aria-label={t('Next month')}
            >
              <ChevronRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="jrn-cal-scroll">
          <div className="jrn-cal-inner">
            <div className="jrn-cal-weekdays">
              {WEEKDAYS.map((w) => (
                <div key={w}>{t(w)}</div>
              ))}
              <div>{t('Week')}</div>
            </div>

            {weeks.map((week) => (
              <div key={week.label} className="jrn-cal-week-row">
                {week.days.map((day) => {
                  const isSelected = day.dateIso === selectedDateIso;
                  const toneClass =
                    day.count === 0 ? '' : day.netR > 0 ? 'is-win' : day.netR < 0 ? 'is-loss' : '';
                  return (
                    <button
                      key={day.dateIso}
                      type="button"
                      onClick={() => setSelectedDateIso(day.dateIso)}
                      className={`jrn-cal-cell jrn-tabular ${!day.inMonth ? 'is-outside' : ''} ${toneClass} ${
                        isSelected ? 'is-selected' : ''
                      }`}
                      aria-label={`${day.dateIso}: ${day.count} ${t(day.count === 1 ? 'trade' : 'trades')}, ${formatSignedR(day.netR)}`}
                    >
                      <span className="jrn-cal-day">{day.dayNum}</span>
                      {day.count > 0 && (
                        <>
                          <span
                            className={`jrn-cal-pnl ${
                              day.netR > 0 ? 'jrn-text-win' : day.netR < 0 ? 'jrn-text-loss' : ''
                            } ${unit === 'usd' && privacyMode ? 'jrn-blur-usd' : ''}`}
                          >
                            <bdi dir="ltr">{unit === 'usd' ? formatSignedUsd(day.netUsd) : formatSignedR(day.netR)}</bdi>
                          </span>
                          <span className="jrn-cal-cnt">
                            <bdi dir="ltr">{day.count}</bdi> {t(day.count === 1 ? 'trade' : 'trades')}
                          </span>
                        </>
                      )}
                    </button>
                  );
                })}

                <div className="jrn-week-cell jrn-tabular">
                  <span className="jrn-cal-day">{week.label}</span>
                  <span
                    className={`jrn-cal-pnl ${
                      week.netR > 0 ? 'jrn-text-win' : week.netR < 0 ? 'jrn-text-loss' : ''
                    } ${unit === 'usd' && privacyMode ? 'jrn-blur-usd' : ''}`}
                  >
                    <bdi dir="ltr">{unit === 'usd' ? formatSignedUsd(week.netUsd) : formatSignedR(week.netR)}</bdi>
                  </span>
                  <span className="jrn-cal-cnt">
                    <bdi dir="ltr">{week.count}</bdi> {t(week.count === 1 ? 'trade' : 'trades')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <aside className="jrn-card jrn-inspector" aria-label={t('Session Inspector')}>
        <div className="jrn-cal-header" style={{ marginBottom: 0 }}>
          <div>
            <h2 className="jrn-canvas-title">{t('Session Inspector')}</h2>
            <p className="jrn-prop-sub jrn-tabular">
              <bdi dir="ltr">{selectedDateIso}</bdi> · <bdi dir="ltr">{selectedTrades.length}</bdi> {t(selectedTrades.length === 1 ? 'trade' : 'trades')}
            </p>
          </div>
          {selectedTrades.length > 0 && (
            <span
              className={`jrn-badge jrn-tabular ${
                selectedNetR > 0 ? 'is-win' : selectedNetR < 0 ? 'is-loss' : ''
              } ${unit === 'usd' && privacyMode ? 'jrn-blur-usd' : ''}`}
            >
              <bdi dir="ltr">{unit === 'usd' ? formatSignedUsd(selectedNetUsd) : formatSignedR(selectedNetR)}</bdi>
            </span>
          )}
        </div>

        {selectedTrades.length === 0 ? (
          <p className="jrn-prop-sub">
            {t('No executions logged on this date. Select a highlighted day or log a new trade.')}
          </p>
        ) : (
          selectedTrades.map((trade) => (
            <article key={trade.id} className="jrn-inspector-item">
              <div className="flex items-center justify-between gap-2">
                <strong className="jrn-tabular">
                  {trade.asset} · {trade.direction}
                </strong>
                <span
                  className={`jrn-badge jrn-tabular ${
                    trade.result === 'WIN' ? 'is-win' : trade.result === 'LOSS' ? 'is-loss' : ''
                  }`}
                >
                  <bdi dir="ltr">{formatSignedR(trade.rRealized)}</bdi>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="jrn-badge">{t(trade.playbook || trade.modelUsed || 'Manual')}</span>
                {trade.killzone && <span className="jrn-badge">{t(trade.killzone)}</span>}
                <span className="jrn-badge jrn-tabular">{t('Audit')}{' '}<bdi dir="ltr">{trade.checklistScore}/7</bdi></span>
                {trade.pnl !== undefined && (
                  <span className={`jrn-badge jrn-tabular ${privacyMode ? 'jrn-blur-usd' : ''}`}>
                    <bdi dir="ltr">{formatSignedUsd(trade.pnl)}</bdi>
                  </span>
                )}
              </div>

              {(trade.maeR !== undefined || trade.mfeR !== undefined) && (
                <p className="jrn-prop-sub jrn-tabular">
                  MAE: <bdi dir="ltr">{trade.maeR !== undefined ? `${trade.maeR}R` : '—'}</bdi> · MFE:{' '}
                  <bdi dir="ltr">{trade.mfeR !== undefined ? `${trade.mfeR}R` : '—'}</bdi>
                </p>
              )}

              {trade.psychologyNotes && (
                <p className="jrn-prop-sub" style={{ margin: 0 }}>
                  {trade.psychologyNotes}
                </p>
              )}

              <div className="flex flex-wrap gap-2">
                <button type="button" className="jrn-pill" onClick={() => onEditTrade(trade)}>
                  <Pencil size={13} aria-hidden="true" />
                  {t('Edit')}
                </button>
                <button type="button" className="jrn-pill" onClick={() => onDeleteTrade(trade)}>
                  <Trash2 size={13} aria-hidden="true" />
                  {t('Delete')}
                </button>
              </div>
            </article>
          ))
        )}
      </aside>
    </div>
  );
};
