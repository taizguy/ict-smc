import { useEffect, useId, useState, type ReactNode } from 'react';
import { useTranslation } from '../i18n/TranslationProvider';
import { structureCases, structureClock, structureCloseMinute, structureRead } from '../utils/structureMath';

export type StructureVisualKind =
  | 'nested'
  | 'range'
  | 'pivots'
  | 'internal'
  | 'break'
  | 'note'
  | 'contrast'
  | 'scale'
  | 'worked'
  | 'failed'
  | 'chop';

const copy: Record<StructureVisualKind, [string, string]> = {
  nested: [
    'Two maps, one price path',
    'The selected larger anchors remain 100.00 and 140.00. Smaller turns at 132.00, 136.00 and 124.00 describe movement inside that map.',
  ],
  range: [
    'Step 1 · Fix the boundaries',
    '100.00–140.00 spans 40.00 points. These are supplied reference anchors, not a trade entry and target.',
  ],
  pivots: [
    'Step 2 · Wait for the right-hand close',
    'Neighboring highs of 134.00 and 133.00 are below 136.00. The center high is confirmed only at the right-hand close.',
  ],
  internal: [
    'Step 3 · Separate the smaller turns',
    'The internal move from 132.00 to 124.00 spans 8.00 points; it remains above the external low at 100.00.',
  ],
  break: [
    'Step 4 · Name the broken reference',
    '137.00 is above the internal high at 136.00 and below the external high at 140.00. Those are different tests.',
  ],
  note: [
    'Step 5 · Keep an evidence note',
    'At 10:35, record the completed close and both reference scales. This note is an observation, not an order ticket.',
  ],
  contrast: [
    'Three events, three descriptions',
    'A wick excursion, an internal close-based break and an external close-based break do not establish the same thing.',
  ],
  scale: [
    'A label depends on the selected map',
    '136.00 bounds the smaller 124.00–136.00 map but sits inside the larger 100.00–140.00 map. Neither label is absolute.',
  ],
  worked: [
    'Reveal the internal change',
    'Reveal completed five-minute bars. The internal high becomes known at 10:15; the 137.00 close is known at 10:35. The external high remains unbroken.',
  ],
  failed: [
    'Reveal the external failure',
    'The first seven bars match the worked example. The next completed close is 99.00, below the fixed external low at 100.00; the prior condition fails.',
  ],
  chop: [
    'Local breaks inside a larger box',
    'Repeated smaller turns can occur while both external boundaries remain intact. The box alone does not establish a directional trade.',
  ],
};

const stateText: Record<string, string> = {
  waiting: 'No completed bar revealed.',
  inside: 'Inside the external range; no confirmed internal bullish break.',
  'internal-up': 'Internal bullish break; external high not broken.',
  'external-down': 'External downside break; reassess the selected map.',
  'external-up': 'External upside break; reassess the selected map.',
};

