import React, { useEffect, useId, useState } from 'react';
import { Eye, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type WeeklyBranch = 'classic-tue' | 'midweek-rev' | 'seek-destroy';

interface DayPoint {
  day: string;
  x: number;
  y: number;
  inflection?: boolean;
}

const BRANCHES: Record<
  WeeklyBranch,
  {
    label: string;
    badge: string;
    headline: string;
    subline: string;
    needsFirst: string;
    thenNext: string;
    banner: string;
    points: DayPoint[];
  }
> = {
  'classic-tue': {
    label: 'Classic Tuesday Expansion',
    badge: 'Mon–Fri Blueprint',
    headline: 'TUESDAY LOW OF WEEK → THURSDAY EXPANSION',
    subline: 'NEEDS FIRST: MONDAY CONSOLIDATION + TUESDAY SWEEP INTO HTF DISCOUNT',
    needsFirst: 'NEEDS FIRST: Tue sweep + MSS',
    thenNext: 'THEN: Expand Wed–Thu to DOL',
    banner: 'MISCONCEPTION: Tuesday is a scenario with an invalidation—not a guaranteed weekly low.',
    points: [
      { day: 'MON', x: 64, y: 170 },
      { day: 'TUE', x: 144, y: 214, inflection: true },
      { day: 'WED', x: 224, y: 148 },
      { day: 'THU', x: 304, y: 94, inflection: true },
      { day: 'FRI', x: 384, y: 108 },
    ],
  },
  'midweek-rev': {
    label: 'Midweek Reversal',
    badge: 'Wed/Thu Turn',
    headline: 'EARLY EXPANSION TRAP → MIDWEEK REVERSAL',
    subline: 'NEEDS FIRST: MON–WED RUN INTO HTF PREMIUM + SHARP WED/THU MSS',
    needsFirst: 'NEEDS FIRST: Wed HTF BSL sweep',
    thenNext: 'THEN: Reversal across midpoint',
    banner: 'MISCONCEPTION: Midweek reversals require a confirmed MSS—never fade blindly on Tuesday.',
    points: [
      { day: 'MON', x: 64, y: 196 },
      { day: 'TUE', x: 144, y: 142 },
      { day: 'WED', x: 224, y: 88, inflection: true },
      { day: 'THU', x: 304, y: 168, inflection: true },
      { day: 'FRI', x: 384, y: 204 },
    ],
  },
  'seek-destroy': {
    label: 'Seek & Destroy (No-Trade)',
    badge: 'Inside-Day Filter',
    headline: 'TWO-SIDED SWEEPS AHEAD OF FOMC / NFP',
    subline: 'NEEDS FIRST: RECOGNIZE OVERLAPPING RANGES · THEN: STAND ASIDE',
    needsFirst: 'NEEDS FIRST: Mon–Tue overlap',
    thenNext: 'THEN: Skip until news clears',
    banner: 'MISCONCEPTION: Forcing expansion targets inside Seek & Destroy weeks burns capital.',
    points: [
      { day: 'MON', x: 64, y: 152 },
      { day: 'TUE', x: 144, y: 118, inflection: true },
      { day: 'WED', x: 224, y: 192, inflection: true },
      { day: 'THU', x: 304, y: 122, inflection: true },
      { day: 'FRI', x: 384, y: 164 },
    ],
  },
};

const KEYS: WeeklyBranch[] = ['classic-tue', 'midweek-rev', 'seek-destroy'];

export const WeeklyRangeExpansionScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [branch, setBranch] = useState<WeeklyBranch>('classic-tue');
  const [step, setStep] = useState(staticOnly ? 4 : 1);
  const [playing, setPlaying] = useState(false);

  const active = BRANCHES[branch];
  const visibleCount = staticOnly ? active.points.length : Math.min(active.points.length, step + 1);
  const shown = active.points.slice(0, visibleCount);
  const poly = shown.map((p) => `${p.x},${p.y}`).join(' ');

  useEffect(() => {
    if (staticOnly) { setPlaying(false); setStep(4); }
  }, [staticOnly]);

  useEffect(() => {
    if (!playing || staticOnly) return;
    const timer = window.setInterval(() => {
      setStep((prev) => {
        if (prev >= active.points.length - 1) { setPlaying(false); return prev; }
        return prev + 1;
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, [playing, staticOnly, active.points.length]);

  return (
    <div className="wre-scene-shell" data-wre-figure="scene">
      <div className="wre-scene-header">
        <span className="wre-scene-title">
          <Eye size={16} aria-hidden="true" />
          {t('Dark Blueprint Weekly State Machine')}
        </span>
        <div className="wre-branch-tabs" role="tablist">
          {KEYS.map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={branch === key}
              className={`wre-branch-btn ${branch === key ? 'is-active' : ''}`}
              onClick={() => { setBranch(key); setPlaying(false); setStep(staticOnly ? 4 : 1); }}
            >
              {t(BRANCHES[key].label)}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 640 300" className="wre-svg-stage" role="img" aria-label={t(active.label)}>
        <defs>
          <pattern id={`bp-${uid}`} width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1E293B" strokeWidth="0.6" />
          </pattern>
          <pattern id={`hatch-${uid}`} width="8" height="8" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="8" stroke="#FB7185" strokeWidth="1.2" opacity="0.25" />
          </pattern>
        </defs>

        <rect x="0" y="0" width="640" height="300" rx="12" fill="#121619" />
        <rect x="0" y="0" width="640" height="300" rx="12" fill={`url(#bp-${uid})`} />

        {/* Header */}
        <text x="20" y="28" fill="#86EFAC" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)" letterSpacing="0.08em">
          {active.headline}
        </text>
        <text x="20" y="45" fill="#94A3B8" fontSize="9.5" fontFamily="var(--font-sans)">
          {active.subline}
        </text>
        <rect x="478" y="16" width="142" height="24" rx="12" fill="#1E293B" stroke="#86EFAC" />
        <text x="549" y="32" textAnchor="middle" fill="#86EFAC" fontSize="9.5" fontWeight="600" fontFamily="var(--font-mono)">
          {active.badge}
        </text>

        {/* Mon-Fri Polyline */}
        {shown.length > 1 && <polyline points={poly} fill="none" stroke="#38BDF8" strokeWidth="2.5" />}
        {shown.map((p) => (
          <g key={p.day}>
            <circle cx={p.x} cy={p.y} r={p.inflection ? 6 : 4} fill={p.inflection ? '#FB7185' : '#38BDF8'} />
            <text x={p.x} y="236" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="var(--font-mono)">{p.day}</text>
          </g>
        ))}

        {/* Right Conditional Boxes */}
        <rect x="418" y="84" width="202" height="58" rx="8" fill="#1E293B" stroke="#334155" />
        <text x="430" y="106" fill="#86EFAC" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">{active.needsFirst}</text>
        <text x="430" y="126" fill="#E2E8F0" fontSize="10.5" fontFamily="var(--font-sans)">Log timestamp &amp; invalidation.</text>

        <rect x="418" y="156" width="202" height="58" rx="8" fill="#1E293B" stroke="#38BDF8" />
        <text x="430" y="178" fill="#7DD3FC" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">{active.thenNext}</text>
        <text x="430" y="198" fill="#E2E8F0" fontSize="10.5" fontFamily="var(--font-sans)">Apply Thu/Fri cutoff equally.</text>

        {/* Diagonal-Hatched Misconception Banner */}
        <rect x="20" y="252" width="600" height="32" rx="6" fill={`url(#hatch-${uid})`} stroke="#FB7185" />
        <text x="34" y="272" fill="#FDA4AF" fontSize="10" fontFamily="var(--font-mono)">
          {active.banner}
        </text>
      </svg>

      {!staticOnly && (
        <div className="wre-scene-controls">
          <button type="button" className="wre-ctrl-btn" onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            <span>{playing ? t('Pause') : t('Play')}</span>
          </button>
          <button type="button" className="wre-ctrl-btn" onClick={() => { setPlaying(false); setStep((s) => Math.max(0, s - 1)); }}>
            <SkipBack size={14} aria-hidden="true" />
            <span>{t('Step Back')}</span>
          </button>
          <button type="button" className="wre-ctrl-btn" onClick={() => { setPlaying(false); setStep((s) => Math.min(active.points.length - 1, s + 1)); }}>
            <SkipForward size={14} aria-hidden="true" />
            <span>{t('Step Forward')}</span>
          </button>
          <button type="button" className="wre-ctrl-btn" onClick={() => { setPlaying(false); setStep(0); }}>
            <RotateCcw size={14} aria-hidden="true" />
            <span>{t('Reset')}</span>
          </button>
          <span className="wre-step-counter">{`${visibleCount} / ${active.points.length}`}</span>
        </div>
      )}
    </div>
  );
};
