import React, { useEffect, useRef, useState } from 'react';
import { Box, Pause, Play, RotateCcw } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type ComparisonScenario = 'ob-fvg-nest' | 'breaker-flip' | 'ifvg-reversal';

export const PdArraysComparedScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const [scenario, setScenario] = useState<ComparisonScenario>('ob-fvg-nest');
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
      const h = 285;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
      camera.position.set(0, 2.9, 8.6);
      camera.lookAt(0, 0.5, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      el.innerHTML = '';
      el.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xffffff, 0.88));
      const keyLight = new THREE.DirectionalLight(0xffffff, 0.95);
      keyLight.position.set(4, 9, 6);
      scene.add(keyLight);

      const grid = new THREE.GridHelper(11, 12, 0x4f46e5, 0x334155);
      (grid.material as any).opacity = 0.22;
      (grid.material as any).transparent = true;
      grid.position.y = -1.2;
      scene.add(grid);

      // 5 3D candles (body + thin wick)
      const candleMeshes: Array<{ body: any; wick: any; mat: any }> = [];
      for (let i = 0; i < 5; i++) {
        const mat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.35 });
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1, 0.48), mat);
        const wick = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 1, 0.08),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.5 }),
        );
        body.position.x = -2.4 + i * 1.2;
        wick.position.x = -2.4 + i * 1.2;
        scene.add(body, wick);
        candleMeshes.push({ body, wick, mat });
      }

      // Primary PD zone slab + secondary overlap/flipped slab
      const zoneAMat = new THREE.MeshStandardMaterial({
        color: 0x059669,
        transparent: true,
        opacity: 0.24,
        roughness: 0.4,
      });
      const zoneA = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.72, 1.35), zoneAMat);

      const zoneBMat = new THREE.MeshStandardMaterial({
        color: 0x4f46e5,
        transparent: true,
        opacity: 0.26,
        roughness: 0.4,
      });
      const zoneB = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.55, 1.42), zoneBMat);

      const probeMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        emissive: 0xb45309,
        emissiveIntensity: 0.25,
      });
      const probeSphere = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 16), probeMat);
      scene.add(zoneA, zoneB, probeSphere);

      let tClock = prefersReducedMotion ? 0.5 : 0;

      const applyScenario = (mode: ComparisonScenario, cycle: number) => {
        if (mode === 'ob-fvg-nest') {
          // C0 bearish OB, C1-C3 bullish impulse with FVG, C4 retest into OB/FVG nest
          const specs = [
            { y: -0.35, bh: 0.7, wh: 1.15, bull: false },
            { y: 0.15, bh: 0.85, wh: 1.2, bull: true },
            { y: 0.9, bh: 1.35, wh: 1.65, bull: true },
            { y: 1.55, bh: 0.65, wh: 1.0, bull: true },
            { y: 0.75 - Math.sin(cycle * Math.PI) * 0.72, bh: 0.6, wh: 1.05, bull: cycle > 0.55 },
          ];
          specs.forEach((s, idx) => {
            const c = candleMeshes[idx];
            c.body.position.y = s.y;
            c.body.scale.y = s.bh;
            c.wick.position.y = s.y;
            c.wick.scale.y = s.wh;
            c.mat.color.setHex(s.bull ? 0x059669 : 0xe11d48);
          });
          zoneAMat.color.setHex(0x059669);
          zoneA.position.set(0.2, -0.35, 0);
          zoneBMat.color.setHex(0x4f46e5);
          zoneB.position.set(1.0, 0.45, 0);
          probeSphere.position.set(2.4, 0.45 - Math.sin(cycle * Math.PI) * 0.65, 0.85);
        } else if (mode === 'breaker-flip') {
          // C0-C1 sweep & bearish OB, C2-C3 displacement breaks OB up -> amber Breaker + FVG overlap
          const flipped = cycle > 0.38;
          const specs = [
            { y: 0.35, bh: 0.65, wh: 1.05, bull: true },
            { y: -0.55, bh: 0.9, wh: 1.35, bull: false },
            { y: 0.4, bh: 1.35, wh: 1.65, bull: true },
            { y: 1.3, bh: 0.8, wh: 1.1, bull: true },
            { y: flipped ? 0.55 + Math.sin(cycle * Math.PI) * 0.5 : 0.95, bh: 0.65, wh: 1.1, bull: flipped },
          ];
          specs.forEach((s, idx) => {
            const c = candleMeshes[idx];
            c.body.position.y = s.y;
            c.body.scale.y = s.bh;
            c.wick.position.y = s.y;
            c.wick.scale.y = s.wh;
            c.mat.color.setHex(s.bull ? 0x059669 : 0xe11d48);
          });
          zoneAMat.color.setHex(flipped ? 0xd97706 : 0xe11d48);
          zoneA.position.set(0.1, 0.35, 0);
          zoneBMat.color.setHex(0x4f46e5);
          zoneB.position.set(1.0, 0.55, 0);
          probeSphere.position.set(2.4, flipped ? 0.42 : 1.05, 0.85);
        } else {
          // ifvg-reversal: prior bearish FVG gets body-closed upward -> cyan IFVG
          const inverted = cycle > 0.42;
          const specs = [
            { y: 0.95, bh: 0.7, wh: 1.0, bull: false },
            { y: 0.15, bh: 1.15, wh: 1.45, bull: false },
            { y: -0.55, bh: 0.65, wh: 1.0, bull: false },
            { y: 0.35, bh: 1.4, wh: 1.7, bull: true },
            { y: inverted ? 0.45 + Math.cos(cycle * Math.PI) * -0.35 : 0.85, bh: 0.62, wh: 1.0, bull: true },
          ];
          specs.forEach((s, idx) => {
            const c = candleMeshes[idx];
            c.body.position.y = s.y;
            c.body.scale.y = s.bh;
            c.wick.position.y = s.y;
            c.wick.scale.y = s.wh;
            c.mat.color.setHex(s.bull ? 0x059669 : 0xe11d48);
          });
          zoneAMat.color.setHex(inverted ? 0x0891b2 : 0xe11d48);
          zoneA.position.set(0.3, 0.18, 0);
          zoneBMat.color.setHex(0x0891b2);
          zoneB.position.set(1.2, 0.18, 0);
          probeSphere.position.set(2.4, inverted ? 0.22 : -0.35, 0.85);
        }
      };

      const tick = () => {
        if (disposed) return;
        if (playingRef.current && !prefersReducedMotion) tClock += 0.015; else if (stepRef.current > 0) { tClock += 0.45 * stepRef.current; stepRef.current = 0; }
        const cycle = (tClock * 0.36) % 1;
        applyScenario(scenarioRef.current, cycle);

        const targetCamX =
          scenarioRef.current === 'ob-fvg-nest' ? -0.35 : scenarioRef.current === 'breaker-flip' ? 0.35 : 0.15;
        camera.position.x += (targetCamX - camera.position.x) * 0.06;
        camera.lookAt(0, 0.35, 0);
        scene.rotation.y = Math.sin(tClock * 0.28) * 0.14;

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
    <figure className="pac-card" data-pac-figure="scene">
      <div className="pac-card-head">
        <div className="pac-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('3D Motion Study: OB+FVG Nest vs. Breaker Flip vs. IFVG Reversal')}</span>
        </div>
        {!staticOnly && (
          <div className="pac-btn-row">
            <button
              type="button"
              className={`pac-btn ${scenario === 'ob-fvg-nest' ? 'is-active' : ''}`}
              onClick={() => setScenario('ob-fvg-nest')}
            >
              {t('OB + FVG Nest')}
            </button>
            <button
              type="button"
              className={`pac-btn ${scenario === 'breaker-flip' ? 'is-active' : ''}`}
              onClick={() => setScenario('breaker-flip')}
            >
              {t('Breaker Flip')}
            </button>
            <button
              type="button"
              className={`pac-btn ${scenario === 'ifvg-reversal' ? 'is-active' : ''}`}
              onClick={() => setScenario('ifvg-reversal')}
            >
              {t('IFVG Reversal')}
            </button>
            <button type="button" className="pac-btn" onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button type="button" className="pac-btn" onClick={() => { setPlaying(false); stepRef.current += 1; }}><span>{t('Step')}</span></button>
            <button type="button" className="pac-btn" onClick={() => setResetTick((v) => v + 1)}>
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
      </div>

      <div ref={hostRef} className="pac-canvas-host" aria-label={t('3D PD array comparison stage')}>
        {staticOnly && (
          <svg viewBox="0 0 640 200" className="pac-svg" role="img" aria-label={t('3D PD array comparison stage')}>
            <rect width="640" height="200" rx="8" fill="#0f172a" />
            <rect x="44" y="54" width="160" height="92" rx="8" fill="#059669" fillOpacity="0.32" stroke="#34d399" />
            <text x="124" y="105" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">
              {t('OB + FVG Nest')}
            </text>
            <rect x="240" y="54" width="160" height="92" rx="8" fill="#d97706" fillOpacity="0.32" stroke="#fbbf24" />
            <text x="320" y="105" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">
              {t('Breaker Flip')}
            </text>
            <rect x="436" y="54" width="160" height="92" rx="8" fill="#0891b2" fillOpacity="0.32" stroke="#22d3ee" />
            <text x="516" y="105" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">
              {t('IFVG Reversal')}
            </text>
          </svg>
        )}
      </div>
      <figcaption className="pac-caption">
        {t('Synthetic 3D bar study: switch scenarios to inspect how intact continuation zones (Emerald OB + Indigo FVG) contrast with invalidated zones that flip into Amber Breakers or Cyan IFVGs.')}
      </figcaption>
    </figure>
  );
};
