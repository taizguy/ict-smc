import { chapterRoutes } from './routeCatalog.generated';
import { masterclassIndex as masterclassCollection } from './masterclassIndex.generated';
import type { WorkbenchToolId } from '../utils/workbenchToolRoutes';

/** Shared facts for the interactive directory and its prerendered reading HTML. */
export interface WorkbenchToolData {
  id: WorkbenchToolId;
  slug: string;
  url: string;
  name: string;
  category: 'execution' | 'reference' | 'performance';
  categoryLabel: string;
  badge: string;
  number: string;
  desc: string;
  features: string[];
  icon: 'Flame' | 'BarChart2' | 'PlayCircle' | 'Cpu' | 'BookMarked' | 'GitFork' | 'Layers' | 'GitCompare' | 'Award' | 'Compass';
  accentColor: string;
}

export const workbenchToolCatalog: WorkbenchToolData[] = [
  {
    id: 'chartlab',
    slug: 'chartlab',
    url: '/tools/chartlab/',
    name: 'Chart Lab',
    category: 'execution',
    categoryLabel: 'Chart Recognition',
    badge: 'Skill Gym',
    number: '01',
    desc: 'Spot & mark SMC/ICT structures on real Nasdaq-100 charts with instant diagnostic grading.',
    features: ['10 interactive SMC/ICT drills', 'X-Ray & Blind Mode practice', 'Live boundary grading & hints'],
    icon: 'BarChart2',
    accentColor: 'var(--wb-ink)'
  },
  {
    id: 'ict_suite',
    slug: 'delivery-suite',
    url: '/tools/delivery-suite/',
    name: 'ICT Delivery Suite',
    category: 'performance',
    categoryLabel: 'Session Planning',
    badge: '6-Module Desk',
    number: '02',
    desc: 'Interactive pre-session planning desk for Daily Bias, Killzones, Opening Range, OTE, and whole-contract sizing.',
    features: ['NY ET Killzone & Macro clock', 'Fee-aware OTE & NQ/MNQ sizer', '09:30 OR, Judas & SD projections'],
    icon: 'Compass',
    accentColor: 'var(--wb-ink)'
  },
  {
    id: 'backtest',
    slug: 'backtest',
    url: '/tools/backtest/',
    name: 'Backtest Lab',
    category: 'execution',
    categoryLabel: 'Replay & Execution',
    badge: 'Replay + Prop Sim',
    number: '03',
    desc: 'Bar-by-bar Nasdaq-100 replay, direct chart execution, and $50k prop-firm evaluation simulator.',
    features: ['Candle-by-candle replay & bar cut', 'Bracket execution & trailing MLL', 'Playbook guide & execution log'],
    icon: 'Cpu',
    accentColor: 'var(--wb-ink)'
  },
  {
    id: 'masterclass',
    slug: 'masterclass',
    url: '/tools/masterclass/',
    name: 'Masterclass Hub',
    category: 'reference',
    categoryLabel: 'Curriculum & Models',
    badge: `${masterclassCollection.length} Lessons`,
    number: '04',
    desc: 'Independent study lessons covering PD arrays, entry frameworks, opening ranges, invalidation and risk assumptions.',
    features: ['PD array study lessons', '5 opening range setups', 'Turtle soup & unicorn execution models'],
    icon: 'Flame',
    accentColor: 'var(--wb-ink)'
  },
  {
    id: 'journal',
    slug: 'journal',
    url: '/tools/journal/',
    name: 'Trading Journal',
    category: 'performance',
    categoryLabel: 'Auditing & Log',
    badge: "Trader's Audit",
    number: '05',
    desc: 'Institutional 7-point trade audit and rule validation logger. Keep track of setups, session timing, emotional adherence, and mistake patterns.',
    features: ['7-point execution audit', 'Local storage persistence', 'Editable execution notes'],
    icon: 'BookMarked',
    accentColor: 'var(--wb-ink)'
  },
  {
    id: 'graph',
    slug: 'knowledge-graph',
    url: '/tools/knowledge-graph/',
    name: 'Knowledge Graph',
    category: 'reference',
    categoryLabel: 'Concept Map',
    badge: '3D Concept Tree',
    number: '06',
    desc: 'Explore an interactive 3D tree of ICT and smart money concepts. Expand topic branches, find related concepts, and open their explanations.',
    features: ['Interactive 3D concept tree', 'Expand topic branches', 'Accessible text tree and concept links'],
    icon: 'GitFork',
    accentColor: 'var(--wb-ink)'
  },
  {
    id: 'concepts',
    slug: 'glossary',
    url: '/tools/glossary/',
    name: 'Glossary & Encyclopedia',
    category: 'reference',
    categoryLabel: 'Institutional Glossary',
    badge: '41 Concepts',
    number: '07',
    desc: 'Comprehensive multi-tier dictionary of Fair Value Gaps, Order Blocks, Liquidity Pools, Time Sessions, and Algorithmic Mechanics.',
    features: ['Multi-tier hierarchy with deep sub-concepts', 'Tripartite explanations & chart anatomy', 'Algorithmic invalidation rules'],
    icon: 'Layers',
    accentColor: 'var(--wb-ink)'
  },
  {
    id: 'compare',
    slug: 'compare',
    url: '/tools/compare/',
    name: 'Compare Matrix',
    category: 'reference',
    categoryLabel: 'Side-by-Side Analysis',
    badge: 'Distinction Rules',
    number: '08',
    desc: 'Rigorous side-by-side contrast of commonly confused concepts: Order Block vs Breaker Block, FVG vs IFVG, MSS vs BOS, and Liquidity Sweeps.',
    features: ['Direct criteria comparison table', 'The decisive separation rule', 'Common retail trap scenarios'],
    icon: 'GitCompare',
    accentColor: 'var(--wb-ink)'
  },
  {
    id: 'dashboard',
    slug: 'profile',
    url: '/tools/profile/',
    name: 'Mastery Profile',
    category: 'performance',
    categoryLabel: 'Diagnostics & Badges',
    badge: 'Practice',
    number: '09',
    desc: 'View your saved lesson completion and take fixed practice quizzes with explanations. No professional credentials are awarded.',
    features: [`${chapterRoutes.length}-lesson completion overview`, 'Knowledge quizzes & score diagnostics', 'Device-local practice results'],
    icon: 'Award',
    accentColor: 'var(--wb-ink)'
  },

];
