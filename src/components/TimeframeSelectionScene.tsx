import React, { useEffect, useRef, useState } from 'react';
import { Box, Pause, Play, RotateCcw } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type TfsMode = 'aligned-sponsorship' | 'htf-ceiling-trap' | 'trendline-breach';

export const TimeframeSelectionScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<TfsMode>('aligned-sponsorship');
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
      camera.position.set(0.25, 3.1, 8.6);
      camera.lookAt(0, 1.25, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      el.innerHTML = '';
      el.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xffffff, 0.9));
      const dir = new THREE.DirectionalLight(0xffffff, 0.95);
      dir.position.set(4, 9, 6);
      scene.add(dir);

      const grid = new THREE.GridHelper(11, 11, 0x0284c7, 0x334155);
      (grid.material as any).opacity = 0.22;
      (grid.material as any).transparent = true;
      scene.add(grid);

      // HTF Ceiling / Floor FVG Zone
      const htfCeiling = new THREE.Mesh(
        new THREE.BoxGeometry(6.4, 0.55, 0.85),
        new THREE.MeshStandardMaterial({ color: 0xe11d48, transparent: true, opacity: 0.26, roughness: 0.35 }),
      );
      htfCeiling.position.set(0, 2.35, -0.8);

      const ltfBars: any[] = [];
      for (let i = 0; i < 5; i++) {
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(0.42, 0.65, 0.42),
          new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 }),
        );
        const wick = new THREE.Mesh(
          new THREE.CylinderGeometry(0.035, 0.035, 1.15, 8),
          new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 }),
        );
        const grp = new THREE.Group();
        grp.add(body, wick);
        grp.position.set(-2.0 + i * 1.0, 1.0, 0.55);
        scene.add(grp);
        ltfBars.push({ grp, body, wick });
      }

      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 20, 20),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.4 }),
      );
      scene.add(htfCeiling, sphere);

      let clock = 0;
      const tick = () => {
        if (disposed) return;
        if (playingRef.current) clock += 0.016; else if (stepRef.current > 0) { clock += 0.45 * stepRef.current; stepRef.current = 0; }
        const p = reducedMotion ? 0.5 : (clock * 0.4) % 1;
        const m = modeRef.current;

        if (m === 'aligned-sponsorship') {
          htfCeiling.position.y = 0.55;
          (htfCeiling.material as any).color.setHex(0x059669);
          const ys = [0.75, 1.15, 1.65, 2.05, 2.48];
          ltfBars.forEach((b, idx) => {
            b.grp.position.y = ys[idx];
            (b.body.material as any).color.setHex(idx === 0 ? 0x0891b2 : 0x059669);
          });
          sphere.position.set(-2.0 + p * 4.0, 0.7 + p * 1.85, 0.55);
          camera.position.set(0.2 + Math.sin(clock * 0.22) * 0.45, 3.1, 8.6);
        } else if (m === 'htf-ceiling-trap') {
          htfCeiling.position.y = 2.35;
          (htfCeiling.material as any).color.setHex(0xe11d48);
          const ys = [1.2, 1.65, 2.15, 1.55, 0.88];
          const cols = [0x059669, 0x059669, 0xd97706, 0xe11d48, 0xe11d48];
          ltfBars.forEach((b, idx) => {
            b.grp.position.y = ys[idx];
            (b.body.material as any).color.setHex(cols[idx]);
          });
          sphere.position.set(-2.0 + p * 4.0, 1.2 + Math.sin(p * Math.PI) * 1.15 - p * 0.35, 0.55);
          camera.position.set(-0.2 + Math.sin(clock * 0.2) * 0.35, 2.9, 8.3);
        } else {
          htfCeiling.position.y = 1.65;
          (htfCeiling.material as any).color.setHex(0xd97706);
          const ys = [1.55, 1.48, 1.05, 1.55, 2.1];
          const cols = [0x64748b, 0x64748b, 0xe11d48, 0x059669, 0x059669];
          ltfBars.forEach((b, idx) => {
            b.grp.position.y = ys[idx];
            (b.body.material as any).color.setHex(cols[idx]);
          });
          sphere.position.set(-2.0 + p * 4.0, 1.5 - Math.sin(p * Math.PI) * 0.5 + p * 0.65, 0.55);
          camera.position.set(0.0, 2.65, 7.8);
        }

        camera.lookAt(0, 1.25, 0);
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
    <figure className="tfs-card" data-tfs-figure="scene">
      <div className="tfs-card-head">
        <div className="tfs-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('3D Timeframe Lenses & Trap Geometry (Synthetic)')}</span>
        </div>
        <span className="tfs-badge">{t('Motion Study 02')}</span>
      </div>
      <div className="tfs-btn-row" style={{ marginBottom: '0.75rem' }}>
        <button
          type="button"
          className={`tfs-btn ${mode === 'aligned-sponsorship' ? 'is-active' : ''}`}
          onClick={() => setMode('aligned-sponsorship')}
        >
          {t('Aligned Displacement')}
        </button>
        <button
          type="button"
          className={`tfs-btn ${mode === 'htf-ceiling-trap' ? 'is-active' : ''}`}
          onClick={() => setMode('htf-ceiling-trap')}
        >
          {t('5m Trap Into 4H Ceiling')}
        </button>
        <button
          type="button"
          className={`tfs-btn ${mode === 'trendline-breach' ? 'is-active' : ''}`}
          onClick={() => setMode('trendline-breach')}
        >
          {t('Pre-Committed Trendline Breach')}
        </button>
        <button
          type="button"
          className="tfs-btn"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? t('Pause 3D animation') : t('Play 3D animation')}
        >
          {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          <span>{playing ? t('Pause') : t('Play')}</span>
        </button>
            <button type="button" className="tfs-btn" onClick={() => { setPlaying(false); stepRef.current += 1; }}><span>{t('Step')}</span></button>
        <button
          type="button"
          className="tfs-btn"
          onClick={() => setResetTick((v) => v + 1)}
          aria-label={t('Reset 3D camera')}
        >
          <RotateCcw size={14} aria-hidden="true" />
        </button>
      </div>
      <div className="tfs-canvas-host" ref={hostRef} aria-label={t('Interactive 3D timeframe selection scene')}>
        {staticOnly && (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--tfs-muted)' }}>
            {t('3D Timeframe Lenses (Aligned Sponsorship vs. HTF Ceiling Trap vs. Trendline Breach)')}
          </div>
        )}
      </div>
      <figcaption className="tfs-caption">
        {t('Synthetic 3D demonstration contrasting aligned HTF/LTF displacement against a 5m retail breakout trap crashing directly into an opposing 4H FVG ceiling.')}
      </figcaption>
    </figure>
  );
};