export function StructureVisual({ kind, staticOnly = false }: { kind: StructureVisualKind; staticOnly?: boolean }) {
  const { t } = useTranslation();
  const id = useId().replace(/:/g, '');
  const [visible, setVisible] = useState(staticOnly ? 9 : 3);
  const [showInternal, setShowInternal] = useState(true);
  const [showExternal, setShowExternal] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);

  const bars = kind === 'failed' ? structureCases.fail : structureCases.hold;
  const read = structureRead(bars, visible);
  const replay = kind === 'worked' || kind === 'failed';

  useEffect(() => {
    if (staticOnly) return;
    const q = matchMedia('(prefers-reduced-motion: reduce)');
    const u = () => {
      setReduced(q.matches);
      if (q.matches) setPlaying(false);
    };
    u();
    q.addEventListener('change', u);
    return () => q.removeEventListener('change', u);
  }, [staticOnly]);

  useEffect(() => {
    if (!playing || staticOnly || reduced || !replay) return;
    const timer = setInterval(
      () =>
        setVisible((v) => {
          if (v >= bars.length) {
            setPlaying(false);
            return v;
          }
          return v + 1;
        }),
      1100,
    );
    return () => clearInterval(timer);
  }, [playing, staticOnly, reduced, replay, bars.length]);

  let svgSerial = 0;
  const svg = (children: ReactNode, height = 300) => {
    const sid = `${id}-${svgSerial++}`;
    return (
      <svg className="st-svg" viewBox={`0 0 720 ${height}`} role="img" aria-labelledby={`${sid}-title`}>
        <title id={`${sid}-title`}>{t(copy[kind][1])}</title>
        {children}
      </svg>
    );
  };

  const y = (p: number) => 265 - (p - 94) * 4.4;
  const level = (price: number, tone = 'st-reference') => (
    <line className={tone} x1="36" x2="646" y1={y(price)} y2={y(price)} />
  );
  const candle = (x: number, o: number, h: number, l: number, c: number, width = 24) => (
    <g className={c >= o ? 'st-up' : 'st-down'}>
      <line x1={x} x2={x} y1={y(h)} y2={y(l)} />
      <rect x={x - width / 2} y={Math.min(y(o), y(c))} width={width} height={Math.max(2, Math.abs(y(c) - y(o)))} rx="2" />
    </g>
  );

  const references = (
    <dl className="st-levels">
      <div>
        <dt>{t('External low')}</dt>
        <dd>
          <bdi dir="ltr">100.00</bdi>
        </dd>
      </div>
      <div>
        <dt>{t(replay && !read.internalHighConfirmed ? 'Internal high (unconfirmed)' : 'Internal high')}</dt>
        <dd>
          <bdi dir="ltr">136.00</bdi>
        </dd>
      </div>
      <div>
        <dt>{t('External high')}</dt>
        <dd>
          <bdi dir="ltr">140.00</bdi>
        </dd>
      </div>
    </dl>
  );

  const chart = replay ? (
    <>
      {references}
      {svg(
        <>
          <rect x="10" y="10" width="700" height="280" rx="10" fill="var(--st-panel)" stroke="var(--st-line)" />
          <rect x="36" y={y(140)} width="610" height={y(100) - y(140)} rx="4" fill="var(--st-up-soft)" opacity="0.25" />
          {level(100)}
          <text x="652" y={y(100) + 4} fontSize="10.5" fontWeight="700" className="st-mono st-muted-txt">100.00</text>
          {level(140)}
          <text x="652" y={y(140) + 4} fontSize="10.5" fontWeight="700" className="st-mono st-muted-txt">140.00</text>
          {read.internalHighConfirmed && (
            <>
              {level(136, 'st-internal-line')}
              <text x="652" y={y(136) + 4} fontSize="10.5" fontWeight="700" className="st-mono st-accent-txt">136.00</text>
            </>
          )}
          {bars.slice(0, visible).map((b, i) => (
            <g key={i} className={staticOnly ? undefined : 'st-revealed-bar'}>
              {candle(64 + i * 70, b.open, b.high, b.low, b.close)}
            </g>
          ))}
          {read.internalLowConfirmed && <circle cx="414" cy={y(124)} r="7.5" className="st-pivot" />}
        </>,
      )}
      <div className="st-controls">
        <button
          type="button"
          disabled={staticOnly || reduced}
          aria-pressed={playing}
          onClick={() => {
            if (visible >= bars.length) setVisible(1);
            setPlaying((v) => !v);
          }}
        >
          {t(playing ? 'Pause' : 'Play')}
        </button>
        <button
          type="button"
          disabled={staticOnly}
          onClick={() => {
            setPlaying(false);
            setVisible((v) => (v >= bars.length ? 1 : v + 1));
          }}
        >
          {t('Step')}
        </button>
        <button
          type="button"
          disabled={staticOnly || visible <= 1}
          onClick={() => {
            setPlaying(false);
            setVisible((n) => Math.max(1, n - 1));
          }}
        >
          {t('Previous candle')}
        </button>
        <button
          type="button"
          disabled={staticOnly || visible >= bars.length}
          onClick={() => {
            setPlaying(false);
            setVisible((n) => Math.min(bars.length, n + 1));
          }}
        >
          {t('Reveal next candle')}
        </button>
        <button
          type="button"
          disabled={staticOnly}
          onClick={() => {
            setPlaying(false);
            setVisible(1);
          }}
        >
          {t('Reset')}
        </button>
        <span>
          <bdi dir="ltr">
            {visible} / {bars.length}
          </bdi>
        </span>
      </div>
      <div className="st-readout" role="status" aria-live="polite">
        <strong>{t(stateText[read.state])}</strong>
        {read.last && (
          <span>
            {t('Last completed close')}:{' '}
            <bdi dir="ltr">
              {read.last.close.toFixed(2)} · {structureClock(structureCloseMinute(read.last))} America/New_York
            </bdi>
          </span>
        )}
        <span>
          {t('Internal high confirmed')}: {t(read.internalHighConfirmed ? 'Yes' : 'Not yet')} · {t('Internal low confirmed')}:{' '}
          {t(read.internalLowConfirmed ? 'Yes' : 'Not yet')}
        </span>
      </div>
      <p className="st-help">
        {t(
          'Only completed bars are revealed. References remain fixed; later candles never change the earlier observation. The full data table stays available below the explanation.',
        )}
      </p>
    </>
  ) : kind === 'note' ? (
    <div className="st-note">
      <p>
        <bdi dir="ltr">10:35 · America/New_York</bdi>
      </p>
      <dl>
        <div>
          <dt>{t('External references')}</dt>
          <dd>
            <bdi dir="ltr">100.00 / 140.00</bdi>
          </dd>
        </div>
        <div>
          <dt>{t('Internal reference')}</dt>
          <dd>
            <bdi dir="ltr">136.00</bdi>
          </dd>
        </div>
        <div>
          <dt>{t('Completed close')}</dt>
          <dd>
            <bdi dir="ltr">137.00</bdi>
          </dd>
        </div>
        <div>
          <dt>{t('Interpretation')}</dt>
          <dd>{t('Internal change; external low intact.')}</dd>
        </div>
      </dl>
    </div>
  ) : kind === 'contrast' ? (
    <div className="st-contrast">
      {[
        { o: 134, l: 133, h: 138, c: 135, ref: 136, title: 'Wick excursion', label: 'High 138.00 · close 135.00' },
        { o: 135, l: 134, h: 138, c: 137, ref: 136, title: 'Internal break', label: 'Reference 136.00 · close 137.00' },
        { o: 103, l: 98, h: 104, c: 99, ref: 100, title: 'External break', label: 'Reference 100.00 · close 99.00' },
      ].map((v) => (
        <div key={v.title}>
          <h3>{t(v.title)}</h3>
          {svg(
            <>
              <rect x="20" y="16" width="680" height="248" rx="14" fill="var(--st-paper)" stroke="var(--st-line)" />
              <line x1="120" x2="600" y1="130" y2="130" className="st-internal-line" />
              <g className={v.c >= v.o ? 'st-up' : 'st-down'}>
                <line x1="360" x2="360" y1={130 + (v.ref - v.h) * 16} y2={130 + (v.ref - v.l) * 16} />
                <rect
                  x="315"
                  width="90"
                  y={Math.min(130 + (v.ref - v.o) * 16, 130 + (v.ref - v.c) * 16)}
                  height={Math.max(3, Math.abs((v.c - v.o) * 16))}
                  rx="4"
                />
              </g>
              <path d="M120 232 H600" className="st-grid" />
            </>,
            280,
          )}
          <p>
            <bdi dir="ltr">{t(v.label)}</bdi>
          </p>
        </div>
      ))}
    </div>
  ) : kind === 'pivots' ? (
    <>
      <div className="st-mini-values">
        <span><bdi dir="ltr">C1 · 134.00</bdi></span>
        <span><bdi dir="ltr">C2 · 136.00</bdi></span>
        <span><bdi dir="ltr">C3 · 133.00</bdi></span>
      </div>
      {svg(
        <>
          <rect x="10" y="10" width="700" height="210" rx="10" fill="var(--st-panel)" stroke="var(--st-line)" />
          {[structureCases.hold[1], structureCases.hold[2], structureCases.hold[3]].map((b, i) => (
            <g key={i}>{candle(160 + i * 200, b.open, b.high, b.low, b.close, 56)}</g>
          ))}
          <path d="M160 96 Q360 18 560 96" className="st-bracket" />
        </>,
        230,
      )}
    </>
  ) : kind === 'range' ? (
    <>
      {svg(
        <>
          <rect x="10" y="10" width="700" height="280" rx="10" fill="var(--st-panel)" stroke="var(--st-line)" />
          <rect x="100" y="70" width="520" height="110" rx="6" className="st-wash" />
          <path className="st-bracket" d="M100 55v140m520-140v140M100 212h520m-520-8v16m520-16v16" />
          <circle cx="100" cy="125" r="7" className="st-pivot" />
          <circle cx="620" cy="125" r="7" className="st-pivot" />
          <text x="100" y="254" textAnchor="middle" fontSize="13" fontWeight="700" className="st-mono">100.00</text>
          <text x="620" y="254" textAnchor="middle" fontSize="13" fontWeight="700" className="st-mono">140.00</text>
          <text x="360" y="254" textAnchor="middle" fontSize="13" fontWeight="700" className="st-mono st-accent-txt">40.00</text>
        </>,
      )}
      <p className="st-help">{t('Range width = 140.00 − 100.00 = 40.00 points.')}</p>
    </>
  ) : kind === 'break' ? (
    <>
      {svg(
        <>
          <rect x="10" y="10" width="700" height="210" rx="10" fill="var(--st-panel)" stroke="var(--st-line)" />
          <path d="M90 120 H630" className="st-grid" />
          {[
            [150, '136.00'],
            [270, '137.00'],
            [630, '140.00'],
          ].map(([x, v]) => (
            <g key={v}>
              <path d={`M${x} 100 v40`} className={v === '137.00' ? 'st-bracket' : 'st-reference'} />
              <text x={x} y="185" textAnchor="middle" fontSize="13" fontWeight="700" className="st-mono">{v}</text>
            </g>
          ))}
          <path d="M150 75 h120 m0 0 -12 -8 m12 8 -12 8" className="st-bracket" />
        </>,
        230,
      )}
      <p className="st-help">{t('Internal difference: 1.00 point. External high still 3.00 points above the close.')}</p>
    </>
  ) : kind === 'scale' ? (
    <>
      {svg(
        <>
          <rect x="10" y="10" width="700" height="280" rx="10" fill="var(--st-panel)" stroke="var(--st-line)" />
          <rect x="44" y="42" width="632" height="212" rx="8" className="st-scale-outer" />
          <rect x="404" y="104" width="212" height="106" rx="6" className="st-scale-inner" />
          <line x1="616" x2="616" y1="68" y2="244" className="st-internal-line" />
          <text x="68" y="76" fontSize="13" fontWeight="700" className="st-mono">100.00</text>
          <text x="586" y="76" textAnchor="end" fontSize="13" fontWeight="700" className="st-mono">140.00</text>
          <text x="418" y="138" fontSize="12.5" fontWeight="700" className="st-mono st-accent-txt">124.00</text>
          <text x="598" y="192" textAnchor="end" fontSize="12.5" fontWeight="700" className="st-mono st-accent-txt">136.00</text>
        </>,
      )}
      <p className="st-help">{t('Small map: 124.00–136.00. Larger map: 100.00–140.00.')}</p>
    </>
  ) : (
    <>
      {(kind === 'nested' || kind === 'internal') && (
        <div className="st-controls">
          <button type="button" disabled={staticOnly} onClick={() => setShowExternal((v) => !v)} aria-pressed={showExternal}>
            {t('Larger map')}
          </button>
          <button type="button" disabled={staticOnly} onClick={() => setShowInternal((v) => !v)} aria-pressed={showInternal}>
            {t('Smaller map')}
          </button>
        </div>
      )}
      {references}
      {svg(
        <>
          <rect x="10" y="10" width="700" height="280" rx="10" fill="var(--st-panel)" stroke="var(--st-line)" />
          {showExternal && (
            <>
              {level(100)}
              <text x="652" y={y(100) + 4} fontSize="10.5" fontWeight="700" className="st-mono st-muted-txt">100.00</text>
              {level(140)}
              <text x="652" y={y(140) + 4} fontSize="10.5" fontWeight="700" className="st-mono st-muted-txt">140.00</text>
            </>
          )}
          {kind === 'nested' && <path d="M40 238 L210 62" className="st-large-path" />}
          {kind === 'chop' ? (
            <path d="M44 145 L112 85 L180 170 L248 95 L316 160 L384 80 L452 155 L520 95 L588 165 L642 110" className="st-path" />
          ) : (
            showInternal && (
              <>
                <path
                  d={
                    kind === 'nested'
                      ? 'M210 62 L310 97.8 L400 80.2 L490 133 L585 75.8 L646 67'
                      : 'M60 97.8 L200 80.2 L375 133 L550 75.8 L646 67'
                  }
                  className="st-path"
                />
                {[
                  [kind === 'nested' ? 310 : 60, 97.8],
                  [kind === 'nested' ? 400 : 200, 80.2],
                  [kind === 'nested' ? 490 : 375, 133],
                ].map(([px, py]) => (
                  <circle key={px} cx={px} cy={py} r="7" className="st-pivot" />
                ))}
              </>
            )
          )}
        </>,
      )}
    </>
  );

  return (
    <figure className={`st-figure st-figure--${kind}`} data-structure-figure={kind}>
      <div className="st-heading">
        <strong>{t(copy[kind][0])}</strong>
        <span aria-hidden="true">
          <bdi dir="ltr">10 / {kind.toUpperCase()}</bdi>
        </span>
      </div>
      {chart}
      <figcaption>
        <strong>{t(copy[kind][0])}.</strong> {t(copy[kind][1])}
        <small>{t('Illustrative index · five-minute detail · America/New_York · invented prices; no historical trading date.')}</small>
      </figcaption>
    </figure>
  );
}
