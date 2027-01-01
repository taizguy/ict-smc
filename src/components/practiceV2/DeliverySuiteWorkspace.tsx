import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calculator,
  Check,
  ClipboardList,
  Clock,
  Copy,
} from 'lucide-react';
import { useTranslation } from '../../i18n/TranslationProvider';
import {
  formatEpochInTz,
  getActiveMacro,
  getActiveSessions,
  IANA_TIMEZONE,
  ICT_MACRO_WINDOWS,
  INDICES_SESSION_WINDOWS,
  type DisplayTimezone,
} from '../../data/marketData/sessionWindows';
import {
  BACKTEST_PLAYBOOKS,
  type BacktestPlaybookId,
} from '../../data/studioChart/backtestCurriculum';
import type { DeliveryModuleId } from '../../data/studioChart/deliveryCurriculum';
import { writeDeliverySuitePlan } from '../../utils/journal/crossLabBridge';
import type { JournalKillzone } from '../../utils/journal/types';
import '../../styles/delivery-desk.css';

export type DeliverySuiteTab = DeliveryModuleId | 'macro-clock';

export interface DeliverySuiteWorkspaceProps {
  initialTab?: DeliverySuiteTab;
  selectedCaseId?: string;
}

type ContractSymbol = 'MNQ' | 'NQ' | 'MES' | 'ES';
type RiskMode = 'dollars' | 'percent';
type BiasOption = 'Bullish' | 'Bearish' | 'Neutral';
type WatchLevelOption = '09:30–10:00 OR' | 'NDOG/NWOG' | 'Asia/London H/L';
type NewsCautionOption = 'Clear' | 'CPI / NFP / FOMC Caution';

interface PersistedPreMarketPlan {
  version: 1;
  bias: BiasOption;
  dol: string;
  watchLevel: WatchLevelOption;
  newsCaution: NewsCautionOption;
  playbookId: BacktestPlaybookId;
}

const PREMARKET_STORAGE_KEY = 'learnsmc_premarket_desk_v1';

const DEFAULT_PLAN: PersistedPreMarketPlan = {
  version: 1,
  bias: 'Bullish',
  dol: 'Prior Day High / ERL',
  watchLevel: '09:30–10:00 OR',
  newsCaution: 'Clear',
  playbookId: 'ict-2022-model',
};

const CONTRACT_SPECS: Record<
  ContractSymbol,
  { symbol: ContractSymbol; pointValue: number; defaultFee: number }
> = {
  MNQ: { symbol: 'MNQ', pointValue: 2, defaultFee: 1.24 },
  NQ: { symbol: 'NQ', pointValue: 20, defaultFee: 4.5 },
  MES: { symbol: 'MES', pointValue: 5, defaultFee: 1.24 },
  ES: { symbol: 'ES', pointValue: 50, defaultFee: 4.5 },
};

const WATCH_LEVEL_OPTIONS: readonly WatchLevelOption[] = [
  '09:30–10:00 OR',
  'NDOG/NWOG',
  'Asia/London H/L',
];

const nyPartsFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

function formatLiveClockHms(epochSec: number, tz: DisplayTimezone): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: IANA_TIMEZONE[tz],
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(epochSec * 1000));
}

function getNyZoneAbbr(epochSec: number): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    timeZoneName: 'short',
  }).formatToParts(new Date(epochSec * 1000));
  return parts.find((p) => p.type === 'timeZoneName')?.value ?? 'ET';
}

function getNySecondOfDay(epochSec: number): number {
  const parts = nyPartsFmt.formatToParts(new Date(epochSec * 1000));
  const get = (t: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === t)?.value ?? 0);
  return (get('hour') % 24) * 3600 + get('minute') * 60 + get('second');
}

function nyWallClockToEpochSec(refEpochSec: number, minutesFromMidnight: number): number {
  const refParts = nyPartsFmt.formatToParts(new Date(refEpochSec * 1000));
  const get = (parts: Intl.DateTimeFormatPart[], t: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === t)?.value ?? 0);

  const year = get(refParts, 'year');
  const month = get(refParts, 'month');
  const day = get(refParts, 'day');

  const guessMs = Date.UTC(year, month - 1, day, 0, minutesFromMidnight, 0);
  const checkParts = nyPartsFmt.formatToParts(new Date(guessMs));
  const nyMs = Date.UTC(
    get(checkParts, 'year'),
    get(checkParts, 'month') - 1,
    get(checkParts, 'day'),
    get(checkParts, 'hour') % 24,
    get(checkParts, 'minute'),
    get(checkParts, 'second'),
  );
  const offsetMs = nyMs - guessMs;
  return Math.floor((guessMs - offsetMs) / 1000);
}

