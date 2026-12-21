import React from 'react';
import type { GlyphKind } from '../../data/knowledgeGraphData';

interface MicroCandleGlyphProps {
  kind: GlyphKind;
  size?: 'card' | 'preview';
  className?: string;
}

// [x, openY, closeY, highY, lowY, bull(1|0)]
type CandleSpec = [number, number, number, number, number, 0 | 1];
// [x, y, w, h, colorVar, opacity]
type RectSpec = [number, number, number, number, string, number];
// [x1, y1, x2, y2, colorVar, dash?]
type LineSpec = [number, number, number, number, string, string?];

interface GlyphSpec {
  rects?: RectSpec[];
  lines?: LineSpec[];
  candles?: CandleSpec[];
  polys?: Array<[string, string, string?]>;
  dots?: Array<[number, number, string]>;
}

const B = 'var(--kg-bull)', R = 'var(--kg-red)', L = 'var(--kg-link)', O = 'var(--kg-orange)', I = 'var(--kg-ink)', I2 = 'var(--kg-ink-2)', I3 = 'var(--kg-ink-3)', D = 'var(--kg-divider)';

const SPECS: Record<GlyphKind, GlyphSpec> = {
  orderbook: {
    rects: [[8, 7, 22, 4, R, 0.85], [8, 13, 34, 4, R, 0.55], [8, 27, 38, 4, B, 0.6], [8, 33, 26, 4, B, 0.9]],
    lines: [[6, 22, 70, 22, I3, '2 2']],
  },
  liquidity: {
    lines: [[6, 10, 70, 10, O, '2 2'], [6, 35, 70, 35, L, '2 2']],
    candles: [[10, 28, 14, 10, 31, 1], [22, 15, 25, 13, 28, 0], [34, 24, 13, 10, 26, 1], [46, 14, 23, 12, 27, 0]],
  },
  sweep: {
    lines: [[6, 13, 68, 13, O, '2.5 2']],
    candles: [[10, 26, 16, 13, 29, 1], [21, 17, 25, 15, 28, 0], [33, 24, 18, 6, 26, 0], [45, 18, 34, 17, 37, 0], [57, 33, 39, 31, 41, 0]],
  },
  bos_mss: {
    lines: [[18, 18, 68, 18, B, '2 2']],
    candles: [[8, 32, 20, 18, 35, 1], [19, 20, 28, 19, 30, 0], [31, 27, 12, 9, 29, 1], [43, 12, 17, 10, 20, 0], [55, 16, 7, 5, 18, 1]],
  },
  cisd: {
    lines: [[8, 14, 68, 14, L, '2 2']],
    candles: [[10, 14, 24, 12, 26, 0], [20, 24, 34, 22, 36, 0], [33, 33, 19, 17, 35, 1], [44, 19, 9, 7, 21, 1]],
  },
  dealing_range: {
    rects: [[10, 7, 56, 15, R, 0.14], [10, 22, 56, 15, B, 0.14]],
    lines: [[8, 22, 68, 22, I2, '2.5 2']],
    candles: [[16, 34, 11, 8, 36, 1], [32, 12, 29, 10, 31, 0], [48, 28, 14, 12, 30, 1]],
  },
  fvg: {
    rects: [[10, 16, 56, 11, B, 0.2]],
    lines: [[10, 21.5, 66, 21.5, B, '2 2']],
    candles: [[12, 38, 29, 27, 40, 1], [26, 29, 13, 11, 31, 1], [40, 13, 7, 5, 16, 1], [54, 9, 20, 8, 22, 0]],
  },
  ifvg: {
    rects: [[10, 16, 56, 10, O, 0.22]],
    candles: [[12, 36, 28, 26, 38, 1], [23, 28, 12, 10, 30, 1], [34, 13, 32, 11, 34, 0], [46, 31, 25, 23, 33, 1], [57, 25, 38, 24, 40, 0]],
  },
  order_block: {
    rects: [[12, 24, 52, 12, L, 0.18]],
    candles: [[14, 25, 35, 23, 37, 0], [26, 34, 14, 12, 35, 1], [38, 14, 9, 7, 16, 1], [50, 10, 27, 9, 29, 0], [60, 26, 13, 11, 28, 1]],
  },
  breaker: {
    rects: [[12, 17, 52, 9, R, 0.2]],
    candles: [[14, 25, 18, 15, 27, 1], [25, 18, 11, 7, 20, 1], [36, 12, 33, 10, 36, 0], [48, 32, 22, 20, 34, 1], [59, 23, 38, 21, 40, 0]],
  },
  ote: {
    rects: [[12, 24, 52, 10, B, 0.2]],
    lines: [[12, 29, 64, 29, B, '2 2']],
    polys: [['12,38 30,8 48,29 64,6', I]],
    dots: [[48, 29, B]],
  },
  po3: {
    rects: [[8, 18, 18, 10, I3, 0.2]],
    polys: [['10,23 24,23 36,36 56,9 68,14', I]],
    dots: [[36, 36, R], [56, 9, B]],
  },
  killzone: {
    rects: [[14, 6, 16, 32, L, 0.16], [42, 6, 20, 32, B, 0.16]],
    lines: [[6, 22, 70, 22, D]],
    candles: [[19, 28, 14, 11, 30, 1], [49, 15, 31, 12, 34, 0]],
  },
  smt: {
    polys: [['10,30 28,12 42,22 58,8 68,16', I], ['10,36 28,18 42,27 58,21 68,31', O, '3 2']],
  },
  sd_proj: {
    lines: [[10, 34, 66, 34, I3], [10, 21, 66, 21, O, '2 2'], [10, 9, 66, 9, B, '2 2']],
    polys: [['14,34 26,24 38,32 58,9', I]],
  },
  model_2022: {
    lines: [[8, 12, 68, 12, O, '2 2']],
    rects: [[34, 18, 32, 7, B, 0.22]],
    polys: [['10,28 24,8 38,30 50,21 66,38', I]],
    dots: [[24, 8, O], [50, 21, B]],
  },
  silver_bullet: {
    rects: [[16, 6, 20, 32, L, 0.14], [34, 18, 32, 7, B, 0.22]],
    polys: [['10,28 24,8 38,30 50,21 66,38', I]],
    dots: [[50, 21, B]],
  },
  judas: {
    lines: [[8, 22, 68, 22, I3, '2 2']],
    polys: [['10,22 24,35 42,16 64,7', I]],
    dots: [[24, 35, R], [64, 7, B]],
  },
  unicorn: {
    rects: [[14, 16, 48, 10, R, 0.16], [28, 18, 36, 7, B, 0.22]],
    polys: [['10,28 22,10 36,30 48,20 66,38', I]],
    dots: [[48, 20, B]],
  },
  venom: {
    rects: [[10, 14, 24, 14, I3, 0.15], [38, 18, 26, 7, B, 0.22]],
    polys: [['12,24 26,9 40,28 50,20 66,36', I]],
    dots: [[26, 9, O], [50, 20, B]],
  },
  mmxm: {
    rects: [[8, 10, 18, 9, I3, 0.18]],
    polys: [['12,15 26,28 38,37 52,24 66,12', I]],
    dots: [[38, 37, B]],
  },
  risk_rr: {
    rects: [[14, 8, 48, 20, B, 0.2], [14, 28, 48, 9, R, 0.2]],
    lines: [[14, 28, 62, 28, I]],
  },
  journal: {
    lines: [[16, 14, 58, 14, I], [16, 22, 50, 22, I2], [16, 30, 40, 30, B]],
  },
  playbook: {
    lines: [[16, 14, 58, 14, I], [16, 22, 50, 22, L], [16, 30, 44, 30, O]],
  },
};

