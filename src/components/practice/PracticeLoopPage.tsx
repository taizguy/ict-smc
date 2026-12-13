import references from '../../data/practiceToolReferences.generated.json';
import { lazy, Suspense, useEffect, useState } from 'react';
import { useTranslation } from '../../i18n/TranslationProvider';
import { practicePages } from '../../data/practiceLoopContent';
import type { PracticeTool } from '../../data/practiceCases';
import { summariesForTool } from '../../data/practiceCaseCatalog';
import {
  loopTools,
  RoleLine,
  LoopStrip,
  CaseCard,
  NextStepBar,
  TakeawayBlock,
  TrustFooter,
} from './PracticeLoop';
import { PracticeReading } from './PracticeReading';
import { SEO } from '../SEO';
import { practiceSchema } from '../../utils/practiceSchema';

const DeliverySuiteWorkspace = lazy(() => import('../practiceV2/DeliverySuiteWorkspace'));
const TradeSimulatorWorkspace = lazy(() => import('../practiceV2/TradeSimulatorWorkspace'));
const BacktestLabWorkspace = lazy(() => import('../practiceV2/BacktestLabWorkspace'));

const CASE_TO_SIM_REPLAY: Record<string, string> = {
  a: 'ict-2022-model',
  b: 'silver-bullet-short',
  c: 'london-judas-swing',
  d: 'failed-ob-breaker',
  e: 'ote-expansion-long',
  f: 'news-driver-reversal',
};

const CASE_TO_BT_PRESET: Record<string, string> = {
  a: '2022-mentorship-model',
  b: 'silver-bullet',
  c: 'charter-model-1',
  d: 'breaker-reversal',
  e: 'charter-model-8',
  f: 'charter-model-9',
};

