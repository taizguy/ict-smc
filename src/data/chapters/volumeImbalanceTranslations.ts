export const volumeImbalanceTranslations: Record<string, string> = {
  // Document Header & Metadata
  'Volume Imbalances, Gaps and Liquidity Voids': 'والیوم امبیلنس، گیپس اور لیکویڈیٹی ووئڈز',
  'Volume Imbalances, Gaps and Liquidity Voids Explained': 'والیوم امبیلنس، گیپس اور لیکویڈیٹی ووئڈز کی مکمل وضاحت',
  'Learn volume imbalance geometry vs Fair Value Gaps, liquidity voids, NWOG/NDOG session gaps, suspension blocks, 50% CE, and CME vs Spot FX feed differences.':
    'والیوم امبیلنس کی جیومیٹری بمقابلہ فیئر ویلیو گیپ، لیکویڈیٹی ووئڈز، NWOG/NDOG سیشن گیپس، سسپنشن بلاکس، 50% CE اور CME بمقابلہ اسپاٹ FX فیڈ فرق سیکھیں۔',
  'A volume imbalance (VI) is a two-candle chart geometry where consecutive candle bodies fail to overlap even though their wicks touch or cross. Unlike a three-candle Fair Value Gap (zero wick overlap across C1 and C3), a multi-candle liquidity void (broad fast expansion leg), or a true opening gap (zero overlap across session closes), a volume imbalance isolates fast body-level repricing inside continuous or micro-gapped price action.':
    'والیوم امبیلنس (VI) دو کینڈلز کی ایک چارٹ ساخت ہے جہاں لگاتار دو کینڈلز کی اصل باڈیز آپس میں نہ ملیں اگرچہ ان کی وِکس ایک دوسرے کو چھوئیں یا کاٹیں۔ تین کینڈل والے فیئر ویلیو گیپ (C1 اور C3 وِکس میں صفر اوورلیپ)، ملٹی کینڈل لیکویڈیٹی ووئڈ (تیز توسیعی حرکت)، یا حقیقی اوپننگ گیپ (سیشن کلوز کے درمیان صفر اوورلیپ) کے برعکس، والیوم امبیلنس تیز باڈی سطح کی ری پرائسنگ کو ظاہر کرتا ہے۔',
  '29 November 2026': '29 نومبر 2026',
  'Chapter 27 Contents — 9 Sections': 'باب 27 کے مندرجات — 9 حصے',

  // Takeaways
  'A Volume Imbalance is purely an OHLC body-gap pattern across two consecutive candles (close-to-open separation with overlapping wicks), not a volume-delta or order-book depth readout.':
    'والیوم امبیلنس محض دو لگاتار کینڈلز کا OHLC باڈی گیپ پیٹرن ہے (وِکس کے اوورلیپ کے ساتھ کلوز سے اوپن کا فاصلہ)، نہ کہ والیوم ڈیلٹا یا آرڈر بک ڈیپتھ کا پیمانہ۔',
  'Fair Value Gaps span three candles with non-overlapping C1/C3 wicks, whereas Liquidity Voids describe broader multi-candle expansion air pockets with minimal overlap.':
    'فیئر ویلیو گیپس تین کینڈلز پر مشتمل ہوتے ہیں جن میں C1/C3 وِکس نہیں ملتیں، جبکہ لیکویڈیٹی ووئڈز کم سے کم اوورلیپ والی وسیع ملٹی کینڈل تیز حرکت کو کہتے ہیں۔',
  'True Opening Gaps such as NWOG (Friday close to Sunday open) and NDOG (daily settlement to next open) depend on exchange session rules and RTH vs. ETH chart settings.':
    'حقیقی اوپننگ گیپس جیسے NWOG (جمعہ کلوز تا اتوار اوپن) اور NDOG (یومیہ سیٹلمنٹ تا اگلا اوپن) ایکسچینج سیشن اصولوں اور RTH بمقابلہ ETH چارٹ سیٹنگز پر منحصر ہوتے ہیں۔',
  'A Suspension Block forms when one central candle body hangs isolated between two consecutive Volume Imbalances while adjacent wicks still overlap.':
    'سسپنشن بلاک تب بنتا ہے جب ایک درمیانی کینڈل کی باڈی دو لگاتار والیوم امبیلنس کے درمیان معلق ہو جبکہ قریبی وِکس اب بھی اوورلیپ کر رہی ہوں۔',
  'Gaps and imbalances are reference zones for rebalancing or continuation studies—they never guarantee fills, reversals, or institutional sponsorship.':
    'گیپس اور امبیلنس ری بیلنسنگ یا تسلسل کے مطالعے کے لیے ریفرنس زونز ہیں—یہ کبھی فِل، ریورسل یا ادارہ جاتی شمولیت کی ضمانت نہیں دیتے۔',

  // Section 1
  'Why Gaps Between Candle Bodies Matter When Price Prints Fast': 'جب قیمت تیزی سے حرکت کرے تو کینڈل باڈیز کے درمیان گیپس کیوں اہم ہیں',
  'When beginners first study price imbalances, they scan candlesticks for open white space between wicks. Whenever two adjacent shadows touch, they assume trading progressed smoothly and move on. Yet on intraday index futures, currencies, and crypto charts, price often jumps sharply from one candle\'s closing print to the next candle\'s opening print while leaving thin wicks behind to mask the jump.':
    'جب نئے ٹریڈرز پرائس امبیلنس کا مطالعہ شروع کرتے ہیں تو وہ صرف وِکس کے درمیان خالی جگہ ڈھونڈتے ہیں۔ جب دو ملحقہ شیڈوز آپس میں مل جائیں تو وہ سمجھتے ہیں ٹریڈنگ ہموار رہی۔ لیکن انٹراڈے انڈیکس فیوچرز، کرنسیوں اور کرپٹو چارٹس پر قیمت اکثر ایک کینڈل کے کلوز سے اگلی کینڈل کے اوپن تک تیزی سے چھلانگ لگاتی ہے جبکہ باریک وِکس اس فاصلے کو چھپا لیتی ہیں۔',
  'In Smart Money Concepts (SMC) and ICT terminology, that separation between consecutive open-to-close bodies—even when wicks overlap—is called a volume imbalance (VI). Think of two adjacent stair steps whose wooden treads do not touch vertically, connected only by a thin handrail running alongside them. The handrail (the wicks) shows that price briefly touched the corridor, but the main body of traded value stepped cleanly away from the prior range.':
    'اسمارٹ منی کانسیپٹس (SMC) اور ICT کی اصطلاح میں لگاتار باڈیز کے درمیان اس علیحدگی کو—حتیٰ کہ جب وِکس اوورلیپ کریں—والیوم امبیلنس (VI) کہا جاتا ہے۔ اسے سیڑھی کے دو ایسے زینوں کی طرح سمجھیں جن کے تختے عمودی طور پر آپس میں نہ جڑے ہوں اور صرف ایک پتلی ریلنگ (وِکس) انہیں جوڑے ہوئے ہو۔',
  'Terminology Caution: Despite its name, a candlestick Volume Imbalance does not measure executed contract volume or resting limit-order size. It is strictly an OHLC price-bar geometry showing that Candle 2 opened away from Candle 1\'s close while leaving a body gap.':
    'اصطلاحی احتیاط: اپنے نام کے باوجود، کینڈل اسٹک والیوم امبیلنس مکمل ہونے والے کنٹریکٹس کے والیوم یا لمٹ آرڈر سائز کی پیمائش نہیں کرتا۔ یہ خالصتاً ایک OHLC قیمت کی ساخت ہے جو دکھاتی ہے کہ کینڈل 2، کینڈل 1 کے کلوز سے ہٹ کر کھلی۔',
  'Understanding why these body separations form prepares you for rebalancing analysis without mistaking a chart pattern for guaranteed order flow. When price revisits a fast body gap, it may pause, fill to the 50% midpoint, or slice straight through depending on broader liquidity and session context.':
    'باڈی کی یہ علیحدگی کیسے بنتی ہے یہ سمجھنا آپ کو ری بیلنسنگ تجزیہ کے لیے تیار کرتا ہے، بغیر کسی چارٹ پیٹرن کو یقینی آرڈر فلو سمجھے۔ جب قیمت دوبارہ اس تیز باڈی گیپ پر آتی ہے تو وہ رک سکتی ہے، 50% مڈ پوائنٹ تک فِل ہو سکتی ہے، یا وسیع لیکویڈیٹی اور سیشن تناظر کے مطابق سیدھی گزر سکتی ہے۔',

  // Section 2
  'Exact Geometry of a Volume Imbalance vs. a Fair Value Gap': 'والیوم امبیلنس بمقابلہ فیئر ویلیو گیپ کی درست جیومیٹری',
  'Every Volume Imbalance requires exactly two consecutive completed candles—Candle 1 (C1) and Candle 2 (C2)—measured on the same timeframe and price feed. For each candle, define its real body boundaries as bodyLow = min(Open, Close) and bodyHigh = max(Open, Close).':
    'ہر والیوم امبیلنس کے لیے ایک ہی ٹائم فریم اور پرائس فیڈ پر ٹھیک دو لگاتار مکمل کینڈلز—کینڈل 1 (C1) اور کینڈل 2 (C2)—درکار ہوتی ہیں۔ ہر کینڈل کے لیے اصل باڈی کی حدود bodyLow = min(Open, Close) اور bodyHigh = max(Open, Close) سے متعین کریں۔',
  'Bullish Volume Imbalance: bodyLow(C2) > bodyHigh(C1), while wicks still overlap (C2 Low <= C1 High). The VI zone spans [bodyHigh(C1), bodyLow(C2)].':
    'بُلش والیوم امبیلنس: bodyLow(C2) > bodyHigh(C1) جبکہ وِکس اوورلیپ کریں (C2 Low <= C1 High)۔ VI زون [bodyHigh(C1), bodyLow(C2)] پر پھیلا ہوتا ہے۔',
  'Bearish Volume Imbalance: bodyHigh(C2) < bodyLow(C1), while wicks still overlap (C2 High >= C1 Low). The VI zone spans [bodyHigh(C2), bodyLow(C1)].':
    'بیئرش والیوم امبیلنس: bodyHigh(C2) < bodyLow(C1) جبکہ وِکس اوورلیپ کریں (C2 High >= C1 Low)۔ VI زون [bodyHigh(C2), bodyLow(C1)] پر پھیلا ہوتا ہے۔',
  '3-Candle Fair Value Gap (FVG): Requires three candles where C1 and C3 wicks never overlap (C1 High < C3 Low for bullish, or C1 Low > C3 High for bearish).':
    '3 کینڈل فیئر ویلیو گیپ (FVG): اس میں تین کینڈلز درکار ہوتی ہیں جہاں C1 اور C3 کی وِکس کبھی اوورلیپ نہ کریں (بُلش کے لیے C1 High < C3 Low یا بیئرش کے لیے C1 Low > C3 High)۔',
  '50% Consequent Encroachment (CE): The exact midpoint of any Volume Imbalance or gap range, computed as (Gap Low + Gap High) / 2, used as a neutral calibration line rather than a guaranteed bounce level.':
    '50% کانسیکوئنٹ انکروچمنٹ (CE): کسی بھی والیوم امبیلنس یا گیپ رینج کا عین درمیانی نقطہ، جو (Gap Low + Gap High) / 2 سے نکالا جاتا ہے اور ضمانت شدہ باؤنس لیول کے بجائے غیر جانبدار پیمائش لائن کے طور پر استعمال ہوتا ہے۔',
  'Synthetic Worked Example (Bullish VI): Suppose C1 closes at 5000.00 (bodyHigh = 5000.00, high wick = 5003.00) and C2 opens at 5002.00 and closes at 5008.00 (low wick = 4999.50). Because wicks overlap between 4999.50 and 5003.00, there is no True Gap. Because C2 bodyLow (5002.00) exceeds C1 bodyHigh (5000.00), the Bullish Volume Imbalance sits from 5000.00 to 5002.00 (width = 2.00 points, 50% CE = 5001.00).':
    'فرضی عملی مثال (بُلش VI): فرض کریں C1، 5000.00 پر کلوز ہو (اوپری وِک = 5003.00) اور C2، 5002.00 پر کھل کر 5008.00 پر کلوز ہو (نچلی وِک = 4999.50)۔ چونکہ وِکس 4999.50 اور 5003.00 کے درمیان اوورلیپ کرتی ہیں، اس لیے یہ حقیقی گیپ نہیں ہے۔ چونکہ C2 کا bodyLow (5002.00) C1 کے bodyHigh (5000.00) سے زیادہ ہے، اس لیے بُلش والیوم امبیلنس 5000.00 سے 5002.00 تک ہے (چوڑائی = 2.00 پوائنٹس، 50% CE = 5001.00)۔',

  // Section 3
  'Liquidity Voids, Volume Imbalances, and True Opening Gaps Compared': 'لیکویڈیٹی ووئڈز، والیوم امبیلنس اور حقیقی اوپننگ گیپس کا موازنہ',
  'Beginners frequently merge four distinct chart structures under the single word \'gap.\' Separating a Volume Imbalance, a Fair Value Gap, a Liquidity Void, and a True Opening Gap keeps your chart markup consistent across sessions and prevents mixing micro candle boundaries with multi-candle expansion legs.':
    'نئے ٹریڈرز اکثر چار الگ چارٹ ساختوں کو ایک ہی لفظ "گیپ" میں ملا دیتے ہیں۔ والیوم امبیلنس، فیئر ویلیو گیپ، لیکویڈیٹی ووئڈ اور حقیقی اوپننگ گیپ کو الگ رکھنا آپ کی چارٹ مارکنگ کو منظم رکھتا ہے۔',
  'Dimension': 'پہلو',
  'Volume Imbalance (VI)': 'والیوم امبیلنس (VI)',
  'Fair Value Gap (FVG)': 'فیئر ویلیو گیپ (FVG)',
  'Liquidity Void (LV)': 'لیکویڈیٹی ووئڈ (LV)',
  'True Opening Gap (NWOG / NDOG)': 'حقیقی اوپننگ گیپ (NWOG / NDOG)',
  'Candle Span': 'کینڈلز کی تعداد',
  '2 consecutive candles': '2 لگاتار کینڈلز',
  '3 consecutive candles': '3 لگاتار کینڈلز',
  'Multi-candle leg (3+ bars)': 'ملٹی کینڈل حرکت (3+ بارز)',
  '2 candles across session close/open': 'سیشن کلوز/اوپن پر 2 کینڈلز',
  'Body Overlap': 'باڈی اوورلیپ',
  'No (C1 body vs. C2 body separated)': 'نہیں (C1 اور C2 باڈیز الگ)',
  'No across displacement core': 'ڈسپلیسمنٹ کور میں نہیں',
  'No across stacked impulse candles': 'لگاتار تیز کینڈلز میں نہیں',
  'No (entire C2 body separated)': 'نہیں (پوری C2 باڈی الگ)',
  'Wick Overlap': 'وِک اوورلیپ',
  'Yes (shadows touch or cross)': 'جی ہاں (شیڈوز چھوتے یا کاٹتے ہیں)',
  'No between C1 and C3 wicks': 'C1 اور C3 وِکس کے درمیان نہیں',
  'Minimal or zero overlap across leg': 'پوری حرکت میں کم سے کم یا صفر اوورلیپ',
  'No (complete empty space)': 'نہیں (مکمل خالی جگہ)',
  'Primary Driver': 'بنیادی سبب',
  'Fast close-to-open step mid-session': 'سیشن کے دوران تیز کلوز سے اوپن قدم',
  'Single-candle rapid displacement': 'ایک کینڈل کی تیز ڈسپلیسمنٹ',
  'Macro news shock or thin opposing book': 'بڑی خبر کا جھٹکا یا پتلی مخالف آرڈر بک',
  'Market closure, weekend risk, or RTH open': 'مارکیٹ بندش، ویک اینڈ رسک یا RTH اوپن',
  'Chart Reference Role': 'چارٹ ریفرنس کردار',
  'Tight body-gap shelf and PD array edge': 'باریک باڈی گیپ شیلف اور PD اَرے کنارہ',
  'Core 3-candle rebalancing zone & CE': 'بنیادی 3 کینڈل ری بیلنسنگ زون اور CE',
  'Broad expansion corridor / full range retrace': 'وسیع توسیعی کوریڈور / مکمل رینج ری ٹریس',
  'Session anchor (Friday close / RTH settlement)': 'سیشن اینکر (جمعہ کلوز / RTH سیٹلمنٹ)',
  'Notice how scale separates a Fair Value Gap from a Liquidity Void. An FVG is strictly a three-candle measurement bounded by Candle 1 and Candle 3 wicks. A Liquidity Void is a wider multi-candle air pocket formed when price sprints across several bars with almost no two-way overlap—often containing one or more stacked FVGs inside the larger leg.':
    'غور کریں کہ پیمانہ فیئر ویلیو گیپ کو لیکویڈیٹی ووئڈ سے کیسے الگ کرتا ہے۔ FVG سختی سے تین کینڈلز کی پیمائش ہے جو C1 اور C3 وِکس سے محدود ہوتی ہے۔ لیکویڈیٹی ووئڈ ایک وسیع ملٹی کینڈل خلا ہے جو کئی بارز میں تیز حرکت سے بنتا ہے اور اکثر اس کے اندر کئی FVGs موجود ہوتے ہیں۔',

  // Section 4
  'Opening Gaps in Time: NWOG and NDOG Session Settlement Rules': 'وقت کے اوپننگ گیپس: NWOG اور NDOG سیشن سیٹلمنٹ اصول',
  'While intraday Volume Imbalances appear during active trading, New Week Opening Gaps (NWOG) and New Day Opening Gaps (NDOG) originate from exchange schedules and clearing closes. Treating every chart break identically without checking New York time and venue session clocks leads to misaligned levels.':
    'جہاں انٹراڈے والیوم امبیلنس فعال ٹریڈنگ کے دوران بنتے ہیں، وہیں نیو ویک اوپننگ گیپس (NWOG) اور نیو ڈے اوپننگ گیپس (NDOG) ایکسچینج کے اوقات اور کلیئرنگ کلوز سے جنم لیتے ہیں۔ نیویارک وقت اور سیشن کلاک چیک کیے بغیر ہر گیپ کو یکساں سمجھنا غلط لیولز بناتا ہے۔',
  'New Week Opening Gap (NWOG): Measured between Friday\'s final weekly close (around 17:00 ET on CME Globex equity index futures and most NY-close FX feeds) and Sunday\'s opening print (18:00 ET Globex / ~17:00 ET OTC FX).':
    'نیو ویک اوپننگ گیپ (NWOG): جمعہ کے حتمی ہفتہ وار کلوز (CME Globex اور NY-close FX فیڈز پر تقریباً 17:00 ET) اور اتوار کے اوپننگ پرنٹ (18:00 ET Globex / ~17:00 ET OTC FX) کے درمیان ناپا جاتا ہے۔',
  'New Day Opening Gap (NDOG): On CME Globex 23-hour Extended Trading Hours (ETH), the routine daily break runs 17:00 ET to 18:00 ET (16:00–17:00 CT). On Regular Trading Hours (RTH) equity-index charts, the NDOG reflects the 16:00 ET cash settlement close vs. the 09:30 ET next-day equity open.':
    'نیو ڈے اوپننگ گیپ (NDOG): CME Globex کے 23 گھنٹے کے ETH میں روزانہ کا وقفہ 17:00 تا 18:00 ET ہوتا ہے۔ جبکہ RTH ایکویٹی انڈیکس چارٹس پر NDOG پچھلے دن کے 16:00 ET کیش سیٹلمنٹ کلوز بمقابلہ اگلے دن 09:30 ET اوپن کو ظاہر کرتا ہے۔',
  'Consequent Encroachment & Quadrants: Practitioners often subdivide wide NWOG or NDOG zones into 25%, 50% (CE), and 75% thresholds alongside the opening price and prior settlement close.':
    'کانسیکوئنٹ انکروچمنٹ اور کواڈرنٹس: پریکٹیشنرز اکثر وسیع NWOG یا NDOG زونز کو اوپننگ قیمت اور پچھلے سیٹلمنٹ کلوز کے ساتھ 25%، 50% (CE) اور 75% حدوں میں تقسیم کرتے ہیں۔',
  'Feed Caution: An RTH-only chart displays large morning opening gaps that actually traded continuously during overnight ETH hours—meaning overnight volume already existed inside that visual space.':
    'فیڈ احتیاط: صرف RTH چارٹ صبح بڑے اوپننگ گیپس دکھاتا ہے حالانکہ رات بھر ETH اوقات میں اس رینج میں مسلسل ٹریڈنگ ہو چکی ہوتی ہے۔',
  'Synthetic NWOG Example: If an index futures feed settles Friday at 17:00 ET at 20100.00 and reopens Sunday at 18:00 ET at 20140.00, the synthetic NWOG spans 20100.00 to 20140.00 (40.00 points), with 50% CE at 20120.00. Whether price fills back to 20100.00 or rallies directly away depends on Sunday/Monday order flow—never assume an automatic fill.':
    'فرضی NWOG مثال: اگر انڈیکس فیوچرز فیڈ جمعہ 17:00 ET پر 20100.00 پر بند ہو اور اتوار 18:00 ET پر 20140.00 پر کھلے تو فرضی NWOG 20100.00 سے 20140.00 (40.00 پوائنٹس) ہے اور 50% CE 20120.00 پر ہے۔ قیمت واپس 20100.00 تک آئے گی یا اوپر جائے گی، اس کا انحصار آرڈر فلو پر ہے—خودکار فِل فرض نہ کریں۔',

  // Section 5
  'Interactive 3D Gap & Liquidity Void Formation Study': 'انٹرایکٹو 3D گیپ اور لیکویڈیٹی ووئڈ کی تشکیل کا مطالعہ',
  'Compare how candle bodies and wicks separate in 3D across three synthetic scenarios: a two-candle Volume Imbalance (bodies split while wicks overlap), a multi-candle Liquidity Void (rapid expansion corridor with minimal overlap), and a True Opening Gap (complete separation between session closes).':
    'تین فرضی منظرناموں میں دیکھیں کہ 3D میں کینڈل باڈیز اور وِکس کیسے الگ ہوتی ہیں: دو کینڈل والیوم امبیلنس (باڈیز الگ، وِکس اوورلیپ)، ملٹی کینڈل لیکویڈیٹی ووئڈ (تیز توسیعی کوریڈور)، اور حقیقی اوپننگ گیپ (مکمل علیحدگی)۔',

  // Section 6
  'Suspension Blocks: Single-Candle Equilibrium Bounded by Dual VIs': 'سسپنشن بلاکس: دوہری VIs کے درمیان معلق واحد کینڈل توازن',
  'An advanced application of Volume Imbalances is the Suspension Block—a three-candle sequence (C1, C2, C3) in which the middle candle\'s open-to-close body hangs completely isolated between two adjacent body gaps: one Volume Imbalance immediately before C2 opens, and a second Volume Imbalance immediately after C2 closes.':
    'والیوم امبیلنس کا ایک ایڈوانس استعمال سسپنشن بلاک ہے—تین کینڈلز (C1، C2، C3) کا ایسا سلسلہ جس میں درمیانی کینڈل کی باڈی دو ملحقہ باڈی گیپس کے درمیان مکمل طور پر الگ معلق رہتی ہے: ایک VI C2 کے کھلنے سے پہلے اور دوسری VI C2 کے بند ہونے کے فوراً بعد۔',
  'Bullish Suspension Block: bodyLow(C2) > bodyHigh(C1) creates Lower VI-1, and bodyLow(C3) > bodyHigh(C2) creates Upper VI-2, while wicks still overlap C2.':
    'بُلش سسپنشن بلاک: bodyLow(C2) > bodyHigh(C1) نچلی VI-1 بناتا ہے اور bodyLow(C3) > bodyHigh(C2) اوپری VI-2 بناتا ہے، جبکہ وِکس C2 کو اوورلیپ کرتی ہیں۔',
  'Bearish Suspension Block: bodyHigh(C2) < bodyLow(C1) creates Upper VI-1, and bodyHigh(C3) < bodyLow(C2) creates Lower VI-2.':
    'بیئرش سسپنشن بلاک: bodyHigh(C2) < bodyLow(C1) اوپری VI-1 بناتا ہے اور bodyHigh(C3) < bodyLow(C2) نچلی VI-2 بناتا ہے۔',
  'Explicit Invalidation Rule: In structured chart studies, a full candle-body close completely through the initiating outer VI boundary (below VI-1 low for bullish, or above VI-1 high for bearish) invalidates the suspended continuation premise.':
    'واضح ان ویلیڈیشن اصول: منظم چارٹ مطالعات میں ابتدائی بیرونی VI حد کے پار مکمل کینڈل باڈی کلوز (بُلش کے لیے VI-1 لو سے نیچے یا بیئرش کے لیے VI-1 ہائی سے اوپر) معلق تسلسل کے مفروضے کو غلط قرار دیتا ہے۔',
  'Because outer wicks overlap across C1, C2, and C3, standard Fair Value Gap scanners miss Suspension Blocks completely. Separating body coordinates from wick extremes lets you distinguish a true dual-VI Suspension Block from an ordinary consolidation candle.':
    'چونکہ C1، C2 اور C3 کی بیرونی وِکس اوورلیپ کرتی ہیں، اس لیے عام فیئر ویلیو گیپ اسکینرز سسپنشن بلاکس کو بالکل نظر انداز کر دیتے ہیں۔ باڈی حدود کو وِک سے الگ کر کے آپ دوہری VI سسپنشن بلاک کو عام کینڈل سے الگ پہچان سکتے ہیں۔',

  // Section 7
  'Interactive Gap Classifier & Consequent Encroachment Calculator': 'انٹرایکٹو گیپ کلاسیفائر اور کانسیکوئنٹ انکروچمنٹ کیلکولیٹر',
  'Enter synthetic OHLC values for Candle 1, Candle 2, and optional Candle 3 high/low bounds to classify the transition automatically into a True Opening Gap, Volume Imbalance, Fair Value Gap, or Overlapping Bodies, and compute its exact width and 50% Consequent Encroachment (CE).':
    'کینڈل 1، کینڈل 2 اور اختیاری کینڈل 3 کے ہائی/لو کے لیے فرضی OHLC قدریں درج کریں تاکہ خودکار طور پر حقیقی اوپننگ گیپ، والیوم امبیلنس، فیئر ویلیو گیپ یا اوورلیپنگ باڈیز کی درجہ بندی اور 50% CE معلوم ہو سکے۔',

  // Section 8
  'Feed-Dependent Illusion Traps & Failure Modes (Spot FX vs. CME Futures)': 'فیڈ پر منحصر دھوکہ دہی کے جال اور ناکامی کی صورتیں (اسپاٹ FX بمقابلہ CME فیوچرز)',
  'One of the most expensive mistakes in gap and imbalance analysis is treating a broker\'s visual candle artifact as a centralized market truth. Spot FX, CFDs, crypto perpetuals, and regulated futures generate different opening gaps and body prints at the exact same moment in time.':
    'گیپ اور امبیلنس تجزیہ میں سب سے مہنگی غلطی بروکر کے بصری چارٹ فرق کو مرکزی مارکیٹ کی حقیقت سمجھ لینا ہے۔ اسپاٹ FX، CFDs، کرپٹو پرپیچوئلز اور ریگولیٹڈ فیوچرز ایک ہی وقت میں مختلف اوپننگ گیپس اور باڈی پرنٹس دکھا سکتے ہیں۔',
  'Trap / Failure Mode': 'جال / ناکامی کی صورت',
  'What the Chart Shows': 'چارٹ کیا دکھاتا ہے',
  'Underlying Market Reality': 'مارکیٹ کی اصل حقیقت',
  'Risk-Control Adjustment': 'رسک کنٹرول ایڈجسٹمنٹ',
  'Spot FX Sunday Spread Gap': 'اسپاٹ FX اتوار اسپریڈ گیپ',
  'Wide body or wick gap at 17:00 ET Sunday open': 'اتوار 17:00 ET اوپن پر چوڑا باڈی یا وِک گیپ',
  'OTC liquidity providers widen bid-ask quotes; bid vs. mid-price charts show different gaps':
    'OTC لیکویڈیٹی فراہم کنندگان بِڈ-آسک اسپریڈ وسیع کر دیتے ہیں؛ بِڈ اور مڈ پرائس چارٹس مختلف گیپس دکھاتے ہیں',
  'Verify whether chart plots Bid, Ask, or Mid and avoid thin open market orders':
    'چیک کریں کہ چارٹ Bid، Ask یا Mid دکھا رہا ہے اور پتلے اوپن پر مارکیٹ آرڈرز سے بچیں',
  'RTH-Only vs. ETH Futures Gap': 'صرف RTH بمقابلہ ETH فیوچرز گیپ',
  '40-point morning gap at 09:30 ET on RTH chart': 'RTH چارٹ پر صبح 09:30 ET پر 40 پوائنٹ گیپ',
  'Overnight ETH Globex already traded through that range for 15.5 hours':
    'رات بھر ETH Globex پر 15.5 گھنٹے اس رینج میں ٹریڈنگ ہو چکی ہے',
  'Cross-check ETH 23-hour feed before assuming untraded price vacuum':
    'بغیر ٹریڈ شدہ خلا فرض کرنے سے پہلے 23 گھنٹے کا ETH فیڈ لازمی چیک کریں',
  'Back-Adjusted Continuous Contract': 'بیک ایڈجسٹڈ کنٹینیوس کنٹریکٹ',
  'Altered historical body gaps across quarterly rolls': 'سہ ماہی رول پر بدلے ہوئے تاریخی باڈی گیپس',
  'Back-adjustment shifts prior prices by roll basis points':
    'بیک ایڈجسٹمنٹ پچھلی قیمتوں کو رول بیسس کے مطابق تبدیل کر دیتی ہے',
  'Calibrate recent NWOG/NDOG on the active front-month contract':
    'حالیہ NWOG/NDOG کو فعال فرنٹ منتھ کنٹریکٹ پر ناپیں',
  '"Gaps Always Fill" Fade Myth': '"گیپس ہمیشہ فِل ہوتے ہیں" کا غلط مفروضہ',
  'Trader shorts every bullish gap or buys every bearish gap blindly':
    'ٹریڈر ہر بُلش گیپ کو اندھا دھند شارٹ یا ہر بیئرش گیپ کو بائے کرتا ہے',
  'Breakaway macro gaps reprice fair value and can trend away indefinitely':
    'بریک اوے میکرو گیپس فیئر ویلیو بدل دیتے ہیں اور قیمت واپس آئے بغیر ٹرینڈ جاری رکھ سکتی ہے',
  'Never fade a gap solely on its existence; wait for structural shift & defined stop':
    'صرف گیپ دیکھ کر مخالف ٹریڈ نہ لیں؛ اسٹرکچرل شفٹ اور واضح اسٹاپ کا انتظار کریں',
  'Claims & Execution Reality: When price sweeps fast across a thin Liquidity Void or Opening Gap, triggered stop-market orders convert into market orders and can suffer slippage, while resting limit orders at a 50% CE midpoint are never guaranteed to fill if price turns shy or blows straight past the level.':
    'دعووں اور ایگزیکیوشن کی حقیقت: جب قیمت کسی پتلے لیکویڈیٹی ووئڈ یا اوپننگ گیپ کے پار تیزی سے گزرتی ہے تو ٹریگر ہونے والے اسٹاپ مارکیٹ آرڈرز سلپیج کا شکار ہو سکتے ہیں، جبکہ 50% CE پر لگے لمٹ آرڈرز کے فِل ہونے کی بھی کوئی ضمانت نہیں ہوتی۔',

  // Section 9
  'Pre-Session Gap & Void Audit Checklist and Frequently Asked Questions': 'سیشن سے پہلے گیپ اور ووئڈ آڈٹ چیک لسٹ اور اکثر پوچھے گئے سوالات',
  'Before marking any Volume Imbalance, NWOG, NDOG, or Liquidity Void as an active reference level on your chart, run through the six verification gates below so you separate genuine structural separations from feed noise.':
    'اپنے چارٹ پر کسی بھی والیوم امبیلنس، NWOG، NDOG یا لیکویڈیٹی ووئڈ کو فعال ریفرنس لیول کے طور پر نشان زد کرنے سے پہلے نیچے دیے گئے چھ تصدیقی مراحل سے گزریں۔',

  // 10 FAQs
  'What is a volume imbalance in trading?': 'ٹریڈنگ میں والیوم امبیلنس کیا ہے؟',
  'In price-action and ICT terminology, a volume imbalance (VI) is a two-candle chart pattern where the real bodies (open-to-close ranges) of two consecutive candles do not overlap, even though their wicks touch or overlap. It marks a rapid step between Candle 1\'s close and Candle 2\'s open rather than a direct volume-profile order count.':
    'پرائس ایکشن اور ICT اصطلاح میں والیوم امبیلنس (VI) دو کینڈلز کا ایک چارٹ پیٹرن ہے جہاں دو لگاتار کینڈلز کی اصل باڈیز (اوپن تا کلوز رینج) اوورلیپ نہیں کرتیں اگرچہ ان کی وِکس آپس میں ملتی ہیں۔ یہ براہ راست والیوم گنتی کے بجائے کینڈل 1 کے کلوز اور کینڈل 2 کے اوپن کے درمیان تیز قدم کو ظاہر کرتا ہے۔',
  'How is a Volume Imbalance different from a Fair Value Gap (FVG)?': 'والیوم امبیلنس فیئر ویلیو گیپ (FVG) سے کیسے مختلف ہے؟',
  'A Volume Imbalance spans two candles and has overlapping wicks with separated bodies. A Fair Value Gap spans three candles and requires zero wick overlap between Candle 1 and Candle 3 (C1 High < C3 Low for bullish, or C1 Low > C3 High for bearish).':
    'والیوم امبیلنس دو کینڈلز پر مشتمل ہوتا ہے جس میں باڈیز الگ مگر وِکس اوورلیپ کرتی ہیں۔ فیئر ویلیو گیپ تین کینڈلز پر محیط ہوتا ہے جس میں کینڈل 1 اور کینڈل 3 کی وِکس میں صفر اوورلیپ ہوتا ہے (بُلش میں C1 High < C3 Low اور بیئرش میں C1 Low > C3 High)۔',
  'What is the difference between a Liquidity Void and a Fair Value Gap?': 'لیکویڈیٹی ووئڈ اور فیئر ویلیو گیپ میں کیا فرق ہے؟',
  'A Fair Value Gap is a strict three-candle measurement bounded by Candle 1 and Candle 3 wicks. A Liquidity Void is a broader multi-candle expansion leg where price moves steeply with little or no pullback overlap, often containing one or more stacked FVGs and Volume Imbalances inside it.':
    'فیئر ویلیو گیپ کینڈل 1 اور کینڈل 3 کی وِکس تک محدود تین کینڈلز کی پیمائش ہے۔ لیکویڈیٹی ووئڈ ایک وسیع ملٹی کینڈل تیز حرکت ہے جہاں پل بیک نہ ہونے کے برابر ہو اور اس کے اندر اکثر کئی FVGs اور والیوم امبیلنس موجود ہوتے ہیں۔',
  'Does a Volume Imbalance actually measure executed trading volume?': 'کیا والیوم امبیلنس واقعی مکمل ہونے والے ٹریڈنگ والیوم کی پیمائش کرتا ہے؟',
  'No. On standard OHLC candlestick charts, the term \'volume imbalance\' is a descriptive chart label for a body-to-body gap. Actual executed volume requires exchange Time & Sales, Volume Profile, or order-book depth feeds (such as CME Market by Order), not candlestick geometry alone.':
    'نہیں۔ معیاری OHLC کینڈل اسٹک چارٹس پر والیوم امبیلنس باڈی ٹو باڈی گیپ کا ایک وضاحتی نام ہے۔ حقیقی ٹریڈ شدہ والیوم جاننے کے لیے ایکسچینج Time & Sales، والیوم پروفائل یا آرڈر بک فیڈ درکار ہوتا ہے۔',
  'What are NWOG and NDOG in ICT concepts?': 'ICT تصورات میں NWOG اور NDOG کیا ہیں؟',
  'NWOG stands for New Week Opening Gap (the price gap between Friday\'s close and Sunday\'s reopen). NDOG stands for New Day Opening Gap (the gap between one daily session\'s settlement/close and the next session\'s open, which depends on whether you view 23-hour ETH futures, RTH-only equities/futures, or OTC FX feeds).':
    'NWOG سے مراد نیو ویک اوپننگ گیپ ہے (جمعہ کے کلوز اور اتوار کے اوپن کے درمیان گیپ)۔ NDOG سے مراد نیو ڈے اوپننگ گیپ ہے (ایک یومیہ سیشن کے سیٹلمنٹ/کلوز اور اگلے سیشن کے اوپن کے درمیان گیپ، جو ETH، RTH یا OTC FX فیڈ پر منحصر ہوتا ہے)۔',
  'Do all opening gaps and volume imbalances always fill?': 'کیا تمام اوپننگ گیپس اور والیوم امبیلنس ہمیشہ فِل ہوتے ہیں؟',
  'No. While many routine session or weekend gaps partially or fully retrace as liquidity normalizes, treating \'gaps always fill\' as a rule is false and risky. Macro-driven breakaway gaps can reprice an asset permanently and continue trending away without ever revisiting the gap.':
    'نہیں۔ اگرچہ کئی معمول کے سیشن یا ویک اینڈ گیپس جزوی یا مکمل ری ٹریس کرتے ہیں، لیکن "گیپس ہمیشہ فِل ہوتے ہیں" کو اصول ماننا غلط اور خطرناک ہے۔ بڑی خبروں سے بننے والے بریک اوے گیپس مستقل نئی قیمت متعین کر سکتے ہیں۔',
  'What is Consequent Encroachment (CE) on a gap or volume imbalance?': 'گیپ یا والیوم امبیلنس پر کانسیکوئنٹ انکروچمنٹ (CE) کیا ہے؟',
  'Consequent Encroachment (CE) is the exact 50% midpoint of an imbalance or gap zone, calculated as (Zone Low + Zone High) / 2. Traders use it as a structured reference level to measure partial vs. full rebalancing, not as a guaranteed reversal price.':
    'کانسیکوئنٹ انکروچمنٹ (CE) کسی امبیلنس یا گیپ زون کا عین 50% درمیانی نقطہ ہے جو (Zone Low + Zone High) / 2 سے نکالا جاتا ہے۔ یہ جزوی بمقابلہ مکمل ری بیلنسنگ ناپنے کی سطح ہے، یقینی ریورسل کی ضمانت نہیں۔',
  'What is a Suspension Block and how does it use Volume Imbalances?': 'سسپنشن بلاک کیا ہے اور یہ والیوم امبیلنس کو کیسے استعمال کرتا ہے؟',
  'A Suspension Block is a single candle whose open-to-close body sits isolated between two consecutive Volume Imbalances—one body gap before it opens and a second body gap after it closes—while outer wicks overlap across the three candles.':
    'سسپنشن بلاک ایک ایسی کینڈل ہے جس کی باڈی دو لگاتار والیوم امبیلنس کے درمیان الگ معلق ہو—ایک باڈی گیپ اس کے کھلنے سے پہلے اور دوسرا بند ہونے کے بعد—جبکہ تینوں کینڈلز کی بیرونی وِکس اوورلیپ کر رہی ہوں۔',
  'Why do CME futures charts show different gaps than Spot FX or CFD charts?': 'CME فیوچرز چارٹس اسپاٹ FX یا CFD چارٹس سے مختلف گیپس کیوں دکھاتے ہیں؟',
  'CME equity-index and currency futures operate on centralized exchange schedules with official daily settlements, a 1-hour maintenance halt (17:00–18:00 ET), and separate RTH vs. ETH chart modes. Spot FX is decentralized OTC, where individual brokers set weekend rollovers and widen bid-ask spreads.':
    'CME ایکویٹی انڈیکس اور کرنسی فیوچرز مرکزی ایکسچینج شیڈول، سرکاری یومیہ سیٹلمنٹ، 1 گھنٹے کے مینٹیننس وقفے اور الگ RTH/ETH موڈز پر چلتے ہیں، جبکہ اسپاٹ FX غیر مرکزی OTC مارکیٹ ہے جہاں بروکرز اسپریڈ اور رول اوور طے کرتے ہیں۔',
  'What invalidates a Volume Imbalance or Liquidity Void setup?': 'والیوم امبیلنس یا لیکویڈیٹی ووئڈ سیٹ اپ کب ان ویلیڈیٹ ہوتا ہے؟',
  'Invalidation must be defined by explicit rule before entry—typically a completed candle body closing cleanly through the opposite edge of the Volume Imbalance (or past the initiating swing/structural anchor) rather than reacting emotionally to a single intrabar wick.':
    'ان ویلیڈیشن انٹری سے پہلے واضح اصول کے تحت طے ہونی چاہیے—عموماً والیوم امبیلنس کے مخالف کنارے (یا ابتدائی اسونگ اینکر) کے پار مکمل کینڈل باڈی کا کلوز ہونا، نہ کہ محض ایک انٹرا بار وِک پر جذباتی ردعمل۔',

  // Visuals & Diagrams
  'Geometry Atlas: Volume Imbalance vs. FVG vs. True Opening Gap': 'جیومیٹری اٹلس: والیوم امبیلنس بمقابلہ FVG بمقابلہ حقیقی اوپننگ گیپ',
  'Comparison diagram of Volume Imbalance, Fair Value Gap, and True Opening Gap': 'والیوم امبیلنس، فیئر ویلیو گیپ اور حقیقی اوپننگ گیپ کا تقابلی خاکہ',
  '1. Volume Imbalance (2 Bars)': '1. والیوم امبیلنس (2 بارز)',
  'Bodies separated; wicks overlap': 'باڈیز الگ؛ وِکس اوورلیپ',
  '2. Fair Value Gap (3 Bars)': '2. فیئر ویلیو گیپ (3 بارز)',
  'C1 & C3 wicks never overlap': 'C1 اور C3 وِکس نہیں ملتیں',
  '3. True Opening Gap (2 Bars)': '3. حقیقی اوپننگ گیپ (2 بارز)',
  'Zero body or wick overlap': 'باڈی اور وِک میں صفر اوورلیپ',
  'Synthetic structural comparison: a Volume Imbalance leaves overlapping wicks between two separated bodies, an FVG removes wick overlap across three candles, and a True Opening Gap leaves total empty chart space.':
    'فرضی ساختی موازنہ: والیوم امبیلنس دو الگ باڈیز کے درمیان اوورلیپنگ وِکس چھوڑتا ہے، FVG تین کینڈلز میں وِک اوورلیپ ختم کرتا ہے، اور حقیقی اوپننگ گیپ مکمل خالی جگہ چھوڑتا ہے۔',

  // Sequence Visual
  '4-Stage Volume Imbalance Formation Sequence (Synthetic)': 'والیوم امبیلنس کی تشکیل کے 4 مراحل (فرضی)',
  'Four-stage Volume Imbalance candle formation sequence': 'والیوم امبیلنس کینڈل تشکیل کے چار مراحل',
  'Stage 1': 'مرحلہ 1',
  'Stage 2': 'مرحلہ 2',
  'Stage 3': 'مرحلہ 3',
  'Stage 4': 'مرحلہ 4',
  '1. C1 Prints & Closes': '1. C1 پرنٹ اور کلوز ہوتی ہے',
  'Synthetic C1 closes at 5000.00 after leaving an upper shadow up to 5003.00.':
    'فرضی C1، 5003.00 تک اوپری شیڈو چھوڑ کر 5000.00 پر کلوز ہوتی ہے۔',
  '2. C2 Opens Above C1 Close': '2. C2، C1 کلوز سے اوپر کھلتی ہے',
  'C2 opens higher at 5002.00, creating an initial 2.00-point separation above C1 bodyHigh.':
    'C2، 5002.00 پر اوپر کھلتی ہے جس سے C1 باڈی ہائی کے اوپر 2.00 پوائنٹ کی ابتدائی علیحدگی بنتی ہے۔',
  '3. Overlapping Wick Probe': '3. اوورلیپنگ وِک کا ٹیسٹ',
  'C2 briefly probes down to 4999.50 (overlapping C1 upper shadow), masking the gap to wick scanners.':
    'C2 مختصر طور پر نیچے 4999.50 تک جاتی ہے (C1 شیڈو کو اوورلیپ کرتے ہوئے)، جس سے وِک اسکینرز اسے نہیں پکڑ پاتے۔',
  '4. C2 Close Locks the VI': '4. C2 کلوز VI کو پختہ کرتا ہے',
  'C2 closes at 5008.00, locking the Bullish Volume Imbalance [5000.00–5002.00] with 50% CE at 5001.00.':
    'C2، 5008.00 پر کلوز ہوتی ہے اور [5000.00–5002.00] بُلش والیوم امبیلنس کو 5001.00 پر 50% CE کے ساتھ مکمل کرتی ہے۔',

  // Taxonomy Visual
  '4-Way Imbalance & Void Classification Atlas': 'امبیلنس اور ووئڈ کی 4 جہتی درجہ بندی اٹلس',
  'Four-way classification matrix comparing Volume Imbalance, Fair Value Gap, Liquidity Void, and True Opening Gap':
    'والیوم امبیلنس، فیئر ویلیو گیپ، لیکویڈیٹی ووئڈ اور حقیقی اوپننگ گیپ کا چار جہتی خاکہ',
  'Volume Imbalance': 'والیوم امبیلنس',
  '2 Candles': '2 کینڈلز',
  'Bodies: Separated': 'باڈیز: الگ',
  'Wicks: Overlapping': 'وِکس: اوورلیپنگ',
  'Micro shelf / edge': 'باریک شیلف / کنارہ',
  'Fair Value Gap': 'فیئر ویلیو گیپ',
  '3 Candles': '3 کینڈلز',
  'Bodies: Core impulse': 'باڈیز: بنیادی تیز حرکت',
  'Wicks: Zero C1/C3 touch': 'وِکس: C1/C3 صفر ٹچ',
  'Primary 3-bar PD array': 'بنیادی 3 بار PD اَرے',
  'Liquidity Void': 'لیکویڈیٹی ووئڈ',
  '3+ Candles': '3+ کینڈلز',
  'Bodies: Stacked impulse': 'باڈیز: مسلسل تیز حرکت',
  'Wicks: Minimal overlap': 'وِکس: کم سے کم اوورلیپ',
  'Macro expansion pocket': 'وسیع توسیعی خلا',
  'True Opening Gap': 'حقیقی اوپننگ گیپ',
  'Session Break': 'سیشن وقفہ',
  'Wicks: Total empty void': 'وِکس: مکمل خالی جگہ',
  'NWOG / NDOG anchor': 'NWOG / NDOG اینکر',
  'Feed Rule: Always specify CME Globex (RTH vs. ETH) or OTC Spot FX Bid/Mid before labeling a gap.':
    'فیڈ اصول: کسی گیپ کو لیبل کرنے سے پہلے ہمیشہ CME Globex (RTH بمقابلہ ETH) یا OTC اسپاٹ FX Bid/Mid کی وضاحت کریں۔',

  // NWOG Visual
  'NWOG & NDOG Session Settlement Map (New York Time, Synthetic)': 'NWOG اور NDOG سیشن سیٹلمنٹ نقشہ (نیویارک وقت، فرضی)',
  'NWOG Friday close to Sunday open and NDOG RTH vs ETH settlement diagram':
    'NWOG جمعہ کلوز تا اتوار اوپن اور NDOG RTH بمقابلہ ETH سیٹلمنٹ خاکہ',
  'NWOG: Friday Close vs. Sunday Open': 'NWOG: جمعہ کلوز بمقابلہ اتوار اوپن',
  'NDOG: RTH Cash Close vs. Overnight ETH': 'NDOG: RTH کیش کلوز بمقابلہ رات بھر ETH',
  'Overnight ETH traded here': 'رات بھر ETH ٹریڈنگ یہاں ہوئی',
  'Left (Synthetic NWOG): Friday 17:00 ET settlement to Sunday 18:00 ET open. Right (NDOG): RTH-only charts display a visual gap between 16:00 ET and 09:30 ET even though overnight ETH futures traded across that range.':
    'بائیں (فرضی NWOG): جمعہ 17:00 ET سیٹلمنٹ سے اتوار 18:00 ET اوپن۔ دائیں (NDOG): صرف RTH چارٹس 16:00 ET اور 09:30 ET کے درمیان بصری گیپ دکھاتے ہیں حالانکہ رات بھر ETH فیوچرز میں ٹریڈنگ ہوتی رہی۔',

  // 3D Scene
  '3D Gap & Liquidity Void Stage (Synthetic Motion Study)': '3D گیپ اور لیکویڈیٹی ووئڈ اسٹیج (فرضی حرکت کا مطالعہ)',
  'Pause': 'روکیں',
  'Play': 'چلائیں',
  'Reset': 'ری سیٹ',
  'Interactive 3D candle gap and liquidity void model': 'انٹرایکٹو 3D کینڈل گیپ اور لیکویڈیٹی ووئڈ ماڈل',
  '3D gap and liquidity void fallback diagram': '3D گیپ اور لیکویڈیٹی ووئڈ متبادل خاکہ',
  'Synthetic 3D candle study: switch between Volume Imbalance (2-candle body gap with overlapping wicks), Liquidity Void (multi-candle expansion leg), and True Opening Gap (zero overlap). Shaded band marks the active zone; amber line marks 50% CE.':
    'فرضی 3D کینڈل مطالعہ: والیوم امبیلنس، لیکویڈیٹی ووئڈ اور حقیقی اوپننگ گیپ کے درمیان سوئچ کریں۔ سایہ دار پٹی فعال زون اور امبر لائن 50% CE کو ظاہر کرتی ہے۔',

  // Suspension Visual
  'Suspension Block: Single Candle Framed by Dual VIs (Synthetic)': 'سسپنشن بلاک: دوہری VIs کے درمیان واحد کینڈل (فرضی)',
  'Suspension Block diagram with Candle 2 suspended between Lower VI-1 and Upper VI-2':
    'نچلی VI-1 اور اوپری VI-2 کے درمیان معلق کینڈل 2 کا سسپنشن بلاک خاکہ',
  'Upper VI-2 (Body Gap)': 'اوپری VI-2 (باڈی گیپ)',
  'Lower VI-1 (Body Gap)': 'نچلی VI-1 (باڈی گیپ)',
  'Close Invalidation': 'کلوز ان ویلیڈیشن',
  'Suspended C2 Body': 'معلق C2 باڈی',
  'Synthetic Suspension Block: C2 body [112–142] sits strictly separated from both C1 and C3 bodies while overlapping wicks hide the structure from standard outer-wick FVG scanners.':
    'فرضی سسپنشن بلاک: C2 باڈی C1 اور C3 دونوں باڈیز سے مکمل الگ رہتی ہے جبکہ اوورلیپنگ وِکس اسے عام FVG اسکینرز سے پوشیدہ رکھتی ہیں۔',

  // Calculator
  'Gap Classifier & 50% CE Calculator (Synthetic Inputs)': 'گیپ کلاسیفائر اور 50% CE کیلکولیٹر (فرضی قدریں)',
  'Bullish VI': 'بُلش VI',
  'Bearish VI': 'بیئرش VI',
  '3-Candle FVG': '3 کینڈل FVG',
  'Overlapping Bodies': 'اوورلیپنگ باڈیز',
  'Candle 1 (C1)': 'کینڈل 1 (C1)',
  'Candle 2 (C2)': 'کینڈل 2 (C2)',
  'C1 OPEN': 'C1 اوپن',
  'C1 HIGH': 'C1 ہائی',
  'C1 LOW': 'C1 لو',
  'C1 CLOSE': 'C1 کلوز',
  'C2 OPEN': 'C2 اوپن',
  'C2 HIGH': 'C2 ہائی',
  'C2 LOW': 'C2 لو',
  'C2 CLOSE': 'C2 کلوز',
  'Include Candle 3 (C3) FVG Check: ON': 'کینڈل 3 (C3) FVG چیک شامل کریں: آن',
  'Include Candle 3 (C3) FVG Check: OFF': 'کینڈل 3 (C3) FVG چیک شامل کریں: آف',
  'C3 LOW': 'C3 لو',
  'C3 HIGH': 'C3 ہائی',
  'Classification': 'درجہ بندی',
  'Gap / VI Range': 'گیپ / VI رینج',
  'Width (pts)': 'چوڑائی (پوائنٹس)',
  '50% CE Midpoint': '50% CE درمیانی نقطہ',
  'None': 'کوئی نہیں',
  'N/A': 'لاگو نہیں',
  'Bullish True Opening Gap': 'بُلش حقیقی اوپننگ گیپ',
  'Bearish True Opening Gap': 'بیئرش حقیقی اوپننگ گیپ',
  'Bullish Volume Imbalance': 'بُلش والیوم امبیلنس',
  'Bearish Volume Imbalance': 'بیئرش والیوم امبیلنس',
  'Overlapping Bodies (No VI or True Gap)': 'اوورلیپنگ باڈیز (کوئی VI یا حقیقی گیپ نہیں)',
  'Bullish Fair Value Gap (FVG)': 'بُلش فیئر ویلیو گیپ (FVG)',
  'Bearish Fair Value Gap (FVG)': 'بیئرش فیئر ویلیو گیپ (FVG)',

  // Checklist
  '6-Gate Pre-Session Gap & Void Audit Checklist': 'سیشن سے پہلے گیپ اور ووئڈ کی 6 نکاتی آڈٹ چیک لسٹ',
  'Confirm the feed and chart mode (CME ETH vs. RTH-only vs. OTC Spot FX Bid/Mid).':
    'فیڈ اور چارٹ موڈ کی تصدیق کریں (CME ETH بمقابلہ صرف RTH بمقابلہ OTC اسپاٹ FX Bid/Mid)۔',
  'Classify the exact geometry: 2-candle VI (overlapping wicks), 3-candle FVG, multi-candle Void, or True Gap.':
    'درست جیومیٹری کی درجہ بندی کریں: 2 کینڈل VI، 3 کینڈل FVG، ملٹی کینڈل ووئڈ یا حقیقی گیپ۔',
  'Record the settlement timestamp in New York time before marking any NWOG or NDOG.':
    'کسی بھی NWOG یا NDOG کو نشان زد کرنے سے پہلے نیویارک وقت کے مطابق سیٹلمنٹ وقت درج کریں۔',
  'Check whether overlapping wicks conceal a dual-VI Suspension Block.':
    'چیک کریں کہ آیا اوورلیپنگ وِکس دوہری VI والا سسپنشن بلاک تو نہیں چھپا رہیں۔',
  'Define the 50% Consequent Encroachment (CE) and exact close-based invalidation beforehand.':
    'پہلے سے 50% کانسیکوئنٹ انکروچمنٹ (CE) اور کلوز پر مبنی ان ویلیڈیشن متعین کریں۔',
  'Reject the myth that gaps always fill; verify broader liquidity and structure before acting.':
    'اس غلط مفروضے کو رد کریں کہ گیپس ہمیشہ فِل ہوتے ہیں؛ عمل سے پہلے وسیع لیکویڈیٹی اور اسٹرکچر چیک کریں۔',

  // Related Links
  'Continue Studying Imbalances & Gaps': 'امبیلنس اور گیپس کا مطالعہ جاری رکھیں',
  'Imbalance and Rebalancing: Why Price Revisits': 'امبیلنس اور ری بیلنسنگ: قیمت کی واپسی',
  'Fair Value Gaps (FVG) & Consequent Encroachment': 'فیئر ویلیو گیپس (FVG) اور کانسیکوئنٹ انکروچمنٹ',
  'Inverse Fair Value Gaps: Role Reversal': 'انورس فیئر ویلیو گیپس: کردار کی تبدیلی',
  'PD Arrays Compared: Hierarchy & Matrix': 'PD اَریز کا موازنہ: درجہ بندی اور میٹرکس',
  'Chart Setup & New York Time Reference': 'چارٹ سیٹ اپ اور نیویارک وقت کا حوالہ',
  'Liquidity: Spreads, Depth & Slippage': 'لیکویڈیٹی: اسپریڈز، ڈیپتھ اور سلپیج',

  // Sources
  'CME Group — Equity Index Futures Trading Hours & Globex Schedule':
    'CME گروپ — ایکویٹی انڈیکس فیوچرز کے اوقات اور Globex شیڈول',
  'Reference for CME Globex Sunday-to-Friday Electronic Trading Hours (ETH), daily maintenance break, and Regular Trading Hours (RTH) conventions underlying NWOG and NDOG comparisons. Verify active contract calendars before marking historical gaps.':
    'CME Globex کے اتوار تا جمعہ ETH، یومیہ مینٹیننس وقفے اور RTH اصولوں کا حوالہ جو NWOG اور NDOG موازنے کی بنیاد ہیں۔',
  'CME Group — Matching Engine & Order Book Mechanics':
    'CME گروپ — میچنگ انجن اور آرڈر بک میکانکس',
  'Clarifies why OHLC candlestick body gaps and wicks do not disclose resting limit-order queue depth or prove institutional sponsorship.':
    'واضح کرتا ہے کہ OHLC کینڈل باڈی گیپس اور وِکس ریسٹنگ لمٹ آرڈر قطار کی گہرائی یا ادارہ جاتی شمولیت ظاہر نہیں کرتے۔',
  'Investor.gov (SEC) — Stop & Limit Order Execution Mechanics':
    'Investor.gov (SEC) — اسٹاپ اور لمٹ آرڈر ایگزیکیوشن میکانکس',
  'Regulatory explanation of why stop orders convert to market orders with potential slippage across price gaps, whereas limit orders control price at the risk of non-execution.':
    'ریگولیٹری وضاحت کہ اسٹاپ آرڈرز گیپس کے دوران سلپیج کے ساتھ مارکیٹ آرڈرز میں کیوں بدلتے ہیں جبکہ لمٹ آرڈرز میں فِل نہ ہونے کا خطرہ رہتا ہے۔',

  // 5 Quiz Questions
  'Which OHLC condition uniquely defines a two-candle Bullish Volume Imbalance rather than a True Opening Gap or 3-candle Fair Value Gap?':
    'کون سی OHLC شرط دو کینڈلز کے بُلش والیوم امبیلنس کو حقیقی اوپننگ گیپ یا 3 کینڈل فیئر ویلیو گیپ سے الگ متعین کرتی ہے؟',
  'Candle 2 real body opens and stays strictly above Candle 1 real body, while their upper/lower wicks still overlap.':
    'کینڈل 2 کی اصل باڈی کینڈل 1 کی باڈی سے مکمل اوپر رہتی ہے جبکہ ان کی وِکس آپس میں اوورلیپ کرتی ہیں۔',
  'Candle 1 high sits strictly below Candle 3 low with zero wick overlap across three candles.':
    'تین کینڈلز میں کینڈل 1 کا ہائی کینڈل 3 کے لو سے نیچے رہتا ہے اور وِکس بالکل نہیں ملتیں۔',
  'Candle 2 low sits strictly above Candle 1 high with zero wick or body overlap.':
    'کینڈل 2 کا لو کینڈل 1 کے ہائی سے مکمل اوپر رہتا ہے اور وِک یا باڈی میں صفر اوورلیپ ہوتا ہے۔',
  'Executed contract volume delta on Candle 2 exceeds Candle 1 by at least 200%.':
    'کینڈل 2 کا مکمل شدہ کنٹریکٹ والیوم ڈیلٹا کینڈل 1 سے کم از کم 200% زیادہ ہو۔',
  'A Volume Imbalance is purely a two-candle OHLC body separation with overlapping wicks; zero wick overlap across two candles is a True Gap, while zero C1/C3 wick overlap across three candles defines an FVG.':
    'والیوم امبیلنس خالصتاً وِکس کے اوورلیپ کے ساتھ دو کینڈلز کی باڈی علیحدگی ہے؛ دو کینڈلز میں صفر وِک اوورلیپ حقیقی گیپ اور تین کینڈلز میں C1/C3 وِکس کا نہ ملنا FVG کہلاتا ہے۔',

  'In a synthetic example, Candle 1 closes at 5000.00 (wick high 5003.00) and Candle 2 opens at 5002.00 and closes at 5008.00 (wick low 4999.50). What is the Volume Imbalance range and its 50% Consequent Encroachment (CE)?':
    'ایک فرضی مثال میں کینڈل 1، 5000.00 پر کلوز ہوتی ہے (وِک ہائی 5003.00) اور کینڈل 2، 5002.00 پر کھل کر 5008.00 پر کلوز ہوتی ہے (وِک لو 4999.50)۔ والیوم امبیلنس رینج اور اس کا 50% CE کیا ہے؟',
  '5000.00 to 5002.00, with 50% CE at 5001.00':
    '5000.00 سے 5002.00 تک، اور 50% CE 5001.00 پر',
  '4999.50 to 5003.00, with 50% CE at 5001.25':
    '4999.50 سے 5003.00 تک، اور 50% CE 5001.25 پر',
  '5003.00 to 5008.00, with 50% CE at 5005.50':
    '5003.00 سے 5008.00 تک، اور 50% CE 5005.50 پر',
  'No Volume Imbalance exists because the wicks overlap':
    'کوئی والیوم امبیلنس موجود نہیں کیونکہ وِکس اوورلیپ کرتی ہیں',
  'Because the wicks overlap (4999.50 to 5003.00), there is no True Gap, while the separated bodies [5000.00, 5002.00] define a 2.00-point Bullish Volume Imbalance whose 50% CE midpoint is (5000.00 + 5002.00) / 2 = 5001.00.':
    'وِکس کے اوورلیپ (4999.50 تا 5003.00) کی وجہ سے یہ حقیقی گیپ نہیں ہے، جبکہ الگ باڈیز [5000.00, 5002.00] دو پوائنٹ کا بُلش والیوم امبیلنس بناتی ہیں جس کا 50% CE 5001.00 ہے۔',

  'Why can an RTH-only CME equity index futures chart display a large 09:30 ET morning gap even when the 23-hour ETH Globex feed shows continuous candles?':
    'صرف RTH دکھانے والا CME ایکویٹی انڈیکس فیوچرز چارٹ صبح 09:30 ET پر بڑا گیپ کیوں دکھا سکتا ہے حالانکہ 23 گھنٹے کا ETH Globex فیڈ مسلسل کینڈلز دکھاتا ہے؟',
  'Because RTH-only charts hide overnight ETH trading between 16:00 ET and 09:30 ET, turning overnight price movement into a visual jump.':
    'کیونکہ صرف RTH چارٹس 16:00 ET سے 09:30 ET کے درمیان رات بھر کی ETH ٹریڈنگ چھپا دیتے ہیں، جس سے رات کی حرکت بصری چھلانگ نظر آتی ہے۔',
  'Because CME exchanges cancel all overnight trades prior to the 09:30 ET equity bell.':
    'کیونکہ CME ایکسچینج صبح 09:30 ET سے پہلے رات کے تمام سودے منسوخ کر دیتی ہے۔',
  'Because ETH charts automatically convert every Volume Imbalance into a Liquidity Void.':
    'کیونکہ ETH چارٹس خودکار طور پر ہر والیوم امبیلنس کو لیکویڈیٹی ووئڈ میں بدل دیتے ہیں۔',
  'Because RTH morning gaps are always filled within the first 15 minutes of cash trading.':
    'کیونکہ RTH کے صبح کے گیپس ہمیشہ کیش ٹریڈنگ کے پہلے 15 منٹ میں فِل ہو جاتے ہیں۔',
  'An RTH-only display plots Regular Trading Hours (09:30–16:00 ET), omitting the overnight ETH Globex session during which orders actually executed across that price range.':
    'صرف RTH ڈسپلے باقاعدہ ٹریڈنگ اوقات (09:30–16:00 ET) دکھاتا ہے اور رات بھر کے ETH Globex سیشن کو چھوڑ دیتا ہے حالانکہ اس رینج میں اصل سودے ہو چکے ہوتے ہیں۔',

  'What defines a Bullish Suspension Block and its standard close-based invalidation reference?':
    'بُلش سسپنشن بلاک اور اس کے کلوز پر مبنی معیاری ان ویلیڈیشن ریفرنس کی کیا تعریف ہے؟',
  'A single Candle 2 body suspended between Lower VI-1 and Upper VI-2 with overlapping wicks; invalidated by a completed candle body closing below VI-1 low.':
    'نچلی VI-1 اور اوپری VI-2 کے درمیان اوورلیپنگ وِکس کے ساتھ معلق کینڈل 2 باڈی؛ VI-1 کے نچلے کنارے سے نیچے مکمل باڈی کلوز پر ان ویلیڈیٹ ہوتی ہے۔',
  'Three consecutive candles with zero wick overlap; invalidated whenever price touches the 50% CE midpoint.':
    'صفر وِک اوورلیپ والی تین لگاتار کینڈلز؛ 50% CE چھونے پر ان ویلیڈیٹ ہوتی ہیں۔',
  'Any Sunday evening gap on Spot FX; invalidated only at Friday market close.':
    'اسپاٹ FX پر اتوار کی شام کا کوئی بھی گیپ؛ صرف جمعہ کلوز پر ان ویلیڈیٹ ہوتا ہے۔',
  'A single doji candle whose wicks do not touch either neighbor; guaranteed to hold on first retest.':
    'ایسی ڈوجی کینڈل جس کی وِکس پڑوسی کینڈلز کو نہ چھوئیں؛ پہلے ری ٹیسٹ پر ہولڈ کی ضمانت دیتی ہے۔',
  'A Suspension Block traps Candle 2\'s real body between two consecutive Volume Imbalances while wicks overlap; structured studies define invalidation via a full candle-body close past the initiating outer VI edge.':
    'سسپنشن بلاک کینڈل 2 کی باڈی کو دو لگاتار والیوم امبیلنس کے درمیان رکھتا ہے جبکہ وِکس اوورلیپ کرتی ہیں؛ منظم مطالعات میں ابتدائی بیرونی VI کنارے کے پار مکمل باڈی کلوز سے ان ویلیڈیشن طے ہوتی ہے۔',

  'Which statement accurately evaluates the popular claim that "all market gaps always fill"?':
    'کون سا بیان اس مقبول دعوے کا درست جائزہ لیتا ہے کہ "مارکیٹ کے تمام گیپس ہمیشہ فِل ہوتے ہیں"؟',
  'It is a false generalization: routine low-liquidity session gaps often mean-revert, but macro breakaway gaps can permanently reprice an asset and trend away without filling.':
    'یہ ایک غلط عمومیت ہے: معمول کے کم لیکویڈیٹی سیشن گیپس اکثر واپس آتے ہیں، لیکن میکرو بریک اوے گیپس مستقل ری پرائسنگ کر کے فِل ہوئے بغیر آگے بڑھ سکتے ہیں۔',
  'It is a strict exchange settlement law enforced by CME clearinghouses every Friday.':
    'یہ ایکسچینج سیٹلمنٹ کا سخت قانون ہے جسے CME کلیئرنگ ہاؤس ہر جمعہ کو نافذ کرتا ہے۔',
  'It holds true for Spot FX weekend gaps, though never for equity index futures.':
    'یہ اسپاٹ FX کے ویک اینڈ گیپس پر ہمیشہ لاگو ہوتا ہے، لیکن انڈیکس فیوچرز پر کبھی نہیں۔',
  'It guarantees that limit orders placed at a gap 50% CE always execute profitably.':
    'یہ ضمانت دیتا ہے کہ گیپ کے 50% CE پر لگائے گئے لمٹ آرڈرز ہمیشہ منافع میں فِل ہوں گے۔',
  'Gaps and imbalances reflect fast repricing or session breaks rather than an obligation to return; blindly fading breakaway gaps can expose traders to unbounded trend continuation.':
    'گیپس اور امبیلنس تیز ری پرائسنگ یا سیشن وقفے کو ظاہر کرتے ہیں نہ کہ واپسی کی پابندی کو؛ بریک اوے گیپس کے خلاف اندھا دھند ٹریڈ لینا خطرناک نقصان کا باعث بن سکتا ہے۔',
  'All synthetic NQ, ES, and Spot FX body-gap, NWOG/NDOG, and Suspension Block examples are educational OHLC studies, not exchange depth feeds or predictive guarantees.':
    'NQ، ES اور اسپاٹ FX میں باڈی گیپ، NWOG/NDOG اور سسپنشن بلاک کی تمام فرضی مثالیں صرف تعلیمی OHLC مطالعات ہیں، نہ کہ ایکسچینج آرڈر بک فیڈز یا پیش گوئی کی ضمانتیں۔',

  // 2D Gap & Void Motion Stage (Scene replacement)
  'Gap & Liquidity Void Motion Stage (Synthetic 2D Study)':
    'گیپ اور لیکویڈیٹی ووئڈ موشن اسٹیج (فرضی 2D مطالعہ)',
  'Interactive candle gap and liquidity void model':
    'انٹرایکٹو کینڈل گیپ اور لیکویڈیٹی ووئڈ ماڈل',
  'Synthetic 2D candle study: switch between Volume Imbalance (2-candle body gap with overlapping wicks), Liquidity Void (multi-candle expansion leg), and True Opening Gap (zero overlap). Shaded band marks the active zone; amber line marks 50% CE.':
    'فرضی 2D کینڈل مطالعہ: والیوم امبیلنس (اوورلیپنگ وِکس کے ساتھ 2 کینڈل باڈی گیپ)، لیکویڈیٹی ووئڈ (ملٹی کینڈل توسیعی لہر) اور حقیقی اوپننگ گیپ (صفر اوورلیپ) کے درمیان سوئچ کریں۔ شیڈڈ پٹی فعال زون اور امبر لکیر 50% CE دکھاتی ہے۔',
  '2-Bar Body Gap': '2-بار باڈی گیپ',
  'Multi-Bar Air Pocket': 'ملٹی بار ایئر پاکٹ',
  'Zero Overlap': 'صفر اوورلیپ',
  'C2 (VI)': 'C2 (VI)',
  'CE Test': 'CE ٹیسٹ',
  'Void Leg': 'ووئڈ لہر',
  'Close': 'کلوز',
  'Open': 'اوپن',
  'CE Touch': 'CE ٹچ',
  '1 / 4 · C1 Establishes Upper Wick': '1 / 4 · C1 اوپری وِک بناتی ہے',
  'Candle 1 closes at 5000.00 with an upper wick reaching 5003.00.':
    'کینڈل 1، 5000.00 پر کلوز ہوتی ہے جبکہ اوپری وِک 5003.00 تک جاتی ہے۔',
  '2 / 4 · C2 Opens Above C1 Close': '2 / 4 · C2، C1 کلوز سے اوپر کھلتی ہے',
  'Candle 2 opens at 5002.00—above C1 body—leaving a 2-point body gap.':
    'کینڈل 2، 5002.00 پر کھلتی ہے—C1 باڈی سے اوپر—اور 2 پوائنٹ کا باڈی گیپ چھوڑتی ہے۔',
  '3 / 4 · Overlapping Wick Probe': '3 / 4 · اوورلیپنگ وِک پروب',
  'C2 wicks down into C1 upper shadow, hiding the Volume Imbalance from outer-wick scanners.':
    'C2 کی وِک C1 کے اوپری سائے میں نیچے جاتی ہے، جس سے والیوم امبیلنس عام وِک اسکینرز سے چھپ جاتا ہے۔',
  '4 / 4 · Retest at 50% CE Pivot': '4 / 4 · 50% CE پِیوٹ پر ری ٹیسٹ',
  'Price later taps the 50% CE (5001.00) inside the [5000.00–5002.00] body gap and holds.':
    'قیمت بعد میں [5000.00–5002.00] باڈی گیپ کے اندر 50% CE (5001.00) کو چھو کر سنبھل جاتی ہے۔',
  '1 / 4 · Base Consolidation': '1 / 4 · بنیادی کنسولیڈیشن',
  'Candle 1 anchors the origin before rapid multi-candle expansion.':
    'کینڈل 1 تیز ملٹی کینڈل توسیع سے پہلے آغاز کی بنیاد رکھتی ہے۔',
  '2 / 4 · First Impulse Leg': '2 / 4 · پہلی تیز لہر',
  'Candle 2 expands sharply upward with minimal pullback wick.':
    'کینڈل 2 معمولی پل بیک وِک کے ساتھ تیزی سے اوپر پھیلتی ہے۔',
  '3 / 4 · Stacked Expansion Corridor': '3 / 4 · مسلسل توسیعی راہداری',
  'Candle 3 stacks another wide range bar, forming a broad Liquidity Void.':
    'کینڈل 3 ایک اور بڑی رینج بار بناتی ہے جس سے وسیع لیکویڈیٹی ووئڈ بنتا ہے۔',
  '4 / 4 · Macro Expansion Complete': '4 / 4 · میکرو توسیع مکمل',
  'Four stacked bars leave a wide thin-participation corridor with 50% CE at the midpoint.':
    'چار مسلسل بارز درمیانی نقطے پر 50% CE کے ساتھ ایک وسیع کم شرکت والی راہداری چھوڑتی ہیں۔',
  '1 / 4 · Pre-Break Settlement Close': '1 / 4 · وقفے سے پہلے سیٹلمنٹ کلوز',
  'Session closes at C1 (20100.00) with high at 20102.00 before market halt.':
    'مارکیٹ وقفے سے پہلے سیشن C1 (20100.00) پر کلوز ہوتا ہے جس کا ہائی 20102.00 ہے۔',
  '2 / 4 · Reopen Prints Disconnected': '2 / 4 · ری اوپن پر مکمل فاصلہ',
  'Next session opens at 20140.00, leaving total empty chart space.':
    'اگلا سیشن 20140.00 پر کھلتا ہے اور چارٹ پر مکمل خالی جگہ چھوڑتا ہے۔',
  '3 / 4 · Zero Wick or Body Overlap': '3 / 4 · وِک یا باڈی کا صفر اوورلیپ',
  'Neither bodies nor wicks overlap between C1 High and C2 Low.':
    'C1 ہائی اور C2 لو کے درمیان نہ باڈیز اوورلیپ کرتی ہیں اور نہ وِکس۔',
  '4 / 4 · CE Midpoint Reference': '4 / 4 · CE وسطی حوالہ',
  '50% CE divides the true opening gap as an equilibrium reference.':
    '50% CE حقیقی اوپننگ گیپ کو توازن کے حوالے کے طور پر تقسیم کرتا ہے۔',
  'Step': 'مرحلہ',
};
