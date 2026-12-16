import React, { lazy, Suspense, useEffect, useState } from 'react';
import { useTranslation } from '../i18n/TranslationProvider';
import references from '../data/practiceToolReferences.generated.json';
import { RoleLine, LoopStrip, NextStepBar, TakeawayBlock } from './practice/PracticeLoop';
import { DeliveryReferenceNotes } from './DeliveryReferenceNotes';
import { ToolRouteStudy } from './ToolRouteStudy';
import type { DeliverySuiteTab } from './practiceV2/DeliverySuiteWorkspace';

const DeliverySuiteWorkspace = lazy(() => import('./practiceV2/DeliverySuiteWorkspace'));

export interface InstitutionalToolsSuiteProps {
  initialModuleSlug?: string;
  heading?: string;
  onNavigateUrl?: (url: string) => void;
}

function resolveTab(slug: string): DeliverySuiteTab {
  if (slug === 'ote-calculator') return 'ote-calculator';
  if (slug === 'judas-planner') return 'judas-planner';
  return 'macro-clock';
}

export const InstitutionalToolsSuite: React.FC<InstitutionalToolsSuiteProps> = ({
  initialModuleSlug = 'macro-clock',
  heading,
}) => {
  const { locale, href } = useTranslation();
  const n = locale === 'ur' ? 1 : 0;
  const T = (en: string, ur: string) => (n ? ur : en);
  const module =
    references.delivery.find((r) => r.slug === initialModuleSlug) ?? references.delivery[0];
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const initialTab = resolveTab(initialModuleSlug);

  return (
    <div className="practice-page delivery-module" data-delivery-module={initialModuleSlug}>
      <header>
        <nav className="breaker-breadcrumbs" aria-label={T('Breadcrumbs', 'رہنمائی کا راستہ')}>
          <a href={href('/tools/')}>{T('Practice Lab', 'پریکٹس لیب')}</a> /{' '}
          <a href={href('/tools/delivery-suite/')}>{T('ICT Delivery Suite', 'ICT ڈیلیوری سوئٹ')}</a>
        </nav>
        <h1>{heading || module.label[n]}</h1>
        <RoleLine tool="delivery" />
        <LoopStrip tool="delivery" />
      </header>

      <nav className="delivery-module-nav" aria-label={T('Delivery calculators', 'ڈیلیوری کیلکولیٹرز')}>
        {references.delivery.map((m) => (
          <a
            key={m.slug}
            aria-current={m.slug === initialModuleSlug ? 'page' : undefined}
            href={href('/tools/delivery-suite/' + m.slug + '/')}
          >
            {m.label[n]}
          </a>
        ))}
      </nav>

      <ToolRouteStudy family="delivery-suite" slug={initialModuleSlug} />
      {initialModuleSlug === 'ote-calculator' && <DeliveryReferenceNotes />}

      <section id="practice-workspace" className="practice-workspace" aria-label={module.label[n]}>
        {mounted ? (
          <Suspense
            fallback={
              <div className="pv2-loading">
                {T('Loading ICT Delivery Suite terminal…', 'ICT ڈیلیوری سوئٹ ٹرمینل لوڈ ہو رہا ہے…')}
              </div>
            }
          >
            <DeliverySuiteWorkspace initialTab={initialTab} />
          </Suspense>
        ) : (
          <noscript>
            <div className="pv2-loading">
              {T(
                'Interactive ICT Delivery Suite terminal (OTE & Position Sizer, Judas & Range Extensions, NY Macro & Killzone Clock) activates when JavaScript runs.',
                'انٹرایکٹو ICT ڈیلیوری سوئٹ ٹرمینل JavaScript کے ساتھ لوڈ ہوتا ہے۔',
              )}
            </div>
          </noscript>
        )}
      </section>

      <TakeawayBlock tool="delivery" />
      <NextStepBar tool="delivery" />
    </div>
  );
};
