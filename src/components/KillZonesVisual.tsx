import React, { useState } from 'react';
import {
  Activity,
  CheckSquare,
  Clock,
  Compass,
  Crosshair,
  Repeat,
  Sliders,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import {
  classifyKillZoneTime,
  type AssetClass,
  type DstMode,
} from '../utils/killZonesMath';

export const KillZonesHeroRibbon: React.FC = () => {
  const { t } = useTranslation();
  // Timeline maps 18:00 ET (left x=48) across 24 hours to 18:00 ET (+1d, right x=720) -> 28px/hour
  const toX = (hourFrom18: number) => 48 + hourFrom18 * 28;
  return (
    <figure className="kz-card" data-kz-figure="hero">
      <div className="kz-card-head">
        <div className="kz-card-title">
          <Clock size={16} aria-hidden="true" />
          <span>{t('24-Hour ICT Kill Zone & Silver Bullet Ribbon (America/New_York)')}</span>
        </div>
      </div>
      <svg
        viewBox="0 0 760 280"
        className="kz-svg"
        role="img"
        aria-label={t('24-hour Kill Zone and Silver Bullet timeline in New York local time')}
      >
        <rect x="8" y="8" width="744" height="264" rx="12" fill="var(--rr-paper)" stroke="var(--kz-border)" />

        <text x="26" y="34" fill="var(--kz-ink)" fontSize="12" fontWeight="700">
          {t('Primary Kill Zones (ET)')}
        </text>

        {/* Asia 20:00–00:00 (2h..6h from 18:00) */}
        <rect x={toX(2)} y="48" width={4 * 28} height="48" rx="6" fill="var(--kz-cyan-bg)" stroke="var(--kz-cyan)" strokeWidth="1.6" />
        <text x={toX(4)} y="69" textAnchor="middle" fill="var(--kz-ink)" fontSize="11" fontWeight="700">{t('Asia')}</text>
        <text x={toX(4)} y="86" textAnchor="middle" className="mono" fill="var(--kz-cyan)" fontSize="10">20:00–00:00</text>

        {/* London 02:00–05:00 (8h..11h from 18:00) */}
        <rect x={toX(8)} y="48" width={3 * 28} height="48" rx="6" fill="var(--kz-indigo-bg)" stroke="var(--kz-indigo)" strokeWidth="1.8" />
        <text x={toX(9.5)} y="69" textAnchor="middle" fill="var(--kz-ink)" fontSize="11" fontWeight="700">{t('London')}</text>
        <text x={toX(9.5)} y="86" textAnchor="middle" className="mono" fill="var(--kz-indigo)" fontSize="10">02:00–05:00</text>

        {/* NY AM Forex 07:00–10:00 (13h..16h) */}
        <rect x={toX(13)} y="48" width={3 * 28} height="22" rx="4" fill="var(--kz-emerald-bg)" stroke="var(--kz-emerald)" strokeWidth="1.5" />
        <text x={toX(14.5)} y="63" textAnchor="middle" fill="var(--kz-emerald)" fontSize="10" fontWeight="700">{t('NY FX 07–10')}</text>

        {/* NY AM Indices 08:30–11:00 (14.5h..17h) */}
        <rect x={toX(14.5)} y="74" width={2.5 * 28} height="22" rx="4" fill="var(--kz-emerald)" fillOpacity="0.22" stroke="var(--kz-emerald)" strokeWidth="1.6" />
        <text x={toX(15.75)} y="89" textAnchor="middle" fill="var(--kz-ink)" fontSize="9.5" fontWeight="700">{t('NY Idx 08:30–11')}</text>

        {/* London Close 10:00–12:00 (16h..18h) */}
        <rect x={toX(16)} y="104" width={2 * 28} height="26" rx="5" fill="var(--kz-amber-bg)" stroke="var(--kz-amber)" strokeWidth="1.5" />
        <text x={toX(17)} y="120" textAnchor="middle" fill="var(--kz-amber)" fontSize="9" fontWeight="700">{t('LDN Close 10–12')}</text>

        {/* NY Lunch Chop 12:00–13:30 (18h..19.5h) */}
        <rect x={toX(18)} y="48" width={1.5 * 28} height="48" rx="5" fill="var(--kz-crimson-bg)" stroke="var(--kz-crimson)" strokeDasharray="4 3" />
        <text x={toX(18.75)} y="76" textAnchor="middle" fill="var(--kz-crimson)" fontSize="9.5" fontWeight="700">{t('Lunch')}</text>

        {/* NY PM Context 13:30–16:00 (19.5h..22h) */}
        <rect x={toX(19.5)} y="48" width={2.5 * 28} height="48" rx="6" fill="var(--kz-slate-bg)" stroke="var(--kz-slate)" strokeWidth="1.4" />
        <text x={toX(20.75)} y="69" textAnchor="middle" fill="var(--kz-ink)" fontSize="11" fontWeight="700">{t('NY PM')}</text>
        <text x={toX(20.75)} y="86" textAnchor="middle" className="mono" fill="var(--kz-muted)" fontSize="10">13:30–16:00</text>

        {/* Silver Bullet 1-Hour Strip */}
        <text x="26" y="156" fill="var(--kz-ink)" fontSize="12" fontWeight="700">
          {t('1-Hour Silver Bullet Windows (ET)')}
        </text>
        <line x1="48" y1="184" x2="720" y2="184" stroke="var(--kz-border)" strokeWidth="2" />

        {/* SB 1: 03:00–04:00 (9h..10h) */}
        <rect x={toX(9)} y="166" width={28} height="34" rx="5" fill="var(--kz-indigo)" fillOpacity="0.28" stroke="var(--kz-indigo)" strokeWidth="2" />
        <text x={toX(9.5)} y="216" textAnchor="middle" className="mono" fill="var(--kz-indigo)" fontSize="10" fontWeight="700">03–04</text>

        {/* SB 2: 10:00–11:00 (16h..17h) */}
        <rect x={toX(16)} y="166" width={28} height="34" rx="5" fill="var(--kz-emerald)" fillOpacity="0.3" stroke="var(--kz-emerald)" strokeWidth="2" />
        <text x={toX(16.5)} y="216" textAnchor="middle" className="mono" fill="var(--kz-emerald)" fontSize="10" fontWeight="700">10–11</text>

        {/* SB 3: 14:00–15:00 (20h..21h) */}
        <rect x={toX(20)} y="166" width={28} height="34" rx="5" fill="var(--kz-amber)" fillOpacity="0.3" stroke="var(--kz-amber)" strokeWidth="2" />
        <text x={toX(20.5)} y="216" textAnchor="middle" className="mono" fill="var(--kz-amber)" fontSize="10" fontWeight="700">14–15</text>

        {/* Hour Ticks */}
        {[
          { h: 0, lbl: '18:00' },
          { h: 2, lbl: '20:00' },
          { h: 6, lbl: '00:00' },
          { h: 8, lbl: '02:00' },
          { h: 11, lbl: '05:00' },
          { h: 13, lbl: '07:00' },
          { h: 15.5, lbl: '09:30' },
          { h: 18, lbl: '12:00' },
          { h: 22, lbl: '16:00' },
          { h: 24, lbl: '18:00' },
        ].map((tick) => (
          <g key={`${tick.h}-${tick.lbl}`}>
            <line x1={toX(tick.h)} y1="180" x2={toX(tick.h)} y2="190" stroke="var(--kz-muted)" strokeWidth="1.2" />
            <text x={toX(tick.h)} y="240" textAnchor="middle" className="mono" fill="var(--kz-muted)" fontSize="9.5">
              {tick.lbl}
            </text>
          </g>
        ))}

        <text x="380" y="260" textAnchor="middle" fill="var(--kz-muted)" fontSize="10.5">
          {t('All bars reflect America/New_York local time—observation windows of elevated liquidity, never assured setups.')}
        </text>
      </svg>
      <figcaption className="kz-caption">
        {t('The 24-hour trading day compresses into four primary Kill Zones and three 1-hour Silver Bullet strips, separated by lower-volume transitions and the 12:00–13:30 ET lunch lull.')}
      </figcaption>
    </figure>
  );
};

export const KillZonesFxVsIndicesDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="kz-card" data-kz-figure="fx-vs-indices">
      <div className="kz-card-head">
        <div className="kz-card-title">
          <Activity size={16} aria-hidden="true" />
          <span>{t('Dual-Track Behaviour: Spot Forex (EUR/USD) vs. U.S. Index Futures (NQ/ES)')}</span>
        </div>
      </div>
      <svg
        viewBox="0 0 760 240"
        className="kz-svg"
        role="img"
        aria-label={t('Dual-track comparison showing Forex peaking at London and early NY versus Index Futures peaking after 08:30 macro and 09:30 NYSE open')}
      >
        <rect x="8" y="8" width="744" height="224" rx="12" fill="var(--rr-paper)" stroke="var(--kz-border)" />

        {/* Track 1: Spot Forex */}
        <rect x="24" y="24" width="712" height="88" rx="10" fill="var(--kz-indigo-bg)" stroke="var(--kz-indigo)" />
        <text x="40" y="46" fill="var(--kz-ink)" fontSize="12.5" fontWeight="700">
          {t('Track A — Spot Forex (EUR/USD, GBP/USD)')}
        </text>
        <rect x="40" y="58" width="120" height="38" rx="6" fill="var(--rr-paper)" stroke="var(--kz-cyan)" />
        <text x="100" y="81" textAnchor="middle" fill="var(--kz-muted)" fontSize="10.5">{t('Asia Range 20–00')}</text>

        <rect x="178" y="58" width="175" height="38" rx="6" fill="var(--kz-indigo)" fillOpacity="0.22" stroke="var(--kz-indigo)" strokeWidth="1.8" />
        <text x="265" y="74" textAnchor="middle" fill="var(--kz-ink)" fontSize="11" fontWeight="700">{t('London Open 02–05')}</text>
        <text x="265" y="89" textAnchor="middle" fill="var(--kz-indigo)" fontSize="10">{t('Judas sweep & trend start')}</text>

        <rect x="371" y="58" width="185" height="38" rx="6" fill="var(--kz-emerald)" fillOpacity="0.22" stroke="var(--kz-emerald)" strokeWidth="1.8" />
        <text x="463" y="74" textAnchor="middle" fill="var(--kz-ink)" fontSize="11" fontWeight="700">{t('NY FX Overlap 07–10')}</text>
        <text x="463" y="89" textAnchor="middle" fill="var(--kz-emerald)" fontSize="10">{t('08:30 USD data + continuation')}</text>

        <rect x="574" y="58" width="146" height="38" rx="6" fill="var(--rr-paper)" stroke="var(--kz-amber)" />
        <text x="647" y="81" textAnchor="middle" fill="var(--kz-amber)" fontSize="10.5" fontWeight="600">{t('LDN Close 10–12 Rebalance')}</text>

        {/* Track 2: Index Futures */}
        <rect x="24" y="128" width="712" height="88" rx="10" fill="var(--kz-emerald-bg)" stroke="var(--kz-emerald)" />
        <text x="40" y="150" fill="var(--kz-ink)" fontSize="12.5" fontWeight="700">
          {t('Track B — U.S. Index Futures (NQ, ES, YM)')}
        </text>
        <rect x="40" y="162" width="185" height="38" rx="6" fill="var(--rr-paper)" stroke="var(--kz-border)" strokeDasharray="4 3" />
        <text x="132" y="185" textAnchor="middle" fill="var(--kz-muted)" fontSize="10.5">{t('Overnight / London Pre-Market Pools')}</text>

        <rect x="243" y="162" width="145" height="38" rx="6" fill="var(--kz-amber)" fillOpacity="0.2" stroke="var(--kz-amber)" strokeWidth="1.6" />
        <text x="315" y="178" textAnchor="middle" fill="var(--kz-ink)" fontSize="11" fontWeight="700">{t('08:30 Macro + 09:30 Bell')}</text>
        <text x="315" y="193" textAnchor="middle" fill="var(--kz-amber)" fontSize="10">{t('Opening Range sweep')}</text>

        <rect x="406" y="162" width="150" height="38" rx="6" fill="var(--kz-emerald)" fillOpacity="0.25" stroke="var(--kz-emerald)" strokeWidth="1.8" />
        <text x="481" y="178" textAnchor="middle" fill="var(--kz-ink)" fontSize="11" fontWeight="700">{t('10:00–11:00 NY AM Leg')}</text>
        <text x="481" y="193" textAnchor="middle" fill="var(--kz-emerald)" fontSize="10">{t('Primary index Silver Bullet')}</text>

        <rect x="574" y="162" width="146" height="38" rx="6" fill="var(--kz-slate-bg)" stroke="var(--kz-slate)" />
        <text x="647" y="185" textAnchor="middle" fill="var(--kz-ink)" fontSize="10.5" fontWeight="600">{t('13:30–16:00 PM Equities')}</text>
      </svg>
      <figcaption className="kz-caption">
        {t('Never merge EUR/USD and NQ onto one identical clock: Spot FX ignites at London Open (02:00–05:00 ET), while index futures reserve peak volume for 08:30 macro releases, the 09:30 NYSE bell, and 10:00–11:00 ET.')}
      </figcaption>
    </figure>
  );
};

