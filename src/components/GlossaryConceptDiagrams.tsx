import React from 'react';

export interface GlossaryDiagramCtx {
  t: (text: string) => string;
  font: React.CSSProperties;
  step: number;
}

export interface DedicatedDiagramResult {
  svg: React.ReactNode;
  rule: string;
}

export type CandleTuple = [x: number, wt: number, wb: number, bt: number, bh: number, bull: 0 | 1, w?: number];

export const cd = (rows: CandleTuple[], defW = 16) =>
  rows.map(([x, wt, wb, bt, bh, bull, w = defW], i) => {
    const c = bull ? '#25734f' : '#b44746';
    return (
      <g key={i}>
        <line x1={x} y1={wt} x2={x} y2={wb} stroke={c} strokeWidth="2" />
        <rect x={x - w / 2} y={bt} width={w} height={bh} fill={c} rx="1.5" />
      </g>
    );
  });

export const ln = (x1: number, y1: number, x2: number, y2: number, stroke: string, w = 1.3, dash?: string) => (
  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth={w} strokeDasharray={dash} />
);

export const bx = (
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  fillOp?: number,
  stroke?: string,
  strokeOp?: number,
  sw = 1.2,
  dash?: string,
  rx = 3,
) => (
  <rect
    x={x}
    y={y}
    width={w}
    height={h}
    rx={rx}
    fill={fill}
    fillOpacity={fillOp}
    stroke={stroke}
    strokeOpacity={strokeOp}
    strokeWidth={stroke ? sw : undefined}
    strokeDasharray={dash}
  />
);

export const tx = (
  x: number,
  y: number,
  label: React.ReactNode,
  font: React.CSSProperties,
  fill = '#52645b',
  size = 9.5,
  anchor?: 'start' | 'middle' | 'end',
  weight?: number | string,
) => (
  <text x={x} y={y} fill={fill} fontSize={size} textAnchor={anchor} fontWeight={weight} style={font}>
    {label}
  </text>
);

export const dt = (cx: number, cy: number, fill: string, r = 4) => <circle cx={cx} cy={cy} r={r} fill={fill} />;
export const pt = (d: string, stroke: string, w = 2.4, dash?: string) => (
  <path d={d} fill="none" stroke={stroke} strokeWidth={w} strokeDasharray={dash} />
);
export const st = (show: boolean, fade = 'opacity-25') =>
  show ? 'opacity-100 transition-opacity duration-300' : fade;

export const svgF = (
  aria: string,
  title: string,
  children: React.ReactNode,
  viewBox = '0 0 600 280',
  cls = 'w-full h-full max-h-76',
) => (
  <svg viewBox={viewBox} direction="ltr" role="img" aria-label={aria} className={cls}>
    <title>{title}</title>
    {children}
  </svg>
);

