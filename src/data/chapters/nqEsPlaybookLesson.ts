import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './nqEsPlaybookDocument.json';

export interface NqEsPlaybookBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface NqEsPlaybookSection {
  number: number;
  icon: string;
  title: string;
  blocks: NqEsPlaybookBlock[];
}

export const nqEsPlaybookDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: NqEsPlaybookSection[];
  faqs: { question: string; answer: string }[];
};

export const nqEsPlaybookPath = '/learn/nq-es-session-playbook/';

export const nqEsPlaybookDates = {
  published: { iso: '2026-12-09', label: '9 December 2026' },
  updated: { iso: '2026-12-09', label: '9 December 2026' },
};

export const nqEsPlaybookSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 94 — Index Futures: NQ and ES Session Playbook',
    url: 'https://learnsmc.xyz/learn/nq-es-session-playbook/',
    scope:
      'Covers CME NQ/MNQ/ES/MES contract specs, ETH vs RTH feeds, NY session timeline, NQ/ES SMT divergence, 09:30 opening range MSS/FVG pullbacks, and micro contract sizing.',
  },
  {
    title: 'LearnSMC Chapter 41 — ICT Opening Range: 9:30 to 10:00',
    url: 'https://learnsmc.xyz/learn/0930-am-opening-range-theory/',
    scope:
      'Details the 09:30–10:00 America/New_York opening range interval and midpoint framing.',
  },
  {
    title: 'LearnSMC Chapter 56 — SMT Divergence Mechanics',
    url: 'https://learnsmc.xyz/learn/smt-divergence-mechanics/',
    scope:
      'Explains cross-index divergence rules and invalidation when the lagging contract catches up.',
  },
];

export const nqEsPlaybookQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'What is the dollar risk on 2 MNQ contracts with a 25.00-point structural stop (before commissions)?',
    context: 'Review Section 2 and the contract sizing formula in Section 6.',
    options: [
      '$100.00 ($2.00 per point × 25 pts × 2 contracts).',
      '$1,000.00 ($20.00 per point × 25 pts × 2 contracts).',
      '$250.00 ($5.00 per point × 25 pts × 2 contracts).',
      '$50.00 total.',
    ],
    correctIndex: 0,
    explanation: 'MNQ is $2.00 per index point ($0.50 per 0.25 tick), so 25 points × $2 × 2 contracts = $100.00.',
  },
  {
    question: 'Why can an RTH-only NQ chart show a large visual gap at 09:30 NY when the ETH Globex chart does not?',
    context: 'Check Section 3 on ETH Globex vs. Regular Trading Hours.',
    options: [
      'RTH hides overnight Globex trading between 16:00 and 09:30 NY, turning overnight movement into a visual jump.',
      'CME cancels all overnight futures trades prior to 09:30 NY.',
      'NQ only trades from 09:30 to 16:00 NY.',
      'RTH charts double the tick size overnight.',
    ],
    correctIndex: 0,
    explanation: 'RTH charts plot only 09:30–16:00 NY cash hours while ETH Globex includes overnight electronic delivery.',
  },
  {
    question: 'What happens if ES and NQ show an SMT divergence at 09:36 NY, and by 09:44 NY the lagging index breaks the same high/low?',
    context: 'Review Section 4 on SMT divergence limits.',
    options: [
      'The temporary divergence disappears, showing why SMT requires a Market Structure Shift rather than blind fading.',
      'The divergence becomes permanently locked for the rest of the week.',
      'CME reverses the earlier prints.',
      'Stop-losses automatically move to break-even.',
    ],
    correctIndex: 0,
    explanation: 'SMT divergences can vanish on subsequent candles, so confirmation via MSS and structural invalidation is essential.',
  },
  {
    question: 'Which CME contract has a $12.50 tick value ($50.00 per point) and thicker average order-book depth?',
    context: 'Review the Section 2 CME Contract Specifications table.',
    options: [
      'ES (E-mini S&P 500).',
      'MNQ (Micro E-mini Nasdaq-100).',
      'MES (Micro E-mini S&P 500).',
      'NQ (E-mini Nasdaq-100).',
    ],
    correctIndex: 0,
    explanation: 'ES moves $12.50 per 0.25-point tick ($50.00 per full point) across the broader S&P 500 index.',
  },
  {
    question: 'Why do many session playbooks advise waiting 5 to 15 minutes after the 09:30 NY bell?',
    context: 'Check Section 5 on the 09:30 cash equity opening bell.',
    options: [
      'Initial cash auction imbalances and retail orders cause erratic wicks before clear displacement and structural invalidation form.',
      'CME prohibits limit orders before 09:45 NY.',
      'Every day is guaranteed to reverse at 09:45 NY.',
      'FVG gaps cannot print before 10:00 NY.',
    ],
    correctIndex: 0,
    explanation: 'Allowing the opening burst to sweep a reference high/low clarifies where genuine displacement and structural stops sit.',
  },
];
