import React from 'react';
import {
  bx,
  cd,
  dt,
  ln,
  pt,
  st,
  svgF,
  tx,
  type DedicatedDiagramResult,
  type GlossaryDiagramCtx,
} from './GlossaryConceptDiagrams';

export function renderModelDiagram(
  conceptId: string,
  { t, font, step }: GlossaryDiagramCtx,
): DedicatedDiagramResult | null {
  switch (conceptId) {
    case 'market_mechanics_liquidity':
      return {
        rule: t('Price moves when aggressive market orders consume resting limit queues across the spread; a candle chart alone omits hidden book depth.'),
        svg: svgF(
          t('Order book bid-ask depth ladder showing market orders consuming ask levels and slippage'),
          t('Order Book DOM ladder and spread mechanics'),
          <>
            {bx(20, 18, 290, 244, '#223b35', 0.03, '#223b35', 0.14, 1, undefined, 8)}
            {tx(165, 38, t('Depth of Market (DOM) Ladder'), font, '#223b35', 10.5, 'middle', '700')}
            {bx(130, 52, 150, 20, '#b44746', 0.18, undefined, undefined, 1, undefined, 2)}
            {bx(130, 76, 95, 20, '#b44746', 0.18, undefined, undefined, 1, undefined, 2)}
            {bx(130, 100, 52, 20, '#b44746', 0.24, undefined, undefined, 1, undefined, 2)}
            {tx(36, 66, t('Ask +2'), font, '#b44746')}
            {tx(36, 90, t('Ask +1'), font, '#b44746')}
            {tx(36, 114, t('Best Ask'), font, '#b44746', 9.5, undefined, '700')}
            {ln(30, 136, 298, 136, '#705692', 1.2, '4 3')}
            {tx(165, 132, t('Bid-Ask Spread'), font, '#705692', 9, 'middle', '600')}
            {bx(130, 148, 66, 20, '#25734f', 0.24, undefined, undefined, 1, undefined, 2)}
            {bx(130, 172, 115, 20, '#25734f', 0.18, undefined, undefined, 1, undefined, 2)}
            {bx(130, 196, 155, 20, '#25734f', 0.18, undefined, undefined, 1, undefined, 2)}
            {tx(36, 162, t('Best Bid'), font, '#25734f', 9.5, undefined, '700')}
            {tx(36, 186, t('Bid -1'), font, '#25734f')}
            {tx(36, 210, t('Bid -2'), font, '#25734f')}
            {tx(165, 242, t('Resting Limit Orders (Passive)'), font, '#52645b', 9, 'middle')}
            <g className={st(step >= 1)}>
              {bx(334, 18, 246, 244, '#25734f', 0.03, '#223b35', 0.14, 1, undefined, 8)}
              {tx(457, 38, t('Market Order Sweep'), font, '#25734f', 10.5, 'middle', '700')}
              {cd([[392, 136, 176, 142, 26, 1, 18], [450, 72, 150, 82, 58, 1, 20]], 15)}
              {pt('M 480 144 L 480 68', '#25734f')}
              {tx(492, 106, t('Clears Ask Queue'), font, '#25734f')}
            </g>
            <g className={st(step >= 2, 'opacity-20')}>
              {tx(457, 242, t('Thin liquidity causes slippage'), font, '#b44746', 9, 'middle')}
            </g>
          </>,
        ),
      };

    case 'interest_rate_triad':
      return {
        rule: t('Compare sovereign yield maturities on matched feeds and timestamps as macro context—never as a mechanical FX buy or sell instruction.'),
        svg: svgF(
          t('US 10Y and 30Y Treasury yield triad compared alongside DXY context'),
          t('Interest Rate Triad and DXY intermarket context'),
          <>
            {bx(18, 16, 272, 248, '#405a98', 0.04, '#223b35', 0.14, 1, undefined, 8)}
            {tx(154, 36, t('US 10Y vs 30Y Yields'), font, '#405a98', 10.5, 'middle', '700')}
            {ln(36, 90, 268, 90, '#23796d', 1.2, '3 3')}
            {pt('M 42 185 L 105 142 L 155 156 L 222 70 L 260 88', '#25734f')}
            {dt(222, 70, '#25734f')}
            {tx(222, 60, t('10Y Higher High'), font, '#25734f', 9, 'middle', '600')}
            <g className={st(step >= 1)}>
              {pt('M 42 204 L 105 168 L 155 178 L 222 104 L 260 116', '#94631f', 2, '4 2')}
              {dt(222, 104, '#94631f')}
              {tx(154, 246, t('30Y fails to confirm'), font, '#94631f', 9.5, 'middle')}
            </g>
            {bx(310, 16, 272, 248, '#23796d', 0.04, '#223b35', 0.14, 1, undefined, 8)}
            {tx(446, 36, t('DXY & FX Context'), font, '#23796d', 10.5, 'middle', '700')}
            <g className={st(step >= 2)}>
              {cd([[358, 120, 186, 130, 44, 1], [410, 82, 144, 92, 40, 1], [464, 92, 156, 108, 34, 0], [518, 126, 198, 138, 46, 0]], 15)}
            </g>
            <g className={st(step >= 3, 'opacity-20')}>
              {tx(446, 226, t('Context only, not a fixed FX signal'), font, '#52645b', 9, 'middle')}
              {tx(446, 246, t('Verify unit & matched timestamps'), font, '#23796d', 9.5, 'middle')}
            </g>
          </>,
        ),
      };

    case 'daily_bias_masood':
      return {
        rule: t('Daily bias pairs HTF structure, PDH/PDL sweep vs. body-close acceptance, and DOL—always retaining pre-defined invalidation and a Neutral option.'),
        svg: svgF(
          t('4-Pillar Daily Bias contrasting PDL sweep toward PDH against body-close acceptance invalidation'),
          t('Daily Bias: Sweep vs Acceptance & Invalidation'),
          <>
            {ln(40, 62, 555, 62, '#23796d', 1.4, '4 3')}
            {tx(48, 52, t('PDH (BSL Objective)'), font, '#23796d', 10, undefined, '700')}
            {ln(40, 196, 555, 196, '#23796d', 1.4, '4 3')}
            {tx(48, 212, t('PDL (SSL Reference)'), font, '#23796d', 10, undefined, '700')}
            {cd([[80, 92, 176, 104, 58, 0], [135, 136, 224, 144, 48, 1]], 15)}
            {dt(135, 224, '#25734f')}
            {tx(135, 242, t('PDL Sweep + Reclaim'), font, '#25734f', 9.5, 'middle', '600')}
            <g className={st(step >= 1)}>
              {cd([[198, 104, 172, 112, 50, 1], [256, 66, 124, 74, 40, 1]], 15)}
              {pt('M 272 78 L 315 62', '#25734f', 2.2)}
              {tx(242, 42, t('Draw to PDH'), font, '#25734f', 9.5, 'middle', '600')}
            </g>
            <g className={st(step >= 2)}>
              {bx(348, 84, 234, 176, '#b44746', 0.04, '#b44746', 0.22, 1, undefined, 8)}
              {tx(465, 104, t('Invalidation Branch'), font, '#b44746', 10, 'middle', '700')}
              {cd([[410, 162, 240, 172, 54, 0]], 15)}
              {tx(465, 248, t('Body close < PDL invalidates'), font, '#b44746', 9, 'middle')}
              {bx(442, 122, 122, 44, '#223b35', 0.06, '#223b35', 0.2, 1, undefined, 5)}
              {tx(503, 142, t('Neutral Option'), font, '#223b35', 9.5, 'middle', '600')}
              {tx(503, 158, t('Stand aside on conflict'), font, '#52645b', 8.5, 'middle')}
            </g>
          </>,
        ),
      };

    case 'lunch_and_afternoon_macros_2026':
      return {
        rule: t('Intraday macros are named America/New_York observation windows (11:50 Lunch, 13:30 Afternoon, Final Hour); bar open/close rules must stay fixed.'),
        svg: svgF(
          t('New York intraday macro windows for 11:50 Lunch, 13:30 Afternoon, and Final Hour'),
          t('NY Intraday Macro Windows'),
          <>
            {ln(40, 226, 560, 226, '#52645b', 1.5)}
            {bx(55, 42, 142, 176, '#94631f', 0.1, '#94631f', undefined, 1.3, '3 3', 6)}
            {tx(126, 62, t('Lunch Macro'), font, '#94631f', 10, 'middle', '700')}
            {tx(126, 78, '11:50–12:10 NY', font, '#94631f', 9.5, 'middle')}
            {cd([[95, 112, 182, 124, 42, 0], [148, 100, 170, 112, 44, 1]], 15)}
            <g className={st(step >= 1)}>
              {bx(228, 42, 150, 176, '#23796d', 0.1, '#23796d', undefined, 1.3, '3 3', 6)}
              {tx(303, 62, t('Afternoon Macro'), font, '#23796d', 10, 'middle', '700')}
              {tx(303, 78, '13:30–14:00 NY', font, '#23796d', 9.5, 'middle')}
              {cd([[275, 130, 196, 140, 38, 1], [328, 88, 156, 98, 46, 1]], 15)}
            </g>
            <g className={st(step >= 2)}>
              {bx(408, 42, 142, 176, '#405a98', 0.1, '#405a98', undefined, 1.3, '3 3', 6)}
              {tx(479, 62, t('Final Hour'), font, '#405a98', 10, 'middle', '700')}
              {tx(479, 78, '15:00–16:00 NY', font, '#405a98', 9.5, 'middle')}
              {cd([[452, 92, 164, 102, 48, 0], [504, 124, 196, 136, 46, 0]], 15)}
            </g>
            {tx(300, 252, t('America/New_York clock (DST-aware)'), font, '#52645b', 9.5, 'middle')}
          </>,
        ),
      };

    case 'quarterly_shifts_ipda':
      return {
        rule: t('IPDA lookbacks measure 20, 40, and 60 completed trading days on the Daily chart—distinct from fixed calendar quarters and not a predictive reset.'),
        svg: svgF(
          t('Nested 20, 40, and 60 trading-day IPDA lookback ranges on Daily candles'),
          t('IPDA 20, 40, and 60-Day Rolling Lookbacks'),
          <>
            {bx(35, 34, 445, 206, '#405a98', 0.05, '#405a98', undefined, 1.2, '4 3', 6)}
            {tx(45, 50, t('60-Day Lookback (~3M)'), font, '#405a98', 9.5, undefined, '700')}
            <g className={st(step >= 1)}>
              {bx(175, 58, 305, 164, '#705692', 0.06, '#705692', undefined, 1.2, '4 3', 6)}
              {tx(185, 74, t('40-Day Lookback (~2M)'), font, '#705692', 9.5, undefined, '700')}
            </g>
            <g className={st(step >= 2)}>
              {bx(315, 84, 165, 122, '#23796d', 0.08, '#23796d', undefined, 1.5, undefined, 6)}
              {tx(325, 100, t('20-Day Lookback (~1M)'), font, '#23796d', 9.5, undefined, '700')}
              {ln(315, 145, 480, 145, '#23796d', 1.2, '3 3')}
              {tx(398, 160, t('50% Equilibrium'), font, '#23796d', 8.5, 'middle')}
            </g>
            {cd([[80, 72, 156, 86, 52, 1], [140, 110, 198, 122, 58, 0], [225, 136, 210, 146, 44, 0], [280, 104, 176, 114, 48, 1], [355, 114, 184, 124, 46, 0], [420, 106, 168, 116, 40, 1]], 15)}
            {ln(480, 26, 480, 252, '#223b35', 1.6)}
            {tx(488, 44, t('Anchor Date'), font, '#223b35', 9.5, undefined, '700')}
            {tx(488, 60, t('Cast forward'), font, '#52645b', 8.5)}
            {tx(300, 264, t('Rolling trading days (not calendar quarters)'), font, '#52645b', 9.5, 'middle')}
          </>,
        ),
      };

    case 'silver_bullet_model':
      return {
        rule: t('Silver Bullet pairs a liquidity objective with a completed 3-candle FVG in 03:00–04:00, 10:00–11:00, or 14:00–15:00 America/New_York time.'),
        svg: svgF(
          t('Three Silver Bullet New York time windows pairing a liquidity sweep and completed FVG'),
          t('Silver Bullet 3 NY Time Windows & FVG'),
          <>
            {bx(20, 18, 176, 44, '#94631f', 0.12, '#94631f', 0.3, 1, undefined, 6)}
            {tx(108, 36, t('London SB'), font, '#94631f', 9.5, 'middle', '700')}
            {tx(108, 52, '03:00–04:00 NY', font, '#52645b', 9, 'middle')}
            {bx(212, 18, 176, 44, '#25734f', 0.14, '#25734f', undefined, 1.5, undefined, 6)}
            {tx(300, 36, t('NY AM SB'), font, '#25734f', 9.5, 'middle', '700')}
            {tx(300, 52, '10:00–11:00 NY', font, '#223b35', 9, 'middle')}
            {bx(404, 18, 176, 44, '#405a98', 0.12, '#405a98', 0.3, 1, undefined, 6)}
            {tx(492, 36, t('NY PM SB'), font, '#405a98', 9.5, 'middle', '700')}
            {tx(492, 52, '14:00–15:00 NY', font, '#52645b', 9, 'middle')}
            {ln(45, 224, 260, 224, '#23796d', 1.3, '4 3')}
            {tx(52, 240, t('Prior SSL'), font, '#23796d', 9)}
            {cd([[95, 162, 242, 174, 44, 1]], 15)}
            {dt(95, 242, '#23796d')}
            {tx(95, 258, t('1. Sweep'), font, '#23796d', 9, 'middle')}
            <g className={st(step >= 1)}>
              {cd([[165, 194, 236, 202, 24, 1], [225, 108, 208, 118, 80, 1, 18], [285, 88, 146, 98, 36, 1]], 15)}
              {bx(165, 146, 215, 48, '#405a98', 0.18, '#405a98', undefined, 1.4)}
              {tx(275, 174, t('2. Window FVG'), font, '#405a98', 9.5, 'middle', '700')}
            </g>
            <g className={st(step >= 2)}>
              {cd([[355, 124, 176, 134, 32, 0]], 15)}
              {dt(355, 170, '#25734f')}
              {cd([[425, 92, 168, 102, 56, 1]], 15)}
              {pt('M 442 106 L 515 76', '#25734f')}
              {ln(360, 76, 555, 76, '#25734f', 1.3, '4 3')}
              {tx(552, 92, t('3. Liquidity Target'), font, '#25734f', 9.5, 'end', '600')}
            </g>
          </>,
        ),
      };

    case 'nasdaq_session_open':
      return {
        rule: t('Mark the 09:30 NY open immediately, treat the Opening Range High/Low as developing until 10:00, and compare sweeps vs. sustained acceptance.'),
        svg: svgF(
          t('09:30 to 10:00 New York Opening Range developing box and post-10:00 breakout vs return'),
          t('ICT 09:30–10:00 Opening Range'),
          <>
            {bx(45, 88, 205, 114, '#405a98', 0.1, '#405a98', undefined, 1.5, undefined, 4)}
            {tx(148, 76, t('09:30–10:00 Developing OR'), font, '#405a98', 10, 'middle', '700')}
            {ln(45, 88, 550, 88, '#23796d', 1.3, '4 3')}
            {tx(548, 80, t('10:00 OR High'), font, '#23796d', 9.5, 'end')}
            {ln(45, 202, 550, 202, '#23796d', 1.3, '4 3')}
            {tx(548, 218, t('10:00 OR Low'), font, '#23796d', 9.5, 'end')}
            {cd([[80, 112, 178, 124, 42, 1], [135, 88, 162, 102, 46, 1], [190, 120, 202, 134, 52, 0]], 15)}
            {ln(250, 42, 250, 246, '#223b35', 1.4, '3 3')}
            {tx(250, 262, t('10:00 Range Complete'), font, '#223b35', 9.5, 'middle', '600')}
            <g className={st(step >= 1)}>
              {cd([[315, 56, 136, 94, 32, 0]], 15)}
              {dt(315, 56, '#b44746')}
              {tx(315, 44, t('Sweep & Return'), font, '#b44746', 9.5, 'middle')}
              {cd([[375, 104, 176, 116, 48, 0]], 15)}
            </g>
            <g className={st(step >= 2, 'opacity-20')}>
              {cd([[465, 44, 106, 52, 42, 1]], 15)}
              {tx(465, 34, t('OR Acceptance'), font, '#25734f', 9.5, 'middle', '600')}
            </g>
          </>,
        ),
      };

    case 'ict_crt_candle_range_theory':
      return {
        rule: t('CRT freezes a reference candle High/Low before any breach, tracks a sweep and reclaim close back inside, and defines close-based failure.'),
        svg: svgF(
          t('Candle Range Theory reference candle high-low, sweep below low, reclaim close, and opposite boundary target'),
          t('Candle Range Theory (CRT) 3-Candle Sequence'),
          <>
            {cd([[115, 72, 196, 96, 78, 1, 24]], 15)}
            {tx(115, 258, t('1. Reference Candle'), font, '#405a98', 10, 'middle', '700')}
            {ln(115, 72, 545, 72, '#405a98', 1.4, '4 3')}
            {tx(542, 64, t('CRT High (Objective)'), font, '#405a98', 9.5, 'end', '600')}
            {ln(115, 196, 545, 196, '#405a98', 1.4, '4 3')}
            {tx(542, 212, t('CRT Low'), font, '#405a98', 9.5, 'end', '600')}
            <g className={st(step >= 1)}>
              {cd([[245, 156, 234, 164, 30, 1, 22]], 15)}
              {dt(245, 234, '#23796d')}
              {tx(245, 258, t('2. Sweep & Reclaim'), font, '#23796d', 10, 'middle', '700')}
              {ln(220, 234, 545, 234, '#b44746', 1.2, '4 3')}
              {tx(542, 248, t('Close < Sweep Low invalidates'), font, '#b44746', 9, 'end')}
            </g>
            <g className={st(step >= 2, 'opacity-20')}>
              {cd([[375, 70, 176, 82, 84, 1, 22]], 15)}
              {pt('M 396 122 L 456 76', '#25734f')}
              {tx(375, 258, t('3. Range Expansion'), font, '#25734f', 10, 'middle', '700')}
            </g>
          </>,
        ),
      };

    case 'from_vision_to_execution':
      return {
        rule: t('Keep higher-timeframe ERL/IRL narrative separate from the lower-timeframe entry trigger; skip the setup if the LTF trigger never appears.'),
        svg: svgF(
          t('Top-down cascade from HTF ERL-IRL dealing range to LTF sweep, displacement, and entry trigger'),
          t('Top-Down Vision to Execution Cascade'),
          <>
            {bx(16, 16, 268, 248, '#405a98', 0.04, '#223b35', 0.14, 1, undefined, 8)}
            {tx(150, 36, t('1. HTF Context (ERL <-> IRL)'), font, '#405a98', 10.5, 'middle', '700')}
            {ln(34, 62, 266, 62, '#23796d', 1.3, '4 3')}
            {tx(40, 54, t('HTF ERL Target'), font, '#23796d', 9)}
            {pt('M 50 220 L 130 92 L 185 162 L 245 64', '#405a98', 2.2)}
            {bx(135, 144, 95, 34, '#405a98', 0.16, '#405a98', undefined, 1, '3 2')}
            {tx(182, 165, t('HTF IRL (FVG)'), font, '#405a98', 9, 'middle')}
            {tx(150, 248, t('Narrative is not an entry'), font, '#52645b', 9, 'middle')}
            {bx(304, 16, 280, 248, '#25734f', 0.04, '#25734f', 0.18, 1, undefined, 8)}
            {tx(444, 36, t('2. LTF Entry Trigger'), font, '#25734f', 10.5, 'middle', '700')}
            <g className={st(step >= 1)}>
              {ln(325, 192, 455, 192, '#23796d', 1.2, '3 3')}
              {cd([[355, 146, 224, 158, 38, 1]], 15)}
              {dt(355, 224, '#23796d')}
              {tx(355, 242, t('LTF Sweep'), font, '#23796d', 9, 'middle')}
            </g>
            <g className={st(step >= 2)}>
              {cd([[415, 96, 184, 104, 70, 1, 18], [475, 66, 120, 74, 36, 1]], 15)}
              {bx(355, 120, 175, 26, '#405a98', 0.16, '#405a98', undefined, 1, '3 2', 2)}
              {tx(442, 137, t('LTF MSS + FVG'), font, '#405a98', 9, 'middle', '600')}
            </g>
            <g className={st(step >= 3, 'opacity-20')}>
              {cd([[530, 98, 144, 108, 26, 0]], 15)}
              {pt('M 544 120 L 570 68', '#25734f')}
            </g>
          </>,
        ),
      };

    case 'gold_legacy_smc':
      return {
        rule: t('Gold Legacy maps XAUUSD daily bias, session window, sweep, and PD-array retest; keep feed spreads and synthetic prices separate from live results.'),
        svg: svgF(
          t('XAUUSD session sweep, displacement, PD-array retest, and close-based invalidation'),
          t('Gold Legacy (XAUUSD) Session & PD-Array Study'),
          <>
            {bx(45, 34, 120, 210, '#94631f', 0.06, '#94631f', 0.25, 1, '3 3', 6)}
            {tx(105, 52, t('Session Context'), font, '#94631f', 9.5, 'middle', '700')}
            {cd([[80, 136, 198, 146, 38, 0], [130, 146, 202, 156, 34, 1]], 15)}
            {ln(65, 202, 310, 202, '#23796d', 1.3, '4 3')}
            {tx(68, 218, t('XAUUSD Session Low'), font, '#23796d', 9)}
            <g className={st(step >= 1)}>
              {cd([[205, 154, 236, 164, 38, 1]], 15)}
              {dt(205, 236, '#23796d')}
              {tx(205, 254, t('Liquidity Sweep'), font, '#23796d', 9.5, 'middle', '600')}
            </g>
            <g className={st(step >= 2)}>
              {cd([[270, 92, 184, 102, 72, 1, 18], [335, 66, 120, 76, 34, 1]], 15)}
              {bx(205, 120, 245, 34, '#405a98', 0.16, '#405a98', undefined, 1.3)}
              {tx(328, 141, t('PD Array Retest'), font, '#405a98', 9.5, 'middle', '600')}
            </g>
            <g className={st(step >= 3, 'opacity-20')}>
              {cd([[410, 100, 152, 112, 30, 0]], 15)}
              {pt('M 430 132 L 505 58', '#25734f', 2.5)}
              {ln(250, 236, 555, 236, '#b44746', 1.2, '4 3')}
              {tx(552, 252, t('Close < Sweep invalidates'), font, '#b44746', 9.5, 'end')}
            </g>
          </>,
        ),
      };

    case 'ict_2022_model':
      return {
        rule: t('The ICT 2022 sequence links a NY time window, liquidity sweep, displacement MSS, and FVG/OTE return; breaking the origin ends the study.'),
        svg: svgF(
          t('ICT 2022 model sequence: NY window, SSL sweep, displacement MSS, FVG return, and BSL target'),
          t('ICT 2022 Model 5-Step Sequence'),
          <>
            {bx(36, 20, 528, 24, '#23796d', 0.08, undefined, undefined, 1, undefined, 4)}
            {tx(300, 36, t('NY Session Window (Context -> Entry)'), font, '#23796d', 9.5, 'middle', '700')}
            {ln(48, 208, 310, 208, '#23796d', 1.3, '4 3')}
            {tx(54, 224, t('Prior SSL'), font, '#23796d', 9)}
            {cd([[80, 126, 196, 136, 48, 0], [135, 146, 238, 158, 44, 1]], 15)}
            {dt(135, 238, '#23796d')}
            {tx(135, 256, t('1. Sweep'), font, '#23796d', 9.5, 'middle', '600')}
            <g className={st(step >= 1)}>
              {cd([[205, 96, 186, 106, 70, 1, 18]], 15)}
              {ln(70, 126, 295, 126, '#223b35', 1.3, '3 3')}
              {tx(205, 84, t('2. Displacement MSS'), font, '#223b35', 9.5, 'middle', '600')}
              {cd([[270, 66, 120, 74, 36, 1]], 15)}
            </g>
            <g className={st(step >= 2)}>
              {bx(135, 120, 275, 38, '#405a98', 0.16, '#405a98', undefined, 1.3)}
              {tx(272, 143, t('3. FVG / OTE Return'), font, '#405a98', 9.5, 'middle', '600')}
              {cd([[345, 104, 156, 116, 30, 0]], 15)}
              {dt(345, 144, '#25734f')}
            </g>
            <g className={st(step >= 3, 'opacity-20')}>
              {cd([[425, 78, 150, 88, 52, 1]], 15)}
              {pt('M 442 90 L 520 58', '#25734f')}
              {ln(360, 58, 555, 58, '#25734f', 1.3, '4 3')}
              {tx(552, 74, t('4. Opposing BSL'), font, '#25734f', 9.5, 'end', '600')}
              {ln(250, 238, 555, 238, '#b44746', 1.2, '4 3')}
              {tx(552, 254, t('Origin break invalidates'), font, '#b44746', 9, 'end')}
            </g>
          </>,
        ),
      };

    case 'ict_venom_model':
      return {
        rule: t('Freeze the 08:00–09:30 NY range before 09:30, then confirm Fang 1 sweep and Fang 2 opposing displacement into BPR or deferred entry.'),
        svg: svgF(
          t('ICT Venom Model showing frozen 08:00-09:30 range, Fang 1 sweep, Fang 2 displacement, and BPR'),
          t('ICT Venom Model: 08:00–09:30 Range & Two Fangs'),
          <>
            {bx(35, 106, 155, 84, '#223b35', 0.06, '#223b35', 0.22, 1, undefined, 4)}
            {tx(112, 96, t('08:00–09:30 NY Range'), font, '#223b35', 9.5, 'middle', '700')}
            {ln(35, 106, 550, 106, '#23796d', 1.2, '4 3')}
            {ln(35, 190, 550, 190, '#23796d', 1.2, '4 3')}
            {cd([[70, 116, 180, 126, 44, 1], [115, 110, 176, 122, 42, 0], [160, 118, 184, 130, 40, 1]], 15)}
            <g className={st(step >= 1)}>
              {cd([[235, 56, 136, 66, 56, 1, 18]], 15)}
              {tx(235, 44, t('Fang 1 (Post-09:30)'), font, '#23796d', 9.5, 'middle', '700')}
              {ln(210, 56, 550, 56, '#b44746', 1.2, '4 3')}
              {tx(548, 48, t('Close > Fang 1 High invalidates'), font, '#b44746', 9, 'end')}
            </g>
            <g className={st(step >= 2)}>
              {cd([[310, 72, 172, 82, 80, 0, 18]], 15)}
              {tx(310, 190, t('Fang 2 Displacement'), font, '#b44746', 9.5, 'middle', '700')}
              {bx(235, 96, 235, 34, '#405a98', 0.18, '#405a98', undefined, 1.3)}
              {tx(352, 117, t('BPR / Deferred Entry'), font, '#405a98', 9.5, 'middle', '600')}
            </g>
            <g className={st(step >= 3, 'opacity-20')}>
              {cd([[410, 104, 168, 118, 38, 1], [485, 136, 238, 144, 80, 0, 18]], 15)}
              {pt('M 505 206 L 548 252', '#b44746')}
            </g>
          </>,
        ),
      };

    case 'institutional_pricing_theory':
      return {
        rule: t('Round and fractional levels (00, 20, 50, 80) act as price-scale grid references; instrument increments and spreads vary and do not prove orders.'),
        svg: svgF(
          t('Quadrants and octants institutional pricing grid highlighting 00, 20, 50, and 80 levels'),
          t('Pricing Levels Grid (00, 20, 50, 80)'),
          <>
            {ln(60, 42, 480, 42, '#223b35', 1.6)}
            {tx(490, 46, t('00 (100% High)'), font, '#223b35', 10, undefined, '700')}
            {ln(60, 86, 480, 86, '#405a98', 1.3, '4 3')}
            {tx(490, 90, t('80 Level'), font, '#405a98', 9.5, undefined, '600')}
            {ln(60, 152, 480, 152, '#705692', 1.5, '5 3')}
            {tx(490, 156, t('50 Equilibrium'), font, '#705692', 10, undefined, '700')}
            {ln(60, 214, 480, 214, '#405a98', 1.3, '4 3')}
            {tx(490, 218, t('20 Level'), font, '#405a98', 9.5, undefined, '600')}
            {ln(60, 252, 480, 252, '#223b35', 1.6)}
            {tx(490, 256, t('00 (0% Base)'), font, '#223b35', 10, undefined, '700')}
            {cd([[115, 182, 252, 194, 44, 1], [185, 146, 214, 154, 48, 1]], 15)}
            <g className={st(step >= 1)}>
              {cd([[255, 152, 218, 164, 42, 0]], 15)}
              {dt(255, 214, '#25734f')}
              {cd([[325, 86, 170, 94, 64, 1]], 15)}
            </g>
            <g className={st(step >= 2, 'opacity-20')}>
              {cd([[395, 42, 114, 52, 50, 1]], 15)}
              {tx(270, 24, t('Reference scale only — requires entry rules'), font, '#52645b', 9.5, 'middle')}
            </g>
          </>,
        ),
      };

    case 'market_alchemy_ath':
      return {
        rule: t('Freeze the all-time high range anchors and extension formula beforehand; projected Fibonacci levels are proposed references, not guaranteed targets.'),
        svg: svgF(
          t('All-Time High reference range projected via 1.25 and 1.5 Fibonacci extensions into price discovery'),
          t('Market Alchemy: ATH Reference & Extensions'),
          <>
            {bx(45, 138, 195, 98, '#405a98', 0.08, '#405a98', undefined, 1, '3 3', 4)}
            {ln(45, 138, 545, 138, '#223b35', 1.4)}
            {tx(52, 130, t('1.0 Prior ATH Anchor'), font, '#223b35', 9.5, undefined, '700')}
            {ln(45, 236, 365, 236, '#52645b', 1.3, '4 3')}
            {tx(52, 252, t('0.0 Range Base'), font, '#52645b')}
            {cd([[85, 156, 236, 166, 56, 1], [145, 138, 208, 148, 48, 1], [205, 154, 216, 164, 38, 0]], 15)}
            <g className={st(step >= 1)}>
              {cd([[285, 104, 186, 112, 64, 1, 18]], 15)}
              {bx(330, 34, 225, 104, '#23796d', 0.06, '#23796d', 0.28, 1, '4 3', 6)}
              {tx(442, 128, t('Price Discovery (Untraded)'), font, '#23796d', 9, 'middle')}
            </g>
            <g className={st(step >= 2, 'opacity-20')}>
              {ln(330, 88, 555, 88, '#23796d', 1.4, '4 3')}
              {tx(550, 82, t('1.25x Extension'), font, '#23796d', 9.5, 'end', '600')}
              {ln(330, 52, 555, 52, '#705692', 1.4, '4 3')}
              {tx(550, 46, t('1.50x Extension'), font, '#705692', 9.5, 'end', '600')}
            </g>
          </>,
        ),
      };

    case 'ict_sick_sister_strategy':
      return {
        rule: t('Sick Sister compares YM, ES, and NQ highs in tight consolidation; relative lag does not guarantee catch-up and still requires its own entry trigger.'),
        svg: svgF(
          t('Three-index comparison of YM, ES, and lagging NQ inside consolidation'),
          t('Sick Sister 3-Index Consolidation Comparison'),
          <>
            {bx(14, 18, 180, 244, '#25734f', 0.04, '#223b35', 0.14, 1, undefined, 8)}
            {tx(104, 38, t('YM (Dow) — Cleared'), font, '#25734f', 10.5, 'middle', '700')}
            {ln(28, 98, 180, 98, '#23796d', 1.2, '3 3')}
            {cd([[58, 98, 176, 110, 50, 1], [104, 118, 188, 128, 42, 0], [150, 66, 150, 78, 56, 1]], 15)}
            {bx(210, 18, 180, 244, '#25734f', 0.04, '#223b35', 0.14, 1, undefined, 8)}
            {tx(300, 38, t('ES (S&P) — Cleared'), font, '#25734f', 10.5, 'middle', '700')}
            {ln(224, 98, 376, 98, '#23796d', 1.2, '3 3')}
            {cd([[254, 98, 176, 110, 48, 1], [300, 122, 192, 132, 42, 0], [346, 76, 156, 86, 52, 1]], 15)}
            {bx(406, 18, 180, 244, '#94631f', 0.06, '#94631f', 0.28, 1, undefined, 8)}
            {tx(496, 38, t('NQ — Laggard'), font, '#94631f', 10.5, 'middle', '700')}
            {ln(420, 98, 572, 98, '#23796d', 1.2, '3 3')}
            {cd([[450, 98, 180, 112, 48, 1], [496, 136, 210, 148, 44, 0]], 15)}
            <g className={st(step >= 1)}>
              {cd([[542, 114, 186, 124, 42, 1]], 15)}
              {pt('M 542 110 L 542 82', '#94631f', 2, '3 2')}
              {tx(496, 246, t('Conditional catch-up study'), font, '#94631f', 9.5, 'middle')}
            </g>
          </>,
        ),
      };

    case 'smt_divergence':
      return {
        rule: t('SMT compares corresponding swings at matched timestamps; if the lagging market later breaks its own swing, the divergence has changed.'),
        svg: svgF(
          t('Dual-panel SMT divergence between NQ sweeping higher high and ES making a lower high at matched time'),
          t('SMT Divergence: NQ vs ES Matched-Time Comparison'),
          <>
            {bx(14, 16, 276, 248, '#23796d', 0.04, '#223b35', 0.14, 1, undefined, 8)}
            {tx(152, 36, t('Market A (NQ) — Sweeps High'), font, '#23796d', 10.5, 'middle', '700')}
            {ln(34, 104, 270, 104, '#23796d', 1.2, '3 3')}
            {cd([[70, 104, 176, 114, 44, 1], [125, 132, 198, 142, 40, 0]], 15)}
            <g className={st(step >= 1)}>
              {cd([[180, 62, 150, 74, 64, 1]], 15)}
              {dt(180, 62, '#23796d')}
              {tx(180, 50, t('Higher High'), font, '#23796d', 9.5, 'middle', '700')}
              {cd([[235, 112, 194, 124, 56, 0]], 15)}
            </g>
            {bx(310, 16, 276, 248, '#b44746', 0.04, '#223b35', 0.14, 1, undefined, 8)}
            {tx(448, 36, t('Market B (ES) — Fails to Sweep'), font, '#b44746', 10.5, 'middle', '700')}
            {ln(330, 104, 566, 104, '#23796d', 1.2, '3 3')}
            {cd([[366, 104, 176, 114, 44, 1], [421, 136, 202, 146, 40, 0]], 15)}
            <g className={st(step >= 1)}>
              {cd([[476, 120, 178, 128, 38, 1]], 15)}
              {dt(476, 120, '#b44746')}
              {tx(476, 88, t('Lower High (SMT)'), font, '#b44746', 9.5, 'middle', '700')}
              {cd([[531, 134, 216, 144, 58, 0]], 15)}
            </g>
            <g className={st(step >= 2, 'opacity-20')}>
              {tx(300, 254, t('Matched timestamps — later break of B high ends SMT'), font, '#52645b', 9.5, 'middle')}
            </g>
          </>,
        ),
      };

    default:
      return null;
  }
}
