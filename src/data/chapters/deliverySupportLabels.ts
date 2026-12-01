export interface DeliverySupport {
  heading: string;
  columns: string[];
  rows: string[][];
  note: string;
  faqs: { question: string; answer: string }[];
}

export const deliverySupportLabels = {
  faq: 'Frequently Asked Questions',
  path: 'Connect this lesson to the wider picture',
  hub: 'Explore the Price Delivery learning hub',
  practice: 'Test the sequence in Chart Laboratory',
  market: 'Real-market FVG walkthroughs: a partial return and a failure',
};

export const deliveryLinkReasons: Record<number, string> = {
  13: 'Start with the three-candle geometry and separate formation from later outcomes.',
  14: 'Keep the FVG boundaries fixed and examine what a qualifying breach changes.',
  15: 'Compare a selected candle reference with an interval measured between three candles.',
  33: 'See how the references fit into the broader Charter Models 6 & 7 framework.',
  16: 'Connect sweeps, structural change and overlapping references in their proper sequence.',
};

export const deliverySupportLabelUrdu: Record<string, string> = {
  'Frequently Asked Questions': 'اکثر پوچھے جانے والے سوالات',
  'Connect this lesson to the wider picture': 'اس سبق کو وسیع تناظر سے جوڑیں',
  'Explore the Price Delivery learning hub': 'پرائس ڈیلیوری کے تعلیمی مرکز کو دیکھیں',
  'Test the sequence in Chart Laboratory': 'چارٹ لیبارٹری میں سلسلہ آزمائیں',
  'Real-market FVG walkthroughs: a partial return and a failure': 'حقیقی مارکیٹ کے FVG: جزوی واپسی اور ناکامی',
  'Start with the three-candle geometry and separate formation from later outcomes.': 'تین کینڈلز کی ساخت سے شروع کریں اور تشکیل کو بعد کے نتائج سے الگ رکھیں۔',
  'Keep the FVG boundaries fixed and examine what a qualifying breach changes.': 'FVG کی حدود برقرار رکھیں اور دیکھیں مقررہ بریک کیا بدلتا ہے۔',
  'Compare a selected candle reference with an interval measured between three candles.': 'منتخب کینڈل کے حوالے کا تین کینڈلز کے درمیان ماپے فاصلے سے موازنہ کریں۔',
  'See how the references fit into the broader Charter Models 6 & 7 framework.': 'دیکھیں یہ حوالے Charter Models 6 اور 7 کے وسیع فریم ورک میں کیسے جڑتے ہیں۔',
  'Connect sweeps, structural change and overlapping references in their proper sequence.': 'سویپس، اسٹرکچرل تبدیلی اور اوورلیپ کرتے حوالوں کو درست ترتیب میں جوڑیں۔',
};
