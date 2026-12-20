import React, { useState } from 'react';
import type { ConceptComparison } from '../../types';
import { useTranslation } from '../../i18n/TranslationProvider';
import {
  type BiasContext,
  type LabViewMode,
  LabHeader,
  SharpCandle,
  SbsSvg,
  SbsText,
  SideBySideFrame,
  StateReadoutColumn,
  SVG_FONT_MONO,
} from './labPrimitives';

export const SmtDualPaneLab: React.FC<{ comparison: ConceptComparison }> = ({ comparison }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<LabViewMode>('interactive');
  const [bias, setBias] = useState<BiasContext>('bullish');
  const isBull = bias === 'bullish';
  // 0 = ES fails to make HH (Strong Bearish SMT); 100 = ES sweeps HH too (No SMT)
  const [esPeak, setEsPeak] = useState(25);
  const [showRsi, setShowRsi] = useState(true);

  const hasSmt = esPeak < 55;
  const esTopY = 104 + (1 - esPeak / 100) * 32; // 136 (LH) -> 104 (HH above 114 line)

  const state = hasSmt
    ? {
        badge: 'SMT DIVERGENCE ACTIVE',
        cls: 'cmp-status-bull',
        title: 'NQ Swept BSL · ES Failed to Confirm',
        detail: 'NQ pierced the prior high while correlated ES printed a lower high—zero indicator lag.',
        tone: 'bull' as const,
        r1: 'NQ: Swept High (HH)',
        r2: 'ES: Failed (LH)',
        r3: '3–4 Bars Earlier Than RSI',
        rule: 'Enter only when SMT Divergence at a key liquidity pool pairs with an LTF MSS/CISD.',
      }
    : {
        badge: 'NO SMT · SYMMETRIC',
        cls: 'cmp-status-orange',
        title: 'Both NQ & ES Swept Highs Together',
        detail: 'Correlated benchmarks moved in lockstep; no cross-asset divergence exists here.',
        tone: 'orange' as const,
        r1: 'NQ: Swept High (HH)',
        r2: 'ES: Swept High (HH)',
        r3: 'No Cross-Asset Edge',
        rule: 'When both correlated assets sweep cleanly together, wait for independent structure before fading.',
      };

  return (
    <>
      <LabHeader
        title="Compare Cross-Asset SMT vs. Lagging 14-RSI"
        mode={mode}
        setMode={setMode}
        extraControls={
          <>
            {mode === 'interactive' && (
              <button type="button" className="cmp-pill" aria-pressed={showRsi} onClick={() => setShowRsi((v) => !v)}>
                {t('14-RSI Sub-Pane')}
              </button>
            )}
            <button type="button" className="cmp-pill" onClick={() => setBias((b) => (b === 'bullish' ? 'bearish' : 'bullish'))}>
              {isBull ? t('Bullish Context') : t('Bearish Context')}
            </button>
          </>
        }
      />

      {mode === 'interactive' ? (
        <div key="smt-dual" className="cmp-tab-panel grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 cmp-chart-well p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[0.6875rem] uppercase tracking-[0.06em] font-medium" style={{ color: 'var(--cmp-ink-3)' }}>
              <span>{t('SYNCHRONIZED NQ=F / ES=F · 0PX SHARP SVG')}</span>
              <span>{t(hasSmt ? 'SMT ACTIVE AT SWING 2' : 'NO SMT · SYMMETRIC')}</span>
            </div>

            <SbsSvg w={560} h={220} label={t('Dual-pane SMT divergence chart')}>

              {/* Pane 1: NQ=F */}
              <SbsText x={32} y={24} fill="var(--cmp-ink-2)">{t('NQ=F (SWEEPS BSL)')}</SbsText>
              <line x1={32} y1={38} x2={528} y2={38} stroke="var(--cmp-orange)" strokeDasharray="4 4" />
              {([
                [68, 76, 38, 80, 42, true, false, 'H1'],
                [148, 42, 40, 72, 66, false, false],
                [232, 66, 22, 70, 30, true, false, 'HH'],
                [320, 30, 28, 78, 72, false, hasSmt],
              ] as const).map(([x, o, h, l, c, b, red, lbl], i) => (
                <SharpCandle key={i} x={x} w={20} o={o} h={h} l={l} c={c} bull={b} accentRed={red} label={lbl} labelY={90} />
              ))}

              <line x1={24} y1={96} x2={536} y2={96} stroke="var(--cmp-divider)" strokeWidth={1.5} />

              {/* Pane 2: ES=F */}
              <SbsText x={32} y={110} fill="var(--cmp-ink-2)">{t('ES=F (DRAG SWING 2)')}</SbsText>
              <line x1={32} y1={122} x2={528} y2={122} stroke="var(--cmp-divider)" strokeDasharray="4 4" />
              {([
                [68, 158, 122, 162, 126, true, false, 'H1'],
                [148, 126, 124, 156, 150, false, false],
                [232, 150, esTopY, 154, esTopY + 6, true, false, hasSmt ? 'LH (SMT)' : 'HH', 'var(--cmp-link)', hasSmt ? 'var(--cmp-bull-ink)' : 'var(--cmp-orange-ink)'],
                [320, esTopY + 6, esTopY + 4, 164, 160, false, hasSmt],
              ] as const).map(([x, o, h, l, c, b, red, lbl, hi, lc], i) => (
                <SharpCandle key={i} x={x} w={20} o={o} h={h} l={l} c={c} bull={b} accentRed={red} label={lbl} highlightStroke={hi} labelColor={lc} labelY={172} />
              ))}

              {/* Optional Lagging 14-RSI Sub-Pane */}
              {showRsi && (
                <>
                  <line x1={24} y1={178} x2={536} y2={178} stroke="var(--cmp-divider)" strokeWidth={1} />
                  <SbsText x={32} y={191} fill="var(--cmp-ink-3)" size={8.5}>{t('14-RSI (LAGS 3–4 BARS)')}</SbsText>
                  <polyline fill="none" stroke="var(--cmp-ink-3)" strokeWidth={1.5} points="78,196 158,204 242,188 330,192 420,210" />
                  <circle cx={420} cy={210} r={3} fill="var(--cmp-orange)" />
                  <SbsText x={428} y={213} fill="var(--cmp-orange-ink)" size={8.5}>{t('RSI CONFIRMS LATE')}</SbsText>
                </>
              )}
            </SbsSvg>

            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <label htmlFor="cmp-smt-slider" style={{ color: 'var(--cmp-ink-2)' }}>{t('Adjust ES=F Swing 2 Height')}</label>
                <span className="font-semibold cmp-tabular" style={{ color: 'var(--cmp-ink)' }}>
                  {hasSmt ? t('Lower High (SMT)') : t('Higher High (No SMT)')}
                </span>
              </div>
              <input
                id="cmp-smt-slider"
                type="range"
                min={0}
                max={100}
                value={esPeak}
                onChange={(e) => setEsPeak(Number(e.target.value))}
                className="cmp-slider"
              />
              <div className="flex flex-wrap gap-2">
                <button type="button" className="cmp-pill" aria-pressed={hasSmt} onClick={() => setEsPeak(25)}>
                  {t('ES Lower High (SMT)')}
                </button>
                <button type="button" className="cmp-pill" aria-pressed={!hasSmt} onClick={() => setEsPeak(85)}>
                  {t('ES Higher High (Symmetric)')}
                </button>
              </div>
            </div>
          </div>

          <StateReadoutColumn
            badge={state.badge}
            badgeClass={state.cls}
            verdictTitle={state.title}
            detail={state.detail}
            rows={[
              { label: 'Benchmark 1 (NQ=F)', value: state.r1 },
              { label: 'Benchmark 2 (ES=F)', value: state.r2, tone: state.tone },
              { label: 'Timing vs. 14-RSI', value: state.r3 },
            ]}
            invalidationRule={state.rule}
          />
        </div>
      ) : (
        <SmtSideBySide comparison={comparison} isBull={isBull} />
      )}
    </>
  );
};

