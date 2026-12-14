import React, { useEffect, useRef, useState } from 'react';
import { Box, Play, RotateCcw } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type FeedMode = 'normal' | 'spread' | 'rollover';

export const FeedDifferencesScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<FeedMode>('normal');
  const [playing, setPlaying] = useState(true);
  const [resetTick, setResetTick] = useState(0);
  const modeRef = useRef(mode);
  const playingRef = useRef(playing);
  const stepRef = useRef(0);
  modeRef.current = mode;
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
      camera.lookAt(0, 0.9, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      el.innerHTML = '';
      el.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xffffff, 0.85));
      const dir = new THREE.DirectionalLight(0xffffff, 0.9);
      dir.position.set(5, 8, 6);
      scene.add(dir);

      const grid = new THREE.GridHelper(10, 10, 0x2563eb, 0x334155);
      (grid.material as any).opacity = 0.25;
      (grid.material as any).transparent = true;
      scene.add(grid);

      const futuresTower = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 2.2, 1.1),
        new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 }),
      );
      const spotTower = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 1.8, 1.1),
        new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.35 }),
      );
      const cfdTower = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 1.8, 1.1),
        new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.35 }),
      );
      const spreadBand = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.25, 1.3),
        new THREE.MeshStandardMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.45 }),
      );
      scene.add(futuresTower, spotTower, cfdTower, spreadBand);

      let clock = 0;
      const tick = () => {
        if (disposed) return;
        if (playingRef.current) clock += 0.016; else if (stepRef.current > 0) { clock += 0.45 * stepRef.current; stepRef.current = 0; }
        const m = modeRef.current;

        futuresTower.position.set(-2.1, 1.1, 0);
        spotTower.position.set(0, 0.9, 0);
        cfdTower.position.set(2.1, 0.9, 0);

        if (m === 'normal') {
          futuresTower.scale.y = 1.1;
          spotTower.scale.y = 0.95;
          cfdTower.scale.y = 0.95;
          spreadBand.scale.y = 0.7;
          spreadBand.position.set(2.1, 1.85, 0);
        } else if (m === 'spread') {
          const pulse = 1 + Math.abs(Math.sin(clock * 2)) * 1.8;
          spreadBand.scale.y = pulse;
          spreadBand.position.set(2.1, 1.85 + pulse * 0.14, 0);
        } else {
          futuresTower.scale.y = 1.1 + Math.abs(Math.sin(clock * 1.4)) * 0.45;
          futuresTower.position.y = futuresTower.scale.y;
          spreadBand.scale.y = 0.7;
          spreadBand.position.set(2.1, 1.85, 0);
        }

        scene.rotation.y = Math.sin(clock * 0.25) * 0.16;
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
    <figure className="fd-card" data-fd-figure="scene">
      <div className="fd-card-head">
        <div className="fd-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('3D Three-Feed Comparison Tower')}</span>
        </div>
        {!staticOnly && (
          <div className="fd-btn-row">
            <button type="button" className={`fd-btn ${mode === 'normal' ? 'is-active' : ''}`} onClick={() => setMode('normal')}>
              {t('Basis Offset')}
            </button>
            <button type="button" className={`fd-btn ${mode === 'spread' ? 'is-active' : ''}`} onClick={() => setMode('spread')}>
              {t('Spread Spike')}
            </button>
            <button type="button" className={`fd-btn ${mode === 'rollover' ? 'is-active' : ''}`} onClick={() => setMode('rollover')}>
              {t('Quarterly Rollover')}
            </button>
            <button type="button" className="fd-btn" onClick={() => setPlaying((p) => !p)}>
              <Play size={13} aria-hidden="true" />
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button type="button" className="fd-btn" onClick={() => { setPlaying(false); stepRef.current += 1; }}><span>{t('Step')}</span></button>
            <button type="button" className="fd-btn" onClick={() => setResetTick((v) => v + 1)}>
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
      </div>
      <div ref={hostRef} className="fd-canvas-host" aria-label={t('3D three-feed comparison tower')}>
        {staticOnly && (
          <svg viewBox="0 0 640 200" className="fd-svg" role="img" aria-label={t('3D three-feed comparison tower')}>
            <rect width="640" height="200" rx="8" fill="#0f172a" />
            <rect x="120" y="45" width="90" height="115" rx="6" fill="#2563eb" />
            <text x="165" y="108" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">Futures</text>
            <rect x="275" y="65" width="90" height="95" rx="6" fill="#059669" />
            <text x="320" y="116" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">Spot FX</text>
            <rect x="430" y="65" width="90" height="95" rx="6" fill="#ea580c" />
            <text x="475" y="116" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">OTC CFD</text>
          </svg>
        )}
      </div>
      <figcaption className="fd-caption">
        {t('Blue: Centralized Futures (includes basis). Emerald: Spot FX. Orange: OTC CFD with variable spread band (crimson) on top.')}
      </figcaption>
    </figure>
  );
};
