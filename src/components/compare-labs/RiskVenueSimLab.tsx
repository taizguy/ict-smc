import React, { useState } from 'react';
import type { ConceptComparison } from '../../types';
import { useTranslation } from '../../i18n/TranslationProvider';
import {
  type LabViewMode,
  LabHeader,
  SbsSvg,
  SbsText,
  SideBySideFrame,
  StateReadoutColumn,
  SVG_FONT_MONO,
} from './labPrimitives';

type TradeScenarioId = 'deep-pullback' | 'clean-trend' | 'v-reversal';
type SessionKey = 'asia' | 'london' | 'ny-open';

const mkPath = (label: string, points: number[], badge: string, tone: 'bull' | 'orange' | 'red', title: string, detail: string, rule: string) => ({
  label, points, badge, cls: `cmp-status-${tone}`, tone, title, detail, rule,
});

const TRADE_PATHS: Record<TradeScenarioId, ReturnType<typeof mkPath>> = {
  'deep-pullback': mkPath('Deep Pullback → +4R', [0, 0.8, 1.4, 0.1, -0.2, 1.1, 2.2, 2.8, 3.5, 4.0], 'PARTIALS OUTPERFORM', 'bull', 'Early Break-Even Wicked Out at Bar 5', 'Hard BE stopped out at 0R on the normal pullback, while Partials & Structural Trailing captured the +4R leg.', 'Wait for a confirmed structural swing break before moving your protective stop to Break-Even.'),
  'clean-trend': mkPath('Clean Trend → +4R', [0, 0.9, 1.6, 2.1, 2.5, 2.9, 3.2, 3.5, 3.8, 4.0], 'TRAILING MAXIMIZES', 'bull', 'Uninterrupted Trend Rewards Full Runner', 'With zero deep retests, Structural Trailing keeps 100% size on for the full +4.0R expansion.', 'Trailing stops maximize outlier R-multiples on clean trend days at the cost of lower hit rate on chop.'),
  'v-reversal': mkPath('V-Reversal → -1R', [0, 1.2, 2.1, 1.5, 0.4, -0.4, -1.0, -1.0, -1.0, -1.0], 'PARTIALS PROTECT', 'red', '50% Partial at +2R Buffered Full Reversal', 'Banking 50% at +2.0R (+1.0R locked) offset the remaining -0.5R stop, ending +0.5R net instead of -1.0R.', 'Taking partials at opposing internal liquidity reduces variance when trends fail sharply.'),
};

