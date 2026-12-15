import React, { useEffect, useId, useState } from 'react';
import { Eye, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type ObsidianBranch = 'protraction' | 'reversion' | 'outcomes';

interface CandleBar {
  o: number;
  h: number;
  l: number;
  c: number;
  glow?: boolean;
}

const BRANCHES: Record<
  ObsidianBranch,
  {
    label: string;
    badge: string;
    headline: string;
    subline: string;
    ceY: number;
    ceLabel: string;
    pillX: number;
    pillY: number;
    pillText: string;
    glowX: number;
    glowY: number;
    cardATitle: string;
    cardALine1: string;
    cardALine2: string;
    cardBTitle: string;
    cardBLine1: string;
    cardBLine2: string;
    candles: CandleBar[];
  }
> = {
  protraction: {
    label: 'Anchored Protraction',
    badge: '09:40 → 09:50 NY',
    headline: 'MORNING PROTRACTION INTO DAILY CE',
    subline: 'DAILY REFERENCE 120–128 · CE 124 · PRE-MARKET 100–116',
    ceY: 96,
    ceLabel: 'Daily CE 124 (Invalidation)',
    pillX: 222,
    pillY: 64,
    pillText: 'Protraction high 124',
    glowX: 222,
    glowY: 92,
    cardATitle: 'PROTRACTION ≠ REVERSAL',
    cardALine1: 'Rising into 120–128 is only',
    cardALine2: 'the test event, not proof.',
    cardBTitle: 'QUALIFYING RESPONSE',
    cardBLine1: 'Requires close below 120',
    cardBLine2: 'before evaluating return.',
    candles: [
      { o: 224, h: 204, l: 230, c: 210 },
      { o: 210, h: 186, l: 214, c: 192 },
      { o: 192, h: 146, l: 196, c: 152 },
      { o: 152, h: 112, l: 158, c: 118 },
      { o: 118, h: 90, l: 132, c: 126, glow: true },
      { o: 126, h: 120, l: 162, c: 156 },
      { o: 156, h: 148, l: 190, c: 184 },
      { o: 184, h: 178, l: 214, c: 208 },
    ],
  },
  reversion: {
    label: 'Range Re-Versioning',
    badge: 'V1 (110) → V2 (112)',
    headline: 'TIMESTAMPED RANGE VERSIONING',
    subline: '100→120 AT 09:40 (MID 110) · 100→124 AT 09:50 (MID 112)',
    ceY: 132,
    ceLabel: 'Midpoint V2 = 112.00',
    pillX: 184,
    pillY: 70,
    pillText: 'V2 high 124',
    glowX: 184,
    glowY: 98,
    cardATitle: 'V1 GRID (09:40 NY)',
    cardALine1: 'Anchor 100→120 · Width 20',
    cardALine2: 'Midpoint 110 known at 09:40.',
    cardBTitle: 'V2 GRID (09:50 NY)',
    cardBLine1: 'Anchor 100→124 · Width 24',
    cardBLine2: 'Log replacement timestamp.',
    candles: [
      { o: 228, h: 212, l: 234, c: 216 },
      { o: 216, h: 174, l: 220, c: 178 },
      { o: 178, h: 118, l: 182, c: 124 },
      { o: 124, h: 92, l: 134, c: 118, glow: true },
      { o: 118, h: 112, l: 150, c: 144 },
      { o: 144, h: 138, l: 176, c: 170 },
      { o: 170, h: 164, l: 202, c: 196 },
      { o: 196, h: 190, l: 222, c: 214 },
    ],
  },
  outcomes: {
    label: 'Missing vs. Failed Return',
    badge: 'Audit Categories',
    headline: 'NO FILL ≠ FILLED FAILURE',
    subline: 'LIMIT 121.00 UNTOUCHED (120.75) IS NO FILL · >124 IS FAILURE',
    ceY: 114,
    ceLabel: 'Return Limit = 121.00',
    pillX: 222,
    pillY: 82,
    pillText: 'Missed by 0.25',
    glowX: 222,
    glowY: 116,
    cardATitle: 'MISSING RETURN (NO FILL)',
    cardALine1: 'Falls 120→116 without 121.',
    cardALine2: 'Zero paper profit awarded.',
    cardBTitle: 'FILLED FAILURE',
    cardBLine1: 'Fills 121, then closes >124.',
    cardBLine2: 'Logged as full -1R stop-out.',
    candles: [
      { o: 184, h: 152, l: 190, c: 158 },
      { o: 158, h: 126, l: 164, c: 132 },
      { o: 132, h: 128, l: 166, c: 160 },
      { o: 160, h: 154, l: 184, c: 178 },
      { o: 178, h: 118, l: 182, c: 136, glow: true },
      { o: 136, h: 132, l: 178, c: 172 },
      { o: 172, h: 168, l: 212, c: 206 },
      { o: 206, h: 198, l: 234, c: 228 },
    ],
  },
};

const KEYS: ObsidianBranch[] = ['protraction', 'reversion', 'outcomes'];

export const ObsidianModelScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [branch, setBranch] = useState<ObsidianBranch>('protraction');
  const [step, setStep] = useState(staticOnly ? 7 : 2);
  const [playing, setPlaying] = useState(false);

  const active = BRANCHES[branch];
  const visibleCount = staticOnly ? active.candles.length : Math.min(active.candles.length, step + 1);

  useEffect(() => {
    if (staticOnly) {
      setPlaying(false);
      setStep(7);
    }
  }, [staticOnly]);

  useEffect(() => {
    if (!playing || staticOnly) return;
    const timer = window.setInterval(() => {
      setStep((prev) => {
        if (prev >= active.candles.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, [playing, staticOnly, active.candles.length]);

  return (
    <div className="obs-scene-shell" data-obs-figure="scene">
      <div className="obs-scene-header">
        <span className="obs-scene-title">
          <Eye size={16} aria-hidden="true" />
          {t('Monochrome Glowing-Wick & State Stage')}
        </span>
        <div className="obs-branch-tabs" role="tablist">
          {KEYS.map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={branch === key}
              className={`obs-branch-btn ${branch === key ? 'is-active' : ''}`}
              onClick={() => {
                setBranch(key);
                setPlaying(false);
                setStep(staticOnly ? 7 : 2);
              }}
            >
              {t(BRANCHES[key].label)}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 640 310" className="obs-svg-stage" role="img" aria-label={t(active.label)}>
        <defs>
          <radialGradient id={`glow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="640" height="310" rx="12" fill="#09090B" />

        {/* Header Zone (y: 16–54) */}
        <text x="20" y="30" fill="#F4F4F5" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)" letterSpacing="0.08em">
          {active.headline}
        </text>
        <text x="20" y="48" fill="#A1A1AA" fontSize="10" fontFamily="var(--font-sans)">
          {active.subline}
        </text>
        <rect x="480" y="18" width="140" height="24" rx="12" fill="#18181B" stroke="#52525B" />
        <text x="550" y="34" textAnchor="middle" fill="#E4E4E7" fontSize="10" fontWeight="600" fontFamily="var(--font-mono)">
          {active.badge}
        </text>

        {/* Reference Line */}
        <line x1="28" y1={active.ceY} x2="368" y2={active.ceY} stroke="#71717A" strokeWidth="1.2" strokeDasharray="4 4" />
        <text x="368" y={active.ceY + 13} textAnchor="end" fill="#D4D4D8" fontSize="10" fontFamily="var(--font-mono)">
          {active.ceLabel}
        </text>

        {/* Glow Halo + Pill */}
        <circle cx={active.glowX} cy={active.glowY} r="28" fill={`url(#glow-${uid})`} />
        <rect x={active.pillX - 70} y={active.pillY - 4} width="140" height="20" rx="10" fill="#FAFAFA" />
        <text x={active.pillX} y={active.pillY + 9} textAnchor="middle" fill="#09090B" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">
          {active.pillText}
        </text>

        {/* Monochrome Candles */}
        {active.candles.slice(0, visibleCount).map((c, idx) => {
          const x = 58 + idx * 38;
          const top = Math.min(c.o, c.c);
          const bodyH = Math.max(6, Math.abs(c.c - c.o));
          const isBull = c.c < c.o;
          const fill = c.glow ? '#FAFAFA' : isBull ? '#D4D4D8' : '#27272A';
          const stroke = c.glow ? '#FFFFFF' : '#71717A';
          return (
            <g key={idx}>
              <line x1={x} y1={c.h} x2={x} y2={c.l} stroke={stroke} strokeWidth="1.6" />
              <rect x={x - 7} y={top} width="14" height={bodyH} rx="2" fill={fill} stroke={stroke} strokeWidth="1" />
              <text x={x} y="254" textAnchor="middle" fill="#71717A" fontSize="9.5" fontFamily="var(--font-mono)">
                {`B${idx + 1}`}
              </text>
            </g>
          );
        })}

        {/* Right State Cards */}
        <rect x="384" y="150" width="236" height="62" rx="8" fill="#18181B" stroke="#3F3F46" />
        <text x="396" y="168" fill="#A1A1AA" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">
          {active.cardATitle}
        </text>
        <text x="396" y="185" fill="#F4F4F5" fontSize="10.5" fontFamily="var(--font-sans)">
          {active.cardALine1}
        </text>
        <text x="396" y="201" fill="#A1A1AA" fontSize="10" fontFamily="var(--font-sans)">
          {active.cardALine2}
        </text>

        <rect x="384" y="222" width="236" height="62" rx="8" fill="#111113" stroke="#E4E4E7" />
        <text x="396" y="240" fill="#FAFAFA" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">
          {active.cardBTitle}
        </text>
        <text x="396" y="257" fill="#F4F4F5" fontSize="10.5" fontFamily="var(--font-sans)">
          {active.cardBLine1}
        </text>
        <text x="396" y="273" fill="#A1A1AA" fontSize="10" fontFamily="var(--font-sans)">
          {active.cardBLine2}
        </text>
      </svg>

      {!staticOnly && (
        <div className="obs-scene-controls">
          <button type="button" className="obs-ctrl-btn" onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            <span>{playing ? t('Pause') : t('Play')}</span>
          </button>
          <button type="button" className="obs-ctrl-btn" onClick={() => { setPlaying(false); setStep((s) => Math.max(0, s - 1)); }}>
            <SkipBack size={14} aria-hidden="true" />
            <span>{t('Step Back')}</span>
          </button>
          <button type="button" className="obs-ctrl-btn" onClick={() => { setPlaying(false); setStep((s) => Math.min(active.candles.length - 1, s + 1)); }}>
            <SkipForward size={14} aria-hidden="true" />
            <span>{t('Step Forward')}</span>
          </button>
          <button type="button" className="obs-ctrl-btn" onClick={() => { setPlaying(false); setStep(0); }}>
            <RotateCcw size={14} aria-hidden="true" />
            <span>{t('Reset')}</span>
          </button>
          <span className="obs-step-counter">{`${visibleCount} / ${active.candles.length}`}</span>
        </div>
      )}
    </div>
  );
};
