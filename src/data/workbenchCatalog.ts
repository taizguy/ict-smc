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
    id: 'journal',
    slug: 'journal',
    url: '/tools/journal/',
    name: 'Trading Journal',
    category: 'performance',
    categoryLabel: 'Auditing & Log',
    badge: "Trader's Audit",
    number: '04',
    desc: 'Institutional 7-point trade audit and rule validation logger. Keep track of setups, session timing, emotional adherence, and mistake patterns.',
    features: ['7-point execution audit', 'Local storage persistence', 'Editable execution notes'],
    icon: 'BookMarked',
    accentColor: 'var(--wb-ink)'
  },

];
