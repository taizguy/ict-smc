export type MacroRegimeMode = 'normal-carry' | 'flight-to-safety';

export interface IntermarketInput {
  us10y: number;
  us30y: number;
  de10y: number;
  us10yDeltaBps: number;
  dxyRising: boolean;
  regime: MacroRegimeMode;
}

export interface IntermarketAnalysis {
  spreadBps: number;
  curveBps: number;
  bondPriceDirectionKey: string;
  yieldMoveKey: string;
  macroAlignmentKey: string;
  fxContextKey: string;
  cautionKey: string;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export function analyzeIntermarketContext(input: IntermarketInput): IntermarketAnalysis {
  const { us10y, us30y, de10y, us10yDeltaBps, dxyRising, regime } = input;
  const spreadBps = Math.round((us10y - de10y) * 100);
  const curveBps = Math.round((us30y - us10y) * 100);

  const bondPriceDirectionKey =
    us10yDeltaBps > 0
      ? 'Falling Bond Prices (Yields Up)'
      : us10yDeltaBps < 0
        ? 'Rising Bond Prices (Yields Down)'
        : 'Flat Bond Prices (Unchanged Yields)';

  const yieldMoveKey =
    us10yDeltaBps > 0
      ? `US10Y +${round1(us10yDeltaBps)} bps`
      : us10yDeltaBps < 0
        ? `US10Y ${round1(us10yDeltaBps)} bps`
        : 'US10Y 0.0 bps';

  if (regime === 'flight-to-safety') {
    return {
      spreadBps,
      curveBps,
      bondPriceDirectionKey,
      yieldMoveKey,
      macroAlignmentKey: 'Risk-Off Safe-Haven Regime (Bond Bids + USD Bids Can Co-Occur)',
      fxContextKey:
        'Check DXY price structure directly before assuming lower US yields automatically weaken the dollar.',
      cautionKey:
        'Flight-to-safety flows break standard carry correlations; wait for local PD array confirmation and clean structural invalidation.',
    };
  }

  if (us10yDeltaBps > 0 && dxyRising && spreadBps > 0) {
    return {
      spreadBps,
      curveBps,
      bondPriceDirectionKey,
      yieldMoveKey,
      macroAlignmentKey: 'Positive US Spread + Rising Yields Confirming Rising DXY',
      fxContextKey:
        'Macro tailwind favors USD strength; focus EUR/USD studies on Premium PD arrays (Bearish Breaker/FVG) after structure confirms.',
      cautionKey:
        'Contextual alignment is not a market order—require an authorized session sweep and defined invalidation before acting.',
    };
  }

  if (us10yDeltaBps < 0 && !dxyRising) {
    return {
      spreadBps,
      curveBps,
      bondPriceDirectionKey,
      yieldMoveKey,
      macroAlignmentKey: 'Softening US Yields Confirming Softer DXY Structure',
      fxContextKey:
        'Dollar headwind context aligns with studying Discount PD arrays (Bullish OB/FVG) on counter-dollar FX pairs.',
      cautionKey:
        'Verify release dates and auction events; an unexpected CPI or Fed surprise can reverse both yields and FX rapidly.',
    };
  }

  return {
    spreadBps,
    curveBps,
    bondPriceDirectionKey,
    yieldMoveKey,
    macroAlignmentKey: 'Yield vs. DXY Divergence (SMT / Mixed Intermarket Signals)',
    fxContextKey:
      'Yield movement and DXY direction disagree—treat divergence as a warning to inspect structural sweeps rather than forcing bias.',
    cautionKey:
      'When yields and DXY decouple, reduce size or stay flat until one clears liquidity and confirms direction.',
  };
}
