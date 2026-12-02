import { fvgReference, orderBlockReference } from './topicGlossary';
import { ICTConcept } from '../types';
import { theinnercircletradersNewConcepts } from './theinnercircletradersConcepts';

export const ictConcepts: ICTConcept[] = [
  {
    id: 'market_mechanics_liquidity',
    name: 'Order Book & Market Liquidity',
    category: 'foundations',
    shortDefinition: 'The availability of resting limit orders (bids/asks) in the exchange matching engine that allows aggressive market orders to execute with controlled slippage.',
    source: {
      mentorship: '2016-2017 Core Content & Scout Sniper Series',
      seriesOrMonth: 'Month 1: Elements of a Trade Setup & Orderflow Mechanics',
      approximateDate: '2016',
      originalTerminology: 'Interbank Price Delivery Engine & Depth of Market Queues',
      conceptStatus: 'Foundational',
      lectureReference: 'Core Content Month 1 - Video 1 & 2'
    },
    tripartiteView: {
      ictTeaching: 'Michael J. Huddleston teaches that markets are delivered by an automated central bank/interbank algorithm (IPDA) designed to seek out liquidity pools and rebalance price imbalances.',
      observableMarketBehavior: 'Central limit order book (CLOB) auction mechanics: every market order requires a resting limit order. When aggressive buying exceeds passive offers at the best ask, the queue is cleared and the price prints higher.',
      derivedInterpretation: 'Quantitative Smart Money Concept (SMC): price moves between pockets of resting order density (stop clusters & limit books). Market makers manage inventory risk by providing liquidity into high-volume clusters.'
    },
    explanationLadder: {
      level1Child: 'Think of an auction at a crowded market. If 50 buyers rush in and grab every $1 apple, the next seller will demand $1.50. Price rises because the cheap apples are gone, not by magic.',
      level2Beginner: 'Execution prices can change as marketable orders consume available liquidity. Quotes can also change when orders are added, cancelled or repriced; the mechanism depends on the venue.',
      level3Trader: 'Stop-market orders become marketable when triggered; stop-limit orders activate limit orders and may remain unfilled. When clusters of stops are hit, they create sudden surges of aggressive volume that large players use to fill institutional sizes without moving price against themselves.',
      level4Advanced: 'In fragmented liquidity environments (CFDs, decentralized crypto, multi-venue equities), smart routing and arbitrage algorithms constantly align price across electronic communication networks (ECNs).',
      level5ICTFramework: 'The Interbank Price Delivery Algorithm (IPDA) delivers price to either: (1) Rebalance an inefficiently delivered price range (Fair Value Gap), or (2) Run resting liquidity above old highs or below old lows.',
      whenItMatters: 'Always relevant as the foundational law of electronic auction markets.',
      whenToIgnore: 'Never ignore, but avoid obsessing over level-2 DOM microstructure if your timeframe is 4H/Daily swing trading.'
    },
    whyItExists: 'Every single transaction requires exactly one buyer and one seller. When aggressive market orders demand immediate execution, they consume the available resting limit orders at the best available prices.',
    problemItSolves: 'Explains why price moves: price does NOT move because "there are more buyers than sellers" (every trade has 1 buyer and 1 seller), but because aggressive market orders exhaust resting liquidity across price queues.',
    howItForms: 'Formed continuously by the auction process where passive participants place limit orders (providing liquidity) and aggressive traders cross the spread with market orders (consuming liquidity).',
    chartAnatomy: 'Observable in the Depth of Market (DOM) as bids below current price and asks above current price. On candlestick charts, rapid exhaustion manifests as tall candle bodies (displacement).',
    identificationRules: [
      'Market orders consume resting liquidity and move the price.',
      'Limit orders provide liquidity and sit in the queue.',
      'Quoted spread = best ask minus best bid. Hidden liquidity, midpoint matching and venue rules can permit executions inside the displayed spread.',
      'A chart may show last trade, bid, ask or mark prices; identify the feed convention.'
    ],
    validCharacteristics: [
      'High liquidity markets have tight spreads and deep order books.',
      'Large orders utilize TWAP/VWAP execution algorithms to minimize market impact.',
      'Iceberg orders hide true order volume to prevent premature front-running.'
    ],
    invalidCharacteristics: [
      'Assuming the exchange "chooses" the price arbitrarily.',
      'Believing price moves because "buyers outnumber sellers" in headcount.'
    ],
    howICTUsesIt: 'ICT builds upon this foundation by recognizing that large participants require significant pools of counterparties (stops and pending orders) to enter and exit large institutional volume.',
    commonMistakes: [
      'Confusing visible order book liquidity with total liquidity (ignoring hidden & iceberg orders).',
      'Thinking every large displayed limit order is genuine (ignoring spoofing).'
    ],
    advancedNuances: 'In decentralized or fragmented markets like crypto, liquidity is distributed across multiple exchanges (Binance, Coinbase, Bybit), tied together by arbitrage algorithms.',
    prerequisites: ['Candlesticks', 'OHLC Containers'],
    relatedConcepts: ['Displacement', 'Buy Side Liquidity', 'Sell Side Liquidity', 'Liquidity Sweeps'],
    bullishScenario: 'Aggressive buyers demand immediate execution, consuming all asks at 100.01, 100.02, 100.03, driving the last executed price upward into higher queues.',
    bearishScenario: 'Aggressive sellers flood market orders, exhausting available bid limits at 99.99, 99.98, 99.97, driving the transaction print lower.',
    counterexample: 'Heavy buying volume hitting a massive passive iceberg seller where price fails to advance despite huge volume—known as Absorption.',
    counterexamples: [
      {
        title: 'The "Buyer Headcount" Fallacy',
        trapDescription: 'Believing 1,000 retail buyers can overpower 1 institutional seller placing a 10,000-lot limit sell order.',
        whyItFails: 'Volume and contract size dictate execution; headcount is completely irrelevant.',
        ruleOfThumb: 'Watch price displacement and wick rejections, not retail sentiment percentages.'
      }
    ],
    causalConnections: [
      {
        targetConceptId: 'buy_side_liquidity',
        targetLabel: 'Buy Side Liquidity (BSL)',
        whyThisFollows: 'Because market orders seek resting liquidity, stops resting above prior highs become the prime target for price delivery.',
        institutionalMechanic: 'Large traders need to offload long inventory by selling to eager buy-stop market orders triggered above peaks.',
        riskOfSkipping: 'Failing to identify where liquidity rests leads to buying at the exact highs where institutions are distributing.'
      }
    ],
    timeframeMatrix: {
      htfApplication: 'Macro liquidity pools (Weekly/Monthly highs/lows) dictate multi-week trends and macro draws on liquidity.',
      ltfApplication: '1M-5M liquidity runs inside Killzones provide intra-day execution triggers.',
      sessionAndTiming: 'Order book depth thins out during the Asian session and expands dramatically during London & NY crossovers.'
    },
    tradeRules: {
      entryModels: ['Targeting stop clusters during Killzone open windows'],
      targetingLogic: ['Opposing liquidity pools resting above swing highs or below swing lows'],
      invalidationCriteria: 'When orderflow fails to reach the target and reverses with opposing structural displacement.'
    },
    invalidationCriteria: 'When aggressive orders exhaust and opposing passive resting orders halt further progression.',
    diagramType: 'top_down_matrix',
    simplifiedExplanation: 'Think of a grocery store where 100 people rush to buy apples. When the $1.00 apples sell out, the next person must pay $1.10. Price went up because cheap supply was consumed, not because apples magically changed.'
  },
  {
    id: 'buy_side_liquidity',
    name: 'Buy Side Liquidity (BSL)',
    category: 'liquidity',
    shortDefinition: 'A concentration of executable buy orders resting above significant highs, consisting of short traders\' stop losses and breakout buyers\' stop orders.',
    source: {
      mentorship: '2016-2017 Core Content & 2022 YouTube Mentorship',
      seriesOrMonth: 'Core Content Month 4: Liquidity Pools & Stop Runs',
      approximateDate: '2016 / 2022',
      originalTerminology: 'Buy Stops / Buy Side Liquidity Pool',
      conceptStatus: 'Active Core',
      lectureReference: '2022 Mentorship Episode 1 & 2'
    },
    tripartiteView: {
      ictTeaching: 'Institutions do not buy when price is low and sell when price is high by chance; they engineer liquidity above old highs to trigger buy stops, allowing them to pair their large short orders or close their longs.',
      observableMarketBehavior: 'Clustered buy-stop orders above distinct resistance levels act as resting liquidity. When price penetrates the level, these stops convert to aggressive market buy orders, creating sudden volume spikes.',
      derivedInterpretation: 'Liquidity sweep and distribution: Retail and technical breakout traders buy at new highs with market orders, giving institutional sellers the counterparty depth required to sell large size with minimal negative slippage.'
    },
    explanationLadder: {
      level1Child: 'Imagine a game where everyone who hid their treasure on top of a hill has to surrender it if the king touches the peak. The king climbs up, grabs the treasure, and immediately leaves.',
      level2Beginner: 'Traders who shorted the market put their stop loss above the highest point. When price touches that point, their stops trigger as automatic buy orders.',
      level3Trader: 'Never buy into a clean high that has just been breached without seeing price accept above it with displacement; expect a sweep (turtle soup) followed by a sharp drop.',
      level4Advanced: 'Combine HTF BSL with session timing: an Asian High swept during London Open (Judas Swing) provides model-based short setups.',
      level5ICTFramework: 'BSL is an active Draw on Liquidity (DOL) for the IPDA. Once BSL is purged, the algorithm re-prices downward toward internal Sell Side Liquidity or Discount PD arrays.',
      whenItMatters: 'When price approaches obvious equal highs (EQH), Previous Day High (PDH), or Session Highs during active Killzones.',
      whenToIgnore: 'When price is in a runaway HTF parabolic expansion and continually accepts above every high with massive displacement (trend continuation, not a sweep).'
    },
    whyItExists: 'Traders who are short place buy stop-loss orders above swing highs to protect their capital. Breakout traders place buy stop-entry orders above resistance.',
    problemItSolves: 'Provides a concrete, observable target (Draw on Liquidity) where institutions can find the counterparties needed to exit longs or establish large short positions.',
    howItForms: 'Created when price forms a recognizable swing high, equal highs, previous day high (PDH), or session high, attracting orders above the level.',
    chartAnatomy: 'Marked as a horizontal line or shaded zone above old highs, swing peaks, double tops, or session peaks with upward directional arrows.',
    identificationRules: [
      'Look for prominent swing highs, double/triple tops, PDH, PWH, or Session Highs (Asian High, London High).',
      'The more obvious and repeated the high, the denser the liquidity pool.',
      'Label as BSL with the respective timeframe (e.g., Daily BSL, 15M BSL).'
    ],
    validCharacteristics: [
      'Clean equal highs (EQH) with minimal wick dispersion.',
      'Highs that have been respected multiple times without violation.',
      'Highs residing in Premium territory of the dealing range.'
    ],
    invalidCharacteristics: [
      'Marking every minor 1-minute wick as major BSL.',
      'Assuming price must reverse immediately upon touching BSL without waiting for opposing displacement or confirmation.'
    ],
    howICTUsesIt: 'ICT uses BSL as a primary Draw on Liquidity for bullish trends, or as a manipulation/sweep zone prior to a bearish Market Structure Shift (MSS).',
    commonMistakes: [
      'Instantly shorting the exact moment BSL is breached without waiting for displacement or MSS.',
      'Treating BSL as a permanent line even after price has thoroughly traded through it.'
    ],
    advancedNuances: 'When price sweeps BSL and fails to accept above it, triggering immediate aggressive downward displacement, it indicates liquidity was extracted to fuel a reversal.',
    prerequisites: ['Swing Highs', 'Order Book & Market Liquidity'],
    relatedConcepts: ['Sell Side Liquidity', 'Liquidity Sweeps', 'Judas Swing', 'Draw on Liquidity'],
    bullishScenario: 'During a strong uptrend, price uses internal liquidity to fuel expansion directly toward external BSL at the Previous Week High.',
    bearishScenario: 'Price manipulates upward during the London open, sweeps Asian High BSL, triggers short stops, and immediately rejects downward with strong displacement.',
    counterexample: 'Price breaks through BSL, closes strongly with expanding volume, retests the level from above and continues higher—this is a genuine Breakout with Acceptance, NOT a reversal sweep.',
    counterexamples: [
      {
        title: 'The Breakout Continuation Trap',
        trapDescription: 'Blindly shorting a BSL breach during high-impact news when HTF orderflow is strongly bullish.',
        whyItFails: 'Price accepts above the high, using the buy stops as fuel for trend expansion rather than reversal.',
        ruleOfThumb: 'Never short a BSL sweep unless you see a distinct Market Structure Shift (MSS) with displacement and an FVG formed on the LTF.'
      }
    ],
    causalConnections: [
      {
        targetConceptId: 'displacement_engine',
        targetLabel: 'Displacement (The Engine)',
        whyThisFollows: 'Once liquidity is swept above BSL, smart money executes large counter-trend market orders, creating energetic displacement candles in the opposite direction.',
        institutionalMechanic: 'Filling institutional sell orders into buy stops causes sudden one-sided downward velocity.',
        riskOfSkipping: 'Entering before displacement appears means you might get run over by a continuing breakout.'
      }
    ],
    timeframeMatrix: {
      htfApplication: 'Daily and Weekly BSL act as major macro magnetic targets that guide multi-day bias.',
      ltfApplication: '5M and 1M BSL provide intraday liquidity targets for scalps and day trades.',
      sessionAndTiming: 'London Open typically sweeps Asian BSL; NY AM session often targets London High BSL.'
    },
    tradeRules: {
      entryModels: ['Turtle Soup Short on BSL raid', '2022 Short Model after BSL sweep + MSS'],
      targetingLogic: ['Previous Day Low (PDL) SSL', 'Internal Discount FVGs'],
      invalidationCriteria: 'Candle body closes above the highest sweep wick on the execution timeframe.'
    },
    invalidationCriteria: 'Decisive candle closes and subsequent higher structure forming above the BSL level (acceptance).',
    diagramType: 'liquidity_sweep',
    simplifiedExplanation: 'When people bet against Bitcoin, they put safety stops above the highest peak. If price jumps above that peak, those safety stops turn into mandatory buy orders, creating a pool of cash for big players.'
  },
  {
    id: 'sell_side_liquidity',
    name: 'Sell Side Liquidity (SSL)',
    category: 'liquidity',
    shortDefinition: 'A concentration of executable sell orders resting below meaningful lows, composed of long traders\' stop losses and breakout sellers\' sell stop orders.',
    source: {
      mentorship: '2016-2017 Core Content & 2022 YouTube Mentorship',
      seriesOrMonth: 'Core Content Month 4: Liquidity Pools & Stop Runs',
      approximateDate: '2016 / 2022',
      originalTerminology: 'Sell Stops / Sell Side Liquidity Pool',
      conceptStatus: 'Active Core',
      lectureReference: '2022 Mentorship Episode 1 & 2'
    },
    tripartiteView: {
      ictTeaching: 'Michael teaches that institutional sponsors engineer price drops into old lows to absorb sell stops at wholesale (discount) prices, initiating rapid markups.',
      observableMarketBehavior: 'Resting stop-loss sell orders beneath established swing lows or equal lows. Once triggered, market sell orders flood the book, offering immediate liquidity for institutional buyers.',
      derivedInterpretation: 'Liquidity absorption at support: Smart money steps in as the buyer of last resort beneath key support levels, filling large buy limits while retail stops panic-sell.'
    },
    explanationLadder: {
      level1Child: 'Imagine a bargain bin at a department store where everything is dumped at 90% off for 5 minutes. Smart shoppers wait until the bin is dumped, buy everything, and prices go back to normal.',
      level2Beginner: 'Everyone who buys a coin sets a protective stop-loss below the recent bottom. When price dips below that bottom, all those stops execute as sell orders.',
      level3Trader: 'Watch for SSL sweeps in Discount territory. Do not panic and sell when price breaks a major support level; look for sharp displacement back above the level.',
      level4Advanced: 'Equal Lows (EQL) create the cleanest SSL pools. When EQL sits beneath a 4H Bullish FVG or Order Block, it is a prime target for a stop run before a massive rally.',
      level5ICTFramework: 'SSL is the target of the Manipulation phase in Power of Three (AMD). During London Open, price drops below Asian Low to accumulate longs before NY distribution.',
      whenItMatters: 'When price trades into clean Equal Lows, Previous Day Low (PDL), or Session Lows within a Higher Timeframe Bullish context.',
      whenToIgnore: 'During severe macroeconomic breakdowns where HTF price accepts below lows with heavy selling momentum (genuine markdown phase).'
    },
    whyItExists: 'Long traders place protective sell stop-loss orders below prominent lows, and momentum sellers place stop-sell orders to capture breakdowns.',
    problemItSolves: 'Explains why prices often dip below obvious support before reversing sharply—resting sell orders below the low absorb opposing buying flow.',
    howItForms: 'Constructed when price forms swing lows, equal lows (EQL), previous day lows (PDL), previous week lows (PWL), or Asian session lows.',
    chartAnatomy: 'Marked as a horizontal level or band below key structural lows with downward directional arrows indicating resting sell stops.',
    identificationRules: [
      'Identify distinct swing lows, double/triple bottoms, PDL, PWL, or session lows.',
      'Prioritize Higher Timeframe SSL (Daily/4H) over lower timeframe noise.',
      'Verify whether the low sits in Discount territory of the broader dealing range.'
    ],
    validCharacteristics: [
      'Equal lows (EQL) that look like "strong support" to retail traders.',
      'Lows that have never been tested since their initial formation (fresh liquidity).',
      'Lows positioned just beneath an unmitigated Fair Value Gap or Order Block.'
    ],
    invalidCharacteristics: [
      'Every 1-minute dip labeled as institutional SSL.',
      'Assuming that sweeping SSL automatically triggers a reversal without structural confirmation.'
    ],
    howICTUsesIt: 'Used as an objective downside target (Draw on Liquidity) in bearish order flow, or as the liquidity fuel for bullish institutional accumulation (Turtle Soup / 2022 model).',
    commonMistakes: [
      'Buying immediately when price touches SSL without waiting for displacement and MSS.',
      'Panicking and selling at the very bottom right when SSL is swept.'
    ],
    advancedNuances: 'If price sweeps SSL in a higher timeframe Discount area and prints strong bullish displacement leaving an FVG, the context shifts toward a potential intraday reversal.',
    prerequisites: ['Swing Lows', 'Order Book & Market Liquidity'],
    relatedConcepts: ['Buy Side Liquidity', 'Liquidity Sweeps', 'Power of Three', 'Turtle Soup'],
    bullishScenario: 'London session opens, sweeps below the Asian Low SSL, and reclaims the level with a 5-minute bullish displacement breaking prior swing highs.',
    bearishScenario: 'In a weekly downtrend, price cleanly targets and runs through successive internal SSL levels on its way to the Previous Month Low.',
    counterexample: 'Price crashes through SSL, consolidates beneath it, retests from below and accelerates downward—acceptance below support confirming trend continuation.',
    counterexamples: [
      {
        title: 'The "Catching the Falling Knife" Trap',
        trapDescription: 'Buying the exact moment SSL is touched without any displacement or shift in market structure.',
        whyItFails: 'If institutional selling is genuine, price will continue downward without bouncing.',
        ruleOfThumb: 'Wait for the sweep wick, followed by a strong bullish candle closing above previous swing highs with an FVG.'
      }
    ],
    causalConnections: [
      {
        targetConceptId: 'displacement_engine',
        targetLabel: 'Displacement (The Engine)',
        whyThisFollows: 'After absorbing sell stops at discount, smart money aggressively bids price up, creating strong bullish displacement.',
        institutionalMechanic: 'Aggressive buying consumes all available offers, creating large green candles with minimal upper wicks.',
        riskOfSkipping: 'Without displacement, the low may simply be the beginning of a sustained trend breakdown.'
      }
    ],
    timeframeMatrix: {
      htfApplication: 'Daily/Weekly SSL represents major macro turning points or long-term targets in bear markets.',
      ltfApplication: '1M-15M SSL provides intraday bounce setups and scalping targets.',
      sessionAndTiming: 'Asian Low SSL swept during 02:00-05:00 NY time (London Open) forms the classic London low of the day.'
    },
    tradeRules: {
      entryModels: ['Turtle Soup Long on SSL sweep', '2022 Long Model after SSL raid + MSS'],
      targetingLogic: ['Previous Day High (PDH) BSL', 'Internal Premium FVGs / Order Blocks'],
      invalidationCriteria: 'Candle body closes beneath the lowest point of the sweep candle.'
    },
    invalidationCriteria: 'Price establishing acceptance and closing candles beneath the swept level without rejection.',
    diagramType: 'liquidity_sweep',
    simplifiedExplanation: 'Everyone who bought Bitcoin puts their emergency exit button right below the nearest bottom. When price dips under that bottom, all those emergency sells trigger, creating a massive bargain sale for smart money.'
  },
  {
    id: 'market_structure_bos_mss_choch',
    name: 'Market Structure: BOS vs MSS vs CHoCH',
    category: 'structure',
    shortDefinition: 'The framework of swings organizing price progression: BOS confirms trend continuation, CHoCH signals the first structural interruption, and MSS confirms a high-quality directional shift supported by displacement.',
    source: {
      mentorship: '2016 Core Content Month 2 & 2022 YouTube Mentorship',
      seriesOrMonth: '2022 Mentorship: Episode 2 - Market Structure & Institutional Orderflow',
      approximateDate: '2016 / 2022',
      originalTerminology: 'Market Structure Shift (MSS) / Break of Market Structure (BMS)',
      conceptStatus: 'Active Core',
      lectureReference: '2022 Mentorship Episode 2 & 3'
    },
    tripartiteView: {
      ictTeaching: 'Michael distinguishes between a standard trend continuation (BOS) and a genuine Market Structure Shift (MSS). An MSS requires a prior liquidity raid followed by energetic displacement that closes decisively past a protected swing high/low.',
      observableMarketBehavior: 'Transition from series of higher-highs/higher-lows to lower-lows. When a structural swing breaks with wide range candles and high volume, resting stops inside the old structure are cleared.',
      derivedInterpretation: 'Structural trend regime change: A Break of Structure (BOS) represents trend continuation in the same regime; a Market Structure Shift (MSS) signals a valid transition into an opposing regime.'
    },
    explanationLadder: {
      level1Child: 'BOS is continuing straight along the highway. CHoCH is tapping the brakes when seeing a speed bump. MSS is taking the exit ramp onto a brand new road with full acceleration.',
      level2Beginner: 'When price is going up, it makes higher highs and higher lows. When it suddenly crashes below a recent low, the uptrend is broken (MSS).',
      level3Trader: 'Do not confuse a wick through a minor swing for an MSS. Look for a full candle body close beyond the swing with an obvious Fair Value Gap created inside the displacement leg.',
      level4Advanced: 'Understand the concept of Protected Swings vs Target Swings: the low that swept liquidity is protected; the previous high is the target.',
      level5ICTFramework: 'MSS is the algorithmic confirmation that IPDA has switched orderflow from Discount accumulation to Premium distribution (or vice versa).',
      whenItMatters: 'After a higher timeframe liquidity pool (BSL/SSL) or HTF PD Array has been thoroughly tested.',
      whenToIgnore: 'In the middle of a consolidating range with no prior liquidity sweep (choppy noise).'
    },
    whyItExists: 'Markets do not move randomly; they progress in continuous directional auctions of advances and pullbacks across multiple fractal timeframes.',
    problemItSolves: 'Eliminates confusion between a normal trend pullback and an actual trend reversal, stopping traders from trying to catch every random top and bottom.',
    howItForms: 'BOS forms when price breaks a protected high/low in the direction of the trend. CHoCH forms when the first opposing swing breaks. MSS forms when the break is accompanied by aggressive displacement and institutional footprints.',
    chartAnatomy: 'BOS: Higher High broken in uptrend; Lower Low broken in downtrend. CHoCH: First Higher Low broken in uptrend. MSS: Decisive displacement candle closing beyond a structural swing with an FVG left behind.',
    identificationRules: [
      'BOS = Continuation of the existing established trend.',
      'CHoCH = First warning/interruption of the existing rhythm.',
      'MSS = Structural transition backed by displacement and liquidity sweep.',
      'Evaluate across 5 dimensions: Scale, Strength, Acceptance, Context, and Purpose.'
    ],
    validCharacteristics: [
      'Displacement candle body closing decisively beyond the swing point (not just a wick).',
      'The broken swing was structurally significant (responsible for creating the previous leg).',
      'Occurs after a meaningful liquidity event (BSL or SSL swept first).'
    ],
    invalidCharacteristics: [
      'A single wick poking 1 tick past a minor swing and immediately reversing.',
      'Labeling every 1-minute internal zig-zag as a trend reversal.'
    ],
    howICTUsesIt: 'ICT uses MSS as the primary confirmation trigger before looking for an entry into a Fair Value Gap or Order Block.',
    commonMistakes: [
      'Treating every CHoCH as an automatic reversal (most lower-timeframe CHoCHs are just pullbacks).',
      'Forgetting that structure is fractal (a 5M bearish MSS inside a Daily bullish trend is just a discount retracement).'
    ],
    advancedNuances: 'A Protected Low is the swing low from which price successfully broke the previous high. If price stays above this protected low, the bullish auction is structurally intact.',
    prerequisites: ['Swing Points', 'Protected Highs/Lows', 'Displacement'],
    relatedConcepts: ['Fair Value Gaps', 'Order Blocks', 'Liquidity Sweeps', '2022 Model'],
    bullishScenario: 'After sweeping SSL, price produces 3 large green candles that close above the previous lower high, creating a bullish MSS and leaving a pristine 5M FVG.',
    bearishScenario: 'Price sweeps previous day high BSL, fails to accept higher, and closes decisively through the protected higher low with displacement, confirming a bearish MSS.',
    counterexample: 'Price wicks marginally below a higher low during a quiet session and immediately closes back inside the range—this is a liquidity probe/sweep, NOT an MSS.',
    counterexamples: [
      {
        title: 'The "Wick Only" Fake MSS Trap',
        trapDescription: 'Seeing a long upper wick poke slightly above a swing high and immediately shorting on the belief that structure broke.',
        whyItFails: 'Wicks only raid liquidity; bodies tell the story of acceptance and intention.',
        ruleOfThumb: 'Require at least one full candle body close beyond the swing point to confirm an authentic MSS.'
      }
    ],
    causalConnections: [
      {
        targetConceptId: 'fair_value_gap',
        targetLabel: 'Fair Value Gap (FVG)',
        whyThisFollows: 'The displacement candle that creates the MSS frequently leaves behind an imbalance (FVG) because of one-sided order velocity.',
        institutionalMechanic: 'Rapid execution exhausts opposing bids/offers, creating a price imbalance corridor that needs to be revisited.',
        riskOfSkipping: 'Trying to enter on the breakout candle of the MSS instead of waiting for the retest of the FVG results in wide stops and poor R:R.'
      }
    ],
    timeframeMatrix: {
      htfApplication: 'Daily/4H MSS establishes the structural directional bias for the upcoming weeks.',
      ltfApplication: '1M-5M MSS acts as the precise execution trigger within an HTF point of interest.',
      sessionAndTiming: 'Best MSS confirmations occur 15-45 minutes into the London (02:00-05:00 NY) or NY (08:30-11:00 NY) sessions.'
    },
    tradeRules: {
      entryModels: ['Wait for MSS, then set limit order at the FVG or Order Block created within the displacement leg.'],
      targetingLogic: ['The origin of the prior trend leg or opposing HTF liquidity pool.'],
      invalidationCriteria: 'Price breaks back beyond the swing point that generated the MSS (Protected Swing failure).'
    },
    invalidationCriteria: 'When price fails to follow through and immediately violates the displacement origin.',
    diagramType: 'mss_sequence',
    simplifiedExplanation: 'BOS means "we are still driving down the same highway." CHoCH means "we just saw a detour sign." MSS means "we have turned onto a brand new road with full acceleration."'
  },
  {
    id: 'displacement_engine',
    name: 'Displacement (The Engine)',
    category: 'imbalances',
    shortDefinition: 'An aggressive, sudden, one-sided price expansion characterized by large candle bodies, small wicks, and substantial volume, signaling institutional sponsorship.',
    source: {
      mentorship: '2022 YouTube Mentorship',
      seriesOrMonth: 'Episode 2 & 4: Identifying Institutional Sponsorship',
      approximateDate: '2022',
      originalTerminology: 'Energetic Delivery & Liquidity Imbalance Run',
      conceptStatus: 'Active Core',
      lectureReference: '2022 Mentorship Episode 2 (Timestamp 14:20)'
    },
    tripartiteView: {
      ictTeaching: 'Michael calls displacement the signature of Smart Money. Retail cannot create large-bodied candles that cut through multiple price levels in seconds; only algorithmic institutional capital deployment does.',
      observableMarketBehavior: 'Extreme buy/sell order imbalance in the order flow tape. The rate of order arrival outstrips resting limit depth, creating rapid slippage through multiple ticks and leaving low-volume nodes on volume profiles.',
      derivedInterpretation: 'Momentum expansion and price discovery: When institutional participants execute large market orders, price moves quickly to find the next zone of deep resting liquidity.'
    },
    explanationLadder: {
      level1Child: 'Imagine a bowling ball thrown down a ramp. It rolls so fast and with so much power that it clears everything in its path without slowing down.',
      level2Beginner: 'Displacement looks like a series of long, strong candles of the same color that have almost no shadows (wicks) on the ends.',
      level3Trader: 'Do not trade during the displacement candle itself (fear of missing out). Wait for the displacement to finish, mark the Fair Value Gap it leaves behind, and wait for price to retrace.',
      level4Advanced: 'Displacement must have purpose: displacement starting from a liquidity sweep or HTF PD Array is model-based; random displacement inside consolidation is uncertain.',
      level5ICTFramework: 'Displacement represents the IPDA re-pricing price from one fair value quadrant to the next, leaving Fair Value Gaps that must subsequently be mitigated.',
      whenItMatters: 'Immediately following a liquidity sweep or at the retest of a major HTF Order Block.',
      whenToIgnore: 'During low-volume bank holidays or late NY PM session (after 15:30 NY time).'
    },
    whyItExists: 'Institutional market participants cannot accumulate or distribute massive positions gradually without moving the market; when they execute, they clear the order book immediately.',
    problemItSolves: 'Provides definitive proof that smart money is actively involved in the move, differentiating genuine reversals from choppy retail noise.',
    howItForms: 'Formed when large institutional volume enters the market, consuming multiple levels of resting limit orders within seconds and creating tall candle bodies.',
    chartAnatomy: 'Candles with long bodies, short or non-existent wicks, closing near their highs (bullish) or lows (bearish), usually spanning 3-5 standard ATR ranges.',
    identificationRules: [
      'Candle body constitutes at least 70-80% of the total candle range (minimal wicks).',
      'Noticeably larger than the preceding 5-10 consolidation candles.',
      'Leaves behind a 3-candle Fair Value Gap (FVG).',
      'Breaks through a previous structural high or low with conviction.'
    ],
    validCharacteristics: [
      'Velocity and magnitude: swift movement across multiple price levels.',
      'Originates from a clear liquidity sweep (BSL/SSL) or HTF PD Array.',
      'Creates structural shift (MSS).'
    ],
    invalidCharacteristics: [
      'Gradual grinding candles with large overlapping wicks on both sides.',
      'Slow, overlapping candle drift that covers very little range relative to recent bars.'
    ],
    howICTUsesIt: 'ICT views displacement as the non-negotiable prerequisite for any valid 2022 Model or Silver Bullet setup.',
    commonMistakes: [
      'Chasing the displacement candle and buying at the very top of the move.',
      'Mistaking news spike wicks (with 90% wick and 10% body) for genuine displacement.'
    ],
    advancedNuances: 'If price shows displacement but immediately retraces 100% and breaks the origin candle, the initial expansion is invalidated and treated as a failed move.',
    prerequisites: ['Order Book Mechanics', 'Candlestick Anatomy'],
    relatedConcepts: ['Fair Value Gaps', 'Market Structure Shift', 'Order Blocks', '2022 Model'],
    bullishScenario: 'Price taps a Daily Discount FVG, expands sharply in a 5-minute candle closing near its high, and leaves a clear three-candle FVG behind.',
    bearishScenario: 'After London sweeps the Asian High, a wide-bodied 15-minute bearish candle closes strongly below the Asian low and leaves a clear bearish FVG.',
    counterexample: 'A wide volatility wick created in seconds during CPI news that immediately pulls back to the open, closing as a doji—this is an event spike, not displacement.',
    counterexamples: [
      {
        title: 'The News Spike Doji Trap',
        trapDescription: 'Interpreting a high-impact news candle with deep wicks on both sides as directional displacement.',
        whyItFails: 'High wicks represent dual-sided liquidity liquidation without sustained directional commitment.',
        ruleOfThumb: 'Only recognize displacement when candle bodies are solid and close near the extreme high or low.'
      }
    ],
    causalConnections: [
      {
        targetConceptId: 'fair_value_gap',
        targetLabel: 'Fair Value Gap (FVG)',
        whyThisFollows: 'Because displacement moves so quickly, the middle candle in the 3-candle sequence has no opposing transactions, creating an FVG.',
        institutionalMechanic: 'One-sided pricing leaves buy-only or sell-only imbalances.',
        riskOfSkipping: 'Entering without locating the FVG means you lack an objective limit entry price and risk definition.'
      }
    ],
    timeframeMatrix: {
      htfApplication: 'Daily displacement defines the weekly bias and sets up multi-day expansion candles.',
      ltfApplication: '1M-5M displacement confirms intraday execution triggers inside Killzones.',
      sessionAndTiming: 'Displacement is most powerful at 03:00-04:00 (London Killzone) and 08:30-10:00 (NY AM Killzone).'
    },
    tradeRules: {
      entryModels: ['Never enter during displacement. Wait for retracement into the FVG created by displacement.'],
      targetingLogic: ['External liquidity pools or opposing PD arrays.'],
      invalidationCriteria: 'Price trading through and closing beyond the origin candle that initiated displacement.'
    },
    invalidationCriteria: 'Price completely re-trading through the displacement origin without finding support/resistance.',
    diagramType: 'fvg_formation',
    simplifiedExplanation: 'Displacement is like a jet plane firing up its afterburners. You do not try to jump onto the jet while it is speeding down the runway; you wait for it to land at the next terminal.'
  },
  fvgReference,
  {
    id: 'consequent_encroachment',
    name: 'Consequent Encroachment (CE 50%)',
    category: 'imbalances',
    shortDefinition: 'The exact 50% mathematical midpoint of a Fair Value Gap, Liquidity Void, or Volume Imbalance, serving as the algorithmic equilibrium of the imbalance.',
    source: {
      mentorship: '2016-2017 Core Content',
      seriesOrMonth: 'Core Content Month 4: Precision Elements of Price Imbalances',
      approximateDate: '2016',
      originalTerminology: 'Consequent Encroachment (CE) & Mean Threshold (MT)',
      conceptStatus: 'Active Core',
      lectureReference: 'Core Content Month 4 - Imbalance Mitigation Rules'
    },
    tripartiteView: {
      ictTeaching: 'Michael defines CE as the true fair value midpoint of any price void or FVG. In order blocks, the 50% midpoint is called Mean Threshold (MT); in FVGs and gaps, it is called Consequent Encroachment (CE).',
      observableMarketBehavior: 'Statistical mean reversion: retracements frequently terminate at the 50% Fibonacci level of an impulsive imbalance range where limit orders accumulate.',
      derivedInterpretation: 'Optimal liquidity re-pricing: Institutional limit orders are often staged at the 50% depth of the imbalance to achieve balanced inventory fills.'
    },
    explanationLadder: {
      level1Child: 'If you buy a half-empty bottle of juice, the halfway line is where the balance sits. If the liquid stays above the halfway mark, the bottle is still mostly full.',
      level2Beginner: 'Take the highest price and lowest price of the empty gap, add them together and divide by 2. That exact halfway line is Consequent Encroachment.',
      level3Trader: 'Candle wicks can pierce through CE, but healthy orderflow requires candle BODIES to close on or above the CE line for bullish setups.',
      level4Advanced: 'If a candle body closes past CE, it warns that the FVG is weak and price may fully violate the gap or invert into an IFVG.',
      level5ICTFramework: 'CE represents the algorithmic pricing threshold. When IPDA touches CE, the gap is mathematically balanced and ready for expansion.',
      whenItMatters: 'Every time price retraces into a confirmed FVG on any timeframe.',
      whenToIgnore: 'On tiny gaps on ultra-low timeframes where spread and slippage exceed the gap width.'
    },
    whyItExists: 'Price does not always need to fill 100% of an imbalance to be considered rebalanced; testing 50% (CE) is mathematically sufficient for institutional algorithms.',
    problemItSolves: 'Provides a single, objective arithmetic midpoint inside a wide imbalance rather than guessing arbitrarily inside the gap.',
    howItForms: 'Calculated directly from the coordinates of the Fair Value Gap: CE = (Top of Gap + Bottom of Gap) / 2.',
    chartAnatomy: 'Drawn as a dashed horizontal line directly across the exact center of the shaded FVG box.',
    identificationRules: [
      'Locate the upper and lower boundaries of the FVG.',
      'Use the Fibonacci tool set from 0 to 1 with the 0.5 level enabled, or compute mathematically.',
      'Monitor how candle bodies interact with the CE line.'
    ],
    validCharacteristics: [
      'Candle wicks dip below CE but bodies close above CE (bullish).',
      'Price reacts immediately upon touching the CE tick.'
    ],
    invalidCharacteristics: [
      'Full candle bodies closing deep below CE and through the bottom of the gap.'
    ],
    howICTUsesIt: 'Used as the primary limit order execution price and as a dynamic health-check on the strength of the trend.',
    commonMistakes: [
      'Panicking when a wick pierces CE even though the candle body closes cleanly above it.',
      'Confusing CE (for gaps/FVGs) with Mean Threshold / MT (for Order Block candle bodies).'
    ],
    advancedNuances: 'If price sweeps liquidity and taps CE of a Higher Timeframe FVG simultaneously, the confluence creates a 90%+ probability trade execution.',
    prerequisites: ['Fair Value Gap (FVG)', 'Displacement (The Engine)'],
    relatedConcepts: ['Fair Value Gap', 'Mean Threshold', 'Inverse FVG', '2022 Model'],
    bullishScenario: '15M FVG spans 1.1000 to 1.1020 (CE is 1.1010). Price retraces, wicks down to 1.1008, but the 15M candle closes at 1.1014. Strong bullish expansion follows.',
    bearishScenario: '1H Bearish FVG has CE at 15,250. Price rallies to 15,248, taps CE, and turns decisively lower toward underlying liquidity.',
    counterexample: 'Price enters a bullish FVG and prints a solid candle body closing below the CE line at the bottom of the gap—the FVG is compromised.',
    counterexamples: [
      {
        title: 'The CE Body Close Violation Trap',
        trapDescription: 'Continuing to hold a long position after a candle body closes cleanly beneath the CE 50% line.',
        whyItFails: 'Body closure beyond CE signals lack of institutional buying interest and impending gap failure.',
        ruleOfThumb: 'If a candle body closes beyond CE, move stop to breakeven or close the trade immediately.'
      }
    ],
    causalConnections: [
      {
        targetConceptId: 'ict_2022_model',
        targetLabel: 'ICT 2022 Mentorship Model',
        whyThisFollows: 'In the complete 2022 execution sequence, entering at CE provides the highest reward-to-risk ratio.',
        institutionalMechanic: 'Execution at equilibrium minimizes drawdown while maximizing R-multiple.',
        riskOfSkipping: 'Entering prematurely at the edge of the gap increases risk by 30-50%.'
      }
    ],
    timeframeMatrix: {
      htfApplication: 'Daily CE levels are respected for days and serve as major turning points.',
      ltfApplication: '1M/5M CE levels are used for precise limit order entry.',
      sessionAndTiming: 'CE reactions during London or NY Killzones often show clear directional delivery.'
    },
    tradeRules: {
      entryModels: ['Limit buy/sell order placed directly on the CE line.'],
      targetingLogic: ['Opposing swing highs/lows or liquidity pools.'],
      invalidationCriteria: 'Candle body closes beyond the outer FVG boundary.'
    },
    invalidationCriteria: 'For a tighter CE-based trade, a body close through the midpoint may end the thesis. This is a trade-specific stop rule, not full-zone FVG failure; full-zone failure uses the opposite outer boundary.',
    diagramType: 'fvg_formation',
    simplifiedExplanation: 'CE is the bullseye on a target. Hitting the bullseye is all the algorithm needs to confirm the price is rebalanced.'
  },
  orderBlockReference,
  {
    id: 'breaker_block',
    name: 'Breaker Block',
    category: 'order_blocks',
    shortDefinition: 'A failed Order Block that swept liquidity (formed a higher high or lower low) before being broken cleanly by an OHLC close with displacement, inverting its support/resistance role.',
    source: {
      mentorship: '2016-2017 Core Content & Scout Sniper Series',
      seriesOrMonth: 'Core Content Month 5: Order Blocks & Breakers',
      approximateDate: '2016',
      originalTerminology: 'Bearish / Bullish Breaker Block',
      conceptStatus: 'Active Core',
      lectureReference: 'Core Content Month 5 - Video 1 & 2'
    },
    tripartiteView: {
      ictTeaching: 'Michael distinguishes Breaker Blocks from Mitigation Blocks by the prior liquidity sweep: a Breaker traps opposing breakout participants above/below a swept extreme before an OHLC close-through flips the origin OB.',
      observableMarketBehavior: 'Failed breakout retest: Traders who bought the breakout high are trapped when price closes back down through the origin. When price returns to that zone, breakeven exits create overhead supply.',
      derivedInterpretation: 'Trapped liquidity mitigation: Market participants who accumulated positions at the swing failure point exit near breakeven during the pullback, reinforcing role reversal.'
    },
    explanationLadder: {
      level1Child: 'Imagine a wooden trapdoor. You stand on it, jump high to touch the ceiling, but when you land, the trapdoor breaks open. When you try to climb back up from below, the broken door hits your head and blocks you.',
      level2Beginner: 'A Bullish Breaker is a down candle at an intermediate high that was broken after price swept a lower low and displaced past the previous high. On pullback to that candle, it acts as support.',
      level3Trader: 'The key distinction between a Breaker and a Mitigation block is the liquidity sweep: a Breaker sweeps liquidity first (Point C beyond Point A), whereas a Mitigation block forms from a failure swing with no prior sweep.',
      level4Advanced: 'When an active Fair Value Gap overlaps the flipped Breaker Block, the combined intersection forms the ICT Unicorn model, which offers tighter alignment subject to OHLC close-through invalidation.',
      level5ICTFramework: 'Breakers represent IPDA resetting directional intent. The algorithm uses the swept swing and origin block to clear trapped orders before continuing toward opposing liquidity.',
      whenItMatters: 'After a confirmed sweep of major BSL/SSL followed by an immediate OHLC close-through and displacement MSS.',
      whenToIgnore: 'When price broke the swing without sweeping any prior liquidity (that structure is a Mitigation block, not a Breaker).'
    },
    whyItExists: 'When price sweeps liquidity and closes back through the origin block with displacement, participants positioned on the wrong side of the sweep create mitigation flow upon retest.',
    problemItSolves: 'Distinguishes high-conviction swept reversals (Breakers) from non-swept structural pullbacks (Mitigation Blocks) and pairs cleanly with FVG Unicorn overlaps.',
    howItForms: 'Bullish Breaker (A-B-C-D): Swing High (A) -> Origin Down-Close OB Low (B) -> Lower Low Sweeping Prior SSL (C) -> OHLC Close Above High (A) with Displacement (D). Bearish Breaker inverts the exact sequence.',
    chartAnatomy: 'Marked across the Point B opposing candle(s) after Point C sweeps Point A and Point D closes through with displacement, optionally shaded where a Unicorn FVG overlaps.',
    identificationRules: [
      'Bearish Breaker: Identify Swing Low (A) -> Origin Up-Close OB High (B) -> Higher High sweeping BSL (C) -> OHLC close below Low (A) and origin OB (D).',
      'Distinguish Breaker from Mitigation Block: confirm Point C swept prior liquidity beyond Point A.',
      'Mark any Fair Value Gap overlapping the flipped Breaker (ICT Unicorn overlap) as refined confluence.',
      'Require OHLC close-through confirmation on D and define close-beyond-Breaker invalidation before retest.'
    ],
    validCharacteristics: [
      'Distinct liquidity sweep at Point C beyond Point A before displacement reversal.',
      'Clear OHLC close-through and displacement breaking the Point B origin block.',
      'Clean retest honoring the flipped Breaker or overlapping Unicorn FVG.'
    ],
    invalidCharacteristics: [
      'Did not sweep liquidity (made a failure swing / lower high instead—classify as a Mitigation Block).',
      'Candle body closes completely back beyond the Breaker extreme after retest (OHLC close-through invalidation).'
    ],
    howICTUsesIt: 'Pairs failed Order Blocks after a sweep with OTE Fibonacci zones or overlapping Fair Value Gaps (Unicorn model) for directional continuation with clear close-based invalidation.',
    commonMistakes: [
      'Confusing a Breaker Block with a Mitigation Block (Mitigation has no prior liquidity sweep).',
      'Ignoring OHLC close-through invalidation when candles close straight back through the Breaker boundary.'
    ],
    advancedNuances: 'A Breaker Block overlapping an unmitigated Fair Value Gap creates the ICT Unicorn confluence; neither guarantees a bounce if a candle body closes completely through the Breaker.',
    prerequisites: ['Order Block', 'Liquidity Sweeps', 'Market Structure Shift'],
    relatedConcepts: ['Mitigation Block', 'Order Block', 'Fair Value Gap', '2022 Model'],
    bullishScenario: 'Price forms Swing High A near 100, leaves an origin block at B, sweeps below prior SSL at C (90), and displaces with an OHLC close above 100 to 110. The flipped down candle at B acts as a Bullish Breaker (often with a Unicorn FVG overlap) on retest toward overhead liquidity, invalidated on a close below the Breaker.',
    bearishScenario: 'Price makes Low A at 50, rallies past prior BSL at C (65), then closes cleanly below 50 with bearish displacement to 35. The flipped up candle at B acts as a Bearish Breaker on retest toward lower SSL, invalidated on an OHLC close above the Breaker.',
    counterexample: 'Price makes a Lower High (failed to sweep BSL) and breaks structure—the retested block is a Mitigation Block, NOT a Breaker.',
    counterexamples: [
      {
        title: 'The "No Liquidity Sweep" Mitigation Mistake',
        trapDescription: 'Calling a swing a Breaker Block when the swing failed to sweep prior highs/lows.',
        whyItFails: 'Without a prior sweep, it is a Mitigation Block representing failure-swing continuation rather than a trapped-sweep Breaker.',
        ruleOfThumb: 'Verify Point C swept Point A liquidity first; otherwise treat the zone as a Mitigation Block.'
      }
    ],
    causalConnections: [
      {
        targetConceptId: 'optimal_trade_entry_ote',
        targetLabel: 'Optimal Trade Entry (OTE)',
        whyThisFollows: 'Breaker Blocks frequently align with the 62% - 79% Fibonacci retracement and overlapping Unicorn FVG of the displacement leg.',
        institutionalMechanic: 'Overlap of trapped breakout mitigation, FVG rebalancing, and discount/premium equilibrium.',
        riskOfSkipping: 'Entering without checking FVG/OTE alignment or close-based invalidation can lead to catching deep pullbacks.'
      }
    ],
    timeframeMatrix: {
      htfApplication: 'Daily and 4H Breakers frame major multi-session swings across FX pairs and index futures.',
      ltfApplication: '1M-5M Breakers offer intraday structural retests during active Killzones.',
      sessionAndTiming: 'Frequently align during London Open (03:00-04:00 NY) and NY AM Open (09:30-10:30 NY).'
    },
    tradeRules: {
      entryModels: ['Limit order at the Breaker Block boundary or overlap with FVG'],
      targetingLogic: ['Opposing liquidity pool or swing extreme'],
      invalidationCriteria: 'Candle body closing completely beyond the extreme sweep wick of the setup.'
    },
    invalidationCriteria: 'Price accepting and closing candles beyond the origin swing point of the breaker.',
    diagramType: 'breaker_block',
    simplifiedExplanation: 'A Breaker is like a broken lock. Once thieves smash through it from the outside, the door swings the other way and locks them inside.'
  },
  {
    id: 'inverse_fair_value_gap',
    name: 'Inverse Fair Value Gap (IFVG)',
    category: 'imbalances',
    shortDefinition: 'A Fair Value Gap that was violated and closed through by opposing price action, flipping its role from support to resistance (or vice versa).',
    source: {
      mentorship: '2022-2023 YouTube Mentorship & Twitter Spaces',
      seriesOrMonth: '2023 Mentorship: Inversion Models & PD Array Flips',
      approximateDate: '2023',
      originalTerminology: 'Inversion Fair Value Gap (IFVG)',
      conceptStatus: 'Active Core',
      lectureReference: '2023 Mentorship Series - Inversion Delivery'
    },
    tripartiteView: {
      ictTeaching: 'Michael teaches that when an FVG fails to hold price, it does not disappear. The algorithm inverts the imbalance into an opposing PD array, providing immediate continuation entries.',
      observableMarketBehavior: 'Support-resistance flip across an orderflow void: When aggressive flow overpowers resting limit orders in a gap, the failed zone acts as a natural ceiling/floor upon retest.',
      derivedInterpretation: 'Regime shift confirmation: The failure of an expected support imbalance confirms that dominant orderflow has transitioned to aggressive selling.'
    },
    explanationLadder: {
      level1Child: 'Imagine a glass bridge. If someone stomps on it and shatters it, you can no longer walk across the top, but you can now stand under it and use the metal frame as a ceiling.',
      level2Beginner: 'A green buy gap that got smashed by a big red candle turns into a red sell gap when price tests it from below.',
      level3Trader: 'When a bullish FVG fails, do not stay in your long trade. Flip your bias to short and enter when price re-tests the underside of the violated FVG.',
      level4Advanced: 'IFVGs are especially potent when they occur after a liquidity sweep and coincide with an MSS.',
      level5ICTFramework: 'An IFVG proves that IPDA has shifted its delivery algorithm from buying dips to selling rallies.',
      whenItMatters: 'When an FVG gets completely run through by a displacement candle closing beyond it.',
      whenToIgnore: 'When price merely wicks into the gap and respects the boundaries (this is a normal FVG mitigation, not an inversion).'
    },
    whyItExists: 'When order flow aggressively shifts, previously created imbalances are blown through. These violated gaps become the new reference level for algorithmic repricing.',
    problemItSolves: 'Gives traders an immediate, objective entry framework when their original FVG idea is invalidated, turning a failed trade into a winning reversal.',
    howItForms: 'A bullish FVG forms. Instead of price bouncing, an aggressive bearish candle slices through the gap and closes below Candle 1 Low. The zone now acts as resistance.',
    chartAnatomy: 'Drawn using the exact same coordinates as the original FVG, but with the color and label flipped (e.g., Bullish FVG -> Bearish IFVG).',
    identificationRules: [
      'Identify an existing valid Fair Value Gap.',
      'Observe price violating the gap with a full candle body close beyond the outer boundary.',
      'Wait for price to retrace into the violated gap from the opposite side.',
      'Enter on the retest with stop loss placed beyond the invalidation swing.'
    ],
    validCharacteristics: [
      'Displacement candle slicing cleanly through the gap with conviction.',
      'Candle body closing fully outside the gap.',
      'Clean retest from the opposite side with rejection wicks.'
    ],
    invalidCharacteristics: [
      'Price merely wick-penetrating the gap without closing beyond it.',
      'Messy chop through the gap without directional displacement.'
    ],
    howICTUsesIt: 'Popularized heavily in ICT\'s 2023 teachings as an indispensable continuation and reversal tool.',
    commonMistakes: [
      'Assuming an FVG has inverted before a candle body actually closes beyond it.',
      'Trading IFVGs against higher timeframe orderflow.'
    ],
    advancedNuances: 'If an IFVG lines up with a Breaker Block, the confluence is considered an A+ Institutional Setup.',
    prerequisites: ['Fair Value Gap (FVG)', 'Displacement (The Engine)'],
    relatedConcepts: ['Fair Value Gap', 'Breaker Block', '2022 Model', 'Silver Bullet'],
    bullishScenario: 'A bearish FVG is broken through by an opposing 5M displacement candle closing above the far boundary; price retests the broken ceiling from above and expands toward opposing upside liquidity.',
    bearishScenario: 'A bullish FVG is pierced by a red displacement candle closing below the bottom of the gap. Price bounces back up into the gap, gets rejected, and dumps to sell-side liquidity.',
    counterexample: 'Price wicks through a bullish FVG by 2 ticks, but the candle closes inside the gap—this is a normal deep mitigation, NOT an IFVG.',
    counterexamples: [
      {
        title: 'The "Wick Only" Fake Inversion Trap',
        trapDescription: 'Treating an FVG as inverted because a long wick stabbed through it, even though the body closed inside the gap.',
        whyItFails: 'Wicks represent price testing; only body closes confirm an authentic structural inversion.',
        ruleOfThumb: 'Require a full candle body close outside the FVG before declaring an Inversion.'
      }
    ],
    causalConnections: [
      {
        targetConceptId: 'ict_2022_model',
        targetLabel: 'ICT 2022 Mentorship Model',
        whyThisFollows: 'When standard 2022 model FVGs fail, IFVGs provide the immediate counter-trend execution trigger.',
        institutionalMechanic: 'Capitalizing on failed orderflow and forced retail stop liquidations.',
        riskOfSkipping: 'Holding onto losing biases instead of adapting to algorithmic inversion.'
      }
    ],
    timeframeMatrix: {
      htfApplication: '1H and 4H IFVGs dictate strong multi-day trend continuations.',
      ltfApplication: '1M-5M IFVGs provide rapid intraday scalping entries.',
      sessionAndTiming: 'Highly effective during the New York PM session (13:30-15:00 NY).'
    },
    tradeRules: {
      entryModels: ['Limit order at the retested boundary of the inverted gap'],
      targetingLogic: ['Opposing liquidity pool (BSL or SSL)'],
      invalidationCriteria: 'Candle body closing back inside and through the inverted gap.'
    },
    invalidationCriteria: 'Price trading back through and closing beyond the opposite side of the inverted gap.',
    diagramType: 'fvg_formation',
    simplifiedExplanation: 'An IFVG is a turnstile that used to only let people in. Once it gets kicked open in the opposite direction, it now only lets people out.'
  },
  {
    id: 'ict_2022_model',
    name: 'ICT 2022 Mentorship Model',
    category: 'models',
    shortDefinition: 'The canonical 5-step retail mentorship framework: 1. Higher Timeframe Liquidity Sweep, 2. Lower Timeframe Displacement, 3. Market Structure Shift, 4. FVG Retracement Entry, 5. Target Opposing Liquidity.',
    source: {
      mentorship: '2022 YouTube Mentorship',
      seriesOrMonth: '2022 YouTube Mentorship Series (Episodes 1-41)',
      approximateDate: '2022',
      originalTerminology: 'The 2022 Model / Core Execution Framework',
      conceptStatus: 'Active Core',
      lectureReference: '2022 Mentorship Episode 1-5'
    },
    tripartiteView: {
      ictTeaching: 'Michael released the 2022 model as a complete, self-contained index and forex trading system that anyone can execute mechanically without complex indicators.',
      observableMarketBehavior: 'Complete institutional orderflow delivery cycle: Liquidity capture -> Momentum impulse -> Structural break -> Imbalance rebalance -> Target expansion.',
      derivedInterpretation: 'Systematic statistical trading edge: The model combines model-based liquidity triggers with positive skew reward-to-risk (typically 1:2.5 to 1:4).'
    },
    explanationLadder: {
      level1Child: '1. Wait for someone to touch the electric fence (Liquidity Sweep). 2. Watch everyone run away in fear (Displacement). 3. See the exit door open (MSS). 4. Step through the doorway calmly (FVG Entry). 5. Collect the prize at the finish line (Target).',
      level2Beginner: 'Step 1: Old high or low swept. Step 2: Strong fast candles. Step 3: Breaks previous swing. Step 4: Buy at the empty gap. Step 5: Take profit at the next old low.',
      level3Trader: 'Execute exclusively during Killzones (02:00-05:00 or 08:30-11:00 NY time). If there is no liquidity sweep prior to displacement, DO NOT TAKE THE TRADE.',
      level4Advanced: 'Ensure the sweep occurs at a Higher Timeframe (HTF) level like Daily High/Low or 1H PD Array to maximize win rate.',
      level5ICTFramework: 'The 2022 model captures the complete algorithmic delivery sequence of IPDA from liquidity extraction to repricing.',
      whenItMatters: 'During London and NY Killzones when HTF liquidity has just been swept.',
      whenToIgnore: 'During mid-day lunch consolidation (12:00-13:00 NY) or ahead of major FOMC / CPI announcements.'
    },
    whyItExists: 'Synthesizes all core ICT concepts into a repeatable, rule-based algorithmic checklist with clear entry, stop, and target rules.',
    problemItSolves: 'Prevents over-trading and guessing by giving the trader an unambiguous 5-step checklist.',
    howItForms: '1. Price sweeps BSL or SSL. 2. Price produces aggressive displacement. 3. Displacement breaks a structural swing (MSS). 4. A clean 3-candle FVG forms. 5. Price retraces into the FVG for entry.',
    chartAnatomy: 'Clearly marked with: (1) Liquidity Sweep line, (2) Displacement leg with MSS label, (3) Shaded FVG box with 50% CE line, (4) Entry limit order, (5) Stop loss beyond swing, (6) Target at opposing liquidity.',
    identificationRules: [
      'Rule 1: Must sweep HTF Liquidity (BSL or SSL) or tap HTF PD Array.',
      'Rule 2: Lower timeframe (1M-5M) must produce clean displacement with large candle bodies.',
      'Rule 3: Must create a confirmed Market Structure Shift (MSS) with candle body close.',
      'Rule 4: Must leave a clean, unfilled Fair Value Gap (FVG).',
      'Rule 5: Entry on FVG or 50% CE with stop beyond the displacement origin swing.'
    ],
    validCharacteristics: [
      'All 5 steps occur in strict chronological order.',
      'Trade takes place inside the designated session Killzone.',
      'Minimum Reward-to-Risk ratio of 1:2 to the objective target.'
    ],
    invalidCharacteristics: [
      'Skipping the liquidity sweep and entering on random FVGs.',
      'Entering before the MSS is confirmed by a candle body close.'
    ],
    howICTUsesIt: 'The flagship teaching model for intraday Index (NQ, ES) and Forex (EUR/USD, GBP/USD) trading.',
    commonMistakes: [
      'Taking trades when displacement didn\'t break any structural swing (no MSS).',
      'Chasing the market order instead of patiently waiting for the limit fill in the FVG.'
    ],
    advancedNuances: 'If SMT Divergence is present at the liquidity sweep point (e.g. ES sweeps high but NQ fails to sweep high), the setup is considered an A+ Tier 1 execution.',
    prerequisites: ['Buy/Sell Side Liquidity', 'Displacement', 'Market Structure Shift', 'Fair Value Gap'],
    relatedConcepts: ['Silver Bullet Model', 'Optimal Trade Entry', 'SMT Divergence', 'Power of Three'],
    bullishScenario: '1. 15M SSL is swept at 09:35 NY. 2. The 5M chart prints clean upward displacement. 3. Price breaks above the 09:30 swing high (MSS). 4. A 5M FVG remains around 18,250. 5. A limit retest into the FVG holds with invalidation below the 18,238 sweep low toward the 18,300 BSL pool.',
    bearishScenario: '1. Daily BSL is swept at London open. 2. The 1M chart displaces downward cleanly. 3. A 1M bearish MSS confirms with body close. 4. Price retests the 1M FVG. 5. Expansion targets Asian Low SSL with close-above-swing invalidation.',
    counterexample: 'A trader spots an FVG and enters long, but forgets that NO liquidity was swept and structure never shifted—price continues lower through the gap.',
    counterexamples: [
      {
        title: 'The "Premature FVG" Trap',
        trapDescription: 'Entering an FVG formed during a move that did not sweep any liquidity.',
        whyItFails: 'Without a liquidity sweep and displacement shift, an FVG often lacks directional backing.',
        ruleOfThumb: 'No sweep and MSS confirmation, no 2022 entry—verify Step 1 before Step 4.'
      }
    ],
    causalConnections: [
      {
        targetConceptId: 'silver_bullet_model',
        targetLabel: 'ICT Silver Bullet Model',
        whyThisFollows: 'The Silver Bullet compresses the 2022 model rules into a precise 60-minute algorithmic time window.',
        institutionalMechanic: 'Algorithmic time-based delivery executes the 2022 model within strict hourly windows.',
        riskOfSkipping: 'Trading outside algorithmic time windows increases chop and decreases hit rate.'
      }
    ],
    timeframeMatrix: {
      htfApplication: 'HTF (Daily/1H) provides the Draw on Liquidity (DOL) and sweep target.',
      ltfApplication: '1M-5M provides the displacement, MSS, and FVG entry.',
      sessionAndTiming: 'Best executed between 09:50 and 11:15 AM NY time.'
    },
    tradeRules: {
      entryModels: ['Limit order placed at the FVG boundary or 50% Consequent Encroachment (CE)'],
      targetingLogic: ['Opposing session liquidity (Asian High/Low, London High/Low, or PDH/PDL)'],
      invalidationCriteria: 'Price breaking and closing beyond the swing extreme that initiated the displacement leg.'
    },
    invalidationCriteria: 'Price violating the swing high/low that generated the displacement leg.',
    diagramType: 'top_down_matrix',
    simplifiedExplanation: 'The 2022 Model is a 5-step recipe. If you bake a cake and forget the flour (liquidity sweep) or forget the sugar (displacement), the cake fails.'
  },
  {
    id: 'silver_bullet_model',
    name: 'ICT Silver Bullet Model',
    category: 'models',
    shortDefinition: 'A time-window execution framework focusing on three 1-hour New York-local windows—03:00–04:00 (London), 10:00–11:00 (NY AM), and 14:00–15:00 (NY PM) in America/New_York time—pairing a liquidity objective with a completed three-candle FVG.',
    source: {
      mentorship: '2023 YouTube Mentorship & Live Streams',
      seriesOrMonth: '2023 YouTube Mentorship: The Silver Bullet Hour',
      approximateDate: '2023',
      originalTerminology: 'The ICT Silver Bullet Hour',
      conceptStatus: 'Active Core',
      lectureReference: '2023 Silver Bullet Series - Video 1 & 2'
    },
    tripartiteView: {
      ictTeaching: 'ICT defines three specific 60-minute America/New_York windows—03:00–04:00 (London), 10:00–11:00 (NY AM), and 14:00–15:00 (NY PM)—where a completed Fair Value Gap formed inside the active hour can be evaluated toward an external liquidity objective.',
      observableMarketBehavior: 'During key session handoffs and morning/afternoon order-flow bursts, liquidity expansion often establishes an FVG inside these 60-minute windows toward a nearby swing high or low.',
      derivedInterpretation: 'Time-window discipline focuses observation on fixed hourly intervals with DST-aware America/New_York timing, though no window guarantees a daily setup or completed fill.'
    },
    explanationLadder: {
      level1Child: 'Imagine three scheduled train departures each day (03:00, 10:00, and 14:00 NY time). You check the clock first and only look for the completed FVG inside those exact one-hour windows.',
      level2Beginner: 'Inside one of the three Silver Bullet hours (03:00–04:00 London, 10:00–11:00 NY AM, or 14:00–15:00 NY PM), identify a nearby liquidity draw and wait for a clean 1M/5M Fair Value Gap.',
      level3Trader: 'Target the next logical opposing liquidity pool (such as Asian, London, or intraday swing highs/lows) rather than expecting unbounded continuation after the hour closes.',
      level4Advanced: 'Check if the preceding session open (such as 02:00 London or 09:30–10:00 NY) already swept opposing liquidity; a clean FVG formed inside 03:00–04:00, 10:00–11:00, or 14:00–15:00 then aligns with the day\'s Draw on Liquidity.',
      level5ICTFramework: 'The three Silver Bullet hours align LTF imbalance delivery with London, NY AM, and NY PM session liquidity rotation, adjusting automatically for US daylight-saving time.',
      whenItMatters: 'During 03:00–04:00, 10:00–11:00, or 14:00–15:00 America/New_York time when a clear HTF/intraday liquidity pool sits within reach.',
      whenToIgnore: 'Outside the three 60-minute windows or when price sits in dead consolidation with no reachable liquidity target.'
    },
    whyItExists: 'Reduces screen fatigue by limiting observation to three structured 60-minute America/New_York windows rather than trading random hours.',
    problemItSolves: 'Helps prevent over-trading and midday chop by anchoring imbalance setups to fixed clock windows and clear opposing liquidity pools.',
    howItForms: 'Wait for 03:00–04:00 (London), 10:00–11:00 (NY AM), or 14:00–15:00 (NY PM) NY time, identify the Draw on Liquidity, wait for a completed three-candle FVG inside the hour, and define close-based invalidation before entry.',
    chartAnatomy: 'Vertical shaded bands highlighting the three 1-hour Silver Bullet windows (03:00–04:00, 10:00–11:00, 14:00–15:00 NY) with the liquidity sweep, active FVG, and opposing Draw on Liquidity marked.',
    identificationRules: [
      'Verify America/New_York DST time falls strictly inside 03:00–04:00 (London), 10:00–11:00 (NY AM), or 14:00–15:00 (NY PM).',
      'Identify the nearby Draw on Liquidity (BSL or SSL) on the 15M/1H chart beforehand.',
      'Wait for a completed three-candle Fair Value Gap inside the active 60-minute window.',
      'Anchor invalidation beyond the swing origin or far FVG boundary before limit evaluation.',
      'Objective targets are opposing swing/session liquidity pools within the structural leg rather than fixed pip or handle quotas.'
    ],
    validCharacteristics: [
      'Clear draw on liquidity visible on the 15M/1H chart.',
      'Completed three-candle FVG formed inside 03:00–04:00, 10:00–11:00, or 14:00–15:00 NY time.',
      'Explicit invalidation level and realistic liquidity objective defined before entry.'
    ],
    invalidCharacteristics: [
      'Taking trades after a Silver Bullet hour expires (e.g., 11:15 AM or 15:15 PM).',
      'Trading inside tight consolidation chop with no clear liquidity draw.'
    ],
    howICTUsesIt: 'Provides a focused three-window intraday framework for London, NY AM, and NY PM delivery toward clear liquidity pools.',
    commonMistakes: [
      'Forcing a trade late in the hour when no clean FVG formed inside the window.',
      'Holding aggressively past the window or ignoring opposing liquidity pools along the delivery path.'
    ],
    advancedNuances: 'Scheduled 10:00 AM macro releases (such as ISM or Consumer Confidence) or London/NY PM macro handoffs can produce the displacement forming a window FVG—verify spread behavior and window boundaries carefully.',
    prerequisites: ['Fair Value Gap', 'Sessions & Killzones', 'Draw on Liquidity'],
    relatedConcepts: ['2022 Model', 'Sessions & Killzones', 'Power of Three'],
    bullishScenario: 'At 10:03 AM NY (NY AM Silver Bullet), NQ sweeps the London Low, prints 1M bullish displacement leaving an FVG near 18,320, retests the gap with invalidation below the 18,312 sweep low, and expands toward overhead BSL at 18,340.',
    bearishScenario: 'At 03:15 AM NY (London SB) or 10:05 AM NY (NY AM SB), EUR/USD sweeps Previous Day High, completes a 5M bearish FVG inside the hour, and delivers downward toward the Previous Day Low SSL with invalidation above the sweep high.',
    counterexample: 'A trader enters a setup at 11:30 AM NY during midday chop—outside all three Silver Bullet windows—and gets stopped out in directionless range drift.',
    counterexamples: [
      {
        title: 'The "Outside the Window" Trap',
        trapDescription: 'Entering an FVG at 11:15 AM NY or 15:15 PM NY and calling it a Silver Bullet.',
        whyItFails: 'The trade falls outside the three defined 60-minute America/New_York windows, often entering low-follow-through transition chop.',
        ruleOfThumb: 'Verify 03:00–04:00, 10:00–11:00, or 14:00–15:00 NY time; stand aside if no clean FVG forms inside the hour.'
      }
    ],
    causalConnections: [
      {
        targetConceptId: 'sessions_killzones_timing',
        targetLabel: 'Sessions & Killzones Timing',
        whyThisFollows: 'Understanding London, NY AM, and NY PM killzone rotation frames where each of the three Silver Bullet hours sits.',
        institutionalMechanic: 'Session orderflow synchronizes liquidity draws across the three hourly observation windows.',
        riskOfSkipping: 'Trading blindly without knowing which session high or low already swept liquidity weakens window alignment.'
      }
    ],
    timeframeMatrix: {
      htfApplication: 'Daily/1H chart determines the overarching Draw on Liquidity (BSL or SSL).',
      ltfApplication: '1M-5M chart provides the completed three-candle FVG inside the hour.',
      sessionAndTiming: 'Strictly 03:00–04:00 (London), 10:00–11:00 (NY AM), and 14:00–15:00 (NY PM) America/New_York time (DST-adjusted).'
    },
    tradeRules: {
      entryModels: ['Limit evaluation on a completed three-candle FVG formed inside 03:00–04:00, 10:00–11:00, or 14:00–15:00 NY time'],
      targetingLogic: ['Nearest opposing session high/low, intraday swing, or HTF liquidity pool'],
      invalidationCriteria: 'Candle body closing beyond the far FVG edge or displacement swing origin.'
    },
    invalidationCriteria: 'Price failing to form/hold the window FVG or closing beyond the displacement swing origin.',
    diagramType: 'session_timeline',
    simplifiedExplanation: 'The Silver Bullet gives you three one-hour New York windows (03:00–04:00, 10:00–11:00, and 14:00–15:00 NY) to pair a clear liquidity target with a completed FVG—nothing outside those hours qualifies.'
  },
  {
    id: 'power_of_three_amd',
    name: 'Power of Three (AMD): Accumulation, Manipulation, Distribution',
    category: 'time_sessions',
    shortDefinition: 'The universal 3-phase delivery cycle of every candlestick or session: Accumulation (consolidation near Open), Manipulation (false move opposite to true direction / Judas Swing), and Distribution (expansion toward true target).',
    source: {
      mentorship: '2016-2017 Core Content & Scout Sniper Series',
      seriesOrMonth: 'Core Content Month 3: Time & Price Theory / Power of 3',
      approximateDate: '2016',
      originalTerminology: 'Power of Three (PO3) / Open-High-Low-Close (OHLC) Anatomy',
      conceptStatus: 'Foundational',
      lectureReference: 'Core Content Month 3 - Video 1 & 2'
    },
    tripartiteView: {
      ictTeaching: 'Michael teaches that every daily candle follows the Open, High, Low, Close (OHLC) algorithmic template. In a bullish day: Open near the low -> Manipulation drops below the Open -> Expansion drives up to the high -> Close near the high.',
      observableMarketBehavior: 'Opening range auction: Price consolidates at the open, fakes out retail breakout traders by stabbing through range support, absorbs sell stops, and then trends aggressively in the true intended direction.',
      derivedInterpretation: 'Auction Market Theory (AMT) value area testing: Price probes outside the initial balance to test for responsive activity before initiating one-sided trend expansion.'
    },
    explanationLadder: {
      level1Child: 'Imagine a soccer player who looks to the left, fakes a kick to the left to fool the goalie, and then kicks the ball hard into the right corner of the goal.',
      level2Beginner: 'A bullish day starts flat, dips downward to trick people into selling, and then shoots up all day long to finish at the very top.',
      level3Trader: 'Buy BELOW the opening price (in Discount manipulation) on bullish days. Sell ABOVE the opening price (in Premium manipulation) on bearish days.',
      level4Advanced: 'Asian Session = Accumulation. London Session Open = Manipulation (Judas Swing). New York Session = Distribution (Main trend).',
      level5ICTFramework: 'PO3 is the core DNA of IPDA. Understanding PO3 prevents buying at the top of the manipulation phase.',
      whenItMatters: 'Every single trading day at London Open (02:00 NY) and NY Open (08:30 NY).',
      whenToIgnore: 'On consolidation days preceding massive central bank rate announcements.'
    },
    whyItExists: 'Smart money cannot accumulate a large position at the open without running stops below the open to create the required counterparty liquidity.',
    problemItSolves: 'Stops traders from buying the fake breakout and gives them the confidence to buy when the chart looks temporarily bearish.',
    howItForms: 'Phase 1: Accumulation (Asian Range). Phase 2: Manipulation / Judas Swing (London pushes below Asian low). Phase 3: Distribution (Price reverses and rallies all day into NY session).',
    chartAnatomy: 'Annotated with Midnight Open line (00:00 NY) or 08:30 Open line, with shaded boxes for Accumulation, Manipulation wick below open, and Distribution body.',
    identificationRules: [
      'Mark the 00:00 NY (Midnight Open) and 08:30 NY Open prices.',
      'If Daily Bias is Bullish: Look for manipulation BELOW the Midnight Open.',
      'If Daily Bias is Bearish: Look for manipulation ABOVE the Midnight Open.',
      'Enter during the manipulation phase when price sweeps session liquidity.'
    ],
    validCharacteristics: [
      'Manipulation phase creates a swift liquidity sweep.',
      'Distribution phase shows steady, strong displacement candles.',
      'Close occurs near the extreme high (bullish) or low (bearish).'
    ],
    invalidCharacteristics: [
      'Sideways chop that never expands out of the opening range.',
      'Price continues in the direction of the manipulation without reversing (true trend day, not manipulation).'
    ],
    howICTUsesIt: 'The foundational architectural concept for daily candle forecasting and intraday directional bias.',
    commonMistakes: [
      'Buying above the Midnight Open on a bullish day (buying in Premium).',
      'Selling the Judas Swing breakdown at the very bottom.'
    ],
    advancedNuances: 'If the manipulation phase extends beyond 04:00 AM NY time in London without reversing, London is establishing a true trend day rather than a Judas Swing.',
    prerequisites: ['Candlestick OHLC Anatomy', 'Sessions & Killzones', 'Liquidity Pools'],
    relatedConcepts: ['Sessions & Killzones', 'Judas Swing', '2022 Model', 'Silver Bullet'],
    bullishScenario: 'Midnight Open is 1.0850. Asian session ranges between 1.0840 and 1.0860. London opens, plunges price to 1.0820 (sweeping Asian Low below Open). Price prints bullish MSS and rallies to 1.0920 at NY close.',
    bearishScenario: 'Midnight Open is 15,400. London rallies to 15,460 (above Open), taps 4H Bearish FVG, and dumps to 15,200 by NY PM session.',
    counterexample: 'Price opens, moves straight up without any downward manipulation below open, and never retraces—this is a runaway expansion day.',
    counterexamples: [
      {
        title: 'The "Buying Above the Open" Trap',
        trapDescription: 'Entering long on a bullish day when price has already expanded far above the Midnight Open without pulling back into discount.',
        whyItFails: 'You are buying in deep Premium during the late distribution phase, making you vulnerable to pullbacks.',
        ruleOfThumb: 'Evaluate long ideas below or near the Midnight Open during the manipulation phase rather than chasing late expansion.'
      }
    ],
    causalConnections: [
      {
        targetConceptId: 'sessions_killzones_timing',
        targetLabel: 'Sessions & Killzones Timing',
        whyThisFollows: 'PO3 phases map directly onto the three major trading sessions (Asia = Accumulation, London = Manipulation, NY = Distribution).',
        institutionalMechanic: 'Interbank clearing houses operate on strict international timezone schedules.',
        riskOfSkipping: 'Trading PO3 without session context leads to misidentifying manipulation timing.'
      }
    ],
    timeframeMatrix: {
      htfApplication: 'Weekly candle PO3: Monday/Tuesday creates the low of the week; Wednesday/Thursday expands; Friday distributes.',
      ltfApplication: 'Daily candle PO3: London creates the low of the day; NY distributes to the high of the day.',
      sessionAndTiming: 'London Judas Swing occurs between 02:00 and 04:00 AM NY; NY Judas occurs between 08:30 and 09:30 AM NY.'
    },
    tradeRules: {
      entryModels: ['Buy in the manipulation dip below the Midnight Open after an SSL sweep + MSS'],
      targetingLogic: ['External BSL above the Asian High or Previous Day High'],
      invalidationCriteria: 'Price accepting below the daily manipulation low with continued bearish orderflow.'
    },
    invalidationCriteria: 'Price failing to reverse after the manipulation and continuing to break through HTF invalidation levels.',
    diagramType: 'po3_amd',
    simplifiedExplanation: 'AMD is a 3-act magic trick: Act 1 (Accumulation): Show the empty hat. Act 2 (Manipulation): Distract the audience with your left hand. Act 3 (Distribution): Pull the rabbit out with your right hand.'
  },
  {
    id: 'sessions_killzones_timing',
    name: 'Sessions & Killzones Timing',
    category: 'time_sessions',
    shortDefinition: 'The algorithmic time windows where institutional interbank liquidity injection peaks: Asian Session (19:00 - 00:00), London Killzone (02:00 - 05:00), New York AM Killzone (08:30 - 11:00), and London Close (10:00 - 12:00 NY).',
    source: {
      mentorship: '2016-2017 Core Content & Scout Sniper Series',
      seriesOrMonth: 'Core Content Month 3: Time & Price Theory',
      approximateDate: '2016',
      originalTerminology: 'The ICT Killzones & Central Bank Dealer Range (CBDR)',
      conceptStatus: 'Active Core',
      lectureReference: 'Core Content Month 3 - Killzone Mechanics'
    },
    tripartiteView: {
      ictTeaching: 'Michael teaches that time is more important than price. The algorithm operates on specific clock-based macros. A setup that appears outside a Killzone is uncertain and should be completely ignored.',
      observableMarketBehavior: 'Global banking settlement and market open schedules: London and New York banking desks process the overwhelming majority of global foreign exchange and futures volume, causing predictable volatility spikes.',
      derivedInterpretation: 'Time-of-day liquidity filtering: Systematic trading models filter out 80% of false signals simply by restricting trade execution to high-volume market open windows.'
    },
    explanationLadder: {
      level1Child: 'You wouldn\'t go to a supermarket at 3:00 AM when the lights are off and the doors are locked. You go when the store is open, the shelves are stocked, and everyone is shopping.',
      level2Beginner: 'Only trade during the major financial center opens: London (02:00 - 05:00 AM NY) and New York (08:30 - 11:00 AM NY). Stay away during the quiet lunch hours.',
      level3Trader: 'Mark the high and low of the Asian session. Watch for London to sweep one side of the Asian range to form the high or low of the day.',
      level4Advanced: 'Understand the New York Open (09:30 equities open) and 10:00 AM macro liquidity injection. London Close (10:30-11:30 NY) often causes intraday retracements.',
      level5ICTFramework: 'IPDA releases programmatic liquidity runs during Killzone macros to engineer the daily high or low.',
      whenItMatters: 'Every day during 02:00-05:00 AM NY and 08:30-11:00 AM NY.',
      whenToIgnore: 'During Asian consolidation (unless trading AUD/NZD/JPY pairs) and NY Lunch (12:00-13:00 NY).'
    },
    whyItExists: 'Activity varies by instrument, venue, session, holidays and news. Large orders can execute outside the listed study windows.',
    problemItSolves: 'Prevents traders from getting chopped to pieces during low-liquidity drift periods.',
    howItForms: 'Synchronized with the opening of London and New York financial exchanges and economic data releases (08:30 AM / 10:00 AM NY).',
    chartAnatomy: 'Vertical shaded bands highlighting Asian (19:00-00:00), London (02:00-05:00), and NY AM (08:30-11:00) with key highs/lows marked.',
    identificationRules: [
      'Convert all charts strictly to UTC-5 (New York / Eastern Time).',
      'Asian Session: 19:00 - 00:00 NY (sets the initial benchmark range).',
      'London Killzone: 02:00 - 05:00 AM NY (frequently forms Low/High of the day).',
      'New York AM Killzone: 08:30 - 11:00 AM NY (highest volume and index volatility).',
      'London Close: 10:00 AM - 12:00 PM NY (profit taking & reversals).'
    ],
    validCharacteristics: [
      'Execution occurs strictly inside the Killzone window.',
      'Economic news releases (08:30 / 10:00 AM) act as catalysts for displacement.',
      'Clear session liquidity sweep precedes the trade.'
    ],
    invalidCharacteristics: [
      'Entering setups at 12:30 PM (lunch dead zone) or 16:30 PM (after-market close).'
    ],
    howICTUsesIt: 'The absolute temporal filter for all trade ideas: "Time first, then Price."',
    commonMistakes: [
      'Trading on local computer time instead of synchronizing to New York time.',
      'Holding intraday scalp trades through the 12:00 PM NY lunch transition.'
    ],
    advancedNuances: 'If London expands in one direction without retracing, New York will often provide a continuation setup at 09:30-10:00 AM after a brief pullback into a 15M FVG.',
    prerequisites: ['Market Mechanics', 'Candlestick Anatomy'],
    relatedConcepts: ['Power of Three', 'Silver Bullet Model', '2022 Model', 'Judas Swing'],
    bullishScenario: 'The Asian Session builds a compact range. London opens around 02:30 NY, dips below the Asian Low to sweep SSL, confirms a 5M bullish MSS, and expands toward the Asian High and Previous Day High.',
    bearishScenario: 'NY AM opens at 08:30 NY, rallies above the London High around 09:30 NY to sweep BSL, confirms opposing displacement, and delivers lower toward sell-side liquidity into London Close.',
    counterexample: 'A trader enters a 1M FVG at 12:45 PM NY during lunch chop and gets stopped out repeatedly in tight, overlapping range noise.',
    counterexamples: [
      {
        title: 'The "NY Lunch Chop" Trap',
        trapDescription: 'Entering setups between 12:00 PM and 01:00 PM Eastern Time when algorithms reduce quote frequency.',
        whyItFails: 'Desk traders are at lunch, volume dries up, and price oscillates in random noise.',
        ruleOfThumb: 'Never enter new positions between 12:00 and 01:00 PM NY.'
      }
    ],
    causalConnections: [
      {
        targetConceptId: 'ict_2022_model',
        targetLabel: 'ICT 2022 Mentorship Model',
        whyThisFollows: 'The 2022 model is designed to be executed specifically within the London and New York AM Killzones.',
        institutionalMechanic: 'Aligning model rules with peak interbank orderflow maximizes follow-through velocity.',
        riskOfSkipping: 'Executing the model during off-hours leads to frustrating false breakouts and slow stop-outs.'
      }
    ],
    timeframeMatrix: {
      htfApplication: 'Daily high/low is formed during London (70% probability) or New York (30% probability).',
      ltfApplication: '1M-5M execution timing is aligned with session macro windows (e.g. 09:50-10:10 AM macro).',
      sessionAndTiming: 'All timing must strictly use New York Eastern Time (UTC-5 / UTC-4 DST).'
    },
    tradeRules: {
      entryModels: ['Limit orders placed only when time is within active Killzone boundaries'],
      targetingLogic: ['Opposing session high/low (e.g., Target Asian Low during London)'],
      invalidationCriteria: 'If trade has not delivered by the end of the Killzone, close or move to breakeven.'
    },
    invalidationCriteria: 'Session window expiring without price reaching the target.',
    diagramType: 'session_timeline',
    simplifiedExplanation: 'Killzones are like the rush hour on a subway. If you want a train every 2 minutes, you go during rush hour. If you go at midnight, you wait for an hour.'
  },
  {
    id: 'smt_divergence',
    name: 'SMT Divergence (Smart Money Technique)',
    category: 'models',
    shortDefinition: 'An intermarket divergence between closely correlated assets (e.g. ES vs NQ, EUR/USD vs GBP/USD, DXY vs Pairs) where one asset sweeps a key high/low while the other fails to do so, signaling institutional accumulation or distribution.',
    source: {
      mentorship: '2016-2017 Core Content & Scout Sniper Series',
      seriesOrMonth: 'Core Content Month 8: Intermarket Analysis & SMT Divergence',
      approximateDate: '2016',
      originalTerminology: 'Smart Money Technique (SMT) Divergence',
      conceptStatus: 'Advanced Execution',
      lectureReference: 'Core Content Month 8 - SMT Divergence Mechanics'
    },
    tripartiteView: {
      ictTeaching: 'Michael teaches that correlated assets must move in harmony. When one asset makes a higher high but a sister asset makes a lower high, it proves that smart money is actively distributing the weaker asset while spoofing the stronger one.',
      observableMarketBehavior: 'Relative strength divergence between correlated index futures or currency pairs due to asymmetrical institutional order flow distribution.',
      derivedInterpretation: 'Intermarket lead-lag relationship: When institutional capital unloads long positions, the asset with greater fundamental or liquidity weakness fails to make a new high, telegraphing a market-wide reversal.'
    },
    explanationLadder: {
      level1Child: 'Imagine twin brothers running a race. Usually they finish together. If Twin A crosses the finish line but Twin B trips and stops 10 feet early, you know Twin B is exhausted and both will stop running soon.',
      level2Beginner: 'Compare S&P 500 (ES) and Nasdaq (NQ). If NQ makes a new highest peak today, but ES fails to make a new peak (makes a lower peak), an SMT divergence has occurred. Expect a drop.',
      level3Trader: 'Once directional bias is confirmed, consider the relatively weaker asset for shorts (or stronger asset for longs), subject to that chart\'s own FVG/MSS and invalidation.',
      level4Advanced: 'Combine SMT with DXY (US Dollar Index). If DXY makes a lower low, but EUR/USD fails to make a higher high, EUR/USD is harboring hidden institutional selling.',
      level5ICTFramework: 'SMT Divergence is the ultimate institutional confirmation tool for IPDA manipulation phases.',
      whenItMatters: 'At major HTF turning points when price sweeps key BSL or SSL.',
      whenToIgnore: 'Inside choppy sideways ranges when neither asset is at a key liquidity level.'
    },
    whyItExists: 'Institutional market makers cannot hide their footprints across multiple correlated markets simultaneously; divergence reveals their true intent.',
    problemItSolves: 'Confirms whether a liquidity sweep is genuine or a trap with near-certainty.',
    howItForms: 'Occurs at swing points: In a bearish setup, Asset A makes a Higher High while Asset B makes a Lower High. In a bullish setup, Asset A makes a Lower Low while Asset B makes a Higher Low.',
    chartAnatomy: 'Two side-by-side or stacked charts with horizontal dotted lines showing the swing high on Asset A (breached) and Asset B (unbreached).',
    identificationRules: [
      'Compare correlated pairs: ES vs NQ, EUR/USD vs GBP/USD, or DXY vs EUR/USD.',
      'Bullish SMT: Asset A makes Lower Low (sweeps SSL), Asset B makes Higher Low (fails to sweep).',
      'Bearish SMT: Asset A makes Higher High (sweeps BSL), Asset B makes Lower High (fails to sweep).',
      'Must occur at a key HTF point of interest (PD Array) during a Killzone.'
    ],
    validCharacteristics: [
      'Clean divergence visible across identical timeframes.',
      'Occurs during London Open or NY Open Killzones.',
      'Immediate displacement follows on both assets.'
    ],
    invalidCharacteristics: [
      'Minor wick discrepancies on 5-second charts.',
      'Divergence between completely uncorrelated assets (e.g. Gold vs Crude Oil).'
    ],
    howICTUsesIt: 'The definitive confirmation filter to upgrade a standard setup into a Tier-1 model-based trade.',
    commonMistakes: [
      'Shorting the strong asset that made the higher high instead of the weak asset that failed to make the high.',
      'Searching for SMT in the middle of a trend without any HTF liquidity context.'
    ],
    advancedNuances: 'Triple SMT compares ES, NQ, and YM (Dow Jones) simultaneously. If two sweep a high while the lagging third fails to confirm at matched timestamps, that crack warns of potential reversal until the lagging market catches up and invalidates the divergence.',
    prerequisites: ['Market Structure', 'Liquidity Pools', 'Intermarket Analysis'],
    relatedConcepts: ['2022 Model', 'Buy/Sell Side Liquidity', 'Sessions & Killzones'],
    bullishScenario: 'NQ sweeps the Asian Low at 09:35 AM NY while ES holds above its matching Asian Low (higher low) at the same timestamp. Both index futures confirm displacement upward toward prior highs, invalidated on a break of the NQ sweep low.',
    bearishScenario: 'EUR/USD sweeps the prior day high while GBP/USD fails to break its own prior high at the same matched timestamp; both pairs subsequently print bearish displacement toward opposing SSL.',
    counterexample: 'Both ES and NQ make clean higher highs together and continue expanding—this is correlated trend continuation, NOT SMT.',
    counterexamples: [
      {
        title: 'The "Uncorrelated Pair" SMT Trap',
        trapDescription: 'Looking for SMT divergence between assets that have low correlation coefficients (e.g. Bitcoin vs Natural Gas).',
        whyItFails: 'SMT relies on shared liquidity pools and interbank arbitrage algorithms between tightly correlated instruments.',
        ruleOfThumb: 'Only use ES/NQ/YM, EUR/GBP/DXY, or US10Y/US30Y.'
      }
    ],
    causalConnections: [
      {
        targetConceptId: 'ict_2022_model',
        targetLabel: 'ICT 2022 Mentorship Model',
        whyThisFollows: 'Adding SMT divergence confirmation to Step 1 (Liquidity Sweep) elevates the 2022 model to maximum statistical probability.',
        institutionalMechanic: 'Intermarket divergence confirms genuine institutional sponsorship before entering.',
        riskOfSkipping: 'Trading sweeps without SMT risks entering into strong trend continuation breakouts.'
      }
    ],
    timeframeMatrix: {
      htfApplication: 'Daily SMT Divergence flags macro market cycle tops and bottoms.',
      ltfApplication: '1M-5M SMT provides precision entry timing during the 09:30-10:00 AM NY open.',
      sessionAndTiming: 'Most potent between 03:00-04:00 AM NY (London) and 09:30-10:30 AM NY.'
    },
    tradeRules: {
      entryModels: ['Enter on the weaker asset for shorts or stronger asset for longs after MSS confirms.'],
      targetingLogic: ['Opposing liquidity pool on the target asset.'],
      invalidationCriteria: 'Price breaking through the divergence high/low with strong acceptance.'
    },
    invalidationCriteria: 'Price breaking and accepting beyond the divergence swing extreme.',
    diagramType: 'top_down_matrix',
    simplifiedExplanation: 'SMT is like a tandem bicycle. If one rider pedals forward while the other stops pedaling, the bicycle slows down and wobbles before stopping.'
  },
  {
    id: 'daily_bias_masood',
    name: 'Daily Bias (4-Pillar Framework)',
    category: 'time_sessions',
    shortDefinition: 'A structured daily bias process evaluating Higher Timeframe (HTF) Draw on Liquidity, Previous Day High/Low (PDH/PDL) sweep vs. body-close acceptance, and the 00:00 NY Midnight Open—always including invalidation and a Neutral stand-aside option.',
    source: {
      mentorship: 'ICT Core Content & Daily Bias Curriculum',
      seriesOrMonth: 'Daily Bias & Directional Delivery Protocol',
      approximateDate: '2026',
      originalTerminology: '4-Pillar Daily Bias & Draw on Liquidity',
      conceptStatus: 'Active Core',
      lectureReference: 'ICT Daily Bias: Sweep vs. Acceptance & Invalidation'
    },
    tripartiteView: {
      ictTeaching: 'ICT frames each daily session around Power of Three (Open, Manipulation, Distribution, Close) alongside Previous Day High/Low (PDH/PDL) and the Draw on Liquidity (DOL).',
      observableMarketBehavior: 'Price action is benchmarked relative to the 00:00 NY Midnight Open and PDH/PDL: a wick sweep and reclaim points one way, whereas sustained candle body closes beyond PDH/PDL indicate acceptance in that direction.',
      derivedInterpretation: 'The 4-Pillar Daily Bias combines HTF structure, PDH/PDL sweep vs. body-close acceptance, Draw on Liquidity (DOL), and explicit invalidation—selecting Neutral whenever evidence conflicts.'
    },
    explanationLadder: {
      level1Child: 'Imagine checking the weather before leaving home: look at higher-timeframe direction, see whether yesterday\'s high or low was swept or accepted, and know what makes your plan wrong.',
      level2Beginner: 'Avoid flipping your daily view on every 1-minute bar. Use PDH/PDL, HTF structure, and the 00:00 NY Midnight Open to frame a bullish, bearish, or Neutral daily bias before looking at intraday setups.',
      level3Trader: 'Separate a PDH/PDL wick sweep and reclaim from a body-close acceptance beyond that boundary; freeze your Draw on Liquidity (DOL) and exact invalidation threshold beforehand.',
      level4Advanced: 'Pair IPDA 20/40/60 trading-day ranges with the previous daily candle profile. After an extended expansion day, be prepared for consolidation inside the prior range and choose Neutral when structure conflicts.',
      level5ICTFramework: 'Daily Bias commits to directional clarity only when: (1) HTF structure agrees, (2) PDH/PDL shows sweep/reclaim or clear acceptance, (3) an opposing DOL is defined, and (4) invalidation remains intact.',
      whenItMatters: 'Pre-market before London or New York Killzones, and whenever intraday direction appears unclear.',
      whenToIgnore: 'Choose the Neutral stand-aside option when PDH/PDL cues conflict with HTF structure or price sits trapped in mid-range chop.'
    },
    whyItExists: 'Prevents impulsive mid-session bias flipping by grounding intraday observation in HTF Draw on Liquidity, PDH/PDL behavior, and pre-defined invalidation.',
    problemItSolves: 'Eliminates directional confusion and over-trading when ranges are unclear by providing a disciplined Neutral stand-aside branch.',
    howItForms: 'Evaluated through four pillars before session action: (1) HTF trend/dealing range, (2) PDH/PDL sweep vs. body-close acceptance, (3) clear Draw on Liquidity (DOL), and (4) explicit close-based invalidation or Neutral decision.',
    chartAnatomy: 'Daily PDH and PDL horizontal rays alongside the 00:00 NY Midnight Open line, distinguishing a wick sweep and reclaim back inside from full candle body-close acceptance beyond PDH/PDL.',
    identificationRules: [
      '1. Identify HTF market structure and the nearest Draw on Liquidity (DOL).',
      '2. Mark Previous Day High (PDH), Previous Day Low (PDL), and the 00:00 NY Midnight Open.',
      '3. Distinguish a wick sweep + reclaim back inside PDH/PDL from body-close acceptance beyond that boundary.',
      '4. Define exact invalidation (e.g., body close beyond the swept PDL/PDH extreme) before entering any intraday setup.',
      '5. Assign a Neutral bias and stand aside whenever the pillars conflict.'
    ],
    validCharacteristics: [
      'Clean sweep of PDL/PDH with reclaim back inside—or clear body-close acceptance supporting HTF direction.',
      'Price respecting the 00:00 NY Open relative to Discount (bullish) or Premium (bearish) after manipulation.',
      'Explicitly mapped Draw on Liquidity target and close-based invalidation level.'
    ],
    invalidCharacteristics: [
      'Forcing a bullish or bearish bias when price sits mid-range with conflicting HTF/LTF signals (use Neutral instead).',
      'Maintaining a directional bias after a candle body closes across the pre-defined invalidation boundary.'
    ],
    howICTUsesIt: 'Frames higher-timeframe directional bias and filters out counter-trend LTF setups—while defaulting to Neutral when clarity is absent.',
    commonMistakes: [
      'Flipping daily bias repeatedly after brief 1-minute pullbacks or forcing trades on Neutral consolidation days.',
      'Ignoring scheduled high-impact news (CPI, NFP, FOMC) or body-close invalidation beyond PDH/PDL.'
    ],
    advancedNuances: 'After a narrow inside daily bar, breakouts can sweep one side of PDH/PDL before reversing or accepting; wait for a confirmed close vs. reclaim rather than assuming direction ahead of the break.',
    prerequisites: ['Power of Three (PO3)', 'Draw on Liquidity', 'Sessions & Killzones'],
    relatedConcepts: ['Gold Legacy SMC', 'Inducement vs Liquidity', '2022 Mentorship Model'],
    bullishScenario: 'HTF structure favors a Weekly BSL pool near 1.1050. Price opens at 00:00 NY around 1.0950, sweeps PDL at 1.0920 by wick in London, and closes back inside with a 5M displacement MSS + FVG at 1.0935 targeting PDH (1.1000), invalidated on a body close below 1.0920.',
    bearishScenario: 'Bearish HTF structure targets a Daily FVG low near 2,380. Price trades above the 00:00 NY Open to sweep PDH at 2,415, reclaims inside via a bearish breaker block, and expands toward PDL (2,385), invalidated on a close above 2,415.',
    counterexample: 'Price opens near 00:00 NY and trades sideways mid-range without sweeping PDH or PDL or showing displacement—the 4-Pillar checklist flags Neutral (stand aside).',
    counterexamples: [
      {
        title: 'The "Mid-Range Chop" Bias Trap',
        trapDescription: 'Forcing a directional daily bias when price sits in the middle of a multi-day range without sweeping PDH/PDL or touching an HTF POI.',
        whyItFails: 'Without a clear liquidity sweep or body-close acceptance, directional edge is absent and Neutral stand-aside applies.',
        ruleOfThumb: 'If PDH/PDL and HTF structure conflict or remain untouched mid-range, select Neutral and stand aside.'
      }
    ],
    causalConnections: [
      {
        targetConceptId: 'gold_legacy_smc',
        targetLabel: 'The Gold Legacy SMC Playbook',
        whyThisFollows: 'Applying clear Daily Bias sweep-vs-acceptance criteria frames session setups on high-volatility instruments like XAUUSD.',
        institutionalMechanic: 'Session liquidity sweeps relative to PDH/PDL and Midnight Open anchor intraday draw objectives.',
        riskOfSkipping: 'Trading volatile instruments without Daily Bias and invalidation rules invites impulsive counter-trend whipsaws.'
      }
    ],
    timeframeMatrix: {
      htfApplication: 'Daily and Weekly charts establish HTF structure and Draw on Liquidity (DOL).',
      ltfApplication: '15M and 5M charts confirm sweep/reclaim vs. acceptance and LTF FVG entry.',
      sessionAndTiming: '00:00 NY Midnight Open benchmark, London Killzone (02:00-05:00 NY), and NY AM (07:00-10:00 NY).'
    },
    tradeRules: {
      entryModels: ['Evaluate LTF FVG retest only after 4-Pillar Daily Bias confirms sweep/reclaim or acceptance (stay Neutral on conflict).'],
      targetingLogic: ['Previous Day High (PDH), Previous Day Low (PDL), or opposing HTF Draw on Liquidity.'],
      invalidationCriteria: 'Candle body closing beyond the swept PDH/PDL extreme or violating the LTF displacement origin.'
    },
    invalidationCriteria: 'Body-close acceptance beyond the opposite side of PDH/PDL or breaking the HTF dealing range boundary.',
    diagramType: 'session_timeline',
    simplifiedExplanation: 'Daily Bias asks four simple questions: What is the higher-timeframe trend? Was yesterday\'s high or low swept or accepted by a close? Where is the next liquidity target? What invalidates the idea—or should you stay Neutral?'
  },
  {
    id: 'gold_legacy_smc',
    name: 'The Gold Legacy (XAUUSD Precision SMC Execution)',
    category: 'models',
    shortDefinition: 'Specialized institutional Smart Money Concepts model tailored for the extreme volatility, Asian range sweeps, and precision 50% FVG mitigations of Gold (XAUUSD).',
    source: {
      mentorship: 'Trader Abdullah Masood Gold Legacy Mentorship',
      seriesOrMonth: 'The Gold Legacy - SMC Mentorship Playlist',
      approximateDate: '2024 - 2026',
      originalTerminology: 'XAUUSD Institutional Delivery & Session Sweep Model',
      conceptStatus: 'Active Core',
      lectureReference: 'The Gold Legacy Series (@TraderAbdullahMasood)'
    },
    tripartiteView: {
      ictTeaching: 'Michael J. Huddleston teaches that precious metals are delivered by the same central bank algorithms as currencies, but exhibit heightened sensitivity to geopolitical liquidity and USD flows.',
      observableMarketBehavior: 'Gold (XAUUSD) possesses high intraday volatility and deep stop clusters around session extremes, frequently overshooting Asian highs or lows before returning inside the range.',
      derivedInterpretation: 'The Gold Legacy methodology documented in the Trader Abdullah Masood Masterclass pairs HTF daily bias, DXY context, session range sweeps, and 50% Consequent Encroachment FVG mitigations with explicit invalidation rather than chasing breakouts.'
    },
    explanationLadder: {
      level1Child: 'Gold is like a spirited horse: if you jump on during noisy Asian consolidation, you risk getting shaken out. Wait for a clear sweep and displacement during London or NY sessions before acting.',
      level2Beginner: 'Avoid chasing immediate market orders when Gold pokes past an Asian high or low. Watch for a sweep back inside, displacement shift, and retest of an FVG.',
      level3Trader: 'Mark the Asian High and Low (20:00 - 00:00 NY). In London (02:00 - 05:00 NY) or NY AM, observe whether a sweep of one side triggers a 5M Market Structure Shift with displacement, then evaluate the FVG 50% midpoint.',
      level4Advanced: 'Cross-check the US Dollar Index (DXY) at key timestamps. If DXY sweeps Buy-Side Liquidity and turns lower near 08:30 NY, XAUUSD can confirm upside expansion—always keeping invalidation strictly beyond the sweep extreme.',
      level5ICTFramework: 'XAUUSD institutional delivery requires: (1) Daily Bias alignment, (2) Asian liquidity sweep, (3) London or NY Judas reversal, (4) 15M/5M SIBI/BISI mitigation, and (5) Targeting previous session liquidity or HTF equal highs.',
      whenItMatters: 'Essential for day trading or scalping Gold (XAUUSD) during London and New York Killzones.',
      whenToIgnore: 'Avoid holding tight-stop intraday positions during high-impact news releases (CPI, Non-Farm Payrolls, FOMC interest rate announcements).'
    },
    whyItExists: 'Gold has high retail participation, making it a prime market for session-boundary stop runs and wide wicks.',
    problemItSolves: 'Helps prevent buying or selling premature session breakouts by requiring a completed sweep, displacement shift, and close-based invalidation past the sweep wick.',
    howItForms: 'Formed when Asian session builds clear highs/lows -> London or NY sweeps an extreme into an unmitigated 4H/Daily POI -> clear displacement forms leaving a 5M FVG -> price retests the FVG or 50% CE before expanding toward opposing liquidity.',
    chartAnatomy: 'Asian Range boxed between 20:00-00:00 NY. A wick sweeps the Asian Low around 03:15 NY, followed by bullish 5M displacement breaking structure and leaving an FVG whose 50% midpoint acts as a retest reference.',
    identificationRules: [
      '1. Define the Asian Range High and Low (20:00 - 00:00 NY).',
      '2. Wait for London (02:00-05:00 NY) or NY Open (07:00-09:30 NY) to sweep one side.',
      '3. Confirm a clear Market Structure Shift with displacement (tall candle body, not just a wick).',
      '4. Identify the Fair Value Gap (FVG) and calculate its 50% Consequent Encroachment.',
      '5. Anchor invalidation strictly beyond the sweep extreme (accounting for live broker spreads and volatility).'
    ],
    validCharacteristics: [
      'Deep sweep that immediately closes back inside the previous range (liquidity raid).',
      'Displacement candle with significant body size relative to average true range.',
      'Clean unmitigated FVG created on the 5-minute or 15-minute chart.'
    ],
    invalidCharacteristics: [
      'Entering before the Asian range has been swept.',
      'Chasing price at the high of the displacement candle with a market order.'
    ],
    howICTUsesIt: 'Structures XAUUSD session analysis around sweeps, displacement, and PD-array mitigations while accounting for spread widening and synthetic vs. live feed differences.',
    commonMistakes: [
      'Overleveraging on Gold because of large intraday swings.',
      'Failing to account for spread widening during market open or session rollovers.'
    ],
    advancedNuances: 'Gold often prints a secondary retest during the New York session (08:30 - 09:30 AM) that mitigates the original London breaker block before continuation.',
    prerequisites: ['Daily Bias', 'Fair Value Gaps', 'Sessions & Killzones'],
    relatedConcepts: ['Daily Bias Engine', 'Inducement vs Liquidity', 'Liquidity Sweeps'],
    bullishScenario: 'Gold sweeps the Asian Low at $2,340 during London Open at 03:30 NY and displaces cleanly to $2,352 breaking the 15M high, leaving a 5M FVG between $2,344 and $2,348. Retest at 50% CE ($2,346) holds with invalidation below $2,338 toward the opposing $2,368 Asian High.',
    bearishScenario: 'Gold sweeps the Asian High at $2,420 around 08:30 NY and displaces downward to $2,408, leaving a 5M bearish FVG around $2,414; retest holds below the FVG with invalidation above $2,422 toward lower liquidity at $2,385.',
    counterexample: 'Price breaks Asian High with 5 massive green daily candles without looking back due to an emergency geopolitical event—pure macro trending breakout, not a mean-reverting sweep.',
    counterexamples: [
      {
        title: 'The "Immediate Breakout Chase" on Gold',
        trapDescription: 'Buying Gold the second it crosses the Asian High with a market order.',
        whyItFails: 'Gold sweeps highs specifically to trigger retail buy-stops and provide liquidity for institutional short orders.',
        ruleOfThumb: 'Wait for the sweep and reversal MSS before ever considering a trade.'
      }
    ],
    causalConnections: [
      {
        targetConceptId: 'inducement_vs_external_liquidity',
        targetLabel: 'Inducement (IDM) Mechanics',
        whyThisFollows: 'Gold frequently manufactures internal inducements after the initial sweep to shake out weak hands.',
        institutionalMechanic: 'Algorithms build minor internal swings to gather fuel for the real expansion move.',
        riskOfSkipping: 'Entering on minor internal pullbacks will get stopped out by the inducement purge.'
      }
    ],
    timeframeMatrix: {
      htfApplication: 'Daily and 4H charts establish the major dealing range and overarching draw on liquidity.',
      ltfApplication: '15M identifies session structure; 5M and 1M provide precision entry and stop placement.',
      sessionAndTiming: 'London Killzone (02:00 - 05:00 NY) and New York AM (07:00 - 10:00 NY).'
    },
    tradeRules: {
      entryModels: ['Limit entry at 50% Consequent Encroachment of 5M FVG after an Asian/Session sweep.'],
      targetingLogic: ['Opposing session liquidity or HTF Equal Highs/Lows.'],
      invalidationCriteria: 'Candle body close beyond the sweep extreme low/high.'
    },
    invalidationCriteria: 'A full candle body close beyond the sweep swing low/high.',
    diagramType: 'liquidity_sweep',
    simplifiedExplanation: 'Gold is like a coiled spring. You wait for it to be pushed down past the Asian low, wait for the release (displacement), and step on the spring right at the 50% mark as it bounces upward.'
  },
  {
    id: 'inducement_vs_external_liquidity',
    name: 'Inducement (IDM) Mechanics vs External Liquidity',
    category: 'liquidity',
    shortDefinition: 'The algorithmic distinction between internal engineered pullbacks (Inducement) designed to trap retail SMC traders versus true external swing liquidity.',
    source: {
      mentorship: 'Trader Abdullah Masood SMC Clarification Series',
      seriesOrMonth: 'Advanced SMC Trading Guide & Mentorship',
      approximateDate: '2024 - 2026',
      originalTerminology: 'Inducement Liquidity (IDM) vs Extreme POI Selection',
      conceptStatus: 'Active Core',
      lectureReference: 'Why 90% of SMC Order Blocks Fail - Inducement Masterclass (@TraderAbdullahMasood)'
    },
    tripartiteView: {
      ictTeaching: 'Michael J. Huddleston teaches that algorithms engineer liquidity pools within dealing ranges to induce counterparties before reaching the true higher timeframe PD Array.',
      observableMarketBehavior: 'In electronic order books, market makers generate small counter-trend swings to entice early retail participation, creating localized stop clusters directly in front of the actual institutional order block.',
      derivedInterpretation: 'Abdullah Masood explains that the very first internal pullback after a structure shift is an Inducement (IDM), NOT a valid Order Block. Genuine institutional entries occur only AFTER the Inducement has been swept into an Extreme Order Block or Decisional FVG.'
    },
    explanationLadder: {
      level1Child: 'Imagine a fisherman tossing a small piece of bread near the surface (the trap). When all the little fish gather around the bread, he drops his big net and catches them all.',
      level2Beginner: 'When price makes a new high, do not buy the first little dip you see. That dip is bait (inducement). Wait for price to drop lower, take the bait, and hit the real foundation at the bottom.',
      level3Trader: 'Identify the recent swing high and low. The first internal swing low after a bullish break of structure is the Inducement (IDM). Mark it with a dashed line. Only look for buys BELOW the IDM in the Extreme Order Block or Decisional FVG.',
      level4Advanced: 'Once the IDM is swept by a wick or candle, the previous swing high is officially confirmed as a valid swing point. If IDM is not taken, any higher high is tentative and vulnerable to deep liquidation.',
      level5ICTFramework: 'Institutional order flow requires liquidity fuel. By engineering IDM, algorithms create buy/sell stop liquidity clusters that provide the exact volume needed to fill large positions at the true Discount/Premium POI.',
      whenItMatters: 'Every time you are looking to mark Order Blocks or Fair Value Gaps on 15M, 5M, or 1M charts.',
      whenToIgnore: 'During ultra-aggressive parabolic runaway trends where price does not pull back at all (Runaway FVGs).'
    },
    whyItExists: 'Institutional participants cannot fill hundreds of millions in orders without counterparties. Inducement engineers those counterparties directly in front of their entry zones.',
    problemItSolves: 'Explains why beginners experience "my order block got breached, stopped me out, and then immediately went in my direction!"',
    howItForms: 'Price breaks structure -> retraces slightly (creating IDM) -> pushes higher without momentum -> reverses down to sweep the IDM stops -> taps the Extreme Order Block -> expands upward toward external range liquidity.',
    chartAnatomy: 'Mark the first minor swing low as "IDM (Inducement)". Mark the lowest down-candle before the original rally as "Extreme OB". Note how price cuts straight through the first fake OB, sweeps IDM, hits Extreme OB to the tick, and flies.',
    identificationRules: [
      '1. Identify a clean Break of Structure (BOS) or Market Structure Shift (MSS).',
      '2. Locate the first internal pullback after the structural break—this is the Inducement (IDM).',
      '3. NEVER place a limit order on the Order Block directly above the IDM (this is a Trap/Decisional Bait).',
      '4. Wait for price to sweep the IDM.',
      '5. Enter when price sweeps IDM into the Extreme Order Block or deep Discount FVG.'
    ],
    validCharacteristics: [
      'Clean sweep of the IDM low followed by immediate rejection wicks.',
      'Price tapping an Extreme POI that has unmitigated Fair Value Gap imbalance.',
      'Displacement confirming resumption of the macro trend.'
    ],
    invalidCharacteristics: [
      'Entering at the first internal mini-order block before IDM has been touched.',
      'Assuming every minor wick is an institutional order block.'
    ],
    howICTUsesIt: 'Filters out uncertain "retail SMC" setups and ensures entries are placed at institutional wholesale prices.',
    commonMistakes: [
      'Marking 10 different Order Blocks on a single chart and wondering why most get blown through.',
      'Confusing an Inducement sweep with a full trend reversal.'
    ],
    advancedNuances: 'If the Inducement is swept with a full candle body close on the 15M chart, price often targets the Extreme POI at the absolute origin of the swing.',
    prerequisites: ['Market Structure Shift (MSS)', 'Order Blocks', 'Liquidity Pools'],
    relatedConcepts: ['Daily Bias Engine', 'Gold Legacy SMC', 'Breaker Blocks'],
    bullishScenario: 'EUR/USD breaks a 15M high at 1.0850, pulls back to form an internal low at 1.0820 (IDM), then revisits to sweep 1.0820 before tapping the Extreme OB at 1.0795 and expanding toward the opposing 1.0900 high.',
    bearishScenario: 'NQ sweeps a 15M low and rallies to 18,200, leaving an internal IDM high at 18,150. Price later sweeps 18,150 IDM, tags the Extreme Bearish OB at 18,180, and expands lower toward the opposing external range low.',
    counterexample: 'Price breaks structure and aggressively expands without creating any internal pullback—a runaway delivery where only IFVGs/FVGs are respected.',
    counterexamples: [
      {
        title: 'The "First OB After BOS" Retail Trap',
        trapDescription: 'Placing a buy limit on the very first 5M order block directly after a break of structure.',
        whyItFails: 'This first OB is the inducement itself; algorithms sweep it to fill true institutional orders at the extreme.',
        ruleOfThumb: 'Always ask: "Has the inducement low been swept yet?" If no, do not enter.'
      }
    ],
    causalConnections: [
      {
        targetConceptId: 'nasdaq_session_open',
        targetLabel: 'NASDAQ 09:30 AM Open & SMT Delivery',
        whyThisFollows: 'Inducement sweeps at the 09:30 AM NY Open provide the cleanest index day trading entries.',
        institutionalMechanic: 'Equities open volatility clears morning inducements before directional expansion.',
        riskOfSkipping: 'Entering equities at 09:30 without waiting for IDM sweep leads to instant stopouts.'
      }
    ],
    timeframeMatrix: {
      htfApplication: 'Daily/4H IDM sweeps trigger multi-day swing rallies.',
      ltfApplication: '15M and 5M IDM identification provides daily intraday setups.',
      sessionAndTiming: 'Most powerful when IDM is swept inside the London or NY Killzone window.'
    },
    tradeRules: {
      entryModels: ['Limit entry on Extreme OB / FVG after price has completely swept the IDM low/high.'],
      targetingLogic: ['The high/low that created the structural break.'],
      invalidationCriteria: 'Loss of the Extreme swing origin low/high.'
    },
    invalidationCriteria: 'Price closing with a strong body beyond the extreme swing low/high origin.',
    diagramType: 'nested_structure',
    simplifiedExplanation: 'Think of Inducement as a speed bump. The market bumps over the first little hill to shake out loose luggage (retail stops) before stepping on the accelerator on the real open highway.'
  },
  {
    id: 'nasdaq_session_open',
    name: 'ICT Opening Range (09:30–10:00 NY) & Index SMT',
    category: 'models',
    shortDefinition: 'Index session study marking the developing 09:30–10:00 America/New_York Opening Range High and Low once complete at 10:00, distinguishing sweeps and returns inside from sustained breakout acceptance, alongside ES/NQ/YM SMT divergence.',
    source: {
      mentorship: 'ICT Index Opening Range & Mentorship Framework',
      seriesOrMonth: '09:30–10:00 NY Opening Range & SMT Delivery',
      approximateDate: '2026',
      originalTerminology: '09:30–10:00 Opening Range & Index SMT Divergence',
      conceptStatus: 'Active Core',
      lectureReference: 'ICT Index Opening Range (09:30–10:00) Study Guide'
    },
    tripartiteView: {
      ictTeaching: 'ICT marks the 09:30 NY cash open immediately, monitors the developing 09:30–10:00 Opening Range High and Low until 10:00 closes, and evaluates post-10:00 sweeps back inside versus sustained acceptance alongside cross-index SMT divergence.',
      observableMarketBehavior: 'At 09:30 AM NY, equities rebalancing drives rapid opening volatility across NQ, ES, and YM futures. Breaches before or just after 10:00 frequently either return inside the Opening Range or sustain expansion.',
      derivedInterpretation: 'Wait until the 09:30–10:00 Opening Range settles at 10:00 before classifying a level as completed, then separate temporary sweeps from directional acceptance with SMT and FVG confirmation.'
    },
    explanationLadder: {
      level1Child: 'Wait during the first 30 minutes after the 09:30 NY bell so the box from 09:30 to 10:00 finishes forming before judging whether a breakout holds or slips back inside.',
      level2Beginner: 'Mark the 09:30 NY open price, treat the 09:30–10:00 Opening Range High and Low as developing until 10:00 AM NY, and avoid guessing a finished range early.',
      level3Trader: 'Compare NQ, ES, and YM at matched timestamps: once 10:00 closes the Opening Range, watch whether a breach above/below rejects back inside or accepts beyond with an FVG.',
      level4Advanced: 'If one index sweeps past the Opening Range or pre-market level while a correlated index fails to confirm (SMT), look for a 1M/5M displacement FVG and anchor invalidation beyond the sweep extreme.',
      level5ICTFramework: 'Index Opening Range delivery pairs: (1) Daily Bias & Pre-Market High/Low (08:30–09:30), (2) 09:30–10:00 Opening Range High/Low frozen at 10:00, (3) Cross-index SMT divergence, and (4) Post-10:00 Silver Bullet continuation or failed-OR return.',
      whenItMatters: 'Every trading day between 09:30 AM and 11:00 AM America/New_York time across NQ, ES, and YM.',
      whenToIgnore: 'Stand aside immediately ahead of FOMC announcements or when wide Opening Range chop lacks clean displacement.'
    },
    whyItExists: 'Prevents premature breakout chasing during the volatile first half-hour by separating the developing 09:30–10:00 Opening Range from completed post-10:00 reactions.',
    problemItSolves: 'Stops traders from getting whipsawed by treating early 09:35 wicks as completed range boundaries or confusing temporary sweeps with sustained Opening Range acceptance.',
    howItForms: 'At 09:30 NY cash open, track developing highs and lows until 10:00 NY completes the Opening Range -> evaluate post-10:00 breaches for either sweep-and-return inside the Opening Range or sustained displacement acceptance -> confirm with index SMT and 1M/5M FVG.',
    chartAnatomy: 'Shaded 09:30–10:00 NY Opening Range box with dashed horizontal lines at 10:00 OR High and 10:00 OR Low, contrasting a post-10:00 sweep & return inside against sustained breakout acceptance and side-by-side ES/NQ SMT comparison.',
    identificationRules: [
      '1. Mark the 09:30 NY open and track the developing Opening Range High/Low until 10:00 NY closes.',
      '2. Treat the Opening Range as developing—not fixed—between 09:30 and 10:00.',
      '3. After 10:00, separate a sweep and body close back inside the Opening Range from sustained acceptance outside.',
      '4. Compare NQ, ES, and YM at matched timestamps for SMT divergence.',
      '5. Require a completed 1M/5M FVG and close-based invalidation beyond the sweep extreme.',
      '6. Target opposing Opening Range boundaries, Pre-Market High/Low, or PDH/PDL.'
    ],
    validCharacteristics: [
      'Opening Range boundaries frozen cleanly at 10:00 America/New_York time.',
      'Clear displacement candle leaving a 3-candle FVG accompanied by index SMT divergence.',
      'Execution aligned within the 10:00–11:00 NY window with explicit close-based invalidation.'
    ],
    invalidCharacteristics: [
      'Treating a developing 09:40 high/low as the final Opening Range before 10:00 closes.',
      'Holding a failed Opening Range reversal after candle bodies close and accept outside the boundary.'
    ],
    howICTUsesIt: 'Frames US equity index trading around the 09:30–10:00 Opening Range, separating sweep-and-return reversals from true breakout continuations.',
    commonMistakes: [
      'Chasing market orders at 09:30:00 before the Opening Range has even established structure.',
      'Ignoring correlated ES/YM alignment or holding a reversal after post-10:00 Opening Range acceptance confirms against you.'
    ],
    advancedNuances: 'When one index outperforms strongly while correlated peers lag without sweeping opposing levels, treat trend continuation cautiously until all three align or confirm SMT.',
    prerequisites: ['SMT Divergence', 'Sessions & Killzones', 'Fair Value Gaps'],
    relatedConcepts: ['Daily Bias Engine', 'Inducement vs Liquidity', '2022 Mentorship Model'],
    bullishScenario: 'Between 09:30 and 10:00 NY, NQ establishes its Opening Range Low near 19,800 while ES holds a higher low (SMT). After 10:00, price sweeps below 19,800 and closes back inside the Opening Range with a 1M bullish FVG at 19,815, expanding toward the 19,955 Opening Range High with invalidation below 19,795.',
    bearishScenario: 'After 10:00 NY completes the Opening Range High near 20,100, NQ pokes above while ES fails to clear its high (bearish SMT), closes back inside the Opening Range with downward displacement, and retests a 5M FVG near 20,080 toward the Opening Range Low.',
    counterexample: 'Following a 10:00 breakout, NQ closes successive candles outside the Opening Range High and holds above it on retest—this is sustained Opening Range acceptance, invalidating short-return expectations.',
    counterexamples: [
      {
        title: 'The "09:30:00 Market Order" Trap',
        trapDescription: 'Entering at the exact opening second before the 09:30–10:00 Opening Range develops.',
        whyItFails: 'Opening spreads widen and early swings frequently probe both directions before 10:00 establishes completed boundaries.',
        ruleOfThumb: 'Let the 09:30–10:00 Opening Range develop clearly and confirm sweep-vs-acceptance before acting.'
      }
    ],
    causalConnections: [
      {
        targetConceptId: 'ict_2022_model',
        targetLabel: 'ICT 2022 Mentorship Model',
        whyThisFollows: 'Combining 09:30 SMT divergence with the 2022 model creates the highest statistical edge in index trading.',
        institutionalMechanic: 'Intermarket index arbitrage confirms institutional sponsorship.',
        riskOfSkipping: 'Trading without cross-asset alignment increases false breakout risk.'
      }
    ],
    timeframeMatrix: {
      htfApplication: 'Daily and 1H charts identify the macro draw on liquidity.',
      ltfApplication: '5M and 1M charts provide the SMT divergence confirmation and FVG entry.',
      sessionAndTiming: '09:30 AM to 11:00 AM NY Equities Open & Silver Bullet window.'
    },
    tradeRules: {
      entryModels: ['Limit entry at 5M/1M FVG following an 09:30 AM Judas sweep and SMT divergence.'],
      targetingLogic: ['Opposing Pre-Market High/Low or Previous Day High/Low.'],
      invalidationCriteria: 'Price accepting beyond the divergence swing low/high.'
    },
    invalidationCriteria: 'Loss and full candle body close beyond the divergence swing extreme.',
    diagramType: 'session_timeline',
    simplifiedExplanation: 'Trading NASDAQ at 09:30 is like surfing. You don\'t jump into the turbulent wave when it crashes; you wait for the wave to form cleanly at 09:45 and ride the smooth momentum into the shore.'
  },
  {
    id: 'propulsion_and_reclaimed_blocks',
    name: 'Propulsion Blocks & Reclaimed Order Blocks',
    category: 'order_blocks',
    shortDefinition: 'Specialized order block variants: a Propulsion Block develops after dipping into a parent OB and respecting its 50% Mean Threshold, while a Reclaimed Block is broken and later regained via a qualifying close.',
    source: {
      mentorship: 'ICT Core Content (2016-2017)',
      seriesOrMonth: 'Month 4 - Reinforcing Liquidity Concepts',
      approximateDate: '2016-12-01',
      originalTerminology: 'Propulsion Block / Reclaimed Orderblock',
      conceptStatus: 'Active Core',
      lectureReference: 'Month 4 Lecture 8 & Lecture 9'
    },
    tripartiteView: {
      ictTeaching: 'Michael teaches that when price retraces into an existing Order Block and forms a new reaction candle, that reaction candle is a Propulsion Block. It has already absorbed the liquidity of the underlying block; thus, price will not violate its body. A Reclaimed Block is a breached order block that price powerfully recaptures, activating it with renewed institutional sponsorship.',
      observableMarketBehavior: 'Secondary accumulation node within an existing high-volume node that triggers rapid directional continuation without deep retracement.',
      derivedInterpretation: 'High-frequency momentum springboards where institutional algorithms defend entry points with tight risk tolerances.'
    },
    explanationLadder: {
      level1Child: 'Think of bouncing on a trampoline. The first bounce charges the springs; the second bounce launches you high into the air without sinking to the ground.',
      level2Beginner: 'A Propulsion Block is a candle that touches an existing Order Block and shoots off. A Reclaimed Block is an old broken zone that price takes back with strength.',
      level3Trader: 'Never expect price to penetrate below the 50% Mean Threshold of a Propulsion Block. If price closes through it, the entire momentum setup is dead.',
      level4Advanced: 'Propulsion Blocks occur in stage 2 and stage 3 of Market Maker Buy/Sell models during the acceleration curve.',
      level5ICTFramework: 'IPDA recognizes the completed mitigation of the underlying block and uses the Propulsion Block as the algorithmic pivot point for immediate expansion.',
      whenItMatters: 'During fast trend days where waiting for a deep pullback to the original OB causes you to miss the move.',
      whenToIgnore: 'Inside tight consolidations or before higher timeframe liquidity has been raided.'
    },
    whyItExists: 'Allows institutions to rapidly scale into an accelerating trend without letting price retrace deeply enough to trigger early retail participation.',
    problemItSolves: 'Solves the dilemma of missing strong runaway trend days when price refuses to return all the way back to the original Order Block.',
    howItForms: [
      'An established Bullish Order Block exists at Level A.',
      'Price advances, then pulls back and tests Level A with a candle that closes bullishly.',
      'This reaction candle is the Propulsion Block.',
      'The subsequent candle opens and respects the 50% Mean Threshold of the Propulsion Block as support for directional continuation.'
    ],
    chartAnatomy: 'Marked on the candle body that touched the previous Order Block. Stop loss is tucked safely beneath the low of the Propulsion Block, with entry at its open/high.',
    identificationRules: [
      'Confirm the presence of a validated underlying Order Block.',
      'Identify the exact candle that re-tested that Order Block and closed in the trending direction.',
      'Mark the body of this candle as the Propulsion Block.',
      'Entry is taken on the very next test of this candle body.'
    ],
    validCharacteristics: [
      'Candle touches an authentic OB that previously broke structure.',
      'Subsequent price expansion is immediate and energetic.',
      'Candle bodies respect the Mean Threshold of the Propulsion Block.'
    ],
    invalidCharacteristics: [
      'The underlying block had no prior liquidity sweep.',
      'Price lingers inside the Propulsion Block without swift displacement.'
    ],
    howICTUsesIt: 'Used to enter runaway trends with maximum position sizing and ultra-tight invalidation stops.',
    commonMistakes: [
      'Treating any random continuation candle as a Propulsion Block without verifying the underlying OB test.',
      'Placing the stop loss too far away instead of anchoring it directly to the Propulsion Block.'
    ],
    advancedNuances: 'When a Bullish Propulsion Block forms alongside an overlapping Inversion Fair Value Gap (IFVG), both references align directionally, though invalidation still rests on a candle body close through its 50% Mean Threshold.',
    prerequisites: ['order_block', 'displacement_engine', 'fair_value_gap'],
    relatedConcepts: ['Breaker Block', 'Mitigation Block', 'Reclaimed Order Block'],
    bullishScenario: 'EUR/USD has a 1H Bullish OB at 1.0820. Price rallies to 1.0860, dips into 1.0825 at 08:30 AM NY Open, and closes bullishly at 1.0845 to form a Propulsion Block. Retest of its upper body/open respects the 50% Mean Threshold and expands toward 1.0920.',
    bearishScenario: 'GBP/USD forms a 1H Bearish OB near 1.2750, pulls back to test 1.2745, and closes lower to leave a 15M Propulsion Block toward 1.2715. Retest of 1.2720 respects the 50% Mean Threshold and expands toward SSL, invalidated on a close above the block.',
    counterexample: 'Price dips into an OB, forms a candle, but the next candle closes completely below the OB low—the setup failed and is converting to a Breaker.',
    invalidationCriteria: 'A full candle body close through the 50% Mean Threshold of the Propulsion Block.',
    diagramType: 'order_block',
    simplifiedExplanation: 'A Propulsion Block is a continuation candle launched off an existing Order Block while holding its 50% Mean Threshold, whereas a Reclaimed OB is broken and later regained by a qualifying close.'
  },
  {
    id: 'interest_rate_triad',
    name: 'The Interest Rate Triad (US 10Y/30Y Yields & Intermarket Forex Drivers)',
    category: 'foundations',
    shortDefinition: 'The intermarket engine taught in Month 4 & Month 5: tracking US 10-Year and 30-Year Treasury yields alongside global sovereign yields to identify true currency institutional sponsorship.',
    source: {
      mentorship: 'ICT Core Content (2016-2017)',
      seriesOrMonth: 'Month 4 & Month 5 - Macro Delivery',
      approximateDate: '2016-12-15',
      originalTerminology: 'Interest Rate Triad / Intermarket Analysis',
      conceptStatus: 'Active Core',
      lectureReference: 'Month 4 Lecture 1 & Month 5 Lecture 14'
    },
    tripartiteView: {
      ictTeaching: 'Michael teaches that currencies do not move based on chart patterns or retail sentiment; they move because institutional capital chases yield differentials. By analyzing the US 10Y yield (TNX), 30Y yield (TYX), and their divergence against foreign sovereign yields, an ICT trader knows whether the US Dollar will expand or collapse before the currency charts show it.',
      observableMarketBehavior: 'Global bond yields price in central bank policy and inflation expectations ahead of spot foreign exchange markets.',
      derivedInterpretation: 'Macro cross-asset relative value model where yield curve steepening/inversion drives institutional portfolio rebalancing.'
    },
    explanationLadder: {
      level1Child: 'Money is like water: it always flows toward the highest interest rates to earn the biggest reward for resting safely.',
      level2Beginner: 'If US Treasury yields are shooting up while European bond yields are falling, global banks sell Euros and buy US Dollars.',
      level3Trader: 'Watch for SMT divergence between the 10-Year yield and 30-Year yield at swing highs/lows. If 10Y makes a higher high but 30Y fails, yield momentum is exhausted.',
      level4Advanced: 'Combine the Interest Rate Triad with the 90-Day Quarterly Shift calendar to anticipate multi-month currency trend turns.',
      level5ICTFramework: 'Treasury yields are the primary input for IPDA. The algorithm adjusts currency exchange rates to reflect yield parity.',
      whenItMatters: 'Every morning during pre-market analysis before taking any trade on EUR/USD, GBP/USD, USD/JPY, or Gold.',
      whenToIgnore: 'During ultra-short 1-minute scalps that rely purely on session liquidity sweeps.'
    },
    whyItExists: 'Sovereign bond markets represent the multi-trillion dollar foundation of global finance. Foreign exchange exists primarily to facilitate cross-border sovereign and commercial debt transactions.',
    problemItSolves: 'Prevents traders from buying a currency pair right into a massive macro yield headwind.',
    howItForms: [
      'US 10-Year Yield (TNX) expands toward a key HTF PD Array.',
      'US 30-Year Yield (TYX) fails to confirm the high/low, creating SMT divergence.',
      'German Bund yields or UK Gilt yields begin diverging in the opposite direction.',
      'Spot currency pairs (EUR/USD, GBP/USD) stage a massive, sustained expansion in the direction of the yield advantage.'
    ],
    chartAnatomy: 'Displayed on a multi-asset layout comparing US10Y (TNX), US30Y (TYX), DXY, and EUR/USD.',
    identificationRules: [
      'Pull up US 10-Year Note Yields alongside the US Dollar Index (DXY).',
      'Look for higher highs in 10Y yields confirming DXY bullishness.',
      'Check 30Y yields for confirming expansion or SMT divergence.',
      'Align currency trades with the direction dictated by the sovereign yield spread.'
    ],
    validCharacteristics: [
      'Clean directional displacement in Treasury yields.',
      'Cross-market confirmation between yields, DXY, and foreign exchange pairs.'
    ],
    invalidCharacteristics: [
      'Choppy, range-bound bond market with no clear yield direction.'
    ],
    howICTUsesIt: 'Used as the primary fundamental filter to establish weekly and quarterly directional bias.',
    commonMistakes: [
      'Trading EUR/USD long while US 10-Year yields are breaking out into parabolic bullish expansion.',
      'Assuming technical support on a currency pair can hold against an adverse yield spike.'
    ],
    advancedNuances: 'Gold (XAU/USD) has an inverse relationship with real yields. When 10Y yields surge, non-yielding Gold faces heavy institutional distribution.',
    prerequisites: ['market_mechanics_liquidity', 'daily_bias_masood'],
    relatedConcepts: ['SMT Divergence', '90-Day Quarterly Shifts', 'Commercial COT Hedging'],
    bullishScenario: 'US 10-Year yields sweep a prior high near 4.50% and turn lower while the 30-Year diverges, creating intermarket context as DXY turns softer and EUR/USD sweeps Sell-Side Liquidity toward overhead liquidity.',
    bearishScenario: 'US 10-Year yield breaks out above resistance with strong green daily candles. EUR/USD fails to rally and breaks down through weekly lows.',
    counterexample: 'Yields spike temporarily during an emergency rate cut headline but reverse instantly—wait for the daily candle close to confirm true yield trend.',
    invalidationCriteria: 'Yields failing to produce displacement and getting absorbed back into consolidation.',
    diagramType: 'top_down_matrix',
    simplifiedExplanation: 'Bond yields are the dog; currencies are the tail. Never bet on the tail wagging the dog.'
  },
  {
    id: 'quarterly_shifts_ipda',
    name: 'Quarterly Shifts & 20/40/60-Day IPDA Lookbacks',
    category: 'time_sessions',
    shortDefinition: 'Macro shift and IPDA lookback framework taught in Month 5: measuring rolling 20-, 40-, and 60-trading-day lookback ranges on the Daily chart to frame Premium/Discount equilibrium and open-float liquidity objectives—distinct from fixed calendar quarters.',
    source: {
      mentorship: 'ICT Core Content (2016-2017)',
      seriesOrMonth: 'Month 5 - IPDA Data Ranges',
      approximateDate: '2017-01-10',
      originalTerminology: 'Quarterly Shifts / 20-40-60 Day IPDA Data Range',
      conceptStatus: 'Active Core',
      lectureReference: 'Month 5 Lecture 1 & Lecture 2'
    },
    tripartiteView: {
      ictTeaching: 'Michael teaches that IPDA tracks rolling 20-, 40-, and 60-trading-day lookback ranges backward from the current Daily bar—NOT fixed calendar quarters—to mark key liquidity highs/lows and cast forward intermediate position shifts.',
      observableMarketBehavior: 'Daily highs, lows, and 50% equilibrium levels drawn from 20-, 40-, and 60-trading-day windows often align with multi-week swing turns when price tags a Higher Timeframe Monthly or Weekly PD Array.',
      derivedInterpretation: 'Rolling multi-week range measurement maps where recent 1-month (~20d), 2-month (~40d), and 3-month (~60d) liquidity sits, without serving as an automatic predictive calendar reset.'
    },
    explanationLadder: {
      level1Child: 'Instead of circling calendar dates blindly, count backward 20, 40, and 60 completed trading days on your Daily chart to find where the big three-month high and low sit.',
      level2Beginner: 'Mark the highest high and lowest low of the past 20, 40, and 60 trading days on the Daily chart—note that these are rolling trading-day windows, not fixed calendar quarters.',
      level3Trader: 'Measure the 20-, 40-, and 60-trading-day lookbacks from your anchor bar and compute the 50% Equilibrium of the 60-day range to judge whether price sits in multi-month Discount or Premium.',
      level4Advanced: 'Pair the 20/40/60-trading-day IPDA data ranges with Weekly/Monthly PD Arrays, COT extreme positioning, and seasonal context to frame position-trading targets.',
      level5ICTFramework: 'Rolling 20-, 40-, and 60-trading-day IPDA lookbacks define the surrounding external liquidity highs/lows and intermediate swing shifts projected forward along HTF order flow.',
      whenItMatters: 'Whenever framing Weekly/Daily bias or assessing whether price sits at the edge of a 20-, 40-, or 60-trading-day range near an HTF PD Array.',
      whenToIgnore: 'Do not confuse rolling trading-day windows with fixed calendar quarters or trade mid-range chop expecting an automatic calendar-date reversal.'
    },
    whyItExists: 'Maps multi-week institutional liquidity extremes dynamically using completed trading days rather than arbitrary indicators.',
    problemItSolves: 'Stops traders from mistaking short-term 5-day swings or fixed calendar dates for the full 20-, 40-, and 60-trading-day macro dealing range.',
    howItForms: [
      'Select an anchor Daily bar and count backward 20, 40, and 60 completed trading days.',
      'Mark the highest high and lowest low inside each lookback bracket and calculate the 60-day 50% equilibrium.',
      'Observe when price tests an outer 60-day extreme coinciding with a Monthly or Weekly PD Array.',
      'Confirm a Weekly or Daily Market Structure Shift with displacement before projecting a multi-week swing shift.'
    ],
    chartAnatomy: 'Annotated on the Daily chart with vertical lookback brackets spanning 20, 40, and 60 completed trading days backward from the anchor date, marking range highs, lows, and the 50% equilibrium.',
    identificationRules: [
      'Count back 20, 40, and 60 completed trading days (not calendar days or fixed calendar quarters).',
      'Identify the highest high and lowest low within the 20-, 40-, and 60-trading-day windows.',
      'Calculate the 50% Equilibrium level of the 60-trading-day range.',
      'Require a Weekly or Daily MSS + PD-array reaction before treating a 60-day boundary test as a directional shift.'
    ],
    validCharacteristics: [
      'Strict measurement across 20, 40, and 60 completed trading days anchored cleanly on the Daily chart.',
      'Price tapping an HTF Monthly or Weekly PD Array near the 60-trading-day extreme followed by displacement.'
    ],
    invalidCharacteristics: [
      'Conflating rolling 20/40/60 trading-day lookbacks with fixed calendar-quarter dates or expecting guaranteed reversals.'
    ],
    howICTUsesIt: 'Anchors macro position-trading analysis across multi-week swing turns with explicit HTF invalidation rather than fixed pip projections.',
    commonMistakes: [
      'Treating rolling 20-, 40-, and 60-trading-day lookbacks as fixed calendar-quarter intervals.',
      'Ignoring the 60-day range context and mistaking a short-term pullback for a major structural ceiling or floor.'
    ],
    advancedNuances: 'Transition periods following 60-trading-day range extremes and COT positioning alignment can trigger major swings, but always require a confirmed Weekly/Daily MSS.',
    prerequisites: ['market_mechanics_liquidity', 'time_sessions'],
    relatedConcepts: ['IPDA Data Range', 'Position Trading', 'Seasonal Tendencies'],
    bullishScenario: 'Counting backward 20, 40, and 60 trading days on EUR/USD highlights a 60-day range low near 1.0700 aligned with a Monthly Bullish OB. After sweeping 1.0700 and confirming a Weekly bullish MSS, price expands steadily toward the upper 60-day range high near 1.1350.',
    bearishScenario: 'An index sweeps the top of its rolling 60-trading-day lookback in deep Premium at a Monthly Bearish FVG, confirms a Weekly MSS with displacement, and rotates toward the 60-day 50% midpoint and opposing range low.',
    counterexample: 'Expecting a reversal strictly on a calendar-quarter turn while Daily price action remains mid-range inside its 20/40/60-day brackets with no MSS.',
    invalidationCriteria: 'Failure of Weekly or Daily candle bodies to displace away from the 60-day extreme, closing instead beyond the HTF PD Array.',
    diagramType: 'top_down_matrix',
    simplifiedExplanation: 'Count backward 20, 40, and 60 completed trading days on the Daily chart to see where true macro Premium, Discount, and liquidity sit—never confuse rolling trading days with fixed calendar dates.'
  },
  {
    id: 'lrlr_vs_hrlr',
    name: 'Low Resistance Liquidity Runs (LRLR) vs. High Resistance (HRLR)',
    category: 'liquidity',
    shortDefinition: 'The core concept from Month 7 distinguishing between smoother directional delivery (LRLR) and choppy, grindy price action impeded by opposing PD arrays (HRLR).',
    source: {
      mentorship: 'ICT Core Content (2016-2017)',
      seriesOrMonth: 'Month 7 - Short Term Trading',
      approximateDate: '2017-03-05',
      originalTerminology: 'Low Resistance Liquidity Run / High Resistance Liquidity Run',
      conceptStatus: 'Active Core',
      lectureReference: 'Month 7 Lecture 4'
    },
    tripartiteView: {
      ictTeaching: 'Michael teaches that an LRLR occurs when price targets clean, unviolated liquidity pools (such as equal highs or equal lows) with no major opposing PD arrays blocking its path. Price moves through this zone like a hot knife through butter. An HRLR occurs when price attempts to move through established swing points and order blocks, resulting in deep retracements and painful chop.',
      observableMarketBehavior: 'Clean orderbook vacuums where passive limit depth is sparse in the direction of the target, leading to large candle bodies and fast fill velocities.',
      derivedInterpretation: 'Liquidity void clearance where imbalance delivery encounters minimal counter-order absorption.'
    },
    explanationLadder: {
      level1Child: 'Imagine running downhill on an open highway versus running through a thick muddy jungle full of fallen trees. You want to trade the open highway.',
      level2Beginner: 'LRLR means fast profits with clean candles toward double tops or double bottoms. HRLR means messy candles with endless pullbacks.',
      level3Trader: 'If there are multiple unmitigated Order Blocks between your entry and your target, you are trading an HRLR. Skip the trade or take quick partials.',
      level4Advanced: 'LRLRs frequently unfold during Stage 4 of Market Maker Buy/Sell models when price attacks the original consolidation.',
      level5ICTFramework: 'IPDA has zero algorithmic resistance in an LRLR because previous price action left clean liquidity voids and resting retail stops.',
      whenItMatters: 'When selecting which pair or index to trade for the day—always pick the asset exhibiting an LRLR structure.',
      whenToIgnore: 'When price is trapped inside a multi-week consolidation range.'
    },
    whyItExists: 'Price always seeks the path of least algorithmic resistance to maximize order matching efficiency.',
    problemItSolves: 'Eliminates getting stuck in slow, grinding trades that take hours to move a few pips and repeatedly threaten your stop loss.',
    howItForms: [
      'Price creates very clean, smooth swing highs (Equal Highs) during a previous session.',
      'Price sweeps a discount liquidity pool and shifts market structure with strong displacement.',
      'Between the entry level and the Equal Highs, there are NO active bearish Order Blocks or Breakers.',
      'Price expands cleanly in consecutive directional candles toward the equal highs.'
    ],
    chartAnatomy: 'Characterized by large displacement candles with little to no overlapping wicks moving directly toward a prominent BSL or SSL line.',
    identificationRules: [
      'Inspect the chart path between current price and the target liquidity pool.',
      'Count the number of opposing PD Arrays in that path.',
      'If the path is clear or contains only unmitigated imbalances (FVGs), it is an LRLR.',
      'If the path has multiple swing highs and bearish blocks, it is an HRLR.'
    ],
    validCharacteristics: [
      'Unviolated equal highs (BSL) or equal lows (SSL) as targets.',
      'Lack of opposing structural obstacles in the delivery path.'
    ],
    invalidCharacteristics: [
      'Heavy structural chop and multiple recent order blocks directly ahead.'
    ],
    howICTUsesIt: 'Used to filter trade setups: only aggressive risk is allocated to LRLR conditions.',
    commonMistakes: [
      'Holding full position size into an HRLR expecting it to move with LRLR velocity.',
      'Failing to recognize that equal highs create the ultimate low-resistance magnet.'
    ],
    advancedNuances: 'During an LRLR, price will frequently disrespect smaller lower-timeframe opposing FVGs, blowing straight through them as Inversions.',
    prerequisites: ['buy_side_liquidity', 'sell_side_liquidity', 'displacement_engine'],
    relatedConcepts: ['Market Maker Buy Model', 'Order Blocks', 'Liquidity Voids'],
    bullishScenario: 'EUR/USD leaves clean equal highs at 1.0900 from Tuesday and Wednesday. On Thursday London Open, price sweeps the Asian low and confirms a 5M MSS at 1.0840 with no opposing blocks overhead, expanding along an unobstructed path toward 1.0900.',
    bearishScenario: 'NQ leaves three equal swing lows near 19,500. After sweeping pre-market highs at the 09:30 AM NY open with bearish displacement, price expands cleanly toward the 19,500 equal lows along an unobstructed LRLR path.',
    counterexample: 'Price tries to rally toward a high, but hits a 4H Bearish OB, then a Daily Bearish FVG, pulling back 70% each time—this is an HRLR.',
    invalidationCriteria: 'Price failing to maintain expansion momentum and falling back into deep overlapping consolidation.',
    diagramType: 'liquidity_sweep',
    simplifiedExplanation: 'Trade where the runway is clear. If the path to your target is blocked by boulders, find another trade.'
  },
  {
    id: 'institutional_pricing_theory',
    name: 'Institutional Pricing Theory & "Filling the Numbers" (00, 20, 50, 80)',
    category: 'models',
    shortDefinition: 'The core concept from Month 9: how algorithmic orders are structured around institutional Big Figures (00, 50) and Mid Figures (20, 80) rather than random prices.',
    source: {
      mentorship: 'ICT Core Content (2016-2017)',
      seriesOrMonth: 'Month 9 - Trading Consolidations',
      approximateDate: '2017-05-12',
      originalTerminology: 'Filling the Numbers / Institutional Pricing Levels',
      conceptStatus: 'Active Core',
      lectureReference: 'Month 9 Lecture 3'
    },
    tripartiteView: {
      ictTeaching: 'Michael teaches that interbank dealing algorithms do not place orders at arbitrary retail prices like 1.08473. They operate around institutional tiers: Big Figures (00 and 50) and Mid Figures (20 and 80). Price naturally cycles from 00 to 20, 50, 80, and back to 00. Placing entries and targets at these levels aligns retail orders with institutional execution.',
      observableMarketBehavior: 'Limit order books on major institutional exchanges (Currenex, EBS, CME) show massive clusters of liquidity concentrated at 00, 50, 20, and 80 price intervals.',
      derivedInterpretation: 'Psychological round-number clustering reinforced by automated institutional matching engines and option strike spacing.'
    },
    explanationLadder: {
      level1Child: 'Think of bus stops along a street at 00, 20, 50, and 80. Price reactions frequently cluster near those numbered increments.',
      level2Beginner: 'Consider round-number tiers on the price ladder: 00, 20, 50, and 80 serve as common structural price-grid references alongside PD Arrays.',
      level3Trader: 'When bullish, look for an entry at the 20 level (institutional discount). When bearish, look for an entry at the 80 level (institutional premium).',
      level4Advanced: 'Combine the 00/20/50/80 levels with Fair Value Gaps. If an FVG 50% Consequent Encroachment lands exactly on an 80 or 50 level, it is institutional perfection.',
      level5ICTFramework: 'IPDA algorithms use institutional price tiers to programmatically execute sovereign and corporate cross-border currency conversion requests.',
      whenItMatters: 'Across FX, Index, and Commodity charts as secondary price-scale context alongside validated PD Arrays.',
      whenToIgnore: 'On illiquid, erratic low-volume instruments with wide spreads and fragmented pricing.'
    },
    whyItExists: 'Institutional dealing desks and central banks often transact around standardized round-number price tiers.',
    problemItSolves: 'Helps avoid placing targets or limits on arbitrary decimals directly in front of or behind an obvious round-number tier where liquidity clusters.',
    howItForms: [
      'Price expands away from the Big Figure (00).',
      'It pauses and tests the 20 level (Institutional Accumulation).',
      'It pushes through the Mid Figure (50), retesting it as support.',
      'It expands through the 80 level and arrives at the next Big Figure (00).'
    ],
    chartAnatomy: 'Horizontal gridlines marked at every 00, 20, 50, and 80 level across the trading chart.',
    identificationRules: [
      'Mark the Big Figure: 00 (e.g., 1.0800, 1.0900).',
      'Mark the Mid Figure: 50 (e.g., 1.0850, 1.0950).',
      'Mark the Institutional Quartiles: 20 and 80 (e.g., 1.0820, 1.0880).',
      'Anchor limit entries and profit targets directly to these institutional levels.'
    ],
    validCharacteristics: [
      'Price cleanly reacting or stalling near the round-number institutional level in alignment with an active PD Array.',
      'Alignment of an FVG or Order Block with an institutional level.'
    ],
    invalidCharacteristics: [
      'Treating round numbers as standalone entry triggers without HTF bias, displacement, or FVG confirmation.'
    ],
    howICTUsesIt: 'Used as the final precision filter for placing limit orders, stop losses, and take-profit extractions.',
    commonMistakes: [
      'Targeting just past a Big Figure instead of accounting for spread and front-running near the 00 level.',
      'Assuming a 20, 50, or 80 level must hold price without confirming displacement or market structure.'
    ],
    advancedNuances: 'In Gold (XAU/USD), the Big Figures are every $10 ($2600, $2610, $2620), and the mid figures are $5 ($2605, $2615).',
    prerequisites: ['market_mechanics_liquidity', 'fair_value_gap'],
    relatedConcepts: ['Bread and Butter Setup', 'Optimal Trade Entry', 'Equilibrium'],
    bullishScenario: 'EUR/USD shows bullish HTF bias and pulls back from 1.0860 to 1.0820 (20 level) inside a 15M Bullish FVG; holding above 1.0805 invalidation, price expands toward the 1.0880 level and opposing liquidity.',
    bearishScenario: 'GBP/USD turns lower from a 4H PD Array near 1.2880 (80 level) at 09:30 NY Open with bearish displacement, targeting the 1.2820 level and opposing sell-side liquidity.',
    counterexample: 'Placing a limit order at 1.08373 because of an arbitrary retail moving average line.',
    invalidationCriteria: 'Price slicing through the Big Figure with heavy displacement without any hesitation.',
    diagramType: 'top_down_matrix',
    simplifiedExplanation: 'Institutions speak in whole numbers and round increments. When you trade at 00, 20, 50, and 80, you are speaking their language.'
  },
  {
    id: 'mega_trades_framework',
    name: 'The ICT Mega-Trades Multi-Asset Architecture',
    category: 'models',
    shortDefinition: 'Macro position-trading synthesis from Month 11 pairing HTF Quarterly Shifts (20/40/60 trading-day lookbacks), commercial COT hedging context, sovereign yield spreads, and Monthly/Weekly PD Arrays.',
    source: {
      mentorship: 'ICT Core Content (2016-2017)',
      seriesOrMonth: 'Month 11 - Mega-Trades',
      approximateDate: '2017-07-20',
      originalTerminology: 'Mega-Trades',
      conceptStatus: 'Active Core',
      lectureReference: 'Month 11 Lectures 1-4'
    },
    tripartiteView: {
      ictTeaching: 'Michael teaches that macro Mega-Trades arise infrequently when four higher-timeframe elements align: a 20/40/60 trading-day Quarterly Shift extreme, pronounced Commercial COT Hedging, sovereign yield divergence, and a clean Monthly/Weekly PD Array reaction.',
      observableMarketBehavior: 'Multi-month structural trends driven by fundamental balance-of-payments shifts, commodity supply/demand imbalances, or sovereign central bank rate cycles.',
      derivedInterpretation: 'Macro regime alignment pairing macro fundamentals and COT data with Monthly/Weekly PD-array invalidation.'
    },
    explanationLadder: {
      level1Child: 'A Mega-Trade is like waiting until the season, tide, and wind all point the same direction before launching a long sea voyage.',
      level2Beginner: 'A Mega-Trade is a macro swing studied on Monthly and Weekly charts across several months rather than an intraday scalp.',
      level3Trader: 'Enter with disciplined initial risk, and consider scaling only from newly confirmed Daily or Weekly Order Blocks if structure keeps holding.',
      level4Advanced: 'Mega-Trades cross-check intermarket context: US Treasury yields, Commercial COT extremes, and the US Dollar Index must align before expanding exposure.',
      level5ICTFramework: 'IPDA executes a multi-month repricing leg between Monthly/Weekly PD Arrays and opposing open-float liquidity objectives.',
      whenItMatters: 'When COT reports show commercial hedgers near multi-year extremes coinciding with a 60-day range boundary and Monthly/Weekly PD Array.',
      whenToIgnore: 'For everyday intraday trading or when Monthly/Weekly price sits mid-range without intermarket alignment.'
    },
    whyItExists: 'Sovereign and commercial macro capital adjusts over multi-month horizons rather than 5-minute charts.',
    problemItSolves: 'Replaces over-trading low timeframes by synthesizing COT, sovereign yields, seasonal tendencies, and Weekly/Monthly PD Arrays into clear higher-timeframe bias.',
    howItForms: [
      'Commercial COT approaches multi-year net positioning extremes.',
      'Price tags a 20/40/60 trading-day Quarterly Shift boundary into a Monthly Order Block or Breaker.',
      'Weekly chart prints clear displacement and Market Structure Shift.',
      'Pullback into the Weekly FVG/OB anchors risk beneath the Weekly/Monthly invalidation extreme.'
    ],
    chartAnatomy: 'Monthly and Weekly charts mapping multi-month expansion legs between HTF PD Arrays and opposing macro liquidity pools.',
    identificationRules: [
      'Monitor CFTC COT reports for commercial net positioning context.',
      'Verify 30-year seasonal tendency context for the current window.',
      'Identify a Monthly or Weekly PD Array at a 60-trading-day extreme.',
      'Confirm a Weekly Market Structure Shift with body close before acting.'
    ],
    validCharacteristics: [
      'Alignment across COT context, 20/40/60-day range boundaries, Yields, and Monthly PD Array.',
      'Weekly candle bodies respecting newly formed Weekly Order Blocks.'
    ],
    invalidCharacteristics: [
      'Conflicting intermarket signals (e.g., yields disagreeing with currency direction).'
    ],
    howICTUsesIt: 'Synthesizes Top-Down macro analysis from Monthly/Weekly narrative down to Daily/Weekly PD-array management.',
    commonMistakes: [
      'Abandoning a multi-month macro thesis over normal intraday noise—or conversely refusing to exit when Weekly invalidation breaks.',
      'Over-leveraging the initial entry instead of respecting Monthly/Weekly stop distances.'
    ],
    advancedNuances: 'Scaling positions must only be evaluated at newly confirmed Weekly Order Blocks with clear stop adjustments, never chased mid-swing.',
    prerequisites: ['quarterly_shifts_ipda', 'interest_rate_triad', 'market_mechanics_liquidity'],
    relatedConcepts: ['Position Trading', 'Commercial COT Hedging', 'Top-Down Analysis'],
    bullishScenario: 'Commercial COT reaches a deep net-long extreme in Crude Oil as price sweeps multi-year lows into a Monthly Bullish Breaker inside a 60-trading-day Discount. A Weekly MSS confirms upside delivery toward opposing Monthly BSL, invalidated on a close below the Monthly Breaker.',
    bearishScenario: 'Commercial COT builds heavy net-short exposure in GBP/USD while US Treasury yields break higher. Price rejects a Monthly Bearish OB near 1.3400, confirms a Weekly MSS, and expands across months toward opposing Monthly SSL near 1.2200.',
    counterexample: 'Entering a "swing" trade based only on a 15-minute chart pattern and calling it a macro trade.',
    invalidationCriteria: 'Loss and full weekly candle body close through the Monthly PD Array origin.',
    diagramType: 'top_down_matrix',
    simplifiedExplanation: 'When central banks, commercial giants, and quarterly calendars all align, get on board, hold tight, and let the multi-month wave carry you.'
  },
  {
    id: 'from_vision_to_execution',
    name: 'Top-Down Context to Execution (ERL & IRL)',
    category: 'models',
    shortDefinition: 'Top-down framework connecting Higher Timeframe External and Internal Range Liquidity (ERL <-> IRL) narrative to a separate Lower Timeframe sweep, displacement MSS, and FVG entry trigger.',
    source: {
      mentorship: 'ICT Top-Down Execution & Blueprint Series',
      seriesOrMonth: 'Top-Down ERL / IRL & Execution Model',
      approximateDate: '2026',
      originalTerminology: 'Complete Top-Down Model & Execution Blueprint',
      conceptStatus: 'Advanced Execution',
      lectureReference: 'The Complete ICT Top-Down Model and Execution Blueprint'
    },
    tripartiteView: {
      ictTeaching: 'Michael teaches that higher-timeframe narrative (ERL <-> IRL dealing range context) must remain strictly separate from lower-timeframe execution triggers: HTF shows where liquidity sits, while LTF confirms whether sweep, displacement, and an FVG actually print.',
      observableMarketBehavior: 'Price alternates between External Range Liquidity (swing highs/lows) and Internal Range Liquidity (FVGs inside the dealing range) across Weekly/Daily/4H timeframes, while 5M/1M charts resolve exact sweep and displacement entries.',
      derivedInterpretation: 'Rule-gated top-down cascade: never enter solely because price touches an HTF level; skip the setup if the lower-timeframe sweep, MSS, and FVG trigger never appear.'
    },
    explanationLadder: {
      level1Child: 'First read the big map (HTF ERL and IRL) to see where price is traveling; then wait on the small street chart (LTF) for a clear sweep and displacement before stepping in.',
      level2Beginner: 'Separate Higher Timeframe bias from your Lower Timeframe entry trigger. Even when price taps a Daily FVG (IRL) or sweeps a Weekly high (ERL), wait for a 1M/5M sweep + MSS + FVG.',
      level3Trader: 'Map the HTF dealing range between ERL (old highs/lows) and IRL (opposing FVG/OB). Only look for LTF entries inside active Killzones when LTF displacement confirms the HTF premise.',
      level4Advanced: 'Cascade cleanly across tiers: Weekly/Daily ERL <-> IRL context, 4H/1H/15M liquidity event and PD-array location, and 5M/1M sweep, MSS, and FVG/CE entry with stop at invalidation.',
      level5ICTFramework: 'IPDA delivers from ERL (external swing extremes) to IRL (internal imbalances) and back; top-down execution validates HTF location through LTF displacement.',
      whenItMatters: 'During London and New York Killzones when price reaches a pre-mapped HTF ERL or IRL objective.',
      whenToIgnore: 'Skip setups when price sits mid-range with no HTF ERL/IRL touch—or when price reaches the HTF level without forming an LTF trigger.'
    },
    whyItExists: 'Separates higher-timeframe market narrative from lower-timeframe entry confirmation so traders do not enter blindly on touch.',
    problemItSolves: 'Prevents premature entries at HTF PD Arrays where no LTF displacement has confirmed that price is actually rejecting.',
    howItForms: [
      'Step 1 (HTF Context): Map External Range Liquidity (ERL highs/lows) and Internal Range Liquidity (IRL FVGs/OBs) on Daily/4H.',
      'Step 2 (Pre-Session Framing): Mark 1H/15M Asian/London liquidity and NDOG boundaries.',
      'Step 3 (Location Test): Wait for price to tap an HTF IRL imbalance or sweep an HTF ERL boundary during a Killzone.',
      'Step 4 (LTF Trigger): Confirm a 5M/1M sweep followed by displacement MSS and a clean FVG.',
      'Step 5 (Invalidation): Place risk beyond the LTF sweep extreme; stand aside completely if no LTF trigger forms.'
    ],
    chartAnatomy: 'Dual-tier schematic contrasting (1) HTF ERL <-> IRL dealing range context on the left with (2) LTF sweep, displacement MSS, FVG retest, and sweep-extreme invalidation on the right.',
    identificationRules: [
      'Keep HTF ERL/IRL narrative separate from the LTF entry trigger.',
      'Time must align with an active Killzone or Macro window.',
      'Price must test a clearly mapped HTF ERL extreme or IRL PD Array.',
      'LTF must confirm with full-body displacement MSS and an FVG—otherwise skip the setup.'
    ],
    validCharacteristics: [
      'Clean alignment of HTF ERL/IRL context, active session Killzone, and LTF sweep + MSS + FVG trigger.',
      'Explicit invalidation anchored beyond the LTF sweep origin.'
    ],
    invalidCharacteristics: [
      'Entering mid-range without any HTF ERL/IRL reaction.',
      'Clicking market orders at an HTF zone without waiting for LTF displacement confirmation.'
    ],
    howICTUsesIt: 'Establishes the complete top-down workflow linking Macro/HTF liquidity targets with precise 5M/1M execution rules.',
    commonMistakes: [
      'Treating HTF narrative alone as an entry signal without LTF sweep + MSS + FVG confirmation.',
      'Forcing a trade when the LTF chart chops straight through the HTF zone without shifting structure.'
    ],
    advancedNuances: 'If price enters a Daily IRL FVG but keeps breaking LTF lows without a 1M/5M MSS, the top-down rule protects capital by keeping you out until genuine displacement prints.',
    prerequisites: ['market_mechanics_liquidity', 'fair_value_gap', 'killzones_sessions'],
    relatedConcepts: ['Top-Down Analysis', 'ERL vs IRL', 'New Day Opening Gap', 'Judas Swing'],
    bullishScenario: 'Daily HTF context targets overhead ERL (Previous Day High) after dipping into an HTF IRL FVG. During 09:50 NY time, the 1M chart sweeps an LTF low, displaces upward with an MSS and bullish FVG, and retests the gap with invalidation below the 09:34 sweep low toward PDH.',
    bearishScenario: 'Weekly/4H context targets lower ERL after sweeping an HTF high. In NY AM, price forms a 5M bearish MSS and FVG after sweeping pre-market highs, expanding lower toward the London Low with invalidation above the sweep high.',
    counterexample: 'Clicking buy immediately when price reaches a 4H FVG without waiting for a 5M/1M sweep or displacement MSS—price continues straight through the gap.',
    invalidationCriteria: 'Candle bodies closing through the invalidation level of the HTF PD Array.',
    diagramType: 'po3_amd',
    simplifiedExplanation: 'Plan the journey before you board the bus: know why the market is moving, where it will turn, and enter only when the clock strikes the macro window.'
  },
  {
    id: 'market_alchemy_ath',
    name: 'Market Alchemy: Trading All-Time Highs (ATH) with Fibonacci Projections',
    category: 'models',
    shortDefinition: 'The ICT methodology of mapping institutional price targets in uncharted All-Time High territory using mathematical Fibonacci extensions and Inversion FVGs.',
    source: {
      mentorship: '2026 ICT Smart Money Concepts Lectures',
      seriesOrMonth: '2026 Market Commentary',
      approximateDate: 'May 2026',
      originalTerminology: 'Market Alchemy - Trading ATH',
      conceptStatus: 'Advanced Execution',
      lectureReference: 'Market Alchemy - Trading ATH (May 14, 2026)'
    },
    tripartiteView: {
      ictTeaching: 'When price trades at All-Time Highs, retail resistance lines are non-existent. IPDA operates as a pure mathematical pricing engine that projects measured liquidity objectives using specific dealing range Fibonacci ratios: 1.272, 1.618, 2.0, 2.618, and 3.142.',
      observableMarketBehavior: 'In blue-sky breakout regimes, indices (NQ/ES) consistently halt, consolidate, or reverse at exact Fibonacci extension levels of the preceding correction swing.',
      derivedInterpretation: 'Quantitative expansion metrics derived from prior auction range amplitude and volatility boundaries.'
    },
    explanationLadder: {
      level1Child: 'When a rocket shoots past the highest clouds where there are no mountains, it uses math to calculate where to refuel. That math is Fibonacci expansion.',
      level2Beginner: 'When the market breaks its highest price ever, don\'t try to guess the top. Use Fibonacci extensions from the last pullback to find where smart money will take profits.',
      level3Trader: 'Anchor your Fibonacci tool from the dealing range high (1.0) to dealing range low (0.0) of the consolidation that preceded the ATH breakout. Target the 1.272, 1.618, and 2.0 extension levels for scale-outs.',
      level4Advanced: 'During ATH expansions, pullbacks do not form deep order blocks; instead, breached bearish FVGs flip into Inversion Fair Value Gaps (IFVGs) and Propulsion Blocks that institutional algorithms buy aggressively.',
      level5ICTFramework: 'IPDA clears buy-side resting order flow dynamically by offering price into algorithmic expansion multiples until a Volume Imbalance or small-body indecision candle signals program exhaustion.',
      whenItMatters: 'Whenever NQ, ES, Gold, or major assets are breaking into new historical highs.',
      whenToIgnore: 'When price is trapped inside established historical ranges with clear existing resistance pools.'
    },
    whyItExists: 'Provides an objective, mathematically precise framework for taking profit and entering pullbacks when historical technical resistance does not exist.',
    problemItSolves: 'Stops retail traders from fighting the trend by shorting new highs, and prevents leaving immense profits on the table by exiting prematurely.',
    howItForms: [
      'Price breaks above all prior historical swing highs into uncharted territory.',
      'Anchor Fibonacci tool to the most recent HTF swing high (1.0) and swing low (0.0).',
      'Watch for minor intraday dips to be absorbed by Inversion FVGs or Propulsion Blocks.',
      'Enter long on the IFVG retest with targets set at 1.272, 1.618, and 2.0 Fibonacci extensions.',
      'Exit positions when candle bodies shrink and a 5-minute candle closes below a previous up-candle low at the 1.618/2.0 level.'
    ],
    chartAnatomy: 'A clean bullish breakout above ATH annotated with Fibonacci extension levels (1.272, 1.618, 2.0), showing IFVG support defending pullbacks and algorithmic pause at 1.618.',
    identificationRules: [
      'Asset must be trading at true historical All-Time Highs (no old resistance above).',
      'Fibonacci tool must be anchored from the swing high of the prior dealing range down to the lowest liquidity sweep point.',
      'Profit targets must be placed 2 to 5 ticks before the 1.272, 1.618, or 2.0 extension lines.'
    ],
    validCharacteristics: [
      'Strong bullish displacement candles closing above prior ATH.',
      'Pullbacks immediately supported by breached bearish FVGs (Inversion FVGs).'
    ],
    invalidCharacteristics: [
      'Heavy volume selloff closing back below the breakout level with full bodies (indicating a failed false breakout).'
    ],
    howICTUsesIt: 'Used to ride parabolic macro index rallies without guessing tops, banking profits methodically at algorithmic Fibonacci milestone targets.',
    commonMistakes: [
      'Trying to pick the top and counter-trend shorting an ATH breakout.',
      'Anchoring the Fibonacci tool to arbitrary intraday noise candles instead of the true HTF dealing range swing.'
    ],
    advancedNuances: 'If price tags the 1.618 extension during the 09:50 AM macro and forms a volume imbalance, expect an intraday retracement back into the 1.0 dealing range high before the afternoon resumption.',
    prerequisites: ['market_mechanics_liquidity', 'inverse_fair_value_gap', 'propulsion_block'],
    relatedConcepts: ['Dealing Range', 'Fibonacci Extensions', 'Inversion FVG', 'Propulsion Block'],
    bullishScenario: 'NQ breaks above its prior all-time high near 19,500 after consolidating between 19,200 and 19,500. Freezing the range from 19,500 to 19,200 sets 1.272 and 1.618 projection references at 19,581 and 19,685; an IFVG pullback near 19,510 holds above breakout support toward the projected 1.618 zone, invalidated on a close back below 19,500.',
    bearishScenario: 'Not applicable for initiating fresh shorts at ATH; used only to anticipate the exhaustion point where longs must be liquidated.',
    counterexample: 'Drawing Fibonacci extensions from random 15-second wicks and expecting the entire market to respect them.',
    invalidationCriteria: 'A full Daily candle body close back below the prior historical swing high.',
    diagramType: 'top_down_matrix',
    simplifiedExplanation: 'When sailing in uncharted waters, use Fibonacci stars to navigate: project the 1.272, 1.618, and 2.0 extensions of the last wave, buy dips into Inversion FVGs, and take profit like a king.'
  },
  {
    id: 'opening_gap_matrix_ndog_nwog',
    name: 'The Opening Gap Matrix: NDOG, NWOG & 50% Consequent Encroachment',
    category: 'imbalances',
    shortDefinition: 'The institutional framework utilizing New Day Opening Gaps (NDOG) and New Week Opening Gaps (NWOG) as permanent algorithmic magnetic pivots and support/resistance anchors.',
    source: {
      mentorship: '2026 ICT Smart Money Concepts Lectures',
      seriesOrMonth: '2026 Market Commentary',
      approximateDate: 'March - May 2026',
      originalTerminology: 'New Day Opening Gap (NDOG) & New Week Opening Gap (NWOG)',
      conceptStatus: 'Active Core',
      lectureReference: 'ICT 2026 Market Commentary Series (March 08-09, 2026)'
    },
    tripartiteView: {
      ictTeaching: 'The electronic futures market closes daily at 17:00 ET and reopens at 18:00 ET. The distance between the 17:00 close and 18:00 open is the NDOG. Even if overnight trading fills this price gap, the algorithm records its exact boundaries and 50% Consequent Encroachment (CE) as high-priority rebalancing pivots for the regular session.',
      observableMarketBehavior: 'Index futures repeatedly stall, bounce, or reverse with remarkable precision at the 50% midpoint of daily and weekly opening gaps during the 09:30 AM open and morning macros.',
      derivedInterpretation: 'Inter-session auction discontinuity serving as a persistent liquidity benchmark and equilibrium line.'
    },
    explanationLadder: {
      level1Child: 'When a bridge opens to let a ship pass, a gap is left behind. Even when the bridge closes, people remember where the middle of the bridge was. That is an opening gap.',
      level2Beginner: 'Every day between 5:00 PM and 6:00 PM New York time, futures pause. The space between the closing price and opening price is the NDOG. Mark the top, bottom, and exact 50% middle point on your chart.',
      level3Trader: 'During the 09:30 AM Judas swing, price will often dump or rally directly into the 50% Consequent Encroachment of the NDOG. If candle bodies respect the 50% level, it acts as a launchpad for the morning trend.',
      level4Advanced: 'NWOGs (formed between Friday close and Sunday open) hold institutional memory for weeks. When multiple past NWOGs overlap with an intraday FVG, you have an A+ institutional support/resistance level.',
      level5ICTFramework: 'IPDA registers non-trading auction jumps as fair value voids. The algorithm routinely recalibrates quote streams to test whether the order book accepts prices above or below the NDOG/NWOG Consequent Encroachment.',
      whenItMatters: 'Every trading day in index futures (NQ, ES, YM) during the pre-market (08:30) and morning session (09:30 - 11:00 ET).',
      whenToIgnore: 'In continuous 24/7 markets with no official settlement breaks (such as crypto assets).'
    },
    whyItExists: 'Settlement maintenance windows create discontinuous price jumps that institutional algorithms use as benchmark reference points.',
    problemItSolves: 'Provides precise, objective support and resistance levels without relying on arbitrary trendlines or indicators.',
    howItForms: [
      'At 17:00 ET, note the exact closing price of the futures contract.',
      'At 18:00 ET, note the exact re-opening price.',
      'Draw a horizontal box between the two prices: mark Upper Boundary, Lower Boundary, and 50% Consequent Encroachment (CE).',
      'During the 09:30 AM cash open or 09:50 AM macro, watch for price to test the 50% CE level.',
      'If candle bodies respect the CE and print a reversal displacement candle, enter in the direction of the rejection.'
    ],
    chartAnatomy: 'Horizontal banded zone representing the 17:00-18:00 ET gap with a dashed line at 50% CE, showing multiple sharp rejections by candle wicks with bodies closing on the outside.',
    identificationRules: [
      'Must use CME futures charts set to New York local time.',
      'Gap is measured strictly between 17:00 ET close and 18:00 ET open (NDOG) or Friday 17:00 to Sunday 18:00 (NWOG).',
      'Calculate the exact 50% midpoint: (Gap High + Gap Low) / 2.'
    ],
    validCharacteristics: [
      'Candle wicks penetrate into the NDOG/NWOG but candle bodies close outside the 50% CE line.',
      'Immediate, clear displacement away from the gap during a macro window.'
    ],
    invalidCharacteristics: [
      'Candle bodies slicing completely through the entire gap without pausing (indicating high resistance or invalid gap context).'
    ],
    howICTUsesIt: 'A daily foundational routine: marking NDOG and NWOG before every morning session to frame the Judas swing and macro reaction points.',
    commonMistakes: [
      'Erasing the gap just because overnight Asian or London trading printed candles inside it (the algorithm still remembers the gap boundaries).',
      'Confusing a regular 1-minute FVG with an inter-session NDOG.'
    ],
    advancedNuances: 'When price opens inside an NDOG at 09:30 AM, the initial move frequently tests the nearest boundary or 50% midpoint of the gap before directional expansion.',
    prerequisites: ['fair_value_gap', 'consequent_encroachment', 'killzones_sessions'],
    relatedConcepts: ['New Week Opening Gap', 'Consequent Encroachment', '09:30 Judas Swing', 'CSoD'],
    bullishScenario: 'An NDOG forms between 19,400 (close) and 19,440 (open), setting a 50% midpoint at 19,420. After 09:30 NY time, price dips by wick to 19,418, closes back above the 19,420 midpoint, forms a bullish FVG, and expands toward Previous Day High while close-below-gap invalidates the idea.',
    bearishScenario: 'ES rallies at 09:30 into the 50% CE of an NWOG from two weeks ago at 5,520. Candle bodies fail to close above 5,520. A 5M bearish displacement candle breaks down at 09:45 AM. Trader enters short targeting Asian Low.',
    counterexample: 'Marking a gap between two random intraday 5-minute candles and calling it an NDOG.',
    invalidationCriteria: 'Full candle bodies closing and sustaining on the opposite side of the gap during expansion.',
    diagramType: 'fvg_formation',
    simplifiedExplanation: 'When the market closes and reopens with a jump, mark that gap and its exact 50% middle line. That line is an institutional magnetic magnet that price loves to test and bounce from.'
  },
  {
    id: 'changing_state_of_delivery',
    name: 'Changing State of Delivery (CSoD) & Change of Character',
    category: 'structure',
    shortDefinition: 'The earliest institutional order flow signal marking the transition from offering buy-side liquidity to sell-side liquidity, confirmed by candle body closes violating prior candle opens.',
    source: {
      mentorship: '2026 ICT Smart Money Concepts Lectures',
      seriesOrMonth: '2026 Market Commentary',
      approximateDate: 'March 2026',
      originalTerminology: 'Changing State of Delivery (CSoD) / CHoCH',
      conceptStatus: 'Advanced Execution',
      lectureReference: 'ICT 2026 Market Commentary (March 09, 2026)'
    },
    tripartiteView: {
      ictTeaching: 'Market Structure Shift (MSS) occurs at significant swing highs and lows, but the algorithm actually flips direction much earlier: at the Changing State of Delivery (CSoD). A CSoD occurs when the algorithm ceases to deliver buy-side efficiency and immediately delivers sell-side imbalance, marked by a candle closing below the opening price of the prior expansion candle.',
      observableMarketBehavior: 'An immediate shift in order book aggression where bids are pulled and aggressive market sell orders sweep consecutive bid queues without waiting for structural swing breaks.',
      derivedInterpretation: 'Micro-structural order flow regime flip indicating high-frequency algorithmic redirection.'
    },
    explanationLadder: {
      level1Child: 'Imagine climbing an escalator going up. Suddenly, someone flips the switch and the escalator instantly moves down. That moment the switch flips is the Changing State of Delivery.',
      level2Beginner: 'Before price breaks a major swing low, it gives an earlier clue: a down candle closes below the starting price (open) of the last up candle. That tells you the buyers have lost control.',
      level3Trader: 'CSoD allows you to anticipate an MSS earlier—before wider displacement has already consumed most of the available range—marking the flip from BISI to SIBI.',
      level4Advanced: 'Combine CSoD with an NDOG or HTF PD Array: when price hits an HTF Bearish OB and prints a 1-minute CSoD, you can enter with a tight stop before the 5-minute MSS even forms.',
      level5ICTFramework: 'IPDA algorithmically changes state from premium repricing to discount repricing. The open of the violated candle becomes the institutional mitigation threshold.',
      whenItMatters: 'At major liquidity sweeps, HTF PD Array touches, and during the 09:30 - 10:00 AM opening balance phase.',
      whenToIgnore: 'In the middle of a choppy consolidation where candles are alternating green and red without displacement.'
    },
    whyItExists: 'Institutional algorithms must execute rapid regime shifts to trap breakout retail orders on the wrong side before the structural shift becomes obvious to the public.',
    problemItSolves: 'Solves the problem of late entries and wide stop losses by providing the earliest mathematically verifiable order flow reversal signal.',
    howItForms: [
      'Price conducts a liquidity sweep into an institutional PD Array.',
      'A series of consecutive up-close candles marks the final upward push.',
      'An aggressive displacement down-close candle forms.',
      'The candle body of the down-close candle closes BELOW THE OPENING PRICE of the lowest up-close candle in that immediate run.',
      'The State of Delivery is now flipped to bearish. The open of that prior up-candle now serves as immediate resistance.'
    ],
    chartAnatomy: 'Candlestick zoom showing the exact open of the last up-candle with a dashed line, and the subsequent down-candle body closing cleanly below that line, flipping the bias.',
    identificationRules: [
      'Must occur after a valid liquidity sweep or PD Array test.',
      'Candle body MUST close below the open of the prior opposite candle (wicks do not count).',
      'Look for an accompanying Fair Value Gap to confirm displacement.'
    ],
    validCharacteristics: [
      'Energetic, wide-range down-candle that closes below the opening level with authority.',
      'Immediate rejection on the next candle when retesting the open.'
    ],
    invalidCharacteristics: [
      'Wicking below the open but closing back above (this is a liquidity probe, not a CSoD).'
    ],
    howICTUsesIt: 'Used for sniper entries with minimum drawdown, giving students the ability to enter alongside institutional algorithms before retail sees the chart pattern.',
    commonMistakes: [
      'Looking for CSoD inside dead consolidation without an HTF narrative.',
      'Entering before the candle has officially closed (jumping the gun).'
    ],
    advancedNuances: 'When a CSoD occurs directly inside an NDOG or NWOG Consequent Encroachment, it has the highest statistical continuation probability.',
    prerequisites: ['market_mechanics_liquidity', 'fair_value_gap', 'market_structure_shift'],
    relatedConcepts: ['Market Structure Shift (MSS)', 'Change of Character (CHoCH)', 'BISI / SIBI', 'NDOG'],
    bullishScenario: 'NQ dips into the London low at 09:33 AM NY time, then prints a 1-minute bullish candle whose body closes cleanly above the opening price of the prior down-close run near 19,450 (confirming CSoD). Retest of that flipped open holds with invalidation below the 19,442 sweep low toward overhead liquidity.',
    bearishScenario: 'ES rallies into Previous Day High at 10:02 AM. At 10:05 AM, a red candle closes below the 5,510 open of the impulse candle. CSoD confirms sell-side delivery. Trader shorts at 5,510 targeting Asian low.',
    counterexample: 'A candle wicking below the open but closing back inside the candle body, followed by immediate continuation.',
    invalidationCriteria: 'Price immediately reclaiming the swing extreme of the reversal move.',
    diagramType: 'mss_sequence',
    simplifiedExplanation: 'Don\'t wait for the whole house to burn down before exiting: when an aggressive candle closes beyond the starting line of the previous run, the algorithm has flipped the delivery switch.'
  },
  {
    id: 'lunch_and_afternoon_macros_2026',
    name: 'The 2026 Intraday Macro Continuum (Lunch Macro 11:50, Afternoon 13:30 & Final Hour ES)',
    category: 'time_sessions',
    shortDefinition: 'Structured schedule for navigating the 11:50–12:10 NY Lunch Macro, standing aside during the choppy 12:10–13:15 midday consolidation, and observing the 13:30–14:00 Afternoon Macro and 15:00–16:00 Final Hour tape.',
    source: {
      mentorship: '2026 ICT Smart Money Concepts Lectures',
      seriesOrMonth: '2026 Live Tape Reading',
      approximateDate: 'April - May 2026',
      originalTerminology: 'Lunch Macro, PM Session & Final Hour Tape Reading',
      conceptStatus: 'Active Core',
      lectureReference: 'Tapereading / Practice Session Final Hour ES (May 26, 2026)'
    },
    tripartiteView: {
      ictTeaching: 'Retail traders give back all their morning gains between 12:00 and 13:00 ET. Professional trading requires understanding the discrete macro cycles of the second half of the day: the 11:50 AM Lunch Macro sweeps morning liquidity, the 13:30 PM macro activates the afternoon trend, and the 15:00 - 15:30 PM macro shapes the Daily candle into cash close.',
      observableMarketBehavior: 'Volume and volatility drop drastically at 12:00 PM ET, creating choppy overlapping ranges. At 13:30 PM ET, institutional volume surges, and 15:00 PM initiates heavy index rebalancing.',
      derivedInterpretation: 'Chronological order execution windows synchronized with institutional desk staffing and exchange closing auctions.'
    },
    explanationLadder: {
      level1Child: 'The market is like a school day: morning classes (09:30 - 11:00), lunch break where everyone plays (12:00 - 13:00), afternoon classes (13:30 - 15:00), and the final bell (15:00 - 16:00). You only trade when the teachers are in class.',
      level2Beginner: 'Never take trades between 12:10 PM and 13:15 PM ET. Use the 11:50 AM macro to close morning trades, and wait for 13:30 PM to trade the afternoon move.',
      level3Trader: 'In the afternoon session, identify the high and low established during lunch consolidation. The 13:30 - 14:00 PM macro will sweep one side and displace toward the opposite extreme of the daily range.',
      level4Advanced: 'In the Final Hour (15:00 - 16:00 ET), tape reading requires evaluating the Daily candle profile. If the Daily candle is an expanding bullish trend, the final hour will rally into 16:00 PM to close at the high of the day.',
      level5ICTFramework: 'IPDA settlement programs run on strict timer routines. The 15:00 - 15:30 macro delivers the required volume to achieve the designated Daily candle range projection.',
      whenItMatters: 'Every afternoon trading session in NQ, ES, and YM futures.',
      whenToIgnore: 'Early market close days (e.g. day before Thanksgiving, Christmas Eve) when afternoon sessions are illiquid.'
    },
    whyItExists: 'Institutional market participants operate on fixed daily work schedules, mutual fund closing auctions, and exchange settlement procedures.',
    problemItSolves: 'Prevents giving back morning profits during choppy lunch hours and provides an actionable playbook for the second half of the trading day.',
    howItForms: [
      '11:50 - 12:10 PM ET: Monitor the Lunch Macro for final morning runner profit extraction as price sweeps an extreme.',
      '12:10 - 13:15 PM ET: Platform shutdown. No new positions permitted.',
      '13:15 - 13:30 PM ET: Mark the Lunch High and Lunch Low.',
      '13:30 - 14:00 PM ET: Watch for displacement breaking the lunch range and enter on a 1M/5M FVG retest.',
      '15:00 - 15:30 PM ET: Execute the Final Hour tape reading setup aligned with the required Daily candle close.'
    ],
    chartAnatomy: 'Intraday chart displaying distinct America/New_York time blocks: AM Session, Midday Consolidation (12:10–13:15), 13:30 Afternoon Macro, and 15:00–16:00 Final Hour.',
    identificationRules: [
      'Strict adherence to the clock: set alarms for 11:50, 12:10, 13:30, 15:00 ET.',
      'Lunch range must be clearly mapped before trading the 13:30 macro.',
      'Final hour trades must align with the Daily candle narrative.'
    ],
    validCharacteristics: [
      'Clean breakout and displacement out of lunch consolidation during 13:30 - 14:00 PM.',
      'Consistent candle body expansion in the final 30 minutes into the cash close.'
    ],
    invalidCharacteristics: [
      'Trying to scalp 1-minute candles between 12:15 and 13:00 ET.',
      'Fighting the Daily candle trend during the 15:00 PM settlement run.'
    ],
    howICTUsesIt: 'Used to achieve two distinct daily payout opportunities: the AM Trend Run and the PM Expansion Run, while protecting capital during midday.',
    commonMistakes: [
      'Revenge trading during lunch after a morning loss.',
      'Holding afternoon trades through the 16:00 ET cash close when margins spike and spreads widen.'
    ],
    advancedNuances: 'On Federal Reserve FOMC days, the entire morning and lunch schedule is suspended; the only tradeable macro of the day is the 14:30 - 15:15 PM post-press-conference run.',
    prerequisites: ['killzones_sessions', 'po3_amd', 'market_structure_shift'],
    relatedConcepts: ['New York PM Session', 'Lunch Macro', 'Daily Candle Profiles', 'Settlement Hour'],
    bullishScenario: 'NQ trends higher in the morning, then consolidates between 19,480 and 19,510 during lunch. At 13:32 NY, price dips to 19,475 sweeping the lunch low into an NDOG CE, prints a 5M bullish displacement candle above 19,520, and expands from the 19,512 FVG toward the 19,590 settlement zone.',
    bearishScenario: 'ES rejects an HTF 4H Bearish FVG in the morning and ranges through lunch. At 13:35 NY, the Afternoon Macro displaces below the lunch consolidation low, retesting a 1M bearish FVG toward the 15:15 NY settlement low.',
    counterexample: 'Taking multiple impulsive trades back and forth between 12:20 and 12:50 NY during low-follow-through midday chop.',
    invalidationCriteria: 'Trading inside lunch hours or exceeding the daily risk allotment.',
    diagramType: 'session_timeline',
    simplifiedExplanation: 'Treat trading like a professional job: work the morning rush, take a real lunch break, come back for the 13:30 PM afternoon wave, and read the tape into the closing bell.'
  },
  {
    id: 'nfp_thursday_hrlr_and_event_volatility',
    name: 'High Resistance Liquidity Runs (HRLR) on Event Calendars & Volatility',
    category: 'liquidity',
    shortDefinition: 'The tactical protocol for navigating market maker withholding, Seek and Destroy profiles during major central bank events, and micro-contract precision.',
    source: {
      mentorship: '2026 ICT Smart Money Concepts Lectures',
      seriesOrMonth: '2026 Market Commentary',
      approximateDate: 'May 2026',
      originalTerminology: 'Trading NFP Thursday High Resistance Liquidity Runs & Jackson Hole Analysis',
      conceptStatus: 'Advanced Execution',
      lectureReference: 'Trading NFP Thursday High Resistance Liquidity Runs & 2026 MNQ Trading'
    },
    tripartiteView: {
      ictTeaching: 'Market makers do not offer easy low-resistance liquidity runs every day. On the Thursday before Non-Farm Payroll (NFP) and during speeches like Jackson Hole or FOMC, the algorithm deliberately engages High Resistance Liquidity Runs (HRLR) and Seek & Destroy conditions. The professional move is either to step aside completely or cut risk to 25% using micro contracts (MNQ/MES).',
      observableMarketBehavior: 'Price moves in small, overlapping, wick-heavy steps where every previous swing point is defended with counter-spikes, resulting in severe whipsaws and false structural breaks.',
      derivedInterpretation: 'Inventory-neutral market making designed to balance books and harvest retail option/stop premiums ahead of binary macroeconomic shocks.'
    },
    explanationLadder: {
      level1Child: 'Before a hurricane arrives, the sea gets rough and choppy with big waves going every which way. That is what the market does the day before a giant news announcement.',
      level2Beginner: 'On the Thursday before NFP (first Friday of the month), the market does not want to run far. It moves slowly and chops up traders. Expect hard conditions and do not expect big trends.',
      level3Trader: 'Identify whether the market is in a Low Resistance Liquidity Run (LRLR - clean one-way displacement) or High Resistance Liquidity Run (HRLR - choppy, dense opposing blocks). If HRLR, scale down position size, widen invalidation awareness, or stand aside until post-release structure clarifies.',
      level4Advanced: 'During Seek and Destroy events (Jackson Hole, FOMC), the algorithm sweeps both sides of the initial balance. A cleaner structural read often develops after the release once spreads normalize.',
      level5ICTFramework: 'IPDA holds price inside a statistical clearing corridor while awaiting the macroeconomic data input, preventing capital commitment before the fundamental repricing mandate.',
      whenItMatters: 'Every NFP week (specifically Thursday), FOMC statement days, and major central banker symposia (Jackson Hole).',
      whenToIgnore: 'Normal trend days with clean economic calendar schedules.'
    },
    whyItExists: 'Institutional algorithms must avoid accumulating directional imbalances ahead of massive volatility events.',
    problemItSolves: 'Helps protect capital from oversized drawdowns and whipsaws caused by widened spreads and overlapping HRLR swings around scheduled news.',
    howItForms: [
      'Check the official economic calendar to identify upcoming NFP, CPI, FOMC, or central-bank events.',
      'Observe pre-market price action: candle bodies remain small, wicks extend on both sides, and breaks fail to follow through.',
      'Classify the market environment as High Resistance Liquidity Run (HRLR).',
      'Default response: step aside, review structure without committing risk, or practice on replay.',
      'If participating under strict risk rules, reduce size sharply using micro contracts (MNQ/MES), verify spread widening, and cap daily losses.'
    ],
    chartAnatomy: 'A messy, choppy chart showing multiple overlapping consolidation boxes, long wicks sweeping highs and lows without follow-through, labeled "HRLR - High Resistance Liquidity Run".',
    identificationRules: [
      'Calendar alert: NFP week Thursday or FOMC day.',
      'Price fails to produce clean displacement through swing points, leaving heavy wicks.',
      'Fair Value Gaps are immediately filled or sliced through in both directions.'
    ],
    validCharacteristics: [
      'Accepting the choppy reality and strictly preserving capital.',
      'Using micro contracts (MNQ/MES) or standing aside when spreads widen and follow-through stalls.'
    ],
    invalidCharacteristics: [
      'Using standard full-size contracts and expecting effortless trend expansion during pre-event HRLR conditions.',
      'Adding to losing positions as price wicks against you.'
    ],
    howICTUsesIt: 'ICT explicitly uses these days to demonstrate market maker withholding and teaches students that patience and capital preservation are their greatest assets.',
    commonMistakes: [
      'Assuming every day will offer an easy 2022 mentorship model setup.',
      'Revenge trading after getting stopped out by a double-sided Seek & Destroy sweep.'
    ],
    advancedNuances: 'Following a high-impact release like FOMC or NFP, clearer directional delivery often emerges once spreads normalize—stepping aside during pre-event chop preserves capital for cleaner post-release structure.',
    prerequisites: ['market_mechanics_liquidity', 'low_resistance_liquidity_runs', 'killzones_sessions'],
    relatedConcepts: ['LRLR vs HRLR', 'Seek and Destroy Profile', 'NFP Thursday', 'Micro Contracts MNQ'],
    bullishScenario: 'Ahead of Friday NFP, Thursday price action prints overlapping wicks around Asian lows without displacement. A trader cuts risk to minimal micro sizing on a brief structural test to a nearby internal pool and stops early rather than forcing trend targets.',
    bearishScenario: 'On an FOMC announcement day, morning index price action remains trapped in a tight overlapping range with alternating sweeps. The trader stands aside through the release window and evaluates the cleaner directional LRLR structure in the post-event session.',
    counterexample: 'Taking oversized full-contract positions ahead of a scheduled macro release and absorbing two-sided slippage across widened spreads.',
    invalidationCriteria: 'Exceeding 0.25% risk or taking multiple discretionary trades in choppy market regimes.',
    diagramType: 'liquidity_sweep',
    simplifiedExplanation: 'When storm flags are raised before a hurricane, smart sailors stay in the harbor. On event-related sessions and FOMC days, preserve your cash and let the amateurs get washed away.'
  },
  ...theinnercircletradersNewConcepts
];
