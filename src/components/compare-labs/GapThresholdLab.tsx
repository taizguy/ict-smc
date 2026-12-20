import React, { useRef, useState } from 'react';
import type { ConceptComparison } from '../../types';
import { useTranslation } from '../../i18n/TranslationProvider';
import {
  type BiasContext,
  type LabViewMode,
  LabHeader,
  SharpCandle,
  StateReadoutColumn,
  SbsCandles,
  SbsSvg,
  SbsText,
  SideBySideFrame,
  SVG_FONT_MONO,
} from './labPrimitives';

interface GapConfig {
  labTitle: string;
  chartTag: string;
  zoneLabel: string;
  midToggleLabel: string;
  midLabel: string;
  sliderLabel: string;
  presets: { label: string; value: number }[];
  activeBadge: string;
  activeTitle: string;
  activeDetail: string;
  activeBias: string;
  wickBadge: string;
  wickTitle: string;
  wickDetail: string;
  flipBadge: string;
  flipTitle: string;
  flipDetail: string;
  flipBias: string;
}

const mkGap = (
  labTitle: string,
  chartTag: string,
  zoneLabel: string,
  midToggleLabel: string,
  midLabel: string,
  sliderLabel: string,
  p: [string, string, string, string],
  activeBadge: string,
  activeTitle: string,
  activeDetail: string,
  activeBias: string,
  wickBadge: string,
  wickTitle: string,
  wickDetail: string,
  flipBadge: string,
  flipTitle: string,
  flipDetail: string,
  flipBias: string,
): GapConfig => ({
  labTitle,
  chartTag,
  zoneLabel,
  midToggleLabel,
  midLabel,
  sliderLabel,
  presets: [
    { label: p[0], value: 24 },
    { label: p[1], value: 44 },
    { label: p[2], value: 66 },
    { label: p[3], value: 88 },
  ],
  activeBadge,
  activeTitle,
  activeDetail,
  activeBias,
  wickBadge,
  wickTitle,
  wickDetail,
  flipBadge,
  flipTitle,
  flipDetail,
  flipBias,
});

function getGapConfig(c: ConceptComparison, isBull: boolean): GapConfig {
  if (c.id === 'ndog_vs_fvg' || c.id === 'ndog_vs_nwog_vs_rth_gap') {
    return mkGap('Test Settlement Gap Equilibrium vs. Reprice', 'NQ=F · 0PX SHARP SVG', c.id === 'ndog_vs_nwog_vs_rth_gap' ? 'NDOG / NWOG GAP' : '17:00-18:00 NDOG', '50% CE Midpoint', '50% CE', 'Opening Retest Depth', ['Gap Edge Hold', '50% CE Magnet', 'Overnight Wick', 'Full Gap Acceptance'], 'GAP SUPPORT ACTIVE', 'Settlement Gap Anchors Price', 'Price tagged the settlement gap boundary and held the opening template cleanly.', isBull ? 'Bullish Expansion' : 'Bearish Expansion', 'WICK PROBE · VALID GAP', 'Wick Probed Past Gap — Anchored', 'Overnight or open wicks probed through, but the 50% CE midpoint remains a live magnet.', 'GAP TRAVERSED', 'Full Body Acceptance Beyond Gap', 'Bodies accepted beyond the settlement gap; treat the gap as an opposing reference on retest.', 'Wait for Next Pivot');
  }
  if (c.id === 'ote_vs_fvg') {
    return mkGap('Test OTE 70.5% Fib Zone vs. FVG Confluence', 'OTE 62%-79% · 0PX SHARP SVG', 'OTE 62% - 79% BAND', '70.5% Sweet Spot', '70.5% OTE', 'Retracement Depth in Leg', ['Shallow FVG (38%)', '70.5% OTE Overlap', '79% Deep Wick', '100% Origin Break'], 'DISCOUNT OTE ZONE', '70.5% OTE + FVG Aligned', 'Retracement reached deep discount inside the 62%-79% band overlapping the imbalance.', isBull ? 'High-Discount Long' : 'High-Premium Short', '79% EDGE TESTED', 'Deep 79% Wick — Origin Intact', 'Price tested the 79% outer boundary without closing past the 100% impulse origin.', 'ORIGIN INVALIDATED', '100% Impulse Origin Broken', 'Candle body closed beyond the 100% swing origin, invalidating the OTE measurement.', 'Stand Down / Re-anchor');
  }
  if (c.id === 'bpr_vs_rdrb') {
    return mkGap('Test Balanced Price Range Overlap & Revisit', 'BPR OVERLAP · 0PX SHARP SVG', 'BPR OVERLAP BAND', '50% BPR Midpoint', '50% BPR', 'Revisit Candle Depth', ['First BPR Touch', '50% BPR Midpoint', 'Wick Through BPR', 'BPR Invalidated'], 'BPR HELD', 'Opposing Gap Overlap Respected', 'Price respected the overlapping interval of the two opposing FVGs.', isBull ? 'Bullish Continuation' : 'Bearish Continuation', 'WICK PROBE · BPR', 'Wick Pierced BPR — Body Held', 'Wick probed past the BPR boundary while the candle body closed back inside.', 'BPR VIOLATED', 'BPR Closed Through', 'Decisive body close invalidated the balanced overlap; log the failed test in replay.', 'BPR Invalidated');
  }
  return mkGap('Test the Body-Close Threshold Live', 'NQ=F · 5M 0PX SHARP SVG', c.id === 'fpfvg_vs_regular_fvg' ? '09:31 FPFVG ZONE' : 'IMBALANCE ZONE (FVG)', '50% CE Line', '50% CE', 'Reaction Candle Close Level', ['Respect (FVG)', 'CE 50% Touch', 'Wick Breach Only', 'Body Close Flip (IFVG)'], isBull ? 'ACTIVE BULL FVG' : 'ACTIVE BEAR FVG', 'Imbalance Respected — Continuation Valid', 'Candle 4 tapped the 3-candle imbalance and closed cleanly respecting the zone boundary.', isBull ? 'Long Continuation' : 'Short Continuation', 'WICK BREACH · STILL FVG', 'Wick Pierced Edge — No Body Close', 'A wick pierced past the far boundary, but the candle body closed back inside the imbalance.', 'IFVG FLIP CONFIRMED', 'Zone Inverted — IFVG Active', 'Candle body closed decisively beyond the opposite boundary, inverting the gap into an opposing IFVG.', isBull ? 'Bearish IFVG Retest' : 'Bullish IFVG Retest');
}

