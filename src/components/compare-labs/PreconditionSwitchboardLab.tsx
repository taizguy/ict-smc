import React, { useState } from 'react';
import type { ConceptComparison } from '../../types';
import { useTranslation } from '../../i18n/TranslationProvider';
import {
  type BiasContext,
  type LabViewMode,
  LabHeader,
  SharpCandle,
  SbsCandles,
  SbsSvg,
  SbsText,
  SideBySideFrame,
  StateReadoutColumn,
  SVG_FONT_MONO,
} from './labPrimitives';

export const PreconditionSwitchboardLab: React.FC<{ comparison: ConceptComparison }> = ({ comparison }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<LabViewMode>('interactive');
  const [bias, setBias] = useState<BiasContext>('bullish');
  const isBull = bias === 'bullish';
  const isUnicornMode = comparison.id === 'unicorn_vs_2022_model' || comparison.id === 'obsidian_vs_bread_and_butter';

  const [priorSweep, setPriorSweep] = useState(comparison.id === 'ob_vs_breaker' || isUnicornMode);
  const [bodyClose, setBodyClose] = useState(comparison.id !== 'ob_vs_mitigation');
  const [fvgOverlap, setFvgOverlap] = useState(comparison.id === 'unicorn_vs_2022_model');
  const [wickDominant, setWickDominant] = useState(comparison.id === 'breaker_vs_mitigation_vs_rejection');

  const mkSw = (
    badge: string,
    tone: 'bull' | 'orange' | 'red',
    title: string,
    detail: string,
    r1: string,
    r2: string,
    r3: string,
    rule: string,
  ) => ({ badge, cls: `cmp-status-${tone}`, tone, title, detail, r1, r2, r3, rule });

  const classify = () => {
    if (isUnicornMode) {
      if (priorSweep && bodyClose && fvgOverlap) return mkSw('UNICORN MODEL', 'bull', 'Breaker + Overlapping FVG Confluence', 'Prior sweep failed into a Breaker Block directly overlapping a displacement FVG.', 'Swept External Pool', 'Breaker + FVG Aligned', 'High-Confluence Entry', 'Both the Breaker Block and overlapping FVG must align inside the same displacement leg.');
      if (priorSweep && bodyClose) return mkSw('ICT 2022 MODEL', 'orange', 'Sweep + MSS + FVG (No Breaker Overlap)', 'Liquidity sweep and displacement shift occurred, but no Breaker overlaps the FVG.', 'Swept External Pool', 'FVG Only (No Breaker)', 'Standard 2022 Entry', 'Do not label a standard 2022 Model setup as a Unicorn without an overlapping Breaker Block.');
      return mkSw('INCOMPLETE SETUP', 'red', 'Missing Sweep or Body Shift', 'Without both a liquidity sweep and decisive displacement close, model preconditions fail.', priorSweep ? 'Swept' : 'No Sweep', bodyClose ? 'Closed Through' : 'No Body Close', 'Stand Down', 'Wait for both a liquidity sweep and a decisive displacement body close before entry.');
    }
    if (wickDominant && !bodyClose) return mkSw('REJECTION BLOCK', 'orange', 'Long-Wick Rejection Extreme Active', 'Long wicks rejected the extreme while candle bodies closed inside the swing.', 'Wick > 50% of Bar', 'Bodies Held Inside', 'Wick-Extreme Zone', 'Mark the Rejection Block from the candle body open/close to the wick extreme.');
    if (priorSweep && bodyClose) return mkSw('BREAKER BLOCK', 'red', 'Swept OB Overrun → Breaker Flipped', 'The block swept liquidity first, then failed with a body close through—flipping polarity.', 'Prior Sweep Confirmed', 'Body Closed Through', fvgOverlap ? 'Breaker + FVG (Unicorn)' : 'Opposing Breaker Retest', 'A true Breaker Block requires a liquidity sweep (HH or LL) prior to being violated.');
    if (!priorSweep && bodyClose) return mkSw('MITIGATION BLOCK', 'orange', 'Failure Swing (No Sweep) → Mitigation', 'Price failed to sweep the prior high/low before breaking through—exhaustion mitigation.', 'No Sweep (Failure Swing)', 'Body Closed Through', 'Mitigation Retest', 'If no liquidity sweep occurred before the block failed, classify it as a Mitigation Block, not a Breaker.');
    return mkSw('ACTIVE ORDER BLOCK', 'bull', 'Original Order Block Defended', 'The origin candle remains intact with no opposing body close through its boundary.', priorSweep ? 'Post-Sweep Origin' : 'Trend Origin', 'Zone Defended', fvgOverlap ? 'OB + FVG Propulsion' : 'Original Trend Hold', 'An Order Block maintains its original support/resistance role until a body closes beyond it.');
  };

  const state = classify();

  const toggles = [
    { label: 'Prior Liquidity Sweep', active: priorSweep, toggle: () => setPriorSweep((v) => !v) },
    { label: 'Body Close Through', active: bodyClose, toggle: () => setBodyClose((v) => !v) },
    { label: 'FVG Overlap', active: fvgOverlap, toggle: () => setFvgOverlap((v) => !v) },
    { label: 'Wick > 50%', active: wickDominant, toggle: () => setWickDominant((v) => !v) },
  ];

  return (
    <>
      <LabHeader
        title="Test Structural Preconditions Live"
        mode={mode}
        setMode={setMode}
        extraControls={
          <button type="button" className="cmp-pill" onClick={() => setBias((b) => (b === 'bullish' ? 'bearish' : 'bullish'))}>
            {isBull ? t('Bullish Context') : t('Bearish Context')}
          </button>
        }
      />

      {mode === 'interactive' ? (
        <div key={`sw-${comparison.id}`} className="cmp-tab-panel grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 cmp-chart-well p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[0.6875rem] uppercase tracking-[0.06em] font-medium" style={{ color: 'var(--cmp-ink-3)' }}>
              <span>{t('PRECONDITION SWITCHBOARD · 0PX SHARP SVG')}</span>
              <span>{t('TOGGLE CONDITIONS BELOW TO MORPH STRUCTURE')}</span>
            </div>

            <SbsSvg w={560} h={220} label={t('Precondition switchboard schematic')}>
              {[44, 84, 124, 164].map((gy) => (
                <line key={gy} x1={24} y1={gy} x2={536} y2={gy} stroke="var(--cmp-divider)" />
              ))}

              {/* Old High / Liquidity Reference */}
              <line x1={44} y1={56} x2={516} y2={56} stroke="var(--cmp-orange)" strokeWidth={1.25} strokeDasharray="4 4" />
              <SbsText x={386} y={50} fill="var(--cmp-orange-ink)">{t(priorSweep ? 'PRIOR HIGH (SWEPT)' : 'PRIOR HIGH (UNSWEPT)')}</SbsText>

              {/* Block Zone */}
              <rect x={56} y={92} width={444} height={36} fill={bodyClose ? 'var(--cmp-red-soft)' : 'var(--cmp-bull-soft)'} />
              <SbsText x={392} y={88} fill={bodyClose ? 'var(--cmp-red-ink)' : 'var(--cmp-bull-ink)'}>
                {t(bodyClose ? (priorSweep ? 'BREAKER ZONE' : 'MITIGATION ZONE') : 'ORDER BLOCK ZONE')}
              </SbsText>

              {/* Optional FVG Overlap */}
              {fvgOverlap && (
                <>
                  <rect x={210} y={98} width={280} height={24} fill="var(--cmp-orange-soft)" />
                  <SbsText x={402} y={114} fill="var(--cmp-orange-ink)">{t('FVG OVERLAP')}</SbsText>
                </>
              )}

              {([
                [68, 22, 98, 56, 104, 62, true, false, 'H1'],
                [126, 22, 92, 86, 132, 126, false, false, 'OB'],
                [186, 22, 122, priorSweep ? (wickDominant ? 28 : 40) : 72, 126, priorSweep ? (wickDominant ? 66 : 46) : 78, true, false, priorSweep ? 'SWEEP' : 'LH'],
                [258, 24, 84, 78, bodyClose ? 168 : 132, bodyClose ? 158 : 110, false, bodyClose, bodyClose ? 'BREAK' : 'HOLD'],
                [332, 24, bodyClose ? 156 : 110, bodyClose ? 94 : 62, bodyClose ? 160 : 114, bodyClose ? 106 : 68, true, false, 'RETEST'],
              ] as const).map(([x, w, o, h, l, c, b, red, lbl]) => (
                <SharpCandle key={lbl} x={x} w={w} o={o} h={h} l={l} c={c} bull={b} accentRed={red} label={lbl} />
              ))}
              <line x1={356} y1={bodyClose ? 106 : 68} x2={472} y2={bodyClose ? 174 : 38} stroke={bodyClose ? 'var(--cmp-red)' : 'var(--cmp-bull)'} strokeWidth={1.75} strokeDasharray="4 4" />
            </SbsSvg>

            <div className="flex flex-wrap gap-2 pt-1">
              {toggles.map((tg) => (
                <button
                  key={tg.label}
                  type="button"
                  className="cmp-pill"
                  aria-pressed={tg.active}
                  onClick={tg.toggle}
                >
                  {t(tg.label)}: {tg.active ? t('ON') : t('OFF')}
                </button>
              ))}
            </div>
          </div>

          <StateReadoutColumn
            badge={state.badge}
            badgeClass={state.cls}
            verdictTitle={state.title}
            detail={state.detail}
            rows={[
              { label: 'Liquidity Precondition', value: state.r1 },
              { label: 'Structural Result', value: state.r2, tone: state.tone },
              { label: 'Setup Classification', value: state.r3 },
            ]}
            invalidationRule={state.rule}
          />
        </div>
      ) : (
        <SwitchboardSideBySide comparison={comparison} isBull={isBull} />
      )}
    </>
  );
};

