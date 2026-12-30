import { useEffect, useId, useState, type ReactNode } from 'react';
import { useTranslation } from '../i18n/TranslationProvider';
import { breakCases, breakClock, breakCloseMinute, breakReadout, type BreakTopic } from '../utils/breakMath';

export type BreakVisualKind =
  | 'overview'
  | 'pivot'
  | 'map'
  | 'reference'
  | 'test'
  | 'clock'
  | 'record'
  | 'wick'
  | 'worked'
  | 'failed'
  | 'scale'
  | 'labels'
  | 'risk'
  | 'ranging';

const captions: Record<BreakVisualKind, [string, string]> = {
  ranging: [
    'A warning can stay unresolved',
    'Overlapping closes at 107.00, 105.50 and 106.50 follow the same 106.00 warning. They do not establish a clean new directional sequence.',
  ],
  overview: [
    'One map, two different questions',
    'BOS tests continuation of the selected sequence; CHoCH tests its opposing reference. Neither names a future outcome.',
  ],
  pivot: [
    'The pivot has a recognition time',
    'A strict three-bar pivot needs its right-hand bar. Its middle bar is not the time at which the pivot became known.',
  ],
  map: [
    'Start with the existing sequence',
    'Follow the four numbered anchors in order before choosing a break label.',
  ],
  reference: [
    'Freeze the reference before the event',
    'The selected horizontal line stays fixed when later bars appear.',
  ],
  test: [
    'A test is a written inequality',
    'A touch is not a strict break. A completed close beyond the line passes this lesson’s test.',
  ],
  clock: [
    'Bar open is not bar completion',
    'Completion comes five minutes after the opening time shown, in America/New_York.',
  ],
  record: [
    'Keep event and outcome separate',
    'Record the reference, the qualifying close and the later path in separate fields.',
  ],
  wick: [
    'Inspect the close, not only the wick',
    'Compare a wick-only excursion, a close exactly on the reference and a completed close beyond it.',
  ],
  worked: [
    'Reveal the evidence before the outcome',
    'The first bar is only a wick attempt; the second completes the event. Later bars show one invented follow-through path.',
  ],
  failed: [
    'Same event, different later path',
    'The first two bars are unchanged. The later reclaim defeats the local hold expectation without erasing the earlier event.',
  ],
  scale: [
    'The larger map can stay intact',
    'A small opposing break does not necessarily break the larger reference. Name the scale beside the label.',
  ],
  labels: [
    'Compare the references, not only the acronyms',
    'BOS follows the selected sequence; CHoCH opposes it; MSS has source-specific conditions.',
  ],
  risk: [
    'Price risk and execution are different',
    'A planned 3.00-point risk and 6.00-point reward equal 2R before costs only if the planned entry actually fills.',
  ],
};

