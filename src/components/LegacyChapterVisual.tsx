import { useEffect, useId, useState } from 'react';
import { useTranslation } from '../i18n/TranslationProvider';

interface LegacySpec {
  code: string;
  title: string;
  caption: string;
  nodes: [string, string, string, string];
  notes: [string, string, string, string];
  pathD: string;
  markers: [number, number][];
}

const LEGACY_SPECS: Record<number, LegacySpec> = {
  28: {
    code: 'M1 / NY',
    title: 'Intraday Scalping Execution Sequence',
    caption: 'Four-stage intraday workflow separating higher-timeframe narrative from lower-timeframe confirmation.',
    nodes: ['1. HTF Context', '2. Session Killzone', '3. Pool Sweep', '4. LTF Entry'],
    notes: [
      'Define daily bias and draw before opening lower timeframes.',
      'Wait for active NY/London session volume before evaluating triggers.',
      'Confirm short-term BSL or SSL sweep rather than predicting mid-range.',
      'Enter only after displacement + FVG/OB forms with fixed invalidation.',
    ],
    pathD: 'M65 180 L165 196 L275 130 L385 162 L495 104 L625 82',
    markers: [[110, 188], [275, 130], [440, 136], [590, 88]],
  },
  29: {
    code: 'W1 / EXP',
    title: 'Weekly Range Expansion Profile',
    caption: 'Schematic weekly template comparing early accumulation, mid-week manipulation, and expansion delivery.',
    nodes: ['1. Monday Base', '2. Tue/Wed Raid', '3. Mid-Week Shift', '4. Weekly Draw'],
    notes: [
      'Early week establishes initial balance around Weekly Open reference.',
      'Judas excursion probes opposing liquidity before reversing toward HTF draw.',
      'Wednesday–Thursday displacement confirms intermediate structure direction.',
      'Friday consolidates or tags opposing weekly liquidity objective.',
    ],
    pathD: 'M65 138 L185 142 L290 198 L445 96 L625 80',
    markers: [[120, 140], [290, 198], [445, 96], [600, 84]],
  },
  30: {
    code: 'COT / W1',
    title: 'Swing Trading & COT Positioning Context',
    caption: 'Aligning seasonal windows and COT commercial extremes with multi-week higher-timeframe levels.',
    nodes: ['1. COT Extremes', '2. Seasonal Filter', '3. HTF Pool', '4. Swing Hold'],
    notes: [
      'Compare commercial hedging shifts against multi-month price extremes.',
      'Check historical seasonal window bias without treating seasonality as automatic.',
      'Wait for Weekly/Daily pool sweep + Daily structure shift confirmation.',
      'Manage multi-day position behind Daily invalidation rather than micro swings.',
    ],
    pathD: 'M65 92 L205 186 L345 148 L485 168 L635 80',
    markers: [[115, 118], [265, 170], [450, 160], [605, 86]],
  },
  34: {
    code: 'OSOK / W1',
    title: 'Precision & One-Shot-One-Kill Framework',
    caption: 'Filtering weekly range noise down to a single asymmetric liquidity event and predefined exit.',
    nodes: ['1. Weekly Map', '2. Key Sweep', '3. OSOK Trigger', '4. Fixed Target'],
    notes: [
      'Map PWH, PWL and Monday–Tuesday range limits at week start.',
      'Wait patiently for a high-probability sweep at an external extreme.',
      'Execute once per qualifying weekly cycle inside London or NY AM.',
      'Exit against opposing weekly pool without adding impulsive entries.',
    ],
    pathD: 'M65 156 L195 196 L335 120 L485 138 L630 80',
    markers: [[125, 174], [250, 172], [440, 130], [605, 86]],
  },
  62: {
    code: 'NEWS / GATE',
    title: 'Scheduled News Volatility & No-Trade Gate',
    caption: 'Risk protocol separating pre-release spread risk from post-release confirmed market structure.',
    nodes: ['1. Pre-News Range', '2. 08:30 Release', '3. Spread Gate', '4. Post-News MSS'],
    notes: [
      'Identify scheduled CPI, NFP and FOMC timestamps on the economic calendar.',
      'Sudden headline volatility widens spreads and invalidates tight stops.',
      'Stand aside through initial whipsaw rather than resting blind limits.',
      'Resume evaluation only after spreads normalize and clean structure prints.',
    ],
    pathD: 'M65 142 L210 144 L295 72 L345 204 L495 126 L635 84',
    markers: [[120, 143], [315, 118], [460, 146], [605, 92]],
  },
  63: {
    code: 'OPT / RISK',
    title: 'Weekly Options Payoffs & Defined Risk',
    caption: 'Comparing strike expiration decay (theta), IV expansion, and capped max loss boundaries.',
    nodes: ['1. Event Timing', '2. IV & Strike', '3. Gamma Window', '4. Max Loss Cap'],
    notes: [
      'Match short-dated weekly expiration to expected catalyst timeframe.',
      'Account for implied volatility crush immediately following major releases.',
      'Favor convex reward profiles only when stop distance is strictly capped.',
      'Total premium paid (debit structure) bounds maximum realized loss.',
    ],
    pathD: 'M65 186 L210 184 L365 170 L505 116 L635 80',
    markers: [[125, 185], [295, 178], [465, 134], [605, 86]],
  },
  68: {
    code: 'ENIGMA / 26',
    title: 'Enigma Reaper Sweep & Reflection FVG',
    caption: 'Schematic sequence tracking origin liquidity sweep, displacement FVG, and reflection delivery.',
    nodes: ['1. Consolidation', '2. Reaper Sweep', '3. Enigma FVG', '4. Reflection'],
    notes: [
      'Initial consolidation defines equal highs/lows and fair equilibrium.',
      'Reaper excursion sweeps external stops sharply before reversing.',
      'Counter-displacement leaves an institutional FVG core anchor.',
      'Return delivery taps FVG reflection zone toward opposing range target.',
    ],
    pathD: 'M65 144 L180 150 L270 202 L415 92 L505 126 L635 80',
    markers: [[120, 146], [270, 202], [440, 102], [600, 86]],
  },
  69: {
    code: 'OBSIDIAN / 26',
    title: 'Obsidian Model Delivery & Return Sequence',
    caption: 'Four-phase delivery model combining HTF liquidity pool selection with controlled session return.',
    nodes: ['1. HTF Pool Map', '2. Killzone Raid', '3. Body Shift', '4. Session Return'],
    notes: [
      'Outline higher-timeframe PDH/PDL and multi-session liquidity boundaries.',
      'Wait for Killzone manipulation spike against local weak extremes.',
      'Confirm body close structure shift rather than counting intrabar wicks.',
      'Track return retest into displacement imbalance with defined invalidation.',
    ],
    pathD: 'M65 112 L195 72 L305 186 L465 118 L635 192',
    markers: [[125, 94], [250, 128], [450, 124], [605, 178]],
  },
};

