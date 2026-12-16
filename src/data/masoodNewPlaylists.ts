import { MasoodPlaylist } from '../types';

export const masoodAdditionalPlaylists: MasoodPlaylist[] = [
  {
    id: 'godfather',
    title: "4) The Godfather's Sanctum - Private Mentorship",
    subtitle: 'Operator Philosophy, Capital Defense, Lifestyle Calibration & Solitude in Trading',
    badge: 'Private Sanctum',
    description: "The private inner circle teachings and musings by Trader Abdullah Masood. Beyond technical charts, true profitability requires an unshakeable psychological citadel. Explore the discipline of silence, capital defense as the No. 1 law, the daily morning routine of an institutional operator, emotional equilibrium, and the lifetime charter of the Sanctum.",
    targetAudience: 'Serious traders seeking the mental elevation, stoic discipline, and psychological resilience needed to manage institutional capital.',
    prerequisites: ['Basic & Advanced SMC Foundations', 'Willingness to discard ego and gambling impulses', 'Commitment to long-term capital preservation'],
    lecturesCount: 9,
    lectures: [
      {
        id: 'masood-gf-1',
        lectureNumber: 1,
        title: "EP 1: Inner Musings of The Godfather's Sanctum – The Mind of an Operator",
        youtubeId: 'mwPpO2oeOH0',
        playlistType: 'godfather',
        shortSummary: 'Introduction to the philosophy of The Godfather’s Sanctum. Why 90% of technical analysts fail because they lack institutional detachment and an operator identity.',
        keyTakeaways: [
          'Trading is an intellectual game of probabilities, risk containment, and ruthless execution.',
          'An operator never trades for entertainment or excitement; trading must be boring, repetitive, and systematic.',
          'Capital preservation is the prerequisite to all market success; without defense, offense is suicidal.'
        ],
        coreRules: [
          'Treat trading as a high-stakes business, not a casino scratch ticket.',
          'Never discuss open positions or daily PnL with friends or social media before market close.',
          'Your worth as a human is completely detached from today’s green or red day.'
        ],
        tradingChecklist: [
          'Mental state calm and neutral before sitting at the desk?',
          'Risk limits predefined and non-negotiable for the session?',
          'Trading terminal closed after the session window ends?'
        ],
        commonMistakes: [
          'Seeking adrenaline highs from trading volatile news releases.',
          'Bragging about unrealized gains on social platforms.',
          'Trading when emotionally distressed, fatigued, or rushed.'
        ],
        practicalExercise: 'Write down your personal Operator Manifesto: list your 3 absolute trading rules and sign it in your physical trading journal.',
        bilingualNotes: 'Trader ki zehniyat (mindset) aur operator philosophy ka mukammal sabaq.',
        practitionerNote: "Adopting an operator mindset across NAS100, XAUUSDT, and BTCUSDT forced me to treat trading sessions like scheduled aviation pre-flight checks rather than entertainment. Before 08:30 New York time, I open my chart, mark the prior session highs and lows, set my hard daily drawdown limit on the prop-firm dashboard, and refuse to touch the keyboard until the 09:30 cash open settles. Once I enter a clean Fair Value Gap retest inside an active killzone, my structural invalidation point—the candle body close through the opposing swing—is already wired into a bracket order. If price breaks that boundary, I accept the 0.5 percent stop calmly and record the screenshot in my journal without venting in group chats or doubling up to get even. On slow mid-morning consolidation sessions when NAS100 drifts sideways inside a 25-point box, staying completely flat is part of the job rather than wasted screen time. An operator routine becomes invalid the moment I start checking charts outside my killzone hours out of boredom or altering risk parameters mid-trade. The execution trap traders fall into is treating live markets as a source of daily adrenaline, firing impulsive market clicks between clean setups until small preventable scratches erode an entire week of disciplined gains.",
        animationType: 'godfather_laws'
      },
      {
        id: 'masood-gf-2',
        lectureNumber: 2,
        title: 'EP 2: The Discipline of Silence & Capital Defense',
        youtubeId: 'BUpWmQBBwkY',
        playlistType: 'godfather',
        shortSummary: 'Why talking about your trades creates cognitive bias, ego attachment, and disastrous hesitation when stops need to be honored.',
        keyTakeaways: [
          'Silence breeds focus; external noise breeds self-doubt and premature trade closure.',
          'Every time you tell someone "I am long NASDAQ," your subconscious creates ego resistance to accepting a loss.',
          'The best trades are executed swiftly in complete concentration without peer debate.'
        ],
        coreRules: [
          'Operate in complete silence during Killzone hours (09:00 - 11:30 AM NY).',
          'Cut losses instantly at your predetermined invalidation level with zero debate.',
          'Never add to a losing position under any circumstances.'
        ],
        tradingChecklist: [
          'Social media, Discord, and Telegram groups muted during execution?',
          'Stop loss entered simultaneously with the order fill?',
          'Risk strictly capped at 1% of total equity?'
        ],
        commonMistakes: [
          'Seeking confirmation in chat rooms while price is hovering near your stop.',
          'Moving stop loss further away to "give the trade room to breathe".'
        ],
        practicalExercise: 'Execute 5 consecutive trading days in complete digital isolation without checking any social media or chat channels until 5:00 PM.',
        bilingualNotes: 'Khamoshi ki taaqat aur capital ko bachane ka institutional tareeqa.',
        practitionerNote: "Closing every Discord server, Telegram channel, and X feed from 08:15 until 11:30 New York time transformed how cleanly I honor structural invalidation on NAS100 and XAUUSDT. Whenever I used to announce a long position on MNQ or BTCUSDT in a chat room while price drifted back toward my entry Fair Value Gap, my ego got entangled with the position. Instead of accepting a clean 15-point invalidation when a 5-minute candle body closed cleanly below the protected swing low, I caught myself hoping for a bounce or sliding the stop wider just to avoid admitting a loss publicly. In silence, a trade is purely an objective chart test: either the liquidity sweep holds and price expands toward the opposing session high, or the structural level fails and my automated bracket exits at my predefined 0.5 percent risk cap. After exiting, I log both the entry and exit screenshots in my private journal before checking any outside commentary. An execution process breaks down—and becomes invalid for live capital—the moment external opinions override my pre-session chart levels. The trap traders fall into is polling peer chats during drawdown, turning a small mechanical stop-out into a stubborn, oversized losing hold.",
      },
      {
        id: 'masood-gf-3',
        lectureNumber: 3,
        title: 'EP 3: The Architecture of Longevity & Account Security',
        youtubeId: 'fAHP3loB5pM',
        playlistType: 'godfather',
        shortSummary: 'How institutional prop accounts are structured, avoiding drawdown traps, and building a financial runway that prevents desperate trading.',
        keyTakeaways: [
          'Desperation kills edge; if you need this week’s profits to pay rent, you will blow your account.',
          'Professional traders think in quarterly and yearly returns, never daily dopamine hits.',
          'Drawdown containment is the metric prop firms care about most.'
        ],
        coreRules: [
          'Never risk more than 0.5% per trade on a prop firm evaluation or funded account.',
          'Establish a mandatory daily circuit breaker: 2 losses = shut down for the day.',
          'Maintain a minimum of 6 months of living expenses outside of trading capital.'
        ],
        tradingChecklist: [
          'Daily loss limit strictly locked in broker/risk software?',
          'Lot size calculated mathematically to stop loss distance?',
          'Trading desk shutdown timer set for 11:30 AM NY?'
        ],
        commonMistakes: [
          'Using 5% risk to "pass a challenge in 2 days", then blowing the funded stage.',
          'Trading with money you cannot afford to lose.'
        ],
        practicalExercise: 'Calculate your maximum allowable consecutive losing streak under 0.5% risk vs 2% risk, and note how peace of mind scales with conservative sizing.',
        practitionerNote: "Structuring prop-firm evaluations and funded accounts on NAS100 and XAUUSDT taught me that account survival matters far more than passing Phase 1 in forty-eight hours. Most funded programs enforce a strict 4 to 5 percent daily loss cap and an 8 to 10 percent trailing or static max drawdown. When I used to risk 2 percent per setup on NQ, just two bad morning sessions left me fighting from deep drawdown with shrinking psychological room. Dropping risk down to 0.5 percent per trade on MNQ micro contracts immediately gave me a wide cushion: even four consecutive structural stop-outs leave me down only 2 percent, well inside prop boundaries. My session risk plan is invalidated—and my platform circuit breaker triggers automatically—after two consecutive losses or a 1 percent daily dip, forcing a full shutdown until the next New York killzone. On XAUUSDT and BTCUSDT, where overnight gaps and spread spikes happen fast, I also flatten positions before rollover and maintain personal living reserves outside my trading balance. The execution trap traders fall into is treating challenge fees as lottery tickets, risking 3 percent per click on rushed setups and breaching trailing drawdown before their actual edge can play out.",
        animationType: 'prop_drawdown'
      },
      {
        id: 'masood-gf-4',
        lectureNumber: 4,
        title: 'EP 4: Tales Beyond the Charts – Lifestyle & Mindset Calibration',
        youtubeId: 'aTmoY4GrA-c',
        playlistType: 'godfather',
        shortSummary: 'Exploring the Mediterranean lifestyle, mental clarity walks, and why physical health directly correlates with sharp chart pattern recognition.',
        keyTakeaways: [
          'Chart fatigue causes phantom setup syndrome (seeing setups that do not exist).',
          'Physical movement and fresh air reset cortisol levels after high-intensity market sessions.',
          'Your life outside the chart determines your emotional patience at the chart.'
        ],
        coreRules: [
          'Step away from screens completely between 12:00 PM and 1:30 PM NY lunch hour.',
          'Engage in daily physical training or cardiovascular walking before market sessions.',
          'Get 7–8 hours of quality sleep to maintain fast cognitive processing speed.'
        ],
        tradingChecklist: [
          'Morning walk completed before opening bell?',
          'Hydration and nutrition dialed in?',
          'Zero screen time 1 hour before sleep?'
        ],
        commonMistakes: [
          'Sitting in front of 1-minute candlestick charts for 10 hours straight.',
          'Trading while sleep-deprived or caffeinated to the point of anxiety.'
        ],
        practicalExercise: 'Incorporate a 30-minute outdoor walk before the 08:30 AM NY pre-market prep for 7 consecutive days. Note improvements in decision clarity.',
        practitionerNote: "Comparing my journal notes on days when I slept five hours and stared straight at BTCUSDT all night against days when I slept seven hours and walked outdoors before the 08:30 New York open showed a stark contrast in chart clarity. Sleep deprivation and screen fatigue create phantom patterns on 1-minute NAS100 and XAUUSDT candles: tiny overlapping wicks inside mid-range chop start looking like clean Fair Value Gaps, and patience evaporates during the first twenty minutes after the 09:30 cash open. On days when I finish a thirty-minute walk before pre-market prep, hydrate, respect my prop-firm drawdown rules, and step completely away from monitors during the 12:00 to 13:15 New York lunch lull, I notice immediately when price has not swept a pre-market high or low yet and comfortably wait for real 15-minute body-close displacement. My own trading readiness becomes invalid the moment I feel physical restlessness, rush pre-market calendar checks, or sit at the desk exhausted after late-night crypto watching; on those mornings, I limit myself to paper-logging only and skip live execution completely. The execution trap traders fall into is treating ten hours of continuous screen time as productivity, burning mental discipline on low-volume noise before the highest-quality killzone setup even forms."
      },
      {
        id: 'masood-gf-5',
        lectureNumber: 5,
        title: 'EP 5: The Morning Routine of a Professional Market Operator',
        youtubeId: 'h5ifZLjnW6A',
        playlistType: 'godfather',
        shortSummary: 'Step-by-step breakdown of how Abdullah Masood prepares his workstation, charts economic calendars, marks midnight open, and sets alerts.',
        keyTakeaways: [
          '07:30 AM NY: Check ForexFactory economic calendar for red folder events (CPI, PPI, FOMC, NFP).',
          '08:00 AM NY: Mark 00:00 Midnight Open, Asian High/Low, and Previous Day High/Low.',
          '08:30 AM NY: Observe pre-market news release reaction without taking immediate trades.',
          '09:30 AM NY: Patiently watch equities opening auction for Judas swing alignment.'
        ],
        coreRules: [
          'Never enter a trade within the first 5 minutes of 09:30 AM cash open.',
          'Wait for the first 15-minute candle to print its initial dealing range.',
          'Do not chase runaway candles; let price come back to your Fair Value Gap.'
        ],
        tradingChecklist: [
          'ForexFactory checked for high-impact news?',
          '00:00 Midnight Open horizontal ray drawn?',
          'PDH and PDL marked with color-coded levels?',
          'Alarms placed at key liquidity pools instead of staring continuously?'
        ],
        commonMistakes: [
          'Opening TradingView at 09:29 AM and rushing into a position without HTF context.',
          'Ignoring scheduled news announcements that cause 100-point slippage.'
        ],
        practicalExercise: 'Follow the 4-step morning prep checklist for every session this week, writing down key levels in your pre-market journal template.',
        practitionerNote: "Following a repeatable pre-market routine between 07:30 and 09:30 New York time eliminates ninety percent of rushed opening-bell mistakes on NAS100, XAUUSDT, and EURUSD. At 07:30, I check ForexFactory for Red Folder releases at 08:30, 10:00, or 14:00 so I never get blindsided by spread spikes. At 08:00, I mark four clean reference lines—the 00:00 Midnight Open, Asian High and Low, and Previous Day High and Low—and check DXY alignment on the 1-hour chart. Rather than staring continuously at 1-minute ticks, I place TradingView alerts just beyond those Asian and London boundaries and wait patiently through the 08:30 release and the first five minutes of the 09:30 NYSE open. Once an alert triggers a sweep and the 5-minute or 15-minute chart prints clean body displacement with a Fair Value Gap, I rest a limit order with structural invalidation anchored behind the sweep swing. My morning plan is invalidated if 09:30 opens straight into dual-sided whipsaws across both pre-market boundaries without body-close follow-through. The execution trap traders fall into is launching TradingView at 09:29 without higher-timeframe levels, guessing direction off the first fast 1-minute bar."
      },
      {
        id: 'masood-gf-6',
        lectureNumber: 6,
        title: 'EP 6: Dealing with Solitude, Emotional Equilibrium & Patient Execution',
        youtubeId: 'h2rqm-pPHos',
        playlistType: 'godfather',
        shortSummary: 'Mastering the psychological isolation of full-time trading, handling drawdown periods with equanimity, and resisting the urge to force trades.',
        keyTakeaways: [
          'Solitude is the price of sovereignty; professional trading is an individual journey.',
          'A losing trade that followed your plan 100% is a good trade. A winning trade that broke your rules is a bad trade.',
          'True patience means waiting hours or days for your A+ setup to materialize.'
        ],
        coreRules: [
          'Accept that 80% of market time is noise, consolidation, or low-probability chop.',
          'Celebrate discipline over monetary outcomes.',
          'Do not seek revenge when stopped out; the market owes you nothing.'
        ],
        tradingChecklist: [
          'Are you comfortable doing nothing if no setup triggers today?',
          'Is your ego detached from the outcome of this single trade?',
          'Are you tracking rule-compliance percentage rather than just PnL?'
        ],
        commonMistakes: [
          'Taking boredom trades on 1-minute charts when higher timeframe is consolidating.',
          'Doubling lot size after a loss to make it back before lunch.'
        ],
        practicalExercise: 'Intentionally spend 1 full market session doing paper-logging only without taking a single trade, observing your emotional urges to click.',
        practitionerNote: "Learning to sit comfortably in silence without placing a trade for two or three straight sessions is the hardest discipline to build on NAS100, XAUUSDT, and BTCUSDT. Early in my journaling, I noticed that whenever two calm days passed without an A-grade liquidity sweep inside the 09:30 to 11:30 New York killzone, I felt a subtle itch to prove I was still active—forcing marginal 1-minute setups in the middle of yesterday's range. Shifting my scorecard so that a zero-trade day inside sloppy consolidation earns full marks in my journal changed everything. When NAS100 stays trapped inside the Asian range or sweeps both highs and lows without 15-minute body displacement, cash is my strongest position because prop-firm trailing drawdown rewards capital defense over constant activity. Any potential setup is invalidated immediately if I notice emotional urgency, boredom, or frustration over a prior 0.5 percent stop-out driving my desire to click buy or sell, or if structural invalidation on the 5-minute chart breaks cleanly. The execution trap traders fall into is confusing screen hours with obligation—forcing low-conviction trades during quiet regimes simply because they sat down at the desk expecting action every morning."
      },
      {
        id: 'masood-gf-7',
        lectureNumber: 7,
        title: 'EP 7: The True Nature of Market Liquidity & Algorithm Purpose',
        youtubeId: 'n2zXLzJs4bk',
        playlistType: 'godfather',
        shortSummary: 'Deep conceptual dive into why the Interbank Price Delivery Algorithm (IPDA) exists: not to trade, but to facilitate interbank settlement and harvest retail stop liquidity.',
        keyTakeaways: [
          'Retail textbooks teach support and resistance so liquidity accumulates in predictable zones.',
          'Smart money requires counter-party volume: to buy billions, they must trigger billions of retail sell stops.',
          'Every swing high is Buy-Side Liquidity (BSL); every swing low is Sell-Side Liquidity (SSL).'
        ],
        coreRules: [
          'Always identify WHO is trapped before you enter the market.',
          'Enter when retail is getting stopped out, not when retail is getting excited.',
          'The algorithm moves price from one liquidity pool or imbalance to another.'
        ],
        tradingChecklist: [
          'Where are the resting stop losses on the 15M/1H chart?',
          'Has price swept that liquidity pool with a displacement rejection wick?',
          'Are we entering on the rebalance into the Fair Value Gap?'
        ],
        commonMistakes: [
          'Buying breakouts above resistance and selling breakdowns below support.',
          'Assuming price moves because of "buyers and sellers" rather than algorithmic pricing.'
        ],
        practicalExercise: 'Mark all obvious double tops and double bottoms on US100. Watch how often price pierces them by 5-15 handles and violently reverses.',
        animationType: 'seek_and_destroy',
        practitionerNote: "Mapping who is trapped before touching an order ticket keeps me on the right side of liquidity sweeps on NAS100, XAUUSDT, and BTCUSDT. Whenever I spot textbook horizontal resistance, clean equal highs, or a heavily watched retail trendline on a 15-minute chart, I assume resting buy stops and breakout orders sit stacked just above that line. Rather than clicking buy on the first tick above resistance, I set an alert past the equal highs and wait to see how 5-minute candle bodies react after clearing those stops. If price spikes 10 to 20 points above the double top on NAS100, absorbs the stop cluster, and immediately closes a strong bearish body back below the level leaving a Fair Value Gap, the trapped-buyer context aligns cleanly with a short entry. That sweep-and-reversal thesis is invalidated if consecutive 15-minute candle bodies close decisively above the swept highs and hold above on a retest, confirming genuine continuation rather than a raid. The execution trap traders fall into is buying obvious breakouts directly into resting Buy-Side Liquidity or tucking stop losses right behind clean equal lows where sweeps routinely hunt."
      },
      {
        id: 'masood-gf-8',
        lectureNumber: 8,
        title: 'EP 8: The Psychological Shift from Gambler to Business Operator',
        youtubeId: 'ItPxPAK0kLg',
        playlistType: 'godfather',
        shortSummary: 'The cognitive transformation required to transcend retail amateurism. Shifting from hope and fear to statistical expectancy and risk engineering.',
        keyTakeaways: [
          'A gambler asks: "How much money can I make on this trade?"',
          'A business operator asks: "What is my maximum defined risk if this trade fails?"',
          'Professional performance is evaluated across sample sizes of 50 to 100 trades, never 1 trade.'
        ],
        coreRules: [
          'Every trade must have an identical risk fraction (e.g. 1% or 0.5%).',
          'Maintain a minimum 1:2 or 1:3 risk-to-reward ratio on all setups.',
          'Review trading metrics every weekend: Win rate, Profit Factor, Average R.'
        ],
        tradingChecklist: [
          'Risk calculated to the dollar before clicking confirm?',
          'Trade setup logged in your Trading Journal before execution?',
          'Take-profit anchored to institutional liquidity, not an arbitrary dollar goal?'
        ],
        commonMistakes: [
          'Risking variable amounts (e.g. 1% on one trade, 5% on the next).',
          'Closing winning trades prematurely while letting losing trades run.'
        ],
        practicalExercise: 'Use a spreadsheet to compare hypothetical fixed +2.5R wins and −1R losses at an assumed 45% win rate: expectancy is +0.575R before costs. Then compare that assumption with a recorded sample; a small simulation does not establish future compounding or profitability.',
        practitionerNote: "Switching my mindset from chasing big single-day payouts to tracking 50-trade blocks of realized R-multiples cured my inconsistent sizing on NAS100, XAUUSDT, and BTCUSDT. A gambler looks at a 15-minute setup and asks how much money can be made before lunch, risking 3 percent on one click and 0.5 percent on the next depending on mood. As a disciplined operator, I keep risk fixed at exactly 0.5 percent per trade on prop accounts using MNQ micro contracts, anchor every target to the nearest opposing 1-hour liquidity pool at 1:2 or 1:3 minimum reward-to-risk, and log every entry and exit in my weekend spreadsheet. Even during a completely normal four-trade drawdown, keeping risk uniform ensures my account survives comfortably without threatening prop drawdown limits. My operating edge becomes invalid—and requires halting live execution immediately—if my weekend review shows inconsistent lot sizing, early exits on winners below 1R, or moving structural stops wider after entry. The execution trap traders fall into is cutting valid winners at +0.6R out of fear while letting broken trades hit full stop, destroying long-term expectancy."
      },
      {
        id: 'masood-gf-9',
        lectureNumber: 9,
        title: 'EP 9: The Godfather’s Charter – Lifetime Rules of the Sanctum',
        youtubeId: '616VJKUjwlk',
        playlistType: 'godfather',
        shortSummary: 'The grand capstone manifesto of the Sanctum. The 10 non-negotiable rules for lifelong longevity, wealth accumulation, and emotional mastery in financial markets.',
        keyTakeaways: [
          'Longevity is the ultimate edge: if you survive 3 years without blowing up, you will master the craft.',
          'Wealth compounds slowly in years, but is erased in 10 minutes of revenge trading.',
          'Master one asset, one killzone, one model, and one risk percentage.'
        ],
        coreRules: [
          'Rule 1: Preserve capital at all costs.',
          'Rule 2: Never trade without an HTF Draw on Liquidity.',
          'Rule 3: Respect the 00:00 NY Midnight Open.',
          'Rule 4: Execute only within defined Killzone windows.',
          'Rule 5: Maximum 2 trades per day.',
          'Rule 6: Never average down a losing position.',
          'Rule 7: Pay yourself weekly; withdraw profits from prop firms.',
          'Rule 8: Log every mistake with honesty.',
          'Rule 9: Physical fitness and sleep come before charts.',
          'Rule 10: The market will be here tomorrow. Never rush.'
        ],
        tradingChecklist: [
          'All 10 Sanctum Charter rules reviewed before session?',
          'Weekly withdrawal schedule established?',
          'Trading desk clean, organized, and free of distractions?'
        ],
        commonMistakes: [
          'Treating rules as optional suggestions when emotions spike.',
          'Re-depositing withdrawn profits back into risky schemes.'
        ],
        practicalExercise: 'Print or screenshot the 10 Sanctum Rules and place them beside your trading monitor.',
        bilingualNotes: 'Sanctum Charter ke 10 zaroori usool jo har kamyab trader ke liye lazmi hain.',
        practitionerNote: "Keeping these ten lifetime rules printed beside my NAS100 and XAUUSDT desk turns abstract discipline into daily guardrails that protect funded capital over years rather than weeks. In live execution, Rules 2 through 5 work together as a unified filter: I check the Daily Draw on Liquidity first, anchor intraday Premium and Discount to the 00:00 New York Midnight Open, restrict entries to the 08:30 to 11:30 New York killzone, and enforce a hard two-trade daily cap. Whenever two trades hit structural invalidation—defined clearly by a candle body closing beyond the entry Fair Value Gap and swing extreme—I lock my broker platform immediately rather than averaging down or switching to BTCUSDT at night to chase losses. Each Friday, logging every mistake honestly and withdrawing a portion of realized funded profits keeps my trading account grounded as a business rather than a scoreboard. This charter becomes invalid only when I treat any single rule as optional during an emotional spike. The execution trap traders fall into is mastering technical entries on NAS100, building steady profits for three weeks, and then violating Rules 5 and 6 during ten reckless minutes of over-leveraged tilt.",
        animationType: 'godfather_laws'
      }
    ]
  },
  {
    id: 'psychology',
    title: '5) Trading Psychology, Prop Risk & Execution',
    subtitle: 'Tilt Elimination, Prop Firm Capital Scaling, Gold (XAUUSD) & ICT Model 2022',
    badge: 'Psychology & Risk',
    description: 'Master the mental battleground and mathematical risk architecture of professional trading. Abdullah Masood teaches how to conquer revenge trading, manage prop firm evaluation drawdown limits, apply the 1% risk geometry, execute the ICT Model 2022 mechanical setup, trade Gold (XAUUSD) SMC dynamics, and maintain stoic consistency across losing streaks.',
    targetAudience: 'Traders who understand technical SMC concepts but blow prop firm evaluations due to over-trading, moving stops, revenge trading, or oversized lot allocation.',
    prerequisites: ['Knowledge of FVGs, Order Blocks, and Swing points', 'Active prop firm account or demo challenge', 'Honest commitment to discipline'],
    lecturesCount: 19,
    lectures: [
      {
        id: 'masood-psy-1',
        lectureNumber: 1,
        title: 'LEC 1: The Psychology of Professional Execution vs Retail FOMO',
        youtubeId: 'JK7pC6X8YT8',
        playlistType: 'psychology',
        shortSummary: 'Analyzing the neurological difference between an institutional executioner and a retail FOMO trader chasing candles.',
        keyTakeaways: [
          'FOMO is driven by the fear of missing out on easy money; institutional execution is driven by waiting for an edge.',
          'When price is printing large fast green candles, retail buys at the high while algorithms prepare to dump.',
          'Professional traders feel calmest when price is boring and waiting at their limit order.'
        ],
        coreRules: [
          'Never enter on a market order when price has already expanded away from the PD array.',
          'If you miss a move, celebrate that your analysis was right and wait for the next setup.',
          'The market presents 250 trading days a year; no single move matters.'
        ],
        tradingChecklist: ['Is price currently at a Discount/Premium FVG?', 'Are you feeling FOMO or calm patient discipline?'],
        commonMistakes: ['Entering at the top of a candle out of fear that price will never return.'],
        practicalExercise: 'Whenever you feel the urge to click FOMO, force yourself to wait 3 full minutes. Notice how the impulse fades.',
        practitionerNote: "Watching how differently I feel before a scheduled limit fill versus a frantic market chase on NAS100, XAUUSDT, and BTCUSDT taught me to treat urgency itself as a warning signal. Whenever price prints three wide green 1-minute candles straight off the 09:30 open and I feel a sudden spike of urgency to buy before the move runs away, my rule forces me to pause for three full minutes and mark the nearest Discount Fair Value Gap below current price. More often than not, NAS100 snaps back 25 to 40 points to rebalance that exact gap before resuming higher—rewarding patience with a tight 15-point structural stop inside the New York killzone rather than wide drawdown exposure. If price runs directly to the opposing 1-hour liquidity pool without ever tagging my resting limit order, the missed setup is invalidated immediately and I cancel the pending ticket without chasing. After the morning session, logging missed FOMO impulses in my journal helps separate good chart analysis from emotional clicking. The execution trap traders fall into is buying the top of an already-expanded impulse candle out of fear of missing out, providing exit liquidity just before routine rebalancing hits."
      },
      {
        id: 'masood-psy-2',
        lectureNumber: 2,
        title: 'LEC 2: Capital Preservation & Risk Modeling for Prop Firm Accounts',
        youtubeId: 'uXQ9GGFvpZ4',
        playlistType: 'psychology',
        shortSummary: 'Mathematical risk modeling tailored specifically to pass and retain funded prop firm accounts ($50K - $300K).',
        keyTakeaways: [
          'Prop firm rules are designed to fail gamblers: daily 4-5% max drawdown means 2% risk gives you only 2-3 mistakes.',
          'At 0.5% risk per trade, you can endure 8 consecutive losses and still have plenty of buffer to recover.',
          'Consistency over speed: taking 3 weeks to pass is infinitely better than blowing up in 1 day.'
        ],
        coreRules: [
          'Max risk per trade on prop firms: strictly 0.5% - 0.75%.',
          'Calculate contract size based on exact point stop: Risk $ / (Stop Points  $2 per micro).',
          'Lock daily loss limit at 2% in your trader dashboard.'
        ],
        tradingChecklist: ['Contract sizing verified with lot calculator?', 'Daily drawdown buffer calculated?'],
        commonMistakes: ['Treating demo challenge money as fake and over-leveraging.'],
        practicalExercise: 'Use the interactive Prop Drawdown Calculator to compute exact Micro contracts for a 25-point stop on a $100K evaluation.',
        practitionerNote: "Designing risk around prop-firm trailing and daily drawdown caps completely changed how I trade NAS100, XAUUSDT, and EURUSD challenges. On a standard $100,000 evaluation with a $4,000 daily loss limit and $8,000 maximum drawdown, risking 2 percent per trade leaves zero room for ordinary variance—two rough mornings can put an account on the ropes. By dropping my risk strictly to 0.5 percent ($500) per setup and expressing position size through MNQ micro contracts, a 25-point stop loss takes 10 MNQ ($2 per point per micro), allowing me to absorb multiple normal structural stop-outs while remaining calm inside the New York killzone. Before clicking confirm, I verify the exact tick value on XAUUSDT or BTCUSDT too, since contract multipliers differ across brokers, and I lock a hard 1.5 percent daily platform loss limit so tilt cannot touch the firm's daily breach line. After each session, I record exact contract count, risk percentage, and drawdown cushion in my trading journal. A prop trade thesis is invalidated immediately when a 5-minute candle body closes beyond the entry Fair Value Gap and swing extreme—I never widen a stop to protect ego. The execution trap traders fall into is treating demo challenge capital carelessly, sizing with Mini NQ contracts on tight stops and blowing trailing drawdown inside a single volatile morning.",
        animationType: 'prop_drawdown'
      },
      {
        id: 'masood-psy-3',
        lectureNumber: 3,
        title: 'LEC 3: How to Overcome Revenge Trading & Managing Losing Streaks',
        youtubeId: 'TJHl4nPq8R8',
        playlistType: 'psychology',
        shortSummary: 'Why losing streaks are a normal statistical reality in trading, and how to stop revenge trading from turning a normal 1% loss into a 10% catastrophe.',
        keyTakeaways: [
          'An assumed 60% win rate does not prevent consecutive losses. Their number and length vary across hypothetical samples; a 100-trade sample does not guarantee a particular losing streak.',
          'Revenge trading happens when the ego rejects the loss and seeks immediate retribution.',
          'The market has no memory of your previous trade; entering angrily destroys objective chart reading.'
        ],
        coreRules: [
          'Mandatory 30-minute walk away from the desk immediately following any loss.',
          'Maximum 2 losses in a single day: after 2 losses, the trading platform MUST be shut down.',
          'Never increase lot size after a loss.'
        ],
        tradingChecklist: ['Has 2-loss daily limit been respected?', 'Heart rate normal and mindset detached?'],
        commonMistakes: ['Instantly re-entering the opposite direction after getting stopped out.'],
        practicalExercise: 'Create a physical "Trading Kill Switch": when you hit 2 losses, unplug your secondary monitor and step outside.',
        practitionerNote: "Every major drawdown in my early trading logs on NAS100, XAUUSDT, and BTCUSDT started the same way: not from the first 0.5 percent stop-out, but from the emotional revenge click placed ninety seconds later. Even when a setup is clean inside the 09:30 to 11:30 New York killzone, three consecutive losses can happen purely through normal market variance or a sudden Seek and Destroy chop regime. Once my stop triggers, I force a mandatory thirty-minute timer away from the desk before re-evaluating the 15-minute chart, and I enforce a strict two-loss daily circuit breaker on every prop account to stay well clear of daily drawdown breaches. If a second trade hits structural invalidation—where a candle body closes cleanly through my entry Fair Value Gap—I shut down my execution terminal immediately, log both chart screenshots in my journal with honest emotional notes, and step outdoors until tomorrow's pre-market prep. Continuing to trade while frustrated invalidates my judgment completely because every minor 1-minute wiggle starts looking like an immediate recovery setup. The execution trap traders fall into is flipping direction angrily right after a stop-out or doubling MNQ contract size on trade two, turning a routine 1 percent red morning into a blown evaluation."
      },
      {
        id: 'masood-psy-4',
        lectureNumber: 4,
        title: 'LEC 4: The 1% Rule & Asymmetric Risk-to-Reward Geometry',
        youtubeId: 'VTU-MPH8xqk',
        playlistType: 'psychology',
        shortSummary: 'Explore hypothetical win rate and payout arithmetic: a 40% assumption with fixed +3R/−1R outcomes gives +0.6R expectancy before costs, not a promise of wealth or repeatable results.',
        keyTakeaways: [
          'Evaluate win rate, realized payout size and costs together; no one metric establishes profitability or controls the risk of a losing sequence.',
          'Illustrative ten-trade arithmetic: four +3R wins and six −1R losses total +6R before costs. This hypothetical 40% win rate example assumes fixed outcomes and is not a forecast or a verified trading record.',
          'Retail traders obsess over 90% win rates, which usually hide catastrophic -10R blowups.'
        ],
        coreRules: [
          'Minimum acceptable setup R:R is 1:2; preferred target is 1:3 or liquidity draw.',
          'Never move take-profit closer just to lock in small wins.',
          'Always move stop to breakeven only AFTER price reaches 50% of the target range.'
        ],
        tradingChecklist: ['Target liquidity provides at least 1:2.5 risk to reward?', 'Invalidation level clear and logical?'],
        commonMistakes: ['Cutting winners at 0.5R while letting losers hit full 1R stop.'],
        practicalExercise: 'Review your last 10 trades: recalculate what your PnL would be if you strictly enforced 1:2.5 R:R on every setup.',
        practitionerNote: "Thinking strictly in R-multiples rather than hit rates changed how I manage entries and exits on NAS100, XAUUSDT, and BTCUSDT. When I first started journaling, I felt pressured to win almost every trade, which pushed me to close solid setups at +0.6R the moment a single red 1-minute pullback candle printed. Checking my 50-trade journal blocks proved how damaging that habit was: cutting winners early while letting invalidations hit full -1R meant even a strong hit rate barely covered commissions and prop slippage. Now, before placing a limit order at a Discount Fair Value Gap inside the New York killzone, I verify that the nearest unmitigated opposing liquidity pool offers at least 1:2.5 or 1:3 reward-to-risk. I leave my stop anchored behind the sweep swing and avoid sliding it to breakeven until price breaks structure in my favor and passes 50 percent of the target range. A trade thesis is invalidated only if candle bodies close cleanly beyond the structural anchor, and every early manual exit is flagged in my post-session journal. The execution trap traders fall into is grabbing tiny nervous profits on strong runners while stubbornly holding losers hoping for recovery."
      },
      {
        id: 'masood-psy-5',
        lectureNumber: 5,
        title: 'LEC 5: Prop Firm Challenge Mechanics: Passing & Keeping Funded Accounts',
        youtubeId: 'K4vudSAPvs4',
        playlistType: 'psychology',
        shortSummary: 'The step-by-step roadmap to passing Phase 1, Phase 2, and successfully reaching the first payout without violating drawdown rules.',
        keyTakeaways: [
          'Phase 1 (8-10% target): aim for 4 clean 2R trades or 3 clean 3R trades.',
          'Phase 2 (5% target): reduce risk to 0.4% per trade to protect gains.',
          'Funded Stage: your only objective is a modest 2-3% gain to request your first payout and secure your refund.'
        ],
        coreRules: [
          'Do not trade during news releases that prop firms restrict.',
          'Close all open positions before the weekend to prevent gap risk.',
          'Keep your account balance buffer above the static trailing drawdown threshold.'
        ],
        tradingChecklist: ['Prop firm trading rules checked (news restriction, weekend hold)?', 'Daily drawdown buffer confirmed?'],
        commonMistakes: ['Treating the funded account with higher risk than the evaluation.'],
        practicalExercise: 'Design your prop firm game plan: write down max risk, target trades per week, and payout milestone goals.',
        practitionerNote: "Navigating Phase 1, Phase 2, and the funded stage across prop firms taught me that each stage requires lower ego and tighter risk rather than aggressive acceleration. During Phase 1 on NAS100 or XAUUSDT, keeping risk fixed at 0.5 percent per A-grade killzone setup means three clean 1:3 trades bring me to +4.5 percent without ever flirting with a 4 percent daily loss breach. Once Phase 1 passes, I drop size slightly to 0.35 or 0.4 percent in Phase 2 so there is zero pressure to gamble on B-minus setups just to finish faster. After reaching funded status, I verify every firm-specific restriction—especially news blackout rules around CPI, NFP, and FOMC, plus weekend-holding limits on BTCUSDT or forex pairs—and aim for a steady 2 to 3 percent buffer to secure my first payout and evaluation fee refund. I strictly wait for London or New York killzone sweeps rather than forcing early Asian entries, and any trade idea that breaches firm news windows, exceeds trailing drawdown tolerances, or lacks clear 15-minute body-close invalidation is immediately invalid. In my weekend journal, I track payout progress alongside rule compliance. The execution trap traders fall into is rushing Phase 1 in two days with oversized NQ contracts, then blowing their newly funded account on day three from the exact same reckless habit."
      },
      {
        id: 'masood-psy-6',
        lectureNumber: 6,
        title: 'LEC 6: Dealing with Trading Anxiety, Over-leveraging & Heart Rate Spikes',
        youtubeId: 'lCFm7VygXEE',
        playlistType: 'psychology',
        shortSummary: 'Physical and mental diagnostics of trading with too much size. How to eliminate anxiety by sizing down to your emotional comfort zone.',
        keyTakeaways: [
          'If your heart races or palms sweat when you are in a trade, your position size is mathematically too large.',
          'Trading anxiety occurs when the potential dollar loss threatens your lifestyle or ego.',
          'Size down until the dollar risk feels inconsequential, allowing edge to execute cleanly.'
        ],
        coreRules: [
          'If feeling nervous, cut contract size in half immediately.',
          'Trade Micro contracts (MNQ) instead of Mini (NQ) until you have 3 consecutive profitable months.',
          'Use set-and-forget bracket orders: stop loss and take profit attached upon entry.'
        ],
        tradingChecklist: ['Comfortable losing the exact dollar amount of the stop loss?', 'Bracket order confirmed?'],
        commonMistakes: ['Trading 5 NQ contracts when capital only supports 2 MNQ contracts.'],
        practicalExercise: 'Trade 1 Micro contract for 10 sessions regardless of account size, observing how calm and objective your analysis becomes.',
        practitionerNote: "Whenever I notice my heart rate rising or find myself staring anxiously at every tick on NAS100, XAUUSDT, or BTCUSDT, I treat that physical tension as proof that my position size is too big for my current mindset. On funded accounts, trading full Mini NQ contracts when my comfort zone fits two or three MNQ micro contracts turns normal 10-point retracements into emotional panics. Even a textbook liquidity sweep and Fair Value Gap inside the New York killzone fails psychologically if losing the stop feels painful enough to tempt me into cancelling my stop loss or closing early at +0.4R. Stepping down to 1 or 2 MNQ contracts—and limiting daily risk strictly to 0.5 percent well inside prop drawdown rules—immediately restores objective chart reading: I place the bracket order with both structural body-close stop and liquidity target pre-attached, let the 5-minute candle bodies play out, and review the outcome calmly in my evening journal. A session's execution readiness is invalidated the moment physical anxiety, sweating palms, or rushed breathing appears—if cutting size in half does not calm the nervous system, I flatten and switch to replay mode. The execution trap traders fall into is scaling up size to force bigger dollar days before their emotional tolerance matches the contract value."
      },
      {
        id: 'masood-psy-7',
        lectureNumber: 7,
        title: 'LEC 7: Trade Logging & The Daily Post-Mortem Journaling System',
        youtubeId: 'dPxTlSmjlK4',
        playlistType: 'psychology',
        shortSummary: 'How to conduct an institutional trade post-mortem. Why an unreviewed trade provides zero educational compounding.',
        keyTakeaways: [
          'A trading journal is the mirror that exposes your behavioral flaws.',
          'Record: Time of entry, HTF narrative, PD array used, initial R:R, emotional rating (1-10), and execution grade.',
          'Review every trade screenshot at the end of the week to identify recurring setup patterns.'
        ],
        coreRules: [
          'Log every trade before 5:00 PM on the day it occurred.',
          'Include both entry screenshot (before outcome) and exit screenshot (after outcome).',
          'Grade yourself on execution quality, NOT whether it was a green or red trade.'
        ],
        tradingChecklist: ['Trade screenshot captured at entry?', 'Trade entered into Trading Journal?'],
        commonMistakes: ['Only logging winning trades and hiding losing trades in shame.'],
        practicalExercise: 'Use the built-in Trading Journal in this platform to log 5 detailed trade analyses with entry screenshots.',
        practitionerNote: "Maintaining a disciplined post-session journal turned out to be the highest-leverage habit in my development across NAS100, XAUUSDT, and BTCUSDT. Before I logged screenshots systematically, every stop-out felt like random bad luck, and I kept repeating the exact same timing errors around the 09:30 cash open and the 12:00 lunch lull. Now, before 17:00 New York time each day, I save two annotated screenshots for every trade—one captured at the exact moment of limit placement showing the higher-timeframe Draw on Liquidity, killzone window, MNQ contract risk, and Fair Value Gap invalidation line, and a second screenshot after exit showing how price reacted around the structural stop or liquidity target. Alongside the chart images, I record my pre-trade emotional rating from 1 to 10, note whether DXY aligned cleanly, confirm no prop daily drawdown limits were pressured, and grade execution strictly on rule compliance rather than dollar outcome, verifying that my prop drawdown buffer remained intact. On Sunday evening, sorting my losing trades by category immediately exposes leaks like chasing expansions or trading before sweeps complete, helping sharpen Monday's focus. A journaling system becomes invalid the moment I cherry-pick winners, hide impulsive clicks, or skip logging embarrassing mistakes during red weeks. The execution trap traders fall into is taking hundreds of live trades without a post-mortem archive, repeating avoidable errors month after month."
      },
      {
        id: 'masood-psy-8',
        lectureNumber: 8,
        title: 'LEC 8: Developing the Patient Hunter Mentality – Waiting for the Setup',
        youtubeId: 'vXB9xEe_Y8s',
        playlistType: 'psychology',
        shortSummary: 'Trading like a sniper vs spraying machine-gun bullets. Learning the art of stalking the market without pressing buttons.',
        keyTakeaways: [
          'An apex predator waits patiently by the waterhole; it does not chase every animal in the jungle.',
          'Your job is not to trade every hour; your job is to execute ONLY when your criteria are 100% met.',
          'Being flat (cash) is an active, highly profitable trading position during chop.'
        ],
        coreRules: [
          'Wait for price to sweep external liquidity before looking for internal structure shifts.',
          'If no FVG is created during displacement, let the move go without entering.',
          'Average 3–5 high-probability trades per week; reject over-trading.'
        ],
        tradingChecklist: ['Did price reach your predetermined HTF key level?', 'Are you forcing a trade or stalking a setup?'],
        commonMistakes: ['Entering midway through an expansion because you haven’t taken a trade in 2 days.'],
        practicalExercise: 'Set TradingView price alerts at key PD arrays and close your chart until the alert triggers.',
        practitionerNote: "Replacing constant 1-minute chart staring with TradingView price alerts at higher-timeframe liquidity pools transformed my patience on NAS100, XAUUSDT, and BTCUSDT. During most hours of the trading week, price simply consolidates inside prior dealing ranges or grinds sideways between session extremes; watching every single 15-second tick during those quiet stretches wears down willpower until you invent setups that are not really there. Every morning after marking the Asian High, Asian Low, Previous Day High, Previous Day Low, and key 1-hour Fair Value Gaps, I place alerts right at those boundaries and minimize the chart window until an alert chimes inside the London or New York killzone. Even after an alert triggers, I wait patiently for a clean liquidity sweep and a 5-minute Market Structure Shift with body displacement leaving an imbalance, keeping risk fixed at 0.5 percent on MNQ micro contracts; if price slices through without displacement, breaks the structural anchor, or drifts past 11:30 New York time, the setup is invalid and I stay in cash. Logging alert-driven passes in my journal each evening proves how much prop trailing drawdown gets saved by waiting. The execution trap traders fall into is clicking buttons mid-range simply because two days passed without a setup."
      },
      {
        id: 'masood-psy-9',
        lectureNumber: 9,
        title: 'LEC 9: Trading Psychology Full Course (Hindi/Urdu Masterclass)',
        youtubeId: 'sqonZyWT_lc',
        playlistType: 'psychology',
        shortSummary: 'Comprehensive 2-hour masterclass by Abdullah Masood in Urdu/Hindi covering the full spectrum of psychological barriers and how to overcome them.',
        keyTakeaways: [
          'Trading mein sab se bari rukawat trader ka apna darr aur lalach (fear & greed) hota hai.',
          'Retail traders indicators ke peeche bhagte hain jabke smart money algorithms liquidity par focus karte hain.',
          'Consistent profitability ka raaz 90% psychology aur risk management hai, sirf 10% technical strategy hai.'
        ],
        coreRules: [
          'Jald-bazi mein trading na karein; har trade se pehle checklist verify karein.',
          'Nuqsan (loss) ko trading business ka normal expense tasleem karein.',
          'Rozana 2 se zyada trades mat lein.'
        ],
        tradingChecklist: ['Zehni sakoon aur checklist mukammal hai?', 'Risk 1% se kam hai?'],
        commonMistakes: ['Chhoti umar mein ameer hone ka khwab dekh kar bara lot size lagana.'],
        practicalExercise: 'Suno aur apnay daily routine mein 3 ahem psychological usool laagu karo.',
        bilingualNotes: 'Trader Abdullah Masood ka mukammal Trading Psychology Course (Urdu/Hindi).',
        practitionerNote: "Applying the core discipline principles from this full-length Urdu and Hindi masterclass across my live NAS100, XAUUSDT, and BTCUSDT sessions reinforced one truth: technical chart skills collapse completely the moment fear or greed overrides my daily checklist. Even when I clearly recognize a liquidity sweep and a clean 5-minute Fair Value Gap inside the New York killzone, hesitation born from a prior stop-out or greed born from a recent big win can distort execution. To keep emotions out of live prop-firm accounts, I enforce three simple guardrails every morning: first, I calculate fixed 0.5 percent risk using MNQ micro contracts before entering so no single loss threatens daily drawdown limits; second, I anchor invalidation strictly to a candle body close past the structural swing rather than moving stops wider; and third, I cap every session at two trades maximum and shut down the platform immediately afterward to log entry and exit screenshots in my journal. Whenever I feel urgency, anger, or euphoria at the desk—or spot choppy dual sweeps with no clear 15-minute direction—my trading readiness is invalid and I step away calmly to preserve mental clarity. The execution trap traders fall into is spending ninety percent of their study hunting secret indicators while neglecting the emotional discipline that governs every click."
      },
      {
        id: 'masood-psy-10',
        lectureNumber: 10,
        title: 'LEC 10: The Illusion of Easy Money – Demolishing Retail Get-Rich-Quick Traps',
        youtubeId: 'QYZSqUwezKM',
        playlistType: 'psychology',
        shortSummary: 'Exposing the fake lifestyle marketing of retail gurus and establishing a realistic 3-5 year trajectory to institutional wealth.',
        keyTakeaways: [
          'Renting supercars and flashing fake MT5 screenshots is guru marketing, not trading.',
          'True institutional traders compound 20%–40% annually on large 7-figure accounts.',
          'Trading gives freedom of time and location, but only after relentless discipline.'
        ],
        coreRules: [
          'Unfollow all signal channels, luxury lifestyle influencers, and get-rich schemes.',
          'Focus on developing skills that will generate income for the next 40 years.',
          'Measure your progress in disciplined habits, not short-term dollar balances.'
        ],
        tradingChecklist: ['Realistic expectations set for monthly returns (3%–8%)?', 'Independent charting verified?'],
        commonMistakes: ['Buying trading signals and expecting to become a millionaire without learning.'],
        practicalExercise: 'Calculate what a 5% monthly return compounds to over 3 years on a $100K prop firm account ($5K/mo payout).',
        practitionerNote: "Stripping away unrealistic get-rich-quick expectations changed how I approach every morning session on NAS100, XAUUSDT, and BTCUSDT. Social media feeds constantly showcase rented supercars and cherry-picked screenshots that tempt beginners into risking 10 percent per trade trying to flip a small deposit overnight. In reality, steady prop-firm operators focus on protecting a 4 percent daily drawdown limit, taking 0.5 percent risk per clean killzone setup using MNQ micro contracts, and aiming for modest, repeatable 3 to 6 percent monthly gains that compound safely over multi-year horizons. On live charts, that realistic pacing removes the desperation to force trades during sloppy lunch hours or pre-FOMC chop: if Tuesday offers zero clean liquidity sweeps and zero 5-minute Market Structure Shifts with displacement, staying flat feels effortless because I do not need today's session to pay rent. Any trade plan driven by an urgent daily dollar quota, copied from an unverified signal channel, or lacking clear candle-body invalidation past the reference Fair Value Gap is immediately invalid. Instead, I log only independent chart observations, exact killzone entries, structural stop levels, exact execution grades, and post-session reviews in my own journal every single evening right after market close. The execution trap traders fall into is over-leveraging small accounts to match social media fantasies, blowing prop challenge fees repeatedly instead of patiently building a durable multi-year craft inside regulated daily risk rules."
      },
      {
        id: 'masood-psy-11',
        lectureNumber: 11,
        title: 'LEC 11: The Psychology of Scaling: Moving from 1 Micro to 10 Mini Contracts',
        youtubeId: 'xxqAuZvdHUE',
        playlistType: 'psychology',
        shortSummary: 'How to scale position size incrementally without triggering emotional panic or cognitive dissonance.',
        keyTakeaways: [
          'Scaling too fast causes psychological shock: losing $50 feels fine, but losing $500 triggers revenge trading.',
          'Scale by adding 1 Micro contract at a time after every profitable 20-trade block.',
          'Always think in ticks, points, and R-multiples rather than dollar amounts.'
        ],
        coreRules: [
          'Only scale up when your account reaches a predefined profit milestone (e.g. +10% equity).',
          'If you experience a 3-loss drawdown, immediately scale back down by 1 unit.',
          'Hide the floating dollar PnL in your trading platform; display only points or R.'
        ],
        tradingChecklist: ['Scale threshold achieved over 20+ trade sample?', 'Floating PnL set to Points/Ticks?'],
        commonMistakes: ['Jumping directly from 1 Micro contract ($2/pt) to 1 Mini contract ($20/pt).'],
        practicalExercise: 'Switch your TradingView/Broker chart settings to show PnL in points instead of currency.',
        practitionerNote: "Scaling position size gradually across NAS100, XAUUSDT, and BTCUSDT taught me that the brain reacts to raw dollar swings far faster than chart structure changes. On MNQ micro contracts, losing $50 on a clean 25-point invalidation inside the New York killzone barely registers emotionally, allowing me to honor the structural stop and wait patiently for the next 15-minute setup. Jumping straight from 1 MNQ to 1 Mini NQ ($20 per point) multiplies that identical 25-point stop into $500—ten times the financial hit—which routinely triggers premature exits at +8 points or panic widening of stops when a pullback touches the entry Fair Value Gap. To scale safely on funded prop accounts without breaching daily drawdown buffers, I add just one micro contract at a time only after completing a full twenty-trade journal block with positive expectancy, clean liquidity-sweep entries, and strict rule compliance, and I display floating PnL strictly in points or R-multiples rather than currency. Every scale-up tier still relies on exact body-close invalidation past the swept swing extreme and disciplined post-session review. Any scale-up tier is invalidated immediately—forcing an automatic step back down by one micro unit—if a three-trade drawdown occurs, if prop rules feel close, or if emotional tension creeps into execution. The execution trap traders fall into is scaling lot size tenfold overnight after one lucky week."
      },
      {
        id: 'masood-psy-12',
        lectureNumber: 12,
        title: 'LEC 12: Cognitive Biases: Anchoring, Recency Bias & Confirmation Delusion',
        youtubeId: 'ETzV3I__uWg',
        playlistType: 'psychology',
        shortSummary: 'Dissecting the psychological biases that blind traders: anchoring to yesterday’s bias, recency bias after a big win, and confirmation bias.',
        keyTakeaways: [
          'Anchoring bias: remaining bullish on Tuesday simply because Monday was a giant rally.',
          'Recency bias: feeling invincible after 3 wins or feeling hopeless after 3 losses.',
          'Confirmation bias: hunting only for bullish tweets when your chart is screaming bearish.'
        ],
        coreRules: [
          'Start every trading day with a blank chart and objective HTF analysis.',
          'Treat today as a unique statistical event independent of yesterday.',
          'Actively search for what would INVALIDATE your trade idea before entering.'
        ],
        tradingChecklist: ['Have you identified the invalidation point?', 'Is bias grounded in today’s Midnight Open and PDH/PDL?'],
        commonMistakes: ['Refusing to flip bias when the market prints a clear Market Structure Shift.'],
        practicalExercise: 'Before entering a long setup, write down: "What would prove me wrong right now?"',
        practitionerNote: "Combating anchoring, recency bias, and confirmation delusion on NAS100, XAUUSDT, and BTCUSDT starts with clearing yesterday's drawings and asking what would prove my bias wrong before placing any order inside the New York killzone. On Tuesday mornings, after Monday prints a strong 150-point rally, anchoring bias easily tricks traders into buying blindly above the 00:00 New York Midnight Open even when the 1-hour chart has already swept Buy-Side Liquidity and shifted bearish. Likewise, recency bias after three consecutive green killzone sessions breeds overconfidence and oversized MNQ positions that threaten prop drawdown limits, while three consecutive 0.5 percent stop-outs can make an A-grade setup look terrifying right when discipline demands calm execution. Before clicking buy or sell, I write a single falsification line in my pre-market journal—for instance, a 15-minute candle body closing cleanly below the pre-market sweep low and entry Fair Value Gap invalidates longs—and I actively scan DXY and ES for contradicting evidence instead of hunting social media posts that agree with me. Any bias thesis becomes invalid the moment that predefined structural level breaks on a body-close basis, forcing me flat until fresh 15-minute structure prints and evening journal review completes. The execution trap traders fall into is ignoring clear invalidation candles on NAS100 or Gold because they already anchored their ego tightly to yesterday's trend direction."
      },
      {
        id: 'masood-psy-13',
        lectureNumber: 13,
        title: 'LEC 13: The Daily Routine: Pre-Market Preparation, Execution & Hard Stop Shutdown',
        youtubeId: 'ztJRS0OixHw',
        playlistType: 'psychology',
        shortSummary: 'The operational blueprint of a trading day: precise timelines for prep, execution window, and hard shutdown.',
        keyTakeaways: [
          '08:00 - 08:30 AM: News review & HTF bias determination.',
          '09:30 - 11:30 AM: Active execution window (Max 2 trades).',
          '11:30 AM: Complete platform shutdown. No trading during lunch or PM chop unless 1:30 PM macro aligns.'
        ],
        coreRules: [
          'Never trade past 11:30 AM if you are already green for the morning.',
          'Do not open charts at night to "check where price went" if you are not trading Asian session.',
          'Maintain clean boundaries between chart time and living your life.'
        ],
        tradingChecklist: ['Execution window active?', 'Platform shutdown alarm set for 11:30 AM?'],
        commonMistakes: ['Sitting at the charts all day and giving morning profits back to the market during lunch.'],
        practicalExercise: 'Set an automatic screen timer that locks your trading software at 11:45 AM NY time.',
        practitionerNote: "Enforcing a rigid daily schedule between 08:00 and 11:30 New York time eliminated my worst afternoon drawdown leaks on NAS100, XAUUSDT, and EURUSD. From 08:00 to 08:30, I check ForexFactory for Red Folder releases, mark the 00:00 Midnight Open, Asian High and Low, and Previous Day High and Low, and write my higher-timeframe Draw on Liquidity and exact structural invalidation level in my journal. During the 09:30 to 11:30 active killzone window, I restrict myself strictly to a maximum of two setups sized at 0.5 percent risk on MNQ micro contracts, anchored to clean liquidity sweeps and 5-minute Fair Value Gap body-close confirmations well within prop drawdown buffers. The moment the clock hits 11:30—or earlier if I hit a 2R morning target or my two-loss prop circuit breaker—I close my execution platform completely, log both entry and exit chart screenshots in my post-session archive, step away from the lunch-hour graveyard, and avoid checking BTCUSDT or index charts at night. Any trade idea outside my predefined killzone hours, or any impulse to reopen the broker terminal after hitting my morning shutdown alarm, is automatically invalid and flagged clearly as a daily schedule breach. The execution trap traders fall into is hanging around screens all afternoon after a strong morning, gifting hard-earned profits back during slow midday chop."
      },
      {
        id: 'masood-psy-14',
        lectureNumber: 14,
        title: 'LEC 14: How to Handle Green Days: Preventing Ego Expansion & Profit Gifting',
        youtubeId: 'iu0lxGiPPqw',
        playlistType: 'psychology',
        shortSummary: 'Why green days are more dangerous than red days. Overcoming the euphoria that leads to oversized bets and gifting profits back.',
        keyTakeaways: [
          'After a big +3R win, dopamine floods the brain, tricking you into thinking you "can read the future".',
          'Traders frequently give back their entire week’s profits in the final 30 minutes of a Friday session.',
          'A green day should end with quiet gratitude, not celebratory reckless gambles.'
        ],
        coreRules: [
          'One good trade = Day Over. Walk away and enjoy your life.',
          'Never use "house money" as an excuse to take lower quality setups.',
          'Every dollar in your account is YOUR money; protect it with equal rigor.'
        ],
        tradingChecklist: ['Target achieved? Platform closed? Zero additional trades entered?'],
        commonMistakes: ['Thinking "I have $500 profit today, I will risk $200 on this random move".'],
        practicalExercise: 'When you secure a winning trade today, instantly take a screenshot, log it, close your laptop, and go for a walk.',
        practitionerNote: "Protecting green days turned out to be just as critical for my funded prop accounts on NAS100, XAUUSDT, and BTCUSDT as surviving red streaks. Whenever I catch a clean +3R run during the 09:30 to 11:00 New York killzone on 0.5 percent MNQ risk, the immediate rush of confidence tempts me to treat morning gains as 'house money' and take a sloppy second or third setup around lunch. In reality, once NAS100 has already swept London liquidity and expanded toward its daily draw, afternoon price action frequently transitions into tight consolidation or choppy rebalancing that clips half of those morning profits back. My rule is simple: one clean 2R or 3R winner that satisfies my daily checklist ends my execution day on the spot. Before shutting the terminal, I take the exit screenshot, record exact R-multiple, structural stop placement, and rule compliance in my journal, lock my prop-firm account for the day, and step away from charts completely until tomorrow. Any trade entered solely because I already built a green buffer—without full higher-timeframe alignment, killzone timing, and clear 5-minute body-close invalidation—is invalid. The execution trap traders fall into is gifting an entire week of disciplined gains back in thirty overconfident Friday afternoon minutes."
      },
      {
        id: 'masood-psy-15',
        lectureNumber: 15,
        title: 'LEC 15: Over-Trading Detox: Rules to Take Only 3–5 High-Quality Setups Per Week',
        youtubeId: 'gTWxJDno9LI',
        playlistType: 'psychology',
        shortSummary: 'The mathematical and mental benefits of extreme selectivity. Why trading less leads directly to earning more.',
        keyTakeaways: [
          'Quality vastly outperforms quantity: 3 A+ trades per week at 1:3 R:R yields +6R to +9R net gain.',
          'Trading 5 times a day increases broker commissions, spread drag, and mental exhaustion.',
          'Institutional trading desks place small numbers of high-conviction orders.'
        ],
        coreRules: [
          'Maximum 1 trade per session, maximum 2 trades per day.',
          'Maximum 5 trades per calendar week.',
          'If a setup has any missing confluence, skip it without regret.'
        ],
        tradingChecklist: ['Is this setup an A+ with all confluences?', 'Weekly trade quota remaining?'],
        commonMistakes: ['Feeling like you "have to trade" every morning to justify your trading identity.'],
        practicalExercise: 'Commit to taking only 3 trades total for the entire upcoming week. Watch your average R:R skyrocket.',
        practitionerNote: "Capping my trading frequency to between three and five setups per week on NAS100, XAUUSDT, and BTCUSDT dramatically improved both my realized R-multiples and my peace of mind on prop accounts. When I used to take four or five trades every single morning, commissions, spreads, and low-quality mid-range stop-outs chewed straight into daily drawdown limits before the cleanest weekly moves even arrived. By setting a strict weekly quota of one trade per killzone session and no more than five trades Monday through Friday, every click suddenly carries weight: I naturally skip messy Asian consolidations, ignore questionable 1-minute gaps without higher-timeframe sweeps, and save my 0.5 percent MNQ bullets for pristine New York morning alignments where DXY confirms direction. Each evening before 17:00, logging passed setups alongside taken trades, emotional notes, and structural stops in my journal trains patience because I can see clearly how many marginal trades failed right after I passed on them, preserving weekly equity cleanly. Any trade missing a single item from my pre-entry checklist—such as a clear Draw on Liquidity, killzone timing, MNQ micro sizing, or defined candle-body invalidation past the Fair Value Gap—is invalid and skipped without any regret or hesitation. The execution trap traders fall into is treating daily button-clicking inside slow sessions as a job requirement rather than waiting selectively across days for A-grade higher-timeframe alignment inside clean killzones."
      },
      {
        id: 'masood-psy-16',
        lectureNumber: 16,
        title: 'LEC 16: ICT Model 2022: Everything You Need to Know (The Mechanical Execution Model)',
        youtubeId: 'z8ibY8MoVdM',
        playlistType: 'psychology',
        shortSummary: 'Complete mechanical breakdown of ICT Model 2022: Liquidity sweep, Market Structure Shift with energetic displacement, and Fair Value Gap limit entry.',
        keyTakeaways: [
          'Step 1: Liquidity Sweep (Price takes previous session high/low or key swing point).',
          'Step 2: Market Structure Shift (MSS) with displacement leaving behind a clean Fair Value Gap.',
          'Step 3: Limit order placed at the FVG (consequent encroachment 50% or discount/premium entry).',
          'Step 4: Stop loss placed above/below the swing high/low that created the sweep.',
          'Step 5: Target opposing liquidity pool (minimum 1:2 R:R).'
        ],
        coreRules: [
          'Never enter without energetic displacement body candles.',
          'The FVG must be formed within the Market Structure Shift impulse leg.',
          'Trade only during London (02:00-05:00 NY) or New York AM (08:30-11:00 NY) Killzones.'
        ],
        tradingChecklist: [
          'Key liquidity swept on 15M/5M chart?',
          'Market Structure Shift confirmed on 1M/5M?',
          'Clean Fair Value Gap printed with displacement?',
          'Limit order placed at FVG entry with predefined stop loss?'
        ],
        commonMistakes: [
          'Entering before the liquidity sweep occurs.',
          'Trading Model 2022 during lunch hour consolidation.'
        ],
        practicalExercise: 'Backtest 10 historical instances of Model 2022 on US100 (NASDAQ) 5-minute chart, recording entry precision and follow-through.',
        practitionerNote: "Executing the Model 2022 sequence mechanically on NAS100, XAUUSDT, and BTCUSDT gave my trading a single repeatable template inside the London and New York killzones. Instead of guessing reversals mid-swing, I wait for three consecutive steps in strict order: first, price must clearly sweep an older session high or low such as the Asian or London extreme; second, an opposing displacement leg must close a candle body beyond a key swing point to confirm a Market Structure Shift while leaving an open Fair Value Gap; and third, I rest a limit order at that Fair Value Gap inside Discount or Premium with my stop loss anchored behind the sweep swing at 0.5 percent prop risk. On NAS100 during the 09:50 to 10:10 macro window, waiting for step two's body close prevents almost every premature counter-trend catch. A Model 2022 setup is invalidated immediately if candle bodies close completely beyond the entry imbalance without rejecting or if no displacement Fair Value Gap formed during the shift. The execution trap traders fall into is entering before the liquidity sweep completes or trading the pattern during midday lunch chop."
      },
      {
        id: 'masood-psy-17',
        lectureNumber: 17,
        title: 'LEC 17: Mastering Execution Timing: London Open vs New York AM Killzone',
        youtubeId: 'fXw_Yt6St-U',
        playlistType: 'psychology',
        shortSummary: 'Deciding whether London Open or New York AM fits your lifestyle, personality, and asset focus (Forex vs Indices).',
        keyTakeaways: [
          'London Open (02:00 - 05:00 AM NY): Ideal for GBPUSD, EURUSD, and setting the daily high/low for FX.',
          'New York AM (08:30 - 11:00 AM NY): The premier session for US100, US500, US30, and Gold.',
          'Do NOT attempt to trade both London and New York every day; choose one session and specialize.'
        ],
        coreRules: [
          'Pick ONE session and align your sleep and life schedule to master it.',
          'If trading New York AM, mark London High and London Low as primary liquidity targets.',
          'Never trade the Asian session for US Stock Indices.'
        ],
        tradingChecklist: ['Session choice matched to asset?', 'London High/Low marked if trading NY AM?'],
        commonMistakes: ['Waking up exhausted after trading London and trying to trade NY open.'],
        practicalExercise: 'Analyze the last 5 days on US100: note how frequently the London session High or Low served as the draw on liquidity for NY AM.',
        practitionerNote: "Choosing one single trading session—either London Open for EURUSD and XAUUSDT or the New York AM Killzone for NAS100—and sticking to it consistently stabilized both my sleep and my prop-firm drawdown curve. Early on, I tried waking up at 02:30 New York time to trade London sweeps on Gold and then staying glued to the screen through 11:30 for NASDAQ cash opens. By 09:30, mental fatigue caused me to misread 5-minute candle closes, overlook DXY divergence, and force impulsive clicks inside opening-bell volatility. Specializing exclusively in the 08:30 to 11:30 New York AM Killzone lets me sleep properly, inspect ForexFactory at 07:45, mark the London High and Low as clear liquidity references, size MNQ micro positions cleanly at 0.5 percent risk, and sit patiently for the 09:30 sweep and 5-minute Fair Value Gap entry with clear body-close invalidation. After 11:30, I log my session screenshots in my trading journal and shut down the terminal. Any trade triggered outside my chosen killzone—or entered while sleep-deprived after watching late-night BTCUSDT charts—is invalid by rule and logged as a discipline error if taken. The execution trap traders fall into is trying to catch every global session around the clock, arriving exhausted to their highest-volume window."
      },
      {
        id: 'masood-psy-18',
        lectureNumber: 18,
        title: 'LEC 18: Risk Management Rules for Volatile Geopolitical Markets',
        youtubeId: 'snc-uFXa7dc',
        playlistType: 'psychology',
        shortSummary: 'Navigating unexpected headlines, wars, emergency rate hikes, and flash crashes without blowing your account.',
        keyTakeaways: [
          'During geopolitical escalations, spreads widen, liquidity dries up, and gaps occur without warning.',
          'Stop orders can slip severely during extreme volatility; position size must be reduced by 50%.',
          'Staying in cash during chaotic news events is an elite trading decision.'
        ],
        coreRules: [
          'Cut position sizing to 0.25% - 0.5% during major geopolitical uncertainty.',
          'Do not hold overnight positions when unpredictable news can break over the weekend.',
          'Always honor your initial stop loss; never widen stops expecting a quick recovery.'
        ],
        tradingChecklist: ['Geopolitical alert level assessed?', 'Position size adjusted for wider volatility?'],
        commonMistakes: ['Gambling on war or election headlines with full position size.'],
        practicalExercise: 'Review the chart of NASDAQ or Gold during the last major geopolitical shock, measuring wick lengths and slippage zones.',
        practitionerNote: "Studying how NAS100, XAUUSDT, and BTCUSDT behave during sudden geopolitical headlines, emergency central-bank commentary, or weekend escalation shocks taught me that standard stop-loss placement stops behaving normally when liquidity thins out. During acute headline spikes on Gold or index futures, bid-ask spreads can widen three to five times above normal, and market-if-touched stops routinely suffer severe negative slippage past the charted Fair Value Gap boundary—blowing through a prop firm's daily drawdown cap even when MNQ contract count looked safe on paper. Whenever unexpected geopolitical turmoil hits the tape, I cut standard 0.5 percent risk down to 0.25 percent on micro contracts or move completely to cash during the London and New York killzones until 15-minute candle bodies stabilize inside normal Average Daily Range behavior, and I flatten every position before Friday close to eliminate weekend gap exposure and overnight gaps. Any intraday setup is invalidated immediately if wide two-sided news wicks slice back and forth across session highs without respecting 15-minute imbalances or body-close structure, and I never widen stops hoping for recovery. Logging volatility observations and spread widths in my journal after each headline event reinforces that staying flat preserves funded prop capital across volatile weeks. The execution trap traders fall into is gambling on breaking headlines with full leverage, mistaking chaotic liquidity vacuums and wide broker spreads for clean directional trends."
      },
      {
        id: 'masood-psy-19',
        lectureNumber: 19,
        title: 'LEC 19: How to Trade Gold (XAUUSD) with ICT Smart Money Concepts',
        youtubeId: '1gy6PvUngZo',
        playlistType: 'psychology',
        shortSummary: 'Mastering the unique algorithmic characteristics of Gold: explosive liquidity sweeps, Asian range traps, and London/NY overlap setups.',
        keyTakeaways: [
          'Gold has higher pip volatility and spread dynamics than standard Forex pairs.',
          'Gold algorithms aggressively sweep Asian High and Low by 20–50 pips before the real London or NY expansion.',
          'London Fix (10:30 AM EST / 15:00 London) often creates aggressive algorithmic institutional volume in Gold.',
          'Dollar Index (DXY) inverse correlation: a bullish DXY usually pushes Gold down into discount FVGs.'
        ],
        coreRules: [
          'Never trade Gold without checking DXY directional bias.',
          'Always wait for an Asian Range liquidity sweep before considering Gold entries.',
          'Position size on Gold must be calculated carefully: 1 standard lot = $10 per pip / 10 cents per dollar move.'
        ],
        tradingChecklist: [
          'DXY directional bias determined?',
          'Asian High and Low clearly marked on XAUUSD chart?',
          'Has London or NY swept pre-market gold liquidity?',
          'Is stop loss outside the sweep wick?'
        ],
        commonMistakes: [
          'Trading Gold with the same lot size as EURUSD without accounting for high pip value.',
          'Chasing the initial breakout of the Asian range without waiting for the Judas fakeout.'
        ],
        practicalExercise: 'Observe 5 consecutive London sessions on Gold (XAUUSD). Measure how many pips price sweeps beyond the Asian High/Low before reversing.',
        bilingualNotes: 'Gold (XAUUSD) ko ICT aur Smart Money Concepts ke zariye trade karne ka tareeqa.',
        animationType: 'gold_smc',
        practitionerNote: "Trading Gold (XAUUSD and XAUUSDT) requires much wider breathing room for sweeps and stricter lot calculation than EURUSD or even slow index sessions. In my live logs, Gold routinely pierces the Asian High or Asian Low by 25 to 50 pips during the 02:30 London open or 08:30 New York overlap before reversing cleanly into a 5-minute Market Structure Shift and Fair Value Gap. Before entering any Gold setup, I verify DXY on the 1-hour chart to ensure dollar movement aligns inversely, and I size positions carefully using exact dollar-per-point risk so a wider structural stop behind the sweep wick stays strictly at 0.5 percent of my prop account. Around the 10:30 New York / 15:00 London Fix, rapid spikes frequently retest unmitigated 15-minute imbalances before continuing toward the Daily Draw on Liquidity. A Gold setup is invalidated immediately if a 15-minute candle body closes decisively through the opposite side of the swept Asian extreme or if DXY diverges sharply against the setup. The execution trap traders fall into is buying the initial Asian range breakout without waiting for the sweep, or applying Forex lot sizing to Gold and blowing daily drawdown on a normal $10 swing."
      }
    ]
  },
  {
    id: 'syndicate',
    title: '6) The SMC Syndicate - Live Mentorship Masterclasses',
    subtitle: '44 Live Sessions: Tape Reading, US100 NASDAQ Execution, CPI/NFP Tactics & Silver Bullet Drills',
    badge: 'Live Mentorship',
    description: 'The monumental 44-session live mentorship archive by Trader Abdullah Masood. Step inside the live trading desk and watch real-time order flow analysis on US100 (NASDAQ), US500 (ES), and Gold. Experience live tape reading through 09:30 AM cash opens, navigate high-impact CPI/NFP news releases, spot real-time SMT divergences, master Silver Bullet macro windows, and drill the mechanical execution blueprint.',
    targetAudience: 'Intermediate and advanced traders who want to see SMC theory applied live on dynamic, moving candlestick tape with real-time commentary.',
    prerequisites: ['Foundations of PD Arrays & Liquidity Pools', 'Understanding of TradingView New York timezone', 'Ability to execute limit orders swiftly'],
    lecturesCount: 44,
    lectures: [
      {
        id: 'masood-syn-1',
        lectureNumber: 1,
        title: 'SESSION 1: Live Trading US100 / NASDAQ SMC ICT Concepts (Cash Open Precision)',
        youtubeId: 'oDhu4WzlPBM',
        playlistType: 'syndicate',
        shortSummary: 'Opening session of The SMC Syndicate: live tape reading through the 09:30 AM New York opening bell on NASDAQ futures.',
        keyTakeaways: [
          'The 09:30 AM bell unleashes institutional liquidity; price often violently tests pre-market levels.',
          'Do not trade the first 5 minutes (09:30 - 09:35 AM); let the opening range print.',
          'Watch for Judas Swing manipulation: a quick run into pre-market low before an explosive bullish rally.'
        ],
        coreRules: [
          'Wait for the first 5-minute candle to close before confirming direction.',
          'Identify whether the 00:00 Midnight Open is above or below current price.',
          'Target the opposing session liquidity pool.'
        ],
        tradingChecklist: ['09:30 AM bell passed?', 'First 5-minute range established?', 'Pre-market sweep confirmed?'],
        commonMistakes: ['Market-buying at 09:30:01 AM and getting caught in opening auction slippage.'],
        practicalExercise: 'Watch tomorrow’s 09:30 AM open on US100 without placing a trade. Note the high and low printed between 09:30 and 09:35 AM.',
        animationType: 'tape_reading'
      },
      {
        id: 'masood-syn-2',
        lectureNumber: 2,
        title: 'SESSION 2: Live US100 Tape Reading – Identifying the True Judas Swing vs Expansion',
        youtubeId: '3iuxHmbFubs',
        playlistType: 'syndicate',
        shortSummary: 'Real-time demonstration of how algorithms stage fakeouts to trick retail breakout traders into traps before expanding in the true direction.',
        keyTakeaways: [
          'Judas Swing is engineered manipulation to gather liquidity.',
          'A bullish day Judas Swing will push price DOWN into discount below Midnight Open.',
          'Look for displacement back above the swing low with a 1-minute FVG.'
        ],
        coreRules: ['If bias is bullish, sell-offs below Midnight Open are buying opportunities, not shorts.'],
        tradingChecklist: ['Judas swing completed into key discount array?'],
        commonMistakes: ['Shorting into the Judas swing low.'],
        practicalExercise: 'Label the Judas Swing on 5 historical US100 daily charts.'
      },
      {
        id: 'masood-syn-3',
        lectureNumber: 3,
        title: 'SESSION 3: New York AM Open Execution – 09:30 AM Opening Bell Momentum',
        youtubeId: 'OkYlQsJ5qMU',
        playlistType: 'syndicate',
        shortSummary: 'Executing precision entries during the 09:30 - 10:00 AM momentum window following structural displacement.',
        keyTakeaways: ['High volume momentum provides fast target fills when aligned with HTF bias.'],
        coreRules: ['Risk strictly capped at 1% of equity.'],
        tradingChecklist: ['Displacement candle has volume and body dominance?'],
        commonMistakes: ['Chasing runaway price without waiting for the FVG retest.'],
        practicalExercise: 'Log 5 trades executed between 09:35 and 10:00 AM.'
      },
      {
        id: 'masood-syn-4',
        lectureNumber: 4,
        title: 'SESSION 4: Live Order Flow & Reading Displacement Gaps on the 1-Minute Chart',
        youtubeId: 'UVJEYZ_85ec',
        playlistType: 'syndicate',
        shortSummary: 'Zooming into the 1-minute chart for surgical entry timing while maintaining 15-minute structural alignment.',
        keyTakeaways: ['1-minute charts show the internal rebalance into Fair Value Gaps before 15-minute candles close.'],
        coreRules: ['Never trade the 1-minute chart without 15-minute structural bias.'],
        tradingChecklist: ['15-minute narrative clear? 1-minute FVG marked?'],
        commonMistakes: ['Getting lost in 1-minute noise.'],
        practicalExercise: 'Practice marking 1M FVGs inside a 15M discount zone.'
      },
      {
        id: 'masood-syn-5',
        lectureNumber: 5,
        title: 'SESSION 5: Navigating Pre-Market High & Low Sweeps with the 15-Minute Narrative',
        youtubeId: 'kZKW2zIJSds',
        playlistType: 'syndicate',
        shortSummary: 'Using pre-market high (PMH) and pre-market low (PML) as prime liquidity magnets during New York morning session.',
        keyTakeaways: ['PMH and PML are retail stop havens. When price sweeps them, watch for instant reversal signals.'],
        coreRules: ['Mark PMH and PML at 09:25 AM NY time every day.'],
        tradingChecklist: ['PMH/PML marked on chart? Sweep confirmed with wick?'],
        commonMistakes: ['Treating PMH sweep as a breakout continuation.'],
        practicalExercise: 'Observe how often US100 sweeps PML before rallying.'
      },
      {
        id: 'masood-syn-6',
        lectureNumber: 6,
        title: 'SESSION 6: Live Trade Execution: Catching the Institutional Liquidity Run',
        youtubeId: '08psvfEGFKM',
        playlistType: 'syndicate',
        shortSummary: 'Executing live trade with limit orders as price accelerates toward previous day high.',
        keyTakeaways: ['Liquidity runs are swift; profit taking must be planned before the candle reaches the target.'],
        coreRules: ['Take partial profits at key intermediate highs/lows.'],
        tradingChecklist: ['Take profit order resting at liquidity pool?'],
        commonMistakes: ['Greedily holding for extra points after the draw is reached.'],
        practicalExercise: 'Set an automatic limit exit at the exact PDH price.'
      },
      {
        id: 'masood-syn-7',
        lectureNumber: 7,
        title: 'SESSION 7: Reading Volume Imbalances vs Fair Value Gaps in Real-Time',
        youtubeId: 'pEq0wZHcm-8',
        playlistType: 'syndicate',
        shortSummary: 'Live visual identification of Volume Imbalances (wicks overlap but candle bodies do not) vs 3-candle Fair Value Gaps.',
        keyTakeaways: ['Volume imbalances represent micro-gaps where price was delivered with extreme speed.'],
        coreRules: ['Treat volume imbalances as sensitive institutional magnets.'],
        tradingChecklist: ['Volume imbalance clearly identified between candle bodies?'],
        commonMistakes: ['Confusing a standard gap with a volume imbalance.'],
        practicalExercise: 'Find 3 volume imbalances on today’s 5M US100 chart.',
        animationType: 'volume_imbalance'
      },
      {
        id: 'masood-syn-8',
        lectureNumber: 8,
        title: 'SESSION 8: High-Probability Silver Bullet Trades between 10:00 AM - 11:00 AM',
        youtubeId: 'oS2O7VsGMDw',
        playlistType: 'syndicate',
        shortSummary: 'Mastering the ICT Silver Bullet window (10:00 - 11:00 AM NY) for quick 20–40 point algorithmic runs on US100.',
        keyTakeaways: ['The Silver Bullet macro window consistently delivers clean 1-minute and 5-minute FVGs with defined targets.'],
        coreRules: ['Look for trade execution strictly between 10:00 AM and 10:45 AM NY.'],
        tradingChecklist: ['Time is between 10:00 - 11:00 AM? Clear liquidity target identified?'],
        commonMistakes: ['Holding Silver Bullet trades into the 12:00 PM lunch dead zone.'],
        practicalExercise: 'Backtest the 10:00 - 11:00 AM window on NASDAQ for the last 10 trading days.'
      },
      {
        id: 'masood-syn-9',
        lectureNumber: 9,
        title: 'SESSION 9: Live Analysis of SMT Divergence between NQ and ES at Key Inflection Levels',
        youtubeId: 'LBztXqV8MJs',
        playlistType: 'syndicate',
        shortSummary: 'Synchronized dual-chart tape reading: watching NQ fail to make a lower low while ES sweeps its low, confirming smart money accumulation.',
        keyTakeaways: ['SMT divergence is the most reliable footprint of institutional accumulation.'],
        coreRules: ['Never enter on SMT alone; wait for Market Structure Shift.'],
        tradingChecklist: ['NQ and ES charts open side-by-side? SMT divergence confirmed?'],
        commonMistakes: ['Assuming both indices must always move identically.'],
        practicalExercise: 'Set up a 2-chart layout on TradingView with NQ on the left and ES on the right.',
        animationType: 'smt_divergence'
      },
      {
        id: 'masood-syn-10',
        lectureNumber: 10,
        title: 'SESSION 10: Managing Running Positions: Partial Take Profits vs Trail to Breakeven',
        youtubeId: 'IGx6vNe0ajk',
        playlistType: 'syndicate',
        shortSummary: 'Professional position management: taking 50% off at +2R, moving stop to breakeven, and letting the runner hit the macro target.',
        keyTakeaways: ['Locking in profits protects realized gains and helps reduce trade stress.'],
        coreRules: ['Move stop to breakeven only after the first structural high/low is cleared.'],
        tradingChecklist: ['Partial take profit executed at 2R? Stop loss trailed to BE?'],
        commonMistakes: ['Moving stop to breakeven too early and getting wick-stopped before the real expansion.'],
        practicalExercise: 'Simulate a 50% partial take-profit strategy across your next 5 backtested trades.'
      },
      {
        id: 'masood-syn-11',
        lectureNumber: 11,
        title: 'SESSION 11: Live Tape Reading in Low-Volume Consolidations – Why Staying Flat is Winning',
        youtubeId: 'OQ7fq6j9HiE',
        playlistType: 'syndicate',
        shortSummary: 'Recognizing when algorithms are in accumulation mode and avoiding death by a thousand cuts in tight ranges.',
        keyTakeaways: ['Consolidation is designed to bleed retail traders through chop and commission fees.'],
        coreRules: ['If the 15M range is less than 30 points on US100, stay flat.'],
        tradingChecklist: ['Is price consolidating inside an old dealing range? If yes, DO NOT TRADE.'],
        commonMistakes: ['Trying to scalp 5 points in a choppy 15-point box.'],
        practicalExercise: 'Identify consolidating days on US100 and note how staying flat preserved your capital.'
      },
      {
        id: 'masood-syn-12',
        lectureNumber: 12,
        title: 'SESSION 12: Dissecting the 00:00 NY Midnight Open as the Equilibrium Dividing Line',
        youtubeId: 'vXleg1ZG5dA',
        playlistType: 'syndicate',
        shortSummary: 'The institutional mathematical significance of the 00:00 Midnight Open price as the benchmark for premium vs discount.',
        keyTakeaways: ['Above Midnight Open = Premium (Look for shorts or distribution). Below Midnight Open = Discount (Look for longs or accumulation).'],
        coreRules: ['Never buy when price is deep in Premium on a bullish day; wait for a retracement below Midnight Open.'],
        tradingChecklist: ['Is price below Midnight Open for longs?'],
        commonMistakes: ['Buying above Midnight Open at the top of an expansion.'],
        practicalExercise: 'Draw the Midnight Open on every chart for the past week and observe candle wicks below it.'
      },
      {
        id: 'masood-syn-13',
        lectureNumber: 13,
        title: 'SESSION 13: Live US100 Bearish Order Block Mitigation & Sell-Off Continuation',
        youtubeId: 'RrZenoy0Qa4',
        playlistType: 'syndicate',
        shortSummary: 'Live short execution on NASDAQ following bearish order block mitigation after a buy-side liquidity sweep.',
        keyTakeaways: ['A bearish order block is validated when price aggressively breaks structure downward leaving an FVG.'],
        coreRules: ['Place limit order at the open of the up-close candle (order block).'],
        tradingChecklist: ['Order block validated with displacement? Stop above the OB high?'],
        commonMistakes: ['Calling any green candle an order block without displacement.'],
        practicalExercise: 'Mark the last 3 valid Bearish Order Blocks on US100 15M chart.'
      },
      {
        id: 'masood-syn-14',
        lectureNumber: 14,
        title: 'SESSION 14: Reading Algorithmic Repricing During Red Folder CPI & PPI Release',
        youtubeId: 'fClQc4hTMtA',
        playlistType: 'syndicate',
        shortSummary: 'Watching 08:30 AM CPI release live: observing the 3-phase news cycle (Liquidity Purge -> Structure Shift -> True Trend).',
        keyTakeaways: ['Phase 1 is a violent dual-sided stop hunt. Phase 2 creates structural clarity. Phase 3 offers the clean entry.'],
        coreRules: ['Never enter during the first 60 seconds of a high-impact news release.'],
        tradingChecklist: ['News released? Has the initial knee-jerk spike settled?'],
        commonMistakes: ['Gambling on CPI numbers with market orders.'],
        practicalExercise: 'Review CPI session charts from last month; observe the entry at the 09:35 AM retracement.'
      },
      {
        id: 'masood-syn-15',
        lectureNumber: 15,
        title: 'SESSION 15: Live Trading & Teaching US100 – Structural Shift After Liquidity Purge',
        youtubeId: 'hq_fptV4fyw',
        playlistType: 'syndicate',
        shortSummary: 'Comprehensive live trading lecture on US100: tracking price from pre-market purge to energetic 1-minute market structure shift.',
        keyTakeaways: ['A true structural shift must close beyond the swing point with candle body authority.'],
        coreRules: ['Wicks do the damage (sweep), bodies tell the story (trend).'],
        tradingChecklist: ['Candle body closed beyond the swing point? FVG printed?'],
        commonMistakes: ['Treating a wick break as a confirmed structure shift.'],
        practicalExercise: 'Measure the body-to-wick ratio of the breakout candle.'
      },
      {
        id: 'masood-syn-16',
        lectureNumber: 16,
        title: 'SESSION 16: Live US500 & US100 Correlation: When ES Leads and NQ Follows',
        youtubeId: '4eNcht0i3Xo',
        playlistType: 'syndicate',
        shortSummary: 'Intermarket dynamics: understanding how S&P 500 (ES) institutional volume leads NASDAQ (NQ) during major market inflections.',
        keyTakeaways: ['ES represents the broader market; when ES makes a strong shift, NQ tech heavyweights follow with amplified volatility.'],
        coreRules: ['Always confirm that ES and NQ are not diverging negatively before scaling in.'],
        tradingChecklist: ['ES and NQ directionally aligned?'],
        commonMistakes: ['Ignoring ES and trading NQ in isolation.'],
        practicalExercise: 'Compare the percentage move of NQ vs ES on the next trend day.'
      },
      {
        id: 'masood-syn-17',
        lectureNumber: 17,
        title: 'SESSION 17: Live Institutional Entry Drills: Limit Orders vs Stop Limit Precision',
        youtubeId: 'O1oxAnOcycA',
        playlistType: 'syndicate',
        shortSummary: 'Mastering execution order types to eliminate slippage and ensure maximum reward-to-risk geometry.',
        keyTakeaways: ['Limit orders at FVG consequent encroachment aim for a defined fill price, though fills are not guaranteed.'],
        coreRules: ['Never use market orders during active expansions.'],
        tradingChecklist: ['Limit order placed inside the FVG?'],
        commonMistakes: ['Using market orders and suffering 5-10 handles of slippage.'],
        practicalExercise: 'Execute 10 practice orders on a demo account using limit orders only.'
      },
      {
        id: 'masood-syn-18',
        lectureNumber: 18,
        title: 'SESSION 18: Recognizing Seek & Destroy Days Live – Protecting Capital in Dual Sweeps',
        youtubeId: 'TgKzz2zhT00',
        playlistType: 'syndicate',
        shortSummary: 'Real-time diagnostic of a Seek & Destroy profile: algorithm sweeps the high, sweeps the low, and returns to center.',
        keyTakeaways: ['Seek & Destroy days occur before major central bank rate decisions or after massive trend days.'],
        coreRules: ['If price sweeps both Asian High and Asian Low without follow-through, STOP TRADING.'],
        tradingChecklist: ['Dual-sided sweep detected without expansion? If yes, shut down desk.'],
        commonMistakes: ['Re-entering after getting stopped on both sides.'],
        practicalExercise: 'Study the Seek & Destroy Trap Simulator in the interactive demonstrator tab.',
        animationType: 'seek_and_destroy'
      },
      {
        id: 'masood-syn-19',
        lectureNumber: 19,
        title: 'SESSION 19: The 08:30 AM News Reversal Setup: Fading Initial Knee-Jerk Algorithmic Moves',
        youtubeId: '9Zxfq0As4tU',
        playlistType: 'syndicate',
        shortSummary: 'How algorithms run retail stops on medium-tier news at 08:30 AM, creating the optimal Judas swing for 09:30 AM cash open.',
        keyTakeaways: ['The 08:30 AM news spike frequently creates the high or low of the day.'],
        coreRules: ['Fade the news spike ONLY after an MSS confirms the reversal.'],
        tradingChecklist: ['08:30 AM spike swept liquidity? MSS confirmed on 5M?'],
        commonMistakes: ['Jumping into the initial spike candle.'],
        practicalExercise: 'Observe 5 news days: measure how often the 08:30 AM spike high/low holds as the daily extreme.'
      },
      {
        id: 'masood-syn-20',
        lectureNumber: 20,
        title: 'SESSION 20: Optimal Trade Entry (OTE 62%-79%) Applied Live on NASDAQ Futures',
        youtubeId: 'BI77I22GZMU',
        playlistType: 'syndicate',
        shortSummary: 'Anchoring Fibonacci retracement from swing low to swing high to pinpoint the 62%, 70.5%, and 79% institutional sweet spot.',
        keyTakeaways: ['OTE aligns mathematical Fibonacci retracement with institutional Fair Value Gaps.'],
        coreRules: ['Look for confluence between the 70.5% level and an unmitigated FVG.'],
        tradingChecklist: ['Fib drawn correctly from displacement low to high? FVG resting in OTE zone?'],
        commonMistakes: ['Drawing Fibonacci across minor consolidation wicks.'],
        practicalExercise: 'Configure your TradingView Fibonacci tool with 0.62, 0.705, and 0.79 levels.'
      },
      {
        id: 'masood-syn-21',
        lectureNumber: 21,
        title: 'SESSION 21: High-Resistance Liquidity Runs (HRLR) vs Low-Resistance Liquidity Runs (LRLR)',
        youtubeId: 'XyS0614-64Q',
        playlistType: 'syndicate',
        shortSummary: 'Identifying when price will glide effortlessly through clean swing points (LRLR) vs chopping painfully through layered structures (HRLR).',
        keyTakeaways: ['LRLR occurs when price attacks clean double tops/bottoms or equal highs; runs are fast and explosive.'],
        coreRules: ['Only trade setups that target Low-Resistance Liquidity Pools.'],
        tradingChecklist: ['Draw on liquidity is clean equal highs or a single prominent swing?'],
        commonMistakes: ['Trading into high-resistance messy price action.'],
        practicalExercise: 'Scan the daily chart of US100 for equal highs (EQH); mark the speed of price delivery when approaching them.'
      },
      {
        id: 'masood-syn-22',
        lectureNumber: 22,
        title: 'SESSION 22: Identifying the Institutional Draw on Liquidity on the 1-Hour Chart',
        youtubeId: '4rsOhLxgGeE',
        playlistType: 'syndicate',
        shortSummary: 'The anchor of all daily bias: mapping the 1-hour and 4-hour draw on liquidity before executing on 1-minute and 5-minute charts.',
        keyTakeaways: ['The algorithm always has a magnet: an unmitigated FVG or major liquidity pool on the 1H/4H chart.'],
        coreRules: ['Never take a lower-timeframe trade that opposes the 1-Hour Draw on Liquidity.'],
        tradingChecklist: ['1-Hour Draw on Liquidity identified and marked?'],
        commonMistakes: ['Trading 1-minute patterns in a vacuum without HTF direction.'],
        practicalExercise: 'Every morning at 08:00 AM, state the 1-Hour Draw on Liquidity in a single sentence.'
      },
      {
        id: 'masood-syn-23',
        lectureNumber: 23,
        title: 'SESSION 23: Live Trading Tape Reading: Spotting Failed Breakouts & Trapped Retail',
        youtubeId: 'P4_Fyxlhr4k',
        playlistType: 'syndicate',
        shortSummary: 'Watching breakout traders get trapped at resistance and profiting from the swift reversal liquidation cascade.',
        keyTakeaways: ['Trapped breakout traders provide fuel for smart money reversals.'],
        coreRules: ['Wait for the breakout candle to wick out and close back inside the range.'],
        tradingChecklist: ['Breakout failed? Retail stop runs confirmed?'],
        commonMistakes: ['Believing retail breakout patterns.'],
        practicalExercise: 'Log 3 instances of failed breakouts on the 5-minute chart.'
      },
      {
        id: 'masood-syn-24',
        lectureNumber: 24,
        title: 'SESSION 24: Afternoon Session Tactics: Trading the 13:30 - 15:00 PM PM Killzone',
        youtubeId: 'OObNYp-Xq9I',
        playlistType: 'syndicate',
        shortSummary: 'How to trade the afternoon New York PM session after the lunch consolidation concludes.',
        keyTakeaways: ['The PM session often provides a clean continuation or a reversal into the day’s closing distribution.'],
        coreRules: ['Do not trade until 13:30 PM NY time; allow lunch algorithms to finish rebalancing.'],
        tradingChecklist: ['Time is past 13:30 PM? Morning high/low established?'],
        commonMistakes: ['Trading at 12:30 PM during algorithmic dead time.'],
        practicalExercise: 'Review the 13:30 - 15:00 PM move on US100 for the last 5 sessions.'
      },
      {
        id: 'masood-syn-25',
        lectureNumber: 25,
        title: 'SESSION 25: Live Multi-Timeframe Alignment: Weekly Profile to 1-Minute Execution',
        youtubeId: 'XsZw06IeyNY',
        playlistType: 'syndicate',
        shortSummary: 'Seamlessly aligning weekly candle expectation, daily candle PO3, 15-minute structural range, and 1-minute precision entry.',
        keyTakeaways: ['Fractality is a core concept traders study: 1-minute price action can mirror the same delivery structure seen on the weekly candle.'],
        coreRules: ['When the weekly candle is expanding, daily candles often form PO3 Judas swings before continuing in the weekly direction.'],
        tradingChecklist: ['Weekly profile bullish/bearish? Daily bias aligned? 1M entry confirmed?'],
        commonMistakes: ['Looking at 1-minute charts without checking daily candle direction.'],
        practicalExercise: 'Map a single trade from Weekly chart down to 1-Minute chart in your trade log.'
      },
      {
        id: 'masood-syn-26',
        lectureNumber: 26,
        title: 'SESSION 26: Live Trading Low-News AM Session & Interactive Q/A Masterclass',
        youtubeId: '1eag3ZrpiTE',
        playlistType: 'syndicate',
        shortSummary: 'Navigating trading days with zero economic news releases. How algorithms respect technical PD arrays with textbook perfection.',
        keyTakeaways: ['Low-news days are pristine for pure SMC technicals because there are no sudden news spikes.'],
        coreRules: ['Rely heavily on 15M FVGs and Midnight Open on low-news days.'],
        tradingChecklist: ['Economic calendar confirmed zero red folder news?'],
        commonMistakes: ['Expecting massive 200-point moves on days with zero economic catalysts.'],
        practicalExercise: 'Backtest low-news Tuesdays on US100; observe how cleanly price respects the first FVG.'
      },
      {
        id: 'masood-syn-27',
        lectureNumber: 27,
        title: 'SESSION 27: Tape Reading the Lunch Hour Dead Zone: Why Smart Money Steps Away',
        youtubeId: 'FBsFtk8ZVyg',
        playlistType: 'syndicate',
        shortSummary: 'Study the 12:00–13:15 lunch-window convention and compare recorded conditions with your written rules. This timing label does not establish a lower win rate or prove that every session is choppy.',
        keyTakeaways: ['Institutional traders take lunch; algorithmic liquidity drops by 70%, creating random erratic wicks.'],
        coreRules: ['STRICT RULE: Zero trades between 12:00 PM and 13:15 PM New York time.'],
        tradingChecklist: ['Is it lunch hour? If yes, close charts.'],
        commonMistakes: ['Giving back morning gains during lunch hour.'],
        practicalExercise: 'Check your historical journal: calculate your win-rate for trades entered between 12:00 PM and 1:00 PM.'
      },
      {
        id: 'masood-syn-28',
        lectureNumber: 28,
        title: 'SESSION 28: Live US100 Reversal: Combining SMT Divergence with Inversion FVG',
        youtubeId: 'zrTdeynF_h4',
        playlistType: 'syndicate',
        shortSummary: 'Advanced execution: using a failed Fair Value Gap (Inversion FVG) coupled with SMT divergence to catch a swift trend reversal.',
        keyTakeaways: ['When a bullish FVG fails and price displaces below it, it flips into an Inversion FVG resistance level.'],
        coreRules: ['Enter on the retest of the underside of the failed FVG.'],
        tradingChecklist: ['FVG invalidated with clean body close? SMT confirmed?'],
        commonMistakes: ['Continuing to buy an FVG that has already been blown through with heavy displacement.'],
        practicalExercise: 'Identify 2 Inversion FVGs on today’s chart.'
      },
      {
        id: 'masood-syn-29',
        lectureNumber: 29,
        title: 'SESSION 29: Daily Bias Validation: Checking Whether Previous Day High Was Target',
        youtubeId: 'l1WiOUUuB74',
        playlistType: 'syndicate',
        shortSummary: 'How to determine whether Previous Day High (PDH) or Previous Day Low (PDL) has been exhausted as a liquidity draw.',
        keyTakeaways: ['Once PDH is swept cleanly, the algorithm often retraces or enters consolidation for the remainder of the session.'],
        coreRules: ['Do not enter fresh longs after PDH has already been swept by 20+ handles unless HTF expansion is active.'],
        tradingChecklist: ['Has PDH/PDL already been swept today?'],
        commonMistakes: ['Buying at the absolute high of the day right after PDH has been swept.'],
        practicalExercise: 'Note price behavior on US100 in the 30 minutes following a PDH sweep.'
      },
      {
        id: 'masood-syn-30',
        lectureNumber: 30,
        title: 'SESSION 30: Live Market Maker Buy Model (MMBM) Identification from Origin to Curve',
        youtubeId: 'iCnnmcIHjXE',
        playlistType: 'syndicate',
        shortSummary: 'Real-time identification of a complete Market Maker Buy Model: original consolidation, sell-side delivery curve, smart money reversal, and buy-side curve.',
        keyTakeaways: ['Every stage of the MMBM mirrors its opposing side; old sell-side consolidations become buy-side targets.'],
        coreRules: ['Enter on the Smart Money Reversal (SMR) or the first Buy-Side Re-accumulation FVG.'],
        tradingChecklist: ['Original consolidation marked? Smart Money Reversal confirmed with MSS?'],
        commonMistakes: ['Trying to pick the absolute bottom before the Smart Money Reversal prints.'],
        practicalExercise: 'Trace out the MMXM Curve using the interactive demonstrator tab.',
        animationType: 'mmxm_curve'
      },
      {
        id: 'masood-syn-31',
        lectureNumber: 31,
        title: 'SESSION 31: Spotting Hidden Liquidity Pools Inside Old Consolidation Ranges',
        youtubeId: 'VpIWPUH4-4I',
        playlistType: 'syndicate',
        shortSummary: 'How algorithms target internal range liquidity (IRL) resting inside old weekly and daily consolidations.',
        keyTakeaways: ['Consolidations contain massive clusters of resting stops from swing traders holding positions.'],
        coreRules: ['Mark the 50% equilibrium level (Consequent Encroachment) of old multi-day consolidations.'],
        tradingChecklist: ['Internal range liquidity pool identified?'],
        commonMistakes: ['Assuming old consolidations are "dead zones" with no liquidity.'],
        practicalExercise: 'Find the midpoint (50%) of the previous week’s consolidation range.'
      },
      {
        id: 'masood-syn-32',
        lectureNumber: 32,
        title: 'SESSION 32: Live Execution Review: Analyzing Winner & Breakeven Trades with Precision',
        youtubeId: 'hmr3zLK-inw',
        playlistType: 'syndicate',
        shortSummary: 'In-depth review of live executions: dissecting why certain setups ran directly to target while others required breakeven exits.',
        keyTakeaways: ['A breakeven trade is a winning decision when market delivery shifts against the original thesis.'],
        coreRules: ['Never regret exiting at breakeven when market conditions deteriorate.'],
        tradingChecklist: ['Trade execution matched plan 100%?'],
        commonMistakes: ['Holding onto a deteriorating position out of stubborn pride.'],
        practicalExercise: 'Review your last 3 breakeven trades: did protecting capital save you from a full loss?'
      },
      {
        id: 'masood-syn-33',
        lectureNumber: 33,
        title: 'SESSION 33: Trading Friday Sessions: Weekly Range Completion & Profit Taking Traps',
        youtubeId: 'k-DZL4rSTq8',
        playlistType: 'syndicate',
        shortSummary: 'The anatomy of Friday trading: weekly range expansion completion, afternoon short-covering rallies, and avoiding profit gift-backs.',
        keyTakeaways: ['Friday morning often completes the weekly expansion; Friday afternoon is dominated by institutional profit-taking and book squaring.'],
        coreRules: ['Close all trades by 12:00 PM on Friday; do not trade Friday afternoon.'],
        tradingChecklist: ['Friday morning target achieved? Weekly trading book closed?'],
        commonMistakes: ['Trading Friday 2:00 PM and losing the entire week’s earnings.'],
        practicalExercise: 'Observe Friday afternoon price action: notice the erratic short-covering spikes.'
      },
      {
        id: 'masood-syn-34',
        lectureNumber: 34,
        title: 'SESSION 34: Live Tape Reading: When the Algorithm Reprices into Deep Discount',
        youtubeId: 'A3PYOeYsiqs',
        playlistType: 'syndicate',
        shortSummary: 'Recognizing when price dips below the 79% OTE level into deep discount order blocks before launching aggressive rallies.',
        keyTakeaways: ['Deep discount repricing shakes out weak longs before the true institutional markup begins.'],
        coreRules: ['Ensure higher timeframe narrative is ultra-bullish before buying deep discount wicks.'],
        tradingChecklist: ['Price in deep discount below 79% Fibonacci?'],
        commonMistakes: ['Panic-selling at the bottom of a deep discount retracement.'],
        practicalExercise: 'Mark deep discount order blocks on US100 1-Hour chart.'
      },
      {
        id: 'masood-syn-35',
        lectureNumber: 35,
        title: 'SESSION 35: The Institutional Dealing Range: Premium/Discount Equilibrium Live Rules',
        youtubeId: 'CaruIoC8oZI',
        playlistType: 'syndicate',
        shortSummary: 'Dividing any swing into upper 50% (Premium) and lower 50% (Discount) to ensure you always buy low and sell high.',
        keyTakeaways: ['Smart money sells in Premium and buys in Discount. Retail does the exact opposite.'],
        coreRules: ['Never initiate a long position in the Premium half of the dealing range.'],
        tradingChecklist: ['Is price below the 50% dealing range equilibrium for buys?'],
        commonMistakes: ['Buying near the range high because of strong bullish momentum.'],
        practicalExercise: 'Use the Gann 50% box to divide today’s dealing range into Premium and Discount.'
      },
      {
        id: 'masood-syn-36',
        lectureNumber: 36,
        title: 'SESSION 36: Live US100 Scalping: Exploiting 5-Minute Fair Value Gaps within Killzone',
        youtubeId: '-ndg5ZUCrzU',
        playlistType: 'syndicate',
        shortSummary: 'Fast-paced execution: capturing 15–25 handle quick scalps during peak New York Killzone algorithmic volatility.',
        keyTakeaways: ['5-minute FVGs during Killzones offer high probability, fast resolution scalping opportunities.'],
        coreRules: ['Take full profit at the first opposing swing high/low.'],
        tradingChecklist: ['5-minute FVG cleanly printed? Invalidation stop tight and defined?'],
        commonMistakes: ['Over-scalping and accumulating excessive transaction costs.'],
        practicalExercise: 'Execute 3 simulated 5M FVG scalps with 1:2 R:R.'
      },
      {
        id: 'masood-syn-37',
        lectureNumber: 37,
        title: 'SESSION 37: Real-Time SMT Identification Across NQ, ES, and YM (Dow Futures)',
        youtubeId: 'ugc8NT7wxU4',
        playlistType: 'syndicate',
        shortSummary: 'Triple-asset correlation: tracking NQ, ES, and Dow Futures (YM) simultaneously to catch the definitive institutional turn.',
        keyTakeaways: ['When all three indices show divergence (e.g. YM makes high, ES makes equal high, NQ fails), the reversal is 90% probable.'],
        coreRules: ['Trade the index with the cleanest structural displacement.'],
        tradingChecklist: ['Triple-index SMT verified?'],
        commonMistakes: ['Trading the weakest asset when looking for longs.'],
        practicalExercise: 'Add Dow Futures (YM1!) to your TradingView multi-chart layout.'
      },
      {
        id: 'masood-syn-38',
        lectureNumber: 38,
        title: 'SESSION 38: Live Trading NFP & FOMC Days: The 3-Phase Algorithmic Trap Dissection',
        youtubeId: 'zGJpv5DrPDs',
        playlistType: 'syndicate',
        shortSummary: 'Mastering Non-Farm Payrolls (NFP) and FOMC Rate Decision sessions: staying safe during the announcement and executing the Phase 3 trend.',
        keyTakeaways: ['FOMC 2:00 PM release causes violent whipsaws. The actual tradeable move begins at 2:30 PM during the press conference.'],
        coreRules: ['Stay completely flat from 1:55 PM to 2:25 PM on FOMC days.'],
        tradingChecklist: ['FOMC rate release passed? Press conference trend underway?'],
        commonMistakes: ['Gambling on the 2:00 PM interest rate release.'],
        practicalExercise: 'Study the FOMC Day 3-phase cycle in the interactive syllabus.'
      },
      {
        id: 'masood-syn-39',
        lectureNumber: 39,
        title: 'SESSION 39: Executing the Turtle Soup Pattern Live: Liquidity Sweep Without Follow-Through',
        youtubeId: 'oA9f0cxwTso',
        playlistType: 'syndicate',
        shortSummary: 'The classic ICT Turtle Soup setup: price pierces a 20-day high/low by a few handles, fails to displace, and snaps back aggressively.',
        keyTakeaways: ['Turtle Soup targets retail breakout traders who place buy-stop orders above old swing highs.'],
        coreRules: ['Enter on the close back inside the old high/low.'],
        tradingChecklist: ['False breakout confirmed? Close back inside the range?'],
        commonMistakes: ['Shorting into a genuine high-momentum breakout that has displacement body follow-through.'],
        practicalExercise: 'Identify 2 Turtle Soup patterns on US100 daily chart.'
      },
      {
        id: 'masood-syn-40',
        lectureNumber: 40,
        title: 'SESSION 40: Navigating Gap Days: New Week Opening Gap (NWOG) & New Day Opening Gap (NDOG)',
        youtubeId: 'jy_gyO5WMIk',
        playlistType: 'syndicate',
        shortSummary: 'How algorithms treat Sunday open gaps (NWOG) and 18:00 PM daily gaps (NDOG) as high-gravity magnets throughout the week.',
        keyTakeaways: ['NWOGs and NDOGs act as support/resistance levels even weeks after they are formed.'],
        coreRules: ['Mark the high, low, and 50% midpoint of the New Week Opening Gap on Sunday evening.'],
        tradingChecklist: ['NWOG marked on chart? Price interacting with gap midpoint?'],
        commonMistakes: ['Ignoring old opening gaps when analyzing current price levels.'],
        practicalExercise: 'Draw horizontal lines across the current week’s NWOG on US100.'
      },
      {
        id: 'masood-syn-41',
        lectureNumber: 41,
        title: 'SESSION 41: Live Tape Reading: How Algorithms Rebalance BPR (Balanced Price Ranges)',
        youtubeId: '_HiyY-W-46g',
        playlistType: 'syndicate',
        shortSummary: 'Understanding Balanced Price Ranges (BPR): where a bullish FVG and a bearish FVG overlap, creating a vacuum that price rapidly traverses.',
        keyTakeaways: ['BPR occurs when price delivers two overlapping imbalances in opposite directions, balancing the market.'],
        coreRules: ['Price will not respect minor internal levels inside a BPR; it will slice cleanly to the other side.'],
        tradingChecklist: ['Overlapping opposite FVGs identified?'],
        commonMistakes: ['Attempting to trade counter-trend inside an active BPR vacuum.'],
        practicalExercise: 'Highlight a Balanced Price Range on a 15-minute chart of NASDAQ.'
      },
      {
        id: 'masood-syn-42',
        lectureNumber: 42,
        title: 'SESSION 42: Execution Drill: Taking 1 Clean Setup and Shutting Down the Trading Desk',
        youtubeId: 'tLE1CfGmFxs',
        playlistType: 'syndicate',
        shortSummary: 'The supreme discipline drill: waiting 90 minutes for 1 perfect A+ setup, executing cleanly, banking profit, and closing the computer.',
        keyTakeaways: ['Consistency is created by repeating ONE simple action hundreds of times without deviation.'],
        coreRules: ['Take 1 trade. Win or lose, close the terminal for the day.'],
        tradingChecklist: ['1 trade completed? Laptop shut? Discipline preserved?'],
        commonMistakes: ['Greedily reopening the app 30 minutes later to look for another trade.'],
        practicalExercise: 'Perform the "One and Done" execution drill every day this week.'
      },
      {
        id: 'masood-syn-43',
        lectureNumber: 43,
        title: 'SESSION 43: Live Mentorship Syndicate: Overcoming Technical Doubts & Building Intuition',
        youtubeId: 'fmnFQpRdWVM',
        playlistType: 'syndicate',
        shortSummary: 'Interactive mentorship Q&A: resolving student doubts on daily bias confusion, conflicting timeframes, and building chart intuition.',
        keyTakeaways: ['Intuition is subconscious pattern recognition developed after logging 1,000+ hours of live screen time.'],
        coreRules: ['Trust your predetermined rules over live emotional impulses.'],
        tradingChecklist: ['Weekly review completed? Recurring technical doubts noted in journal?'],
        commonMistakes: ['Changing trading models every week instead of mastering one.'],
        practicalExercise: 'Write down your 3 most frequent trading questions and review how the 4-gate daily bias rule answers them.'
      },
      {
        id: 'masood-syn-44',
        lectureNumber: 44,
        title: 'SESSION 44: The Grand Capstone: Full Algorithmic Execution Blueprint on US100',
        youtubeId: '6kgNejRa1O4',
        playlistType: 'syndicate',
        shortSummary: 'The grand finale of The SMC Syndicate: full live synthesis of HTF Draw on Liquidity, Midnight Open, SMT Divergence, and Model 2022 execution.',
        keyTakeaways: [
          'Mastery is the union of technical precision, ruthless risk defense, and emotional detachment.',
          'You are now equipped with the exact institutional toolset used by Trader Abdullah Masood.',
          'Follow the rules with discipline and let the mathematics of edge compound your success.'
        ],
        coreRules: [
          'Enforce the 4 gates of daily bias before every session.',
          'Risk strictly 0.5% - 1% per trade.',
          'Trade only during established Killzone hours.',
          'Shut down after 2 trades or 2 losses.',
          'Log every trade with brutal honesty.'
        ],
        tradingChecklist: [
          'Complete algorithmic execution blueprint reviewed?',
          'Risk limits locked?',
          'Trading journal updated?',
          'Ready to execute like a professional market operator?'
        ],
        commonMistakes: ['Believing you know everything and abandoning risk management.'],
        practicalExercise: 'Review the full 6-playlist curriculum and take the Capstone Knowledge Assessment.',
        bilingualNotes: 'SMC Syndicate ka grand capstone lecture: mukammal algorithmic trading blueprint.',
        animationType: 'tape_reading'
      }
    ]
  }
];
