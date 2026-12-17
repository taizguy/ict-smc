import { useEffect, useId, useState } from 'react';
import { priceMovementLesson as lesson } from '../data/chapters/priceMovementLesson';
import { useTranslation } from '../i18n/TranslationProvider';

export function fictionalBookFill(amount: number, limited = false) {
  let remaining = amount;
  let cost = 0;
  let last = 0;
  const fills = [50, 50.05, 50.10].map((price) => {
    const qty = limited && price > 50.05 ? 0 : Math.min(100, remaining);
    remaining -= qty;
    cost += price * qty;
    if (qty) last = price;
    return { price, qty };
  });
  return {
    fills,
    filled: amount - remaining,
    unfilled: remaining,
    average: amount === remaining ? 0 : cost / (amount - remaining),
    last,
  };
}

export function PriceMovementVisual({ kind, staticOnly = false }: { kind: string; staticOnly?: boolean }) {
  const { t } = useTranslation();
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const spec = lesson.figures[kind as keyof typeof lesson.figures];

  const [phase, setPhase] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [amount, setAmount] = useState(250);
  const [limited, setLimited] = useState(false);
  const [outlook, setOutlook] = useState(false);

  const frames = kind === 'flow' ? 5 : 4;

  useEffect(() => {
    if (staticOnly) return;
    const q = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReduced(q.matches);
      if (q.matches) setPlaying(false);
    };
    update();
    q.addEventListener('change', update);
    return () => q.removeEventListener('change', update);
  }, [staticOnly]);

  useEffect(() => {
    if (!playing || staticOnly || reduced) return;
    const timer = setInterval(() => {
      setPhase((p) => {
        if (p >= frames - 1) {
          setPlaying(false);
          return p;
        }
        return p + 1;
      });
    }, 1100);
    return () => clearInterval(timer);
  }, [playing, reduced, staticOnly, frames]);

  if (!spec) return null;
  const book = fictionalBookFill(amount, limited);

  const lbl = (
    x: number,
    y: number,
    text: string,
    opts?: {
      anchor?: 'start' | 'middle' | 'end';
      fill?: string;
      size?: number;
      weight?: number;
      mono?: boolean;
    },
  ) => (
    <text
      x={x}
      y={y}
      textAnchor={opts?.anchor ?? 'start'}
      fill={opts?.fill ?? 'var(--pm-ink)'}
      fontSize={opts?.size ?? 12}
      fontWeight={opts?.weight ?? 500}
      className={opts?.mono ? 'pm-mono' : undefined}
    >
      {t(text)}
    </text>
  );

  return (
    <figure className={`pm-figure pm-${kind}${playing ? ' pm-playing' : ''}`} data-price-figure={kind}>
      {kind === 'myths' ? (
        <div className="pm-myths">
          {lesson.myths.map((m, i) => (
            <details key={i}>
              <summary>{t(m[0][0])}</summary>
              <p>{t(m[1][0])}</p>
            </details>
          ))}
        </div>
      ) : (
        <svg className="pm-canvas" viewBox="0 0 720 290" role="img" aria-labelledby={rawId}>
          <title id={rawId}>{t(spec.alt[0])}</title>
          <defs>
            <pattern id={`pm-grid-${uid}`} width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="var(--pm-grid)" strokeWidth="0.7" />
            </pattern>
            <marker id={`pm-arr-${uid}`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="var(--pm-blue)" />
            </marker>
            <marker id={`pm-arr-ink-${uid}`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="var(--pm-ink)" />
            </marker>
          </defs>

          <rect x="4" y="4" width="712" height="282" rx="10" fill="var(--pm-surface)" stroke="var(--pm-border)" strokeWidth="1" />
          <rect x="12" y="12" width="696" height="266" rx="6" fill={`url(#pm-grid-${uid})`} opacity="0.45" />

          {kind === 'balance' && (
            <>
              {lbl(28, 34, 'MATCHED COUNTERPARTY LEDGER', { size: 10.5, weight: 700, fill: 'var(--pm-blue)', mono: true })}
              {lbl(692, 34, 'Equal traded units', { anchor: 'end', size: 11, weight: 600, fill: 'var(--pm-muted)' })}

              {/* Buyer Ledger Card */}
              <rect x="32" y="56" width="210" height="144" rx="8" fill="var(--pm-paper)" stroke={phase % 2 === 0 ? 'var(--pm-green)' : 'var(--pm-border)'} strokeWidth={phase % 2 === 0 ? 2 : 1.2} />
              <rect x="32" y="56" width="210" height="30" rx="8" fill="var(--pm-green-soft)" />
              {lbl(137, 75, 'Bought quantity', { anchor: 'middle', size: 12, weight: 700, fill: 'var(--pm-green)' })}
              {lbl(137, 128, '50', { anchor: 'middle', size: 32, weight: 800, fill: 'var(--pm-ink)', mono: true })}
              {lbl(137, 154, 'units', { anchor: 'middle', size: 11, fill: 'var(--pm-muted)' })}
              {lbl(137, 182, phase % 2 === 0 ? 'Urgent taker lifts ask' : 'Passive bid filled', { anchor: 'middle', size: 11, weight: 600, fill: phase % 2 === 0 ? 'var(--pm-green)' : 'var(--pm-muted)' })}

              {/* Center Matching Bridge */}
              <line x1="252" y1="128" x2="468" y2="128" stroke="var(--pm-border)" strokeWidth="2" strokeDasharray="4 4" />
              <rect x="288" y="96" width="144" height="64" rx="8" fill="var(--pm-paper)" stroke="var(--pm-blue)" strokeWidth="1.5" />
              {lbl(360, 122, '50 = 50', { anchor: 'middle', size: 15, weight: 800, fill: 'var(--pm-blue)', mono: true })}
              {lbl(360, 144, 'Every trade balances', { anchor: 'middle', size: 10.5, fill: 'var(--pm-muted)' })}
              <circle className="pm-focus" cx={phase % 2 === 0 ? 268 : 452} cy="128" r="6" fill="var(--pm-blue)" />

              {/* Seller Ledger Card */}
              <rect x="478" y="56" width="210" height="144" rx="8" fill="var(--pm-paper)" stroke={phase % 2 === 1 ? 'var(--pm-coral)' : 'var(--pm-border)'} strokeWidth={phase % 2 === 1 ? 2 : 1.2} />
              <rect x="478" y="56" width="210" height="30" rx="8" fill="var(--pm-coral-soft)" />
              {lbl(583, 75, 'Sold quantity', { anchor: 'middle', size: 12, weight: 700, fill: 'var(--pm-coral)' })}
              {lbl(583, 128, '50', { anchor: 'middle', size: 32, weight: 800, fill: 'var(--pm-ink)', mono: true })}
              {lbl(583, 154, 'units', { anchor: 'middle', size: 11, fill: 'var(--pm-muted)' })}
              {lbl(583, 182, phase % 2 === 1 ? 'Urgent taker hits bid' : 'Passive ask filled', { anchor: 'middle', size: 11, weight: 600, fill: phase % 2 === 1 ? 'var(--pm-coral)' : 'var(--pm-muted)' })}

              {/* Footer takeaway */}
              <rect x="32" y="218" width="656" height="44" rx="8" fill="var(--pm-blue-soft)" stroke="var(--pm-blue)" strokeOpacity="0.35" />
              {lbl(360, 244, 'Urgency moves price, not an excess of bought shares over sold shares.', { anchor: 'middle', size: 12, weight: 600, fill: 'var(--pm-ink)' })}
            </>
          )}

          {kind === 'book' && (
            <>
              {lbl(28, 28, 'L2 ASK LADDER CONSUMPTION', { size: 10.5, weight: 700, fill: 'var(--pm-blue)', mono: true })}
              {lbl(692, 28, 'Frozen illustrative book', { anchor: 'end', size: 11, fill: 'var(--pm-muted)' })}
              {lbl(83, 47, 'Ask price', { anchor: 'middle', size: 11, weight: 600, fill: 'var(--pm-muted)' })}
              {lbl(322, 47, 'Available units', { anchor: 'middle', size: 11, weight: 600, fill: 'var(--pm-muted)' })}

              {book.fills.map((f, i) => {
                const y = 58 + i * 52;
                const isBlocked = limited && f.price > 50.05;
                const isActive = phase === i && !isBlocked;
                const fillW = playing && i > phase ? 0 : Math.min(340, 3.4 * f.qty);
                return (
                  <g key={f.price} className={isActive ? 'pm-focus' : ''}>
                    <rect
                      x="28"
                      y={y}
                      width="110"
                      height="40"
                      rx="6"
                      fill="var(--pm-paper)"
                      stroke={isBlocked ? 'var(--pm-coral)' : isActive ? 'var(--pm-blue)' : 'var(--pm-border)'}
                      strokeWidth={isActive ? 1.8 : 1}
                    />
                    {lbl(83, y + 25, f.price.toFixed(2), { anchor: 'middle', size: 14, weight: 700, mono: true, fill: isBlocked ? 'var(--pm-muted)' : 'var(--pm-ink)' })}

                    <rect x="152" y={y} width="340" height="40" rx="6" fill="var(--pm-paper)" stroke="var(--pm-border)" />
                    <rect
                      x="152"
                      y={y}
                      width={fillW}
                      height="40"
                      rx="6"
                      fill={isBlocked ? 'var(--pm-coral-soft)' : 'var(--pm-blue)'}
                      opacity={isBlocked ? 0.5 : 0.72}
                    />
                    {lbl(322, y + 24, isBlocked ? 'Blocked by 50.05 limit' : '100', { anchor: 'middle', size: 11.5, weight: 600, mono: !isBlocked, fill: isBlocked ? 'var(--pm-coral)' : 'var(--pm-ink)' })}

                    <rect x="506" y={y} width="186" height="40" rx="6" fill="var(--pm-paper)" stroke="var(--pm-border)" />
                    {lbl(599, y + 24, `${f.qty} / 100`, { anchor: 'middle', size: 12.5, weight: 700, mono: true, fill: f.qty > 0 ? 'var(--pm-blue)' : 'var(--pm-muted)' })}
                  </g>
                );
              })}

              {limited && (
                <>
                  <line x1="28" y1="158" x2="692" y2="158" stroke="var(--pm-coral)" strokeWidth="1.8" strokeDasharray="6 4" />
                  <rect x="240" y="146" width="240" height="22" rx="11" fill="var(--pm-paper)" stroke="var(--pm-coral)" />
                  {lbl(360, 161, '50.05 Buy Limit Cap', { anchor: 'middle', size: 10.5, weight: 700, fill: 'var(--pm-coral)' })}
                </>
              )}

              <rect x="28" y="226" width="664" height="42" rx="8" fill="var(--pm-wash)" stroke="var(--pm-border)" />
              <text x="48" y="251" fill="var(--pm-ink)" fontSize="12" fontWeight="600">
                {t('Filled')}: <tspan className="pm-mono">{book.filled}</tspan> · {t('Unfilled')}: <tspan className="pm-mono">{book.unfilled}</tspan>
              </text>
              <text x="672" y="251" textAnchor="end" fill="var(--pm-blue)" fontSize="12" fontWeight="700">
                {t('Average')}: <tspan className="pm-mono">{book.average.toFixed(3)}</tspan> · {t('Last fill')}: <tspan className="pm-mono">{book.last.toFixed(2)}</tspan>
              </text>
            </>
          )}

          {kind === 'layers' && (
            <>
              {lbl(28, 34, 'THREE INTERACTING LAYERS', { size: 10.5, weight: 700, fill: 'var(--pm-blue)', mono: true })}
              {lbl(692, 34, 'Micro path inside macro trend', { anchor: 'end', size: 11, fill: 'var(--pm-muted)' })}

              {[
                {
                  title: 'Orders / quotes',
                  horizon: 'Seconds to hours',
                  color: 'var(--pm-blue)',
                  soft: 'var(--pm-blue-soft)',
                  path: 'M210 80l18-16 18 22 18-12 18 16 18-26 18 14 18-8 18 19 18-22 18 10 18-18 18 24 18-10 18 11 18-18 18 8 18-9 18 14 18-17 18 7',
                },
                {
                  title: 'Information',
                  horizon: 'Minutes to weeks',
                  color: 'var(--pm-violet)',
                  soft: 'var(--pm-violet-soft)',
                  path: 'M210 162H285L300 132H395L415 152H515L535 124H665',
                },
                {
                  title: 'Structural',
                  horizon: 'Months to years',
                  color: 'var(--pm-green)',
                  soft: 'var(--pm-green-soft)',
                  path: 'M210 248Q330 236 430 218T665 198',
                },
              ].map((layer, i) => {
                const y = 50 + i * 74;
                const active = phase === i;
                return (
                  <g key={layer.title} className={active ? 'pm-focus' : ''}>
                    <rect
                      x="28"
                      y={y}
                      width="664"
                      height="64"
                      rx="8"
                      fill="var(--pm-paper)"
                      stroke={active ? layer.color : 'var(--pm-border)'}
                      strokeWidth={active ? 2 : 1}
                    />
                    <rect x="28" y={y} width="164" height="64" rx="8" fill={layer.soft} />
                    {lbl(44, y + 27, layer.title, { size: 12.5, weight: 700, fill: layer.color })}
                    {lbl(44, y + 47, layer.horizon, { size: 10.5, fill: 'var(--pm-muted)' })}
                    <path d={layer.path} fill="none" stroke={layer.color} strokeWidth={active ? 3.2 : 2.5} strokeLinejoin="round" strokeLinecap="round" />
                  </g>
                );
              })}
            </>
          )}

          {kind === 'expectations' && (
            <>
              {lbl(28, 34, 'EXPECTATION VS. SURPRISE', { size: 10.5, weight: 700, fill: 'var(--pm-blue)', mono: true })}
              {lbl(692, 34, 'Price = expectation + surprise', { anchor: 'end', size: 11, fill: 'var(--pm-muted)' })}

              {/* Left Chart Panel */}
              <rect x="28" y="50" width="330" height="218" rx="8" fill="var(--pm-paper)" stroke="var(--pm-border)" />
              <line x1="64" y1="224" x2="332" y2="224" stroke="var(--pm-border)" strokeWidth="1.5" />
              <line x1="64" y1="80" x2="64" y2="224" stroke="var(--pm-border)" strokeWidth="1.5" />

              {/* Forecast 10% */}
              <rect x="102" y="124" width="68" height="100" rx="4" fill="var(--pm-blue-soft)" stroke="var(--pm-blue)" strokeWidth="1.5" />
              {lbl(136, 112, '10%', { anchor: 'middle', size: 13, weight: 700, mono: true })}
              {lbl(136, 246, 'Forecast', { anchor: 'middle', size: 11.5, weight: 600, fill: 'var(--pm-muted)' })}

              {/* Reported 12% */}
              <rect x="220" y="102" width="68" height="122" rx="4" fill="var(--pm-blue)" />
              {lbl(254, 90, '12%', { anchor: 'middle', size: 13, weight: 700, fill: 'var(--pm-blue)', mono: true })}
              {lbl(254, 246, 'Reported', { anchor: 'middle', size: 11.5, weight: 600, fill: 'var(--pm-ink)' })}

              {/* Surprise bracket */}
              <line x1="170" y1="124" x2="215" y2="124" stroke="var(--pm-green)" strokeWidth="1.5" strokeDasharray="3 3" />
              <rect x="174" y="96" width="42" height="20" rx="10" fill="var(--pm-green-soft)" stroke="var(--pm-green)" />
              {lbl(195, 110, '+2%', { anchor: 'middle', size: 10.5, weight: 700, fill: 'var(--pm-green)', mono: true })}

              {/* Arrow to reaction */}
              <line x1="368" y1="158" x2="410" y2="158" stroke="var(--pm-blue)" strokeWidth="2.5" markerEnd={`url(#pm-arr-${uid})`} />

              {/* Right Reaction Card */}
              <rect x="422" y="50" width="270" height="218" rx="8" fill="var(--pm-paper)" stroke={outlook ? 'var(--pm-coral)' : 'var(--pm-blue)'} strokeWidth="1.5" />
              <rect x="422" y="50" width="270" height="38" rx="8" fill={outlook ? 'var(--pm-coral-soft)' : 'var(--pm-blue-soft)'} />
              {lbl(557, 74, outlook ? 'Outlook reduced' : 'Outlook unchanged', { anchor: 'middle', size: 12.5, weight: 700, fill: outlook ? 'var(--pm-coral)' : 'var(--pm-blue)' })}

              {lbl(557, 134, 'Direction still uncertain', { anchor: 'middle', size: 13, weight: 600 })}
              <rect x="454" y="164" width="206" height="44" rx="6" fill="var(--pm-surface)" stroke="var(--pm-border)" />
              {lbl(557, 190, 'Compare other evidence', { anchor: 'middle', size: 12, fill: 'var(--pm-muted)' })}
              {lbl(557, 242, outlook ? 'Guidance cut can outweigh beat' : 'Positioning & valuation still matter', { anchor: 'middle', size: 10.5, fill: 'var(--pm-muted)' })}
            </>
          )}

          {kind === 'markets' && (
            <>
              {lbl(28, 34, 'ASSET-CLASS DRIVER SIGNATURES', { size: 10.5, weight: 700, fill: 'var(--pm-blue)', mono: true })}
              {lbl(692, 34, 'Same matching rules, distinct anchors', { anchor: 'end', size: 11, fill: 'var(--pm-muted)' })}

              {[
                { title: 'Stocks', sub: 'Cash flows', color: 'var(--pm-blue)', soft: 'var(--pm-blue-soft)' },
                { title: 'Forex', sub: 'Relative rates', color: 'var(--pm-violet)', soft: 'var(--pm-violet-soft)' },
                { title: 'Crypto', sub: 'Token / venue', color: 'var(--pm-amber)', soft: 'var(--pm-amber-soft)' },
                { title: 'Commodities', sub: 'Physical supply', color: 'var(--pm-green)', soft: 'var(--pm-green-soft)' },
              ].map((m, i) => {
                const x = 24 + i * 170;
                const active = phase === i;
                return (
                  <g key={m.title} className={active ? 'pm-focus' : ''}>
                    <rect x={x} y="52" width="158" height="214" rx="10" fill="var(--pm-paper)" stroke={active ? m.color : 'var(--pm-border)'} strokeWidth={active ? 2 : 1.2} />
                    <rect x={x} y="52" width="158" height="32" rx="10" fill={m.soft} />
                    {lbl(x + 79, 73, m.title, { anchor: 'middle', size: 12.5, weight: 700, fill: m.color })}

                    {i === 0 && (
                      <g stroke={m.color} strokeWidth="2.5" fill="none">
                        <rect x={x + 34} y="144" width="18" height="36" rx="2" fill={m.soft} />
                        <rect x={x + 68} y="122" width="18" height="58" rx="2" fill={m.soft} />
                        <rect x={x + 102} y="102" width="18" height="78" rx="2" fill={m.color} fillOpacity="0.65" />
                      </g>
                    )}
                    {i === 1 && (
                      <g stroke={m.color} strokeWidth="2.5" fill="none">
                        <path d={`M${x + 28} 166 L${x + 64} 152 L${x + 98} 134 L${x + 130} 118`} />
                        <path d={`M${x + 28} 122 L${x + 64} 134 L${x + 98} 148 L${x + 130} 164`} strokeDasharray="4 3" opacity="0.7" />
                      </g>
                    )}
                    {i === 2 && (
                      <g stroke={m.color} strokeWidth="2" fill={m.soft}>
                        <circle cx={x + 79} cy="112" r="10" />
                        <circle cx={x + 48} cy="162" r="10" />
                        <circle cx={x + 110} cy="162" r="10" />
                        <line x1={x + 73} y1="120" x2={x + 53} y2="153" />
                        <line x1={x + 85} y1="120" x2={x + 105} y2="153" />
                        <line x1={x + 58} y1="162" x2={x + 100} y2="162" />
                      </g>
                    )}
                    {i === 3 && (
                      <g stroke={m.color} strokeWidth="2" fill="none">
                        <ellipse cx={x + 79} cy="110" rx="34" ry="10" fill={m.soft} />
                        <path d={`M${x + 45} 110 v56 q34 16 68 0 v-56`} />
                        <path d={`M${x + 45} 138 q34 14 68 0`} strokeDasharray="3 3" />
                      </g>
                    )}

                    <rect x={x + 14} y="204" width="130" height="42" rx="6" fill="var(--pm-surface)" stroke="var(--pm-border)" />
                    {lbl(x + 79, 229, m.sub, { anchor: 'middle', size: 11.5, weight: 600, fill: 'var(--pm-ink)' })}
                  </g>
                );
              })}
            </>
          )}

          {kind === 'timeframes' && (
            <>
              {lbl(28, 34, 'NESTED HORIZON CASCADE', { size: 10.5, weight: 700, fill: 'var(--pm-blue)', mono: true })}
              {lbl(692, 34, 'Drivers overlap across horizons', { anchor: 'end', size: 11, fill: 'var(--pm-muted)' })}

              {[
                { label: 'Seconds', driver: 'Order flow & spread', color: 'var(--pm-blue)', soft: 'var(--pm-blue-soft)', y: 56, w: 256 },
                { label: 'Hours', driver: 'Liquidity & intraday data', color: 'var(--pm-violet)', soft: 'var(--pm-violet-soft)', y: 104, w: 384 },
                { label: 'Months', driver: 'Earnings & rate expectations', color: 'var(--pm-amber)', soft: 'var(--pm-amber-soft)', y: 152, w: 514 },
                { label: 'Years', driver: 'Capital & supply cycles', color: 'var(--pm-green)', soft: 'var(--pm-green-soft)', y: 200, w: 644 },
              ].map((row, i) => {
                const active = phase === i;
                return (
                  <g key={row.label} className={active ? 'pm-focus' : ''}>
                    <rect x="38" y={row.y} width={row.w} height="38" rx="6" fill={row.soft} stroke={row.color} strokeWidth={active ? 2 : 1.2} />
                    {lbl(52, row.y + 23, row.label, { size: 12.5, weight: 700, fill: row.color })}
                    {lbl(38 + row.w - 14, row.y + 23, row.driver, { anchor: 'end', size: 11, fill: 'var(--pm-ink)' })}
                  </g>
                );
              })}

              {lbl(360, 266, 'Longer horizons frame context; shorter horizons execute it.', { anchor: 'middle', size: 11.5, fill: 'var(--pm-muted)' })}
            </>
          )}

          {kind === 'leverage' && (
            <>
              {lbl(28, 34, 'LEVERAGE EQUITY COMPRESSION', { size: 10.5, weight: 700, fill: 'var(--pm-coral)', mono: true })}
              {lbl(692, 34, '−10% asset drop = −50% equity hit', { anchor: 'end', size: 11.5, weight: 700, fill: 'var(--pm-coral)', mono: true })}

              {/* Before */}
              <rect x="86" y="54" width="190" height="196" rx="8" fill="var(--pm-paper)" stroke="var(--pm-border)" />
              {lbl(181, 76, 'Asset 100', { anchor: 'middle', size: 13, weight: 700, mono: true })}
              <rect x="116" y="88" width="130" height="112" rx="4" fill="var(--pm-blue-soft)" stroke="var(--pm-blue)" />
              {lbl(181, 148, 'Debt 80', { anchor: 'middle', size: 12.5, weight: 700, fill: 'var(--pm-blue)', mono: true })}
              <rect x="116" y="200" width="130" height="32" rx="4" fill="var(--pm-green-soft)" stroke="var(--pm-green)" />
              {lbl(181, 221, 'Equity 20', { anchor: 'middle', size: 12, weight: 700, fill: 'var(--pm-green)', mono: true })}

              {/* Transition Arrow */}
              <line x1="294" y1="152" x2="416" y2="152" stroke="var(--pm-coral)" strokeWidth="2.5" markerEnd={`url(#pm-arr-ink-${uid})`} />
              <rect x="318" y="122" width="74" height="24" rx="12" fill="var(--pm-coral-soft)" stroke="var(--pm-coral)" />
              {lbl(355, 138, '−10', { anchor: 'middle', size: 12, weight: 800, fill: 'var(--pm-coral)', mono: true })}

              {/* After */}
              <rect x="434" y="54" width="190" height="196" rx="8" fill="var(--pm-paper)" stroke="var(--pm-coral)" strokeWidth="1.4" />
              {lbl(529, 76, 'Asset 90', { anchor: 'middle', size: 13, weight: 700, mono: true })}
              <rect x="464" y="102" width="130" height="112" rx="4" fill="var(--pm-blue-soft)" stroke="var(--pm-blue)" />
              {lbl(529, 162, 'Debt 80', { anchor: 'middle', size: 12.5, weight: 700, fill: 'var(--pm-blue)', mono: true })}
              <rect x="464" y="214" width="130" height="18" rx="4" fill="var(--pm-coral)" />
              {lbl(529, 245, 'Equity 10', { anchor: 'middle', size: 12, weight: 700, fill: 'var(--pm-coral)', mono: true })}

              {lbl(360, 272, 'Debt stays fixed; equity absorbs 100% of the loss.', { anchor: 'middle', size: 11.5, fill: 'var(--pm-muted)' })}
            </>
          )}

          {kind === 'hedging' && (
            <>
              {lbl(28, 34, 'DEALER HEDGING FEEDBACK', { size: 10.5, weight: 700, fill: 'var(--pm-blue)', mono: true })}
              {lbl(692, 34, 'Dampening vs. amplifying flow', { anchor: 'end', size: 11, fill: 'var(--pm-muted)' })}

              {/* Net Long Gamma */}
              <rect x="28" y="50" width="320" height="218" rx="8" fill="var(--pm-paper)" stroke={phase % 2 === 0 ? 'var(--pm-green)' : 'var(--pm-border)'} strokeWidth={phase % 2 === 0 ? 1.8 : 1.2} />
              <rect x="28" y="50" width="320" height="34" rx="8" fill="var(--pm-green-soft)" />
              {lbl(188, 72, 'Net long gamma', { anchor: 'middle', size: 13, weight: 700, fill: 'var(--pm-green)' })}
              <path d="M58 188 L128 118 L198 188 L268 118 L318 162" fill="none" stroke="var(--pm-green)" strokeWidth="3" strokeLinejoin="round" />
              {lbl(128, 108, 'Sell', { anchor: 'middle', size: 11.5, weight: 700, fill: 'var(--pm-green)' })}
              {lbl(198, 208, 'Buy', { anchor: 'middle', size: 11.5, weight: 700, fill: 'var(--pm-green)' })}
              {lbl(188, 248, 'Tends to dampen swings', { anchor: 'middle', size: 11.5, fill: 'var(--pm-muted)' })}

              {/* Net Short Gamma */}
              <rect x="372" y="50" width="320" height="218" rx="8" fill="var(--pm-paper)" stroke={phase % 2 === 1 ? 'var(--pm-coral)' : 'var(--pm-border)'} strokeWidth={phase % 2 === 1 ? 1.8 : 1.2} />
              <rect x="372" y="50" width="320" height="34" rx="8" fill="var(--pm-coral-soft)" />
              {lbl(532, 72, 'Net short gamma', { anchor: 'middle', size: 13, weight: 700, fill: 'var(--pm-coral)' })}
              <path d="M402 158 L462 106 L532 182 L602 104 L662 198" fill="none" stroke="var(--pm-coral)" strokeWidth="3" strokeLinejoin="round" />
              {lbl(462, 96, 'Buy', { anchor: 'middle', size: 11.5, weight: 700, fill: 'var(--pm-coral)' })}
              {lbl(532, 202, 'Sell', { anchor: 'middle', size: 11.5, weight: 700, fill: 'var(--pm-coral)' })}
              {lbl(532, 248, 'Tends to amplify trends', { anchor: 'middle', size: 11.5, fill: 'var(--pm-muted)' })}
            </>
          )}

          {kind === 'flow' && (
            <>
              {lbl(28, 34, 'FIVE-QUESTION ATTRIBUTION CHECK', { size: 10.5, weight: 700, fill: 'var(--pm-blue)', mono: true })}
              {lbl(692, 34, 'Audit before labeling a move', { anchor: 'end', size: 11, fill: 'var(--pm-muted)' })}

              {['Window', 'Catalyst', 'Positions', 'Liquidity', 'Related'].map((stepName, i) => {
                const x = 24 + i * 138;
                const active = phase === i;
                return (
                  <g key={stepName} className={active ? 'pm-focus' : ''}>
                    <rect
                      x={x}
                      y="68"
                      width="120"
                      height="118"
                      rx="10"
                      fill={active ? 'var(--pm-blue-soft)' : 'var(--pm-paper)'}
                      stroke={active ? 'var(--pm-blue)' : 'var(--pm-border)'}
                      strokeWidth={active ? 2 : 1.2}
                    />
                    <circle cx={x + 60} cy="108" r="20" fill={active ? 'var(--pm-blue)' : 'var(--pm-surface)'} stroke="var(--pm-blue)" strokeWidth="1.5" />
                    {lbl(x + 60, 113, String(i + 1), { anchor: 'middle', size: 14, weight: 800, fill: active ? 'var(--rr-on-accent, #ffffff)' : 'var(--pm-blue)', mono: true })}
                    {lbl(x + 60, 158, stepName, { anchor: 'middle', size: 12.5, weight: 700, fill: 'var(--pm-ink)' })}
                    {i < 4 && (
                      <line x1={x + 122} y1="126" x2={x + 135} y2="126" stroke="var(--pm-blue)" strokeWidth="2" markerEnd={`url(#pm-arr-${uid})`} />
                    )}
                  </g>
                );
              })}

              <rect x="24" y="212" width="672" height="44" rx="8" fill="var(--pm-wash)" stroke="var(--pm-border)" />
              {lbl(360, 238, 'Explained · partly explained · unexplained', { anchor: 'middle', size: 12, weight: 600, fill: 'var(--pm-ink)' })}
            </>
          )}
        </svg>
      )}

      {!staticOnly && kind !== 'myths' && (
        <div className="pm-controls">
          <button
            type="button"
            aria-label={playing ? t('Pause') : t('Play')}
            disabled={reduced}
            onClick={() => {
              if (playing) setPlaying(false);
              else {
                setPhase(0);
                setPlaying(true);
              }
            }}
          >
            {t(playing ? 'Pause illustration' : 'Play illustration')}
          </button>
          <button
            type="button"
            aria-label={t('Step')}
            onClick={() => {
              setPlaying(false);
              setPhase((phase + 1) % frames);
            }}
          >
            {t('Next visual step')}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setPhase(0);
            }}
          >
            {t('Reset')}
          </button>
          <output aria-live="polite">
            {phase + 1} / {frames}
          </output>
        </div>
      )}

      {kind === 'book' && !staticOnly && (
        <div className="pm-book-controls">
          <label>
            {t('Order quantity')} <output>{amount}</output>
            <input
              aria-label={t('Order quantity')}
              type="range"
              min="50"
              max="300"
              step="50"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
            />
          </label>
          <label>
            <input type="checkbox" checked={limited} onChange={(e) => setLimited(e.target.checked)} />
            {t('Use a 50.05 buy limit')}
          </label>
          <p aria-live="polite">
            {t('Filled')}: {book.filled} · {t('Unfilled')}: {book.unfilled} · {t('Average')}:{' '}
            <bdi>{book.average.toFixed(3)}</bdi> · {t('Last fill')}: <bdi>{book.last.toFixed(2)}</bdi>
          </p>
        </div>
      )}

      {kind === 'expectations' && !staticOnly && (
        <div className="pm-controls">
          <button type="button" aria-pressed={outlook} onClick={() => setOutlook(!outlook)}>
            {t(outlook ? 'Use unchanged outlook' : 'Use reduced outlook')}
          </button>
        </div>
      )}

      <figcaption>
        <strong>{t(spec.title[0])}</strong>
        <p>{t(spec.caption[0])}</p>
      </figcaption>
    </figure>
  );
}
