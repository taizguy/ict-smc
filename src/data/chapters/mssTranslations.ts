import enDoc from './mssDocument.json';
import urDoc from './mssDocumentUrdu.json';
import { mssDates, mssSources, type MssSection } from './mssLesson';

const pairs: Array<[string, string]> = [
  [enDoc.h1, urDoc.h1],
  [enDoc.seoTitle, urDoc.seoTitle],
  [enDoc.metaDescription, urDoc.metaDescription],
  [enDoc.quickAnswer, urDoc.quickAnswer],
  [mssDates.published.label, '15 اکتوبر 2026'],
  [mssDates.updated.label, '28 نومبر 2026'],
  ['Key Takeaways', 'اہم نکات'],
  ['MSS Verification Rule', 'MSS تصدیق اصول'],
  ['Pre-Marked Swing + Displacement + Explicit Close Rule + Timeframe Scale', 'پہلے سے طے شدہ سوئنگ + ڈسپلیسمنٹ + واضح کلوز اصول + ٹائم فریم پیمانہ'],
  ['Chapter Contents', 'باب کے مندرجات'],
  ['On this page', 'اس صفحے پر'],
  ['Continue Studying', 'مزید مطالعہ جاری رکھیں'],
  ['Study Break of Structure (BOS)', 'بریک آف اسٹرکچر (BOS) کا مطالعہ کریں'],
  ['Study Change of Character (CHoCH)', 'چینج آف کریکٹر (CHoCH) کا مطالعہ کریں'],
  ['Study BOS vs. CHoCH vs. MSS', 'BOS بمقابلہ CHoCH بمقابلہ MSS کا مطالعہ کریں'],
  ['Study Fair Value Gaps (FVG)', 'فیئر ویلیو گیپس (FVG) کا مطالعہ کریں'],
  ['Practice in the Guided Chart Lab', 'گائیڈڈ چارٹ لیب میں مشق کریں'],
  ['Synthetic illustration — not live quotes.', 'مصنوعی تعلیمی خاکہ — لائیو قیمتیں نہیں۔'],
  // Visual strings
  ['Stick-Figure Story: Sweep + MSS vs. Hesitant Drift', 'اسٹک فگر کہانی: سویپ + MSS بمقابلہ سست حرکت'],
  ['SSL Sweep First', 'پہلے SSL سویپ'],
  ['Displaced Break', 'تیز ڈسپلیسمنٹ بریک'],
  ['Edge vs. 50% CE', 'کنارہ بمقابلہ 50% CE'],
  ['Fill vs. Stop Tradeoff', 'فِل اور اسٹاپ کا توازن'],
  ['Pre-Selected Swing High → Displaced Break Beyond', 'منتخب سوئنگ ہائی سے اوپر ڈسپلیسمنٹ بریک'],
  ['FVG Edge Entry (Higher Fill Chance)', 'FVG کنارے پر انٹری (فِل کا زیادہ امکان)'],
  ['50% CE Midpoint (Tighter Stop · May Stay Unfilled)', 'درمیانی 50% CE نقطہ (تنگ اسٹاپ · ممکنہ طور پر غیر پُر)'],
  ['Sweep-to-MSS Displacement Engine', 'سویپ ٹو MSS ڈسپلیسمنٹ انجن'],
  ['SSL Sweep -> Shift Up', 'SSL سویپ ← اوپر شفٹ'],
  ['BSL Sweep -> Shift Down', 'BSL سویپ ← نیچے شفٹ'],
  ['Local Shift Inside HTF', 'HTF کے اندر مقامی شفٹ'],
  ['Swing Reference', 'سوئنگ حوالہ'],
  ['Step', 'مرحلہ'],
  ['Prev', 'پچھلا'],
  ['1 / 4 · Pre-marked Swing High and Sell-Side Liquidity (SSL) resting below.', '1 / 4 · پہلے سے طے شدہ سوئنگ ہائی اور نیچے موجود SSL۔'],
  ['2 / 4 · Sweep candle raids SSL below 186 before snapping back inside.', '2 / 4 · سویپ کینڈل 186 سے نیچے SSL لے کر اندر واپس پلٹتی ہے۔'],
  ['3 / 4 · Energetic displacement closes above Swing High, leaving an FVG.', '3 / 4 · تیز ڈسپلیسمنٹ سوئنگ ہائی سے اوپر کلوز ہو کر FVG بناتی ہے۔'],
  ['4 / 4 · Retest taps into the FVG before expanding higher.', '4 / 4 · ری ٹیسٹ اوپر بڑھنے سے پہلے FVG کو چھوتا ہے۔'],
  ['1 / 4 · Pre-marked Swing Low and Buy-Side Liquidity (BSL) resting above.', '1 / 4 · پہلے سے طے شدہ سوئنگ لو اور اوپر موجود BSL۔'],
  ['2 / 4 · Sweep candle probes BSL above 64 and rejects lower.', '2 / 4 · سویپ کینڈل 64 سے اوپر BSL چھو کر نیچے پلٹتی ہے۔'],
  ['3 / 4 · Displacement candle breaks and closes below the Swing Low.', '3 / 4 · ڈسپلیسمنٹ کینڈل سوئنگ لو سے نیچے کلوز دیتی ہے۔'],
  ['4 / 4 · Retest into bearish FVG launches continuation lower.', '4 / 4 · بیئرش FVG میں ری ٹیسٹ نیچے کی حرکت شروع کرتا ہے۔'],
  ['1 / 4 · 4H bullish trend expands upward into local resistance.', '1 / 4 · 4H بُلش ٹرینڈ مقامی مزاحمت کی طرف بڑھتا ہے۔'],
  ['2 / 4 · 5m prints a minor counter-trend MSS pullback leg.', '2 / 4 · 5m پر ایک چھوٹا مخالف MSS پل بیک بنتا ہے۔'],
  ['3 / 4 · Pullback reaches 4H Discount without breaking 4H protected low.', '3 / 4 · پل بیک 4H محفوظ لو توڑے بغیر 4H ڈسکاؤنٹ تک آتا ہے۔'],
  ['4 / 4 · 4H trend resumes upward; 5m MSS was only a retracement leg.', '4 / 4 · 4H ٹرینڈ دوبارہ اوپر چلتا ہے؛ 5m MSS محض پل بیک تھا۔'],
  ['Step 1: Price sweeps resting SSL below the prior low.', 'مرحلہ 1: قیمت پچھلے لو کے نیچے SSL سویپ کرتی ہے۔'],
  ['Step 2: Energetic displacement breaks the pre-marked swing high.', 'مرحلہ 2: تیز ڈسپلیسمنٹ پہلے سے طے شدہ سوئنگ ہائی توڑتی ہے۔'],
  ['Step 3: Completed 3-candle Fair Value Gap forms inside the leg.', 'مرحلہ 3: حرکت کے اندر 3-کینڈل فیئر ویلیو گیپ بنتا ہے۔'],
  ['Step 4: Price returns to test the FVG edge/midpoint.', 'مرحلہ 4: قیمت FVG کنارے یا وسط کو ٹیسٹ کرنے لوٹتی ہے۔'],
  ['Mechanical MSS Score', 'میکینیکل MSS اسکور'],
  ['Close + displacement confirmed; record FVG entry variant and stop assumptions before replay.', 'کلوز + ڈسپلیسمنٹ کی تصدیق ہو گئی؛ ری پلے سے پہلے FVG انٹری اور اسٹاپ درج کریں۔'],
  ['Wick-only crossing; separate initial crossing from a close-based MSS rule.', 'صرف وِک کا عبور؛ ابتدائی کراسنگ کو کلوز پر مبنی MSS اصول سے الگ رکھیں۔'],
  ['Hesitant break relative to average candle; avoid forcing an MSS label without displacement.', 'اوسط کینڈل کے مقابلے میں سست بریک؛ بغیر ڈسپلیسمنٹ MSS لیبل نہ لگائیں۔'],
  ['4H Bullish Trend Intact (5m Bearish MSS = Pullback Leg)', 'بڑا 4H بُلش ٹرینڈ برقرار (5m بیئرش MSS = پل بیک لیگ)'],
  ['5m Counter-Trend Pullback', '5m مخالف پل بیک'],
  ['Close-preferred rule', 'کلوز ترجیح اصول'],
  ['Crossing-first rule', 'کراسنگ-فرسٹ اصول'],
  ['Concept Comic', 'تصوراتی کامک'],
  ['1. Prior Liquidity Sweep', '1. پچھلا لیکویڈیٹی سویپ'],
  ['2. Displacement Break', '2. ڈسپلیسمنٹ بریک'],
  ['3. FVG Retest Option', '3. FVG ری ٹیسٹ متبادل'],
  ['Price raids SSL/BSL before reversing through the opposing swing.', 'قیمت مخالف سوئنگ کے آر پار پلٹنے سے پہلے SSL/BSL سویپ کرتی ہے۔'],
  ['Measure displacement relative to recent candles, never by guesswork.', 'ڈسپلیسمنٹ کو حالیہ کینڈلز کے مقابلے میں ناپیں، اندازے سے نہیں۔'],
  ['Edge vs. midpoint FVG entries carry different fill and stop tradeoffs.', 'کنارے اور درمیانی نقطے کی FVG انٹریز کے مختلف فل اور اسٹاپ اثرات ہوتے ہیں۔'],
  ['Identifiable Swing + Close Convention Map', 'قابلِ شناخت سوئنگ اور کلوز اصول نقشہ'],
  ['3D Sweep-to-MSS Displacement Engine', '3D سویپ ٹو MSS ڈسپلیسمنٹ انجن'],
  ['Bullish Sweep + MSS + FVG', 'صعودی سویپ + MSS + FVG'],
  ['Bearish Sweep + MSS', 'نزولی سویپ + MSS'],
  ['Intraday Pullback Only', 'صرف انٹرا ڈے پل بیک'],
  ['Engine Orbit', 'انجن آربٹ'],
  ['Side Profile', 'سائیڈ پروفائل'],
  ['Play', 'چلائیں'],
  ['Pause', 'روکیں'],
  ['Reset', 'ری سیٹ'],
  ['Price sweeps SSL, displaces through the prior swing high, and leaves an FVG.', 'قیمت SSL سویپ کرتی ہے، پچھلے سوئنگ ہائی سے اوپر ڈسپلیس ہوتی ہے اور FVG بناتی ہے۔'],
  ['Price sweeps BSL, displaces lower through the prior swing low, and expands.', 'قیمت BSL سویپ کرتی ہے، پچھلے سوئنگ لو سے نیچے ڈسپلیس ہو کر بڑھتی ہے۔'],
  ['A 5m MSS can occur as a brief pullback inside an intact 4H trend.', '5m کا MSS برقرار 4H ٹرینڈ کے اندر ایک مختصر پل بیک بھی ہو سکتا ہے۔'],
  ['Mechanical MSS Execution Variants (Edge vs. Midpoint)', 'میکینیکل MSS عملی متبادلات (کنارہ بمقابلہ درمیانی نقطہ)'],
  ['Animated Sequence: Sweep → MSS → FVG Return', 'اینیمیٹڈ سلسلہ: سویپ ← MSS ← FVG واپسی'],
  ['Auto-Play', 'آٹو پلے'],
  ['Next Step', 'اگلا مرحلہ'],
  ['Interactive MSS Rule & Displacement Calculator', 'انٹرایکٹو MSS اصول اور ڈسپلیسمنٹ کیلکولیٹر'],
  ['Prior Sweep?', 'پچھلا سویپ؟'],
  ['Displacement Multiple', 'ڈسپلیسمنٹ گنا'],
  ['Close Beyond Swing?', 'سوئنگ سے باہر کلوز؟'],
  ['Clean FVG?', 'صاف FVG؟'],
  ['Yes', 'جی ہاں'],
  ['No', 'نہیں'],
  ['Verified Mechanical MSS', 'تصدیق شدہ میکینیکل MSS'],
  ['Unconfirmed / Hesitant Break', 'غیر تصدیق شدہ / سست بریک'],
  ['Wick-Only Excursion', 'صرف وک کا اخراج'],
  ['Intraday Leg vs. Higher-Timeframe Trend', 'انٹرا ڈے لیگ بمقابلہ ہائر ٹائم فریم ٹرینڈ'],
  ['Close Preference vs. Initial Crossing Rule', 'کلوز ترجیح بمقابلہ ابتدائی کراسنگ اصول'],
  ['Close-preferred rule: clear close beyond reference with quick displacement', 'کلوز ترجیح اصول: تیز ڈسپلیسمنٹ کے ساتھ حوالہ سطح کے پار واضح کلوز'],
  ['Crossing-first rule: initial break need not close above; waits for FVG completion', 'کراسنگ-فرسٹ اصول: ابتدائی بریک کا اوپر بند ہونا لازم نہیں؛ FVG مکمل ہونے کا انتظار'],
  ['Pre-Replay MSS 6-Gate Checklist', 'ری پلے سے پہلے MSS 6-گیٹ چیک لسٹ'],
  ['Verify all six gates before logging an MSS study.', 'MSS مطالعہ درج کرنے سے پہلے تمام چھ شرائط کی تصدیق کریں۔'],
  ['Selected liquidity reference & target swing before price arrived', 'قیمت آنے سے پہلے لیکویڈیٹی حوالہ اور ہدف سوئنگ منتخب کیا'],
  ['Confirmed 3-candle swing completion (right-hand bar closed)', '3-کینڈل سوئنگ مکمل ہونے (دائیں کینڈل کلوز) کی تصدیق کی'],
  ['Measured displacement relative to recent candles objectively', 'حالیہ کینڈلز کے مقابلے میں ڈسپلیسمنٹ کو غیر جانبدار ناپا'],
  ['Stated exact close rule (preferable close vs. initial crossing)', 'درست کلوز اصول (ترجیحی کلوز بمقابلہ ابتدائی کراسنگ) بیان کیا'],
  ['Recorded FVG fill variant (edge vs. midpoint) and costs', 'FVG فل کی قسم (کنارہ بمقابلہ وسط) اور لاگت درج کی'],
  ['Separated intraday leg from multi-day HTF trend forecast', 'انٹرا ڈے لیگ کو کئی دن کی HTF پیش گوئی سے الگ رکھا'],
];

