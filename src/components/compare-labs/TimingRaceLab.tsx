import React, { useEffect, useState } from 'react';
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

const BARS = [
  { x: 46, o: 146, h: 112, l: 152, c: 116, bull: true, tag: 'HL1' },
  { x: 102, o: 116, h: 74, l: 120, c: 78, bull: true, tag: 'HH1' },
  { x: 158, o: 78, h: 74, l: 106, c: 98, bull: false, tag: 'HL2' },
  { x: 214, o: 98, h: 42, l: 102, c: 48, bull: true, tag: 'SWEEP' },
  { x: 270, o: 48, h: 44, l: 90, c: 84, bull: false, tag: 'CISD' },
  { x: 326, o: 84, h: 78, l: 126, c: 120, bull: false, tag: 'MSS' },
  { x: 382, o: 120, h: 92, l: 124, c: 96, bull: true, tag: 'RETEST' },
  { x: 438, o: 96, h: 92, l: 168, c: 162, bull: false, tag: 'EXP' },
];

export const TimingRaceLab: React.FC<{ comparison: ConceptComparison }> = ({ comparison }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<LabViewMode>('interactive');
  const [bias, setBias] = useState<BiasContext>('bullish');
  const isBull = bias === 'bullish';
  const [barCount, setBarCount] = useState(5);
  const [playing, setPlaying] = useState(false);

  const isSweepMode =
    comparison.id === 'sweep_vs_breakout' ||
    comparison.id === 'sweep_vs_liquidity_run' ||
    comparison.id === 'idm_vs_turtle_soup' ||
    comparison.id === 'judas_swing_vs_turtle_soup';

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setBarCount((b) => {
        if (b >= 8) {
          setPlaying(false);
          return 8;
        }
        return b + 1;
      });
    }, 700);
    return () => window.clearInterval(id);
  }, [playing]);

  const mkRace = (badge: string, tone: 'bull' | 'orange' | 'red', title: string, detail: string, r1: string, r2: string, r3: string, rule: string) => ({
    badge, cls: `cmp-status-${tone}`, tone, title, detail, r1, r2, r3, rule,
  });

  const getState = () => {
    if (barCount <= 4) {
      return mkRace(
        isSweepMode ? 'LIQUIDITY PROBE' : 'TREND INTACT · BOS', 'bull',
        isSweepMode ? 'Price Approaching Resting Pool' : 'Higher High Printed — No Shift Yet',
        isSweepMode ? 'Bar 4 pierced the resting pool high. Wait for Bar 5 close to separate Sweep vs. Breakout.' : 'Structure remains bullish through Bar 4; neither CISD nor MSS has triggered.',
        `Bar ${barCount} / 8`, 'Pending Trigger', 'No Entry Yet', 'Do not anticipate a reversal before candle close confirms displacement.',
      );
    }
    if (barCount === 5) {
      return mkRace(
        isSweepMode ? 'SWEEP RECLAIMED' : 'CISD TRIGGERED (BAR 5)', 'orange',
        isSweepMode ? 'Wick Reclaimed — Early Reversal Signal' : 'Delivery Open Broken 1–2 Bars Early',
        isSweepMode ? 'Bar 5 closed back below the swept pool, separating a Liquidity Sweep from a Breakout.' : 'Bar 5 closed below Bar 4 open (CISD), triggering 1–2 bars earlier than the swing MSS.',
        '10 pts (Tight Stop)', '1:4.2 R:R Potential', isSweepMode ? 'Sweep Confirmed' : 'Early CISD Active', 'Early CISD/Sweep triggers require strict stop placement above the Bar 4 sweep high.',
      );
    }
    return mkRace(
      isSweepMode ? 'CONFIRMED EXPANSION' : 'MSS CONFIRMED (BAR 6+)', 'red',
      isSweepMode ? 'Post-Sweep Displacement Follow-Through' : 'Protected Swing Broken — Full MSS',
      isSweepMode ? 'Displacement confirmed the rejection; retest at Bar 7 delivered into the opposing target.' : 'Bar 6 broke the protected swing low (MSS), confirming the shift with a wider stop distance.',
      '24 pts (Wider Stop)', '1:2.1 R:R Potential', isSweepMode ? 'Reversal Delivered' : 'Conservative MSS', 'Waiting for MSS increases structural confirmation at the cost of a wider stop and lower R:R.',
    );
  };

  const state = getState();

  return (
    <>
      <LabHeader
        title={isSweepMode ? 'Step Bar-by-Bar: Sweep vs. Acceptance' : 'Step Bar-by-Bar: Early Trigger vs. Swing MSS'}
        mode={mode}
        setMode={setMode}
        extraControls={
          <>
            {mode === 'interactive' && (
              <button
                type="button"
                className="cmp-pill"
                aria-pressed={playing}
                onClick={() => {
                  if (barCount >= 8) setBarCount(1);
                  setPlaying((p) => !p);
                }}
              >
                {playing ? `❚❚ ${t('Pause')}` : `▶ ${t('Play')}`}
              </button>
            )}
            <button type="button" className="cmp-pill" onClick={() => setBias((b) => (b === 'bullish' ? 'bearish' : 'bullish'))}>
              {isBull ? t('Bullish Context') : t('Bearish Context')}
            </button>
          </>
        }
      />

      {mode === 'interactive' ? (
        <div key={`race-${comparison.id}`} className="cmp-tab-panel grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 cmp-chart-well p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[0.6875rem] uppercase tracking-[0.06em] font-medium" style={{ color: 'var(--cmp-ink-3)' }}>
              <span>{t('TIMING RACE · BAR-BY-BAR PLAYBACK')}</span>
              <span className="cmp-tabular">{t('Bar')} {barCount} / 8</span>
            </div>

            <SbsSvg w={600} h={220} label={t('Bar-by-bar timing race chart')}>
              {[44, 84, 124, 164].map((gy) => (
                <line key={gy} x1={24} y1={gy} x2={584} y2={gy} stroke="var(--cmp-divider)" />
              ))}
              <line x1={36} y1={68} x2={584} y2={68} stroke="var(--cmp-orange)" strokeWidth={1.25} strokeDasharray="4 4" />
              <SbsText x={584} y={62} anchor="end" fill="var(--cmp-orange-ink)">{t(isSweepMode ? 'SWEEP RECLAIM LEVEL' : 'CISD OPEN LINE (BAR 5)')}</SbsText>
              <line x1={36} y1={106} x2={584} y2={106} stroke="var(--cmp-red)" strokeWidth={1.25} strokeDasharray="4 4" />
              <SbsText x={584} y={100} anchor="end" fill="var(--cmp-red-ink)">{t(isSweepMode ? 'ACCEPTANCE BREAK LEVEL' : 'MSS SWING LINE (BAR 6)')}</SbsText>
              {BARS.slice(0, barCount).map((b, idx) => (
                <SharpCandle key={b.tag} x={b.x} w={24} o={b.o} h={b.h} l={b.l} c={b.c} bull={b.bull} accentRed={idx >= 5 && !b.bull} label={b.tag} labelColor={idx === barCount - 1 ? 'var(--cmp-link)' : undefined} highlightStroke={idx === barCount - 1 ? 'var(--cmp-ink)' : undefined} />
              ))}
            </SbsSvg>

            <div className="space-y-3 pt-1">
              <input
                aria-label={t('Playback bar step')}
                type="range"
                min={1}
                max={8}
                value={barCount}
                onChange={(e) => {
                  setPlaying(false);
                  setBarCount(Number(e.target.value));
                }}
                className="cmp-slider"
              />
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Bar 4 · Sweep', val: 4 },
                  { label: 'Bar 5 · Early CISD', val: 5 },
                  { label: 'Bar 6 · Swing MSS', val: 6 },
                  { label: 'Bar 8 · Expansion', val: 8 },
                ].map((p) => (
                  <button
                    key={p.val}
                    type="button"
                    className="cmp-pill"
                    aria-pressed={barCount === p.val}
                    onClick={() => {
                      setPlaying(false);
                      setBarCount(p.val);
                    }}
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
              { label: 'Stop Distance', value: state.r1 },
              { label: 'R:R Delta', value: state.r2, tone: state.tone },
              { label: 'Active Signal', value: state.r3 },
            ]}
            invalidationRule={state.rule}
          />
        </div>
      ) : (
        <TimingSideBySide comparison={comparison} isBull={isBull} isSweepMode={isSweepMode} />
      )}
    </>
  );
};

