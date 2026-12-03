import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './firstPresentedFvgDocument.json';

export interface FirstPresentedFvgBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface FirstPresentedFvgSection {
  number: number;
  omitNumber?: boolean;
  anchorId?: string;
  icon: string;
  title: string;
  blocks: FirstPresentedFvgBlock[];
}

export const firstPresentedFvgDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: FirstPresentedFvgSection[];
  faqs: { question: string; answer: string }[];
};

export const firstPresentedFvgPath = '/learn/the-1st-presented-fvg-the-0931-rule/';

export const firstPresentedFvgDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-03', label: '3 December 2026' },
};

export const firstPresentedFvgSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 42 — ICT First Presented FVG and First-Hour Range',
    url: 'https://learnsmc.xyz/learn/the-1st-presented-fvg-the-0931-rule/',
    scope:
      'Covers 09:31 FVG selection, departure from prior balance, Selection/Entry/Invalidation separation, and the 09:30–10:30 first-hour dealing range.',
  },
  {
    title: 'LearnSMC — Fair Value Gaps (FVG): Formation, CE and Examples',
    url: 'https://learnsmc.xyz/learn/fair-value-gaps-fvg-and-consequent-encroachment/',
    scope:
      'Establishes 3-candle Fair Value Gap geometry and 50% Consequent Encroachment midpoint rules.',
  },
  {
    title: 'LearnSMC — ICT Opening Range: 9:30 to 10:00',
    url: 'https://learnsmc.xyz/learn/0930-am-opening-range-theory/',
    scope:
      'Separates the 09:30–10:00 30-minute opening range from 09:31 FVG qualification and the 09:30–10:30 first-hour dealing range.',
  },
];

export const firstPresentedFvgQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'Why does a 1-minute First Presented FVG only confirm after the third candle closes (starting at 09:31 or later)?',
    context: 'Check Section 25.2 bar-close recognition discipline.',
    options: [
      'Because the 09:30 candle is still forming until 09:31, and a 3-candle FVG requires candle 3 to complete before gap boundaries exist.',
      'Because exchanges halt trading between 09:30 and 09:31.',
      'Because any gap at 09:30 automatically guarantees a winning setup.',
      'Because FVGs only require one candle.',
    ],
    correctIndex: 0,
    explanation:
      'Write both bar timestamp and recognition time so unfinished candles are never credited in replay.',
  },
  {
    question: 'In Section 25.3 (prior balance 99–104), why is Candidate A (101–102) rejected while Candidate B (104–106) qualifies?',
    context: 'Apply the contextual departure filter.',
    options: [
      'Candidate A sits entirely inside the 99–104 balanced area, whereas Candidate B departs upward out of that balance.',
      'Candidate A has a 50% CE midpoint while Candidate B has none.',
      'Candidate A cannot be a genuine 3-candle FVG.',
      'Candidate B occurred before 09:30.',
    ],
    correctIndex: 0,
    explanation:
      'Candidate A remains a genuine FVG geometrically, yet is filtered out because it failed to depart from the preceding balance.',
  },
  {
    question: 'What are the three separate decisions that must not be merged when trading a 104–106 FVG?',
    context: 'Review Section 25.5 precision.',
    options: [
      'Selection (104–106 interval), Entry (106 edge vs. 105 CE vs. deeper), and Invalidation (e.g., completed close below 104 or swing stop).',
      'Weekly open, monthly open, and yearly close.',
      'Only entry price without any stop or expiry.',
      'Guessing whether 105.5 counts as a 105 fill.',
    ],
    correctIndex: 0,
    explanation:
      'Edge, midpoint, and swing invalidation produce completely different fill rates and stop risk—keep them distinct.',
  },
  {
    question: 'If the 09:50 running range is 100–110 and a 10:20 high reaches 116, what is the frozen 10:30 first-hour range, midpoint, and +0.5D projection?',
    context: 'Verify Section 65.3 & 65.6 look-ahead discipline.',
    options: [
      'Frozen range 100–116, D = 16, midpoint = 108, +0.5D projection = 124 (available only after 10:30).',
      'Frozen range 100–110, midpoint = 105, projection = 124 available at 09:50.',
      'Frozen range 100–116 with +0.5D projection at 132.',
      'Frozen range 110–116 with midpoint 113.',
    ],
    correctIndex: 0,
    explanation:
      '124 depends on the 10:20 high (116) and cannot be credited to a 09:50 plan when the running range was 100–110.',
  },
  {
    question: 'When a frozen 100–116 first-hour range projects +0.5D = 124, how should price reaching 123.75 be logged?',
    context: 'Review Section 65.7 objective touch vs. pass logging.',
    options: [
      'As untouched (123.75 has not reached 124), avoiding rounded hindsight claims.',
      'Automatically as a filled 124 target.',
      'As a guaranteed reversal signal.',
      'By retroactively shrinking the range high to 115.75.',
    ],
    correctIndex: 0,
    explanation:
      'Always log levels objectively as untouched, touched, or passed without rounding near-misses into hits.',
  },
];
