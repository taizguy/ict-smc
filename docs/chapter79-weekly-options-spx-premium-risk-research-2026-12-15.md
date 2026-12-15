# Chapter 79 Research: Weekly Options: SPX Premium and Risk

- **Date:** 2026-12-15
- **Chapter ID / Slug:** `63` / `ict-weekly-options-payoffs-and-risk`
- **Primary Keyword:** `SPX weekly options payoffs and risk`
- **Secondary / Long-Tail Keywords:** `SPX cash settlement vs futures`, `uncovered short call risk`, `call credit spread defined risk`, `break-even weekly options`, `theta gamma risk 0DTE`

## Search & Educational Synthesis (Google + YouTube)
1. **Options vs. Futures Mechanics:** An options contract is non-linear (driven by underlying price, time decay/Theta, implied volatility/Vega, and accelerating Gamma near expiry), whereas futures move linearly per point.
2. **SPX Cash Settlement:** SPX weekly options are European-style and cash-settled (no physical share assignment), with a $100 multiplier per index point.
3. **Uncovered Short Call vs. Defined-Width Credit Spread:**
   - An uncovered (naked) short call carries theoretically unbounded upside loss if SPX gaps or rallies sharply.
   - A defined-width call credit spread caps max loss at `(Strike Width - Net Credit) × $100`.
4. **Break-Even & "Slightly Right" Trap:** Even when directional bias is slightly right, paying excessive premium or holding through rapid Theta/IV crush can still produce a loss if price fails to clear the break-even by expiration.
5. **When NOT to Trade:**
   - Never sell uncovered weekly SPX premium into FOMC/CPI or hold short gamma into the final 4:00 PM ET settlement print without defined-risk caps.

## Planned 2D Visuals (`data-wop-figure`, 8 figures + 2D Interactive Scene)
- **Visual Identity:** Swiss-Minimalist Expectancy & Payoff Card + Low-Noise Warm-Cream Grid (`@SureshFX3` / `@petar_trades`)
- **Interactive Scene:** 2D state-driven SVG stage toggling `Defined Call Credit Spread`, `Uncovered Short Call Tail Risk`, and `Break-Even & Theta Decay`.
- **Calculator:** SPX Weekly Credit Spread & Break-Even Calculator (computes max credit, max loss, break-even index level, and risk-to-reward ratio).
