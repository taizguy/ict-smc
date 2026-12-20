import React, { useState } from 'react';
import type { ConceptComparison } from '../../types';
import { useTranslation } from '../../i18n/TranslationProvider';
import {
  type BiasContext,
  type LabViewMode,
  LabHeader,
  StateReadoutColumn,
  SbsSvg,
  SbsText,
  SideBySideFrame,
  SVG_FONT_MONO,
} from './labPrimitives';

export const MarketCycleLoopLab: React.FC<{ comparison: ConceptComparison }> = ({ comparison }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<LabViewMode>('interactive');
  const [bias, setBias] = useState<BiasContext>('bullish');
  const [stage, setStage] = useState<number>(2);

  const isBull = bias === 'bullish';
  const isMmxm = comparison.id === 'mmbm_vs_mmsm';
  const my = (y: number) => (isBull ? y : 210 - y);

  const mkStage = (
    id: number,
    label: string,
    badge: string,
    tone: 'bull' | 'orange' | 'red',
    title: string,
    detail: string,
    r1: string,
    r2: string,
    r3: string,
    rule: string,
  ) => ({ id, label, badge, cls: `cmp-status-${tone}`, tone, title, detail, r1, r2, r3, rule });

  const stages = isMmxm
    ? [
        mkStage(1, 'Stage 1 · Consolidation', 'ORIGINAL CONSOLIDATION', 'bull', 'Original Consolidation Anchors the Curve', 'Resting liquidity builds around the initial consolidation before the left-side expansion.', 'Origin Range', 'Builds BSL/SSL Target', isBull ? 'MMBM Left Side Next' : 'MMSM Left Side Next', 'Never anticipate an MMXM reversal before price reaches the HTF PD array on the left side.'),
        mkStage(2, 'Stage 2 · Left Curve', isBull ? 'SELL-SIDE CURVE' : 'BUY-SIDE CURVE', 'orange', isBull ? 'Sell-Side Delivery Into HTF Discount' : 'Buy-Side Delivery Into HTF Premium', 'Price steps downward/upward through internal pools toward the higher-timeframe PD array.', isBull ? 'Redistribution' : 'Re-accumulation', isBull ? 'Seeking HTF Discount' : 'Seeking HTF Premium', 'Wait for SMR', 'Do not fight the left-side delivery until price actually tags the HTF PD array.'),
        mkStage(3, 'Stage 3 · Reversal', 'SMART MONEY REVERSAL', 'red', 'HTF PD Array Tagged — Structure Shifts', 'After sweeping external liquidity at the HTF level, LTF MSS/CISD confirms the turn.', isBull ? 'SSL Swept at Discount' : 'BSL Swept at Premium', 'MSS / CISD Confirmed', 'Right-Side Entry Ready', 'Stop loss sits beyond the Smart Money Reversal extreme.'),
        mkStage(4, 'Stage 4 · Right Curve', isBull ? 'BUY-SIDE CURVE' : 'SELL-SIDE CURVE', 'bull', 'Expansion Back to Original Consolidation', 'Price re-accumulates/redistributes along the right side targeting the Stage 1 extremes.', 'Low-Risk Retests', 'Targeting Stage 1 Pool', 'Curve Complete', 'Scale partials at intermediate pools and aim final targets at the original consolidation extreme.'),
      ]
    : [
        mkStage(1, 'Stage 1 · ERL Anchor', 'EXTERNAL RANGE (ERL)', 'bull', 'Macro Dealing Range Boundaries Defined', 'Swing highs (BSL) and swing lows (SSL) frame the outer External Range Liquidity.', 'HTF Swing High/Low', 'Macro Destination', 'Frame Bias First', 'Always mark External Range Liquidity before zooming into lower-timeframe internal swings.'),
        mkStage(2, 'Stage 2 · IRL Pullback', 'INTERNAL RANGE (IRL)', 'orange', 'Internal Pullback Into Discount / Premium', 'Price retraces into an internal FVG or sweeps minor IRL without breaking external structure.', 'Internal FVG / IDM', 'Execution Fuel', 'LTF Entry Window', 'Internal swing breaks during a pullback do not reverse the higher-timeframe dealing range.'),
        mkStage(3, 'Stage 3 · IRL → ERL', 'EXPANSION TO ERL', 'bull', 'Price Rebalances IRL and Expands to ERL', 'After mitigating internal liquidity, price accelerates toward the unviolated external pool.', 'IRL Mitigated', isBull ? 'Drawing Toward BSL' : 'Drawing Toward SSL', 'Hold to External Pool', 'Avoid taking full exit prematurely at minor internal highs when ERL remains unviolated.'),
        mkStage(4, 'Stage 4 · ERL Sweep', 'ERL TARGET REACHED', 'red', 'External Pool Swept — Re-evaluate Cycle', 'Once ERL is swept, price either accepts beyond (new range) or reverses back to IRL.', isBull ? 'BSL Collected' : 'SSL Collected', 'Take Profit / Flatten', 'Await Next IRL', 'After an External Range Liquidity sweep, expect consolidation or a pullback back toward IRL.'),
      ];

  const active = stages[stage - 1] || stages[0];
  const nodeCoords = [
    { x: 76, y: my(76), tag: isMmxm ? 'ORIG' : 'ERL' },
    { x: 204, y: my(126), tag: isMmxm ? 'LEFT' : 'IRL' },
    { x: 332, y: my(164), tag: isMmxm ? 'SMR' : 'EXEC' },
    { x: 460, y: my(64), tag: isMmxm ? 'TARGET' : 'ERL' },
  ];

  return (
    <>
      <LabHeader
        title={isMmxm ? 'Step 4-Stage Market Maker Curve' : 'Step 4-Stage IRL ↔ ERL Liquidity Loop'}
        mode={mode}
        setMode={setMode}
        extraControls={
          <button type="button" className="cmp-pill" onClick={() => setBias((b) => (b === 'bullish' ? 'bearish' : 'bullish'))}>
            {isBull ? (isMmxm ? t('MMBM (Buy Model)') : t('Bullish Context')) : isMmxm ? t('MMSM (Sell Model)') : t('Bearish Context')}
          </button>
        }
      />

      {mode === 'interactive' ? (
        <div key={`cyc-${comparison.id}-${bias}`} className="cmp-tab-panel grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 cmp-chart-well p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[0.6875rem] uppercase tracking-[0.06em] font-medium" style={{ color: 'var(--cmp-ink-3)' }}>
              <span>{t(isMmxm ? 'MARKET MAKER CURVE · 0PX SHARP SVG' : 'IRL ↔ ERL DEALING RANGE · 0PX SHARP SVG')}</span>
              <span className="cmp-tabular">{t('Stage')} {stage} / 4</span>
            </div>

            <SbsSvg w={560} h={220} label={t('4-stage market cycle diagram')}>
              {[44, 84, 124, 164].map((gy) => (
                <line key={gy} x1={24} y1={gy} x2={536} y2={gy} stroke="var(--cmp-divider)" />
              ))}
              <line x1={36} y1={my(58)} x2={524} y2={my(58)} stroke="var(--cmp-bull)" strokeWidth={1.25} strokeDasharray="4 4" />
              <SbsText x={36} y={isBull ? my(58) - 6 : my(58) + 12} fill="var(--cmp-bull-ink)">
                {t(isBull ? 'ERL · BUYSIDE (BSL)' : 'ERL · SELLSIDE (SSL)')}
              </SbsText>
              <line x1={36} y1={my(168)} x2={524} y2={my(168)} stroke="var(--cmp-orange)" strokeWidth={1.25} strokeDasharray="4 4" />
              <SbsText x={36} y={isBull ? my(168) + 12 : my(168) - 6} fill="var(--cmp-orange-ink)">
                {t(isBull ? 'HTF DISCOUNT / SSL' : 'HTF PREMIUM / BSL')}
              </SbsText>
              <polyline fill="none" stroke="var(--cmp-divider)" strokeWidth={2} points={nodeCoords.map((n) => `${n.x},${n.y}`).join(' ')} />
              <polyline fill="none" stroke="var(--cmp-link)" strokeWidth={2.5} points={nodeCoords.slice(0, stage).map((n) => `${n.x},${n.y}`).join(' ')} />
              {nodeCoords.map((n, idx) => {
                const isDone = idx + 1 <= stage;
                const isCurr = idx + 1 === stage;
                return (
                  <g key={idx}>
                    <circle cx={n.x} cy={n.y} r={isCurr ? 7 : 5} fill={isCurr ? 'var(--cmp-link)' : isDone ? 'var(--cmp-bull)' : 'var(--cmp-card)'} stroke={isDone ? 'var(--cmp-ink)' : 'var(--cmp-ink-3)'} strokeWidth={1.5} />
                    <SbsText x={n.x} y={idx === 0 && isBull ? n.y + 18 : n.y - 11} anchor="middle" fill={isCurr ? 'var(--cmp-link)' : 'var(--cmp-ink-2)'}>{t(n.tag)}</SbsText>
                  </g>
                );
              })}
            </SbsSvg>

            <div className="flex flex-wrap gap-2 pt-1">
              {stages.map((s) => (
                <button key={s.id} type="button" className="cmp-pill" aria-pressed={stage === s.id} onClick={() => setStage(s.id)}>
                  {t(s.label)}
                </button>
              ))}
            </div>
          </div>

          <StateReadoutColumn
            badge={active.badge}
            badgeClass={active.cls}
            verdictTitle={active.title}
            detail={active.detail}
            rows={[
              { label: 'Phase Mechanism', value: active.r1 },
              { label: 'Liquidity Flow', value: active.r2, tone: active.tone },
              { label: 'Operator Action', value: active.r3 },
            ]}
            invalidationRule={active.rule}
          />
        </div>
      ) : (
        <CycleSideBySide comparison={comparison} isBull={isBull} />
      )}
    </>
  );
};

