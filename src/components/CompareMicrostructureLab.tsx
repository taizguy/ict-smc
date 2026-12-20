import React, { useRef, useState } from 'react';
import type { ConceptComparison, CompareSchematicType } from '../types';
import { useTranslation } from '../i18n/TranslationProvider';

interface CompareMicrostructureLabProps {
  comparison: ConceptComparison;
}

type LabViewMode = 'interactive' | 'side-by-side';
type BiasContext = 'bullish' | 'bearish';
type LabArchetype = 'imbalance' | 'block' | 'structure' | 'liquidity' | 'session' | 'execution';

const SVG_FONT_MONO = 'var(--font-mono)';

interface CandleSpec {
  x: number;
  o: number;
  h: number;
  l: number;
  c: number;
  bull: boolean;
}

interface StateConfig {
  badge: string;
  cls: string;
  verdictTitle: string;
  detail: string;
  row1Value: string;
  row2Value: string;
  row3Value: string;
  invalidationRule: string;
  readoutLabel: string;
  projectionLabel: string;
}

interface ArchetypeConfig {
  labTitle: string;
  midToggleLabel: string;
  chartTag: string;
  zoneLabel: string;
  midLabel: string;
  sliderLabel: string;
  presets: { label: string; value: number }[];
  row1Label: string;
  row2Label: string;
  row3Label: string;
  states: Record<'active' | 'wick' | 'flip', StateConfig>;
}

function resolveArchetype(c: ConceptComparison): LabArchetype {
  const s = c.schematicType || 'imbalance_inversion';
  if (s === 'bos_vs_mss' || s === 'cisd_vs_mss') return 'structure';
  if (s === 'ob_vs_breaker' || s === 'ob_vs_mitigation') return 'block';
  if (s === 'sweep_vs_breakout' || s === 'bsl_vs_ssl' || s === 'irl_vs_erl' || s === 'divergence') return 'liquidity';
  if (s === 'session_windows' || s === 'crt_vs_amd') return 'session';
  if (s === 'scalp_vs_osok' || s === 'model_vs_window' || s === 'market_profiles' || s === 'trade_management') return 'execution';
  return 'imbalance';
}

