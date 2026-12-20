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

function formatEtTime(minutesFromMidnight: number): string {
  const hh = Math.floor(minutesFromMidnight / 60);
  const mm = minutesFromMidnight % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')} ET`;
}

export const SessionClockLab: React.FC<{ comparison: ConceptComparison }> = ({ comparison }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<LabViewMode>('interactive');
  const [bias, setBias] = useState<BiasContext>('bullish');
  const isBull = bias === 'bullish';
  // Minutes from 00:00 ET (0..960 = 00:00 to 16:00 ET)
  const [etMinutes, setEtMinutes] = useState(170); // 02:50 ET London Judas
  const [showMacros, setShowMacros] = useState(true);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setEtMinutes((m) => {
        if (m >= 960) {
          setPlaying(false);
          return 960;
        }
        return Math.min(960, m + 30);
      });
    }, 550);
    return () => window.clearInterval(id);
  }, [playing]);

  // Map 0..960 to X in 40..420 (leaving right 440..536 for live-forming Daily AMD candle)
  const cursorX = 40 + (etMinutes / 960) * 380;

  // Live forming Daily AMD candle state (Bullish PO3 day)
  const amdOpen = 122;
  const amdLow = etMinutes < 120 ? 130 : 162;
  const amdHigh = etMinutes < 240 ? 114 : Math.max(46, 114 - ((etMinutes - 240) / 720) * 68);
  const amdClose = etMinutes < 180 ? 136 : Math.max(54, 122 - ((etMinutes - 180) / 780) * 68);

  const mkClk = (badge: string, tone: 'bull' | 'orange' | 'red', title: string, detail: string, r2: string, r3: string, rule: string) => ({
    badge, cls: `cmp-status-${tone}`, tone, title, detail, r1: formatEtTime(etMinutes), r2, r3, rule,
  });

  const getPhase = () => {
    if (etMinutes < 120) return mkClk('ASIA / Q1 · BOX', 'bull', 'Accumulation Around Midnight Open', 'Early hours compress inside a tight range, building resting highs and lows for London.', 'Accumulation (Q1)', 'Mark Range High/Low', 'Avoid forcing trend entries during the pre-London accumulation box.');
    if (etMinutes < 300) return mkClk('LONDON / Q2 · JUDAS', 'orange', 'London Manipulation & Daily Low Probe', 'London Killzone (02:00–05:00 ET) sweeps the Asian Low to form the Power-of-3 manipulation leg.', 'Manipulation (Q2)', '03:00–04:00 Silver Bullet', 'London Judas swings are invalidated if price accepts with displacement beyond the opposite bias.');
    if (etMinutes < 660) return mkClk('NY AM / Q3 · EXPAND', 'bull', '08:30 News & 09:30 Cash Open Distribution', 'NY AM Killzone & 10:00–11:00 Silver Bullet expand price away from the Midnight Open.', 'Distribution (Q3)', '09:50–10:10 Macro', 'Always align 20-minute intraday macros with the broader Killzone draw on liquidity.');
    return mkClk('NY PM / Q4 · CLOSE', 'red', 'Afternoon Continuation or Rebalance', '13:30–16:00 ET delivers the final PM distribution (14:00–15:00 Silver Bullet) into the close.', 'Late Distribution (Q4)', '14:00–15:00 Silver Bullet', 'Respect the 12:00–13:00 ET NY Lunch lull before engaging afternoon macro windows.');
  };

  const state = getPhase();

  return (
    <>
      <LabHeader
        title="Scrub NY-ET Session Clock & Forming AMD Candle"
        mode={mode}
        setMode={setMode}
        extraControls={
          <>
            {mode === 'interactive' && (
              <>
                <button
                  type="button"
                  className="cmp-pill"
                  aria-pressed={playing}
                  onClick={() => {
                    if (etMinutes >= 960) setEtMinutes(0);
                    setPlaying((p) => !p);
                  }}
                >
                  {playing ? `❚❚ ${t('Pause')}` : `▶ ${t('Play Session')}`}
                </button>
                <button type="button" className="cmp-pill" aria-pressed={showMacros} onClick={() => setShowMacros((v) => !v)}>
                  {t('20m Macros')}
                </button>
              </>
            )}
            <button type="button" className="cmp-pill" onClick={() => setBias((b) => (b === 'bullish' ? 'bearish' : 'bullish'))}>
              {isBull ? t('Bullish Context') : t('Bearish Context')}
            </button>
          </>
        }
      />

      {mode === 'interactive' ? (
        <div key={`clk-${comparison.id}`} className="cmp-tab-panel grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 cmp-chart-well p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[0.6875rem] uppercase tracking-[0.06em] font-medium" style={{ color: 'var(--cmp-ink-3)' }}>
              <span>{t('NY-ET SESSION CLOCK · 0PX SHARP SVG')}</span>
              <span className="cmp-tabular">{formatEtTime(etMinutes)}</span>
            </div>

            <svg viewBox="0 0 560 220" className="w-full h-auto block" role="img" aria-label={t('NY-ET session clock and forming AMD candle')}>
              <rect x={0} y={0} width={560} height={220} fill="var(--cmp-chart-bg)" />

              {[
                [40, 48, 'var(--cmp-bull-soft)', 0.45, 44, 'var(--cmp-ink-2)', 'ASIA'],
                [88, 71, 'var(--cmp-orange-soft)', 0.45, 96, 'var(--cmp-orange-ink)', 'LONDON'],
                [206, 95, 'var(--cmp-bull-soft)', 0.55, 224, 'var(--cmp-bull-ink)', 'NY AM'],
                [348, 72, 'var(--cmp-red-soft)', 0.35, 358, 'var(--cmp-red-ink)', 'NY PM'],
              ].map(([x, w, fill, op, tx, tfill, lbl]) => (
                <g key={String(lbl)}>
                  <rect x={Number(x)} y={32} width={Number(w)} height={154} fill={String(fill)} opacity={Number(op)} />
                  <SbsText x={Number(tx)} y={24} fill={String(tfill)}>{t(String(lbl))}</SbsText>
                </g>
              ))}

              {/* Optional 20m Macros (XX:50-XX:10) */}
              {showMacros && [76, 152, 272, 368].map((mx) => (
                <rect key={mx} x={mx} y={32} width={12} height={154} fill="var(--cmp-yellow)" opacity={0.22} />
              ))}

              {/* Midnight Open Anchor */}
              <line x1={40} y1={122} x2={420} y2={122} stroke="var(--cmp-divider)" strokeDasharray="4 4" />

              {/* Stylized Intraday AMD Price Path */}
              <polyline fill="none" stroke="var(--cmp-ink-2)" strokeWidth={1.75} points="40,122 88,118 128,162 170,114 238,94 286,58 348,84 420,54" />

              {/* Active Time Cursor */}
              <line x1={cursorX} y1={32} x2={cursorX} y2={186} stroke="var(--cmp-link)" strokeWidth={1.5} />
              <circle cx={cursorX} cy={32} r={3.5} fill="var(--cmp-link)" />

              {/* Right Side: Live Forming Daily AMD Candle */}
              <line x1={444} y1={24} x2={444} y2={196} stroke="var(--cmp-divider)" />
              <SbsText x={492} y={24} anchor="middle" fill="var(--cmp-ink-2)">{t('DAILY AMD')}</SbsText>
              <SharpCandle x={476} w={32} o={amdOpen} h={amdHigh} l={amdLow} c={amdClose} bull={amdClose <= amdOpen} label="PO3" labelY={205} />

              {/* Time Axis Labels */}
              {[[40,'00:00'],[152,'05:00'],[270,'10:00'],[392,'16:00']].map(([tx, lbl]) => (
                <SbsText key={String(lbl)} x={Number(tx)} y={204} fill="var(--cmp-ink-3)" size={8.5}>{lbl}</SbsText>
              ))}
            </svg>

            <div className="space-y-3 pt-1">
              <input
                aria-label={t('NY-ET session time scrubber')}
                type="range"
                min={0}
                max={960}
                step={15}
                value={etMinutes}
                onChange={(e) => {
                  setPlaying(false);
                  setEtMinutes(Number(e.target.value));
                }}
                className="cmp-slider"
              />
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Asia Box', min: 60 },
                  { label: 'London Judas', min: 170 },
                  { label: 'NY Macro', min: 595 },
                  { label: 'Silver Bullet', min: 620 },
                  { label: 'PM Distribution', min: 855 },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    className="cmp-pill"
                    aria-pressed={Math.abs(etMinutes - p.min) <= 20}
                    onClick={() => {
                      setPlaying(false);
                      setEtMinutes(p.min);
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
              { label: 'NY Local Time', value: state.r1 },
              { label: 'AMD / Quarter Phase', value: state.r2, tone: state.tone },
              { label: 'Active Window', value: state.r3 },
            ]}
            invalidationRule={state.rule}
          />
        </div>
      ) : (
        <SessionSideBySide comparison={comparison} isBull={isBull} />
      )}
    </>
  );
};

