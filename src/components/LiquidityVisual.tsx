import { useEffect, useId, useState, type ReactNode } from 'react';
import { useTranslation } from '../i18n/TranslationProvider';
import { liquidityDocument } from '../data/chapters/liquidityDocument';
import { liquidityBooks, walkLiquidityBook, liquiditySpreadCost, type BookLevel, type BookSide } from '../utils/liquidityMath';

export type LiquidityVisualKind =
  | 'water'
  | 'meanings'
  | 'book'
  | 'dimensions'
  | 'resiliency'
  | 'walk'
  | 'walker'
  | 'volume'
  | 'clock'
  | 'stop'
  | 'spiral'
  | 'sweep'
  | 'tools'
  | 'cost'
  | 'checklist'
  | 'sort';

const titles: Record<LiquidityVisualKind, string> = {
  water: 'Same order, different market',
  meanings: 'Two meanings, two different questions',
  book: 'Inside the displayed book',
  dimensions: 'Five dimensions, not one score',
  resiliency: 'Watch the depth refill',
  walk: 'Follow the same 250-unit order',
  walker: 'Order book walker',
  volume: 'Same volume, different available size',
  clock: 'Liquidity changes with time',
  stop: 'The trigger is not the fill',
  spiral: 'The liquidity spiral',
  sweep: 'Observed price, inferred orders',
  tools: 'Which question needs which tool?',
  cost: 'Spread and cost in R',
  checklist: 'A pre-trade liquidity checklist',
  sort: 'Which meaning of liquidity?',
};

const descriptions: Record<LiquidityVisualKind, string> = {
  water: 'The same stone creates a large splash in a shallow puddle and a small ripple in a deep lake.',
  meanings: 'An order-book ladder measures executable liquidity; a chart marks reference highs where stops are inferred.',
  book: 'Four ask levels and two bid levels from the invented deep book, with the best-quote spread marked.',
  dimensions: 'Tightness, immediacy, depth, breadth and resiliency describe different aspects of liquidity.',
  resiliency: 'Displayed ask quantities are consumed and then replenished. This is a schematic sequence, not measured recovery time.',
  walk: 'A 250-unit buy fills across three ask levels in the deep book and four in the thin book.',
  walker: 'Change the side, size and displayed levels to calculate a weighted average fill and any unfilled quantity.',
  volume: 'Identical past-volume bars sit above different displayed order books. Past activity is not available size now.',
  clock: 'A schematic 24-hour ring contrasts busier and quieter periods. Actual patterns depend on instrument, venue and time zone.',
  stop: 'A sell stop-market order triggers, consumes resting bids and can fill below the stop level in a thin book.',
  spiral: 'Tighter funding can force selling into thin markets; falling prices can tighten funding further.',
  sweep: 'A trade-through and return is observable. Resting stops and the motives of participants are not visible in the candles.',
  tools: 'Quote, DOM, depth chart, heatmap, tape and profile answer different questions.',
  cost: 'Calculate quoted spread and explicit fees relative to a chosen stop distance.',
  checklist: 'Six questions organise a pre-trade check. Completing them does not establish an entry signal.',
  sort: 'Classify ten statements by their context: executable, chart, accounting, funding or pool liquidity.',
};

