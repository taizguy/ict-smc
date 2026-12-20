import React, { lazy, Suspense, useEffect, useState } from 'react';
import type { CompareLabEngine, ConceptComparison } from '../types';
import { useTranslation } from '../i18n/TranslationProvider';
import { resolveLabEngine } from './compare-labs/labPrimitives';

const GapThresholdLab = lazy(() => import('./compare-labs/GapThresholdLab'));
const PreconditionSwitchboardLab = lazy(() => import('./compare-labs/PreconditionSwitchboardLab'));
const TimingRaceLab = lazy(() => import('./compare-labs/TimingRaceLab'));
const SmtDualPaneLab = lazy(() => import('./compare-labs/SmtDualPaneLab'));
const SessionClockLab = lazy(() => import('./compare-labs/SessionClockLab'));
const MarketCycleLoopLab = lazy(() => import('./compare-labs/MarketCycleLoopLab'));
const SdRulerLab = lazy(() => import('./compare-labs/SdRulerLab'));
const RiskVenueSimLab = lazy(() => import('./compare-labs/RiskVenueSimLab'));

interface CompareMicrostructureLabProps {
  comparison: ConceptComparison;
}

function LabFallback({ title }: { title: string }) {
  const { t } = useTranslation();
  return (
    <div className="min-h-[340px] flex flex-col justify-between gap-4">
      <div className="space-y-1">
        <div className="text-[0.6875rem] uppercase tracking-[0.08em] font-medium" style={{ color: 'var(--cmp-ink-3)' }}>
          {t('Interactive Microstructure Lab')}
        </div>
        <div className="cmp-h2 text-lg sm:text-xl">{t(title)}</div>
      </div>
      <div
        className="cmp-inset min-h-[260px] flex items-center justify-center text-xs"
        style={{ color: 'var(--cmp-ink-3)' }}
      >
        {t('Loading interactive lab...')}
      </div>
    </div>
  );
}

function renderEngine(engine: CompareLabEngine, comparison: ConceptComparison) {
  switch (engine) {
    case 'switchboard':
      return <PreconditionSwitchboardLab comparison={comparison} />;
    case 'timing-race':
      return <TimingRaceLab comparison={comparison} />;
    case 'smt-dual':
      return <SmtDualPaneLab comparison={comparison} />;
    case 'session-clock':
      return <SessionClockLab comparison={comparison} />;
    case 'cycle-loop':
      return <MarketCycleLoopLab comparison={comparison} />;
    case 'sd-ruler':
      return <SdRulerLab comparison={comparison} />;
    case 'risk-venue':
      return <RiskVenueSimLab comparison={comparison} />;
    case 'gap-threshold':
    default:
      return <GapThresholdLab comparison={comparison} />;
  }
}

export const CompareMicrostructureLab: React.FC<CompareMicrostructureLabProps> = ({ comparison }) => {
  const { t } = useTranslation();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const engine = resolveLabEngine(comparison);

  return (
    <figure id="microstructure-lab" className="cmp-card p-5 sm:p-6 space-y-5">
      {mounted ? (
        <Suspense fallback={<LabFallback title={comparison.shortTitle || comparison.title} />}>
          {renderEngine(engine, comparison)}
        </Suspense>
      ) : (
        <LabFallback title={comparison.shortTitle || comparison.title} />
      )}
      <figcaption className="text-xs leading-relaxed pt-1" style={{ color: 'var(--cmp-ink-3)' }}>
        {t(
          'Synthetic 0px Sharp SVG schematic for educational structure study. Switch to Side-by-Side to inspect Concept A and Concept B plates simultaneously.',
        )}
      </figcaption>
    </figure>
  );
};
