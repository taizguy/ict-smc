import React from 'react';
import type { CompareLabEngine, ConceptComparison } from '../../types';
import { useTranslation } from '../../i18n/TranslationProvider';

export type LabViewMode = 'interactive' | 'side-by-side';
export type BiasContext = 'bullish' | 'bearish';

export const SVG_FONT_MONO = 'var(--font-mono)';

const ENGINE_BY_ID: Record<string, CompareLabEngine> = {
  // 1. gap-threshold (9 pairings)
  fvg_vs_ifvg: 'gap-threshold',
  vi_vs_fvg_vs_void: 'gap-threshold',
  ndog_vs_fvg: 'gap-threshold',
  ndog_vs_nwog_vs_rth_gap: 'gap-threshold',
  bpr_vs_rdrb: 'gap-threshold',
  standard_ifvg_vs_reaper_ifvg: 'gap-threshold',
  enigma_vs_reaper_vs_reflection_fvg: 'gap-threshold',
  fpfvg_vs_regular_fvg: 'gap-threshold',
  ote_vs_fvg: 'gap-threshold',

  // 2. switchboard (6 pairings)
  ob_vs_breaker: 'switchboard',
  ob_vs_mitigation: 'switchboard',
  breaker_vs_mitigation_vs_rejection: 'switchboard',
  suspension_vs_propulsion_vs_ob: 'switchboard',
  unicorn_vs_2022_model: 'switchboard',
  obsidian_vs_bread_and_butter: 'switchboard',

  // 3. timing-race (8 pairings)
  bos_vs_mss_vs_choch: 'timing-race',
  cisd_vs_mss: 'timing-race',
  csod_vs_mss: 'timing-race',
  sweep_vs_breakout: 'timing-race',
  sweep_vs_liquidity_run: 'timing-race',
  idm_vs_turtle_soup: 'timing-race',
  judas_swing_vs_turtle_soup: 'timing-race',
  venom_vs_silver_bullet: 'timing-race',

  // 4. smt-dual (1 pairing)
  smt_vs_regular_divergence: 'smt-dual',

  // 5. session-clock (6 pairings)
  asia_vs_london_vs_ny_am: 'session-clock',
  crt_vs_amd: 'session-clock',
  quarterly_theory_vs_po3: 'session-clock',
  intraday_macros_vs_killzones: 'session-clock',
  silver_bullet_vs_3am_london: 'session-clock',
  model_13_2022_vs_silver_bullet: 'session-clock',

  // 6. cycle-loop (6 pairings)
  mmbm_vs_mmsm: 'cycle-loop',
  internal_vs_external_liquidity: 'cycle-loop',
  bsl_vs_ssl: 'cycle-loop',
  internal_vs_external_structure: 'cycle-loop',
  model_1_scalp_vs_model_9_osok: 'cycle-loop',
  scalping_vs_swing_position: 'cycle-loop',

  // 7. sd-ruler (1 pairing)
  std_dev_vs_dol: 'sd-ruler',

  // 8. risk-venue (3 pairings)
  partials_vs_breakeven_vs_trailing: 'risk-venue',
  forex_vs_futures_vs_cfds: 'risk-venue',
  gold_vs_nq_es_vs_eurusd: 'risk-venue',
};

export function resolveLabEngine(c: ConceptComparison): CompareLabEngine {
  return c.labEngine || ENGINE_BY_ID[c.id] || 'gap-threshold';
}

export interface CandleProps {
  x: number;
  w: number;
  o: number;
  h: number;
  l: number;
  c: number;
  bull: boolean;
  accentRed?: boolean;
  label?: string;
  highlightStroke?: string;
  labelColor?: string;
  labelY?: number;
}