export const MicroCandleGlyph: React.FC<MicroCandleGlyphProps> = ({ kind, size = 'card', className }) => {
  const isPreview = size === 'preview';
  const spec = SPECS[kind] || SPECS.fvg;
  return (
    <svg className={className} viewBox="0 0 76 44" width={isPreview ? 280 : 38} height={isPreview ? 116 : 22} aria-hidden="true" fill="none">
      {spec.rects?.map(([x, y, w, h, fill, opacity], i) => (
        <rect key={`r${i}`} x={x} y={y} width={w} height={h} rx="1.5" fill={fill} opacity={opacity} />
      ))}
      {spec.lines?.map(([x1, y1, x2, y2, stroke, dash], i) => (
        <line key={`l${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth="1.2" strokeDasharray={dash} />
      ))}
      {spec.candles?.map(([x, o, c, hi, lo, bull], i) => {
        const col = bull ? B : R;
        return (
          <g key={`c${i}`}>
            <line x1={x + 2.5} y1={hi} x2={x + 2.5} y2={lo} stroke={col} strokeWidth="1.2" strokeLinecap="round" />
            <rect x={x} y={Math.min(o, c)} width="5" height={Math.max(2.5, Math.abs(c - o))} rx="1" fill={col} />
          </g>
        );
      })}
      {spec.polys?.map(([pts, stroke, dash], i) => (
        <polyline key={`p${i}`} points={pts} stroke={stroke} strokeWidth="1.7" strokeDasharray={dash} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {spec.dots?.map(([cx, cy, fill], i) => (
        <circle key={`d${i}`} cx={cx} cy={cy} r="2.4" fill={fill} />
      ))}
    </svg>
  );
};