function SessionSideBySide({ comparison, isBull }: { comparison: ConceptComparison; isBull: boolean }) {
  const { t } = useTranslation();
  const my = (y: number) => (isBull ? y : 164 - y);
  const mc = (b: boolean) => (isBull ? b : !b);
  const id = comparison.id;
  const isQuarterlyOrCrt = id === 'crt_vs_amd' || id === 'quarterly_theory_vs_po3';
  const isMacroVsKz = id === 'intraday_macros_vs_killzones';

  const badgeA = isQuarterlyOrCrt ? 'Q1–Q4 / CRT' : isMacroVsKz ? '20M PULSE' : 'EARLY SESSION';
  const badgeB = isQuarterlyOrCrt ? '3-PHASE AMD' : isMacroVsKz ? '2–3H WINDOW' : 'NY EXPANSION';

  const leftSvg = isQuarterlyOrCrt ? (
    <SbsSvg label={t(comparison.conceptA.name)}>
      {[
        { x: 20, w: 66, lbl: 'Q1', fill: 'var(--cmp-divider)' },
        { x: 90, w: 66, lbl: 'Q2', fill: 'var(--cmp-orange-soft)' },
        { x: 160, w: 66, lbl: 'Q3', fill: 'var(--cmp-bull-soft)' },
        { x: 230, w: 70, lbl: 'Q4', fill: 'var(--cmp-red-soft)' },
      ].map((q) => (
        <g key={q.lbl}>
          <rect x={q.x} y={32} width={q.w} height={108} fill={q.fill} />
          <SbsText x={q.x + q.w / 2} y={48} anchor="middle">{q.lbl}</SbsText>
        </g>
      ))}
      <polyline fill="none" stroke="var(--cmp-ink)" strokeWidth={2} points={`32,${my(94)} 86,${my(92)} 124,${my(128)} 196,${my(48)} 276,${my(64)}`} />
      <SbsText x={20}>{t('Q1–Q4 QUARTERLY ARC')}</SbsText>
    </SbsSvg>
  ) : isMacroVsKz ? (
    <SbsSvg label={t(comparison.conceptA.name)}>
      <rect x={118} y={34} width={44} height={104} fill="var(--cmp-orange-soft)" />
      <line x1={118} y1={34} x2={118} y2={138} stroke="var(--cmp-orange)" strokeDasharray="3 3" />
      <line x1={162} y1={34} x2={162} y2={138} stroke="var(--cmp-orange)" strokeDasharray="3 3" />
      <SbsCandles my={my} mc={mc} items={[[62,98,88,106,90,false],[131,90,38,114,42,true],[206,44,34,58,40,true]]} />
      <SbsText x={20}>{t('20M MACRO · XX:50–XX:10')}</SbsText>
    </SbsSvg>
  ) : (
    <SbsSvg label={t(comparison.conceptA.name)}>
      <rect x={24} y={isBull ? 76 : 56} width={116} height={32} fill="var(--cmp-divider)" />
      <rect x={148} y={34} width={92} height={108} fill="var(--cmp-orange-soft)" />
      <SbsCandles my={my} mc={mc} w={16} items={[[50,96,80,104,88,true],[96,88,82,102,96,false],[184,96,88,136,92,true,!isBull]]} />
      <SbsText>{t('ASIA BOX · LONDON JUDAS')}</SbsText>
    </SbsSvg>
  );

  const rightSvg = isQuarterlyOrCrt ? (
    <SbsSvg label={t(comparison.conceptB.name)}>
      <rect x={24} y={isBull ? 80 : 54} width={76} height={30} fill="var(--cmp-divider)" />
      <polyline fill="none" stroke="var(--cmp-ink)" strokeWidth={2} points={`32,${my(96)} 86,${my(92)} 130,${my(132)} 192,${my(46)}`} />
      <line x1={232} y1={34} x2={232} y2={138} stroke="var(--cmp-divider)" strokeDasharray="3 3" />
      <SharpCandle x={248} w={24} o={my(96)} h={my(38)} l={my(132)} c={my(44)} bull={mc(true)} />
      <SbsText>{t('3-PHASE AMD · PO3 CANDLE')}</SbsText>
      <SbsText x={260} y={152} anchor="middle" fill="var(--cmp-bull-ink)" size={8.5}>AMD</SbsText>
    </SbsSvg>
  ) : (
    <SbsSvg label={t(comparison.conceptB.name)}>
      <rect x={56} y={34} width={208} height={104} fill="var(--cmp-bull-soft)" />
      <SbsCandles my={my} mc={mc} items={[[80,120,90,124,94,true],[136,94,58,98,62,true],[192,62,32,66,36,true]]} />
      <SbsText>{t(isMacroVsKz ? 'FULL KILLZONE · 2–3H BAND' : 'NY AM · 10–11 SILVER BULLET')}</SbsText>
    </SbsSvg>
  );

  return (
    <SideBySideFrame
      animKey={`clk-sbs-${id}-${isBull ? 'b' : 's'}`}
      comparison={comparison}
      badgeA={badgeA}
      badgeB={badgeB}
      leftVisual={leftSvg}
      rightVisual={rightSvg}
    />
  );
}

export default SessionClockLab;