export function renderConceptDiagram(
  conceptId: string,
  { t, font, step }: GlossaryDiagramCtx,
): DedicatedDiagramResult | null {
  switch (conceptId) {
    case 'inverse_fair_value_gap':
      return {
        rule: t('An IFVG requires a completed three-candle FVG followed by an opposing body close beyond its far boundary; a close back across invalidates the flip.'),
        svg: svgF(
          t('Inverse Fair Value Gap formed after an opposing close through a bullish FVG'),
          t('Inverse Fair Value Gap (IFVG) sequence'),
          <>
            {cd([[75, 175, 240, 188, 40, 1], [125, 82, 202, 90, 100, 1], [175, 66, 135, 76, 42, 1]])}
            {bx(75, 135, 430, 40, '#405a98', 0.15, '#405a98', undefined, 1.2, '3 3')}
            {tx(82, 158, t('Original FVG'), font, '#405a98', 9.5, undefined, '600')}
            <g className={st(step >= 1)}>
              {cd([[245, 112, 162, 120, 34, 0], [305, 140, 224, 148, 64, 0, 18]])}
              {tx(305, 242, t('Opposing close < far edge'), font, '#b44746', 9.5, 'middle')}
            </g>
            <g className={st(step >= 2)}>
              {cd([[385, 148, 220, 176, 34, 1]])}
              {dt(385, 148, '#b44746')}
              {tx(395, 144, t('IFVG Resistance Retest'), font, '#b44746', 9.5, undefined, '600')}
            </g>
            <g className={st(step >= 3, 'opacity-20')}>
              {ln(270, 126, 565, 126, '#b44746', 1.2, '4 3')}
              {tx(562, 118, t('Close > FVG High invalidates'), font, '#b44746', 9.5, 'end')}
              {cd([[450, 166, 250, 174, 64, 0]])}
              {pt('M 468 205 L 526 258', '#b44746')}
            </g>
          </>,
        ),
      };

    case 'opening_gap_matrix_ndog_nwog':
      return {
        rule: t('NDOG, NWOG, and RTH gaps compare two session prices across a market closure—not three-candle FVGs—with 50% midpoint and full-traversal tests.'),
        svg: svgF(
          t('Session opening gap between prior close and reopen with 50% midpoint'),
          t('Opening Gap (NDOG / NWOG / RTH)'),
          <>
            {cd([[75, 195, 248, 206, 32, 1], [125, 176, 222, 185, 28, 1]])}
            {ln(125, 185, 545, 185, '#405a98', 1.3, '4 3')}
            {tx(58, 176, t('Prior Close'), font, '#405a98', 9.5, undefined, '600')}
            {bx(160, 34, 76, 218, '#223b35', 0.04, '#223b35', 0.16, 1.2, '3 3', 4)}
            {tx(198, 52, t('Session Break'), font, '#52645b', 9, 'middle')}
            <g className={st(step >= 1)}>
              {cd([[270, 72, 136, 82, 23, 1]])}
              {ln(236, 105, 545, 105, '#405a98', 1.3, '4 3')}
              {tx(542, 97, t('Session Reopen'), font, '#405a98', 9.5, 'end', '600')}
              {bx(236, 105, 290, 80, '#405a98', 0.14, '#405a98', undefined, 1.4)}
              {ln(236, 145, 545, 145, '#705692', 1.5, '4 4')}
              {tx(542, 141, t('50% Midpoint'), font, '#705692', 9.5, 'end', '600')}
            </g>
            <g className={st(step >= 2)}>
              {cd([[345, 104, 152, 112, 32, 0]])}
              {dt(345, 145, '#25734f')}
              {cd([[410, 78, 144, 90, 42, 1]])}
              {tx(380, 68, t('Midpoint Test'), font, '#25734f', 9.5, 'middle')}
            </g>
            <g className={st(step >= 3, 'opacity-20')}>
              {ln(360, 198, 545, 198, '#b44746', 1.2, '4 3')}
              {tx(542, 214, t('Close beyond gap = full traversal'), font, '#b44746', 9.5, 'end')}
            </g>
          </>,
        ),
      };

    case 'displacement_engine':
      return {
        rule: t('Displacement is a rapid, low-overlap candle expansion compared with prior bars on the same timeframe, leaving a swing break and FVG.'),
        svg: svgF(
          t('Normal overlapping range candles contrasted with rapid displacement leaving an FVG'),
          t('Displacement vs normal range candles'),
          <>
            {bx(14, 16, 246, 248, '#223b35', 0.03, '#223b35', 0.14, 1, undefined, 8)}
            {tx(137, 36, t('Normal Overlapping Range'), font, '#52645b', 10.5, 'middle', '600')}
            {cd([[50, 148, 205, 164, 24, 1, 14], [92, 142, 202, 158, 26, 0, 14], [134, 152, 212, 166, 26, 1, 14], [176, 144, 204, 162, 24, 0, 14], [218, 146, 200, 160, 22, 1, 14]])}
            {ln(35, 142, 555, 142, '#23796d', 1.3, '4 3')}
            {tx(137, 246, t('Small bodies, heavy overlap'), font, '#52645b', 9.5, 'middle')}
            {bx(276, 16, 310, 248, '#25734f', 0.04, '#25734f', 0.18, 1, undefined, 8)}
            {tx(431, 36, t('Displacement Expansion'), font, '#25734f', 10.5, 'middle', '700')}
            {cd([[315, 168, 220, 176, 32, 1, 18]])}
            <g className={st(step >= 1)}>
              {cd([[380, 72, 194, 80, 104, 1, 24]])}
              {tx(435, 135, t('Swing Break'), font, '#23796d')}
            </g>
            <g className={st(step >= 2)}>
              {cd([[445, 48, 112, 58, 38, 1, 18]])}
              {bx(315, 112, 210, 56, '#405a98', 0.16, '#405a98', undefined, 1.3, '3 3')}
              {tx(530, 144, t('FVG'), font, '#405a98', 9.5, undefined, '600')}
            </g>
            <g className={st(step >= 3, 'opacity-20')}>
              {tx(431, 246, t('Large body, minimal overlap'), font, '#25734f', 9.5, 'middle')}
            </g>
          </>,
        ),
      };

    case 'ict_suspension_block':
      return {
        rule: t('A Suspension Block has its real body isolated between two body-to-body Volume Imbalances while outer wicks overlap; feed adjustments shift body gaps.'),
        svg: svgF(
          t('Suspension Block candle body isolated between lower and upper body Volume Imbalances with overlapping wicks'),
          t('Suspension Block dual body-gap anatomy'),
          <>
            {cd([[140, 165, 248, 180, 46, 1, 22], [245, 110, 205, 140, 22, 1, 24], [350, 46, 136, 62, 54, 1, 22]])}
            {tx(140, 266, t('Candle 1'), font, '#52645b', 10, 'middle')}
            {tx(245, 266, t('C2 (Suspension)'), font, '#94631f', 10, 'middle', '700')}
            {tx(350, 266, t('Candle 3'), font, '#52645b', 10, 'middle')}
            <g className={st(step >= 1)}>
              {bx(140, 162, 250, 18, '#94631f', 0.2, '#94631f', undefined, 1.2, '3 2', 2)}
              {tx(398, 175, t('Lower Body VI (C1-C2)'), font, '#94631f', 9.5, undefined, '600')}
              {bx(245, 116, 145, 24, '#94631f', 0.2, '#94631f', undefined, 1.2, '3 2', 2)}
              {tx(398, 132, t('Upper Body VI (C2-C3)'), font, '#94631f', 9.5, undefined, '600')}
            </g>
            <g className={st(step >= 2)}>
              {ln(120, 165, 265, 165, '#405a98', 1.2, '2 2')}
              {ln(225, 136, 370, 136, '#405a98', 1.2, '2 2')}
              {tx(415, 96, t('Wicks overlap (No FVG)'), font, '#405a98')}
            </g>
            <g className={st(step >= 3, 'opacity-20')}>
              {bx(233, 140, 24, 22, 'none', undefined, '#223b35', undefined, 1.6, undefined, 0)}
              {tx(415, 214, t('Isolated C2 Body'), font, '#223b35')}
            </g>
          </>,
        ),
      };

    case 'ict_rdrb':
      return {
        rule: t('BPR exists only where two opposing FVGs overlap with a 50% equilibrium; RDRB studies a second revisit after separation and explicit invalidation.'),
        svg: svgF(
          t('Balanced Price Range overlap of opposing FVGs with 50% midpoint and RDRB second revisit'),
          t('BPR overlap and RDRB second revisit'),
          <>
            {cd([[65, 66, 95, 72, 18, 0, 14], [105, 78, 195, 84, 102, 0, 16], [145, 170, 224, 180, 34, 0, 14]])}
            {bx(65, 95, 245, 75, '#b44746', 0.1, '#b44746', undefined, 1, '3 3')}
            {tx(70, 110, t('FVG 1 (Bearish)'), font, '#b44746', 9)}
            <g className={st(step >= 1)}>
              {cd([[195, 195, 242, 202, 30, 1, 14], [235, 96, 212, 104, 98, 1, 16], [275, 64, 120, 74, 36, 1, 14]])}
              {bx(195, 120, 335, 75, '#25734f', 0.09, '#25734f', undefined, 1, '3 3')}
              {bx(195, 120, 335, 50, '#405a98', 0.18, '#405a98', undefined, 1.5)}
              {ln(195, 145, 545, 145, '#705692', 1.4, '4 4')}
              {tx(542, 141, t('50% BPR'), font, '#705692', 9.5, 'end', '600')}
              {tx(202, 134, t('BPR Overlap'), font, '#405a98', 9, undefined, '600')}
            </g>
            <g className={st(step >= 2)}>
              {cd([[340, 104, 154, 112, 32, 0, 14]])}
              {tx(340, 96, t('1st Visit'), font, '#52645b', 9, 'middle')}
              {cd([[392, 76, 136, 88, 38, 1, 14]])}
              {tx(392, 68, t('Separation'), font, '#52645b', 9, 'middle')}
            </g>
            <g className={st(step >= 3, 'opacity-20')}>
              {cd([[450, 108, 154, 116, 30, 0, 14]])}
              {dt(450, 145, '#25734f')}
              {tx(455, 164, t('2nd Visit (RDRB)'), font, '#25734f', 9.5, undefined, '700')}
              {pt('M 465 142 L 518 72', '#25734f')}
              {ln(250, 178, 545, 178, '#b44746', 1.2, '4 3')}
              {tx(542, 212, t('Close beyond BPR invalidates'), font, '#b44746', 9, 'end')}
            </g>
          </>,
        ),
      };

    case 'ict_reaper_ifvg':
      return {
        rule: t('Reaper FVG pairs a flipped IFVG and an overlapping opposing FVG inside a swept Breaker swing [max(L), min(H)]—not any failed IFVG.'),
        svg: svgF(
          t('Reaper FVG nested overlap of an Inverse FVG and an opposing active FVG inside a swept swing'),
          t('Reaper FVG nested Breaker overlap'),
          <>
            {ln(55, 90, 215, 90, '#23796d', 1.2, '3 3')}
            {cd([[70, 90, 148, 100, 36, 1, 14], [115, 114, 172, 122, 42, 1, 14]])}
            {bx(70, 112, 445, 52, '#405a98', 0.1, '#405a98', undefined, 1, '3 3')}
            {tx(76, 126, t('Flipped IFVG'), font, '#405a98', 9)}
            <g className={st(step >= 1)}>
              {cd([[165, 58, 138, 82, 46, 0, 16]])}
              {dt(165, 58, '#23796d')}
              {tx(165, 46, t('Swept High'), font, '#23796d', 9.5, 'middle')}
              {cd([[225, 96, 196, 104, 84, 0, 18], [285, 186, 246, 196, 38, 0, 16]])}
              {bx(165, 138, 350, 48, '#b44746', 0.1, '#b44746', undefined, 1, '3 3')}
              {tx(510, 180, t('Active FVG 2'), font, '#b44746', 9, 'end')}
            </g>
            <g className={st(step >= 2)}>
              {bx(260, 138, 255, 26, '#80518b', 0.24, '#80518b', undefined, 1.6, undefined, 2)}
              {tx(385, 155, t('Reaper Overlap'), font, '#80518b', 9.5, 'middle', '700')}
            </g>
            <g className={st(step >= 3, 'opacity-20')}>
              {cd([[395, 146, 216, 164, 38, 1, 16]])}
              {dt(395, 146, '#b44746')}
              {pt('M 412 162 L 480 245', '#b44746')}
              {ln(250, 106, 545, 106, '#b44746', 1.2, '4 3')}
              {tx(542, 98, t('Close > Outer IFVG invalidates'), font, '#b44746', 9.5, 'end')}
            </g>
          </>,
        ),
      };

    case 'ict_enigma_fvg':
      return {
        rule: t('Enigma distinguishes wick-based and body-based FVG anchors and projects range widths into an untraded zone; swapping anchors alters the target.'),
        svg: svgF(
          t('Enigma FVG comparing wick and body FVG widths with 1.25 projection into untraded range'),
          t('Enigma FVG anchors and 1.25 projection'),
          <>
            {cd([[70, 176, 240, 194, 34, 1, 18], [135, 82, 208, 94, 100, 1, 22], [200, 62, 132, 74, 38, 1, 18]])}
            {bx(70, 132, 195, 44, '#405a98', 0.18, '#405a98', undefined, 1.4, undefined, 2)}
            {tx(272, 158, t('Wick FVG'), font, '#405a98', 9.5, undefined, '600')}
            <g className={st(step >= 1)}>
              {ln(70, 112, 265, 112, '#705692', 1.2, '3 3')}
              {ln(70, 194, 265, 194, '#705692', 1.2, '3 3')}
              {tx(272, 116, t('Body Anchor Top'), font, '#705692')}
              {tx(272, 198, t('Body Anchor Base'), font, '#705692')}
            </g>
            <g className={st(step >= 2)}>
              {bx(380, 42, 190, 134, '#23796d', 0.06, '#23796d', 0.3, 1, '4 3', 6)}
              {ln(380, 176, 570, 176, '#52645b', 1.2, '3 3')}
              {tx(475, 192, t('1.0x Base Anchor'), font, '#52645b', 9, 'middle')}
              {ln(380, 68, 570, 68, '#23796d', 1.6, '5 3')}
              {tx(475, 58, t('1.25x Projected Target'), font, '#23796d', 10, 'middle', '700')}
            </g>
            <g className={st(step >= 3, 'opacity-20')}>
              {pt('M 225 90 Q 340 120 435 72', '#25734f', 2, '4 3')}
              {tx(475, 122, t('Untraded Range (Proposed)'), font, '#23796d', 9, 'middle')}
            </g>
          </>,
        ),
      };

    case 'sell_side_liquidity':
      return {
        rule: t('SSL marks lows as potential sell-stop references; separate a wick sweep and reclaim from sustained body closes below the low.'),
        svg: svgF(
          t('Sell-side liquidity sweep below equal lows followed by bullish displacement, FVG, and MSS'),
          t('Sell-Side Liquidity (SSL) sweep and MSS'),
          <>
            {ln(50, 196, 550, 196, '#23796d', 1.5, '4 4')}
            {tx(58, 212, t('Previous Low / Equal Lows (SSL)'), font, '#23796d', 10, undefined, '600')}
            {cd([[115, 112, 192, 124, 52, 0], [175, 130, 196, 142, 42, 0]])}
            <g className={st(step >= 1, 'opacity-30')}>
              {cd([[250, 140, 236, 152, 38, 1]])}
              {dt(250, 236, '#23796d')}
              {bx(268, 220, 76, 22, '#23796d', 0.14, '#23796d', undefined, 1, undefined, 4)}
              {tx(306, 235, t('Sweep'), font, '#23796d', 10, 'middle', '600')}
            </g>
            <g className={st(step >= 2)}>
              {cd([[320, 92, 186, 102, 76, 1, 20], [390, 44, 105, 52, 44, 1, 20]])}
              {ln(165, 115, 430, 115, '#223b35', 1.4, '3 3')}
              {tx(165, 106, t('Bullish MSS'), font, '#223b35', 10, undefined, '600')}
            </g>
            <g className={st(step >= 3, 'opacity-20')}>
              {bx(250, 105, 215, 35, '#405a98', 0.16, '#405a98', undefined, 1.2, '3 3')}
              {tx(472, 126, t('Bullish FVG'), font, '#405a98', 10, undefined, '600')}
              {cd([[455, 72, 130, 84, 32, 0, 16]])}
              {pt('M 474 108 L 528 52', '#25734f', 2.5)}
              {tx(530, 44, t('Delivery toward BSL'), font, '#25734f', 10, 'end', '600')}
            </g>
          </>,
        ),
      };

    case 'ict_double_purge':
      return {
        rule: t('Double Purge logs excursions beyond both sides of a range in chronological order; a second sweep alone does not guarantee reversal.'),
        svg: svgF(
          t('Double purge sweeping both range low SSL and range high BSL before directional expansion'),
          t('Double Purge two-sided range sweep'),
          <>
            {bx(65, 106, 130, 78, '#223b35', 0.05, '#223b35', 0.16, 1, undefined, 4)}
            {ln(55, 106, 430, 106, '#23796d', 1.3, '4 3')}
            {tx(65, 96, t('Range High (BSL)'), font, '#23796d', 9.5, undefined, '600')}
            {ln(55, 184, 430, 184, '#23796d', 1.3, '4 3')}
            {tx(65, 200, t('Range Low (SSL)'), font, '#23796d', 9.5, undefined, '600')}
            {cd([[95, 118, 172, 128, 34, 1, 14], [130, 114, 176, 126, 38, 0, 14], [165, 120, 170, 130, 30, 1, 14]])}
            <g className={st(step >= 1)}>
              {cd([[230, 146, 228, 154, 26, 1], [285, 112, 172, 122, 42, 1]])}
              {dt(230, 228, '#23796d')}
              {tx(230, 246, t('1. Purge SSL'), font, '#23796d', 9.5, 'middle', '600')}
            </g>
            <g className={st(step >= 2)}>
              {cd([[345, 62, 144, 108, 30, 0]])}
              {dt(345, 62, '#b44746')}
              {tx(345, 50, t('2. Purge BSL'), font, '#b44746', 9.5, 'middle', '600')}
            </g>
            <g className={st(step >= 3, 'opacity-20')}>
              {cd([[410, 124, 208, 134, 64, 0, 18], [470, 192, 250, 200, 40, 0, 18]])}
              {pt('M 488 220 L 545 262', '#b44746')}
              {tx(545, 274, t('Reclaim & Expansion'), font, '#b44746', 9.5, 'end', '600')}
            </g>
          </>,
        ),
      };

    case 'lrlr_vs_hrlr':
      return {
        rule: t('LRLR vs. HRLR compares visible swing obstacles along a path using the same timeframe and rules; fewer obstacles never guarantee speed.'),
        svg: svgF(
          t('Low-resistance clean path vs high-resistance path with stacked opposing swings'),
          t('LRLR vs HRLR path obstacles'),
          <>
            {bx(14, 14, 276, 252, '#25734f', 0.04, '#25734f', 0.18, 1, undefined, 8)}
            {tx(152, 34, t('LRLR (Clean Path)'), font, '#25734f', 10.5, 'middle', '700')}
            {ln(34, 62, 270, 62, '#23796d', 1.4, '4 3')}
            {tx(152, 54, t('Liquidity Target'), font, '#23796d', 9, 'middle')}
            {cd([[60, 188, 236, 196, 32, 1], [108, 148, 200, 156, 38, 1]])}
            <g className={st(step >= 1)}>
              {cd([[156, 108, 162, 116, 38, 1], [204, 60, 120, 68, 44, 1]])}
              {tx(152, 250, t('Few obstacles, open FVGs'), font, '#25734f', 9.5, 'middle')}
            </g>
            {bx(310, 14, 276, 252, '#b44746', 0.04, '#b44746', 0.18, 1, undefined, 8)}
            {tx(448, 34, t('HRLR (Stacked Obstacles)'), font, '#b44746', 10.5, 'middle', '700')}
            {ln(330, 62, 566, 62, '#23796d', 1.4, '4 3')}
            {tx(448, 54, t('Liquidity Target'), font, '#23796d', 9, 'middle')}
            {ln(335, 100, 560, 100, '#94631f', 1, '3 3')}
            {ln(335, 138, 560, 138, '#94631f', 1, '3 3')}
            {ln(335, 174, 560, 174, '#94631f', 1, '3 3')}
            {cd([[356, 170, 228, 180, 34, 1], [402, 136, 206, 146, 42, 0]])}
            <g className={st(step >= 2)}>
              {cd([[448, 100, 180, 112, 52, 1], [494, 104, 194, 120, 56, 0], [540, 140, 222, 154, 52, 0]])}
              {tx(448, 250, t('Overlapping swings stall price'), font, '#b44746', 9.5, 'middle')}
            </g>
          </>,
        ),
      };

    case 'nfp_thursday_hrlr_and_event_volatility':
      return {
        rule: t('Verify official release calendars rather than weekday labels; news spikes widen spreads and cause slippage that candle diagrams cannot bound.'),
        svg: svgF(
          t('Pre-release HRLR obstacles into a scheduled macro event with widened spread and slippage zone'),
          t('Event calendar HRLR and volatility zone'),
          <>
            {ln(40, 108, 265, 108, '#94631f', 1.1, '3 3')}
            {ln(40, 186, 265, 186, '#94631f', 1.1, '3 3')}
            {cd([[70, 122, 188, 134, 38, 1], [125, 112, 182, 124, 44, 0], [180, 118, 186, 132, 36, 1], [235, 110, 176, 122, 40, 0]])}
            {tx(152, 210, t('Pre-Event HRLR'), font, '#94631f', 9.5, 'middle')}
            {ln(285, 30, 285, 255, '#b44746', 1.6, '4 3')}
            {tx(285, 22, t('Release (CPI / NFP / FOMC)'), font, '#b44746', 10, 'middle', '700')}
            <g className={st(step >= 1)}>
              {bx(285, 54, 165, 186, '#b44746', 0.09, '#b44746', 0.28, 1, '3 3', 4)}
              {cd([[335, 60, 232, 112, 64, 0, 20], [395, 88, 212, 104, 78, 1, 18]])}
              {tx(368, 256, t('Spread & Slippage Zone'), font, '#b44746', 9.5, 'middle', '600')}
            </g>
            <g className={st(step >= 2, 'opacity-20')}>
              {cd([[480, 92, 168, 104, 48, 1], [535, 72, 140, 84, 40, 1]])}
              {tx(508, 60, t('Post-Release'), font, '#52645b', 9.5, 'middle')}
            </g>
          </>,
        ),
      };

    case 'inducement_vs_external_liquidity':
      return {
        rule: t('Freeze internal inducement (IDM) and external range (ERL) boundaries beforehand; sweeping IDM does not guarantee price reaches ERL.'),
        svg: svgF(
          t('Internal inducement sweep inside dealing range contrasted with external range liquidity boundaries'),
          t('Inducement (IDM) vs External Range Liquidity (ERL)'),
          <>
            {ln(45, 54, 555, 54, '#23796d', 1.5, '4 4')}
            {tx(52, 44, t('ERL High (External Liquidity)'), font, '#23796d', 10, undefined, '700')}
            {ln(45, 234, 555, 234, '#b44746', 1.4, '4 3')}
            {tx(52, 252, t('ERL Low / Invalidation'), font, '#b44746', 9.5, undefined, '600')}
            {cd([[80, 182, 234, 190, 32, 1], [130, 136, 196, 144, 44, 1], [180, 104, 156, 112, 34, 1], [230, 122, 170, 130, 32, 0]])}
            {ln(212, 170, 365, 170, '#94631f', 1.3, '3 3')}
            {tx(230, 186, t('Internal IDM'), font, '#94631f', 9.5, 'middle', '600')}
            <g className={st(step >= 1)}>
              {cd([[280, 112, 158, 120, 26, 1], [335, 128, 194, 136, 32, 1]])}
              {dt(335, 194, '#94631f')}
              {tx(335, 210, t('IDM Swept'), font, '#94631f', 9.5, 'middle', '600')}
            </g>
            <g className={st(step >= 2, 'opacity-20')}>
              {cd([[395, 98, 168, 108, 50, 1], [450, 66, 124, 76, 38, 1]])}
              {pt('M 468 74 L 518 54', '#25734f')}
              {tx(522, 76, t('Move toward ERL'), font, '#25734f', 9.5, 'end', '600')}
            </g>
          </>,
        ),
      };

    case 'propulsion_and_reclaimed_blocks':
      return {
        rule: t('A Propulsion Block dips into a parent OB and respects its 50% Mean Threshold; a Reclaimed OB is broken and regained via a qualifying close.'),
        svg: svgF(
          t('Propulsion Block inside parent OB compared with Reclaimed Order Block after failure'),
          t('Propulsion Block vs Reclaimed Order Block'),
          <>
            {bx(14, 14, 276, 252, '#94631f', 0.03, '#223b35', 0.14, 1, undefined, 8)}
            {tx(152, 34, t('1. Propulsion Block'), font, '#94631f', 10.5, 'middle', '700')}
            {cd([[60, 176, 236, 186, 38, 0]])}
            {bx(48, 176, 215, 60, '#94631f', 0.14, '#94631f', undefined, 1, '3 3')}
            {tx(54, 250, t('Parent OB'), font, '#94631f', 9)}
            {cd([[108, 112, 190, 122, 58, 1]])}
            <g className={st(step >= 1)}>
              {cd([[156, 152, 208, 160, 34, 0]])}
              {ln(142, 177, 265, 177, '#705692', 1.3, '3 3')}
              {tx(265, 168, t('50% Mean Threshold'), font, '#705692', 9, 'end')}
              {cd([[208, 92, 172, 102, 58, 1], [252, 56, 114, 66, 38, 1]])}
            </g>
            {bx(310, 14, 276, 252, '#25734f', 0.03, '#223b35', 0.14, 1, undefined, 8)}
            {tx(448, 34, t('2. Reclaimed OB'), font, '#25734f', 10.5, 'middle', '700')}
            {cd([[354, 128, 180, 136, 36, 0]])}
            {bx(342, 128, 220, 52, '#25734f', 0.12, '#25734f', undefined, 1, '3 3')}
            <g className={st(step >= 2)}>
              {cd([[402, 148, 224, 164, 48, 0]])}
              {tx(402, 242, t('Broken Below'), font, '#b44746', 9, 'middle')}
              {cd([[456, 106, 208, 116, 82, 1]])}
              {tx(456, 96, t('Reclaim Close'), font, '#25734f', 9, 'middle', '600')}
            </g>
            <g className={st(step >= 3, 'opacity-20')}>
              {cd([[508, 112, 156, 120, 26, 0], [552, 62, 130, 74, 46, 1]])}
            </g>
          </>,
        ),
      };

    case 'ict_hangman_pd_array':
      return {
        rule: t('Hangman studies a wick excursion and rejection close after bodies suggested continuation—distinct from a mechanical doji rule.'),
        svg: svgF(
          t('Hangman wick excursion above reference level followed by rejection close and invalidation line'),
          t('Hangman wick-excursion rejection'),
          <>
            {ln(55, 114, 545, 114, '#23796d', 1.4, '4 3')}
            {tx(60, 104, t('Reference Level'), font, '#23796d', 10, undefined, '600')}
            {cd([[105, 156, 226, 166, 46, 1], [175, 118, 182, 126, 44, 1]])}
            <g className={st(step >= 1)}>
              {cd([[255, 62, 144, 120, 18, 0, 20]])}
              {dt(255, 62, '#b44746')}
              {tx(275, 74, t('Wick Excursion'), font, '#b44746', 10, undefined, '600')}
              {ln(230, 62, 545, 62, '#b44746', 1.2, '4 3')}
              {tx(542, 54, t('Close > Wick High invalidates'), font, '#b44746', 9.5, 'end')}
            </g>
            <g className={st(step >= 2)}>
              {cd([[335, 124, 208, 134, 64, 0, 18]])}
              {tx(335, 226, t('Rejection Close'), font, '#b44746', 9.5, 'middle')}
            </g>
            <g className={st(step >= 3, 'opacity-20')}>
              {cd([[410, 178, 248, 186, 48, 0, 18]])}
              {pt('M 432 212 L 505 262', '#b44746')}
            </g>
          </>,
        ),
      };

    case 'changing_state_of_delivery':
      return {
        rule: t('CSoD / CISD tracks a candle body closing across a selected opposing delivery run open—independent of whether a wider swing has broken.'),
        svg: svgF(
          t('Changing State of Delivery closing below the opening reference of a bullish candle run'),
          t('Changing State of Delivery (CSoD)'),
          <>
            {cd([[65, 192, 238, 202, 26, 0]])}
            {ln(50, 238, 545, 238, '#52645b', 1.2, '3 3')}
            {tx(542, 254, t('Prior Swing Low (Still Intact)'), font, '#52645b', 9.5, 'end')}
            {cd([[125, 126, 178, 134, 32, 1, 18], [180, 88, 144, 96, 38, 1, 18], [235, 62, 106, 70, 28, 1, 18]])}
            {ln(110, 166, 545, 166, '#705692', 1.5, '4 4')}
            {tx(115, 182, t('Delivery Run Open'), font, '#705692', 9.5, undefined, '600')}
            <g className={st(step >= 1)}>
              {cd([[315, 82, 196, 90, 94, 0, 20]])}
              {dt(315, 184, '#b44746')}
              {tx(332, 198, t('CSoD Close < Run Open'), font, '#b44746', 9.5, undefined, '700')}
            </g>
            <g className={st(step >= 2, 'opacity-20')}>
              {cd([[400, 156, 208, 170, 28, 1], [465, 162, 228, 174, 44, 0]])}
              {pt('M 484 202 L 535 232', '#b44746')}
            </g>
          </>,
        ),
      };

    case 'cisd_vs_mss_breakdown':
      return {
        rule: t('CISD uses a delivery-run opening reference while MSS uses a structural swing; they can occur on different candles and neither guarantees reversal.'),
        svg: svgF(
          t('Mechanical contrast between earlier CISD delivery close and later structural MSS swing break'),
          t('CISD vs MSS timing and reference contrast'),
          <>
            {cd([[70, 182, 224, 190, 24, 0]])}
            {ln(55, 224, 545, 224, '#b44746', 1.4, '4 3')}
            {tx(542, 242, t('Structural Swing Low (MSS Level)'), font, '#b44746', 9.5, 'end', '600')}
            {cd([[125, 132, 176, 140, 26, 1], [175, 88, 146, 96, 44, 1], [225, 62, 106, 70, 26, 1]])}
            {ln(115, 166, 465, 166, '#705692', 1.4, '4 4')}
            {tx(125, 182, t('Delivery Run Open (CISD Level)'), font, '#705692', 9.5, undefined, '600')}
            <g className={st(step >= 1)}>
              {cd([[295, 82, 196, 92, 92, 0, 18]])}
              {dt(295, 184, '#705692')}
              {tx(295, 54, t('1. CISD First'), font, '#705692', 9.5, 'middle', '700')}
            </g>
            <g className={st(step >= 2)}>
              {cd([[365, 162, 208, 172, 24, 1], [430, 170, 252, 180, 60, 0, 18]])}
              {dt(430, 240, '#b44746')}
              {tx(430, 54, t('2. MSS Later'), font, '#b44746', 9.5, 'middle', '700')}
            </g>
            <g className={st(step >= 3, 'opacity-20')}>
              {bx(365, 196, 145, 22, '#405a98', 0.16, '#405a98', undefined, 1, '3 2', 2)}
              {tx(516, 211, t('FVG'), font, '#405a98', 9)}
            </g>
          </>,
        ),
      };

    default:
      return null;
  }
}
