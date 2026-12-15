export const weeklyOptionsTranslations: Record<string, string> = {
  'Weekly Options: SPX Premium and Risk': 'ہفتہ وار آپشنز: SPX پریمیم اور رسک',
  '15 December 2026': '15 دسمبر 2026',
  'SPX weekly options are European-style, cash-settled contracts with a $100 multiplier whose payoff depends on strike, expiry, implied volatility, and time decay (Theta)—meaning a correct directional view can still lose if the move is too small or arrives too late. Always separate uncovered short calls (unbounded upside loss) from defined-width credit spreads (capped maximum loss) and verify exact contract specifications before trading.':
    'SPX ہفتہ وار آپشنز European-style اور cash-settled کنٹریکٹس ہیں جن کا ملٹی پلائر $100 ہے اور ان کا پے آف strike، expiry، implied volatility اور Theta پر منحصر ہوتا ہے—یعنی درست سمتی خیال بھی نقصان دے سکتا ہے اگر حرکت کم یا تاخیر سے ہو۔ Uncovered short calls (لامحدود نقصان) کو defined-width credit spreads (محدود نقصان) سے ہمیشہ الگ رکھیں۔',
  "An option's outcome depends on strike, expiry, premium, multiplier ($100), and settlement rules—not underlying direction alone.":
    'آپشن کا نتیجہ strike، expiry، premium، multiplier ($100) اور settlement اصولوں پر منحصر ہوتا ہے—صرف سمت پر نہیں۔',
  'SPX options are cash-settled and European-style; never transfer SPY ETF option exercise or delivery rules onto SPX.':
    'SPX آپشنز cash-settled اور European-style ہیں؛ SPY ETF آپشنز کے اصول SPX پر لاگو نہ کریں۔',
  'An uncovered short call collects a capped premium (e.g., $250) while taking theoretically unbounded upside loss.':
    'Uncovered short call محدود پریمیم (مثلاً $250) لے کر اوپر کی طرف نظریاتی طور پر لامحدود نقصان کا رسک اٹھاتا ہے۔',
  'A defined-width 100/105 call credit spread receiving 1.2 points caps max gain at $120 and max loss at $380 before costs.':
    '1.2 پوائنٹس کریڈٹ والا 100/105 call credit spread لاگت سے پہلے زیادہ سے زیادہ فائدہ $120 اور نقصان $380 تک محدود رکھتا ہے۔',
  'When NOT to trade: never sell uncovered weekly SPX calls into CPI/FOMC volatility, and never hold short gamma into the final 16:00 ET settlement print without defined risk.':
    'کب ٹریڈ نہ کریں: CPI/FOMC وولاٹیلٹی میں uncovered ہفتہ وار SPX کالز نہ بیچیں اور متعین رسک کے بغیر آخری 16:00 ET سیٹلمنٹ تک short gamma نہ رکھیں۔',
  // Exact baseline 63.1 - 63.5
  'Why an options position is different from a futures position': 'Options پوزیشن فیوچرز سے مختلف کیوں ہے؟',
  'An option’s outcome depends on its underlying, strike, expiry, premium, multiplier and settlement terms. A correct directional idea can still lose if the move is too small or arrives too late. A short option collects a premium while taking an obligation; premium received is not the maximum possible loss. The 2025 options discussion introduces a bearish SPX call-writing idea. Studying that idea does not make uncovered selling suitable for a beginner or establish a reliable income method.':
    'Option کا نتیجہ Underlying، Strike، Expiry، Premium، Multiplier اور Settlement پر ہے۔ سمت درست مگر حرکت کم یا دیر سے ہو تو نقصان ہو سکتا ہے۔ شارٹ Option پریمیم لے کر ذمہ داری لیتا ہے؛ وصول رقم زیادہ سے زیادہ نقصان نہیں۔ 2025 گفتگو بیئرش SPX Call-Writing خیال دیتی ہے۔ اسے پڑھنا مبتدی کے لیے Uncovered Selling موزوں یا مستقل آمدن ثابت نہیں کرتا۔',
  'SPX cash settlement is not share delivery': 'SPX Cash Settlement حصص کی حوالگی نہیں',
  'SPX index options are cash-settled and European-style; product series can have different settlement timing. SPY ETF options have different exercise and delivery mechanics. Never transfer the rules from one to the other merely because both reference the S&P 500. Check the specific contract specifications, last trading time, expiry and settlement calculation. A hypothetical payoff chart at expiry says nothing about interim margin calls, changing option prices, liquidity or a broker’s risk controls.':
    'SPX انڈیکس Options کیش سیٹلڈ اور European-Style ہیں؛ مختلف سیریز کا Settlement وقت الگ ہو سکتا ہے۔ SPY ETF Options کے Exercise اور Delivery اصول مختلف ہیں۔ دونوں S&P 500 سے متعلق ہونے پر اصول نہ ملائیں۔ خاص کنٹریکٹ، آخری Trading وقت، Expiry اور Settlement حساب دیکھیں۔ Expiry کا فرضی Payoff عبوری Margin Call، بدلتی Option قیمت، لیکویڈیٹی یا بروکر کے اصول نہیں دکھاتا۔',
  'Worked payoff: an uncovered short call': 'Payoff مثال: Uncovered Short Call',
  'Use an invented index scale: strike 100, premium 2.5 and multiplier 100. At expiry, the short-call payoff before costs is [2.5 − max(settlement − 100, 0)] × 100. Settlement 99 gives 250; 102 gives 50; 110 gives −750. The break-even is 102.5 before costs. The maximum gain is the 250 premium, while losses have no fixed upper bound as the settlement rises. These are hypothetical arithmetic examples, not quoted SPX prices or a trade proposal.':
    'فرضی انڈیکس پیمانہ: Strike 100، Premium 2.5، Multiplier 100۔ Expiry پر لاگت سے پہلے شارٹ کال Payoff [2.5 − max(Settlement − 100, 0)] × 100 ہے۔ Settlement 99 پر 250، 102 پر 50، 110 پر −750 ہے۔ Break-Even 102.5، زیادہ سے زیادہ فائدہ 250 Premium، جبکہ بڑھتے Settlement سے نقصان کی مقررہ بالائی حد نہیں۔ یہ فرضی حساب ہے، اصل SPX قیمت یا تجویز نہیں۔',
  'Contrast: a defined-width call credit spread': 'موازنہ: متعین چوڑائی کا Call Credit Spread',
  'For a hypothetical 100/105 call credit spread receiving 1.2 points, the maximum terminal gain is 120 and maximum terminal loss is 380 with a 100 multiplier, before costs. This assumes matched quantity, same expiry and the declared settlement mechanics. It is a different position from an uncovered call, not a way to describe that call as safe. Exercise, assignment, fees, liquidity and leg-management risks depend on the actual products. Keep the option contract study separate from the chart’s entry model and review the relevant risk disclosure first.':
    'فرضی 100/105 Call Credit Spread میں 1.2 پوائنٹس وصولی اور 100 Multiplier سے لاگت پہلے زیادہ سے زیادہ آخری فائدہ 120، نقصان 380 ہے۔ برابر مقدار، ایک Expiry اور مقررہ Settlement فرض ہیں۔ یہ Uncovered Call سے الگ پوزیشن ہے، اسے محفوظ کہنا نہیں۔ Exercise، Assignment، فیس، لیکویڈیٹی اور الگ Legs کے خطرے اصل پروڈکٹ پر ہیں۔ Option کنٹریکٹ مطالعہ چارٹ انٹری ماڈل سے الگ رکھیں اور متعلقہ Risk Disclosure پہلے پڑھیں۔',
  'Break-even and the cost of being only slightly right': 'Break-Even اور معمولی درست ہونے کی قیمت',
  'For the invented short call, settlement at 102.5 exactly offsets the 2.5 premium before costs. A close just below that level can leave a small gross gain that fees erase. For the 100/105 spread receiving 1.2, terminal break-even is 101.2 before costs; above 105, the spread’s intrinsic width is five and its net loss is 3.8 points. The price of the options before expiry can behave differently from this terminal line. Read the payoff together with the contract terms, not as a live mark-to-market forecast.':
    'فرضی شارٹ کال میں 102.5 پر سیٹلمنٹ لاگت سے پہلے 2.5 پریمیم کے برابر ہو جاتا ہے۔ اس سے ذرا نیچے بند ہونے پر معمولی فائدہ بھی فیسوں میں ختم ہو سکتا ہے۔ 100/105 اسپرید میں break-even 101.2 ہے۔ ایکسپائری سے پہلے آپشن کی قیمت مختلف برتاؤ کر سکتی ہے۔',
  'Before comparing positions, review the market-mechanics chapter for underlying quotes, the event-risk chapter for execution uncertainty, and the journaling lesson for recording costs. None replaces an options contract specification or risk disclosure.':
    'پوزیشنز کا موازنہ کرنے سے پہلے مارکیٹ میکینکس، ایونٹ رسک اور جرنلنگ کے اسباق دیکھیں۔ ان میں سے کوئی بھی آپشن کنٹریکٹ تفصیل یا رسک ڈسکلوژر کا متبادل نہیں۔',
  // Table, Formulas, Callout, FAQs, UI
  'Structure (100 Multiplier)': 'ساخت (100 ملٹی پلائر)',
  'Max Terminal Gain': 'زیادہ سے زیادہ آخری فائدہ',
  'Max Terminal Loss': 'زیادہ سے زیادہ آخری نقصان',
  'Break-Even (Pre-Cost)': 'بریک ایون (لاگت سے پہلے)',
  'Uncovered Short Call (Strike 100, 2.5 credit)': 'Uncovered Short Call (Strike 100, 2.5 کریڈٹ)',
  '$250 (2.5 × 100)': '$250 (2.5 × 100)',
  'Unbounded as settlement rises': 'سیٹلمنٹ بڑھنے پر لامحدود',
  '100/105 Call Credit Spread (1.2 credit)': '100/105 Call Credit Spread (1.2 کریڈٹ)',
  '$120 (1.2 × 100)': '$120 (1.2 × 100)',
  '$380 ((5.0 - 1.2) × 100)': '$380 ((5.0 - 1.2) × 100)',
  'Linear Futures Position': 'لینیئر فیوچرز پوزیشن',
  'Linear with point move': 'پوائنٹ حرکت کے متناسب',
  'Linear with point move (gap risk)': 'پوائنٹ حرکت کے متناسب (گیپ رسک)',
  'Entry price ± costs': 'انٹری قیمت ± اخراجات',
  'Uncovered Short Call Terminal Payoff Formula': 'Uncovered Short Call پے آف فارمولا',
  'Payoff ($) = [Credit - max(Settlement - Strike, 0)] × 100. Break-Even = Strike + Credit. At Strike 100, Credit 2.5: Settlement 99 → +$250; 102 → +$50; 110 → -$750 (synthetic teaching example).':
    'پے آف ($) = [کریڈٹ - max(سیٹلمنٹ - اسٹرائیک, 0)] × 100۔ بریک ایون = اسٹرائیک + کریڈٹ (فرضی مثال)۔',
  'Defined-Width Call Credit Spread Formula': 'متعین چوڑائی Call Credit Spread فارمولا',
  'Max Gain = Net Credit × 100. Max Loss = (Spread Width - Net Credit) × 100. Break-Even = Short Strike + Net Credit. On a 100/105 spread for 1.2: Max Gain = $120, Max Loss = $380, Break-Even = 101.20 (synthetic example).':
    'زیادہ سے زیادہ فائدہ = نیٹ کریڈٹ × 100۔ زیادہ سے زیادہ نقصان = (اسپرید چوڑائی - نیٹ کریڈٹ) × 100 (فرضی مثال)۔',
  'When NOT to Trade: Never sell uncovered weekly SPX options without institutional margin tolerance, avoid short-gamma structures during CPI/FOMC releases, and never confuse terminal expiry payoff lines with interim mark-to-market margin risk.':
    'کب ٹریڈ نہ کریں: بڑی مارجن برداشت کے بغیر uncovered SPX آپشنز نہ بیچیں، CPI/FOMC کے دوران short-gamma سے بچیں اور ایکسپائری لائن کو عبوری مارجن رسک نہ سمجھیں۔',
  'How is an SPX weekly option different from an SPY ETF option?': 'SPX ہفتہ وار آپشن SPY ETF آپشن سے کیسے مختلف ہے؟',
  'SPX options are cash-settled and European-style (no early exercise or physical share delivery), whereas SPY options settle into ETF shares and are American-style. Never mix their contract rules.':
    'SPX آپشنز cash-settled اور European-style ہیں، جبکہ SPY آپشنز شیئرز میں سیٹل ہوتے ہیں اور American-style ہیں۔',
  'Why is an uncovered short call dangerous even if you collect a high premium?': 'زیادہ پریمیم ملنے کے باوجود uncovered short call خطرناک کیوں ہے؟',
  'Maximum profit is strictly capped at the premium received, while potential loss has no fixed upper bound if the index rallies sharply above the strike.':
    'زیادہ سے زیادہ منافع صرف موصولہ پریمیم تک محدود ہوتا ہے، جبکہ انڈیکس اوپر جانے پر نقصان کی کوئی مقررہ حد نہیں ہوتی۔',
  'How does a defined-width call credit spread cap risk?': 'متعین چوڑائی کا call credit spread رسک کو کیسے محدود کرتا ہے؟',
  'Buying a higher-strike protective call limits maximum terminal loss to (Strike Width - Net Credit) × 100 before commissions and fees.':
    'اوپر کے اسٹرائیک کی حفاظتی کال خریدنے سے زیادہ سے زیادہ نقصان (اسپرید چوڑائی - نیٹ کریڈٹ) × 100 تک محدود ہو جاتا ہے۔',
  'Can you still lose money on an option if your directional view is slightly right?': 'کیا سمت کا اندازہ معمولی درست ہونے پر بھی آپشن میں نقصان ہو سکتا ہے؟',
  'Yes. If the underlying move is smaller than the break-even threshold, arrives after expiry, or gets eroded by fees and implied volatility shifts, a slightly right call can still lose.':
    'جی ہاں۔ اگر حرکت بریک ایون سے کم ہو، ایکسپائری کے بعد آئے یا فیس اور IV تبدیلی سے کم ہو جائے تو نقصان ہو سکتا ہے۔',
  'Does a terminal expiry payoff diagram show interim margin calls?': 'کیا ٹرمینل ایکسپائری پے آف چارٹ عبوری مارجن کالز دکھاتا ہے؟',
  'No. A terminal diagram only shows value at expiration; interim price swings, IV spikes, and broker margin rules can force liquidation well before expiry.':
    'نہیں۔ ٹرمینل چارٹ صرف ایکسپائری کی قدر دکھاتا ہے؛ عبوری اتار چڑھاؤ اور مارجن اصول پہلے ہی پوزیشن بند کرا سکتے ہیں۔',
  'Swiss-Minimalist Payoff & Risk Stage': 'سوئس منیملسٹ پے آف اور رسک اسٹیج',
  'Defined Call Credit Spread': 'متعین کال کریڈٹ اسپرید',
  'Uncovered Short Call Tail Risk': 'Uncovered Short Call ٹیل رسک',
  'Break-Even & Cost Erosion': 'بریک ایون اور لاگت کا اثر',
  'SPX Weekly Credit Spread & Break-Even Calculator': 'SPX ہفتہ وار کریڈٹ اسپرید اور بریک ایون کیلکولیٹر',
  'Short Strike': 'شارٹ اسٹرائیک',
  'Long Strike': 'لانگ اسٹرائیک',
  'Net Credit': 'نیٹ کریڈٹ',
  'Settlement Price': 'سیٹلمنٹ قیمت',
  'Multiplier ($)': 'ملٹی پلائر ($)',
  'Max Gain / Max Loss': 'زیادہ سے زیادہ فائدہ / نقصان',
  'Spread Break-Even': 'اسپرید بریک ایون',
  'Payoff at Settlement': 'سیٹلمنٹ پر پے آف',
  'Pre-Execution Weekly Options Checklist': 'عملدرآمد سے پہلے ہفتہ وار آپشنز چیک لسٹ',
  'Play': 'چلائیں',
  'Pause': 'روکیں',
  'Step Back': 'ایک قدم پیچھے',
  'Step Forward': 'ایک قدم آگے',
  'Reset': 'ری سیٹ',
  'Key Takeaways': 'اہم نکات',
  'Contents': 'فہرست مضامین',
  'Frequently Asked Questions': 'اکثر پوچھے گئے سوالات',
  'Continue Studying': 'مزید مطالعہ جاری رکھیں',
  'LearnSMC Chapter 78 — News Trading: CPI, NFP, FOMC and Volatility': 'LearnSMC باب 78 — نیوز ٹریڈنگ: CPI، NFP، FOMC اور وولاٹیلٹی',
  'LearnSMC Chapter 79 — Weekly Options: SPX Premium and Risk': 'LearnSMC باب 79 — ہفتہ وار آپشنز: SPX پریمیم اور رسک',
  'In the worked uncovered short call (strike 100, credit 2.5, multiplier 100), what is the terminal payoff at settlement 110 before costs?':
    'حل شدہ uncovered short call (اسٹرائیک 100، کریڈٹ 2.5، ملٹی پلائر 100) میں لاگت سے پہلے 110 سیٹلمنٹ پر آخری پے آف کیا ہے؟',
  'Review Section 3 on uncovered short-call payoff arithmetic.': 'Uncovered short-call پے آف حساب پر سیکشن 3 دیکھیں۔',
  'At 110, intrinsic loss is 10 points offset by 2.5 credit = -7.5 points × 100 = -$750.':
    '110 پر اندرونی نقصان 10 پوائنٹس ہے جس میں 2.5 کریڈٹ کم ہو کر -7.5 پوائنٹس × 100 = -$750 بنتا ہے۔',
  'For a 100/105 call credit spread receiving 1.2 points (multiplier 100), what are the maximum gain and maximum loss before costs?':
    '1.2 پوائنٹس وصول کرنے والے 100/105 call credit spread (ملٹی پلائر 100) میں لاگت سے پہلے زیادہ سے زیادہ فائدہ اور نقصان کیا ہے؟',
  'Check Section 4 on defined-width credit spreads.': 'متعین چوڑائی کے کریڈٹ اسپریدز پر سیکشن 4 دیکھیں۔',
  'Max gain $120 and unbounded max loss.': 'زیادہ سے زیادہ فائدہ $120 اور لامحدود نقصان۔',
  'Max gain $380 and max loss $120.': 'زیادہ سے زیادہ فائدہ $380 اور نقصان $120۔',
  'Max gain $120 and max loss $380.': 'زیادہ سے زیادہ فائدہ $120 اور نقصان $380۔',
  'Max gain $500 and max loss $120.': 'زیادہ سے زیادہ فائدہ $500 اور نقصان $120۔',
  'Max gain = 1.2 × 100 = $120; max loss = (5.0 width - 1.2 credit) × 100 = $380.':
    'زیادہ سے زیادہ فائدہ = 1.2 × 100 = $120؛ نقصان = (5.0 چوڑائی - 1.2 کریڈٹ) × 100 = $380۔',
  'What is the break-even settlement level for the 100/105 call credit spread receiving 1.2 points before costs?':
    'لاگت سے پہلے 1.2 پوائنٹس وصول کرنے والے 100/105 call credit spread کا بریک ایون سیٹلمنٹ لیول کیا ہے؟',
  'Review Section 5 on break-even.': 'بریک ایون پر سیکشن 5 دیکھیں۔',
  'Break-even = Short Strike (100) + Net Credit (1.2) = 101.20 before commissions.':
    'بریک ایون = شارٹ اسٹرائیک (100) + نیٹ کریڈٹ (1.2) = کمیشن سے پہلے 101.20۔',
  'Why must you never transfer SPY ETF option rules directly to SPX index options?':
    'SPY ETF آپشن کے اصول براہ راست SPX انڈیکس آپشنز پر لاگو کیوں نہیں کرنے چاہئیں؟',
  'Review Section 2 on cash settlement vs. share delivery.': 'کیش سیٹلمنٹ بمقابلہ شیئر ڈیلیوری پر سیکشن 2 دیکھیں۔',
  'SPX options are cash-settled and European-style, whereas SPY options involve physical share delivery and American-style exercise.':
    'SPX آپشنز cash-settled اور European-style ہیں، جبکہ SPY آپشنز فزیکل شیئر ڈیلیوری اور American-style رکھتے ہیں۔',
  'SPX options have a $10 multiplier.': 'SPX آپشنز کا ملٹی پلائر $10 ہے۔',
  'SPY options never expire.': 'SPY آپشنز کبھی ایکسپائر نہیں ہوتے۔',
  'SPX options cannot be traded as spreads.': 'SPX آپشنز اسپریدز کے طور پر ٹریڈ نہیں ہو سکتے۔',
  'Different exercise and settlement mechanics require checking the exact contract specification.':
    'مختلف ایکسرسائز اور سیٹلمنٹ اصولوں کے لیے اصل کنٹریکٹ تفصیلات دیکھنا ضروری ہے۔',
  'Does a terminal expiry payoff chart show interim margin calls and option price swings before expiration?':
    'کیا ٹرمینل ایکسپائری پے آف چارٹ ایکسپائری سے پہلے عبوری مارجن کالز اور آپشن قیمت کے اتار چڑھاؤ دکھاتا ہے؟',
  'Review Section 2 and Section 5 on interim risk.': 'عبوری رسک پر سیکشن 2 اور 5 دیکھیں۔',
  'Yes; option prices move identically to terminal lines.': 'جی ہاں؛ آپشن قیمتیں بالکل ٹرمینل لائنوں کی طرح چلتی ہیں۔',
  'Yes; margin never changes before expiry.': 'جی ہاں؛ ایکسپائری سے پہلے مارجن کبھی نہیں بدلتا۔',
  'Only for uncovered short calls.': 'صرف uncovered short calls کے لیے۔',
  'No; it only shows value at expiration and omits interim margin, liquidity, and volatility shifts.':
    'نہیں؛ یہ صرف ایکسپائری پر قدر دکھاتا ہے اور عبوری مارجن، لیکویڈیٹی اور وولاٹیلٹی تبدیلیاں چھوڑ دیتا ہے۔',
  'Mark-to-market option prices and broker margin requirements fluctuate continuously before expiration.':
    'ایکسپائری سے پہلے مارک ٹو مارکیٹ آپشن قیمتیں اور بروکر مارجن مسلسل بدلتے رہتے ہیں۔',
  'SPX cash-settled European weekly options mechanics contrasting uncovered short calls with defined-width call credit spreads.':
    'SPX کیش سیٹلڈ یورپی ہفتہ وار آپشنز کے اصول جو uncovered short calls کا موازنہ defined-width call credit spreads سے کرتے ہیں۔',
  'Compares options vs. futures mechanics, SPX cash settlement vs. SPY share delivery, uncovered short-call tail risk, defined-width credit spreads, and break-even math.':
    'آپشنز بمقابلہ فیوچرز، SPX کیش سیٹلمنٹ بمقابلہ SPY شیئر ڈیلیوری، uncovered short-call ٹیل رسک، کریڈٹ اسپریدز اور بریک ایون حساب کا موازنہ کرتا ہے۔',
  'Details event-driven spread widening and execution uncertainty.':
    'ایونٹ سے جڑے اسپرید پھیلاؤ اور ایگزیکیوشن غیر یقینی صورتحال کی تفصیلات۔',
  'Risk-to-Reward and Expectancy': 'رسک ٹو ریوارڈ اور ایکسپیکٹنسی',
};
