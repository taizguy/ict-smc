import type { Pair } from '../data/bilingual';

export interface OhlcBar {
  /** Unix timestamp in seconds (UTCTimestamp compatible) */
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export type DrawTool = 'point' | 'box' | 'ray';

export type ToolMode = 'pan' | DrawTool;

export type UserMark =
  | {
      id: string;
      tool: 'point';
      time: number;
      price: number;
    }
  | {
      id: string;
      tool: 'box';
      startTime: number;
      endTime: number;
      topPrice: number;
      bottomPrice: number;
    }
  | {
      id: string;
      tool: 'ray';
      startTime: number;
      price: number;
    };

export type ContextOverlay =
  | {
      kind: 'session';
      label: Pair;
      startTime: number;
      endTime: number;
      tone?: 'asia' | 'london' | 'ny';
    }
  | {
      kind: 'level';
      label: Pair;
      price: number;
      startTime?: number;
      endTime?: number;
      style?: 'dashed' | 'solid';
    };

export interface SpotlightRange {
  startBar: number;
  endBar: number;
}

export interface DrillTarget {
  id: string;
  tool: DrawTool;
  label: Pair;
  time?: number;
  startTime?: number;
  endTime?: number;
  barTolerance?: number;
  price?: number;
  topPrice?: number;
  bottomPrice?: number;
  priceTolerance?: number;
}

export interface NearMissRule {
  id: string;
  match: {
    tool?: DrawTool;
    timeRange?: readonly [number, number];
    startTimeRange?: readonly [number, number];
    endTimeRange?: readonly [number, number];
    priceRange?: readonly [number, number];
    topPriceRange?: readonly [number, number];
    bottomPriceRange?: readonly [number, number];
  };
  feedback: Pair;
}

export interface DrillBoard {
  id: string;
  kind: 'clean' | 'nuance' | 'trap' | 'selection' | 'historical';
  dataSource?: 'synthetic' | 'historical-nq';
  title: Pair;
  prompt: Pair;
  instrument: string;
  timeframe: string;
  tickSize: number;
  priceDecimals: number;
  allowedTools: readonly DrawTool[];
  allowNoSetup: boolean;
  bars: readonly OhlcBar[];
  contextOverlays?: readonly ContextOverlay[];
  targets: readonly DrillTarget[];
  nearMissRules?: readonly NearMissRule[];
  hint1: Pair;
  hint2: Pair;
  spotlightRange?: SpotlightRange;
  passFeedback: Pair;
  wrongFeedback: Pair;
  solutionSummary: Pair;
}

export interface ChartDrillPack {
  slug: string;
  title: Pair;
  subtitle: Pair;
  chapterSlug: string;
  chapterTitle: Pair;
  estimatedMinutes: number;
  boards: readonly DrillBoard[];
}

export type GradeTier = 'pass' | 'near_miss' | 'wrong';

export interface TargetMatchResult {
  targetId: string;
  markId?: string;
  status: 'matched' | 'near_miss' | 'missing';
  deltaTicks?: number;
  message?: Pair;
}

export interface GradeResult {
  tier: GradeTier;
  matchedCount: number;
  requiredCount: number;
  headline: Pair;
  detail: Pair;
  targetResults: TargetMatchResult[];
  matchedMarkIds: string[];
  nearMissMarkIds: string[];
  wrongMarkIds: string[];
  isNoSetupCorrect?: boolean;
}
