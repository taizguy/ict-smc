import React, { useEffect, useState } from 'react';
import { Clock, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type ScalpBranch = 'ote-scalp' | 'session-day' | 'news-standdown';

interface SessionBar {
  o: number;
  h: number;
  l: number;
  c: number;
  session: 'asia' | 'london' | 'ny';
}

const BRANCHES: Record<
  ScalpBranch,
  {
    label: string;
    badge: string;
    headline: string;
    subline: string;
    cardATitle: string;
    cardALine1: string;
    cardALine2: string;
    cardBTitle: string;
    cardBLine1: string;
    cardBLine2: string;
    candles: SessionBar[];
  }
> = {
  'ote-scalp': {
    label: 'Model 1 OTE Scalp',
    badge: '62%–79% OTE · Split Budget',
    headline: 'PRIOR-DAY SWEEP + OTE ROTATION',
    subline: 'DIVIDE ONE 90-UNIT IDEA BUDGET ACROSS SPLIT ENTRIES (30 + 30 + 30)',
    cardATitle: 'MODEL 1 SCALP RULE',
    cardALine1: 'Wait for PDH/PDL sweep + MSS.',
    cardALine2: 'Enter 62–79% OTE or FVG.',
    cardBTitle: 'RISK & EXPIRY',
    cardBLine1: '15–20 pip example ≠ NQ pts.',
    cardBLine2: 'Cancel unfilled on window end.',
    candles: [
      { o: 184, h: 168, l: 192, c: 174, session: 'asia' },
      { o: 174, h: 166, l: 186, c: 180, session: 'asia' },
      { o: 180, h: 174, l: 212, c: 204, session: 'london' },
      { o: 204, h: 160, l: 208, c: 164, session: 'london' },
      { o: 164, h: 158, l: 184, c: 178, session: 'ny' },
      { o: 178, h: 132, l: 182, c: 138, session: 'ny' },
      { o: 138, h: 108, l: 142, c: 114, session: 'ny' },
      { o: 114, h: 98, l: 122, c: 104, session: 'ny' },
    ],
  },
  'session-day': {
    label: 'Session-Day Judas → NY',
    badge: 'Asia → London → NY AM',
    headline: 'ASIAN RANGE + LONDON JUDAS + NY EXPANSION',
    subline: 'ANCHOR ASIA TO AMERICA/NEW_YORK · LONDON BREACH IS NOT GUARANTEED REVERSAL',
    cardATitle: 'ASIAN & LONDON FRAME',
    cardALine1: 'Freeze Asia H/L in ET clock.',
    cardALine2: 'Judas needs MSS confirmation.',
    cardBTitle: 'NY AM & ADR CONTEXT',
    cardBLine1: 'ADR is a mean, not a ceiling.',
    cardBLine2: 'Write failure rule before NY.',
    candles: [
      { o: 162, h: 150, l: 174, c: 156, session: 'asia' },
      { o: 156, h: 152, l: 172, c: 166, session: 'asia' },
      { o: 166, h: 132, l: 170, c: 138, session: 'london' },
      { o: 138, h: 128, l: 168, c: 162, session: 'london' },
      { o: 162, h: 154, l: 188, c: 182, session: 'ny' },
      { o: 182, h: 176, l: 214, c: 208, session: 'ny' },
      { o: 208, h: 198, l: 234, c: 226, session: 'ny' },
      { o: 226, h: 218, l: 244, c: 238, session: 'ny' },
    ],
  },
  'news-standdown': {
    label: 'News / ADR Stand-Down',
    badge: 'CPI / NFP / FOMC',
    headline: 'HIGH-IMPACT NEWS & EXHAUSTED ADR',
    subline: 'WIDENED SPREADS & SLIPPAGE BREAK TIGHT SCALP ASSUMPTIONS',
    cardATitle: 'WHEN NOT TO TRADE',
    cardALine1: 'Stand aside before 08:30 / 14:00.',
    cardALine2: 'Skip when ADR is >= 85% spent.',
    cardBTitle: 'POST-NEWS PROTOCOL',
    cardBLine1: 'Include whipsaws & no-entry.',
    cardBLine2: 'Verify spreads before probing.',
    candles: [
      { o: 174, h: 164, l: 182, c: 168, session: 'asia' },
      { o: 168, h: 160, l: 178, c: 172, session: 'asia' },
      { o: 172, h: 158, l: 184, c: 164, session: 'london' },
      { o: 164, h: 156, l: 176, c: 170, session: 'london' },
      { o: 170, h: 92, l: 236, c: 196, session: 'ny' },
      { o: 196, h: 112, l: 224, c: 138, session: 'ny' },
      { o: 138, h: 128, l: 194, c: 182, session: 'ny' },
      { o: 182, h: 168, l: 198, c: 176, session: 'ny' },
    ],
  },
};

const KEYS: ScalpBranch[] = ['ote-scalp', 'session-day', 'news-standdown'];

export const IntradayScalpingScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [branch, setBranch] = useState<ScalpBranch>('ote-scalp');
  const [step, setStep] = useState(staticOnly ? 7 : 2);
  const [playing, setPlaying] = useState(false);

  const active = BRANCHES[branch];
  const visibleCount = staticOnly ? active.candles.length : Math.min(active.candles.length, step + 1);

  useEffect(() => {
    if (staticOnly) { setPlaying(false); setStep(7); }
  }, [staticOnly]);

  useEffect(() => {
    if (!playing || staticOnly) return;
    const timer = window.setInterval(() => {
      setStep((prev) => {
        if (prev >= active.candles.length - 1) { setPlaying(false); return prev; }
        return prev + 1;
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, [playing, staticOnly, active.candles.length]);

  const sessionColor = (s: SessionBar['session']) =>
    s === 'asia' ? '#64748B' : s === 'london' ? '#F59E0B' : '#10B981';

  return (
    <div className="isc-scene-shell" data-isc-figure="scene">
      <div className="isc-scene-header">
        <span className="isc-scene-title">
          <Clock size={16} aria-hidden="true" />
          {t('24-Hour NY-Time Session & Scalping Stage')}
        </span>
        <div className="isc-branch-tabs" role="tablist">
          {KEYS.map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={branch === key}
              className={`isc-branch-btn ${branch === key ? 'is-active' : ''}`}
              onClick={() => { setBranch(key); setPlaying(false); setStep(staticOnly ? 7 : 2); }}
            >
              {t(BRANCHES[key].label)}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 640 310" className="isc-svg-stage" role="img" aria-label={t(active.label)}>
        <rect x="0" y="0" width="640" height="310" rx="12" fill="#0F172A" />

        {/* Session Ribbon Bands */}
        <rect x="34" y="64" width="84" height="190" rx="6" fill="#334155" fillOpacity="0.22" />
        <rect x="122" y="64" width="84" height="190" rx="6" fill="#F59E0B" fillOpacity="0.12" />
        <rect x="210" y="64" width="160" height="190" rx="6" fill="#10B981" fillOpacity="0.12" />
        <text x="76" y="80" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">ASIA</text>
        <text x="164" y="80" textAnchor="middle" fill="#FCD34D" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">LONDON</text>
        <text x="290" y="80" textAnchor="middle" fill="#34D399" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">NY AM / PM</text>

        {/* Header */}
        <text x="20" y="30" fill="#34D399" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">{active.headline}</text>
        <text x="20" y="47" fill="#94A3B8" fontSize="9.5" fontFamily="var(--font-sans)">{active.subline}</text>
        <rect x="458" y="18" width="162" height="24" rx="12" fill="#1E293B" stroke="#10B981" />
        <text x="539" y="34" textAnchor="middle" fill="#6EE7B7" fontSize="9.5" fontWeight="600" fontFamily="var(--font-mono)">{active.badge}</text>

        {/* Candles */}
        {active.candles.slice(0, visibleCount).map((c, idx) => {
          const x = 56 + idx * 42;
          const top = Math.min(c.o, c.c);
          const bodyH = Math.max(6, Math.abs(c.c - c.o));
          const col = sessionColor(c.session);
          return (
            <g key={idx}>
              <line x1={x} y1={c.h} x2={x} y2={c.l} stroke={col} strokeWidth="1.6" />
              <rect x={x - 7} y={top} width="14" height={bodyH} rx="2" fill={col} />
            </g>
          );
        })}

        {/* Cards */}
        <rect x="386" y="148" width="234" height="62" rx="8" fill="#1E293B" stroke="#475569" />
        <text x="398" y="166" fill="#94A3B8" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">{active.cardATitle}</text>
        <text x="398" y="183" fill="#F8FAFC" fontSize="10.5" fontFamily="var(--font-sans)">{active.cardALine1}</text>
        <text x="398" y="199" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">{active.cardALine2}</text>

        <rect x="386" y="220" width="234" height="62" rx="8" fill="#0B1120" stroke="#10B981" />
        <text x="398" y="238" fill="#34D399" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">{active.cardBTitle}</text>
        <text x="398" y="255" fill="#F8FAFC" fontSize="10.5" fontFamily="var(--font-sans)">{active.cardBLine1}</text>
        <text x="398" y="271" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">{active.cardBLine2}</text>
      </svg>

      {!staticOnly && (
        <div className="isc-scene-controls">
          <button type="button" className="isc-ctrl-btn" onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            <span>{playing ? t('Pause') : t('Play')}</span>
          </button>
          <button type="button" className="isc-ctrl-btn" onClick={() => { setPlaying(false); setStep((s) => Math.max(0, s - 1)); }}>
            <SkipBack size={14} aria-hidden="true" />
            <span>{t('Step Back')}</span>
          </button>
          <button type="button" className="isc-ctrl-btn" onClick={() => { setPlaying(false); setStep((s) => Math.min(active.candles.length - 1, s + 1)); }}>
            <SkipForward size={14} aria-hidden="true" />
            <span>{t('Step Forward')}</span>
          </button>
          <button type="button" className="isc-ctrl-btn" onClick={() => { setPlaying(false); setStep(0); }}>
            <RotateCcw size={14} aria-hidden="true" />
            <span>{t('Reset')}</span>
          </button>
          <span className="isc-step-counter">{`${visibleCount} / ${active.candles.length}`}</span>
        </div>
      )}
    </div>
  );
};
