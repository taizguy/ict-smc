import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Download,
  Lock,
  RotateCcw,
  ShieldAlert,
  SkipForward,
  Trophy,
} from 'lucide-react';
import { useTranslation } from '../../i18n/TranslationProvider';
import {
  computePropMetrics,
  getPropContractLimits,
  getPropTrack,
  PROP_CHALLENGE_TRACKS,
  type PropAttemptState,
  type PropTrackId,
} from '../../lib/studioChart/propChallengeEngine';
import { triggerFileDownload } from '../../utils/practiceV2/backtestSessionStore';
import '../../styles/backtest-prop.css';

export interface BacktestPropChallengeProps {
  attempt: PropAttemptState | null;
  unrealizedPnl: number;
  onStartChallenge: (
    trackId: PropTrackId,
    opts: { softDllEnabled: boolean; blindMode: boolean },
  ) => void;
  onSkipNextTradingDay: () => void;
  onReviewBreachCandle: (ts: number) => void;
  onResetChallenge: () => void;
  onAdvancePhase2: () => void;
  onStartFundedSim: () => void;
  onClaimPayout: () => void;
}

export const BacktestPropChallenge: React.FC<BacktestPropChallengeProps> = ({
  attempt,
  unrealizedPnl,
  onStartChallenge,
  onSkipNextTradingDay,
  onReviewBreachCandle,
  onResetChallenge,
  onAdvancePhase2,
  onStartFundedSim,
  onClaimPayout,
}) => {
  const { t } = useTranslation();
  const [softDllOpt, setSoftDllOpt] = useState<boolean>(true);
  const [blindOpt, setBlindOpt] = useState<boolean>(false);
  const [confirmEnd, setConfirmEnd] = useState<boolean>(false);

  useEffect(() => {
    setConfirmEnd(false);
  }, [attempt?.id]);

  if (!attempt) {
    return (
      <section className="bt-prop-shell" aria-labelledby="bt-prop-setup-title">
        <div className="bt-prop-header">
          <div>
            <h2 id="bt-prop-setup-title" className="bt-prop-title">
              {t('Simulated Prop Firm Trading Challenge')}
            </h2>
            <p className="bt-prop-disclaimer">
              {t(
                'Educational browser-only simulation for practicing evaluation discipline — not affiliated with any prop firm.',
              )}
            </p>
          </div>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={blindOpt}
              onChange={(e) => setBlindOpt(e.target.checked)}
            />
            <span>{t('Blind Mode (Hide Dates)')}</span>
          </label>
        </div>

        <div className="bt-prop-grid">
          {PROP_CHALLENGE_TRACKS.map((track) => (
            <div key={track.id} className="bt-prop-card">
              <div>
                <div className="bt-prop-card-title">{t(track.name)}</div>
                <div className="bt-prop-card-sub">{t(track.subtitle)}</div>
              </div>

              <div className="bt-prop-specs">
                <div className="bt-prop-spec-row">
                  <span>{t('Target')}</span>
                  <strong>
                    <bdi dir="ltr">
                      ${track.phase1Target.toLocaleString('en-US')}
                      {track.phase2Target ? ` → $${track.phase2Target.toLocaleString('en-US')}` : ''}
                    </bdi>
                  </strong>
                </div>
                <div className="bt-prop-spec-row">
                  <span>{t('MLL Type')}</span>
                  <strong>
                    <bdi dir="ltr">
                      ${track.mllAmount.toLocaleString('en-US')} ({t(track.mllType)})
                    </bdi>
                  </strong>
                </div>
                <div className="bt-prop-spec-row">
                  <span>{t('Daily Loss Limit')}</span>
                  <strong>
                    {track.dllAmount ? (
                      <bdi dir="ltr">
                        ${track.dllAmount.toLocaleString('en-US')} ({t(track.dllType)})
                      </bdi>
                    ) : (
                      t('None')
                    )}
                  </strong>
                </div>
                <div className="bt-prop-spec-row">
                  <span>{t('Consistency / Min Days')}</span>
                  <strong>
                    <bdi dir="ltr">
                      {track.consistencyCap ? `${Math.round(track.consistencyCap * 100)}%` : t('None')} · {track.minTradingDays}d
                    </bdi>
                  </strong>
                </div>
              </div>

              {track.optionalSoftDll && (
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11.5, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={softDllOpt}
                    onChange={(e) => setSoftDllOpt(e.target.checked)}
                  />
                  <span>{t('Enable $1,000 Soft DLL')}</span>
                </label>
              )}

              <button
                type="button"
                className="bt-prop-btn-primary"
                onClick={() =>
                  onStartChallenge(track.id, {
                    softDllEnabled: track.optionalSoftDll ? softDllOpt : track.dllType !== 'NONE',
                    blindMode: blindOpt,
                  })
                }
              >
                {t('Start Challenge')}
              </button>
            </div>
          ))}
        </div>
      </section>
    );
  }

  const track = getPropTrack(attempt.trackId);
  const metrics = computePropMetrics(attempt, unrealizedPnl);
  const limits = getPropContractLimits(attempt);
  const targetPct = Math.max(
    0,
    Math.min(100, (metrics.netPnl / Math.max(1, metrics.effectiveTarget)) * 100),
  );
  const cushionTone =
    metrics.cushionPct > 50 ? 'ok' : metrics.cushionPct >= 25 ? 'warn' : 'bad';
  const cushionBarColor =
    cushionTone === 'ok' ? '#34c759' : cushionTone === 'warn' ? '#ff9500' : '#ff3b30';

  return (
    <section className="bt-prop-shell" aria-labelledby="bt-prop-hud-title">
      <div className="bt-prop-header">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <h2 id="bt-prop-hud-title" className="bt-prop-title">
            {t(track.name)}
          </h2>
          {attempt.phase === 2 && (
            <span className="bt-prop-pill bt-prop-pill--ok">{t('Phase 2')}</span>
          )}
          {metrics.isVerifiedReplay && (
            <span className="bt-prop-pill bt-prop-pill--ok">
              <Lock size={11} aria-hidden="true" /> {t('Verified Replay')}
            </span>
          )}
        </div>

        {confirmEnd ? (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className="bt-prop-btn-primary"
              onClick={(e) => {
                e.stopPropagation();
                setConfirmEnd(false);
                onResetChallenge();
              }}
            >
              <span>{t('Confirm End?')}</span>
            </button>
            <button
              type="button"
              className="bt-prop-btn-secondary"
              onClick={(e) => {
                e.stopPropagation();
                setConfirmEnd(false);
              }}
            >
              <span>{t('Cancel')}</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="bt-prop-btn-secondary"
            onClick={(e) => {
              e.stopPropagation();
              setConfirmEnd(true);
            }}
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span>{t('End / Switch Track')}</span>
          </button>
        )}
      </div>

      <div className="bt-prop-hud">
        {/* Profit Target Bar */}
        <div className="bt-prop-meter">
          <div className="bt-prop-meter-label">
            <span>{t('Profit Target')}</span>
            {metrics.targetInflation > 0 && (
              <span className="bt-prop-pill bt-prop-pill--warn">
                {t('Target Inflated')} <bdi dir="ltr">+${metrics.targetInflation.toLocaleString('en-US')}</bdi>
              </span>
            )}
          </div>
          <div className="bt-prop-meter-val">
            <bdi dir="ltr">
              {metrics.netPnl < 0 ? `-$${Math.abs(metrics.netPnl).toFixed(0)}` : `+$${metrics.netPnl.toFixed(0)}`} / $
              {metrics.effectiveTarget.toLocaleString('en-US')}
            </bdi>
          </div>
          <div className="bt-prop-bar-track">
            <div
              className="bt-prop-bar-fill"
              style={{ width: `${targetPct}%`, background: '#0071e3' }}
            />
          </div>
        </div>

        {/* Drawdown Cushion Gauge */}
        <div className="bt-prop-meter">
          <div className="bt-prop-meter-label">
            <span>{t('Drawdown Cushion')}</span>
            <span className={`bt-prop-pill bt-prop-pill--${cushionTone}`}>
              <bdi dir="ltr">{metrics.cushionPct.toFixed(0)}%</bdi>
            </span>
          </div>
          <div className="bt-prop-meter-val">
            <bdi dir="ltr">${metrics.cushionUsd.toFixed(0)}</bdi>{' '}
            <span className="bt-prop-card-sub">
              ({t('Floor')} <bdi dir="ltr">${attempt.drawdownFloor.toFixed(0)}</bdi>)
            </span>
          </div>
          <div className="bt-prop-bar-track">
            <div
              className="bt-prop-bar-fill"
              style={{ width: `${metrics.cushionPct}%`, background: cushionBarColor }}
            />
          </div>
          {track.mllType === 'EOD_TRAIL' && (
            <div className="bt-prop-card-sub">
              {t('Projected EOD Floor')}:{' '}
              <strong>
                <bdi dir="ltr">${metrics.projectedEodFloor.toFixed(0)}</bdi>
              </strong>
            </div>
          )}
        </div>

        {/* DLL Meter */}
        <div className="bt-prop-meter">
          <div className="bt-prop-meter-label">
            <span>{t('Daily Loss Limit')}</span>
            {metrics.dllRemainingUsd !== null && (
              <span className="bt-prop-pill bt-prop-pill--warn">
                {track.dllType === 'HARD' || (track.dllType === 'HYBRID_FUNDED' && attempt.closedBalance < 0)
                  ? t('Hard Fail')
                  : t('Soft Lock')}
              </span>
            )}
          </div>
          <div className="bt-prop-meter-val">
            {metrics.dllRemainingUsd !== null ? (
              <bdi dir="ltr">${Math.max(0, metrics.dllRemainingUsd).toFixed(0)} {t('left')}</bdi>
            ) : (
              t('None')
            )}
          </div>
          <div className="bt-prop-card-sub">
            {t('Today P&L')}: <bdi dir="ltr">{metrics.dayPnl < 0 ? `-$${Math.abs(metrics.dayPnl).toFixed(0)}` : `+$${metrics.dayPnl.toFixed(0)}`}</bdi>
          </div>
        </div>

        {/* Consistency, Days, Contracts & Auto-Flatten */}
        <div className="bt-prop-meter">
          <div className="bt-prop-meter-label">
            <span>{t('Rules & Limits')}</span>
            {track.consistencyCap && (
              <span className="bt-prop-pill bt-prop-pill--ok">
                <bdi dir="ltr">{metrics.consistencyPct.toFixed(0)}% / {Math.round(track.consistencyCap * 100)}%</bdi>
              </span>
            )}
          </div>
          <div className="bt-prop-meter-val">
            <bdi dir="ltr">
              {attempt.trackId === 'funded_payout_sim'
                ? `${metrics.winningDays}/${track.winningDaysForPayout} ${t('Win Days')}`
                : `${metrics.tradingDays}/${track.minTradingDays} ${t('Days')}`}
            </bdi>
          </div>
          <div className="bt-prop-card-sub">
            {t('Max')}: <bdi dir="ltr">{limits.maxMinis} NQ / {limits.maxMicros} MNQ</bdi> ·{' '}
            {t('Flatten')}: <bdi dir="ltr">{track.autoFlattenLabel}</bdi>
          </div>
        </div>
      </div>

      {/* SOFT_LOCKED Banner */}
      {attempt.status === 'SOFT_LOCKED' && (
        <div className="bt-prop-banner" role="alert">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <AlertTriangle size={16} aria-hidden="true" />
            <span>
              {t('Soft Daily Loss Limit reached — trading locked until the next NY trading day.')}
            </span>
          </span>
          <button
            type="button"
            className="bt-prop-btn-primary"
            onClick={onSkipNextTradingDay}
          >
            <SkipForward size={13} aria-hidden="true" />
            <span>{t('Skip to Next Trading Day')}</span>
          </button>
        </div>
      )}

      {/* FAILED Autopsy Card */}
      {attempt.status === 'FAILED' && attempt.autopsy && (
        <div className="bt-prop-banner bt-prop-banner--fail" role="alert">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}>
              <ShieldAlert size={16} aria-hidden="true" />
              <span>
                {t('Challenge Failed')}: {t(attempt.autopsy.violationType)}
              </span>
            </div>
            <div style={{ fontSize: 12 }}>
              {t('Balance')}: <bdi dir="ltr">${attempt.autopsy.balanceAtBreach.toFixed(0)}</bdi> ·{' '}
              {t('Equity')}: <bdi dir="ltr">${attempt.autopsy.equityAtBreach.toFixed(0)}</bdi> ·{' '}
              {t('Floor')}: <bdi dir="ltr">${attempt.autopsy.drawdownFloorAtBreach.toFixed(0)}</bdi> ·{' '}
              {t('Peak')}: <bdi dir="ltr">${attempt.autopsy.peakEquity.toFixed(0)}</bdi>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {attempt.autopsy.rootCauseTags.map((tag) => (
                <span key={tag} className="bt-prop-pill bt-prop-pill--bad">
                  {t(tag)}
                </span>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className="bt-prop-btn-secondary"
              onClick={() => onReviewBreachCandle(attempt.autopsy!.triggerTs)}
            >
              {t('Review Breach Candle')}
            </button>
            <button
              type="button"
              className="bt-prop-btn-primary"
              onClick={() =>
                onStartChallenge(attempt.trackId, {
                  softDllEnabled: attempt.softDllEnabled,
                  blindMode: attempt.blindMode,
                })
              }
            >
              {t('Retry Challenge')}
            </button>
          </div>
        </div>
      )}

      {/* PASSED_EVAL / PAYOUT_ELIGIBLE Certificate Card */}
      {(attempt.status === 'PASSED_EVAL' || attempt.status === 'PAYOUT_ELIGIBLE') && (
        <div className="bt-prop-banner bt-prop-banner--pass" role="status">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}>
              {attempt.status === 'PAYOUT_ELIGIBLE' ? (
                <Trophy size={16} aria-hidden="true" />
              ) : (
                <CheckCircle2 size={16} aria-hidden="true" />
              )}
              <span>
                {attempt.status === 'PAYOUT_ELIGIBLE'
                  ? t('Simulated Payout Unlocked!')
                  : t('Evaluation Phase Passed!')}
              </span>
              {metrics.isVerifiedReplay && (
                <span className="bt-prop-pill bt-prop-pill--ok">
                  <Award size={11} aria-hidden="true" /> {t('Verified Replay')} (<bdi dir="ltr">{attempt.lastEventHash}</bdi>)
                </span>
              )}
            </div>
            <div style={{ fontSize: 12 }}>
              {t('Net P&L')}: <bdi dir="ltr">+${metrics.netPnl.toFixed(0)}</bdi> ·{' '}
              {t('Max DD')}: <bdi dir="ltr">${attempt.maxDrawdownSeenUsd.toFixed(0)}</bdi> ·{' '}
              {t('Consistency')}: <bdi dir="ltr">{metrics.consistencyPct.toFixed(0)}%</bdi> ·{' '}
              {t('Days')}: <bdi dir="ltr">{metrics.tradingDays}</bdi>
            </div>
            <div style={{ fontSize: 11, opacity: 0.85 }}>
              {t('Practice-only simulation record — no real capital or live prop firm account.')}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className="bt-prop-btn-secondary"
              onClick={() =>
                triggerFileDownload(
                  `learnsmc-prop-certificate-${attempt.id}.json`,
                  JSON.stringify(
                    {
                      track: track.name,
                      status: attempt.status,
                      verifiedReplay: metrics.isVerifiedReplay,
                      hash: attempt.lastEventHash,
                      netPnl: metrics.netPnl,
                      maxDrawdownUsd: attempt.maxDrawdownSeenUsd,
                      consistencyPct: metrics.consistencyPct,
                      tradingDays: metrics.tradingDays,
                      disclaimer: 'Educational browser simulation only.',
                    },
                    null,
                    2,
                  ),
                  'application/json',
                )
              }
            >
              <Download size={13} aria-hidden="true" />
              <span>{t('Export Summary')}</span>
            </button>

            {attempt.trackId === 'fx_2step_100k' && attempt.phase === 1 && (
              <button type="button" className="bt-prop-btn-primary" onClick={onAdvancePhase2}>
                {t('Start Phase 2')}
              </button>
            )}

            {attempt.status === 'PASSED_EVAL' &&
              (attempt.trackId !== 'fx_2step_100k' || attempt.phase === 2) && (
                <button type="button" className="bt-prop-btn-primary" onClick={onStartFundedSim}>
                  {t('Enter Funded Sim')}
                </button>
              )}

            {attempt.status === 'PAYOUT_ELIGIBLE' && (
              <button type="button" className="bt-prop-btn-primary" onClick={onClaimPayout}>
                {t('Claim Simulated Payout')}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default BacktestPropChallenge;