export function BreakVisual({
  topic,
  kind,
  staticOnly = false,
}: {
  topic: BreakTopic;
  kind: BreakVisualKind;
  staticOnly?: boolean;
}) {
  const { t } = useTranslation();
  const id = useId().replace(/:/g, '');
  const [visible, setVisible] = useState(staticOnly || kind === 'ranging' ? 99 : 1);
  const [branch, setBranch] = useState<'hold' | 'fail' | 'range'>('hold');
  const [sample, setSample] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);

  const isBos = topic === 'bos';
  const ref = isBos ? 120 : 108;
  const outcome = kind === 'failed' ? 'fail' : kind === 'ranging' ? 'range' : branch;
  const bars = breakCases[topic][outcome];
  const n = Math.min(visible, bars.length);
  const reading = breakReadout(topic, outcome, n);
  const replay = kind === 'worked' || kind === 'failed' || kind === 'ranging';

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

  const compact = kind === 'wick' || kind === 'test' || kind === 'pivot' || replay;
  const floor =
    kind === 'pivot'
      ? isBos
        ? 112
        : 106
      : kind === 'wick' || kind === 'test'
        ? isBos
          ? 116
          : 104
        : isBos
          ? 114
          : 100;
  const ceiling =
    kind === 'pivot'
      ? isBos
        ? 122
        : 117
      : kind === 'wick' || kind === 'test'
        ? isBos
          ? 124
          : 114
        : isBos
          ? 127
          : 115;

  const y = (v: number) => (compact ? 230 - ((v - floor) / (ceiling - floor)) * 180 : 240 - (v - 96) * 5.5);
  const ticks = compact ? Array.from({ length: 4 }, (_, i) => Math.round(floor + (i * (ceiling - floor)) / 4)) : [100, 108, 116, 124];

  const ray = (v: number, cls = 'br-reference') => <line x1="56" x2="704" y1={y(v)} y2={y(v)} className={cls} />;

  const candle = (x: number, o: number, h: number, l: number, c: number, w = 30) => (
    <g className={c >= o ? 'br-up br-candle' : 'br-down br-candle'}>
      <line x1={x} x2={x} y1={y(h)} y2={y(l)} />
      <rect x={x - w / 2} y={Math.min(y(o), y(c))} width={w} height={Math.max(2, Math.abs(y(o) - y(c)))} rx="2" />
    </g>
  );

  const svg = (body: ReactNode, label: string) => (
    <svg viewBox="0 0 740 290" role="img" aria-labelledby={`${id}-${label}`}>
      <title id={`${id}-${label}`}>{t(captions[kind][0])}</title>
      <rect x="8" y="8" width="724" height="274" rx="10" fill="var(--br-panel)" stroke="var(--br-line)" />
      {ticks.map((v) => (
        <g key={v}>
          <line x1="56" x2="704" y1={y(v)} y2={y(v)} className="br-grid" strokeDasharray="3 4" />
          <text x="48" y={y(v) + 4} textAnchor="end" className="br-mono" fontSize="11.5">
            {v}
          </text>
        </g>
      ))}
      {body}
    </svg>
  );

  let content: ReactNode;
  if (replay) {
    content = (
      <>
        <div className="br-level">
          <span>
            {t('Fixed reference')}: <bdi dir="ltr">{ref.toFixed(2)}</bdi>
          </span>
          <span>
            {t('Completed bars')}:{' '}
            <bdi dir="ltr">
              {n}/{bars.length}
            </bdi>
          </span>
        </div>
        {svg(
          <>
            {isBos ? (
              <rect x="56" y="24" width="648" height={Math.max(0, y(ref) - 24)} rx="4" fill="var(--br-up-soft)" opacity="0.35" />
            ) : (
              <rect x="56" y={y(ref)} width="648" height={Math.max(0, 250 - y(ref))} rx="4" fill="var(--br-down-soft)" opacity="0.35" />
            )}
            {ray(ref)}
            {bars.slice(0, n).map((b, i) => (
              <g key={b.openMinute}>
                {candle(126 + i * 124, b.open, b.high, b.low, b.close, 34)}
                <text x={126 + i * 124} y="272" textAnchor="middle" className="br-mono" fontSize="11">
                  {breakClock(b.openMinute)}
                </text>
              </g>
            ))}
          </>,
          'OHLC',
        )}
        <div className="br-controls">
          {kind === 'worked' &&
            !isBos &&
            (['hold', 'fail', 'range'] as const).map((v, i) => (
              <button
                type="button"
                key={v}
                aria-pressed={branch === v}
                disabled={staticOnly}
                onClick={() => {
                  setPlaying(false);
                  setBranch(v);
                  setVisible(2);
                }}
              >
                {t(['Lower continuation', 'Reclaim', 'Range'][i])}
              </button>
            ))}
          <button
            type="button"
            disabled={staticOnly || reduced}
            aria-pressed={playing}
            onClick={() => {
              if (n >= bars.length) setVisible(1);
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
            disabled={staticOnly || n <= 1}
            onClick={() => {
              setPlaying(false);
              setVisible(Math.max(1, n - 1));
            }}
          >
            {t('Previous candle')}
          </button>
          <button
            type="button"
            disabled={staticOnly || n >= bars.length}
            onClick={() => {
              setPlaying(false);
              setVisible(n + 1);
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
        </div>
        <p className="br-status" role="status" aria-live="polite">
          {t(reading.state)}{' '}
          <bdi dir="ltr">
            {reading.last.close.toFixed(2)} · {breakClock(breakCloseMinute(reading.last))} America/New_York
          </bdi>
        </p>
        {!isBos && kind === 'worked' && (
          <p>{t('The three branches share the same warning. Their later bars are different invented outcomes, not estimated probabilities.')}</p>
        )}
      </>
    );
  } else if (kind === 'wick' || kind === 'test') {
    const cs = isBos ? [119, 120, 122] : [109, 108, 106];
    const o = isBos ? 119 : 109;
    const h = isBos ? 123 : 110;
    const l = isBos ? 117 : 105;
    content = (
      <>
        <div className="br-controls">
          {['Wick only', 'Touch', 'Close beyond'].map((s, i) => (
            <button type="button" key={s} disabled={staticOnly} aria-pressed={sample === i} onClick={() => setSample(i)}>
              {t(s)}
            </button>
          ))}
        </div>
        {svg(
          <>
            {isBos ? (
              <rect x="56" y="24" width="648" height={Math.max(0, y(ref) - 24)} rx="4" fill="var(--br-up-soft)" opacity="0.35" />
            ) : (
              <rect x="56" y={y(ref)} width="648" height={Math.max(0, 250 - y(ref))} rx="4" fill="var(--br-down-soft)" opacity="0.35" />
            )}
            {ray(ref)}
            {candle(360, o, h, l, cs[sample], 72)}
            <circle cx="412" cy={y(cs[sample])} r="5.5" className="br-node" />
            <text x="426" y={y(cs[sample]) + 4} className="br-mono" fontSize="12" fontWeight="700">
              {cs[sample].toFixed(2)}
            </text>
          </>,
          'close-test',
        )}
        <div className="br-status" role="status" aria-live="polite">
          <span>
            {t('Fixed reference')}: <bdi dir="ltr">{ref.toFixed(2)}</bdi> · {t('Close')}: <bdi dir="ltr">{cs[sample].toFixed(2)}</bdi>
          </span>
          <strong>{t(sample === 2 ? 'The close-based test passes.' : 'The close-based test does not pass.')}</strong>
        </div>
        <ul className="br-fallback">
          {cs.map((c, i) => (
            <li key={c}>
              <bdi dir="ltr">
                {c.toFixed(2)} {isBos ? (c > ref ? '>' : '≤') : c < ref ? '<' : '≥'} {ref.toFixed(2)}
              </bdi>{' '}
              — {t(['Wick only', 'Touch', 'Close beyond'][i])}
            </li>
          ))}
        </ul>
      </>
    );
  } else if (kind === 'overview' && !isBos) {
    content = (
      <div className="br-branch">
        <div className="br-branch-origin">
          <strong>{t('Qualifying close')}</strong>
          <bdi dir="ltr">106.00 &lt; 108.00</bdi>
        </div>
        <div className="br-branch-paths">
          {[
            ['102.00', 'Lower continuation'],
            ['113.00', 'Reclaim'],
            ['106.50', 'Range'],
          ].map(([price, label]) => (
            <div key={label}>
              <span aria-hidden="true">↳</span>
              <strong>{t(label)}</strong>
              <bdi dir="ltr">{price}</bdi>
            </div>
          ))}
        </div>
        <p>{t('The three branches share the same warning. Their later bars are different invented outcomes, not estimated probabilities.')}</p>
      </div>
    );
  } else if (kind === 'clock') {
    content = (
      <div className="br-clock">
        <div>
          <small>{t('Bar opens')}</small>
          <bdi>{isBos ? '10:10' : '10:05'}</bdi>
        </div>
        <span aria-hidden="true">→</span>
        <div>
          <small>{t('Bar closes')}</small>
          <bdi>{isBos ? '10:15' : '10:10'}</bdi>
        </div>
        <p>5 min · America/New_York</p>
      </div>
    );
  } else if (kind === 'record') {
    content = (
      <dl className="br-record">
        <div>
          <dt>{t('Fixed reference')}</dt>
          <dd>
            <bdi dir="ltr">{ref.toFixed(2)}</bdi>
          </dd>
        </div>
        <div>
          <dt>{t('Qualifying close')}</dt>
          <dd>
            <bdi dir="ltr">{isBos ? '122.00' : '106.00'}</bdi>
          </dd>
        </div>
        <div>
          <dt>{t('Later outcome')}</dt>
          <dd>{t('Record separately')}</dd>
        </div>
      </dl>
    );
  } else if (kind === 'risk') {
    content = (
      <div className="br-risk">
        <div>
          <bdi dir="ltr">{isBos ? '120.50 − 117.50' : '110.00 − 107.00'} = 3.00</bdi>
          <span>{t('Price risk')}</span>
        </div>
        <div>
          <bdi dir="ltr">{isBos ? '126.50 − 120.50' : '107.00 − 101.00'} = 6.00</bdi>
          <span>{t('Planned reward')}</span>
        </div>
        <div>
          <bdi dir="ltr">6.00 / 3.00 = 2R</bdi>
          <span>{t('Before costs; fill required')}</span>
        </div>
      </div>
    );
  } else if (kind === 'labels') {
    content = (
      <div className="br-labels">
        {['BOS', 'CHoCH', 'MSS'].map((s, i) => (
          <div key={s}>
            <bdi dir="ltr">{s}</bdi>
            <p>{t(['With the selected sequence', 'Against the selected sequence', 'Check the named model’s conditions'][i])}</p>
          </div>
        ))}
      </div>
    );
  } else if (kind === 'pivot') {
    content = svg(
      <>
        {(isBos
          ? [
              [118, 115],
              [120, 116],
              [117, 114],
            ]
          : [
              [114, 110],
              [113, 108],
              [115, 111],
            ]
        ).map(([h, l], i) => (
          <g key={i}>
            {candle(170 + i * 200, l + 1, h, l, h - 1, 46)}
            <text x={170 + i * 200} y="272" textAnchor="middle" className="br-mono" fontSize="12" fontWeight="600">
              {isBos ? h.toFixed(2) : l.toFixed(2)}
            </text>
          </g>
        ))}
        <path d="M170 42 H570 M570 42 l-10 -7 m10 7 -10 7" className="br-arrow" />
      </>,
      'three-bar-pivot',
    );
  } else if (kind === 'scale') {
    content = isBos
      ? svg(
          <>
            <path d="M72 34 L680 236" className="br-parent" />
            <path d="M136 218 L244 150 L338 175 L462 95 L550 130 L650 66" className="br-path" />
            <text x="72" y="26" className="br-mono" fontSize="12" fontWeight="700">140.00</text>
            <text x="680" y="256" textAnchor="end" className="br-mono" fontSize="12" fontWeight="700">100.00</text>
          </>,
          'nested-maps',
        )
      : svg(
          <>
            {ray(108)}
            {ray(114, 'br-grid')}
            <path d="M76 225 L204 100 L314 145 L424 56 L542 110 L632 148" className="br-path" />
            <circle cx="632" cy="148" r="7" className="br-node" />
            <text x="616" y="138" textAnchor="end" className="br-mono" fontSize="11.5" fontWeight="700">113.00</text>
            <text x="68" y={y(108) - 8} className="br-mono" fontSize="11.5" fontWeight="700">108.00</text>
            <text x="68" y={y(114) - 8} className="br-mono" fontSize="11.5" fontWeight="700">114.00</text>
          </>,
          'internal-warning',
        );
  } else if (kind === 'map' && !isBos) {
    content = svg(
      <>
        <rect x="56" y={y(108)} width="648" height={Math.max(0, 250 - y(108))} rx="4" fill="var(--br-down-soft)" opacity="0.35" />
        {ray(108)}
        <path
          d={`M84 ${y(100)} L200 ${y(112)} L320 ${y(108)} L440 ${y(120)}`}
          className="br-path"
        />
        <path
          d={`M440 ${y(120)} L610 ${y(105)}`}
          stroke="var(--br-down)"
          strokeWidth="2.75"
          fill="none"
          strokeLinecap="round"
        />
        {[
          [84, 100, '1 · 100.00 (HL)'],
          [200, 112, '2 · 112.00 (HH)'],
          [320, 108, '3 · 108.00 (Ref)'],
          [440, 120, '4 · 120.00 (HH)'],
        ].map(([x, v, label]) => (
          <g key={String(label)}>
            <circle cx={Number(x)} cy={y(Number(v))} r="6.5" className="br-node" />
            <text
              x={Number(x)}
              y={Number(v) >= 112 ? y(Number(v)) - 14 : y(Number(v)) + 24}
              textAnchor="middle"
              className="br-mono"
              fontSize="11"
              fontWeight="700"
            >
              {label}
            </text>
          </g>
        ))}
        <circle cx={610} cy={y(105)} r="7" fill="var(--br-down)" stroke="var(--br-panel)" strokeWidth="2" />
        <text x={610} y={y(105) + 22} textAnchor="middle" className="br-mono" fontSize="11" fontWeight="700" fill="var(--br-down)">
          5 · 105.00 (CHoCH)
        </text>
      </>,
      'choch-map',
    );
  } else {
    content = svg(
      <>
        <path d="M84 218 L224 163 L360 174 L516 108" className="br-path" />
        {[
          [84, 100],
          [224, 110],
          [360, 108],
          [516, 120],
        ].map(([x, v], i) => (
          <g key={x}>
            <circle cx={x} cy={y(v)} r="7" className="br-node" />
            <text x={x} y={y(v) + 28} textAnchor="middle" className="br-mono" fontSize="11.5" fontWeight="700">
              {i + 1} · {v.toFixed(2)}
            </text>
          </g>
        ))}
        {(kind === 'reference' || kind === 'overview') && ray(ref)}
        {kind === 'overview' && <path d={isBos ? 'M516 108 L660 66' : 'M516 108 L660 196'} className="br-arrow" />}
      </>,
      'fixed-map',
    );
  }

  return (
    <figure className={`br-figure br-${topic} br-figure--${kind}`} data-break-figure={kind}>
      <header>
        <strong>{t(!isBos && kind === 'overview' ? 'One warning, three possible paths' : captions[kind][0])}</strong>
        <span aria-hidden="true" dir="ltr">
          {isBos ? '12' : '13'} / {kind.toUpperCase()}
        </span>
      </header>
      {content}
      <figcaption>
        <strong>{t(!isBos && kind === 'overview' ? 'One warning, three possible paths' : captions[kind][0])}.</strong>{' '}
        {t(
          !isBos && kind === 'overview'
            ? 'Compare the fixed 108.00 reference with each later close; the initial warning is the same in all three paths.'
            : captions[kind][1],
        )}
        <small>{t('Illustrative index · five-minute bars · America/New_York · invented prices; no historical trading date.')}</small>
      </figcaption>
    </figure>
  );
}
