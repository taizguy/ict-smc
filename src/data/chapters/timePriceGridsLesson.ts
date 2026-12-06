import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './timePriceGridsDocument.json';

export interface TimePriceGridsBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface TimePriceGridsSection {
  number: number;
  icon: string;
  title: string;
  blocks: TimePriceGridsBlock[];
}

export const timePriceGridsDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: TimePriceGridsSection[];
  faqs: { question: string; answer: string }[];
};

export const timePriceGridsPath = '/learn/ict-time-price-grids-quadrants-octants/';

export const timePriceGridsDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-06', label: '6 December 2026' },
};

export const timePriceGridsSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 48 — Time and Price: Quadrants and Octants (Sections 67.1–67.7)',
    url: 'https://learnsmc.xyz/learn/ict-time-price-grids-quadrants-octants/',
    scope:
      'Establishes L + f(H - L) arithmetic, anchor sensitivity between 100–140 and 100–180, separate body/wick/full-candle CE definitions, and pre-declared time-window pairing.',
  },
  {
    title: 'LearnSMC Dealing Ranges, Premium & Discount',
    url: 'https://learnsmc.xyz/learn/dealing-range-marking/',
    scope:
      'Defines dealing range swing boundaries and 50% equilibrium foundations prior to quarter and eighth subdivisions.',
  },
  {
    title: 'LearnSMC Fair Value Gaps & Consequent Encroachment',
    url: 'https://learnsmc.xyz/learn/fair-value-gaps-fvg-and-consequent-encroachment/',
    scope:
      'Covers 50% gap midpoint (CE) measurement and how FVG overlap with an octant line is treated as geometric overlap rather than automatic confirmation.',
  },
];

export const timePriceGridsQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'For a dealing range spanning Low 100 to High 140, what are the three quadrant levels (25%, 50%, 75%) and the step size of each octant?',
    context: 'Apply L + f(H − L) from Section 2.',
    options: [
      'Quadrants are 110, 120, and 130; each octant step is 5 (intermediate eighths at 105, 115, 125, 135).',
      'Quadrants are 108, 120, and 132; each octant step is 8.',
      'Quadrants are 115, 125, and 135; each octant step is 10.',
      'Quadrants only exist on weekly candles, not numeric ranges.',
    ],
    correctIndex: 0,
    explanation:
      'Range width is 40. One quarter is 10 (giving 110, 120, 130) and one eighth is 5 (adding 105, 115, 125, 135).',
  },
  {
    question: 'Why does price 132 sit in the upper quarter of 100–140 yet below equilibrium in 100–180?',
    context: 'Review anchor sensitivity in Section 3.',
    options: [
      'Because premium and discount depend strictly on the chosen range anchor (120 midpoint vs. 140 midpoint) even when price itself has not changed.',
      'Because 132 automatically triggers a buy algorithm at 140.',
      'Because octants reverse their order above 150.',
      'Because 100–180 uses body opens instead of range highs.',
    ],
    correctIndex: 0,
    explanation:
      'Changing H from 140 to 180 shifts the 50% midpoint from 120 to 140, moving 132 from 80% premium down to 40% discount without price moving.',
  },
  {
    question: 'For a candle with Open 112, Close 128, Low 100, and High 140, what is the Consequent Encroachment (50% midpoint) of the upper wick versus the lower wick?',
    context: 'Separate candle intervals cleanly (Section 4).',
    options: [
      'Upper wick (128–140) midpoint is 134; lower wick (100–112) midpoint is 106.',
      'Both wicks share a midpoint of 120.',
      'Upper wick midpoint is 128; lower wick midpoint is 112.',
      'Wicks do not have midpoints in ICT price grids.',
    ],
    correctIndex: 0,
    explanation:
      'Each interval has its own midpoint: (128+140)/2 = 134 for the upper wick and (100+112)/2 = 106 for the lower wick, whereas body and full range equal 120 here.',
  },
  {
    question: 'If an FVG spanning 124–126 overlaps the 125 (62.5%) octant of a 100–140 range, what does that alignment prove?',
    context: 'Avoid line-overcrowding and false confluence (Sections 2 & 7).',
    options: [
      'It is a geometric overlap to record alongside wider context—not independent confirmation that price must reverse there.',
      'It guarantees an institutional algorithm will reverse price at exactly 125.00.',
      'It eliminates the need to check session time windows or stop placement.',
      'It converts the 62.5% octant into an all-time high.',
    ],
    correctIndex: 0,
    explanation:
      'Geometric overlap between a gap and an octant must still be evaluated against wider structure and pre-declared time windows.',
  },
  {
    question: 'What creates hindsight bias when combining a price grid with an intraday time grid?',
    context: 'Review Section 6 on declaring anchors before replay.',
    options: [
      'Using the finished daily high and low to draw morning grid lines, or logging only the touch closest to a profitable turn.',
      'Writing down the exact range low, high, and America/New_York window before the session starts.',
      'Keeping every touch inside the declared window in the journal, including failures.',
      'Comparing a wick rejection against a candle-body close on identical anchors.',
    ],
    correctIndex: 0,
    explanation:
      'Final daily extremes do not exist during the morning session; anchors and windows must be pre-declared and every qualifying touch logged.',
  },
];
