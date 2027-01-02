import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Pencil,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import { currentDocumentHref } from '../i18n/navigation';
import { useToolStorage } from '../hooks/useToolStorage';
import { Notice } from './ToolUI';
import type {
  DeliverySuitePlan,
  JournalAccountType,
  JournalTrade,
} from '../utils/journal/types';
import {
  JOURNAL_DRAFT_KEY_PREFIX,
  parseBackupJson,
  useJournalStore,
} from '../utils/journal/journalStorage';
import {
  readDeliverySuitePlan,
  syncFromBacktestLab,
} from '../utils/journal/crossLabBridge';
import { parseJournalCsv, type CsvImportPreview } from '../utils/journal/csvImporter';
import {
  computeJournalMetrics,
  computePropEvalMetrics,
  formatSignedR,
  formatSignedUsd,
  sortTradesChronological,
} from '../utils/journal/analyticsMath';
import { JournalEquityCanvas } from './journal/JournalEquityCanvas';
import { JournalCalendarHeatmap } from './journal/JournalCalendarHeatmap';
import { JournalEdgeWorkspace } from './journal/JournalEdgeWorkspace';
import { JournalAuditWorkspace } from './journal/JournalAuditWorkspace';
import {
  createFreshLoggerForm,
  loggerFormFromTrade,
  TradeLoggerDrawer,
  type TradeLoggerFormState,
} from './journal/TradeLoggerDrawer';

export interface TradingJournalProps {
  initialSectionSlug?: string;
  onNavigateUrl?: (url: string) => void;
}

type JournalTabId = 'overview' | 'log-book' | 'analytics' | 'audit-protocol';
type AccountFilterId = 'all' | JournalAccountType;

const isDraftForm = (v: unknown): v is TradeLoggerFormState =>
  !!v &&
  typeof v === 'object' &&
  typeof (v as TradeLoggerFormState).asset === 'string' &&
  Array.isArray((v as TradeLoggerFormState).checks);

function tabFromSectionSlug(slug: string): JournalTabId {
  if (slug === 'analytics') return 'analytics';
  if (slug === 'audit-protocol') return 'audit-protocol';
  if (slug === 'log-book') return 'overview';
  return 'overview';
}