export function LegacyChapterVisual({
  chapterId,
  staticOnly = false,
}: {
  chapterId: number;
  staticOnly?: boolean;
}) {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const spec = LEGACY_SPECS[chapterId];
  const [step, setStep] = useState(staticOnly ? 3 : 0);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (staticOnly) return;
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setReduced(mq.matches);
      if (mq.matches) setPlaying(false);
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [staticOnly]);

  useEffect(() => {
    if (!playing || staticOnly || reduced) return;
    const timer = setInterval(() => {
      setStep((s) => {
        if (s >= 3) {
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, 1250);
    return () => clearInterval(timer);
  }, [playing, staticOnly, reduced]);

  if (!spec) return null;

  const activeMarkers = spec.markers.slice(0, step + 1);

  return (
    <figure className="leg-figure" data-legacy-figure={chapterId}>
      <div className="leg-head">
        <strong>{t(spec.title)}</strong>
        <span className="leg-badge" aria-hidden="true" translate="no"><bdi>{spec.code}</bdi></span>
      </div>

      <svg
        className="leg-svg"
        viewBox="0 0 720 260"
        width="720"
        height="260"
        role="img"
        aria-labelledby={`leg-title-${uid}`}
      >
        <title id={`leg-title-${uid}`}>{t(spec.title)}</title>
        <rect x="8" y="8" width="704" height="244" rx="8" fill="var(--rr-paper, #f8fafc)" stroke="var(--rr-border, #cbd5e1)" />

        {[0, 1, 2, 3].map((i) => {
          const x = 18 + i * 173;
          const active = i <= step;
          const current = i === step;
          return (
            <g key={spec.nodes[i]}>
              <rect
                x={x}
                y="20"
                width="163"
                height="36"
                rx="6"
                fill={current ? 'var(--rr-accent, #2563eb)' : 'transparent'}
                fillOpacity={current ? 0.14 : 0}
                stroke={active ? 'var(--rr-accent, #2563eb)' : 'var(--rr-border, #94a3b8)'}
                strokeWidth={current ? 2 : 1}
              />
              <text
                x={x + 81}
                y="42"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight={current ? 700 : 600}
                fill={current ? 'var(--rr-accent, #2563eb)' : 'var(--rr-ink, #1e293b)'}
              >
                {t(spec.nodes[i])}
              </text>
            </g>
          );
        })}

        <line x1="36" y1="110" x2="684" y2="110" stroke="var(--rr-border, #94a3b8)" strokeDasharray="4 4" strokeOpacity="0.45" />
        <line x1="36" y1="170" x2="684" y2="170" stroke="var(--rr-border, #94a3b8)" strokeDasharray="4 4" strokeOpacity="0.45" />

        <path d={spec.pathD} fill="none" stroke="var(--rr-accent, #2563eb)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />

        {activeMarkers.map(([mx, my], idx) => (
          <g key={idx}>
            <circle cx={mx} cy={my} r={idx === step ? 8 : 5.5} fill={idx === step ? 'var(--rr-accent, #2563eb)' : 'var(--rr-ink, #334155)'} />
            <text
              x={mx}
              y={my - 14}
              textAnchor="middle"
              fontSize="11"
              fontWeight={700}
              className="leg-mono"
              fill="var(--rr-ink, #1e293b)"
            >
              0{idx + 1}
            </text>
          </g>
        ))}

        <text x="24" y="236" fontSize="11" fill="var(--rr-muted, #64748b)">
          {t('Synthetic instructional schematic · not live market data')}
        </text>
      </svg>

      {!staticOnly && (
        <div className="leg-controls">
          <button
            type="button"
            disabled={reduced}
            aria-pressed={playing}
            onClick={() => {
              if (step >= 3) setStep(0);
              setPlaying((p) => !p);
            }}
          >
            {t(playing ? 'Pause' : 'Play')}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStep((s) => (s + 1) % 4);
            }}
          >
            {t('Step')} <bdi>{step + 1}/4</bdi>
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStep(0);
            }}
          >
            {t('Reset')}
          </button>
        </div>
      )}

      <div className="leg-readout" role="status" aria-live="polite">
        <strong>{t(spec.nodes[step])}</strong>
        <span>{t(spec.notes[step])}</span>
      </div>

      <figcaption>{t(spec.caption)}</figcaption>
    </figure>
  );
}