export const GapThresholdLab: React.FC<{ comparison: ConceptComparison }> = ({ comparison }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<LabViewMode>('interactive');
  const [bias, setBias] = useState<BiasContext>('bullish');
  const [showMid, setShowMid] = useState(true);
  const [probeLevel, setProbeLevel] = useState(24);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef(false);

  const isBull = bias === 'bullish';
  const cfg = getGapConfig(comparison, isBull);

  const zoneTop = 84;
  const zoneBottom = 132;
  const zoneMid = 108;

  const testCloseY = isBull ? 66 + (probeLevel / 100) * 96 : 146 - (probeLevel / 100) * 96;
  const testOpenY = isBull ? 76 : 138;
  const wickReach = probeLevel >= 56 && probeLevel < 75;
  const stateKey: 'active' | 'wick' | 'flip' = probeLevel < 56 ? 'active' : probeLevel < 75 ? 'wick' : 'flip';

  const testWickLow = isBull ? Math.max(testCloseY, wickReach ? 142 : testCloseY + 8) : Math.max(testOpenY, testCloseY) + 8;
  const testWickHigh = isBull ? Math.min(testOpenY, testCloseY) - 8 : Math.min(testCloseY, wickReach ? 74 : testCloseY - 8);
  const bodyCloseY = wickReach ? (isBull ? 114 : 98) : testCloseY;

  const projEndY = stateKey === 'flip' ? (isBull ? 176 : 40) : isBull ? 44 : 176;
  const projColor = stateKey === 'flip' ? 'var(--cmp-red)' : 'var(--cmp-bull)';
  const bandFill =
    stateKey === 'flip' ? 'var(--cmp-red-soft)' : stateKey === 'wick' ? 'var(--cmp-orange-soft)' : 'var(--cmp-bull-soft)';

  const updateFromPointer = (clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const relY = ((clientY - rect.top) / rect.height) * 220;
    const pct = isBull ? ((relY - 66) / 96) * 100 : ((146 - relY) / 96) * 100;
    setProbeLevel(Math.max(0, Math.min(100, Math.round(pct))));
  };

  const stateMeta = {
    active: {
      badge: cfg.activeBadge,
      cls: 'cmp-status-bull',
      title: cfg.activeTitle,
      detail: cfg.activeDetail,
      r1: 'Shallow Entry',
      r2: 'Respected',
      r3: cfg.activeBias,
      tone: 'bull' as const,
      rule: 'A wick through the far edge is not an inversion. Only a decisive candle body close beyond the zone flips polarity.',
      readout: 'Inside / Respecting Zone',
      proj: 'EXPANSION →',
    },
    wick: {
      badge: cfg.wickBadge,
      cls: 'cmp-status-orange',
      title: cfg.wickTitle,
      detail: cfg.wickDetail,
      r1: 'Pierced Far Edge',
      r2: 'Closed Back Inside',
      r3: 'Wait for Close / Hold',
      tone: 'orange' as const,
      rule: 'Do not call an IFVG on a mid-candle wick spike; wait for the candle close beyond the opposite edge.',
      readout: 'Wick Breach / Unflipped',
      proj: 'WAIT FOR CLOSE →',
    },
    flip: {
      badge: cfg.flipBadge,
      cls: 'cmp-status-red',
      title: cfg.flipTitle,
      detail: cfg.flipDetail,
      r1: 'Full Body Slice',
      r2: 'Closed Beyond Edge',
      r3: cfg.flipBias,
      tone: 'red' as const,
      rule: 'Discard the original directional thesis and watch the first retest of the inverted zone from the opposite side.',
      readout: 'Body Close Beyond Edge',
      proj: 'RETEST & FLIP →',
    },
  }[stateKey];

  return (
    <>
      <LabHeader
        title={cfg.labTitle}
        mode={mode}
        setMode={setMode}
        extraControls={
          <>
            <button type="button" className="cmp-pill" onClick={() => setBias((b) => (b === 'bullish' ? 'bearish' : 'bullish'))}>
              {isBull ? t('Bullish Context') : t('Bearish Context')}
            </button>
            <button type="button" className="cmp-pill" aria-pressed={showMid} onClick={() => setShowMid((v) => !v)}>
              {t(cfg.midToggleLabel)}
            </button>
          </>
        }
      />

      {mode === 'interactive' ? (
        <div key={`gap-${comparison.id}-${bias}`} className="cmp-tab-panel grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 cmp-chart-well p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[0.6875rem] uppercase tracking-[0.06em] font-medium" style={{ color: 'var(--cmp-ink-3)' }}>
              <span>{t(cfg.chartTag)}</span>
              <span>{t('DRAG VERTICALLY ON CHART OR SCRUB BELOW')}</span>
            </div>

            <svg
              ref={svgRef}
              viewBox="0 0 560 220"
              className="w-full h-auto block touch-none select-none cursor-ns-resize"
              role="img"
              aria-label={t(cfg.labTitle)}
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
                if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
              }}
            >
              <rect x={0} y={0} width={560} height={220} fill="var(--cmp-chart-bg)" />
              {[44, 84, 124, 164].map((gy) => (
                <line key={gy} x1={24} y1={gy} x2={536} y2={gy} stroke="var(--cmp-divider)" strokeWidth={1} />
              ))}
              <rect x={44} y={zoneTop} width={472} height={zoneBottom - zoneTop} fill={bandFill} />
              <line x1={44} y1={zoneTop} x2={516} y2={zoneTop} stroke="var(--cmp-divider)" strokeWidth={1} />
              <line x1={44} y1={zoneBottom} x2={516} y2={zoneBottom} stroke="var(--cmp-divider)" strokeWidth={1} />
              <SbsText x={392} y={zoneTop - 6} fill="var(--cmp-bull-ink)">{t(cfg.zoneLabel)}</SbsText>
              {showMid && (
                <>
                  <line x1={44} y1={zoneMid} x2={516} y2={zoneMid} stroke="var(--cmp-yellow)" strokeWidth={1.25} strokeDasharray="4 4" />
                  <SbsText x={456} y={zoneMid - 5} fill="var(--cmp-ink-2)">{t(cfg.midLabel)}</SbsText>
                </>
              )}
              {(isBull
                ? [[66,168,124,176,128,true,'C1'],[130,128,52,134,56,true,'C2'],[194,60,42,86,48,true,'C3']] as const
                : [[66,46,40,88,84,false,'C1'],[130,84,78,164,158,false,'C2'],[194,154,126,172,166,false,'C3']] as const
              ).map(([x, o, h, l, c, b, lbl]) => (
                <SharpCandle key={lbl} x={x} w={24} o={o} h={h} l={l} c={c} bull={b} label={lbl} />
              ))}
              <SharpCandle
                x={286}
                w={26}
                o={testOpenY}
                h={testWickHigh}
                l={testWickLow}
                c={bodyCloseY}
                bull={bodyCloseY < testOpenY}
                accentRed={stateKey === 'flip'}
                label="C4 (DRAG)"
                labelColor="var(--cmp-link)"
                highlightStroke="var(--cmp-ink)"
              />
              <line x1={312} y1={bodyCloseY} x2={394} y2={bodyCloseY} stroke="var(--cmp-link)" strokeWidth={1.25} strokeDasharray="3 3" />
              <circle cx={312} cy={bodyCloseY} r={3.5} fill="var(--cmp-link)" />
              <line x1={312} y1={bodyCloseY} x2={456} y2={projEndY} stroke={projColor} strokeWidth={1.75} strokeDasharray="4 4" />
              <SbsText x={412} y={projEndY - 6} fill={stateKey === 'flip' ? 'var(--cmp-red-ink)' : 'var(--cmp-bull-ink)'}>{t(stateMeta.proj)}</SbsText>
            </svg>

            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <label htmlFor="cmp-gap-slider" style={{ color: 'var(--cmp-ink-2)' }}>{t(cfg.sliderLabel)}</label>
                <span className="font-semibold cmp-tabular" style={{ color: 'var(--cmp-ink)' }}>
                  {probeLevel}% · {t(stateMeta.readout)}
                </span>
              </div>
              <input
                id="cmp-gap-slider"
                type="range"
                min={0}
                max={100}
                value={probeLevel}
                onChange={(e) => setProbeLevel(Number(e.target.value))}
                className="cmp-slider"
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {cfg.presets.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    className="cmp-pill"
                    aria-pressed={Math.abs(probeLevel - p.value) <= 4}
                    onClick={() => setProbeLevel(p.value)}
                  >
                    {t(p.label)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <StateReadoutColumn
            badge={stateMeta.badge}
            badgeClass={stateMeta.cls}
            verdictTitle={stateMeta.title}
            detail={stateMeta.detail}
            rows={[
              { label: 'Wick Penetration', value: stateMeta.r1 },
              { label: 'Body Close vs. Boundary', value: stateMeta.r2, tone: stateMeta.tone },
              { label: 'Actionable Bias', value: stateMeta.r3 },
            ]}
            invalidationRule={stateMeta.rule}
          />
        </div>
      ) : (
        <GapSideBySide comparison={comparison} isBull={isBull} />
      )}
    </>
  );
};

