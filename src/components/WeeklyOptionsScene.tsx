import React, { useEffect, useState } from 'react';
import { BarChart3, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type OptionsBranch = 'credit-spread' | 'uncovered-call' | 'breakeven';

const BRANCHES: Record<
  OptionsBranch,
  {
    label: string;
    badge: string;
    headline: string;
    subline: string;
    pathPoints: string;
    cardATitle: string;
    cardALine1: string;
    cardALine2: string;
    cardBTitle: string;
    cardBLine1: string;
    cardBLine2: string;
  }
> = {
  'credit-spread': {
    label: 'Defined Call Credit Spread',
    badge: '100/105 · Max -$380',
    headline: 'SWISS PAYOFF CARD · DEFINED-WIDTH CALL CREDIT SPREAD',
    subline: 'CREDIT 1.2 PTS ($120 MAX GAIN) · PROTECTIVE 105 CALL CAPS MAX LOSS AT $380',
    pathPoints: '40,118 160,118 280,194 360,194',
    cardATitle: 'CAPPED UPSIDE GAIN',
    cardALine1: 'Settlement <= 100 → +$120',
    cardALine2: 'Break-even = 101.20 pre-cost.',
    cardBTitle: 'DEFINED MAX LOSS',
    cardBLine1: 'Settlement >= 105 → -$380',
    cardBLine2: 'Long 105 leg bounds tail.',
  },
  'uncovered-call': {
    label: 'Uncovered Short Call Tail Risk',
    badge: 'Strike 100 · Unbounded',
    headline: 'SWISS PAYOFF CARD · UNCOVERED SHORT CALL',
    subline: 'COLLECTS $250 PREMIUM · LOSSES EXPAND WITHOUT FIXED UPPER BOUND ABOVE 102.5',
    pathPoints: '40,104 160,104 280,180 360,248',
    cardATitle: 'CAPPED PREMIUM ($250)',
    cardALine1: 'Settlement <= 100 → +$250',
    cardALine2: '99→+$250 · 102→+$50',
    cardBTitle: 'UNBOUNDED LOSS',
    cardBLine1: 'Settlement 110 → -$750',
    cardBLine2: 'Not safe for beginners.',
  },
  breakeven: {
    label: 'Break-Even & Cost Erosion',
    badge: 'Slightly Right ≠ Profit',
    headline: 'SWISS PAYOFF CARD · BREAK-EVEN & FEE EROSION',
    subline: 'CORRECT DIRECTION CAN STILL LOSE IF MOVE IS TOO SMALL OR FEES ERASE MARGIN',
    pathPoints: '40,122 150,122 220,154 360,194',
    cardATitle: 'SLIGHTLY RIGHT TRAP',
    cardALine1: 'Close just below 102.5',
    cardALine2: 'leaves gross gain fees erase.',
    cardBTitle: 'INTERIM ≠ TERMINAL',
    cardBLine1: 'Pre-expiry prices diverge',
    cardBLine2: 'from terminal payoff line.',
  },
};

const KEYS: OptionsBranch[] = ['credit-spread', 'uncovered-call', 'breakeven'];

export const WeeklyOptionsScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const [branch, setBranch] = useState<OptionsBranch>('credit-spread');
  const [step, setStep] = useState(staticOnly ? 3 : 1);
  const [playing, setPlaying] = useState(false);

  const active = BRANCHES[branch];
  const pts = active.pathPoints.split(' ');
  const visibleCount = staticOnly ? pts.length : Math.min(pts.length, step + 1);
  const shownPoly = pts.slice(0, visibleCount).join(' ');

  useEffect(() => {
    if (staticOnly) { setPlaying(false); setStep(3); }
  }, [staticOnly]);

  useEffect(() => {
    if (!playing || staticOnly) return;
    const timer = window.setInterval(() => {
      setStep((prev) => {
        if (prev >= pts.length - 1) { setPlaying(false); return prev; }
        return prev + 1;
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, [playing, staticOnly, pts.length]);

  return (
    <div className="wop-scene-shell" data-wop-figure="scene">
      <div className="wop-scene-header">
        <span className="wop-scene-title">
          <BarChart3 size={16} aria-hidden="true" />
          {t('Swiss-Minimalist Payoff & Risk Stage')}
        </span>
        <div className="wop-branch-tabs" role="tablist">
          {KEYS.map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={branch === key}
              className={`wop-branch-btn ${branch === key ? 'is-active' : ''}`}
              onClick={() => { setBranch(key); setPlaying(false); setStep(staticOnly ? 3 : 1); }}
            >
              {t(BRANCHES[key].label)}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 640 285" className="wop-svg-stage" role="img" aria-label={t(active.label)}>
        <rect x="0" y="0" width="640" height="285" rx="12" fill="#F7F7F5" stroke="#D4D4D8" />
        <text x="20" y="28" fill="#18181B" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">{active.headline}</text>
        <text x="20" y="45" fill="#52525B" fontSize="9.5" fontFamily="var(--font-sans)">{active.subline}</text>
        <rect x="468" y="16" width="152" height="24" rx="12" fill="#18181B" />
        <text x="544" y="32" textAnchor="middle" fill="#FAFAFA" fontSize="9.5" fontWeight="600" fontFamily="var(--font-mono)">{active.badge}</text>

        {/* Zero Baseline */}
        <line x1="36" y1="154" x2="364" y2="154" stroke="#71717A" strokeWidth="1.2" strokeDasharray="4 4" />
        <text x="36" y="146" fill="#71717A" fontSize="9.5" fontFamily="var(--font-mono)">$0 BREAK-EVEN LINE</text>

        {/* Payoff Line */}
        {visibleCount > 1 && <polyline points={shownPoly} fill="none" stroke="#0F766E" strokeWidth="3" />}
        {pts.slice(0, visibleCount).map((pt, i) => {
          const [cx, cy] = pt.split(',');
          return <circle key={i} cx={cx} cy={cy} r="5" fill={Number(cy) > 154 ? '#E11D48' : '#10B981'} />;
        })}

        <rect x="386" y="96" width="234" height="66" rx="8" fill="#FFFFFF" stroke="#D4D4D8" />
        <text x="400" y="118" fill="#0F766E" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">{active.cardATitle}</text>
        <text x="400" y="136" fill="#18181B" fontSize="10.5" fontFamily="var(--font-sans)">{active.cardALine1}</text>
        <text x="400" y="152" fill="#52525B" fontSize="10" fontFamily="var(--font-sans)">{active.cardALine2}</text>

        <rect x="386" y="176" width="234" height="66" rx="8" fill="#FFFFFF" stroke="#E11D48" />
        <text x="400" y="198" fill="#E11D48" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">{active.cardBTitle}</text>
        <text x="400" y="216" fill="#18181B" fontSize="10.5" fontFamily="var(--font-sans)">{active.cardBLine1}</text>
        <text x="400" y="232" fill="#52525B" fontSize="10" fontFamily="var(--font-sans)">{active.cardBLine2}</text>
      </svg>

      {!staticOnly && (
        <div className="wop-scene-controls">
          <button type="button" className="wop-ctrl-btn" onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            <span>{playing ? t('Pause') : t('Play')}</span>
          </button>
          <button type="button" className="wop-ctrl-btn" onClick={() => { setPlaying(false); setStep((s) => Math.max(0, s - 1)); }}>
            <SkipBack size={14} aria-hidden="true" />
            <span>{t('Step Back')}</span>
          </button>
          <button type="button" className="wop-ctrl-btn" onClick={() => { setPlaying(false); setStep((s) => Math.min(pts.length - 1, s + 1)); }}>
            <SkipForward size={14} aria-hidden="true" />
            <span>{t('Step Forward')}</span>
          </button>
          <button type="button" className="wop-ctrl-btn" onClick={() => { setPlaying(false); setStep(0); }}>
            <RotateCcw size={14} aria-hidden="true" />
            <span>{t('Reset')}</span>
          </button>
          <span className="wop-step-counter">{`${visibleCount} / ${pts.length}`}</span>
        </div>
      )}
    </div>
  );
};
