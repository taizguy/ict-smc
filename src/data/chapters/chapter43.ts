import type { TextbookChapter } from '../../types';

export const chapter43: TextbookChapter = {
  id: 43,
  slug: 'core-content-month-7-short-term-trading-and-market-maker-templates',
  title: 'ICT Core Content Month 7: Short-Term Trading & Market Maker Manipulation Templates',
  part: 'Part XI - ICT Mentorship Core Content Master Curriculum',
  level: 3,
  quote: 'The Market Maker Buy and Sell Models are universal geometric templates. Once you recognize the Smart Money Reversal, every stage of the expansion curve unfolds with mathematical predictability.',
  summary: [
    'Blending IPDA Data Ranges with Weekly Range Profiles for short-term trading.',
    'The Market Maker Buy Model (MMBM) and Market Maker Sell Model (MMSM) architecture.',
    'Low Resistance Liquidity Runs (LRLR) versus High Resistance Liquidity Runs (HRLR).',
    'Midweek reversals: Capitalizing on Wednesday London and New York turning points.'
  ],
  keyTerms: [
    { term: 'Market Maker Buy Model (MMBM)', definition: 'A complete institutional delivery cycle: Original Consolidation -> Sell-Side Curve -> Smart Money Reversal -> Buy-Side Curve back to original consolidation.' },
    { term: 'Smart Money Reversal (SMR)', definition: 'The apex turning point of a Market Maker Model where an HTF PD Array is tagged, followed by an aggressive MSS.' },
    { term: 'Low Resistance Liquidity Run (LRLR)', definition: 'A clean, frictionless price expansion targeting unviolated equal highs/lows with no significant opposing PD arrays.' },
    { term: 'High Resistance Liquidity Run (HRLR)', definition: 'A difficult, choppy price delivery where price must fight through multiple established order blocks and swing points.' },
    { term: 'Midweek Reversal', definition: 'The tendency for the high or low of the week to form during Wednesday London or New York sessions.' }
  ],
  practiceQuestions: [
    'What are the key stages of the Buy-Side Curve in a Market Maker Buy Model?',
    'Why is an LRLR far more lucrative and safe to trade than an HRLR?',
    'Why does Wednesday frequently produce the ultimate turning point of the weekly candle?'
  ],
  sections: [
    {
      id: '43.1',
      title: '43.1 Blending IPDA Ranges with Short-Term Trading',
      content: `ICT Core Content Month 7 transitions into Short-Term Trading (holding for 1 to 3 days, targeting 40 to 80 pips). 

By blending the 20-day IPDA lookback with the weekly profile:
- You determine whether the current week is expected to expand an existing trend or execute an intraweek reversal.
- If the 20-day IPDA range shows that price has reached extreme Premium, the upcoming week is primed for a Market Maker Sell Model.`
    },
    {
      id: '43.2',
      title: '43.2 The Market Maker Buy & Sell Models (MMBM / MMSM)',
      content: `The crown jewel of Month 7 is the Market Maker Model:

Anatomy of a Market Maker Buy Model (MMBM):
1. Original Consolidation: Price establishes an initial range at a higher level.
2. Sell-Side Curve: Price distributes downward in multiple stages (Accumulation 1, Accumulation 2) as retail traders short the downtrend.
3. Smart Money Reversal (SMR): Price sweeps sell-side liquidity into an HTF Key Discount PD Array. Price rejects with violent displacement and creates an MSS.
4. Buy-Side Curve: Price reverses and expands upward. The stages of the buy-side curve mirror the sell-side curve:
   - Re-accumulation 1
   - Re-accumulation 2
   - Final Expansion targeting the Original Consolidation highs.`
    },
    {
      id: '43.3',
      title: '43.3 Low Resistance Liquidity Runs (LRLR) vs. High Resistance (HRLR)',
      content: `Not all liquidity runs are created equal:

Low Resistance Liquidity Run (LRLR):
- Occurs when the target liquidity consists of clean, unviolated equal highs or lows.
- Between the entry point and the target, there are NO significant opposing Order Blocks or Breakers to impede price.
- Price sprints through this space with effortless velocity. This is where the easiest and fastest profits are made.

High Resistance Liquidity Run (HRLR):
- Occurs when price attempts to move in a direction that has already formed complex structural highs and lows with heavy opposing order flow.
- Every advance is met with deep pullbacks and choppy candles.
- Rule: Only risk capital on Low Resistance Liquidity Runs.`
    },
    {
      id: '43.4',
      title: '43.4 Midweek Reversals: Exploiting Wednesday Turning Points',
      content: `While Tuesday frequently forms the high or low of the week in standard trending weeks, Wednesday is the king of Midweek Reversals:
- If Monday and Tuesday expand aggressively in one direction without taking out HTF liquidity, Wednesday London or New York Open will frequently sweep an HTF PD Array and trigger a complete intraweek reversal.
- The remainder of Wednesday, Thursday, and Friday morning will expand in the opposite direction back toward Monday's opening price.`
    }
  ]
};
