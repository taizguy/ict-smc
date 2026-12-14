import React, { useEffect, useRef, useState } from 'react';
import { Box, Pause, Play, RotateCcw } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type IfvgScenario = 'bearish-ifvg' | 'bullish-ifvg' | 'failed-retest';

interface CandleSpec {
  x: number;
  open: number;
  close: number;
  high: number;
  low: number;
  revealAt: number;
}

const SCENARIO_CANDLES: Record<IfvgScenario, CandleSpec[]> = {
  'bearish-ifvg': [
    // Initial 3-candle bullish FVG around y = -0.2 .. +0.6
    { x: -2.6, open: -1.1, close: -0.5, high: -0.2, low: -1.25, revealAt: 0.0 },
    { x: -1.7, open: -0.5, close: 0.85, high: 1.0, low: -0.6, revealAt: 0.0 },
    { x: -0.8, open: 0.85, close: 1.25, high: 1.4, low: 0.6, revealAt: 0.0 },
    // Breach candle closes below -0.2 (y = -0.75)
    { x: 0.3, open: 0.5, close: -0.75, high: 0.7, low: -0.95, revealAt: 0.25 },
    // Retest rally into box (y = +0.15) then rejection
    { x: 1.4, open: -0.75, close: 0.15, high: 0.3, low: -0.85, revealAt: 0.55 },
    { x: 2.5, open: 0.15, close: -1.15, high: 0.25, low: -1.35, revealAt: 0.78 },
  ],
  'bullish-ifvg': [
    // Initial 3-candle bearish FVG around y = -0.6 .. +0.2
    { x: -2.6, open: 1.15, close: 0.55, high: 1.3, low: 0.2, revealAt: 0.0 },
    { x: -1.7, open: 0.55, close: -0.85, high: 0.65, low: -1.0, revealAt: 0.0 },
    { x: -0.8, open: -0.85, close: -1.25, high: -0.6, low: -1.4, revealAt: 0.0 },
    // Breach candle closes above +0.2 (y = +0.8)
    { x: 0.3, open: -0.5, close: 0.8, high: 1.0, low: -0.65, revealAt: 0.25 },
    // Retest pullback into box (y = -0.15) then bounce
    { x: 1.4, open: 0.8, close: -0.15, high: 0.85, low: -0.32, revealAt: 0.55 },
    { x: 2.5, open: -0.15, close: 1.2, high: 1.38, low: -0.22, revealAt: 0.78 },
  ],
  'failed-retest': [
    // Bullish FVG at -0.2 .. +0.6 breached downward, then retest closes back ABOVE +0.6
    { x: -2.6, open: -1.1, close: -0.5, high: -0.2, low: -1.25, revealAt: 0.0 },
    { x: -1.7, open: -0.5, close: 0.85, high: 1.0, low: -0.6, revealAt: 0.0 },
    { x: -0.8, open: 0.85, close: 1.25, high: 1.4, low: 0.6, revealAt: 0.0 },
    { x: 0.3, open: 0.5, close: -0.75, high: 0.7, low: -0.95, revealAt: 0.25 },
    { x: 1.4, open: -0.75, close: 0.2, high: 0.35, low: -0.85, revealAt: 0.52 },
    // Invalidation close back above +0.6 (y = +1.05)
    { x: 2.5, open: 0.2, close: 1.05, high: 1.22, low: 0.1, revealAt: 0.76 },
  ],
};