export const KillZonesSilverBulletDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="kz-card" data-kz-figure="silver-bullet">
      <div className="kz-card-head">
        <div className="kz-card-title">
          <Crosshair size={16} aria-hidden="true" />
          <span>{t('Broader Kill Zone Context vs. 1-Hour Silver Bullet Window')}</span>
        </div>
      </div>
      <svg
        viewBox="0 0 760 225"
        className="kz-svg"
        role="img"
        aria-label={t('Comparison of a multi-hour Kill Zone frame against a strict 1-hour Silver Bullet sequence')}
      >
        <rect x="8" y="8" width="744" height="209" rx="12" fill="var(--rr-paper)" stroke="var(--kz-border)" />

        {/* Left: Broader Kill Zone */}
        <rect x="24" y="24" width="330" height="176" rx="10" fill="var(--kz-indigo-bg)" stroke="var(--kz-indigo)" />
        <text x="189" y="48" textAnchor="middle" fill="var(--kz-ink)" fontSize="12.5" fontWeight="700">
          {t('Broader Kill Zone (2.5–3 Hours)')}
        </text>
        <rect x="44" y="68" width="290" height="84" rx="6" fill="var(--rr-paper)" stroke="var(--kz-indigo)" strokeDasharray="5 3" />
        <text x="189" y="92" textAnchor="middle" fill="var(--kz-indigo)" fontSize="11" fontWeight="700">
          {t('02:00–05:00 London or 08:30–11:00 NY')}
        </text>
        <text x="189" y="114" textAnchor="middle" fill="var(--kz-muted)" fontSize="10.5">
          {t('Maps HTF sweep, OB, Breaker, OTE, or trend leg')}
        </text>
        <text x="189" y="136" textAnchor="middle" fill="var(--kz-muted)" fontSize="10.5">
          {t('Flexible array selection inside active flow')}
        </text>
        <text x="189" y="180" textAnchor="middle" fill="var(--kz-ink)" fontSize="10.5" fontWeight="600">
          {t('Role: Session liquidity & directional narrative')}
        </text>

        {/* Right: 1-Hour Silver Bullet */}
        <rect x="378" y="24" width="358" height="176" rx="10" fill="var(--kz-emerald-bg)" stroke="var(--kz-emerald)" />
        <text x="557" y="48" textAnchor="middle" fill="var(--kz-ink)" fontSize="12.5" fontWeight="700">
          {t('1-Hour Silver Bullet (Strict 60 Min)')}
        </text>

        {/* 3-step micro blocks inside SB */}
        <rect x="396" y="72" width="96" height="72" rx="6" fill="var(--rr-paper)" stroke="var(--kz-amber)" />
        <text x="444" y="98" textAnchor="middle" fill="var(--kz-amber)" fontSize="10.5" fontWeight="700">{t('1. Sweep')}</text>
        <text x="444" y="120" textAnchor="middle" fill="var(--kz-muted)" fontSize="9.5">{t('Clear swing pool')}</text>

        <path d="M494 108 L508 108" stroke="var(--kz-ink)" strokeWidth="1.6" />

        <rect x="510" y="72" width="102" height="72" rx="6" fill="var(--rr-paper)" stroke="var(--kz-emerald)" />
        <text x="561" y="98" textAnchor="middle" fill="var(--kz-emerald)" fontSize="10.5" fontWeight="700">{t('2. Displace')}</text>
        <text x="561" y="120" textAnchor="middle" fill="var(--kz-muted)" fontSize="9.5">{t('Create fresh FVG')}</text>

        <path d="M614 108 L628 108" stroke="var(--kz-ink)" strokeWidth="1.6" />

        <rect x="630" y="72" width="88" height="72" rx="6" fill="var(--rr-paper)" stroke="var(--kz-indigo)" />
        <text x="674" y="98" textAnchor="middle" fill="var(--kz-indigo)" fontSize="10.5" fontWeight="700">{t('3. Retest')}</text>
        <text x="674" y="120" textAnchor="middle" fill="var(--kz-muted)" fontSize="9.5">{t('Target next pool')}</text>

        <text x="557" y="180" textAnchor="middle" fill="var(--kz-ink)" fontSize="10.5" fontWeight="600">
          {t('Fixed hours: 03–04, 10–11, or 14–15 ET only')}
        </text>
      </svg>
      <figcaption className="kz-caption">
        {t('Every Silver Bullet sits inside or adjacent to a Kill Zone, but narrows execution to one 60-minute window requiring Sweep, Displacement, and an FVG retest.')}
      </figcaption>
    </figure>
  );
};

