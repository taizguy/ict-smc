import { useEffect, useId, useState, type PointerEvent, type ReactNode } from 'react';
import { useTranslation } from '../i18n/TranslationProvider';
import { quarterTick, strictSwing, swingNqExample, type SwingBar } from '../utils/swingMath';

export type SwingVisualKind =
  | 'atom'
  | 'validator'
  | 'auction'
  | 'wick'
  | 'hierarchy'
  | 'protected'
  | 'states'
  | 'fractal'
  | 'session';

const names: Record<SwingVisualKind, string> = {
  atom: 'The Atom of Structure',
  validator: '3-Candle Swing Validator',
  auction: 'One possible auction sequence',
  wick: 'Wick vs. Body Rule Strip',
  hierarchy: 'The 3-Tier Fractal Pyramid (STL → ITL → LTL)',
  protected: 'Protected vs. Weak Swings',
  states: 'The Three Structural States',
  fractal: '3-Candle Swing vs. 5-Bar Williams Fractal',
  session: 'Futures RTH vs. ETH Session Map',
};

const descriptions: Record<SwingVisualKind, string> = {
  atom: 'Connecting confirmed 3-candle swing highs and swing lows turns raw price noise into a readable structural skeleton.',
  validator: 'Compare C2 with both neighbors, then close C3. A tie fails the strict rule; an unfinished C3 cannot confirm a swing.',
  auction: 'Hypothetical buying, passive selling and later selling illustrate one possible explanation. Candles cannot verify the orders or participant motives.',
  wick: 'Under this chapter’s close-based convention, a wick marks the swing, a trade-through and return is a sweep, and a close beyond the selected reference is a structural break.',
  hierarchy: 'Neighboring confirmed short-term lows establish intermediate lows; neighboring confirmed intermediate lows establish a long-term low. An FVG or sweep does not replace those comparisons.',
  protected: 'The invented ES rally closes above 5,894.00 at 5,896.50. Its origin at 5,880.25 is a selected protected-low reference, not a guaranteed defense or safe stop.',
  states: 'Three-panel comparison of bullish uptrend swings, bearish downtrend swings, and sideways range swings.',
  fractal: 'The same candles can meet a one-bar-right swing rule and fail a two-bars-right fractal filter. These are different definitions, not competing guarantees.',
  session: 'US cash-equity window: 09:30–16:00 America/New_York. Globex and platform session templates differ; session membership alone does not establish depth or swing quality.',
};

const lows = [120, 110, 118, 100, 116, 108, 119, 115, 121];