function SwitchboardSideBySide({ comparison, isBull }: { comparison: ConceptComparison; isBull: boolean }) {
  const { t } = useTranslation();
  const my = (y: number) => (isBull ? y : 164 - y);
  const mc = (b: boolean) => (isBull ? b : !b);
  const id = comparison.id;
  const isMitigation = id === 'ob_vs_mitigation';
  const isRejection = id === 'breaker_vs_mitigation_vs_rejection';
  const isUnicorn = id === 'unicorn_vs_2022_model';

  const badgeA = isUnicorn ? 'SWEEP + FVG' : isRejection ? '$$$ SWEEP' : 'ORIGIN OB';
  const badgeB = isUnicorn ? 'BREAKER + FVG' : isMitigation ? 'NO SWEEP' : isRejection ? 'WICK > 50%' : '$$$ SWEEP';

  const leftSvg = (
    <SbsSvg label={t(comparison.conceptA.name)}>
      {isRejection ? (
        <>
          <line x1={24} y1={my(46)} x2={296} y2={my(46)} stroke="var(--cmp-orange)" strokeWidth={1.2} strokeDasharray="4 4" />
          <rect x={36} y={72} width={248} height={26} fill="var(--cmp-bull-soft)" />
          <SbsCandles my={my} mc={mc} items={[[46,100,70,104,74,true],[92,74,32,78,42,true],[140,66,60,128,122,false],[196,120,82,126,136,false,isBull]]} />
          <SbsText>{t('BREAKER · $$$ SWEEP')}</SbsText>
          <SbsText x={228} y={my(46) - 5} fill="var(--cmp-orange-ink)" size={8.5}>$$$ SWEEP</SbsText>
        </>
      ) : (
        <>
          <rect x={36} y={isBull ? 86 : 50} width={248} height={28} fill="var(--cmp-bull-soft)" />
          <SbsCandles my={my} mc={mc} items={[[48,88,82,118,112,false],[92,112,40,116,46,true],[138,50,46,94,88,false],[184,88,28,92,32,true]]} />
          <SbsText>{t(isUnicorn ? '2022 · SWEEP + MSS + FVG' : 'ORDER BLOCK · ORIGIN')}</SbsText>
        </>
      )}
    </SbsSvg>
  );

  const rightSvg = (
    <SbsSvg label={t(comparison.conceptB.name)}>
      {isRejection ? (
        <>
          <rect x={36} y={isBull ? 106 : 20} width={248} height={38} fill="var(--cmp-red-soft)" />
          <SbsCandles my={my} mc={mc} items={[[56,74,66,112,106,false],[116,106,98,148,108,true,!isBull],[182,108,42,114,46,true]]} />
          <SbsText>{t('REJECTION · LONG WICK > 50%')}</SbsText>
        </>
      ) : (
        <>
          <line x1={24} y1={my(48)} x2={296} y2={my(48)} stroke="var(--cmp-orange)" strokeWidth={1.2} strokeDasharray="4 4" />
          <rect x={36} y={72} width={248} height={26} fill="var(--cmp-red-soft)" />
          {isUnicorn && <rect x={36} y={78} width={248} height={14} fill="var(--cmp-bull-soft)" />}
          <SbsCandles my={my} mc={mc} items={[[46,100,70,104,74,true],[88,74,isMitigation?58:30,78,isMitigation?64:40,true],[132,64,58,128,122,false,isBull],[178,120,80,124,90,true,!isBull],[222,90,86,138,134,false,isBull]]} />
          <SbsText>{t(isUnicorn ? 'UNICORN · BREAKER + FVG' : isMitigation ? 'MITIGATION · NO SWEEP' : 'BREAKER · $$$ SWEEP')}</SbsText>
          <SbsText x={230} y={my(48) - 5} fill="var(--cmp-orange-ink)" size={8.5}>{t(isMitigation ? 'NO SWEEP' : '$$$ SWEEP')}</SbsText>
        </>
      )}
    </SbsSvg>
  );

  return (
    <SideBySideFrame
      animKey={`sw-sbs-${id}-${isBull ? 'b' : 's'}`}
      comparison={comparison}
      badgeA={badgeA}
      badgeB={badgeB}
      leftVisual={leftSvg}
      rightVisual={rightSvg}
    />
  );
}

export default PreconditionSwitchboardLab;
