import React, { useEffect, useState } from 'react';
import { Crosshair, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type OsokBranch = 'osok-seq' | 'model-8' | 'stand-down';

const BRANCHES: Record<
  OsokBranch,
  {
    label: string;
    badge: string;
    headline: string;
    subline: string;
    panels: { num: string; title: string; note1: string; note2: string; accent: string }[];
  }
> = {
  'osok-seq': {
    label: 'OSOK Mon–Wed Sweep → OTE',
    badge: 'Model 9 Sequence',
    headline: '5-PANEL PROGRESSIVE OSOK SEQUENCE',
    subline: 'HTF DOL → MON–WED SWEEP → LTF MSS → OTE / FVG → EXPANSION OR STOP',
    panels: [
      { num: '01', title: 'HTF DOL', note1: 'Weekly range', note2: 'bias declared', accent: '#38BDF8' },
      { num: '02', title: 'SWEEP', note1: 'Mon–Wed raid', note2: 'of prior pool', accent: '#F59E0B' },
      { num: '03', title: 'MSS', note1: 'Displacement', note2: 'breaks swing', accent: '#10B981' },
      { num: '04', title: 'OTE / FVG', note1: '62–79% entry', note2: 'tight stop set', accent: '#A855F7' },
      { num: '05', title: 'OUTCOME', note1: '50–75p goal', note2: 'or logged loss', accent: '#22C55E' },
    ],
  },
  'model-8': {
    label: 'Model 8 Precision Entry',
    badge: 'Entry ≠ Management',
    headline: 'SEPARATE TRIGGER FROM MANAGEMENT RULES',
    subline: '25-PIP OBJECTIVE IS A PLANNING TARGET—NOT A 6% MONTHLY COMPOUNDING PROMISE',
    panels: [
      { num: '01', title: 'RANGE', note1: 'Declared HTF', note2: 'reference', accent: '#38BDF8' },
      { num: '02', title: 'ENTRY', note1: 'PD Array +', note2: 'LTF trigger', accent: '#10B981' },
      { num: '03', title: 'STOP', note1: 'Pre-defined', note2: 'invalidation', accent: '#F43F5E' },
      { num: '04', title: 'LOCK +25', note1: 'Stop move vs.', note2: 'partial exit', accent: '#F59E0B' },
      { num: '05', title: 'EXPIRY', note1: 'Close or trail', note2: 'at cutoff', accent: '#94A3B8' },
    ],
  },
  'stand-down': {
    label: 'Stopped Out → Stand Down',
    badge: 'Anti-Overtrading',
    headline: 'EXPECT LOSSES & NO-TRADE WEEKS',
    subline: 'DO NOT FORCE A SETUP ON THURSDAY/FRIDAY OR REVENGE-TRADE A STOPPED SHOT',
    panels: [
      { num: '01', title: '1 SHOT', note1: 'Single planned', note2: 'weekly risk', accent: '#38BDF8' },
      { num: '02', title: 'STOP HIT', note1: 'Invalidation', note2: 'triggered', accent: '#F43F5E' },
      { num: '03', title: 'LOG -1R', note1: 'Record after', note2: 'spreads/fees', accent: '#F59E0B' },
      { num: '04', title: 'NO CHASE', note1: 'Zero revenge', note2: 're-entries', accent: '#FB7185' },
      { num: '05', title: 'RESET', note1: 'Wait for next', note2: 'clean week', accent: '#10B981' },
    ],
  },
};

const KEYS: OsokBranch[] = ['osok-seq', 'model-8', 'stand-down'];

export const PrecisionOsokScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [branch, setBranch] = useState<OsokBranch>('osok-seq');
  const [step, setStep] = useState(staticOnly ? 4 : 1);
  const [playing, setPlaying] = useState(false);

  const active = BRANCHES[branch];
  const visibleCount = staticOnly ? active.panels.length : Math.min(active.panels.length, step + 1);

  useEffect(() => {
    if (staticOnly) { setPlaying(false); setStep(4); }
  }, [staticOnly]);

  useEffect(() => {
    if (!playing || staticOnly) return;
    const timer = window.setInterval(() => {
      setStep((prev) => {
        if (prev >= active.panels.length - 1) { setPlaying(false); return prev; }
        return prev + 1;
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, [playing, staticOnly, active.panels.length]);

  return (
    <div className="pos-scene-shell" data-pos-figure="scene">
      <div className="pos-scene-header">
        <span className="pos-scene-title">
          <Crosshair size={16} aria-hidden="true" />
          {t('5-Panel OSOK Progressive Sequence')}
        </span>
        <div className="pos-branch-tabs" role="tablist">
          {KEYS.map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={branch === key}
              className={`pos-branch-btn ${branch === key ? 'is-active' : ''}`}
              onClick={() => { setBranch(key); setPlaying(false); setStep(staticOnly ? 4 : 1); }}
            >
              {t(BRANCHES[key].label)}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 640 240" className="pos-svg-stage" role="img" aria-label={t(active.label)}>
        <rect x="0" y="0" width="640" height="240" rx="12" fill="#0F172A" />
        <text x="20" y="28" fill="#A855F7" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">{active.headline}</text>
        <text x="20" y="45" fill="#94A3B8" fontSize="9.5" fontFamily="var(--font-sans)">{active.subline}</text>
        <rect x="478" y="16" width="142" height="24" rx="12" fill="#1E293B" stroke="#A855F7" />
        <text x="549" y="32" textAnchor="middle" fill="#E9D5FF" fontSize="9.5" fontWeight="600" fontFamily="var(--font-mono)">{active.badge}</text>

        {active.panels.map((p, idx) => {
          const x = 20 + idx * 122;
          const activePanel = idx < visibleCount;
          return (
            <g key={p.num} opacity={activePanel ? 1 : 0.28}>
              <rect x={x} y="68" width="112" height="142" rx="8" fill="#1E293B" stroke={activePanel ? p.accent : '#334155'} strokeWidth={activePanel ? 1.5 : 1} />
              <text x={x + 12} y="90" fill={p.accent} fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">{p.num}</text>
              <text x={x + 12} y="116" fill="#F8FAFC" fontSize="11.5" fontWeight="700" fontFamily="var(--font-sans)">{p.title}</text>
              <text x={x + 12} y="146" fill="#CBD5E1" fontSize="10" fontFamily="var(--font-sans)">{p.note1}</text>
              <text x={x + 12} y="164" fill="#94A3B8" fontSize="10" fontFamily="var(--font-sans)">{p.note2}</text>
            </g>
          );
        })}
      </svg>

      {!staticOnly && (
        <div className="pos-scene-controls">
          <button type="button" className="pos-ctrl-btn" onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            <span>{playing ? t('Pause') : t('Play')}</span>
          </button>
          <button type="button" className="pos-ctrl-btn" onClick={() => { setPlaying(false); setStep((s) => Math.max(0, s - 1)); }}>
            <SkipBack size={14} aria-hidden="true" />
            <span>{t('Step Back')}</span>
          </button>
          <button type="button" className="pos-ctrl-btn" onClick={() => { setPlaying(false); setStep((s) => Math.min(active.panels.length - 1, s + 1)); }}>
            <SkipForward size={14} aria-hidden="true" />
            <span>{t('Step Forward')}</span>
          </button>
          <button type="button" className="pos-ctrl-btn" onClick={() => { setPlaying(false); setStep(0); }}>
            <RotateCcw size={14} aria-hidden="true" />
            <span>{t('Reset')}</span>
          </button>
          <span className="pos-step-counter">{`${visibleCount} / ${active.panels.length}`}</span>
        </div>
      )}
    </div>
  );
};
