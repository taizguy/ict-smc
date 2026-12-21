import type { NdxTimeframe } from '../marketData/ndx100Store';
import type { StoryboardModelId } from './entryModelStoryboards';

export type BacktestPlaybookId =
  | 'htf-bias-daily-dol'
  | 'opening-range-judas'
  | 'ict-2022-model'
  | 'silver-bullet'
  | 'ote-pullback'
  | 'breaker-ifvg'
  | 'smt-multi-session'
  | 'trade-management-partials';

export interface BacktestChapterRef {
  slug: string;
  title: string;
  role: string;
}

export interface RemedialChapterRef {
  mistakeTag: string;
  chapterSlug: string;
  title: string;
}

export interface BacktestPlaybookGuide {
  id: BacktestPlaybookId;
  shortLabel: string;
  title: string;
  subtitle: string;
  chapterSlug: string;
  defaultKillzone: string;
  defaultTf: NdxTimeframe;
  startMinEt: number;
  storyboardId: StoryboardModelId;
  missionBarText: string;
  cue: string;
  checklist: [string, string, string];
  invalidations: string[];
  remedialChapters: RemedialChapterRef[];
  mechanism: string;
  entryProtocol: string[];
  riskAndManagement: string[];
  invalidation: string[];
  chapters: BacktestChapterRef[];
}

