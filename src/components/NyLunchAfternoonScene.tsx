import React, { useEffect, useRef, useState } from 'react';
import { Box, Pause, Play, RotateCcw } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type NySceneMode = 'continuation' | 'fakeout' | 'moc-sweep';

export const NyLunchAfternoonScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<NySceneMode>('continuation');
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
      camera.position.set(0, 3.3, 8.8);
      camera.lookAt(0, 1.0, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      el.innerHTML = '';
      el.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xffffff, 0.88));
      const dir = new THREE.DirectionalLight(0xffffff, 0.92);
      dir.position.set(5, 8, 6);
      scene.add(dir);

      const grid = new THREE.GridHelper(11, 11, 0x2563eb, 0x334155);
      (grid.material as any).opacity = 0.24;
      (grid.material as any).transparent = true;
      scene.add(grid);

      // Morning expansion tower (Blue)
      const amTower = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 2.1, 0.95),
        new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 }),
      );
      amTower.position.set(-2.7, 1.05, 0);

      // Lunch 116-119 corridor slab (Amber translucent)
      const lunchBox = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.72, 1.15),
        new THREE.MeshStandardMaterial({
          color: 0xd97706,
          transparent: true,
          opacity: 0.38,
          roughness: 0.4,
        }),
      );
      lunchBox.position.set(-0.6, 1.65, 0);

      // 119 Upper boundary beam
      const upperBeam = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 0.07, 0.36),
        new THREE.MeshStandardMaterial({ color: 0x4f46e5 }),
      );
      upperBeam.position.set(0.6, 2.02, 0);

      // PM delivery probe bars
      const pmBarA = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 1.25, 0.75),
        new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.32 }),
      );
      const pmBarB = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 1.55, 0.75),
        new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.32 }),
      );

      // Late MOC volatility marker
      const mocMarker = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.45, 0.68),
        new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35 }),
      );

      scene.add(amTower, lunchBox, upperBeam, pmBarA, pmBarB, mocMarker);

      let clock = 0;
      const tick = () => {
        if (disposed) return;
        if (playingRef.current) clock += 0.016; else if (stepRef.current > 0) { clock += 0.45 * stepRef.current; stepRef.current = 0; }
        const p = reducedMotion ? 0.6 : (clock * 0.42) % 1;
        const m = modeRef.current;

        if (m === 'continuation') {
          pmBarA.position.set(1.25, 2.15 + Math.sin(p * Math.PI) * 0.3, 0);
          (pmBarA.material as any).color.setHex(0x059669);
          pmBarB.position.set(2.45, 2.45 + p * 0.85, 0);
          (pmBarB.material as any).color.setHex(0x10b981);
          mocMarker.position.set(3.45, 2.95, 0);
          mocMarker.scale.y = 0.7;
        } else if (m === 'fakeout') {
          pmBarA.position.set(1.25, 2.05 - Math.sin(p * Math.PI) * 0.45, 0);
          (pmBarA.material as any).color.setHex(0xe11d48);
          pmBarB.position.set(2.45, 1.35 - p * 0.65, 0);
          (pmBarB.material as any).color.setHex(0xe11d48);
          mocMarker.position.set(3.45, 0.9, 0);
          mocMarker.scale.y = 1.0;
        } else {
          pmBarA.position.set(1.25, 1.75 + Math.sin(clock * 2.2) * 0.25, 0);
          (pmBarA.material as any).color.setHex(0xd97706);
          pmBarB.position.set(2.45, 1.85 - Math.cos(clock * 2.0) * 0.3, 0);
          (pmBarB.material as any).color.setHex(0x4f46e5);
          mocMarker.position.set(3.45, 2.1 + Math.sin(clock * 4.5) * 0.65, 0);
          mocMarker.scale.y = 1.6 + Math.abs(Math.sin(clock * 3.5)) * 1.4;
        }

        camera.position.x = Math.sin(clock * 0.22) * 0.45;
        camera.lookAt(0.3, 1.25, 0);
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
    <figure className="ny-card" data-ny-figure="scene">
      <div className="ny-card-head">
        <div className="ny-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('Motion Study 02: 3D NY Morning-to-Afternoon Session Handoff Stage')}</span>
        </div>
        {!staticOnly && (
          <div className="ny-btn-row">
            <button
              type="button"
              className={`ny-btn ${mode === 'continuation' ? 'is-active' : ''}`}
              onClick={() => setMode('continuation')}
            >
              {t('Lunch Breakout Continuation')}
            </button>
            <button
              type="button"
              className={`ny-btn ${mode === 'fakeout' ? 'is-active' : ''}`}
              onClick={() => setMode('fakeout')}
            >
              {t('120 Wick Fakeout Reversal')}
            </button>
            <button
              type="button"
              className={`ny-btn ${mode === 'moc-sweep' ? 'is-active' : ''}`}
              onClick={() => setMode('moc-sweep')}
            >
              {t('15:50 MOC Volatility Sweep')}
            </button>
            <button
              type="button"
              className="ny-btn"
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button type="button" className="ny-btn" onClick={() => { setPlaying(false); stepRef.current += 1; }}><span>{t('Step')}</span></button>
            <button
              type="button"
              className="ny-btn"
              onClick={() => setResetTick((v) => v + 1)}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
      </div>

      <div
        ref={hostRef}
        className="ny-canvas-host"
        aria-label={t('3D New York morning, lunch, afternoon, and MOC stage')}
      >
        {staticOnly && (
          <svg
            viewBox="0 0 680 190"
            className="ny-svg"
            role="img"
            aria-label={t('3D New York morning, lunch, afternoon, and MOC stage')}
          >
            <rect width="680" height="190" rx="8" fill="#0f172a" />
            <rect x="64" y="42" width="112" height="108" rx="6" fill="#2563eb" />
            <text x="120" y="102" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">
              {t('Morning 100→120')}
            </text>
            <rect x="210" y="72" width="130" height="58" rx="6" fill="#d97706" />
            <text x="275" y="106" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">
              {t('Lunch 116–119')}
            </text>
            <rect x="374" y="34" width="112" height="116" rx="6" fill="#059669" />
            <text x="430" y="96" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">
              {t('13:30 PM Open')}
            </text>
            <rect x="518" y="48" width="98" height="102" rx="6" fill="#e11d48" />
            <text x="567" y="104" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">
              {t('15:50 MOC')}
            </text>
          </svg>
        )}
      </div>

      <figcaption className="ny-caption">
        {t('Blue: Completed morning expansion. Amber: 116–119 midday balance slab. Emerald/Crimson: 13:30 afternoon close-and-hold vs. failed wick fakeout and 15:50 MOC sweep.')}
      </figcaption>
    </figure>
  );
};
