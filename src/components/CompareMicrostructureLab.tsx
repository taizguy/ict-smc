import React, { useRef, useState } from 'react';
import type { ConceptComparison, CompareSchematicType } from '../types';
import { useTranslation } from '../i18n/TranslationProvider';

interface CompareMicrostructureLabProps {
  comparison: ConceptComparison;
}

type LabViewMode = 'interactive' | 'side-by-side';
type BiasContext = 'bullish' | 'bearish';

const SVG_FONT_SANS = 'var(--font-sans)';
const SVG_FONT_MONO = 'var(--font-mono)';

interface CandleSpec {
  x: number;
  o: number;
  h: number;
  l: number;
  c: number;
  bull: boolean;
}

function AlltraCandle({
  x,
  w,
  o,
  h,
  l,
  c,
  bull,
  highlightStroke,
}: CandleSpec & { w: number; highlightStroke?: string }) {
  const top = Math.min(o, c);
  const height = Math.max(4, Math.abs(c - o));
  const fill = bull ? 'var(--cmp-bull)' : 'var(--cmp-red)';
  const cx = x + w / 2;
  return (
    <g shapeRendering="crispEdges">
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
    </g>
  );
}

function StaticSchematicPlate({
  type,
  side,
  label,
  t,
}: {
  type: CompareSchematicType;
  side: 'A' | 'B';
  label: string;
  t: (s: string) => string;
}) {
  const isA = side === 'A';
  const accent = isA ? 'var(--cmp-bull)' : 'var(--cmp-red)';
  const soft = isA ? 'var(--cmp-bull-soft)' : 'var(--cmp-red-soft)';

  const renderScene = () => {
    if (type === 'imbalance_inversion' || type === 'bpr_vs_rdrb') {
      if (isA) {
        return (
          <>
            <rect x={24} y={64} width={272} height={36} fill="var(--cmp-bull-soft)" shapeRendering="crispEdges" />
            <line x1={24} y1={82} x2={296} y2={82} stroke="var(--cmp-yellow)" strokeWidth={1.25} strokeDasharray="4 4" />
            <AlltraCandle x={42} w={18} o={128} h={98} l={134} c={100} bull />
            <AlltraCandle x={80} w={18} o={102} h={40} l={108} c={44} bull />
            <AlltraCandle x={118} w={18} o={48} h={32} l={64} c={38} bull />
            <AlltraCandle x={162} w={18} o={44} h={42} l={80} c={72} bull={false} />
            <AlltraCandle x={202} w={18} o={72} h={24} l={78} c={28} bull />
            <text x={24} y={24} fill="var(--cmp-ink)" fontSize={11} fontFamily={SVG_FONT_MONO}>
              {t('RESPECT · ORIGINAL ROLE')}
            </text>
            <text x={236} y={78} fill="var(--cmp-bull-ink)" fontSize={10} fontFamily={SVG_FONT_MONO}>
              {t('50% CE')}
            </text>
          </>
        );
      }
      return (
        <>
          <rect x={24} y={64} width={272} height={36} fill="var(--cmp-red-soft)" shapeRendering="crispEdges" />
          <line x1={24} y1={100} x2={296} y2={100} stroke="var(--cmp-red)" strokeWidth={1.25} strokeDasharray="3 3" />
          <AlltraCandle x={42} w={18} o={110} h={64} l={116} c={68} bull />
          <AlltraCandle x={82} w={18} o={68} h={58} l={128} c={122} bull={false} />
          <AlltraCandle x={128} w={18} o={120} h={84} l={126} c={98} bull />
          <AlltraCandle x={168} w={18} o={98} h={94} l={142} c={138} bull={false} />
          <text x={24} y={24} fill="var(--cmp-ink)" fontSize={11} fontFamily={SVG_FONT_MONO}>
            {t('INVERTED · ROLE FLIPPED')}
          </text>
          <text x={212} y={78} fill="var(--cmp-red-ink)" fontSize={10} fontFamily={SVG_FONT_MONO}>
            {t('IFVG ZONE')}
          </text>
        </>
      );
    }

    if (type === 'ob_vs_breaker' || type === 'ob_vs_mitigation') {
      if (isA) {
        return (
          <>
            <rect x={36} y={88} width={240} height={28} fill="var(--cmp-bull-soft)" shapeRendering="crispEdges" />
            <AlltraCandle x={44} w={18} o={90} h={84} l={120} c={116} bull={false} />
            <AlltraCandle x={82} w={18} o={114} h={42} l={118} c={48} bull />
            <AlltraCandle x={124} w={18} o={52} h={48} l={96} c={90} bull={false} />
            <AlltraCandle x={166} w={18} o={92} h={28} l={96} c={34} bull />
            <text x={24} y={24} fill="var(--cmp-ink)" fontSize={11} fontFamily={SVG_FONT_MONO}>
              {t('ORIGIN LAUNCHPAD')}
            </text>
            <text x={210} y={106} fill="var(--cmp-bull-ink)" fontSize={10} fontFamily={SVG_FONT_MONO}>
              {t('OB HOLD')}
            </text>
          </>
        );
      }
      const isMitigation = type === 'ob_vs_mitigation';
      return (
        <>
          <line x1={24} y1={52} x2={296} y2={52} stroke="var(--cmp-orange)" strokeWidth={1.25} strokeDasharray="4 4" />
          <rect x={36} y={76} width={240} height={26} fill="var(--cmp-red-soft)" shapeRendering="crispEdges" />
          <AlltraCandle x={42} w={18} o={102} h={74} l={106} c={78} bull />
          <AlltraCandle x={80} w={18} o={78} h={isMitigation ? 60 : 34} l={84} c={isMitigation ? 66 : 44} bull />
          <AlltraCandle x={120} w={18} o={66} h={60} l={130} c={124} bull={false} />
          <AlltraCandle x={164} w={18} o={122} h={82} l={128} c={92} bull />
          <AlltraCandle x={204} w={18} o={92} h={88} l={142} c={138} bull={false} />
          <text x={24} y={24} fill="var(--cmp-ink)" fontSize={11} fontFamily={SVG_FONT_MONO}>
            {t(isMitigation ? 'FAILURE SWING · NO SWEEP' : 'SWEEP THEN VIOLATION')}
          </text>
          <text x={210} y={46} fill="var(--cmp-orange-ink)" fontSize={10} fontFamily={SVG_FONT_MONO}>
            {t(isMitigation ? 'LOWER HIGH' : 'BSL SWEPT')}
          </text>
        </>
      );
    }

    if (type === 'bos_vs_mss' || type === 'cisd_vs_mss') {
      if (isA) {
        return (
          <>
            <line x1={24} y1={66} x2={296} y2={66} stroke="var(--cmp-bull)" strokeWidth={1.25} strokeDasharray="4 4" />
            <AlltraCandle x={42} w={18} o={126} h={84} l={132} c={88} bull />
            <AlltraCandle x={82} w={18} o={88} h={68} l={96} c={72} bull />
            <AlltraCandle x={124} w={18} o={74} h={70} l={104} c={98} bull={false} />
            <AlltraCandle x={166} w={18} o={98} h={34} l={102} c={40} bull />
            <text x={24} y={24} fill="var(--cmp-ink)" fontSize={11} fontFamily={SVG_FONT_MONO}>
              {t(type === 'cisd_vs_mss' ? 'CANDLE OPEN FLIP' : 'TREND CONTINUATION')}
            </text>
            <text x={220} y={60} fill="var(--cmp-bull-ink)" fontSize={10} fontFamily={SVG_FONT_MONO}>
              {t(type === 'cisd_vs_mss' ? 'CISD CLOSE' : 'BOS CLOSE')}
            </text>
          </>
        );
      }
      return (
        <>
          <line x1={24} y1={96} x2={296} y2={96} stroke="var(--cmp-red)" strokeWidth={1.25} strokeDasharray="4 4" />
          <AlltraCandle x={42} w={18} o={118} h={70} l={122} c={76} bull />
          <AlltraCandle x={82} w={18} o={76} h={36} l={82} c={44} bull />
          <AlltraCandle x={124} w={18} o={46} h={42} l={134} c={128} bull={false} />
          <AlltraCandle x={166} w={18} o={126} h={90} l={132} c={104} bull />
          <AlltraCandle x={208} w={18} o={104} h={100} l={144} c={138} bull={false} />
          <text x={24} y={24} fill="var(--cmp-ink)" fontSize={11} fontFamily={SVG_FONT_MONO}>
            {t('PROTECTED SWING SHIFT')}
          </text>
          <text x={218} y={90} fill="var(--cmp-red-ink)" fontSize={10} fontFamily={SVG_FONT_MONO}>
            {t('MSS BREAK')}
          </text>
        </>
      );
    }

    if (type === 'sweep_vs_breakout' || type === 'bsl_vs_ssl' || type === 'irl_vs_erl') {
      if (isA) {
        return (
          <>
            <line x1={24} y1={62} x2={296} y2={62} stroke="var(--cmp-orange)" strokeWidth={1.25} strokeDasharray="4 4" />
            <AlltraCandle x={50} w={18} o={118} h={74} l={122} c={78} bull />
            <AlltraCandle x={96} w={18} o={78} h={34} l={92} c={76} bull={false} />
            <AlltraCandle x={144} w={18} o={76} h={72} l={136} c={128} bull={false} />
            <text x={24} y={24} fill="var(--cmp-ink)" fontSize={11} fontFamily={SVG_FONT_MONO}>
              {t('WICK RAID · REJECT')}
            </text>
            <text x={212} y={56} fill="var(--cmp-orange-ink)" fontSize={10} fontFamily={SVG_FONT_MONO}>
              {t('LIQUIDITY LEVEL')}
            </text>
          </>
        );
      }
      return (
        <>
          <line x1={24} y1={84} x2={296} y2={84} stroke="var(--cmp-bull)" strokeWidth={1.25} strokeDasharray="4 4" />
          <AlltraCandle x={50} w={18} o={128} h={88} l={132} c={92} bull />
          <AlltraCandle x={96} w={18} o={92} h={48} l={96} c={52} bull />
          <AlltraCandle x={144} w={18} o={54} h={50} l={86} c={80} bull={false} />
          <AlltraCandle x={192} w={18} o={80} h={30} l={84} c={36} bull />
          <text x={24} y={24} fill="var(--cmp-ink)" fontSize={11} fontFamily={SVG_FONT_MONO}>
            {t('BODY ACCEPTANCE')}
          </text>
          <text x={212} y={78} fill="var(--cmp-bull-ink)" fontSize={10} fontFamily={SVG_FONT_MONO}>
            {t('EXPANSION')}
          </text>
        </>
      );
    }

    // Universal structural schematic for sessions, entry models, markets, and trade management
    return (
      <>
        <rect x={24} y={54} width={272} height={74} fill={soft} shapeRendering="crispEdges" />
        <line x1={24} y1={91} x2={296} y2={91} stroke={accent} strokeWidth={1.25} strokeDasharray="4 4" />
        <AlltraCandle x={48} w={16} o={isA ? 116 : 68} h={isA ? 76 : 58} l={isA ? 124 : 114} c={isA ? 82 : 108} bull={isA} />
        <AlltraCandle x={96} w={16} o={isA ? 82 : 108} h={isA ? 62 : 70} l={isA ? 98 : 126} c={isA ? 68 : 120} bull={isA} />
        <AlltraCandle x={144} w={16} o={isA ? 68 : 120} h={isA ? 40 : 88} l={isA ? 74 : 138} c={isA ? 46 : 132} bull={isA} />
        <AlltraCandle x={192} w={16} o={isA ? 46 : 132} h={isA ? 32 : 96} l={isA ? 60 : 144} c={isA ? 36 : 140} bull={isA} />
        <text x={24} y={24} fill="var(--cmp-ink)" fontSize={11} fontFamily={SVG_FONT_MONO}>
          {t(isA ? 'CONCEPT A PROFILE' : 'CONCEPT B PROFILE')}
        </text>
        <text x={228} y={86} fill="var(--cmp-ink-2)" fontSize={10} fontFamily={SVG_FONT_MONO}>
          {t('50% MID')}
        </text>
      </>
    );
  };

  return (
    <div className="cmp-chart-well p-3 space-y-2">
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-xs font-semibold" style={{ color: 'var(--cmp-ink)' }}>
          {label}
        </span>
        <span
          className="text-[0.6875rem] px-2 py-0.5 rounded-full cmp-tabular"
          style={{
            backgroundColor: soft,
            color: isA ? 'var(--cmp-bull-ink)' : 'var(--cmp-red-ink)',
            fontFamily: SVG_FONT_MONO,
          }}
        >
          {side}
        </span>
      </div>
      <svg
        viewBox="0 0 320 156"
        className="w-full h-auto block"
        role="img"
        aria-label={label}
      >
        <rect x={0} y={0} width={320} height={156} fill="var(--cmp-chart-bg)" />
        {renderScene()}
      </svg>
    </div>
  );
}