export const KillZonesAmdComicDiagram: React.FC = () => {
  const { t } = useTranslation();
  return (
    <figure className="kz-card" data-kz-figure="amd-flow">
      <div className="kz-card-head">
        <div className="kz-card-title">
          <Repeat size={16} aria-hidden="true" />
          <span>{t('3-Panel Study Comic: Midday Chop Trap vs. Kill Zone AMD Discipline')}</span>
        </div>
      </div>
      <svg
        viewBox="0 0 760 235"
        className="kz-svg"
        role="img"
        aria-label={t('Three-panel stick-figure comic contrasting midday chop trading against waiting for a Kill Zone sweep and structure shift')}
      >
        <rect x="8" y="8" width="744" height="219" rx="12" fill="var(--rr-paper)" stroke="var(--kz-border)" />

        {/* Panel 1 */}
        <rect x="22" y="22" width="224" height="190" rx="10" fill="var(--kz-crimson-bg)" stroke="var(--kz-crimson)" />
        <text x="134" y="44" textAnchor="middle" fill="var(--kz-crimson)" fontSize="11.5" fontWeight="700">
          {t('1. Trapped in Lunch Chop')}
        </text>
        {/* Choppy price line */}
        <polyline points="42,102 68,80 92,112 118,78 144,114 170,84 196,106" fill="none" stroke="var(--kz-crimson)" strokeWidth="2.2" />
        {/* Stick figure frowning */}
        <circle cx="212" cy="82" r="10" fill="none" stroke="var(--kz-ink)" strokeWidth="1.8" />
        <line x1="212" y1="92" x2="212" y2="122" stroke="var(--kz-ink)" strokeWidth="1.8" />
        <line x1="198" y1="104" x2="226" y2="104" stroke="var(--kz-ink)" strokeWidth="1.8" />
        <line x1="212" y1="122" x2="202" y2="142" stroke="var(--kz-ink)" strokeWidth="1.8" />
        <line x1="212" y1="122" x2="222" y2="142" stroke="var(--kz-ink)" strokeWidth="1.8" />
        <text x="134" y="170" textAnchor="middle" fill="var(--kz-ink)" fontSize="10.5">{t('12:30 ET: thin volume whipsaws')}</text>
        <text x="134" y="190" textAnchor="middle" fill="var(--kz-muted)" fontSize="10">{t('Clock treated as an entry excuse')}</text>

        {/* Panel 2 */}
        <rect x="268" y="22" width="224" height="190" rx="10" fill="var(--kz-amber-bg)" stroke="var(--kz-amber)" />
        <text x="380" y="44" textAnchor="middle" fill="var(--kz-amber)" fontSize="11.5" fontWeight="700">
          {t('2. Wait for Kill Zone Sweep')}
        </text>
        <rect x="288" y="90" width="84" height="36" rx="4" fill="var(--kz-cyan)" fillOpacity="0.16" stroke="var(--kz-cyan)" strokeDasharray="4 3" />
        <polyline points="292,108 326,104 358,112 384,74 406,96" fill="none" stroke="var(--kz-amber)" strokeWidth="2.2" />
        <circle cx="384" cy="74" r="4" fill="var(--kz-amber)" />
        <circle cx="456" cy="82" r="10" fill="none" stroke="var(--kz-ink)" strokeWidth="1.8" />
        <line x1="456" y1="92" x2="456" y2="122" stroke="var(--kz-ink)" strokeWidth="1.8" />
        <line x1="442" y1="104" x2="470" y2="104" stroke="var(--kz-ink)" strokeWidth="1.8" />
        <line x1="456" y1="122" x2="446" y2="142" stroke="var(--kz-ink)" strokeWidth="1.8" />
        <line x1="456" y1="122" x2="466" y2="142" stroke="var(--kz-ink)" strokeWidth="1.8" />
        <text x="380" y="170" textAnchor="middle" fill="var(--kz-ink)" fontSize="10.5">{t('02:30–03:30 ET: Asia High swept')}</text>
        <text x="380" y="190" textAnchor="middle" fill="var(--kz-muted)" fontSize="10">{t('Observe patiently; wait for MSS')}</text>

        {/* Panel 3 */}
        <rect x="514" y="22" width="224" height="190" rx="10" fill="var(--kz-emerald-bg)" stroke="var(--kz-emerald)" />
        <text x="626" y="44" textAnchor="middle" fill="var(--kz-emerald)" fontSize="11.5" fontWeight="700">
          {t('3. Post-MSS Structure Entry')}
        </text>
        <polyline points="536,80 562,118 584,96 614,142" fill="none" stroke="var(--kz-emerald)" strokeWidth="2.4" />
        <rect x="556" y="92" width="52" height="16" rx="3" fill="var(--kz-indigo)" fillOpacity="0.24" stroke="var(--kz-indigo)" />
        <circle cx="696" cy="82" r="10" fill="none" stroke="var(--kz-ink)" strokeWidth="1.8" />
        <line x1="696" y1="92" x2="696" y2="122" stroke="var(--kz-ink)" strokeWidth="1.8" />
        <line x1="682" y1="100" x2="710" y2="94" stroke="var(--kz-ink)" strokeWidth="1.8" />
        <line x1="696" y1="122" x2="686" y2="142" stroke="var(--kz-ink)" strokeWidth="1.8" />
        <line x1="696" y1="122" x2="706" y2="142" stroke="var(--kz-ink)" strokeWidth="1.8" />
        <text x="626" y="170" textAnchor="middle" fill="var(--kz-ink)" fontSize="10.5">{t('Clean FVG retest + defined stop')}</text>
        <text x="626" y="190" textAnchor="middle" fill="var(--kz-muted)" fontSize="10">{t('Failures still happen; manage risk')}</text>
      </svg>
      <figcaption className="kz-caption">
        {t('Discipline comes from sitting out low-volume dead zones and waiting for a Kill Zone liquidity sweep plus Market Structure Shift—while accepting that valid setups can still fail.')}
      </figcaption>
    </figure>
  );
};

