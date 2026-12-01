import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useTranslation } from '../../i18n/TranslationProvider';

interface StageSlide {
  id: string;
  series: string;
  unit: string;
  title: string;
  alt: string;
  tint: string;
  svg: string;
}

const LOOP_MS = 5500;

const STAGE_SLIDES: readonly StageSlide[] = [
  {
    id: 'po3-expansion',
    series: '2025 Daily Bias',
    unit: 'Module 01',
    title: 'Power of Three (PO3): Accumulation, Sweep & Expansion',
    alt: 'Schematic daily range showing consolidation near open, a Judas swing below support, and upward expansion.',
    tint: 'c0',
    svg: '<svg translate="no" lang="en" xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><rect x="44" y="138" width="142" height="62" rx="4" class="panel"/><text x="115" y="124" class="small" text-anchor="middle">Accumulation</text><path d="M44 169L594 169" class="reference"/><text x="588" y="155" class="small" text-anchor="end">Midnight Open</text><rect x="208" y="218" width="136" height="44" rx="4" class="zone2"/><text x="276" y="286" class="small" text-anchor="middle">Judas Sweep</text><path d="M56 172L88 158L118 179L148 161L180 174L226 232L264 252L302 214L356 154L412 122L472 88L534 64L582 78" class="price"/><path d="M56 172L88 158L118 179L148 161L180 174L226 232L264 252L302 214L356 154L412 122L472 88L534 64L582 78" pathLength="1" class="ms-trace price"/><circle cx="264" cy="252" r="7" class="ring"/><text x="488" y="48" class="label" text-anchor="middle">Expansion</text></svg>',
  },
  {
    id: 'midnight-open-filter',
    series: 'Golden Rules',
    unit: 'Rule 02',
    title: 'Midnight NY Open: Premium vs. Discount Location Filter',
    alt: 'Price anchored to the 00:00 New York open line separating premium and discount execution zones.',
    tint: 'c1',
    svg: '<svg translate="no" lang="en" xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><rect x="48" y="48" width="544" height="120" rx="4" class="zone2"/><rect x="48" y="182" width="544" height="120" rx="4" class="zone"/><path d="M48 175L592 175" class="reference"/><text x="64" y="76" class="small" text-anchor="start">Premium (Short bias zone)</text><text x="64" y="290" class="small" text-anchor="start">Discount (Long bias zone)</text><text x="582" y="162" class="small" text-anchor="end">00:00 NY Open</text><path d="M72 175L134 148L192 212L254 256L318 228L382 134L448 92L518 72L572 86" class="price"/><path d="M72 175L134 148L192 212L254 256L318 228L382 134L448 92L518 72L572 86" pathLength="1" class="ms-trace price"/><circle cx="254" cy="256" r="7" class="ring"/></svg>',
  },
  {
    id: 'smt-divergence',
    series: 'Advanced Systems',
    unit: 'Rule 08',
    title: 'SMT Divergence: Correlated NQ & ES Non-Confirmation',
    alt: 'Stacked NQ and ES traces showing one market sweeping a prior high while the correlated market fails to confirm.',
    tint: 'c2',
    svg: '<svg translate="no" lang="en" xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><text x="44" y="52" class="label" text-anchor="start">US100 (NQ)</text><text x="44" y="210" class="label" text-anchor="start">US500 (ES)</text><path d="M320 66L584 66" class="guide"/><path d="M320 222L584 222" class="guide"/><path d="M62 136L138 88L206 122L284 74L356 112L428 66L492 42L568 74" class="price"/><path d="M62 136L138 88L206 122L284 74L356 112L428 66L492 42L568 74" pathLength="1" class="ms-trace price"/><path d="M62 294L138 248L206 282L284 234L356 272L428 222L492 238L568 286" class="bear-line"/><path d="M62 294L138 248L206 282L284 234L356 272L428 222L492 238L568 286" pathLength="1" class="ms-trace bear-line"/><path d="M492 30L492 302" class="connector"/><circle cx="492" cy="42" r="7" class="ring"/><circle cx="492" cy="238" r="7" class="ring"/><text x="382" y="330" class="small" text-anchor="start">Divergent highs</text></svg>',
  },
  {
    id: 'mmxm-curve',
    series: 'Advanced Systems',
    unit: 'Model',
    title: 'Market Maker Curve: Consolidation to Reversal Delivery',
    alt: 'Stepped price curve showing initial accumulation range, smart money reversal, and paired distribution stages.',
    tint: 'c3',
    svg: '<svg translate="no" lang="en" xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><rect x="44" y="68" width="166" height="70" rx="5" class="panel"/><rect x="234" y="216" width="172" height="68" rx="5" class="zone"/><rect x="430" y="96" width="166" height="72" rx="5" class="panel"/><path d="M56 104L108 88L152 114L198 96L252 214L312 268L374 228L442 142L506 118L578 134" class="price"/><path d="M56 104L108 88L152 114L198 96L252 214L312 268L374 228L442 142L506 118L578 134" pathLength="1" class="ms-trace price"/><circle cx="312" cy="268" r="7" class="ring"/><text x="127" y="54" class="small" text-anchor="middle">Consolidation</text><text x="320" y="316" class="small" text-anchor="middle">Reversal Sweep</text><text x="513" y="80" class="small" text-anchor="middle">Stage 2 Return</text></svg>',
  },
  {
    id: 'seek-destroy',
    series: 'Risk & Psychology',
    unit: 'Rule 07',
    title: 'Seek & Destroy Filter: Recognizing Two-Sided Chop',
    alt: 'Range boundaries crossed above and below without sustained expansion, signaling stand-aside discipline.',
    tint: 'c4',
    svg: '<svg translate="no" lang="en" xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><rect x="54" y="114" width="532" height="132" rx="4" class="subtle"/><path d="M54 114L586 114" class="reference"/><path d="M54 246L586 246" class="reference"/><path d="M68 188L128 152L186 72L244 152L302 206L360 288L418 206L474 162L530 194L578 168" class="bear-line"/><path d="M68 188L128 152L186 72L244 152L302 206L360 288L418 206L474 162L530 194L578 168" pathLength="1" class="ms-trace bear-line"/><circle cx="186" cy="72" r="18" class="node"/><text x="186" y="78" class="small" text-anchor="middle">1</text><circle cx="360" cy="288" r="18" class="node"/><text x="360" y="294" class="small" text-anchor="middle">2</text><text x="320" y="44" class="label" text-anchor="middle">Both sides swept — stand aside</text></svg>',
  },
  {
    id: 'session-killzones',
    series: 'SMC Syndicate',
    unit: 'Timing',
    title: 'New York AM Killzone: Time Before Price Execution',
    alt: 'Clock highlighting the New York morning study window paired with a three-candle FVG setup panel.',
    tint: 'c5',
    svg: '<svg translate="no" lang="en" xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><circle cx="176" cy="178" r="110" class="clock"/><path d="M176 76L176 90" class="clock-tick" transform="rotate(0 176 178)"/><path d="M176 76L176 90" class="clock-tick" transform="rotate(90 176 178)"/><path d="M176 76L176 90" class="clock-tick" transform="rotate(180 176 178)"/><path d="M176 76L176 90" class="clock-tick" transform="rotate(270 176 178)"/><path d="M78 122A110 110 0 0 1 124 80" class="clock-window"/><path d="M176 178L176 96" class="price"/><path d="M176 178L114 140" class="price"/><circle cx="176" cy="178" r="6" class="dot"/><text x="176" y="228" class="small" text-anchor="middle">08:30–11:00 NY</text><rect x="338" y="80" width="254" height="196" rx="6" class="panel"/><text x="360" y="112" class="small" text-anchor="start">Displacement + FVG</text><g class="bull"><path d="M388 182L388 244" class="wick"/><rect x="378" y="194" width="20" height="36" rx="1"/></g><g class="bull"><path d="M452 132L452 222" class="wick"/><rect x="442" y="144" width="20" height="68" rx="1"/></g><g class="bull"><path d="M516 130L516 172" class="wick"/><rect x="506" y="148" width="20" height="12" rx="1"/></g><rect x="406" y="172" width="140" height="12" rx="0" class="zone"/></svg>',
  },
];