function formatWindowRangeInTz(
  refEpochSec: number,
  startMinEt: number,
  endMinEt: number,
  tz: DisplayTimezone,
): string {
  const startEpoch = nyWallClockToEpochSec(refEpochSec, startMinEt);
  const endEpoch = nyWallClockToEpochSec(refEpochSec, endMinEt);
  return `${formatEpochInTz(startEpoch, tz)}–${formatEpochInTz(endEpoch, tz)}`;
}

function formatCountdownHms(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function readStoredPlan(): PersistedPreMarketPlan {
  if (typeof window === 'undefined') return DEFAULT_PLAN;
  try {
    const raw = window.localStorage.getItem(PREMARKET_STORAGE_KEY);
    if (!raw) return DEFAULT_PLAN;
    const parsed = JSON.parse(raw) as Partial<PersistedPreMarketPlan>;
    if (parsed?.version !== 1) return DEFAULT_PLAN;
    const bias: BiasOption =
      parsed.bias === 'Bullish' || parsed.bias === 'Bearish' || parsed.bias === 'Neutral'
        ? parsed.bias
        : DEFAULT_PLAN.bias;
    const watchLevel: WatchLevelOption = WATCH_LEVEL_OPTIONS.includes(
      parsed.watchLevel as WatchLevelOption,
    )
      ? (parsed.watchLevel as WatchLevelOption)
      : DEFAULT_PLAN.watchLevel;
    const newsCaution: NewsCautionOption =
      parsed.newsCaution === 'CPI / NFP / FOMC Caution' || parsed.newsCaution === 'Clear'
        ? parsed.newsCaution
        : DEFAULT_PLAN.newsCaution;
    const playbookValid = BACKTEST_PLAYBOOKS.some((p) => p.id === parsed.playbookId);
    return {
      version: 1,
      bias,
      dol: typeof parsed.dol === 'string' ? parsed.dol : DEFAULT_PLAN.dol,
      watchLevel,
      newsCaution,
      playbookId: playbookValid
        ? (parsed.playbookId as BacktestPlaybookId)
        : DEFAULT_PLAN.playbookId,
    };
  } catch {
    return DEFAULT_PLAN;
  }
}

export const DeliverySuiteWorkspace: React.FC<DeliverySuiteWorkspaceProps> = () => {
  const { t, locale, href } = useTranslation();
  const isUrdu = locale === 'ur';

  // Live 1-second clock
  const [nowEpoch, setNowEpoch] = useState<number>(() => Math.floor(Date.now() / 1000));
  useEffect(() => {
    const id = window.setInterval(() => setNowEpoch(Math.floor(Date.now() / 1000)), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Module 2: OTE & Risk Calculator state
  const [riskMode, setRiskMode] = useState<RiskMode>('dollars');
  const [riskDollars, setRiskDollars] = useState<number>(250);
  const [accountBalance, setAccountBalance] = useState<number>(50000);
  const [riskPercent, setRiskPercent] = useState<number>(0.5);
  const [contractSym, setContractSym] = useState<ContractSymbol>('MNQ');
  const [rtCommission, setRtCommission] = useState<number>(CONTRACT_SPECS.MNQ.defaultFee);
  const [oteDir, setOteDir] = useState<'bull' | 'bear'>('bull');
  const [anchorLow, setAnchorLow] = useState<number>(21000);
  const [anchorHigh, setAnchorHigh] = useState<number>(21080);

  // Module 3: 60-Second Pre-Market Plan state
  const [plan, setPlan] = useState<PersistedPreMarketPlan>(DEFAULT_PLAN);
  const [planHydrated, setPlanHydrated] = useState(false);
  const [copiedPlan, setCopiedPlan] = useState(false);

  useEffect(() => {
    setPlan(readStoredPlan());
    setPlanHydrated(true);
  }, []);

  useEffect(() => {
    if (!planHydrated) return;
    try {
      window.localStorage.setItem(PREMARKET_STORAGE_KEY, JSON.stringify(plan));
    } catch {
      // Ignore storage quota / private mode failures
    }
  }, [plan, planHydrated]);

  const handleContractChange = (nextSym: ContractSymbol) => {
    setContractSym(nextSym);
    setRtCommission(CONTRACT_SPECS[nextSym].defaultFee);
  };

  // Module 1 derived values
  const nyZoneAbbr = getNyZoneAbbr(nowEpoch);
  const activeSessions = getActiveSessions(nowEpoch);
  const activeMacro = getActiveMacro(nowEpoch);
  const nySecNow = getNySecondOfDay(nowEpoch);

  const nextKillzone = useMemo(() => {
    const candidates = INDICES_SESSION_WINDOWS.filter((w) => w.id !== 'ny-lunch');
    let bestWindow = candidates[0];
    let bestWaitSec = Number.POSITIVE_INFINITY;

    for (const w of candidates) {
      const startSec = w.startMin * 60;
      const diff = startSec > nySecNow ? startSec - nySecNow : 86400 - nySecNow + startSec;
      if (diff < bestWaitSec) {
        bestWaitSec = diff;
        bestWindow = w;
      }
    }
    return {
      window: bestWindow,
      countdown: formatCountdownHms(bestWaitSec),
    };
  }, [nySecNow]);

  // Module 2 derived values
  const effectiveRiskBudget = useMemo(() => {
    if (riskMode === 'dollars') {
      return Number.isFinite(riskDollars) ? Math.max(0, riskDollars) : 0;
    }
    const bal = Number.isFinite(accountBalance) ? Math.max(0, accountBalance) : 0;
    const pct = Number.isFinite(riskPercent) ? Math.max(0, riskPercent) : 0;
    return (bal * pct) / 100;
  }, [riskMode, riskDollars, accountBalance, riskPercent]);

  const anchorError = useMemo(() => {
    if (!Number.isFinite(anchorLow) || !Number.isFinite(anchorHigh)) {
      return t('Enter valid non-negative anchor prices.');
    }
    if (anchorLow < 0 || anchorHigh < 0) {
      return t('Anchor prices must be non-negative.');
    }
    if (anchorHigh <= anchorLow) {
      return t('Anchor High must be strictly greater than Anchor Low.');
    }
    return null;
  }, [anchorLow, anchorHigh, t]);

  const oteCalc = useMemo(() => {
    const spec = CONTRACT_SPECS[contractSym];
    const safeFee = Number.isFinite(rtCommission) ? Math.max(0, rtCommission) : spec.defaultFee;
    if (anchorError) {
      return null;
    }
    const span = anchorHigh - anchorLow;
    const level = (r: number) =>
      oteDir === 'bull' ? anchorHigh - span * r : anchorLow + span * r;
    const ote62 = level(0.62);
    const ote705 = level(0.705);
    const ote79 = level(0.79);
    const stopPrice = oteDir === 'bull' ? anchorLow : anchorHigh;
    const stopPts = Math.abs(ote705 - stopPrice);
    const perContractRisk = stopPts * spec.pointValue + safeFee;
    const contracts =
      perContractRisk > 0 ? Math.floor(effectiveRiskBudget / perContractRisk) : 0;
    const dirSign = oteDir === 'bull' ? 1 : -1;

    // Fee-adjusted net 1R / 2R / 3R targets: price moves enough to cover RT fee + k * perContractRisk
    const targetForR = (rMult: number) => {
      const price =
        ote705 + dirSign * ((rMult * perContractRisk + safeFee) / spec.pointValue);
      const netDollar = contracts > 0 ? contracts * rMult * perContractRisk : 0;
      return { price, netDollar };
    };

    return {
      ote62,
      ote705,
      ote79,
      stopPrice,
      stopPts,
      safeFee,
      pointValue: spec.pointValue,
      perContractRisk,
      contracts,
      totalRisk: contracts * perContractRisk,
      r1: targetForR(1),
      r2: targetForR(2),
      r3: targetForR(3),
    };
  }, [
    anchorError,
    anchorLow,
    anchorHigh,
    oteDir,
    contractSym,
    rtCommission,
    effectiveRiskBudget,
  ]);

  const selectedPlaybook = useMemo(
    () => BACKTEST_PLAYBOOKS.find((p) => p.id === plan.playbookId) ?? BACKTEST_PLAYBOOKS[0],
    [plan.playbookId],
  );

  // Keep cross-lab bridge updated for Backtest Lab / Journal
  useEffect(() => {
    if (!planHydrated) return;
    const primarySession = activeSessions[0];
    const kzMap: Record<string, JournalKillzone> = {
      asia: 'Asia',
      london: 'London',
      'ny-am': 'NY AM',
      'ny-sb-am': 'NY Silver Bullet AM',
      'ny-lunch': 'NY Lunch',
      'ny-pm': 'NY PM',
      'ny-sb-pm': 'NY Silver Bullet PM',
    };
    const killzone: JournalKillzone = primarySession
      ? (kzMap[primarySession.id] ?? 'NY AM')
      : 'NY AM';

    writeDeliverySuitePlan({
      version: 1,
      updatedAt: new Date().toISOString(),
      sessionDate: new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/New_York',
      }).format(new Date(nowEpoch * 1000)),
      htfBias: plan.bias,
      dol: plan.dol,
      weeklyProfile: `${selectedPlaybook.shortLabel} (${plan.watchLevel})`,
      newsRisk: plan.newsCaution === 'Clear' ? 'Clear' : 'CPI/NFP/FOMC Caution',
      oteLevel: oteCalc
        ? `${oteDir.toUpperCase()} 0.705=${oteCalc.ote705.toFixed(2)} (SL ${oteCalc.stopPrice.toFixed(2)})`
        : `${oteDir.toUpperCase()} OTE`,
      killzone,
    });
  }, [planHydrated, plan, selectedPlaybook.shortLabel, oteCalc, oteDir, activeSessions, nowEpoch]);

  const handleCopySessionPlan = async () => {
    const nyDate = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/New_York',
    }).format(new Date(nowEpoch * 1000));

    const lines = [
      `LearnSMC Pre-Market Session Plan — ${nyDate} (${nyZoneAbbr})`,
      `Bias: ${plan.bias} | News: ${plan.newsCaution}`,
      `DOL: ${plan.dol || '—'} | Watch Level: ${plan.watchLevel}`,
      `Playbook: ${selectedPlaybook.title} (${selectedPlaybook.defaultKillzone})`,
      oteCalc
        ? `OTE (${oteDir.toUpperCase()} ${contractSym}): 0.620=${oteCalc.ote62.toFixed(2)} | 0.705=${oteCalc.ote705.toFixed(2)} | 0.790=${oteCalc.ote79.toFixed(2)} | Stop=${oteCalc.stopPrice.toFixed(2)} (${oteCalc.stopPts.toFixed(2)} pts)`
        : `OTE: Invalid anchors`,
      oteCalc
        ? `Size: ${oteCalc.contracts} ${contractSym} (Budget $${effectiveRiskBudget.toFixed(2)}, RT Fee $${oteCalc.safeFee.toFixed(2)}) | Net 1R/2R/3R: ${oteCalc.r1.price.toFixed(2)} / ${oteCalc.r2.price.toFixed(2)} / ${oteCalc.r3.price.toFixed(2)}`
        : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopiedPlan(true);
      window.setTimeout(() => setCopiedPlan(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  return (
    <div className="dd-desk" data-delivery-desk="live-premarket">
      <div className="dd-grid">
        {/* MODULE 1: Live Session & Macro Clock */}
        <section className="dd-card" aria-labelledby="dd-clock-title">
          <div className="dd-card-head">
            <div>
              <div className="dd-card-kicker">
                <Clock size={13} aria-hidden="true" />
                <span>{t('01 · Live Session & Macro Clock')}</span>
              </div>
              <h2 id="dd-clock-title" className="dd-card-title">
                {t('NY ET, PKT & UTC Live Desk Clock')}
              </h2>
              <p className="dd-card-sub">
                {t('DST-aware America/New_York windows synced to Asia/Karachi and UTC.')}
              </p>
            </div>
          </div>

          <div className="dd-status-row">
            <span
              className={`dd-status-pill ${
                activeMacro || activeSessions.length ? 'dd-status-pill--active' : ''
              }`}
            >
              {activeMacro ? (
                <>
                  <span className="dd-live-dot" aria-hidden="true" />
                  <span>
                    {isUrdu ? activeMacro.labelUr : activeMacro.label}{' '}
                    <bdi dir="ltr">
                      ({activeMacro.startEt}–{activeMacro.endEt} ET)
                    </bdi>
                  </span>
                </>
              ) : activeSessions.length ? (
                <>
                  <span className="dd-live-dot" aria-hidden="true" />
                  <span>
                    {isUrdu ? activeSessions[0].labelUr : activeSessions[0].label}{' '}
                    <bdi dir="ltr">
                      ({activeSessions[0].startEt}–{activeSessions[0].endEt} ET)
                    </bdi>
                  </span>
                </>
              ) : (
                <span>{t('Outside Killzone')}</span>
              )}
            </span>

            <span className="dd-countdown">
              {t('Next Killzone:')}{' '}
              <strong>
                {isUrdu ? nextKillzone.window.labelUr : nextKillzone.window.label}{' '}
                <bdi dir="ltr">{nextKillzone.countdown}</bdi>
              </strong>
            </span>
          </div>

          <div className="dd-clocks">
            <div className="dd-clock-tile">
              <span className="dd-clock-zone">
                <bdi dir="ltr">America/New_York ({nyZoneAbbr})</bdi>
              </span>
              <span className="dd-clock-time">
                <bdi dir="ltr">{formatLiveClockHms(nowEpoch, 'ET')}</bdi>
              </span>
              <span className="dd-clock-sub">{t('Primary ICT Clock')}</span>
            </div>
            <div className="dd-clock-tile">
              <span className="dd-clock-zone">
                <bdi dir="ltr">Asia/Karachi (PKT)</bdi>
              </span>
              <span className="dd-clock-time">
                <bdi dir="ltr">{formatLiveClockHms(nowEpoch, 'PKT')}</bdi>
              </span>
              <span className="dd-clock-sub">
                <bdi dir="ltr">UTC+05:00</bdi>
              </span>
            </div>
            <div className="dd-clock-tile">
              <span className="dd-clock-zone">
                <bdi dir="ltr">UTC</bdi>
              </span>
              <span className="dd-clock-time">
                <bdi dir="ltr">{formatLiveClockHms(nowEpoch, 'UTC')}</bdi>
              </span>
              <span className="dd-clock-sub">{t('Universal Time')}</span>
            </div>
          </div>

          <div>
            <div className="dd-section-label">{t('Indices Sessions (NDX100 / NQ / ES)')}</div>
            <div className="dd-table-wrap">
              <table className="dd-table">
                <thead>
                  <tr>
                    <th>{t('Session')}</th>
                    <th>
                      <bdi dir="ltr">ET</bdi>
                    </th>
                    <th>
                      <bdi dir="ltr">PKT</bdi>
                    </th>
                    <th>
                      <bdi dir="ltr">UTC</bdi>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {INDICES_SESSION_WINDOWS.map((w) => {
                    const isActive = activeSessions.some((a) => a.id === w.id);
                    const etRange = `${w.startEt}–${w.endEt}`;
                    const pktRange = formatWindowRangeInTz(nowEpoch, w.startMin, w.endMin, 'PKT');
                    const utcRange = formatWindowRangeInTz(nowEpoch, w.startMin, w.endMin, 'UTC');
                    return (
                      <tr key={w.id} className={isActive ? 'is-active' : undefined}>
                        <td>
                          {isActive && <span className="dd-live-dot" aria-hidden="true" />}
                          {isUrdu ? w.labelUr : w.label}
                        </td>
                        <td className="dd-num">
                          <bdi dir="ltr">{etRange}</bdi>
                        </td>
                        <td className="dd-num">
                          <bdi dir="ltr">{pktRange}</bdi>
                        </td>
                        <td className="dd-num">
                          <bdi dir="ltr">{utcRange}</bdi>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <div className="dd-section-label">{t('ICT Intraday Macro Windows (ET)')}</div>
            <div className="dd-macro-grid">
              {ICT_MACRO_WINDOWS.map((m) => {
                const isActive = activeMacro?.id === m.id;
                const durMin = m.endMin - m.startMin;
                return (
                  <div
                    key={m.id}
                    className={`dd-macro-chip${isActive ? ' is-active' : ''}`}
                  >
                    <span className="dd-macro-name">
                      {isActive && <span className="dd-live-dot" aria-hidden="true" />}
                      {isUrdu ? m.labelUr : m.label}
                    </span>
                    <span className="dd-macro-time">
                      <bdi dir="ltr">
                        {m.startEt}–{m.endEt} ({durMin}m)
                      </bdi>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* MODULE 2: Fee-Aware OTE & Whole-Contract Risk Calculator */}
        <section className="dd-card" aria-labelledby="dd-ote-title">
          <div className="dd-card-head">
            <div>
              <div className="dd-card-kicker">
                <Calculator size={13} aria-hidden="true" />
                <span>{t('02 · Fee-Aware OTE & Risk Calculator')}</span>
              </div>
              <h2 id="dd-ote-title" className="dd-card-title">
                {t('OTE Levels & Whole-Contract Sizing')}
              </h2>
              <p className="dd-card-sub">
                {t('Rounds down to whole contracts and deducts round-turn commissions.')}
              </p>
            </div>
          </div>

          <div className="dd-seg" role="group" aria-label={t('Risk budget mode')}>
            <button
              type="button"
              className={`dd-seg-btn${riskMode === 'dollars' ? ' is-active' : ''}`}
              onClick={() => setRiskMode('dollars')}
            >
              {t('Risk ($)')}
            </button>
            <button
              type="button"
              className={`dd-seg-btn${riskMode === 'percent' ? ' is-active' : ''}`}
              onClick={() => setRiskMode('percent')}
            >
              {t('Account Balance + Risk (%)')}
            </button>
          </div>

          <div className="dd-seg" role="group" aria-label={t('OTE direction')}>
            <button
              type="button"
              className={`dd-seg-btn is-bull${oteDir === 'bull' ? ' is-active' : ''}`}
              onClick={() => setOteDir('bull')}
            >
              {t('Bullish')}
            </button>
            <button
              type="button"
              className={`dd-seg-btn is-bear${oteDir === 'bear' ? ' is-active' : ''}`}
              onClick={() => setOteDir('bear')}
            >
              {t('Bearish')}
            </button>
          </div>

          <div className="dd-form-grid">
            <label className="dd-field">
              <span className="dd-field-label">{t('Contract')}</span>
              <select
                className="dd-select"
                value={contractSym}
                onChange={(e) => handleContractChange(e.target.value as ContractSymbol)}
              >
                <option value="MNQ">MNQ ($2/pt)</option>
                <option value="NQ">NQ ($20/pt)</option>
                <option value="MES">MES ($5/pt)</option>
                <option value="ES">ES ($50/pt)</option>
              </select>
            </label>

            <label className="dd-field">
              <span className="dd-field-label">{t('RT Commission ($)')}</span>
              <input
                className="dd-input"
                type="number"
                min={0}
                step="0.01"
                value={rtCommission}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (Number.isFinite(v)) setRtCommission(Math.max(0, v));
                }}
              />
            </label>

            {riskMode === 'dollars' ? (
              <label className="dd-field dd-field--span2">
                <span className="dd-field-label">{t('Risk Budget ($)')}</span>
                <input
                  className="dd-input"
                  type="number"
                  min={0}
                  step={25}
                  value={riskDollars}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) setRiskDollars(Math.max(0, v));
                  }}
                />
              </label>
            ) : (
              <>
                <label className="dd-field">
                  <span className="dd-field-label">{t('Account Balance ($)')}</span>
                  <input
                    className="dd-input"
                    type="number"
                    min={0}
                    step={500}
                    value={accountBalance}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (Number.isFinite(v)) setAccountBalance(Math.max(0, v));
                    }}
                  />
                </label>
                <label className="dd-field">
                  <span className="dd-field-label">{t('Risk (%)')}</span>
                  <input
                    className="dd-input"
                    type="number"
                    min={0}
                    max={100}
                    step="0.1"
                    value={riskPercent}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (Number.isFinite(v)) setRiskPercent(Math.max(0, Math.min(100, v)));
                    }}
                  />
                </label>
              </>
            )}

            <label className="dd-field">
              <span className="dd-field-label">{t('Anchor Low')}</span>
              <input
                className="dd-input"
                type="number"
                min={0}
                step="0.25"
                value={anchorLow}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (Number.isFinite(v)) setAnchorLow(Math.max(0, v));
                }}
              />
            </label>

            <label className="dd-field">
              <span className="dd-field-label">{t('Anchor High')}</span>
              <input
                className="dd-input"
                type="number"
                min={0}
                step="0.25"
                value={anchorHigh}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (Number.isFinite(v)) setAnchorHigh(Math.max(0, v));
                }}
              />
            </label>
          </div>

          {anchorError ? (
            <div className="dd-alert dd-alert--error" role="alert">
              <AlertTriangle size={16} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{anchorError}</span>
            </div>
          ) : (
            oteCalc && (
              <>
                <div className="dd-output-panel">
                  <div className="dd-output-row">
                    <span>
                      <bdi dir="ltr">0.620</bdi> {t('Retracement')}
                    </span>
                    <strong>
                      <bdi dir="ltr">{oteCalc.ote62.toFixed(2)}</bdi>
                    </strong>
                  </div>
                  <div className="dd-output-row">
                    <span>
                      <bdi dir="ltr">0.705</bdi> {t('Sweet Spot Entry')}
                    </span>
                    <strong className="dd-val--ote">
                      <bdi dir="ltr">{oteCalc.ote705.toFixed(2)}</bdi>
                    </strong>
                  </div>
                  <div className="dd-output-row">
                    <span>
                      <bdi dir="ltr">0.790</bdi> {t('Deep OTE')}
                    </span>
                    <strong>
                      <bdi dir="ltr">{oteCalc.ote79.toFixed(2)}</bdi>
                    </strong>
                  </div>
                  <div className="dd-output-row">
                    <span>
                      {t('Stop')} (<bdi dir="ltr">{oteCalc.stopPts.toFixed(2)} pts</bdi>)
                    </span>
                    <strong className="dd-val--stop">
                      <bdi dir="ltr">{oteCalc.stopPrice.toFixed(2)}</bdi>
                    </strong>
                  </div>
                  <div className="dd-output-row">
                    <span>{t('Whole Contracts')}</span>
                    <strong>
                      <bdi dir="ltr">
                        {oteCalc.contracts} {contractSym}
                      </bdi>
                    </strong>
                  </div>
                  <div className="dd-output-row">
                    <span>{t('Effective Risk Budget')}</span>
                    <strong>
                      <bdi dir="ltr">${effectiveRiskBudget.toFixed(2)}</bdi>
                      {oteCalc.contracts > 0 && (
                        <>
                          {' '}
                          ({t('Est.')} <bdi dir="ltr">${oteCalc.totalRisk.toFixed(2)}</bdi>)
                        </>
                      )}
                    </strong>
                  </div>
                  <div className="dd-output-row">
                    <span>
                      {t('Net')} <bdi dir="ltr">1R / 2R / 3R</bdi> {t('after fees')}
                    </span>
                    <strong>
                      <bdi dir="ltr">
                        {oteCalc.r1.price.toFixed(2)} / {oteCalc.r2.price.toFixed(2)} /{' '}
                        {oteCalc.r3.price.toFixed(2)}
                      </bdi>
                    </strong>
                  </div>
                  {oteCalc.contracts > 0 && (
                    <div className="dd-output-row">
                      <span>{t('Net Target P&L (after RT fee)')}</span>
                      <strong className="dd-val--ote">
                        <bdi dir="ltr">
                          +${oteCalc.r1.netDollar.toFixed(0)} / +${oteCalc.r2.netDollar.toFixed(0)} / +$
                          {oteCalc.r3.netDollar.toFixed(0)}
                        </bdi>
                      </strong>
                    </div>
                  )}
                </div>

                {oteCalc.contracts === 0 && (
                  <div className="dd-alert dd-alert--warn" role="status">
                    <AlertTriangle
                      size={16}
                      aria-hidden="true"
                      style={{ flexShrink: 0, marginTop: 2 }}
                    />
                    <span>
                      {t('Zero whole contracts:')}{' '}
                      <bdi dir="ltr">
                        1 {contractSym} = ${oteCalc.perContractRisk.toFixed(2)}
                      </bdi>{' '}
                      (
                      <bdi dir="ltr">
                        {oteCalc.stopPts.toFixed(2)} pts × ${oteCalc.pointValue} + $
                        {oteCalc.safeFee.toFixed(2)}
                      </bdi>
                      ) {t('exceeds your')}{' '}
                      <bdi dir="ltr">${effectiveRiskBudget.toFixed(2)}</bdi> {t('risk budget.')}
                    </span>
                  </div>
                )}
              </>
            )
          )}
        </section>

        {/* MODULE 3: 60-Second Daily Bias & Session Plan Card */}
        <section className="dd-card dd-card--full" aria-labelledby="dd-plan-title">
          <div className="dd-card-head">
            <div>
              <div className="dd-card-kicker">
                <ClipboardList size={13} aria-hidden="true" />
                <span>{t('03 · 60-Second Daily Bias & Session Plan')}</span>
              </div>
              <h2 id="dd-plan-title" className="dd-card-title">
                {t('Pre-Market Session Plan Card')}
              </h2>
              <p className="dd-card-sub">
                {t(
                  'Saved locally on this device. Lock your bias, draw on liquidity, and playbook before opening Backtest Lab.',
                )}
              </p>
            </div>

            <span
              className={`dd-status-pill ${
                plan.newsCaution === 'Clear' ? 'dd-status-pill--active' : 'dd-status-pill--warn'
              }`}
            >
              {plan.newsCaution === 'Clear'
                ? t('News Filter: Clear')
                : t('CPI / NFP / FOMC Caution')}
            </span>
          </div>

          <div className="dd-plan-grid">
            <div className="dd-field">
              <span className="dd-field-label">{t('Daily Bias')}</span>
              <div className="dd-seg" role="group" aria-label={t('Daily Bias')}>
                {(['Bullish', 'Bearish', 'Neutral'] as const).map((b) => (
                  <button
                    key={b}
                    type="button"
                    className={`dd-seg-btn${
                      b === 'Bullish' ? ' is-bull' : b === 'Bearish' ? ' is-bear' : ''
                    }${plan.bias === b ? ' is-active' : ''}`}
                    onClick={() => setPlan((prev) => ({ ...prev, bias: b }))}
                  >
                    {t(b)}
                  </button>
                ))}
              </div>
            </div>

            <label className="dd-field">
              <span className="dd-field-label">{t('DOL Level / Note')}</span>
              <input
                className="dd-input"
                type="text"
                value={isUrdu && plan.dol === DEFAULT_PLAN.dol ? t(DEFAULT_PLAN.dol) : plan.dol}
                onChange={(e) => setPlan((prev) => ({ ...prev, dol: e.target.value }))}
                placeholder={t('e.g. Prior Day High / ERL')}
              />
            </label>

            <label className="dd-field">
              <span className="dd-field-label">{t('Watch Level')}</span>
              <select
                className="dd-select"
                value={plan.watchLevel}
                onChange={(e) =>
                  setPlan((prev) => ({
                    ...prev,
                    watchLevel: e.target.value as WatchLevelOption,
                  }))
                }
              >
                <option value="09:30–10:00 OR" dir="ltr">
                  {'\u206609:30–10:00 OR\u2069'}
                </option>
                <option value="NDOG/NWOG">{t('NDOG/NWOG')}</option>
                <option value="Asia/London H/L">{t('Asia/London H/L')}</option>
              </select>
            </label>

            <div className="dd-field">
              <span className="dd-field-label">{t('News Caution')}</span>
              <div className="dd-seg" role="group" aria-label={t('News Caution')}>
                <button
                  type="button"
                  className={`dd-seg-btn${plan.newsCaution === 'Clear' ? ' is-active' : ''}`}
                  onClick={() => setPlan((prev) => ({ ...prev, newsCaution: 'Clear' }))}
                >
                  {t('Clear')}
                </button>
                <button
                  type="button"
                  className={`dd-seg-btn is-bear${
                    plan.newsCaution === 'CPI / NFP / FOMC Caution' ? ' is-active' : ''
                  }`}
                  onClick={() =>
                    setPlan((prev) => ({ ...prev, newsCaution: 'CPI / NFP / FOMC Caution' }))
                  }
                >
                  <bdi dir="ltr">CPI / NFP / FOMC</bdi>
                </button>
              </div>
            </div>

            <label className="dd-field dd-field--span2">
              <span className="dd-field-label">{t('Playbook Selector (8 Backtest Models)')}</span>
              <select
                className="dd-select"
                value={plan.playbookId}
                onChange={(e) =>
                  setPlan((prev) => ({
                    ...prev,
                    playbookId: e.target.value as BacktestPlaybookId,
                  }))
                }
              >
                {BACKTEST_PLAYBOOKS.map((pb) => (
                  <option key={pb.id} value={pb.id}>
                    {t(pb.shortLabel)} — {t(pb.title)} ({t(pb.defaultKillzone)})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="dd-playbook-note">
            <span>
              <strong>{t(selectedPlaybook.title)}:</strong> {t(selectedPlaybook.subtitle)}
            </span>
            <a className="dd-playbook-link" href={href(`/learn/${selectedPlaybook.chapterSlug}/`)}>
              {t('Read Playbook Chapter')}
            </a>
          </div>

          <div className="dd-actions">
            <button
              type="button"
              className="dd-btn-secondary"
              onClick={() => void handleCopySessionPlan()}
            >
              {copiedPlan ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
              <span>{copiedPlan ? t('Copied') : t('Copy Session Plan')}</span>
            </button>

            <a
              className="dd-btn-primary"
              href={`${href('/tools/backtest/')}?playbook=${encodeURIComponent(plan.playbookId)}&from=desk`}
            >
              <span>{t('Practice in Backtest Lab')}</span>
              {locale === 'ur' ? (
                <ArrowLeft size={16} aria-hidden="true" />
              ) : (
                <ArrowRight size={16} aria-hidden="true" />
              )}
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};

export default DeliverySuiteWorkspace;