export const KillZonesSequenceSimulator: React.FC<{ staticOnly?: boolean }> = ({
  staticOnly = false,
}) => {
  const { t } = useTranslation();
  const [stageIdx, setStageIdx] = useState(0);

  const stages = [
    {
      label: '1. Asia Range (20:00–00:00 ET)',
      tag: 'Phase: Accumulation',
      title: 'Mark Overnight Highs & Lows Around Midnight Open',
      desc: 'Tokyo and Sydney desks establish a compact price box on EUR/USD, GBP/USD, and NQ while JPY/AUD pairs see active flow. Record the Asian High and Asian Low as resting liquidity pools without forcing premature breakouts.',
    },
    {
      label: '2. London Open Sweep (02:00–05:00 ET)',
      tag: 'Phase: Manipulation / Judas',
      title: 'Watch for an Initial False Probe Past the Asian Box',
      desc: 'As Frankfurt and London desks open, spreads tighten and volume surges. Price frequently spikes past one side of the Asian Range (02:00–03:30 ET) before printing a Market Structure Shift and 03:00–04:00 Silver Bullet FVG—though dead-London chop can still occur if Asia over-expanded.',
    },
    {
      label: '3. NY AM Expansion (08:30–11:00 ET)',
      tag: 'Phase: Distribution',
      title: 'Align FX Overlap (07–10) & Index Cash Open (08:30–11)',
      desc: '08:30 ET U.S. macro releases and the 09:30 ET NYSE opening bell inject maximum cross-market volume. Forex extends or reverses the London leg, while NQ and ES sweep pre-market highs/lows into the 10:00–11:00 ET NY AM Silver Bullet.',
    },
    {
      label: '4. London Close / Profit-Taking (10:00–12:00 ET)',
      tag: 'Phase: Rebalancing',
      title: 'Respect European Desk Squaring Before the Noon Lull',
      desc: 'Between 10:00 and 12:00 ET, London desks square intraday exposure, often halting morning trends or triggering measured counter-moves. By 12:00–13:30 ET NY Lunch, step back until afternoon flow returns at 13:30 ET.',
    },
  ];

  const active = stages[stageIdx];

  return (
    <figure className="kz-card" data-kz-figure="sequence">
      <div className="kz-card-head">
        <div className="kz-card-title">
          <Compass size={16} aria-hidden="true" />
          <span>{t('Interactive 4-Stage Daily Kill Zone Progression Simulator')}</span>
        </div>
        {!staticOnly && (
          <div className="kz-btn-row">
            {stages.map((s, idx) => (
              <button
                key={s.label}
                type="button"
                className={`kz-btn ${stageIdx === idx ? 'is-active' : ''}`}
                onClick={() => setStageIdx(idx)}
              >
                {t(`Stage ${idx + 1}`)}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="kz-stage-box">
        <div className="kz-stage-meta">
          <span className="kz-stage-pill">{t(active.label)}</span>
          <span className="kz-stage-tag">{t(active.tag)}</span>
        </div>
        <strong className="kz-stage-title">{t(active.title)}</strong>
        <p className="kz-stage-desc">{t(active.desc)}</p>
      </div>
      <figcaption className="kz-caption">
        {t('Step through all four daily session blocks to see how overnight range mapping hands off liquidity references into London, New York AM, and London Close.')}
      </figcaption>
    </figure>
  );
};

export const KillZonesClassifierCalculator: React.FC<{ staticOnly?: boolean }> = ({
  staticOnly = false,
}) => {
  const { t } = useTranslation();
  const [nyHour, setNyHour] = useState(9);
  const [nyMinute, setNyMinute] = useState(45);
  const [dstMode, setDstMode] = useState<DstMode>('edt');
  const [assetClass, setAssetClass] = useState<AssetClass>('indices');

  const presets: Array<{
    label: string;
    hour: number;
    minute: number;
    asset: AssetClass;
  }> = [
    { label: 'London Open 03:15', hour: 3, minute: 15, asset: 'forex' },
    { label: 'NY Macro 09:45', hour: 9, minute: 45, asset: 'indices' },
    { label: 'NY AM SB 10:20', hour: 10, minute: 20, asset: 'indices' },
    { label: 'NY Lunch Chop 12:30', hour: 12, minute: 30, asset: 'indices' },
    { label: 'Asia Range 21:30', hour: 21, minute: 30, asset: 'forex' },
  ];

  const result = classifyKillZoneTime(nyHour, nyMinute, dstMode, assetClass);

  const badgeLabel =
    result.killZoneBadge === 'prime'
      ? 'Prime Window'
      : result.killZoneBadge === 'caution'
        ? 'Secondary / Prep'
        : 'Stand Aside / Quiet';

  return (
    <figure className="kz-card" data-kz-figure="calculator">
      <div className="kz-card-head">
        <div className="kz-card-title">
          <Sliders size={16} aria-hidden="true" />
          <span>{t('Kill Zone, Silver Bullet & World Clock Classifier')}</span>
        </div>
      </div>

      {!staticOnly && (
        <>
          <div className="kz-preset-row">
            {presets.map((p) => {
              const active = nyHour === p.hour && nyMinute === p.minute && assetClass === p.asset;
              return (
                <button
                  key={p.label}
                  type="button"
                  className={`kz-btn ${active ? 'is-active' : ''}`}
                  onClick={() => {
                    setNyHour(p.hour);
                    setNyMinute(p.minute);
                    setAssetClass(p.asset);
                  }}
                >
                  {t(p.label)}
                </button>
              );
            })}
          </div>

          <div className="kz-calc-grid">
            <label className="kz-field">
              <span>{t('New York Hour (0–23)')}</span>
              <input
                type="number"
                min={0}
                max={23}
                value={nyHour}
                onChange={(e) => setNyHour(Math.max(0, Math.min(23, Number(e.target.value) || 0)))}
              />
            </label>
            <label className="kz-field">
              <span>{t('New York Minute (0–59)')}</span>
              <input
                type="number"
                min={0}
                max={59}
                value={nyMinute}
                onChange={(e) => setNyMinute(Math.max(0, Math.min(59, Number(e.target.value) || 0)))}
              />
            </label>
            <label className="kz-field">
              <span>{t('New York DST Season')}</span>
              <select value={dstMode} onChange={(e) => setDstMode(e.target.value as DstMode)}>
                <option value="edt">{t('EDT (Summer, UTC-4)')}</option>
                <option value="est">{t('EST (Winter, UTC-5)')}</option>
              </select>
            </label>
            <label className="kz-field">
              <span>{t('Asset Class')}</span>
              <select value={assetClass} onChange={(e) => setAssetClass(e.target.value as AssetClass)}>
                <option value="forex">{t('Spot Forex (EUR/USD, GBP/USD)')}</option>
                <option value="indices">{t('U.S. Index Futures (NQ, ES)')}</option>
              </select>
            </label>
          </div>
        </>
      )}

      <div className="kz-metrics-row">
        <div className="kz-metric">
          <div className="kz-metric-label">{t('New York Clock')}</div>
          <div className="kz-metric-val">{result.nyTimeLabel}</div>
        </div>
        <div className="kz-metric">
          <div className="kz-metric-label">{t('UTC Reference')}</div>
          <div className="kz-metric-val">{result.utcTimeLabel}</div>
        </div>
        <div className="kz-metric">
          <div className="kz-metric-label">{t('London Local')}</div>
          <div className="kz-metric-val">{result.londonTimeLabel}</div>
        </div>
        <div className="kz-metric">
          <div className="kz-metric-label">{t('Pakistan (PKT UTC+5)')}</div>
          <div className="kz-metric-val">{result.pktTimeLabel}</div>
        </div>
      </div>

      <div className="kz-calc-verdict">
        <div>
          <strong>{t('Active Kill Zone:')}</strong>{' '}
          <span>{t(result.activeKillZone)}</span>
          <span className={`kz-badge is-${result.killZoneBadge}`}>{t(badgeLabel)}</span>
        </div>
        <div>
          <strong>{t('Silver Bullet Status:')}</strong>{' '}
          <span>{t(result.activeSilverBullet)}</span>
        </div>
        <div>
          <strong>{t('20-Minute Macro Check:')}</strong>{' '}
          <span>{t(result.macroNote)}</span>
        </div>
        <div>
          <strong>{t('Spread & Volume Profile:')}</strong>{' '}
          <span>{t(result.spreadAndVolumeNote)}</span>
        </div>
        <div>
          <strong>{t('Execution Filter Note:')}</strong>{' '}
          <span>{t(result.contextNote)}</span>
        </div>
      </div>

      <figcaption className="kz-caption">
        {t('World-clock converter for educational timing alignment only; remember UK and US DST switch dates differ by 1–3 weeks each spring and autumn.')}
      </figcaption>
    </figure>
  );
};

export const KillZonesChecklist: React.FC<{ staticOnly?: boolean }> = ({
  staticOnly = false,
}) => {
  const { t } = useTranslation();
  const failureBranches = [
    {
      title: 'Branch A: Oversized Asia Range',
      desc: 'Asia already consumed most of the daily range; London frequently stalls in sideways consolidation.',
    },
    {
      title: 'Branch B: Dual-Side News Spike',
      desc: '08:30 CPI/NFP or 14:00 FOMC clears both highs and lows rapidly, causing slippage.',
    },
    {
      title: 'Branch C: Lunch Chop / Clock Impulse',
      desc: 'Forcing trades in 12:00–13:30 ET chop or entering purely because a session hour began.',
    },
  ];

  const items = [
    'Confirm TradingView clock is pinned to America/New_York (not a fixed UTC or local offset).',
    'Verify today’s high-impact macro calendar (08:30 ET data, 10:00 ET releases, 14:00 ET FOMC).',
    'Match the active Kill Zone to your instrument (02:00–05:00 / 07:00–10:00 FX vs. 08:30–11:00 Indices).',
    'Check Asian Range size relative to recent daily range—stand aside if Asia already over-extended.',
    'Wait for an external liquidity sweep plus Market Structure Shift (MSS) and FVG—never trade the clock alone.',
    'Avoid new entries during 12:00–13:30 ET lunch chop and 17:00–18:00 ET rollover/maintenance.',
  ];

  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  const pct = Math.round((checked.filter(Boolean).length / items.length) * 100);

  return (
    <figure className="kz-card" data-kz-figure="checklist">
      <div className="kz-card-head">
        <div className="kz-card-title">
          <CheckSquare size={16} aria-hidden="true" />
          <span>{t('3 Kill-Zone Failure Branches & 6-Gate Pre-Session Checklist')}</span>
        </div>
        <span className="kz-metric-val">{pct}%</span>
      </div>

      <div className="kz-branches-grid">
        {failureBranches.map((branch) => (
          <div key={branch.title} className="kz-branch-card">
            <strong>{t(branch.title)}</strong>
            <span>{t(branch.desc)}</span>
          </div>
        ))}
      </div>

      <div className="kz-checklist">
        {items.map((item, idx) => (
          <label key={item} className="kz-check-item">
            <input
              type="checkbox"
              disabled={staticOnly}
              checked={checked[idx]}
              onChange={() => setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)))}
            />
            <span>{t(item)}</span>
          </label>
        ))}
      </div>
      <div className="kz-meter-track">
        <div className="kz-meter-fill" style={{ width: `${pct}%` }} />
      </div>
    </figure>
  );
};
