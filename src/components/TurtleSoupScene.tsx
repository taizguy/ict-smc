import React, { useEffect, useState } from 'react';
import { GitMerge, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type SoupBranch = 'bullish-soup' | 'bearish-soup' | 'invalid-break';

interface SoupCandle {
  o: number;
  h: number;
  l: number;
  c: number;
}

const BRANCHES: Record<
  SoupBranch,
  {
    label: string;
    badge: string;
    summary: string;
    refY: number;
    refLabel: string;
    isValid: boolean;
    candles: SoupCandle[];
    entries: { n: string; x: number; y: number; text: string }[];
  }
> = {
  'bullish-soup': {
    label: 'Bullish Turtle Soup (SSL)',
    badge: 'Sweep + Reclaim · 4 Entry Triggers',
    summary: 'Price wicks below old SSL, closes back inside the range, and offers 4 sequential IPDA entry opportunities.',
    refY: 222,
    refLabel: '110.0 Old SSL Reference',
    isValid: true,
    candles: [
      { o: 178, h: 172, l: 214, c: 206 },
      { o: 206, h: 196, l: 222, c: 204 },
      { o: 204, h: 198, l: 266, c: 214 },
      { o: 214, h: 164, l: 218, c: 170 },
      { o: 170, h: 166, l: 196, c: 190 },
      { o: 190, h: 132, l: 194, c: 138 },
      { o: 138, h: 134, l: 162, c: 156 },
      { o: 156, h: 96, l: 160, c: 102 },
    ],
    entries: [
      { n: '1', x: 146, y: 266, text: '1. Turtle Soup' },
      { n: '2', x: 194, y: 170, text: '2. IFVG Flip' },
      { n: '3', x: 242, y: 190, text: '3. Order Block' },
      { n: '4', x: 338, y: 156, text: '4. Breaker' },
    ],
  },
  'bearish-soup': {
    label: 'Bearish Turtle Soup (BSL)',
    badge: 'Sweep + Reclaim · 4 Entry Triggers',
    summary: 'Price pierces overhead BSL by a wick, rejects back below, and sequentially confirms IFVG, OB, and Breaker.',
    refY: 118,
    refLabel: '110.0 Old BSL Reference',
    isValid: true,
    candles: [
      { o: 164, h: 126, l: 170, c: 132 },
      { o: 132, h: 118, l: 146, c: 136 },
      { o: 136, h: 74, l: 142, c: 128 },
      { o: 128, h: 124, l: 176, c: 170 },
      { o: 170, h: 144, l: 174, c: 150 },
      { o: 150, h: 146, l: 214, c: 206 },
      { o: 206, h: 178, l: 210, c: 184 },
      { o: 184, h: 180, l: 254, c: 246 },
    ],
    entries: [
      { n: '1', x: 146, y: 74, text: '1. Turtle Soup' },
      { n: '2', x: 194, y: 170, text: '2. IFVG Flip' },
      { n: '3', x: 242, y: 150, text: '3. Order Block' },
      { n: '4', x: 338, y: 184, text: '4. Breaker' },
    ],
  },
  'invalid-break': {
    label: 'Invalid — Body Acceptance',
    badge: 'Skip · True Expansion',
    summary: 'When a full candle body closes cleanly beyond the pool and holds, Turtle Soup is invalidated.',
    refY: 164,
    refLabel: '110.0 Old BSL Reference',
    isValid: false,
    candles: [
      { o: 212, h: 182, l: 218, c: 188 },
      { o: 188, h: 164, l: 194, c: 172 },
      { o: 172, h: 118, l: 176, c: 124 },
      { o: 124, h: 102, l: 134, c: 110 },
      { o: 110, h: 106, l: 142, c: 136 },
      { o: 136, h: 86, l: 140, c: 92 },
      { o: 92, h: 72, l: 98, c: 78 },
      { o: 78, h: 60, l: 84, c: 66 },
    ],
    entries: [
      { n: 'X', x: 146, y: 124, text: 'Body Closed Above!' },
      { n: 'X', x: 242, y: 136, text: 'No Reclaim -> Skip' },
    ],
  },
};

export function TurtleSoupScene({ staticOnly = false }: { staticOnly?: boolean }) {
  const { t } = useTranslation();
  const [branch, setBranch] = useState<SoupBranch>('bullish-soup');
  const [step, setStep] = useState<number>(4);
  const [playing, setPlaying] = useState(false);

  const active = BRANCHES[branch];

  useEffect(() => {
    if (staticOnly) {
      setStep(4);
      setPlaying(false);
    }
  }, [staticOnly]);

  useEffect(() => {
    if (!playing || staticOnly) return;
    const id = window.setInterval(() => {
      setStep((s) => (s >= 4 ? 1 : s + 1));
    }, 1500);
    return () => window.clearInterval(id);
  }, [playing, staticOnly]);

  const visibleCount = staticOnly ? 8 : Math.min(8, step * 2);

  return (
    <figure className="ts-figure" data-ts-figure="ts-3d-trap">
      <div className="ts-figure-head">
        <span className="ts-head-title">
          <GitMerge size={16} aria-hidden="true" />
          <span>{t('Turtle Soup: 4-Entry IPDA Sequence & Yes/No Flowchart')}</span>
        </span>
        <span className="ts-badge">{t(active.badge)}</span>
      </div>

      <div className="ts-controls-row" role="group" aria-label={t('Turtle Soup: 4-Entry IPDA Sequence & Yes/No Flowchart')}>
        {(Object.keys(BRANCHES) as SoupBranch[]).map((key) => (
          <button
            key={key}
            type="button"
            className={`ts-btn ${branch === key ? 'is-active' : ''}`}
            onClick={() => {
              setPlaying(false);
              setBranch(key);
              setStep(4);
            }}
          >
            {t(BRANCHES[key].label)}
          </button>
        ))}
        {!staticOnly && (
          <>
            <button
              type="button"
              className="ts-btn"
              onClick={() => {
                setPlaying(false);
                setStep((s) => (s <= 1 ? 4 : s - 1));
              }}
              aria-label={t('Previous step')}
            >
              <SkipBack size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="ts-btn is-primary"
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              className="ts-btn"
              onClick={() => {
                setPlaying(false);
                setStep((s) => (s >= 4 ? 1 : s + 1));
              }}
              aria-label={t('Next step')}
            >
              <SkipForward size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="ts-btn"
              onClick={() => {
                setPlaying(false);
                setStep(1);
              }}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </>
        )}
      </div>

      <svg
        viewBox="0 0 760 365"
        className="ts-svg"
        role="img"
        aria-label={t('Turtle Soup: 4-Entry IPDA Sequence & Yes/No Flowchart')}
      >
        {/* Clean white editorial canvas */}
        <rect x="8" y="8" width="744" height="349" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />

        <text x="26" y="32" fontSize="10" fontWeight="800" letterSpacing="1.5" fill="#0284C7">
          {t('TURTLE SOUP & IPDA SEQUENCING · FIG. 06')}
        </text>
        <text x="26" y="50" fontSize="13.5" fontWeight="800" fill="#0F172A">
          {t(active.label)}
        </text>

        {/* Left Panel: 2D Candle Reversal + 4-Entry Sequence */}
        <rect x="24" y="64" width="430" height="276" rx="10" fill="#F8FAFC" stroke="#E2E8F0" />
        <line x1="36" y1={active.refY} x2="442" y2={active.refY} stroke="#E11D48" strokeWidth="1.8" strokeDasharray="6 4" />
        <text x="438" y={active.refY - 8} fontSize="10" fontWeight="800" textAnchor="end" fill="#BE123C">
          {t(active.refLabel)}
        </text>

        {active.candles.slice(0, visibleCount).map((c, idx) => {
          const cx = 54 + idx * 48;
          const bull = c.c < c.o;
          const top = Math.min(c.o, c.c);
          const bodyH = Math.max(6, Math.abs(c.c - c.o));
          const fill = bull ? '#10B981' : '#1E293B';
          const stroke = bull ? '#047857' : '#0F172A';
          return (
            <g key={idx}>
              <line x1={cx} y1={c.h} x2={cx} y2={c.l} stroke={stroke} strokeWidth="1.7" />
              <rect x={cx - 9} y={top} width="18" height={bodyH} rx="2" fill={fill} stroke={stroke} strokeWidth="1.1" />
            </g>
          );
        })}

        {/* 1-4 IPDA Sequential Entry Pins */}
        {active.entries.slice(0, step).map((en, idx) => (
          <g key={idx}>
            <circle cx={en.x} cy={en.y} r="9.5" fill={active.isValid ? '#0284C7' : '#E11D48'} stroke="#FFFFFF" strokeWidth="1.5" />
            <text x={en.x} y={en.y + 3.5} fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#FFFFFF">
              {en.n}
            </text>
            <rect
              x={en.x - 42}
              y={en.y > 200 ? en.y + 13 : en.y - 30}
              width="86"
              height="16"
              rx="4"
              fill="#FFFFFF"
              stroke={active.isValid ? '#7DD3FC' : '#FDA4AF'}
            />
            <text
              x={en.x + 1}
              y={en.y > 200 ? en.y + 24 : en.y - 19}
              fontSize="8.8"
              fontWeight="800"
              textAnchor="middle"
              fill={active.isValid ? '#0369A1' : '#BE123C'}
            >
              {t(en.text)}
            </text>
          </g>
        ))}

        {/* Right Panel: Color-Coded Yes/No Validation Flowchart (@LumiTraders style) */}
        <rect x="468" y="64" width="268" height="276" rx="10" fill="#F8FAFC" stroke="#E2E8F0" />
        <text x="602" y="84" fontSize="10" fontWeight="800" textAnchor="middle" letterSpacing="1" fill="#334155">
          {t('VALIDATION FLOWCHART')}
        </text>

        {/* Orange START */}
        <rect x="502" y="96" width="200" height="34" rx="8" fill="#FFF7ED" stroke="#FB923C" strokeWidth="1.5" />
        <text x="602" y="116.5" fontSize="10.5" fontWeight="800" textAnchor="middle" fill="#C2410C">
          {t('START: Liquidity Pool Swept?')}
        </text>
        <line x1="602" y1="130" x2="602" y2="148" stroke="#64748B" strokeWidth="1.6" />

        {/* Blue CHECK */}
        <rect x="502" y="148" width="200" height="36" rx="8" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="1.5" />
        <text x="602" y="169.5" fontSize="10.5" fontWeight="800" textAnchor="middle" fill="#1D4ED8">
          {t('CHECK: Closed Back Inside?')}
        </text>

        {/* Branch lines */}
        <polyline points="552,184 552,202 534,202 534,218" fill="none" stroke="#10B981" strokeWidth="1.8" />
        <polyline points="652,184 652,202 670,202 670,218" fill="none" stroke="#E11D48" strokeWidth="1.8" />

        {/* Green YES vs Red NO */}
        <rect
          x="480"
          y="218"
          width="112"
          height="50"
          rx="8"
          fill={active.isValid ? '#ECFDF5' : '#F8FAFC'}
          stroke={active.isValid ? '#10B981' : '#CBD5E1'}
          strokeWidth={active.isValid ? '2' : '1'}
        />
        <text x="536" y="236" fontSize="10" fontWeight="900" textAnchor="middle" fill="#059669">
          {t('YES · RECLAIM')}
        </text>
        <text x="536" y="253" fontSize="9" fontWeight="600" textAnchor="middle" fill="#065F46">
          {t('Wait CISD / MSS')}
        </text>

        <rect
          x="612"
          y="218"
          width="112"
          height="50"
          rx="8"
          fill={!active.isValid ? '#FFF1F2' : '#F8FAFC'}
          stroke={!active.isValid ? '#E11D48' : '#CBD5E1'}
          strokeWidth={!active.isValid ? '2' : '1'}
        />
        <text x="668" y="236" fontSize="10" fontWeight="900" textAnchor="middle" fill="#E11D48">
          {t('NO · BODY HOLD')}
        </text>
        <text x="668" y="253" fontSize="9" fontWeight="600" textAnchor="middle" fill="#9F1239">
          {t('Skip! Expansion')}
        </text>

        {/* Bottom Yellow Action Box */}
        <rect x="484" y="284" width="236" height="42" rx="8" fill="#FEFCE8" stroke="#EAB308" strokeWidth="1.4" />
        <text x="602" y="302" fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#854D0E">
          {active.isValid ? t('4 SEQUENTIAL ENTRIES AVAILABLE') : t('DO NOT FADE BODY ACCEPTANCE')}
        </text>
        <text x="602" y="317" fontSize="8.8" fontWeight="600" textAnchor="middle" fill="#713F12">
          {active.isValid ? t('Soup -> IFVG -> OB -> Breaker (No FOMO)') : t('Wait for next HTF PD Array instead')}
        </text>
      </svg>

      <figcaption className="ts-caption">
        {t(active.summary)} — <em>{t('Synthetic illustration — not live quotes.')}</em>
      </figcaption>
    </figure>
  );
}
