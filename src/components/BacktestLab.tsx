import { lazy, Suspense, useEffect, useState } from 'react';
import { ToolRouteStudy } from './ToolRouteStudy';
import { useTranslation } from '../i18n/TranslationProvider';

const BacktestLabWorkspace = lazy(() => import('./practiceV2/BacktestLabWorkspace'));

export interface BacktestLabProps {
  initialStrategySlug?: string;
  onNavigateUrl?: (url: string) => void;
}

export function BacktestLab({ initialStrategySlug }: BacktestLabProps) {
  const { locale } = useTranslation();
  const ur = locale === 'ur';
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="space-y-6">
      <ToolRouteStudy family="backtest" slug={initialStrategySlug} />
      <section id="practice-workspace" className="practice-workspace">
        {mounted ? (
          <Suspense
            fallback={
              <div className="pv2-loading">
                {ur ? 'NQ=F بیک ٹیسٹ لیب لوڈ ہو رہی ہے…' : 'Loading NQ=F Backtest Lab…'}
              </div>
            }
          >
            <BacktestLabWorkspace initialPresetSlug={initialStrategySlug} />
          </Suspense>
        ) : (
          <noscript>
            <div className="pv2-loading">
              {ur
                ? 'انٹرایکٹو NQ=F بیک ٹیسٹ لیب JavaScript کے ساتھ لوڈ ہوتی ہے۔'
                : 'Interactive NQ=F Backtest Lab & Visual Rule Builder activates when JavaScript runs.'}
            </div>
          </noscript>
        )}
      </section>
    </div>
  );
}
