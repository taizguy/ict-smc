import type { NdxTimeframe } from '../marketData/ndx100Store';
import type { StoryboardModelId } from './entryModelStoryboards';

export type BacktestPlaybookId =
  | 'ict-2022-model'
  | 'silver-bullet'
  | 'breaker-unicorn'
  | 'judas-venom-mmxm'
  | 'precision-osok-expansion'
  | 'risk-prop-journaling';

export interface BacktestChapterRef {
  slug: string;
  title: string;
  role: string;
}

export interface BacktestPlaybookGuide {
  id: BacktestPlaybookId;
  shortLabel: string;
  title: string;
  subtitle: string;
  defaultTf: NdxTimeframe;
  startMinEt: number;
  storyboardId: StoryboardModelId;
  missionBarText: string;
  mechanism: string;
  entryProtocol: string[];
  riskAndManagement: string[];
  invalidation: string[];
  chapters: BacktestChapterRef[];
}

export const BACKTEST_PLAYBOOKS: readonly BacktestPlaybookGuide[] = [
  {
    id: 'ict-2022-model',
    shortLabel: '2022 Model',
    title: 'ICT 2022 Model (Sweep → MSS → FVG)',
    subtitle: 'Liquidity purge followed by energetic Market Structure Shift and 3-candle FVG retracement',
    defaultTf: '5m',
    startMinEt: 8 * 60 + 25,
    storyboardId: 'ict-2022',
    missionBarText:
      '2022 MODEL (08:30–11:00 ET) · Press Play ▶ or +1 → Wait for Liquidity Sweep + MSS + FVG → Right-click chart or draw [Alt+L]/[Alt+S] to execute.',
    mechanism:
      'The ICT 2022 Model pairs higher-timeframe liquidity targeting with lower-timeframe structural confirmation. Rather than predicting a reversal before a sweep occurs, the model waits for an external Buyside or Sellside liquidity pool (session high/low or PDH/PDL) to be pierced inside an active Killzone, followed by an energetic displacement leg that closes through a prior opposing swing (MSS) and leaves an unmitigated Fair Value Gap.',
    entryProtocol: [
      'Confirm session timing inside London (02:00–05:00 ET) or NY AM Indices (08:30–11:00 ET).',
      'Observe a clean liquidity sweep (wick or shallow run) above a prior swing high (for shorts) or below a prior swing low (for longs).',
      'Wait for an energetic displacement leg to close a candle body through the opposing short-term swing (Market Structure Shift).',
      'Identify the 3-candle Fair Value Gap created by the displacement leg in Discount (longs) or Premium (shorts).',
      'Place a limit order at the FVG boundary or 50% Consequent Encroachment with invalidation beyond the sweep extreme.',
      'Target the opposing external liquidity pool or minimum 2.0R structural objective.',
    ],
    riskAndManagement: [
      'Place the stop loss strictly beyond the sweep swing extreme (or behind the FVG/OB origin) so routine wicks do not stop out the trade.',
      'Size whole contracts (MNQ $2/pt · $1.20 RT or NQ $20/pt · $4.00 RT) so cash risk + round-turn commission never exceeds your per-trade cap.',
      'Consider taking a partial or moving the stop to break-even only after price clears the MSS swing or reaches +1.0R.',
      'Never widen a stop loss or average down once the replay candle closes beyond invalidation.',
    ],
    invalidation: [
      'If price reaches the target liquidity pool before returning to your FVG, cancel the unfilled limit order—do not chase.',
      'A slow, overlapping grind through the opposing swing without an FVG does not qualify as displacement.',
      'Stand aside during scheduled red-folder CPI, NFP, or FOMC releases when spreads and slippage expand.',
    ],
    chapters: [
      { slug: 'ict-charter-model-13-2022-youtube-model', title: 'ICT 2022 Model: A Time-Based Entry Framework', role: 'Core 2022 sequence' },
      { slug: 'entry-model-anatomy', title: 'What Is an Entry Model? Anatomy of a Setup', role: 'Context, trigger & invalidation' },
      { slug: 'market-structure-shift-mss-verified-directional-shift', title: 'Market Structure Shift: Context and Rules', role: 'Displacement MSS verification' },
      { slug: 'fair-value-gaps-fvg-and-consequent-encroachment', title: 'Fair Value Gaps (FVG): Formation, CE and Examples', role: 'FVG & 50% CE entry mechanics' },
      { slug: 'liquidity-sweep-vs-stop-hunt', title: 'Liquidity Sweep or Stop Hunt? What You Can Observe', role: 'Sweep vs. breakout distinction' },
    ],
  },
  {
    id: 'silver-bullet',
    shortLabel: 'Silver Bullet',
    title: 'Silver Bullet Execution (10:00–11:00 & 14:00–15:00 ET)',
    subtitle: 'Time-windowed 1-hour algorithmic FVG entries aligned with the nearest liquidity draw',
    defaultTf: '1m',
    startMinEt: 9 * 60 + 55,
    storyboardId: 'silver-bullet',
    missionBarText:
      'SILVER BULLET (10:00–11:00 ET) · Press Play ▶ or +1 → Wait for 9 AM H/L sweep + FVG → Right-click chart or draw [Alt+L]/[Alt+S] to execute.',
    mechanism:
      'The Silver Bullet is a strict time-windowed execution framework operating during three 60-minute New York windows: London (03:00–04:00 ET), NY AM (10:00–11:00 ET), and NY PM (14:00–15:00 ET). Because the 09:30 ET cash open frequently sweeps pre-market or Opening Range liquidity first, the 10:00–11:00 ET window captures the cleaner secondary displacement leg and FVG delivery toward the morning draw on liquidity.',
    entryProtocol: [
      'Wait for the 10:00 ET (AM) or 14:00 ET (PM) clock boundary before looking for an entry.',
      'Verify that a nearby liquidity pool (09:30–10:00 OR high/low, pre-market extreme, or session swing) was recently swept.',
      'Mark the first clean 3-candle Fair Value Gap printed inside the 60-minute Silver Bullet window in the direction of the draw.',
      'Enter on a retracement into the FVG boundary or 50% CE with the stop beyond the displacement origin.',
      'Target the opposing internal/external liquidity pool or 2.0R objective, closing or managing risk before the window ends.',
    ],
    riskAndManagement: [
      'Cap risk per Silver Bullet attempt and limit frequency to 1–2 high-quality setups per window.',
      'Subtract round-turn fees ($1.20/contract MNQ, $4.00/contract NQ) from realized P&L when evaluating tight 1m/5m stops.',
      'If an entry fills late in the hour without momentum, manage risk tightly rather than holding into NY Lunch (12:00–13:30 ET).',
    ],
    invalidation: [
      'Do not force a trade if no clean FVG forms inside the 60-minute window.',
      'Skip the 10:00–11:00 ET window if morning range expansion has already exhausted the daily average range.',
      'A candle body close completely through the entry FVG invalidates the setup.',
    ],
    chapters: [
      { slug: 'silver-bullet-model', title: 'ICT Silver Bullet: Time-Windowed FVG Entries', role: '60-minute window rules' },
      { slug: 'the-1st-presented-fvg-the-0931-rule', title: 'ICT First Presented FVG and First-Hour Range', role: 'Post-open FVG context' },
      { slug: 'ict-charter-model-1-intraday-scalping', title: 'Intraday Scalping: Session Frameworks', role: 'Intraday targeting & limits' },
      { slug: 'nq-es-session-playbook', title: 'Index Futures: NQ and ES Session Playbook', role: 'Index futures execution nuances' },
    ],
  },
  {
    id: 'breaker-unicorn',
    shortLabel: 'Breaker & Unicorn',
    title: 'Breaker Block & Unicorn Model',
    subtitle: 'Failed Order Blocks that invert role, reinforced by overlapping Fair Value Gaps',
    defaultTf: '5m',
    startMinEt: 8 * 60 + 25,
    storyboardId: 'unicorn',
    missionBarText:
      'BREAKER & UNICORN (08:30–11:00 ET) · Press Play ▶ or +1 → Wait for failed OB + overlapping FVG → Right-click chart or draw [Alt+L]/[Alt+S] to execute.',
    mechanism:
      'When an Order Block fails to hold price and is decisively closed through by an opposing displacement leg, it flips polarity into a Breaker Block—turning trapped buyers into overhead supply or trapped sellers into underlying support. When a Fair Value Gap overlaps directly with that failed Order Block (the Unicorn Model), the confluence zone provides a high-clarity reference for retest execution.',
    entryProtocol: [
      'Identify a swing high/low liquidity sweep followed by a sharp reversal that breaks through the prior opposing Order Block.',
      'Confirm that candle bodies close cleanly beyond the failed Order Block rather than merely wicking through it.',
      'Check for an overlapping Fair Value Gap (Unicorn) or Inverse FVG sitting across the Breaker Block range.',
      'Place the entry at the Breaker Block / overlapping FVG boundary when price retests the zone.',
      'Set the stop loss beyond the Breaker swing extreme and target opposing HTF liquidity.',
    ],
    riskAndManagement: [
      'Use the outer wick of the Breaker Block (or the swing high/low that created it) as structural invalidation.',
      'Scale whole contracts strictly by stop distance in points so wider Breaker ranges never inflate dollar risk.',
      'Monitor the first retest; repeated taps into the same Breaker weaken its structural edge.',
    ],
    invalidation: [
      'A wick-only pierce of an Order Block that closes back inside is not a confirmed Breaker.',
      'If price closes back through the entire Breaker Block body after your entry, exit immediately.',
      'Avoid trading Breakers located in the wrong half of the Dealing Range (buying in Premium or selling in Discount).',
    ],
    chapters: [
      { slug: 'unicorn-model', title: 'Unicorn Model: Breaker and FVG Overlap', role: 'Breaker + FVG confluence' },
      { slug: 'breaker-blocks-trading-failed-order-blocks', title: 'Breaker Blocks: Trading Failed Order Blocks', role: 'Failed-OB role reversal' },
      { slug: 'order-blocks-ob-and-mitigation', title: 'Order Blocks: Selection, Boundaries & Mitigation', role: 'Parent OB identification' },
      { slug: 'inverse-fair-value-gaps-ifvg-role-reversal-imbalances', title: 'Inverse Fair Value Gaps: Role Reversal', role: 'IFVG inversion confirmation' },
      { slug: 'mitigation-and-rejection-blocks', title: 'Mitigation Blocks and Rejection Blocks', role: 'Mitigation vs. Breaker contrast' },
    ],
  },
  {
    id: 'judas-venom-mmxm',
    shortLabel: 'Judas & MMXM',
    title: 'Judas Swing, Venom & Market Maker Models',
    subtitle: 'Two-sided liquidity purges, Opening Range sweeps, and full MMBM/MMSM curves',
    defaultTf: '5m',
    startMinEt: 8 * 60 + 25,
    storyboardId: 'judas-swing',
    missionBarText:
      'JUDAS & MMXM (08:30–11:00 ET) · Press Play ▶ or +1 → Wait for Asia/OR sweep + MSS reversal → Right-click chart or draw [Alt+L]/[Alt+S] to execute.',
    mechanism:
      'Market Maker Buy and Sell Models (MMBM / MMSM) describe complete price curves from initial consolidation through a stop-run manipulation leg (Judas Swing or Venom sweep) into Smart Money Reversal, followed by low-risk re-accumulation/re-distribution toward the original consolidation high/low. Double-purge and Turtle Soup setups capture failed breakouts where both sides of a short-term range are cleared before expansion.',
    entryProtocol: [
      'Mark the overnight consolidation (Asia 20:00–00:00 ET) or pre-market Opening Range before the London/NY open.',
      'Wait for the Judas Swing or Venom sweep to purge one side of the range into a higher-timeframe PD array.',
      'Confirm the Smart Money Reversal via a strong MSS body close and FVG displacement.',
      'Enter on the first re-accumulation/re-distribution FVG or Order Block along the curve.',
      'Target the original consolidation extreme (external liquidity) or -2.0× / -2.5× SD projection.',
    ],
    riskAndManagement: [
      'Keep initial size conservative on counter-trend reversal legs until the MSS is fully confirmed.',
      'Trail stops behind successive structural swing lows (in MMBM) or swing highs (in MMSM) as distribution unfolds.',
      'Protect evaluation Trailing Max Loss Limit (MLL) by locking +1R partials at the first opposing liquidity pool.',
    ],
    invalidation: [
      'Do not fade a range breakout if displacement continues cleanly without an opposing MSS.',
      'In Sick Sister / Seek & Destroy conditions where both highs and lows are repeatedly swept, reduce target expectations or stand aside.',
      'Never assume a Judas Swing solely from a clock time without a confirmed structural shift.',
    ],
    chapters: [
      { slug: 'judas-swing', title: 'Judas Swing: The Fake Move Before the Real One', role: 'Session manipulation leg' },
      { slug: 'the-ict-venom-model-five-stage-delivery', title: 'Venom Model: Opening Range, Sweep & Two Fangs', role: 'Five-stage OR delivery' },
      { slug: 'ict-charter-models-6-and-7-universal-models', title: 'Market Maker Models: MMBM and MMSM', role: 'Full curve anatomy' },
      { slug: 'ict-liquidity-turtle-soup-rejection-blocks', title: 'Turtle Soup: Failed Breakouts and Rejections', role: 'Sweep reversal mechanics' },
      { slug: 'sick-sister-strategy-and-double-purge-framework', title: 'Sick Sister: Market Selection and Two-Sided Sweeps', role: 'Double-purge filtering' },
    ],
  },
  {
    id: 'precision-osok-expansion',
    shortLabel: 'OSOK & Expansion',
    title: 'Precision Entries, OSOK & Range Expansion',
    subtitle: 'One Shot One Kill weekly swings, Balanced Price Ranges, and advanced PD arrays',
    defaultTf: '15m',
    startMinEt: 8 * 60,
    storyboardId: 'ote-continuation',
    missionBarText:
      'OSOK & EXPANSION (15m · 08:00 ET) · Press Play ▶ or +1 → Wait for HTF liquidity sweep + BPR/FVG → Right-click chart or draw [Alt+L]/[Alt+S] to execute.',
    mechanism:
      'Higher-objective frameworks such as One Shot One Kill (OSOK), Weekly Range Expansion, and Balanced Price Range (BPR) / Suspension Block setups focus on fewer, higher-conviction trades aligned with the weekly profile. Instead of scalping every 1m fluctuation, the trader waits for a weekly or multi-day liquidity pool to be swept and enters at overlapping imbalances (BPR, RDRB, Suspension Blocks) to ride a larger expansion leg.',
    entryProtocol: [
      'Establish the weekly Draw on Liquidity and identify whether Monday–Wednesday has formed a classic weekly pivot.',
      'Wait for price to purge an external weekly/daily high or low into a 1H/4H PD array.',
      'Refine the entry on 15m/5m using a Balanced Price Range (overlapping opposite FVGs) or Suspension Block.',
      'Use wider structural stops anchored behind the weekly/daily swing invalidation point.',
      'Hold for multi-session expansion targets rather than exiting prematurely at minor 1m swings.',
    ],
    riskAndManagement: [
      'Switch from NQ to MNQ when wider 30–60 point structural stops are required so dollar risk remains constant.',
      'Avoid over-leveraging swing positions across overnight settlements or major FOMC/CPI announcements.',
      'Journal every partial and trailing-stop decision separately from the original entry thesis.',
    ],
    invalidation: [
      'If the weekly expansion leg stalls mid-week and closes back inside the prior range, exit or flatten before Thursday/Friday.',
      'Do not force an OSOK swing trade during tight summer/holiday consolidations.',
      'Repeated mitigation of a BPR or Suspension Block signals absorption rather than clean expansion.',
    ],
    chapters: [
      { slug: 'ict-charter-models-8-and-9-precision-and-osok', title: 'Precision Entries and One Shot One Kill', role: 'OSOK weekly framework' },
      { slug: 'ict-charter-model-2-weekly-range-expansion', title: 'Weekly Range: Expansion and Reversal Studies', role: 'Weekly expansion profiles' },
      { slug: 'ict-charter-model-3-swing-trading-cot', title: 'Swing and Position Trading: Study Frameworks', role: 'Multi-day swing context' },
      { slug: 'core-content-month-9-consolidations-and-bread-and-butter', title: 'Bread-and-Butter Setups: Ranges & Consolidations', role: 'Consolidation breakouts' },
      { slug: 'ict-2026-enigma-reaper-reflection-fvg', title: 'Enigma, Reaper and Reflection FVG Studies', role: 'Advanced FVG variations' },
      { slug: 'ict-2026-obsidian-model', title: 'Obsidian Model: Context and Anchors', role: 'Context-anchored execution' },
      { slug: 'reaper-ifvg-and-suspension-block-advancements', title: 'Suspension Blocks and Reaper FVG', role: 'Suspension block mechanics' },
      { slug: 'rdrb-balanced-price-range-and-enigma-fvg', title: 'Balanced Price Range (BPR), RDRB & Enigma FVG', role: 'BPR & revisit rules' },
    ],
  },
  {
    id: 'risk-prop-journaling',
    shortLabel: 'Prop Risk & Log',
    title: 'Prop-Firm Risk, Trade Management & Journaling',
    subtitle: 'Evaluation drawdown survival (MLL), fee-aware sizing, psychology, and replay review',
    defaultTf: '5m',
    startMinEt: 8 * 60 + 25,
    storyboardId: 'ict-2022',
    missionBarText:
      'PROP RISK & LOG ($50k MLL) · Check risk cap ($250) → Press Play ▶ or +1 → Execute A+ setup with [Alt+L]/[Alt+S] & tag in Journal.',
    mechanism:
      'Passing and keeping a prop-firm evaluation depends more on drawdown math and behavioral discipline than on entry accuracy. A $50,000 evaluation with a $2,000 trailing Max Loss Limit (MLL) fails if a trader risks $500–$1,000 per trade and hits a routine 3-loss streak. Keeping risk per trade at 0.5%–1.0% ($250–$500 max, or $100–$250 conservatively), deducting round-turn fees, and logging every decision in a structured journal builds verifiable expectancy.',
    entryProtocol: [
      'Define your maximum daily loss and per-trade risk budget before stepping the first replay bar.',
      'Verify market conditions and economic calendar (no-trade rules around CPI/NFP/FOMC) before looking for a setup.',
      'Execute only setups that match your single written playbook; skip ambiguous or late entries.',
      'Use the chart bracket tool (Long/Short Position) to verify Risk:Reward >= 1.5R before clicking Execute.',
      'Review every closed trade in the Execution Log—recording rule adherence separately from P&L outcome.',
    ],
    riskAndManagement: [
      'Protect the $48,000 MLL floor on a $50,000 account by capping per-trade risk at <= $250 (12.5% of total drawdown buffer).',
      'Always use whole-contract MNQ sizing when NQ would exceed your dollar risk cap.',
      'Stop trading for the session after 2 consecutive full-R losses to prevent tilt and revenge trading.',
    ],
    invalidation: [
      'Moving a stop loss further away after entry invalidates the experiment and breaks prop-firm risk rules.',
      'A profitable trade taken outside your written playbook rules is a process failure, not a repeatable edge.',
      'Never trade when fatigued, tilted, or trying to recover a prior session loss.',
    ],
    chapters: [
      { slug: 'risk-management-basics', title: 'Risk Management: Risk per Trade, Size and Drawdown', role: 'Position sizing & drawdown math' },
      { slug: 'risk-reward-expectancy', title: 'Risk-to-Reward and Expectancy: The Math of a Setup', role: 'Expectancy & profit factor' },
      { slug: 'stop-placement-invalidation', title: 'Stop Placement and Trade Invalidation', role: 'Mechanical stop discipline' },
      { slug: 'trade-management', title: 'Trade Management: Partials, Break-Even, Trailing', role: 'Active trade management' },
      { slug: 'core-content-month-1-elements-of-trade-setup', title: 'Market Conditions: When Not to Trade', role: 'No-trade condition filter' },
      { slug: 'ict-news-volatility-no-trade-framework', title: 'News Trading: CPI, NFP, FOMC and Volatility', role: 'News risk & standing aside' },
      { slug: 'trading-psychology', title: 'Trading Psychology: Fear, Greed and FOMO', role: 'Emotional bias control' },
      { slug: 'patience-discipline-rules', title: 'Patience, Discipline and Written Rules', role: 'Rule-based patience' },
      { slug: 'building-a-trading-plan', title: 'Building a Trading Plan', role: 'Written playbook structure' },
      { slug: 'ict-replay-journaling-one-model-study', title: 'Trade Journaling: Replay and One-Model Review', role: 'One-model replay logging' },
      { slug: 'ict-2026-backtesting-journaling-trade-management', title: 'Backtesting: Samples, Hindsight and Management', role: 'Avoiding hindsight bias' },
      { slug: '2026-onboarding-from-vision-to-execution', title: 'Beginner Study Plan: A Trading Roadmap', role: 'Structured progression' },
    ],
  },
] as const;