function getArchetypeConfig(archetype: LabArchetype, isBull: boolean): ArchetypeConfig {
  switch (archetype) {
    case 'structure':
      return {
        labTitle: 'Test Swing Break vs. Body-Close Shift',
        midToggleLabel: 'Protected Swing Line',
        chartTag: 'STRUCTURE · 5M ALLTRA SPEC',
        zoneLabel: 'PROTECTED SWING ZONE',
        midLabel: 'SWING LEVEL',
        sliderLabel: 'Break Candle Close Level',
        presets: [
          { label: 'Trend Pullback (BOS)', value: 24 },
          { label: 'Swing Test', value: 44 },
          { label: 'Wick Sweep (CHoCH)', value: 66 },
          { label: 'Body Shift (MSS)', value: 88 },
        ],
        row1Label: 'Swing Interaction',
        row2Label: 'Body Close vs. Swing',
        row3Label: 'Structural Read',
        states: {
          active: {
            badge: 'TREND INTACT · BOS',
            cls: 'cmp-status-bull',
            verdictTitle: 'Protected Swing Held — Continuation',
            detail: 'Price respected the protected swing boundary and closed back in the trend direction.',
            row1Value: 'Respects Swing',
            row2Value: 'Above Protected Level',
            row3Value: isBull ? 'Bullish BOS Intact' : 'Bearish BOS Intact',
            invalidationRule: 'A trend continuation thesis holds until a candle body closes decisively past the protected swing.',
            readoutLabel: 'Protected / Trend Intact',
            projectionLabel: 'BOS CONTINUATION →',
          },
          wick: {
            badge: 'WICK SWEEP · CHoCH WARNING',
            cls: 'cmp-status-orange',
            verdictTitle: 'Wick Pierced Swing — No Body Shift',
            detail: 'A wick swept past the protected swing, but the body closed back inside. Treat as a warning only.',
            row1Value: 'Wick Raid Only',
            row2Value: 'Closed Back Inside',
            row3Value: 'CHoCH / Wait for Body',
            invalidationRule: 'Do not call a full Market Structure Shift on a single wick excursion without displacement body closure.',
            readoutLabel: 'Wick Breach / Unconfirmed',
            projectionLabel: 'WAIT FOR CLOSE →',
          },
          flip: {
            badge: 'VERIFIED MSS · SHIFT',
            cls: 'cmp-status-red',
            verdictTitle: 'Protected Swing Broken — MSS Confirmed',
            detail: 'Candle body closed decisively beyond the protected swing with displacement, shifting directional control.',
            row1Value: 'Full Body Break',
            row2Value: 'Closed Beyond Swing',
            row3Value: isBull ? 'Bearish MSS Flip' : 'Bullish MSS Flip',
            invalidationRule: 'Once body displacement breaks the protected swing, look for a retracement into the newly formed shift PD array.',
            readoutLabel: 'Body Displacement Shift',
            projectionLabel: 'RETEST & SHIFT →',
          },
        },
      };

    case 'block':
      return {
        labTitle: 'Test Order Block Hold vs. Breaker Flip',
        midToggleLabel: '50% Mean Threshold',
        chartTag: 'BLOCK · 15M ALLTRA SPEC',
        zoneLabel: 'ORDER BLOCK ZONE',
        midLabel: '50% MT',
        sliderLabel: 'Retest Candle Close Level',
        presets: [
          { label: 'OB Open Hold', value: 24 },
          { label: '50% Mean Threshold', value: 44 },
          { label: 'Wick Through OB', value: 66 },
          { label: 'Body Close (Breaker)', value: 88 },
        ],
        row1Label: 'Block Penetration',
        row2Label: 'Body Close vs. Block',
        row3Label: 'Active PD Array',
        states: {
          active: {
            badge: 'ACTIVE ORDER BLOCK',
            cls: 'cmp-status-bull',
            verdictTitle: 'Order Block Defended — Launchpad Valid',
            detail: 'Price tapped the block origin or 50% Mean Threshold and closed cleanly on the defended side.',
            row1Value: 'Inside Upper Half',
            row2Value: 'Defended',
            row3Value: isBull ? 'Bullish OB Hold' : 'Bearish OB Hold',
            invalidationRule: 'An Order Block remains valid while candle bodies respect its 50% Mean Threshold and distal boundary.',
            readoutLabel: 'Inside / Block Defended',
            projectionLabel: 'OB EXPANSION →',
          },
          wick: {
            badge: 'DEEP WICK · TESTED',
            cls: 'cmp-status-orange',
            verdictTitle: 'Distal Wick Test — Body Held Inside',
            detail: 'The wick probed past the far edge of the block, but the body closed back inside the zone.',
            row1Value: 'Distal Wick Probe',
            row2Value: 'Closed Inside Block',
            row3Value: 'Hold Tight Invalidation',
            invalidationRule: 'Wick probes into the distal edge require waiting for the candle close before flipping to a Breaker thesis.',
            readoutLabel: 'Wick Probe / Unflipped',
            projectionLabel: 'MONITOR CLOSE →',
          },
          flip: {
            badge: 'BREAKER / MITIGATION FLIP',
            cls: 'cmp-status-red',
            verdictTitle: 'Block Overrun — Polarity Flipped',
            detail: 'Decisive body close sliced through the block. If it previously swept liquidity, trade it as a Breaker on retest.',
            row1Value: 'Full Zone Breach',
            row2Value: 'Closed Beyond Block',
            row3Value: 'Breaker / Mitigation Retest',
            invalidationRule: 'Check whether the failed block swept an old high/low first: yes = Breaker Block; no sweep = Mitigation Block.',
            readoutLabel: 'Zone Violated / Flipped',
            projectionLabel: 'RETEST & FLIP →',
          },
        },
      };

    case 'liquidity':
      return {
        labTitle: 'Test Liquidity Sweep vs. Acceptance Run',
        midToggleLabel: 'Liquidity Pool Line',
        chartTag: 'LIQUIDITY · 15M ALLTRA SPEC',
        zoneLabel: 'LIQUIDITY POOL BAND',
        midLabel: 'BSL / SSL',
        sliderLabel: 'Raid Candle Close Level',
        presets: [
          { label: 'Reject Before Pool', value: 24 },
          { label: 'Exact Pool Tap', value: 44 },
          { label: 'Wick Sweep & Reclaim', value: 66 },
          { label: 'Body Acceptance Run', value: 88 },
        ],
        row1Label: 'Pool Excursion',
        row2Label: 'Body Close vs. Pool',
        row3Label: 'Liquidity State',
        states: {
          active: {
            badge: 'RANGE CONTAINED',
            cls: 'cmp-status-bull',
            verdictTitle: 'Pool Intact — Resting Stops Uncollected',
            detail: 'Price has not closed beyond the liquidity pool; resting stops remain a live Draw on Liquidity.',
            row1Value: 'Approaching Pool',
            row2Value: 'Inside Prior Range',
            row3Value: 'Target Still Resting',
            invalidationRule: 'Do not fade a move before the resting liquidity pool is actually tagged or swept.',
            readoutLabel: 'Inside / Pool Intact',
            projectionLabel: 'DRAW TO POOL →',
          },
          wick: {
            badge: 'LIQUIDITY SWEEP',
            cls: 'cmp-status-orange',
            verdictTitle: 'Stop Raid — Reclaimed Back Inside',
            detail: 'Price wicked past the pool to trigger resting stops and snapped back inside the range.',
            row1Value: 'Wick Raid Beyond Pool',
            row2Value: 'Reclaimed Inside',
            row3Value: 'Reversal Sweep Setup',
            invalidationRule: 'Confirm the Liquidity Sweep with an opposite MSS or CISD before entering against the raid.',
            readoutLabel: 'Wick Raid / Reclaimed',
            projectionLabel: 'REVERSAL LEG →',
          },
          flip: {
            badge: 'LIQUIDITY RUN · ACCEPTANCE',
            cls: 'cmp-status-red',
            verdictTitle: 'Body Acceptance — Expansion Run',
            detail: 'Candle bodies closed firmly beyond the pool, establishing acceptance toward the next HTF target.',
            row1Value: 'Full Body Expansion',
            row2Value: 'Accepted Beyond Pool',
            row3Value: 'Trend Continuation Run',
            invalidationRule: 'Do not fade a genuine Liquidity Run with body acceptance; look for continuation PD arrays.',
            readoutLabel: 'Accepted Beyond Pool',
            projectionLabel: 'CONTINUATION →',
          },
        },
      };

    case 'session':
      return {
        labTitle: 'Test Session Manipulation vs. Distribution',
        midToggleLabel: 'Opening Price Anchor',
        chartTag: 'TIME & PO3 · SESSION SPEC',
        zoneLabel: 'SESSION REFERENCE RANGE',
        midLabel: 'OPEN PRICE',
        sliderLabel: 'Session Excursion Depth',
        presets: [
          { label: 'Accumulation Box', value: 24 },
          { label: 'Open Price Test', value: 44 },
          { label: 'Judas Manipulation', value: 66 },
          { label: 'Distribution Break', value: 88 },
        ],
        row1Label: 'Session Phase',
        row2Label: 'vs. Opening Anchor',
        row3Label: 'Cycle Read',
        states: {
          active: {
            badge: 'ACCUMULATION RANGE',
            cls: 'cmp-status-bull',
            verdictTitle: 'Initial Consolidation — Awaiting Raid',
            detail: 'Price is compressing around the session open, building resting liquidity on both sides.',
            row1Value: 'Tight Compression',
            row2Value: 'Near Opening Price',
            row3Value: 'Wait for Judas Sweep',
            invalidationRule: 'Avoid forcing entries inside the Asian/pre-session accumulation box before the Killzone open.',
            readoutLabel: 'Accumulation / Tight Range',
            projectionLabel: 'AWAIT KILLZONE →',
          },
          wick: {
            badge: 'JUDAS MANIPULATION',
            cls: 'cmp-status-orange',
            verdictTitle: 'False Open Excursion — Sweep Active',
            detail: 'Price swept the prior session extreme against the daily bias and snapped back toward the open.',
            row1Value: 'Session Extreme Raid',
            row2Value: 'Reclaiming Open',
            row3Value: 'Distribution Entry Window',
            invalidationRule: 'Judas Manipulation is invalidated if price accepts with displacement beyond the manipulation extreme.',
            readoutLabel: 'Manipulation / Judas Raid',
            projectionLabel: 'DISTRIBUTION →',
          },
          flip: {
            badge: 'FULL SESSION EXPANSION',
            cls: 'cmp-status-red',
            verdictTitle: 'Range Accepted — Trend Distribution',
            detail: 'Candle bodies displaced decisively out of the reference range into full session distribution.',
            row1Value: 'Range Expansion',
            row2Value: 'Beyond Reference Box',
            row3Value: 'Seek Next Killzone',
            invalidationRule: 'If the session moves without a Judas raid, wait for a clean intraday FVG pullback instead of chasing.',
            readoutLabel: 'Full Distribution Move',
            projectionLabel: 'EXTEND TARGET →',
          },
        },
      };

    case 'execution':
      return {
        labTitle: 'Test Entry Trigger vs. Trade Invalidation',
        midToggleLabel: 'Execution Equilibrium',
        chartTag: 'EXECUTION · MODEL SPEC',
        zoneLabel: 'ENTRY MODEL ZONE',
        midLabel: '50% ENTRY',
        sliderLabel: 'Trigger Candle Close Level',
        presets: [
          { label: 'Optimal Pullback', value: 24 },
          { label: '50% Trigger Touch', value: 44 },
          { label: 'Deep Stop Test', value: 66 },
          { label: 'Model Invalidated', value: 88 },
        ],
        row1Label: 'Trigger Depth',
        row2Label: 'Body Close vs. Zone',
        row3Label: 'Execution Status',
        states: {
          active: {
            badge: 'VALID MODEL ENTRY',
            cls: 'cmp-status-bull',
            verdictTitle: 'Trigger Respected — Risk Defined',
            detail: 'Price tagged the model entry zone cleanly inside the active window with protected invalidation.',
            row1Value: 'Clean Entry Tag',
            row2Value: 'Respected',
            row3Value: isBull ? 'Long Model Active' : 'Short Model Active',
            invalidationRule: 'Keep stop placement fixed beyond the structural swing or model PD array boundary before entry.',
            readoutLabel: 'Inside / Trigger Valid',
            projectionLabel: 'TARGET DOL →',
          },
          wick: {
            badge: 'STOP BUFFER TESTED',
            cls: 'cmp-status-orange',
            verdictTitle: 'Deep Wick Probe — Stop Held',
            detail: 'Price probed the outer edge of the setup zone, but candle bodies respected the invalidation boundary.',
            row1Value: 'Deep Wick Test',
            row2Value: 'Held Inside Stop',
            row3Value: 'Do Not Widen Stop',
            invalidationRule: 'Never widen a predefined stop or move to break-even prematurely before structure confirms.',
            readoutLabel: 'Deep Probe / Held',
            projectionLabel: 'HOLD DISCIPLINE →',
          },
          flip: {
            badge: 'SETUP INVALIDATED',
            cls: 'cmp-status-red',
            verdictTitle: 'Invalidation Breached — Stand Down',
            detail: 'Candle body closed decisively past the model invalidation boundary. Exit cleanly and log the sample.',
            row1Value: 'Full Zone Breach',
            row2Value: 'Closed Past Stop',
            row3Value: 'Flatten / No Revenge',
            invalidationRule: 'Accept the predefined 1R invalidation immediately; never convert a failed scalp into an unplanned hold.',
            readoutLabel: 'Invalidated / Exit',
            projectionLabel: 'STAND DOWN →',
          },
        },
      };

    default:
      return {
        labTitle: 'Test the Body-Close Threshold Live',
        midToggleLabel: '50% CE Line',
        chartTag: 'NQ=F · 5M ALLTRA 0PX CANDLE SPEC',
        zoneLabel: 'IMBALANCE ZONE (FVG)',
        midLabel: '50% CE',
        sliderLabel: 'Reaction Candle Close Level',
        presets: [
          { label: 'Respect (FVG)', value: 24 },
          { label: 'CE 50% Touch', value: 44 },
          { label: 'Wick Breach Only', value: 66 },
          { label: 'Body Close Flip (IFVG)', value: 88 },
        ],
        row1Label: 'Wick Penetration',
        row2Label: 'Body Close vs. Boundary',
        row3Label: 'Actionable Bias',
        states: {
          active: {
            badge: isBull ? 'ACTIVE BULL FVG' : 'ACTIVE BEAR FVG',
            cls: 'cmp-status-bull',
            verdictTitle: 'Imbalance Respected — Continuation Valid',
            detail: 'Candle 4 tapped the 3-candle imbalance and closed cleanly respecting the zone boundary.',
            row1Value: 'Shallow Entry',
            row2Value: 'Respected',
            row3Value: isBull ? 'Long Continuation' : 'Short Continuation',
            invalidationRule: 'A wick through the far edge is not an inversion. Only a decisive candle body close beyond the zone flips polarity.',
            readoutLabel: 'Inside / Respecting Zone',
            projectionLabel: 'EXPANSION →',
          },
          wick: {
            badge: 'WICK BREACH · STILL FVG',
            cls: 'cmp-status-orange',
            verdictTitle: 'Wick Pierced Edge — No Body Close',
            detail: 'A wick pierced past the far boundary, but the candle body closed back inside the imbalance.',
            row1Value: 'Pierced Far Edge',
            row2Value: 'Closed Back Inside',
            row3Value: 'Wait for Close / Hold',
            invalidationRule: 'Do not call an IFVG on a mid-candle wick spike; wait for the candle close beyond the opposite edge.',
            readoutLabel: 'Wick Breach / Unflipped',
            projectionLabel: 'WAIT FOR CLOSE →',
          },
          flip: {
            badge: 'IFVG FLIP CONFIRMED',
            cls: 'cmp-status-red',
            verdictTitle: 'Zone Inverted — IFVG Active',
            detail: 'Candle body closed decisively beyond the opposite boundary, inverting the gap into an opposing IFVG.',
            row1Value: 'Full Body Slice',
            row2Value: 'Closed Beyond Edge',
            row3Value: isBull ? 'Bearish IFVG Retest' : 'Bullish IFVG Retest',
            invalidationRule: 'Discard the original directional thesis and watch the first retest of the inverted zone from the opposite side.',
            readoutLabel: 'Body Close Beyond Edge',
            projectionLabel: 'RETEST & FLIP →',
          },
        },
      };
  }
}

