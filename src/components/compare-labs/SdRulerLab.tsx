import React, { useState } from 'react';
import type { ConceptComparison } from '../../types';
import { useTranslation } from '../../i18n/TranslationProvider';
import {
  type BiasContext,
  type LabViewMode,
  LabHeader,
  SharpCandle,
  SbsSvg,
  SbsText,
  SideBySideFrame,
  StateReadoutColumn,
  SVG_FONT_MONO,
} from './labPrimitives';

export const SdRulerLab: React.FC<{ comparison: ConceptComparison }> = ({ comparison }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<LabViewMode>('interactive');
  const [bias, setBias] = useState<BiasContext>('bullish');
  const isBull = bias === 'bullish';
  // Manipulation leg height in points (20..60)
  const [legHeight, setLegHeight] = useState(38);

  const baseY = 176;
  const manipTopY = baseY - legHeight; // e.g. 138 when legHeight=38
  const sd1 = baseY - legHeight * 1.0;
  const sd2 = Math.max(24, baseY - legHeight * 2.0);
  const sd25 = Math.max(18, baseY - legHeight * 2.5);
  const dolY = 82; // Resting PDH / EQH pool

  const sd2Overlap = Math.abs(sd2 - dolY) <= 12;
  const sd25Overlap = Math.abs(sd25 - dolY) <= 12;
  const hasConfluence = sd2Overlap || sd25Overlap;

  const mkSd = (badge: string, tone: 'bull' | 'orange' | 'red', title: string, detail: string, r2: string, r3: string, rule: string) => ({
    badge, cls: `cmp-status-${tone}`, tone, title, detail, r1: `${legHeight} pts Manipulation`, r2, r3, rule,
  });

  const state = hasConfluence
    ? mkSd('CONFLUENCE SWEET SPOT', 'bull', sd2Overlap ? '-2.0 SD Aligns Directly With DOL' : '-2.5 SD Aligns Directly With DOL', 'Mathematical Standard Deviation projection overlaps the resting PDH / EQH Draw on Liquidity.', sd2Overlap ? '-2.0 SD = PDH / EQH' : '-2.5 SD = PDH / EQH', 'High-Conviction Take Profit', 'Standard Deviation targets are strongest when -2.0 or -2.5 SD sits directly on an unviolated DOL.')
    : sd2 < dolY - 12
      ? mkSd('OVER-EXTENDED SD', 'red', '-2.0 SD Projects Past Resting DOL', 'The resting PDH / EQH sits closer than -2.0 SD; avoid holding blindly past the primary DOL.', 'DOL Reached Before -2.0 SD', 'Scale Out at DOL First', 'Always prioritize the actual Draw on Liquidity over holding blindly for a -2.5 or -4.0 SD extension.')
      : mkSd('SHORT OF DOL', 'orange', '-2.0 SD Falls Short of Resting DOL', 'The manipulation leg is shallow; price may pause at -2.0 SD before reaching the outer DOL.', '-2.5 SD Approaches DOL', 'Take Partial at -2.0 SD', 'Anchor projections strictly to the manipulation swing that swept liquidity.');

  return (
    <>
      <LabHeader
        title="Project Manipulation Leg SD vs. Resting DOL"
        mode={mode}
        setMode={setMode}
        extraControls={
          <button type="button" className="cmp-pill" onClick={() => setBias((b) => (b === 'bullish' ? 'bearish' : 'bullish'))}>
            {isBull ? t('Bullish Context') : t('Bearish Context')}
          </button>
        }
      />

      {mode === 'interactive' ? (
        <div key="sd-ruler" className="cmp-tab-panel grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 cmp-chart-well p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[0.6875rem] uppercase tracking-[0.06em] font-medium" style={{ color: 'var(--cmp-ink-3)' }}>
              <span>{t('SD PROJECTION RULER · 0PX SHARP SVG')}</span>
              <span className="cmp-tabular">{t('Leg')}: {legHeight} pts</span>
            </div>

            <SbsSvg w={560} h={220} label={t('Standard deviation projection ruler chart')}>
              {[44, 82, 124, 164].map((gy) => (
                <line key={gy} x1={24} y1={gy} x2={536} y2={gy} stroke="var(--cmp-divider)" />
              ))}
              <line x1={36} y1={dolY} x2={524} y2={dolY} stroke="var(--cmp-bull)" strokeWidth={1.5} strokeDasharray="5 3" />
              <SbsText x={386} y={dolY - 6} fill="var(--cmp-bull-ink)">{t('RESTING DOL (PDH / EQH)')}</SbsText>
              {hasConfluence && <rect x={36} y={dolY - 10} width={488} height={20} fill="var(--cmp-bull-soft)" />}
              <rect x={76} y={manipTopY} width={96} height={legHeight} fill="var(--cmp-orange-soft)" />
              <SharpCandle x={88} w={20} o={manipTopY + 4} h={manipTopY} l={baseY} c={baseY - 4} bull={false} label="MANIP" labelY={198} />
              <SharpCandle x={136} w={20} o={baseY - 4} h={manipTopY + 2} l={baseY} c={manipTopY + 6} bull label="SHIFT" labelY={198} />
              {[
                [sd1, 'var(--cmp-ink-3)', 1, '3 3', '-1.0 SD'],
                [sd2, 'var(--cmp-link)', 1.5, '4 4', '-2.0 SD'],
                [sd25, 'var(--cmp-orange)', 1.25, '4 4', '-2.5 SD'],
              ].map(([y, col, sw, da, lbl]) => (
                <g key={String(lbl)}>
                  <line x1={196} y1={Number(y)} x2={516} y2={Number(y)} stroke={String(col)} strokeWidth={Number(sw)} strokeDasharray={String(da)} />
                  <SbsText x={200} y={Number(y) - 4} fill={String(col)} size={8.5}>{lbl}</SbsText>
                </g>
              ))}
            </SbsSvg>

            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <label htmlFor="cmp-sd-slider" style={{ color: 'var(--cmp-ink-2)' }}>{t('Adjust Manipulation Leg Height')}</label>
                <span className="font-semibold cmp-tabular" style={{ color: 'var(--cmp-ink)' }}>
                  {legHeight} pts · {hasConfluence ? t('DOL Confluence') : t('Adjust to Align')}
                </span>
              </div>
              <input
                id="cmp-sd-slider"
                type="range"
                min={20}
                max={60}
                value={legHeight}
                onChange={(e) => setLegHeight(Number(e.target.value))}
                className="cmp-slider"
              />
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Shallow Leg (26 pts)', val: 26 },
                  { label: '-2.5 SD Overlap (38 pts)', val: 38 },
                  { label: '-2.0 SD Overlap (47 pts)', val: 47 },
                  { label: 'Oversized Leg (58 pts)', val: 58 },
                ].map((p) => (
                  <button
                    key={p.val}
                    type="button"
                    className="cmp-pill"
                    aria-pressed={Math.abs(legHeight - p.val) <= 2}
                    onClick={() => setLegHeight(p.val)}
                  >
                    {t(p.label)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <StateReadoutColumn
            badge={state.badge}
            badgeClass={state.cls}
            verdictTitle={state.title}
            detail={state.detail}
            rows={[
              { label: 'Manipulation Span', value: state.r1 },
              { label: 'SD vs. DOL Check', value: state.r2, tone: state.tone },
              { label: 'Target Protocol', value: state.r3 },
            ]}
            invalidationRule={state.rule}
          />
        </div>
      ) : (
        <SdSideBySide comparison={comparison} isBull={isBull} />
      )}
    </>
  );
};

function SdSideBySide({ comparison, isBull }: { comparison: ConceptComparison; isBull: boolean }) {
  const { t } = useTranslation();
  const my = (y: number) => (isBull ? y : 164 - y);
  const mc = (b: boolean) => (isBull ? b : !b);

  const leftSvg = (
    <SbsSvg label={t(comparison.conceptA.name)}>
      {[
        { y: my(92), lbl: '-1.0 SD', color: 'var(--cmp-ink-2)' },
        { y: my(56), lbl: '-2.0 SD', color: 'var(--cmp-link)' },
        { y: my(34), lbl: '-2.5 SD', color: 'var(--cmp-orange-ink)' },
      ].map((lv) => (
        <g key={lv.lbl}>
          <line x1={84} y1={lv.y} x2={296} y2={lv.y} stroke={lv.color} strokeWidth={1.2} strokeDasharray="3 3" />
          <SbsText x={294} y={lv.y - 4} anchor="end" fill={lv.color} size={8.5}>{lv.lbl}</SbsText>
        </g>
      ))}
      <line x1={48} y1={my(104)} x2={48} y2={my(136)} stroke="var(--cmp-orange)" strokeWidth={2.5} />
      <SharpCandle x={62} w={16} o={my(106)} h={my(100)} l={my(138)} c={my(134)} bull={mc(false)} />
      <SharpCandle x={110} w={16} o={my(134)} h={my(52)} l={my(138)} c={my(56)} bull={mc(true)} />
      <SbsText>{t('SD FIBONACCI RULER')}</SbsText>
    </SbsSvg>
  );

  const rightSvg = (
    <SbsSvg label={t(comparison.conceptB.name)}>
      <rect x={28} y={isBull ? 36 : 104} width={264} height={24} fill="var(--cmp-bull-soft)" />
      <line x1={28} y1={my(60)} x2={292} y2={my(60)} stroke="var(--cmp-bull)" strokeWidth={1.25} strokeDasharray="4 4" />
      <polyline fill="none" stroke="var(--cmp-ink)" strokeWidth={2} points={`36,${my(128)} 98,${my(62)} 148,${my(96)} 198,${my(62)} 248,${my(92)} 284,${my(48)}`} />
      <SbsText x={28}>{t(isBull ? 'DOL · PDH / EQH $$$ MAGNET' : 'DOL · PDL / EQL $$$ MAGNET')}</SbsText>
    </SbsSvg>
  );

  return (
    <SideBySideFrame
      animKey={`sd-sbs-${isBull ? 'b' : 's'}`}
      comparison={comparison}
      badgeA="-2.0 / -2.5 SD"
      badgeB="DOL $$$"
      leftVisual={leftSvg}
      rightVisual={rightSvg}
    />
  );
}

export default SdRulerLab;
