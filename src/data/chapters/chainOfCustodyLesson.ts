import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './chainOfCustodyDocument.json';

export interface ChainOfCustodyBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface ChainOfCustodySection {
  number: number;
  icon: string;
  title: string;
  blocks: ChainOfCustodyBlock[];
}

export const chainOfCustodyDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: ChainOfCustodySection[];
  faqs: { question: string; answer: string }[];
};

export const chainOfCustodyPath = '/learn/ict-chain-of-custody-of-price/';

export const chainOfCustodyDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-01', label: '1 December 2026' },
};

export const chainOfCustodySources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 55 Baseline — Chain of Custody of Price (Sections 66.1–66.7)',
    url: 'https://learnsmc.xyz/learn/ict-chain-of-custody-of-price/',
    scope:
      'Preserves all seven baseline sections covering dated Daily arrays, exact interval transfer, worked 112–120 wick CE close vs. fail cases, staged waypoints, and three-line study notes.',
  },
  {
    title: 'LearnSMC Suspension Blocks & Reaper FVG Studies',
    url: 'https://learnsmc.xyz/learn/reaper-ifvg-and-suspension-block-advancements/',
    scope:
      'Connects advanced Daily Suspension Block and Order Block boundaries into the Daily-to-intraday custody trail.',
  },
  {
    title: 'LearnSMC Fair Value Gaps (FVG) & Consequent Encroachment',
    url: 'https://learnsmc.xyz/learn/fair-value-gaps-fvg-and-consequent-encroachment/',
    scope:
      'Establishes the 50% Consequent Encroachment (CE) midpoint formula used to evaluate wick and gap reactions.',
  },
];

export const chainOfCustodyQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'In ICT Chain of Custody of Price, why do you transfer the exact upper, lower, and midpoint prices of a dated Daily array to the intraday chart BEFORE the move?',
    context: 'Prevent hindsight rectangle-shopping.',
    options: [
      'So intraday touches and closes are tested against a pre-selected Daily reference rather than sliding to a nearby local box that fits better afterward.',
      'Because 1-minute gaps retroactively create higher-timeframe context that was not visible earlier.',
      'To prove which specific institution placed resting limit orders above the wick.',
      'So you never have to check whether a candle closed past the midpoint.',
    ],
    correctIndex: 0,
    explanation:
      'Carrying exact pre-dated Daily coordinates down to 15m/5m/1m makes the sequence auditable and stops hindsight box shifting.',
  },
  {
    question: 'In the worked synthetic Daily upper wick (112–120, CE midpoint 116), which intraday 1-minute sequence qualifies under the bearish body-close rule?',
    context: 'Compare Sections 66.3 and 66.4.',
    options: [
      'Price reaches 118 inside the wick and completes a 1m close at 115 (below the 116 midpoint), followed by a 1m bearish FVG at 113–114.',
      'Price touches 116 and closes the 1m candle at 118.',
      'Price never enters 112–120, yet forms a random 1m FVG at 105.',
      'A 1m candle touches 116 and closes at 117.5 while you add three extra boxes afterward.',
    ],
    correctIndex: 0,
    explanation:
      'Closing at 115 completes a close below the 116 midpoint; touching 116 and closing at 118 lacks the required close below CE.',
  },
  {
    question: 'Why does Section 66.6 mark an intermediate reference at 112 when the wider bearish idea proposes 108?',
    context: 'Separate a destination from the route toward it.',
    options: [
      'To test the path one completed event at a time across intervening swings and arrays, rather than treating 108 as guaranteed.',
      'Because reaching 112 mathematically guarantees 108 must follow within ten minutes.',
      'Because a failed bounce at 112 proves the identity of who sold.',
      'To hide losing setups between 116 and 112.',
    ],
    correctIndex: 0,
    explanation:
      'Marking nearer waypoints makes the narrative testable step by step as price negotiates intervening PD arrays.',
  },
  {
    question: 'What are the three statements in a standard Three-Line Chain-of-Custody Note?',
    context: 'Review Section 66.7.',
    options: [
      '1) Pre-selected Daily reference & midpoint; 2) Observed intraday touch & close vs. midpoint; 3) Follow-on local FVG (or revised thesis if the close failed).',
      '1) Account balance; 2) Desired profit target; 3) Hindsight screenshot arrows.',
      '1) Daily bias guess; 2) Ten extra intraday boxes; 3) Guaranteed outcome.',
      '1) Broker spread; 2) Monthly close; 3) Unrecorded discretion.',
    ],
    correctIndex: 0,
    explanation:
      'The three-line format binds the pre-session Daily interval, the intraday confirmation close (or failure), and the next actionable observation.',
  },
  {
    question: 'What can Chain of Custody of Price NOT prove from candlestick data alone?',
    context: 'Keep evidence boundaries clear.',
    options: [
      'It cannot prove a hidden master algorithm, reveal trader identities, or measure the exact quantity of resting orders beyond a high.',
      'It cannot record the upper, lower, and 50% midpoint prices of a Daily wick.',
      'It cannot distinguish a candle close at 115 from a close at 118.',
      'It cannot organize pre-session chart observations sequentially.',
    ],
    correctIndex: 0,
    explanation:
      'Chain of Custody is a contextual chart framework for organizing price sequence—not a window into hidden order books or participant identities.',
  },
];