export const InverseFvgScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const [scenario, setScenario] = useState<IfvgScenario>('bearish-ifvg');
  const [playing, setPlaying] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      ? false
      : true,
  );
  const [resetTick, setResetTick] = useState(0);
  const scenarioRef = useRef(scenario);
  const playingRef = useRef(playing);
  const stepRef = useRef(0);
  scenarioRef.current = scenario;
  playingRef.current = playing;

  useEffect(() => {
    if (staticOnly || !hostRef.current) return;
    let disposed = false;
    let raf = 0;
    let renderer: any = null;

    (async () => {
      const THREE = await import('three');
      if (disposed || !hostRef.current) return;
      const el = hostRef.current;
      const w = el.clientWidth || 640;
      const h = 290;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);
      camera.position.set(0, 1.4, 8.6);
      camera.lookAt(0, 0.05, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      el.innerHTML = '';
      el.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xffffff, 0.9));
      const dir = new THREE.DirectionalLight(0xffffff, 0.85);
      dir.position.set(4, 7, 6);
      scene.add(dir);

      const grid = new THREE.GridHelper(11, 11, 0x4f46e5, 0x64748b);
      grid.position.y = -1.65;
      (grid.material as any).opacity = 0.22;
      (grid.material as any).transparent = true;
      scene.add(grid);

      // Saved FVG translucent slab + CE midpoint plane
      const slabMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        transparent: true,
        opacity: 0.24,
        roughness: 0.4,
      });
      const slabMesh = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.8, 1.15), slabMat);
      scene.add(slabMesh);

      const ceMesh = new THREE.Mesh(
        new THREE.BoxGeometry(6.24, 0.035, 1.18),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b }),
      );
      scene.add(ceMesh);

      const bullMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.35 });
      const bearMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35 });
      const wickMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4 });

      const bodyGeo = new THREE.BoxGeometry(0.46, 1, 0.46);
      const wickGeo = new THREE.CylinderGeometry(0.035, 0.035, 1, 8);

      const candlesGroup: Array<{ body: any; wick: any }> = Array.from({ length: 6 }, () => {
        const body = new THREE.Mesh(bodyGeo, bullMat);
        const wick = new THREE.Mesh(wickGeo, wickMat);
        scene.add(body, wick);
        return { body, wick };
      });

      let tClock = 0;
      const tick = () => {
        if (disposed) return;
        if (playingRef.current) tClock += 0.015; else if (stepRef.current > 0) { tClock += 0.45 * stepRef.current; stepRef.current = 0; }
        const cycle = playingRef.current ? (tClock * 0.28) % 1 : 0.92;
        const mode = scenarioRef.current;
        const specs = SCENARIO_CANDLES[mode];

        if (mode === 'bullish-ifvg') {
          slabMesh.position.set(0, -0.2, 0);
          ceMesh.position.set(0, -0.2, 0);
          slabMat.color.setHex(0x0891b2);
        } else if (mode === 'failed-retest') {
          slabMesh.position.set(0, 0.2, 0);
          ceMesh.position.set(0, 0.2, 0);
          slabMat.color.setHex(cycle > 0.78 ? 0xe11d48 : 0xd97706);
        } else {
          slabMesh.position.set(0, 0.2, 0);
          ceMesh.position.set(0, 0.2, 0);
          slabMat.color.setHex(0xd97706);
        }

        specs.forEach((c, idx) => {
          const item = candlesGroup[idx];
          const progress = Math.max(0, Math.min(1, (cycle - c.revealAt) / 0.14));
          const visible = progress > 0.02;
          item.body.visible = visible;
          item.wick.visible = visible;
          if (!visible) return;

          const bodyH = Math.max(0.08, Math.abs(c.close - c.open)) * progress;
          const bodyMid = (c.open + c.close) / 2;
          const wickH = Math.max(0.12, c.high - c.low) * progress;
          const wickMid = (c.high + c.low) / 2;

          item.body.material = c.close >= c.open ? bullMat : bearMat;
          item.body.scale.set(1, bodyH, 1);
          item.body.position.set(c.x, bodyMid, 0);
          item.wick.scale.set(1, wickH, 1);
          item.wick.position.set(c.x, wickMid, 0);
        });

        scene.rotation.y = Math.sin(tClock * 0.22) * 0.14;
        renderer.render(scene, camera);
        raf = requestAnimationFrame(tick);
      };
      tick();
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      if (renderer) renderer.dispose();
    };
  }, [staticOnly, resetTick]);

  return (
    <figure className="ifvg-card" data-ifvg-figure="scene">
      <div className="ifvg-card-head">
        <div className="ifvg-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('3D Motion Study: IFVG Breach, Retest & Invalidation')}</span>
        </div>
        {!staticOnly && (
          <div className="ifvg-btn-row">
            <button type="button" className={`ifvg-btn ${scenario === 'bearish-ifvg' ? 'is-active' : ''}`} aria-pressed={scenario === 'bearish-ifvg'} onClick={() => setScenario('bearish-ifvg')}>
              {t('Bearish IFVG')}
            </button>
            <button type="button" className={`ifvg-btn ${scenario === 'bullish-ifvg' ? 'is-active' : ''}`} aria-pressed={scenario === 'bullish-ifvg'} onClick={() => setScenario('bullish-ifvg')}>
              {t('Bullish IFVG')}
            </button>
            <button type="button" className={`ifvg-btn ${scenario === 'failed-retest' ? 'is-active' : ''}`} aria-pressed={scenario === 'failed-retest'} onClick={() => setScenario('failed-retest')}>
              {t('Failed Retest')}
            </button>
            <button type="button" className="ifvg-btn" onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button type="button" className="ifvg-btn" onClick={() => { setPlaying(false); stepRef.current += 1; }}><span>{t('Step')}</span></button>
            <button type="button" className="ifvg-btn" onClick={() => setResetTick((v) => v + 1)}>
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
      </div>
      <div ref={hostRef} className="ifvg-canvas-host" aria-label={t('3D IFVG role reversal candlestick model')}>
        {staticOnly && (
          <svg viewBox="0 0 680 210" className="ifvg-svg" role="img" aria-label={t('3D IFVG role reversal candlestick model')}>
            <rect width="680" height="210" rx="10" fill="var(--rr-paper)" stroke="var(--ifvg-border)" />
            <rect x="40" y="72" width="600" height="52" rx="4" fill="var(--ifvg-amber-soft)" stroke="var(--ifvg-amber)" strokeDasharray="4 3" />
            <line x1="40" y1="98" x2="640" y2="98" stroke="var(--ifvg-amber)" strokeDasharray="3 3" strokeWidth="1.2" />
            <text x="52" y="66" fill="var(--ifvg-amber)" fontSize="10.5" fontWeight="700" className="mono">104</text>
            <text x="52" y="138" fill="var(--ifvg-amber)" fontSize="10.5" fontWeight="700" className="mono">100</text>
            <rect x="110" y="116" width="22" height="38" rx="2" fill="var(--ifvg-teal)" />
            <rect x="165" y="48" width="22" height="68" rx="2" fill="var(--ifvg-teal)" />
            <rect x="220" y="28" width="22" height="36" rx="2" fill="var(--ifvg-teal)" />
            <rect x="340" y="84" width="24" height="72" rx="2" fill="var(--ifvg-crimson)" />
            <text x="352" y="176" textAnchor="middle" fill="var(--ifvg-crimson)" fontSize="10.5" fontWeight="700" className="mono">{t('Breach 99')}</text>
            <rect x="460" y="106" width="22" height="34" rx="2" fill="var(--ifvg-teal)" />
            <rect x="545" y="108" width="22" height="66" rx="2" fill="var(--ifvg-crimson)" />
            <text x="556" y="192" textAnchor="middle" fill="var(--ifvg-ink)" fontSize="10.5" fontWeight="700">{t('Retest & Response')}</text>
          </svg>
        )}
      </div>
      <figcaption className="ifvg-caption">
        {t('Translucent slab: fixed 3-candle FVG coordinates with 50% CE midpoint line. Switch modes to compare a Bearish IFVG rejection, Bullish IFVG bounce, and a Failed Retest closing back across the far boundary.')}
      </figcaption>
    </figure>
  );
};
