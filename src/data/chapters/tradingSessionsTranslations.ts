export const tradingSessionsTranslations: Record<string, string> = {
  // Document metadata & summary
  'Trading Sessions: Time and Liquidity — The Global Clock': 'ٹریڈنگ سیشنز: وقت اور لیکویڈیٹی — عالمی گھڑی',
  'Trading Sessions: Time and Liquidity & The Global Clock (NY DST, CME vs FX)':
    'ٹریڈنگ سیشنز: وقت، لیکویڈیٹی اور عالمی گھڑی (نیویارک DST، CME بمقابلہ فاریکس)',
  'Master trading sessions, time and liquidity: America/New_York DST rules, US-UK mismatch weeks, Pakistan (PKT) & Tokyo conversions, London-NY overlaps, CME Globex breaks vs. spot FX, and 20-minute macro observation rules.':
    'ٹریڈنگ سیشنز، وقت اور لیکویڈیٹی سمجھیں: America/New_York DST قواعد، امریکہ-برطانیہ فرق کے ہفتے، پاکستان (PKT) اور ٹوکیو تبدیلیاں، لندن-نیویارک اوورلیپ، CME Globex بریک بمقابلہ اسپاٹ فاریکس اور 20 منٹ میکرو مشاہداتی اصول۔',
  'Trading sessions organize global market liquidity around regional business hours—Sydney, Tokyo, London, and New York—creating recurring volume peaks during session overlaps like London–New York. Because US and UK daylight-saving shifts occur in different weeks and futures, spot FX, and equities run on distinct calendars, reliable study anchors every window to date-aware America/New_York local time.':
    'ٹریڈنگ سیشنز عالمی مارکیٹ لیکویڈیٹی کو علاقائی کاروباری اوقات—سڈنی، ٹوکیو، لندن اور نیویارک—کے گرد منظم کرتے ہیں، جس سے لندن-نیویارک جیسے اوورلیپس میں والیوم کے ابھار بنتے ہیں۔ چونکہ امریکہ اور برطانیہ کے ڈے لائٹ سیونگ ہفتے مختلف ہوتے ہیں اور فیوچرز، اسپاٹ فاریکس اور ایکویٹیز الگ کیلنڈرز پر چلتے ہیں، اس لیے قابلِ اعتماد مطالعہ ہر ونڈو کو تاریخ کے مطابق America/New_York وقت سے جوڑتا ہے۔',
  'Anchor every ICT-style chart and study window to date-aware America/New_York rather than a static UTC-5 or UTC-4 offset—especially when converting to non-DST zones like Pakistan (PKT, UTC+5) or Tokyo (JST, UTC+9).':
    'ہر ICT طرز کے چارٹ اور مطالعاتی ونڈو کو مقررہ UTC-5 یا UTC-4 کے بجائے تاریخ کے مطابق America/New_York سے جوڑیں—خاص طور پر پاکستان (PKT، UTC+5) یا ٹوکیو (JST، UTC+9) جیسے غیر DST زونز میں تبدیل کرتے وقت۔',
  'US and UK daylight-saving switches fall on different Sundays (creating ~3 mismatch weeks in March and 1 week in October), temporarily shrinking the London–New York gap from 5 hours to 4 hours.':
    'امریکہ اور برطانیہ کے ڈے لائٹ سیونگ تغیرات مختلف اتواروں کو ہوتے ہیں (مارچ میں تقریباً 3 اور اکتوبر میں 1 فرق کا ہفتہ)، جس سے لندن اور نیویارک کا فرق عارضی طور پر 5 کے بجائے 4 گھنٹے رہ جاتا ہے۔',
  'Spot FX OTC (24/5 with 17:00 ET rollover), CME Globex equity index futures (18:00–17:00 ET with a daily 17:00–18:00 ET maintenance break), and NYSE Regular Trading Hours (09:30–16:00 ET) operate on separate calendars.':
    'اسپاٹ فاریکس OTC (24/5 اور 17:00 ET رول اوور)، CME Globex انڈیکس فیوچرز (18:00–17:00 ET مع روزانہ 17:00–18:00 ET مینٹیننس وقفہ)، اور NYSE ریگولر ٹریڈنگ آورز (09:30–16:00 ET) الگ الگ کیلنڈرز پر چلتے ہیں۔',
  'Session windows and 20-minute macro intervals are observation filters for measuring spread, activity, and failure rates—not proof that an algorithm forces predetermined price moves.':
    'سیشن ونڈوز اور 20 منٹ کے میکرو وقفے اسپریڈ، سرگرمی اور ناکامیوں کو ناپنے کے مشاہداتی فلٹرز ہیں—اس بات کا ثبوت نہیں کہ کوئی الگورتھم پہلے سے طے حرکت کراتا ہے۔',
  'Chapter 37 Contents — 9 Sections': 'باب 37 کے مندرجات — 9 حصے',
  '19 October 2026': '19 اکتوبر 2026',
  '30 November 2026': '30 نومبر 2026',

  // Section 1
  'New York Local Time, America/New_York, and Daylight-Saving Rules':
    'نیویارک کا مقامی وقت، America/New_York اور ڈے لائٹ سیونگ کے قواعد',
  'If you are new to global markets, it can feel surprising that price wakes up at different hours depending on where you live. Financial markets are not a single room running on one fixed watch; they are a rolling relay of regional banking centers, centralized futures exchanges, and cash stock markets. Before you ever mark a high or low, your Chart Setup in New York Time must lock onto the right calendar-aware clock.':
    'اگر آپ عالمی منڈیوں میں نئے ہیں تو یہ دیکھ کر حیرت ہو سکتی ہے کہ آپ کے شہر کے وقت کے لحاظ سے مارکیٹ مختلف گھنٹوں میں تیز کیوں ہوتی ہے۔ مالی منڈیاں کسی ایک مقررہ گھڑی پر نہیں چلتیں بلکہ علاقائی بینکنگ مراکز، مرکزی فیوچرز ایکسچینجز اور کیش اسٹاک مارکیٹوں کی مسلسل زنجیر ہیں۔ کوئی ہائی یا لو نشان زد کرنے سے پہلے آپ کا نیویارک ٹائم چارٹ سیٹ اپ درست کیلنڈر سے جڑی گھڑی پر ہونا ضروری ہے۔',
  'Calendar Regime (2026 Example)': 'کیلنڈر نظام (2026 کی مثال)',
  'New York (ET)': 'نیویارک (ET)',
  'London (GMT/BST)': 'لندن (GMT/BST)',
  'NY → London Gap': 'نیویارک ← لندن فرق',
  'Tokyo (JST, No DST)': 'ٹوکیو (JST، بغیر DST)',
  'Pakistan (PKT, No DST)': 'پاکستان (PKT، بغیر DST)',
  'Winter Standard (Jan 2026)': 'سردیوں کا معیار (جنوری 2026)',
  'EST (UTC-5)': 'EST (UTC-5)',
  'GMT (UTC+0)': 'GMT (UTC+0)',
  '5 hours': '5 گھنٹے',
  'UTC+9 (NY +14h)': 'UTC+9 (نیویارک +14 گھنٹے)',
  'UTC+5 (NY +10h)': 'UTC+5 (نیویارک +10 گھنٹے)',
  'Spring Mismatch (8–28 Mar 2026)': 'بہار کا فرق ہفتہ (8–28 مارچ 2026)',
  'EDT (UTC-4)': 'EDT (UTC-4)',
  '4 hours': '4 گھنٹے',
  'UTC+9 (NY +13h)': 'UTC+9 (نیویارک +13 گھنٹے)',
  'UTC+5 (NY +9h)': 'UTC+5 (نیویارک +9 گھنٹے)',
  'Summer Daylight (Jul 2026)': 'گرمیوں کا ڈے لائٹ (جولائی 2026)',
  'BST (UTC+1)': 'BST (UTC+1)',
  'Autumn Mismatch (25 Oct–1 Nov 2026)': 'خزاں کا فرق ہفتہ (25 اکتوبر–1 نومبر 2026)',
  'Practical Conversion Rule: Pakistan Standard Time (PKT, UTC+5) and Japan Standard Time (JST, UTC+9) never observe daylight saving. Whenever New York springs forward in March, a fixed New York window moves one hour earlier on your Karachi or Tokyo wall clock.':
    'عملی تبدیلی کا اصول: پاکستان اسٹینڈرڈ ٹائم (PKT، UTC+5) اور جاپان اسٹینڈرڈ ٹائم (JST، UTC+9) میں ڈے لائٹ سیونگ نہیں ہوتی۔ جب بھی نیویارک مارچ میں گھڑی ایک گھنٹہ آگے کرتا ہے تو نیویارک کا مقررہ وقت کراچی یا ٹوکیو کی گھڑی پر ایک گھنٹہ پہلے آ جاتا ہے۔',

  // Section 2
  'Choosing Session Observation Windows vs. Exchange Core Openings':
    'سیشن کی مشاہداتی ونڈوز بمقابلہ ایکسچینج کے اصل اوقاتِ آغاز',
  "Beginners frequently confuse two very different ideas: an actual exchange opening bell (such as the New York Stock Exchange ringing at 09:30 ET) and a researcher's chosen observation bracket—often discussed under Killzones Explained. Separating official exchange schedules from analytical study windows keeps your journal honest.":
    'نئے ٹریڈرز اکثر دو بالکل مختلف باتوں کو آپس میں ملا دیتے ہیں: ایکسچینج کے کھلنے کی اصل گھنٹی (مثلاً 09:30 ET پر نیویارک اسٹاک ایکسچینج) اور محقق کا منتخب کردہ مشاہداتی وقفہ—جسے اکثر کِل زونز کی تشریح میں پڑھا جاتا ہے۔ سرکاری اوقات اور مطالعاتی ونڈوز کو الگ رکھنا آپ کے جرنل کو درست رکھتا ہے۔',
  'Session / Study Reference': 'سیشن / مطالعاتی حوالہ',
  'Stated NY Window': 'بیان کردہ نیویارک ونڈو',
  'Winter PKT (UTC+5)': 'سردیاں PKT (UTC+5)',
  'Summer PKT (UTC+5)': 'گرمیاں PKT (UTC+5)',
  'Primary Analytical Focus': 'بنیادی تجزیاتی توجہ',
  'Asian-Range Study': 'ایشیائی رینج کا مطالعہ',
  '20:00 – 00:00 ET': '20:00 – 00:00 ET',
  '06:00 – 10:00 PKT (+1d)': '06:00 – 10:00 PKT (+1 دن)',
  '05:00 – 09:00 PKT (+1d)': '05:00 – 09:00 PKT (+1 دن)',
  'Overnight consolidation boundaries & thin-range sweep context':
    'رات بھر کی کنسولیڈیشن حدود اور کم رینج سویپ کا پس منظر',
  'London-Open Study': 'لندن اوپن کا مطالعہ',
  '02:00 – 05:00 ET': '02:00 – 05:00 ET',
  '12:00 – 15:00 PKT': '12:00 – 15:00 PKT',
  '11:00 – 14:00 PKT': '11:00 – 14:00 PKT',
  'European morning participation & early range expansion':
    'یورپی صبح کی شرکت اور ابتدائی رینج توسیع',
  'Forex NY Study (Ep. 8 & 17)': 'فاریکس نیویارک مطالعہ (اقساط 8 اور 17)',
  '07:00 – 10:00 ET': '07:00 – 10:00 ET',
  '17:00 – 20:00 PKT': '17:00 – 20:00 PKT',
  '16:00 – 19:00 PKT': '16:00 – 19:00 PKT',
  'FX overlap with 08:30 macro economic releases':
    '08:30 کی معاشی خبروں کے ساتھ فاریکس اوورلیپ',
  'NY Morning Study': 'نیویارک صبح کا مطالعہ',
  '08:00 – 11:00 ET': '08:00 – 11:00 ET',
  '18:00 – 21:00 PKT': '18:00 – 21:00 PKT',
  'London–NY overlap, 08:30 news, and 09:30 equity cash open':
    'لندن-نیویارک اوورلیپ، 08:30 خبریں اور 09:30 ایکویٹی کیش اوپن',
  'NYSE Core Cash Session (RTH)': 'NYSE مرکزی کیش سیشن (RTH)',
  '09:30 – 16:00 ET': '09:30 – 16:00 ET',
  '19:30 – 02:00 PKT (+1d)': '19:30 – 02:00 PKT (+1 دن)',
  '18:30 – 01:00 PKT (+1d)': '18:30 – 01:00 PKT (+1 دن)',
  'Official U.S. stock & ETF auction opening and closing bell':
    'امریکی حصص اور ETF نیلامی کی سرکاری افتتاحی اور اختتامی گھنٹی',

  // Section 3
  'The 20-Minute Macro Windows: Observation Filters vs. Algorithmic Myths':
    '20 منٹ کے میکرو ونڈوز: مشاہداتی فلٹرز بمقابلہ الگورتھم مفروضے',
  'Inside broader morning or afternoon sessions, traders often zoom into short twenty-minute brackets straddling the top of the hour (for instance, :50 to :10). Used properly—such as when studying Opening Gap Matrices or the Silver Bullet model—a short clock bracket acts like a microscope that keeps your backtest focused rather than drifting across twelve random hours.':
    'صبح یا دوپہر کے بڑے سیشنز کے اندر ٹریڈرز اکثر گھنٹے کے سرے پر 20 منٹ کے مختصر وقفوں (مثلاً :50 سے :10) پر توجہ دیتے ہیں۔ اگر اسے درست انداز میں استعمال کیا جائے—مثلاً اوپننگ گیپ میٹرکس یا سلور بُلٹ ماڈل کے مطالعے میں—تو یہ مختصر گھڑی کا وقفہ بیک ٹیسٹ کو بارہ بے ترتیب گھنٹوں کے بجائے مرکوز رکھنے کا عدسہ بن جاتا ہے۔',
  'Pre-Define the Bracket: Fix exact start/end minutes in America/New_York before opening historical charts so you cannot nudge boundaries after seeing a candle.':
    'وقفہ پہلے طے کریں: تاریخی چارٹ کھولنے سے پہلے America/New_York میں آغاز و اختتام کے عین منٹ مقرر کریں تاکہ کینڈل دیکھ کر حدود کھسکائی نہ جا سکیں۔',
  'Log Non-Event Days: Count days inside the macro window where no valid setup formed alongside winning and losing trades.':
    'بغیر سیٹ اپ کے دن درج کریں: کامیاب اور ناکام سودوں کے ساتھ وہ دن بھی گنیں جب میکرو ونڈو میں کوئی اہل سیٹ اپ نہیں بنا۔',
  'Run an Out-of-Window Control: Test the identical entry criteria during adjacent 20-minute intervals to verify whether the window actually adds signal.':
    'ونڈو سے باہر کنٹرول ٹیسٹ کریں: یہی انٹری شرائط متصل 20 منٹ کے وقفوں پر آزما کر دیکھیں کہ آیا یہ ونڈو واقعی کوئی فرق ڈالتی ہے۔',

  // Section 4
  'Forex vs. Index Windows: Episode Context and Multi-Product Calendars':
    'فاریکس بمقابلہ انڈیکس ونڈوز: اقساط کا پس منظر اور مختلف کیلنڈرز',
  'One of the fastest ways to confuse a trading journal is mixing spot currency timings with U.S. equity index futures timings. Spot EUR/USD responds heavily to European bond flows at 03:00 ET and U.S. data at 08:30 ET, whereas E-mini Nasdaq-100 (NQ) and S&P 500 (ES) volume concentrates sharply around the 09:30 ET stock market open and Lunch and Afternoon Session Models.':
    'ٹریڈنگ جرنل الجھانے کا تیز ترین طریقہ اسپاٹ کرنسی کے اوقات کو امریکی انڈیکس فیوچرز کے اوقات میں گڈمڈ کرنا ہے۔ اسپاٹ EUR/USD یورپی بانڈ فلو (03:00 ET) اور امریکی ڈیٹا (08:30 ET) پر ردعمل دیتا ہے، جبکہ ای-منی نیسڈیک (NQ) اور S&P 500 (ES) کا والیوم 09:30 ET اسٹاک مارکیٹ اوپن اور دوپہر کے سیشن ماڈلز کے گرد سمٹتا ہے۔',
  'Journal Standard: Every screenshot should display four tags—Instrument (e.g., EUR/USD vs. NQ), Data Feed (Spot Broker vs. CME Globex), Calendar Date, and America/New_York local time.':
    'جرنل کا معیار: ہر اسکرین شاٹ پر چار ٹیگ ہونے چاہئیں—آلہ (مثلاً EUR/USD بمقابلہ NQ)، ڈیٹا فیڈ (اسپاٹ بروکر بمقابلہ CME Globex)، تاریخ اور America/New_York مقامی وقت۔',

  // Section 5
  'Global FX Overlaps, Liquidity Depth, and Spread Compression':
    'عالمی فاریکس اوورلیپس، لیکویڈیٹی کی گہرائی اور اسپریڈ میں کمی',
  'Across a full 24-hour weekday cycle, institutional liquidity rises and falls as desks in Sydney, Tokyo, London, and New York open and close. When only one regional center is active—such as late Sydney or early Asian hours—order books are thinner, ranges often stay narrower, and spreads widen slightly on minor pairs.':
    'کاروباری دن کے پورے 24 گھنٹوں میں سڈنی، ٹوکیو، لندن اور نیویارک کے ڈیسک کھلنے اور بند ہونے کے ساتھ ادارہ جاتی لیکویڈیٹی گھٹتی بڑھتی ہے۔ جب صرف ایک علاقائی مرکز فعال ہو—جیسے دیر رات سڈنی یا ابتدائی ایشیائی گھنٹے—تو آرڈر بک پتلی، رینجز تنگ اور چھوٹے جوڑوں پر اسپریڈ قدرے زیادہ ہوتے ہیں۔',
  'When two major financial hubs overlap, competing liquidity providers, corporate hedgers, and speculators interact simultaneously. In spot FX, two recurring overlaps stand out, alongside the transition studied in Asian Range & London Open:':
    'جب دو بڑے مالی مراکز کا وقت آپس میں ملتا ہے تو لیکویڈیٹی فراہم کنندگان، کارپوریٹ ہیجرز اور ٹریڈرز بیک وقت سرگرم ہوتے ہیں۔ اسپاٹ فاریکس میں ایشیائی رینج اور لندن اوپن کی منتقلی کے ساتھ دو نمایاں اوورلیپس سامنے آتے ہیں:',
  'Tokyo–London Overlap (~03:00–04:00 ET in standard winter / varies by DST): Bridges late Asian bank flows with early European order flow; modest volume lift, especially on JPY and EUR crosses.':
    'ٹوکیو–لندن اوورلیپ (سردیوں میں ~03:00–04:00 ET / DST کے مطابق متغیر): دیر ایشیائی بینک فلو کو ابتدائی یورپی آرڈر فلو سے جوڑتا ہے؛ خاص طور پر JPY اور EUR کراسز میں والیوم بڑھتا ہے۔',
  "London–New York Overlap (~08:00–12:00 ET): Combines Europe's largest FX center with North America's morning desk, U.S. macro releases (08:30 ET), and the U.S. stock open (09:30 ET)—typically producing the tightest spreads and deepest intraday participation.":
    'لندن–نیویارک اوورلیپ (~08:00–12:00 ET): یورپ کے سب سے بڑے فاریکس مرکز کو شمالی امریکہ کی صبح، 08:30 ET کی خبروں اور 09:30 ET اسٹاک اوپن سے ملاتا ہے—جو عموماً سب سے کم اسپریڈ اور گہری انٹرا ڈے شرکت پیدا کرتا ہے۔',
  "17:00 ET Rollover Valley (~16:55–17:15 ET): Between the New York afternoon close and Sydney's fresh day, bank liquidity thins dramatically as swaps/rollovers settle, causing sudden bid-ask spread spikes on spot FX feeds.":
    '17:00 ET رول اوور وادی (~16:55–17:15 ET): نیویارک کے اختتام اور سڈنی کے نئے دن کے درمیان سویپ/رول اوور تصفیے کے وقت بینک لیکویڈیٹی شدید کم ہو جاتی ہے، جس سے اسپاٹ فاریکس پر بڈ-آسک اسپریڈ اچانک پھیل جاتے ہیں۔',

  // Section 6
  'CME Globex 23-Hour Futures vs. Spot FX OTC & Equity RTH Clocks':
    'CME Globex 23 گھنٹے فیوچرز بمقابلہ اسپاٹ فاریکس OTC اور ایکویٹی RTH گھڑیاں',
  'Even when two charts display the same New York wall clock, the underlying market mechanics differ sharply across asset classes. Confusing an exchange maintenance pause with a forex rollover—or treating pre-market futures like the NYSE cash open—leads to bad gap and stop-placement assumptions.':
    'چاہے دو چارٹس پر نیویارک کی ایک ہی گھڑی چل رہی ہو، مختلف اثاثوں کی اندرونی ساخت بالکل الگ ہوتی ہے۔ ایکسچینج کے مینٹیننس وقفے کو فاریکس رول اوور سمجھ لینا—یا پری مارکیٹ فیوچرز کو NYSE کیش اوپن مان لینا—گیپ اور اسٹاپ لاس کے غلط اندازوں کو جنم دیتا ہے۔',
  'Market / Venue': 'مارکیٹ / مرکز',
  'Daily Trading Schedule (ET)': 'روزانہ ٹریڈنگ شیڈول (ET)',
  'Daily Pause / Rollover': 'روزانہ وقفہ / رول اوور',
  'Key Intraday Inflection Events': 'اہم انٹرا ڈے موڑ کے واقعات',
  'CME Globex Index Futures (ES, NQ)': 'CME Globex انڈیکس فیوچرز (ES, NQ)',
  '18:00 ET – 17:00 ET (Sun–Fri)': '18:00 ET – 17:00 ET (اتوار تا جمعہ)',
  '60-min Maintenance Break: 17:00–18:00 ET Mon–Thu (closed Fri 17:00–Sun 18:00)':
    '60 منٹ مینٹیننس بریک: پیر تا جمعرات 17:00–18:00 ET (جمعہ 17:00 تا اتوار 18:00 بند)',
  '18:00 ET electronic open, 08:30 ET macro releases, 09:30 ET RTH cash open, 16:00 ET cash close':
    '18:00 ET الیکٹرانک اوپن، 08:30 ET معاشی خبریں، 09:30 ET کیش اوپن، 16:00 ET کیش کلوز',
  'Spot FX (Decentralized OTC)': 'اسپاٹ فاریکس (غیر مرکزی OTC)',
  'Continuous 24/5 (~17:00 ET Sun – 17:00 ET Fri)': 'مسلسل 24/5 (~اتوار 17:00 ET تا جمعہ 17:00 ET)',
  'No exchange halt; 17:00 ET daily rollover & wide bid-ask spreads':
    'کوئی ایکسچینج بندش نہیں؛ روزانہ 17:00 ET رول اوور اور وسیع اسپریڈ',
  'Tokyo 09:00 JST, London 08:00 GMT/BST, NY 08:00–12:00 ET overlap':
    'ٹوکیو 09:00 JST، لندن 08:00 GMT/BST، نیویارک 08:00–12:00 ET اوورلیپ',
  'NYSE / Nasdaq Cash Equities (RTH)': 'NYSE / نیسڈیک کیش ایکویٹیز (RTH)',
  '09:30 ET – 16:00 ET (Mon–Fri)': '09:30 ET – 16:00 ET (پیر تا جمعہ)',
  'Closed overnight (extended-hours sessions have thinner depth)':
    'رات بھر بند (ایکسٹینڈڈ آورز میں گہرائی کم ہوتی ہے)',
  '09:30 ET opening auction, 12:00 ET midday lull, 15:50–16:00 ET closing auction':
    '09:30 ET افتتاحی نیلامی، 12:00 ET دوپہر کی سستی، 15:50–16:00 ET اختتامی نیلامی',
  'Because CME Globex equity futures halt completely between 17:00 and 18:00 ET, the 18:00 ET print starts a new exchange trade date and can leave a genuine settlement-to-reopen gap. Spot FX, by contrast, never shuts its servers at 17:00 ET; instead, liquidity providers pull quotes briefly during rollover, widening spreads without an official exchange bell.':
    'چونکہ CME Globex انڈیکس فیوچرز 17:00 سے 18:00 ET کے درمیان مکمل طور پر رک جاتے ہیں، اس لیے 18:00 ET کا پرنٹ ایک نئی ایکسچینج ٹریڈ تاریخ شروع کرتا ہے اور حقیقی سیٹلمنٹ تا ری اوپن گیپ بنا سکتا ہے۔ اس کے برعکس اسپاٹ فاریکس 17:00 ET پر سرور بند نہیں کرتا بلکہ لیکویڈیٹی فراہم کنندگان رول اوور پر مختصراً کوٹس سکیڑتے ہیں جس سے اسپریڈ پھیلتا ہے۔',

  // Section 7
  'Interactive 3D Liquidity Depth Study, Handoff Simulator & DST Clock Converter':
    'انٹرایکٹو 3D لیکویڈیٹی گہرائی کا مطالعہ، ہینڈ آف سمیولیٹر اور DST کلاک کنورٹر',
  'Explore all three interactive tools below to connect regional liquidity, session handoffs, and exact clock math: first inspect the 3D Session Liquidity Depth scene across three regimes, next step through the 4-stage Asian-to-New-York liquidity handoff, and finally convert any New York time across UTC, London, Tokyo (JST), and Pakistan (PKT) under Winter EST, Summer EDT, and US–UK Mismatch weeks.':
    'علاقائی لیکویڈیٹی، سیشن کی منتقلی اور درست گھڑی کے حساب کو جوڑنے کے لیے نیچے دیے گئے تینوں انٹرایکٹو ٹولز استعمال کریں: پہلے 3D سیشن لیکویڈیٹی منظر دیکھیں، پھر ایشیا تا نیویارک 4 مرحلوں کا سمیولیٹر چلائیں، اور آخر میں سردیوں کے EST، گرمیوں کے EDT اور امریکہ-برطانیہ فرق ہفتوں کے تحت کسی بھی نیویارک وقت کو UTC، لندن، ٹوکیو (JST) اور پاکستان (PKT) میں تبدیل کریں۔',

  // Section 8
  'Common Time-Zone Mistakes, DST Mismatch Traps, and Calendar Blunders':
    'ٹائم زون کی عام غلطیاں، DST فرق کے جال اور کیلنڈر کی بھول',
  'Most timing errors in backtesting and live observation come from silent clock assumptions rather than chart-reading difficulty. Reviewing these recurring traps prevents false conclusions before you log dozens of mislabeled trades.':
    'بیک ٹیسٹنگ اور لائیو مشاہدے میں وقت کی زیادہ تر غلطیاں چارٹ پڑھنے کی مشکل کے بجائے گھڑی کے غیر محسوس مفروضوں سے پیدا ہوتی ہیں۔ ان بار بار ہونے والے جالوں کو سمجھنا غلط نتائج درج کرنے سے بچاتا ہے۔',
  'Common Trap': 'عام جال',
  'Why It Breaks Analysis': 'تجزیہ کیوں خراب ہوتا ہے',
  'Corrective Rule': 'اصلاحی اصول',
  'Hardcoding NY = UTC-5 Year-Round': 'سال بھر نیویارک = UTC-5 فرض کرنا',
  'Shifts every study window by 1 hour for ~8 months of EDT (UTC-4) in PKT and JST':
    'PKT اور JST میں تقریباً 8 ماہ EDT (UTC-4) کے دوران ہر مطالعاتی ونڈو کو 1 گھنٹہ کھسکا دیتا ہے',
  'Set platform & spreadsheets to America/New_York IANA timezone':
    'پلیٹ فارم اور اسپریڈشیٹس کو IANA ٹائم زون America/New_York پر سیٹ کریں',
  'Ignoring US–UK Mismatch Weeks': 'امریکہ-برطانیہ DST فرق ہفتوں کو نظرانداز کرنا',
  'During ~3 weeks in March and 1 week in Oct, London sits 4 hours ahead of NY instead of 5':
    'مارچ کے ~3 ہفتوں اور اکتوبر کے 1 ہفتے میں لندن نیویارک سے 5 کے بجائے 4 گھنٹے آگے ہوتا ہے',
  'Check UK vs. US DST calendar dates before comparing 02:00–05:00 ET to 08:00 London':
    '02:00–05:00 ET کا لندن 08:00 سے موازنہ کرنے سے پہلے UK بمقابلہ US DST تاریخیں دیکھیں',
  'Trading Spot FX at 17:00 ET Rollover': '17:00 ET رول اوور پر اسپاٹ فاریکس ٹریڈ کرنا',
  'Extreme bid-ask spread widening can trigger stops without genuine directional volume':
    'بڈ-آسک اسپریڈ کا اچانک پھیلاؤ بغیر حقیقی والیوم کے اسٹاپ ہٹ کر سکتا ہے',
  'Pause execution around 16:55–17:15 ET and confirm CME 17:00–18:00 ET halt':
    '16:55–17:15 ET کے گرد ایگزیکیوشن روکیں اور CME 17:00–18:00 ET وقفہ چیک کریں',
  'Merging Forex & Index Killzones': 'فاریکس اور انڈیکس کِل زونز کو آپس میں ملانا',
  'Applies 07:00–10:00 FX timing blindly to NQ/ES or ignores 09:30 ET cash open dynamics':
    '07:00–10:00 فاریکس وقت کو اندھا دھند NQ/ES پر لاگو کرتا یا 09:30 ET کیش اوپن کو نظرانداز کرتا ہے',
  'Tag every observation with product class, data feed, and exact original study window':
    'ہر مشاہدے پر آلے کی قسم، ڈیٹا فیڈ اور اصل مطالعاتی ونڈو درج کریں',
  'Cherry-Picking In-Window Winners': 'ونڈو کے اندر سے صرف جیتنے والے سودے چننا',
  'Creates illusion of clock certainty by omitting losing in-window trades and valid out-of-window moves':
    'نقصان دہ سودے اور ونڈو سے باہر درست حرکات چھوڑ کر گھڑی کے یقین کا واہمہ پیدا کرتا ہے',
  'Log identical setup rules inside and outside the window across a fixed sample':
    'مقررہ نمونے میں ونڈو کے اندر اور باہر یکساں قواعد کے ساتھ تمام سودے درج کریں',

  // Section 9 & FAQs
  '6-Gate Pre-Session Clock Verification Checklist & FAQ':
    'سیشن سے قبل گھڑی کی تصدیق کی 6-درجاتی چیک لسٹ اور سوالات',
  'Before marking session highs, lows, or macro intervals on any chart, verify these six clock and calendar gates, then consult the ten direct-answer FAQs below.':
    'کسی بھی چارٹ پر سیشن ہائی، لو یا میکرو وقفے نشان زد کرنے سے پہلے گھڑی اور کیلنڈر کے ان چھ دروازوں کی تصدیق کریں اور پھر نیچے دیے گئے دس براہِ راست جوابات پڑھیں۔',
  'Why should ICT trading sessions use America/New_York instead of a fixed UTC offset?':
    'ICT ٹریڈنگ سیشنز میں مقررہ UTC آفسیٹ کے بجائے America/New_York کیوں استعمال کرنا چاہیے؟',
  'New York alternates between Eastern Standard Time (EST, UTC-5) in winter and Eastern Daylight Time (EDT, UTC-4) in summer. Using the IANA timezone America/New_York automatically adjusts for seasonal transitions so conversions to non-DST zones like Pakistan (PKT, UTC+5) and Tokyo (JST, UTC+9) stay accurate on every historical and live date.':
    'نیویارک سردیوں میں EST (UTC-5) اور گرمیوں میں EDT (UTC-4) کے درمیان بدلتا رہتا ہے۔ IANA ٹائم زون America/New_York موسمی تبدیلیوں کو خودکار سنبھالتا ہے تاکہ پاکستان (PKT، UTC+5) اور ٹوکیو (JST، UTC+9) جیسے غیر DST زونز میں ہر تاریخی اور لائیو تاریخ درست رہے۔',
  'What happens during US and UK daylight-saving mismatch weeks?':
    'امریکہ اور برطانیہ کے ڈے لائٹ سیونگ فرق کے ہفتوں میں کیا ہوتا ہے؟',
  'The United States starts DST on the second Sunday in March and ends on the first Sunday in November, whereas the United Kingdom shifts on the last Sundays of March and October. During the roughly three-week March gap and one-week October gap, London is only 4 hours ahead of New York instead of the usual 5 hours, shifting the alignment between London exchange openings and New York study windows.':
    'امریکہ مارچ کے دوسرے اتوار کو DST شروع اور نومبر کے پہلے اتوار کو ختم کرتا ہے، جبکہ برطانیہ مارچ اور اکتوبر کے آخری اتوار کو گھڑی بدلتا ہے۔ مارچ کے تقریباً تین ہفتوں اور اکتوبر کے ایک ہفتے میں لندن نیویارک سے معمول کے 5 کے بجائے صرف 4 گھنٹے آگے ہوتا ہے، جس سے لندن ایکسچینج اوپن اور نیویارک ونڈوز کا تال میل بدل جاتا ہے۔',
  'How do New York session times convert to Pakistan Standard Time (PKT)?':
    'نیویارک سیشن کے اوقات پاکستان اسٹینڈرڈ ٹائم (PKT) میں کیسے بدلتے ہیں؟',
  'Pakistan Standard Time stays at UTC+5 all year with no daylight saving. During New York winter standard time (EST, UTC-5), PKT is 10 hours ahead (09:30 EST = 19:30 PKT). During New York summer daylight time (EDT, UTC-4), PKT is 9 hours ahead (09:30 EDT = 18:30 PKT).':
    'پاکستان اسٹینڈرڈ ٹائم بغیر کسی ڈے لائٹ سیونگ کے سال بھر UTC+5 رہتا ہے۔ نیویارک کے سردیوں کے وقت (EST، UTC-5) میں PKT دس گھنٹے آگے ہوتا ہے (09:30 EST = 19:30 PKT)۔ گرمیوں کے ڈے لائٹ وقت (EDT، UTC-4) میں PKT نو گھنٹے آگے ہوتا ہے (09:30 EDT = 18:30 PKT)۔',
  'When is the London–New York session overlap and why does liquidity peak there?':
    'لندن–نیویارک سیشن اوورلیپ کب ہوتا ہے اور وہاں لیکویڈیٹی عروج پر کیوں ہوتی ہے؟',
  'The London–New York overlap occurs roughly between 08:00 and 12:00 New York local time (adjusting slightly during US–UK DST mismatch weeks). Because European and North American banks, macro releases (08:30 ET), and the U.S. equity cash open (09:30 ET) overlap, order-book depth typically increases and bid-ask spreads tighten.':
    'لندن–نیویارک اوورلیپ عموماً نیویارک مقامی وقت 08:00 سے 12:00 کے درمیان ہوتا ہے (فرق ہفتوں میں معمولی تبدیلی کے ساتھ)۔ یورپی و شمالی امریکی بینکوں، 08:30 ET خبروں اور 09:30 ET امریکی اسٹاک اوپن کے اکٹھا ہونے سے آرڈر بک گہری اور اسپریڈ تنگ ہو جاتے ہیں۔',
  'What is the CME Globex daily maintenance break?':
    'CME Globex کا روزانہ مینٹیننس وقفہ کیا ہے؟',
  'CME Globex equity index futures (such as ES and NQ) trade Sunday 18:00 ET through Friday 17:00 ET, pausing Monday through Thursday for a 60-minute daily maintenance break from 17:00 to 18:00 ET (16:00 to 17:00 CT). At 18:00 ET, trading reopens on the next exchange trade date.':
    'CME Globex انڈیکس فیوچرز (جیسے ES اور NQ) اتوار 18:00 ET سے جمعہ 17:00 ET تک چلتے ہیں اور پیر تا جمعرات روزانہ 17:00 تا 18:00 ET (16:00 تا 17:00 CT) تک 60 منٹ کا مینٹیننس وقفہ لیتے ہیں۔ 18:00 ET پر اگلی ٹریڈنگ تاریخ کے ساتھ مارکیٹ دوبارہ کھلتی ہے۔',
  'How is spot FX 17:00 ET rollover different from the CME maintenance break?':
    'اسپاٹ فاریکس کا 17:00 ET رول اوور CME کے مینٹیننس وقفے سے کیسے مختلف ہے؟',
  'CME Globex actually halts order matching from 17:00 to 18:00 ET. Decentralized spot FX does not have a central exchange halt; instead, liquidity providers settle daily swap/rollover obligations around 17:00 ET, causing brief liquidity thinning and wide bid-ask spreads without closing the OTC market.':
    'CME Globex واقعی 17:00 سے 18:00 ET تک آرڈر میچنگ روک دیتا ہے۔ غیر مرکزی اسپاٹ فاریکس میں کوئی مرکزی بندش نہیں ہوتی؛ بلکہ 17:00 ET کے گرد لیکویڈیٹی فراہم کنندگان روزانہ سویپ/رول اوور طے کرتے ہیں جس سے OTC مارکیٹ بند ہوئے بغیر مختصر اسپریڈ پھیل جاتا ہے۔',
  'Are 02:00–05:00 and 08:00–11:00 NY time official exchange openings?':
    'کیا نیویارک وقت 02:00–05:00 اور 08:00–11:00 سرکاری ایکسچینج اوپننگز ہیں؟',
  'No. Those intervals are stated analytical study windows in New York local time, not official exchange opening bells. For example, the official U.S. equity core regular trading hours (RTH) opening is 09:30 ET, and London cash equities open at 08:00 London local time (GMT/BST).':
    'نہیں۔ یہ وقفے نیویارک مقامی وقت میں بیان کردہ تجزیاتی مطالعاتی ونڈوز ہیں، سرکاری ایکسچینج کھلنے کی گھنٹیاں نہیں۔ مثال کے طور پر امریکی ایکویٹیز کا مرکزی RTH اوپن 09:30 ET پر ہوتا ہے اور لندن کیش ایکویٹیز لندن کے مقامی وقت 08:00 (GMT/BST) پر کھلتی ہیں۔',
  'Do 20-minute macro windows force price to hit a target?':
    'کیا 20 منٹ کی میکرو ونڈوز قیمت کو کسی ہدف تک پہنچنے پر مجبور کرتی ہیں؟',
  'No. A macro window such as 09:50 to 10:10 NY local time is simply a fixed observation bracket. A clock interval does not prove a predetermined algorithmic move or ensure immediate delivery to a target; setups must be evaluated with fixed rules inside and outside the window.':
    'نہیں۔ 09:50 سے 10:10 نیویارک وقت جیسی میکرو ونڈو محض ایک مقررہ مشاہداتی وقفہ ہے۔ گھڑی کا وقفہ پہلے سے طے شدہ الگورتھم حرکت ثابت نہیں کرتا اور نہ فوری ہدف یقینی بناتا ہے؛ سیٹ اپ کو ونڈو کے اندر اور باہر یکساں قواعد سے جانچنا ضروری ہے۔',
  'Why should Forex and Index killzones be kept separate?':
    'فاریکس اور انڈیکس کِل زونز کو الگ کیوں رکھنا چاہیے؟',
  'Different products respond to different regional liquidity catalysts. Episodes 8 and 17 reference 07:00–10:00 NY local time for Forex, Episode 20 uses 02:00–05:00 for London, and Episode 5 examines index swings around 08:30 and 13:30. Merging them into one universal killzone blurs product-specific catalysts like the 09:30 ET equity cash open.':
    'مختلف مصنوعات مختلف علاقائی محرکات پر ردعمل دیتی ہیں۔ اقساط 8 اور 17 فاریکس کے لیے 07:00–10:00، قسط 20 لندن کے لیے 02:00–05:00 اور قسط 5 انڈیکس سوئنگز کے لیے 08:30 و 13:30 دیکھتی ہیں۔ انہیں ایک عالمی کِل زون میں ملانا 09:30 ET ایکویٹی کیش اوپن جیسے مخصوص محرکات کو دھندلا دیتا ہے۔',
  'What should you record in a session-study journal before claiming an edge?':
    'کسی برتری کا دعویٰ کرنے سے پہلے سیشن اسٹڈی جرنل میں کیا درج کرنا چاہیے؟',
  'Log the instrument, data feed (futures vs. spot broker), exact date, America/New_York window, spread conditions, qualifying setups, losing trades, and no-trade days—alongside an out-of-window control sample using identical entry rules.':
    'آلہ، ڈیٹا فیڈ (فیوچرز بمقابلہ اسپاٹ بروکر)، عین تاریخ، America/New_York ونڈو، اسپریڈ کی حالت، اہل سیٹ اپس، نقصان دہ سودے اور بغیر انٹری کے دن—اور یکساں انٹری قواعد کے ساتھ ونڈو سے باہر کا کنٹرول نمونہ بھی درج کریں۔',

  // Visuals & 3D Scene & Interactive Controls
  '24-Hour Global Session Clock (America/New_York Anchor)': '24 گھنٹے کی عالمی سیشن گھڑی (America/New_York محور)',
  'Winter EST Reference': 'سردیوں کا EST حوالہ',
  '24-hour global trading session map anchored to New York local time':
    'نیویارک مقامی وقت سے منسلک 24 گھنٹے کے عالمی ٹریڈنگ سیشنز کا نقشہ',
  'London–NY Overlap': 'لندن–نیویارک اوورلیپ',
  'CME Break': 'CME وقفہ',
  'Sydney (~17:00–02:00 ET)': 'سڈنی (~17:00–02:00 ET)',
  'Tokyo (~19:00–04:00 ET)': 'ٹوکیو (~19:00–04:00 ET)',
  'London (~03:00–12:00 ET)': 'لندن (~03:00–12:00 ET)',
  'New York (08:00–17:00 ET)': 'نیویارک (08:00–17:00 ET)',
  'Timeline runs 18:00 ET → 18:00 ET (+1d) matching the CME Globex electronic trade date; 09:30 ET marks U.S. RTH cash open.':
    'ٹائم لائن CME Globex ٹریڈ تاریخ کے مطابق 18:00 ET سے 18:00 ET (+1 دن) تک چلتی ہے؛ 09:30 ET امریکی کیش اوپن ہے۔',
  'Global FX liquidity flows sequentially across Sydney, Tokyo, London, and New York; overlapping centers compress spreads and lift volume.':
    'عالمی فاریکس لیکویڈیٹی سڈنی، ٹوکیو، لندن اور نیویارک کے درمیان سلسلہ وار بہتی ہے؛ باہمی اوورلیپس اسپریڈ کم اور والیوم بلند کرتے ہیں۔',
  'DST Alignment: EST Winter vs. EDT Summer vs. US–UK Mismatch Weeks':
    'DST ہم آہنگی: سردیوں کا EST بمقابلہ گرمیوں کا EDT اور امریکہ-برطانیہ فرق کے ہفتے',
  '2026 Calendar Matrix': '2026 کیلنڈر میٹرکس',
  'Daylight saving comparison across New York, London, Tokyo, and Pakistan clocks':
    'نیویارک، لندن، ٹوکیو اور پاکستان کی گھڑیوں میں ڈے لائٹ سیونگ کا موازنہ',
  '1. Winter Standard (Jan)': '1. سردیوں کا معیار (جنوری)',
  'New York: EST (UTC-5)': 'نیویارک: EST (UTC-5)',
  'London: GMT (UTC+0)': 'لندن: GMT (UTC+0)',
  'NY → London: +5h': 'نیویارک ← لندن: +5h',
  'NY → PKT gap = +10h': 'نیویارک ← PKT فرق = +10h',
  '2. Mismatch (Mar 8–28)': '2. فرق ہفتہ (8–28 مارچ)',
  'New York: EDT (UTC-4)': 'نیویارک: EDT (UTC-4)',
  'NY → London: +4h (!)': 'نیویارک ← لندن: +4h (!)',
  '08:00 LON = 04:00 EDT': '08:00 لندن = 04:00 EDT',
  '3. Summer Daylight (Jul)': '3. گرمیوں کا ڈے لائٹ (جولائی)',
  'London: BST (UTC+1)': 'لندن: BST (UTC+1)',
  'NY → PKT gap = +9h': 'نیویارک ← PKT فرق = +9h',
  'Because Pakistan (PKT) and Japan (JST) stay fixed year-round while US and UK shift on different Sundays, only America/New_York keeps historical offsets accurate.':
    'چونکہ پاکستان (PKT) اور جاپان (JST) سال بھر مقرر رہتے ہیں جبکہ امریکہ اور برطانیہ مختلف اتواروں کو وقت بدلتے ہیں، اس لیے صرف America/New_York تاریخی اوقات درست رکھتا ہے۔',
  '20-Minute Macro Study Bracket (09:50–10:10 ET) vs. Scientific Testing':
    '20 منٹ کا میکرو مطالعاتی وقفہ (09:50–10:10 ET) بمقابلہ سائنسی جانچ',
  'Observation Filter': 'مشاہداتی فلٹر',
  '20-minute macro bracket anatomy and out-of-window comparison method':
    '20 منٹ کے میکرو وقفے کی ساخت اور ونڈو سے باہر موازنہ کا طریقہ',
  '1. Fixed Clock Bracket (:50 → :10)': '1. مقررہ گھڑی وقفہ (:50 → :10)',
  'Boundary is fixed before replay—never moved after seeing candles':
    'حد ری پلے سے پہلے طے ہوتی ہے—کینڈلز دیکھ کر نہیں ہلائی جاتی',
  '2. Inside vs. Outside Window Control': '2. ونڈو کے اندر بمقابلہ باہر کنٹرول',
  'Inside 09:50–10:10 Sample': '09:50–10:10 کے اندر کا نمونہ',
  'Log wins + losses + no-entry days': 'جیت + نقصان + بغیر انٹری کے دن درج کریں',
  'Outside Window Control (e.g. 10:20–10:40)': 'ونڈو سے باہر کنٹرول (مثلاً 10:20–10:40)',
  'Test identical entry & horizon rules': 'یکساں انٹری اور دورانیے کے قواعد آزمائیں',
  'A clock window filters data; it does not force price delivery.':
    'گھڑی کی ونڈو ڈیٹا فلٹر کرتی ہے؛ یہ قیمت کی ترسیل پر مجبور نہیں کرتی۔',
  'Evaluating any 20-minute macro window requires fixed entry rules and an out-of-window control sample, including losing and no-entry days.':
    'کسی بھی 20 منٹ میکرو ونڈو کو جانچنے کے لیے مقررہ انٹری قواعد اور نقصانات و بغیر انٹری والے دنوں سمیت ونڈو سے باہر کا کنٹرول نمونہ درکار ہوتا ہے۔',
  'Three Distinct Product Clocks: CME Futures vs. Spot FX vs. NYSE RTH':
    'تین الگ مصنوعاتی گھڑیاں: CME فیوچرز بمقابلہ اسپاٹ فاریکس بمقابلہ NYSE RTH',
  'Feed Architecture': 'فیڈ ساخت',
  'Comparison of CME Globex futures hours, Spot FX rollover, and NYSE regular trading hours':
    'CME Globex فیوچرز، اسپاٹ فاریکس رول اوور اور NYSE ریگولر ٹریڈنگ اوقات کا موازنہ',
  'CME Globex Futures': 'CME Globex فیوچرز',
  'Centralized exchange order book': 'مرکزی ایکسچینج آرڈر بک',
  'Daily Pause: 17:00–18:00 ET': 'روزانہ وقفہ: 17:00–18:00 ET',
  '60-min maintenance; new trade date': '60 منٹ مینٹیننس؛ نئی ٹریڈ تاریخ',
  'Closed Fri 17:00 → Sun 18:00 ET': 'بند جمعہ 17:00 ← اتوار 18:00 ET',
  '18:00 ET open can print real gaps': '18:00 ET اوپن حقیقی گیپ بنا سکتا ہے',
  'Spot FX (OTC 24/5)': 'اسپاٹ فاریکس (OTC 24/5)',
  'Decentralized broker/LP quotes': 'غیر مرکزی بروکر/LP کوٹس',
  '17:00 ET Swap Rollover': '17:00 ET سویپ رول اوور',
  'No halt; spreads widen briefly': 'کوئی بندش نہیں؛ اسپریڈ عارضی بڑھتے ہیں',
  '07:00–10:00 ET NY FX study': '07:00–10:00 ET نیویارک فاریکس مطالعہ',
  'Broker feed ticks can vary slightly': 'بروکر فیڈ ٹِکس میں معمولی فرق ہو سکتا ہے',
  'NYSE / Nasdaq RTH': 'NYSE / نیسڈیک RTH',
  'Official U.S. stock & ETF session': 'سرکاری امریکی اسٹاک و ETF سیشن',
  '09:30 ET Core Opening Bell': '09:30 ET مرکزی افتتاحی گھنٹی',
  'Surge in index futures alignment': 'انڈیکس فیوچرز ہم آہنگی میں تیزی',
  '12:00–13:30 ET typical midday lull': '12:00–13:30 ET دوپہر کی عمومی سستی',
  '16:00 ET official closing auction': '16:00 ET سرکاری اختتامی نیلامی',
  'Always tag the instrument and feed: 17:00 ET is a hard exchange pause on CME Globex, a spread-widening rollover in spot FX, and post-close on NYSE RTH.':
    'آلہ اور فیڈ ہمیشہ درج کریں: 17:00 ET CME Globex پر سخت ایکسچینج وقفہ، اسپاٹ فاریکس میں اسپریڈ پھیلانے والا رول اوور اور NYSE RTH کے بند ہونے کے بعد کا وقت ہے۔',

  // 3D Scene
  '3D Session Liquidity Depth: Asia vs. London–NY Overlap vs. CME 17:00 Break':
    '3D سیشن لیکویڈیٹی گہرائی: ایشیا بمقابلہ لندن-نیویارک اوورلیپ اور CME 17:00 وقفہ',
  'London–NY Peak': 'لندن–نیویارک عروج',
  'Asian Range': 'ایشیائی رینج',
  'CME 17:00 Break': 'CME 17:00 وقفہ',
  Play: 'چلائیں',
  Pause: 'روکیں',
  Reset: 'ری سیٹ',
  'Interactive 3D session liquidity depth model': 'انٹرایکٹو 3D سیشن لیکویڈیٹی گہرائی کا ماڈل',
  'Synthetic 3D liquidity depth model: cyan marks Asian consolidation, emerald marks London open, indigo shows peak London–NY overlap depth, and crimson marks the 17:00 ET break.':
    'مصنوعی 3D لیکویڈیٹی ماڈل: فیروزی ایشیائی کنسولیڈیشن، سبز لندن اوپن، نیلا عروجِ لندن-نیویارک اوورلیپ اور سرخ 17:00 ET وقفے کو ظاہر کرتا ہے۔',

  // Sequence Simulator
  '4-Stage Intraday Liquidity Handoff Simulator': '4 مرحلوں کا انٹرا ڈے لیکویڈیٹی ہینڈ آف سمیولیٹر',
  'Stage 1': 'مرحلہ 1',
  'Stage 2': 'مرحلہ 2',
  'Stage 3': 'مرحلہ 3',
  'Stage 4': 'مرحلہ 4',
  'Four stage session liquidity handoff across Asia, London, New York overlap, and maintenance break':
    'ایشیا، لندن، نیویارک اوورلیپ اور مینٹیننس وقفے میں 4 مرحلوں کا لیکویڈیٹی تسلسل',
  'Relative Liquidity Depth Profile': 'نسبتی لیکویڈیٹی گہرائی کا خاکہ',
  '1. Asian Consolidation (20:00–00:00 ET)': '1. ایشیائی کنسولیڈیشن (20:00–00:00 ET)',
  'Tokyo and Sydney handle regional bank flow while North American and European desks are closed. Ranges are often tighter, forming clear overnight highs and lows for subsequent sessions to reference.':
    'ٹوکیو اور سڈنی علاقائی بینک فلو سنبھالتے ہیں جبکہ یورپ و امریکہ بند ہوتے ہیں۔ رینجز عموماً تنگ رہتی ہیں اور بعد کے سیشنز کے لیے واضح ہائی اور لو بناتی ہیں۔',
  '2. London Open Sweep (02:00–05:00 ET)': '2. لندن اوپن سویپ (02:00–05:00 ET)',
  'European liquidity enters around 03:00 ET (08:00 London local time, shifting to 04:00 EDT during US–UK mismatch weeks). Increased participation frequently tests or sweeps the Asian range boundaries.':
    'یورپی لیکویڈیٹی تقریباً 03:00 ET پر داخل ہوتی ہے (08:00 لندن وقت، جو فرق ہفتوں میں 04:00 EDT ہو جاتا ہے)۔ بڑھتی شرکت اکثر ایشیائی رینج کی حدود کو ٹیسٹ یا سویپ کرتی ہے۔',
  '3. NY AM Overlap Peak (08:00–12:00 ET)': '3. نیویارک صبح اوورلیپ عروج (08:00–12:00 ET)',
  'London and New York overlap simultaneously alongside 08:30 ET macro economic releases and the 09:30 ET U.S. equity cash open—typically creating the deepest intraday order book and tightest spreads.':
    'لندن اور نیویارک بیک وقت 08:30 ET خبروں اور 09:30 ET امریکی ایکویٹی اوپن کے ساتھ ملتے ہیں—جو عموماً گہری ترین آرڈر بک اور تنگ ترین اسپریڈ بناتے ہیں۔',
  '4. Late-Day & CME Break (17:00–18:00 ET)': '4. دن کا اختتام اور CME وقفہ (17:00–18:00 ET)',
  'London closes around 12:00 ET, U.S. equities close at 16:00 ET, and at 17:00 ET CME Globex enters its 60-minute maintenance pause while spot FX experiences thin rollover spreads.':
    'لندن تقریباً 12:00 ET اور امریکی اسٹاکس 16:00 ET پر بند ہوتے ہیں، جبکہ 17:00 ET پر CME Globex 60 منٹ کے مینٹیننس وقفے میں چلا جاتا ہے اور اسپاٹ فاریکس میں پتلے رول اوور اسپریڈ آتے ہیں۔',

  // Calculator
  'Global Session Clock & DST Converter (NY → UTC, London, Tokyo, Pakistan)':
    'عالمی سیشن کلاک اور DST کنورٹر (نیویارک ← UTC، لندن، ٹوکیو، پاکستان)',
  'Date-Aware Math': 'تاریخ کے مطابق حساب',
  'Asian 21:00 ET': 'ایشیا 21:00 ET',
  'London 03:00 ET': 'لندن 03:00 ET',
  'NYSE RTH 09:30 ET': 'NYSE RTH 09:30 ET',
  'Macro 09:55 ET': 'میکرو 09:55 ET',
  'CME Break 17:15 ET': 'CME وقفہ 17:15 ET',
  'New York Hour (0–23)': 'نیویارک گھنٹہ (0–23)',
  'New York Minute (0–59)': 'نیویارک منٹ (0–59)',
  'DST Calendar Regime': 'DST کیلنڈر نظام',
  'Winter Standard (EST UTC-5 / GMT)': 'سردیوں کا معیار (EST UTC-5 / GMT)',
  'Summer Daylight (EDT UTC-4 / BST)': 'گرمیوں کا ڈے لائٹ (EDT UTC-4 / BST)',
  'US–UK Mismatch (EDT UTC-4 / GMT)': 'امریکہ-برطانیہ فرق (EDT UTC-4 / GMT)',
  'New York Local': 'نیویارک مقامی',
  'UTC Reference': 'UTC حوالہ',
  'London Local': 'لندن مقامی',
  'Tokyo (JST, UTC+9)': 'ٹوکیو (JST، UTC+9)',
  'Pakistan (PKT, UTC+5)': 'پاکستان (PKT، UTC+5)',
  'Active Window Status': 'فعال ونڈو کی کیفیت',
  'NY→London Gap': 'نیویارک←لندن فرق',
  'NY→PKT Gap': 'نیویارک←PKT فرق',
  Overlap: 'اوورلیپ',
  'London–NY Peak Overlap': 'لندن–نیویارک عروج اوورلیپ',
  'Tokyo–London Overlap': 'ٹوکیو–لندن اوورلیپ',
  'Single/Off-Peak Desk': 'سنگل / غیر عروج ڈیسک',
  'Outside primary study windows': 'بنیادی مطالعاتی ونڈوز سے باہر',
  'Asian-range study (20:00–00:00 NY)': 'ایشیائی رینج مطالعہ (20:00–00:00 NY)',
  'London-open study (02:00–05:00 NY)': 'لندن اوپن مطالعہ (02:00–05:00 NY)',
  'Forex NY study (07:00–10:00 NY) / AM overlap': 'فاریکس نیویارک مطالعہ (07:00–10:00 NY) / صبح اوورلیپ',
  'NY morning study tail (08:00–11:00 NY)': 'نیویارک صبح مطالعہ کا آخری حصہ (08:00–11:00 NY)',
  'Index afternoon focus (~13:30–16:00 NY)': 'انڈیکس دوپہر بعد توجہ (~13:30–16:00 NY)',
  'CME Globex Maintenance Break ACTIVE (17:00–18:00 ET)':
    'CME Globex مینٹیننس وقفہ فعال (17:00–18:00 ET)',
  'Spot FX 17:00 ET Rollover Spread Widening': 'اسپاٹ فاریکس 17:00 ET رول اوور اسپریڈ پھیلاؤ',
  'NYSE Cash RTH Open (09:30–16:00 ET)': 'NYSE کیش RTH کھلا ہے (09:30–16:00 ET)',
  'Outside NYSE RTH / Outside CME Break': 'NYSE RTH اور CME وقفے سے باہر',

  // Checklist
  '6-Gate Pre-Session Clock & Calendar Checklist': 'سیشن سے قبل گھڑی اور کیلنڈر کی 6-درجاتی چیک لسٹ',
  'Confirm chart & spreadsheet timezone is set to IANA America/New_York (never static UTC-5).':
    'تصدیق کریں کہ چارٹ اور اسپریڈشیٹ IANA ٹائم زون America/New_York پر سیٹ ہیں (مقررہ UTC-5 پر نہیں)۔',
  'Verify today is not inside a US–UK DST mismatch week before aligning 02:00–05:00 ET with London 08:00.':
    '02:00–05:00 ET کو لندن 08:00 سے ملانے سے پہلے تصدیق کریں کہ آج امریکہ-برطانیہ DST فرق کا ہفتہ تو نہیں۔',
  'Check the official exchange & economic calendar for holidays, early closes, and 08:30 ET releases.':
    'تعطیلات، قبل از وقت بندش اور 08:30 ET خبروں کے لیے سرکاری ایکسچینج و معاشی کیلنڈر چیک کریں۔',
  'Keep product clocks separate: Spot FX (17:00 ET rollover) vs. CME Globex (17:00–18:00 ET pause) vs. NYSE RTH (09:30 ET).':
    'مصنوعات کی گھڑیاں الگ رکھیں: اسپاٹ فاریکس (17:00 ET رول اوور) بمقابلہ CME Globex (17:00–18:00 ET وقفہ) بمقابلہ NYSE RTH (09:30 ET)۔',
  'Lock macro/session start and end minutes before replay—never nudge window edges after viewing candles.':
    'ری پلے سے پہلے میکرو/سیشن آغاز و اختتام کے منٹ لاک کریں—کینڈلز دیکھ کر حدود کبھی نہ کھسکائیں۔',
  'Record spread, failing trades, no-entry days, and an out-of-window control sample before claiming an edge.':
    'برتری کا دعویٰ کرنے سے پہلے اسپریڈ، ناکام سودے، بغیر انٹری کے دن اور ونڈو سے باہر کا کنٹرول نمونہ درج کریں۔',

  // Related Links
  'Continue Studying Trading Sessions & Time Windows': 'ٹریڈنگ سیشنز اور وقت کی ونڈوز کا مطالعہ جاری رکھیں',
  'Review Chart Setup in New York Time (America/New_York)':
    'نیویارک ٹائم چارٹ سیٹ اپ کا جائزہ لیں (America/New_York)',
  'Next: Killzones Explained (Asian, London & New York Windows)':
    'اگلا: کِل زونز کی وضاحت (ایشیا، لندن اور نیویارک ونڈوز)',
  'Study Asian Range & London Open Liquidity Transitions':
    'ایشیائی رینج اور لندن اوپن لیکویڈیٹی کی منتقلی پڑھیں',
  'Explore Lunch and Afternoon Session Models':
    'دوپہر اور بعد از دوپہر سیشن ماڈلز دیکھیں',
  'Study Opening Gap Matrices (NDOG, NWOG & CSOD)':
    'اوپننگ گیپ میٹرکس (NDOG، NWOG اور CSOD) پڑھیں',
  'Apply Time Windows in the Silver Bullet Model':
    'سلور بُلٹ ماڈل میں وقت کی ونڈوز لاگو کریں',

  // Sources & Curriculum Review
  'CME Group — Equity Index Globex Trading Hours & Maintenance Break':
    'CME گروپ — ایکویٹی انڈیکس گلوبیکس ٹریڈنگ اوقات اور مینٹیننس وقفہ',
  'Consulted for CME Globex electronic trading hours (18:00–17:00 ET Sun–Fri) and the daily 17:00–18:00 ET maintenance window.':
    'CME گلوبیکس کے الیکٹرانک ٹریڈنگ اوقات (اتوار تا جمعہ 18:00–17:00 ET) اور یومیہ 17:00–18:00 ET مینٹیننس وقفے کے لیے مشاورت کی گئی۔',
  'LearnSMC Curriculum — Legacy Chapter 19 Session & Macro Study Notes':
    'LearnSMC نصاب — بنیادی باب 19 سیشن اور میکرو مطالعاتی نوٹس',
  'Preserves all eleven baseline 19.1–19.4 paragraphs distinguishing ICT study windows, 20-minute macro references, and Forex vs. Index calendars.':
    'ICT مطالعاتی ونڈوز، 20 منٹ میکرو حوالہ جات اور فاریکس بمقابلہ انڈیکس کیلنڈرز کا فرق واضح کرنے والے تمام گیارہ بنیادی 19.1–19.4 پیراگراف محفوظ رکھتا ہے۔',
  'Session windows and opens are reference conventions. Use America/New_York for New York clock times so daylight saving is handled by date. All worked clocks, DST conversions, and 3D depth examples in this chapter are educational illustrations rather than trading signals.':
    'سیشن ونڈوز اور اوپنز محض حوالہ جاتی اصول ہیں۔ نیویارک کے اوقات کے لیے America/New_York استعمال کریں تاکہ ڈے لائٹ سیونگ تاریخ کے مطابق درست رہے۔ اس باب میں تمام گھڑیاں، DST تبدیلیاں اور 3D گہرائی کی مثالیں تعلیمی وضاحتیں ہیں، ٹریڈنگ سگنلز نہیں۔',
};
