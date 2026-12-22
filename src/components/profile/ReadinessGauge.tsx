import React, { useState } from 'react';
import type { MpStrings } from '../../data/masteryProfileI18n';

export interface ReadinessGaugeProps {
  L: MpStrings;
  curriculumDone: number;
  curriculumTotal: number;
  examsPassed: number;
  examsTotal: number;
  chartLabDone: number;
  chartLabTotal: number;
}

export const ReadinessGauge: React.FC<ReadinessGaugeProps> = ({ L, curriculumDone, curriculumTotal, examsPassed, examsTotal, chartLabDone, chartLabTotal }) => {
  const [active, setActive] = useState<string | null>(null);
  const nz = (n: number) => Math.max(1, n);
  const rings = [
    ['c', L.cu, curriculumDone, nz(curriculumTotal), 84, 'var(--op-ring-curriculum)'],
    ['e', L.ex, examsPassed, nz(examsTotal), 67, 'var(--op-ring-exams)'],
    ['l', L.cl, chartLabDone, nz(chartLabTotal), 50, 'var(--op-ring-chartlab)'],
  ] as const;

  const pct = (d: number, t: number) => Math.round((d / t) * 100);
  const overall = Math.round(((curriculumDone / nz(curriculumTotal)) * 0.5 + (examsPassed / nz(examsTotal)) * 0.3 + (chartLabDone / nz(chartLabTotal)) * 0.2) * 100);
  const foc = active ? rings.find((r) => r[0] === active) : null;
  const cVal = `${foc ? pct(foc[2], foc[3]) : overall}%`;
  const cLbl = foc ? foc[1] : L.rd;

  return (
    <div className="op-gauge-wrap">
      <div className="shrink-0" dir="ltr">
        <svg className="op-gauge-svg" viewBox="0 0 204 204" width="204" height="204" role="img" aria-label={`${L.rd}: ${overall}%`}>
          <g fill="none" strokeWidth={10}>
            {rings.map(([k, , d, t, r, st]) => {
              const c = 2 * Math.PI * r;
              return (
                <g key={k} data-dim={Boolean(active && active !== k)} className="op-ring-g" onMouseEnter={() => setActive(k)} onMouseLeave={() => setActive(null)}>
                  <circle cx="102" cy="102" r={r} stroke="var(--op-ring-track)" />
                  <circle cx="102" cy="102" r={r} stroke={st} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, Math.max(0, d / t)))} transform="rotate(-90 102 102)" />
                </g>
              );
            })}
          </g>
          <text x="102" y="99" textAnchor="middle" fontSize="26" fontWeight="700" className="op-num">{cVal}</text>
          <text x="102" y="118" textAnchor="middle" fontSize="11" className="op-gauge-sub">{cLbl}</text>
        </svg>
      </div>
      <div className="w-full op-sp2">
        {rings.map(([k, lbl, d, t]) => (
          <button key={k} type="button" onMouseEnter={() => setActive(k)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(k)} onBlur={() => setActive(null)} aria-label={lbl} data-active={active === k} className="op-ring-btn">
            <span className="op-flex-min">
              <span className={`op-ring-dot op-ring-dot--${k}`} aria-hidden="true" />
              <span className="op-s op-trunc">{lbl}</span>
            </span>
            <span className="op-s op-num shrink-0"><bdi dir="ltr">{d}/{t}</bdi> <span className="op-m font-normal">(<bdi dir="ltr">{pct(d, t)}%</bdi>)</span></span>
          </button>
        ))}
      </div>
    </div>
  );
};