export function SharpCandle({
  x,
  w,
  o,
  h,
  l,
  c,
  bull,
  accentRed,
  label,
  highlightStroke,
  labelColor,
  labelY = 205,
}: CandleProps) {
  const top = Math.min(o, c);
  const height = Math.max(4, Math.abs(c - o));
  const fill = bull ? 'var(--cmp-bull)' : accentRed ? 'var(--cmp-red)' : 'var(--cmp-bear)';
  const cx = x + w / 2;
  return (
    <g>
      <line x1={cx} y1={h} x2={cx} y2={l} stroke={fill} strokeWidth={1.75} />
      <rect
        x={x}
        y={top}
        width={w}
        height={height}
        rx={0}
        fill={fill}
        stroke={highlightStroke || 'none'}
        strokeWidth={highlightStroke ? 1.5 : 0}
      />
      {label && (
        <text
          x={cx}
          y={labelY}
          textAnchor="middle"
          fill={labelColor || 'var(--cmp-ink-3)'}
          fontSize={9}
          fontFamily={SVG_FONT_MONO}
        >
          {label}
        </text>
      )}
    </g>
  );
}

export interface ReadoutItem {
  label: string;
  value: string;
  tone?: 'bull' | 'orange' | 'red' | 'neutral';
}

export function StateReadoutColumn({
  badge,
  badgeClass,
  verdictTitle,
  detail,
  rows,
  invalidationRule,
}: {
  badge: string;
  badgeClass: string;
  verdictTitle: string;
  detail: string;
  rows: ReadoutItem[];
  invalidationRule: string;
}) {
  const { t } = useTranslation();
  const toneColor = (tone?: ReadoutItem['tone']) => {
    if (tone === 'bull') return 'var(--cmp-bull-ink)';
    if (tone === 'orange') return 'var(--cmp-orange-ink)';
    if (tone === 'red') return 'var(--cmp-red-ink)';
    return 'var(--cmp-ink)';
  };
  return (
    <div className="lg:col-span-4 flex flex-col gap-4">
      <div className="cmp-inset p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[0.6875rem] uppercase tracking-[0.06em] font-medium" style={{ color: 'var(--cmp-ink-3)' }}>
              {t('Live Structural State')}
            </span>
            <span className={`inline-flex items-center whitespace-nowrap shrink-0 px-2.5 py-0.5 rounded-full text-[0.6875rem] font-semibold cmp-tabular ${badgeClass}`}>
              {t(badge)}
            </span>
          </div>
          <h4 className="text-base font-semibold leading-snug" style={{ color: 'var(--cmp-ink)' }}>
            {t(verdictTitle)}
          </h4>
          <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--cmp-ink-2)' }}>
            {t(detail)}
          </p>
        </div>

        <div className="pt-3 border-t cmp-divider space-y-2 text-xs">
          {rows.map((r) => (
            <div key={r.label} className="flex items-center justify-between gap-2">
              <span style={{ color: 'var(--cmp-ink-3)' }}>{t(r.label)}</span>
              <span className="font-semibold cmp-tabular text-end" style={{ color: toneColor(r.tone) }}>
                {t(r.value)}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="cmp-inset p-4 sm:p-5 space-y-1.5">
        <div className="text-[0.6875rem] uppercase tracking-[0.06em] font-medium" style={{ color: 'var(--cmp-ink-3)' }}>
          {t('Key Invalidation Rule')}
        </div>
        <p className="text-xs leading-relaxed" style={{ color: 'var(--cmp-ink-2)' }}>
          {t(invalidationRule)}
        </p>
      </div>
    </div>
  );
}

export function SideBySideFrame({
  animKey,
  comparison,
  badgeA = 'A',
  badgeB = 'B',
  leftVisual,
  rightVisual,
  captionA,
  captionB,
}: {
  animKey: string;
  comparison: ConceptComparison;
  badgeA?: string;
  badgeB?: string;
  leftVisual: React.ReactNode;
  rightVisual: React.ReactNode;
  captionA?: string;
  captionB?: string;
}) {
  const { t } = useTranslation();
  const plates = [
    {
      side: 'A' as const,
      name: comparison.conceptA.name,
      badge: badgeA,
      visual: leftVisual,
      caption: captionA || comparison.conceptA.summary,
      soft: 'var(--cmp-bull-soft)',
      ink: 'var(--cmp-bull-ink)',
    },
    {
      side: 'B' as const,
      name: comparison.conceptB.name,
      badge: badgeB,
      visual: rightVisual,
      caption: captionB || comparison.conceptB.summary,
      soft: 'var(--cmp-red-soft)',
      ink: 'var(--cmp-red-ink)',
    },
  ];

  return (
    <div key={animKey} className="cmp-tab-panel grid grid-cols-1 md:grid-cols-2 gap-4">
      {plates.map((p) => (
        <div key={p.side} className="cmp-chart-well p-3.5 space-y-2.5 flex flex-col justify-between">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 px-1">
              <span className="text-xs font-semibold" style={{ color: 'var(--cmp-ink)' }}>
                {t(p.name)}
              </span>
              <span
                className="text-[0.6875rem] px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 cmp-tabular"
                style={{ backgroundColor: p.soft, color: p.ink, fontFamily: SVG_FONT_MONO }}
              >
                {t(p.badge)}
              </span>
            </div>
            {p.visual}
          </div>
          <p className="text-xs leading-relaxed px-1" style={{ color: 'var(--cmp-ink-2)' }}>
            {t(p.caption)}
          </p>
        </div>
      ))}
    </div>
  );
}

export function SbsSvg({
  label,
  w = 320,
  h = 164,
  children,
}: {
  label: string;
  w?: number;
  h?: number;
  children: React.ReactNode;
}) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto block" role="img" aria-label={label}>
      <rect x={0} y={0} width={w} height={h} fill="var(--cmp-chart-bg)" />
      {children}
    </svg>
  );
}