export const CompareMicrostructureLab: React.FC<CompareMicrostructureLabProps> = ({ comparison }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<LabViewMode>('interactive');
  const [bias, setBias] = useState<BiasContext>('bullish');
  const [showCE, setShowCE] = useState<boolean>(true);
  // Test candle close position in 0..100 (0 = deep respect, 50 = CE 50%, 66 = wick breach, 88 = body close flip)
  const [probeLevel, setProbeLevel] = useState<number>(28);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef(false);

  const isBull = bias === 'bullish';
  // Zone coordinates in SVG (viewBox 0 0 560 220)
  // Bullish FVG zone: y=86..126 (top=86, CE=106, bottom=126)
  // Bearish FVG zone: y=86..126 (bottom=126, CE=106, top=86)
  const zoneTop = 86;
  const zoneBottom = 126;
  const zoneCE = 106;

  // Map probeLevel (0..100) to test candle close Y
  // 0..100: 0 = safe side, 100 = full violation beyond opposite boundary
  const testCloseY = isBull
    ? 68 + (probeLevel / 100) * 96 // 68 (above zone) -> 164 (below zone bottom 126)
    : 144 - (probeLevel / 100) * 96; // 144 (below zone) -> 48 (above zone top 86)

  const testOpenY = isBull ? 76 : 136;
  const wickReach = probeLevel >= 58 && probeLevel < 75;

  // Determine 3 Apple HIG structural states
  const stateKey: 'active' | 'wick' | 'flip' =
    probeLevel < 58 ? 'active' : probeLevel < 75 ? 'wick' : 'flip';

  const statusMeta = {
    active: {
      badge: t('ACTIVE FVG'),
      cls: 'cmp-status-bull',
      detail: t('Price respects the imbalance inside the 50% CE boundary. Original directional thesis holds.'),
      rule: t('Enter or hold in the direction of the displacement leg; invalidation is a full candle body close beyond the opposite boundary.'),
    },
    wick: {
      badge: t('WICK BREACH · STILL FVG'),
      cls: 'cmp-status-orange',
      detail: t('A wick pierces past the far edge, but candle bodies fail to close beyond it. Do NOT call this an IFVG yet.'),
      rule: t('Wait for the candle to close. A wick sweep without body acceptance often acts as a stop-run inside the same FVG.'),
    },
    flip: {
      badge: t('IFVG FLIP'),
      cls: 'cmp-status-red',
      detail: t('Candle body closes decisively beyond the opposite boundary. The FVG has failed and inverted into an IFVG.'),
      rule: t('Discard the original bias; watch the first retest of the inverted zone from the opposite side.'),
    },
  }[stateKey];

  const updateFromPointer = (clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const relY = ((clientY - rect.top) / rect.height) * 220;
    const pct = isBull
      ? ((relY - 68) / 96) * 100
      : ((144 - relY) / 96) * 100;
    setProbeLevel(Math.max(0, Math.min(100, Math.round(pct))));
  };

  const presets = [
    { label: t('Respect (FVG)'), value: 24 },
    { label: t('CE 50% Touch'), value: 42 },
    { label: t('Wick Breach Only'), value: 66 },
    { label: t('Body Close Flip (IFVG)'), value: 88 },
  ];

  // Test candle wick extremes
  const testWickLow = isBull
    ? Math.max(testCloseY, wickReach ? 136 : testCloseY + 8)
    : Math.max(testOpenY, testCloseY) + 8;
  const testWickHigh = isBull
    ? Math.min(testOpenY, testCloseY) - 8
    : Math.min(testCloseY, wickReach ? 74 : testCloseY - 8);
  const effectiveBodyCloseY = wickReach ? (isBull ? 114 : 98) : testCloseY;

  return (
    <figure id="microstructure-lab" className="cmp-card p-5 sm:p-6 space-y-5">
      {/* Lab Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="cmp-seg" role="group" aria-label={t('Lab view mode')}>
          <button
            type="button"
            className="cmp-seg-btn"
            aria-pressed={mode === 'interactive'}
            onClick={() => setMode('interactive')}
          >
            {t('Interactive Lab')}
          </button>
          <button
            type="button"
            className="cmp-seg-btn"
            aria-pressed={mode === 'side-by-side'}
            onClick={() => setMode('side-by-side')}
          >
            {t('Side-by-Side')}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="cmp-pill"
            aria-pressed={bias === 'bullish'}
            onClick={() => setBias(b => (b === 'bullish' ? 'bearish' : 'bullish'))}
          >
            {isBull ? t('Bullish Context') : t('Bearish Context')}
          </button>
          <button
            type="button"
            className="cmp-pill"
            aria-pressed={showCE}
            onClick={() => setShowCE(v => !v)}
          >
            {t('50% CE Line')}
          </button>
        </div>
      </div>

      {mode === 'interactive' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Chart Canvas */}
          <div className="lg:col-span-8 cmp-chart-well p-3 sm:p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs" style={{ color: 'var(--cmp-ink-2)' }}>
              <span className="font-medium">{t('Drag the test candle vertically or use the presets')}</span>
              <span className="cmp-tabular" style={{ fontFamily: SVG_FONT_MONO }}>
                {t('Depth')}: {probeLevel}%
              </span>
            </div>

            <svg
              ref={svgRef}
              viewBox="0 0 560 220"
              className="w-full h-auto block touch-none select-none cursor-ns-resize"
              role="img"
              aria-label={t('Interactive microstructure candle validation chart')}
              onPointerDown={(e) => {
                draggingRef.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                updateFromPointer(e.clientY);
              }}
              onPointerMove={(e) => {
                if (draggingRef.current) updateFromPointer(e.clientY);
              }}
              onPointerUp={(e) => {
                draggingRef.current = false;
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
              }}
            >
              <rect x={0} y={0} width={560} height={220} fill="var(--cmp-chart-bg)" />

              {/* Imbalance / Zone Band */}
              <rect
                x={36}
                y={zoneTop}
                width={488}
                height={zoneBottom - zoneTop}
                fill={stateKey === 'flip' ? 'var(--cmp-red-soft)' : stateKey === 'wick' ? 'var(--cmp-orange-soft)' : 'var(--cmp-bull-soft)'}
                shapeRendering="crispEdges"
              />
              <line x1={36} y1={zoneTop} x2={524} y2={zoneTop} stroke="var(--cmp-divider)" strokeWidth={1} />
              <line x1={36} y1={zoneBottom} x2={524} y2={zoneBottom} stroke="var(--cmp-divider)" strokeWidth={1} />

              {showCE && (
                <>
                  <line
                    x1={36}
                    y1={zoneCE}
                    x2={524}
                    y2={zoneCE}
                    stroke="var(--cmp-yellow)"
                    strokeWidth={1.25}
                    strokeDasharray="5 4"
                  />
                  <text x={452} y={zoneCE - 5} fill="var(--cmp-ink-2)" fontSize={10} fontFamily={SVG_FONT_MONO}>
                    {t('50% CE')}
                  </text>
                </>
              )}

              {/* 3-candle formation */}
              {isBull ? (
                <>
                  <AlltraCandle x={68} w={26} o={168} h={124} l={176} c={128} bull />
                  <AlltraCandle x={132} w={26} o={128} h={52} l={134} c={56} bull />
                  <AlltraCandle x={196} w={26} o={60} h={42} l={86} c={48} bull />
                </>
              ) : (
                <>
                  <AlltraCandle x={68} w={26} o={46} h={40} l={88} c={84} bull={false} />
                  <AlltraCandle x={132} w={26} o={84} h={78} l={164} c={158} bull={false} />
                  <AlltraCandle x={196} w={26} o={154} h={126} l={172} c={166} bull={false} />
                </>
              )}

              {/* Retrace Candle */}
              <AlltraCandle
                x={276}
                w={26}
                o={isBull ? 56 : 158}
                h={isBull ? 50 : 122}
                l={isBull ? 96 : 164}
                c={isBull ? 90 : 128}
                bull={!isBull}
              />

              {/* Interactive Test Candle */}
              <AlltraCandle
                x={364}
                w={30}
                o={testOpenY}
                h={testWickHigh}
                l={testWickLow}
                c={effectiveBodyCloseY}
                bull={effectiveBodyCloseY < testOpenY}
                highlightStroke="var(--cmp-ink)"
              />

              <text x={352} y={24} fill="var(--cmp-ink)" fontSize={11} fontFamily={SVG_FONT_SANS}>
                {t('TEST CANDLE')}
              </text>
              <text x={36} y={24} fill="var(--cmp-ink-2)" fontSize={11} fontFamily={SVG_FONT_MONO}>
                {isBull ? t('BULLISH IMBALANCE') : t('BEARISH IMBALANCE')}
              </text>
            </svg>

            {/* Range Slider & 4 Presets */}
            <div className="space-y-3 pt-1">
              <label className="sr-only" htmlFor="cmp-lab-slider">
                {t('Adjust test candle close depth')}
              </label>
              <input
                id="cmp-lab-slider"
                type="range"
                min={0}
                max={100}
                value={probeLevel}
                onChange={(e) => setProbeLevel(Number(e.target.value))}
                className="cmp-slider"
              />
              <div className="flex flex-wrap gap-2">
                {presets.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    className="cmp-pill"
                    aria-pressed={Math.abs(probeLevel - p.value) <= 4}
                    onClick={() => setProbeLevel(p.value)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Structural State Panel */}
          <div className="lg:col-span-4 cmp-inset p-4 sm:p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="text-xs uppercase tracking-wider font-semibold" style={{ color: 'var(--cmp-ink-3)' }}>
                {t('Live Structural State')}
              </div>
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold cmp-tabular ${statusMeta.cls}`}>
                <span>{statusMeta.badge}</span>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--cmp-ink)' }}>
                {statusMeta.detail}
              </p>
            </div>

            <div className="pt-3 border-t cmp-divider space-y-1.5">
              <div className="text-xs uppercase tracking-wider font-semibold" style={{ color: 'var(--cmp-ink-3)' }}>
                {t('Key Invalidation Rule')}
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--cmp-ink-2)' }}>
                {statusMeta.rule}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <StaticSchematicPlate
            type={comparison.schematicType || 'imbalance_inversion'}
            side="A"
            label={comparison.conceptA.name}
            t={t}
          />
          <StaticSchematicPlate
            type={comparison.schematicType || 'imbalance_inversion'}
            side="B"
            label={comparison.conceptB.name}
            t={t}
          />
        </div>
      )}

      <figcaption className="text-xs leading-relaxed pt-1" style={{ color: 'var(--cmp-ink-3)' }}>
        {t('Synthetic 0px Alltra-style schematic for educational structure study. Switch to Side-by-Side to inspect Concept A and Concept B plates simultaneously.')}
      </figcaption>
    </figure>
  );
};
