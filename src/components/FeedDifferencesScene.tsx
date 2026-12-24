import React, { useEffect, useId, useState } from 'react';
import { Globe, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type FeedMode = 'normal' | 'spread' | 'rollover';

const MODE_NOTES: Record<FeedMode, string[]> = {
  normal: [
    '1 / 4 · Steady London/NY session: all three feeds track the same directional wave.',
    '2 / 4 · NQ1! trades +120 pts above Cash NAS100 due to cost-of-carry basis.',
    '3 / 4 · Spot FX & OTC CFD maintain tight 1–2 tick dealer spreads.',
    '4 / 4 · Same structure, shifted vertical price scale—never copy levels raw.',
  ],
  spread: [
    '1 / 4 · Pre-news: Short Stop sits cleanly above Bid & Ask on all feeds.',
    '2 / 4 · 08:30 CPI release hits: OTC CFD dealers widen Ask spread aggressively.',
    '3 / 4 · Bid candle never reaches the stop line, but widened Ask triggers Short Stop.',
    '4 / 4 · Centralized Futures Last-Trade tape prints tighter execution without dealer markup.',
  ],
  rollover: [
    '1 / 4 · Front-month H contract approaches quarterly expiration.',
    '2 / 4 · Volume migrates to next M contract trading +115 pts higher on carry.',
    '3 / 4 · Unadjusted 1! chart prints a sudden vertical rollover gap on roll day.',
    '4 / 4 · Back-Adjusted (B-Adj) shifts prior history up, altering historical price levels.',
  ],
};

export const FeedDifferencesScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [mode, setMode] = useState<FeedMode>('normal');
  const [stepIdx, setStepIdx] = useState(staticOnly ? 3 : 0);
  const [playing, setPlaying] = useState(!staticOnly);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (staticOnly) return;
    const q = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReduced(q.matches);
      if (q.matches) {
        setPlaying(false);
        setStepIdx(3);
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

  const active = staticOnly ? 3 : stepIdx;

  // Spread height in Spread Spike mode
  const spreadH = mode === 'spread' ? [8, 22, 34, 28][active] : 8;
  const futuresY = mode === 'rollover' && active >= 2 ? 44 : 62;
  const bAdjShift = mode === 'rollover' && active >= 3;

  return (
    <figure className="fd-card" data-fd-figure="scene">
      <div className="fd-card-head">
        <div className="fd-card-title">
          <Globe size={16} aria-hidden="true" />
          <span>{t('Three-Feed Price & Spread Telemetry Board')}</span>
        </div>
        {!staticOnly && (
          <div className="fd-btn-row">
            <button
              type="button"
              className={`fd-btn ${mode === 'normal' ? 'is-active' : ''}`}
              onClick={() => {
                setMode('normal');
                setStepIdx(0);
              }}
            >
              {t('Basis Offset')}
            </button>
            <button
              type="button"
              className={`fd-btn ${mode === 'spread' ? 'is-active' : ''}`}
              onClick={() => {
                setMode('spread');
                setStepIdx(0);
              }}
            >
              {t('Spread Spike')}
            </button>
            <button
              type="button"
              className={`fd-btn ${mode === 'rollover' ? 'is-active' : ''}`}
              onClick={() => {
                setMode('rollover');
                setStepIdx(0);
              }}
            >
              {t('Quarterly Rollover')}
            </button>
          </div>
        )}
      </div>

      <div className="fd-canvas-host" aria-label={t('Three-feed price and spread telemetry')}>
        <svg viewBox="0 0 720 268" className="fd-svg" role="img" aria-labelledby={`fd-scene-${uid}`}>
          <title id={`fd-scene-${uid}`}>{t('Three-Feed Price & Spread Telemetry Board')}</title>

          {/* Lane 1: CME Futures */}
          <rect x="12" y="12" width="696" height="74" rx="8" fill="var(--fd-paper)" stroke="var(--fd-border)" />
          <rect x="12" y="12" width="170" height="74" rx="8" fill="var(--fd-blue-soft)" />
          <text x="97" y="42" textAnchor="middle" fill="var(--fd-blue)" fontSize="12" fontWeight="700">
            {t('CME Futures (NQ1!)')}
          </text>
          <text x="97" y="60" textAnchor="middle" fill="var(--fd-muted)" fontSize="10" className="fd-mono">
            {t('Centralized CLOB')}
          </text>
          <line x1="196" y1="62" x2="694" y2="62" stroke="var(--fd-grid)" strokeDasharray="3 3" />
          {mode === 'rollover' ? (
            <g>
              <path
                d={`M205 ${bAdjShift ? 44 : 62} H440 L440 ${futuresY} H685`}
                fill="none"
                stroke="var(--fd-blue)"
                strokeWidth="3"
              />
              {active >= 2 && (
                <text x="452" y="34" fill="var(--fd-blue)" fontSize="10" fontWeight="700" className="fd-mono">
                  {bAdjShift ? t('B-Adj History Shifted') : t('Unadjusted Roll Gap (+115)')}
                </text>
              )}
            </g>
          ) : (
            <path d="M205 56 L295 44 L385 52 L485 38 L585 46 L685 34" fill="none" stroke="var(--fd-blue)" strokeWidth="2.8" />
          )}
          <text x="688" y="28" textAnchor="end" fill="var(--fd-blue)" fontSize="10.5" fontWeight="700" className="fd-mono">
            21,120.00
          </text>

          {/* Lane 2: Spot FX */}
          <rect x="12" y="96" width="696" height="74" rx="8" fill="var(--fd-paper)" stroke="var(--fd-border)" />
          <rect x="12" y="96" width="170" height="74" rx="8" fill="var(--fd-emerald-soft)" />
          <text x="97" y="126" textAnchor="middle" fill="var(--fd-emerald)" fontSize="12" fontWeight="700">
            {t('Spot FX (OTC)')}
          </text>
          <text x="97" y="144" textAnchor="middle" fill="var(--fd-muted)" fontSize="10" className="fd-mono">
            {t('Dealer / ECN Feed')}
          </text>
          <path d="M205 140 L295 128 L385 136 L485 122 L585 130 L685 118" fill="none" stroke="var(--fd-emerald)" strokeWidth="2.8" />
          <text x="688" y="114" textAnchor="end" fill="var(--fd-emerald)" fontSize="10.5" fontWeight="700" className="fd-mono">
            {t('Tick Volume Only')}
          </text>

          {/* Lane 3: OTC CFD */}
          <rect x="12" y="180" width="696" height="76" rx="8" fill="var(--fd-paper)" stroke="var(--fd-border)" />
          <rect x="12" y="180" width="170" height="76" rx="8" fill="var(--fd-orange-soft)" />
          <text x="97" y="212" textAnchor="middle" fill="var(--fd-orange)" fontSize="12" fontWeight="700">
            {t('OTC CFD (NAS100)')}
          </text>
          <text x="97" y="230" textAnchor="middle" fill="var(--fd-muted)" fontSize="10" className="fd-mono">
            21,000.00 (-120)
          </text>

          {/* Short Stop Line */}
          <line x1="196" y1="202" x2="694" y2="202" stroke="var(--fd-crimson)" strokeDasharray="5 4" strokeWidth="1.5" />
          <text x="202" y="196" fill="var(--fd-crimson)" fontSize="9.5" fontWeight="700">
            {t('Short Stop Level (Ask Trigger)')}
          </text>

          {/* Spread envelope above Bid line */}
          <rect
            x="205"
            y={224 - spreadH}
            width="480"
            height={spreadH}
            rx="3"
            fill="var(--fd-crimson-soft)"
            stroke="var(--fd-crimson)"
            strokeWidth="1"
          />
          <line x1="205" y1="224" x2="685" y2="224" stroke="var(--fd-orange)" strokeWidth="2.8" />
          <text x="685" y="242" textAnchor="end" fill="var(--fd-orange)" fontSize="10" fontWeight="700" className="fd-mono">
            {mode === 'spread' && active >= 2 ? t('Ask Crossed Stop!') : t('Bid Price Line')}
          </text>
        </svg>
      </div>

      {!staticOnly && (
        <div className="fd-btn-row" style={{ marginTop: '0.75rem', alignItems: 'center' }}>
          <button type="button" className="fd-btn is-primary" onClick={() => setPlaying((p) => !p)} disabled={reduced}>
            {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
            <span>{t(playing ? 'Pause' : 'Play')}</span>
          </button>
          <button
            type="button"
            className="fd-btn"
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
            className="fd-btn"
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
            className="fd-btn"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span>{t('Reset')}</span>
          </button>
          <span style={{ fontSize: '0.84rem', color: 'var(--fd-muted)', marginInlineStart: 'auto' }}>
            {t(MODE_NOTES[mode][active])}
          </span>
        </div>
      )}

      <figcaption className="fd-caption">
        {t('Blue: Centralized Futures (includes basis). Emerald: Spot FX. Orange: OTC CFD with variable spread band (crimson) on top.')}
      </figcaption>
    </figure>
  );
};
