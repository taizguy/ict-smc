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
          <h3>{T('01. Live Session & Macro Clock (ET / PKT / UTC)', '01. لائیو سیشن اور میکرو کلاک (ET / PKT / UTC)')}</h3>
          <p>
            {T(
              'Track America/New_York (EST/EDT), Asia/Karachi (PKT), and UTC side by side with a live countdown to the next Indices Killzone or Silver Bullet and exact intraday macro durations.',
              'America/New_York (EST/EDT)، Asia/Karachi (PKT) اور UTC اوقات کو اگلے انڈیکس کل زون یا سلور بُلٹ کے لائیو کاؤنٹ ڈاؤن اور درست انٹرا ڈے میکرو دورانیے کے ساتھ دیکھیں۔',
            )}
          </p>
          <a href="#practice-workspace">{T('Open Live Session Clock', 'لائیو سیشن کلاک کھولیں')}</a>
        </section>

        <section>
          <h3>{T('02. Fee-Aware OTE & Whole-Contract Risk Sizing', '02. فیس سمیت OTE اور مکمل کنٹریکٹ رسک سائزنگ')}</h3>
          <p>
            {T(
              'Enter your Bullish or Bearish swing anchors and risk budget (in dollars or account percentage) to compute 0.620, 0.705, and 0.790 OTE levels, whole MNQ/NQ/MES/ES contracts, and net 1R/2R/3R targets after round-turn commissions.',
              'اپنے بُلش یا بیئرش سوئنگ اینکرز اور رسک بجٹ (ڈالر یا اکاؤنٹ فیصد) درج کریں تاکہ کمیشن منہا کر کے 0.620، 0.705 اور 0.790 OTE لیولز، مکمل MNQ/NQ/MES/ES کنٹریکٹس اور خالص 1R/2R/3R اہداف نکالے جا سکیں۔',
            )}
          </p>
          <a href={href('/learn/optimal-trade-entry-ote/')}>
            {T('Read Optimal Trade Entry (OTE)', 'آپٹیمل ٹریڈ انٹری (OTE) پڑھیں')}
          </a>
        </section>

        <section>
          <h3>{T('03. 60-Second Daily Bias & Session Plan', '03. 60 سیکنڈ کا ڈیلی بائس اور سیشن پلان')}</h3>
          <p>
            {T(
              'Save your directional bias, Draw on Liquidity (DOL), watch level (09:30–10:00 OR, NDOG/NWOG, or Asia/London H/L), news caution filter, and Backtest Lab playbook locally, then copy your plan or launch Backtest Lab directly.',
              'اپنا ڈیلی بائس، لیکویڈیٹی ہدف (DOL)، واچ لیول، خبروں کی احتیاط اور بیک ٹیسٹ لیب پلے بُک مقامی طور پر محفوظ کریں، پھر پلان کاپی کریں یا براہِ راست بیک ٹیسٹ لیب کھولیں۔',
            )}
          </p>
          <a href={href('/tools/backtest/')}>{T('Practice in Backtest Lab', 'بیک ٹیسٹ لیب میں مشق کریں')}</a>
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