export function PracticeLoopPage({ tool }: { tool: Exclude<PracticeTool, 'chartlab'> }) {
  const { locale, href } = useTranslation(),
    n = locale === 'ur' ? 1 : 0,
    T = (en: string, ur: string) => (n ? ur : en),
    page = practicePages[tool],
    stage = loopTools.find((s) => s.id === tool)!,
    cases = summariesForTool(tool);
  const [selected, setSelected] = useState<string | undefined>();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const sources = [
    {
      title: 'LearnSMC: authored case rules and chart references',
      url: 'https://learnsmc.xyz/tools/chartlab/',
    },
    {
      title: 'NIST: daylight saving time rules',
      url: 'https://www.nist.gov/pml/time-and-frequency-division/popular-links/daylight-saving-time-dst',
    },
    {
      title: 'CME Group: E-mini Nasdaq-100 specifications',
      url: 'https://www.cmegroup.com/markets/equities/nasdaq/e-mini-nasdaq-100.contractSpecs.html',
    },
  ];

  const renderWorkspace = () => {
    if (!mounted) {
      return (
        <div className="pv2-loading">
          {tool === 'delivery'
            ? T(
                'Interactive ICT Delivery Suite terminal (OTE & Position Sizer, Judas & Range Extensions, NY Macro & Killzone Clock) activates when JavaScript runs.',
                'انٹرایکٹو ICT ڈیلیوری سوئٹ ٹرمینل JavaScript کے ساتھ لوڈ ہوتا ہے۔',
              )
            : tool === 'simulator'
              ? T(
                  'Interactive NQ=F Trade Simulator replay terminal activates when JavaScript runs.',
                  'انٹرایکٹو NQ=F ٹریڈ سمیولیٹر ری پلے ٹرمینل JavaScript کے ساتھ لوڈ ہوتا ہے۔',
                )
              : T(
                  'Interactive NQ=F Backtest Lab & Visual Rule Builder activates when JavaScript runs.',
                  'انٹرایکٹو NQ=F بیک ٹیسٹ لیب JavaScript کے ساتھ لوڈ ہوتی ہے۔',
                )}
        </div>
      );
    }

    if (tool === 'delivery') {
      return (
        <Suspense
          fallback={
            <div className="pv2-loading">
              {T('Loading ICT Delivery Suite terminal…', 'ICT ڈیلیوری سوئٹ ٹرمینل لوڈ ہو رہا ہے…')}
            </div>
          }
        >
          <DeliverySuiteWorkspace initialTab="ote-calculator" selectedCaseId={selected} />
        </Suspense>
      );
    }

    if (tool === 'simulator') {
      return (
        <Suspense
          fallback={
            <div className="pv2-loading">
              {T('Loading NQ=F Trade Simulator…', 'NQ=F ٹریڈ سمیولیٹر لوڈ ہو رہا ہے…')}
            </div>
          }
        >
          <TradeSimulatorWorkspace
            initialReplaySlug={selected ? CASE_TO_SIM_REPLAY[selected] : undefined}
          />
        </Suspense>
      );
    }

    return (
      <Suspense
        fallback={
          <div className="pv2-loading">
            {T('Loading NQ=F Backtest Lab…', 'NQ=F بیک ٹیسٹ لیب لوڈ ہو رہی ہے…')}
          </div>
        }
      >
        <BacktestLabWorkspace
          initialPresetSlug={selected ? CASE_TO_BT_PRESET[selected] : undefined}
        />
      </Suspense>
    );
  };

  return (
    <div className="practice-page" data-practice-tool={tool}>
      <SEO
        exactMetadata
        title={page.title[n]}
        description={page.description[n]}
        canonicalPath={href(stage.path)}
        schema={practiceSchema(tool, locale)}
        image={{
          url: `https://learnsmc.xyz/images/social/practice-${tool}-${locale}.png`,
          alt: page.h1[n],
        }}
      />
      <header>
        <nav className="breaker-breadcrumbs" aria-label={T('Breadcrumbs', 'رہنمائی کا راستہ')}>
          <a href={href('/')}>{T('Home', 'ابتدا')}</a> /{' '}
          <a href={href('/tools/')}>{T('Practice Lab', 'پریکٹس لیب')}</a> /{' '}
          <span>{stage.name[n]}</span>
        </nav>
        <h1>{page.h1[n]}</h1>
        <RoleLine tool={tool} />
        <LoopStrip tool={tool} />
      </header>
      {mounted && (
        <section id="practice-workspace" className="practice-workspace" style={{ marginBottom: 24 }}>
          {renderWorkspace()}
        </section>
      )}
      {!mounted && (
      <section className="practice-hero">
        <div>
          <h2>{page.tagline[n]}</h2>
          <p>{page.intro[n]}</p>
          <p>
            {T('By', 'تحریر:')} <a href={href('/about/#author')}>Umer</a> ·{' '}
            {T('Reviewed', 'نظرِ ثانی:')} <time dateTime="2026-11-04">2026-11-04</time> ·{' '}
            <a href="#practice-sources">{T('Sources and limits', 'ذرائع اور حدود')}</a> ·{' '}
            <a href={href('/contact/')}>{T('Report a correction', 'تصحیح کی اطلاع دیں')}</a>
          </p>
          <aside>
            <h3>{T('Start here', 'یہاں سے شروع کریں')}</h3>
            <p>
              {T(
                'Read candle prices, context and invalidation before using this workspace.',
                'یہ ورک اسپیس استعمال کرنے سے پہلے کینڈل کی قیمتیں، سیاق اور ابطال سمجھیں۔',
              )}
            </p>
            <a href={href('/curriculum/market-foundations/')}>
              {T('Market Foundations', 'مارکیٹ کی بنیادیں')}
            </a>{' '}
            ·{' '}
            <a href={href('/tools/glossary/imbalances/fair-value-gap/')}>
              {T('Fair value gap definition', 'فیئر ویلیو گیپ کی تعریف')}
            </a>{' '}
            ·{' '}
            <a href={href('/tools/glossary/foundations/order-book-market-liquidity/')}>
              {T('Order book and liquidity', 'آرڈر بک اور لیکویڈیٹی')}
            </a>
          </aside>
        </div>
        <PracticeIllustration tool={tool} />
      </section>
      )}
      <section aria-labelledby="practice-chooser">
        <h2 id="practice-chooser">
          {T(
            tool === 'simulator'
              ? 'Scenarios'
              : tool === 'backtest'
                ? 'Cases for one checklist'
                : 'Cases for a risk plan',
            tool === 'simulator'
              ? 'منظرنامے'
              : tool === 'backtest'
                ? 'ایک چیک لسٹ کے کیسز'
                : 'رسک منصوبے کے کیسز',
          )}
        </h2>
        <p>
          {T(
            'These six cases use the same authored exercise dataset across planning, decisions and checklist review. They are related to the 2022 sequence, but are not the Bitcoin, Silver Bullet or breaker Chart Lab candles.',
            'منصوبہ بندی، فیصلے اور چیک لسٹ کی جانچ میں یہی چھ بنائے گئے کیسز استعمال ہوتے ہیں۔ ان کا موضوع 2022 ترتیب سے متعلق ہے، مگر یہ چارٹ لیب کی Bitcoin، سلور بُلٹ یا بریکر کینڈلز نہیں۔',
          )}
        </p>
        <div className="practice-case-grid">
          {cases.map((c) => (
            <div key={c.id}>
              <CaseCard caseFile={c} tool={tool} />
              <button
                className="practice-open-case"
                onClick={() => {
                  setSelected(c.id.replace('guided-', ''));
                  document.getElementById('practice-workspace')?.scrollIntoView({
                    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                      ? 'auto'
                      : 'smooth',
                    block: 'start',
                  });
                }}
              >
                {T('Open this practice case', 'یہ مشقی کیس کھولیں')}{' '}
                <bdi translate="no">{c.id.slice(-1).toUpperCase()}</bdi>
              </button>
            </div>
          ))}
        </div>
        {!mounted && (
          <section id="practice-workspace" className="practice-workspace">
            <h3>{T('Interactive workspace', 'انٹرایکٹو ورک اسپیس')}</h3>
            {renderWorkspace()}
          </section>
        )}
      </section>
      <section>
        <h2>{T('How it works', 'یہ کیسے کام کرتا ہے')}</h2>
        <ol className="practice-how">
          {page.steps.map((s, i) => (
            <li key={s[0]}>
              <span aria-hidden="true">0{i + 1}</span>
              <p>{s[n]}</p>
            </li>
          ))}
        </ol>
        <PracticeReading tool={tool} />
        <nav
          className="practice-reference-routes"
          aria-label={T(
            tool === 'delivery'
              ? 'Calculators'
              : tool === 'simulator'
                ? 'Scenarios'
                : 'Models',
            tool === 'delivery'
              ? 'کیلکولیٹرز'
              : tool === 'simulator'
                ? 'منظرنامے'
                : 'ماڈلز',
          )}
        >
          <h3>
            {T(
              tool === 'delivery'
                ? 'Calculators'
                : tool === 'simulator'
                  ? 'Scenario study briefs'
                  : 'Models',
              tool === 'delivery'
                ? 'کیلکولیٹرز'
                : tool === 'simulator'
                  ? 'منظرناموں کی مطالعاتی رہنمائی'
                  : 'ماڈلز',
            )}
          </h3>
          <p>
            {T(
              'Named study briefs keep their existing URLs. Execution briefs use the same six fictional cases, not dedicated historical model datasets.',
              'نام زد مطالعاتی رہنمائی کے پرانے URLs برقرار ہیں۔ ایگزیکیوشن کی رہنمائی انہی چھ فرضی کیسز کو استعمال کرتی ہے، الگ تاریخی ماڈل ڈیٹا کو نہیں۔',
            )}
          </p>
          <ul>
            {references[tool].map((r) => (
              <li key={r.slug}>
                <a href={href(stage.path + r.slug + '/')}>{r.label[n]}</a>
              </li>
            ))}
          </ul>
        </nav>
      </section>
      <TakeawayBlock tool={tool} />
      <NextStepBar tool={tool} />
      <section id="practice-sources">
        <h2>{T('Frequently asked questions', 'اکثر پوچھے جانے والے سوالات')}</h2>
        <div className="practice-faq">
          {page.faq.map((f) => (
            <details key={f.q[0]}>
              <summary>{f.q[n]}</summary>
              <p>{f.a[n]}</p>
            </details>
          ))}
        </div>
        <h2>{T('Sources and limits', 'ذرائع اور حدود')}</h2>
        <p>
          {T(
            'The case rules and execution assumptions are the evidence for these exercises. Instrument names do not identify historical trades. Calendar and contract references explain time and sizing; they do not validate this checklist as a profitable method.',
            'ان مشقوں کی بنیاد کیسز کی شرائط اور ایگزیکیوشن کے مفروضے ہیں۔ انسٹرومنٹ کے نام تاریخی ٹریڈ نہیں بتاتے۔ کیلنڈر اور کنٹریکٹ کے حوالے وقت اور سائز سمجھاتے ہیں، اس چیک لسٹ کے منافع بخش ہونے کی تصدیق نہیں کرتے۔',
          )}
        </p>
        <ul>
          {sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} translate="no">
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </section>
      <TrustFooter reviewedAt="2026-11-04" sources={sources} />
    </div>
  );
}

