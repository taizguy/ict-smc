import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Camera, Sparkles, X } from 'lucide-react';
import { useTranslation } from '../../i18n/TranslationProvider';
import {
  deleteScreenshot,
  getScreenshotObjectUrl,
  saveScreenshot,
} from '../../utils/journal/mediaStore';
import type {
  DeliverySuitePlan,
  JournalAccountType,
  JournalKillzone,
  JournalMistakeTag,
  JournalPlaybook,
  JournalSetupQuality,
  JournalTrade,
} from '../../utils/journal/types';

export const SEVEN_POINT_CHECKS = [
  'Higher timeframe thesis recorded',
  'Entry location described',
  'Liquidity observation recorded',
  'Confirmation or absence recorded',
  'Entry area defined',
  'Stop and risk defined',
  'Session and timezone recorded',
] as const;

const PLAYBOOK_TEMPLATES: readonly JournalPlaybook[] = [
  '2022 Mentorship Model',
  'ICT Silver Bullet',
  'Breaker & IFVG Reversal',
  'Opening Range & Judas',
  'OTE Pullback Continuation',
  'HTF Bias & Daily DOL',
  'SMT & Session Sweep',
  'Trade Management & Partials',
];

const KILLZONES: readonly JournalKillzone[] = [
  'Asia',
  'London',
  'NY AM',
  'NY Silver Bullet AM',
  'NY Lunch',
  'NY PM',
  'NY Silver Bullet PM',
  'Outside KZ',
];

const MISTAKE_TAGS: readonly JournalMistakeTag[] = [
  'None',
  'Early Entry',
  'Chased',
  'Moved SL',
  'Overtraded',
  'FOMO',
  'Revenge',
];

export interface TradeLoggerFormState {
  asset: string;
  direction: 'LONG' | 'SHORT';
  accountType: JournalAccountType;
  playbook: string;
  killzone: JournalKillzone;
  date: string;
  time: string;
  timezone: string;
  timeframe: string;
  result: 'WIN' | 'LOSS' | 'BE';
  r: string;
  pnl: string;
  entryPrice: string;
  stopPrice: string;
  exitPrice: string;
  maeR: string;
  mfeR: string;
  setupQuality: '' | JournalSetupQuality;
  mistakeTag: JournalMistakeTag;
  bias: string;
  liquidity: string;
  entry: string;
  stop: string;
  target: string;
  dol: string;
  weeklyProfile: string;
  oteLevel: string;
  notes: string;
  checks: string[];
  screenshotIds: string[];
}

export function createFreshLoggerForm(): TradeLoggerFormState {
  return {
    asset: '',
    direction: 'LONG',
    accountType: 'live',
    playbook: '2022 Mentorship Model',
    killzone: 'NY AM',
    date: typeof window !== 'undefined' ? new Date().toLocaleDateString('en-CA') : '2026-01-01',
    time: '',
    timezone:
      typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'America/New_York',
    timeframe: '5m',
    result: 'WIN',
    r: '',
    pnl: '',
    entryPrice: '',
    stopPrice: '',
    exitPrice: '',
    maeR: '',
    mfeR: '',
    setupQuality: '',
    mistakeTag: 'None',
    bias: '',
    liquidity: '',
    entry: '',
    stop: '',
    target: '',
    dol: '',
    weeklyProfile: '',
    oteLevel: '',
    notes: '',
    checks: [],
    screenshotIds: [],
  };
}

export function loggerFormFromTrade(trade: JournalTrade): TradeLoggerFormState {
  return {
    ...createFreshLoggerForm(),
    asset: trade.asset,
    direction: trade.direction,
    accountType: trade.accountType || 'live',
    playbook: trade.playbook || trade.modelUsed || '2022 Model',
    killzone: trade.killzone || 'NY AM',
    date: trade.date,
    time: trade.time?.split(' ')[0] || '',
    timezone:
      trade.time?.split(' ').slice(1).join(' ') ||
      (typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'America/New_York'),
    timeframe: trade.timeframe,
    result:
      trade.result === 'Win'
        ? 'WIN'
        : trade.result === 'Loss'
          ? 'LOSS'
          : trade.result === 'Breakeven'
            ? 'BE'
            : trade.result === 'Missed'
              ? 'BE'
              : trade.result,
    r: String(trade.rRealized),
    pnl: trade.pnl === undefined ? '' : String(trade.pnl),
    entryPrice: trade.entryPrice !== undefined ? String(trade.entryPrice) : '',
    stopPrice: trade.stopPrice !== undefined ? String(trade.stopPrice) : '',
    exitPrice: '',
    maeR: trade.maeR !== undefined ? String(trade.maeR) : '',
    mfeR: trade.mfeR !== undefined ? String(trade.mfeR) : '',
    setupQuality: trade.setupQuality || '',
    mistakeTag: trade.mistakeTag || 'None',
    bias: trade.htfBias,
    liquidity: trade.liquiditySwept,
    entry: trade.entryArray,
    stop: trade.stopPlacement || '',
    target: trade.target || '',
    dol: trade.dol || '',
    weeklyProfile: trade.weeklyProfile || '',
    oteLevel: trade.oteLevel || '',
    notes: trade.psychologyNotes || '',
    checks: trade.checklistPassed || [],
    screenshotIds: trade.screenshotIds || [],
  };
}

