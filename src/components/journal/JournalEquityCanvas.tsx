import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from '../../i18n/TranslationProvider';
import {
  computeEquitySeries,
  formatSignedR,
  formatSignedUsd,
  sortTradesChronological,
  type EquityPoint,
} from '../../utils/journal/analyticsMath';
import type { JournalTrade } from '../../utils/journal/types';

export interface JournalEquityCanvasProps {
  trades: JournalTrade[];
  unit: 'r' | 'usd';
  privacyMode: boolean;
}

export const JournalEquityCanvas: React.FC<JournalEquityCanvasProps> = ({
  trades,
  unit,
  privacyMode,
}) => {
  const { t } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [showTiltmeter, setShowTiltmeter] = useState<boolean>(false);
  const [themeTick, setThemeTick] = useState(0);

  const orderedTrades = useMemo(() => sortTradesChronological(trades), [trades]);
  const series = useMemo(() => computeEquitySeries(trades), [trades]);
  const tiltSeries = useMemo(() => {
    const rawScores = orderedTrades.map((tr) => {
      let score = 100;
      if (
        tr.mistakeTag === 'Rule Break: Unchecked' ||
        tr.mistakeTag === 'Moved SL' ||
        tr.mistakeTag === 'Revenge' ||
        tr.mistakeTag === 'FOMO'
      ) {
        score -= 30;
      } else if (
        tr.mistakeTag === 'Early Entry' ||
        tr.mistakeTag === 'Chased' ||
        tr.mistakeTag === 'Overtraded'
      ) {
        score -= 20;
      }
      if (tr.setupQuality === 'C') score -= 15;
      else if (tr.setupQuality === 'B') score -= 5;
      if (tr.checklistScore > 0) {
        score = Math.round(score * 0.65 + (tr.checklistScore / 7) * 100 * 0.35);
      }
      return Math.max(0, Math.min(100, score));
    });
    return rawScores.map((_, idx) => {
      const start = Math.max(0, idx - 2);
      const slice = rawScores.slice(start, idx + 1);
      return Math.round(slice.reduce((a, b) => a + b, 0) / slice.length);
    });
  }, [orderedTrades]);

  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
    const observer = new MutationObserver(() => setThemeTick((n) => n + 1));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas || typeof window === 'undefined') return;

    const draw = () => {
      const rect = host.getBoundingClientRect();
      const width = Math.max(240, Math.floor(rect.width));
      const height = Math.max(200, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cs = getComputedStyle(host);
      const winColor = cs.getPropertyValue('--jrn-win').trim() || 'currentColor';
      const lossColor = cs.getPropertyValue('--jrn-loss').trim() || 'currentColor';
      const lossSoft = cs.getPropertyValue('--jrn-loss-soft').trim() || 'transparent';
      const winSoft = cs.getPropertyValue('--jrn-win-soft').trim() || 'transparent';
      const ink2 = cs.getPropertyValue('--jrn-ink-2').trim() || 'currentColor';
      const divider = cs.getPropertyValue('--jrn-divider').trim() || 'currentColor';
      const linkColor = cs.getPropertyValue('--jrn-link').trim() || 'currentColor';
      const fontSans = cs.getPropertyValue('--font-sans').trim() || 'sans-serif';

      const padL = 56;
      const padR = showTiltmeter ? 44 : 16;
      const padT = 18;
      const padB = 28;
      const plotW = Math.max(40, width - padL - padR);
      const plotH = Math.max(40, height - padT - padB);

      if (series.length === 0) {
        ctx.fillStyle = ink2;
        ctx.font = `500 13px ${fontSans}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Log or sync trades to render the equity & underwater drawdown curve.', width / 2, height / 2);
        return;
      }

      const eqValues = [0, ...series.map((p) => (unit === 'usd' ? p.cumUsd : p.cumR))];
      const ddValues = [0, ...series.map((p) => (unit === 'usd' ? p.ddUsd : p.ddR))];

      const rawMin = Math.min(0, ...eqValues, ...ddValues);
      const rawMax = Math.max(0, ...eqValues);
      const span = Math.max(1, rawMax - rawMin);
      const minY = rawMin - span * 0.08;
      const maxY = rawMax + span * 0.08;

      const xFor = (i: number) =>
        series.length === 0 ? padL : padL + (i / series.length) * plotW;
      const yFor = (val: number) =>
        padT + ((maxY - val) / Math.max(0.0001, maxY - minY)) * plotH;

      // Horizontal grid + Y labels (force LTR so +/- signs never flip on RTL Urdu pages)
      (ctx as CanvasRenderingContext2D & { direction?: string }).direction = 'ltr';
      ctx.strokeStyle = divider;
      ctx.lineWidth = 1;
      ctx.font = `500 11px ${fontSans}`;
      ctx.fillStyle = ink2;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      const ticks = 4;
      for (let t = 0; t <= ticks; t++) {
        const val = minY + ((maxY - minY) * t) / ticks;
        const y = yFor(val);
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(width - padR, y);
        ctx.stroke();

        const rawLabel =
          unit === 'usd'
            ? privacyMode
              ? '•••'
              : `${val < 0 ? '-' : val > 0 ? '+' : ''}$${Math.abs(Math.round(val)).toLocaleString('en-US')}`
            : `${val > 0 ? '+' : ''}${val.toFixed(1)}R`;
        ctx.fillText(`\u2066${rawLabel}\u2069`, padL - 8, y);
      }

      // Zero baseline
      const zeroY = yFor(0);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = ink2;
      ctx.beginPath();
      ctx.moveTo(padL, zeroY);
      ctx.lineTo(width - padR, zeroY);
      ctx.stroke();
      ctx.restore();

      // Shaded underwater drawdown band from zero baseline downward
      ctx.beginPath();
      ctx.moveTo(xFor(0), zeroY);
      for (let i = 0; i < ddValues.length; i++) {
        ctx.lineTo(xFor(i), yFor(ddValues[i]));
      }
      ctx.lineTo(xFor(ddValues.length - 1), zeroY);
      ctx.closePath();
      ctx.fillStyle = lossSoft;
      ctx.fill();

      // Shaded equity area relative to zero
      const lastEq = eqValues[eqValues.length - 1];
      ctx.beginPath();
      ctx.moveTo(xFor(0), zeroY);
      for (let i = 0; i < eqValues.length; i++) {
        ctx.lineTo(xFor(i), yFor(eqValues[i]));
      }
      ctx.lineTo(xFor(eqValues.length - 1), zeroY);
      ctx.closePath();
      ctx.fillStyle = lastEq >= 0 ? winSoft : lossSoft;
      ctx.fill();

      // Cumulative equity stroke
      ctx.beginPath();
      for (let i = 0; i < eqValues.length; i++) {
        const x = xFor(i);
        const y = yFor(eqValues[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = lastEq >= 0 ? winColor : lossColor;
      ctx.lineWidth = 2.25;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();

      // Trade nodes
      for (let i = 1; i < eqValues.length; i++) {
        const x = xFor(i);
        const y = yFor(eqValues[i]);
        const pt = series[i - 1];
        ctx.beginPath();
        ctx.arc(x, y, hoverIdx === i - 1 ? 4.5 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = pt.deltaR >= 0 ? winColor : lossColor;
        ctx.fill();
      }

      // Edgewonk Tiltmeter secondary dashed curve (0-100% discipline)
      if (showTiltmeter && tiltSeries.length > 0) {
        const isDarkTheme = document.documentElement.getAttribute('data-theme') === 'dark';
        const tiltColor = isDarkTheme ? '#FFFFFF' : '#0071E3';
        const yTilt = (pct: number) => padT + ((100 - pct) / 100) * plotH;
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = tiltColor;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let i = 0; i < tiltSeries.length; i++) {
          const x = xFor(i + 1);
          const y = yTilt(tiltSeries[i]);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = ink2;
        ctx.font = `500 10px ${fontSans}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        for (const pct of [0, 50, 100]) {
          ctx.fillText(`\u2066${pct}%\u2069`, width - padR + 6, yTilt(pct));
        }
      }

      // Hover crosshair
      if (hoverIdx !== null && series[hoverIdx]) {
        const i = hoverIdx + 1;
        const x = xFor(i);
        const y = yFor(eqValues[i]);
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = linkColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, padT);
        ctx.lineTo(x, height - padB);
        ctx.stroke();
        ctx.restore();

        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.strokeStyle = linkColor;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    };

    draw();

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(draw);
    ro.observe(host);
    return () => ro.disconnect();
  }, [series, tiltSeries, showTiltmeter, unit, privacyMode, hoverIdx, themeTick]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (series.length === 0 || !hostRef.current) return;
    const rect = hostRef.current.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const padL = 56;
    const padR = showTiltmeter ? 44 : 16;
    const plotW = Math.max(40, rect.width - padL - padR);
    const ratio = Math.max(0, Math.min(1, (relX - padL) / plotW));
    const idx = Math.max(0, Math.min(series.length - 1, Math.round(ratio * series.length) - 1));
    setHoverIdx(idx);
  };

  const activePoint: EquityPoint | null = hoverIdx !== null ? series[hoverIdx] ?? null : null;
  const lastPoint = series[series.length - 1] ?? null;
  const maxDd = series.reduce((min, p) => Math.min(min, unit === 'usd' ? p.ddUsd : p.ddR), 0);

  return (
    <figure className="jrn-card" style={{ margin: 0 }}>
      <div className="jrn-canvas-header">
        <h2 className="jrn-canvas-title">{t('Cumulative Equity & Underwater Drawdown')}</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="jrn-pill"
            aria-pressed={showTiltmeter}
            onClick={() => setShowTiltmeter((v) => !v)}
          >
            {t('Tiltmeter')}
          </button>
          <span className="jrn-prop-sub jrn-tabular">
            <bdi dir="ltr">{series.length}</bdi> {t(series.length === 1 ? 'execution' : 'executions')} ·{' '}
            {unit === 'usd' ? (
              <span className={privacyMode ? 'jrn-blur-usd' : undefined}>
                {t('Net')} <bdi dir="ltr">{lastPoint ? formatSignedUsd(lastPoint.cumUsd) : '$0.00'}</bdi>
              </span>
            ) : (
              <>
                {t('Net')} <bdi dir="ltr">{lastPoint ? formatSignedR(lastPoint.cumR) : '+0.00R'}</bdi>
              </>
            )}
          </span>
        </div>
      </div>

      <div ref={hostRef} className="jrn-canvas-wrap">
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHoverIdx(null)}
          aria-label={t('Cumulative equity and underwater drawdown chart')}
        />
        {activePoint && (
          <div className="jrn-canvas-tooltip jrn-tabular">
            <strong>
              {t('Trade')} #<bdi dir="ltr">{activePoint.index}</bdi> · {activePoint.asset} (<bdi dir="ltr">{activePoint.date}</bdi>)
            </strong>
            <span>{t(activePoint.playbook)}</span>
            <span>
              {t('Cumulative')}:{' '}
              {unit === 'usd' ? (
                <span className={privacyMode ? 'jrn-blur-usd' : undefined}>
                  <bdi dir="ltr">{formatSignedUsd(activePoint.cumUsd)}</bdi>
                </span>
              ) : (
                <bdi dir="ltr">{formatSignedR(activePoint.cumR)}</bdi>
              )}
            </span>
            <span>
              {t('Drawdown')}:{' '}
              {unit === 'usd' ? (
                <span className={privacyMode ? 'jrn-blur-usd' : undefined}>
                  <bdi dir="ltr">{formatSignedUsd(activePoint.ddUsd)}</bdi>
                </span>
              ) : (
                <bdi dir="ltr">{formatSignedR(activePoint.ddR)}</bdi>
              )}
            </span>
            {showTiltmeter && hoverIdx !== null && tiltSeries[hoverIdx] !== undefined && (
              <span>
                {t('Tiltmeter')}: <bdi dir="ltr">{tiltSeries[hoverIdx]}%</bdi>
              </span>
            )}
          </div>
        )}
      </div>

      <figcaption className="jrn-figcaption jrn-tabular">
        {t('Cumulative equity plotted chronologically with shaded peak-to-trough underwater drawdown')} ({t('Max DD')}:{' '}
        {unit === 'usd' ? (
          <span className={privacyMode ? 'jrn-blur-usd' : undefined}><bdi dir="ltr">{formatSignedUsd(maxDd)}</bdi></span>
        ) : (
          <bdi dir="ltr">{formatSignedR(maxDd)}</bdi>
        )}
        ).
      </figcaption>
    </figure>
  );
};
