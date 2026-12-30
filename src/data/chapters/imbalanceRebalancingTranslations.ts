export const imbalanceRebalancingTranslations: Record<string, string> = {
  // Document metadata & summary
  'Imbalance and Rebalancing: Why Price Revisits': 'امبیلنس اور ری بیلنسنگ: قیمت کی واپسی کی وجوہات',
  'Imbalance and Rebalancing: Why Price Revisits Price Gaps': 'امبیلنس اور ری بیلنسنگ: قیمت گیپس پر دوبارہ کیوں آتی ہے',
  'Understand price imbalance, BISI vs. SIBI, Consequent Encroachment (50% CE), Balanced Price Range (BPR), breakaway bypasses, and why markets often—but never always—rebalance gaps.':
    'پرائس امبیلنس، BISI بمقابلہ SIBI، کونسیکوئنٹ انکروچمنٹ (50% CE)، بیلنسڈ پرائس رینج (BPR)، بریک اوے بائی پاس، اور مارکیٹ کے ری بیلنس ہونے یا نہ ہونے کے اسباب سمجھیں۔',
  'A price imbalance appears when rapid one-sided order flow moves price so quickly that consecutive candles fail to overlap on that timeframe, leaving a BISI (bullish) or SIBI (bearish) gap. Rebalancing occurs when price later revisits that zone to test resting liquidity—either via a shallow proximal touch, a 50% Consequent Encroachment (CE) reaction, or a full fill—though strong trends frequently bypass or invalidate imbalances altogether.':
    'پرائس امبیلنس اس وقت بنتا ہے جب تیز یکطرفہ آرڈر فلو قیمت کو اتنی تیزی سے حرکت دیتا ہے کہ اس ٹائم فریم پر متصل کینڈلز آپس میں اوورلیپ نہیں کرتیں اور BISI (بُلش) یا SIBI (بیئرش) گیپ رہ جاتا ہے۔ ری بیلنسنگ تب ہوتی ہے جب قیمت بعد میں ریسٹنگ لیکویڈیٹی ٹیسٹ کرنے اس زون میں واپس آئے—چاہے سطحی ٹچ، 50% کونسیکوئنٹ انکروچمنٹ (CE) ردعمل، یا مکمل فِل کے ذریعے—تاہم مضبوط رجحانات اکثر ان گیپس کو نظرانداز (بائی پاس) یا باطل بھی کر دیتے ہیں۔',
  'In auction market terms, balanced markets rotate two-sidedly around fair value, while a price imbalance reflects rapid one-sided discovery (displacement) that leaves thin participation.':
    'آکشن مارکیٹ کے اصولوں میں متوازن مارکیٹس فیئر ویلیو کے گرد دو طرفہ گھومتی ہیں، جبکہ پرائس امبیلنس تیز یکطرفہ دریافت (ڈسپلیسمنٹ) کو ظاہر کرتا ہے جہاں مقابل شرکت کم رہتی ہے۔',
  'A BISI (Buy-Side Imbalance, Sell-Side Inefficiency) is measured from Candle 1 High to Candle 3 Low; a SIBI (Sell-Side Imbalance, Buy-Side Inefficiency) is measured from Candle 3 High to Candle 1 Low.':
    'BISI (بائے سائیڈ امبیلنس، سیل سائیڈ ان ایفی شینسی) کو کینڈل 1 کے ہائی سے کینڈل 3 کے لو تک ماپا جاتا ہے؛ SIBI (سیل سائیڈ امبیلنس، بائے سائیڈ ان ایفی شینسی) کو کینڈل 3 کے ہائی سے کینڈل 1 کے لو تک ماپا جاتا ہے۔',
  'Rebalancing is a probabilistic tendency, not a law: markets can react at the proximal edge, at 50% Consequent Encroachment (CE), at 100% fill, or bypass the gap completely as a breakaway gap.':
    'ری بیلنسنگ ایک امکانی رجحان ہے، کوئی حتمی قانون نہیں: قیمت قریبی کنارے، 50% کونسیکوئنٹ انکروچمنٹ (CE)، 100% فِل پر ردعمل دے سکتی ہے یا بریک اوے گیپ بن کر اسے مکمل بائی پاس کر سکتی ہے۔',
  'A Balanced Price Range (BPR) isolates the exact overlap where a bullish BISI and an opposing bearish SIBI intersect, and a clean candle close beyond an imbalance invalidates it into an Inverse FVG (IFVG).':
    'بیلنسڈ پرائس رینج (BPR) اس عین اوورلیپ حصے کو الگ کرتی ہے جہاں ایک بُلش BISI اور مخالف بیئرش SIBI آپس میں ملتے ہیں، اور امبیلنس کے پار کینڈل کا واضح کلوز اسے انورس FVG (IFVG) میں تبدیل کر دیتا ہے۔',
  'Chapter 25 Contents — 9 Sections': 'باب 25 کے مندرجات — 9 حصے',
  '29 November 2026': '29 نومبر 2026',

  // Section 1
  'Two-Sided Auction vs. One-Sided Displacement Intuition': 'دو طرفہ نیلامی بمقابلہ یکطرفہ ڈسپلیسمنٹ کا بنیادی تصور',
  'Imagine a busy fruit market where buyers and sellers agree on roughly $2.00 per kilogram. Bids and offers meet smoothly, prices wiggle up and down a few cents, and almost every price level sees active two-way trading. On a candlestick chart, that calm negotiation looks like overlapping candles with moderate bodies and shared wicks—a balanced, two-sided auction.':
    'ایک مصروف پھل منڈی کا تصور کریں جہاں خریدار اور فروخت کنندہ تقریباً $2.00 فی کلو پر متفق ہیں۔ بولیاں اور آفرز آسانی سے ملتی ہیں، قیمت چند سینٹ اوپر نیچے ہوتی ہے اور ہر سطح پر دو طرفہ سودے ہوتے ہیں۔ کینڈل چارٹ پر یہ پرسکون لین دین اوورلیپ ہوتی کینڈلز اور متوازن وِکس کی صورت میں نظر آتا ہے—یعنی ایک متوازن دو طرفہ نیلامی۔',
  'Now imagine sudden news creates a rush of urgent buyers while few sellers are willing to step in at $2.00. Market orders sweep the order book across $2.05, $2.15, and $2.30 in seconds. That rapid, one-sided repricing creates a price imbalance: price traveled so quickly through an interval that passive resting liquidity could not fully absorb the move on that timeframe.':
    'اب فرض کریں کہ اچانک کسی خبر سے فوری خریداروں کا ہجوم آ جائے جبکہ $2.00 پر بہت کم فروخت کنندگان موجود ہوں۔ مارکیٹ آرڈرز سیکنڈوں میں $2.05، $2.15 اور $2.30 کی سطحیں صاف کر دیتے ہیں۔ یہ تیز یکطرفہ حرکت پرائس امبیلنس پیدا کرتی ہے: قیمت اس وقفے سے اتنی تیزی سے گزری کہ ریسٹنگ لیکویڈیٹی اس ٹائم فریم پر اس دباؤ کو مکمل جذب نہ کر سکی۔',
  'In classical Auction Market Theory taught around centralized venues like the CME, these fast directional legs leave thin-volume corridors or single prints on a profile chart. In ICT and Smart Money Concepts terminology, the same phenomenon is studied on candlestick charts as displacement creating an FVG, volume imbalance, or liquidity void.':
    'CME جیسے مرکزی ایکسچینجز کی کلاسیکی آکشن مارکیٹ تھیوری میں یہ تیز یکطرفہ حرکات پروفائل چارٹ پر کم والیوم راہداریاں یا سنگل پرنٹس چھوڑتی ہیں۔ ICT اور اسمارٹ منی تصورات میں اسی کیفیت کو کینڈل چارٹ پر ڈسپلیسمنٹ کے ذریعے بننے والے FVG، والیوم امبیلنس یا لیکویڈیٹی ووئڈ کے طور پر پڑھا جاتا ہے۔',
  'Market State': 'مارکیٹ کی حالت',
  'Auction Behaviour': 'نیلامی کا برتاؤ',
  'Candlestick Footprint': 'کینڈل اسٹک نقش',
  'Typical Follow-Up': 'عمومی اگلا مرحلہ',
  'Two-Sided Balance': 'دو طرفہ توازن',
  'Buyers and sellers actively rotate around accepted fair value': 'خریدار اور فروخت کنندگان تسلیم شدہ فیئر ویلیو کے گرد فعال گردش کرتے ہیں',
  'Overlapping highs, lows, and bodies; short directional legs': 'اوورلیپ ہوتے ہائیز، لوز اور باڈیز؛ مختصر یکطرفہ لہریں',
  'Range-bound mean reversion until a catalyst breaks value': 'کسی محرک کے ویلیو توڑنے تک رینج کے اندر اوسط کی طرف واپسی',
  'One-Sided Imbalance': 'یکطرفہ امبیلنس',
  'Initiative aggression sweeps thin resting liquidity in one direction': 'جارحانہ آرڈرز ایک ہی سمت میں کمزور ریسٹنگ لیکویڈیٹی کو صاف کر دیتے ہیں',
  'Wide-bodied displacement bar leaving a 3-candle non-overlapping interval': 'بڑی باڈی والی ڈسپلیسمنٹ کینڈل جو 3 کینڈلز کا غیر اوورلیپ وقفہ چھوڑتی ہے',
  'Either a partial/full pullback to test resting orders or a sustained trend bypass': 'یا تو ریسٹنگ آرڈرز ٹیسٹ کرنے کے لیے جزوی/مکمل پل بیک یا مسلسل ٹرینڈ بائی پاس',
  'Core Foundation: An imbalance is a structural observation on an OHLC chart—not proof that zero trades occurred inside that interval on lower timeframes, and never a guarantee that price must return.':
    'بنیادی اصول: امبیلنس OHLC چارٹ پر ایک ساختی مشاہدہ ہے—یہ اس بات کا ثبوت نہیں کہ نچلے ٹائم فریم پر اس وقفے میں کوئی سودا نہیں ہوا، اور نہ ہی اس کی ضمانت کہ قیمت کو لازماً واپس آنا ہے۔',

  // Section 2
  'Anatomy of BISI and SIBI: Exact 3-Candle Measurement': 'BISI اور SIBI کی ساخت: عین 3-کینڈل پیمائش',
  'To measure a price imbalance objectively without guesswork, traders use a strict three-candle window: Candle 1 (before displacement), Candle 2 (the wide expansion candle), and Candle 3 (the candle immediately after). Comparing the wicks of Candle 1 and Candle 3 tells you whether any price band was left un-overlapped on that timeframe.':
    'اندازے کے بجائے معروضی طور پر پرائس امبیلنس ماپنے کے لیے ٹریڈرز تین کینڈلز کی سخت ترتیب دیکھتے ہیں: کینڈل 1 (ڈسپلیسمنٹ سے پہلے)، کینڈل 2 (بڑی توسیعی کینڈل)، اور کینڈل 3 (فوری بعد والی کینڈل)۔ کینڈل 1 اور کینڈل 3 کی وِکس کا موازنہ بتاتا ہے کہ آیا اس ٹائم فریم پر کوئی قیمتی پٹی غیر اوورلیپ رہ گئی ہے۔',
  'BISI (Buy-Side Imbalance, Sell-Side Inefficiency): A bullish three-candle gap formed during an upward surge. Measure from Candle 1 High (Gap Low / distal support boundary) to Candle 3 Low (Gap High / proximal entry boundary) whenever Candle 3 Low > Candle 1 High.':
    'BISI (بائے سائیڈ امبیلنس، سیل سائیڈ ان ایفی شینسی): اوپر کی تیز لہر میں بننے والا بُلش 3-کینڈل گیپ۔ جب بھی کینڈل 3 کا لو > کینڈل 1 کا ہائی ہو تو اسے کینڈل 1 ہائی (گیپ لو / بعید سپورٹ حد) سے کینڈل 3 لو (گیپ ہائی / قریبی انٹری حد) تک ماپیں۔',
  'SIBI (Sell-Side Imbalance, Buy-Side Inefficiency): A bearish three-candle gap formed during a downward drop. Measure from Candle 3 High (Gap Low / proximal entry boundary) to Candle 1 Low (Gap High / distal resistance boundary) whenever Candle 3 High < Candle 1 Low.':
    'SIBI (سیل سائیڈ امبیلنس، بائے سائیڈ ان ایفی شینسی): نیچے کی تیز گراوٹ میں بننے والا بیئرش 3-کینڈل گیپ۔ جب بھی کینڈل 3 کا ہائی < کینڈل 1 کا لو ہو تو اسے کینڈل 3 ہائی (گیپ لو / قریبی انٹری حد) سے کینڈل 1 لو (گیپ ہائی / بعید مزاحمتی حد) تک ماپیں۔',
  "If Candle 3's wick touches or crosses Candle 1's opposite wick, no three-candle FVG exists on that timeframe—even if Candle 2 looks large.":
    'اگر کینڈل 3 کی وِک کینڈل 1 کی مخالف وِک کو چھو لے یا عبور کر لے تو اس ٹائم فریم پر کوئی 3-کینڈل FVG موجود نہیں ہوتا—چاہے کینڈل 2 کتنی ہی بڑی نظر آئے۔',
  'Synthetic Numerical Example (BISI): Suppose Candle 1 High = 100.00, Candle 2 surges from 99.80 to 105.00, and Candle 3 Low = 102.40. Because 102.40 > 100.00, the BISI interval is 100.00 to 102.40 (width = 2.40 points). Its 50% Consequent Encroachment midpoint sits at 101.20.':
    'مصنوعی عددی مثال (BISI): فرض کریں کینڈل 1 کا ہائی = 100.00، کینڈل 2 99.80 سے 105.00 تک بڑھتی ہے، اور کینڈل 3 کا لو = 102.40 ہے۔ چونکہ 102.40 > 100.00، اس لیے BISI وقفہ 100.00 تا 102.40 (چوڑائی = 2.40 پوائنٹس) اور اس کا 50% کونسیکوئنٹ انکروچمنٹ مرکز 101.20 پر ہوگا۔',
  'Term': 'اصطلاح',
  'Directional Bias': 'سمتی رجحان',
  'Proximal Edge (First Touch)': 'قریبی کنارہ (پہلا ٹچ)',
  'Distal Edge (Invalidation Line)': 'بعید کنارہ (ان ویلیڈیشن لائن)',
  '50% CE Formula': '50% CE فارمولا',
  'BISI (Bullish FVG)': 'BISI (بُلش FVG)',
  'Upward displacement': 'اوپر کی ڈسپلیسمنٹ',
  'Candle 3 Low (Gap High)': 'کینڈل 3 لو (گیپ ہائی)',
  'Candle 1 High (Gap Low)': 'کینڈل 1 ہائی (گیپ لو)',
  '(C1 High + C3 Low) / 2': '(C1 ہائی + C3 لو) / 2',
  'SIBI (Bearish FVG)': 'SIBI (بیئرش FVG)',
  'Downward displacement': 'نیچے کی ڈسپلیسمنٹ',
  'Candle 3 High (Gap Low)': 'کینڈل 3 ہائی (گیپ لو)',
  'Candle 1 Low (Gap High)': 'کینڈل 1 لو (گیپ ہائی)',
  '(C3 High + C1 Low) / 2': '(C3 ہائی + C1 لو) / 2',

  // Section 3
  'Why Price Revisits an Imbalance (and When It Does Not)': 'قیمت امبیلنس پر دوبارہ کیوں آتی ہے (اور کب نہیں آتی)',
  "Beginners often hear that imbalances act like magnets because 'the market hates inefficiencies.' In reality, price revisits an imbalance only when changing order flow brings buyers and sellers back through that corridor—never because an invisible force compels a 100% fill.":
    'نئے ٹریڈرز اکثر سنتے ہیں کہ امبیلنس مقناطیس کی طرح کام کرتے ہیں کیونکہ مارکیٹ عدم توازن کو ناپسند کرتی ہے۔ حقیقت میں قیمت امبیلنس پر صرف تب واپس آتی ہے جب بدلتا ہوا آرڈر فلو خریداروں اور فروخت کنندگان کو اس راہداری سے دوبارہ گزارے—نہ کہ کسی غیبی طاقت کی وجہ سے جو 100% فِل کو لازم کر دے۔',
  'Profit-Taking & Exhaustion of Initiative Flow: After an aggressive burst, early buyers take partial profits or pause. As aggressive buying cools, even modest selling pushes price back into the thin corridor left behind by Candle 2.':
    'منافع سمیٹنا اور ابتدائی فلو کا تھمنا: تیز لہر کے بعد ابتدائی خریدار جزوی منافع لیتے یا رکتے ہیں۔ جارحانہ خریداری سست پڑنے پر معمولی فروخت بھی قیمت کو کینڈل 2 کی چھوڑی ہوئی کمزور راہداری میں واپس لے آتی ہے۔',
  'Resting Limit Orders & Fair Value Testing: Passive traders who refused to chase the spike leave limit bids inside the newly displaced range. When price pulls back, those resting orders absorb selling pressure—creating visible reactions near the proximal edge or 50% midpoint.':
    'ریسٹنگ لمٹ آرڈرز اور فیئر ویلیو ٹیسٹنگ: جو پیسو ٹریڈرز تیز چھلانگ کے پیچھے نہیں بھاگتے وہ نئی رینج میں لمٹ بِڈز چھوڑ دیتے ہیں۔ پل بیک پر یہی ریسٹنگ آرڈرز فروخت کا دباؤ جذب کرتے ہیں، جس سے قریبی کنارے یا 50% مرکز پر ردعمل دکھائی دیتا ہے۔',
  'Inventory & Hedging Mitigation (Context-Dependent): Market makers or large participants who took short-term inventory during fast delivery may unwind or scale remaining orders if price returns to a balanced zone, though candlestick bars alone never identify who placed which order.':
    'انوینٹری اور ہیجنگ مٹیگیشن (حالات پر منحصر): تیز ترسیل کے دوران قلیل مدتی انوینٹری لینے والے شرکا اگر قیمت متوازن زون میں لوٹے تو بقیہ آرڈرز ایڈجسٹ کر سکتے ہیں، تاہم صرف کینڈل اسٹک بارز کبھی یہ ثابت نہیں کرتیں کہ کس ادارے نے کون سا آرڈر لگایا۔',
  'Equally important is knowing when price does NOT revisit. If fresh macro news, strong trend sponsorship, or higher-timeframe liquidity draws keep aggressive flow flowing in one direction, resting limit orders may chase price upward instead of waiting. In those cases, the imbalance becomes a breakaway gap and remains untested for days, weeks, or indefinitely.':
    'یہ جاننا بھی اتنا ہی ضروری ہے کہ قیمت کب واپس نہیں آتی۔ اگر تازہ معاشی خبریں، مضبوط ٹرینڈ یا بڑے ٹائم فریم کی لیکویڈیٹی کشش یکطرفہ فلو جاری رکھے تو ریسٹنگ آرڈرز انتظار کرنے کے بجائے اوپر کی طرف پیچھا کرتے ہیں۔ ایسے میں امبیلنس بریک اوے گیپ بن کر دنوں، ہفتوں یا ہمیشہ غیر ٹیسٹ شدہ رہ سکتا ہے۔',
  'Claims-Gate Warning: Never treat a price imbalance as a guaranteed fill or assume price must bounce at 50%. Every imbalance has four valid market paths: shallow touch, 50% CE test, full fill, or complete bypass/invalidation.':
    'کلیمز گیٹ انتباہ: کسی بھی پرائس امبیلنس کو یقینی فِل نہ سمجھیں اور نہ یہ فرض کریں کہ قیمت کو 50% سے لازماً باؤنس ہونا ہے۔ ہر امبیلنس کے چار ممکنہ راستے ہیں: سطحی ٹچ، 50% CE ٹیسٹ، مکمل فِل، یا مکمل بائی پاس/ان ویلیڈیشن۔',

  // Section 4
  'Rebalance Depths: Shallow Touch, Consequent Encroachment (50% CE), and Full Fill': 'ری بیلنس کی گہرائیاں: سطحی ٹچ، کونسیکوئنٹ انکروچمنٹ (50% CE) اور مکمل فِل',
  'When price does return into a BISI or SIBI, how deep it penetrates offers useful structural feedback about trend urgency versus counter-trend pressure. Rather than expecting a single fixed outcome, practitioners track four standardized depth thresholds.':
    'جب قیمت واقعی BISI یا SIBI میں واپس آتی ہے تو اس کی گہرائی ٹرینڈ کی شدت بمقابلہ مخالف دباؤ کے بارے میں اہم ساختی اشارہ دیتی ہے۔ کسی ایک حتمی نتیجے کی توقع کے بجائے ماہرین چار معیاری گہرائی کی سطحیں دیکھتے ہیں۔',
  'Rebalance Depth': 'ری بیلنس گہرائی',
  'Penetration Range': 'رسائی کی حد',
  'Synthetic BISI (100.00–102.40) Level': 'مصنوعی BISI (100.00–102.40) سطح',
  'Typical Structural Interpretation': 'عمومی ساختی تعبیر',
  'Shallow / Proximal Touch': 'سطحی / قریبی کنارے کا ٹچ',
  '1% – 35% of gap': 'گیپ کا 1% – 35%',
  '102.38 down to 101.56': '102.38 سے 101.56 تک',
  'Strong trend urgency; passive bids front-run the midpoint': 'مضبوط ٹرینڈ دباؤ؛ پیسو بِڈز مرکز سے پہلے ہی آرڈر بھر لیتی ہیں',
  'Consequent Encroachment (CE)': 'کونسیکوئنٹ انکروچمنٹ (CE)',
  '45% – 55% (50% exact)': '45% – 55% (عین 50%)',
  '101.20 midpoint': '101.20 وسطی نقطہ',
  'Equilibrium test of the imbalance; common decision pivot when trend holds': 'امبیلنس کا توازن ٹیسٹ؛ ٹرینڈ برقرار رہنے پر عام فیصلے کا محور',
  'Deep / Full Rebalance': 'گہرا / مکمل ری بیلنس',
  '75% – 100% of gap': 'گیپ کا 75% – 100%',
  '100.60 down to 100.00': '100.60 سے 100.00 تک',
  'Complete wick-to-wick fill; tests distal edge and leaves thin margin before break': 'مکمل وِک تا وِک فِل؛ بعید کنارے کا ٹیسٹ جہاں ٹوٹنے کا فاصلہ کم رہتا ہے',
  'Breach / Invalidation': 'شکست / ان ویلیڈیشن',
  'Close beyond 100%': '100% کے پار کلوز',
  'Candle closes < 100.00': 'کینڈل < 100.00 پر بند ہو',
  'Imbalance fails to hold; zone may flip role into an Inverse FVG (IFVG)': 'امبیلنس برقرار نہ رہ سکا؛ زون انورس FVG (IFVG) میں بدل سکتا ہے',
  'Notice the asymmetry in risk and reward: waiting for a 100% fill yields tighter stop distance against the distal edge, but risks missing entries when urgent order flow turns at the proximal edge or 50% Consequent Encroachment. Conversely, entering at the proximal edge increases fill frequency while requiring a wider stop past the distal boundary.':
    'رسک اور انعام کا عدم توازن غور سے دیکھیں: 100% فِل کا انتظار بعید کنارے کے قریب چھوٹا اسٹاپ لاس دیتا ہے مگر جب تیز فلو قریبی کنارے یا 50% CE سے مڑ جائے تو انٹری چھوٹنے کا خطرہ رہتا ہے۔ اس کے برعکس قریبی کنارے پر انٹری فِل کے امکانات بڑھاتی ہے مگر بعید حد کے پار وسیع اسٹاپ درکار ہوتا ہے۔',

  // Section 5
  'Interactive 3D & 4-Stage Rebalancing Study': 'انٹرایکٹو 3D اور 4 مرحلوں کا ری بیلنسنگ مطالعہ',
  'Use the 3D Motion Study below to compare three real-world outcome branches side by side—a 50% CE Rebalance, a Balanced Price Range (BPR) Overlap test, and a Breakaway Bypass—followed by the 4-stage sequential simulator showing how a three-candle imbalance forms and resolves.':
    'نیچے دیے گئے 3D موشن اسٹڈی میں تین عملی نتائج—50% CE ری بیلنس، بیلنسڈ پرائس رینج (BPR) اوورلیپ ٹیسٹ، اور بریک اوے بائی پاس—کا موازنہ کریں، اور اس کے بعد 4 مرحلوں کے سلسلہ وار سمیولیٹر میں 3-کینڈل امبیلنس کی تشکیل و انجام دیکھیں۔',

  // Section 6
  'Balanced Price Range (BPR): Opposing BISI and SIBI Overlap Mechanics': 'بیلنسڈ پرائس رینج (BPR): مخالف BISI اور SIBI کے اوورلیپ کا طریقہ کار',
  'A Balanced Price Range (BPR) forms when price displaces rapidly in one direction (creating, say, a bearish SIBI) and then reverses aggressively back through the exact same price slice in the opposite direction (creating a bullish BISI), or vice versa. Where those two opposing Fair Value Gaps overlap, the chart records two-way rapid delivery.':
    'بیلنسڈ پرائس رینج (BPR) اس وقت بنتی ہے جب قیمت ایک سمت میں تیزی سے حرکت کر کے (مثلاً بیئرش SIBI بنا کر) فوراً مخالف سمت میں اسی قیمتی حصے سے تیزی سے واپس گزرے (اور بُلش BISI بنائے)، یا اس کے برعکس۔ جہاں یہ دونوں مخالف فیئر ویلیو گیپس اوورلیپ کرتے ہیں، وہاں چارٹ دو طرفہ تیز ترسیل ریکارڈ کرتا ہے۔',
  'Because both aggressive selling and aggressive buying moved sharply through that overlapping band, traders pay close attention to the BPR intersection rather than treating the entire wider gap uniformly. Mathematically, a BPR exists if and only if max(Gap1 Low, Gap2 Low) < min(Gap1 High, Gap2 High).':
    'چونکہ تیز فروخت اور تیز خریداری دونوں اسی اوورلیپ پٹی سے گزری ہوتی ہیں، اس لیے ٹریڈرز پورے بڑے گیپ کو یکساں سمجھنے کے بجائے BPR کے مشترکہ حصے پر توجہ دیتے ہیں۔ ریاضیاتی طور پر BPR صرف تب وجود رکھتا ہے جب max(Gap1 Low, Gap2 Low) < min(Gap1 High, Gap2 High) ہو۔',
  'Synthetic BPR Example: Suppose a downward drop leaves a SIBI from 101.00 to 103.50, and a sharp reversal rally leaves an upward BISI from 101.80 to 104.20. The BPR overlap is [max(101.00, 101.80), min(103.50, 104.20)] = 101.80 to 103.50 (width = 1.70 points, BPR midpoint = 102.65).':
    'مصنوعی BPR مثال: فرض کریں نیچے کی گراوٹ 101.00 تا 103.50 کا SIBI چھوڑتی ہے اور تیز واپسی ریلی 101.80 تا 104.20 کا BISI بناتی ہے۔ ان کا BPR اوورلیپ [max(101.00, 101.80), min(103.50, 104.20)] = 101.80 تا 103.50 (چوڑائی = 1.70 پوائنٹس، BPR وسطی نقطہ = 102.65) ہوگا۔',
  'Why BPR Narrows the Zone: Instead of guessing across a 3.20-point composite swing, the BPR isolates the 1.70-point overlap where both directional displacements intersected.':
    'BPR زون کو کیوں سکیڑتا ہے: پورے 3.20 پوائنٹ کے مجموعی سوئنگ میں اندازہ لگانے کے بجائے BPR صرف اس 1.70 پوائنٹ کے اوورلیپ کو الگ کرتا ہے جہاں دونوں سمتی حرکات آ کر ملیں۔',
  "Failure Condition: Just like any single FVG, a BPR is not immune to failure. A decisive candle body close beyond the BPR's outer boundary invalidates the setup and signals continuation against the BPR.":
    'ناکامی کی شرط: کسی بھی عام FVG کی طرح BPR بھی ناکامی سے محفوظ نہیں۔ BPR کی بیرونی حد کے پار کینڈل باڈی کا فیصلہ کن کلوز سیٹ اپ کو باطل کر دیتا ہے اور مخالف سمت تسلسل کا اشارہ دیتا ہے۔',

  // Section 7
  'Interactive Rebalance Depth & BPR Overlap Calculator': 'انٹرایکٹو ری بیلنس گہرائی اور BPR اوورلیپ کیلکولیٹر',
  'Enter any synthetic or chart gap boundaries (Gap Low, Gap High), a test pullback price, and an optional opposing gap to compute exact quartiles (25%, 50% CE, 75%), penetration percentage, rebalance classification, and the resulting Balanced Price Range (BPR) overlap.':
    '25%، 50% CE اور 75% سطحیں، رسائی فیصد، ری بیلنس درجہ بندی اور BPR اوورلیپ معلوم کرنے کے لیے کوئی بھی مصنوعی یا چارٹ گیپ حدود، ٹیسٹ پل بیک قیمت اور اختیاری مخالف گیپ درج کریں۔',

  // Section 8
  'Breakaway, Measuring, and Exhaustion Gaps: Bypass & Invalidation Rules': 'بریک اوے، میژرنگ اور ایگزاسشن گیپس: بائی پاس اور ان ویلیڈیشن اصول',
  'Not all price imbalances play the same role inside a larger market leg. Borrowing from classical gap classification—and adapting it to intraday Fair Value Gaps—helps explain why one gap gets bypassed while another collapses.':
    'بڑی مارکیٹ لہر کے اندر تمام پرائس امبیلنس ایک جیسا کردار ادا نہیں کرتے۔ کلاسیکی گیپ درجہ بندی کو انٹرا ڈے فیئر ویلیو گیپس پر لاگو کر کے یہ سمجھنا آسان ہو جاتا ہے کہ ایک گیپ بائی پاس کیوں ہوتا ہے جبکہ دوسرا کیوں ٹوٹ جاتا ہے۔',
  'Gap Classification': 'گیپ کی درجہ بندی',
  'Where It Forms': 'کہاں بنتا ہے',
  'Rebalance Tendency': 'ری بیلنس کا رجحان',
  'Primary Risk if Misread': 'غلط سمجھنے کا بنیادی خطرہ',
  'Breakaway Gap': 'بریک اوے گیپ',
  'Origin of a fresh structural break (MSS / BOS) leaving consolidation': 'کنسولیڈیشن سے نکلنے والے تازہ اسٹرکچرل بریک (MSS / BOS) کا نقطہ آغاز',
  'Often bypassed or only shallowly wicked; remains partially open': 'اکثر بائی پاس ہو جاتا ہے یا صرف سطحی وِک لگتی ہے؛ جزوی طور پر کھلا رہتا ہے',
  'Missing the trend while waiting for a deep 50%–100% pullback': '50%–100% گہرے پل بیک کے انتظار میں پورا ٹرینڈ چھوٹ جانا',
  'Measuring (Runaway) Gap': 'میژرنگ (رن اوے) گیپ',
  'Mid-point of an established directional expansion': 'قائم شدہ سمتی توسیع کا درمیانی حصہ',
  'Frequently rebalanced at proximal edge or 50% CE before continuation': 'تسلسل سے پہلے اکثر قریبی کنارے یا 50% CE پر ری بیلنس ہوتا ہے',
  'Confusing a healthy pullback with trend reversal': 'صحت مند پل بیک کو ٹرینڈ ریورسل سمجھ لینا',
  'Exhaustion Gap': 'ایگزاسشن گیپ',
  'Late in an extended move into higher-timeframe liquidity': 'بڑے ٹائم فریم کی لیکویڈیٹی کی طرف پھیلی ہوئی حرکت کے آخر میں',
  'Often fully filled and breached cleanly via candle close': 'اکثر مکمل فِل ہو کر کینڈل کلوز کے ساتھ صاف ٹوٹ جاتا ہے',
  'Buying/selling a late FVG right as the move reverses into an IFVG': 'آخری FVG پر ٹریڈ لینا عین اس وقت جب حرکت IFVG بن کر پلٹ جائے',
  'When an imbalance suffers a clean candle close beyond its distal boundary, it transitions from active support or resistance into an invalidated zone—often tracked as an Inverse Fair Value Gap (IFVG). Recognizing invalidation promptly prevents traders from defending broken levels out of bias.':
    'جب کسی امبیلنس کی بعید حد کے پار کینڈل صاف بند ہو جائے تو وہ فعال سپورٹ یا مزاحمت سے نکل کر باطل زون بن جاتا ہے—جسے اکثر انورس فیئر ویلیو گیپ (IFVG) کے طور پر دیکھا جاتا ہے۔ بروقت ان ویلیڈیشن پہچان لینا ٹریڈر کو ٹوٹی ہوئی سطحوں پر ضد کرنے سے بچاتا ہے۔',

  // Section 9
  'Pre-Session Rebalancing Verification Checklist & FAQ': 'پری سیشن ری بیلنسنگ تصدیقی چیک لسٹ اور عام سوالات',
  'Before acting on any price imbalance, run through these six objective verification gates to separate high-context structural setups from random intraday noise, then review the ten direct-answer FAQs below.':
    'کسی بھی پرائس امبیلنس پر عمل کرنے سے پہلے ان چھ معروضی تصدیقی نکات سے گزر کر مضبوط ساختی سیٹ اپس کو عام انٹرا ڈے شور سے الگ کریں، اور پھر نیچے دس براہِ راست جوابات والے سوالات پڑھیں۔',

  // Visuals & Scene labels
  'Balanced Two-Sided Auction vs. One-Sided Price Imbalance': 'متوازن دو طرفہ نیلامی بمقابلہ یکطرفہ پرائس امبیلنس',
  'Synthetic Illustration': 'مصنوعی خاکہ',
  'Two-sided auction compared with one-sided displacement imbalance': 'دو طرفہ نیلامی کا یکطرفہ ڈسپلیسمنٹ امبیلنس سے موازنہ',
  '1. Two-Sided Auction (Balanced)': '1. دو طرفہ نیلامی (متوازن)',
  'Fair Value ~100.00': 'فیئر ویلیو ~100.00',
  'Wicks and bodies overlap smoothly': 'وِکس اور باڈیز آسانی سے اوورلیپ کرتی ہیں',
  'Active bids and asks absorb order flow': 'فعال بِڈز اور آسکس آرڈر فلو جذب کرتی ہیں',
  '2. One-Sided Displacement (Imbalance)': '2. یکطرفہ ڈسپلیسمنٹ (امبیلنس)',
  'BISI: 100.00–102.40': 'BISI: 100.00–102.40',
  '50% CE = 101.20': '50% CE = 101.20',
  'C1 High & C3 Low fail to overlap': 'C1 ہائی اور C3 لو اوورلیپ نہیں کرتے',
  'Fast discovery leaves a visible price gap': 'تیز دریافت ایک واضح قیمتی گیپ چھوڑتی ہے',
  'Synthetic comparison: balanced auctions show overlapping bars around value, whereas rapid one-sided displacement leaves a measurable three-candle gap.':
    'مصنوعی موازنہ: متوازن نیلامی میں کینڈلز ویلیو کے گرد اوورلیپ کرتی ہیں، جبکہ تیز یکطرفہ ڈسپلیسمنٹ قابلِ پیمائش 3-کینڈل گیپ چھوڑتا ہے۔',

  '3-Candle Measurement: BISI (Bullish) vs. SIBI (Bearish)': '3-کینڈل پیمائش: BISI (بُلش) بمقابلہ SIBI (بیئرش)',
  'Synthetic Scale': 'مصنوعی پیمانہ',
  'BISI and SIBI three candle anatomy diagram': 'BISI اور SIBI تین کینڈلز کی ساخت کا خاکہ',
  'BISI — Bullish Imbalance': 'BISI — بُلش امبیلنس',
  'C3 Low (Proximal)': 'C3 لو (قریبی حد)',
  'C1 High (Distal)': 'C1 ہائی (بعید حد)',
  'Condition: C3 Low > C1 High': 'شرط: C3 لو > C1 ہائی',
  'SIBI — Bearish Imbalance': 'SIBI — بیئرش امبیلنس',
  'C1 Low (Distal)': 'C1 لو (بعید حد)',
  'C3 High (Proximal)': 'C3 ہائی (قریبی حد)',
  'Condition: C3 High < C1 Low': 'شرط: C3 ہائی < C1 لو',
  'Proximal edge = first boundary touched during a pullback. Distal edge = opposite boundary where a candle body close signals invalidation.':
    'قریبی کنارہ = پل بیک کے دوران سب سے پہلے چھونے والی حد۔ بعید کنارہ = مخالف حد جہاں کینڈل باڈی کا کلوز ان ویلیڈیشن ظاہر کرتا ہے۔',

  'Balanced Price Range (BPR): Opposing SIBI + BISI Overlap': 'بیلنسڈ پرائس رینج (BPR): مخالف SIBI + BISI اوورلیپ',
  'Synthetic Overlap': 'مصنوعی اوورلیپ',
  'Balanced Price Range created by overlapping bearish SIBI and bullish BISI': 'بیئرش SIBI اور بُلش BISI کے اوورلیپ سے بننے والی بیلنسڈ پرائس رینج',
  'SIBI: 101.00 – 103.50': 'SIBI: 101.00 – 103.50',
  'BISI: 101.80 – 104.20': 'BISI: 101.80 – 104.20',
  'BPR Overlap Interval': 'BPR اوورلیپ وقفہ',
  'Midpoint: 102.65': 'وسطی نقطہ: 102.65',
  'Width = 1.70 (refined band)': 'چوڑائی = 1.70 (محدود پٹی)',
  'A Balanced Price Range isolates the exact intersection where two rapid opposing displacements passed through the same prices.':
    'بیلنسڈ پرائس رینج اس عین مشترکہ حصے کو الگ کرتی ہے جہاں دو تیز مخالف حرکات ایک ہی قیمتوں سے گزریں۔',

  'Gap Taxonomy: Breakaway vs. Measuring vs. Exhaustion Outcomes': 'گیپ درجہ بندی: بریک اوے بمقابلہ میژرنگ بمقابلہ ایگزاسشن نتائج',
  '3 Outcome Branches': '3 ممکنہ شاخیں',
  'Breakaway, Measuring, and Exhaustion gap behavior comparison': 'بریک اوے، میژرنگ اور ایگزاسشن گیپ کے برتاؤ کا موازنہ',
  '1. Breakaway Gap': '1. بریک اوے گیپ',
  'Leaves range after MSS/BOS': 'MSS/BOS کے بعد رینج چھوڑتا ہے',
  'Often bypassed completely': 'اکثر مکمل بائی پاس ہو جاتا ہے',
  '2. Measuring Gap': '2. میژرنگ گیپ',
  'Mid-trend continuation': 'وسطِ ٹرینڈ تسلسل',
  'Pulls back to 50% CE & holds': '50% CE تک پل بیک کر کے برقرار رہتا ہے',
  '3. Exhaustion Gap': '3. ایگزاسشن گیپ',
  'Late climax into HTF liquidity': 'بڑے ٹائم فریم لیکویڈیٹی میں آخری ابال',
  'Full fill → Breach / IFVG flip': 'مکمل فِل ← شکست / IFVG تبدیلی',
  'Context separates breakaway bypasses from measuring continuation pullbacks and late-trend exhaustion failures.':
    'سیاق و سباق بریک اوے بائی پاس کو میژرنگ پل بیک اور آخری ٹرینڈ کی ایگزاسشن ناکامیوں سے الگ کرتا ہے۔',

  '4-Stage Imbalance & Rebalancing Cycle': 'امبیلنس اور ری بیلنسنگ کا 4 مرحلوں کا چکر',
  'Four stage imbalance and rebalancing progression': 'امبیلنس اور ری بیلنسنگ کے چار مراحل',
  'Stage 1': 'مرحلہ 1',
  'Stage 2': 'مرحلہ 2',
  'Stage 3': 'مرحلہ 3',
  'Stage 4': 'مرحلہ 4',
  '1. Displacement Prints Gap': '1. ڈسپلیسمنٹ گیپ بناتا ہے',
  'Rapid buying pushes Candle 2 higher so Candle 3 Low (102.40) stays above Candle 1 High (100.00), forming a 2.40-point BISI.':
    'تیز خریداری کینڈل 2 کو اوپر دھکیلتی ہے جس سے کینڈل 3 کا لو (102.40) کینڈل 1 کے ہائی (100.00) سے اوپر رہتا ہے اور 2.40 پوائنٹ کا BISI بنتا ہے۔',
  '2. Initiative Flow Cools': '2. ابتدائی فلو ٹھنڈا پڑتا ہے',
  'After reaching 104.20, aggressive buying pauses and short-term profit taking rotates price back toward the proximal edge (102.40).':
    '104.20 تک پہنچنے کے بعد تیز خریداری رکتی ہے اور مختصر مدتی منافع سمیٹنے سے قیمت قریبی کنارے (102.40) کی طرف لوٹتی ہے۔',
  '3. 50% CE Rebalance Test': '3. 50% CE ری بیلنس ٹیسٹ',
  'Price dips to Consequent Encroachment (101.20), testing resting passive bids without closing below the distal 100.00 boundary.':
    'قیمت بعید 100.00 حد سے نیچے بند ہوئے بغیر کونسیکوئنٹ انکروچمنٹ (101.20) تک آ کر ریسٹنگ بِڈز ٹیسٹ کرتی ہے۔',
  '4. Continuation or Breach': '4. تسلسل یا شکست',
  'If resting demand absorbs the pullback, trend resumes above 104.20; if a body closes below 100.00, the BISI invalidates into an IFVG.':
    'اگر ریسٹنگ ڈیمانڈ پل بیک جذب کر لے تو ٹرینڈ 104.20 سے اوپر جاری رہتا ہے؛ اگر باڈی 100.00 کے نیچے بند ہو تو BISI انورس FVG بن کر باطل ہو جاتا ہے۔',
  'Hold → Continue': 'برقرار ← تسلسل',
  'Breach → IFVG': 'شکست ← IFVG',

  'Rebalance Depth, 50% CE & BPR Overlap Calculator': 'ری بیلنس گہرائی، 50% CE اور BPR اوورلیپ کیلکولیٹر',
  'Synthetic Sandbox': 'مصنوعی سینڈ باکس',
  'Imbalance Type': 'امبیلنس کی قسم',
  'BISI (Bullish Gap)': 'BISI (بُلش گیپ)',
  'SIBI (Bearish Gap)': 'SIBI (بیئرش گیپ)',
  'Gap Low': 'گیپ لو',
  'Gap High': 'گیپ ہائی',
  'Test Pullback Price': 'ٹیسٹ پل بیک قیمت',
  'Opposing Gap Low': 'مخالف گیپ لو',
  'Opposing Gap High': 'مخالف گیپ ہائی',
  '50% Consequent Encroachment': '50% کونسیکوئنٹ انکروچمنٹ',
  '25% / 75% Quartiles': '25% / 75% کوارٹائلز',
  'Rebalance Penetration': 'ری بیلنس رسائی',
  'No Overlap': 'کوئی اوورلیپ نہیں',
  'Untested (0%)': 'غیر ٹیسٹ شدہ (0%)',
  'Shallow Rebalance': 'سطحی ری بیلنس',
  '50% CE Zone': '50% CE زون',
  'Deep / Full Fill': 'گہرا / مکمل فِل',
  'Breached (>100%)': 'ٹوٹا ہوا (>100%)',
  '0% Proximal': '0% قریبی حد',
  '100% Distal': '100% بعید حد',

  '6-Gate Pre-Session Rebalancing Checklist': 'پری سیشن ری بیلنسنگ کی 6 نکاتی چیک لسٹ',
  'Confirm strict 3-candle non-overlap (C3 Low > C1 High for BISI; C3 High < C1 Low for SIBI).':
    '3 کینڈلز کے سخت عدم اوورلیپ کی تصدیق کریں (BISI کے لیے C3 لو > C1 ہائی؛ SIBI کے لیے C3 ہائی < C1 لو)۔',
  'Verify the imbalance aligns with higher-timeframe structure and a clear liquidity target.':
    'تصدیق کریں کہ امبیلنس بڑے ٹائم فریم کے اسٹرکچر اور واضح لیکویڈیٹی ہدف سے ہم آہنگ ہے۔',
  'Classify context first: Breakaway (bypass risk), Measuring (CE candidate), or Exhaustion.':
    'پہلے سیاق طے کریں: بریک اوے (بائی پاس خطرہ)، میژرنگ (CE امیدوار)، یا ایگزاسشن۔',
  'Mark both the proximal edge, 50% Consequent Encroachment, and distal invalidation level.':
    'قریبی کنارے، 50% کونسیکوئنٹ انکروچمنٹ اور بعید ان ویلیڈیشن سطح تینوں کو نشان زد کریں۔',
  'Check whether an opposing imbalance overlaps to narrow the zone into a BPR.':
    'جانچیں کہ آیا کوئی مخالف امبیلنس اوورلیپ کر کے زون کو BPR میں محدود کرتا ہے۔',
  'Define your exit rule before entry—never assume a price gap guarantees a bounce or fill.':
    'انٹری سے پہلے اخراج کا اصول طے کریں—کبھی فرض نہ کریں کہ گیپ باؤنس یا فِل کی ضمانت دیتا ہے۔',

  // 3D Scene
  '3D Rebalancing Scenarios: CE Test, BPR Overlap & Breakaway Bypass': '3D ری بیلنسنگ منظرنامے: CE ٹیسٹ، BPR اوورلیپ اور بریک اوے بائی پاس',
  'CE 50% Rebalance': '50% CE ری بیلنس',
  'BPR Overlap': 'BPR اوورلیپ',
  'Breakaway Bypass': 'بریک اوے بائی پاس',
  'Play': 'چلائیں',
  'Pause': 'روکیں',
  'Reset': 'ری سیٹ',
  'Interactive 3D imbalance rebalancing model': 'انٹرایکٹو 3D امبیلنس ری بیلنسنگ ماڈل',
  'Synthetic 3D candle study: emerald blocks mark the 3-candle BISI gap, the indigo band marks 50% CE, amber highlights a BPR intersection, and the probe compares CE rebalance vs. breakaway bypass.':
    'مصنوعی 3D کینڈل مطالعہ: سبز بلاکس 3-کینڈل BISI گیپ، نیلی پٹی 50% CE، عنبری پٹی BPR اوورلیپ، اور متحرک بار CE ری بیلنس بمقابلہ بریک اوے بائی پاس دکھاتی ہے۔',

  // Related Links
  'Continue Studying Price Imbalance & Rebalancing': 'پرائس امبیلنس اور ری بیلنسنگ کا مطالعہ جاری رکھیں',
  'Next: Fair Value Gaps (FVG): Formation, CE and Examples': 'اگلا: فیئر ویلیو گیپس (FVG): تشکیل، CE اور مثالیں',
  'Study Volume Imbalances, Gaps and Liquidity Voids': 'والیوم امبیلنس، گیپس اور لیکویڈیٹی ووئڈز پڑھیں',
  'Study Inverse Fair Value Gaps (IFVG) & Role Reversal': 'انورس فیئر ویلیو گیپس (IFVG) اور رول ریورسل پڑھیں',
  'Compare All PD Arrays: FVGs, Order Blocks & Breakers': 'تمام PD ایریز کا موازنہ: FVG، آرڈر بلاک اور بریکر',
  'Review Displacement Candles: How Fast Moves Arise': 'ڈسپلیسمنٹ کینڈلز کا جائزہ: تیز حرکات کیسے بنتی ہیں',
  'Review Order Book Depth & Resting Liquidity': 'آرڈر بک کی گہرائی اور ریسٹنگ لیکویڈیٹی کا جائزہ',

  // Sources
  'CME Group — Introduction to Futures & Continuous Auction Price Discovery':
    'CME گروپ — فیوچرز کا تعارف اور مسلسل نیلامی میں قیمت کی دریافت',
  'Consulted for continuous two-way auction principles, balance vs. directional price discovery, and market facilitation; does not use ICT-specific gap labels (BISI, SIBI, CE, BPR).':
    'مسلسل دو طرفہ نیلامی کے اصولوں، توازن بمقابلہ سمتی دریافت اور مارکیٹ سہولت کاری کے لیے مشاورت؛ اس میں ICT کی مخصوص اصطلاحات (BISI، SIBI، CE، BPR) شامل نہیں ہیں۔',
  'CME Group — Market Profile & Value Area Conventions': 'CME گروپ — مارکیٹ پروفائل اور ویلیو ایریا اصول',
  'Reference for Value Area rotation, thin-volume single prints, and fair-value migration concepts contrasted with three-candle OHLC imbalances.':
    'ویلیو ایریا گردش، کم والیوم سنگل پرنٹس اور فیئر ویلیو منتقلی کے تصورات کا حوالہ جن کا 3-کینڈل OHLC امبیلنس سے موازنہ کیا گیا۔',
  'ICT Gap & Imbalance Study Taxonomy (BISI, SIBI, Consequent Encroachment & BPR)':
    'ICT گیپ اور امبیلنس درجہ بندی (BISI، SIBI، کونسیکوئنٹ انکروچمنٹ اور BPR)',
  'Internal curriculum reference documenting three-candle wick measurements, 50% CE midpoints, opposing BPR overlaps, and IFVG invalidation boundaries.':
    'اندرونی نصابی حوالہ جو 3-کینڈل وِک پیمائش، 50% CE مراکز، مخالف BPR اوورلیپس اور IFVG ان ویلیڈیشن حدود بیان کرتا ہے۔',

  // 10 FAQs
  'What is a price imbalance in trading?': 'ٹریڈنگ میں پرائس امبیلنس کیا ہے؟',
  'A price imbalance is an interval where aggressive one-sided buying or selling moves price rapidly enough that consecutive candles fail to overlap on that chart timeframe (forming a BISI or SIBI), leaving relatively thin two-way trading across that zone.':
    'پرائس امبیلنس وہ قیمتی وقفہ ہے جہاں تیز یکطرفہ خریداری یا فروخت قیمت کو اتنی تیزی سے حرکت دیتی ہے کہ اس چارٹ ٹائم فریم پر متصل کینڈلز اوورلیپ نہیں کر پاتیں (اور BISI یا SIBI بنتا ہے)، جس سے اس زون میں دو طرفہ لین دین کم رہ جاتا ہے۔',
  'What is the difference between BISI and SIBI?': 'BISI اور SIBI میں کیا فرق ہے؟',
  'BISI (Buy-Side Imbalance, Sell-Side Inefficiency) is a bullish three-candle gap measured from Candle 1 High to Candle 3 Low. SIBI (Sell-Side Imbalance, Buy-Side Inefficiency) is a bearish three-candle gap measured from Candle 3 High to Candle 1 Low.':
    'BISI (بائے سائیڈ امبیلنس، سیل سائیڈ ان ایفی شینسی) ایک بُلش 3-کینڈل گیپ ہے جو کینڈل 1 ہائی سے کینڈل 3 لو تک ماپا جاتا ہے۔ SIBI (سیل سائیڈ امبیلنس، بائے سائیڈ ان ایفی شینسی) ایک بیئرش 3-کینڈل گیپ ہے جو کینڈل 3 ہائی سے کینڈل 1 لو تک ماپا جاتا ہے۔',
  'Why does price often revisit an imbalance?': 'قیمت اکثر امبیلنس پر دوبارہ کیوں آتی ہے؟',
  'After a fast directional spike, initiative aggression frequently pauses for profit-taking, allowing price to rotate back through thin liquidity to test resting limit orders and evaluate whether the new price level is accepted as fair value.':
    'تیز سمتی حرکت کے بعد ابتدائی جارحیت عموماً منافع سمیٹنے کے لیے رکتی ہے، جس سے قیمت کمزور لیکویڈیٹی سے واپس گزر کر ریسٹنگ لمٹ آرڈرز کو ٹیسٹ کرتی اور نئی فیئر ویلیو جانچتی ہے۔',
  'Must price always return to fill every price imbalance?': 'کیا قیمت کو ہر پرائس امبیلنس فِل کرنے کے لیے لازماً واپس آنا ہوتا ہے؟',
  'No. Mandatory fills are a myth. In strong directional trends—especially right after a structural breakaway—price can bypass an imbalance completely and never return to fill it within your trading horizon.':
    'نہیں۔ یقینی فِل محض ایک غلط فہمی ہے۔ مضبوط سمتی رجحانات میں—خصوصاً اسٹرکچرل بریک اوے کے فوراً بعد—قیمت امبیلنس کو مکمل بائی پاس کر سکتی ہے اور آپ کے ٹریڈنگ وقت میں کبھی واپس نہ آئے۔',
  'What is Consequent Encroachment (CE) in rebalancing?': 'ری بیلنسنگ میں کونسیکوئنٹ انکروچمنٹ (CE) کیا ہے؟',
  'Consequent Encroachment (CE) is the exact 50% midpoint of an imbalance, inefficiency, or wick: (Gap High + Gap Low) / 2. Traders monitor CE as an equilibrium benchmark within the gap, though price can turn earlier at the proximal edge or penetrate all the way to 100%.':
    'کونسیکوئنٹ انکروچمنٹ (CE) کسی امبیلنس، ان ایفی شینسی یا وِک کا عین 50% وسطی نقطہ ہے: (Gap High + Gap Low) / 2۔ ٹریڈرز اسے گیپ کے اندر توازن کے معیار کے طور پر دیکھتے ہیں، اگرچہ قیمت قریبی کنارے سے بھی پلٹ سکتی ہے یا 100% تک جا سکتی ہے۔',
  'What is a Balanced Price Range (BPR)?': 'بیلنسڈ پرائس رینج (BPR) کیا ہے؟',
  'A Balanced Price Range (BPR) is the overlapping price band created when an upward BISI and a downward SIBI intersect across the same price levels. Mathematically, it spans from max(Low 1, Low 2) to min(High 1, High 2) whenever that lower bound is less than the upper bound.':
    'بیلنسڈ پرائس رینج (BPR) وہ مشترکہ قیمتی پٹی ہے جو ایک اوپر جانے والے BISI اور نیچے آنے والے SIBI کے یکساں سطحوں پر اوورلیپ سے بنتی ہے۔ ریاضیاتی طور پر یہ max(Low 1, Low 2) سے min(High 1, High 2) تک پھیلی ہوتی ہے بشرطیکہ نچلی حد اوپری حد سے کم ہو۔',
  'How is a price imbalance invalidated?': 'پرائس امبیلنس کیسے باطل (ان ویلیڈیٹ) ہوتا ہے؟',
  'An imbalance is typically treated as invalidated when a candle body closes cleanly beyond its distal boundary (below Candle 1 High for a bullish BISI, or above Candle 1 Low for a bearish SIBI). Once breached, it may flip role into an Inverse FVG (IFVG).':
    'امبیلنس عموماً تب باطل سمجھا جاتا ہے جب کینڈل کی باڈی اس کی بعید حد کے پار صاف بند ہو جائے (بُلش BISI میں کینڈل 1 ہائی سے نیچے، یا بیئرش SIBI میں کینڈل 1 لو سے اوپر)۔ ٹوٹنے کے بعد یہ انورس FVG (IFVG) کا کردار اپنا سکتا ہے۔',
  'What is the difference between a Breakaway Gap and an Exhaustion Gap?': 'بریک اوے گیپ اور ایگزاسشن گیپ میں کیا فرق ہے؟',
  'A Breakaway Gap forms at the start of a fresh structural move out of consolidation and often stays open or only shallowly tested. An Exhaustion Gap forms late in a stretched trend near major liquidity and is frequently filled and broken completely as momentum reverses.':
    'بریک اوے گیپ کنسولیڈیشن سے نکلنے والی نئی ساختی حرکت کے آغاز پر بنتا ہے اور اکثر کھلا رہتا یا صرف سطحی ٹیسٹ ہوتا ہے۔ ایگزاسشن گیپ پھیلے ہوئے ٹرینڈ کے آخر میں بڑی لیکویڈیٹی کے قریب بنتا ہے اور رفتار پلٹنے پر اکثر مکمل فِل ہو کر ٹوٹ جاتا ہے۔',
  'Does a three-candle FVG prove zero trades happened inside the gap?': 'کیا 3-کینڈل FVG یہ ثابت کرتا ہے کہ گیپ کے اندر کوئی سودا نہیں ہوا؟',
  'No. On an OHLC chart, a Fair Value Gap only shows that Candle 1 and Candle 3 wicks did not overlap on that timeframe. Lower-timeframe prints or bid/ask executions still occur inside Candle 2\'s range; the candle geometry simply reflects speed and one-sided net pressure.':
    'نہیں۔ OHLC چارٹ پر فیئر ویلیو گیپ صرف یہ دکھاتا ہے کہ اس ٹائم فریم پر کینڈل 1 اور کینڈل 3 کی وِکس اوورلیپ نہیں ہوئیں۔ کینڈل 2 کی رینج میں نچلے ٹائم فریم پر سودے پھر بھی ہوتے ہیں؛ کینڈل کی شکل محض رفتار اور یکطرفہ دباؤ کی عکاسی کرتی ہے۔',
  'Do price imbalances behave differently in futures versus spot forex?': 'کیا فیوچرز بمقابلہ اسپاٹ فاریکس میں پرائس امبیلنس کا برتاؤ مختلف ہوتا ہے؟',
  'Yes. Centralized futures exchanges (such as CME E-mini contracts) report unified book depth and volume where thin-print corridors match order-book reality closely, whereas decentralized spot FX feeds vary slightly by broker liquidity provider, meaning wick boundaries can differ by a few pipettes across feeds.':
    'جی ہاں۔ مرکزی فیوچرز ایکسچینجز (جیسے CME ای منی کنٹریکٹس) متحد آرڈر بک اور والیوم دکھاتے ہیں جہاں کم پرنٹ والی راہداریاں اصل آرڈر بک کے قریب ہوتی ہیں، جبکہ غیر مرکزی اسپاٹ FX فیڈز بروکر لیکویڈیٹی کے لحاظ سے تھوڑی مختلف ہو سکتی ہیں، اس لیے وِک کی حدود چند پِپٹس مختلف ہو سکتی ہیں۔',

  // Quiz Questions (5 items)
  'In a bullish three-candle BISI where Candle 1 High = 100.00 and Candle 3 Low = 102.40, what is the 50% Consequent Encroachment (CE) level?':
    'ایک بُلش 3-کینڈل BISI میں جہاں کینڈل 1 ہائی = 100.00 اور کینڈل 3 لو = 102.40 ہو، 50% کونسیکوئنٹ انکروچمنٹ (CE) کی سطح کیا ہوگی؟',
  '101.20': '101.20',
  '102.40': '102.40',
  '100.60': '100.60',
  '103.60': '103.60',
  'Consequent Encroachment (CE) is the 50% midpoint of the gap: (100.00 + 102.40) / 2 = 101.20.':
    'کونسیکوئنٹ انکروچمنٹ (CE) گیپ کا 50% وسطی نقطہ ہے: (100.00 + 102.40) / 2 = 101.20۔',

  'Which condition creates a valid Balanced Price Range (BPR) between a bearish SIBI and a bullish BISI?':
    'بیئرش SIBI اور بُلش BISI کے درمیان درست بیلنسڈ پرائس رینج (BPR) کس شرط پر بنتی ہے؟',
  'Both opposing gaps overlap across the same price interval where max(Low 1, Low 2) < min(High 1, High 2)':
    'دونوں مخالف گیپس ایک ہی قیمتی وقفے پر اوورلیپ کریں جہاں max(Low 1, Low 2) < min(High 1, High 2) ہو',
  'Three consecutive candles print with identical closing prices':
    'مسلسل تین کینڈلز ایک ہی کلوزنگ قیمت پر بند ہوں',
  'The bullish BISI forms at least 50 points above the bearish SIBI with no shared prices':
    'بُلش BISI بیئرش SIBI سے کم از کم 50 پوائنٹس اوپر بغیر کسی مشترکہ قیمت کے بنے',
  'A single candle shows a doji inside a consolidation range':
    'کنسولیڈیشن رینج کے اندر ایک ڈوجی کینڈل بنے',
  'A BPR requires two opposing displacements (a SIBI and a BISI) to intersect across shared price levels, isolating their overlap band.':
    'BPR کے لیے ضروری ہے کہ دو مخالف ڈسپلیسمنٹس (SIBI اور BISI) مشترکہ قیمت کی سطحوں پر آپس میں کٹیں تاکہ ان کی اوورلیپ پٹی الگ ہو سکے۔',

  'Which statement about price imbalance rebalancing is accurate under strict market mechanics?':
    'سخت مارکیٹ میکینکس کے تحت پرائس امبیلنس کی ری بیلنسنگ کے بارے میں کون سا بیان درست ہے؟',
  'Rebalancing is probabilistic: strong trends may bypass a breakaway gap completely or invalidate a gap via a body close beyond its distal edge':
    'ری بیلنسنگ امکانی ہے: مضبوط رجحانات بریک اوے گیپ کو مکمل بائی پاس کر سکتے ہیں یا بعید حد کے پار کلوز سے اسے باطل کر سکتے ہیں',
  'Every three-candle Fair Value Gap is legally required to fill 100% before the next session opens':
    'ہر 3-کینڈل فیئر ویلیو گیپ کا اگلے سیشن سے پہلے 100% فِل ہونا لازمی ہے',
  'A three-candle FVG proves zero trades executed inside Candle 2 on any lower timeframe':
    '3-کینڈل FVG ثابت کرتا ہے کہ کسی بھی نچلے ٹائم فریم پر کینڈل 2 کے اندر کوئی سودا نہیں ہوا',
  'Price always bounces precisely at the 50% CE midpoint regardless of trend context':
    'رجحان کے سیاق سے قطع نظر قیمت ہمیشہ عین 50% CE مرکز سے باؤنس کرتی ہے',
  'Imbalances have no guaranteed fill rate; breakaway gaps frequently stay open while late exhaustion gaps often break through and invert into IFVGs.':
    'امبیلنس کے فِل ہونے کی کوئی ضمانت نہیں ہوتی؛ بریک اوے گیپس اکثر کھلے رہتے ہیں جبکہ آخری ایگزاسشن گیپس ٹوٹ کر IFVG بن جاتے ہیں۔',

  'Suppose a bearish SIBI spans 101.00 to 103.50 and an upward BISI spans 101.80 to 104.20. What is the resulting BPR overlap interval?':
    'فرض کریں ایک بیئرش SIBI 101.00 تا 103.50 اور ایک بُلش BISI 101.80 تا 104.20 تک پھیلا ہے۔ نتیجے میں بننے والا BPR اوورلیپ وقفہ کیا ہوگا؟',
  '101.80 to 103.50': '101.80 تا 103.50',
  '101.00 to 104.20': '101.00 تا 104.20',
  '103.50 to 104.20': '103.50 تا 104.20',
  '101.00 to 101.80': '101.00 تا 101.80',
  'The BPR intersection runs from max(101.00, 101.80) = 101.80 up to min(103.50, 104.20) = 103.50.':
    'BPR کا مشترکہ وقفہ max(101.00, 101.80) = 101.80 سے min(103.50, 104.20) = 103.50 تک بنتا ہے۔',

  'Which gap classification typically forms right after a Market Structure Shift (MSS) out of consolidation and carries the highest risk of being bypassed?':
    'کون سی گیپ درجہ بندی عموماً کنسولیڈیشن سے نکلنے والے مارکیٹ اسٹرکچر شفٹ (MSS) کے فوراً بعد بنتی ہے اور اس کے بائی پاس ہونے کا خطرہ سب سے زیادہ ہوتا ہے؟',
  'Balanced Consolidation Wick': 'متوازن کنسولیڈیشن وِک',
  'Invalidated IFVG': 'باطل شدہ IFVG',
  'Breakaway gaps form at the origin of fresh directional expansion after consolidation and are frequently left unfilled or only shallowly tested.':
    'بریک اوے گیپس کنسولیڈیشن کے بعد نئی سمتی توسیع کے آغاز پر بنتے ہیں اور اکثر غیر فِل شدہ یا محض سطحی ٹیسٹ رہتے ہیں۔',
  'All synthetic EUR/USD and NQ imbalance intervals, 50% CE midpoints, and BPR overlaps are educational chart-geometry models, not live quotes or guaranteed fill schedules.':
    'تمام فرضی EUR/USD اور NQ امبیلنس وقفے، 50% CE مڈ پوائنٹس اور BPR اوورلیپس صرف تعلیمی چارٹ جیومیٹری ماڈلز ہیں، نہ کہ لائیو قیمتیں یا فِل ہونے کی ضمانت۔',

  // Interactive 2D Rebalancing Engine (Scene replacement)
  'Interactive Rebalancing Engine: CE Test, BPR Overlap & Breakaway Bypass':
    'انٹرایکٹو ری بیلنسنگ انجن: CE ٹیسٹ، BPR اوورلیپ اور بریک اوے بائی پاس',
  'Interactive imbalance rebalancing simulation': 'انٹرایکٹو امبیلنس ری بیلنسنگ سیمولیشن',
  'Synthetic 2D rebalancing study: switch between 50% CE Pivot, BPR Intersection, and Breakaway Bypass to see why price revisits some imbalances and ignores others.':
    'فرضی 2D ری بیلنسنگ مطالعہ: 50% CE پِیوٹ، BPR انٹرسیکشن اور بریک اوے بائی پاس کے درمیان سوئچ کر کے دیکھیں کہ قیمت بعض امبیلنسز پر کیوں لوٹتی ہے اور بعض کو نظرانداز کیوں کرتی ہے۔',
  '50% CE Pivot': '50% CE پِیوٹ',
  'BPR Intersection': 'BPR اوورلیپ',
  'No Pullback Fill': 'بغیر پل بیک فِل',
  '50% CE': '50% CE',
  'Resume': 'تسلسل',
  'BPR': 'BPR',
  'Expand': 'توسیع',
  'Bypass': 'بائی پاس',
  'Open Gap': 'کھلا گیپ',
  '1 / 4 · BISI Displacement Gap': '1 / 4 · BISI ڈسپلیسمنٹ گیپ',
  'Candle 2 rallies aggressively, leaving C1 High (100.00) below C3 Low (102.40) with 50% CE at 101.20.':
    'کینڈل 2 تیزی سے اوپر جاتی ہے اور C1 ہائی (100.00) کو C3 لو (102.40) سے نیچے چھوڑتی ہے جبکہ 50% CE 101.20 پر ہے۔',
  '2 / 4 · Initiative Cooling': '2 / 4 · ابتدائی رفتار کا تھمنا',
  'After peaking, short-term profit taking rotates price back toward the proximal 102.40 boundary.':
    'چوٹی کے بعد قلیل مدتی منافع سمیٹنے سے قیمت قریبی 102.40 حد کی طرف واپس آتی ہے۔',
  '3 / 4 · 50% CE Midpoint Test': '3 / 4 · 50% CE وسطی ٹیسٹ',
  'Price dips to 101.20 CE where passive resting bids absorb selling without closing below 100.00.':
    'قیمت 101.20 CE تک آتی ہے جہاں پیسو بِڈز 100.00 کے نیچے کلوز ہوئے بغیر فروخت کو جذب کرتی ہیں۔',
  '4 / 4 · Continuation Leg': '4 / 4 · تسلسل کی لہر',
  'Buy-side flow resumes from the 50% CE pivot, expanding above the prior swing high.':
    '50% CE پِیوٹ سے خریداری دوبارہ شروع ہو کر پچھلے سوئنگ ہائی سے اوپر پھیلتی ہے۔',
  '1 / 4 · Primary BISI Formed': '1 / 4 · بنیادی BISI تشکیل',
  'Upward displacement establishes a 100.00–102.40 BISI corridor.':
    'اوپر کی ڈسپلیسمنٹ 100.00–102.40 کا BISI زون بناتی ہے۔',
  '2 / 4 · Opposing SIBI Overlap': '2 / 4 · مخالف SIBI اوورلیپ',
  'A sharp pullback prints an opposing SIBI across 100.60–101.90, isolating a tighter BPR overlap.':
    'تیز پل بیک 100.60–101.90 پر مخالف SIBI بناتا ہے جس سے تنگ BPR اوورلیپ الگ ہوتا ہے۔',
  '3 / 4 · BPR Core Rejection': '3 / 4 · BPR مرکز سے ردعمل',
  'Price finds immediate support inside the cross-hatched BPR overlap without needing a deep 100.00 test.':
    'قیمت کراس ہیچڈ BPR اوورلیپ میں فوری سپورٹ پا لیتی ہے اور 100.00 کے گہرے ٹیسٹ کی ضرورت نہیں رہتی۔',
  '4 / 4 · Dual-Imbalance Launch': '4 / 4 · دوہرا امبیلنس اچھال',
  'BPR acts as a refined institutional reference as price breaks higher.':
    'قیمت اوپر بریک ہونے پر BPR ایک باریک ادارہ جاتی حوالے کا کام کرتا ہے۔',
  '1 / 4 · Breakaway Displacement': '1 / 4 · بریک اوے ڈسپلیسمنٹ',
  'Fresh structural expansion prints a 100.00–102.40 BISI immediately out of consolidation.':
    'کنسولیڈیشن سے نکلنے والی نئی توسیع فوراً 100.00–102.40 کا BISI بناتی ہے۔',
  '2 / 4 · Shallow Consolidation Only': '2 / 4 · محض سطحی ٹھہراؤ',
  'Strong trend demand absorbs minor pauses above 102.40 without returning to the proximal edge.':
    'مضبوط ٹرینڈ طلب 102.40 سے اوپر معمولی وقفوں کو جذب کر لیتی ہے اور قریبی کنارے پر نہیں لوٹتی۔',
  '3 / 4 · Gap Bypassed Completely': '3 / 4 · گیپ مکمل بائی پاس',
  'Waiters for a 50% CE limit fill are left behind as price continues trending higher.':
    '50% CE لمٹ فِل کا انتظار کرنے والے پیچھے رہ جاتے ہیں کیونکہ قیمت اوپر بڑھتی رہتی ہے۔',
  '4 / 4 · Probabilistic Proof': '4 / 4 · امکانی ثبوت',
  'Breakaway gaps show why imbalances never carry a 100% mandatory fill rule.':
    'بریک اوے گیپس ثابت کرتے ہیں کہ امبیلنس پر 100% فِل کا کوئی حتمی قانون لاگو نہیں ہوتا۔',
  'Step': 'مرحلہ',
};
