import React, { useState, useEffect } from 'react';
import { Play, RotateCcw, Info, CheckCircle2 } from 'lucide-react';
import { DiagramType } from '../types';
import { MasterclassDiagrams, isMasterclassDiagram } from './MasterclassDiagrams';
import { GlossaryDiagram } from './GlossaryDiagram';
import { useTranslation } from '../i18n/TranslationProvider';

interface InteractiveDiagramProps {
  type?: DiagramType;
  diagramType?: DiagramType;
  title?: string;
  isInteractive?: boolean;
}

export const InteractiveDiagram: React.FC<InteractiveDiagramProps> = ({ type: rawType, diagramType, title, isInteractive = true }) => {
  const { t, message } = useTranslation();
  const type = rawType || diagramType || 'liquidity_sweep';
  const [step, setStep] = useState<number>(0);
  const [showExplanation, setShowExplanation] = useState<boolean>(true);

  const animated = !['top_down_matrix', 'session_timeline', 'nested_structure', 'org_octant_grid', 'five_opening_ranges', 'standard_deviations', 'three_day_rule'].includes(type);
  useEffect(() => setStep(0), [type]);

  if (!isMasterclassDiagram(type)) {
    return <GlossaryDiagram type={type} title={title} isInteractive={isInteractive} />;
  }

  const handleReset = () => setStep(0);
  const handleNext = () => setStep((prev) => (prev < 3 ? prev + 1 : 0));

  return (
    <div className="p-5 sm:p-6 my-4 rounded-2xl border border-ink/[0.08] bg-surface text-ink">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-ink/[0.07]">
        <div className="flex items-center gap-3">
          <span className="text-xs font-sans tabular-nums tracking-wider uppercase text-teal bg-teal/10 px-2.5 py-1 rounded border border-teal/20">
            {t('Schematic Diagram')}
          </span>
          {title && <span className="text-ink-secondary text-xs hidden sm:inline font-sans tabular-nums">| {title}</span>}
        </div>

        {isInteractive && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowExplanation(!showExplanation)}
              className="px-3 py-1.5 text-xs font-sans tabular-nums rounded-lg bg-ink/[0.03] hover:bg-ink/[0.08] border border-ink/[0.08] text-ink-secondary hover:text-ink flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Info className="w-3.5 h-3.5 text-brand" />
              {showExplanation ? t('Hide Notes') : t('Show Notes')}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="p-1.5 rounded-lg bg-ink/[0.03] hover:bg-ink/[0.08] border border-ink/[0.08] text-ink-secondary hover:text-ink transition-colors cursor-pointer"
              title={t('Reset animation')} aria-label={t('Reset animation')} disabled={!animated}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleNext} disabled={!animated}
              className="px-3.5 py-1.5 text-xs font-sans tabular-nums font-medium rounded-lg bg-brand hover:bg-brand-hover text-on-brand flex items-center gap-1.5 transition-[color,background-color,border-color,box-shadow,opacity,transform] cursor-pointer on-accent"
            >
              <Play className="w-3 h-3 fill-ink" />
              <span>{animated ? message('Step {n} / 4', { n: step + 1 }) : t('Static reference')}</span>
            </button>
          </div>
        )}
      </div>

      {/* SVG Canvas Stage */}
      <div className="relative w-full min-h-[300px] h-76 sm:h-84 bg-surface-muted border border-ink/[0.06] rounded-xl my-4 overflow-hidden flex items-center justify-center p-3 select-none">
        <MasterclassDiagrams type={type} step={step} />
      </div>

      {/* Explanation Footer Box */}
      {showExplanation && (
        <div className="bg-ink/[0.02] border border-ink/[0.07] rounded-xl p-4 text-xs text-ink-secondary font-sans tabular-nums space-y-1.5">
          <div className="flex items-center gap-2 text-ink uppercase">
            <CheckCircle2 className="w-4 h-4 text-teal" />
            <span className="font-medium">{t('Key Methodological Rule:')}</span>
          </div>
          <p className="leading-relaxed font-normal text-ink-secondary">
            {type === 'unicorn_model' && 'Unicorn Model: Breaker Block + overlapping Fair Value Gap. Requires a prior liquidity raid (Stop Hunt). Stop loss is placed above the Breaker & FVG high.'}
            {type === 'cisd_masterclass' && 'Change In State of Delivery (CISD): An Order Block is a Change in the State of Delivery. Validated when price body closes through the delivery candles into HTF level.'}
            {type === 'ifvg_inversion' && 'Inversion FVG (IFVG): A failed auction signature. When price decisively closes through an FVG with full body, it flips into opposing support or resistance.'}
            {type === 'org_octant_grid' && 'Opening Range Gap (ORG): 09:30 cash open versus selected prior-session reference close. Divided into Octant/Quadrant grid. The 50% midpoint is a reference, with no hit rate established here.'}
            {type === 'mmxm_stage2' && 'Stage-2 Re-accumulation / Re-distribution: The named framework of MMXM. The first leg from SMR must reach 50% of the distance to the target; Stage 2 accelerates violently.'}
            {type === 'five_opening_ranges' && 'The 5 Algorithmic Opening Ranges: Midnight (12:00 AM), London (1:30 AM), NY Killzone (7:00 AM), AM Session (9:30 AM - King), and PM Session (1:30 PM).'}
            {type === 'propulsion_block' && 'Propulsion Block: Retraces into a pre-existing Order Block, respects its 50% Mean Threshold, and violently propels price. An execution tool, not analysis tool.'}
            {type === 'implied_fvg' && 'Implied FVG: Forms when consecutive candles have overlapping long wicks without a traditional body void. Consequent encroachment of both wicks defines the implied gap.'}
            {type === 'rejection_block' && 'Rejection Block: Defined from the highest/lowest candle body close to the wick extreme. Acts as an algorithmic price delimiter and deferred entry zone.'}
            {type === 'mitigation_block' && 'Mitigation Block: A failed breaker that forms after a failure swing (no stop raid). Institutions use it to mitigate underwater positions at breakeven.'}
            {type === 'standard_deviations' && 'Standard Deviations (STDV): Anchor to the manipulation range (0.0 to -1.0). model-based extensions form at -1.5, -2.0 (PDL/PDH target), -2.5, and -4.0 (macro terminus).'}
            {type === 'ny_continuation_reversal' && 'New York Framework: Did London tap a HTF PD Array? If NO -> NY Continuation (retrace to London OB at 8:30/9:30). If YES -> NY Reversal with Judas sweep.'}
            {type === 'first_presentation_fvg' && '1st Presented FVG: Only forms after 9:31 AM and after a stop raid. Must break away from balance with real displacement. framework-selected execution anchor.'}
            {type === 'ote_model' && 'Optimal Trade Entry (OTE): 62% to 79% Fibonacci retracement with 70.5% sweet spot. Must align with displacement, SIBI/BISI rebalance, and time of day.'}
            {type === 'three_day_rule' && '3-Day Rule: "Your entire universe of liquidity and inefficiencies can be summed up in the last 3 days." Cluster previous daily range octants with wick grades.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default InteractiveDiagram;
