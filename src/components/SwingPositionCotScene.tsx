import React, { useEffect, useState } from 'react';
import { Layers, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type SwingBranch = 'htf-ltf' | 'quarterly' | 'pyramid';

interface SyncFrame {
  htf: { o: number; h: number; l: number; c: number };
  ltf: { o: number; h: number; l: number; c: number };
}

const BRANCHES: Record<
  SwingBranch,
  {
    label: string;
    badge: string;
    headline: string;
    subline: string;
    leftLabel: string;
    rightLabel: string;
    footer: string;
    frames: SyncFrame[];
  }
> = {
  'htf-ltf': {
    label: 'HTF Weekly/COT → 4H Entry',
    badge: '40/60-Day IPDA',
    headline: 'DAILY / WEEKLY CONTEXT ↔ 4-HOUR REFINEMENT',
    subline: 'COT PUBLICATION LAG RESPECTED · 4H OTE/FVG REFINES ENTRY WITHOUT ELIMINATING GAP RISK',
    leftLabel: 'HTF (DAILY / WEEKLY)',
    rightLabel: 'LTF (4H REFINEMENT)',
    footer: 'Dashed projection links HTF discount reference to 4H MSS + FVG return.',
    frames: [
      { htf: { o: 196, h: 170, l: 204, c: 176 }, ltf: { o: 210, h: 194, l: 218, c: 198 } },
      { htf: { o: 176, h: 168, l: 212, c: 204 }, ltf: { o: 198, h: 192, l: 224, c: 218 } },
      { htf: { o: 204, h: 156, l: 208, c: 160 }, ltf: { o: 218, h: 174, l: 222, c: 178 } },
      { htf: { o: 160, h: 122, l: 164, c: 128 }, ltf: { o: 178, h: 146, l: 184, c: 150 } },
      { htf: { o: 128, h: 98, l: 134, c: 104 }, ltf: { o: 150, h: 112, l: 154, c: 118 } },
    ],
  },
  quarterly: {
    label: 'Quarterly Seasonal Window',
    badge: 'Q1–Q4 vs. 60-Day',
    headline: 'CALENDAR QUARTERS ≠ ROLLING 60-DAY LOOKBACKS',
    subline: 'QUARTERLY SHIFTS DO NOT ALWAYS ALIGN WITH MAR / JUN / SEP / DEC DATES',
    leftLabel: 'QUARTERLY CONTEXT',
    rightLabel: 'STAGE → SETUP → PATTERN',
    footer: 'Select observation window before evaluating a turn; no entry is valid if pattern fails.',
    frames: [
      { htf: { o: 144, h: 118, l: 152, c: 126 }, ltf: { o: 168, h: 144, l: 174, c: 150 } },
      { htf: { o: 126, h: 114, l: 166, c: 160 }, ltf: { o: 150, h: 142, l: 184, c: 178 } },
      { htf: { o: 160, h: 152, l: 194, c: 188 }, ltf: { o: 178, h: 170, l: 206, c: 200 } },
      { htf: { o: 188, h: 178, l: 218, c: 212 }, ltf: { o: 200, h: 188, l: 224, c: 218 } },
      { htf: { o: 212, h: 198, l: 232, c: 204 }, ltf: { o: 218, h: 196, l: 228, c: 202 } },
    ],
  },
  pyramid: {
    label: 'Pyramid & Trailing Guard',
    badge: 'Combined Exposure',
    headline: 'UNREALIZED PROFIT ≠ REALIZED CASH',
    subline: 'RECALCULATE COMBINED STOP & GAP RISK BEFORE ADDING ANY PYRAMID LEG',
    leftLabel: 'PRIMARY SWING LEG',
    rightLabel: 'SCALED / TRAILED LEG',
    footer: 'Include overnight swaps, weekend gaps, and correlated pairs in combined exposure.',
    frames: [
      { htf: { o: 212, h: 190, l: 218, c: 194 }, ltf: { o: 218, h: 196, l: 224, c: 200 } },
      { htf: { o: 194, h: 166, l: 198, c: 172 }, ltf: { o: 200, h: 176, l: 206, c: 180 } },
      { htf: { o: 172, h: 146, l: 178, c: 152 }, ltf: { o: 180, h: 154, l: 184, c: 158 } },
      { htf: { o: 152, h: 124, l: 158, c: 130 }, ltf: { o: 158, h: 132, l: 164, c: 138 } },
      { htf: { o: 130, h: 108, l: 136, c: 114 }, ltf: { o: 138, h: 112, l: 142, c: 118 } },
    ],
  },
};

const KEYS: SwingBranch[] = ['htf-ltf', 'quarterly', 'pyramid'];

export const SwingPositionCotScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [branch, setBranch] = useState<SwingBranch>('htf-ltf');
  const [step, setStep] = useState(staticOnly ? 4 : 1);
  const [playing, setPlaying] = useState(false);

  const active = BRANCHES[branch];
  const visibleCount = staticOnly ? active.frames.length : Math.min(active.frames.length, step + 1);

  useEffect(() => {
    if (staticOnly) { setPlaying(false); setStep(4); }
  }, [staticOnly]);

  useEffect(() => {
    if (!playing || staticOnly) return;
    const timer = window.setInterval(() => {
      setStep((prev) => {
        if (prev >= active.frames.length - 1) { setPlaying(false); return prev; }
        return prev + 1;
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, [playing, staticOnly, active.frames.length]);

  return (
    <div className="spc-scene-shell" data-spc-figure="scene">
      <div className="spc-scene-header">
        <span className="spc-scene-title">
          <Layers size={16} aria-hidden="true" />
          {t('2-Pane HTF ↔ LTF Sync & COT Stage')}
        </span>
        <div className="spc-branch-tabs" role="tablist">
          {KEYS.map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={branch === key}
              className={`spc-branch-btn ${branch === key ? 'is-active' : ''}`}
              onClick={() => { setBranch(key); setPlaying(false); setStep(staticOnly ? 4 : 1); }}
            >
              {t(BRANCHES[key].label)}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 640 295" className="spc-svg-stage" role="img" aria-label={t(active.label)}>
        <rect x="0" y="0" width="640" height="295" rx="12" fill="#1E1E1E" />
        <text x="20" y="28" fill="#FBBF24" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">{active.headline}</text>
        <text x="20" y="45" fill="#A1A1AA" fontSize="9.5" fontFamily="var(--font-sans)">{active.subline}</text>
        <rect x="486" y="16" width="134" height="24" rx="12" fill="#252525" stroke="#FBBF24" />
        <text x="553" y="32" textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontWeight="600" fontFamily="var(--font-mono)">{active.badge}</text>

        {/* Left Pane */}
        <rect x="20" y="62" width="286" height="186" rx="10" fill="#252525" stroke="#3F3F46" />
        <text x="34" y="82" fill="#E4E4E7" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">{active.leftLabel}</text>
        {active.frames.slice(0, visibleCount).map((f, i) => {
          const x = 60 + i * 48;
          const bull = f.htf.c < f.htf.o;
          const top = Math.min(f.htf.o, f.htf.c);
          const h = Math.max(6, Math.abs(f.htf.c - f.htf.o));
          return (
            <g key={i}>
              <line x1={x} y1={f.htf.h} x2={x} y2={f.htf.l} stroke={bull ? '#34D399' : '#FB7185'} strokeWidth="1.6" />
              <rect x={x - 8} y={top} width="16" height={h} rx="2" fill={bull ? '#10B981' : '#E11D48'} />
            </g>
          );
        })}

        {/* Dashed Sync Line */}
        <line x1="296" y1="158" x2="344" y2="158" stroke="#FBBF24" strokeWidth="1.6" strokeDasharray="4 4" />

        {/* Right Pane */}
        <rect x="334" y="62" width="286" height="186" rx="10" fill="#252525" stroke="#FBBF24" />
        <text x="348" y="82" fill="#FDE68A" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">{active.rightLabel}</text>
        {active.frames.slice(0, visibleCount).map((f, i) => {
          const x = 374 + i * 48;
          const bull = f.ltf.c < f.ltf.o;
          const top = Math.min(f.ltf.o, f.ltf.c);
          const h = Math.max(6, Math.abs(f.ltf.c - f.ltf.o));
          return (
            <g key={i}>
              <line x1={x} y1={f.ltf.h} x2={x} y2={f.ltf.l} stroke={bull ? '#34D399' : '#FB7185'} strokeWidth="1.6" />
              <rect x={x - 7} y={top} width="14" height={h} rx="2" fill={bull ? '#10B981' : '#E11D48'} />
            </g>
          );
        })}

        <text x="20" y="274" fill="#D4D4D8" fontSize="10.5" fontFamily="var(--font-sans)">{active.footer}</text>
      </svg>

      {!staticOnly && (
        <div className="spc-scene-controls">
          <button type="button" className="spc-ctrl-btn" onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            <span>{playing ? t('Pause') : t('Play')}</span>
          </button>
          <button type="button" className="spc-ctrl-btn" onClick={() => { setPlaying(false); setStep((s) => Math.max(0, s - 1)); }}>
            <SkipBack size={14} aria-hidden="true" />
            <span>{t('Step Back')}</span>
          </button>
          <button type="button" className="spc-ctrl-btn" onClick={() => { setPlaying(false); setStep((s) => Math.min(active.frames.length - 1, s + 1)); }}>
            <SkipForward size={14} aria-hidden="true" />
            <span>{t('Step Forward')}</span>
          </button>
          <button type="button" className="spc-ctrl-btn" onClick={() => { setPlaying(false); setStep(0); }}>
            <RotateCcw size={14} aria-hidden="true" />
            <span>{t('Reset')}</span>
          </button>
          <span className="spc-step-counter">{`${visibleCount} / ${active.frames.length}`}</span>
        </div>
      )}
    </div>
  );
};