function SmtSideBySide({ comparison, isBull }: { comparison: ConceptComparison; isBull: boolean }) {
  const { t } = useTranslation();
  const myTop = (y: number) => (isBull ? y : 82 - y);
  const myBot = (y: number) => (isBull ? y : 244 - y);

  const leftSvg = (
    <SbsSvg label={t(comparison.conceptA.name)}>
      <line x1={16} y1={82} x2={304} y2={82} stroke="var(--cmp-divider)" />
      <line x1={24} y1={myTop(34)} x2={296} y2={myTop(34)} stroke="var(--cmp-orange)" strokeDasharray="3 3" />
      <polyline fill="none" stroke="var(--cmp-bull)" strokeWidth={2} points={`32,${myTop(64)} 104,${myTop(38)} 154,${myTop(54)} 220,${myTop(22)} 284,${myTop(66)}`} />
      <SbsText y={16} size={8.5}>{isBull ? 'NQ=F · HH SWEEP' : 'NQ=F · LL SWEEP'}</SbsText>
      <SbsText x={226} y={myTop(22) + (isBull ? -4 : 10)} fill="var(--cmp-bull-ink)" size={8.5}>{isBull ? 'HH' : 'LL'}</SbsText>

      <line x1={24} y1={myBot(112)} x2={296} y2={myBot(112)} stroke="var(--cmp-orange)" strokeDasharray="3 3" />
      <polyline fill="none" stroke="var(--cmp-red)" strokeWidth={2} points={`32,${myBot(144)} 104,${myBot(116)} 154,${myBot(136)} 220,${myBot(124)} 284,${myBot(150)}`} />
      <SbsText y={96} size={8.5}>{isBull ? 'ES=F · LH CRACK' : 'ES=F · HL CRACK'}</SbsText>
      <SbsText x={226} y={myBot(124) + (isBull ? -4 : 10)} fill="var(--cmp-red-ink)" size={8.5}>{isBull ? 'LH (SMT)' : 'HL (SMT)'}</SbsText>
    </SbsSvg>
  );

  const rightSvg = (
    <SbsSvg label={t(comparison.conceptB.name)}>
      <line x1={16} y1={96} x2={304} y2={96} stroke="var(--cmp-divider)" />
      <polyline fill="none" stroke="var(--cmp-ink-2)" strokeWidth={2} points={`32,${myTop(64)} 104,${myTop(38)} 154,${myTop(54)} 210,${myTop(24)} 284,${myTop(72)}`} />
      <SbsText y={16} size={8.5}>{t('SINGLE ASSET · PRICE')}</SbsText>
      <line x1={210} y1={18} x2={210} y2={152} stroke="var(--cmp-divider)" strokeDasharray="3 3" />
      <polyline fill="none" stroke="var(--cmp-orange)" strokeWidth={1.75} points="32,126 104,112 154,132 210,118 258,136 288,144" />
      <circle cx={258} cy={136} r={3.5} fill="var(--cmp-red)" />
      <SbsText y={110} fill="var(--cmp-orange-ink)" size={8.5}>{t('14-RSI · 4 BARS LATE')}</SbsText>
    </SbsSvg>
  );

  return (
    <SideBySideFrame
      animKey={`smt-sbs-${isBull ? 'b' : 's'}`}
      comparison={comparison}
      badgeA="0-LAG CRACK"
      badgeB="4-BAR LAG"
      leftVisual={leftSvg}
      rightVisual={rightSvg}
    />
  );
}

export default SmtDualPaneLab;