export interface TradeLoggerDrawerProps {
  open: boolean;
  isEditing: boolean;
  form: TradeLoggerFormState;
  deliveryPlan: DeliverySuitePlan | null;
  saveDisabled: boolean;
  onChange: (next: TradeLoggerFormState) => void;
  onApplyDeliveryPlan: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

export const TradeLoggerDrawer: React.FC<TradeLoggerDrawerProps> = ({
  open,
  isEditing,
  form,
  deliveryPlan,
  saveDisabled,
  onChange,
  onApplyDeliveryPlan,
  onSubmit,
  onClose,
}) => {
  const { t } = useTranslation();
  const screenshotInputRef = useRef<HTMLInputElement>(null);
  const [thumbUrls, setThumbUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open || typeof window === 'undefined') return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    const created: string[] = [];
    Promise.all(
      (form.screenshotIds || []).map(async (id) => {
        const url = await getScreenshotObjectUrl(id);
        return url ? ([id, url] as const) : null;
      }),
    ).then((pairs) => {
      if (!active) {
        pairs.forEach((p) => {
          if (p) URL.revokeObjectURL(p[1]);
        });
        return;
      }
      const map: Record<string, string> = {};
      for (const p of pairs) {
        if (p) {
          map[p[0]] = p[1];
          created.push(p[1]);
        }
      }
      setThumbUrls(map);
    });
    return () => {
      active = false;
      created.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [open, form.screenshotIds]);

  if (!open) return null;

  const update = <K extends keyof TradeLoggerFormState>(k: K, val: TradeLoggerFormState[K]) => {
    const next = { ...form, [k]: val };
    if (k === 'entryPrice' || k === 'stopPrice' || k === 'exitPrice' || k === 'direction') {
      const en = Number(next.entryPrice);
      const sl = Number(next.stopPrice);
      const ex = Number(next.exitPrice);
      if (
        next.entryPrice.trim() &&
        next.stopPrice.trim() &&
        next.exitPrice.trim() &&
        Number.isFinite(en) &&
        Number.isFinite(sl) &&
        Number.isFinite(ex) &&
        Math.abs(en - sl) > 0
      ) {
        const risk = Math.abs(en - sl);
        const diff = next.direction === 'LONG' ? ex - en : en - ex;
        const calcR = Math.round((diff / risk) * 100) / 100;
        next.r = String(calcR);
        next.result = calcR > 0 ? 'WIN' : calcR < 0 ? 'LOSS' : 'BE';
      }
    }
    onChange(next);
  };

  const rNum = Number(form.r);
  const hasStopWideningWarning = form.r.trim() !== '' && Number.isFinite(rNum) && rNum < -1.0;

  const handleUpload = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    ev.target.value = '';
    if (!file) return;
    try {
      const saved = await saveScreenshot(file);
      update('screenshotIds', [...form.screenshotIds, saved.id]);
    } catch {
      // Ignore failed decode
    }
  };

  const handleRemoveShot = async (id: string) => {
    await deleteScreenshot(id);
    update(
      'screenshotIds',
      form.screenshotIds.filter((x) => x !== id),
    );
  };

