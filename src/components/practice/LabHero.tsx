import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useTranslation } from '../../i18n/TranslationProvider';

export type LabHeroVariant = 'chartlab' | 'delivery' | 'backtest';

interface LabHeroProps {
  variant: LabHeroVariant;
  kicker: string;
  meta: ReactNode;
  eyebrow: string;
  title: string;
  description: string;
  primaryHref: string;
  primaryLabel: string;
  secondaryHref: string;
  secondaryLabel: string;
}

export function LabHero({
  variant,
  kicker,
  meta,
  eyebrow,
  title,
  description,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
}: LabHeroProps) {
  const { t, locale } = useTranslation();
  const ur = locale === 'ur';

  return (
    <section className="lab-hero" aria-labelledby={`lab-hero-title-${variant}`}>
      <div className="lab-hero-label">
        <span className="lab-hero-kicker">{kicker}</span>
        <span className="lab-hero-meta">
          {meta}
        </span>
      </div>

      <div className="lab-hero-story">
        <span className="lab-hero-eyebrow">{eyebrow}</span>
        <h1 id={`lab-hero-title-${variant}`}>{title}</h1>
        <p>{description}</p>
        <div className="lab-hero-actions">
          <a className="lab-hero-primary" href={primaryHref}>
            <span>{primaryLabel}</span>
            {ur ? (
              <ArrowLeft size={16} aria-hidden="true" />
            ) : (
              <ArrowRight size={16} aria-hidden="true" />
            )}
          </a>
          <a className="lab-hero-secondary" href={secondaryHref}>
            <span>{secondaryLabel}</span>
          </a>
        </div>
      </div>

      <figure className="lab-hero-visual">
        <div className="lab-hero-visual-head">
          <span dir="ltr">
            {variant === 'chartlab'
              ? 'NQ=F · FVG / SWEEP'
              : variant === 'delivery'
                ? 'NY ET · PKT · UTC'
                : 'NQ=F · REPLAY & BRACKET'}
          </span>
          <span>
            {variant === 'chartlab'
              ? '4 TRACKS'
              : variant === 'delivery'
                ? t('3 MODULES')
                : 'SL / TP'}
          </span>
        </div>

        {variant === 'chartlab' && (
          <svg
            viewBox="0 0 280 150"
            role="img"
            aria-label={
              ur
                ? 'کینڈلز، لیکویڈیٹی سویپ اور فیئر ویلیو گیپ زون کا متحرک خاکہ'
                : 'Animated candlestick sequence with liquidity sweep line and Fair Value Gap zone'
            }
            style={{ direction: 'ltr' }}
          >
            <path d="M12 34H268M12 74H268M12 114H268" stroke="var(--lh-line)" strokeWidth="1" />
            <rect
              className="lh-anim-zone"
              x="126"
              y="62"
              width="136"
              height="26"
              rx="2"
              fill="var(--lh-zone)"
              stroke="var(--lh-accent)"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <text x="210" y="78" className="lab-hero-svg-label">
              FVG
            </text>
            <path
              className="lh-anim-sweep"
              d="M22 108H134"
              stroke="var(--lh-down)"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <text x="16" y="124" className="lab-hero-svg-label">
              SSL Sweep
            </text>
            {/* Candles */}
            <line x1="36" y1="68" x2="36" y2="108" stroke="var(--lh-down)" strokeWidth="1.5" />
            <rect x="30" y="76" width="12" height="22" rx="1" fill="var(--lh-down)" />
            <line x1="66" y1="78" x2="66" y2="112" stroke="var(--lh-down)" strokeWidth="1.5" />
            <rect x="60" y="84" width="12" height="18" rx="1" fill="var(--lh-down)" />
            <line x1="96" y1="88" x2="96" y2="128" stroke="var(--lh-down)" strokeWidth="1.5" />
            <rect x="90" y="94" width="12" height="20" rx="1" fill="var(--lh-down)" />
            <line x1="126" y1="54" x2="126" y2="116" stroke="var(--lh-up)" strokeWidth="1.5" />
            <rect x="120" y="64" width="12" height="44" rx="1" fill="var(--lh-up)" />
            <line x1="156" y1="36" x2="156" y2="70" stroke="var(--lh-up)" strokeWidth="1.5" />
            <rect x="150" y="42" width="12" height="22" rx="1" fill="var(--lh-up)" />
            <line x1="186" y1="46" x2="186" y2="86" stroke="var(--lh-down)" strokeWidth="1.5" />
            <rect x="180" y="52" width="12" height="22" rx="1" fill="var(--lh-down)" />
            <line x1="216" y1="30" x2="216" y2="72" stroke="var(--lh-up)" strokeWidth="1.5" />
            <rect x="210" y="38" width="12" height="24" rx="1" fill="var(--lh-up)" />
          </svg>
        )}

        {variant === 'delivery' && (
          <svg
            viewBox="0 0 280 150"
            role="img"
            aria-label={
              ur
                ? 'پری سیشن ٹائم لائن، 09:30 اوپننگ رینج اور OTE فبوناکی زون کا متحرک خاکہ'
                : 'Animated pre-session timeline, 09:30 opening range, and OTE retracement zone'
            }
            style={{ direction: 'ltr' }}
          >
            {/* Timeline axis */}
            <path d="M16 128H264" stroke="var(--lh-line)" strokeWidth="1.5" />
            <line className="lh-anim-scan" x1="64" y1="22" x2="64" y2="128" stroke="var(--lh-accent)" strokeWidth="1.5" strokeDasharray="3 3" />
            <text x="18" y="142" className="lab-hero-svg-label">
              08:30
            </text>
            <text x="116" y="142" className="lab-hero-svg-label">
              09:30 OR
            </text>
            <text x="218" y="142" className="lab-hero-svg-label">
              11:00
            </text>
            {/* Opening range box */}
            <rect x="92" y="42" width="52" height="62" rx="2" fill="none" stroke="var(--lh-muted)" strokeWidth="1.2" strokeDasharray="3 3" />
            {/* OTE Zone */}
            <rect className="lh-anim-zone" x="154" y="68" width="104" height="24" rx="2" fill="var(--lh-zone)" stroke="var(--lh-accent)" strokeWidth="1" />
            <text x="160" y="108" className="lab-hero-svg-label">
              OTE 62–79%
            </text>
            {/* Delivery curve */}
            <path
              d="M22 96L54 88L84 102L118 46L146 58L182 82L214 54L254 28"
              fill="none"
              stroke="var(--lh-up)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}

        {variant === 'backtest' && (
          <svg
            viewBox="0 0 280 150"
            role="img"
            aria-label={
              ur
                ? 'کینڈل ری پلے اور بریکٹ آرڈر کے اسٹاپ لاس و ٹیک پرافٹ کا متحرک خاکہ'
                : 'Animated candle replay sequence with bracket order stop loss and take profit levels'
            }
            style={{ direction: 'ltr' }}
          >
            {/* Bracket zones */}
            <rect className="lh-anim-bracket" x="128" y="28" width="136" height="52" rx="2" fill="rgba(22, 135, 103, 0.1)" stroke="var(--lh-up)" strokeWidth="1.2" />
            <rect className="lh-anim-bracket" x="128" y="80" width="136" height="28" rx="2" fill="rgba(212, 83, 91, 0.1)" stroke="var(--lh-down)" strokeWidth="1.2" />
            <text x="224" y="42" className="lab-hero-svg-label">
              TP +2R
            </text>
            <text x="224" y="98" className="lab-hero-svg-label">
              SL −1R
            </text>
            {/* Historical bars */}
            <line x1="34" y1="68" x2="34" y2="106" stroke="var(--lh-down)" strokeWidth="1.5" />
            <rect x="28" y="74" width="12" height="24" rx="1" fill="var(--lh-down)" />
            <line x1="66" y1="64" x2="66" y2="100" stroke="var(--lh-up)" strokeWidth="1.5" />
            <rect x="60" y="70" width="12" height="20" rx="1" fill="var(--lh-up)" />
            <line x1="98" y1="54" x2="98" y2="92" stroke="var(--lh-up)" strokeWidth="1.5" />
            <rect x="92" y="60" width="12" height="22" rx="1" fill="var(--lh-up)" />
            {/* Replayed bars */}
            <g className="lh-anim-candle-1">
              <line x1="146" y1="66" x2="146" y2="92" stroke="var(--lh-up)" strokeWidth="1.5" />
              <rect x="140" y="72" width="12" height="12" rx="1" fill="var(--lh-up)" />
            </g>
            <g className="lh-anim-candle-2">
              <line x1="178" y1="48" x2="178" y2="78" stroke="var(--lh-up)" strokeWidth="1.5" />
              <rect x="172" y="54" width="12" height="18" rx="1" fill="var(--lh-up)" />
            </g>
            <g className="lh-anim-candle-3">
              <line x1="210" y1="30" x2="210" y2="62" stroke="var(--lh-up)" strokeWidth="1.5" />
              <rect x="204" y="34" width="12" height="20" rx="1" fill="var(--lh-up)" />
            </g>
          </svg>
        )}

        <figcaption>
          {variant === 'chartlab'
            ? ur
              ? 'NQ=F پر سوئنگز، FVG اور سویپس نشان زد کریں اور فوری فیڈبیک حاصل کریں۔'
              : 'Mark swings, FVGs, and sweeps on NQ=F with instant 3-tier grading.'
            : variant === 'delivery'
              ? ur
                ? 'پری سیشن بائس، کل زون وقت، 09:30 رینج اور OTE رسک ترتیب دیں۔'
                : 'Align daily bias, killzones, 09:30 opening range, and OTE sizing.'
              : ur
                ? 'بار بہ بار ری پلے چلائیں، بریکٹ آرڈر لگائیں اور سیشن ریکارڈ کریں۔'
                : 'Step bar-by-bar through NQ=F, place bracket orders, and log results.'}
        </figcaption>
      </figure>
    </section>
  );
}
