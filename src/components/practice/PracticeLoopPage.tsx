import { lazy, Suspense, useEffect, useState } from 'react';
import { useTranslation } from '../../i18n/TranslationProvider';
import { practicePages } from '../../data/practiceLoopContent';
import type { PracticeTool } from '../../data/practiceCases';
import {
  loopTools,
  RoleLine,
  LoopStrip,
  NextStepBar,
  TakeawayBlock,
  TrustFooter,
} from './PracticeLoop';
import { LabHero } from './LabHero';
import { LessonFaq } from '../LessonFaq';
import { PracticeReading } from './PracticeReading';
import { SEO } from '../SEO';
import { practiceSchema } from '../../utils/practiceSchema';

const DeliverySuiteWorkspace = lazy(() => import('../practiceV2/DeliverySuiteWorkspace'));
const BacktestLabWorkspace = lazy(() => import('../practiceV2/BacktestLabWorkspace'));

export function PracticeLoopPage({ tool }: { tool: Exclude<PracticeTool, 'chartlab'> }) {
  const { locale, href } = useTranslation(),
    n = locale === 'ur' ? 1 : 0,
    T = (en: string, ur: string) => (n ? ur : en),
    page = practicePages[tool],
    stage = loopTools.find((s) => s.id === tool) ?? loopTools[2];
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const sources = [
    {
      title: 'LearnSMC: interactive ICT & SMC practice labs',
      url: 'https://learnsmc.xyz/tools/chartlab/',
    },
  ];

  const renderWorkspace = () => {
    if (!mounted) {
      return (
        <noscript>
          <div className="pv2-loading">
            {tool === 'delivery'
              ? T(
                  'Interactive ICT Delivery Suite live pre-market desk (NY ET/PKT/UTC Clock, Fee-Aware OTE Risk Calculator, and 60-Second Daily Bias Plan) activates when JavaScript runs.',
                  'انٹرایکٹو ICT ڈیلیوری سوئٹ لائیو پری مارکیٹ ڈیسک JavaScript کے ساتھ لوڈ ہوتا ہے۔',
                )
              : T(
                  'Interactive NQ=F Backtest Lab & Execution Simulator activates when JavaScript runs.',
                  'انٹرایکٹو NQ=F بیک ٹیسٹ لیب JavaScript کے ساتھ لوڈ ہوتی ہے۔',
                )}
          </div>
        </noscript>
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
          <DeliverySuiteWorkspace initialTab="ote-calculator" />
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
        <BacktestLabWorkspace />
      </Suspense>
    );
  };

  const heroVariant = tool === 'delivery' ? 'delivery' : 'backtest';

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
        <LabHero
          variant={heroVariant}
          kicker={stage.name[n]}
          meta={
            tool === 'delivery' ? (
              <>
                <span>{T('3 MODULES', '3 ماڈیولز')}</span>
                {' · '}
                <bdi dir="ltr">NY ET</bdi>
              </>
            ) : (
              <bdi dir="ltr">NQ=F · BAR REPLAY</bdi>
            )
          }
          eyebrow={page.tagline[n]}
          title={page.h1[n]}
          description={page.intro[n]}
          primaryHref="#practice-workspace"
          primaryLabel={
            tool === 'delivery'
              ? T('Open Delivery Suite', 'ڈیلیوری سوئٹ کھولیں')
              : T('Launch Backtest Lab', 'بیک ٹیسٹ لیب کھولیں')
          }
          secondaryHref={href('/curriculum/market-foundations/')}
          secondaryLabel={T('Review Foundations', 'بنیادیں دیکھیں')}
        />
        <RoleLine tool={tool} />
        <LoopStrip tool={tool} />
      </header>
      <section id="practice-workspace" className="practice-workspace" style={{ marginBottom: 24 }}>
        {renderWorkspace()}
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
      </section>
      <TakeawayBlock tool={tool} />
      <NextStepBar tool={tool} />
      <section id="practice-faq" className="lab-faq-section" aria-labelledby="practice-faq-heading">
        <h2 id="practice-faq-heading" className="lab-faq-heading">
          {T('Frequently asked questions', 'اکثر پوچھے جانے والے سوالات')}
        </h2>
        <div className="fvg-faq">
          {page.faq.map((f, i) => (
            <LessonFaq
              key={f.q[0]}
              id={`practice-faq-${i + 1}`}
              group={`practice-${tool}-faq`}
              question={f.q[n]}
              className="fvg-faq-card"
            >
              <p>{f.a[n]}</p>
            </LessonFaq>
          ))}
        </div>
      </section>
      <TrustFooter reviewedAt="2026-11-04" sources={sources} />
    </div>
  );
}
