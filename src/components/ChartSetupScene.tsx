import React, { useEffect, useId, useState } from 'react';
import { Clock, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type SessionFocus = 'all' | 'london' | 'nyam';

interface DialStage {
  hour: number;
  timeLabel: string;
  session: string;
  role: string;
  anchor: string;
  color: string;
}

const STAGES: Record<SessionFocus, DialStage[]> = {
  all: [
    { hour: 22, timeLabel: '20:00–00:00 NY', session: 'Asian Killzone', role: 'Builds initial consolidation & Asian High/Low pools.', anchor: '00:00 Midnight Open', color: 'var(--cs-slate)' },
    { hour: 3.5, timeLabel: '02:00–05:00 NY', session: 'London Killzone', role: 'Sweeps Asian extreme & sets London Open swing.', anchor: '02:00 London Open', color: 'var(--cs-indigo)' },
    { hour: 8.5, timeLabel: '07:00–10:00 NY', session: 'NY AM Killzone', role: '08:30 macro news & 09:30 equities open drive liquidity.', anchor: '08:30 / 09:30 NY', color: 'var(--cs-gold)' },
    { hour: 14.5, timeLabel: '13:30–16:00 NY', session: 'NY PM Session', role: 'Afternoon continuation or reversal into 16:00 close.', anchor: '16:00 Cash Close', color: 'var(--cs-emerald)' },
  ],
  london: [
    { hour: 0, timeLabel: '00:00 NY', session: 'Midnight Open', role: 'Establishes the daily fair-value open reference.', anchor: '00:00 Midnight Open', color: 'var(--cs-gold)' },
    { hour: 2, timeLabel: '02:00 NY', session: 'London Open', role: 'Liquidity builds as European desks come online.', anchor: '02:00 London Start', color: 'var(--cs-indigo)' },
    { hour: 3.5, timeLabel: '03:30 NY', session: 'Judas Sweep Peak', role: 'Frequently raids Asian High or Low before reversing.', anchor: 'Asian Extreme Raid', color: 'var(--cs-crimson)' },
    { hour: 5, timeLabel: '05:00 NY', session: 'London Window End', role: 'London directional swing completes into mid-morning.', anchor: '05:00 Killzone End', color: 'var(--cs-indigo)' },
  ],
  nyam: [
    { hour: 7, timeLabel: '07:00 NY', session: 'NY AM Open', role: 'Pre-market positioning around London range extremes.', anchor: '07:00 NY AM Start', color: 'var(--cs-gold)' },
    { hour: 8.5, timeLabel: '08:30 NY', session: 'Macro Release', role: 'CPI, NFP, and GDP releases inject sudden volatility.', anchor: '08:30 News Anchor', color: 'var(--cs-crimson)' },
    { hour: 9.5, timeLabel: '09:30 NY', session: 'NYSE Equities Open', role: 'Cash index open triggers peak volume & Opening Range.', anchor: '09:30 Equities Open', color: 'var(--cs-gold)' },
    { hour: 11, timeLabel: '10:00–12:00 NY', session: 'London Close', role: 'Late-morning profit taking & Silver Bullet window.', anchor: '10:00–11:00 Window', color: 'var(--cs-teal)' },
  ],
};

function arcPath(cx: number, cy: number, r: number, startHour: number, endHour: number): string {
  const toRad = (h: number) => ((h / 24) * 360 - 90) * (Math.PI / 180);
  const a1 = toRad(startHour);
  const a2 = toRad(endHour);
  const x1 = cx + r * Math.cos(a1);
  const y1 = cy + r * Math.sin(a1);
  const x2 = cx + r * Math.cos(a2);
  const y2 = cy + r * Math.sin(a2);
  const diff = (endHour - startHour + 24) % 24;
  const large = diff > 12 ? 1 : 0;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

export const ChartSetupScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [focus, setFocus] = useState<SessionFocus>('all');
  const [stepIdx, setStepIdx] = useState(staticOnly ? 2 : 0);
  const [playing, setPlaying] = useState(!staticOnly);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (staticOnly) return;
    const q = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReduced(q.matches);
      if (q.matches) {
        setPlaying(false);
        setStepIdx(2);
      }
    };
    update();
    q.addEventListener('change', update);
    return () => q.removeEventListener('change', update);
  }, [staticOnly]);

  useEffect(() => {
    if (staticOnly || !playing || reduced) return;
    const timer = setInterval(() => {
      setStepIdx((s) => (s + 1) % 4);
    }, 1550);
    return () => clearInterval(timer);
  }, [staticOnly, playing, reduced]);

  const active = staticOnly ? 2 : stepIdx;
  const stages = STAGES[focus];
  const current = stages[active];

  const cx = 160;
  const cy = 135;
  const r = 84;
  const handRad = ((current.hour / 24) * 360 - 90) * (Math.PI / 180);
  const hx = cx + (r - 14) * Math.cos(handRad);
  const hy = cy + (r - 14) * Math.sin(handRad);

  return (
    <figure className="cs-card" data-cs-figure="scene">
      <div className="cs-card-head">
        <div className="cs-card-title">
          <Clock size={16} aria-hidden="true" />
          <span>{t('Global Session Chronometer (24-Hour NY Dial)')}</span>
        </div>
        {!staticOnly && (
          <div className="cs-btn-row">
            <button
              type="button"
              className={`cs-btn ${focus === 'all' ? 'is-active' : ''}`}
              onClick={() => {
                setFocus('all');
                setStepIdx(0);
              }}
            >
              {t('Full 24h Cycle')}
            </button>
            <button
              type="button"
              className={`cs-btn ${focus === 'london' ? 'is-active' : ''}`}
              onClick={() => {
                setFocus('london');
                setStepIdx(0);
              }}
            >
              {t('London (02–05)')}
            </button>
            <button
              type="button"
              className={`cs-btn ${focus === 'nyam' ? 'is-active' : ''}`}
              onClick={() => {
                setFocus('nyam');
                setStepIdx(0);
              }}
            >
              {t('NY AM (07–10)')}
            </button>
          </div>
        )}
      </div>

      <div className="cs-canvas-host" aria-label={t('24-hour New York session dial')}>
        <svg viewBox="0 0 720 268" className="cs-svg" role="img" aria-labelledby={`cs-scene-${uid}`}>
          <title id={`cs-scene-${uid}`}>{t('Global Session Chronometer (24-Hour NY Dial)')}</title>

          {/* Left: 24h Polar Dial */}
          <rect x="12" y="12" width="296" height="244" rx="10" fill="var(--cs-paper)" stroke="var(--cs-border)" />
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--cs-grid)" strokeWidth="14" />

          {/* Killzone Arcs */}
          <path d={arcPath(cx, cy, r, 20, 24)} fill="none" stroke="var(--cs-slate)" strokeWidth="14" opacity={focus === 'all' ? 0.9 : 0.35} />
          <path d={arcPath(cx, cy, r, 2, 5)} fill="none" stroke="var(--cs-indigo)" strokeWidth="14" opacity={focus === 'nyam' ? 0.35 : 0.95} />
          <path d={arcPath(cx, cy, r, 7, 10)} fill="none" stroke="var(--cs-gold)" strokeWidth="14" opacity={focus === 'london' ? 0.35 : 0.95} />
          <path d={arcPath(cx, cy, r, 10, 12)} fill="none" stroke="var(--cs-teal)" strokeWidth="14" opacity={0.75} />
          <path d={arcPath(cx, cy, r, 13.5, 16)} fill="none" stroke="var(--cs-emerald)" strokeWidth="14" opacity={focus === 'all' ? 0.9 : 0.35} />

          {/* Cardinal hour labels */}
          <text x={cx} y={cy - r - 14} textAnchor="middle" fill="var(--cs-ink)" fontSize="10.5" fontWeight="700" className="cs-mono">00:00</text>
          <text x={cx + r + 14} y={cy + 4} textAnchor="start" fill="var(--cs-muted)" fontSize="10" className="cs-mono">06:00</text>
          <text x={cx} y={cy + r + 20} textAnchor="middle" fill="var(--cs-muted)" fontSize="10" className="cs-mono">12:00</text>
          <text x={cx - r - 14} y={cy + 4} textAnchor="end" fill="var(--cs-muted)" fontSize="10" className="cs-mono">18:00</text>

          {/* Dial hand */}
          <line x1={cx} y1={cy} x2={hx} y2={hy} stroke={current.color} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx={hx} cy={hy} r="5.5" fill={current.color} />
          <circle cx={cx} cy={cy} r="6" fill="var(--cs-ink)" />

          {/* Right: Active Telemetry Card */}
          <rect x="322" y="12" width="386" height="244" rx="10" fill="var(--cs-paper)" stroke="var(--cs-border)" />
          <text x="344" y="42" fill="var(--cs-muted)" fontSize="10.5" fontWeight="700" className="cs-mono">
            America/New_York
          </text>
          <text x="688" y="42" textAnchor="end" fill={current.color} fontSize="11" fontWeight="700" className="cs-mono">
            {current.timeLabel}
          </text>
          <line x1="344" y1="54" x2="688" y2="54" stroke="var(--cs-grid)" />

          <text x="344" y="88" fill="var(--cs-ink)" fontSize="17" fontWeight="700">
            {t(current.session)}
          </text>
          <text x="344" y="116" fill="var(--cs-muted)" fontSize="12">
            {t(current.role)}
          </text>

          <rect x="344" y="142" width="344" height="44" rx="8" fill="var(--cs-panel)" stroke="var(--cs-grid)" />
          <text x="360" y="160" fill="var(--cs-muted)" fontSize="10">{t('Key Price Anchor')}</text>
          <text x="360" y="177" fill={current.color} fontSize="12.5" fontWeight="700" className="cs-mono">
            {t(current.anchor)}
          </text>

          {/* 4-step progress dots */}
          {stages.map((s, idx) => (
            <g key={s.timeLabel}>
              <rect
                x={344 + idx * 88}
                y="208"
                width="80"
                height="28"
                rx="6"
                fill={idx === active ? 'var(--cs-gold-soft)' : 'var(--cs-panel)'}
                stroke={idx === active ? 'var(--cs-gold)' : 'var(--cs-grid)'}
              />
              <text
                x={384 + idx * 88}
                y="226"
                textAnchor="middle"
                fill={idx === active ? 'var(--cs-ink)' : 'var(--cs-muted)'}
                fontSize="10"
                fontWeight="700"
                className="cs-mono"
              >
                {`${idx + 1} / 4`}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {!staticOnly && (
        <div className="cs-btn-row" style={{ marginTop: '0.75rem', alignItems: 'center' }}>
          <button type="button" className="cs-btn is-primary" onClick={() => setPlaying((p) => !p)} disabled={reduced}>
            {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
            <span>{t(playing ? 'Pause' : 'Play')}</span>
          </button>
          <button
            type="button"
            className="cs-btn"
            onClick={() => {
              setPlaying(false);
              setStepIdx((s) => (s + 3) % 4);
            }}
          >
            <SkipBack size={13} aria-hidden="true" />
            <span>{t('Prev')}</span>
          </button>
          <button
            type="button"
            className="cs-btn"
            onClick={() => {
              setPlaying(false);
              setStepIdx((s) => (s + 1) % 4);
            }}
          >
            <SkipForward size={13} aria-hidden="true" />
            <span>{t('Step')}</span>
          </button>
          <button
            type="button"
            className="cs-btn"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span>{t('Reset')}</span>
          </button>
        </div>
      )}

      <figcaption className="cs-caption">
        {t('Slate: Asian (20–00). Indigo: London (02–05). Gold: NY AM (07–10/11). Emerald: NY PM (13:30–16:00) New York Time.')}
      </figcaption>
    </figure>
  );
};
