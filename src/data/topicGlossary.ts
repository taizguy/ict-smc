import type { ICTConcept } from '../types';
import { topicJourneys, topicReferenceCopy } from './topicJourneys';

/** Concise references share the reviewed lesson conventions, not performance claims. */
function reference(chapterId: number, id: string, name: string, category: ICTConcept['category'], diagramType: ICTConcept['diagramType']): ICTConcept {
  const journey = topicJourneys.find(item=>item.chapterId===chapterId)!;
  const copy = chapterId===13 ? topicReferenceCopy.fvg : topicReferenceCopy.ob;
  return {
    id, name, category, diagramType,
    shortDefinition: copy.definition.en,
    whyItExists: journey.purpose.en,
    problemItSolves: journey.cases[0].takeaway.en,
    howItForms: journey.method.en,
    chartAnatomy: journey.example.en,
    identificationRules: journey.cases.map(item=>item.options[item.answer].explanation.en),
    validCharacteristics: [journey.cases[0].options[journey.cases[0].answer].explanation.en],
    invalidCharacteristics: [journey.cases[1].options[1-journey.cases[1].answer].explanation.en],
    howICTUsesIt: journey.method.en,
    commonMistakes: journey.cases.map(item=>item.options[1-item.answer].explanation.en),
    advancedNuances: journey.limitation.en,
    prerequisites: ['Candlestick Anatomy', 'Market Structure'],
    relatedConcepts: chapterId===13 ? ['Order Block (OB)', 'Inverse Fair Value Gap'] : ['Fair Value Gap (FVG)', 'Mitigation'],
    bullishScenario: journey.example.en,
    bearishScenario: copy.bearish.en,
    counterexample: journey.cases[1].takeaway.en,
    invalidationCriteria: copy.invalidation.en,
    simplifiedExplanation: journey.purpose.en,
    tripartiteView: {
      ictTeaching: journey.method.en,
      observableMarketBehavior: journey.example.en,
      derivedInterpretation: journey.limitation.en,
    },
    explanationLadder: {
      level1Child: journey.purpose.en,
      level2Beginner: copy.definition.en,
      level3Trader: journey.example.en,
      level4Advanced: copy.invalidation.en,
      level5ICTFramework: journey.limitation.en,
      whenItMatters: journey.method.en,
      whenToIgnore: journey.limitation.en,
    },
    counterexamples: journey.cases.map(item=>({
      title:item.question.en,
      trapDescription:item.options[1-item.answer].label.en,
      whyItFails:item.options[1-item.answer].explanation.en,
      ruleOfThumb:item.takeaway.en,
    })),
  };
}
export const fvgReference = reference(13,'fair_value_gap','Fair Value Gap (FVG)','imbalances','fvg_formation');
const obBase = reference(15,'order_block','Order Block (OB)','order_blocks','order_block');
export const orderBlockReference: ICTConcept = {
  ...obBase,
  shortDefinition: 'The last opposing candle or consecutive candle run before a structural Break of Structure with displacement, anchored by its Opening Price, Full Wick Range, Body boundaries, and 50% Mean Threshold within CISD order-flow transitions.',
  howItForms: 'An opposing down-close candle run (bullish OB) or up-close run (bearish OB) completes just before a Change in State of Delivery (CISD) and displacement leg breaks a prior swing. Record the Opening Price, Body boundaries, Full Wick Range, and 50% Mean Threshold consistently.',
  chartAnatomy: 'Marked across the last opposing candle run preceding displacement, displaying the Opening Price, Body range, Full Wick Range, and dashed 50% Mean Threshold line alongside the invalidation extreme.',
  identificationRules: [
    'Wait for displacement to break a prior structural swing and confirm a Change in State of Delivery (CISD) before marking the Order Block.',
    'Mark the Opening Price, Body boundaries, and Full Wick Range of the opposing candle run alongside its exact 50% Mean Threshold.',
    'Keep one consistent measurement rule; a 50% Mean Threshold is a structural reference level, not guaranteed support or resistance.',
  ],
  validCharacteristics: [
    'Precedes genuine displacement that breaks a real swing high or low.',
    'Candle bodies respect the 50% Mean Threshold and Opening Price on mitigation retests without closing beyond the block extreme.',
  ],
  invalidCharacteristics: [
    'Marking an arbitrary candle run with no subsequent displacement or swing break.',
    'Ignoring a decisive candle body close beyond the block extreme (or 50% Mean Threshold failure under strict rules).',
  ],
  advancedNuances: 'When an Order Block aligns with an overlapping FVG and CISD after a liquidity sweep, price reactions often respect the Opening Price or 50% Mean Threshold before continuing; a close beyond the far OB boundary invalidates it and can invert it into a Breaker or Mitigation context.',
  explanationLadder: {
    ...obBase.explanationLadder,
    level2Beginner: 'An Order Block is the last opposing candle or run right before a sharp directional move breaks a swing point, marked with its Opening Price, Body/Wick range, and 50% Mean Threshold.',
    level3Trader: 'Wait for CISD and a displacement Break of Structure first, then choose a consistent boundary rule (Body or Full Wick Range) and mark the 50% Mean Threshold and far invalidation extreme.',
    level4Advanced: 'Bodies closing past the 50% Mean Threshold weaken the OB defense, while a full candle close beyond the far boundary invalidates the block cleanly.',
  },
  invalidationCriteria: 'A decisive candle body close beyond the far boundary of the Order Block (and, under strict body rules, sustained acceptance past its 50% Mean Threshold) invalidates the zone.',
};
