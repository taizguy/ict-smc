import React, { useEffect, useRef, useState } from 'react';
import { Box, Play, RotateCcw } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type DisplacementScenario = 'bullish' | 'bearish' | 'drift';

export const DisplacementScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const [scenario, setScenario] = useState<DisplacementScenario>('bullish');
  const [playing, setPlaying] = useState(true);
  const [resetTick, setResetTick] = useState(0);
  const scenarioRef = useRef(scenario);
  const playingRef = useRef(playing);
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
      const h = 280;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
      camera.position.set(0, 3.6, 8.2);
      camera.lookAt(0, 0.8, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      el.innerHTML = '';
      el.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xffffff, 0.85));
      const dir = new THREE.DirectionalLight(0xffffff, 0.9);
      dir.position.set(5, 8, 6);
      scene.add(dir);

      const grid = new THREE.GridHelper(10, 10, 0x059669, 0x334155);
      (grid.material as any).opacity = 0.25;
      (grid.material as any).transparent = true;
      scene.add(grid);

      const c1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 1.0, 0.9),
        new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.4 }),
      );
      const c2 = new THREE.Mesh(
        new THREE.BoxGeometry(1.05, 2.8, 1.05),
        new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.3 }),
      );
      const c3 = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 1.1, 0.9),
        new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.35 }),
      );
      const fvgBand = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 0.85, 0.35),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.35 }),
      );
      scene.add(c1, c2, c3, fvgBand);

      let clock = 0;
      const tick = () => {
        if (disposed) return;
        if (playingRef.current) clock += 0.016;
        const p = Math.min(1, ((clock * 0.4) % 1) * 1.25);
        const mode = scenarioRef.current;

        if (mode === 'bullish') {
          (c2.material as any).color.setHex(0x059669);
          (c3.material as any).color.setHex(0x10b981);
          c1.position.set(-1.8, 0.5, 0);
          c2.scale.y = 0.3 + p * 0.7;
          c2.position.set(0, 0.6 + p * 1.1, 0);
          c3.position.set(1.8, 2.35, 0);
          fvgBand.visible = true;
          fvgBand.position.set(0.4, 1.45, -0.45);
        } else if (mode === 'bearish') {
          (c2.material as any).color.setHex(0xe11d48);
          (c3.material as any).color.setHex(0xf43f5e);
          c1.position.set(-1.8, 2.4, 0);
          c2.scale.y = 0.3 + p * 0.7;
          c2.position.set(0, 2.3 - p * 1.0, 0);
          c3.position.set(1.8, 0.6, 0);
          fvgBand.visible = true;
          fvgBand.position.set(0.4, 1.5, -0.45);
        } else {
          (c2.material as any).color.setHex(0x64748b);
          (c3.material as any).color.setHex(0x94a3b8);
          c1.position.set(-1.8, 0.8, 0);
          c2.scale.y = 0.45;
          c2.position.set(0, 1.05 + Math.sin(clock * 2) * 0.1, 0);
          c3.position.set(1.8, 1.25, 0);
          fvgBand.visible = false;
        }

        scene.rotation.y = Math.sin(clock * 0.28) * 0.18;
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
    <figure className="dc-card" data-dc-figure="scene">
      <div className="dc-card-head">
        <div className="dc-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('3D Displacement Expansion Prism')}</span>
        </div>
        {!staticOnly && (
          <div className="dc-btn-row">
            <button type="button" className={`dc-btn ${scenario === 'bullish' ? 'is-active' : ''}`} onClick={() => setScenario('bullish')}>
              {t('Bullish Displacement')}
            </button>
            <button type="button" className={`dc-btn ${scenario === 'bearish' ? 'is-active' : ''}`} onClick={() => setScenario('bearish')}>
              {t('Bearish Displacement')}
            </button>
            <button type="button" className={`dc-btn ${scenario === 'drift' ? 'is-active' : ''}`} onClick={() => setScenario('drift')}>
              {t('Weak Wicky Drift')}
            </button>
            <button type="button" className="dc-btn" onClick={() => setPlaying((p) => !p)}>
              <Play size={13} aria-hidden="true" />
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button type="button" className="dc-btn" onClick={() => setResetTick((v) => v + 1)}>
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
      </div>
      <div ref={hostRef} className="dc-canvas-host" aria-label={t('3D displacement expansion model')}>
        {staticOnly && (
          <svg viewBox="0 0 640 200" className="dc-svg" role="img" aria-label={t('3D displacement expansion model')}>
            <rect width="640" height="200" rx="8" fill="#0f172a" />
            <rect x="130" y="110" width="56" height="55" rx="4" fill="#64748b" />
            <rect x="280" y="40" width="66" height="120" rx="4" fill="#059669" />
            <rect x="440" y="30" width="56" height="50" rx="4" fill="#10b981" />
            <rect x="186" y="80" width="254" height="30" fill="#f59e0b44" stroke="#f59e0b" />
          </svg>
        )}
      </div>
      <figcaption className="dc-caption">
        {t('Compare energetic one-sided displacement leaving an unmitigated amber Fair Value Gap against slow, overlapping drift candles.')}
      </figcaption>
    </figure>
  );
};