/** Auto-looping Motion Theatre stage for Masood Academy hero. */
export function MasoodStage() {
  const { t, locale } = useTranslation();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(true);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(preference.matches);
    update();
    preference.addEventListener('change', update);
    const observer = new IntersectionObserver((entries) => setVisible(entries[0].isIntersecting));
    if (stage.current) observer.observe(stage.current);
    return () => {
      preference.removeEventListener('change', update);
      observer.disconnect();
    };
  }, []);

  const isLoopPaused = paused || hovered || reduced || !visible;

  useEffect(() => {
    if (isLoopPaused) return;
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % STAGE_SLIDES.length);
    }, LOOP_MS);
    return () => window.clearInterval(timer);
  }, [isLoopPaused]);

  const move = (direction: number) =>
    setIndex((i) => (i + direction + STAGE_SLIDES.length) % STAGE_SLIDES.length);

  const current = STAGE_SLIDES[index];
  const back = [
    STAGE_SLIDES[(index + 1) % STAGE_SLIDES.length],
    STAGE_SLIDES[(index + 2) % STAGE_SLIDES.length],
  ];

  return (
    <div
      ref={stage}
      className="ms-motion-stage"
      data-paused={isLoopPaused}
      role="group"
      aria-label={t('Masood Academy concept animation stage')}
      tabIndex={0}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={(event) => {
        if (!stage.current?.contains(event.relatedTarget as Node | null)) {
          setHovered(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        move((event.key === 'ArrowRight' ? 1 : -1) * (locale === 'ur' ? -1 : 1));
      }}
    >
      <div className="ms-stage-floor" aria-hidden="true" />
      <div className="ms-stage-stack">
        {back.map((slide, i) => (
          <div key={slide.id} className={`ms-stage-back ms-stage-back-${i}`} aria-hidden="true">
            <span>{t(slide.title)}</span>
          </div>
        ))}
        <figure className="ms-stage-front" key={current.id}>
          <div className="ms-stage-meta">
            <span>{t(current.series)}</span>
            <span>{t(current.unit)}</span>
          </div>
          <div
            className={`ms-stage-art ms-tint-${current.tint}`}
            role="img"
            aria-label={t(current.alt)}
            dangerouslySetInnerHTML={{ __html: current.svg }}
          />
          <figcaption>
            <p className="ms-stage-title">{t(current.title)}</p>
            <div className="ms-stage-caption">
              <span>{t('Illustrative concept animation')}</span>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                disabled={reduced}
                aria-label={t(
                  reduced
                    ? 'Reduced motion enabled'
                    : paused
                    ? 'Play scene animation'
                    : 'Pause scene animation'
                )}
                aria-pressed={paused || reduced}
              >
                {paused || reduced ? <Play size={17} aria-hidden="true" /> : <Pause size={17} aria-hidden="true" />}
              </button>
            </div>
            <div className="ms-stage-progress-track" aria-hidden="true">
              <span key={current.id} className="ms-stage-progress" />
            </div>
          </figcaption>
        </figure>
      </div>
      <div className="ms-stage-controls">
        <button type="button" onClick={() => move(-1)} aria-label={t('Previous scene')}>
          <ChevronLeft size={19} aria-hidden="true" />
        </button>
        <span>
          <bdi>{String(index + 1).padStart(2, '0')}</bdi>
          <i aria-hidden="true">/</i>
          <bdi>{String(STAGE_SLIDES.length).padStart(2, '0')}</bdi>
        </span>
        <button type="button" onClick={() => move(1)} aria-label={t('Next scene')}>
          <ChevronRight size={19} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