function PracticeIllustration({ tool }: { tool: Exclude<PracticeTool, 'chartlab'> }) {
  const { locale } = useTranslation(),
    n = locale === 'ur' ? 1 : 0;
  const captions = {
    delivery: [
      'Entry 102, stop 98: measure four points before choosing units.',
      'انٹری 102، اسٹاپ 98: یونٹس سے پہلے چار پوائنٹ ناپیں۔',
    ],
    simulator: [
      'Show only the known candles before deciding what to do next.',
      'اگلا فیصلہ کرنے سے پہلے صرف معلوم کینڈلز دکھائیں۔',
    ],
    backtest: [
      'Keep all six case records, including skipped and unfilled plans.',
      'چھ کے چھ کیسز کا ریکارڈ رکھیں، چھوڑے گئے اور بغیر فل منصوبوں سمیت۔',
    ],
  };
  return (
    <figure translate="no" className="practice-illustration">
      <svg viewBox="0 0 420 250" role="img" aria-label={captions[tool][n]} style={{ direction: 'ltr' }}>
        <title>{captions[tool][n]}</title>
        {tool === 'delivery' ? (
          <g>
            <path d="M45 70H375M45 175H375" stroke="currentColor" strokeDasharray="5 5" />
            <path
              d="M70 115L125 145 180 85 240 100 320 45"
              fill="none"
              stroke="var(--practice-accent)"
              strokeWidth="3"
            />
            <path d="M340 70V175m-8-95 8-10 8 10m-16 85 8 10 8-10" fill="none" stroke="currentColor" />
            <text x="45" y="58" fill="currentColor">
              {n ? 'انٹری 102' : 'Entry 102'}
            </text>
            <text x="45" y="198" fill="currentColor">
              {n ? 'اسٹاپ 98' : 'Stop 98'}
            </text>
            <text x="230" y="225" fill="currentColor">
              {n ? '102 − 98 = 4 پوائنٹ' : '102 − 98 = 4 points'}
            </text>
          </g>
        ) : tool === 'simulator' ? (
          <g>
            {[110, 84, 121, 75].map((v, i) => (
              <g key={i}>
                <path d={`M${65 + i * 60} ${v - 22}v95`} stroke="currentColor" />
                <rect x={53 + i * 60} y={v} width="24" height="40" fill="var(--practice-accent)" />
              </g>
            ))}
            <path d="M295 25V210" stroke="currentColor" strokeDasharray="5 5" />
            <text x="35" y="235" fill="currentColor">
              {n ? 'معلوم کینڈلز' : 'Known candles'}
            </text>
            <text x="312" y="130" fill="currentColor">
              ?
            </text>
          </g>
        ) : (
          <g>
            {['A', 'B', 'C', 'D', 'E', 'F'].map((v, i) => (
              <g key={v}>
                <rect
                  x={35 + (i % 3) * 125}
                  y={30 + Math.floor(i / 3) * 100}
                  width="100"
                  height="72"
                  rx="3"
                  fill="none"
                  stroke="currentColor"
                />
                <text x={48 + (i % 3) * 125} y={53 + Math.floor(i / 3) * 100} fill="currentColor">
                  {v}
                </text>
                <path
                  d={`M${48 + (i % 3) * 125} ${70 + Math.floor(i / 3) * 100}h65`}
                  stroke="var(--practice-accent)"
                  strokeWidth="3"
                />
              </g>
            ))}
          </g>
        )}
      </svg>
      <figcaption>
        {captions[tool][n]} {n ? 'فرضی تدریسی خاکہ، حقیقی ٹریڈ نہیں۔' : 'Synthetic teaching diagram, not a real trade.'}
      </figcaption>
    </figure>
  );
}
