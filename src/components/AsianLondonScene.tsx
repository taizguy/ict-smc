import React, { useEffect, useRef, useState } from 'react';
import { Box, Pause, Play, RotateCcw } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type LondonScenario = 'bullish-judas' | 'bearish-judas' | 'true-breakout';

export const AsianLondonScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const [scenario, setScenario] = useState<LondonScenario>('bullish-judas');
  const [playing, setPlaying] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return true;
  });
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

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    (async () => {
      const THREE = await import('three');
      if (disposed || !hostRef.current) return;
      const el = hostRef.current;
      const w = el.clientWidth || 640;
      const h = 290;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
      camera.position.set(0, 2.8, 8.8);
      camera.lookAt(0, 0.35, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      el.innerHTML = '';
      el.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xffffff, 0.88));
      const keyLight = new THREE.DirectionalLight(0xffffff, 0.95);
      keyLight.position.set(4, 9, 6);
      scene.add(keyLight);

      const grid = new THREE.GridHelper(12, 14, 0x4f46e5, 0x334155);
      (grid.material as any).opacity = 0.22;
      (grid.material as any).transparent = true;
      grid.position.y = -1.45;
      scene.add(grid);

      // Translucent Asian Range consolidation cube (left half)
      const asiaMat = new THREE.MeshStandardMaterial({
        color: 0x4f46e5,
        transparent: true,
        opacity: 0.22,
        roughness: 0.4,
      });
      const asiaCube = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.05, 1.4), asiaMat);
      asiaCube.position.set(-1.9, 0.0, 0);
      scene.add(asiaCube);

      // 3 Asian candles inside cube + 3 London candles on right
      const candles: Array<{ body: any; wick: any; mat: any }> = [];
      const xPositions = [-2.9, -1.9, -0.9, 0.4, 1.6, 2.8];
      for (let i = 0; i < 6; i++) {
        const mat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.35 });
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1, 0.46), mat);
        const wick = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 1, 0.08),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.5 }),
        );
        body.position.x = xPositions[i];
        wick.position.x = xPositions[i];
        scene.add(body, wick);
        candles.push({ body, wick, mat });
      }

      // Sweep marker sphere + projected SD target rings
      const sweepMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        emissive: 0xb45309,
        emissiveIntensity: 0.3,
      });
      const sweepMarker = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 16), sweepMat);
      scene.add(sweepMarker);

      const ringMat = new THREE.MeshStandardMaterial({
        color: 0x0891b2,
        transparent: true,
        opacity: 0.72,
      });
      const targetRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.055, 12, 32), ringMat);
      targetRing1.rotation.x = Math.PI / 2;
      const targetRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.055, 12, 32), ringMat);
      targetRing2.rotation.x = Math.PI / 2;
      scene.add(targetRing1, targetRing2);

      let tClock = prefersReducedMotion ? 0.5 : 0;

      const applyScenario = (mode: LondonScenario, cycle: number) => {
        const pulse = Math.sin(cycle * Math.PI);
        if (mode === 'bullish-judas') {
          const specs = [
            { y: 0.1, bh: 0.5, wh: 0.85, bull: true },
            { y: -0.08, bh: 0.52, wh: 0.88, bull: false },
            { y: 0.05, bh: 0.45, wh: 0.82, bull: true },
            // London Open sweep low, then MSS + distribution up
            { y: -0.68 - pulse * 0.2, bh: 0.68, wh: 1.15, bull: false },
            { y: 0.12 + pulse * 0.18, bh: 1.05, wh: 1.35, bull: true },
            { y: 1.05 + pulse * 0.25, bh: 0.9, wh: 1.2, bull: true },
          ];
          specs.forEach((s, i) => {
            const c = candles[i];
            c.body.position.y = s.y;
            c.body.scale.y = s.bh;
            c.wick.position.y = s.y;
            c.wick.scale.y = s.wh;
            c.mat.color.setHex(s.bull ? 0x059669 : 0xe11d48);
          });
          sweepMat.color.setHex(0xd97706);
          sweepMarker.position.set(0.4, -1.15 - pulse * 0.12, 0.7);
          ringMat.color.setHex(0x059669);
          targetRing1.position.set(2.8, 0.55, 0);
          targetRing2.position.set(2.8, 1.55, 0);
        } else if (mode === 'bearish-judas') {
          const specs = [
            { y: -0.05, bh: 0.48, wh: 0.82, bull: false },
            { y: 0.12, bh: 0.5, wh: 0.86, bull: true },
            { y: -0.04, bh: 0.46, wh: 0.8, bull: false },
            // London Open sweep high, then MSS + distribution down
            { y: 0.74 + pulse * 0.2, bh: 0.68, wh: 1.15, bull: true },
            { y: -0.15 - pulse * 0.18, bh: 1.05, wh: 1.35, bull: false },
            { y: -1.02 - pulse * 0.22, bh: 0.88, wh: 1.18, bull: false },
          ];
          specs.forEach((s, i) => {
            const c = candles[i];
            c.body.position.y = s.y;
            c.body.scale.y = s.bh;
            c.wick.position.y = s.y;
            c.wick.scale.y = s.wh;
            c.mat.color.setHex(s.bull ? 0x059669 : 0xe11d48);
          });
          sweepMat.color.setHex(0xd97706);
          sweepMarker.position.set(0.4, 1.2 + pulse * 0.12, 0.7);
          ringMat.color.setHex(0xe11d48);
          targetRing1.position.set(2.8, -0.55, 0);
          targetRing2.position.set(2.8, -1.5, 0);
        } else {
          // true-breakout: acceptance holding above Asian High with zero MSS rejection
          const specs = [
            { y: -0.1, bh: 0.55, wh: 0.9, bull: true },
            { y: 0.12, bh: 0.58, wh: 0.92, bull: true },
            { y: 0.25, bh: 0.48, wh: 0.85, bull: false },
            { y: 0.78 + pulse * 0.1, bh: 0.72, wh: 0.98, bull: true },
            { y: 1.25 + pulse * 0.14, bh: 0.76, wh: 1.02, bull: true },
            { y: 1.72 + pulse * 0.16, bh: 0.74, wh: 1.0, bull: true },
          ];
          specs.forEach((s, i) => {
            const c = candles[i];
            c.body.position.y = s.y;
            c.body.scale.y = s.bh;
            c.wick.position.y = s.y;
            c.wick.scale.y = s.wh;
            c.mat.color.setHex(s.bull ? 0x059669 : 0xe11d48);
          });
          sweepMat.color.setHex(0x0891b2);
          sweepMarker.position.set(0.4, 0.78, 0.7);
          ringMat.color.setHex(0x0891b2);
          targetRing1.position.set(2.8, 1.15, 0);
          targetRing2.position.set(2.8, 2.0, 0);
        }
      };

      const tick = () => {
        if (disposed) return;
        if (playingRef.current && !prefersReducedMotion) tClock += 0.015; else if (stepRef.current > 0) { tClock += 0.45 * stepRef.current; stepRef.current = 0; }
        const cycle = (tClock * 0.36) % 1;
        applyScenario(scenarioRef.current, cycle);

        const targetCamX =
          scenarioRef.current === 'bullish-judas'
            ? -0.25
            : scenarioRef.current === 'bearish-judas'
              ? 0.25
              : 0.4;
        camera.position.x += (targetCamX - camera.position.x) * 0.06;
        camera.lookAt(0, 0.25, 0);
        scene.rotation.y = Math.sin(tClock * 0.26) * 0.13;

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
    <figure className="al-card" data-al-figure="scene">
      <div className="al-card-head">
        <div className="al-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('3D Motion Study: Asian Consolidation Cube, London Sweep & SD Target Rings')}</span>
        </div>
        {!staticOnly && (
          <div className="al-btn-row">
            <button
              type="button"
              className={`al-btn ${scenario === 'bullish-judas' ? 'is-active' : ''}`}
              onClick={() => setScenario('bullish-judas')}
            >
              {t('Bullish Judas Reversal')}
            </button>
            <button
              type="button"
              className={`al-btn ${scenario === 'bearish-judas' ? 'is-active' : ''}`}
              onClick={() => setScenario('bearish-judas')}
            >
              {t('Bearish Judas Reversal')}
            </button>
            <button
              type="button"
              className={`al-btn ${scenario === 'true-breakout' ? 'is-active' : ''}`}
              onClick={() => setScenario('true-breakout')}
            >
              {t('True Breakout Acceptance')}
            </button>
            <button type="button" className="al-btn" onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button type="button" className="al-btn" onClick={() => { setPlaying(false); stepRef.current += 1; }}><span>{t('Step')}</span></button>
            <button type="button" className="al-btn" onClick={() => setResetTick((v) => v + 1)}>
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
      </div>

      <div ref={hostRef} className="al-canvas-host" aria-label={t('3D Asian Range and London Open stage')}>
        {staticOnly && (
          <svg viewBox="0 0 640 200" className="al-svg" role="img" aria-label={t('3D Asian Range and London Open stage')}>
            <rect width="640" height="200" rx="8" fill="#0f172a" />
            <rect x="44" y="54" width="160" height="92" rx="8" fill="#059669" fillOpacity="0.32" stroke="#34d399" />
            <text x="124" y="105" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">
              {t('Bullish Judas Reversal')}
            </text>
            <rect x="240" y="54" width="160" height="92" rx="8" fill="#e11d48" fillOpacity="0.32" stroke="#fb7185" />
            <text x="320" y="105" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">
              {t('Bearish Judas Reversal')}
            </text>
            <rect x="436" y="54" width="160" height="92" rx="8" fill="#0891b2" fillOpacity="0.32" stroke="#22d3ee" />
            <text x="516" y="105" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">
              {t('True Breakout Acceptance')}
            </text>
          </svg>
        )}
      </div>
      <figcaption className="al-caption">
        {t('Synthetic 3D bar study: Indigo Asian consolidation cube precedes either an Amber sweep-and-reverse Judas Swing or Cyan breakout acceptance into projected SD target rings.')}
      </figcaption>
    </figure>
  );
};