export const TradingJournal: React.FC<TradingJournalProps> = ({
  initialSectionSlug = 'log-book',
}) => {
  const { t } = useTranslation();
  const records = useJournalStore();

  const editId =
    typeof location !== 'undefined' ? new URLSearchParams(location.search).get('edit') : null;
  const [activeTab, setActiveTab] = useState<JournalTabId>(() =>
    tabFromSectionSlug(initialSectionSlug),
  );
  const [drawerOpen, setDrawerOpen] = useState<boolean>(
    () => initialSectionSlug === 'new-entry' || Boolean(editId),
  );
  const [editingTradeId, setEditingTradeId] = useState<string | null>(editId);
  const [accountFilter, setAccountFilter] = useState<AccountFilterId>('all');
  const [unit, setUnit] = useState<'r' | 'usd'>('r');
  const [privacyMode, setPrivacyMode] = useState<boolean>(false);
  const [showPropHud, setShowPropHud] = useState<boolean>(false);

  const draftKey = JOURNAL_DRAFT_KEY_PREFIX + (editingTradeId ? `_${editingTradeId}` : '');
  const draft = useToolStorage<TradeLoggerFormState>(draftKey, createFreshLoggerForm(), isDraftForm);
  const [form, setForm] = useState<TradeLoggerFormState>(createFreshLoggerForm);
  const [toast, setToast] = useState<string>('');
  const [toastAction, setToastAction] = useState<{ label: string; href: string } | null>(null);
  const [deleted, setDeleted] = useState<JournalTrade | null>(null);
  const [csvPreview, setCsvPreview] = useState<CsvImportPreview | null>(null);
  const [deliveryPlan, setDeliveryPlan] = useState<DeliverySuitePlan | null>(null);

  const hydratedEditRef = useRef<string | null>(null);
  const hydratedDraftRef = useRef(false);
  const autoSyncedRef = useRef(false);
  const restoreInputRef = useRef<HTMLInputElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDeliveryPlan(readDeliverySuitePlan());
  }, []);

  useEffect(() => {
    if (records.status !== 'ready' || autoSyncedRef.current) return;
    autoSyncedRef.current = true;
    const { importedEntries, importedCount } = syncFromBacktestLab(records.entries);
    if (importedCount > 0) {
      records.mergeEntries(importedEntries);
    }
  }, [records.status, records.entries, records.mergeEntries]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast('');
      setToastAction(null);
    }, 5500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const editedRecord = useMemo(
    () => (editingTradeId ? records.entries.find((e) => e.id === editingTradeId) ?? null : null),
    [records.entries, editingTradeId],
  );

  useEffect(() => {
    if (records.status === 'ready' && editingTradeId && editedRecord && hydratedEditRef.current !== editingTradeId) {
      hydratedEditRef.current = editingTradeId;
      setForm(loggerFormFromTrade(editedRecord));
    }
  }, [records.status, editingTradeId, editedRecord]);

  useEffect(() => {
    if (!editingTradeId && draft.status === 'ready' && !hydratedDraftRef.current) {
      hydratedDraftRef.current = true;
      setForm({ ...createFreshLoggerForm(), ...draft.value });
    }
  }, [editingTradeId, draft.status, draft.value]);

  // Global 'N' keyboard shortcut to open Slide-Over Logger
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key !== 'n' && ev.key !== 'N') return;
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      const target = ev.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      ev.preventDefault();
      setEditingTradeId(null);
      hydratedEditRef.current = null;
      setDrawerOpen(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filteredEntries = useMemo(() => {
    if (accountFilter === 'all') return records.entries;
    return records.entries.filter((e) => (e.accountType || 'live') === accountFilter);
  }, [records.entries, accountFilter]);

  const propEntries = useMemo(
    () => records.entries.filter((e) => (e.accountType || 'live') === 'prop50k'),
    [records.entries],
  );

  const metrics = useMemo(() => computeJournalMetrics(filteredEntries), [filteredEntries]);
  const propMetrics = useMemo(() => computePropEvalMetrics(propEntries), [propEntries]);
  const orderedDesc = useMemo(
    () => [...sortTradesChronological(filteredEntries)].reverse(),
    [filteredEntries],
  );

  const isCorrupt = records.status === 'corrupt' || draft.status === 'corrupt';
  const propHudVisible = accountFilter === 'prop50k' || showPropHud;

  const openNewDrawer = () => {
    setEditingTradeId(null);
    hydratedEditRef.current = null;
    setDrawerOpen(true);
  };

  const openEditDrawer = (trade: JournalTrade) => {
    setEditingTradeId(trade.id);
    hydratedEditRef.current = trade.id;
    setForm(loggerFormFromTrade(trade));
    setDrawerOpen(true);
  };

  const showToast = (message: string, action: { label: string; href: string } | null = null) => {
    setToast(message);
    setToastAction(action);
  };

  const handleApplyDeliveryPlan = () => {
    const plan = deliveryPlan || readDeliverySuitePlan();
    if (!plan) {
      showToast(
        t('No saved Delivery Suite plan found yet. Open ICT Delivery Suite to create one.'),
        { label: t('Open ICT Delivery Suite'), href: currentDocumentHref('/tools/delivery-suite/') },
      );
      return;
    }
    setDeliveryPlan(plan);
    const next: TradeLoggerFormState = {
      ...form,
      bias: form.bias || `${plan.htfBias} (${plan.weeklyProfile})`,
      liquidity: form.liquidity || plan.dol,
      entry: form.entry || plan.oteLevel,
      dol: plan.dol,
      weeklyProfile: plan.weeklyProfile,
      oteLevel: plan.oteLevel,
      killzone: plan.killzone,
    };
    setForm(next);
    draft.save(next);
    setDrawerOpen(true);
    showToast(t('Pre-filled from Delivery Suite session plan.'));
  };

  const handleSyncBacktest = () => {
    const { importedEntries, importedCount, skippedCount } = syncFromBacktestLab(records.entries);
    if (importedCount === 0) {
      showToast(
        skippedCount > 0
          ? `${t('Backtest Lab already synced')} (${skippedCount}).`
          : t('No closed trades found in Backtest Lab.'),
      );
      return;
    }
    const res = records.mergeEntries(importedEntries);
    showToast(
      res.ok
        ? `${t('Synced')} ${res.importedCount} ${t(res.importedCount === 1 ? 'trade' : 'trades')} (${skippedCount} ${t('skipped')}).`
        : t('Backtest sync could not be saved.'),
    );
  };

  const handleDeleteTrade = (trade: JournalTrade) => {
    if (records.saveEntries(records.entries.filter((v) => v.id !== trade.id))) {
      setDeleted(trade);
      showToast(`${t('Deleted')} ${trade.asset} (${formatSignedR(trade.rRealized)}).`);
    }
  };

  const handleSubmitTrade = (event: React.FormEvent) => {
    event.preventDefault();
    const r = Number(form.r);
    const pnl = form.pnl.trim() ? Number(form.pnl) : undefined;
    const maeR = form.maeR.trim() ? Number(form.maeR) : undefined;
    const mfeR = form.mfeR.trim() ? Number(form.mfeR) : undefined;
    const entryPrice = form.entryPrice.trim() ? Number(form.entryPrice) : undefined;
    const stopPrice = form.stopPrice.trim() ? Number(form.stopPrice) : undefined;

    if (
      !/^\d{2}:\d{2}(?::\d{2})?$/.test(form.time) ||
      !form.asset.trim() ||
      !form.timeframe.trim() ||
      !form.timezone.trim() ||
      (editingTradeId && !records.entries.some((e) => e.id === editingTradeId))
    ) {
      setToast('Record a valid execution time, symbol, and timeframe.');
      return;
    }

    if (
      !form.r.trim() ||
      !Number.isFinite(r) ||
      (pnl !== undefined && !Number.isFinite(pnl)) ||
      (form.result === 'WIN' && (r <= 0 || (pnl !== undefined && pnl <= 0))) ||
      (form.result === 'LOSS' && (r >= 0 || (pnl !== undefined && pnl >= 0))) ||
      (form.result === 'BE' && (r !== 0 || (pnl !== undefined && pnl !== 0)))
    ) {
      setToast('Use positive R/P&L for wins, negative for losses, and zero for breakeven.');
      return;
    }

    const entryRecord: JournalTrade = {
      id: editingTradeId || crypto.randomUUID(),
      date: form.date,
      time: `${form.time} ${form.timezone}`,
      asset: form.asset.trim(),
      direction: form.direction,
      modelUsed: form.playbook,
      playbook: form.playbook,
      timeframe: form.timeframe,
      result: form.result,
      rRealized: r,
      rMultiple: r,
      pnl,
      entryPrice: entryPrice !== undefined && Number.isFinite(entryPrice) ? entryPrice : undefined,
      stopPrice: stopPrice !== undefined && Number.isFinite(stopPrice) ? stopPrice : undefined,
      checklistScore: form.checks.length,
      checklistPassed: form.checks,
      htfBias: form.bias,
      liquiditySwept: form.liquidity,
      entryArray: form.entry,
      stopPlacement: form.stop,
      target: form.target,
      psychologyNotes: form.notes,
      accountType: form.accountType,
      source: editedRecord?.source || (deliveryPlan && form.dol ? 'delivery_prefill' : 'manual'),
      sourceRefId: editedRecord?.sourceRefId,
      killzone: form.killzone,
      dol: form.dol || undefined,
      weeklyProfile: form.weeklyProfile || undefined,
      oteLevel: form.oteLevel || undefined,
      maeR: maeR !== undefined && Number.isFinite(maeR) ? maeR : undefined,
      mfeR: mfeR !== undefined && Number.isFinite(mfeR) ? mfeR : undefined,
      setupQuality: form.setupQuality || undefined,
      mistakeTag: form.mistakeTag,
      screenshotIds: form.screenshotIds.length ? form.screenshotIds : undefined,
    };

    const nextList = editingTradeId
      ? records.entries.map((old) => (old.id === editingTradeId ? entryRecord : old))
      : [entryRecord, ...records.entries];

    if (records.saveEntries(nextList)) {
      try {
        window.localStorage.removeItem(draftKey);
      } catch {
        // Ignore restricted storage
      }
      setDrawerOpen(false);
      setEditingTradeId(null);
      setForm(createFreshLoggerForm());
      setToast(editingTradeId ? 'Execution changes saved.' : 'Execution saved to journal.');
    } else {
      setToast('Not saved to this device. Export a backup before leaving.');
    }
  };

  const navTabs: { id: JournalTabId; label: string; path: string }[] = [
    { id: 'overview', label: 'Overview', path: '/tools/journal/' },
    { id: 'log-book', label: 'Trade Log', path: '/tools/journal/' },
    { id: 'analytics', label: 'Edge & Killzones', path: '/tools/journal/analytics/' },
    { id: 'audit-protocol', label: '7-Point Audit', path: '/tools/journal/audit-protocol/' },
  ];

  return (
    <div className="journal-v2-shell">
      {/* 1. Top Command Bar & Account Controls */}
      <section className="jrn-card jrn-command-bar" aria-label="Journal command bar">
        <nav className="jrn-tabs" aria-label={t('Journal views')}>
          {navTabs.map((tab) => (
            <a
              key={tab.id}
              href={currentDocumentHref(tab.path)}
              className="jrn-pill"
              aria-current={activeTab === tab.id ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                setActiveTab(tab.id);
              }}
            >
              {t(tab.label)}
            </a>
          ))}
        </nav>

        <div className="jrn-controls">
          <div className="jrn-seg" role="group" aria-label={t('Account filter')}>
            {(
              [
                ['all', 'All'],
                ['live', 'Live'],
                ['prop50k', '$50k Prop'],
                ['backtest', 'Backtest'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className="jrn-seg-btn"
                aria-pressed={accountFilter === id}
                onClick={() => setAccountFilter(id)}
              >
                {t(label)}
              </button>
            ))}
          </div>

          <div className="jrn-seg" role="group" aria-label={t('Display unit')}>
            <button
              type="button"
              className="jrn-seg-btn"
              aria-pressed={unit === 'r'}
              onClick={() => setUnit('r')}
            >
              R
            </button>
            <button
              type="button"
              className="jrn-seg-btn"
              aria-pressed={unit === 'usd'}
              onClick={() => setUnit('usd')}
            >
              $
            </button>
          </div>

          <button
            type="button"
            className="jrn-pill"
            aria-pressed={privacyMode}
            onClick={() => setPrivacyMode((v) => !v)}
            title={t('Blur dollar amounts while keeping R and percentages visible')}
          >
            {privacyMode ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
            {t('Privacy')}
          </button>

          {accountFilter !== 'prop50k' && (
            <button
              type="button"
              className="jrn-pill"
              aria-pressed={showPropHud}
              onClick={() => setShowPropHud((v) => !v)}
            >
              {t('Prop HUD')}
            </button>
          )}

          <button type="button" className="jrn-pill" onClick={handleSyncBacktest}>
            <RefreshCw size={14} aria-hidden="true" />
            {t('Sync Backtest Lab')}
          </button>

          <button type="button" className="jrn-pill" onClick={handleApplyDeliveryPlan}>
            <Sparkles size={14} aria-hidden="true" />
            {t('Pre-fill Delivery Suite Plan')}
          </button>

          <button type="button" className="jrn-cta" onClick={openNewDrawer}>
            <Plus size={15} aria-hidden="true" />
            {t('Log Trade')}
            <kbd className="jrn-kbd">N</kbd>
          </button>
        </div>
      </section>

      {/* Corrupt Storage Recovery Banner (Strict client-only hydration guard) */}
      {isCorrupt && (
        <div role="alert" className="jrn-card space-y-3" style={{ borderInlineStart: '3px solid var(--jrn-loss)' }}>
          <p className="jrn-text-loss" style={{ margin: 0, fontWeight: 500 }}>
            {records.error || draft.error}
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              className="jrn-pill"
              onClick={() => records.exportBackup(form, draftKey)}
            >
              Export recovery backup
            </button>
            {records.unreadable && (
              <button
                type="button"
                className="jrn-pill"
                onClick={() => {
                  if (confirm(t('Export a backup first. Reset unreadable journal records?'))) {
                    records.resetCorruptStorage();
                  }
                }}
              >
                Reset unreadable records
              </button>
            )}
          </div>
        </div>
      )}

      {/* 2. Conditional $50k Prop Eval Guardrail HUD */}
      {propHudVisible && (
        <section className="jrn-card jrn-prop-hud" aria-label={t('$50k Prop Eval Guardrail HUD')}>
          <div className="jrn-prop-metric">
            <span className="jrn-prop-label">{t('EVAL BALANCE')}</span>
            <strong className={`jrn-prop-val jrn-tabular ${privacyMode ? 'jrn-blur-usd' : ''}`}>
              <bdi dir="ltr">${propMetrics.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</bdi>
            </strong>
            <span className="jrn-prop-sub jrn-tabular">
              <bdi dir="ltr">{propMetrics.tradeCount}</bdi> {t(propMetrics.tradeCount === 1 ? 'trade' : 'trades')} · {t('Peak')}{' '}
              <span className={privacyMode ? 'jrn-blur-usd' : undefined}>
                <bdi dir="ltr">${propMetrics.peakBalance.toLocaleString('en-US', { maximumFractionDigits: 0 })}</bdi>
              </span>
            </span>
          </div>

          <div className="jrn-prop-metric">
            <span className="jrn-prop-label">{t('PROFIT TARGET ($3,000 / 6%)')}</span>
            <strong className="jrn-prop-val jrn-tabular">
              <bdi dir="ltr">{propMetrics.targetProgressPct.toFixed(1)}%</bdi>
            </strong>
            <div className="jrn-progress-track">
              <div
                className="jrn-progress-fill"
                style={{ width: `${propMetrics.targetProgressPct}%` }}
              />
            </div>
          </div>

          <div className="jrn-prop-metric">
            <span className="jrn-prop-label">{t('TRAILING MLL CUSHION')}</span>
            <strong
              className={`jrn-prop-val jrn-tabular ${
                propMetrics.mllCushion < 500
                  ? 'jrn-text-loss'
                  : propMetrics.mllCushion < 1000
                    ? 'jrn-text-amber'
                    : 'jrn-text-win'
              } ${privacyMode ? 'jrn-blur-usd' : ''}`}
            >
              <bdi dir="ltr">${propMetrics.mllCushion.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</bdi>
            </strong>
            <span className="jrn-prop-sub jrn-tabular">
              {t('Floor')}{' '}
              <span className={privacyMode ? 'jrn-blur-usd' : undefined}>
                <bdi dir="ltr">${propMetrics.mllFloor.toLocaleString('en-US', { maximumFractionDigits: 0 })}</bdi>
              </span>
            </span>
          </div>

          <div className="jrn-prop-metric">
            <span className="jrn-prop-label">{t('DAILY LOSS GUARDRAIL ($1,000)')}</span>
            <strong
              className={`jrn-prop-val jrn-tabular ${
                propMetrics.dailyLossRemaining < 300 ? 'jrn-text-loss' : 'jrn-text-win'
              } ${privacyMode ? 'jrn-blur-usd' : ''}`}
            >
              <bdi dir="ltr">${propMetrics.dailyLossRemaining.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</bdi> {t('left')}
            </strong>
            <span className="jrn-prop-sub jrn-tabular">
              {t('Today')}{' '}
              <span className={privacyMode ? 'jrn-blur-usd' : undefined}>
                <bdi dir="ltr">{formatSignedUsd(propMetrics.todayPnlUsd)}</bdi>
              </span>
            </span>
          </div>
        </section>
      )}

      {/* 3. 5-KPI Stripe-Style Header Strip */}
      <section className="jrn-kpi-strip" aria-label={t('Performance KPI summary')}>
        <div className="jrn-card jrn-kpi-card">
          <span className="jrn-kpi-label">{t('Net Performance')}</span>
          <strong
            className={`jrn-kpi-value jrn-tabular ${
              (unit === 'usd' ? metrics.netUsd : metrics.netR) > 0
                ? 'jrn-text-win'
                : (unit === 'usd' ? metrics.netUsd : metrics.netR) < 0
                  ? 'jrn-text-loss'
                  : ''
            } ${unit === 'usd' && privacyMode ? 'jrn-blur-usd' : ''}`}
          >
            <bdi dir="ltr">
              {unit === 'usd' ? formatSignedUsd(metrics.netUsd) : formatSignedR(metrics.netR)}
            </bdi>
          </strong>
          <span className={`jrn-kpi-sub jrn-tabular ${unit === 'r' && privacyMode ? 'jrn-blur-usd' : ''}`}>
            {unit === 'usd' ? (
              <bdi dir="ltr">{formatSignedR(metrics.netR)}</bdi>
            ) : metrics.hasUsd ? (
              <bdi dir="ltr">{formatSignedUsd(metrics.netUsd)}</bdi>
            ) : (
              t('No USD recorded')
            )}
          </span>
        </div>

        <div className="jrn-card jrn-kpi-card">
          <span className="jrn-kpi-label">{t('Calculated win rate')}</span>
          <strong className="jrn-kpi-value jrn-tabular">
            <bdi dir="ltr">{metrics.totalTrades ? `${metrics.winRate.toFixed(1)}%` : '—'}</bdi>
          </strong>
          <span className="jrn-kpi-sub jrn-tabular">
            <bdi dir="ltr">{metrics.wins}W-{metrics.losses}L-{metrics.breakevens}BE</bdi> · {t('Avg')}{' '}
            {unit === 'usd' ? (
              <span className={privacyMode ? 'jrn-blur-usd' : undefined}>
                <bdi dir="ltr">{formatSignedUsd(metrics.avgWinUsd)} / {formatSignedUsd(metrics.avgLossUsd)}</bdi>
              </span>
            ) : (
              <bdi dir="ltr">{formatSignedR(metrics.avgWinR)} / {formatSignedR(metrics.avgLossR)}</bdi>
            )}
          </span>
        </div>

        <div className="jrn-card jrn-kpi-card">
          <span className="jrn-kpi-label">{t('Expectancy')}</span>
          <strong
            className={`jrn-kpi-value jrn-tabular ${
              (unit === 'usd' ? metrics.netUsd : metrics.expectancyR) > 0
                ? 'jrn-text-win'
                : (unit === 'usd' ? metrics.netUsd : metrics.expectancyR) < 0
                  ? 'jrn-text-loss'
                  : ''
            } ${unit === 'usd' && privacyMode ? 'jrn-blur-usd' : ''}`}
          >
            {metrics.totalTrades ? (
              <>
                <bdi dir="ltr">
                  {unit === 'usd'
                    ? formatSignedUsd(metrics.netUsd / metrics.totalTrades)
                    : formatSignedR(metrics.expectancyR)}
                </bdi>
                /{t('trade')}
              </>
            ) : (
              '—'
            )}
          </strong>
          <span className="jrn-kpi-sub jrn-tabular">
            {t('Profit Factor')}:{' '}
            <bdi dir="ltr">
              {metrics.profitFactor === null
                ? '—'
                : metrics.profitFactor === Infinity
                  ? '∞'
                  : metrics.profitFactor.toFixed(2)}
            </bdi>
            {unit === 'usd' && metrics.totalTrades > 0 && (
              <> · <bdi dir="ltr">{formatSignedR(metrics.expectancyR)}/{t('trade')}</bdi></>
            )}
          </span>
        </div>

        <div className="jrn-card jrn-kpi-card">
          <span className="jrn-kpi-label">{t('Max Drawdown')}</span>
          <strong
            className={`jrn-kpi-value jrn-tabular ${
              (unit === 'usd' ? metrics.maxDrawdownUsd : metrics.maxDrawdownR) < 0 ? 'jrn-text-loss' : ''
            } ${unit === 'usd' && privacyMode ? 'jrn-blur-usd' : ''}`}
          >
            <bdi dir="ltr">
              {unit === 'usd' ? formatSignedUsd(metrics.maxDrawdownUsd) : formatSignedR(metrics.maxDrawdownR)}
            </bdi>
          </strong>
          <span className="jrn-kpi-sub jrn-tabular">
            {unit === 'usd' && (
              <><bdi dir="ltr">{formatSignedR(metrics.maxDrawdownR)}</bdi> · </>
            )}
            {t('Stop-widening')}: <bdi dir="ltr">{metrics.stopWideningCount}</bdi>
          </span>
        </div>

        <div className="jrn-card jrn-kpi-card">
          <span className="jrn-kpi-label">{t('Process Quality')}</span>
          <strong className="jrn-kpi-value jrn-tabular">
            <bdi dir="ltr">{metrics.totalTrades ? `${metrics.avgChecklist.toFixed(1)}/7` : '—'}</bdi>
          </strong>
          <span className="jrn-kpi-sub jrn-tabular">
            {t('On-Plan')} <bdi dir="ltr">{metrics.onPlanPct.toFixed(0)}%</bdi> · {t('Off-Plan')}{' '}
            {unit === 'usd' ? (
              <span className={privacyMode ? 'jrn-blur-usd' : undefined}>
                <bdi dir="ltr">{formatSignedUsd(metrics.offPlanCostUsd)}</bdi>
              </span>
            ) : (
              <bdi dir="ltr">{formatSignedR(metrics.offPlanCostR)}</bdi>
            )}
          </span>
        </div>
      </section>

      {/* 4 & 5. Overview Workspace */}
      {activeTab === 'overview' && (
        <>
          <JournalEquityCanvas trades={filteredEntries} unit={unit} privacyMode={privacyMode} />
          <JournalCalendarHeatmap
            trades={filteredEntries}
            unit={unit}
            privacyMode={privacyMode}
            onEditTrade={openEditDrawer}
            onDeleteTrade={handleDeleteTrade}
          />
        </>
      )}

      {/* Trade Log Tab */}
      {activeTab === 'log-book' && (
        <section className="jrn-card space-y-4">
          <div className="jrn-canvas-header" style={{ marginBottom: 0 }}>
            <h2 className="jrn-canvas-title">
              {t('Execution Ledger')} (<bdi dir="ltr">{orderedDesc.length}</bdi> {t(orderedDesc.length === 1 ? 'trade' : 'trades')})
            </h2>
          </div>
          {orderedDesc.length === 0 ? (
            <p className="jrn-prop-sub">{t('No executions match the current account filter.')}</p>
          ) : (
            <div className="jrn-table-wrap">
              <table className="jrn-table jrn-tabular">
                <thead>
                  <tr>
                    <th>{t('Date')}</th>
                    <th>{t('Asset')}</th>
                    <th>{t('Dir')}</th>
                    <th>{t('Playbook')}</th>
                    <th>{t('Entry → Exit')}</th>
                    <th>{t('Killzone')}</th>
                    <th>R</th>
                    <th>{t('Net $')}</th>
                    <th>{t('Audit')}</th>
                    <th>{t('Actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {orderedDesc.map((trade) => (
                    <tr key={trade.id}>
                      <td><bdi dir="ltr">{trade.date}</bdi></td>
                      <td>
                        <strong>{trade.asset}</strong>
                      </td>
                      <td>{trade.direction}</td>
                      <td>{t(trade.playbook || trade.modelUsed || 'Manual')}</td>
                      <td>
                        {trade.entryPrice !== undefined && trade.exitPrice !== undefined ? (
                          <bdi dir="ltr">{trade.entryPrice.toFixed(2)} → {trade.exitPrice.toFixed(2)}</bdi>
                        ) : trade.entryPrice !== undefined ? (
                          <bdi dir="ltr">{trade.entryPrice.toFixed(2)}</bdi>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>{trade.killzone ? t(trade.killzone) : '—'}</td>
                      <td className={trade.rRealized > 0 ? 'jrn-text-win' : trade.rRealized < 0 ? 'jrn-text-loss' : ''}>
                        <bdi dir="ltr">{formatSignedR(trade.rRealized)}</bdi>
                      </td>
                      <td className={privacyMode ? 'jrn-blur-usd' : undefined}>
                        <bdi dir="ltr">{trade.pnl !== undefined ? formatSignedUsd(trade.pnl) : '—'}</bdi>
                      </td>
                      <td><bdi dir="ltr">{trade.checklistScore}/7</bdi></td>
                      <td>
                        <div className="flex items-center gap-1.5">
                          {trade.source === 'backtest_sync' &&
                            trade.entryEpoch &&
                            (trade.rRealized < 0 || (trade.mistakeTag && trade.mistakeTag !== 'None')) && (
                              <a
                                href={`${currentDocumentHref('/tools/backtest/')}?retryEpoch=${trade.entryEpoch}&tradeId=${encodeURIComponent(trade.id)}&origR=${trade.rRealized}`}
                                className="jrn-pill"
                              >
                                {t('Retry Blunder →')}
                              </a>
                            )}
                          <button type="button" className="jrn-pill" onClick={() => openEditDrawer(trade)}>
                            <Pencil size={12} aria-hidden="true" />
                            {t('Edit')}
                          </button>
                          <button type="button" className="jrn-pill" onClick={() => handleDeleteTrade(trade)}>
                            <Trash2 size={12} aria-hidden="true" />
                            {t('Delete')}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Edge & Killzones Tab */}
      {activeTab === 'analytics' && (
        <JournalEdgeWorkspace
          trades={filteredEntries}
          privacyMode={privacyMode}
          onEditTrade={openEditDrawer}
        />
      )}

      {/* 7-Point Audit Tab */}
      {activeTab === 'audit-protocol' && (
        <JournalAuditWorkspace trades={filteredEntries} privacyMode={privacyMode} />
      )}

      {/* Local-First Backup & CSV Import Bar */}
      <section className="jrn-card space-y-3" aria-label="Local backup and CSV import">
        <Notice>
          Records and drafts stay in this browser on this device. They are not synced or sent to LearnSMC. Export regular backups; clearing browser data removes local records. Demo trades are not included in your statistics.
        </Notice>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            className="jrn-pill"
            onClick={() => records.exportBackup(form, draftKey)}
          >
            <Download size={14} aria-hidden="true" />
            {t('Export JSON backup')}
          </button>
          <button type="button" className="jrn-pill" onClick={() => restoreInputRef.current?.click()}>
            <Upload size={14} aria-hidden="true" />
            {t('Restore JSON backup')}
          </button>
          <button type="button" className="jrn-pill" onClick={() => csvInputRef.current?.click()}>
            <FileSpreadsheet size={14} aria-hidden="true" />
            {t('Import CSV')}
          </button>

          <input
            ref={restoreInputRef}
            className="sr-only"
            type="file"
            accept="application/json,.json"
            onChange={async (e) => {
              try {
                const file = e.target.files?.[0];
                if (!file) return;
                const incoming = parseBackupJson(await file.text());
                const res = records.mergeEntries(incoming);
                showToast(
                  res.ok
                    ? `${t('Restored')} ${res.importedCount} ${t(res.importedCount === 1 ? 'trade' : 'trades')} (${res.skippedCount} ${t('existing preserved')}).`
                    : t('Restore not saved.'),
                );
              } catch {
                showToast(t('Invalid backup. Records were not changed.'));
              }
              e.target.value = '';
            }}
          />
          <input
            ref={csvInputRef}
            className="sr-only"
            type="file"
            accept=".csv,text/csv"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (!file) return;
              try {
                const preview = parseJournalCsv(await file.text());
                setCsvPreview(preview);
                if (preview.warnings.length) setToast(preview.warnings[0]);
              } catch {
                setToast('Could not read CSV file.');
              }
            }}
          />
        </div>

        {csvPreview && csvPreview.trades.length > 0 && (
          <div className="jrn-inspector-item">
            <p style={{ margin: 0 }}>
              {t('Ready to import')}{' '}
              <strong>
                <bdi dir="ltr">{csvPreview.trades.length}</bdi> {t(csvPreview.trades.length === 1 ? 'trade' : 'trades')}
              </strong>{' '}
              ({csvPreview.format}
              {csvPreview.skippedRows > 0 ? `, ${csvPreview.skippedRows} ${t('skipped')}` : ''}).
            </p>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                className="jrn-cta"
                onClick={() => {
                  const res = records.mergeEntries(csvPreview.trades);
                  showToast(
                    res.ok
                      ? `${t('Imported')} ${res.importedCount} ${t(res.importedCount === 1 ? 'trade' : 'trades')} (${res.skippedCount} ${t('duplicates skipped')}).`
                      : t('CSV import could not be saved.'),
                  );
                  setCsvPreview(null);
                }}
              >
                {t('Commit import')}
              </button>
              <button type="button" className="jrn-pill" onClick={() => setCsvPreview(null)}>
                {t('Cancel')}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 6. Slide-Over Trade Logger Drawer */}
      <TradeLoggerDrawer
        open={drawerOpen}
        isEditing={Boolean(editingTradeId)}
        form={form}
        deliveryPlan={deliveryPlan}
        saveDisabled={records.unreadable}
        onChange={(next) => {
          setForm(next);
          draft.save(next);
        }}
        onApplyDeliveryPlan={handleApplyDeliveryPlan}
        onSubmit={handleSubmitTrade}
        onClose={() => setDrawerOpen(false)}
      />

      <noscript>
        <div className="jrn-card">
          <p style={{ margin: 0 }}>
            LearnSMC Trading Journal requires JavaScript to read and store your local execution log, 7-point ICT audit, NY ET killzone matrix, and MAE/MFE analytics in browser storage.
          </p>
        </div>
      </noscript>

      <footer className="jrn-card ymyl-disclaimer">
        <p style={{ margin: 0 }}>
          {t('Independent educational practice tool; not affiliated with or endorsed by ICT. Trade records stay in this browser on your device and are for self-review only—not financial advice or a promise of profitability.')}{' '}
          <a href={currentDocumentHref('/disclaimer/')}>{t('Read the risk disclosure')}</a>.
        </p>
      </footer>

      {/* Bottom-Center Toast (Never overlaps drawer Save Execution button) */}
      {(toast || deleted) && (
        <div className="jrn-toast" role="status" aria-live="polite">
          <span>{toast || (deleted ? `${t('Deleted')} ${deleted.asset}.` : '')}</span>
          {toastAction && (
            <a className="jrn-toast-link" href={toastAction.href}>
              {toastAction.label}
            </a>
          )}
          {deleted && (
            <button
              type="button"
              className="jrn-pill"
              onClick={() => {
                if (records.saveEntries([deleted, ...records.entries])) {
                  setDeleted(null);
                  showToast(t('Entry restored.'));
                }
              }}
            >
              {t('Undo')}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