export const RiskVenueSimLab: React.FC<{ comparison: ConceptComparison }> = ({ comparison }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<LabViewMode>('interactive');
  const isTradeMgmt = comparison.id === 'partials_vs_breakeven_vs_trailing';

  // Mode A state
  const [scenario, setScenario] = useState<TradeScenarioId>('deep-pullback');
  const [barIdx, setBarIdx] = useState(10);

  // Mode B state
  const [session, setSession] = useState<SessionKey>('ny-open');

  if (isTradeMgmt) {
    const sc = TRADE_PATHS[scenario];
    const pts = sc.points.slice(0, barIdx);
    const maxR = Math.max(...pts);
    const minRAfterBar2 = pts.length > 2 ? Math.min(...pts.slice(2)) : pts[pts.length - 1];

    // Compute realized R for each of the 3 management styles up to barIdx
    const partialHit = maxR >= 2.0;
    const stopHit = pts.some((v) => v <= -1.0);
    const lastR = pts[pts.length - 1];

    const partialsR = partialHit
      ? stopHit
        ? 0.5
        : Number((1.0 + 0.5 * lastR).toFixed(2))
      : stopHit
        ? -1.0
        : Number(lastR.toFixed(2));

    const beTriggered = maxR >= 1.2;
    const beStoppedAtZero = beTriggered && minRAfterBar2 <= 0.05;
    const beR = beStoppedAtZero ? 0 : stopHit ? -1.0 : Number(lastR.toFixed(2));

    const trailR = stopHit ? -1.0 : Number(lastR.toFixed(2));

    const bars = [
      { label: '50% Partials + Runner', r: partialsR, color: 'var(--cmp-bull)' },
      { label: 'Hard Move to Break-Even', r: beR, color: 'var(--cmp-orange)' },
      { label: 'Structure Trailing Stop', r: trailR, color: 'var(--cmp-link)' },
    ];

    const mapY = (r: number) => 152 - r * 28; // -1R -> 180, 0R -> 152, +4R -> 40

    return (
      <>
        <LabHeader title="Simulate Trade Management R-Multiple Outcomes" mode={mode} setMode={setMode} />

        {mode === 'interactive' ? (
          <div key={`tm-${scenario}`} className="cmp-tab-panel grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-8 cmp-chart-well p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[0.6875rem] uppercase tracking-[0.06em] font-medium" style={{ color: 'var(--cmp-ink-3)' }}>
                <span>{t('R-MULTIPLE SIMULATOR · 0PX SHARP SVG')}</span>
                <span className="cmp-tabular">{t('Bar')} {barIdx} / 10</span>
              </div>

              <SbsSvg w={580} h={190} label={t('R-multiple trade management simulation')}>
                {[
                  [0, 'var(--cmp-divider)', 1.25, '', '0R', 'var(--cmp-ink-3)'],
                  [2, 'var(--cmp-bull)', 1, '4 4', '+2.0R', 'var(--cmp-bull-ink)'],
                  [-1, 'var(--cmp-red)', 1, '3 3', '-1.0R', 'var(--cmp-red-ink)'],
                ].map(([r, col, sw, da, lbl, tcol]) => (
                  <g key={String(lbl)}>
                    <line x1={28} y1={mapY(Number(r))} x2={516} y2={mapY(Number(r))} stroke={String(col)} strokeWidth={Number(sw)} strokeDasharray={String(da)} />
                    <SbsText x={568} y={mapY(Number(r)) + 3} anchor="end" fill={String(tcol)} size={8.5}>{lbl}</SbsText>
                  </g>
                ))}
                <polyline fill="none" stroke="var(--cmp-link)" strokeWidth={2.25} points={pts.map((r, i) => `${48 + i * 48},${mapY(r)}`).join(' ')} />
                {pts.map((r, i) => (
                  <circle key={i} cx={48 + i * 48} cy={mapY(r)} r={3.5} fill={r < 0 ? 'var(--cmp-red)' : 'var(--cmp-link)'} />
                ))}
              </SbsSvg>

              {/* 3 Live Realized R-Multiple Progress Bars */}
              <div className="space-y-2 pt-1">
                {bars.map((b) => {
                  const pct = Math.max(4, Math.min(100, ((b.r + 1) / 5) * 100));
                  return (
                    <div key={b.label} className="space-y-1 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span style={{ color: 'var(--cmp-ink-2)' }}>{t(b.label)}</span>
                        <span className="font-semibold cmp-tabular" style={{ color: b.r < 0 ? 'var(--cmp-red-ink)' : 'var(--cmp-ink)' }}>
                          {b.r >= 0 ? `+${b.r}R` : `${b.r}R`}
                        </span>
                      </div>
                      <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--cmp-seg-track)' }}>
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${pct}%`, backgroundColor: b.r < 0 ? 'var(--cmp-red)' : b.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <input
                aria-label={t('Trade bar scrubber')}
                type="range"
                min={2}
                max={10}
                value={barIdx}
                onChange={(e) => setBarIdx(Number(e.target.value))}
                className="cmp-slider"
              />

              <div className="flex flex-wrap gap-2">
                {(['deep-pullback', 'clean-trend', 'v-reversal'] as TradeScenarioId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    className="cmp-pill"
                    aria-pressed={scenario === id}
                    onClick={() => {
                      setScenario(id);
                      setBarIdx(10);
                    }}
                  >
                    {t(TRADE_PATHS[id].label)}
                  </button>
                ))}
              </div>
            </div>

            <StateReadoutColumn
              badge={sc.badge}
              badgeClass={sc.cls}
              verdictTitle={sc.title}
              detail={sc.detail}
              rows={[
                { label: 'Partials + Runner', value: `${partialsR >= 0 ? '+' : ''}${partialsR}R`, tone: partialsR > 0 ? 'bull' : 'red' },
                { label: 'Hard Break-Even', value: `${beR >= 0 ? '+' : ''}${beR}R`, tone: beR > 0 ? 'bull' : 'orange' },
                { label: 'Structure Trailing', value: `${trailR >= 0 ? '+' : ''}${trailR}R`, tone: trailR > 0 ? 'bull' : 'red' },
              ]}
              invalidationRule={sc.rule}
            />
          </div>
        ) : (
          <RiskManagementSideBySide comparison={comparison} />
        )}
      </>
    );
  }

  // Mode B: Execution & Venue Profiles (Forex vs Futures vs CFDs, Gold vs NQ/ES vs EUR/USD)
  const isAssetClass = comparison.id === 'forex_vs_futures_vs_cfds';
  const mkVenue = (
    aDom: number, bDom: number, aFriction: number, bFriction: number, aAtr: number, bAtr: number,
    windowLabel: string, badge: string, cls: string, title: string, detail: string, rule: string,
  ) => ({ aDom, bDom, aFriction, bFriction, aAtr, bAtr, windowLabel, badge, cls, title, detail, rule });

  const venueRows: Record<SessionKey, ReturnType<typeof mkVenue>> = {
    asia: mkVenue(isAssetClass ? 92 : 65, isAssetClass ? 30 : 75, isAssetClass ? 28 : 55, isAssetClass ? 68 : 25, isAssetClass ? 24 : 45, isAssetClass ? 30 : 20, '20:00–00:00 ET (Quiet Range)', 'ASIAN CONSOLIDATION', 'cmp-status-orange', 'Thin Liquidity & Wider Relative Spreads', 'Overnight Asia session compresses range while broker CFD/spot spreads widen slightly around rollover.', 'Account for 17:00–18:00 ET rollover spread widening before placing tight stops.'),
    london: mkVenue(isAssetClass ? 95 : 80, isAssetClass ? 45 : 90, isAssetClass ? 22 : 42, isAssetClass ? 32 : 18, isAssetClass ? 45 : 78, isAssetClass ? 55 : 52, '02:00–05:00 ET (London Open)', 'LONDON EXPANSION', 'cmp-status-bull', isAssetClass ? 'Spot FX Liquidity Peaks · Futures Clean' : 'Gold & EUR/USD Lead Session Expansion', 'London Open concentrates FX and Gold liquidity with tight spreads and clean Asian-range sweeps.', 'Never apply EUR/USD tight stop distances directly to Gold during London volatility.'),
    'ny-open': mkVenue(isAssetClass ? 98 : 88, isAssetClass ? 40 : 94, isAssetClass ? 16 : 60, isAssetClass ? 42 : 16, isAssetClass ? 88 : 95, isAssetClass ? 75 : 58, '09:30–11:00 ET (NY Cash Open)', 'PEAK NY VOLATILITY', 'cmp-status-red', isAssetClass ? 'CME Futures Orderbook Peaks at 09:30 ET' : 'NQ & Gold Print Deepest Sweep Wicks', '08:30 macro news and 09:30 equities cash open drive maximum tick velocity and wider stop-run wicks.', 'Keep contract basis, tick value, and spread buffers strictly tied to the live venue you execute on.'),
  };

  const vr = venueRows[session];
  const metricPairs = [
    { label: 'Orderbook / Feed Transparency', a: vr.aDom, b: vr.bDom },
    { label: 'Spread / Cost Friction', a: vr.aFriction, b: vr.bFriction },
    { label: 'Stop-Run Depth (ATR)', a: vr.aAtr, b: vr.bAtr },
  ];

  return (
    <>
      <LabHeader title="Compare Execution Profiles Across Trading Sessions" mode={mode} setMode={setMode} />

      {mode === 'interactive' ? (
        <div key={`ven-${comparison.id}-${session}`} className="cmp-tab-panel grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 cmp-chart-well p-4 sm:p-5 space-y-5 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[0.6875rem] uppercase tracking-[0.06em] font-medium" style={{ color: 'var(--cmp-ink-3)' }}>
              <span>{t('VENUE & VOLATILITY PROFILE')}</span>
              <span>{t(vr.windowLabel)}</span>
            </div>

            <div className="space-y-4">
              {metricPairs.map((m) => (
                <div key={m.label} className="space-y-2 text-xs">
                  <div className="font-semibold" style={{ color: 'var(--cmp-ink)' }}>{t(m.label)}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      [comparison.conceptA.name, m.a, 'var(--cmp-bull)'],
                      [comparison.conceptB.name, m.b, 'var(--cmp-link)'],
                    ].map(([nm, val, col]) => (
                      <div key={String(nm)} className="space-y-1">
                        <div className="flex justify-between" style={{ color: 'var(--cmp-ink-2)' }}>
                          <span>{t(String(nm))}</span>
                          <span className="cmp-tabular font-semibold">{val}%</span>
                        </div>
                        <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--cmp-seg-track)' }}>
                          <div className="h-full rounded-full transition-all duration-300" style={{ width: `${val}%`, backgroundColor: String(col) }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {[
                { id: 'asia' as const, label: 'Asia' },
                { id: 'london' as const, label: 'London' },
                { id: 'ny-open' as const, label: 'NY 09:30 Open' },
              ].map((s) => (
                <button key={s.id} type="button" className="cmp-pill" aria-pressed={session === s.id} onClick={() => setSession(s.id)}>
                  {t(s.label)}
                </button>
              ))}
            </div>
          </div>

          <StateReadoutColumn
            badge={vr.badge}
            badgeClass={vr.cls}
            verdictTitle={vr.title}
            detail={vr.detail}
            rows={[
              { label: 'Peak Liquidity Window', value: vr.windowLabel },
              { label: 'Transparency Leader', value: vr.aDom >= vr.bDom ? comparison.conceptA.name : comparison.conceptB.name, tone: 'bull' },
              { label: 'Volatility Buffer', value: vr.aAtr >= 75 ? 'Wide Buffer Required' : 'Standard Buffer' },
            ]}
            invalidationRule={vr.rule}
          />
        </div>
      ) : (
        <VenueSideBySide
          comparison={comparison}
          vr={vr}
          session={session}
          isAssetClass={isAssetClass}
        />
      )}
    </>
  );
};

function RiskManagementSideBySide({ comparison }: { comparison: ConceptComparison }) {
  const { t } = useTranslation();
  const mapY = (r: number) => 128 - r * 22;

  const leftSvg = (
    <SbsSvg label={t(comparison.conceptA.name)}>
      <line x1={24} y1={mapY(0)} x2={274} y2={mapY(0)} stroke="var(--cmp-divider)" strokeWidth={1.25} />
      <line x1={24} y1={mapY(2)} x2={274} y2={mapY(2)} stroke="var(--cmp-bull)" strokeDasharray="3 3" />
      <SbsText x={306} y={mapY(2) + 3} anchor="end" fill="var(--cmp-bull-ink)" size={8.5}>+2R</SbsText>
      <SbsText x={306} y={mapY(0) + 3} anchor="end" fill="var(--cmp-ink-3)" size={8.5}>0R</SbsText>
      <polyline fill="none" stroke="var(--cmp-bull)" strokeWidth={2} points={`28,${mapY(0)} 74,${mapY(0.8)} 118,${mapY(2.1)} 164,${mapY(0)} 214,${mapY(0)} 264,${mapY(0)}`} />
      <circle cx={118} cy={mapY(2.1)} r={3.5} fill="var(--cmp-bull)" />
      <circle cx={164} cy={mapY(0)} r={3.5} fill="var(--cmp-orange)" />
      <SbsText>{t('PARTIALS + BE · BANKED +1R')}</SbsText>
    </SbsSvg>
  );

  const rightSvg = (
    <SbsSvg label={t(comparison.conceptB.name)}>
      <line x1={24} y1={mapY(0)} x2={274} y2={mapY(0)} stroke="var(--cmp-divider)" strokeWidth={1.25} />
      <line x1={24} y1={mapY(4)} x2={274} y2={mapY(4)} stroke="var(--cmp-link)" strokeDasharray="3 3" />
      <SbsText x={306} y={mapY(4) + 3} anchor="end" fill="var(--cmp-link)" size={8.5}>+4R</SbsText>
      <polyline fill="none" stroke="var(--cmp-link)" strokeWidth={2} points={`28,${mapY(0)} 74,${mapY(1.0)} 118,${mapY(2.2)} 164,${mapY(1.4)} 214,${mapY(3.1)} 264,${mapY(4.0)}`} />
      <polyline fill="none" stroke="var(--cmp-orange)" strokeWidth={1.25} strokeDasharray="3 3" points={`28,${mapY(-1)} 118,${mapY(-1)} 118,${mapY(0.4)} 214,${mapY(0.4)} 214,${mapY(1.8)} 264,${mapY(1.8)}`} />
      <SbsText>{t('STRUCTURE TRAIL · FULL +4R')}</SbsText>
    </SbsSvg>
  );

  return (
    <SideBySideFrame
      animKey="risk-sbs"
      comparison={comparison}
      badgeA="BANK + PROTECT"
      badgeB="RUNNER TRAIL"
      leftVisual={leftSvg}
      rightVisual={rightSvg}
    />
  );
}

function VenueSideBySide({
  comparison,
  vr,
  session,
  isAssetClass,
}: {
  comparison: ConceptComparison;
  vr: { aDom: number; bDom: number; aFriction: number; bFriction: number; aAtr: number; bAtr: number; windowLabel: string };
  session: SessionKey;
  isAssetClass: boolean;
}) {
  const { t } = useTranslation();

  const renderCard = (isA: boolean) => {
    const dom = isA ? vr.aDom : vr.bDom;
    const fric = isA ? vr.aFriction : vr.bFriction;
    const atr = isA ? vr.aAtr : vr.bAtr;
    const rows = [
      { label: 'Orderbook DOM Depth', val: dom, color: 'var(--cmp-bull)' },
      { label: 'Spread / Slippage Friction', val: fric, color: 'var(--cmp-orange)' },
      { label: 'Stop-Run Volatility (ATR)', val: atr, color: 'var(--cmp-link)' },
    ];
    return (
      <div className="cmp-inset p-3.5 space-y-2.5">
        {rows.map((r) => (
          <div key={r.label} className="space-y-1 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span style={{ color: 'var(--cmp-ink-2)' }}>{t(r.label)}</span>
              <span className="font-semibold cmp-tabular" style={{ color: 'var(--cmp-ink)' }}>{r.val}%</span>
            </div>
            <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--cmp-seg-track)' }}>
              <div className="h-full rounded-full transition-all duration-300" style={{ width: `${r.val}%`, backgroundColor: r.color }} />
            </div>
          </div>
        ))}
        <div className="pt-1 text-[0.6875rem] cmp-tabular" style={{ color: 'var(--cmp-ink-3)', fontFamily: SVG_FONT_MONO }}>
          {t('Peak Window')}: {t(vr.windowLabel)}
        </div>
      </div>
    );
  };

  return (
    <SideBySideFrame
      animKey={`venue-sbs-${comparison.id}-${session}`}
      comparison={comparison}
      badgeA={isAssetClass ? 'SPOT OTC' : 'HIGH ATR'}
      badgeB={isAssetClass ? 'CME DOM' : 'NY INDEX'}
      leftVisual={renderCard(true)}
      rightVisual={renderCard(false)}
    />
  );
}

export default RiskVenueSimLab;