for (const item of enDoc.takeaways) {
  const idx = enDoc.takeaways.indexOf(item);
  if (urDoc.takeaways[idx]) pairs.push([item, urDoc.takeaways[idx]]);
}
(enDoc.sections as MssSection[]).forEach((sec, si) => {
  const urSec = (urDoc.sections as MssSection[])[si];
  if (!urSec) return;
  pairs.push([sec.title, urSec.title]);
  sec.blocks.forEach((blk, bi) => {
    const urBlk = urSec.blocks[bi];
    if (!urBlk) return;
    if (blk.text && urBlk.text) pairs.push([blk.text, urBlk.text]);
    blk.rows?.forEach((row, ri) =>
      row.forEach((cell, ci) => {
        if (urBlk.rows?.[ri]?.[ci]) pairs.push([cell, urBlk.rows[ri][ci]]);
      }),
    );
  });
});
enDoc.faqs.forEach((faq, fi) => {
  if (urDoc.faqs[fi]) {
    pairs.push([faq.question, urDoc.faqs[fi].question]);
    pairs.push([faq.answer, urDoc.faqs[fi].answer]);
  }
});
pairs.push(
  ['ICT 2022 Mentorship — Episode 3 (Intraday MSS vs. Longer-Duration Break)', 'ICT 2022 مینٹورشپ — قسط 3 (انٹرا ڈے MSS بمقابلہ طویل مدتی بریک)'],
  ['ICT 2022 Mentorship — Episode 6 (Displacement & Close Preference)', 'ICT 2022 مینٹورشپ — قسط 6 (ڈسپلیسمنٹ اور کلوز ترجیح)'],
  ['Consulted for intraday MSS context and separating initial crossing from FVG completion.', 'انٹرا ڈے MSS سیاق اور ابتدائی کراسنگ کو FVG کی تکمیل سے الگ کرنے کے لیے مشاورت کی گئی۔'],
  ['Consulted for energetic displacement and close-preference conventions.', 'تیز ڈسپلیسمنٹ اور کلوز ترجیح کے اصولوں کے لیے مشاورت کی گئی۔'],
);

export const mssTranslations: Record<string, string> = Object.fromEntries(pairs);
