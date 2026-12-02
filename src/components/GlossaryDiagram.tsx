import React, { useState, useEffect } from 'react';
import { Play, RotateCcw, Info, CheckCircle2, ChevronRight } from 'lucide-react';
import type { DiagramType } from '../types';
import { useTranslation } from '../i18n/TranslationProvider';
import {
  bx,
  cd,
  dt,
  ln,
  pt,
  st,
  svgF,
  tx,
  renderConceptDiagram,
} from './GlossaryConceptDiagrams';
import { renderModelDiagram } from './GlossaryModelDiagrams';

export interface GlossaryDiagramProps {
  type?: DiagramType;
  conceptId?: string;
  title?: string;
  isInteractive?: boolean;
}

const MONO: React.CSSProperties = { fontFamily: 'var(--font-mono)' };
const SANS: React.CSSProperties = { fontFamily: 'var(--font-sans)' };

export const GlossaryDiagram: React.FC<GlossaryDiagramProps> = ({
  type: rawType,
  conceptId,
  title,
  isInteractive = true,
}) => {
  const { t, message, locale } = useTranslation();
  const type = rawType || 'liquidity_sweep';
  const [step, setStep] = useState<number>(3);
  const [showExplanation, setShowExplanation] = useState<boolean>(true);
  const font = locale === 'ur' ? SANS : MONO;
  const dedicated = conceptId ? (renderConceptDiagram(conceptId, { t, font, step }) || renderModelDiagram(conceptId, { t, font, step })) : null;
  const animated = !!dedicated || !['top_down_matrix', 'session_timeline', 'nested_structure'].includes(type);

  useEffect(() => {
    setStep(3);
  }, [type, conceptId]);

  const handleReset = () => setStep(0);
  const handleNext = () => setStep((prev) => (prev < 3 ? prev + 1 : 0));

  const ruleText = dedicated
    ? dedicated.rule
    : type === 'mss_sequence'
      ? t('BOS marks with-trend continuation; CHoCH marks the first opposing break; MSS pairs a sweep, displacement, and an FVG.')
      : type === 'liquidity_sweep'
        ? t('A sweep above a high is an observation, not an entry. Wait for displacement leaving an FVG and a closing MSS below the prior swing.')
        : type === 'fvg_formation'
          ? t('Wait for Candle 3 to close before marking the wick gap and 50% CE midpoint; a close beyond the far boundary invalidates the FVG.')
          : type === 'order_block'
            ? t('Mark the opposing candle run, its 50% Mean Threshold, and close-based invalidation only after displacement breaks a real prior swing.')
            : type === 'breaker_block'
              ? t('A Breaker requires a sweep of Point A before closing through the origin OB (Point B to D), inverting support into resistance.')
              : type === 'po3_amd'
                ? t('Power of Three maps Accumulation, Manipulation below/above the 00:00 NY Open, and Distribution as one Daily OHLC candle.')
                : type === 'top_down_matrix'
                  ? t('Higher timeframes frame the dealing range and liquidity draw; lower timeframes define the sweep, displacement, and invalidation.')
                  : type === 'session_timeline'
                    ? t('All ICT killzones use America/New_York local time with daylight-saving shifts; confirm venue calendars before observing setups.')
                    : t('Lower-timeframe shifts inside a higher-timeframe discount/premium array remain contextual pullbacks until confirmed.');

  return (
    <div className="p-5 sm:p-6 my-4 rounded-2xl border border-ink/[0.08] bg-surface text-ink">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-ink/[0.07]">
        <div className="flex items-center gap-3">
          <span className="text-xs font-sans tabular-nums tracking-wider uppercase text-teal bg-teal/10 px-2.5 py-1 rounded border border-teal/20">
            {t('Schematic Diagram')}
          </span>
          {title && (
            <span className="text-ink-secondary text-xs hidden sm:inline font-sans tabular-nums">
              | {title}
            </span>
          )}
        </div>

        {isInteractive && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowExplanation(!showExplanation)}
              className="px-3 py-1.5 text-xs font-sans tabular-nums rounded-lg bg-ink/[0.03] hover:bg-ink/[0.08] border border-ink/[0.08] text-ink-secondary hover:text-ink flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Info className="w-3.5 h-3.5 text-brand" />
              {showExplanation ? t('Hide Notes') : t('Show Notes')}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="p-1.5 rounded-lg bg-ink/[0.03] hover:bg-ink/[0.08] border border-ink/[0.08] text-ink-secondary hover:text-ink transition-colors cursor-pointer"
              title={t('Reset animation')}
              aria-label={t('Reset animation')}
              disabled={!animated}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={!animated}
              className="px-3.5 py-1.5 text-xs font-sans tabular-nums font-medium rounded-lg bg-brand hover:bg-brand-hover text-on-brand flex items-center gap-1.5 transition-[color,background-color,border-color,box-shadow,opacity,transform] cursor-pointer on-accent"
            >
              <Play className="w-3 h-3 fill-ink" />
              <span>{animated ? message('Step {n} / 4', { n: step + 1 }) : t('Static reference')}</span>
            </button>
          </div>
        )}
      </div>

      <div className="relative w-full min-h-[300px] h-76 sm:h-84 bg-surface-muted border border-ink/[0.06] rounded-xl my-4 overflow-hidden flex items-center justify-center p-3 select-none">
        {dedicated ? dedicated.svg : (
          <>
            {type === 'mss_sequence' &&
              svgF(
                t('Side-by-side comparison of BOS, CHoCH, and MSS candle sequences'),
                t('BOS vs CHoCH vs MSS sequence'),
                <>
                  {bx(12, 14, 182, 252, '#25734f', 0.04, '#223b35', 0.14, 1, undefined, 8)}
                  {tx(103, 34, t('1. BOS (Continuation)'), font, '#25734f', 11, 'middle', '700')}
                  {cd([[42, 150, 225, 165, 45, 1], [72, 115, 180, 125, 42, 1], [102, 135, 195, 148, 32, 0]], 18)}
                  {ln(62, 115, 176, 115, '#23796d', 1.4, '4 3')}
                  {tx(119, 107, t('Prior High'), font, '#23796d', 9.5, 'middle')}
                  <g className={st(step >= 1)}>
                    {cd([[132, 112, 182, 122, 48, 1], [162, 68, 140, 78, 50, 1]], 18)}
                    {tx(103, 248, t('Close above trend high'), font, '#25734f', 9.5, 'middle')}
                  </g>
                  {bx(209, 14, 182, 252, '#94631f', 0.04, '#223b35', 0.14, 1, undefined, 8)}
                  {tx(300, 34, t('2. CHoCH (Early Warning)'), font, '#94631f', 11, 'middle', '700')}
                  {cd([[238, 145, 210, 158, 38, 1], [268, 88, 162, 98, 52, 1], [298, 108, 168, 118, 38, 1]], 18)}
                  {ln(226, 168, 376, 168, '#94631f', 1.4, '4 3')}
                  {tx(258, 182, t('Higher Low'), font, '#94631f', 9.5, 'middle')}
                  <g className={st(step >= 2)}>
                    {cd([[328, 120, 196, 130, 54, 0], [358, 172, 224, 180, 34, 0]], 18)}
                    {tx(300, 248, t('First opposing close'), font, '#94631f', 9.5, 'middle')}
                  </g>
                  {bx(406, 14, 182, 252, '#b44746', 0.04, '#223b35', 0.14, 1, undefined, 8)}
                  {tx(497, 34, t('3. MSS (Sweep + FVG)'), font, '#b44746', 11, 'middle', '700')}
                  {ln(418, 90, 516, 90, '#23796d', 1.2, '3 3')}
                  {cd([[432, 90, 156, 102, 42, 1], [462, 62, 142, 96, 34, 0]], 18)}
                  {dt(462, 62, '#23796d', 3.5)}
                  {tx(492, 70, t('Sweep'), font, '#23796d', 9)}
                  {ln(420, 156, 576, 156, '#b44746', 1.4, '4 3')}
                  <g className={st(step >= 3)}>
                    {cd([[496, 100, 208, 106, 92, 0], [530, 192, 238, 200, 30, 0]], 18)}
                    {bx(462, 142, 84, 50, '#405a98', 0.16, '#405a98', undefined, 1, '3 2', 2)}
                    {tx(548, 170, t('FVG'), font, '#405a98', 9)}
                    {tx(497, 248, t('Sweep + Displacement'), font, '#b44746', 9.5, 'middle')}
                  </g>
                </>,
              )}

            {type === 'liquidity_sweep' &&
              svgF(
                t('Buy-side liquidity sweep followed by displacement, bearish FVG, and MSS'),
                t('Liquidity sweep and MSS sequence'),
                <>
                  {ln(50, 100, 550, 100, '#23796d', 1.5, '4 4')}
                  {tx(58, 90, t('Previous High / Equal Highs (BSL)'), font, '#23796d', 10.5, undefined, '600')}
                  {cd([[115, 130, 210, 145, 50, 1], [175, 110, 190, 125, 45, 1]], 18)}
                  <g className={st(step >= 1, 'opacity-30')}>
                    {cd([[250, 65, 175, 105, 55, 0]], 18)}
                    {dt(250, 65, '#23796d')}
                    {bx(270, 58, 76, 22, '#23796d', 0.14, '#23796d', undefined, 1, undefined, 4)}
                    {tx(308, 73, t('Sweep'), font, '#23796d', 10, 'middle', '600')}
                  </g>
                  <g className={st(step >= 2, 'opacity-20')}>
                    {cd([[320, 115, 220, 120, 85, 0, 20], [390, 210, 275, 218, 47, 0, 20]], 18)}
                    {ln(165, 190, 430, 190, '#223b35', 1.5, '3 3')}
                    {tx(165, 205, t('Bearish MSS'), font, '#223b35', 10, undefined, '600')}
                  </g>
                  <g className={st(step >= 3, 'opacity-15')}>
                    {bx(250, 175, 215, 35, '#405a98', 0.16, '#405a98', undefined, 1.2, '3 3')}
                    {tx(472, 196, t('Bearish FVG'), font, '#405a98', 10, undefined, '600')}
                    {cd([[455, 182, 245, 196, 38, 1, 16]], 18)}
                    {pt('M 476 205 L 526 262', '#b44746', 2.5)}
                    {tx(530, 274, t('Delivery toward SSL'), font, '#b44746', 10.5, 'end', '600')}
                  </g>
                </>,
                '0 0 600 290',
              )}

            {type === 'fvg_formation' &&
              svgF(
                t('Schematic three-candle bullish Fair Value Gap with 50% CE midpoint and invalidation line'),
                t('Three-candle Fair Value Gap anatomy'),
                <>
                  {cd([[145, 180, 252, 195, 42, 1, 22]], 18)}
                  {tx(145, 268, t('Candle 1'), font, '#52645b', 10, 'middle')}
                  {ln(145, 180, 435, 180, '#405a98', 1.2, '3 3')}
                  {tx(442, 184, t('C1 High (Far Edge)'), font, '#405a98', 10)}
                  {cd([[235, 60, 216, 72, 128, 1, 26]], 18)}
                  {tx(235, 268, t('C2 (Displacement)'), font, '#25734f', 10, 'middle')}
                  {cd([[325, 40, 120, 54, 48, 1, 22]], 18)}
                  {tx(325, 268, t('Candle 3'), font, '#52645b', 10, 'middle')}
                  {ln(145, 120, 435, 120, '#405a98', 1.2, '3 3')}
                  {tx(442, 124, t('C3 Low (Near Edge)'), font, '#405a98', 10)}
                  <g className={st(step >= 1)}>
                    {bx(145, 120, 180, 60, '#405a98', 0.18, '#405a98', undefined, 1.5)}
                    {ln(145, 150, 435, 150, '#705692', 1.5, '4 4')}
                    {tx(442, 154, t('50% CE Midpoint'), font, '#705692', 10, undefined, '600')}
                  </g>
                  {step >= 2 && (
                    <g>
                      {pt('M 342 82 Q 395 118 410 150', '#52645b', 1.5, '2 2')}
                      {dt(410, 150, '#25734f', 4.5)}
                      {pt('M 410 150 L 495 44', '#25734f', 2.5)}
                      {tx(502, 50, t('Retest Hold'), font, '#25734f', 10, undefined, '600')}
                    </g>
                  )}
                  {step >= 3 && (
                    <g>
                      {ln(330, 196, 565, 196, '#b44746', 1.3, '4 3')}
                      {tx(562, 212, t('Close below C1 High invalidates'), font, '#b44746', 9.5, 'end')}
                    </g>
                  )}
                </>,
              )}

            {type === 'order_block' &&
              svgF(
                t('Bullish Order Block with prior swing BOS, 50% Mean Threshold, and invalidation boundary'),
                t('Order Block boundaries and 50% Mean Threshold'),
                <>
                  {cd([[80, 90, 155, 102, 38, 1, 18]], 18)}
                  {tx(80, 78, t('Prior Swing'), font, '#223b35', 9.5, 'middle')}
                  {cd([[115, 120, 175, 130, 34, 0, 16], [155, 150, 230, 162, 52, 0, 22]], 18)}
                  {bx(144, 150, 286, 80, '#94631f', 0.14, '#94631f', undefined, 1.5, '3 3')}
                  {tx(150, 142, t('Bullish OB (Full Range)'), font, '#94631f', 10, undefined, '600')}
                  {ln(144, 190, 435, 190, '#705692', 1.4, '4 4')}
                  {tx(442, 194, t('50% Mean Threshold'), font, '#705692', 9.5, undefined, '600')}
                  {ln(144, 230, 545, 230, '#b44746', 1.4, '4 3')}
                  {tx(545, 246, t('Invalidation (Close < OB Low)'), font, '#b44746', 9.5, 'end')}
                  {cd([[215, 105, 195, 115, 70, 1, 22], [270, 52, 135, 62, 62, 1, 22]], 18)}
                  {ln(80, 90, 335, 90, '#223b35', 1.4, '4 4')}
                  {tx(295, 82, t('BOS Confirmed'), font, '#223b35', 10)}
                  <g className={st(step >= 1)}>
                    {cd([[340, 85, 175, 96, 65, 0, 18], [390, 148, 208, 158, 34, 0, 18]], 18)}
                    {dt(390, 190, '#25734f')}
                    {tx(390, 266, t('Mitigation Test'), font, '#25734f', 10, 'middle')}
                  </g>
                  <g className={st(step >= 2, 'opacity-20')}>
                    {pt('M 404 186 Q 455 135 505 56', '#25734f', 2.8)}
                    {tx(512, 50, t('Expansion'), font, '#25734f', 10.5, undefined, '600')}
                  </g>
                </>,
              )}

            {type === 'breaker_block' &&
              svgF(
                t('A-B-C-D Bearish Breaker Block with BSL sweep, failed OB, retest, and invalidation'),
                t('Breaker Block polarity flip sequence'),
                <>
                  {cd([[90, 96, 154, 106, 34, 1, 18]], 18)}
                  {ln(80, 96, 245, 96, '#23796d', 1.2, '3 3')}
                  {tx(86, 88, t('Point A (BSL)'), font, '#23796d')}
                  {cd([[140, 142, 184, 148, 30, 0, 20]], 18)}
                  {bx(130, 142, 340, 42, '#80518b', 0.14, '#80518b', undefined, 1.4, '3 3')}
                  {tx(134, 200, t('Point B: Failed OB -> Breaker'), font, '#80518b', 9.5, undefined, '600')}
                  {cd([[200, 56, 150, 84, 56, 1, 20]], 18)}
                  {dt(200, 56, '#23796d')}
                  {tx(200, 44, t('Point C (Sweeps A)'), font, '#23796d', 9.5, 'middle', '600')}
                  <g className={st(step >= 1)}>
                    {cd([[260, 82, 182, 92, 80, 0, 20], [312, 168, 236, 176, 50, 0, 20]], 18)}
                    {tx(312, 252, t('Point D (Close < OB)'), font, '#b44746', 9.5, 'middle')}
                  </g>
                  <g className={st(step >= 2, 'opacity-20')}>
                    {ln(340, 136, 555, 136, '#b44746', 1.3, '4 3')}
                    {tx(555, 128, t('Invalidation (Close > Breaker)'), font, '#b44746', 9.5, 'end')}
                    {cd([[390, 170, 224, 184, 32, 1, 18]], 18)}
                    {dt(390, 184, '#b44746')}
                    {tx(415, 176, t('Breaker Retest'), font, '#80518b', 9.5, undefined, '600')}
                  </g>
                  <g className={st(step >= 3, 'opacity-20')}>
                    {cd([[450, 184, 248, 192, 46, 0, 18]], 18)}
                    {pt('M 465 215 L 535 262', '#b44746', 2.8)}
                    {tx(538, 274, t('Delivery toward SSL'), font, '#b44746', 10, 'end', '600')}
                  </g>
                </>,
              )}

            {type === 'po3_amd' &&
              svgF(
                t('Power of Three Accumulation, Manipulation, and Distribution mapped onto a Daily OHLC candle'),
                t('Power of Three AMD and Daily OHLC Candle'),
                <>
                  {ln(30, 145, 565, 145, '#52645b', 1.4, '4 3')}
                  {tx(36, 136, t('00:00 NY Open'), font, '#52645b', 10, undefined, '600')}
                  {bx(65, 128, 98, 34, '#223b35', 0.05, '#223b35', 0.2, 1)}
                  {cd([[84, 132, 158, 138, 12, 1, 10], [110, 130, 156, 136, 14, 0, 10], [136, 133, 157, 138, 12, 1, 10]], 10)}
                  {tx(114, 114, t('1. Accumulation'), font, '#223b35', 10, 'middle', '600')}
                  <g className={st(step >= 1)}>
                    {cd([[182, 142, 208, 150, 46, 0, 14], [214, 184, 238, 192, 32, 0, 14]], 14)}
                    {dt(214, 238, '#b44746')}
                    {tx(214, 258, t('2. Manipulation (Sweep)'), font, '#b44746', 10, 'middle', '600')}
                  </g>
                  <g className={st(step >= 2, 'opacity-20')}>
                    {cd([[256, 132, 224, 146, 68, 1, 14], [294, 78, 152, 90, 54, 1, 14], [332, 48, 105, 62, 32, 1, 14], [368, 56, 96, 72, 16, 0, 14]], 14)}
                    {tx(312, 34, t('3. Distribution'), font, '#25734f', 10, 'middle', '600')}
                  </g>
                  <g className={st(step >= 3)}>
                    {bx(425, 26, 150, 236, '#25734f', 0.04, '#223b35', 0.16, 1, undefined, 8)}
                    {tx(500, 44, t('Daily OHLC Candle'), font, '#223b35', 10, 'middle', '700')}
                    {ln(470, 54, 470, 238, '#25734f', 2.5)}
                    {bx(456, 76, 28, 69, '#25734f', undefined, undefined, undefined, 1, undefined, 2)}
                    {tx(494, 60, t('High'), font, '#25734f')}
                    {tx(494, 84, t('Close'), font, '#25734f')}
                    {tx(494, 149, t('Open'), font, '#52645b')}
                    {tx(494, 236, t('Low (Wick)'), font, '#b44746')}
                  </g>
                </>,
              )}

            {type === 'top_down_matrix' && (
              <div className="w-full h-full flex items-center justify-around gap-3 text-xs font-sans tabular-nums p-2">
                <div className="flex-1 bg-ink/[0.02] border border-ink/[0.08] rounded-xl p-3.5 text-center">
                  <div className="text-negative font-semibold text-xs mb-1 uppercase tracking-wider">
                    {t('1. Weekly / Daily')}
                  </div>
                  <div className="text-ink-muted text-[0.8125rem] mb-2 uppercase">
                    {t('Macro Context & Draw')}
                  </div>
                  <div className="bg-ink/[0.02] border border-ink/[0.06] rounded-lg p-2.5 text-start space-y-1 text-[0.8125rem] text-ink-secondary">
                    <p>• {t('Premium vs Discount')}</p>
                    <p>• {t('External BSL / SSL')}</p>
                    <p>• {t('Weekly Open & PDH/PDL')}</p>
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-ink-muted shrink-0 rtl:rotate-180" />

                <div className="flex-1 bg-ink/[0.02] border border-ink/[0.08] rounded-xl p-3.5 text-center">
                  <div className="text-brand font-semibold text-xs mb-1 uppercase tracking-wider">
                    {t('2. 4H / 1H / 15M')}
                  </div>
                  <div className="text-ink-muted text-[0.8125rem] mb-2 uppercase">
                    {t('Location & Liquidity Event')}
                  </div>
                  <div className="bg-ink/[0.02] border border-ink/[0.06] rounded-lg p-2.5 text-start space-y-1 text-[0.8125rem] text-ink-secondary">
                    <p>• {t('Session Highs / Lows')}</p>
                    <p>• {t('Liquidity Sweep')}</p>
                    <p>• {t('HTF PD Arrays (FVG/OB)')}</p>
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-ink-muted shrink-0 rtl:rotate-180" />

                <div className="flex-1 bg-ink/[0.02] border border-ink/[0.08] rounded-xl p-3.5 text-center">
                  <div className="text-positive font-semibold text-xs mb-1 uppercase tracking-wider">
                    {t('3. 5M / 1M')}
                  </div>
                  <div className="text-ink-muted text-[0.8125rem] mb-2 uppercase">
                    {t('Displacement & Entry')}
                  </div>
                  <div className="bg-ink/[0.02] border border-ink/[0.06] rounded-lg p-2.5 text-start space-y-1 text-[0.8125rem] text-ink-secondary">
                    <p>• {t('Bullish / Bearish MSS')}</p>
                    <p>• {t('FVG Retracement (CE)')}</p>
                    <p>• {t('Stop at Invalidation')}</p>
                  </div>
                </div>
              </div>
            )}

            {type === 'session_timeline' && (
              <div className="w-full h-full flex flex-col justify-center px-3 space-y-3">
                <div className="flex justify-between items-center text-xs font-sans tabular-nums text-ink-secondary">
                  <span>{t('20:00 New York')}</span>
                  <span className="text-teal bg-teal/10 px-2.5 py-0.5 rounded border border-teal/20 text-[0.8125rem]">
                    {t('America/New_York (DST-adjusted)')}
                  </span>
                  <span>{t('Next 20:00 New York')}</span>
                </div>

                <div className="w-full h-16 bg-ink/[0.02] border border-ink/[0.08] rounded-xl grid grid-cols-4 overflow-hidden">
                  <div className="bg-brand/10 border-e border-ink/[0.08] flex flex-col justify-center items-center px-1 text-center font-sans tabular-nums text-brand">
                    <span className="font-semibold text-[0.75rem] uppercase">{t('Asian Session')}</span>
                    <span className="text-[0.75rem] text-ink-secondary">20:00–00:00 NY</span>
                  </div>
                  <div className="bg-amber/10 border-e border-ink/[0.08] flex flex-col justify-center items-center px-1 text-center font-sans tabular-nums text-amber">
                    <span className="font-semibold text-[0.75rem] uppercase">{t('London Killzone')}</span>
                    <span className="text-[0.75rem] text-ink-secondary">02:00–05:00 NY</span>
                  </div>
                  <div className="bg-positive/10 border-e border-ink/[0.08] flex flex-col justify-center items-center px-1 text-center font-sans tabular-nums text-positive">
                    <span className="font-semibold text-[0.75rem] uppercase">{t('NY AM Killzone')}</span>
                    <span className="text-[0.75rem] text-ink-secondary">07:00–10:00 NY</span>
                  </div>
                  <div className="bg-teal/10 flex flex-col justify-center items-center px-1 text-center font-sans tabular-nums text-teal">
                    <span className="font-semibold text-[0.75rem] uppercase">{t('NY PM Session')}</span>
                    <span className="text-[0.75rem] text-ink-secondary">13:30–16:00 NY</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[0.8125rem] font-sans tabular-nums text-ink-muted px-1">
                  <span>{t('Asian range forms')}</span>
                  <span>{t('London raids prior range')}</span>
                  <span>{t('NY AM & PM expand or reverse')}</span>
                </div>
              </div>
            )}

            {type === 'nested_structure' && (
              <div className="w-full h-full flex items-center justify-center">
                {svgF(
                  t('Nested multi-timeframe structure showing lower-timeframe pullback inside higher-timeframe leg'),
                  t('Nested timeframe structure'),
                  <>
                    {pt('M 80 200 L 300 40 L 520 200', '#52645b', 1.5, '4 4')}
                    {tx(300, 30, t('HTF Bullish Leg (Swing High)'), font, '#223b35', 11, 'middle')}
                    {pt('M 80 200 L 140 130 L 170 160 L 230 90 L 260 120 L 300 40', '#256552', 2)}
                    {tx(140, 115, t('15M BOS'), font, '#256552', 10)}
                    {tx(230, 75, t('15M BOS'), font, '#256552', 10)}
                    {pt('M 300 40 L 360 120 L 390 90 L 440 180', '#b44746', 1.5)}
                    {tx(375, 150, t('15M Pullback'), font, '#b44746', 10)}
                    {pt('M 440 180 Q 470 140 520 70', '#25734f', 2.5)}
                    {dt(440, 180, '#25734f')}
                    {tx(445, 205, t('5M MSS inside HTF Discount'), font, '#25734f', 10)}
                  </>,
                  '0 0 600 260',
                  'w-full h-full max-h-64',
                )}
              </div>
            )}
          </>
        )}
      </div>

      {showExplanation && (
        <div className="bg-ink/[0.02] border border-ink/[0.07] rounded-xl p-4 text-xs text-ink-secondary font-sans tabular-nums space-y-1.5">
          <div className="flex items-center gap-2 text-ink uppercase">
            <CheckCircle2 className="w-4 h-4 text-teal" />
            <span className="font-medium">{t('Key Methodological Rule:')}</span>
          </div>
          <p className="leading-relaxed font-normal text-ink-secondary">{ruleText}</p>
        </div>
      )}
    </div>
  );
};

export default GlossaryDiagram;
