export interface RemediationChapter {
  slug: string;
  title: string;
  path: string;
}

const PLAYBOOK_REMEDIATION: Record<string, RemediationChapter> = {
  'htf bias & daily dol': {
    slug: 'daily-bias',
    title: 'Daily Bias: Building a Directional Plan',
    path: '/learn/daily-bias/',
  },
  'opening range & judas': {
    slug: 'judas-swing',
    title: 'Judas Swing & Market Maker Models',
    path: '/learn/judas-swing/',
  },
  '2022 mentorship model': {
    slug: 'ict-charter-model-13-2022-youtube-model',
    title: 'ICT 2022 Model: Sweep, MSS & FVG',
    path: '/learn/ict-charter-model-13-2022-youtube-model/',
  },
  '2022 model': {
    slug: 'ict-charter-model-13-2022-youtube-model',
    title: 'ICT 2022 Model: Sweep, MSS & FVG',
    path: '/learn/ict-charter-model-13-2022-youtube-model/',
  },
  'ict 2022 model': {
    slug: 'ict-charter-model-13-2022-youtube-model',
    title: 'ICT 2022 Model: Sweep, MSS & FVG',
    path: '/learn/ict-charter-model-13-2022-youtube-model/',
  },
  'ict silver bullet': {
    slug: 'silver-bullet-model',
    title: 'ICT Silver Bullet Model',
    path: '/learn/silver-bullet-model/',
  },
  'silver bullet': {
    slug: 'silver-bullet-model',
    title: 'ICT Silver Bullet Model',
    path: '/learn/silver-bullet-model/',
  },
  'silver bullet short': {
    slug: 'silver-bullet-model',
    title: 'ICT Silver Bullet Model',
    path: '/learn/silver-bullet-model/',
  },
  'ote pullback continuation': {
    slug: 'ict-charter-models-8-and-9-precision-and-osok',
    title: 'Precision & OSOK Expansion',
    path: '/learn/ict-charter-models-8-and-9-precision-and-osok/',
  },
  'breaker & ifvg reversal': {
    slug: 'breaker-blocks-trading-failed-order-blocks',
    title: 'Breaker Blocks & Unicorn Model',
    path: '/learn/breaker-blocks-trading-failed-order-blocks/',
  },
  'breaker & unicorn': {
    slug: 'breaker-blocks-trading-failed-order-blocks',
    title: 'Breaker Blocks & Unicorn Model',
    path: '/learn/breaker-blocks-trading-failed-order-blocks/',
  },
  'smt & session sweep': {
    slug: 'smt-divergence',
    title: 'SMT Divergence & Session Sweeps',
    path: '/learn/smt-divergence/',
  },
  'trade management & partials': {
    slug: 'risk-management-basics',
    title: 'Risk Management Basics',
    path: '/learn/risk-management-basics/',
  },
  'failed order block & breaker': {
    slug: 'breaker-blocks-trading-failed-order-blocks',
    title: 'Breaker Blocks & Unicorn Model',
    path: '/learn/breaker-blocks-trading-failed-order-blocks/',
  },
  'judas & mmxm': {
    slug: 'judas-swing',
    title: 'Judas Swing & Market Maker Models',
    path: '/learn/judas-swing/',
  },
  'london judas swing': {
    slug: 'judas-swing',
    title: 'Judas Swing & Market Maker Models',
    path: '/learn/judas-swing/',
  },
  'osok & expansion': {
    slug: 'ict-charter-models-8-and-9-precision-and-osok',
    title: 'Precision & OSOK Expansion',
    path: '/learn/ict-charter-models-8-and-9-precision-and-osok/',
  },
  'optimal trade entry (ote)': {
    slug: 'ict-charter-models-8-and-9-precision-and-osok',
    title: 'Precision & OSOK Expansion',
    path: '/learn/ict-charter-models-8-and-9-precision-and-osok/',
  },
  'prop risk & log': {
    slug: 'risk-management-basics',
    title: 'Risk Management Basics',
    path: '/learn/risk-management-basics/',
  },
};

const DEFAULT_PLAYBOOK_REMEDIATION: RemediationChapter = {
  slug: 'risk-management-basics',
  title: 'Risk Management Basics',
  path: '/learn/risk-management-basics/',
};

const CHECKLIST_REMEDIATION: Record<string, RemediationChapter> = {
  'Higher timeframe thesis recorded': {
    slug: 'daily-bias',
    title: 'Daily Bias & HTF Narrative',
    path: '/learn/daily-bias/',
  },
  'Entry location described': {
    slug: 'dealing-range-marking',
    title: 'Dealing Range & Premium/Discount',
    path: '/learn/dealing-range-marking/',
  },
  'Liquidity observation recorded': {
    slug: 'liquidity-sweep-vs-stop-hunt',
    title: 'Liquidity Sweep vs. Stop Hunt',
    path: '/learn/liquidity-sweep-vs-stop-hunt/',
  },
  'Confirmation or absence recorded': {
    slug: 'market-structure-shift-mss-verified-directional-shift',
    title: 'Market Structure Shift (MSS)',
    path: '/learn/market-structure-shift-mss-verified-directional-shift/',
  },
  'Entry area defined': {
    slug: 'fair-value-gaps-fvg-and-consequent-encroachment',
    title: 'Fair Value Gaps (FVG) & CE',
    path: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/',
  },
  'Stop and risk defined': {
    slug: 'stop-placement-invalidation',
    title: 'Stop Placement & Invalidation',
    path: '/learn/stop-placement-invalidation/',
  },
  'Session and timezone recorded': {
    slug: 'kill-zones-explained',
    title: 'Kill Zones Explained',
    path: '/learn/kill-zones-explained/',
  },
};

const MISTAKE_REMEDIATION: Record<string, RemediationChapter> = {
  'Moved SL': {
    slug: 'stop-placement-invalidation',
    title: 'Stop Placement & Invalidation',
    path: '/learn/stop-placement-invalidation/',
  },
  'Early Entry': {
    slug: 'patience-discipline-rules',
    title: 'Patience & Discipline Rules',
    path: '/learn/patience-discipline-rules/',
  },
  Chased: {
    slug: 'patience-discipline-rules',
    title: 'Patience & Discipline Rules',
    path: '/learn/patience-discipline-rules/',
  },
};

const DEFAULT_MISTAKE_REMEDIATION: RemediationChapter = {
  slug: 'trading-psychology',
  title: 'Trading Psychology',
  path: '/learn/trading-psychology/',
};

export function getPlaybookRemediation(playbook: string): RemediationChapter {
  return PLAYBOOK_REMEDIATION[playbook.trim().toLowerCase()] ?? DEFAULT_PLAYBOOK_REMEDIATION;
}

export function getChecklistRemediation(criterion: string): RemediationChapter {
  return CHECKLIST_REMEDIATION[criterion] ?? DEFAULT_PLAYBOOK_REMEDIATION;
}

export function getMistakeRemediation(tag: string): RemediationChapter {
  return MISTAKE_REMEDIATION[tag] ?? DEFAULT_MISTAKE_REMEDIATION;
}