export const BACKTEST_PLAYBOOKS: readonly BacktestPlaybookGuide[] = [
  {
    id: 'htf-bias-daily-dol',
    shortLabel: 'HTF Bias & DOL',
    title: 'HTF Bias & Daily Draw on Liquidity',
    subtitle: 'Anchor intraday direction to prior-day highs/lows and higher-timeframe PD arrays',
    chapterSlug: 'daily-bias',
    defaultKillzone: 'NY AM (08:30–11:00 ET)',
    defaultTf: '15m',
    startMinEt: 8 * 60 + 25,
    storyboardId: 'ict-2022',
    missionBarText:
      'HTF BIAS & DOL (08:30–11:00 ET) · Check 15m/1h/4h PDH/PDL draw → Wait for displacement in bias direction → Execute with clear invalidation.',
    cue: 'Daily bias is a conditional directional hypothesis derived from where higher-timeframe liquidity rests (PDH/PDL, weekly highs/lows, or unmitigated 1H/4H imbalances). Instead of forcing trades in both directions, wait for lower-timeframe price action to confirm alignment with the higher-timeframe Draw on Liquidity.',
    checklist: [
      'Prior Day High/Low and nearest 1H/4H Draw on Liquidity marked before 08:30 ET.',
      'Intraday structure aligns with the active HTF bias rather than fading it mid-range.',
      'Clear invalidation level and >= 1.5R path to the opposing liquidity target exist.',
    ],
    invalidations: [
      'Price sits directly inside equilibrium (45–55% of prior day range) with no sweep.',
      'Major red-folder news (CPI, NFP, FOMC) is scheduled within the next 15 minutes.',
      'HTF 1H/4H structure conflicts directly with your intraday entry direction.',
    ],
    remedialChapters: [
      {
        mistakeTag: 'HTF Conflict / Early Entry',
        chapterSlug: 'draw-on-liquidity',
        title: 'Draw on Liquidity: Choosing the Next Target',
      },
      {
        mistakeTag: 'Bias Flip / Overtraded',
        chapterSlug: 'daily-bias',
        title: 'Daily Bias: Building a Directional Plan',
      },
    ],
    mechanism:
      'Higher-timeframe bias frames where liquidity is most likely to draw over the session, while lower-timeframe structure provides the execution trigger. Keeping bias conditional—defining what price action would negate it—prevents stubbornly holding losing trades.',
    entryProtocol: [
      'Mark Prior Day High (PDH), Prior Day Low (PDL), and nearest 1H/4H swing liquidity before 08:30 ET.',
      'Determine whether price is expanding away from a HTF PD array toward external liquidity.',
      'Drop to 5m/15m and wait for a clean sweep + displacement aligned with your HTF draw.',
      'Enter on the retracement FVG or Order Block with stop beyond the structural origin.',
    ],
    riskAndManagement: [
      'Keep per-trade risk capped at <= $250 on a $50k evaluation account.',
      'Scale whole MNQ contracts if 15m structural stop distance exceeds NQ budget.',
    ],
    invalidation: [
      'Price sits directly inside equilibrium (45–55% of prior day range) with no sweep.',
      'Major red-folder news (CPI, NFP, FOMC) is scheduled within the next 15 minutes.',
      'HTF 1H/4H structure conflicts directly with your intraday entry direction.',
    ],
    chapters: [
      { slug: 'daily-bias', title: 'Daily Bias: Building a Directional Plan', role: 'Conditional bias rules' },
      { slug: 'draw-on-liquidity', title: 'Draw on Liquidity: Choosing the Next Target', role: 'ERL/IRL targeting' },
      { slug: 'htf-liquidity-maps', title: 'Higher-Timeframe Liquidity Maps', role: 'Multi-day liquidity context' },
    ],
  },
  {
    id: 'opening-range-judas',
    shortLabel: 'OR & Judas Swing',
    title: 'Opening Range & Judas Swing',
    subtitle: 'First-30-minute range and manipulation sweep before the true session expansion',
    chapterSlug: '0930-am-opening-range-theory',
    defaultKillzone: 'NY Open (09:30–10:30 ET)',
    defaultTf: '5m',
    startMinEt: 9 * 60 + 25,
    storyboardId: 'judas-swing',
    missionBarText:
      'OR & JUDAS SWING (09:30–10:30 ET) · Mark 09:30–10:00 range or Asia H/L → Wait for false-move Judas sweep + MSS → Execute reversal.',
    cue: 'Around the London or 09:30 ET New York cash open, price often drives sharply in one direction to clear nearby stops (a Judas Swing) before reversing toward the true session draw. Waiting for the opening sweep and a confirming Market Structure Shift separates genuine reversals from catching a falling knife.',
    checklist: [
      'Overnight Asia range (20:00–00:00 ET) or 09:30–10:00 Opening Range marked on chart.',
      'One side of the range is swept into a HTF reference level, followed by an opposing MSS.',
      'Entry is placed on the post-MSS FVG/OB with stop beyond the Judas sweep extreme.',
    ],
    invalidations: [
      'Price breaks out cleanly from 09:30 ET with continuous displacement and no opposing MSS.',
      'Both sides of the Opening Range are repeatedly wicked (Seek & Destroy chop).',
      'Attempting to fade the opening drive before a candle body closes through a short-term swing.',
    ],
    remedialChapters: [
      {
        mistakeTag: 'Early Entry / Caught Knife',
        chapterSlug: 'judas-swing',
        title: 'Judas Swing: The Fake Move Before the Real One',
      },
      {
        mistakeTag: 'Chased Breakout',
        chapterSlug: '0930-am-opening-range-theory',
        title: 'ICT Opening Range: 9:30 to 10:00',
      },
    ],
    mechanism:
      'The Judas Swing describes an engineered liquidity sweep against the intended session direction right after an open. Pairing Opening Range boundaries with a confirmed MSS prevents premature counter-trend entries.',
    entryProtocol: [
      'Mark the Asia range (20:00–00:00 ET) or 09:30–10:00 ET Opening Range.',
      'Wait for one extreme to be swept without sustained continuation.',
      'Confirm reversal via an energetic opposing Market Structure Shift.',
      'Enter on the retracement FVG/OB targeting the opposite range extreme.',
    ],
    riskAndManagement: [
      'Never widen your stop beyond the Judas sweep extreme.',
      'Take partials or move to break-even once price crosses the 50% range midpoint.',
    ],
    invalidation: [
      'Price breaks out cleanly from 09:30 ET with continuous displacement and no opposing MSS.',
      'Both sides of the Opening Range are repeatedly wicked (Seek & Destroy chop).',
    ],
    chapters: [
      { slug: '0930-am-opening-range-theory', title: 'ICT Opening Range: 9:30 to 10:00', role: 'Opening range mechanics' },
      { slug: 'judas-swing', title: 'Judas Swing: The Fake Move Before the Real One', role: 'Manipulation sweep rules' },
      { slug: 'the-ict-venom-model-five-stage-delivery', title: 'Venom Model: Opening Range, Sweep & Two Fangs', role: 'OR sweep delivery' },
    ],
  },
  {
    id: 'ict-2022-model',
    shortLabel: '2022 Model',
    title: 'ICT 2022 Mentorship Model',
    subtitle: 'Liquidity sweep followed by energetic Market Structure Shift and 3-candle FVG retracement',
    chapterSlug: 'ict-charter-model-13-2022-youtube-model',
    defaultKillzone: 'NY AM (08:30–11:00 ET)',
    defaultTf: '5m',
    startMinEt: 8 * 60 + 25,
    storyboardId: 'ict-2022',
    missionBarText:
      '2022 MODEL (08:30–11:00 ET) · Wait for Liquidity Sweep + MSS + FVG → Right-click chart or draw [Alt+L]/[Alt+S] to execute.',
    cue: 'The 2022 Mentorship Model waits for an external Buyside or Sellside liquidity pool to be swept inside an active Killzone, followed by an energetic displacement leg that closes through an opposing swing (MSS) and leaves a Fair Value Gap. Entry occurs on the retracement into that FVG with invalidation beyond the sweep extreme.',
    checklist: [
      'Active Killzone window confirmed (London 02:00–05:00 ET or NY AM 08:30–11:00 ET).',
      'Clean liquidity sweep of a prior swing high/low followed by a body-close MSS.',
      'Unmitigated 3-candle FVG in Discount (longs) or Premium (shorts) with >= 2.0R target.',
    ],
    invalidations: [
      'Price reaches the target liquidity pool before returning to fill your FVG limit.',
      'Slow, overlapping grind through the swing with no displacement Fair Value Gap.',
      'Scheduled red-folder CPI, NFP, or FOMC release within the entry window.',
    ],
    remedialChapters: [
      {
        mistakeTag: 'Early Entry / No FVG',
        chapterSlug: 'fair-value-gaps-fvg-and-consequent-encroachment',
        title: 'Fair Value Gaps (FVG): Formation, CE and Examples',
      },
      {
        mistakeTag: 'Moved SL / Chased',
        chapterSlug: 'ict-charter-model-13-2022-youtube-model',
        title: 'ICT 2022 Model: A Time-Based Entry Framework',
      },
    ],
    mechanism:
      'The ICT 2022 Model pairs higher-timeframe liquidity targeting with lower-timeframe structural confirmation. Rather than predicting a reversal before a sweep occurs, the model waits for a sweep, displacement MSS, and FVG retracement.',
    entryProtocol: [
      'Confirm session timing inside London (02:00–05:00 ET) or NY AM Indices (08:30–11:00 ET).',
      'Observe a clean liquidity sweep above a prior swing high (shorts) or below a prior swing low (longs).',
      'Wait for displacement to close a candle body through the opposing short-term swing (MSS).',
      'Enter on the 3-candle FVG boundary or 50% CE with stop beyond the sweep extreme.',
    ],
    riskAndManagement: [
      'Place the stop loss strictly beyond the sweep swing extreme.',
      'Consider moving to break-even only after price clears the MSS swing or reaches +1.0R.',
    ],
    invalidation: [
      'Price reaches the target liquidity pool before returning to fill your FVG limit.',
      'Slow, overlapping grind through the swing with no displacement Fair Value Gap.',
    ],
    chapters: [
      { slug: 'ict-charter-model-13-2022-youtube-model', title: 'ICT 2022 Model: A Time-Based Entry Framework', role: 'Core 2022 sequence' },
      { slug: 'fair-value-gaps-fvg-and-consequent-encroachment', title: 'Fair Value Gaps (FVG): Formation, CE and Examples', role: 'FVG & 50% CE mechanics' },
      { slug: 'market-structure-shift-mss-verified-directional-shift', title: 'Market Structure Shift: Context and Rules', role: 'MSS verification' },
    ],
  },
  {
    id: 'silver-bullet',
    shortLabel: 'Silver Bullet',
    title: 'ICT Silver Bullet (10:00–11:00 ET)',
    subtitle: 'Time-windowed 60-minute FVG entries aligned with the nearest morning liquidity draw',
    chapterSlug: 'silver-bullet-model',
    defaultKillzone: 'Silver Bullet (10:00–11:00 ET)',
    defaultTf: '1m',
    startMinEt: 9 * 60 + 55,
    storyboardId: 'silver-bullet',
    missionBarText:
      'SILVER BULLET (10:00–11:00 ET) · Wait for 10:00 ET boundary + nearby sweep + clean FVG → Execute toward nearest liquidity draw.',
    cue: 'The Silver Bullet restricts execution to specific 60-minute New York windows—most commonly 10:00–11:00 ET (AM) and 14:00–15:00 ET (PM). After the 09:30 ET open clears initial liquidity, the first clean displacement FVG inside the hour offers a structured entry toward the nearest opposing liquidity pool.',
    checklist: [
      'Clock is strictly inside 10:00–11:00 ET (AM) or 14:00–15:00 ET (PM) window.',
      'Nearby pre-market or 09:30–10:00 OR high/low has been swept.',
      'First clean 1m/5m FVG inside the hour points toward an unobstructed 2.0R liquidity draw.',
    ],
    invalidations: [
      'No clean Fair Value Gap forms inside the 60-minute Silver Bullet window.',
      'Morning expansion prior to 10:00 ET already exhausted the daily range.',
      'Candle body closes completely through the entry FVG before fill.',
    ],
    remedialChapters: [
      {
        mistakeTag: 'Early Entry / Outside Window',
        chapterSlug: 'intraday-macro-windows',
        title: 'Intraday Macros: Short Time Windows Inside Sessions',
      },
      {
        mistakeTag: 'Overtraded',
        chapterSlug: 'silver-bullet-model',
        title: 'ICT Silver Bullet: Time-Windowed FVG Entries',
      },
    ],
    mechanism:
      'Because the 09:30 ET cash open frequently sweeps pre-market or Opening Range liquidity first, the 10:00–11:00 ET window captures the cleaner secondary displacement leg and FVG delivery toward the morning draw on liquidity.',
    entryProtocol: [
      'Wait for the 10:00 ET (AM) or 14:00 ET (PM) clock boundary before looking for an entry.',
      'Verify a nearby liquidity pool (09:30–10:00 OR or session swing) was recently swept.',
      'Mark the first clean 3-candle FVG printed inside the window and enter on retracement.',
      'Target the opposing liquidity pool or 2.0R before NY Lunch (12:00 ET).',
    ],
    riskAndManagement: [
      'Limit frequency to 1–2 high-quality setups per 60-minute window.',
      'Account for round-turn fees ($1.24 MNQ, $4.50 NQ) and 1-tick slippage on tight 1m stops.',
    ],
    invalidation: [
      'No clean Fair Value Gap forms inside the 60-minute Silver Bullet window.',
      'Morning expansion prior to 10:00 ET already exhausted the daily range.',
    ],
    chapters: [
      { slug: 'silver-bullet-model', title: 'ICT Silver Bullet: Time-Windowed FVG Entries', role: '60-minute window rules' },
      { slug: 'intraday-macro-windows', title: 'Intraday Macros: Short Time Windows Inside Sessions', role: 'Time-window precision' },
    ],
  },
  {
    id: 'ote-pullback',
    shortLabel: 'OTE Pullback',
    title: 'OTE Pullback Continuation',
    subtitle: 'Optimal Trade Entry (61.8%–79% Fibonacci retracement) inside a verified dealing range',
    chapterSlug: 'optimal-trade-entry-ote',
    defaultKillzone: 'NY AM (08:30–11:00 ET)',
    defaultTf: '5m',
    startMinEt: 8 * 60 + 25,
    storyboardId: 'ote-continuation',
    missionBarText:
      'OTE PULLBACK (08:30–11:00 ET) · Confirm BOS + Dealing Range → Pull Fib [Alt+F] → Enter 61.8%–79% (70.5% sweet spot) with stop below origin.',
    cue: 'Optimal Trade Entry (OTE) targets continuation pullbacks into the 61.8%–79% Fibonacci zone (70.5% midpoint) of a confirmed impulse leg. Anchoring the Fibonacci tool strictly to a verified Break of Structure dealing range ensures you enter in Discount for longs or Premium for shorts rather than chasing extended candles.',
    checklist: [
      'Clear Break of Structure (BOS) impulse leg identified with an unbroken origin.',
      'Entry limit sits inside the 61.8%–79% OTE pocket (Discount for longs, Premium for shorts).',
      'Stop is placed beyond the 100% swing origin with target at -0.27 or opposing liquidity.',
    ],
    invalidations: [
      'Price closes cleanly beyond the 100% swing origin, breaking the dealing range.',
      'Pullback stalls shallowly above 50% equilibrium without reaching OTE (do not chase).',
      'Impulse leg occurred during low-volume NY Lunch consolidation (12:00–13:30 ET).',
    ],
    remedialChapters: [
      {
        mistakeTag: 'Chased / Wrong Zone',
        chapterSlug: 'dealing-range-marking',
        title: 'Dealing Ranges: Marking the Range That Matters',
      },
      {
        mistakeTag: 'Early Entry',
        chapterSlug: 'optimal-trade-entry-ote',
        title: 'Optimal Trade Entry (OTE): Fib Zones Inside a Range',
      },
    ],
    mechanism:
      'OTE combines Premium/Discount pricing with Fibonacci retracement confluence (62%, 70.5%, 79%) inside an established trend leg, offering favorable risk-to-reward when paired with an overlapping FVG or Order Block.',
    entryProtocol: [
      'Confirm directional trend continuation via a clean Break of Structure.',
      'Anchor Fibonacci from swing low to swing high (bullish) or swing high to swing low (bearish).',
      'Place limit entry at 70.5% (or FVG/OB inside 61.8%–79%) with stop beyond the 100% origin.',
    ],
    riskAndManagement: [
      'Size contracts based on exact distance from 70.5% entry to 100% origin.',
      'Scale out at 0% swing extreme (first target) and trail remainder to -0.27 / opposing ERL.',
    ],
    invalidation: [
      'Price closes cleanly beyond the 100% swing origin, breaking the dealing range.',
      'Pullback stalls shallowly above 50% equilibrium without reaching OTE.',
    ],
    chapters: [
      { slug: 'optimal-trade-entry-ote', title: 'Optimal Trade Entry (OTE): Fib Zones Inside a Range', role: 'OTE 62/70.5/79 rules' },
      { slug: 'dealing-range-marking', title: 'Dealing Ranges: Marking the Range That Matters', role: 'Range & EQ anchoring' },
    ],
  },
  {
    id: 'breaker-ifvg',
    shortLabel: 'Breaker & IFVG',
    title: 'Breaker & IFVG Reversal',
    subtitle: 'Failed Order Blocks and inverted Fair Value Gaps that flip polarity on decisive body close',
    chapterSlug: 'breaker-blocks-trading-failed-order-blocks',
    defaultKillzone: 'NY AM (08:30–11:00 ET)',
    defaultTf: '5m',
    startMinEt: 8 * 60 + 25,
    storyboardId: 'unicorn',
    missionBarText:
      'BREAKER & IFVG (08:30–11:00 ET) · Wait for failed OB or inverted FVG body close → Enter retest of flipped zone.',
    cue: 'When a supporting Order Block or Fair Value Gap fails and candle bodies close decisively through it, that zone flips polarity into a Breaker Block or Inverse FVG (IFVG). Retests of the flipped zone—especially when a Breaker overlaps an FVG—provide structured reversal entries with tight invalidation.',
    checklist: [
      'Prior liquidity sweep occurred before the opposing Order Block or FVG failed.',
      'Candle body closed cleanly beyond the outer boundary (not a wick-only pierce).',
      'Retest entry sits at the Breaker / IFVG boundary with stop beyond the breaker swing.',
    ],
    invalidations: [
      'Wick-only pierce of the Order Block or FVG that closes back inside the original zone.',
      'Price closes back through the entire Breaker/IFVG body after your entry.',
      'Setup forms in the wrong half of the Dealing Range (buying Premium / selling Discount).',
    ],
    remedialChapters: [
      {
        mistakeTag: 'Early Entry / Wick Fakeout',
        chapterSlug: 'inverse-fair-value-gaps-ifvg-role-reversal-imbalances',
        title: 'Inverse Fair Value Gaps: Role Reversal',
      },
      {
        mistakeTag: 'Moved SL',
        chapterSlug: 'breaker-blocks-trading-failed-order-blocks',
        title: 'Breaker Blocks: Trading Failed Order Blocks',
      },
    ],
    mechanism:
      'Failed PD arrays reveal trapped positioning: when buyers at a bullish OB or sellers at a bearish FVG are forced offside by a displacement close, their exit orders turn the failed level into resistance or support on retest.',
    entryProtocol: [
      'Identify a sweep followed by a sharp reversal that closes through a prior opposing OB or FVG.',
      'Confirm body-close inversion rather than a temporary wick.',
      'Enter on the first retest of the Breaker/IFVG zone with stop beyond the swing extreme.',
    ],
    riskAndManagement: [
      'Use the outer wick of the Breaker Block as hard invalidation.',
      'Avoid trading second or third retests once the flipped zone has already reacted.',
    ],
    invalidation: [
      'Wick-only pierce of the Order Block or FVG that closes back inside the original zone.',
      'Price closes back through the entire Breaker/IFVG body after your entry.',
    ],
    chapters: [
      { slug: 'breaker-blocks-trading-failed-order-blocks', title: 'Breaker Blocks: Trading Failed Order Blocks', role: 'Failed-OB role reversal' },
      { slug: 'inverse-fair-value-gaps-ifvg-role-reversal-imbalances', title: 'Inverse Fair Value Gaps: Role Reversal', role: 'IFVG inversion rules' },
      { slug: 'unicorn-model', title: 'Unicorn Model: Breaker and FVG Overlap', role: 'Confluence setup' },
    ],
  },
  {
    id: 'smt-multi-session',
    shortLabel: 'SMT & Session Sweep',
    title: 'SMT & Multi-Session Sweep',
    subtitle: 'Cross-session liquidity sweeps (Asia/London) paired with NQ/ES divergence confirmation',
    chapterSlug: 'smt-divergence-mechanics',
    defaultKillzone: 'London / NY AM',
    defaultTf: '5m',
    startMinEt: 8 * 60 + 25,
    storyboardId: 'judas-swing',
    missionBarText:
      'SMT & SESSION SWEEP · Check Asia/London highs & lows → Confirm sweep + MSS reversal → Target opposing session pool.',
    cue: 'Multi-session setups track how Asia (20:00–00:00 ET) and London (02:00–05:00 ET) highs and lows act as resting liquidity for the New York open. When one correlated index sweeps a session extreme while the other fails to confirm (SMT divergence) and prints an MSS, reversal probability increases.',
    checklist: [
      'Asia High/Low and London High/Low marked cleanly before New York AM.',
      'Session extreme swept into a HTF level with a confirmed MSS reversal.',
      'Target set at the opposing un-swept session extreme or >= 2.0R.',
    ],
    invalidations: [
      'Both Asia High and Asia Low were already swept prior to 08:30 ET (choppy Seek & Destroy).',
      'No MSS follows the session sweep—price continues trending in the breakout direction.',
      'Entering solely on divergence without waiting for price structure confirmation.',
    ],
    remedialChapters: [
      {
        mistakeTag: 'Chased / Wrong Session',
        chapterSlug: 'asian-range-london-open',
        title: 'The Asian Range and the London Open',
      },
      {
        mistakeTag: 'Early Entry',
        chapterSlug: 'smt-divergence-mechanics',
        title: 'SMT Divergence: Bullish, Bearish, NQ and ES',
      },
    ],
    mechanism:
      'Session highs and lows concentrate stop orders from overnight participants. Sweeping one side during London or NY AM into a HTF PD array—especially alongside SMT divergence—sets up a clean rotation toward the opposite session extreme.',
    entryProtocol: [
      'Mark Asia (20:00–00:00 ET) and London (02:00–05:00 ET) session highs and lows.',
      'Wait for NY AM to sweep one session extreme and reject with a body-close MSS.',
      'Enter on the retracement FVG/OB targeting the opposing session extreme.',
    ],
    riskAndManagement: [
      'Reduce size or stand aside if both sides of Asia/London are already cleared.',
      'Protect evaluation MLL by taking a partial at 1.0R or opposing internal swing.',
    ],
    invalidation: [
      'Both Asia High and Asia Low were already swept prior to 08:30 ET.',
      'No MSS follows the session sweep—price continues trending in the breakout direction.',
    ],
    chapters: [
      { slug: 'smt-divergence-mechanics', title: 'SMT Divergence: Bullish, Bearish, NQ and ES', role: 'Correlated divergence' },
      { slug: 'asian-range-london-open', title: 'The Asian Range and the London Open', role: 'Session sweep mechanics' },
    ],
  },
  {
    id: 'trade-management-partials',
    shortLabel: 'Trade Mgmt & Partials',
    title: 'Trade Management & Partials',
    subtitle: 'Rule-based stop placement, 50% partials at +1.0R, break-even timing, and drawdown math',
    chapterSlug: 'trade-management',
    defaultKillzone: 'NY AM (08:30–11:00 ET)',
    defaultTf: '5m',
    startMinEt: 8 * 60 + 25,
    storyboardId: 'ict-2022',
    missionBarText:
      'TRADE MGMT & PARTIALS ($50k MLL) · Size <= $250 risk → Execute A+ setup → Take 50% partial at +1R & move SL to BE.',
    cue: 'Consistent expectancy comes from protecting downside first and managing open risk mechanically rather than moving stops emotionally. Taking a 50% partial at +1.0R and moving the remaining stop to break-even only after structural confirmation prevents winning trades from turning into full losses.',
    checklist: [
      'Position sized in whole MNQ/NQ contracts so stop + commission <= $250 risk cap.',
      'Pre-defined partial (+1.0R) and final target (>= 2.0R) set before entry.',
      'Written rule to never widen the stop loss or average down once filled.',
    ],
    invalidations: [
      'Moving a stop loss further away after entry to avoid taking a planned 1R loss.',
      'Moving stop to break-even prematurely before price clears a structural swing.',
      'Taking a revenge trade immediately after a full-R stop-out.',
    ],
    remedialChapters: [
      {
        mistakeTag: 'Moved SL',
        chapterSlug: 'stop-placement-invalidation',
        title: 'Stop Placement and Trade Invalidation',
      },
      {
        mistakeTag: 'Overtraded / Low R',
        chapterSlug: 'risk-reward-expectancy',
        title: 'Risk-to-Reward and Expectancy: The Math of a Setup',
      },
    ],
    mechanism:
      'A $50,000 evaluation with a $2,000 trailing Max Loss Limit survives routine losing streaks only when per-trade risk is capped (<= $250), commissions/slippage are deducted, and partials/BE rules are applied consistently.',
    entryProtocol: [
      'Set Risk ($), Stop (pts), and Target (R) before stepping the replay bar.',
      'Verify whole-contract sizing keeps cash risk + round-turn commission within cap.',
      'Execute only after checking all 3 Pre-Trade Checklist items.',
      'Take 50% partial at +1.0R and move stop to entry; let runner target >= 2.0R.',
    ],
    riskAndManagement: [
      'Never widen a stop loss or add contracts to a losing position.',
      'Stop trading for the session after 2 consecutive full-R losses.',
    ],
    invalidation: [
      'Moving a stop loss further away after entry to avoid taking a planned 1R loss.',
      'Taking a revenge trade immediately after a full-R stop-out.',
    ],
    chapters: [
      { slug: 'trade-management', title: 'Trade Management: Partials, Break-Even, Trailing', role: 'Partials & BE rules' },
      { slug: 'stop-placement-invalidation', title: 'Stop Placement and Trade Invalidation', role: 'Mechanical invalidation' },
      { slug: 'risk-reward-expectancy', title: 'Risk-to-Reward and Expectancy: The Math of a Setup', role: 'Expectancy math' },
    ],
  },
] as const;