  const drawerNode = (
    <div className="journal-v2-shell jrn-drawer-portal">
      <div
        className="jrn-drawer-backdrop"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <form
          className="jrn-drawer"
          role="dialog"
          aria-modal="true"
          aria-label={t(isEditing ? 'Edit Execution' : 'Log Execution')}
          onSubmit={onSubmit}
        >
        <div className="jrn-drawer-head">
          <div>
            <h2 className="jrn-canvas-title" style={{ margin: 0 }}>
              {t(isEditing ? 'Edit Execution' : 'Log Execution')}
            </h2>
            <p className="jrn-prop-sub">{t('Drafts auto-save locally on this device.')}</p>
          </div>
          <div className="flex items-center gap-2">
            {!isEditing && deliveryPlan && (
              <button type="button" className="jrn-pill" onClick={onApplyDeliveryPlan}>
                <Sparkles size={13} aria-hidden="true" />
                {t('Pre-fill Delivery Suite')}
              </button>
            )}
            <button type="button" className="jrn-pill" onClick={onClose} aria-label={t('Close drawer')}>
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="jrn-drawer-body">
          {/* Playbook 1-click template pills */}
          <div className="space-y-2">
            <span className="jrn-prop-label">{t('Playbook')}</span>
            <div className="flex flex-wrap gap-1.5">
              {PLAYBOOK_TEMPLATES.map((pb) => (
                <button
                  key={pb}
                  type="button"
                  className="jrn-pill"
                  aria-pressed={form.playbook === pb}
                  onClick={() => update('playbook', pb)}
                >
                  {t(pb)}
                </button>
              ))}
            </div>
          </div>

          {/* Core Execution Grid */}
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="jrn-prop-label">{t('Symbol / Asset *')}</span>
              <input
                name="asset"
                required
                placeholder="NQ, MNQ, EURUSD..."
                value={form.asset}
                onChange={(e) => update('asset', e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="jrn-prop-label">{t('Account')}</span>
              <select
                value={form.accountType}
                onChange={(e) => update('accountType', e.target.value as JournalAccountType)}
              >
                <option value="live">{t('Live / Personal')}</option>
                <option value="prop50k">{t('$50k Prop Eval')}</option>
                <option value="backtest">{t('Backtest')}</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="jrn-prop-label">{t('Date *')}</span>
              <input
                name="date"
                type="date"
                required
                value={form.date}
                onChange={(e) => update('date', e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="jrn-prop-label">{t('Execution Time *')}</span>
              <input
                name="time"
                type="time"
                required
                value={form.time}
                onChange={(e) => update('time', e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="jrn-prop-label">{t('Direction')}</span>
              <select
                value={form.direction}
                onChange={(e) => update('direction', e.target.value as 'LONG' | 'SHORT')}
              >
                <option value="LONG">LONG</option>
                <option value="SHORT">SHORT</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="jrn-prop-label">{t('Killzone')}</span>
              <select
                value={form.killzone}
                onChange={(e) => update('killzone', e.target.value as JournalKillzone)}
              >
                {KILLZONES.map((kz) => (
                  <option key={kz} value={kz}>
                    {t(kz)}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="jrn-prop-label">{t('Timeframe *')}</span>
              <input
                name="timeframe"
                required
                value={form.timeframe}
                onChange={(e) => update('timeframe', e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="jrn-prop-label">{t('Timezone *')}</span>
              <input
                name="timezone"
                required
                value={form.timezone}
                onChange={(e) => update('timezone', e.target.value)}
              />
            </label>
          </div>

          {/* Live R-Multiple Auto-Calculator */}
          <div className="grid grid-cols-3 gap-2">
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="jrn-prop-label">{t('Entry Price')}</span>
              <input
                type="number"
                step="any"
                placeholder={t('Optional')}
                value={form.entryPrice}
                onChange={(e) => update('entryPrice', e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="jrn-prop-label">{t('Stop Price')}</span>
              <input
                type="number"
                step="any"
                placeholder={t('Optional')}
                value={form.stopPrice}
                onChange={(e) => update('stopPrice', e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="jrn-prop-label">{t('Exit Price')}</span>
              <input
                type="number"
                step="any"
                placeholder={t('Optional')}
                value={form.exitPrice}
                onChange={(e) => update('exitPrice', e.target.value)}
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="jrn-prop-label">{t('Result')}</span>
              <select
                value={form.result}
                onChange={(e) => update('result', e.target.value as 'WIN' | 'LOSS' | 'BE')}
              >
                <option value="WIN">WIN</option>
                <option value="LOSS">LOSS</option>
                <option value="BE">BE</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="jrn-prop-label">{t('Realized R *')}</span>
              <input
                name="r"
                type="number"
                step="any"
                required
                value={form.r}
                onChange={(e) => update('r', e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="jrn-prop-label">{t('Net USD ($)')}</span>
              <input
                name="pnl"
                type="number"
                step="any"
                placeholder={t('Optional')}
                value={form.pnl}
                onChange={(e) => update('pnl', e.target.value)}
              />
            </label>
          </div>

          {hasStopWideningWarning && (
            <div className={`jrn-guardrail-warn ${rNum <= -1.5 ? 'is-severe' : ''}`} role="status">
              {t('Stop-Widening Guardrail: Realized loss exceeds -1.0R')} (<bdi dir="ltr">{rNum.toFixed(2)}R</bdi>). {t('Verify whether the stop was moved or slippage occurred.')}
            </div>
          )}

          {/* MAE / MFE / Quality / Mistake Tag */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1 text-xs">
              <span className="jrn-prop-label">{t('Setup Quality')}</span>
              <div className="flex gap-1.5">
                {(['A+', 'B', 'C'] as const).map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="jrn-pill"
                    aria-pressed={form.setupQuality === q}
                    onClick={() => update('setupQuality', form.setupQuality === q ? '' : q)}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="jrn-prop-label">{t('Mistake Tag')}</span>
              <select
                value={form.mistakeTag}
                onChange={(e) => update('mistakeTag', e.target.value as JournalMistakeTag)}
              >
                {MISTAKE_TAGS.map((tag) => (
                  <option key={tag} value={tag}>
                    {t(tag)}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="jrn-prop-label">{t('MAE (R)')}</span>
              <input
                type="number"
                step="any"
                placeholder="e.g. 0.45"
                value={form.maeR}
                onChange={(e) => update('maeR', e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="jrn-prop-label">{t('MFE (R)')}</span>
              <input
                type="number"
                step="any"
                placeholder="e.g. 2.80"
                value={form.mfeR}
                onChange={(e) => update('mfeR', e.target.value)}
              />
            </label>
          </div>

          {/* ICT Context */}
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="jrn-prop-label">{t('Higher Timeframe Bias')}</span>
              <input
                value={form.bias}
                onChange={(e) => update('bias', e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="jrn-prop-label">{t('Liquidity / DOL')}</span>
              <input
                value={form.liquidity}
                onChange={(e) => update('liquidity', e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="jrn-prop-label">{t('Entry Array / OTE')}</span>
              <input
                value={form.entry}
                onChange={(e) => update('entry', e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="jrn-prop-label">{t('Stop / Invalidation')}</span>
              <input
                value={form.stop}
                onChange={(e) => update('stop', e.target.value)}
              />
            </label>
          </div>

          {/* 7-Point ICT Execution Checklist */}
          <fieldset className="space-y-2 border-0 p-0 m-0">
            <legend className="jrn-prop-label">{t('7-Point ICT Execution Checklist')} (<bdi dir="ltr">{form.checks.length}/7</bdi>)</legend>
            {SEVEN_POINT_CHECKS.map((label) => (
              <label key={label} className="flex items-center gap-3 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.checks.includes(label)}
                  onChange={(e) =>
                    update(
                      'checks',
                      e.target.checked
                        ? [...form.checks, label]
                        : form.checks.filter((item) => item !== label),
                    )
                  }
                />
                <span>{t(label)}</span>
              </label>
            ))}
          </fieldset>

          {/* Notes */}
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="jrn-prop-label">{t('Execution Notes & Lessons')}</span>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
            />
          </label>

          {/* IndexedDB Chart Screenshot Upload */}
          <div className="space-y-2">
            <button
              type="button"
              className="jrn-pill"
              onClick={() => screenshotInputRef.current?.click()}
            >
              <Camera size={14} aria-hidden="true" />
              {t('Attach chart screenshot')}
            </button>
            <input
              ref={screenshotInputRef}
              className="sr-only"
              type="file"
              accept="image/*"
              onChange={handleUpload}
            />
            {form.screenshotIds.length > 0 && (
              <div className="flex flex-wrap gap-2.5">
                {form.screenshotIds.map((id) => (
                  <div key={id} className="jrn-inspector-item" style={{ padding: 6 }}>
                    {thumbUrls[id] ? (
                      <img
                        src={thumbUrls[id]}
                        alt={t('Attached chart screenshot')}
                        className="h-20 w-32 object-cover rounded"
                      />
                    ) : (
                      <div className="h-20 w-32 flex items-center justify-center text-xs">
                        {t('Stored')}
                      </div>
                    )}
                    <button
                      type="button"
                      className="jrn-pill"
                      onClick={() => void handleRemoveShot(id)}
                    >
                      {t('Remove')}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="jrn-drawer-foot">
          <button type="button" className="jrn-pill" onClick={onClose}>
            {t('Cancel')}
          </button>
          <button type="submit" className="jrn-cta" disabled={saveDisabled}>
            {t(isEditing ? 'Save Changes' : 'Save Execution')}
          </button>
        </div>
      </form>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(drawerNode, document.body);
  }
  return drawerNode;
};
