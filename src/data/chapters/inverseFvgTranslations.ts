export const inverseFvgTranslations: Record<string, string> = {
  'Inverse Fair Value Gaps: Role Reversal': 'انورس فیئر ویلیو گیپس: کردار کی تبدیلی',
  'Inverse Fair Value Gap (IFVG): Role Reversal Guide': 'انورس فیئر ویلیو گیپ (IFVG): کردار کی تبدیلی کی مکمل رہنمائی',
  'Learn how an inverse fair value gap (IFVG) flips a failed FVG into support or resistance, compare wick vs. close rules, entry timing, invalidation, and worked examples.':
    'جانیں کہ انورس فیئر ویلیو گیپ (IFVG) ناکام FVG کو سپورٹ یا ریزسٹنس میں کیسے بدلتا ہے، وِک بمقابلہ کلوز اصول، انٹری وقت، منسوخی اور عملی مثالوں کا موازنہ کریں۔',
  'An inverse fair value gap (IFVG) is a completed three-candle Fair Value Gap (FVG) whose original support or resistance expectation fails under a defined breach rule—typically a completed candle close beyond its far boundary—causing traders to study the same fixed price interval from the opposite side as potential resistance (bearish IFVG) or support (bullish IFVG).':
    'انورس فیئر ویلیو گیپ (IFVG) ایک مکمل تین کینڈلز والا فیئر ویلیو گیپ (FVG) ہے جس کا اصل سپورٹ یا ریزسٹنس کردار مقررہ بریک اصول—عموماً دور والی حد سے پار مکمل کینڈل کلوز—کے تحت ناکام ہو جاتا ہے، جس کے بعد ٹریڈرز انہی مقررہ حدود کا مخالف سمت سے ممکنہ ریزسٹنس (بیئرش IFVG) یا سپورٹ (بُلش IFVG) کے طور پر مطالعہ کرتے ہیں۔',
  'An IFVG preserves the exact outer-wick boundaries of the original FVG; only the breach event and direction of retest change.':
    'IFVG اصل FVG کی بیرونی وِک حدود کو بعینہ برقرار رکھتا ہے؛ صرف بریک کا واقعہ اور ری ٹیسٹ کی سمت بدلتی ہے۔',
  'Naming follows the new proposed direction: a breached bullish FVG becomes a bearish inversion (resistance), and a breached bearish FVG becomes a bullish inversion (support).':
    'نام نئی مجوزہ سمت کے مطابق رکھا جاتا ہے: ٹوٹا ہوا بُلش FVG بیئرش اِنورژن (ریزسٹنس) اور ٹوٹا ہوا بیئرش FVG بُلش اِنورژن (سپورٹ) بنتا ہے۔',
  'Separate wick probes, close-through breaches, and full-body-outside bars—and separate protective stop triggers from closing-rule pattern invalidation.':
    'وِک پروب، کلوز تھرو بریک اور مکمل باڈی باہر کلوز کو الگ رکھیں—اور حفاظتی اسٹاپ ٹریگر کو کلوز اصول کی پیٹرن منسوخی سے جدا سمجھیں۔',
  'High-context IFVGs align with a liquidity sweep, directional shift, and higher-timeframe narrative rather than mid-range consolidation chop.':
    'اعلیٰ تناظر والے IFVGs درمیانی رینج کی الجھن کے بجائے لیکویڈیٹی سویپ، سمتی تبدیلی اور ہائر ٹائم فریم بیانیے سے ہم آہنگ ہوتے ہیں۔',
  'Chapter 28 Contents — 9 Sections': 'باب 28 کے مندرجات — 9 حصے',
  '19 October 2026': '19 اکتوبر 2026',
  '29 November 2026': '29 نومبر 2026',

  // Section 1
  'What Is an Inverse Fair Value Gap (IFVG)?': 'انورس فیئر ویلیو گیپ (IFVG) کیا ہے؟',
  'Beginner Intuition (Floor-to-Ceiling Flip): Imagine a wooden floor at 100–104 holding buyers above it. When strong selling smashes through and closes below 100, that broken floor sits overhead as a potential ceiling when price climbs back up—still anchored at 100–104, with its 50% Consequent Encroachment (CE) fixed at 102.':
    'ابتدائی سمجھ (فرش سے چھت کی تبدیلی): تصور کریں 100–104 کا ایک مضبوط فرش خریداروں کو اوپر سنبھالے ہوئے ہے۔ جب تیز فروخت اسے توڑ کر 100 سے نیچے کلوز کر دے تو یہی ٹوٹا ہوا فرش واپسی پر اوپر ممکنہ چھت بن جاتا ہے—حدود اب بھی 100–104 اور 50% CE وسط 102 پر مقرر رہتے ہیں۔',
  'Property': 'خصوصیت',
  'Standard Fair Value Gap (FVG)': 'معیاری فیئر ویلیو گیپ (FVG)',
  'Inverse Fair Value Gap (IFVG)': 'انورس فیئر ویلیو گیپ (IFVG)',
  'Starting Geometry': 'ابتدائی ساخت',
  'Three-candle imbalance between outer wicks of Candle 1 and Candle 3': 'کینڈل 1 اور کینڈل 3 کی بیرونی وِکس کے درمیان تین کینڈلز کا عدم توازن',
  'Identical three-candle coordinates kept on the chart after breach': 'بریک کے بعد بھی چارٹ پر وہی تین کینڈلز کی حدود برقرار رہتی ہیں',
  'Directional Premise': 'سمتی مفروضہ',
  'Continuation / rebalance in the original impulse direction': 'اصل لہر کی سمت میں تسلسل یا ری بیلنسنگ',
  'Role reversal: failed support studied as resistance (or vice versa)': 'کردار کی تبدیلی: ناکام سپورٹ کا ریزسٹنس کے طور پر مطالعہ (یا اس کے برعکس)',
  'Prerequisite Event': 'لازمی ابتدائی واقعہ',
  'Completed 3-candle formation only': 'صرف تین کینڈلز کی مکمل تشکیل',
  'Completed FVG + qualifying breach beyond the far edge': 'مکمل FVG + دور والی حد سے پار مقررہ بریک',
  'Primary Beginner Error': 'ابتدائی طالب علم کی عام غلطی',
  'Drawing wicks inconsistently across overlapping bars': 'اوورلیپ کینڈلز پر وِکس کو بے قاعدہ کھینچنا',
  'Treating any mid-candle wick touch as a confirmed inversion': 'درمیانِ کینڈل کسی بھی وِک ٹچ کو مصدقہ اِنورژن سمجھ لینا',

  // Section 2
  'Bullish IFVG vs. Bearish IFVG Side by Side': 'بُلش IFVG بمقابلہ بیئرش IFVG شانہ بشانہ',
  'Comparison Dimension': 'موازنے کا پہلو',
  'Bearish IFVG (Short-Side Study)': 'بیئرش IFVG (سیل سائیڈ مطالعہ)',
  'Bullish IFVG (Long-Side Study)': 'بُلش IFVG (بائے سائیڈ مطالعہ)',
  'Original 3-Candle Gap': 'اصل تین کینڈلز کا گیپ',
  'Bullish FVG (example: 100–104, CE 102)': 'بُلش FVG (مثال: 100–104، CE 102)',
  'Bearish FVG (example: 106–110, CE 108)': 'بیئرش FVG (مثال: 106–110، CE 108)',
  'Qualifying Breach Rule': 'مقررہ بریک اصول',
  'Completed candle close below lower edge (< 100, e.g., 99)': 'نچلی حد سے نیچے مکمل کینڈل کلوز (< 100، مثلاً 99)',
  'Completed candle close above upper edge (> 110, e.g., 111)': 'بالائی حد سے اوپر مکمل کینڈل کلوز (> 110، مثلاً 111)',
  'Retest Approach': 'ری ٹیسٹ کی سمت',
  'Price rallies from underneath back into 100–104': 'قیمت نیچے سے اوپر آ کر 100–104 میں داخل ہوتی ہے',
  'Price pulls back from above into 106–110': 'قیمت اوپر سے نیچے آ کر 106–110 میں داخل ہوتی ہے',
  'Proposed New Role': 'مجوزہ نیا کردار',
  'Resistance / supply candidate (e.g., reject at 101)': 'ریزسٹنس / سپلائی امیدوار (مثلاً 101 پر مسترد)',
  'Support / demand candidate (e.g., bounce at 108)': 'سپورٹ / ڈیمانڈ امیدوار (مثلاً 108 پر اچھال)',
  'Closing-Rule Failure': 'کلوز اصول کی ناکامی',
  'Completed close back above upper edge (> 104)': 'بالائی حد سے دوبارہ اوپر مکمل کلوز (> 104)',
  'Completed close back below lower edge (< 106)': 'نچلی حد سے دوبارہ نیچے مکمل کلوز (< 106)',
  'Naming Rule Memory Aid: Always name an IFVG after where price wants to go next, not where the original gap came from. Broken Bullish FVG = Bearish IFVG. Broken Bearish FVG = Bullish IFVG.':
    'نام یاد رکھنے کا اصول: IFVG کا نام ہمیشہ اگلی مجوزہ سمت پر رکھیں، اصل گیپ کے رنگ پر نہیں۔ ٹوٹا ہوا بُلش FVG = بیئرش IFVG۔ ٹوٹا ہوا بیئرش FVG = بُلش IFVG۔',

  // Section 3
  'Confirming an IFVG: Wick Probe vs. Close-Through vs. Full Body': 'IFVG کی تصدیق: وِک پروب بمقابلہ کلوز تھرو بمقابلہ مکمل باڈی',
  'Breach Variant (100–104 Bullish FVG)': 'بریک کی قسم (100–104 بُلش FVG)',
  'Sample Bar OHLC': 'نمونہ کینڈل OHLC',
  'Status Under Close-Through Rule': 'کلوز تھرو اصول کے تحت حیثیت',
  'Practical Tradeoff': 'عملی فائدہ و نقصان',
  'Wick-Only Probe': 'صرف وِک پروب',
  'Open 103, Low 99, Close 102': 'اوپن 103، لو 99، کلوز 102',
  'Rejected (still unconfirmed)': 'مسترد (ابھی غیر مصدقہ)',
  'Often a stop-run or deep fill of the original FVG rather than a failure': 'اکثر ناکامی کے بجائے اصل FVG کا گہرا فِل یا اسٹاپ رن ہوتا ہے',
  'Close-Through (Lesson Standard)': 'کلوز تھرو (سبق کا معیار)',
  'Open 102, Low 98.5, Close 99': 'اوپن 102، لو 98.5، کلوز 99',
  'Confirmed (close < 100)': 'مصدقہ (کلوز < 100)',
  'Balances timely identification with completed-bar discipline': 'بروقت شناخت اور مکمل کینڈل کے نظم میں توازن رکھتا ہے',
  'Full-Body-Outside (Strict)': 'مکمل باڈی باہر (سخت معیار)',
  'Open 99.5, Low 97.5, Close 98': 'اوپن 99.5، لو 97.5، کلوز 98',
  'Confirmed (open & close < 100)': 'مصدقہ (اوپن اور کلوز دونوں < 100)',
  'Reduces false flips in chop, but may miss shallow retests': 'الجھن میں جھوٹے بریک کم کرتا ہے مگر ہلکے ری ٹیسٹ چھوٹ سکتے ہیں',
  'Close-Through + Measured Displacement': 'کلوز تھرو + پیمائش شدہ ڈسپلیسمنٹ',
  'Body >= 1.5x 14-bar ATR and close < 100': 'باڈی >= 1.5x 14-بار ATR اور کلوز < 100',
  'Confirmed + extra filter': 'مصدقہ + اضافی فلٹر',
  'Must pre-specify ATR or tick threshold before scanning charts': 'چارٹ دیکھنے سے پہلے ATR یا ٹِک حد طے کرنا ضروری ہے',
  'Timeframe Consistency Rule: If you mark a 15-minute FVG, a 1-minute close below its edge does not constitute a 15-minute close-through breach. Either evaluate the breach on the same 15-minute close or explicitly log a multi-timeframe refinement rule before entering.':
    'ٹائم فریم یکسانیت کا اصول: اگر آپ 15 منٹ کا FVG نشان زد کرتے ہیں تو 1 منٹ کا کلوز 15 منٹ کا کلوز تھرو بریک شمار نہیں ہوتا۔ بریک کو اسی 15 منٹ کلوز پر جانچیں یا پہلے ملٹی ٹائم فریم اصول واضح لکھیں۔',

  // Section 4
  'The 4-Stage IFVG Lifecycle: Formation, Breach, Retest, Response': 'IFVG کا 4 مرحلہ لائف سائیکل: تشکیل، بریک، ری ٹیسٹ، ردعمل',
  'Stage': 'مرحلہ',
  'Observable Chart Event': 'چارٹ پر قابل مشاہدہ واقعہ',
  'What Is Known at Bar Close': 'کینڈل کلوز پر کیا معلوم ہوتا ہے',
  'Common Mistake to Avoid': 'بچنے کی عام غلطی',
  '1. Formation': '1. تشکیل',
  '3-candle FVG completes (e.g., 100–104)': 'تین کینڈلز کا FVG مکمل ہوتا ہے (مثلاً 100–104)',
  'Exact lower, CE (102), and upper bounds': 'درست نچلی، CE (102) اور بالائی حدود',
  'Predicting an inversion before any breach happens': 'بریک ہونے سے پہلے اِنورژن کی پیش گوئی کرنا',
  '2. Breach': '2. بریک',
  'First qualifying close beyond far edge (99 < 100)': 'دور والی حد کے پار پہلا مقررہ کلوز (99 < 100)',
  'Original gap failed; IFVG thesis is now active': 'اصل گیپ ناکام؛ IFVG تھیسس اب فعال ہے',
  'Chasing an immediate market order on a retest model': 'ری ٹیسٹ ماڈل میں فوراً مارکیٹ آرڈر کے پیچھے بھاگنا',
  '3. Retest': '3. ری ٹیسٹ',
  'Price returns from opposite side into 100–104': 'قیمت مخالف سمت سے 100–104 میں واپس آتی ہے',
  'Retest depth: near edge (100), CE (102), or deep': 'ری ٹیسٹ کی گہرائی: قریبی حد (100)، CE (102) یا گہری',
  'Counting a near-miss at 99.6 as a touch of 100': '99.6 کے قریبی فاصلے کو 100 کا ٹچ شمار کر لینا',
  '4. Response': '4. ردعمل',
  'Rejection close (< 100) or failure close (> 104)': 'ردعمل کلوز (< 100) یا ناکامی کلوز (> 104)',
  'Trade outcome or pattern invalidation': 'ٹریڈ کا نتیجہ یا پیٹرن کی منسوخی',
  'Switching from edge-limit to close-entry retroactively': 'بعد از واقعہ لمٹ انٹری کو کلوز انٹری سے بدلنا',
  'Aggressive Limit vs. Conservative Rejection Entry: A blind limit order at the near edge (100) or midpoint (102) maximizes fill rate and R multiple, but exposes you to straight-through failures. Waiting for a rejection close back outside the gap improves confirmation at the cost of a worse entry price—and sometimes misses fast reversals entirely.':
    'جارحانہ لمٹ بمقابلہ محتاط ریجیکشن انٹری: قریبی حد (100) یا وسط (102) پر بلائنڈ لمٹ آرڈر فِل ریٹ اور R بڑھاتا ہے مگر سیدھی ناکامی کا خطرہ رکھتا ہے۔ گیپ سے باہر واپسی کلوز کا انتظار تصدیق بہتر بناتا ہے مگر انٹری قیمت خراب ہوتی ہے اور تیز ریورسل چھوٹ سکتے ہیں۔',

  // Section 5
  'Context & Multi-Timeframe Confluence: Liquidity Sweep, MSS, Killzones': 'تناظر اور ملٹی ٹائم فریم ہم آہنگی: لیکویڈیٹی سویپ، MSS، کِل زونز',
  'Confluence Filter': 'ہم آہنگی فلٹر',
  'How Practitioners Apply It': 'پریکٹیشنرز اسے کیسے لاگو کرتے ہیں',
  'Analytical Value & Claims-Gate Boundary': 'تجزیاتی قدر اور حدودِ دعویٰ',
  'Higher-Timeframe (HTF) Bias': 'ہائر ٹائم فریم (HTF) رجحان',
  'Align 1m/5m IFVG with 1H/4H/Daily draw on liquidity': '1m/5m IFVG کو 1H/4H/ڈیلی ڈرا آن لیکویڈیٹی سے جوڑنا',
  'Prevents fading strong macro order flow on tiny lower-timeframe flips': 'مضبوط بڑے آرڈر فلو کے خلاف چھوٹے ٹائم فریم پر ٹریڈ سے بچاتا ہے',
  'Liquidity Sweep (BSL / SSL)': 'لیکویڈیٹی سویپ (BSL / SSL)',
  'Require prior swing high/low sweep immediately before gap breach': 'گیپ بریک سے فوراً پہلے پچھلے سوئنگ ہائی یا لو کا سویپ دیکھنا',
  'Distinguishes stop-run reversal sequences from mid-range chop': 'اسٹاپ رن ریورسل کو درمیانی رینج کی الجھن سے الگ کرتا ہے',
  'Market Structure Shift (MSS)': 'مارکیٹ اسٹرکچر شفٹ (MSS)',
  'Pair IFVG breach with a swing break in the new direction': 'IFVG بریک کو نئی سمت میں سوئنگ بریک کے ساتھ دیکھنا',
  'Confirms broader swing displacement, though it can lag the first retest': 'وسیع سوئنگ ڈسپلیسمنٹ کی تصدیق کرتا ہے، اگرچہ پہلے ری ٹیسٹ سے دیر ہو سکتی ہے',
  'Session Killzone Window': 'سیشن کِل زون وقت',
  'Filter setups to London Open or NY Open active volume windows': 'سیٹ اپس کو لندن اوپن یا نیویارک اوپن کے فعال اوقات تک محدود رکھنا',
  'Avoids thin spreads and aimless dead-zone crossings': 'کم والیوم اور بے سمت اوقات کے جھوٹے بریک سے بچاتا ہے',
  'SMT Divergence (Optional)': 'SMT ڈائیورجنس (اختیاری)',
  'Compare correlated pairs (e.g., ES vs. NQ) for non-confirmation': 'باہمی مربوط اثاثوں (مثلاً ES بمقابلہ NQ) میں عدم مطابقت دیکھنا',
  'Acts as a contextual filter only; never guarantees reversal on its own': 'صرف اضافی تناظر فراہم کرتا ہے؛ اکیلے ریورسل کی ضمانت نہیں دیتا',
  'High-context bearish setup: Price sweeps prior buy-side liquidity (BSL) during NY Open, displaces downward with an MSS, closes below a recent bullish FVG, and retests the saved box toward sell-side liquidity.':
    'اعلیٰ تناظر بیئرش سیٹ اپ: قیمت نیویارک اوپن میں پچھلی BSL سویپ کرتی ہے، MSS کے ساتھ نیچے ڈسپلیسمنٹ بناتی ہے، حالیہ بُلش FVG سے نیچے کلوز کرتی ہے اور محفوظ باکس کو سیل سائیڈ لیکویڈیٹی کی طرف ری ٹیسٹ کرتی ہے۔',
  'Low-context trap: An isolated 1-minute FVG inside a tight Asian-session consolidation crosses back and forth four times with no HTF point of interest nearby.':
    'کم تناظر جال: تنگ ایشین سیشن کنسولیڈیشن کے اندر ایک الگ تھلگ 1 منٹ کا FVG بغیر کسی HTF حوالے کے چار بار آر پار ہوتا رہتا ہے۔',

  // Section 6
  'Worked Bearish Example: Entry Variants, Stop Loss vs. Invalidation': 'عملی بیئرش مثال: انٹری اقسام، اسٹاپ لاس بمقابلہ منسوخی',
  'Execution Metric (Fictional 100–104 Box)': 'عملدرآمد پیمانہ (فرضی 100–104 باکس)',
  'Retest-Limit Variant': 'ری ٹیسٹ لمٹ قسم',
  'Rejection-Close Variant': 'ریجیکشن کلوز قسم',
  'Accounting & Risk Note': 'حساب کتاب اور رسک نوٹ',
  'Assumed Short Entry': 'مفروضہ شارٹ انٹری',
  '101.00 (inside saved box)': '101.00 (محفوظ باکس کے اندر)',
  '99.50 (after close < 100)': '99.50 (کلوز < 100 کے بعد)',
  'Confirmation costs 1.50 points of entry price': 'تصدیق کی قیمت انٹری میں 1.50 پوائنٹس کے فرق سے آتی ہے',
  'Protective Stop Order': 'حفاظتی اسٹاپ آرڈر',
  '105.00 (above far edge 104)': '105.00 (دور والی حد 104 سے اوپر)',
  '105.00 (same structural buffer)': '105.00 (وہی اسٹرکچرل بفر)',
  'Intrabar touch at 105 exits position immediately': 'دورانِ کینڈل 105 چھونے پر پوزیشن فوراً بند ہو جاتی ہے',
  'Initial Risk Distance': 'ابتدائی رسک فاصلہ',
  '105 − 101 = 4.00 points': '105 − 101 = 4.00 پوائنٹس',
  '105 − 99.5 = 5.50 points': '105 − 99.5 = 5.50 پوائنٹس',
  'Wider risk requires smaller position size for fixed dollar risk': 'بڑے رسک فاصلے پر مقررہ رقم کے لیے پوزیشن سائز کم کرنا پڑتا ہے',
  'Planned Target (Opposing Pool)': 'طے شدہ ہدف (مخالف پول)',
  '93.00 (8.00 points reward)': '93.00 (8.00 پوائنٹس ریوارڈ)',
  '93.00 (6.50 points reward)': '93.00 (6.50 پوائنٹس ریوارڈ)',
  'Target remains the external liquidity pool': 'ہدف بیرونی لیکویڈیٹی پول ہی رہتا ہے',
  'R Multiple (Before Costs)': 'R ملٹی پل (اخراجات سے پہلے)',
  '2.00R (8 / 4)': '2.00R (8 / 4)',
  '1.18R (6.5 / 5.5)': '1.18R (6.5 / 5.5)',
  "Never copy the limit entry's 2R onto a late confirmation fill": 'لمٹ انٹری کا 2R لیبل تاخیر والی تصدیقی انٹری پر نقل نہ کریں',
  'Stop Order vs. Pattern Invalidation: Placing a protective stop strictly inside the gap (e.g., 102.5 on a 100–104 box) frequently gets wicked out during normal CE retests before price rejects. Conversely, placing the stop outside 104 (e.g., 105 or above the breach swing high) leaves room for full-gap probes while capping dollar exposure.':
    'اسٹاپ آرڈر بمقابلہ پیٹرن منسوخی: گیپ کے بالکل اندر اسٹاپ (مثلاً 100–104 باکس میں 102.5) رکھنا عام CE ری ٹیسٹ میں وِک سے ہٹ ہو جاتا ہے۔ اس کے برعکس 104 سے باہر (مثلاً 105 یا سوئنگ ہائی کے اوپر) اسٹاپ پورے گیپ ٹیسٹ کی گنجائش دیتا ہے۔',

  // Section 7
  'Failure Branches, No-Retest Cases & Fair Strategy Evaluation': 'ناکامی کی شاخیں، بغیر ری ٹیسٹ کیسز اور منصفانہ جانچ',
  'Outcome Branch': 'نتیجے کی شاخ',
  'Chart Behaviour': 'چارٹ کا رویہ',
  'How to Log It Honestly': 'دیانتداری سے ریکارڈ کیسے کریں',
  'Common Survivorship Bias Error': 'انتخابی تعصب کی عام غلطی',
  'Branch A: Clean Rejection': 'شاخ A: صاف ریجیکشن',
  'Retests 101, rejects below 100, reaches 93': '101 ری ٹیسٹ کر کے 100 سے نیچے مسترد ہوتا ہے اور 93 تک پہنچتا ہے',
  'Valid setup + recorded R outcome net of costs': 'مستند سیٹ اپ + اخراجات نکال کر ریکارڈ شدہ R نتیجہ',
  'Cherry-picking only 3R+ winners while hiding scratch trades': 'صرف 3R+ جیتیں چننا اور چھوٹے نقصان چھپانا',
  'Branch B: No Retest': 'شاخ B: کوئی ری ٹیسٹ نہیں',
  'Closes at 99 and drops straight to 93': '99 پر کلوز ہو کر سیدھا 93 پر گر جاتا ہے',
  "Logged as 'Qualifying Breach / Unfilled (No Trade)'": 'بطور "مقررہ بریک / غیر فِل شدہ (کوئی ٹریڈ نہیں)" درج کریں',
  'Pretending you would have market-sold 99 without a rule': 'بغیر اصول کے 99 پر مارکیٹ سیل کا دعویٰ کرنا',
  'Branch C: Failed Retest': 'شاخ C: ناکام ری ٹیسٹ',
  'Rallies and closes at 105 (> 104)': 'اوپر جا کر 105 (> 104) پر کلوز ہوتا ہے',
  'Logged as a full loss / invalidation even if price later drops': 'مکمل نقصان / منسوخی درج کریں خواہ قیمت بعد میں گرے',
  'Deleting the box because price eventually reversed at 106': '106 سے قیمت پلٹنے پر پرانا باکس مٹا دینا',
  'Branch D: Repeated Flipping': 'شاخ D: بار بار پلٹنا',
  'Closes < 100, then > 104, then < 100 in chop': 'الجھن میں بار بار 100 سے نیچے اور 104 سے اوپر کلوز ہونا',
  'Logged as range-bound whipsaw / expiry limit': 'رینج وِپ سا / میعاد ختم ہونے کے طور پر درج کریں',
  "Renaming the whip-saw as a 'double IFVG' after the fact": 'بعد میں اسے "ڈبل IFVG" کا نیا نام دے دینا',
  'Advanced Warning — Predatory / Reaper Inversion Traps: When an isolated FVG inverts right into a major higher-timeframe PD array or against an unmitigated draw on liquidity, that initial inversion itself can trap counter-trend breakout traders before reversing sharply back through the box (explored in the Reaper IFVG study).':
    'ایڈوانس تنبیہ — ریپر اِنورژن ٹریپ: جب کوئی FVG عین ہائر ٹائم فریم PD ارے کے اندر یا بڑے ڈرا آن لیکویڈیٹی کے خلاف اِنورٹ ہو، تو وہ ابتدائی اِنورژن خود ٹریڈرز کو پھنسانے کا جال بن سکتا ہے (مزید تفصیل Reaper IFVG سبق میں)۔',

  // Section 8
  'Connecting IFVGs to FVGs, Order Blocks & Breaker Blocks': 'IFVGs کو FVGs، آرڈر بلاکس اور بریکر بلاکس سے جوڑنا',
  'PD Array Concept': 'PD ارے تصور',
  'Exact Chart Geometry': 'چارٹ کی درست ساخت',
  'Activation Trigger': 'فعال ہونے کا محرک',
  'Relationship to Role Reversal': 'کردار تبدیلی سے تعلق',
  'Fair Value Gap (FVG)': 'فیئر ویلیو گیپ (FVG)',
  'Gap between Candle 1 and Candle 3 outer wicks': 'کینڈل 1 اور کینڈل 3 کی بیرونی وِکس کے درمیان خلا',
  '3-candle displacement completes': 'تین کینڈلز کی ڈسپلیسمنٹ مکمل ہونا',
  'Original imbalance expecting continuation in impulse direction': 'اصل عدم توازن جو لہر کی سمت میں تسلسل کی توقع رکھتا ہے',
  'Inverse FVG (IFVG)': 'انورس FVG (IFVG)',
  'Same 3-candle outer-wick coordinates': 'وہی تین کینڈلز کی بیرونی وِک حدود',
  'Completed close beyond far edge of FVG': 'FVG کی دور والی حد کے پار مکمل کلوز',
  'Failed FVG studied from the opposite side as support/resistance': 'ناکام FVG جسے مخالف سمت سے سپورٹ یا ریزسٹنس دیکھا جاتا ہے',
  'Order Block (OB)': 'آرڈر بلاک (OB)',
  'Selected opposing candle/run prior to impulse': 'تیز لہر سے پہلے منتخب مخالف کینڈل یا کینڈلز کی قطار',
  'Break of structure / displacement away': 'اسٹرکچر بریک / وہاں سے تیز حرکت',
  'Continuation reference expecting defense on pullback': 'تسلسل کا حوالہ جہاں واپسی پر دفاع کی توقع ہو',
  'Breaker Block (BB)': 'بریکر بلاک (BB)',
  'Failed OB in a sweep-and-MSS swing sequence': 'سویپ اور MSS سوئنگ ترتیب میں ناکام آرڈر بلاک',
  'Swing sweep + displacement close through OB': 'سوئنگ سویپ + آرڈر بلاک کے پار ڈسپلیسمنٹ کلوز',
  'Analogue to IFVG, anchored to a candle run & swing structure rather than 3-candle wicks': 'IFVG کا ہم پلہ، مگر تین کینڈلز کی وِکس کے بجائے کینڈل اور سوئنگ اسٹرکچر سے جڑا ہوا',
  'Avoid Double-Counting Confluence: Suppose a single sharp selloff both breaks a bullish FVG (creating a Bearish IFVG at 100–104) and breaks a bullish Order Block (creating a Bearish Breaker at 99–103). That shared 100–103 overlap refines the zone coordinates, but both labels describe the exact same bearish impulse—not two separate institutional orders.':
    'ہم آہنگی کو دو بار گننے سے بچیں: فرض کریں ایک ہی تیز مندی بُلش FVG (100–104 پر بیئرش IFVG) اور بُلش آرڈر بلاک (99–103 پر بیئرش بریکر) دونوں کو توڑ دے۔ مشترکہ 100–103 زون حدود کو بہتر بناتا ہے، مگر دونوں نام ایک ہی حرکت کو بیان کرتے ہیں—دو الگ ادارہ جاتی ثبوت نہیں۔',

  // Section 9 & FAQs
  'Pre-Trade 6-Gate IFVG Audit & Frequently Asked Questions': 'قبل از ٹریڈ 6 نکاتی IFVG آڈٹ اور اکثر پوچھے گئے سوالات',
  'Run every candidate inverse fair value gap through the 6-gate audit below before risking capital, then review the direct Q&A reference covering common beginner and advanced edge cases.':
    'سرمایہ خطرے میں ڈالنے سے پہلے ہر ممکنہ IFVG کو نیچے دیے گئے 6 نکاتی آڈٹ سے گزاریں اور پھر بنیادی و ایڈوانس سوالات کے براہِ راست جوابات دیکھیں۔',
  'What is an inverse fair value gap (IFVG) in trading?': 'ٹریڈنگ میں انورس فیئر ویلیو گیپ (IFVG) کیا ہے؟',
  'An inverse fair value gap (IFVG) is a completed three-candle Fair Value Gap (FVG) whose original support or resistance role fails under a stated breach rule—typically a completed candle close beyond its far boundary—turning the same saved price coordinates into an opposite-role reference on a later retest.':
    'انورس فیئر ویلیو گیپ (IFVG) ایک مکمل تین کینڈلز والا FVG ہے جس کا اصل سپورٹ یا ریزسٹنس کردار مقررہ بریک اصول—عموماً دور والی حد سے پار مکمل کینڈل کلوز—کے تحت ناکام ہو جاتا ہے، اور بعد کے ری ٹیسٹ پر انہی محفوظ حدود کو مخالف کردار کے لیے دیکھا جاتا ہے۔',
  'What is the difference between a bullish IFVG and a bearish IFVG?': 'بُلش IFVG اور بیئرش IFVG میں کیا فرق ہے؟',
  'A bullish IFVG starts as a bearish FVG that is breached upward by a close above its upper edge and is then studied as potential support from above. A bearish IFVG starts as a bullish FVG that is breached downward by a close below its lower edge and is then studied as potential resistance from below.':
    'بُلش IFVG ایک بیئرش FVG سے شروع ہوتا ہے جو اوپری حد سے اوپر کلوز ہو کر ٹوٹے اور پھر اوپر سے سپورٹ کے طور پر دیکھا جائے۔ بیئرش IFVG ایک بُلش FVG سے شروع ہوتا ہے جو نچلی حد سے نیچے کلوز ہو کر ٹوٹے اور نیچے سے ریزسٹنس کے طور پر دیکھا جائے۔',
  'Does a wick through an FVG confirm an inverse fair value gap?': 'کیا FVG کے پار صرف وِک نکلنے سے IFVG کی تصدیق ہو جاتی ہے؟',
  'Not under the close-through convention taught in this chapter. A candle that wicks beyond the gap edge but closes back inside or on the original side (e.g., low 99, close 102 on a 100–104 bullish FVG) is only a probe. Specify separately whether your model uses wick, close-through, or full-body-outside rules.':
    'اس باب کے کلوز تھرو اصول کے تحت نہیں۔ جو کینڈل حد سے باہر وِک بنائے مگر اندر یا اصل جانب کلوز ہو (مثلاً 100–104 بُلش FVG میں لو 99 اور کلوز 102) وہ صرف ایک جانچ ہے۔ الگ واضح کریں کہ آپ کا ماڈل وِک، کلوز تھرو یا مکمل باڈی اصول استعمال کرتا ہے۔',
  'What is the difference between a close-through and a full-body-outside IFVG?': 'کلوز تھرو اور مکمل باڈی باہر IFVG میں کیا فرق ہے؟',
  'A close-through requires only the closing price to finish beyond the far boundary (e.g., opening at 102 inside a 100–104 gap and closing at 99). A full-body-outside bar is stricter, requiring both the open and the close to sit beyond the boundary (e.g., opening at 99.5 and closing at 98).':
    'کلوز تھرو میں صرف کلوز قیمت کا دور والی حد سے پار بند ہونا کافی ہے (مثلاً 102 پر اوپن اور 99 پر کلوز)۔ مکمل باڈی باہر زیادہ سخت شرط ہے جس میں اوپن اور کلوز دونوں حد سے باہر ہونے چاہئیں (مثلاً 99.5 اوپن اور 98 کلوز)۔',
  'Where should I enter an IFVG trade: near edge, CE midpoint, or rejection close?': 'IFVG ٹریڈ میں انٹری کہاں لیں: قریبی حد، CE وسط یا ریجیکشن کلوز؟',
  'Each entry method carries a distinct tradeoff. A blind limit at the near edge or 50% Consequent Encroachment (CE) improves reward-to-risk and catches fast tags, while waiting for a lower-timeframe or same-timeframe rejection close confirms reaction at the cost of a slightly worse fill price and occasional missed entries.':
    'ہر طریقے کا الگ توازن ہے۔ قریبی حد یا 50% CE پر لمٹ آرڈر بہتر رسک ریوارڈ اور تیز فِل دیتا ہے، جبکہ ریجیکشن کلوز کا انتظار تصدیق بڑھاتا ہے مگر انٹری قیمت ذرا خراب ہو سکتی ہے اور بعض تیز مووز چھوٹ سکتی ہیں۔',
  'Where do you place a stop loss on an IFVG setup, and how does it differ from invalidation?': 'IFVG سیٹ اپ پر اسٹاپ لاس کہاں رکھیں، اور یہ پیٹرن منسوخی سے کیسے مختلف ہے؟',
  'A protective stop is an intrabar execution order placed beyond the far edge of the IFVG or beyond the swing that created the breach (e.g., 105 on a 100–104 bearish IFVG). Pattern invalidation under a closing-rule model occurs on a completed close back across the far edge (above 104). A wick to 105 can stop you out even if the candle closes at 103.':
    'حفاظتی اسٹاپ دورانِ کینڈل عملدرآمد کا آرڈر ہے جو دور والی حد یا بریک سوئنگ سے باہر رکھا جاتا ہے (مثلاً 100–104 بیئرش IFVG پر 105)۔ کلوز اصول کے تحت پیٹرن منسوخی 104 سے اوپر مکمل کلوز پر ہوتی ہے۔ 105 کی وِک اسٹاپ ہٹ کر سکتی ہے خواہ کینڈل 103 پر بند ہو۔',
  'Why do random IFVGs in sideways consolidation fail so often?': 'سائیڈ ویز کنسولیڈیشن میں بے ترتیب IFVGs اتنی جلدی ناکام کیوں ہوتے ہیں؟',
  'During narrow consolidation, candles repeatedly cross small three-candle gaps in both directions without a higher-timeframe draw on liquidity or meaningful directional displacement. High-context IFVGs occur after a clear liquidity sweep (BSL or SSL run) and directional shift during active session windows.':
    'تنگ کنسولیڈیشن میں کینڈلز بغیر کسی بڑے لیکویڈیٹی ہدف یا واضح ڈسپلیسمنٹ کے بار بار چھوٹے گیپس کے آر پار ہوتی رہتی ہیں۔ اعلیٰ تناظر والے IFVGs واضح لیکویڈیٹی سویپ اور فعال سیشن میں سمتی تبدیلی کے بعد بنتے ہیں۔',
  'Should you trade an IFVG if price never comes back to retest the zone?': 'اگر قیمت زون کو ری ٹیسٹ کرنے واپس ہی نہ آئے تو کیا IFVG ٹریڈ کرنا چاہیے؟',
  'If your trading plan defines the IFVG as a retest setup, a straight continuation move without revisiting the saved interval is strictly a no-trade case. Never retroactively invent a breakout fill at the breach close to turn a missed move into a logged winner.':
    'اگر آپ کا منصوبہ IFVG کو ری ٹیسٹ سیٹ اپ مانتا ہے تو واپسی کے بغیر سیدھی حرکت پر کوئی ٹریڈ نہیں بنتی۔ چھوٹی ہوئی حرکت کو جیت بنانے کے لیے بریک کلوز پر فرضی بریک آؤٹ انٹری ہرگز شامل نہ کریں۔',
  'How is an IFVG different from a Breaker Block or Order Block?': 'IFVG بریکر بلاک یا آرڈر بلاک سے کیسے مختلف ہے؟',
  'An FVG and IFVG are measured strictly from the outer wicks of a three-candle imbalance, whereas an Order Block and Breaker Block are anchored to a selected opposing candle or run of candles within a swing-and-break structure. They can overlap, but overlapping labels derived from the same price impulse do not count as two independent confirmations.':
    'FVG اور IFVG صرف تین کینڈلز کی بیرونی وِکس سے ماپے جاتے ہیں، جبکہ آرڈر بلاک اور بریکر بلاک سوئنگ بریک اسٹرکچر میں منتخب مخالف کینڈل یا کینڈلز کی قطار سے بنتے ہیں۔ یہ اوورلیپ کر سکتے ہیں، مگر ایک ہی حرکت سے بننے والے دو نام دو الگ تصدیقیں نہیں ہوتے۔',
  'Can an IFVG be combined with liquidity sweeps, MSS, and Killzones?': 'کیا IFVG کو لیکویڈیٹی سویپس، MSS اور کِل زونز کے ساتھ ملایا جا سکتا ہے؟',
  'Yes. Many practitioners require a prior liquidity sweep (such as taking out equal highs/lows), a local Market Structure Shift (MSS), alignment with higher-timeframe bias, and timing inside London or New York Killzones to filter out noisy mid-range inversions—while recognizing these filters narrow selection rather than guaranteeing outcomes.':
    'جی ہاں۔ بہت سے ٹریڈرز درمیانی شور کو چھانٹنے کے لیے پہلے لیکویڈیٹی سویپ، مقامی MSS، ہائر ٹائم فریم رجحان اور لندن یا نیویارک کِل زون اوقات کو بطور فلٹر جوڑتے ہیں—اس سمجھ کے ساتھ کہ یہ انتخاب بہتر بناتے ہیں، نتائج کی ضمانت نہیں دیتے۔',

  // Visuals & UI controls
  'Role Reversal Geometry: Fixed 100–104 Box Before & After Breach': 'کردار تبدیلی کی ساخت: بریک سے پہلے اور بعد 100–104 کا مقررہ باکس',
  'Synthetic Example': 'فرضی مثالی چارٹ',
  'Bullish FVG 100 to 104 breached at 99 and retested from below at 101': 'بُلش FVG 100 سے 104 جو 99 پر ٹوٹا اور 101 پر نیچے سے ری ٹیسٹ ہوا',
  '1. Bullish FVG (100–104)': '1. بُلش FVG (100–104)',
  '2. Close-Through (99)': '2. کلوز تھرو (99)',
  '3. Bearish IFVG Retest (101)': '3. بیئرش IFVG ری ٹیسٹ (101)',
  'Upper': 'بالائی حد',
  'Lower': 'نچلی حد',
  'Close 99': 'کلوز 99',
  'Retest 101': 'ری ٹیسٹ 101',
  'The saved 100–104 coordinates never shift. After a completed candle closes at 99 (below 100), a subsequent rally to 101 tests the same box from underneath as potential resistance.':
    'محفوظ 100–104 حدود کبھی نہیں بدلتیں۔ 100 سے نیچے 99 پر مکمل کلوز کے بعد، 101 تک واپسی اسی باکس کو نیچے سے ممکنہ ریزسٹنس کے طور پر جانچتی ہے۔',
  'Mirror Symmetry: Bearish IFVG vs. Bullish IFVG': 'آئینہ دار مماثلت: بیئرش IFVG بمقابلہ بُلش IFVG',
  'Side by Side': 'شانہ بشانہ',
  'Bearish IFVG': 'بیئرش IFVG',
  'Bullish IFVG': 'بُلش IFVG',
  'Side by side comparison of Bearish IFVG and Bullish IFVG': 'بیئرش اور بُلش IFVG کا تقابلی خاکہ',
  'Bearish Inversion (100–104)': 'بیئرش اِنورژن (100–104)',
  'Origin: Bullish FVG → Close 99 → Retest 101': 'آغاز: بُلش FVG ← کلوز 99 ← ری ٹیسٹ 101',
  'Bullish Inversion (106–110)': 'بُلش اِنورژن (106–110)',
  'Origin: Bearish FVG → Close 111 → Retest 108': 'آغاز: بیئرش FVG ← کلوز 111 ← ری ٹیسٹ 108',
  'Close 111': 'کلوز 111',
  'Retest 108': 'ری ٹیسٹ 108',
  'The directional label always tracks the new proposed side: a breached bullish gap creates a Bearish IFVG (left), while a breached bearish gap creates a Bullish IFVG (right).':
    'سمتی نام ہمیشہ نئی مجوزہ سمت کے مطابق ہوتا ہے: ٹوٹا ہوا بُلش گیپ بیئرش IFVG (بائیں) اور ٹوٹا ہوا بیئرش گیپ بُلش IFVG (دائیں) بناتا ہے۔',
  'Breach Confirmation Rules on a 100–104 Bullish FVG': '100–104 بُلش FVG پر بریک تصدیق کے اصول',
  'Wick probe vs close-through vs full-body-outside candle comparison': 'وِک پروب بمقابلہ کلوز تھرو بمقابلہ مکمل باڈی باہر کینڈل موازنہ',
  '1. Wick-Only Probe': '1. صرف وِک پروب',
  'Low 99 / Close 102': 'لو 99 / کلوز 102',
  'Not Confirmed (Close Inside)': 'غیر مصدقہ (کلوز اندر)',
  '2. Close-Through (Standard)': '2. کلوز تھرو (معیاری)',
  'Open 102 / Close 99': 'اوپن 102 / کلوز 99',
  'Confirmed (Close < 100)': 'مصدقہ (کلوز < 100)',
  '3. Full-Body-Outside': '3. مکمل باڈی باہر',
  'Open 99.5 / Close 98': 'اوپن 99.5 / کلوز 98',
  'Strict Filter Confirmed': 'سخت فلٹر مصدقہ',
  'Distinguish a wick probe (Close 102 inside the gap) from a close-through bar (Open 102, Close 99) and a stricter full-body-outside bar (Open 99.5, Close 98).':
    'وِک پروب (گیپ کے اندر کلوز 102) کو کلوز تھرو کینڈل (اوپن 102، کلوز 99) اور سخت مکمل باڈی باہر کینڈل (اوپن 99.5، کلوز 98) سے الگ پہچانیں۔',
  '4-Stage IFVG Lifecycle Simulator (Progressive Reveal)': '4 مرحلہ IFVG لائف سائیکل سمیولیٹر (تدریجی ظہور)',
  'Stage 1': 'مرحلہ 1',
  'Stage 2': 'مرحلہ 2',
  'Stage 3': 'مرحلہ 3',
  'Stage 4': 'مرحلہ 4',
  'Four-stage IFVG progressive lifecycle chart': 'چار مرحلہ IFVG تدریجی چارٹ',
  'Breach Close 99': 'بریک کلوز 99',
  'Rejection Confirmed': 'ریجیکشن مصدقہ',
  'Future candles hidden until Stage 2–4': 'آنے والی کینڈلز مرحلہ 2–4 تک پوشیدہ ہیں',
  'Rule & Journaling Discipline': 'اصول اور جرنلنگ کا نظم',
  '1. Save Completed Bullish FVG (100–104)': '1. مکمل بُلش FVG محفوظ کریں (100–104)',
  'Three-candle gap coordinates (100–104, CE 102) are fixed. Future bars remain hidden.':
    'تین کینڈلز کے گیپ کی حدود (100–104، CE 102) مقرر ہیں۔ بعد کی کینڈلز ابھی پوشیدہ ہیں۔',
  'No inversion exists yet; monitor price from above as a standard bullish FVG.':
    'ابھی کوئی اِنورژن نہیں؛ قیمت کو اوپر سے عام بُلش FVG کے طور پر دیکھیں۔',
  '2. First Qualifying Close Below Far Edge (99)': '2. دور والی حد سے نیچے پہلا مقررہ کلوز (99)',
  'A completed bar closes at 99 (< 100), breaking the bullish premise and activating a Bearish IFVG reference.':
    'مکمل کینڈل 99 (< 100) پر بند ہوتی ہے، جس سے بُلش مفروضہ ٹوٹ کر بیئرش IFVG حوالہ فعال ہو جاتا ہے۔',
  'Wait for a return into 100–104 if your plan uses a retest rule; do not invent an entry if price drops straight away.':
    'اگر آپ کا منصوبہ ری ٹیسٹ پر مبنی ہے تو 100–104 میں واپسی کا انتظار کریں؛ سیدھی گراوٹ پر فرضی انٹری نہ بنائیں۔',
  '3. Opposite-Side Approach Back Into 101': '3. مخالف سمت سے 101 میں واپسی',
  'Price climbs from underneath into 101 (between 100 near edge and 102 CE).':
    'قیمت نیچے سے اوپر آ کر 101 (قریبی حد 100 اور وسط 102 کے درمیان) میں داخل ہوتی ہے۔',
  'Distinguish a blind limit fill at 100–101 from waiting for a confirmed rejection close below 100.':
    '100–101 پر بلائنڈ لمٹ فِل اور 100 سے نیچے مصدقہ ریجیکشن کلوز کے انتظار میں فرق برقرار رکھیں۔',
  '4. Rejection Close (< 100) vs. Failure (> 104)': '4. ریجیکشن کلوز (< 100) بمقابلہ ناکامی (> 104)',
  'A rejection close back below 100 triggers confirmation; a close above 104 invalidates the bearish IFVG study.':
    '100 سے نیچے واپسی کا کلوز تصدیق دیتا ہے؛ 104 سے اوپر کلوز بیئرش IFVG مطالعے کو منسوخ کر دیتا ہے۔',
  'Log exact entry, stop (105), target (93), or pattern invalidation without moving the original 100–104 box.':
    'اصل 100–104 باکس کو ہلائے بغیر درست انٹری، اسٹاپ (105)، ہدف (93) یا منسوخی ریکارڈ کریں۔',
  '3D Motion Study: IFVG Breach, Retest & Invalidation': '3D موشن اسٹڈی: IFVG بریک، ری ٹیسٹ اور منسوخی',
  'Failed Retest': 'ناکام ری ٹیسٹ',
  'Pause': 'روکیں',
  'Play': 'چلائیں',
  'Reset': 'ری سیٹ',
  '3D IFVG role reversal candlestick model': '3D IFVG کردار تبدیلی کینڈل اسٹک ماڈل',
  'Breach 99': 'بریک 99',
  'Retest & Response': 'ری ٹیسٹ اور ردعمل',
  'Translucent slab: fixed 3-candle FVG coordinates with 50% CE midpoint line. Switch modes to compare a Bearish IFVG rejection, Bullish IFVG bounce, and a Failed Retest closing back across the far boundary.':
    'نیم شفاف سلیب: 50% CE لکیر کے ساتھ مقررہ تین کینڈلز FVG حدود۔ بیئرش IFVG ریجیکشن، بُلش IFVG باؤنس اور ناکام ری ٹیسٹ کا موازنہ کرنے کے لیے موڈ تبدیل کریں۔',
  'Context Filter: High-Confluence Sweep vs. Consolidation Chop': 'تناظر فلٹر: اعلیٰ ہم آہنگی سویپ بمقابلہ کنسولیڈیشن الجھن',
  'High context liquidity sweep plus MSS IFVG vs low context chop': 'لیکویڈیٹی سویپ + MSS بمقابلہ درمیانی رینج کی الجھن',
  'High-Context IFVG Sequence': 'اعلیٰ تناظر IFVG ترتیب',
  'Prior BSL High': 'پچھلا BSL ہائی',
  '1. BSL Sweep → 2. MSS + Breach → 3. Killzone Retest': '1. BSL سویپ ← 2. MSS + بریک ← 3. کِل زون ری ٹیسٹ',
  'Low-Context Range Whipsaw': 'کم تناظر رینج وِپ سا',
  'Repeated crossings inside tight chop — skip or log expiry': 'تنگ رینج میں بار بار کراسنگ — نظرانداز یا میعاد ختم درج کریں',
  'Always separate the base IFVG breach definition from extra model filters such as MSS, SMT, or Killzone timing.':
    'ہمیشہ بنیادی IFVG بریک تعریف کو اضافی ماڈل فلٹرز جیسے MSS، SMT یا کِل زون اوقات سے الگ رکھیں۔',
  'Interactive IFVG Risk, R-Multiple & Invalidation Calculator': 'انٹرایکٹو IFVG رسک، R ملٹی پل اور منسوخی کیلکولیٹر',
  'Bearish Preset (100–104)': 'بیئرش پری سیٹ (100–104)',
  'Bullish Preset (106–110)': 'بُلش پری سیٹ (106–110)',
  'Saved Gap Low': 'محفوظ گیپ لو',
  'Saved Gap High': 'محفوظ گیپ ہائی',
  'Breach Bar Open': 'بریک کینڈل اوپن',
  'Breach Bar Close': 'بریک کینڈل کلوز',
  'Entry Assumption': 'مفروضہ انٹری طریقہ',
  'Near Edge': 'قریبی حد',
  'CE 50% Midpoint': 'CE 50% وسط',
  'Custom / Close Entry': 'کسٹم / کلوز انٹری',
  'Custom Entry Price': 'کسٹم انٹری قیمت',
  'Protective Stop Price': 'حفاظتی اسٹاپ قیمت',
  'Target Price': 'ہدف قیمت',
  'Fixed Box / CE (50%)': 'مقررہ باکس / CE (50%)',
  'Breach Qualification': 'بریک کی اہلیت',
  'Entry / Risk / Reward': 'انٹری / رسک / ریوارڈ',
  'Planned R (Before Costs)': 'منصوبہ بند R (اخراجات سے پہلے)',
  'Invalid': 'غلط',
  'Pattern Invalidation Close': 'پیٹرن منسوخی کلوز',
  'Full-Body-Outside (Confirmed)': 'مکمل باڈی باہر (مصدقہ)',
  'Close-Through (Confirmed)': 'کلوز تھرو (مصدقہ)',
  'Wick-Only / Unconfirmed': 'صرف وِک / غیر مصدقہ',
  'Stop outside box': 'اسٹاپ باکس سے باہر',
  'Stop inside box': 'اسٹاپ باکس کے اندر',
  'Hypothetical paper math only. Changing from a limit entry inside the box to a post-rejection close entry changes initial risk distance and requires recalculating R.':
    'یہ صرف فرضی کاغذی حساب ہے۔ باکس کے اندر لمٹ انٹری سے ریجیکشن کلوز انٹری پر جانے سے ابتدائی رسک فاصلہ بدل جاتا ہے اور R دوبارہ نکالنا ضروری ہے۔',
  '3 Failure Branches & 6-Gate IFVG Audit Checklist': 'ناکامی کی 3 شاخیں اور 6 نکاتی IFVG آڈٹ چیک لسٹ',
  '1. No Retest (Straight Run)': '1. کوئی ری ٹیسٹ نہیں (سیدھی حرکت)',
  'Price closes at 99 and drops directly to 93. Under a retest rule this is strictly no trade—never invent a 99 entry afterward.':
    'قیمت 99 پر کلوز ہو کر سیدھی 93 تک گر جاتی ہے۔ ری ٹیسٹ اصول کے تحت یہ کوئی ٹریڈ نہیں—بعد میں 99 کی فرضی انٹری نہ بنائیں۔',
  '2. Intrabar Stop vs. Close Rule': '2. دورانِ کینڈل اسٹاپ بمقابلہ کلوز اصول',
  'A rally tags a 105 stop intrabar before closing at 103. Your trade lost even though the 104 closing-rule thesis stayed intact.':
    'قیمت دورانِ کینڈل 105 کا اسٹاپ ہٹ کر کے 103 پر بند ہوتی ہے۔ کلوز اصول برقرار رہنے کے باوجود ٹریڈ نقصان میں بند ہوئی۔',
  '3. Repeated Flip Whipsaw': '3. بار بار پلٹنے والا وِپ سا',
  'Multiple closes above 104 and below 100 inside tight chop signal noise—expire the zone instead of inventing new labels.':
    'تنگ رینج میں بار بار 104 سے اوپر اور 100 سے نیچے کلوز شور کی علامت ہیں—نئے نام گھڑنے کے بجائے زون کی میعاد ختم کریں۔',
  'Pre-Trade 6-Gate Verification': 'قبل از ٹریڈ 6 نکاتی تصدیق',
  'Verify the original 3-candle FVG outer-wick boundaries without shifting them.':
    'اصل تین کینڈلز FVG کی بیرونی وِک حدود کو ہلائے بغیر تصدیق کریں۔',
  'Confirm a completed candle close beyond the far edge on your chosen timeframe.':
    'اپنے منتخب ٹائم فریم پر دور والی حد کے پار مکمل کینڈل کلوز کی تصدیق کریں۔',
  'Check higher-timeframe bias and whether a liquidity sweep preceded the breach.':
    'ہائر ٹائم فریم رجحان اور بریک سے پہلے لیکویڈیٹی سویپ کا جائزہ لیں۔',
  'Declare entry type upfront (near edge, CE 50%, or post-rejection close).':
    'انٹری کی قسم پہلے سے طے کریں (قریبی حد، CE 50% یا ریجیکشن کلوز)۔',
  'Place the protective stop with room for probes and separate it from closing invalidation.':
    'پروب کی گنجائش رکھتے ہوئے حفاظتی اسٹاپ لگائیں اور اسے کلوز منسوخی سے الگ رکھیں۔',
  'Log no-retest runs, stop-outs, and repeated whipsaws honestly in your sample.':
    'بغیر ری ٹیسٹ حرکتیں، اسٹاپ آؤٹ اور بار بار وِپ سا دیانتداری سے اپنے سیمپل میں درج کریں۔',

  // Related Links
  'Continue Studying Inverse Fair Value Gaps': 'انورس فیئر ویلیو گیپس کا مطالعہ جاری رکھیں',
  'Previous: Fair Value Gaps (FVG) & Consequent Encroachment': 'پچھلا سبق: فیئر ویلیو گیپس (FVG) اور کونسیکوینٹ انکروچمنٹ',
  'Study: Imbalance and Rebalancing in Price Delivery': 'مطالعہ: پرائس ڈیلیوری میں عدم توازن اور ری بیلنسنگ',
  'Next: Order Blocks (OB) & Mitigation': 'اگلا سبق: آرڈر بلاکس (OB) اور مٹیگیشن',
  'Compare: Breaker Blocks (Failed Order Blocks)': 'موازنہ: بریکر بلاکس (ناکام آرڈر بلاکس)',
  'Reference: PD Arrays Compared Side by Side': 'حوالہ: تمام PD اریز کا تقابلی جائزہ',
  'Structure: Market Structure Shift (MSS)': 'اسٹرکچر: مارکیٹ اسٹرکچر شفٹ (MSS)',
  'Practice: Interactive Chart Replay Simulator': 'مشق: انٹرایکٹو چارٹ ری پلے سمیولیٹر',

  // Sources
  'LearnSMC Curriculum Baseline — Chapter 14: Inverse Fair Value Gaps (IFVG)':
    'LearnSMC نصابی بنیاد — باب 14: انورس فیئر ویلیو گیپس (IFVG)',
  'Core three-candle boundary preservation, close-through confirmation, four-stage lifecycle, and stop-vs-invalidation separation.':
    'بنیادی تین کینڈلز کی حدود کا تحفظ، کلوز تھرو تصدیق، چار مرحلہ جاتی لائف سائیکل اور اسٹاپ بمقابلہ منسوخی کی علیحدگی۔',
  'LearnSMC Chapter 28 Google & YouTube Research Synthesis (2026-11-29)':
    'LearnSMC باب 28 گوگل اور یوٹیوب تحقیقی خلاصہ (2026-11-29)',
  'Benchmarking beginner-to-advanced IFVG mechanics, bullish/bearish role reversal, liquidity sweep + MSS + Killzone confluence, and PD array comparison.':
    'ابتدائی تا ایڈوانسڈ IFVG میکینکس، بُلش/بیئرش کردار تبدیلی، لیکویڈیٹی سویپ + MSS + کِل زون ہم آہنگی اور PD اریز موازنے کا معیار۔',

  // 2D Role-Reversal Motion Study (Scene replacement)
  'Role-Reversal Motion Study: IFVG Breach, Retest & Invalidation':
    'کردار تبدیلی موشن اسٹڈی: IFVG بریک، ری ٹیسٹ اور منسوخی',
  'Interactive IFVG role reversal candlestick model':
    'انٹرایکٹو IFVG کردار تبدیلی کینڈل اسٹک ماڈل',
  'Fixed 3-candle FVG coordinates with 50% CE midpoint line. Switch modes to compare a Bearish IFVG rejection, Bullish IFVG bounce, and a Failed Retest closing back across the far boundary.':
    '50% CE وسطی لکیر کے ساتھ مقررہ تین کینڈلز FVG حدود۔ بیئرش IFVG ریجیکشن، بُلش IFVG باؤنس اور ناکام ری ٹیسٹ کا موازنہ کرنے کے لیے موڈ تبدیل کریں۔',
  '100–104 Flip': '100–104 فلپ',
  '106–110 Flip': '106–110 فلپ',
  'Invalidated > 104': 'منسوخ > 104',
  'Reject': 'ردعمل',
  'Rally': 'اچھال',
  'Deep Test': 'گہرا ٹیسٹ',
  'Invalidated': 'منسوخ',
  '1 / 4 · Original Bullish FVG (100–104)': '1 / 4 · اصل بُلش FVG (100–104)',
  'Three bullish candles establish a fixed 100–104 Fair Value Gap with 50% CE at 102.':
    'تین بُلش کینڈلز 102 پر 50% CE کے ساتھ 100–104 کا مقررہ فیئر ویلیو گیپ بناتی ہیں۔',
  '2 / 4 · Close-Through Breach (99)': '2 / 4 · کلوز تھرو بریک (99)',
  'A completed bearish bar closes at 99 (< 100), breaking the bullish FVG and flipping it to a Bearish IFVG.':
    'مکمل بیئرش کینڈل 99 (< 100) پر بند ہو کر بُلش FVG کو توڑتی اور بیئرش IFVG میں بدل دیتی ہے۔',
  '3 / 4 · Underside Retest (101)': '3 / 4 · نچلی سمت سے ری ٹیسٹ (101)',
  'Price rallies back from below into 101, testing the fixed 100–104 zone as new resistance.':
    'قیمت نیچے سے واپس 101 تک آ کر مقررہ 100–104 زون کو نئی مزاحمت کے طور پر ٹیسٹ کرتی ہے۔',
  '4 / 4 · Bearish Rejection & Continuation': '4 / 4 · بیئرش ردعمل اور تسلسل',
  'Sellers reject the underside of the Bearish IFVG and expand lower toward target liquidity.':
    'فروخت کنندگان بیئرش IFVG کے نیچے سے ردعمل دے کر قیمت کو ہدف لیکویڈیٹی کی طرف نیچے لے جاتے ہیں۔',
  '1 / 4 · Original Bearish FVG (106–110)': '1 / 4 · اصل بیئرش FVG (106–110)',
  'Three bearish candles leave a fixed 106–110 bearish FVG with 50% CE at 108.':
    'تین بیئرش کینڈلز 108 پر 50% CE کے ساتھ 106–110 کا مقررہ بیئرش FVG چھوڑتی ہیں۔',
  '2 / 4 · Upside Breach Close (111)': '2 / 4 · اوپری بریک کلوز (111)',
  'A completed bullish candle closes at 111 (> 110), inverting the gap into a Bullish IFVG.':
    'مکمل بُلش کینڈل 111 (> 110) پر بند ہو کر گیپ کو بُلش IFVG میں بدل دیتی ہے۔',
  '3 / 4 · Topside Retest (108 CE)': '3 / 4 · اوپری سمت سے ری ٹیسٹ (108 CE)',
  'Price pulls back from above to 108 CE inside the inverted zone.':
    'قیمت اوپر سے واپس 108 CE پر اِنورٹڈ زون کے اندر آتی ہے۔',
  '4 / 4 · Support Hold & Expansion': '4 / 4 · سپورٹ برقرار اور توسیع',
  'Buyers defend the Bullish IFVG and expand higher above 111.':
    'خریدار بُلش IFVG کا دفاع کرتے ہیں اور قیمت 111 سے اوپر پھیل جاتی ہے۔',
  'Fixed 100–104 FVG forms on three bullish candles.':
    'تین بُلش کینڈلز پر مقررہ 100–104 FVG بنتا ہے۔',
  '2 / 4 · Initial Breach Close (99)': '2 / 4 · ابتدائی بریک کلوز (99)',
  'Candle closes at 99 (< 100), activating the Bearish IFVG watch.':
    'کینڈل 99 (< 100) پر کلوز ہوتی ہے اور بیئرش IFVG نگرانی فعال ہو جاتی ہے۔',
  '3 / 4 · Retest Pushes Deep Into Box': '3 / 4 · ری ٹیسٹ باکس میں گہرا داخل',
  'Price rallies into the upper half of 100–104 without showing bearish rejection.':
    'قیمت بیئرش ردعمل دکھائے بغیر 100–104 کے اوپری نصف میں چلی جاتی ہے۔',
  '4 / 4 · Close Back Above 104 (Invalidated)': '4 / 4 · 104 سے اوپر کلوز (منسوخ)',
  'A completed candle closes above 104, invalidating the Bearish IFVG thesis completely.':
    'مکمل کینڈل 104 سے اوپر کلوز ہو کر بیئرش IFVG مفروضے کو مکمل منسوخ کر دیتی ہے۔',
  'Step': 'مرحلہ',
};