const SLUG_MAP: Record<string, BacktestPlaybookId> = {
  'htf-bias-daily-dol': 'htf-bias-daily-dol',
  'daily-bias': 'htf-bias-daily-dol',
  'opening-range-judas': 'opening-range-judas',
  'judas-venom-mmxm': 'opening-range-judas',
  'london-judas-swing': 'opening-range-judas',
  'ict-2022-model': 'ict-2022-model',
  '2022-mentorship-model': 'ict-2022-model',
  'silver-bullet': 'silver-bullet',
  'silver-bullet-short': 'silver-bullet',
  'charter-model-1': 'silver-bullet',
  'ote-pullback': 'ote-pullback',
  'precision-osok-expansion': 'ote-pullback',
  'charter-model-8': 'ote-pullback',
  'charter-model-9': 'ote-pullback',
  'ote-expansion-long': 'ote-pullback',
  'breaker-ifvg': 'breaker-ifvg',
  'breaker-unicorn': 'breaker-ifvg',
  'breaker-reversal': 'breaker-ifvg',
  'failed-ob-breaker': 'breaker-ifvg',
  'smt-multi-session': 'smt-multi-session',
  'trade-management-partials': 'trade-management-partials',
  'risk-prop-journaling': 'trade-management-partials',
  'news-driver-reversal': 'trade-management-partials',
};

export function resolvePlaybookId(slug?: string): BacktestPlaybookId {
  if (!slug) return 'ict-2022-model';
  return SLUG_MAP[slug.toLowerCase()] ?? 'ict-2022-model';
}

export function getPlaybookGuide(id: BacktestPlaybookId): BacktestPlaybookGuide {
  return BACKTEST_PLAYBOOKS.find((p) => p.id === id) ?? BACKTEST_PLAYBOOKS[0];
}