function GapSideBySide({ comparison, isBull }: { comparison: ConceptComparison; isBull: boolean }) {
  const { t } = useTranslation();
  const my = (y: number) => (isBull ? y : 164 - y);
  const mc = (b: boolean) => (isBull ? b : !b);
  const id = comparison.id;

  let badgeA = 'ACTIVE RESPECT';
  let badgeB = 'INVERTED FLIP';
  let leftSvg: React.ReactNode;
  let rightSvg: React.ReactNode;

  if (id === 'vi_vs_fvg_vs_void') {
    badgeA = 'BODY-TO-BODY';
    badgeB = 'AIR POCKET';
    leftSvg = (
      <SbsSvg label={t(comparison.conceptA.name)}>
        <rect x={32} y={isBull ? 76 : 76} width={256} height={12} fill="var(--cmp-bull-soft)" />
        <SbsCandles my={my} mc={mc} w={20} items={[[64,128,84,134,88,true],[118,76,36,80,40,true],[176,42,38,82,76,false],[230,76,28,80,32,true]]} />
        <SbsText>{t('VI · BODY-TO-BODY GAP')}</SbsText>
      </SbsSvg>
    );
    rightSvg = (
      <SbsSvg label={t(comparison.conceptB.name)}>
        <rect x={32} y={46} width={256} height={72} fill="var(--cmp-red-soft)" />
        <SbsCandles my={my} mc={mc} items={[[58,138,114,142,118,true],[108,118,82,120,84,true],[158,84,44,86,46,true],[212,48,46,92,86,false,isBull]]} />
        <SbsText>{t('LIQUIDITY VOID · MULTI-BAR')}</SbsText>
      </SbsSvg>
    );
  } else if (id === 'ndog_vs_fvg' || id === 'ndog_vs_nwog_vs_rth_gap') {
    badgeA = '17:00–18:00 ET';
    badgeB = id === 'ndog_vs_fvg' ? 'INTRADAY FVG' : 'WEEKEND / RTH';
    leftSvg = (
      <SbsSvg label={t(comparison.conceptA.name)}>
        <rect x={28} y={68} width={264} height={28} fill="var(--cmp-bull-soft)" />
        <line x1={28} y1={my(82)} x2={292} y2={my(82)} stroke="var(--cmp-yellow)" strokeWidth={1.25} strokeDasharray="4 4" />
        <SbsCandles my={my} mc={mc} w={20} items={[[58,126,92,132,96,true],[136,68,36,74,40,true],[208,42,38,84,72,false]]} />
        <SbsText>{t('NDOG · SESSION PRINT')}</SbsText>
        <SbsText x={246} y={my(82) - 4} fill="var(--cmp-bull-ink)" size={8.5}>{t('50% CE')}</SbsText>
      </SbsSvg>
    );
    rightSvg = (
      <SbsSvg label={t(comparison.conceptB.name)}>
        <rect x={28} y={50} width={264} height={64} fill="var(--cmp-red-soft)" />
        <SbsCandles my={my} mc={mc} w={20} items={[[58,136,110,140,114,true],[136,50,28,54,32,true],[210,34,30,92,86,false,isBull]]} />
        <SbsText>{t(id === 'ndog_vs_fvg' ? '3-CANDLE FVG MAGNET' : 'NWOG / RTH WIDE GAP')}</SbsText>
      </SbsSvg>
    );
  } else if (id === 'ote_vs_fvg') {
    badgeA = '62%–79% FIB';
    badgeB = '3-BAR GAP';
    leftSvg = (
      <SbsSvg label={t(comparison.conceptA.name)}>
        <rect x={28} y={isBull ? 88 : 44} width={264} height={32} fill="var(--cmp-bull-soft)" />
        <line x1={28} y1={my(88)} x2={292} y2={my(88)} stroke="var(--cmp-bull)" strokeDasharray="3 3" />
        <line x1={28} y1={my(120)} x2={292} y2={my(120)} stroke="var(--cmp-bull)" strokeDasharray="3 3" />
        <SbsCandles my={my} mc={mc} items={[[54,136,34,140,38,true],[118,40,36,114,108,false],[182,108,32,112,36,true]]} />
        <SbsText>{t('OTE · 62%–79% ZONE')}</SbsText>
        <SbsText x={242} y={my(88) - 4} fill="var(--cmp-bull-ink)" size={8.5}>62%–79%</SbsText>
      </SbsSvg>
    );
    rightSvg = (
      <SbsSvg label={t(comparison.conceptB.name)}>
        <rect x={28} y={66} width={264} height={32} fill="var(--cmp-red-soft)" />
        <line x1={28} y1={my(82)} x2={292} y2={my(82)} stroke="var(--cmp-yellow)" strokeWidth={1.25} strokeDasharray="4 4" />
        <SbsCandles my={my} mc={mc} items={[[54,128,94,134,98,true],[106,98,40,102,44,true],[158,46,34,66,40,true],[210,44,42,86,78,false]]} />
        <SbsText>{t('FVG · 3-CANDLE IMBALANCE')}</SbsText>
        <SbsText x={246} y={my(82) - 4} fill="var(--cmp-ink-2)" size={8.5}>{t('50% CE')}</SbsText>
      </SbsSvg>
    );
  } else {
    leftSvg = (
      <SbsSvg label={t(comparison.conceptA.name)}>
        <rect x={28} y={isBull ? 62 : 66} width={264} height={36} fill="var(--cmp-bull-soft)" />
        <line x1={28} y1={my(80)} x2={292} y2={my(80)} stroke="var(--cmp-yellow)" strokeWidth={1.25} strokeDasharray="4 4" />
        <SbsCandles my={my} mc={mc} items={[[46,128,94,134,98,true],[88,98,38,104,42,true],[130,46,30,62,36,true],[174,42,40,82,72,false],[216,72,24,78,28,true]]} />
        <SbsText>{t('RESPECT · ORIGINAL ROLE')}</SbsText>
        <SbsText x={246} y={my(80) - 4} fill="var(--cmp-bull-ink)" size={8.5}>{t('50% CE')}</SbsText>
      </SbsSvg>
    );
    rightSvg = (
      <SbsSvg label={t(comparison.conceptB.name)}>
        <rect x={28} y={isBull ? 62 : 66} width={264} height={36} fill="var(--cmp-red-soft)" />
        <line x1={28} y1={my(98)} x2={292} y2={my(98)} stroke="var(--cmp-red)" strokeWidth={1.25} strokeDasharray="3 3" />
        <SbsCandles my={my} mc={mc} items={[[46,110,62,116,66,true],[92,66,58,126,120,false,isBull],[142,120,86,124,96,true,!isBull],[188,96,92,140,134,false,isBull]]} />
        <SbsText>{t('INVERTED · ROLE FLIPPED')}</SbsText>
        <SbsText x={232} y={my(78)} fill="var(--cmp-red-ink)" size={8.5}>{t('IFVG ZONE')}</SbsText>
      </SbsSvg>
    );
  }

  return (
    <SideBySideFrame
      animKey={`gap-sbs-${id}-${isBull ? 'b' : 's'}`}
      comparison={comparison}
      badgeA={badgeA}
      badgeB={badgeB}
      leftVisual={leftSvg}
      rightVisual={rightSvg}
    />
  );
}

export default GapThresholdLab;