function CycleSideBySide({ comparison, isBull }: { comparison: ConceptComparison; isBull: boolean }) {
  const { t } = useTranslation();
  const id = comparison.id;
  const isMmxm = id === 'mmbm_vs_mmsm';
  const isBslSsl = id === 'bsl_vs_ssl';
  const isScalpSwing = id === 'scalping_vs_swing_position';

  const badgeA = isMmxm ? 'BUY MODEL' : isBslSsl ? 'BSL $$$' : isScalpSwing ? '15M / 5M' : 'INTERNAL IRL';
  const badgeB = isMmxm ? 'SELL MODEL' : isBslSsl ? 'SSL $$$' : isScalpSwing ? '1D / 4H' : 'EXTERNAL ERL';

  const leftSvg = isMmxm ? (
    <SbsSvg label={t(comparison.conceptA.name)}>
      <line x1={24} y1={42} x2={296} y2={42} stroke="var(--cmp-bull)" strokeDasharray="4 4" />
      <polyline fill="none" stroke="var(--cmp-link)" strokeWidth={2.25} points="36,56 104,96 176,134 268,44" />
      <circle cx={176} cy={134} r={4} fill="var(--cmp-orange)" />
      <SbsText>{t('MMBM · BUY-SIDE CURVE')}</SbsText>
      <SbsText x={176} y={150} anchor="middle" fill="var(--cmp-orange-ink)" size={8.5}>SMR</SbsText>
    </SbsSvg>
  ) : isBslSsl ? (
    <SbsSvg label={t(comparison.conceptA.name)}>
      <rect x={28} y={32} width={264} height={24} fill="var(--cmp-bull-soft)" />
      <line x1={28} y1={56} x2={292} y2={56} stroke="var(--cmp-bull)" strokeDasharray="4 4" />
      <polyline fill="none" stroke="var(--cmp-ink)" strokeWidth={2} points="36,120 84,60 132,96 184,60 232,94 276,44" />
      <SbsText x={28}>{t('BSL $$$ · ABOVE SWING HIGHS')}</SbsText>
    </SbsSvg>
  ) : isScalpSwing ? (
    <SbsSvg label={t(comparison.conceptA.name)}>
      <polyline fill="none" stroke="var(--cmp-bull)" strokeWidth={2} points="28,118 68,72 104,104 146,54 188,88 232,44 282,76" />
      <SbsText>{t('15M / 5M · INTRADAY SCALP')}</SbsText>
    </SbsSvg>
  ) : (
    <SbsSvg label={t(comparison.conceptA.name)}>
      <rect x={28} y={66} width={264} height={32} fill="var(--cmp-bull-soft)" />
      <polyline fill="none" stroke="var(--cmp-ink)" strokeWidth={2} points={isBull ? '36,126 112,48 184,84 268,38' : '36,38 112,116 184,80 268,126'} />
      <SbsText x={28}>{t('IRL · INTERNAL FVG')}</SbsText>
    </SbsSvg>
  );

  const rightSvg = isMmxm ? (
    <SbsSvg label={t(comparison.conceptB.name)}>
      <line x1={24} y1={126} x2={296} y2={126} stroke="var(--cmp-red)" strokeDasharray="4 4" />
      <polyline fill="none" stroke="var(--cmp-red)" strokeWidth={2.25} points="36,110 104,72 176,34 268,124" />
      <circle cx={176} cy={34} r={4} fill="var(--cmp-orange)" />
      <SbsText>{t('MMSM · SELL-SIDE CURVE')}</SbsText>
      <SbsText x={176} y={50} anchor="middle" fill="var(--cmp-orange-ink)" size={8.5}>SMR</SbsText>
    </SbsSvg>
  ) : isBslSsl ? (
    <SbsSvg label={t(comparison.conceptB.name)}>
      <rect x={28} y={108} width={264} height={24} fill="var(--cmp-red-soft)" />
      <line x1={28} y1={108} x2={292} y2={108} stroke="var(--cmp-red)" strokeDasharray="4 4" />
      <polyline fill="none" stroke="var(--cmp-ink)" strokeWidth={2} points="36,44 84,104 132,68 184,104 232,70 276,120" />
      <SbsText x={28}>{t('SSL $$$ · BELOW SWING LOWS')}</SbsText>
    </SbsSvg>
  ) : isScalpSwing ? (
    <SbsSvg label={t(comparison.conceptB.name)}>
      <polyline fill="none" stroke="var(--cmp-red)" strokeWidth={2.25} points="28,128 118,92 168,108 286,38" />
      <SbsText>{t('1D / 4H · WEEKLY SWING')}</SbsText>
    </SbsSvg>
  ) : (
    <SbsSvg label={t(comparison.conceptB.name)}>
      <line x1={28} y1={isBull ? 46 : 118} x2={292} y2={isBull ? 46 : 118} stroke="var(--cmp-red)" strokeDasharray="4 4" />
      <polyline fill="none" stroke="var(--cmp-red)" strokeWidth={2} points={isBull ? '36,122 120,48 186,88 268,36' : '36,42 120,116 186,76 268,128'} />
      <SbsText x={28}>{t('ERL · EXTERNAL SWEEP $$$')}</SbsText>
    </SbsSvg>
  );

  return (
    <SideBySideFrame
      animKey={`cyc-sbs-${id}-${isBull ? 'b' : 's'}`}
      comparison={comparison}
      badgeA={badgeA}
      badgeB={badgeB}
      leftVisual={leftSvg}
      rightVisual={rightSvg}
    />
  );
}

export default MarketCycleLoopLab;
