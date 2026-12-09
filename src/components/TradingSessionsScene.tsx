import React, { useEffect, useRef, useState } from 'react';
import { Box, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type SessionRegime = 'london-ny-overlap' | 'asian-range' | 'cme-break';

export const TradingSessionsScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const [regime, setRegime] = useState<SessionRegime>('london-ny-overlap');
  const [playing, setPlaying] = useState(true);
  const [resetTick, setResetTick] = useState(0);
  const regimeRef = useRef(regime);
  const playingRef = useRef(playing);
  regimeRef.current = regime;
  playingRef.current = playing;

  useEffect(() => {
    if (staticOnly || !hostRef.current) return;
    let disposed = false;
    let raf = 0;
    let renderer: any = null;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setPlaying(false);
      playingRef.current = false;
    }

    (async () => {
      const THREE = await import('three');
      if (disposed || !hostRef.current) return;
      const el = hostRef.current;
      const w = el.clientWidth || 640;
      const h = 280;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
      camera.position.set(0, 3.4, 8.8);
      camera.lookAt(0, 1.0, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      el.innerHTML = '';
      el.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xffffff, 0.9));
      const dir = new THREE.DirectionalLight(0xffffff, 0.95);
      dir.position.set(4, 9, 6);
      scene.add(dir);

      const grid = new THREE.GridHelper(11, 11, 0x4f46e5, 0x334155);
      (grid.material as any).opacity = 0.22;
      (grid.material as any).transparent = true;
      scene.add(grid);

      // 4 Regional session liquidity columns along X-axis: Asia, London, NY Overlap, CME Break
      const asiaCol = new THREE.Mesh(
        new THREE.BoxGeometry(1.25, 0.9, 1.1),
        new THREE.MeshStandardMaterial({ color: 0x0891b2, roughness: 0.35 }),
      );
      asiaCol.position.set(-3.0, 0.45, 0);

      const londonCol = new THREE.Mesh(
        new THREE.BoxGeometry(1.25, 1.85, 1.1),
        new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.35 }),
      );
      londonCol.position.set(-1.0, 0.92, 0);

      const nyOverlapCol = new THREE.Mesh(
        new THREE.BoxGeometry(1.45, 2.85, 1.25),
        new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.3 }),
      );
      nyOverlapCol.position.set(1.05, 1.42, 0);

      const breakCol = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.35, 1.0),
        new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.4 }),
      );
      breakCol.position.set(3.05, 0.18, 0);

      // Translucent active observation window slab
      const windowSlab = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 3.3, 1.8),
        new THREE.MeshStandardMaterial({
          color: 0xd97706,
          transparent: true,
          opacity: 0.24,
          roughness: 0.4,
        }),
      );
      windowSlab.position.set(1.05, 1.65, 0);

      // Animated liquidity pulse sphere moving across active window
      const pulse = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 24, 24),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.45 }),
      );

      scene.add(asiaCol, londonCol, nyOverlapCol, breakCol, windowSlab, pulse);

      let clock = 0;
      const tick = () => {
        if (disposed) return;
        if (playingRef.current) clock += 0.016;
        const p = reducedMotion ? 0.5 : (clock * 0.45) % 1;
        const mode = regimeRef.current;

        if (mode === 'london-ny-overlap') {
          windowSlab.position.x = 1.05;
          nyOverlapCol.scale.y = 1 + Math.sin(clock * 2.2) * 0.06;
          asiaCol.scale.y = 1;
          breakCol.scale.y = 1;
          pulse.position.set(0.35 + p * 1.4, 2.95 + Math.sin(p * Math.PI) * 0.35, 0);
          camera.position.set(0.2 + Math.sin(clock * 0.22) * 0.45, 3.35, 8.7);
        } else if (mode === 'asian-range') {
          windowSlab.position.x = -3.0;
          asiaCol.scale.y = 1 + Math.sin(clock * 1.8) * 0.08;
          nyOverlapCol.scale.y = 0.72;
          breakCol.scale.y = 1;
          pulse.position.set(-3.55 + p * 1.1, 1.2 + Math.sin(p * Math.PI * 2) * 0.14, 0);
          camera.position.set(-1.1 + Math.sin(clock * 0.22) * 0.4, 3.1, 8.5);
        } else {
          // cme-break
          windowSlab.position.x = 3.05;
          breakCol.scale.y = 0.7 + Math.sin(clock * 2.0) * 0.15;
          nyOverlapCol.scale.y = 0.8;
          pulse.position.set(2.55 + p * 1.0, 0.75 + Math.sin(p * Math.PI) * 0.1, 0);
          camera.position.set(1.2 + Math.sin(clock * 0.2) * 0.35, 3.0, 8.4);
        }

        camera.lookAt(0, 1.15, 0);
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
    <figure className="sess-card" data-sess-figure="scene">
      <div className="sess-card-head">
        <div className="sess-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('3D Session Liquidity Depth: Asia vs. London–NY Overlap vs. CME 17:00 Break')}</span>
        </div>
        {!staticOnly && (
          <div className="sess-btn-row">
            <button
              type="button"
              className={`sess-btn ${regime === 'london-ny-overlap' ? 'is-active' : ''}`}
              onClick={() => setRegime('london-ny-overlap')}
            >
              {t('London–NY Peak')}
            </button>
            <button
              type="button"
              className={`sess-btn ${regime === 'asian-range' ? 'is-active' : ''}`}
              onClick={() => setRegime('asian-range')}
            >
              {t('Asian Range')}
            </button>
            <button
              type="button"
              className={`sess-btn ${regime === 'cme-break' ? 'is-active' : ''}`}
              onClick={() => setRegime('cme-break')}
            >
              {t('CME 17:00 Break')}
            </button>
            <button type="button" className="sess-btn" onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button
              type="button"
              className="sess-btn"
              onClick={() => {
                setPlaying(false);
                setRegime((r) =>
                  r === 'london-ny-overlap' ? 'asian-range' : r === 'asian-range' ? 'cme-break' : 'london-ny-overlap',
                );
              }}
            >
              <SkipForward size={13} aria-hidden="true" />
              <span>{t('Step')}</span>
            </button>
            <button type="button" className="sess-btn" onClick={() => setResetTick((v) => v + 1)}>
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
      </div>

      <div ref={hostRef} className="sess-canvas-host" aria-label={t('Interactive 3D session liquidity depth model')}>
        {staticOnly && (
          <svg viewBox="0 0 640 205" className="sess-svg" role="img" aria-label={t('Interactive 3D session liquidity depth model')}>
            <rect width="640" height="205" rx="8" fill="#0f172a" />
            <rect x="75" y="122" width="84" height="48" rx="4" fill="#0891b2" />
            <rect x="205" y="88" width="84" height="82" rx="4" fill="#059669" />
            <rect x="335" y="42" width="96" height="128" rx="4" fill="#4f46e5" />
            <rect x="480" y="148" width="76" height="22" rx="4" fill="#e11d48" />
            <rect x="322" y="28" width="122" height="150" rx="6" fill="#d9770624" stroke="#fbbf24" strokeDasharray="5 4" />
            <circle cx="383" cy="36" r="6" fill="#fbbf24" />
            <text x="117" y="188" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" className="mono">Asia</text>
            <text x="247" y="188" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" className="mono">London</text>
            <text x="383" y="188" textAnchor="middle" fill="#e2e8f0" fontSize="10.5" fontWeight="700" className="mono">LON–NY Peak</text>
            <text x="518" y="188" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" className="mono">17:00 Break</text>
          </svg>
        )}
      </div>

      <figcaption className="sess-caption">
        {t('Synthetic 3D liquidity depth model: cyan marks Asian consolidation, emerald marks London open, indigo shows peak London–NY overlap depth, and crimson marks the 17:00 ET break.')}
      </figcaption>
    </figure>
  );
};