/* Bearish candles default to black (--cmp-bear); red (--cmp-red) is used strictly for invalidation/flip emphasis */
function AlltraCandle({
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
}: CandleSpec & {
  w: number;
  accentRed?: boolean;
  label?: string;
  highlightStroke?: string;
  labelColor?: string;
  labelY?: number;
}) {
  const top = Math.min(o, c);
  const height = Math.max(4, Math.abs(c - o));
  const fill = bull ? 'var(--cmp-bull)' : accentRed ? 'var(--cmp-red)' : 'var(--cmp-bear)';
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
      {label && (
        <text
          x={cx}
          y={labelY}
          textAnchor="middle"
          fill={labelColor || 'var(--cmp-ink-3)'}
          fontSize={9.5}
          fontFamily={SVG_FONT_MONO}
        >
          {label}
        </text>
      )}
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
          <AlltraCandle x={82} w={18} o={68} h={58} l={128} c={122} bull={false} accentRed />
          <AlltraCandle x={128} w={18} o={120} h={84} l={126} c={98} bull />
          <AlltraCandle x={168} w={18} o={98} h={94} l={142} c={138} bull={false} accentRed />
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
          <AlltraCandle x={120} w={18} o={66} h={60} l={130} c={124} bull={false} accentRed />
          <AlltraCandle x={164} w={18} o={122} h={82} l={128} c={92} bull />
          <AlltraCandle x={204} w={18} o={92} h={88} l={142} c={138} bull={false} accentRed />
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
          <AlltraCandle x={124} w={18} o={46} h={42} l={134} c={128} bull={false} accentRed />
          <AlltraCandle x={166} w={18} o={126} h={90} l={132} c={104} bull />
          <AlltraCandle x={208} w={18} o={104} h={100} l={144} c={138} bull={false} accentRed />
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
            <AlltraCandle x={144} w={18} o={76} h={72} l={136} c={128} bull={false} accentRed />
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
      <svg viewBox="0 0 320 156" className="w-full h-auto block" role="img" aria-label={label}>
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
  const [showMidLine, setShowMidLine] = useState<boolean>(true);
  const [probeLevel, setProbeLevel] = useState<number>(24);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef(false);

  const isBull = bias === 'bullish';
  const archetype = resolveArchetype(comparison);
  const cfg = getArchetypeConfig(archetype, isBull);
  const schematic = comparison.schematicType || 'imbalance_inversion';

  const zoneTop = 84;
  const zoneBottom = 132;
  const zoneMid = 108;

  const testCloseY = isBull
    ? 66 + (probeLevel / 100) * 96
    : 146 - (probeLevel / 100) * 96;
  const testOpenY = isBull ? 76 : 138;
  const wickReach = probeLevel >= 56 && probeLevel < 75;

  const stateKey: 'active' | 'wick' | 'flip' =
    probeLevel < 56 ? 'active' : probeLevel < 75 ? 'wick' : 'flip';
  const activeState = cfg.states[stateKey];

  const updateFromPointer = (clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const relY = ((clientY - rect.top) / rect.height) * 220;
    const pct = isBull ? ((relY - 66) / 96) * 100 : ((146 - relY) / 96) * 100;
    setProbeLevel(Math.max(0, Math.min(100, Math.round(pct))));
  };

  const testWickLow = isBull
    ? Math.max(testCloseY, wickReach ? 142 : testCloseY + 8)
    : Math.max(testOpenY, testCloseY) + 8;
  const testWickHigh = isBull
    ? Math.min(testOpenY, testCloseY) - 8
    : Math.min(testCloseY, wickReach ? 74 : testCloseY - 8);
  const effectiveBodyCloseY = wickReach ? (isBull ? 114 : 98) : testCloseY;

  const projEndY =
    stateKey === 'flip'
      ? isBull
        ? 176
        : 40
      : isBull
        ? 44
        : 176;
  const projColor = stateKey === 'flip' ? 'var(--cmp-red)' : 'var(--cmp-bull)';
  const bandFill =
    stateKey === 'flip'
      ? 'var(--cmp-red-soft)'
      : stateKey === 'wick'
        ? 'var(--cmp-orange-soft)'
        : 'var(--cmp-bull-soft)';

  // Render genuinely distinct SVG chart geometry per comparison schematicType
  const renderInteractiveScene = () => {
    const dragBull = effectiveBodyCloseY < testOpenY;
    const dragAccentRed = stateKey === 'flip';

    // 1. Structure Staircase (BOS vs MSS vs CHoCH)
    if (schematic === 'bos_vs_mss') {
      return (
        <>
          <rect x={44} y={zoneTop} width={472} height={zoneBottom - zoneTop} fill={bandFill} shapeRendering="crispEdges" />
          {showMidLine && (
            <>
              <line x1={44} y1={zoneMid} x2={516} y2={zoneMid} stroke="var(--cmp-yellow)" strokeWidth={1.25} strokeDasharray="4 4" />
              <text x={428} y={zoneMid - 5} fill="var(--cmp-ink-2)" fontSize={9.5} fontFamily={SVG_FONT_MONO}>
                {t(cfg.midLabel)}
              </text>
            </>
          )}
          <AlltraCandle x={58} w={22} o={162} h={124} l={170} c={128} bull={isBull} label="HL1" />
          <AlltraCandle x={118} w={22} o={128} h={84} l={134} c={88} bull={isBull} label="HH1" />
          <AlltraCandle x={178} w={22} o={88} h={82} l={116} c={108} bull={!isBull} label="HL2" />
          <AlltraCandle x={238} w={22} o={108} h={42} l={112} c={48} bull={isBull} label="HH2" />
          <AlltraCandle
            x={308}
            w={26}
            o={testOpenY}
            h={testWickHigh}
            l={testWickLow}
            c={effectiveBodyCloseY}
            bull={dragBull}
            accentRed={dragAccentRed}
            label="C5 (DRAG)"
            labelColor="var(--cmp-link)"
            highlightStroke="var(--cmp-ink)"
          />
          <line x1={334} y1={effectiveBodyCloseY} x2={402} y2={effectiveBodyCloseY} stroke="var(--cmp-link)" strokeWidth={1.25} strokeDasharray="3 3" />
          <circle cx={334} cy={effectiveBodyCloseY} r={3.5} fill="var(--cmp-link)" />
          <line x1={334} y1={effectiveBodyCloseY} x2={466} y2={projEndY} stroke={projColor} strokeWidth={1.75} strokeDasharray="4 4" />
          <text x={402} y={projEndY - 6} fill={stateKey === 'flip' ? 'var(--cmp-red-ink)' : 'var(--cmp-bull-ink)'} fontSize={9.5} fontFamily={SVG_FONT_MONO}>
            {t(activeState.projectionLabel)}
          </text>
        </>
      );
    }

    // 2. CISD / CSoD vs MSS (Dual Threshold: Candle Open vs Swing Low)
    if (schematic === 'cisd_vs_mss') {
      return (
        <>
          <rect x={44} y={zoneTop} width={472} height={zoneBottom - zoneTop} fill={bandFill} shapeRendering="crispEdges" />
          <line x1={44} y1={zoneTop} x2={516} y2={zoneTop} stroke="var(--cmp-orange)" strokeWidth={1.25} strokeDasharray="4 4" />
          <text x={378} y={zoneTop - 5} fill="var(--cmp-orange-ink)" fontSize={9.5} fontFamily={SVG_FONT_MONO}>
            {t('DELIVERY OPEN (CISD)')}
          </text>
          {showMidLine && (
            <>
              <line x1={44} y1={zoneBottom} x2={516} y2={zoneBottom} stroke="var(--cmp-red)" strokeWidth={1.25} strokeDasharray="4 4" />
              <text x={392} y={zoneBottom + 12} fill="var(--cmp-red-ink)" fontSize={9.5} fontFamily={SVG_FONT_MONO}>
                {t('SWING LOW (MSS)')}
              </text>
            </>
          )}
          <AlltraCandle x={68} w={24} o={148} h={104} l={156} c={108} bull />
          <AlltraCandle x={130} w={24} o={108} h={58} l={114} c={64} bull label="SWEEP" />
          <AlltraCandle x={194} w={24} o={64} h={56} l={92} c={86} bull={false} label="CISD" />
          <AlltraCandle
            x={286}
            w={26}
            o={testOpenY}
            h={testWickHigh}
            l={testWickLow}
            c={effectiveBodyCloseY}
            bull={dragBull}
            accentRed={dragAccentRed}
            label="C4 (DRAG)"
            labelColor="var(--cmp-link)"
            highlightStroke="var(--cmp-ink)"
          />
          <line x1={312} y1={effectiveBodyCloseY} x2={394} y2={effectiveBodyCloseY} stroke="var(--cmp-link)" strokeWidth={1.25} strokeDasharray="3 3" />
          <circle cx={312} cy={effectiveBodyCloseY} r={3.5} fill="var(--cmp-link)" />
          <line x1={312} y1={effectiveBodyCloseY} x2={458} y2={projEndY} stroke={projColor} strokeWidth={1.75} strokeDasharray="4 4" />
          <text x={402} y={projEndY - 6} fill={stateKey === 'flip' ? 'var(--cmp-red-ink)' : 'var(--cmp-bull-ink)'} fontSize={9.5} fontFamily={SVG_FONT_MONO}>
            {t(activeState.projectionLabel)}
          </text>
        </>
      );
    }

    // 3. Order Block vs Breaker Block / Mitigation Block
    if (schematic === 'ob_vs_breaker' || schematic === 'ob_vs_mitigation') {
      const isMit = schematic === 'ob_vs_mitigation';
      return (
        <>
          <rect x={44} y={zoneTop} width={472} height={zoneBottom - zoneTop} fill={bandFill} shapeRendering="crispEdges" />
          <line x1={44} y1={52} x2={516} y2={52} stroke="var(--cmp-orange)" strokeWidth={1} strokeDasharray="4 4" />
          <text x={392} y={47} fill="var(--cmp-orange-ink)" fontSize={9.5} fontFamily={SVG_FONT_MONO}>
            {t(isMit ? 'FAILURE SWING (NO SWEEP)' : 'PRIOR LIQUIDITY SWEEP')}
          </text>
          {showMidLine && (
            <>
              <line x1={44} y1={zoneMid} x2={516} y2={zoneMid} stroke="var(--cmp-yellow)" strokeWidth={1.25} strokeDasharray="4 4" />
              <text x={464} y={zoneMid - 5} fill="var(--cmp-ink-2)" fontSize={9.5} fontFamily={SVG_FONT_MONO}>
                {t(cfg.midLabel)}
              </text>
            </>
          )}
          <AlltraCandle x={64} w={24} o={92} h={84} l={134} c={128} bull={false} label="OB" />
          <AlltraCandle x={128} w={24} o={126} h={isMit ? 60 : 38} l={130} c={isMit ? 66 : 44} bull label={isMit ? 'LH' : 'SWEEP'} />
          <AlltraCandle x={192} w={24} o={66} h={60} l={108} c={96} bull={false} label="SHIFT" />
          <AlltraCandle
            x={286}
            w={26}
            o={testOpenY}
            h={testWickHigh}
            l={testWickLow}
            c={effectiveBodyCloseY}
            bull={dragBull}
            accentRed={dragAccentRed}
            label="C4 (DRAG)"
            labelColor="var(--cmp-link)"
            highlightStroke="var(--cmp-ink)"
          />
          <line x1={312} y1={effectiveBodyCloseY} x2={394} y2={effectiveBodyCloseY} stroke="var(--cmp-link)" strokeWidth={1.25} strokeDasharray="3 3" />
          <circle cx={312} cy={effectiveBodyCloseY} r={3.5} fill="var(--cmp-link)" />
          <line x1={312} y1={effectiveBodyCloseY} x2={458} y2={projEndY} stroke={projColor} strokeWidth={1.75} strokeDasharray="4 4" />
          <text x={404} y={projEndY - 6} fill={stateKey === 'flip' ? 'var(--cmp-red-ink)' : 'var(--cmp-bull-ink)'} fontSize={9.5} fontFamily={SVG_FONT_MONO}>
            {t(activeState.projectionLabel)}
          </text>
        </>
      );
    }

    // 4. SMT Divergence (Two Correlated Panes: NQ vs ES)
    if (schematic === 'divergence') {
      return (
        <>
          {/* Top Pane: NQ sweeps high */}
          <line x1={36} y1={108} x2={524} y2={108} stroke="var(--cmp-divider)" strokeWidth={1.5} />
          <text x={40} y={34} fill="var(--cmp-ink-2)" fontSize={9.5} fontFamily={SVG_FONT_MONO}>
            {t('NQ=F · SWEEPS HIGH')}
          </text>
          <line x1={44} y1={52} x2={516} y2={52} stroke="var(--cmp-orange)" strokeWidth={1} strokeDasharray="4 4" />
          <AlltraCandle x={72} w={20} o={92} h={54} l={96} c={58} bull labelY={104} />
          <AlltraCandle x={136} w={20} o={58} h={54} l={84} c={80} bull={false} labelY={104} />
          <AlltraCandle x={200} w={20} o={80} h={34} l={84} c={44} bull label="HH" labelY={104} />

          {/* Bottom Pane: ES fails to sweep */}
          <text x={40} y={124} fill="var(--cmp-ink-2)" fontSize={9.5} fontFamily={SVG_FONT_MONO}>
            {t('ES=F · FAILS TO SWEEP (SMT)')}
          </text>
          <line x1={44} y1={134} x2={516} y2={134} stroke="var(--cmp-divider)" strokeWidth={1} strokeDasharray="4 4" />
          <AlltraCandle x={72} w={20} o={184} h={136} l={188} c={140} bull labelY={205} />
          <AlltraCandle x={136} w={20} o={140} h={138} l={174} c={168} bull={false} labelY={205} />
          <AlltraCandle x={200} w={20} o={168} h={146} l={172} c={152} bull label="LH" labelY={205} />

          {/* Interactive Confirmation Candle */}
          <AlltraCandle
            x={298}
            w={26}
            o={testOpenY}
            h={testWickHigh}
            l={testWickLow}
            c={effectiveBodyCloseY}
            bull={dragBull}
            accentRed={dragAccentRed}
            label="C4 (DRAG)"
            labelColor="var(--cmp-link)"
            highlightStroke="var(--cmp-ink)"
          />
          <line x1={324} y1={effectiveBodyCloseY} x2={466} y2={projEndY} stroke={projColor} strokeWidth={1.75} strokeDasharray="4 4" />
          <text x={404} y={projEndY - 6} fill={stateKey === 'flip' ? 'var(--cmp-red-ink)' : 'var(--cmp-bull-ink)'} fontSize={9.5} fontFamily={SVG_FONT_MONO}>
            {t(activeState.projectionLabel)}
          </text>
        </>
      );
    }

    // 5. Liquidity Sweep vs Run / BSL vs SSL / IRL vs ERL
    if (schematic === 'sweep_vs_breakout' || schematic === 'bsl_vs_ssl' || schematic === 'irl_vs_erl') {
      return (
        <>
          <rect x={44} y={zoneTop} width={472} height={zoneBottom - zoneTop} fill={bandFill} shapeRendering="crispEdges" />
          {showMidLine && (
            <>
              <line x1={44} y1={zoneMid} x2={516} y2={zoneMid} stroke="var(--cmp-yellow)" strokeWidth={1.25} strokeDasharray="4 4" />
              <text x={446} y={zoneMid - 5} fill="var(--cmp-ink-2)" fontSize={9.5} fontFamily={SVG_FONT_MONO}>
                {t(cfg.midLabel)}
              </text>
            </>
          )}
          <AlltraCandle x={62} w={22} o={138} h={102} l={144} c={108} bull label="EQH1" />
          <AlltraCandle x={118} w={22} o={108} h={104} l={148} c={142} bull={false} />
          <AlltraCandle x={174} w={22} o={142} h={102} l={148} c={108} bull label="EQH2" />
          <AlltraCandle
            x={286}
            w={26}
            o={testOpenY}
            h={testWickHigh}
            l={testWickLow}
            c={effectiveBodyCloseY}
            bull={dragBull}
            accentRed={dragAccentRed}
            label="RAID (DRAG)"
            labelColor="var(--cmp-link)"
            highlightStroke="var(--cmp-ink)"
          />
          <line x1={312} y1={effectiveBodyCloseY} x2={394} y2={effectiveBodyCloseY} stroke="var(--cmp-link)" strokeWidth={1.25} strokeDasharray="3 3" />
          <circle cx={312} cy={effectiveBodyCloseY} r={3.5} fill="var(--cmp-link)" />
          <line x1={312} y1={effectiveBodyCloseY} x2={458} y2={projEndY} stroke={projColor} strokeWidth={1.75} strokeDasharray="4 4" />
          <text x={402} y={projEndY - 6} fill={stateKey === 'flip' ? 'var(--cmp-red-ink)' : 'var(--cmp-bull-ink)'} fontSize={9.5} fontFamily={SVG_FONT_MONO}>
            {t(activeState.projectionLabel)}
          </text>
        </>
      );
    }

    // 6. Session Windows / CRT vs AMD / Model vs Window (3-Zone Time Ribbon)
    if (schematic === 'session_windows' || schematic === 'crt_vs_amd' || schematic === 'model_vs_window') {
      return (
        <>
          <rect x={44} y={38} width={140} height={148} fill="var(--cmp-bull-soft)" opacity={0.45} shapeRendering="crispEdges" />
          <rect x={184} y={38} width={156} height={148} fill="var(--cmp-orange-soft)" opacity={0.45} shapeRendering="crispEdges" />
          <rect x={340} y={38} width={176} height={148} fill={bandFill} opacity={0.45} shapeRendering="crispEdges" />
          <text x={54} y={52} fill="var(--cmp-ink-2)" fontSize={9.5} fontFamily={SVG_FONT_MONO}>
            {t('ASIA / Q1')}
          </text>
          <text x={194} y={52} fill="var(--cmp-orange-ink)" fontSize={9.5} fontFamily={SVG_FONT_MONO}>
            {t('LONDON / Q2')}
          </text>
          <text x={350} y={52} fill="var(--cmp-bull-ink)" fontSize={9.5} fontFamily={SVG_FONT_MONO}>
            {t('NY AM / Q3')}
          </text>
          {showMidLine && (
            <>
              <line x1={44} y1={zoneMid} x2={516} y2={zoneMid} stroke="var(--cmp-yellow)" strokeWidth={1.25} strokeDasharray="4 4" />
              <text x={440} y={zoneMid - 5} fill="var(--cmp-ink-2)" fontSize={9.5} fontFamily={SVG_FONT_MONO}>
                {t(cfg.midLabel)}
              </text>
            </>
          )}
          <AlltraCandle x={72} w={20} o={112} h={96} l={124} c={102} bull label="BOX" />
          <AlltraCandle x={122} w={20} o={102} h={98} l={126} c={118} bull={false} />
          <AlltraCandle x={212} w={20} o={118} h={110} l={156} c={144} bull={false} label="JUDAS" />
          <AlltraCandle
            x={286}
            w={26}
            o={testOpenY}
            h={testWickHigh}
            l={testWickLow}
            c={effectiveBodyCloseY}
            bull={dragBull}
            accentRed={dragAccentRed}
            label="C4 (DRAG)"
            labelColor="var(--cmp-link)"
            highlightStroke="var(--cmp-ink)"
          />
          <line x1={312} y1={effectiveBodyCloseY} x2={466} y2={projEndY} stroke={projColor} strokeWidth={1.75} strokeDasharray="4 4" />
          <text x={402} y={projEndY - 6} fill={stateKey === 'flip' ? 'var(--cmp-red-ink)' : 'var(--cmp-bull-ink)'} fontSize={9.5} fontFamily={SVG_FONT_MONO}>
            {t(activeState.projectionLabel)}
          </text>
        </>
      );
    }

    // 7. OTE / Std Dev vs DOL / Scalp vs OSOK / Markets & Trade Management
    if (schematic === 'ote_vs_fvg' || schematic === 'scalp_vs_osok' || schematic === 'market_profiles' || schematic === 'trade_management') {
      return (
        <>
          <rect x={44} y={zoneTop} width={472} height={zoneBottom - zoneTop} fill={bandFill} shapeRendering="crispEdges" />
          <line x1={44} y1={48} x2={516} y2={48} stroke="var(--cmp-bull)" strokeWidth={1} strokeDasharray="4 4" />
          <text x={410} y={43} fill="var(--cmp-bull-ink)" fontSize={9.5} fontFamily={SVG_FONT_MONO}>
            {t('TARGET (ERL / 1:3R)')}
          </text>
          {showMidLine && (
            <>
              <line x1={44} y1={zoneMid} x2={516} y2={zoneMid} stroke="var(--cmp-yellow)" strokeWidth={1.25} strokeDasharray="4 4" />
              <text x={446} y={zoneMid - 5} fill="var(--cmp-ink-2)" fontSize={9.5} fontFamily={SVG_FONT_MONO}>
                {t(cfg.midLabel)}
              </text>
            </>
          )}
          <AlltraCandle x={66} w={22} o={168} h={118} l={174} c={124} bull label="LEG 1" />
          <AlltraCandle x={128} w={22} o={124} h={52} l={128} c={58} bull label="HIGH" />
          <AlltraCandle x={192} w={22} o={58} h={54} l={98} c={92} bull={false} label="PULL" />
          <AlltraCandle
            x={286}
            w={26}
            o={testOpenY}
            h={testWickHigh}
            l={testWickLow}
            c={effectiveBodyCloseY}
            bull={dragBull}
            accentRed={dragAccentRed}
            label="C4 (DRAG)"
            labelColor="var(--cmp-link)"
            highlightStroke="var(--cmp-ink)"
          />
          <line x1={312} y1={effectiveBodyCloseY} x2={394} y2={effectiveBodyCloseY} stroke="var(--cmp-link)" strokeWidth={1.25} strokeDasharray="3 3" />
          <circle cx={312} cy={effectiveBodyCloseY} r={3.5} fill="var(--cmp-link)" />
          <line x1={312} y1={effectiveBodyCloseY} x2={458} y2={projEndY} stroke={projColor} strokeWidth={1.75} strokeDasharray="4 4" />
          <text x={404} y={projEndY - 6} fill={stateKey === 'flip' ? 'var(--cmp-red-ink)' : 'var(--cmp-bull-ink)'} fontSize={9.5} fontFamily={SVG_FONT_MONO}>
            {t(activeState.projectionLabel)}
          </text>
        </>
      );
    }

    // 8. Opening Gap / BPR / Imbalance (NDOG/NWOG/BPR/FVG)
    return (
      <>
        <rect x={44} y={zoneTop} width={472} height={zoneBottom - zoneTop} fill={bandFill} shapeRendering="crispEdges" />
        <line x1={44} y1={zoneTop} x2={516} y2={zoneTop} stroke="var(--cmp-divider)" strokeWidth={1} />
        <line x1={44} y1={zoneBottom} x2={516} y2={zoneBottom} stroke="var(--cmp-divider)" strokeWidth={1} />
        <text x={402} y={zoneTop - 5} fill="var(--cmp-bull-ink)" fontSize={9.5} fontFamily={SVG_FONT_MONO}>
          {t(cfg.zoneLabel)}
        </text>
        {showMidLine && (
          <>
            <line x1={44} y1={zoneMid} x2={516} y2={zoneMid} stroke="var(--cmp-yellow)" strokeWidth={1.25} strokeDasharray="4 4" />
            <text x={464} y={zoneMid - 5} fill="var(--cmp-ink-2)" fontSize={9.5} fontFamily={SVG_FONT_MONO}>
              {t(cfg.midLabel)}
            </text>
          </>
        )}
        {isBull ? (
          <>
            <AlltraCandle x={66} w={24} o={168} h={124} l={176} c={128} bull label="C1" />
            <AlltraCandle x={130} w={24} o={128} h={52} l={134} c={56} bull label="C2" />
            <AlltraCandle x={194} w={24} o={60} h={42} l={86} c={48} bull label="C3" />
          </>
        ) : (
          <>
            <AlltraCandle x={66} w={24} o={46} h={40} l={88} c={84} bull={false} label="C1" />
            <AlltraCandle x={130} w={24} o={84} h={78} l={164} c={158} bull={false} label="C2" />
            <AlltraCandle x={194} w={24} o={154} h={126} l={172} c={166} bull={false} label="C3" />
          </>
        )}
        <AlltraCandle
          x={286}
          w={26}
          o={testOpenY}
          h={testWickHigh}
          l={testWickLow}
          c={effectiveBodyCloseY}
          bull={dragBull}
          accentRed={dragAccentRed}
          label="C4 (DRAG)"
          labelColor="var(--cmp-link)"
          highlightStroke="var(--cmp-ink)"
        />
        <line x1={312} y1={effectiveBodyCloseY} x2={394} y2={effectiveBodyCloseY} stroke="var(--cmp-link)" strokeWidth={1.25} strokeDasharray="3 3" />
        <circle cx={312} cy={effectiveBodyCloseY} r={3.5} fill="var(--cmp-link)" />
        <line x1={312} y1={effectiveBodyCloseY} x2={456} y2={projEndY} stroke={projColor} strokeWidth={1.75} strokeDasharray="4 4" />
        <text x={418} y={projEndY - 6} fill={stateKey === 'flip' ? 'var(--cmp-red-ink)' : 'var(--cmp-bull-ink)'} fontSize={9.5} fontFamily={SVG_FONT_MONO}>
          {t(activeState.projectionLabel)}
        </text>
      </>
    );
  };

  return (
    <figure id="microstructure-lab" className="cmp-card p-5 sm:p-6 space-y-5">
      {/* Lab Top Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div
            className="text-[0.6875rem] uppercase tracking-[0.08em] font-medium"
            style={{ color: 'var(--cmp-ink-3)' }}
          >
            {t('Interactive Microstructure Lab')}
          </div>
          <h3 className="cmp-h2 text-lg sm:text-xl">{t(cfg.labTitle)}</h3>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className="cmp-seg-track"
            data-index={mode === 'interactive' ? '0' : '1'}
            role="group"
            aria-label={t('Lab view mode')}
          >
            <span className="cmp-seg-thumb" aria-hidden="true" />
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

          <button
            type="button"
            className="cmp-pill"
            onClick={() => setBias((b) => (b === 'bullish' ? 'bearish' : 'bullish'))}
          >
            {isBull ? t('Bullish Context') : t('Bearish Context')}
          </button>
          <button
            type="button"
            className="cmp-pill"
            aria-pressed={showMidLine}
            onClick={() => setShowMidLine((v) => !v)}
          >
            {t(cfg.midToggleLabel)}
          </button>
        </div>
      </div>

      {mode === 'interactive' ? (
        <div key={`interactive-${comparison.id}`} className="cmp-tab-panel grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Chart Canvas Stage */}
          <div className="lg:col-span-8 cmp-chart-well p-4 space-y-3.5">
            <div
              className="flex flex-wrap items-center justify-between gap-2 text-[0.6875rem] uppercase tracking-[0.06em] font-medium"
              style={{ color: 'var(--cmp-ink-3)' }}
            >
              <span>{t(cfg.chartTag)}</span>
              <span>{t('DRAG VERTICALLY ON CHART OR SCRUB BELOW')}</span>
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

              {[44, 84, 124, 164].map((gy) => (
                <line
                  key={gy}
                  x1={24}
                  y1={gy}
                  x2={536}
                  y2={gy}
                  stroke="var(--cmp-divider)"
                  strokeWidth={1}
                />
              ))}

              {renderInteractiveScene()}
            </svg>

            {/* Thin Range Slider & Live Readout Row */}
            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <label htmlFor="cmp-lab-slider" style={{ color: 'var(--cmp-ink-2)' }}>
                  {t(cfg.sliderLabel)}
                </label>
                <span className="font-semibold cmp-tabular" style={{ color: 'var(--cmp-ink)' }}>
                  {probeLevel}% · {t(activeState.readoutLabel)}
                </span>
              </div>

              <input
                id="cmp-lab-slider"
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

          {/* Right Column: Split into 2 Separate 14px Inset Cards */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <div className="cmp-inset p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-[0.6875rem] uppercase tracking-[0.06em] font-medium"
                    style={{ color: 'var(--cmp-ink-3)' }}
                  >
                    {t('Live Structural State')}
                  </span>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[0.6875rem] font-semibold cmp-tabular ${activeState.cls}`}
                  >
                    {t(activeState.badge)}
                  </span>
                </div>

                <h4 className="text-base font-semibold leading-snug" style={{ color: 'var(--cmp-ink)' }}>
                  {t(activeState.verdictTitle)}
                </h4>
                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--cmp-ink-2)' }}>
                  {t(activeState.detail)}
                </p>
              </div>

              <div className="pt-3 border-t cmp-divider space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span style={{ color: 'var(--cmp-ink-3)' }}>{t(cfg.row1Label)}</span>
                  <span className="font-semibold cmp-tabular" style={{ color: 'var(--cmp-ink)' }}>
                    {t(activeState.row1Value)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span style={{ color: 'var(--cmp-ink-3)' }}>{t(cfg.row2Label)}</span>
                  <span
                    className="font-semibold cmp-tabular"
                    style={{
                      color:
                        stateKey === 'flip'
                          ? 'var(--cmp-red-ink)'
                          : stateKey === 'wick'
                            ? 'var(--cmp-orange-ink)'
                            : 'var(--cmp-bull-ink)',
                    }}
                  >
                    {t(activeState.row2Value)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span style={{ color: 'var(--cmp-ink-3)' }}>{t(cfg.row3Label)}</span>
                  <span className="font-semibold cmp-tabular" style={{ color: 'var(--cmp-ink)' }}>
                    {t(activeState.row3Value)}
                  </span>
                </div>
              </div>
            </div>

            <div className="cmp-inset p-4 sm:p-5 space-y-1.5">
              <div
                className="text-[0.6875rem] uppercase tracking-[0.06em] font-medium"
                style={{ color: 'var(--cmp-ink-3)' }}
              >
                {t('Key Invalidation Rule')}
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--cmp-ink-2)' }}>
                {t(activeState.invalidationRule)}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div key={`side-by-side-${comparison.id}`} className="cmp-tab-panel grid grid-cols-1 md:grid-cols-2 gap-4">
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
        {t(
          'Synthetic Alltra-style schematic for educational structure study. Switch to Side-by-Side to inspect Concept A and Concept B plates simultaneously.',
        )}
      </figcaption>
    </figure>
  );
};