function TimingSideBySide({
  comparison,
  isBull,
  isSweepMode,
}: {
  comparison: ConceptComparison;
  isBull: boolean;
  isSweepMode: boolean;
}) {
  const { t } = useTranslation();
  const my = (y: number) => (isBull ? y : 164 - y);
  const mc = (b: boolean) => (isBull ? b : !b);

  const badgeA = isSweepMode ? 'WICK SNAP-BACK' : 'EARLY TRIGGER';
  const badgeB = isSweepMode ? 'BODY ACCEPTANCE' : '2 BARS LATER';

  const leftSvg = isSweepMode ? (
    <SbsSvg label={t(comparison.conceptA.name)}>
      <line x1={24} y1={my(58)} x2={296} y2={my(58)} stroke="var(--cmp-orange)" strokeWidth={1.25} strokeDasharray="4 4" />
      <SbsCandles my={my} mc={mc} items={[[48,122,74,126,78,true],[100,78,32,88,72,false],[152,72,68,136,130,false,isBull]]} />
      <SbsText>{t('WICK SWEEP · SNAP-BACK')}</SbsText>
      <SbsText x={292} y={my(58) - 5} anchor="end" fill="var(--cmp-orange-ink)" size={8.5}>{t('LIQUIDITY LEVEL')}</SbsText>
    </SbsSvg>
  ) : (
    <SbsSvg label={t(comparison.conceptA.name)}>
      <line x1={24} y1={my(68)} x2={296} y2={my(68)} stroke="var(--cmp-orange)" strokeWidth={1.25} strokeDasharray="4 4" />
      <SbsCandles my={my} mc={mc} items={[[44,126,80,130,84,true],[90,84,42,88,48,true],[136,48,44,92,86,false,isBull]]} />
      <SbsText>{t('EARLY · BAR 5 OPEN TRIGGER')}</SbsText>
      <SbsText x={292} y={my(68) - 5} anchor="end" fill="var(--cmp-orange-ink)" size={8.5}>{t('CISD / BOS')}</SbsText>
    </SbsSvg>
  );

  const rightSvg = isSweepMode ? (
    <SbsSvg label={t(comparison.conceptB.name)}>
      <line x1={24} y1={my(84)} x2={296} y2={my(84)} stroke="var(--cmp-bull)" strokeWidth={1.25} strokeDasharray="4 4" />
      <SbsCandles my={my} mc={mc} items={[[48,132,90,136,94,true],[98,94,50,98,54,true],[148,56,52,82,76,false],[198,76,28,80,32,true]]} />
      <SbsText>{t('BODY ACCEPTANCE · EXPAND')}</SbsText>
      <SbsText x={292} y={my(84) - 5} anchor="end" fill="var(--cmp-bull-ink)" size={8.5}>{t('EXPANSION')}</SbsText>
    </SbsSvg>
  ) : (
    <SbsSvg label={t(comparison.conceptB.name)}>
      <line x1={24} y1={my(104)} x2={296} y2={my(104)} stroke="var(--cmp-red)" strokeWidth={1.25} strokeDasharray="4 4" />
      <SbsCandles my={my} mc={mc} w={16} items={[[40,120,78,124,82,true],[80,82,40,86,46,true],[120,46,42,88,82,false],[160,82,78,126,120,false,isBull],[200,120,92,144,138,false,isBull]]} />
      <SbsText>{t('LATER · SWING MSS BREAK')}</SbsText>
      <SbsText x={292} y={my(104) - 5} anchor="end" fill="var(--cmp-red-ink)" size={8.5}>{t('MSS BREAK')}</SbsText>
    </SbsSvg>
  );

  return (
    <SideBySideFrame
      animKey={`race-sbs-${comparison.id}-${isBull ? 'b' : 's'}`}
      comparison={comparison}
      badgeA={badgeA}
      badgeB={badgeB}
      leftVisual={leftSvg}
      rightVisual={rightSvg}
    />
  );
}

export default TimingRaceLab;
