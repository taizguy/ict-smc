export const pdArraysComparedTranslations: Record<string, string> = {
  // Metadata, Quick Answer & Takeaways
  'FVG vs Order Block vs Breaker vs IFVG: Which to Use':
    'FVG بمقابلہ آرڈر بلاک بمقابلہ بریکر بمقابلہ IFVG: کب کون سا استعمال کریں',
  'Compare FVG, Order Block, Breaker Block, and IFVG side by side: candle anatomy, 50% dealing range location, structural flips, Unicorn overlaps, and market regime rules.':
    'FVG، آرڈر بلاک، بریکر بلاک اور IFVG کا آمنے سامنے موازنہ: کینڈل کی ساخت، 50% ڈیلنگ رینج کا مقام، ساختی پلٹ، یونیکورن اوورلیپ اور مارکیٹ ریجیم کے اصول۔',
  'FVG, Order Block (OB), Breaker Block, and Inverse FVG (IFVG) are not competing trading systems—they are four geometric labels on the same OHLC price map. Fresh FVGs (3-candle imbalances) and OBs (last opposing candle before displacement) suit intact trend continuations inside the right half of a dealing range, while Breakers (failed OBs) and IFVGs (failed FVGs) suit liquidity-sweep reversals after a clean candle-body break. Location in the Premium/Discount dealing range and higher-timeframe (HTF) structure always filter which array matters first.':
    'FVG، آرڈر بلاک (OB)، بریکر بلاک اور انورس FVG (IFVG) باہمی حریف سسٹمز نہیں بلکہ ایک ہی OHLC پرائس میپ پر چار جیومیٹریکل لیبل ہیں۔ تازہ FVG اور OB درست ڈیلنگ رینج نصف میں ٹرینڈ کے تسلسل کے لیے موزوں ہیں، جبکہ بریکر (ناکام OB) اور IFVG (ناکام FVG) کینڈل باڈی بریک کے بعد لیکویڈیٹی سویپ ریورسل کے لیے استعمال ہوتے ہیں۔ پریمیم/ڈسکاؤنٹ مقام اور ہائر ٹائم فریم ساخت ہمیشہ پہلے فلٹر کا کام کرتے ہیں۔',
  'Fresh vs. Flipped Roles: FVGs and Order Blocks mark unmitigated continuation origins; Breakers and IFVGs mark invalidated origins whose support/resistance role has flipped.':
    'تازہ بمقابلہ پلٹے ہوئے کردار: FVG اور آرڈر بلاک غیر مٹیگیٹڈ تسلسل کی ابتدا کو ظاہر کرتے ہیں؛ بریکر اور IFVG اُن ناکام مقامات کو دکھاتے ہیں جن کا سپورٹ/ریزسٹنس کردار پلٹ چکا ہو۔',
  'Location Before Shape: A bullish array below the 50% dealing-range equilibrium (Discount) or a bearish array above 50% (Premium) takes priority over any isolated candle pattern.':
    'شکل سے پہلے مقام: 50% ڈیلنگ رینج توازن سے نیچے (ڈسکاؤنٹ) بُلش ایرے یا 50% سے اوپر (پریمیم) بیئرش ایرے کسی بھی الگ تھلگ کینڈل پیٹرن پر فوقیت رکھتا ہے۔',
  'Body Close Governs Inversion: A wick touch does not create a Breaker or IFVG—a candle body must close cleanly beyond the far boundary of the prior OB or FVG.':
    'انورژن کا فیصلہ کینڈل باڈی کلوز سے ہوتا ہے: محض وِک کا چھونا بریکر یا IFVG نہیں بناتا—کینڈل باڈی کو پچھلے OB یا FVG کی آخری حد کے پار صاف بند ہونا چاہیے۔',
  'No Double-Counting Confluence: When a Breaker and an FVG overlap (Unicorn), both labels often derive from the exact same impulse leg—they narrow the price zone rather than doubling independent evidence.':
    'کنفلوئنس کو دوگنا نہ گنیں: جب بریکر اور FVG اوورلیپ ہوں (یونیکورن)، تو دونوں عموماً ایک ہی امپلس حرکت سے بنتے ہیں—یہ قیمت کے زون کو تنگ کرتے ہیں، آزاد ثبوت کو دوگنا نہیں کرتے۔',
  '29 November 2026': '29 نومبر 2026',
  'Chapter 36 Contents — 9 Sections': 'باب 36 کے مندرجات — 9 حصے',

  // Section 1
  'Why PD Arrays Are Tools on a Price Map—Not Competing Religions':
    'PD ایریز پرائس میپ کے اوزار ہیں—باہمی حریف عقائد نہیں',
  'New learners often treat Fair Value Gaps (FVGs), Order Blocks (OBs), Breaker Blocks, and Inverse Fair Value Gaps (IFVGs) as rival camps—asking which single tool is the best. In practice, all four belong to the same Premium and Discount (PD) Array framework. Each label describes a distinct geometric footprint along a price leg: where one-sided expansion left an unfilled gap, where the opposing push originated before a structural break, or where a previously respected zone failed and flipped direction.':
    'نئے سیکھنے والے اکثر فیئر ویلیو گیپس (FVGs)، آرڈر بلاکس (OBs)، بریکر بلاکس اور انورس FVGs کو حریف کیمپ سمجھ لیتے ہیں۔ عملی طور پر یہ چاروں ایک ہی پریمیم اور ڈسکاؤنٹ (PD) ایرے فریم ورک کا حصہ ہیں۔ ہر لیبل پرائس موو کے ایک مختلف حصے کی نشاندہی کرتا ہے: کہاں یکطرفہ تیزی نے غیر پُر شدہ خلا چھوڑا، کہاں بریک سے پہلے مخالف دھکا شروع ہوا، یا کہاں پرانا زون ناکام ہو کر سمت پلٹ گیا۔',
  'Think of a price chart like a topographic map rather than a checklist of magic boxes. A Fair Value Gap highlights speed and one-sided repricing across three candles. An Order Block marks the final opposing candle before that displacement leg broke a swing high or low. A Breaker Block and an IFVG appear only when an earlier OB or FVG fails to hold—turning a broken continuation zone into a reversal reference.':
    'پرائس چارٹ کو جادوئی خانوں کی فہرست کے بجائے جغرافیائی نقشہ سمجھیں۔ فیئر ویلیو گیپ تین کینڈلز میں تیز یکطرفہ حرکت کو دکھاتا ہے۔ آرڈر بلاک سوئنگ بریک کرنے والی ڈسپلیسمنٹ سے پہلے کی آخری مخالف کینڈل کو نشان زد کرتا ہے۔ بریکر بلاک اور IFVG صرف تب بنتے ہیں جب کوئی پہلا OB یا FVG برقرار رہنے میں ناکام ہو جائے۔',
  'Illustrative Framework Note: PD Array labels are descriptive chart conventions drawn on historical OHLC bars, not direct proof of institutional resting orders or an assured future bounce. Every numerical price level in this lesson is a synthetic LearnSMC teaching example.':
    'وضاحتی فریم ورک نوٹ: PD ایرے لیبلز تاریخی OHLC بارز پر چارٹ کی وضاحتی اصطلاحات ہیں، ادارہ جاتی ریسٹنگ آرڈرز کا براہِ راست ثبوت یا مستقبل کے باؤنس کی ضمانت نہیں۔ اس سبق میں تمام عددی قیمتیں LearnSMC کی فرضی تعلیمی مثالیں ہیں۔',
  'Fresh Continuation Arrays: FVG (unfilled 3-candle price gap) and Order Block (opposing origin candle before displacement).':
    'تازہ تسلسل ایریز: FVG (تین کینڈل کا غیر پُر شدہ خلا) اور آرڈر بلاک (ڈسپلیسمنٹ سے پہلے مخالف ابتدائی کینڈل)۔',
  'Failed-Role Reversal Arrays: Breaker Block (violated OB after a sweep and structure shift) and IFVG (violated FVG after a clean body-close breach).':
    'ناکام کردار والے ریورسل ایریز: بریکر بلاک (سویپ اور اسٹرکچر شفٹ کے بعد ٹوٹا ہوا OB) اور IFVG (باڈی کلوز سے ٹوٹا ہوا FVG)۔',
  'Unifying Filter: Higher-timeframe (HTF) bias and the 50% equilibrium of the active dealing range decide whether you look for Discount support or Premium resistance.':
    'یکجا فلٹر: ہائر ٹائم فریم (HTF) بائس اور فعال ڈیلنگ رینج کا 50% توازن فیصلہ کرتے ہیں کہ آپ ڈسکاؤنٹ سپورٹ دیکھیں یا پریمیم ریزسٹنس۔',

  // Section 2
  '4-Way Mechanical Matrix: Candle Span, Anchor Boundary, Origin Signal & Failure Rule':
    'چہار طرفہ مکینیکل میٹرکس: کینڈل دورانیہ، اینکر حد، ابتدائی سگنل اور ناکامی کا اصول',
  'Comparing PD arrays accurately requires pinning down four objective OHLC properties: how many candles define the zone, which price boundary anchors entry or midpoints, what structural event validates its origin, and what exact event invalidates or flips it. Without strict boundaries, two traders looking at the same chart will draw conflicting boxes.':
    'PD ایریز کا درست موازنہ کرنے کے لیے چار واضح OHLC خصوصیات طے کرنا ضروری ہیں: زون کتنی کینڈلز سے بنتا ہے، کون سی حد انٹری یا مڈ پوائنٹ بنتی ہے، کون سا واقعہ اس کی تصدیق کرتا ہے، اور کون سا بریک اسے ناکام یا تبدیل کرتا ہے۔',
  'Mechanical Property': 'مکینیکل خصوصیت',
  'Fair Value Gap (FVG)': 'فیئر ویلیو گیپ (FVG)',
  'Order Block (OB)': 'آرڈر بلاک (OB)',
  'Breaker Block': 'بریکر بلاک',
  'Inverse FVG (IFVG)': 'انورس FVG (IFVG)',
  'Candle Span': 'کینڈل اسپین',
  '3-candle sequence: gap between Candle 1 high and Candle 3 low (bullish), or Candle 1 low and Candle 3 high (bearish)':
    '3 کینڈل ترتیب: کینڈل 1 کے ہائی اور کینڈل 3 کے لو کے درمیان خلا (بُلش)، یا کینڈل 1 کے لو اور کینڈل 3 کے ہائی کے درمیان (بیئرش)',
  'Last opposing candle (or tight consecutive opposing cluster) immediately before displacement':
    'ڈسپلیسمنٹ سے فوراً پہلے کی آخری مخالف کینڈل (یا مسلسل مخالف کینڈلز کا جھرمٹ)',
  'Prior swing-forming opposing candle(s) swept past an external high/low and then broken through':
    'پچھلی سوئنگ بنانے والی مخالف کینڈل جو بیرونی ہائی/لو سویپ کے بعد توڑی گئی ہو',
  'An existing 3-candle FVG that price subsequently closes cleanly through in the opposite direction':
    'موجودہ 3 کینڈل FVG جس کے آر پار قیمت بعد میں مخالف سمت میں صاف باڈی کلوز کرے',
  'Anchor Boundary & 50% Level': 'اینکر حد اور 50% سطح',
  'Proximal edge, distal edge, and 50% Consequent Encroachment (CE) midpoint':
    'قریبی کنارہ، دور کا کنارہ اور 50% کونسیکوینٹ انکروچمنٹ (CE) مڈ پوائنٹ',
  'Candle open (or wick extreme) to far extreme, plus 50% Mean Threshold of the body':
    'کینڈل اوپن (یا وِک کنارہ) سے دور کا سرا، اور باڈی کا 50% مین تھریشولڈ',
  'Violated OB body/open boundary and 50% Mean Threshold acting as flipped S/R':
    'ٹوٹے ہوئے OB کی باڈی/اوپن حد اور 50% مین تھریشولڈ جو پلٹی ہوئی سپورٹ/ریزسٹنس بنے',
  'Flipped proximal/distal borders and 50% Consequent Encroachment acting from the backside':
    'پلٹے ہوئے کنارے اور 50% CE جو پچھلی جانب سے کام کرے',
  'Origin Signal': 'ابتدائی سگنل',
  'Rapid expansion leaves no overlapping wicks between Candles 1 and 3':
    'تیز پھیلاؤ کینڈل 1 اور 3 کی وِکس کے درمیان اوورلیپ نہ چھوڑے',
  'Displacement move breaks market structure (BOS/MSS) away from the opposing candle':
    'ڈسپلیسمنٹ حرکت مخالف کینڈل سے دور جا کر مارکیٹ اسٹرکچر (BOS/MSS) توڑے',
  'External liquidity sweep followed by displacement breaking the opposing swing/OB':
    'بیرونی لیکویڈیٹی سویپ کے بعد ڈسپلیسمنٹ مخالف سوئنگ/OB کو توڑے',
  'Strong candle-body close completely past the far boundary of the original FVG':
    'مضبوط کینڈل باڈی اصل FVG کی دور کی حد کے پار مکمل بند ہو',
  'Invalidation / Failure Rule': 'ناکامی / منسوخی کا اصول',
  'Candle body closes cleanly past the distal boundary—converting it into an IFVG candidate':
    'کینڈل باڈی دور کی حد کے پار صاف بند ہو—جس سے یہ IFVG امیدوار بن جائے',
  'Candle body closes cleanly past the OB extreme—converting it into a Breaker (if swept) or Mitigation Block':
    'کینڈل باڈی OB کے سرے کے پار بند ہو—جو اسے بریکر (سویپ پر) یا مٹیگیشن بلاک میں بدل دے',
  'Candle body closes back beyond the swept swing extreme or invalidates the displacement low/high':
    'کینڈل باڈی سویپ شدہ سوئنگ سرے کے پار واپس بند ہو یا ڈسپلیسمنٹ لو/ہائی توڑ دے',
  'Candle body closes back across the inverted gap, restoring prior direction':
    'کینڈل باڈی پلٹے ہوئے خلا کے پار واپس بند ہو کر پرانی سمت بحال کر دے',
  'Best Regime Fit': 'بہترین مارکیٹ ریجیم',
  'Strong trend continuation pullbacks and rapid intraday expansion legs':
    'مضبوط ٹرینڈ تسلسل کے پل بیکس اور تیز انٹراڈے توسیعی حرکات',
  'Deep pullbacks to structural origins and HTF swing-range reactions':
    'ساختی ابتدا تک گہرے پل بیکس اور HTF سوئنگ رینج کے ردِعمل',
  'Post-sweep reversals, New York/London session traps, and Unicorn overlaps':
    'سویپ کے بعد ریورسلز، نیویارک/لندن سیشن ٹریپس اور یونیکورن اوورلیپس',
  'Sharp momentum shifts (CISD/MSS) where price slices straight through a prior imbalance':
    'تیز مومینٹم تبدیلی (CISD/MSS) جہاں قیمت پچھلے عدم توازن کو چیر کر گزرے',
  'Notice how each array measures a different part of the move. An FVG often forms higher up (or lower down) inside the fast middle of a displacement leg, so price can tag an FVG on a shallow pullback without ever reaching the deeper Order Block. Conversely, when momentum cools, price frequently trades past a shallow FVG to test the deeper OB or a previously broken Breaker.':
    'غور کریں کہ ہر ایرے حرکت کے ایک مختلف حصے کی پیمائش کرتا ہے۔ FVG عموماً ڈسپلیسمنٹ کے تیز درمیانی حصے میں بنتا ہے، اس لیے قیمت ہلکے پل بیک میں FVG کو چھو کر گہرے آرڈر بلاک تک پہنچے بغیر پلٹ سکتی ہے۔ اس کے برعکس رفتار کم ہونے پر قیمت ہلکے FVG سے گزر کر گہرے OB یا پرانے بریکر کو ٹیسٹ کر سکتی ہے۔',

  // Section 3
  'Location First: Dealing Range Equilibrium (50%) & HTF > LTF Hierarchy':
    'پہلے مقام: ڈیلنگ رینج توازن (50%) اور HTF > LTF درجہ بندی',
  'Beginners ask which array shape works best; experienced analysts ask where the array sits. Before choosing between an FVG, Order Block, Breaker, or IFVG, map the active dealing range from its structural swing low to swing high and divide it at the 50% equilibrium: Equilibrium = (RangeLow + RangeHigh) / 2. Every candidate below 50% sits in Discount; every candidate above 50% sits in Premium.':
    'نئے ٹریڈرز پوچھتے ہیں کہ کون سی شکل بہترین ہے؛ تجربہ کار تجزیہ کار پوچھتے ہیں کہ وہ ایرے کہاں واقع ہے۔ کسی بھی ایرے کا انتخاب کرنے سے پہلے فعال ڈیلنگ رینج کو سوئنگ لو سے سوئنگ ہائی تک ناپیں اور 50% توازن پر تقسیم کریں: Equilibrium = (RangeLow + RangeHigh) / 2۔ 50% سے نیچے ہر امیدوار ڈسکاؤنٹ میں اور 50% سے اوپر پریمیم میں ہوتا ہے۔',
  'Worked Synthetic Range Example: Suppose an index futures swing runs from RangeLow = 100.00 to RangeHigh = 104.00. Its 50% equilibrium is 102.00. A clean bullish FVG sitting between 102.80 and 103.20 lies at 75% of the range (deep Premium)—making it an awkward place to initiate a fresh long despite looking tidy on a 1-minute chart. Meanwhile, a bullish Order Block at 100.60–101.00 sits at 20% of the range (Discount), aligned with buying lower inside the swing.':
    'عملی فرضی رینج مثال: فرض کریں ایک سوئنگ RangeLow = 100.00 سے RangeHigh = 104.00 تک ہے۔ اس کا 50% توازن 102.00 ہے۔ 102.80 اور 103.20 کے درمیان صاف بُلش FVG رینج کے 75% (گہرے پریمیم) پر ہے—جو 1 منٹ چارٹ پر اچھا لگنے کے باوجود نئی لانگ کے لیے نامناسب جگہ ہے۔ جبکہ 100.60–101.00 پر بُلش آرڈر بلاک 20% (ڈسکاؤنٹ) پر واقع ہے۔',
  'HTF > LTF Priority Rule: A pristine lower-timeframe (LTF) FVG or Order Block sitting directly inside an opposing unmitigated higher-timeframe (HTF) Breaker or Premium/Discount OB is subordinate to the HTF level. Always check Daily/4H/1H dealing ranges before grading 5-minute or 1-minute arrays.':
    'HTF > LTF ترجیحی اصول: اگر کوئی صاف لوئر ٹائم فریم FVG یا OB کسی مخالف غیر مٹیگیٹڈ ہائر ٹائم فریم بریکر یا OB کے اندر واقع ہو تو HTF سطح غالب رہتی ہے۔ 5 منٹ یا 1 منٹ ایریز دیکھنے سے پہلے ہمیشہ ڈیلی/4H/1H رینجز چیک کریں۔',
  'Filter 1 (HTF Narrative): Identify the active HTF draw on liquidity and whether current price is reacting off an HTF Premium or Discount array.':
    'فلٹر 1 (HTF بیانیہ): فعال HTF لیکویڈیٹی ہدف اور یہ طے کریں کہ قیمت کس HTF پریمیم یا ڈسکاؤنٹ ایرے سے ردِعمل دے رہی ہے۔',
  'Filter 2 (50% Equilibrium): Restrict fresh bullish continuation entries to Discount (< 50%) and bearish continuation entries to Premium (> 50%).':
    'فلٹر 2 (50% توازن): تازہ بُلش تسلسل کو ڈسکاؤنٹ (< 50%) اور بیئرش تسلسل کو پریمیم (> 50%) تک محدود رکھیں۔',
  'Filter 3 (Array Selection): Only after location passes do you grade whether price is offering a fresh FVG, an origin OB, a Breaker, or an IFVG.':
    'فلٹر 3 (ایرے انتخاب): مقام کی شرط پوری ہونے کے بعد ہی طے کریں کہ آیا قیمت تازہ FVG، ابتدائی OB، بریکر یا IFVG پیش کر رہی ہے۔',

  // Section 4
  'Fresh Arrays vs. Failed-Role Reversal Arrays (OB -> Breaker & FVG -> IFVG Evolution)':
    'تازہ ایریز بمقابلہ ناکام کردار والے ریورسل ایریز (OB -> بریکر اور FVG -> IFVG ارتقا)',
  'Market regimes transition continuously between continuation and reversal, and PD arrays evolve along with them. Rather than viewing Breakers and IFVGs as exotic separate indicators, recognize them as the exact same price zones after a structural violation forces a polarity flip. When an active support array fails by candle-body close, it becomes a candidate resistance boundary on the retest—and vice versa.':
    'مارکیٹ تسلسل اور ریورسل کے درمیان مسلسل بدلتی رہتی ہے اور PD ایریز بھی اسی کے ساتھ بدلتے ہیں۔ بریکر اور IFVG کو الگ انڈیکیٹر سمجھنے کے بجائے یہ پہچانیں کہ یہ وہی پرائس زونز ہیں جن کا کردار ساختی بریک کے بعد پلٹ چکا ہوتا ہے۔ جب کوئی سپورٹ ایرے کینڈل باڈی کلوز سے ناکام ہو تو وہ ری ٹیسٹ پر ریزسٹنس بن جاتا ہے۔',
  'Transition Path': 'تبدیلی کا راستہ',
  'Starting Array': 'ابتدائی ایرے',
  'Triggering Violation Event': 'بریک کرنے والا واقعہ',
  'Resulting Flipped Array': 'حاصل شدہ پلٹا ہوا ایرے',
  'Critical Distinction': 'اہم فرق',
  'Bullish OB -> Bearish Breaker': 'بُلش OB -> بیئرش بریکر',
  'Last down-candle supporting an upswing': 'اوپری سوئنگ کو سہارا دینے والی آخری سرخ کینڈل',
  'Price sweeps above an external high, then displaces down and closes below the OB low':
    'قیمت بیرونی ہائی سے اوپر سویپ کرے، پھر نیچے ڈسپلیس کر کے OB لو کے نیچے بند ہو',
  'Bearish Breaker Block acting as overhead resistance': 'بیئرش بریکر بلاک جو اوپر سے ریزسٹنس بنے',
  'Requires an external sweep before the break; without a sweep, it is a Mitigation Block':
    'بریک سے پہلے بیرونی سویپ ضروری ہے؛ سویپ کے بغیر یہ مٹیگیشن بلاک کہلاتا ہے',
  'Bearish OB -> Bullish Breaker': 'بیئرش OB -> بُلش بریکر',
  'Last up-candle capping a downswing': 'نچلی سوئنگ کو روکنے والی آخری سبز کینڈل',
  'Price sweeps below an external low, then displaces up and closes above the OB high':
    'قیمت بیرونی لو سے نیچے سویپ کرے، پھر اوپر ڈسپلیس کر کے OB ہائی کے اوپر بند ہو',
  'Bullish Breaker Block acting as underlying support': 'بُلش بریکر بلاک جو نیچے سے سپورٹ بنے',
  'Wick spikes alone do not validate the flip—wait for a body close beyond the OB':
    'صرف وِک کا نکلنا پلٹ کی تصدیق نہیں کرتا—OB کے پار کینڈل باڈی کلوز کا انتظار کریں',
  'Bullish FVG -> Bearish IFVG': 'بُلش FVG -> بیئرش IFVG',
  '3-candle upward imbalance expected to hold': '3 کینڈل اوپری عدم توازن جس کے برقرار رہنے کی توقع ہو',
  'Sellers drive a candle body cleanly below the FVG low instead of bouncing':
    'فروخت کنندگان باؤنس کے بجائے کینڈل باڈی کو FVG لو کے نیچے صاف بند کر دیں',
  'Bearish IFVG capping retests from underneath': 'بیئرش IFVG جو نیچے سے ری ٹیسٹس کو روکے',
  'Often signals an immediate Change in State of Delivery (CISD) after a sweep':
    'اکثر سویپ کے بعد فوری Change in State of Delivery (CISD) کا اشارہ دیتا ہے',
  'Bearish FVG -> Bullish IFVG': 'بیئرش FVG -> بُلش IFVG',
  '3-candle downward imbalance expected to cap price': '3 کینڈل نچلا عدم توازن جو قیمت روکنے کی توقع رکھے',
  'Buyers close a candle body cleanly above the FVG high':
    'خریدار کینڈل باڈی کو FVG ہائی کے اوپر صاف بند کر دیں',
  'Bullish IFVG supporting shallow pullbacks': 'بُلش IFVG جو ہلکے پل بیکس کو سہارا دے',
  'Useful when fast reversals leave no clean lower OB retest before moving away':
    'اس وقت مفید جب تیز ریورسلز نچلے OB ری ٹیسٹ کے بغیر آگے نکل جائیں',
  'Explore the interactive 3D Motion Study stage and the dual-path evolution diagram below to compare an intact OB + FVG nest against a swept Breaker flip and an IFVG polarity reversal across time.':
    'نیچے دیے گئے انٹرایکٹو 3D موشن اسٹڈی اسٹیج اور ارتقائی خاکے میں دیکھیں کہ سلامت OB + FVG زون کس طرح سویپ شدہ بریکر پلٹ اور IFVG ریورسل سے مختلف ہوتا ہے۔',

  // Section 5
  'Nested Confluence & Overlap Interval Math (Unicorn & OB+FVG Without Double-Counting)':
    'نیسٹڈ کنفلوئنس اور اوورلیپ انٹرول حساب (یونیکورن اور OB+FVG دوگنی گنتی کے بغیر)',
  'On real charts, PD arrays frequently overlap. Two combinations draw special attention: an Order Block containing a nested FVG on the origin impulse leg, and the Unicorn configuration where a Breaker Block overlaps an FVG created during the reversal displacement leg. Mathematically, the intersecting execution zone between Zone A [lowA, highA] and Zone B [lowB, highB] is the overlap interval [max(lowA, lowB), min(highA, highB)], valid whenever min(highA, highB) exceeds max(lowA, lowB).':
    'حقیقی چارٹس پر PD ایریز اکثر اوورلیپ ہوتے ہیں۔ دو امتزاج خاص توجہ پاتے ہیں: ابتدائی امپلس پر OB کے اندر FVG، اور یونیکورن جہاں ریورسل ڈسپلیسمنٹ میں بریکر بلاک اور FVG مشترک ہوں۔ ریاضیاتی طور پر زون A اور زون B کا مشترک حصہ [max(lowA, lowB), min(highA, highB)] ہوتا ہے۔',
  'Worked Overlap Calculation (Synthetic Prices): Suppose a Bullish Breaker spans 100.20 to 100.80 (width 0.60), and the displacement FVG formed on the reversal leg spans 100.35 to 100.95 (width 0.60). The exact intersection is [max(100.20, 100.35), min(100.80, 100.95)] = [100.35, 100.80], with width 0.45 and midpoint 100.575. That intersection covers 75.0% of the Breaker height and 75.0% of the FVG height—narrowing the area of interest without altering stop placement beyond the structural sweep low.':
    'عملی اوورلیپ حساب (فرضی قیمتیں): فرض کریں بُلش بریکر 100.20 سے 100.80 (چوڑائی 0.60) اور ریورسل FVG 100.35 سے 100.95 (چوڑائی 0.60) پر ہے۔ مشترک انٹرول [100.35, 100.80] بنتا ہے جس کی چوڑائی 0.45 اور مڈ پوائنٹ 100.575 ہے۔ یہ مشترکہ پٹی زون کو تنگ کرتی ہے جبکہ اسٹاپ کی جگہ سوئنگ لو کے پار برقرار رہتی ہے۔',
  "Statistical Hygiene Warning — Never Double-Count Correlated Labels: Because a Unicorn Breaker and its displacement FVG often emerge from the exact same burst of buying or selling candles, they are not two independent statistical trials. Treating 'Breaker + FVG + LTF MSS' from a single price leg as three unrelated confirmations creates false confidence and encourages oversized position risk.":
    'شماریاتی احتیاط — باہم مربوط لیبلز کو دوگنا نہ گنیں: چونکہ یونیکورن بریکر اور اس کا FVG اکثر ایک ہی کینڈل حرکت سے بنتے ہیں، اس لیے یہ دو آزاد شماریاتی ثبوت نہیں ہیں۔ ایک ہی حرکت کے تین ناموں کو تین الگ تصدیقیں سمجھنا جھوٹا اعتماد اور زیادہ رسک پیدا کرتا ہے۔',
  'What Overlap Actually Accomplishes: It tightens a wide structural block into a narrower price band (such as the shared 0.45-point band above) for cleaner limit-order or stop-distance sizing.':
    'اوورلیپ کا اصل فائدہ: یہ ایک وسیع ساختی بلاک کو تنگ پرائس پٹی (مثلاً اوپر 0.45 پوائنٹ) میں سمیٹ کر لمٹ آرڈر یا اسٹاپ فاصلہ صاف بناتا ہے۔',
  'What Overlap Does Not Do: It never guarantees a hold, and it does not multiply independent evidence when both zones come from one impulse.':
    'اوورلیپ کیا نہیں کرتا: یہ کبھی ہولڈ کی ضمانت نہیں دیتا اور ایک ہی امپلس سے بننے پر آزاد ثبوت کو دوگنا نہیں کرتا۔',
  'Invalidation Discipline: Even inside a Unicorn overlap, structural invalidation still sits beyond the swept swing extreme—not inside the 1-tick edge of the narrower gap.':
    'منسوخی کا نظم: یونیکورن اوورلیپ میں بھی ساختی اسٹاپ سویپ شدہ سوئنگ سرے کے پار ہی رہتا ہے—تنگ گیپ کے کنارے پر نہیں۔',

  // Section 6
  'Sequential Array Selection & Market-Regime Matching':
    'مرحلہ وار ایرے انتخاب اور مارکیٹ ریجیم کی مطابقت',
  'Choosing which PD array to prioritize depends heavily on the active market regime. In a clean trend expansion, shallow Fair Value Gaps often absorb pullbacks rapidly while deep Order Blocks remain untouched until a deeper corrective leg develops. After an external liquidity sweep at a session high or low, Breakers and IFVGs provide faster structural feedback because an opposing reference has already been broken.':
    'کون سے PD ایرے کو ترجیح دی جائے اس کا انحصار موجودہ مارکیٹ ریجیم پر ہے۔ صاف ٹرینڈ توسیع میں ہلکے FVGs فوری پل بیکس سنبھال لیتے ہیں جبکہ گہرے OBs غیر چھوئے رہتے ہیں۔ سیشن ہائی/لو کے بیرونی سویپ کے بعد بریکر اور IFVG تیز ساختی ردِعمل دیتے ہیں کیونکہ ایک مخالف حوالہ ٹوٹ چکا ہوتا ہے۔',
  'Market Regime': 'مارکیٹ ریجیم',
  'Primary Array Choice': 'بنیادی ایرے انتخاب',
  'Secondary / Refining Tool': 'ثانوی / نکھارنے والا اوزار',
  'Arrays to Skip or De-Prioritize': 'نظرانداز یا کم ترجیح ایریز',
  'Strong Trend Continuation': 'مضبوط ٹرینڈ تسلسل',
  'Fresh FVG (watch 50% CE) in Discount/Premium': 'ڈسکاؤنٹ/پریمیم میں تازہ FVG (50% CE دیکھیں)',
  'Origin Order Block when retracement deepens past the FVG':
    'جب پل بیک FVG سے گہرا ہو تو ابتدائی آرڈر بلاک',
  'Counter-trend Breakers or speculative IFVGs fighting the intact HTF swing':
    'سلامت HTF سوئنگ کے خلاف کاؤنٹر ٹرینڈ بریکرز یا قیاسی IFVGs',
  'Post-Sweep Liquidity Reversal': 'سویپ کے بعد لیکویڈیٹی ریورسل',
  'Breaker Block (or Unicorn overlap with FVG)': 'بریکر بلاک (یا FVG کے ساتھ یونیکورن اوورلیپ)',
  'IFVG when price slices cleanly through the prior trend FVG':
    'جب قیمت پچھلے ٹرینڈ FVG کو صاف چیر کر گزرے تو IFVG',
  'Stale continuation OBs on the trapped side of the sweep':
    'سویپ کی پھنسی ہوئی سمت پر پرانے تسلسل OBs',
  'Tight Consolidation / Range-Chop': 'تنگ کنسولیڈیشن / رینج چاپ',
  'None inside the interior range—stand aside': 'اندرونی رینج میں کوئی نہیں—کنارے رہیں',
  'Mark external range highs/lows as liquidity triggers only':
    'صرف بیرونی رینج ہائیز/لوز کو لیکویڈیٹی ٹرگرز کے طور پر نشان زد کریں',
  'Mid-range FVGs and OBs between 40% and 60% equilibrium':
    '40% سے 60% توازن کے درمیان وسطِ رینج FVGs اور OBs',
  'Walk through the 4-stage interactive selector below to see how an analyst moves sequentially from HTF dealing range -> liquidity/impulse event -> candidate array selection -> invalidation boundary.':
    'نیچے 4 مرحلوں کے انٹرایکٹو سمیولیٹر میں دیکھیں کہ تجزیہ کار HTF ڈیلنگ رینج سے شروع کر کے لیکویڈیٹی واقعہ، ایرے انتخاب اور منسوخی حد تک کیسے پہنچتا ہے۔',

  // Section 7
  'Interactive PD Array Selector & Dealing-Range Overlap Calculator':
    'انٹرایکٹو PD ایرے سلیکٹر اور ڈیلنگ رینج اوورلیپ کیلکولیٹر',
  'Use the interactive calculator below to test any synthetic or historical swing range. Enter the Dealing Range Low and High, select your directional bias and market regime, toggle whether higher-timeframe (HTF) structure agrees, and adjust Zone A and Zone B prices. The calculator computes the exact 50% Equilibrium, Discount vs. Premium classification, intersection interval [max(lowA, lowB), min(highA, highB)], shared height percentage, and regime-matched selection guidance.':
    'کسی بھی فرضی یا تاریخی سوئنگ رینج کو جانچنے کے لیے نیچے کیلکولیٹر استعمال کریں۔ ڈیلنگ رینج لو اور ہائی، سمتی بائس، مارکیٹ ریجیم، HTF مطابقت اور زون A و B کی قیمتیں درج کریں تاکہ 50% توازن، ڈسکاؤنٹ/پریمیم درجہ بندی، اوورلیپ انٹرول اور رہنمائی حاصل ہو۔',

  // Section 8
  'Mitigation Decay, Multi-Array Clutter & Common Beginner Traps':
    'مٹیگیشن کا زوال، کثیر ایرے الجھاؤ اور عام ابتدائی غلطیاں',
  'A fresh, unmitigated PD array behaves differently from one that price has already visited two or three times. Each retest consumes resting liquidity or rebalances the prior price void; by the third touch, the zone is often weakened and vulnerable to a sweep or structural breakdown. Prioritize the first clean return into an unmitigated array over recycled boxes.':
    'تازہ اور غیر مٹیگیٹڈ PD ایرے کا برتاؤ اُس زون سے مختلف ہوتا ہے جسے قیمت دو یا تین بار پہلے ہی چھو چکی ہو۔ ہر ری ٹیسٹ دستیاب لیکویڈیٹی استعمال یا خلا کو پُر کر دیتا ہے؛ تیسرے ٹچ تک زون عموماً کمزور ہو چکا ہوتا ہے۔',
  'Trap 1 — Mistaking Wicks for Breakers/IFVGs: A brief wick poke beyond an OB or FVG boundary is a liquidity probe, not a structural flip. Require a clear candle-body close past the far edge before flipping bias.':
    'غلطی 1 — وِکس کو بریکر/IFVG سمجھنا: OB یا FVG حد سے وِک کا معمولی نکلنا محض لیکویڈیٹی ٹیسٹ ہے، ساختی پلٹ نہیں۔ بائس پلٹنے سے پہلے صاف کینڈل باڈی کلوز کا انتظار کریں۔',
  'Trap 2 — Multi-Array Box Clutter: Drawing twelve overlapping OBs, FVGs, and Breakers across five timeframes obscures price action and creates paralysis. Limit active chart annotations to the HTF dealing range plus one execution-timeframe POI.':
    'غلطی 2 — چارٹ پر ڈبوں کا انبار: پانچ ٹائم فریمز پر درجنوں اوورلیپ باکسز بنانے سے پرائس ایکشن دھندلا جاتا ہے۔ صرف HTF ڈیلنگ رینج اور ایک ایگزیکیوشن POI تک محدود رہیں۔',
  'Trap 3 — Ignoring Equilibrium: Buying a textbook 5-minute bullish FVG sitting at 82% of the 4-hour range puts you in deep Premium directly below potential sellers.':
    'غلطی 3 — توازن کو نظرانداز کرنا: 4 گھنٹے کی رینج کے 82% پر موجود 5 منٹ کا صاف بُلش FVG خریدنا آپ کو گہرے پریمیم میں فروخت کنندگان کے بالکل نیچے لا کھڑا کرتا ہے۔',
  'Trap 4 — Trading Mid-Range Consolidation: Inside tight sideways ranges, minor FVGs and OBs get sliced in both directions until an external swing high or low is swept.':
    'غلطی 4 — وسطِ رینج کنسولیڈیشن میں ٹریڈنگ: تنگ سائیڈ ویز رینج کے اندر چھوٹے FVGs اور OBs دونوں طرف بار بار کٹتے رہتے ہیں جب تک بیرونی سوئنگ سویپ نہ ہو جائے۔',

  // Section 9 & FAQs
  'Pre-Execution Array Selection Checklist & Frequently Asked Questions':
    'ایگزیکیوشن سے پہلے ایرے انتخاب چیک لسٹ اور اکثر پوچھے گئے سوالات',
  'Before acting on any FVG, Order Block, Breaker, or IFVG, run through the six mechanical gates below and review the most commonly searched questions comparing PD arrays.':
    'کسی بھی FVG، آرڈر بلاک، بریکر یا IFVG پر عمل کرنے سے پہلے نیچے دیے گئے چھ مکینیکل نکات جانچیں اور عام پوچھے جانے والے سوالات پڑھیں۔',
  'Which PD array is best overall: FVG, Order Block, Breaker, or IFVG?':
    'مجموعی طور پر کون سا PD ایرے بہترین ہے: FVG، آرڈر بلاک، بریکر یا IFVG؟',
  'No single PD array is universally best across all conditions. Fresh FVGs and Order Blocks suit intact trend continuations in Discount or Premium, while Breakers and IFVGs suit reversal legs following a liquidity sweep and candle-body break. Context—HTF bias and dealing-range location—matters more than the label alone.':
    'کوئی ایک PD ایرے ہر صورتحال میں بہترین نہیں ہوتا۔ تازہ FVGs اور آرڈر بلاکس ڈسکاؤنٹ یا پریمیم میں ٹرینڈ تسلسل کے لیے موزوں ہیں، جبکہ بریکرز اور IFVGs لیکویڈیٹی سویپ اور کینڈل باڈی بریک کے بعد ریورسل کے لیے بہتر ہیں۔ سیاق و سباق (HTF بائس اور رینج مقام) محض لیبل سے زیادہ اہم ہے۔',
  'What is the main difference between an Order Block and a Fair Value Gap?':
    'آرڈر بلاک اور فیئر ویلیو گیپ میں بنیادی فرق کیا ہے؟',
  'An Order Block is the last opposing candle (or tight cluster) right before a displacement move that breaks structure, whereas a Fair Value Gap is a 3-candle price imbalance void created during that fast expansion. An OB marks the origin of the push; an FVG marks the inefficient gap left behind.':
    'آرڈر بلاک اسٹرکچر توڑنے والی ڈسپلیسمنٹ سے فوراً پہلے کی آخری مخالف کینڈل ہے، جبکہ فیئر ویلیو گیپ اس تیز حرکت کے دوران بننے والا 3 کینڈل کا غیر متوازن خلا ہے۔ OB دھکے کی ابتدا اور FVG پیچھے رہ جانے والا خلا ظاہر کرتا ہے۔',
  'How is a Breaker Block different from an Order Block?':
    'بریکر بلاک آرڈر بلاک سے کیسے مختلف ہے؟',
  'A Breaker Block is a failed Order Block that price swept past an external swing and then broke through with a candle-body close. Instead of defending its original direction, the broken OB flips polarity—former support acts as resistance, or former resistance acts as support.':
    'بریکر بلاک ایک ناکام آرڈر بلاک ہے جسے قیمت بیرونی سوئنگ سویپ کے بعد کینڈل باڈی کلوز سے توڑ دیتی ہے۔ اصل سمت کا دفاع کرنے کے بجائے ٹوٹا ہوا OB اپنا کردار پلٹ لیتا ہے—پہلی سپورٹ ریزسٹنس یا پہلی ریزسٹنس سپورٹ بن جاتی ہے۔',
  'What is the difference between a Breaker Block and an Inverse FVG (IFVG)?':
    'بریکر بلاک اور انورس FVG (IFVG) میں کیا فرق ہے؟',
  'A Breaker Block comes from a violated Order Block (opposing candle origin), usually following an external liquidity sweep and Market Structure Shift. An IFVG comes from a violated 3-candle Fair Value Gap after a candle body closes cleanly through it, flipping the gap from magnet/support into resistance (or vice versa).':
    'بریکر بلاک ٹوٹے ہوئے آرڈر بلاک سے بنتا ہے، عموماً بیرونی لیکویڈیٹی سویپ اور مارکیٹ اسٹرکچر شفٹ کے بعد۔ جبکہ IFVG ٹوٹے ہوئے 3 کینڈل فیئر ویلیو گیپ سے بنتا ہے جب کینڈل باڈی اس کے آر پار بند ہو کر اس کا کردار پلٹ دے۔',
  'Do I need a candle-body close to confirm a Breaker or IFVG?':
    'کیا بریکر یا IFVG کی تصدیق کے لیے کینڈل باڈی کلوز ضروری ہے؟',
  'Yes, under strict OHLC validation rules. A wick spike through an Order Block or FVG without a candle body closing beyond the far boundary is commonly just a liquidity sweep or retest rather than a confirmed role reversal.':
    'جی ہاں، سخت OHLC اصولوں کے تحت۔ کینڈل باڈی کے پار بند ہوئے بغیر محض وِک کا گزرنا عموماً لیکویڈیٹی سویپ یا ری ٹیسٹ ہوتا ہے، تصدیق شدہ کردار تبدیلی نہیں۔',
  'What is the ICT Unicorn setup?': 'ICT یونیکورن سیٹ اپ کیا ہے؟',
  'The Unicorn setup refers to the price overlap between a Breaker Block and a Fair Value Gap formed on the same reversal displacement leg. The overlapping interval narrows the execution zone, though both labels derive from the same impulse move and do not guarantee a hold.':
    'یونیکورن سیٹ اپ سے مراد ایک ہی ریورسل ڈسپلیسمنٹ حرکت میں بریکر بلاک اور فیئر ویلیو گیپ کا پرائس اوورلیپ ہے۔ مشترک انٹرول ایگزیکیوشن زون کو تنگ کرتا ہے، تاہم دونوں لیبل ایک ہی حرکت سے نکلتے ہیں اور ہولڈ کی ضمانت نہیں دیتے۔',
  'Why does Premium and Discount matter more than the PD array type?':
    'PD ایرے کی قسم سے زیادہ پریمیم اور ڈسکاؤنٹ کیوں اہم ہیں؟',
  'Because location governs risk-to-reward and directional alignment within the swing. Buying a bullish FVG or OB above the 50% equilibrium (Premium) means buying expensive price near resistance, whereas waiting for Discount (< 50%) aligns the array with buying low inside the dealing range.':
    'کیونکہ مقام سوئنگ کے اندر رسک ٹو ریوارڈ اور سمتی مطابقت طے کرتا ہے۔ 50% توازن سے اوپر (پریمیم) بُلش FVG یا OB خریدنا مہنگی قیمت پر خریداری ہے، جبکہ ڈسکاؤنٹ (< 50%) کا انتظار سستی سطح پر انٹری سے ہم آہنگ ہوتا ہے۔',
  'Should I enter at an FVG or wait for the deeper Order Block below it?':
    'کیا مجھے FVG پر انٹری لینی چاہیے یا اس کے نیچے گہرے آرڈر بلاک کا انتظار کروں؟',
  'In strong momentum trends, shallow pullbacks often turn at the FVG (or its 50% Consequent Encroachment) without reaching the origin OB. In slower or deeper retracements—especially when the FVG sits near equilibrium—price frequently trades through the FVG to test a deeper Discount Order Block.':
    'تیز مومینٹم ٹرینڈ میں ہلکے پل بیکس اکثر FVG یا اس کے 50% CE سے ہی پلٹ جاتے ہیں۔ سست یا گہرے ریٹریسمنٹس میں—خصوصاً جب FVG توازن کے قریب ہو—قیمت اکثر FVG سے گزر کر گہرے ڈسکاؤنٹ آرڈر بلاک کو ٹیسٹ کرتی ہے۔',
  'Does a PD array still work after price tests it multiple times?':
    'کیا قیمت کے کئی بار ٹیسٹ کرنے کے بعد بھی PD ایرے کام کرتا ہے؟',
  'Repeated touches degrade an array. An unmitigated first return into a fresh FVG, OB, Breaker, or IFVG is generally treated as cleaner than a second or third retest, because prior visits rebalance gaps or absorb resting orders.':
    'بار بار چھونے سے ایرے کمزور ہو جاتا ہے۔ تازہ FVG، OB، بریکر یا IFVG پر پہلی غیر مٹیگیٹڈ واپسی دوسرے یا تیسرے ری ٹیسٹ سے زیادہ صاف سمجھی جاتی ہے۔',
  'Are overlapping PD arrays independent statistical confirmations?':
    'کیا اوورلیپ ہونے والے PD ایریز آزاد شماریاتی تصدیق ہیں؟',
  'No. When an Order Block, FVG, and Breaker overlap on the same price leg, they describe correlated features of the exact same bars rather than independent signals. Use overlaps to refine zone boundaries and size risk conservatively, not to double leverage.':
    'نہیں۔ جب ایک ہی حرکت پر آرڈر بلاک، FVG اور بریکر اوورلیپ ہوں تو وہ ایک ہی بارز کی باہم مربوط خصوصیات ہیں، آزاد سگنلز نہیں۔ اوورلیپ کو زون تنگ کرنے کے لیے استعمال کریں، لیوریج دوگنا کرنے کے لیے نہیں۔',

  // Visual Diagrams, Scene, Simulator, Calculator & Checklist
  'Four PD Array Archetypes on One Price Map (Synthetic Atlas)':
    'ایک پرائس میپ پر چار PD ایرے اقسام (فرضی اٹلس)',
  'Four PD array archetypes: FVG, Order Block, Breaker Block, and IFVG':
    'چار PD ایرے اقسام: FVG، آرڈر بلاک، بریکر بلاک اور IFVG',
  '1. Fresh FVG': '1. تازہ FVG',
  '3-candle price void': '3 کینڈل پرائس خلا',
  'Anchor: 50% CE': 'اینکر: 50% CE',
  '2. Order Block': '2. آرڈر بلاک',
  'Last opposing candle': 'آخری مخالف کینڈل',
  'Anchor: Open & 50% MT': 'اینکر: اوپن اور 50% MT',
  '3. Breaker Block': '3. بریکر بلاک',
  'Swept + broken OB': 'سویپ + ٹوٹا OB',
  'Role: Flipped S/R': 'کردار: پلٹا ہوا S/R',
  '4. Inverse FVG': '4. انورس FVG',
  'Violated FVG flipped': 'ٹوٹا ہوا پلٹا FVG',
  'Trigger: Body close': 'ٹرگر: باڈی کلوز',
  'All four PD arrays map segments of OHLC price legs: FVG and OB mark fresh continuation zones, whereas Breaker and IFVG mark broken zones whose directional role has inverted.':
    'چاروں PD ایریز OHLC حرکت کے حصے دکھاتے ہیں: FVG اور OB تازہ تسلسل زونز ہیں جبکہ بریکر اور IFVG ٹوٹے ہوئے پلٹے کردار والے زونز ہیں۔',

  'Boundary Precision: Proximal Edge, 50% Midpoint & Invalidation Line':
    'حدود کی درستی: قریبی کنارہ، 50% مڈ پوائنٹ اور منسوخی لائن',
  'Comparison of proximal edge, 50% midpoint, and invalidation boundary across PD arrays':
    'PD ایریز میں قریبی کنارے، 50% مڈ پوائنٹ اور منسوخی حد کا موازنہ',
  'Gap-Based Arrays (FVG & IFVG)': 'خلا پر مبنی ایریز (FVG اور IFVG)',
  'Proximal Edge (1st Touch)': 'قریبی کنارہ (پہلا ٹچ)',
  '50% Consequent Encroachment': '50% کونسیکوینٹ انکروچمنٹ',
  'Distal Edge (Body-Close Flip)': 'دور کا کنارہ (باڈی کلوز پلٹ)',
  'Closing past distal edge turns FVG into IFVG':
    'دور کے کنارے کے پار کلوز FVG کو IFVG میں بدل دیتا ہے',
  'Candle-Based Arrays (OB & Breaker)': 'کینڈل پر مبنی ایریز (OB اور بریکر)',
  'Candle Open / High Border': 'کینڈل اوپن / ہائی سرحد',
  '50% Mean Threshold': '50% مین تھریشولڈ',
  'Far Extreme (Sweep / Flip)': 'دور کا سرا (سویپ / پلٹ)',
  'Sweep + body close past OB flips it into Breaker':
    'سویپ + OB کے پار باڈی کلوز اسے بریکر میں بدل دیتا ہے',
  'Every PD array pairs a first-touch boundary, an interior 50% midpoint (CE for gaps, Mean Threshold for blocks), and a distal invalidation edge governed by candle-body closes.':
    'ہر PD ایرے میں پہلی ٹچ سرحد، اندرونی 50% مڈ پوائنٹ اور کینڈل باڈی کلوز سے طے ہونے والا منسوخی کنارہ ہوتا ہے۔',

  'Structural Evolution: Fresh Array -> Body-Close Break -> Flipped Array':
    'ساختی ارتقا: تازہ ایرے -> باڈی کلوز بریک -> پلٹا ہوا ایرے',
  'Evolution paths from Order Block to Breaker and from FVG to Inverse FVG':
    'آرڈر بلاک سے بریکر اور FVG سے انورس FVG کا ارتقائی راستہ',
  'Fresh Bearish OB': 'تازہ بیئرش OB',
  'Up-candle before drop': 'گراوٹ سے پہلے سبز کینڈل',
  'Sweep + Body Close': 'سویپ + باڈی کلوز',
  'Low swept; body closes above': 'لو سویپ؛ باڈی اوپر بند',
  'Bullish Breaker Block': 'بُلش بریکر بلاک',
  'Retested from above as support': 'اوپر سے بطور سپورٹ ری ٹیسٹ',
  'Fresh Bearish FVG': 'تازہ بیئرش FVG',
  '3-candle sell-side void': '3 کینڈل سیل سائیڈ خلا',
  'Body-Close Breach': 'باڈی کلوز بریک',
  'Candle closes cleanly past gap': 'کینڈل خلا کے پار صاف بند ہو',
  'Bullish Inverse FVG': 'بُلش انورس FVG',
  'Flipped gap caps/supports': 'پلٹا ہوا خلا سپورٹ/ریزسٹنس بنے',
  'Breakers and IFVGs are not separate species—they are invalidated Order Blocks and Fair Value Gaps whose directional role inverted after a candle-body break.':
    'بریکرز اور IFVGs الگ اقسام نہیں—یہ وہی منسوخ شدہ آرڈر بلاکس اور FVGs ہیں جن کا کردار باڈی بریک کے بعد الٹ گیا ہو۔',

  'Unicorn Overlap Interval Math (Same-Leg Precision, Not Double Evidence)':
    'یونیکورن اوورلیپ انٹرول حساب (ایک ہی حرکت کی درستی، دوگنا ثبوت نہیں)',
  'Geometric intersection between a Breaker Block and an FVG forming a Unicorn zone':
    'یونیکورن زون بنانے والے بریکر بلاک اور FVG کا جیومیٹریکل تقاطع',
  'Breaker: 100.20–100.80': 'بریکر: 100.20–100.80',
  'FVG: 100.35–100.95': 'FVG: 100.35–100.95',
  'Overlap: [100.35, 100.80]': 'اوورلیپ: [100.35, 100.80]',
  'Width 0.45 | Mid 100.575': 'چوڑائی 0.45 | وسط 100.575',
  'Synthetic example: Intersection = [max(lowA, lowB), min(highA, highB)]. Refines entry band; never doubles independent probability.':
    'فرضی مثال: تقاطع = [max(lowA, lowB), min(highA, highB)]۔ انٹری پٹی تنگ کرتا ہے، آزاد امکان دوگنا نہیں کرتا۔',
  'When a Breaker and an FVG share the same reversal leg, their overlap interval narrows the target zone—keep risk anchored beyond the structural swing extreme.':
    'جب بریکر اور FVG ایک ہی ریورسل حرکت میں مشترک ہوں تو اوورلیپ زون کو تنگ کرتا ہے—رسک ہمیشہ سوئنگ سرے کے پار رکھیں۔',

  '4-Stage PD Array Decision Simulator': '4 مرحلوں کا PD ایرے انتخاب سمیولیٹر',
  'Stage 1': 'مرحلہ 1',
  'Stage 2': 'مرحلہ 2',
  'Stage 3': 'مرحلہ 3',
  'Stage 4': 'مرحلہ 4',
  '1. HTF Bias & Dealing Range': '1. HTF بائس اور ڈیلنگ رینج',
  'Split the swing at 50% Equilibrium': 'سوئنگ کو 50% توازن پر تقسیم کریں',
  'Define RangeLow and RangeHigh on the 4H/1H leg first. Bullish candidates belong below 50% (Discount); bearish candidates belong above 50% (Premium).':
    'پہلے 4H/1H حرکت پر RangeLow اور RangeHigh طے کریں۔ بُلش امیدوار 50% سے نیچے (ڈسکاؤنٹ) اور بیئرش 50% سے اوپر (پریمیم) میں ہوتے ہیں۔',
  'Filter: Location First': 'فلٹر: پہلے مقام',
  '2. Regime & Sweep Check': '2. ریجیم اور سویپ جانچ',
  'Identify Trend Leg vs. Sweep Reversal': 'ٹرینڈ حرکت بمقابلہ سویپ ریورسل پہچانیں',
  'In an intact trend leg, prioritize fresh FVGs or origin OBs. After an external swing sweep and displacement break, shift priority to Breakers and IFVGs.':
    'سلامت ٹرینڈ میں تازہ FVGs یا ابتدائی OBs کو ترجیح دیں۔ بیرونی سویپ اور ڈسپلیسمنٹ بریک کے بعد بریکر اور IFVG کو ترجیح دیں۔',
  'Filter: Market Regime': 'فلٹر: مارکیٹ ریجیم',
  '3. Primary vs. Nested Zone': '3. بنیادی بمقابلہ نیسٹڈ زون',
  'Pick One Clean POI (Refine if Nested)': 'ایک صاف POI چنیں (نیسٹڈ ہو تو تنگ کریں)',
  'If a Breaker overlaps an FVG (Unicorn) or an OB contains an FVG, compute [max(lowA, lowB), min(highA, highB)] without doubling position risk.':
    'اگر بریکر FVG سے اوورلیپ ہو یا OB میں FVG ہو تو پوزیشن رسک دوگنا کیے بغیر [max(lowA, lowB), min(highA, highB)] نکالیں۔',
  'Filter: Precision Over Clutter': 'فلٹر: الجھاؤ پر درستی',
  '4. First Test & Invalidation': '4. پہلا ٹیسٹ اور منسوخی',
  'Grade Freshness & Body-Close Stop Line': 'تازگی اور باڈی کلوز اسٹاپ لائن جانچیں',
  'Favor the unmitigated first return over second or third retests. Define invalidation cleanly beyond the structural extreme before placing an order.':
    'دوسرے یا تیسرے ری ٹیسٹ کے بجائے پہلی غیر مٹیگیٹڈ واپسی کو ترجیح دیں اور آرڈر سے پہلے ساختی سرے کے پار منسوخی حد مقرر کریں۔',
  'Filter: Risk Hygiene': 'فلٹر: رسک نظم',
  'Follow the sequence from higher-timeframe location down to single-zone execution and invalidation—never start by hunting shapes on a 1-minute chart.':
    'ہائر ٹائم فریم مقام سے واحد زون ایگزیکیوشن اور منسوخی تک ترتیب پر عمل کریں—کبھی 1 منٹ چارٹ پر شکلیں ڈھونڈنے سے آغاز نہ کریں۔',

  // Calculator
  'Dealing-Range Location & Overlap Interval Calculator':
    'ڈیلنگ رینج مقام اور اوورلیپ انٹرول کیلکولیٹر',
  'Trend Continuation': 'ٹرینڈ تسلسل',
  'Sweep Reversal': 'سویپ ریورسل',
  'Consolidation / Chop': 'کنسولیڈیشن / چاپ',
  'Bias Direction': 'بائس کی سمت',
  'Bullish (Seek Discount)': 'بُلش (ڈسکاؤنٹ تلاش کریں)',
  'Bearish (Seek Premium)': 'بیئرش (پریمیم تلاش کریں)',
  'HTF Alignment': 'HTF مطابقت',
  'Aligned with HTF': 'HTF کے موافق',
  'Opposing HTF Zone': 'HTF زون کے مخالف',
  'Dealing Range Low': 'ڈیلنگ رینج لو',
  'Dealing Range High': 'ڈیلنگ رینج ہائی',
  'Zone A Low (e.g., Breaker/OB)': 'زون A لو (مثلاً بریکر/OB)',
  'Zone A High': 'زون A ہائی',
  'Zone B Low (e.g., FVG/IFVG)': 'زون B لو (مثلاً FVG/IFVG)',
  'Zone B High': 'زون B ہائی',
  '50% Equilibrium': '50% توازن',
  'Zone Midpoint & Half': 'زون مڈ پوائنٹ اور نصف',
  Discount: 'ڈسکاؤنٹ',
  Premium: 'پریمیم',
  Equilibrium: 'توازن',
  'Overlap Interval': 'اوورلیپ انٹرول',
  'No overlap': 'کوئی اوورلیپ نہیں',
  'Shared Height of Zone A': 'زون A کا مشترک حصہ',
  'Primary Guidance:': 'بنیادی رہنمائی:',
  'Secondary / Filter:': 'ثانوی / فلٹر:',
  'Risk Hygiene:': 'رسک احتیاط:',
  'Stand aside / Wait for HTF alignment': 'کنارے رہیں / HTF مطابقت کا انتظار کریں',
  'Mark opposing HTF PD arrays first': 'پہلے مخالف HTF PD ایریز نشان زد کریں',
  'Never promote an LTF array while price is inside an opposing unmitigated HTF zone.':
    'جب قیمت کسی مخالف غیر مٹیگیٹڈ HTF زون میں ہو تو LTF ایرے کو ترجیح نہ دیں۔',
  'Wait for retracement across 50% Equilibrium': '50% توازن کے پار واپسی کا انتظار کریں',
  'Seek Discount FVG or OB': 'ڈسکاؤنٹ FVG یا OB تلاش کریں',
  'Seek Premium FVG or OB': 'پریمیم FVG یا OB تلاش کریں',
  'Location filters the array; an array in the wrong half of the dealing range is skipped.':
    'مقام ایرے کو فلٹر کرتا ہے؛ غلط نصف میں موجود ایرے چھوڑ دیا جاتا ہے۔',
  'Fresh FVG (50% CE) or Fresh Origin OB': 'تازہ FVG (50% CE) یا تازہ ابتدائی OB',
  'OB + nested FVG on the impulse leg': 'امپلس حرکت پر OB + نیسٹڈ FVG',
  'Treat OB + nested FVG from the same leg as one refined zone, not two independent votes.':
    'ایک ہی حرکت کے OB + نیسٹڈ FVG کو دو آزاد ووٹ نہیں بلکہ ایک نکھرا ہوا زون سمجھیں۔',
  'Breaker Block (or Unicorn: Breaker + FVG)': 'بریکر بلاک (یا یونیکورن: بریکر + FVG)',
  'IFVG after body close through opposing gap': 'مخالف خلا کے پار باڈی کلوز کے بعد IFVG',
  'Confirm the sweep and body-close violation before treating an OB or FVG as flipped.':
    'OB یا FVG کو پلٹا ہوا ماننے سے پہلے سویپ اور باڈی کلوز بریک کی تصدیق کریں۔',
  'No execution array inside tight consolidation': 'تنگ کنسولیڈیشن کے اندر کوئی ایگزیکیوشن ایرے نہیں',
  'Map range highs/lows as external liquidity targets':
    'رینج ہائیز/لوز کو بیرونی لیکویڈیٹی اہداف کے طور پر نشان زد کریں',
  'Wait for a clean range sweep and displacement leg before selecting a PD array.':
    'PD ایرے چننے سے پہلے صاف رینج سویپ اور ڈسپلیسمنٹ حرکت کا انتظار کریں۔',
  'Synthetic calculator for educational geometry practice only; overlap narrows zone width without changing structural invalidation or guaranteeing future reactions.':
    'یہ فرضی کیلکولیٹر صرف تعلیمی جیومیٹری مشق کے لیے ہے؛ اوورلیپ زون کی چوڑائی کم کرتا ہے، ساختی منسوخی یا مستقبل کے ردِعمل کی ضمانت نہیں دیتا۔',

  // Checklist
  '6-Gate Pre-Execution PD Array Checklist': 'ایگزیکیوشن سے پہلے 6 نکاتی PD ایرے چیک لسٹ',
  'Confirm Higher-Timeframe (HTF) draw on liquidity before grading LTF arrays.':
    'LTF ایریز جانچنے سے پہلے ہائر ٹائم فریم لیکویڈیٹی ہدف کی تصدیق کریں۔',
  'Verify candidate midpoint sits in Discount (< 50%) for longs or Premium (> 50%) for shorts.':
    'تصدیق کریں کہ مڈ پوائنٹ لانگ کے لیے ڈسکاؤنٹ (< 50%) یا شارٹ کے لیے پریمیم (> 50%) میں ہے۔',
  'Match the array type to regime: FVG/OB for trends; Breaker/IFVG for post-sweep reversals.':
    'ایرے کو ریجیم سے ملائیں: ٹرینڈ کے لیے FVG/OB؛ سویپ کے بعد ریورسل کے لیے بریکر/IFVG۔',
  'Require a clean candle-body close—not a wick spike—to validate a Breaker or IFVG.':
    'بریکر یا IFVG کی تصدیق کے لیے وِک کے بجائے صاف کینڈل باڈی کلوز لازمی قرار دیں۔',
  'Check that the zone is unmitigated (first clean return) rather than a degraded 3rd retest.':
    'جانچیں کہ زون تیسرے کمزور ری ٹیسٹ کے بجائے پہلی صاف غیر مٹیگیٹڈ واپسی ہے۔',
  'Treat overlapping arrays (Unicorn / OB+FVG) from one impulse as one zone, never double risk.':
    'ایک ہی امپلس سے بننے والے اوورلیپ ایریز (یونیکورن / OB+FVG) کو ایک زون سمجھیں، دوگنا رسک نہیں۔',

  // 3D Scene
  '3D Motion Study: OB+FVG Nest vs. Breaker Flip vs. IFVG Reversal':
    '3D موشن اسٹڈی: OB+FVG نیسٹ بمقابلہ بریکر پلٹ بمقابلہ IFVG ریورسل',
  'OB + FVG Nest': 'OB + FVG نیسٹ',
  'Breaker Flip': 'بریکر پلٹ',
  'IFVG Reversal': 'IFVG ریورسل',
  Pause: 'روکیں',
  Play: 'چلائیں',
  Reset: 'ری سیٹ',
  '3D PD array comparison stage': '3D PD ایرے موازنہ اسٹیج',
  'Synthetic 3D bar study: switch scenarios to inspect how intact continuation zones (Emerald OB + Indigo FVG) contrast with invalidated zones that flip into Amber Breakers or Cyan IFVGs.':
    'فرضی 3D بار اسٹڈی: دیکھیں کہ سلامت تسلسل زونز (سبز OB + نیلا FVG) کس طرح پلٹے ہوئے ایمبر بریکرز یا سیان IFVGs سے مختلف ہوتے ہیں۔',

  // Related Links
  'Continue Studying PD Arrays': 'PD ایریز کا مطالعہ جاری رکھیں',
  'Fair Value Gaps (FVG) & Consequent Encroachment': 'فیئر ویلیو گیپس (FVG) اور کونسیکوینٹ انکروچمنٹ',
  'Inverse Fair Value Gaps (IFVG): Role-Reversal Imbalances':
    'انورس فیئر ویلیو گیپس (IFVG): کردار پلٹنے والے عدم توازن',
  'Order Blocks (OB) & Mitigation Mechanics': 'آرڈر بلاکس (OB) اور مٹیگیشن مکینکس',
  'Breaker Blocks: Trading Failed Order Blocks': 'بریکر بلاکس: ناکام آرڈر بلاکس کی ٹریڈنگ',
  'ICT PD Array Selection & Price Delivery Continuum':
    'ICT PD ایرے انتخاب اور پرائس ڈیلیوری تسلسل',
  'Dealing Ranges: Premium and Discount Arrays': 'ڈیلنگ رینجز: پریمیم اور ڈسکاؤنٹ ایریز',

  // Sources & Dates
  'ICT 2022 Mentorship — Episode 39 (Breaker Sequence & Fair Value Context)':
    'ICT 2022 مینٹرشپ — قسط 39 (بریکر ترتیب اور فیئر ویلیو سیاق و سباق)',
  'Consulted for the external liquidity sweep, reversal displacement, breaker reference, and FVG context. All numerical prices, interval overlaps, and schematics in this chapter are synthetic LearnSMC teaching examples.':
    'بیرونی لیکویڈیٹی سویپ، ریورسل ڈسپلیسمنٹ، بریکر حوالہ اور FVG سیاق کے لیے مشاورت کی گئی۔ اس باب کی تمام قیمتیں اور خاکے LearnSMC کی فرضی تعلیمی مثالیں ہیں۔',
  'ICT Core Month 6 — Classic Swing Trading Approach (HTF PD Array Matrix)':
    'ICT کور مہینہ 6 — کلاسک سوئنگ ٹریڈنگ انداز (HTF PD ایرے میٹرکس)',
  'Reference for higher-timeframe Premium/Discount dealing range mapping and top-down PD array hierarchy; no statistical edge or universal holding rule is claimed.':
    'ہائر ٹائم فریم پریمیم/ڈسکاؤنٹ ڈیلنگ رینج نقشہ سازی اور درجہ بندی کا حوالہ؛ کوئی شماریاتی برتری یا عالمگیر اصول دعویٰ نہیں کیا گیا۔',
  'SEC Investor.gov — Types of Orders (Market, Limit & Stop Execution Risk)':
    'SEC Investor.gov — آرڈرز کی اقسام (مارکیٹ، لمٹ اور اسٹاپ ایگزیکیوشن رسک)',
  'Primary regulatory reference for limit-order non-execution risk and stop-order slippage when trading around chart reference boundaries.':
    'چارٹ کی حدود کے گرد ٹریڈنگ کرتے وقت لمٹ آرڈر کے فِل نہ ہونے اور اسٹاپ آرڈر سلپیج کے رسک کا بنیادی ریگولیٹری حوالہ۔',
  'CFTC — Retail Forex & Futures Trading Risk Advisories':
    'CFTC — ریٹیل فاریکس اور فیوچرز ٹریڈنگ رسک ایڈوائزریز',
  'Regulatory risk framework clarifying why leveraged derivatives carry substantial risk of loss and why chart taxonomies do not ensure future outcomes.':
    'ریگولیٹری رسک فریم ورک جو واضح کرتا ہے کہ لیوریجڈ ڈیریویٹوز میں نقصان کا نمایاں خطرہ ہوتا ہے اور چارٹ اقسام مستقبل کے نتائج کی ضمانت نہیں دیتیں۔',

  // Quizzes (5 questions)
  'Which OHLC sequence transforms a bearish Order Block into a bullish Breaker Block?':
    'کون سی OHLC ترتیب بیئرش آرڈر بلاک کو بُلش بریکر بلاک میں بدل دیتی ہے؟',
  'Consider both liquidity action and candle-body validation before treating an OB as flipped.':
    'OB کو پلٹا ہوا ماننے سے پہلے لیکویڈیٹی حرکت اور کینڈل باڈی تصدیق دونوں دیکھیں۔',
  'Price sweeps below an external low, reverses upward, and closes a candle body cleanly above the bearish OB high.':
    'قیمت بیرونی لو سے نیچے سویپ کرے، اوپر پلٹے اور کینڈل باڈی بیئرش OB ہائی کے اوپر صاف بند ہو۔',
  'A single lower wick briefly touches the midpoint of the Order Block without breaking any swing.':
    'ایک نچلی وِک کسی سوئنگ کو توڑے بغیر آرڈر بلاک کے وسط کو مختصراً چھوئے۔',
  'Three consecutive inside bars print at the 50% equilibrium of a consolidation range.':
    'کنسولیڈیشن رینج کے 50% توازن پر تین مسلسل ان سائیڈ بارز بنیں۔',
  'Price gaps downward through a bullish FVG without sweeping any prior swing extreme.':
    'قیمت پچھلے سوئنگ سرے کو سویپ کیے بغیر بُلش FVG کے نیچے گیپ بنائے۔',
  'A bullish Breaker requires an external sell-side sweep followed by displacement upward that closes a candle body cleanly past the prior bearish Order Block.':
    'بُلش بریکر کے لیے بیرونی سیل سائیڈ سویپ کے بعد اوپری ڈسپلیسمنٹ درکار ہوتی ہے جو کینڈل باڈی کو پچھلے بیئرش OB کے پار بند کرے۔',

  'In a dealing range from 100.00 (low) to 104.00 (high), where does a bullish Order Block at 102.60–103.00 sit?':
    '100.00 (لو) سے 104.00 (ہائی) کی ڈیلنگ رینج میں 102.60–103.00 پر بُلش آرڈر بلاک کہاں واقع ہے؟',
  'Compute Equilibrium = (100.00 + 104.00) / 2 and classify the candidate zone midpoint.':
    'توازن = (100.00 + 104.00) / 2 نکالیں اور زون کے مڈ پوائنٹ کی درجہ بندی کریں۔',
  'In the Premium half (above 50% equilibrium at 102.00), which fails the Discount location filter for fresh longs.':
    'پریمیم نصف میں (102.00 کے 50% توازن سے اوپر)، جو تازہ لانگز کے ڈسکاؤنٹ فلٹر پر پورا نہیں اترتا۔',
  'In the Deep Discount half (below 50% equilibrium at 102.00), making it ideal for continuation longs.':
    'گہرے ڈسکاؤنٹ نصف میں (102.00 کے 50% توازن سے نیچے)، جو لانگز کے لیے مثالی ہے۔',
  'Exactly at 50% Consequent Encroachment of an Inverted FVG.':
    'بالکل انورس FVG کے 50% کونسیکوینٹ انکروچمنٹ پر۔',
  'Outside the dealing range, automatically converting the OB into a Unicorn overlap.':
    'ڈیلنگ رینج سے باہر، جو OB کو خودکار یونیکورن اوورلیپ میں بدل دے۔',
  'Equilibrium is 102.00. A zone centered at 102.80 sits at 70% of the range (Premium), so a bullish continuation entry there violates the Discount location filter.':
    'توازن 102.00 ہے۔ 102.80 پر مرکز والا زون رینج کے 70% (پریمیم) پر ہے، لہٰذا وہاں بُلش انٹری ڈسکاؤنٹ فلٹر کی خلاف ورزی کرتی ہے۔',

  'What is the exact overlap interval between a Breaker Block at [100.20, 100.80] and an FVG at [100.35, 100.95]?':
    '[100.20, 100.80] پر بریکر بلاک اور [100.35, 100.95] پر FVG کے درمیان درست اوورلیپ انٹرول کیا ہے؟',
  'Apply [max(lowA, lowB), min(highA, highB)] to define a Unicorn intersection.':
    'یونیکورن تقاطع نکالنے کے لیے [max(lowA, lowB), min(highA, highB)] لاگو کریں۔',
  '[100.35, 100.80] with a shared height of 0.45.': '[100.35, 100.80] جس کی مشترک چوڑائی 0.45 ہے۔',
  '[100.20, 100.95] covering the entire union of both zones.':
    '[100.20, 100.95] جو دونوں زونز کا پورا مجموعہ ہے۔',
  '[100.80, 100.95] because only the upper wick gap counts.':
    '[100.80, 100.95] کیونکہ صرف اوپری وِک کا خلا شمار ہوتا ہے۔',
  'There is no overlap because Breakers and FVGs cannot share price space.':
    'کوئی اوورلیپ نہیں کیونکہ بریکر اور FVG ایک پرائس جگہ میں نہیں آ سکتے۔',
  'The intersection runs from max(100.20, 100.35) = 100.35 to min(100.80, 100.95) = 100.80, giving a 0.45-wide shared zone.':
    'تقاطع max(100.20, 100.35) = 100.35 سے min(100.80, 100.95) = 100.80 تک ہے، جو 0.45 چوڑا مشترک زون بناتا ہے۔',

  'Why should an analyst avoid treating a Unicorn overlap (Breaker + FVG) as double independent confirmation?':
    'تجزیہ کار کو یونیکورن اوورلیپ (بریکر + FVG) کو دوگنی آزاد تصدیق سمجھنے سے کیوں بچنا چاہیے؟',
  'Think about how both patterns originate on the chart during a reversal.':
    'سوچیں کہ ریورسل کے دوران دونوں پیٹرن چارٹ پر کیسے جنم لیتے ہیں۔',
  'Both labels frequently emerge from the exact same displacement leg, so they refine zone boundaries rather than providing two independent statistical trials.':
    'دونوں لیبلز اکثر ایک ہی ڈسپلیسمنٹ حرکت سے نکلتے ہیں، اس لیے وہ دو آزاد شماریاتی ثبوت کے بجائے زون کی حدود تنگ کرتے ہیں۔',
  'Because Breakers and FVGs can never appear on the same timeframe.':
    'کیونکہ بریکرز اور FVGs کبھی ایک ہی ٹائم فریم پر ظاہر نہیں ہو سکتے۔',
  'Because an overlap automatically halves the structural stop-loss distance without changing risk.':
    'کیونکہ اوورلیپ رسک بدلے بغیر خودکار طریقے سے ساختی اسٹاپ لاس کا فاصلہ آدھا کر دیتا ہے۔',
  'Because IFVGs always override every higher-timeframe Breaker Block.':
    'کیونکہ IFVGs ہمیشہ ہر ہائر ٹائم فریم بریکر بلاک پر غالب رہتے ہیں۔',
  'A Unicorn Breaker and its accompanying FVG are correlated descriptions of one impulse move; overlap sharpens price precision but does not multiply independent evidence.':
    'یونیکورن بریکر اور اس کا FVG ایک ہی امپلس حرکت کی باہم مربوط وضاحتیں ہیں؛ اوورلیپ قیمت کی درستی بڑھاتا ہے، آزاد ثبوت دوگنا نہیں کرتا۔',

  'Which market regime best favors waiting on the sidelines rather than trading interior FVGs or Order Blocks?':
    'کون سا مارکیٹ ریجیم اندرونی FVGs یا آرڈر بلاکس ٹریڈ کرنے کے بجائے کنارے رہ کر انتظار کرنے کے لیے موزوں ہے؟',
  'Match PD array selection to trend continuation, post-sweep reversal, or tight range-chop.':
    'PD ایرے انتخاب کو ٹرینڈ تسلسل، سویپ ریورسل یا تنگ رینج چاپ سے ملائیں۔',
  'Tight consolidation / range-chop around the 50% equilibrium before an external high or low is swept.':
    'بیرونی ہائی یا لو سویپ ہونے سے پہلے 50% توازن کے گرد تنگ کنسولیڈیشن / رینج چاپ۔',
  'Strong trend continuation with clean Discount FVGs aligned with higher-timeframe bias.':
    'ہائر ٹائم فریم بائس کے موافق صاف ڈسکاؤنٹ FVGs کے ساتھ مضبوط ٹرینڈ تسلسل۔',
  'A post-sweep reversal where displacement closes past an opposing OB to form a Breaker.':
    'سویپ کے بعد ریورسل جہاں ڈسپلیسمنٹ مخالف OB کے پار بند ہو کر بریکر بنائے۔',
  'A sharp Change in State of Delivery (CISD) closing cleanly through a prior FVG into an IFVG.':
    'تیز CISD جو پچھلے FVG کے آر پار صاف بند ہو کر اسے IFVG میں بدلے۔',
  'Interior mid-range FVGs and OBs inside tight consolidation get cut through repeatedly; waiting for an external sweep and displacement protects against chop.':
    'تنگ کنسولیڈیشن کے اندر وسطِ رینج FVGs اور OBs بار بار کٹتے رہتے ہیں؛ بیرونی سویپ اور ڈسپلیسمنٹ کا انتظار چاپ سے بچاتا ہے۔',
  'All synthetic Dealing Range, FVG, Order Block, Breaker, IFVG, and Unicorn overlap examples are educational comparison studies, never predictive signals or proof of institutional inventory.':
    'ڈیلنگ رینج، FVG، آرڈر بلاک، بریکر، IFVG اور یونیکورن اوورلیپ کی تمام فرضی مثالیں محض تعلیمی تقابلی مطالعات ہیں، پیش گوئی کے سگنلز یا ادارہ جاتی انوینٹری کا ثبوت نہیں۔',

  // 2D PD Array Hierarchy & Role-Flip Engine (Scene replacement)
  'Interactive PD Array Hierarchy & Role-Flip Engine':
    'انٹرایکٹو PD اَرے درجہ بندی اور رول فلپ انجن',
  'Interactive PD array comparison stage': 'انٹرایکٹو PD اَرے تقابلی اسٹیج',
  'Synthetic 2D PD array study: switch scenarios to inspect how intact continuation zones (Emerald OB + Indigo FVG) contrast with invalidated zones that flip into Amber Breakers or Cyan IFVGs.':
    'فرضی 2D PD اَرے مطالعہ: یہ دیکھنے کے لیے منظرنامے بدلیں کہ برقرار تسلسل کے زونز (سبز OB + نیلا FVG) کس طرح ناکام ہو کر امبر بریکر یا سیان IFVG میں تبدیل ہوتے ہیں۔',
  'Bullish OB (100–102)': 'بُلش OB (100–102)',
  'Nested FVG (102–104)': 'نیسٹڈ FVG (102–104)',
  'Breaker Zone (104–106)': 'بریکر زون (104–106)',
  'Unicorn FVG Overlap': 'یونیکورن FVG اوورلیپ',
  'Bearish FVG → Bullish IFVG': 'بیئرش FVG ← بُلش IFVG',
  '50% CE Midpoint': '50% CE وسطی نقطہ',
  'OB': 'OB',
  'Impulse': 'تیز لہر',
  'FVG': 'FVG',
  'Retest': 'ری ٹیسٹ',
  'Expand': 'توسیع',
  'Sweep': 'سویپ',
  'MSS': 'MSS',
  'Unicorn': 'یونیکورن',
  'C1': 'C1',
  'C2': 'C2',
  'C3': 'C3',
  'CISD': 'CISD',
  'IFVG Test': 'IFVG ٹیسٹ',
  'Rally': 'اچھال',
  '1 / 4 · Down-Close OB Origin': '1 / 4 · ڈاؤن کلوز OB آغاز',
  'Final down-close candle anchors the Bullish Order Block at 100–102.':
    'آخری ڈاؤن کلوز کینڈل 100–102 پر بُلش آرڈر بلاک کی بنیاد رکھتی ہے۔',
  '2 / 4 · Displacement Prints Nested FVG': '2 / 4 · ڈسپلیسمنٹ سے نیسٹڈ FVG',
  'Rapid buying leaves a Bullish FVG (102–104) stacked directly above the OB.':
    'تیز خریداری OB کے عین اوپر بُلش FVG (102–104) چھوڑتی ہے۔',
  '3 / 4 · Pullback Into OB + FVG Nest': '3 / 4 · OB + FVG نیسٹ میں پل بیک',
  'Retracement taps the shared 102 boundary where FVG CE meets OB opening.':
    'ری ٹریسمنٹ مشترکہ 102 حد کو چھوتی ہے جہاں FVG CE اور OB اوپننگ ملتے ہیں۔',
  '4 / 4 · Continuation Expansion': '4 / 4 · تسلسل کی توسیع',
  'Buy-side flow resumes from the nested PD array toward opposing liquidity.':
    'نیسٹڈ PD اَرے سے خریداری دوبارہ شروع ہو کر مخالف لیکویڈیٹی کی طرف بڑھتی ہے۔',
  '1 / 4 · Prior Low Sweep': '1 / 4 · پچھلے لو کا سویپ',
  'Price sweeps sell-side liquidity beneath the prior swing low.':
    'قیمت پچھلے سوئنگ لو کے نیچے سیل سائیڈ لیکویڈیٹی سویپ کرتی ہے۔',
  '2 / 4 · Displacement Breaks Failed OB': '2 / 4 · ڈسپلیسمنٹ ناکام OB توڑتی ہے',
  'Aggressive buying closes above the failed bearish OB, converting it into a Bullish Breaker.':
    'جارحانہ خریداری ناکام بیئرش OB کے اوپر بند ہو کر اسے بُلش بریکر میں بدل دیتی ہے۔',
  '3 / 4 · Unicorn Breaker + FVG Retest': '3 / 4 · یونیکورن بریکر + FVG ری ٹیسٹ',
  'Price pulls back into the overlapping Breaker + FVG Unicorn intersection.':
    'قیمت بریکر اور FVG کے مشترکہ یونیکورن اوورلیپ میں واپس آتی ہے۔',
  '4 / 4 · Bullish Expansion': '4 / 4 · بُلش توسیع',
  'Flipped Breaker + FVG holds as support and drives price higher.':
    'پلٹا ہوا بریکر + FVG سپورٹ کے طور پر کام کر کے قیمت کو اوپر لے جاتا ہے۔',
  '1 / 4 · Original Bearish FVG': '1 / 4 · اصل بیئرش FVG',
  'Three bearish candles print an active Bearish FVG.':
    'تین بیئرش کینڈلز ایک فعال بیئرش FVG بناتی ہیں۔',
  '2 / 4 · CISD Body Close Through FVG': '2 / 4 · FVG کے پار CISD کلوز',
  'A strong bullish candle closes cleanly above the Bearish FVG, flipping it to a Bullish IFVG.':
    'مضبوط بُلش کینڈل بیئرش FVG کے اوپر صاف بند ہو کر اسے بُلش IFVG میں بدل دیتی ہے۔',
  '3 / 4 · Topside IFVG Retest': '3 / 4 · اوپری سمت سے IFVG ری ٹیسٹ',
  'Price pulls back into the inverted cyan IFVG band from above.':
    'قیمت اوپر سے واپس سیان IFVG پٹی میں داخل ہوتی ہے۔',
  '4 / 4 · Role Reversal Continuation': '4 / 4 · کردار تبدیلی کا تسلسل',
  'Inverted gap supports price as buyers push toward opposing highs.':
    'اِنورٹڈ گیپ قیمت کو سہارا دیتا ہے اور خریدار مخالف ہائیز کی طرف بڑھتے ہیں۔',
  'Step': 'مرحلہ',
};
