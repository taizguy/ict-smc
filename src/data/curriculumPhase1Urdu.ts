import { hubDescriptions, mergedOpenings, phase1Entries, phase1Parts } from './curriculumPhase1';

export const curriculumPhase1Urdu: Record<string, string> = {};
for (const [en, ur] of Object.values(mergedOpenings)) curriculumPhase1Urdu[en] = ur;
for (const r of phase1Entries) {
  curriculumPhase1Urdu[r.title[0]] = r.title[1];
  curriculumPhase1Urdu[r.title[0] + ' | LearnSMC'] = r.title[1] + ' | LearnSMC';
  curriculumPhase1Urdu[r.description[0]] = r.description[1];
  if ('seoTitle' in r && r.seoTitle) {
    curriculumPhase1Urdu[r.seoTitle + ' | LearnSMC'] = ('seoTitleUr' in r && r.seoTitleUr ? r.seoTitleUr : r.title[1]) + ' | LearnSMC';
  }
}

const partUrdu = [
  'مارکیٹ کی بنیادیں',
  'مارکیٹ اسٹرکچر',
  'لیکویڈیٹی',
  'پرائس ڈیلیوری',
  'وقت اور سیشنز',
  'نیریٹو اور بائس',
  'انٹری ماڈلز',
  'رسک مینجمنٹ',
  'طریقۂ کار اور نفسیات',
  'مارکیٹس اور انسٹرومنٹس',
];
phase1Parts.forEach((p, i) => {
  curriculumPhase1Urdu[p.title] = partUrdu[i];
  curriculumPhase1Urdu[p.part] = partUrdu[i];
});
Object.assign(curriculumPhase1Urdu, {
  '10 November 2026': '10 نومبر 2026',
  'Additional studies and exercises': 'مزید مطالعات اور مشقیں',
  'Independent study notes; not endorsed by or affiliated with Michael Huddleston or any course provider.': 'آزاد مطالعاتی نوٹس؛ مائیکل ہڈلسٹن یا کسی کورس فراہم کنندہ سے وابستہ نہیں اور ان کی توثیق حاصل نہیں۔',
});
for (const pair of Object.values(hubDescriptions)) curriculumPhase1Urdu[pair[0]] = pair[1];
for (const part of phase1Parts) curriculumPhase1Urdu[part.title + ' | LearnSMC'] = curriculumPhase1Urdu[part.title] + ' | LearnSMC';

Object.assign(curriculumPhase1Urdu, {
  'Free ICT & Smart Money Concepts course: 57 chapters, interactive chart labs, FVG, order blocks and liquidity. English & Urdu.': 'مفت ICT اور اسمارٹ منی کانسیپٹس کورس: 57 اسباق، انٹرایکٹو چارٹ لیبز، FVG، آرڈر بلاکس اور لیکویڈیٹی۔ انگریزی اور اردو میں۔',
  'Learn ICT and Smart Money Concepts through 57 concept-led lessons in ten parts, with chart studies, risk education and practice.': 'دس حصوں میں 57 تصور پر مبنی اسباق سے ICT اور اسمارٹ منی کانسیپٹس سیکھیں؛ چارٹ مطالعات، رسک کی تعلیم اور عملی مشق کے ساتھ۔',
});

curriculumPhase1Urdu['Study the 20-day IPDA lookback separately'] = '20 دن کے IPDA لک بیک کا الگ مطالعہ کریں';

Object.assign(curriculumPhase1Urdu, {
  'Chapter navigation': 'ابواب میں آمد و رفت',
  'In progress': 'تیاری جاری ہے',
  "We're working on this chapter.": 'ہم اس باب پر کام کر رہے ہیں۔',
});

curriculumPhase1Urdu['The roadmap derives its groups from the current 57-lesson curriculum. Completion reflects lessons marked complete in this browser; no levels are pre-completed or locked. Each group links to its real curriculum page.'] = 'یہ روڈ میپ موجودہ 57 شائع شدہ اسباق کے نصاب سے اپنے گروپ بناتا ہے۔ تکمیل اسی براؤزر میں پڑھا ہوا نشان زد اسباق کی بنیاد پر ہے؛ کوئی درجہ پہلے سے مکمل یا بند نہیں۔ ہر گروپ اصل نصاب کے صفحے سے جڑا ہے۔';

const publishedCount = phase1Entries.filter(r => r.status === 'published').length;
Object.assign(curriculumPhase1Urdu, {
  [`Free ICT & Smart Money Concepts course: ${publishedCount} chapters, interactive chart labs, FVG, order blocks and liquidity. English & Urdu.`]: `مفت ICT اور اسمارٹ منی کانسیپٹس کورس: ${publishedCount} اسباق، انٹرایکٹو چارٹ لیبز، FVG، آرڈر بلاکس اور لیکویڈیٹی۔ انگریزی اور اردو میں۔`,
  [`Learn ICT and Smart Money Concepts through ${publishedCount} concept-led lessons in ten parts, with chart studies, risk education and practice.`]: `دس حصوں میں ${publishedCount} تصور پر مبنی اسباق سے ICT اور اسمارٹ منی کانسیپٹس سیکھیں؛ چارٹ مطالعات، رسک کی تعلیم اور عملی مشق کے ساتھ۔`,
  [`Learn ICT and Smart Money Concepts through ${publishedCount} concept-led chapters in ten parts, with chart studies, risk education and practice.`]: `دس حصوں میں ${publishedCount} تصور پر مبنی ابواب سے ICT اور اسمارٹ منی کانسیپٹس سیکھیں؛ چارٹ مطالعات، رسک کی تعلیم اور عملی مشق کے ساتھ۔`,
  [`The roadmap derives its groups from the current ${publishedCount}-lesson curriculum. Completion reflects lessons marked complete in this browser; no levels are pre-completed or locked. Each group links to its real curriculum page.`]: `یہ روڈ میپ موجودہ ${publishedCount} شائع شدہ اسباق کے نصاب سے اپنے گروپ بناتا ہے۔ تکمیل اسی براؤزر میں پڑھا ہوا نشان زد اسباق کی بنیاد پر ہے؛ کوئی درجہ پہلے سے مکمل یا بند نہیں۔ ہر گروپ اصل نصاب کے صفحے سے جڑا ہے۔`,
});
