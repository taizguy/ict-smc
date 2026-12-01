import React, { useEffect, useRef, useState } from 'react';
import { Box, Pause, Play, RotateCcw } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type TdaMode = 'aligned-discount' | 'continued-discount' | 'counter-htf';

export const TopDownAnalysisScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<TdaMode>('aligned-discount');
  const [playing, setPlaying] = useState(true);
  const [resetTick, setResetTick] = useState(0);
  const modeRef = useRef(mode);
  const playingRef = useRef(playing);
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
      camera.position.set(0.3, 3.2, 8.8);
      camera.lookAt(0, 1.2, 0);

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

      // 3D Nested Timeframe Slabs: HTF Range (back), 4H Bridge (middle), 5m Execution (front)
      const htfSlab = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 2.8, 0.4),
        new THREE.MeshStandardMaterial({ color: 0x4f46e5, transparent: true, opacity: 0.18, roughness: 0.4 }),
      );
      htfSlab.position.set(0, 1.5, -1.6);

      const eqBeam = new THREE.Mesh(
        new THREE.BoxGeometry(6.9, 0.08, 0.46),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3 }),
      );
      eqBeam.position.set(0, 1.5, -1.6);

      const midBridge = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, 1.1, 0.55),
        new THREE.MeshStandardMaterial({ color: 0x0891b2, transparent: true, opacity: 0.25, roughness: 0.35 }),
      );
      midBridge.position.set(-0.5, 0.85, -0.4);

      // Physical 3D Candlesticks on the execution track
      const candles: any[] = [];
      const candleSpecs = [
        { x: -2.2, y: 1.2, h: 0.7, c: 0xe11d48 },
        { x: -1.4, y: 0.7, h: 0.8, c: 0xe11d48 },
        { x: -0.6, y: 0.48, h: 0.5, c: 0xe11d48 }, // Discount sweep candle
        { x: 0.2, y: 1.05, h: 0.95, c: 0x059669 }, // MSS displacement
        { x: 1.0, y: 0.92, h: 0.4, c: 0x0891b2 }, // FVG retrace
        { x: 1.8, y: 1.7, h: 1.1, c: 0x059669 },
        { x: 2.6, y: 2.35, h: 0.85, c: 0x059669 },
      ];
      candleSpecs.forEach((sp) => {
        const grp = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(0.42, sp.h, 0.42),
          new THREE.MeshStandardMaterial({ color: sp.c, roughness: 0.35 }),
        );
        const wick = new THREE.Mesh(
          new THREE.CylinderGeometry(0.035, 0.035, sp.h + 0.55, 8),
          new THREE.MeshStandardMaterial({ color: sp.c, roughness: 0.4 }),
        );
        grp.add(body, wick);
        grp.position.set(sp.x, sp.y, 0.8);
        scene.add(grp);
        candles.push({ grp, baseY: sp.y, body });
      });

      const marker = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 20, 20),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.4 }),
      );
      scene.add(htfSlab, eqBeam, midBridge, marker);

      let clock = 0;
      const tick = () => {
        if (disposed) return;
        if (playingRef.current) clock += 0.016;
        const p = reducedMotion ? 0.5 : (clock * 0.4) % 1;
        const m = modeRef.current;

        if (m === 'aligned-discount') {
          candles[4].grp.position.y = 0.92;
          candles[5].grp.position.y = 1.7;
          candles[6].grp.position.y = 2.35;
          (candles[5].body.material as any).color.setHex(0x059669);
          (candles[6].body.material as any).color.setHex(0x059669);
          marker.position.set(-2.2 + p * 4.8, 0.55 + Math.sin(p * Math.PI) * 1.65, 0.8);
          camera.position.set(0.25 + Math.sin(clock * 0.22) * 0.45, 3.15, 8.7);
        } else if (m === 'continued-discount') {
          candles[4].grp.position.y = 0.65;
          candles[5].grp.position.y = 0.42;
          candles[6].grp.position.y = 0.22;
          (candles[5].body.material as any).color.setHex(0xe11d48);
          (candles[6].body.material as any).color.setHex(0xe11d48);
          marker.position.set(-1.4 + p * 4.0, 1.0 - p * 0.78, 0.8);
          camera.position.set(-0.35 + Math.sin(clock * 0.2) * 0.35, 2.75, 8.4);
        } else {
          candles[4].grp.position.y = 1.15;
          candles[5].grp.position.y = 1.48;
          candles[6].grp.position.y = 1.18;
          (candles[5].body.material as any).color.setHex(0x0891b2);
          (candles[6].body.material as any).color.setHex(0xe11d48);
          marker.position.set(-0.6 + p * 3.2, 0.55 + Math.sin(p * Math.PI) * 1.0, 0.8);
          camera.position.set(0.0, 2.6, 7.6);
        }

        camera.lookAt(0, 1.2, 0);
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
    <figure className="tda-card" data-tda-figure="scene">
      <div className="tda-card-head">
        <div className="tda-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('3D Nested Timeframe Stack (Synthetic Geometry)')}</span>
        </div>
        <span className="tda-badge">{t('Motion Study 02')}</span>
      </div>
      <div className="tda-btn-row" style={{ marginBottom: '0.75rem' }}>
        <button
          type="button"
          className={`tda-btn ${mode === 'aligned-discount' ? 'is-active' : ''}`}
          onClick={() => setMode('aligned-discount')}
        >
          {t('Aligned Discount → ERL')}
        </button>
        <button
          type="button"
          className={`tda-btn ${mode === 'continued-discount' ? 'is-active' : ''}`}
          onClick={() => setMode('continued-discount')}
        >
          {t('Failed Discount Continuation')}
        </button>
        <button
          type="button"
          className={`tda-btn ${mode === 'counter-htf' ? 'is-active' : ''}`}
          onClick={() => setMode('counter-htf')}
        >
          {t('Bounded LTF Retracement')}
        </button>
        <button
          type="button"
          className="tda-btn"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? t('Pause 3D animation') : t('Play 3D animation')}
        >
          {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          <span>{playing ? t('Pause') : t('Play')}</span>
        </button>
        <button
          type="button"
          className="tda-btn"
          onClick={() => setResetTick((v) => v + 1)}
          aria-label={t('Reset 3D camera')}
        >
          <RotateCcw size={14} aria-hidden="true" />
        </button>
      </div>
      <div className="tda-canvas-host" ref={hostRef} aria-label={t('Interactive 3D nested timeframe stack')}>
        {staticOnly && (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--tda-muted)' }}>
            {t('3D Nested Timeframe Stack (HTF Dealing Range → 4H Bridge → 5m Execution Candles)')}
          </div>
        )}
      </div>
      <figcaption className="tda-caption">
        {t('Synthetic 3D geometry comparing an aligned Discount-to-ERL rotation, a failed Discount continuation (Episode 22), and a bounded counter-HTF retracement.')}
      </figcaption>
    </figure>
  );
};
