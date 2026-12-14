import { useTranslation } from '../../i18n/TranslationProvider';
import type { PracticeTool } from '../../data/practiceCases';

export function PracticeReading({ tool }: { tool: PracticeTool }) {
  const { locale, href } = useTranslation();
  const n = locale === 'ur' ? 1 : 0;
  const T = (en: string, ur: string) => (n ? ur : en);

  if (tool === 'delivery') {
    return (
      <div className="practice-reading">
        <section>
          <h3>{T('Step 1: 1D / 4H Daily Bias & News Filter', 'مرحلہ 1: 1D / 4H ڈیلی بائس اور نیوز فلٹر')}</h3>
          <p>
            {T(
              'Start on the higher timeframes before inspecting intraday entries. Record your directional bias (Bullish, Bearish, or Neutral), weekly profile context, and high-impact CPI/NFP/FOMC caution status.',
              'انٹرا ڈے انٹری دیکھنے سے پہلے بڑے ٹائم فریم پر سمت طے کریں۔ روزانہ کا بائس، ہفتہ وار پروفائل اور اہم CPI/NFP/FOMC خبروں کی احتیاط درج کریں۔',
            )}
          </p>
          <a href="#practice-workspace">{T('Open Step 1 in Delivery Suite', 'ڈیلیوری سوئٹ میں مرحلہ 1 کھولیں')}</a>
        </section>

        <section>
          <h3>{T('Step 2: 15m / 5m Killzones & 09:30–10:00 ET Opening Range', 'مرحلہ 2: 15m / 5m کل زون اور 09:30–10:00 ET اوپننگ رینج')}</h3>
          <p>
            {T(
              'Align your observation window with America/New_York (ET) killzones and macros, with automatic EST/EDT conversion to UTC and Asia/Karachi (PKT), then mark the 09:30–10:00 ET equities opening range.',
              'اپنا مشاہدہ America/New_York (ET) کل زون اور میکرو ونڈوز کے مطابق رکھیں، جو خودکار طور پر UTC اور پاکستان کے وقت میں تبدیل ہوتے ہیں، اور 09:30–10:00 ET اوپننگ رینج نشان زد کریں۔',
            )}
          </p>
          <a href={href('/learn/0930-am-opening-range-theory/')}>
            {T('Read 09:30 Opening Range Theory', '09:30 اوپننگ رینج تھیوری پڑھیں')}
          </a>
        </section>

        <section>
          <h3>{T('Step 3: OTE Fib (62%–79%) & Judas Range Projections', 'مرحلہ 3: OTE فبوناکی (62%–79%) اور جوڈاس رینج تخمینے')}</h3>
          <p>
            {T(
              'Measure retracement depth between chosen swing anchors (61.8%, 70.5%, 79%) and compare Judas opening excursions as measured range multiples rather than directional guarantees.',
              'منتخب سوئنگ اینکرز کے درمیان واپسی کی گہرائی (61.8%، 70.5%، 79%) ناپیں اور جوڈاس حرکت کو سمت کی ضمانت کے بجائے رینج کی پیمائش کے طور پر دیکھیں۔',
            )}
          </p>
          <a href={href('/learn/optimal-trade-entry-ote/')}>
            {T('Read Optimal Trade Entry (OTE)', 'آپٹیمل ٹریڈ انٹری (OTE) پڑھیں')}
          </a>
        </section>

        <section>
          <h3>{T('Step 4: Whole-Contract Risk Sizing & Reveal Next 2 Hours', 'مرحلہ 4: مکمل کنٹریکٹ رسک سائزنگ اور اگلے 2 گھنٹے')}</h3>
          <p>
            {T(
              'Compute fee-aware whole NQ or MNQ contract counts from your account balance, risk percentage, and stop distance, then click Reveal Next 2 Hours to test your pre-session plan against unfolding candles.',
              'اکاؤنٹ بیلنس، رسک فیصد اور اسٹاپ فاصلے سے فیس سمیت مکمل NQ یا MNQ کنٹریکٹس نکالیں، پھر اگلی کینڈلز پر منصوبہ جانچنے کے لیے Reveal Next 2 Hours استعمال کریں۔',
            )}
          </p>
          <a href="#practice-workspace">{T('Run the 4-Step Delivery Walkthrough', '4 مرحلوں کا ڈیلیوری ورک فلو چلائیں')}</a>
        </section>
      </div>
    );
  }

  return (
    <div className="practice-reading">
      <section>
        <h3>{T('Bar-by-Bar NQ=F Replay Without Hindsight', 'بغیر بعد کے علم کے NQ=F بار بہ بار ری پلے')}</h3>
        <p>
          {T(
            'Load continuous Nasdaq-100 (NQ=F) session data, set a bar-cut replay point, and step forward one candle at a time or at adjustable playback speed so every setup decision is made blind to future bars.',
            'مسلسل Nasdaq-100 (NQ=F) سیشن ڈیٹا لوڈ کریں، بار کٹ پوائنٹ مقرر کریں اور ایک ایک کینڈل یا مقررہ رفتار سے آگے بڑھیں تاکہ ہر فیصلہ آنے والی کینڈلز دیکھے بغیر ہو۔',
          )}
        </p>
        <a href="#practice-workspace">{T('Launch Bar Replay', 'بار ری پلے کھولیں')}</a>
      </section>

      <section>
        <h3>{T('Pre-Trade Checklist & Direct Chart Bracket Orders', 'پری ٹریڈ چیک لسٹ اور چارٹ پر بریکٹ آرڈر')}</h3>
        <p>
          {T(
            'Complete your ICT playbook checklist, draw a Long or Short position directly on the chart canvas with Entry, Stop Loss, and Take Profit handles, and execute simulated orders with MAE/MFE tracking.',
            'اپنی ICT پلے بُک چیک لسٹ مکمل کریں، چارٹ کینوس پر انٹری، اسٹاپ لاس اور ٹیک پرافٹ کے ساتھ لانگ یا شارٹ پوزیشن بنائیں اور MAE/MFE ٹریکنگ کے ساتھ فرضی آرڈر چلائیں۔',
          )}
        </p>
        <a href={href('/learn/ict-2026-backtesting-journaling-trade-management/')}>
          {T('Read Backtesting & Journaling', 'بیک ٹیسٹنگ اور جرنلنگ پڑھیں')}
        </a>
      </section>

      <section>
        <h3>{T('Trailing Drawdown Rules & Session Journal', 'ٹریلنگ ڈرا ڈاؤن قواعد اور سیشن جرنل')}</h3>
        <p>
          {T(
            'Track simulated equity, trailing max loss limit (MLL), R-multiples, and written execution notes in the session journal. Simulated fills and prop-eval metrics are educational practice, not live trading guarantees.',
            'سیشن جرنل میں فرضی ایکویٹی، ٹریلنگ زیادہ سے زیادہ نقصان کی حد (MLL)، R-ملٹی پلز اور تحریری نوٹس محفوظ کریں۔ فرضی نتائج تعلیمی مشق ہیں، لائیو منافع کی ضمانت نہیں۔',
          )}
        </p>
        <a href="#practice-workspace">{T('Open Session Journal', 'سیشن جرنل کھولیں')}</a>
      </section>
    </div>
  );
}