export function SwingVisual({ kind, staticOnly = false }: { kind: SwingVisualKind; staticOnly?: boolean }) {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const [stage, setStage] = useState(2);
  const [playing, setPlaying] = useState(false);
  const [mode, setMode] = useState<'high' | 'low'>('high');
  const [closed, setClosed] = useState(true);
  const [bars, setBars] = useState<SwingBar[]>(swingNqExample.map((b) => ({ ...b })));
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const m = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReduced(m.matches);
      if (m.matches) setPlaying(false);
    };
    update();
    m.addEventListener('change', update);
    return () => m.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!playing || reduced) return;
    const id = setInterval(() => setStage((s) => (s + 1) % 3), 1800);
    return () => clearInterval(id);
  }, [playing, reduced]);

  const fmt = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const svg = (children: ReactNode, height = 310) => (
    <svg className="sw-svg" viewBox={`0 0 660 ${height}`} role="img" aria-labelledby={`sw-${uid}-title`}>
      <title id={`sw-${uid}-title`}>{t(descriptions[kind])}</title>
      {children}
    </svg>
  );

  const candle = (
    x: number,
    o: number,
    h: number,
    l: number,
    c: number,
    y: (n: number) => number,
    w = 15,
    key: string | number = x,
  ) => (
    <g key={key} className={c >= o ? 'sw-up' : 'sw-down'}>
      <line x1={x} x2={x} y1={y(h)} y2={y(l)} className="sw-wick" />
      <rect x={x - w / 2} y={Math.min(y(o), y(c))} width={w} height={Math.max(2, Math.abs(y(c) - y(o)))} rx="2" />
    </g>
  );

  const controls = () =>
    !staticOnly && (
      <div className="sw-controls">
        <button type="button" onClick={() => setPlaying((v) => !v)} aria-pressed={playing} disabled={reduced}>
          {t(playing ? 'Pause' : 'Play')}
        </button>
        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            setStage((s) => (s + 1) % 3);
          }}
        >
          {t('Step')} <bdi dir="ltr">{stage + 1}/3</bdi>
        </button>
        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            setStage(0);
          }}
        >
          {t('Reset')}
        </button>
        <span aria-live="polite">
          {t(
            kind === 'hierarchy'
              ? ['Confirm short-term lows', 'Compare neighboring STLs', 'Compare neighboring ITLs'][stage]
              : ['Buying meets offers', 'Possible absorption', 'Later selling'][stage],
          )}
        </span>
      </div>
    );

  const setExtreme = (index: number, value: number) =>
    setBars((items) =>
      items.map((b, i) =>
        i === index
          ? {
              ...b,
              [mode]:
                mode === 'high'
                  ? Math.max(Math.max(b.open, b.close), Math.min(20490, quarterTick(value)))
                  : Math.min(Math.min(b.open, b.close), Math.max(20390, quarterTick(value))),
            }
          : b,
      ),
    );

  const drag = (e: PointerEvent<SVGCircleElement>, index: number) => {
    if (staticOnly) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const el = e.currentTarget.ownerSVGElement!;
    const rect = el.getBoundingClientRect();
    const y = ((e.clientY - rect.top) / rect.height) * 330;
    setExtreme(index, 20490 - (y - 25) / 2.4);
  };

  const result = strictSwing(bars[0], bars[1], bars[2], closed);
  const qualifies = result[mode];

  const validator = () => {
    const y = (p: number) => 25 + (20490 - p) * 2.4;
    const c2RailY = y(bars[1][mode]);
    return (
      <>
        {svg(
          <>
            <rect x="10" y="10" width="640" height="310" rx="10" fill="var(--sw-panel)" stroke="var(--sw-grid)" />
            {[75, 135, 195, 255].map((gy) => (
              <line key={gy} className="sw-grid" x1="28" x2="632" y1={gy} y2={gy} strokeDasharray="3 4" />
            ))}
            <line
              x1="60"
              x2="600"
              y1={c2RailY}
              y2={c2RailY}
              stroke={qualifies ? 'var(--sw-up)' : 'var(--sw-down)'}
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
            <line className="sw-grid" x1="28" x2="632" y1="272" y2="272" />
            {bars.map((b, i) => (
              <g key={i}>
                {candle(130 + i * 200, b.open, b.high, b.low, b.close, y, 44)}
                <text x={130 + i * 200} y="302" textAnchor="middle" fontSize="12" fontWeight="600">
                  C{i + 1} {t(mode)}
                </text>
                <circle
                  className="sw-drag-hit"
                  cx={130 + i * 200}
                  cy={y(b[mode])}
                  r="22"
                  role="slider"
                  tabIndex={staticOnly ? -1 : 0}
                  aria-disabled={staticOnly}
                  aria-label={`C${i + 1} ${t(mode)}`}
                  aria-valuenow={b[mode]}
                  aria-valuetext={fmt(b[mode])}
                  aria-valuemin={mode === 'high' ? Math.max(b.open, b.close) : 20390}
                  aria-valuemax={mode === 'low' ? Math.min(b.open, b.close) : 20490}
                  onPointerDown={(e) => drag(e, i)}
                  onPointerMove={(e) => {
                    if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(e, i);
                  }}
                  onKeyDown={(e) => {
                    if (staticOnly) return;
                    if (['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'Home', 'End'].includes(e.key)) {
                      e.preventDefault();
                      setExtreme(
                        i,
                        e.key === 'Home'
                          ? 20390
                          : e.key === 'End'
                            ? 20490
                            : b[mode] + (['ArrowUp', 'ArrowRight'].includes(e.key) ? 1 : -1) * (e.shiftKey ? 1 : 0.25),
                      );
                    }
                  }}
                />
                <circle className="sw-drag-dot" cx={130 + i * 200} cy={y(b[mode])} r="6" />
                <text
                  className="sw-price"
                  x={130 + i * 200}
                  y={mode === 'high' ? Math.max(24, y(b[mode]) - 14) : Math.min(266, y(b[mode]) + 22)}
                  textAnchor="middle"
                >
                  {fmt(b[mode])}
                </text>
              </g>
            ))}
          </>,
          330,
        )}
        <div className="sw-options" role="group" aria-label={t('Swing direction')}>
          {(['high', 'low'] as const).map((k) => (
            <button
              type="button"
              disabled={staticOnly}
              aria-pressed={mode === k}
              key={k}
              onClick={() => {
                setMode(k);
                setBars(swingNqExample.map((b, i) => ({ ...b, ...(k === 'low' && i === 1 ? { low: 20399 } : {}) })));
              }}
            >
              {t(k === 'high' ? 'Swing high' : 'Swing low')}
            </button>
          ))}
        </div>
        <div className="sw-inputs">
          {bars.map((b, i) => (
            <label key={i}>
              <span>
                <bdi dir="ltr">C{i + 1}</bdi> {t(mode)}
              </span>
              <input
                type="number"
                min={mode === 'high' ? Math.max(b.open, b.close) : 20390}
                max={mode === 'low' ? Math.min(b.open, b.close) : 20490}
                step="0.25"
                inputMode="decimal"
                value={b[mode]}
                disabled={staticOnly}
                onChange={(e) => {
                  if (e.target.value !== '' && Number.isFinite(Number(e.target.value))) {
                    setExtreme(i, Number(e.target.value));
                  }
                }}
              />
            </label>
          ))}
        </div>
        <label className="sw-closed">
          <input type="checkbox" checked={closed} disabled={staticOnly} onChange={(e) => setClosed(e.target.checked)} />
          <span>{t('C3 has closed')}</span>
        </label>
        <div role="status" aria-live="polite" className={`sw-status ${qualifies ? 'sw-pass' : 'sw-neutral'}`}>
          <strong>
            {t(
              !closed
                ? 'UNCONFIRMED — C3 is still open'
                : qualifies
                  ? mode === 'high'
                    ? 'CONFIRMED SWING HIGH'
                    : 'CONFIRMED SWING LOW'
                  : 'NO SWING — strict comparison fails',
            )}
          </strong>
          <span>
            <bdi dir="ltr">
              {fmt(bars[1][mode])} {mode === 'high' ? '>' : '<'} {fmt(bars[0][mode])}
            </bdi>{' '}
            {t('and')}{' '}
            <bdi dir="ltr">
              {fmt(bars[1][mode])} {mode === 'high' ? '>' : '<'} {fmt(bars[2][mode])}
            </bdi>
          </span>
          {closed && qualifies && (
            <span>
              {t('Pivot')}: <bdi dir="ltr">10:00</bdi> · {t('Confirmed at')}: <bdi dir="ltr">10:30 America/New_York</bdi>
            </span>
          )}
        </div>
        <p className="sw-help">
          {t(
            'Drag a wick or focus it and use the arrow keys: one tick (0.25); Shift + arrow: four ticks. The number fields provide the same control. Closed-bar status is separate from price geometry.',
          )}
        </p>
      </>
    );
  };

  const wave = [102, 104, 107, 105, 109, 112, 110, 106, 104, 108, 111, 114, 112, 109, 107, 110, 113, 116, 112, 108, 111, 114, 117, 114, 112];
  const atomPivots = wave.flatMap((p, i) =>
    i > 0 && i < wave.length - 1
      ? p > wave[i - 1] && p > wave[i + 1]
        ? [{ i, price: p + 1, label: 'SH' }]
        : p < wave[i - 1] && p < wave[i + 1]
          ? [{ i, price: p - 2, label: 'SL' }]
          : []
      : [],
  );

  return (
    <figure className={`sw-figure sw-visual--${kind}`} data-swing-figure={kind}>
      <div className="sw-figure-head">
        <strong>{t(names[kind])}</strong>
        <span>
          <bdi dir="ltr">09 / {kind.toUpperCase()}</bdi>
        </span>
      </div>

      {kind === 'validator' ? (
        validator()
      ) : kind === 'atom' ? (
        svg(
          <>
            <rect x="8" y="8" width="300" height="292" rx="10" fill="var(--sw-panel)" stroke="var(--sw-grid)" />
            <rect x="352" y="8" width="300" height="292" rx="10" fill="var(--sw-panel)" stroke="var(--sw-grid)" />
            <text x="24" y="34" fontSize="12.5" fontWeight="700">{t('Raw candles')}</text>
            <text x="368" y="34" fontSize="12.5" fontWeight="700">{t('Confirmed swing skeleton')}</text>
            {wave.map((p, i) => candle(24 + i * 11, p - 1, p + 1, p - 2, p, (n) => 254 - (n - 100) * 10, 6, i))}
            <path className="sw-connector" d="M316 146 H340 M333 139 L341 146 L333 153" />
            <path
              className="sw-path"
              d={atomPivots.map((p, j) => `${j ? 'L' : 'M'}${366 + p.i * 11} ${254 - (p.price - 100) * 10}`).join(' ')}
            />
            {atomPivots.map((p) => {
              const py = 254 - (p.price - 100) * 10;
              const isHigh = p.label === 'SH';
              return (
                <g key={p.i}>
                  <circle cx={366 + p.i * 11} cy={py} r="4.5" fill={isHigh ? 'var(--sw-down)' : 'var(--sw-up)'} />
                  <text
                    x={366 + p.i * 11}
                    y={py + (isHigh ? -12 : 20)}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="700"
                    className={`sw-mono ${isHigh ? 'sw-down-txt' : 'sw-up-txt'}`}
                  >
                    {p.label}
                  </text>
                </g>
              );
            })}
          </>,
        )
      ) : kind === 'auction' ? (
        <>
          {svg(
            <>
              <rect x="8" y="8" width="644" height="292" rx="10" fill="var(--sw-panel)" stroke="var(--sw-grid)" />
              <text x="26" y="34" fontSize="12" fontWeight="700" className="sw-muted-txt">
                {t('Hypothetical order book — not observed orders')}
              </text>
              {[0, 1, 2].map((i) => (
                <g key={i}>
                  <rect
                    className="sw-ask"
                    x="418"
                    y={66 + i * 40}
                    width={160 - i * 24}
                    height="24"
                    rx="4"
                    opacity={stage === 0 ? 0.9 : stage === 1 ? 0.55 : 0.25}
                  />
                  <text x="404" y={83 + i * 40} textAnchor="end" fontSize="11.5" fontWeight="600">
                    {t(['C2 high', 'Ask', 'Ask'][i])}
                  </text>
                </g>
              ))}
              {candle(76, 232, 238, 178, 184, (v) => v, 24, 'c1')}
              {candle(186, 184, 88, 192, 102, (v) => v, 24, 'c2')}
              {stage >= 1 && candle(296, 102, 92, 224, stage === 2 ? 216 : 122, (v) => v, 24, 'c3')}
              <path
                className="sw-up-line"
                d={stage === 0 ? 'M76 232 L186 88' : stage === 1 ? 'M76 232 L186 88 L296 108' : 'M76 232 L186 88 L296 220'}
              />
              <text x="76" y="266" textAnchor="middle" fontSize="12" fontWeight="700" className="sw-mono">C1</text>
              <text x="186" y="66" textAnchor="middle" fontSize="12" fontWeight="700" className="sw-mono">C2</text>
              <text x="296" y="266" textAnchor="middle" fontSize="12" fontWeight="700" className="sw-mono">C3</text>
              {stage === 1 && <circle cx="186" cy="88" r="20" className="sw-ring" />}
              {stage === 2 && (
                <>
                  <path className="sw-inferred" d="M168 48 H624" />
                  <text x="620" y="42" textAnchor="end" fontSize="11" fontWeight="700" className="sw-gold-txt">
                    {t('Stops inferred, not visible')}
                  </text>
                </>
              )}
            </>,
          )}
          {controls()}
        </>
      ) : kind === 'wick' ? (
        svg(
          <>
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <rect x={10 + i * 218} y="10" width="204" height="278" rx="10" fill="var(--sw-panel)" stroke="var(--sw-grid)" />
                <text x={112 + i * 218} y="36" textAnchor="middle" fontSize="11.5" fontWeight="700">
                  {t(['Wick reference', 'Trade-through and return', 'Close beyond reference'][i])}
                </text>
                <line className="sw-inferred" x1={26 + i * 218} x2={198 + i * 218} y1="126" y2="126" />
                {candle(112 + i * 218, 70, i === 0 ? 110 : 138, 55, i === 2 ? 124 : 90, (p) => 234 - p, 36)}
                <rect
                  x={24 + i * 218}
                  y="246"
                  width="176"
                  height="32"
                  rx="6"
                  fill={i === 2 ? 'var(--sw-up-soft)' : 'var(--sw-gold-soft)'}
                />
                <text
                  x={112 + i * 218}
                  y="266"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  className={i === 2 ? 'sw-up-txt' : 'sw-gold-txt'}
                >
                  {t(['Swing level', 'Sweep convention', 'Close-based BOS convention'][i])}
                </text>
              </g>
            ))}
          </>,
        )
      ) : kind === 'hierarchy' ? (
        <>
          {svg(
            <>
              <rect x="8" y="8" width="644" height="314" rx="10" fill="var(--sw-panel)" stroke="var(--sw-grid)" />
              <text x="24" y="32" fontSize="12" fontWeight="700">{t('Nine confirmed STLs; then compare their neighbors')}</text>
              <line className="sw-grid" x1="24" x2="636" y1="216" y2="216" strokeDasharray="3 3" />
              <line className="sw-grid" x1="24" x2="636" y1="264" y2="264" strokeDasharray="3 3" />
              {lows.map((p, i) => (
                <g key={i}>
                  {[-1, 0, 1].map((j) =>
                    candle(48 + i * 70 + j * 14, p + 8, p + 11, p + (j === 0 ? 0 : 4), p + 7, (n) => 260 - (n - 90) * 4, 8, j),
                  )}
                  <circle
                    cx={48 + i * 70}
                    cy={260 - (p - 90) * 4}
                    r={stage > 0 && [1, 3, 5, 7].includes(i) ? 9 : 4}
                    className={stage === 2 && i === 3 ? 'sw-gold' : 'sw-node'}
                  />
                  <text x={48 + i * 70} y="302" textAnchor="middle" fontSize="10.5" fontWeight="700" className="sw-mono">
                    {stage === 2 && i === 3 ? 'LTL' : stage > 0 && [1, 3, 5, 7].includes(i) ? 'ITL' : 'STL'} {i + 1}
                  </text>
                </g>
              ))}
              {stage === 2 && <path className="sw-gold-line" d="M118 180 L258 220 L398 188" />}
            </>,
            330,
          )}
          {controls()}
          <p className="sw-help">
            {t('Illustrative STL lows')}: <bdi dir="ltr">{lows.join(', ')}</bdi>.{' '}
            {t(
              'The low at 100 qualifies as an ITL only after its neighboring STLs are confirmed; it qualifies as an LTL only after the neighboring ITLs are confirmed.',
            )}
          </p>
        </>
      ) : kind === 'protected' ? (
        svg(
          <>
            <rect x="8" y="8" width="644" height="314" rx="10" fill="var(--sw-panel)" stroke="var(--sw-grid)" />
            <rect x="48" y="214" width="584" height="28" rx="4" fill="var(--sw-gold-soft)" />
            <path className="sw-path" d="M30 180 L135 227.5 L265 65 L395 195 L525 50 L628 150" />
            <path className="sw-inferred" d="M135 227.5 H628" />
            <path className="sw-grid" d="M165 92 H628" strokeDasharray="4 4" />
            <text x="30" y="264" fontSize="12" fontWeight="700" className="sw-gold-txt">
              {t('Selected protected low')}: 5,880.25
            </text>
            <text x="265" y="48" textAnchor="middle" fontSize="12" fontWeight="700" className="sw-up-txt sw-mono">5,896.50</text>
            <text x="395" y="212" textAnchor="middle" fontSize="11.5" className="sw-muted-txt sw-mono">5,883.50</text>
            <text x="30" y="86" textAnchor="start" fontSize="11.5" fontWeight="600">{t('Prior high')}: 5,894.00</text>
            <circle cx="135" cy="227.5" r="9.5" className="sw-gold" />
            <rect x="24" y="280" width="612" height="28" rx="6" fill="var(--sw-down-soft)" />
            <text x="330" y="299" textAnchor="middle" fontSize="11.5" fontWeight="700" className="sw-down-txt">
              {t('A structural reference can still fail.')}
            </text>
          </>,
          330,
        )
      ) : kind === 'states' ? (
        svg(
          <>
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <rect x={10 + i * 218} y="10" width="204" height="288" rx="10" fill="var(--sw-panel)" stroke="var(--sw-grid)" />
                <text x={112 + i * 218} y="36" textAnchor="middle" fontSize="13" fontWeight="700">
                  {t(['Bullish', 'Bearish', 'Range'][i])}
                </text>
                <path
                  className="sw-path"
                  d={
                    i === 0
                      ? 'M28 228 L68 168 L98 194 L142 114 L172 144 L200 78'
                      : i === 1
                        ? 'M246 78 L276 144 L306 110 L346 188 L376 154 L416 228'
                        : 'M466 190 L504 104 L544 190 L584 104 L622 190'
                  }
                />
                <rect x={24 + i * 218} y="252" width="176" height="30" rx="6" fill="var(--sw-paper)" stroke="var(--sw-grid)" />
                <text x={112 + i * 218} y="272" textAnchor="middle" fontSize="11" fontWeight="700" className="sw-mono">
                  {['HL → HH → HL → HH', 'LH → LL → LH → LL', 'EQH / EQL'][i]}
                </text>
              </g>
            ))}
          </>,
        )
      ) : kind === 'fractal' ? (
        svg(
          <>
            <text x="20" y="24" fontSize="12.5" fontWeight="700">{t('Same candles, different lookbacks')}</text>
            {[0, 1].map((panel) => (
              <g key={panel}>
                <rect x={12 + panel * 332} y="38" width="314" height="262" rx="10" fill="var(--sw-panel)" stroke="var(--sw-grid)" />
                <text x={169 + panel * 332} y="64" textAnchor="middle" fontSize="12" fontWeight="700">
                  {t(panel === 0 ? 'One bar on each side' : 'Two bars on each side')}
                </text>
                {[110, 114, 120, 115, 124].map((h, i) =>
                  candle(52 + panel * 332 + i * 56, h - 7, h, h - 11, h - 4, (n) => 235 - (n - 100) * 6, 20, i),
                )}
                <circle cx={164 + panel * 332} cy="115" r="15" className={panel === 0 ? 'sw-ring' : 'sw-ring-fail'} />
                <text
                  x={169 + panel * 332}
                  y="282"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  className={panel === 0 ? 'sw-up-txt' : 'sw-down-txt'}
                >
                  {t(panel === 0 ? 'C3 close confirms the local peak' : 'The second right bar exceeds it')}
                </text>
              </g>
            ))}
          </>,
        )
      ) : (
        svg(
          <>
            <rect x="8" y="8" width="644" height="332" rx="10" fill="var(--sw-panel)" stroke="var(--sw-grid)" />
            <text x="26" y="34" fontSize="11.5" fontWeight="700" className="sw-muted-txt">
              America/New_York · {t('schematic, not market data')}
            </text>
            <rect x="220" y="66" width="285" height="190" rx="6" className="sw-window" />
            <text x="362" y="56" textAnchor="middle" fontSize="11.5" fontWeight="700" className="sw-gold-txt">
              {t('US cash-equity study window')}
            </text>
            <path
              className="sw-path"
              d="M28 180 L72 120 L112 205 L156 155 L210 190 L256 84 L302 140 L346 102 L400 190 L446 145 L505 170 L545 125 L595 210 L632 185"
            />
            {[
              [30, 'Overnight'],
              [220, '09:30'],
              [505, '16:00'],
              [552, '17:00'],
            ].map(([x, l]) => (
              <text key={x} x={Number(x)} y="284" fontSize="11" fontWeight="600" className="sw-mono">
                {t(String(l))}
              </text>
            ))}
            <text x="330" y="324" textAnchor="middle" fontSize="11.5" className="sw-muted-txt">
              {t('Check the contract schedule, holidays and chart template.')}
            </text>
          </>,
          350,
        )
      )}

      <figcaption>
        <strong>{t(names[kind])}.</strong> {t(descriptions[kind])}
        <small>
          {t(
            kind === 'validator'
              ? 'NQ · 15 minutes · America/New_York · illustrative, invented prices; no historical trading date.'
              : kind === 'protected'
                ? 'ES · 5 minutes · America/New_York · illustrative, invented prices; no historical trading date.'
                : 'Illustrative diagram, not historical market data.',
          )}
        </small>
      </figcaption>
    </figure>
  );
}