const fmt = (n: number, d = 3) => Number(n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export function LiquidityVisual({ kind, staticOnly = false }: { kind: LiquidityVisualKind; staticOnly?: boolean }) {
  const { t } = useTranslation();
  const id = useId().replace(/:/g, '');
  const [stage, setStage] = useState(4);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [size, setSize] = useState(250);
  const [side, setSide] = useState<BookSide>('buy');
  const [preset, setPreset] = useState<'deep' | 'thin'>('deep');
  const [levels, setLevels] = useState<BookLevel[]>(liquidityBooks.deep.asks.map((l) => ({ ...l })));
  const [bid, setBid] = useState(49.95);
  const [ask, setAsk] = useState(50);
  const [stop, setStop] = useState(1);
  const [fee, setFee] = useState(0);
  const [checks, setChecks] = useState<boolean[]>(Array(6).fill(false));
  const [answers, setAnswers] = useState<Record<number, string>>({});

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReduced(media.matches);
      if (media.matches) {
        setPlaying(false);
        setStage(4);
      }
    };
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!playing || reduced) return;
    const timer = setInterval(() => setStage((s) => (s + 1) % 5), 1200);
    return () => clearInterval(timer);
  }, [playing, reduced]);

  const animated = ['resiliency', 'walk', 'sweep'].includes(kind);
  const hatch = `lq-hatch-${id}`;
  const gridId = `lq-grid-${id}`;

  const chart = (children: ReactNode, h = 330) => (
    <svg width="640" height={h} viewBox={`0 0 640 ${h}`} role="img" aria-labelledby={`lq-title-${id}`} className="lq-svg">
      <title id={`lq-title-${id}`}>{t(descriptions[kind])}</title>
      <defs>
        <pattern id={hatch} width="7" height="7" patternUnits="userSpaceOnUse">
          <path d="M-2 2L2 -2M0 7L7 0M5 9L9 5" className="lq-hatch" />
        </pattern>
        <pattern id={gridId} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="var(--lq-grid)" strokeWidth="0.45" opacity="0.45" />
        </pattern>
      </defs>
      <rect x="2" y="2" width="636" height={h - 4} rx="8" fill="var(--lq-surface)" stroke="var(--lq-grid)" strokeWidth="0.9" />
      <rect x="8" y="8" width="624" height={h - 16} rx="6" fill={`url(#${gridId})`} />
      {children}
    </svg>
  );

  const bar = (x: number, y: number, w: number, h: number, askSide = false, key: string | number = x) => (
    <g key={key}>
      <rect x={x} y={y} width={Math.max(0, w)} height={h} rx="3" className={askSide ? 'lq-ask' : 'lq-bid'} />
      {askSide && <rect x={x} y={y} width={Math.max(0, w)} height={h} rx="3" fill={`url(#${hatch})`} />}
    </g>
  );

  const book = (name: 'deep' | 'thin', x: number, y: number, w = 235, progress = 4, consumed = false) => {
    const data = liquidityBooks[name];
    const res = walkLiquidityBook('buy', 250, data.asks)!;
    return (
      <g>
        <text x={x} y={y - 14} fontSize="12" fontWeight="700" className="lq-svg-label">
          {t(name === 'deep' ? 'Deep book' : 'Thin book')}
        </text>
        {data.asks
          .slice()
          .reverse()
          .map((l, i) => {
            const originalIndex = data.asks.length - 1 - i;
            const fill = consumed && originalIndex < progress ? res.fills[originalIndex].filled : 0;
            return (
              <g key={l.price}>
                {bar(x + 76, y + i * 34, ((l.quantity - fill) / 200) * (w - 110), 18, true)}
                <text x={x} y={y + i * 34 + 14} fontSize="11.5" className="lq-mono">
                  {l.price.toFixed(2)}
                </text>
                <text x={x + w - 6} y={y + i * 34 + 14} textAnchor="end" fontSize="11.5" className="lq-mono">
                  {fmt(l.quantity - fill, 0)}
                </text>
              </g>
            );
          })}
        <line x1={x} x2={x + w} y1={y + 140} y2={y + 140} className="lq-level" />
        {data.bids.map((l, i) => (
          <g key={l.price}>
            {bar(x + 76, y + 154 + i * 34, (l.quantity / 200) * (w - 110), 18)}
            <text x={x} y={y + 168 + i * 34} fontSize="11.5" className="lq-mono">
              {l.price.toFixed(2)}
            </text>
            <text x={x + w - 6} y={y + 168 + i * 34} textAnchor="end" fontSize="11.5" className="lq-mono">
              {l.quantity}
            </text>
          </g>
        ))}
      </g>
    );
  };

  const presetChange = (name: 'deep' | 'thin', direction: BookSide) => {
    setPreset(name);
    setSide(direction);
    setLevels(liquidityBooks[name][direction === 'buy' ? 'asks' : 'bids'].map((l) => ({ ...l })));
  };

  const result = walkLiquidityBook(side, size, levels);
  const cost = liquiditySpreadCost(bid, ask, stop, fee);
  const inputValue = (n: number) => (Number.isFinite(n) ? n : '');
  const numField = (label: string, value: number, set: (n: number) => void, min?: number) => (
    <label>
      {t(label)}
      <input
        type="number"
        inputMode="decimal"
        step="any"
        min={min}
        value={inputValue(value)}
        disabled={staticOnly}
        onChange={(e) => set(e.target.value === '' ? NaN : Number(e.target.value))}
      />
    </label>
  );

  const sorting = [
    ['Can I trade this size now, cheaply?', 'Executable liquidity', 'Spread, depth and order size describe execution.'],
    ['Where are orders believed to be resting that price might run into?', 'Chart liquidity', 'Believed resting orders at chart references are inferred.'],
    ["A company's ability to meet short-term obligations", 'Accounting liquidity', 'A balance sheet and short-term obligations are the cues.'],
    ['Ease of raising cash against assets', 'Funding liquidity', 'Raising cash or borrowing is a funding question.'],
    ['Tokens locked in a contract that traders swap against', 'Pool liquidity', 'Tokens, contracts and swaps describe a DeFi pool.'],
    ['Quantity waiting near the best prices', 'Executable liquidity', 'Displayed size near quotes is depth.'],
    ['Buy stops above highs / sell stops below lows', 'Chart liquidity', 'Highs, lows and inferred stops identify the chart convention.'],
    ['Current ratio, quick ratio, cash ratio', 'Accounting liquidity', 'These are company balance-sheet ratios.'],
    ['Margin, repo, borrowing costs', 'Funding liquidity', 'Margin and repo concern financing positions.'],
    ['Pool size and price impact per swap', 'Pool liquidity', 'This measures swaps against a token pool.'],
  ];

  return (
    <figure className={`lq-figure lq-visual--${kind}`} data-liquidity-figure={kind}>
      <div className="lq-figure-head">
        <strong>{t(titles[kind])}</strong>
        <span aria-hidden="true" translate="no">
          04 / {kind.toUpperCase()}
        </span>
      </div>

      {kind === 'water' ? (
        chart(
          <>
            {/* Thin market container */}
            <rect x="24" y="24" width="284" height="282" rx="8" fill="var(--lq-paper)" stroke="var(--lq-grid)" />
            <text x="166" y="48" textAnchor="middle" fontSize="13" fontWeight="700">
              {t('Thin market')}
            </text>
            <path d="M48 214 Q166 242 284 214 L284 264 H48 Z" className="lq-water" />
            <circle cx="166" cy="184" r="14" fill="var(--lq-ask)" />
            <path d="M76 204 L108 134 L132 194 L166 168 L198 194 L224 138 L256 206" fill="none" stroke="var(--lq-ask)" strokeWidth="2.8" strokeLinejoin="round" />
            <text x="166" y="290" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--lq-ask)">
              {t('Larger price impact')}
            </text>

            {/* Deep market container */}
            <rect x="332" y="24" width="284" height="282" rx="8" fill="var(--lq-paper)" stroke="var(--lq-grid)" />
            <text x="474" y="48" textAnchor="middle" fontSize="13" fontWeight="700">
              {t('Deep market')}
            </text>
            <rect x="356" y="142" width="236" height="122" rx="4" className="lq-water" />
            <circle cx="474" cy="134" r="14" fill="var(--lq-bid)" />
            <path d="M412 152 Q474 138 536 152 M428 166 Q474 158 520 166" fill="none" stroke="var(--lq-bid)" strokeWidth="2.4" />
            <text x="474" y="290" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--lq-bid)">
              {t('Smaller price impact')}
            </text>
          </>,
        )
      ) : kind === 'meanings' ? (
        chart(
          <>
            {/* Left: Executable book */}
            <rect x="20" y="20" width="288" height="290" rx="8" fill="var(--lq-paper)" stroke="var(--lq-grid)" />
            <text x="36" y="44" fontSize="12.5" fontWeight="700" fill="var(--lq-bid)">
              {t('Executable liquidity')}
            </text>
            {[0, 1, 2].map((i) => bar(60, 68 + i * 36, 130 - i * 24, 20, true, i))}
            <rect x="44" y="176" width="236" height="16" rx="3" className="lq-zone" />
            {[0, 1, 2].map((i) => bar(60, 202 + i * 32, 82 + i * 24, 18, false, i))}

            {/* Right: Chart liquidity with 2D candles */}
            <rect x="328" y="20" width="292" height="290" rx="8" fill="var(--lq-paper)" stroke="var(--lq-grid)" />
            <text x="344" y="44" fontSize="12.5" fontWeight="700" fill="var(--lq-amber)">
              {t('Chart liquidity')}
            </text>
            <rect x="346" y="64" width="254" height="36" rx="4" className="lq-zone lq-inferred" />
            <line x1="346" x2="600" y1="106" y2="106" className="lq-level" />
            {[
              { x: 374, o: 214, c: 158, h: 108, l: 224, bull: true },
              { x: 422, o: 158, c: 186, h: 148, l: 194, bull: false },
              { x: 470, o: 186, c: 132, h: 108, l: 192, bull: true },
              { x: 518, o: 132, c: 170, h: 74, l: 178, bull: false },
              { x: 566, o: 170, c: 218, h: 162, l: 228, bull: false },
            ].map((cd) => {
              const top = Math.min(cd.o, cd.c);
              const h = Math.max(5, Math.abs(cd.c - cd.o));
              const col = cd.bull ? 'var(--lq-bid)' : 'var(--lq-ask)';
              return (
                <g key={cd.x}>
                  <line x1={cd.x} y1={cd.h} x2={cd.x} y2={cd.l} stroke={col} strokeWidth="2" />
                  <rect x={cd.x - 8} y={top} width="16" height={h} rx="2" fill={col} />
                </g>
              );
            })}
            <text x="344" y="290" fontSize="11.5" fill="var(--lq-muted)">
              {t('Observed price; inferred stops')}
            </text>
          </>,
        )
      ) : kind === 'book' ? (
        chart(
          <>
            <rect x="28" y="20" width="584" height="290" rx="8" fill="var(--lq-paper)" stroke="var(--lq-grid)" />
            {book('deep', 65, 56, 510)}
            <rect x="55" y="187" width="530" height="18" rx="3" className="lq-zone" />
            <text x="65" y="295" fontSize="12.5" fontWeight="700" className="lq-mono">
              {t('Spread')} = 50.00 − 49.95 = 0.05
            </text>
          </>,
        )
      ) : kind === 'dimensions' ? (
        <ul className="lq-dimensions">
          {['Tightness', 'Immediacy', 'Depth', 'Breadth', 'Resiliency'].map((label, i) => (
            <li key={label}>
              <svg viewBox="0 0 72 72" width="72" height="72" aria-hidden="true">
                {i === 0 ? (
                  <>
                    <rect x="12" y="18" width="18" height="36" rx="2" />
                    <rect x="42" y="18" width="18" height="36" rx="2" />
                    <path d="M30 36H42" strokeWidth="2.5" />
                  </>
                ) : i === 1 ? (
                  <>
                    <circle cx="36" cy="39" r="22" />
                    <path d="M36 39V23M30 8H42M36 8V16" />
                  </>
                ) : i === 2 ? (
                  [0, 1, 2, 3].map((n) => <rect key={n} x="12" y={12 + n * 13} width={26 + n * 8} height="8" rx="2" />)
                ) : i === 3 ? (
                  <>
                    <path d="M8 58H64" />
                    {[0, 1, 2, 3, 4].map((n) => (
                      <rect key={n} x={11 + n * 11} y={28 - Math.abs(n - 2) * 5} width="7" height={30 + Math.abs(n - 2) * 5} rx="2" />
                    ))}
                  </>
                ) : (
                  <path d="M12 24 L26 52 L42 36 L58 22" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                )}
              </svg>
              <strong>{t(label)}</strong>
            </li>
          ))}
        </ul>
      ) : kind === 'resiliency' ? (
        chart(
          <>
            <rect x="24" y="20" width="592" height="290" rx="8" fill="var(--lq-paper)" stroke="var(--lq-grid)" />
            <text x="44" y="46" fontSize="13" fontWeight="700">
              {t('Displayed asks')}
            </text>
            {[0, 1, 2, 3].map((i) => {
              const fullW = 220 + (i > 1 ? i * 24 : 0);
              const width = i > 1 ? fullW : stage === 1 ? 0 : stage === 2 && i === 0 ? 110 : stage === 2 ? 0 : stage === 3 ? 160 : 220;
              return (
                <g key={i}>
                  <rect x="80" y={68 + i * 48} width={fullW} height="24" rx="3" fill="none" stroke="var(--lq-grid)" strokeDasharray="3 3" />
                  {bar(80, 68 + i * 48, width, 24, true)}
                  <text x="424" y={85 + i * 48} fontSize="12" fontWeight="600">
                    {t(i < 2 ? (stage === 1 ? 'Consumed' : stage < 4 ? 'Refilling' : 'Available') : 'Available')}
                  </text>
                </g>
              );
            })}
            <text x="44" y="294" fontSize="12" fill="var(--lq-muted)">
              {t('Recovery speed is a separate question.')}
            </text>
          </>,
        )
      ) : kind === 'walk' ? (
        <>
          {chart(
            <>
              <rect x="18" y="20" width="290" height="290" rx="8" fill="var(--lq-paper)" stroke="var(--lq-grid)" />
              <rect x="332" y="20" width="290" height="290" rx="8" fill="var(--lq-paper)" stroke="var(--lq-grid)" />
              {book('deep', 34, 64, 256, stage, true)}
              {book('thin', 348, 64, 256, stage, true)}
              <text x="34" y="296" fontSize="12" fontWeight="700" className="lq-mono">
                {t('Average price')}: 50.04
              </text>
              <text x="348" y="296" fontSize="12" fontWeight="700" className="lq-mono">
                {t('Average price')}: 50.896
              </text>
            </>,
          )}
          <div className="lq-readouts">
            <span>{t('Deep book')}: 100 + 100 + 50 = 250</span>
            <span>{t('Thin book')}: 30 + 30 + 100 + 90 = 250</span>
          </div>
        </>
      ) : kind === 'walker' ? (
        <>
          <div className="lq-options" role="group" aria-label={t('Book preset')}>
            {(['deep', 'thin'] as const).map((k) => (
              <button key={k} aria-pressed={preset === k} disabled={staticOnly} onClick={() => presetChange(k, side)}>
                {t(k === 'deep' ? 'Deep book' : 'Thin book')}
              </button>
            ))}
          </div>
          <div className="lq-fields">
            {numField('Order size', size, setSize, 0)}
            <label>
              {t('Side')}
              <select value={side} disabled={staticOnly} onChange={(e) => presetChange(preset, e.target.value as BookSide)}>
                <option value="buy">{t('Buy: consume asks')}</option>
                <option value="sell">{t('Sell: consume bids')}</option>
              </select>
            </label>
          </div>
          <div className="lq-edit-book fvg-table-scroll">
            <table>
              <caption>{t('Editable displayed levels')}</caption>
              <thead>
                <tr>
                  <th scope="col">{t('Price')}</th>
                  <th scope="col">{t('Quantity')}</th>
                  <th scope="col">{t('Filled')}</th>
                  <th scope="col">{t('Remaining')}</th>
                </tr>
              </thead>
              <tbody>
                {levels.map((l, i) => (
                  <tr key={i}>
                    <td>
                      <input
                        aria-label={t('Price level') + ' ' + (i + 1)}
                        type="number"
                        inputMode="decimal"
                        step="any"
                        value={inputValue(l.price)}
                        disabled={staticOnly}
                        onChange={(e) =>
                          setLevels((v) =>
                            v.map((x, j) => (j === i ? { ...x, price: e.target.value === '' ? NaN : Number(e.target.value) } : x)),
                          )
                        }
                      />
                    </td>
                    <td>
                      <input
                        aria-label={t('Quantity level') + ' ' + (i + 1)}
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="any"
                        value={inputValue(l.quantity)}
                        disabled={staticOnly}
                        onChange={(e) =>
                          setLevels((v) =>
                            v.map((x, j) => (j === i ? { ...x, quantity: e.target.value === '' ? NaN : Number(e.target.value) } : x)),
                          )
                        }
                      />
                    </td>
                    <td>{result ? fmt(result.fills.find((x) => x.sourceIndex === i)?.filled || 0) : '—'}</td>
                    <td>{result ? fmt(result.fills.find((x) => x.sourceIndex === i)?.remaining || 0) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div role="status" className="lq-result" aria-live="polite">
            {result ? (
              <dl>
                {[
                  [t('Filled'), fmt(result.filled)],
                  [t('Unfilled'), fmt(result.unfilled)],
                  [t('Average price'), result.average === null ? '—' : fmt(result.average)],
                  [t('Last fill price'), result.last === null ? '—' : fmt(result.last)],
                  [t('Slippage versus best price'), result.slippage === null ? '—' : fmt(result.slippage)],
                  [t('Impact'), result.impactPercent === null ? '—' : fmt(result.impactPercent) + '%'],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>
                      <bdi>{v}</bdi>
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              t('Use a positive order size and positive prices; quantities must be zero or greater.')
            )}
          </div>
          <p>{t('Stationary displayed book only: no queue, new orders, cancellations, hidden liquidity or fees are modelled. Zero quantity removes a level. Excess size stays unfilled.')}</p>
        </>
      ) : kind === 'volume' ? (
        chart(
          <>
            {[0, 1].map((p) => (
              <g key={p}>
                <rect x={22 + p * 310} y="20" width="286" height="290" rx="8" fill="var(--lq-paper)" stroke="var(--lq-grid)" />
                {[25, 46, 36, 55, 68, 42, 31].map((h, i) => bar(42 + p * 310 + i * 34, 100 - h, 18, h, false, i))}
                <text x={42 + p * 310} y="128" fontSize="12" fontWeight="600">
                  {t('Same volume')}
                </text>
                <line x1={42 + p * 310} x2={288 + p * 310} y1="142" y2="142" className="lq-level" />
                {[0, 1, 2, 3].map((i) => bar(42 + p * 310, 160 + i * 30, p === 0 ? 190 - i * 16 : 38 + i * 6, 17, i < 2, i))}
                <text x={42 + p * 310} y="294" fontSize="12.5" fontWeight="700" fill={p === 0 ? 'var(--lq-bid)' : 'var(--lq-ask)'}>
                  {t(p === 0 ? 'Deep book' : 'Thin book')}
                </text>
              </g>
            ))}
          </>,
        )
      ) : kind === 'clock' ? (
        chart(
          <>
            <rect x="24" y="20" width="592" height="290" rx="8" fill="var(--lq-paper)" stroke="var(--lq-grid)" />
            <circle cx="320" cy="158" r="104" className="lq-clock" />
            <path d="M320 54 A104 104 0 0 1 414 202 M285 256 A104 104 0 0 1 220 132" className="lq-busy" />
            {[0, 90, 180, 270].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <line
                  key={deg}
                  x1={320 + Math.cos(rad) * 90}
                  y1={158 + Math.sin(rad) * 90}
                  x2={320 + Math.cos(rad) * 116}
                  y2={158 + Math.sin(rad) * 116}
                  stroke="var(--lq-muted)"
                  strokeWidth="2"
                />
              );
            })}
            <circle cx="320" cy="54" r="5" className="lq-stone" />
            <text x="320" y="152" textAnchor="middle" fontSize="20" fontWeight="800" className="lq-mono">
              24h
            </text>
            <text x="320" y="176" textAnchor="middle" fontSize="12" fill="var(--lq-muted)">
              {t('Schematic')}
            </text>
            <text x="320" y="294" textAnchor="middle" fontSize="12" fill="var(--lq-muted)">
              {t('Busier and quieter periods vary by market.')}
            </text>
          </>,
        )
      ) : kind === 'stop' ? (
        chart(
          <>
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <rect x={22 + i * 204} y="20" width="188" height="290" rx="8" fill="var(--lq-paper)" stroke="var(--lq-grid)" />
                <text x={38 + i * 204} y="46" fontSize="13" fontWeight="800" fill="var(--lq-amber)" className="lq-mono">
                  {i + 1}
                </text>
                <line x1={34 + i * 204} x2={198 + i * 204} y1="145" y2="145" className="lq-level" />
              </g>
            ))}
            <path d="M44 68 L92 104 L144 145" className="lq-price-path" />
            <circle cx="144" cy="145" r="6" fill="var(--lq-ask)" />
            <rect x="260" y="152" width="20" height="20" rx="3" className="lq-zone" />
            {[0, 1, 2].map((i) => bar(300, 180 + i * 32, 68 - i * 14, 15, false, i))}
            <path d="M454 152 L498 186 L534 240" className="lq-price-path" />
            <circle cx="534" cy="240" r="6" fill="var(--lq-ask)" />
            <text x="116" y="286" textAnchor="middle" fontSize="12" fontWeight="600">
              {t('Stop level')}
            </text>
            <text x="320" y="286" textAnchor="middle" fontSize="12" fontWeight="600">
              {t('Consumes bids')}
            </text>
            <text x="524" y="286" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--lq-ask)">
              {t('Fill beyond the stop')}
            </text>
          </>,
        )
      ) : kind === 'spiral' ? (
        <ol className="lq-spiral">
          {['Funding tightens', 'Forced selling', 'Fewer buyers', 'Prices fall'].map((s, i) => (
            <li key={s}>
              <span aria-hidden="true">{i + 1}</span>
              <strong>{t(s)}</strong>
              <span className="lq-flow-arrow" aria-hidden="true">
                →
              </span>
            </li>
          ))}
        </ol>
      ) : kind === 'sweep' ? (
        chart(
          <>
            <rect x="24" y="20" width="592" height="290" rx="8" fill="var(--lq-paper)" stroke="var(--lq-grid)" />
            <text x="44" y="44" fontSize="12" fontWeight="700" fill="var(--lq-amber)">
              {t('Inferred: resting stops')}
            </text>
            <rect x="52" y="60" width="536" height="44" rx="4" className="lq-zone lq-inferred" />
            <line x1="44" x2="596" y1="112" y2="112" className="lq-level" />

            {/* 2D OHLC Candles */}
            {[
              { x: 96, o: 230, c: 170, h: 160, l: 242, bull: true, minStage: 0 },
              { x: 164, o: 170, c: 122, h: 112, l: 178, bull: true, minStage: 0 },
              { x: 232, o: 122, c: 186, h: 116, l: 196, bull: false, minStage: 1 },
              { x: 300, o: 186, c: 126, h: 112, l: 194, bull: true, minStage: 1 },
              { x: 368, o: 126, c: 156, h: 70, l: 166, bull: false, minStage: 2 },
              { x: 444, o: 156, c: 204, h: 148, l: 214, bull: false, minStage: 3 },
              { x: 520, o: 204, c: 246, h: 196, l: 256, bull: false, minStage: 4 },
            ]
              .filter((c) => stage >= c.minStage)
              .map((cd) => {
                const top = Math.min(cd.o, cd.c);
                const h = Math.max(5, Math.abs(cd.c - cd.o));
                const col = cd.bull ? 'var(--lq-bid)' : 'var(--lq-ask)';
                return (
                  <g key={cd.x}>
                    <line x1={cd.x} y1={cd.h} x2={cd.x} y2={cd.l} stroke={col} strokeWidth="2.2" />
                    <rect x={cd.x - 10} y={top} width="20" height={h} rx="2" fill={col} />
                  </g>
                );
              })}

            <text x="44" y="294" fontSize="12" fontWeight="600" fill="var(--lq-muted)">
              {t('Observed: trade-through and return')}
            </text>
          </>,
        )
      ) : kind === 'tools' ? (
        <ul className="lq-tools-map">
          {[
            ['Quote', 'Best price each side and the spread'],
            ['DOM', 'Displayed resting orders at each price level'],
            ['Depth chart', 'Cumulative displayed quantity on each side'],
            ['Heatmap', 'A history of displayed resting orders over time'],
            ['Tape', 'Trades as they happen, with size'],
            ['Profile', 'Where and when trading occurred'],
          ].map(([tool, why], i) => (
            <li key={tool}>
              <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <strong>{t(tool)}</strong>
              <p>{t(why)}</p>
            </li>
          ))}
        </ul>
      ) : kind === 'cost' ? (
        <>
          <div className="lq-fields">
            {numField('Bid', bid, setBid, 0)}
            {numField('Ask', ask, setAsk, 0)}
            {numField('Stop distance', stop, setStop, 0)}
            {numField('Fee per unit, per side', fee, setFee, 0)}
          </div>
          <div role="status" className="lq-result" aria-live="polite">
            {cost ? (
              <dl>
                {[
                  [t('Spread'), fmt(cost.spread)],
                  [t('Relative spread'), fmt(cost.relativePercent) + '%'],
                  [t('Spread in R'), fmt(cost.spreadR) + 'R'],
                  [t('Round-trip cost per unit'), fmt(cost.roundTrip)],
                  [t('Round-trip cost in R'), fmt(cost.roundTripR) + 'R'],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>
                      <bdi>{v}</bdi>
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              t('Use positive bid and stop distance, ask at least equal to bid, and non-negative fees.')
            )}
          </div>
          <p>{t('Spread = ask − bid; relative spread = spread ÷ mid; spread in R = spread ÷ stop distance.')}</p>
          <p>{t('Assumption: unchanged quotes at entry and exit; one spread plus two per-side fees. Slippage is excluded.')}</p>
        </>
      ) : kind === 'checklist' ? (
        <>
          <ul className="lq-checklist">
            {liquidityDocument.sections[14].blocks
              .find((b) => b.type === 'list' && b.items?.length === 6)!
              .items!.map((s, i) => (
                <li key={s}>
                  <label>
                    <input
                      type="checkbox"
                      disabled={staticOnly}
                      checked={checks[i]}
                      onChange={(e) => setChecks((v) => v.map((x, j) => (j === i ? e.target.checked : x)))}
                    />
                    <span>{t(s)}</span>
                  </label>
                </li>
              ))}
          </ul>
          <div role="status" aria-live="polite">
            {checks.filter(Boolean).length} / 6 · {t('This is a checklist, not a signal.')}
          </div>
        </>
      ) : (
        <ol className="lq-sort-list">
          {sorting.map(([sentence, correct, why], i) => (
            <li key={sentence}>
              <p>{t(sentence)}</p>
              <div className="lq-options" role="group" aria-label={t('Choose the meaning') + ' ' + (i + 1)}>
                {['Executable liquidity', 'Chart liquidity', 'Accounting liquidity', 'Funding liquidity', 'Pool liquidity'].map((label) => (
                  <button key={label} disabled={staticOnly} aria-pressed={answers[i] === label} onClick={() => setAnswers((a) => ({ ...a, [i]: label }))}>
                    {t(label)}
                  </button>
                ))}
              </div>
              <details open={!!answers[i]}>
                <summary>{t('Explanation')}</summary>
                {answers[i] && <p role="status">{t(answers[i] === correct ? 'Correct.' : 'Reconsider the context.')}</p>}
                <p>
                  <strong>{t(correct)}.</strong> {t(why)}
                </p>
              </details>
            </li>
          ))}
        </ol>
      )}

      {animated && !staticOnly && (
        <div className="lq-options">
          <button
            disabled={reduced}
            aria-pressed={playing}
            onClick={() => {
              setStage(0);
              setPlaying((p) => !p);
            }}
          >
            {t(playing ? 'Pause' : 'Play')}
          </button>
          <button
            onClick={() => {
              setPlaying(false);
              setStage((s) => (s + 1) % 5);
            }}
          >
            {t('Step')} <bdi>{stage + 1}/5</bdi>
          </button>
          <button
            onClick={() => {
              setPlaying(false);
              setStage(0);
            }}
          >
            {t('Reset')}
          </button>
        </div>
      )}

      <figcaption>
        <strong>{t(titles[kind])}.</strong> {t(descriptions[kind])}
        <small>{t('Schematic, not market data')}</small>
      </figcaption>
    </figure>
  );
}