export function SbsText({
  x = 24,
  y = 20,
  anchor,
  fill = 'var(--cmp-ink)',
  size = 9,
  children,
}: {
  x?: number;
  y?: number;
  anchor?: 'start' | 'middle' | 'end';
  fill?: string;
  size?: number;
  children: React.ReactNode;
}) {
  return (
    <text x={x} y={y} textAnchor={anchor} fill={fill} fontSize={size} fontFamily={SVG_FONT_MONO}>
      {children}
    </text>
  );
}

export function SbsCandles({
  items,
  my,
  mc,
  w = 18,
}: {
  items: Array<[number, number, number, number, number, boolean, boolean?]>;
  my: (y: number) => number;
  mc: (b: boolean) => boolean;
  w?: number;
}) {
  return (
    <>
      {items.map(([x, o, h, l, c, bull, red], i) => (
        <SharpCandle key={i} x={x} w={w} o={my(o)} h={my(h)} l={my(l)} c={my(c)} bull={mc(bull)} accentRed={red} />
      ))}
    </>
  );
}

export function LabHeader({
  eyebrow = 'Interactive Microstructure Lab',
  title,
  mode,
  setMode,
  extraControls,
}: {
  eyebrow?: string;
  title: string;
  mode: LabViewMode;
  setMode: (m: LabViewMode) => void;
  extraControls?: React.ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="space-y-1">
        <div className="text-[0.6875rem] uppercase tracking-[0.08em] font-medium" style={{ color: 'var(--cmp-ink-3)' }}>
          {t(eyebrow)}
        </div>
        <h3 className="cmp-h2 text-lg sm:text-xl">{t(title)}</h3>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div
          className="cmp-seg-track"
          data-index={mode === 'interactive' ? '0' : '1'}
          role="group"
          aria-label={t('Lab view mode')}
        >
          <span className="cmp-seg-thumb" aria-hidden="true" />
          <button type="button" className="cmp-seg-btn" aria-pressed={mode === 'interactive'} onClick={() => setMode('interactive')}>
            {t('Interactive Lab')}
          </button>
          <button type="button" className="cmp-seg-btn" aria-pressed={mode === 'side-by-side'} onClick={() => setMode('side-by-side')}>
            {t('Side-by-Side')}
          </button>
        </div>
        {extraControls}
      </div>
    </div>
  );
}