const SLUG_MAP: Record<string, BacktestPlaybookId> = {
  'ict-2022-model': 'ict-2022-model',
  '2022-mentorship-model': 'ict-2022-model',
  'silver-bullet': 'silver-bullet',
  'silver-bullet-short': 'silver-bullet',
  'charter-model-1': 'silver-bullet',
  'breaker-unicorn': 'breaker-unicorn',
  'breaker-reversal': 'breaker-unicorn',
  'failed-ob-breaker': 'breaker-unicorn',
  'judas-venom-mmxm': 'judas-venom-mmxm',
  'london-judas-swing': 'judas-venom-mmxm',
  'precision-osok-expansion': 'precision-osok-expansion',
  'charter-model-8': 'precision-osok-expansion',
  'charter-model-9': 'precision-osok-expansion',
  'ote-expansion-long': 'precision-osok-expansion',
  'risk-prop-journaling': 'risk-prop-journaling',
  'news-driver-reversal': 'risk-prop-journaling',
};

export function resolvePlaybookId(slug?: string): BacktestPlaybookId {
  if (!slug) return 'ict-2022-model';
  return SLUG_MAP[slug.toLowerCase()] ?? 'ict-2022-model';
}

export function getPlaybookGuide(id: BacktestPlaybookId): BacktestPlaybookGuide {
  return BACKTEST_PLAYBOOKS.find((p) => p.id === id) ?? BACKTEST_PLAYBOOKS[0];
}
