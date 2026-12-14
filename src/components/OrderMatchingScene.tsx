import React, { useEffect, useRef, useState } from 'react';
import { Box, Play, RotateCcw } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type MatchingScenario = 'fifo' | 'prorata' | 'amend';

export const OrderMatchingScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const [scenario, setScenario] = useState<MatchingScenario>('fifo');
  const [playing, setPlaying] = useState(true);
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
      const h = 280;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
      camera.position.set(0, 3.8, 8.2);
      camera.lookAt(0, 0.6, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      el.innerHTML = '';
      el.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xffffff, 0.85));
      const dir = new THREE.DirectionalLight(0xffffff, 0.9);
      dir.position.set(5, 8, 6);
      scene.add(dir);

      const grid = new THREE.GridHelper(10, 10, 0x4f46e5, 0x334155);
      (grid.material as any).opacity = 0.25;
      (grid.material as any).transparent = true;
      scene.add(grid);

      // Resting Order A (Indigo), Order B (Cyan), Order C (Teal)
      const orderAMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 1.4, 1.1),
        new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.35 }),
      );
      const orderBMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 2.2, 1.1),
        new THREE.MeshStandardMaterial({ color: 0x0891b2, roughness: 0.35 }),
      );
      const orderCMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 1.0, 1.1),
        new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.35 }),
      );
      const aggressorMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.95, 0.95),
        new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xbe123c, emissiveIntensity: 0.25 }),
      );
      scene.add(orderAMesh, orderBMesh, orderCMesh, aggressorMesh);

      let tClock = 0;
      const tick = () => {
        if (disposed) return;
        if (playingRef.current) tClock += 0.016; else if (stepRef.current > 0) { tClock += 0.45 * stepRef.current; stepRef.current = 0; }
        const cycle = (tClock * 0.42) % 1;
        const mode = scenarioRef.current;

        if (mode === 'fifo') {
          orderAMesh.position.set(-1.9, 0.7, 0);
          orderBMesh.position.set(0.0, 1.1, 0);
          orderCMesh.position.set(1.9, 0.5, 0);
          orderAMesh.scale.y = cycle > 0.35 ? 0.18 : 1;
          orderBMesh.scale.y = cycle > 0.65 ? 0.55 : 1;
          orderCMesh.scale.y = 1;
          aggressorMesh.position.set(-3.4 + cycle * 4.2, 1.85 - Math.sin(cycle * Math.PI) * 0.6, 0);
        } else if (mode === 'prorata') {
          orderAMesh.position.set(-1.9, 0.7, 0);
          orderBMesh.position.set(0.0, 1.1, 0);
          orderCMesh.position.set(1.9, 0.5, 0);
          const shrink = cycle > 0.4 ? 0.62 : 1;
          orderAMesh.scale.y = shrink;
          orderBMesh.scale.y = shrink;
          orderCMesh.scale.y = shrink;
          aggressorMesh.position.set(0, 3.1 - cycle * 1.4, 0);
        } else {
          // Amend size up -> Order A moves to back of queue
          const shifted = cycle > 0.3;
          orderAMesh.position.set(shifted ? 2.1 : -1.9, 0.7, 0);
          orderBMesh.position.set(shifted ? -1.9 : 0.0, 1.1, 0);
          orderCMesh.position.set(shifted ? 0.1 : 1.9, 0.5, 0);
          orderAMesh.scale.y = 1.25;
          orderBMesh.scale.y = cycle > 0.65 ? 0.45 : 1;
          orderCMesh.scale.y = 1;
          aggressorMesh.position.set(-3.2 + cycle * 2.1, 1.8, 0);
        }

        scene.rotation.y = Math.sin(tClock * 0.25) * 0.16;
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
    <figure className="om-card" data-om-figure="scene">
      <div className="om-card-head">
        <div className="om-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('3D Matching Engine Queue Visualizer')}</span>
        </div>
        {!staticOnly && (
          <div className="om-btn-row">
            <button type="button" className={`om-btn ${scenario === 'fifo' ? 'is-active' : ''}`} onClick={() => setScenario('fifo')}>
              {t('FIFO Queue')}
            </button>
            <button type="button" className={`om-btn ${scenario === 'prorata' ? 'is-active' : ''}`} onClick={() => setScenario('prorata')}>
              {t('Pro-Rata Split')}
            </button>
            <button type="button" className={`om-btn ${scenario === 'amend' ? 'is-active' : ''}`} onClick={() => setScenario('amend')}>
              {t('Amend Reset')}
            </button>
            <button type="button" className="om-btn" onClick={() => setPlaying((p) => !p)}>
              <Play size={13} aria-hidden="true" />
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button type="button" className="om-btn" onClick={() => { setPlaying(false); stepRef.current += 1; }}><span>{t('Step')}</span></button>
            <button type="button" className="om-btn" onClick={() => setResetTick((v) => v + 1)}>
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
      </div>
      <div ref={hostRef} className="om-canvas-host" aria-label={t('3D matching engine queue model')}>
        {staticOnly && (
          <svg viewBox="0 0 640 200" className="om-svg" role="img" aria-label={t('3D matching engine queue model')}>
            <rect width="640" height="200" rx="8" fill="#0f172a" />
            <rect x="90" y="75" width="90" height="80" rx="6" fill="#4f46e5" />
            <text x="135" y="120" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">Order A (20)</text>
            <rect x="240" y="45" width="130" height="110" rx="6" fill="#0891b2" />
            <text x="305" y="105" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">Order B (80)</text>
            <rect x="440" y="95" width="85" height="60" rx="6" fill="#059669" />
            <text x="482" y="130" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">Order C</text>
          </svg>
        )}
      </div>
      <figcaption className="om-caption">
        {t('Red cube: incoming marketable order. Indigo/Cyan/Emerald blocks: resting limit orders competing by arrival time (FIFO), size weight (Pro-Rata), or queue-reset rules.')}
      </figcaption>
    </figure>
  );
};