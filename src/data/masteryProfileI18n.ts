import type { Locale } from '../i18n/locale';

const D: Record<string, readonly [string, string]> = {};
const K = 'tt,sb,nv,tc,tr,te,rd,cu,ex,cl,zs,zi,c1,e1,fn,rs,ts,t0,t1,t2,t3,t4,t5,sc,av,ps,rt,st,nt,xl,kg,bt,sk,rc,du,td,pr,ph,al,ip,cm,ns,er,nf,sa,cn,rv,mx,ld,dg,dc,rr,rx,nm,dp,ej,cj,ij,rj,pp,ra,cp,cf,rn,rT,rB,cC,cF,mT,mL,ck,oc,cw,fq,an,rA,aR,aA,sE,pS,th,pM,rM,ok,no,aL'.split(',');
const EN = 'Operator Readiness Cockpit|Device-local progress & practice exams.|Profile views|Readiness cockpit|Curriculum roadmap|Practice exams|Operator Readiness|Curriculum|Exams|Chart Lab|Zero State|Mark lessons complete, then take each exam.|Start Chapter 1|Take Exam 1|Final Exam|Resume|Operator Tiers|Novice Recruit|Order Book Apprentice|Market Structure Specialist|PD Array Engineer|Institutional Executioner|Master Tape Reader|Exam Scoreboard|Avg|Pass|Retake|Start|Not taken|Cross-Lab Sync|Knowledge Graph|Backtest Lab|Streak|Recall|Due|Trades|Process|Curriculum Parts|All|In Progress|Completed|Not Started|Exam Ready|No parts match.|Show all|Continue|Review Part|Exam|lessons|Diagnostics|No gaps flagged.|Retake|Exam ready|Next|Data Portability|Export|Copy|Import|Restore|Paste JSON...|Reset All|Copied.|Use Export.|Progress reset.|Reset all progress?|Clears chapters, quiz answers, and all 5 exams.|Cancel|Confirm Reset|Sequential Roadmap|Parts I–X in sequence with checkpoint exams.|Checkpoint Exam|Open Exam|done|questions|answered|Reset answers|Reset.|Answer every question.|Submit exam|Score|Pass|Threshold reached.|Review explanations and retry.|Correct.|Incorrect.|Answer'.split('|');
const UR = 'آپریٹر ریڈینیس کاک پٹ|ڈیوائس پر محفوظ پیش رفت اور امتحانات۔|پروفائل|کاک پٹ|روڈ میپ|امتحانات|تیاری|نصاب|امتحانات|چارٹ لیب|ابتدائی|اسباق مکمل کریں اور امتحان دیں۔|باب 1 شروع کریں|امتحان 1 دیں|حتمی امتحان|جاری|درجات|نوآموز|آرڈر بک اپرنٹس|اسٹرکچر اسپیشلسٹ|PD ایرے انجینئر|ایگزیکیوشنر|ماسٹر ٹیپ ریڈر|امتحانی بورڈ|اوسط|پاس|دوبارہ|شروع|باقی|کراس لیب|نالج گراف|بیک ٹیسٹ|تسلسل|یادداشت|باقی|ٹریڈز|طریقہ|نصاب کے حصے|سب|جاری|مکمل|غیر شروع|تیار|کوئی حصہ نہیں۔|سب دکھائیں|جاری|حصہ دیکھیں|امتحان|اسباق|تشخیص|ابھی کوئی کمی نہیں۔|دوبارہ|تیار|اگلا|بیک اپ|برآمد|کاپی|درآمد|بحال|JSON پیسٹ کریں...|ری سیٹ|کاپی ہو گیا۔|برآمد کریں۔|پیش رفت ری سیٹ۔|پیش رفت ری سیٹ کریں؟|ابواب اور 5 امتحانات صاف کر دے گا۔|منسوخ|تصدیق|ترتیب وار روڈ میپ|حصہ اول سے دہم تک ترتیب وار۔|چیک پوائنٹ|امتحان کھولیں|مکمل|سوالات|جواب|ری سیٹ|ری سیٹ۔|ہر سوال کا جواب دیں۔|جمع کرائیں|اسکور|معیار|معیار پورا۔|دوبارہ کوشش کریں۔|درست۔|غلط۔|جواب'.split('|');
K.forEach((k, i) => { D[k] = [EN[i], UR[i]]; });

export type MpStrings = Record<string, string>;

export function getMpStrings(locale: Locale): MpStrings {
  const i = locale === 'ur' ? 1 : 0;
  const o: Record<string, string> = {};
  for (const k in D) o[k] = D[k][i];
  return o;
}
