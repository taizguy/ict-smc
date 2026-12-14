import React, { useEffect, useRef, useState } from 'react';
import { Box, Pause, Play, RotateCcw } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type IpdaMode = 'focus-20' | 'focus-40' | 'focus-60';

export const IpdaLookbacksScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<IpdaMode>('focus-60');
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
      camera.position.set(0.3, 3.2, 8.8);
      camera.lookAt(0, 1.3, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      el.innerHTML = '';
      el.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xffffff, 0.9));
      const dir = new THREE.DirectionalLight(0xffffff, 0.95);
      dir.position.set(4, 9, 6);
      scene.add(dir);

      const grid = new THREE.GridHelper(11, 11, 0x7c3aed, 0x334155);
      (grid.material as any).opacity = 0.22;
      (grid.material as any).transparent = true;
      scene.add(grid);

      // Nested 60-day, 40-day, and 20-day translucent range prisms
      const box60 = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 2.7, 0.7),
        new THREE.MeshStandardMaterial({ color: 0x7c3aed, transparent: true, opacity: 0.16, roughness: 0.4 }),
      );
      box60.position.set(0, 1.45, -1.2);

      const box40 = new THREE.Mesh(
        new THREE.BoxGeometry(4.6, 1.95, 0.7),
        new THREE.MeshStandardMaterial({ color: 0x0891b2, transparent: true, opacity: 0.22, roughness: 0.35 }),
      );
      box40.position.set(0.4, 1.35, -0.35);

      const box20 = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 1.25, 0.7),
        new THREE.MeshStandardMaterial({ color: 0x059669, transparent: true, opacity: 0.3, roughness: 0.3 }),
      );
      box20.position.set(0.9, 1.2, 0.45);

      // Anchor date vertical pillar
      const anchorPillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 3.0, 12),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3 }),
      );
      anchorPillar.position.set(2.15, 1.5, 0.45);

      const pulse = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 20, 20),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.45 }),
      );

      scene.add(box60, box40, box20, anchorPillar, pulse);

      let clock = 0;
      const tick = () => {
        if (disposed) return;
        if (playingRef.current) clock += 0.016; else if (stepRef.current > 0) { clock += 0.45 * stepRef.current; stepRef.current = 0; }
        const p = reducedMotion ? 0.5 : (clock * 0.42) % 1;
        const m = modeRef.current;

        if (m === 'focus-20') {
          (box20.material as any).opacity = 0.42;
          (box40.material as any).opacity = 0.14;
          (box60.material as any).opacity = 0.1;
          pulse.position.set(-0.2 + p * 2.35, 1.2 + Math.sin(p * Math.PI) * 0.4, 0.45);
          camera.position.set(0.75 + Math.sin(clock * 0.22) * 0.35, 2.75, 7.6);
        } else if (m === 'focus-40') {
          (box20.material as any).opacity = 0.2;
          (box40.material as any).opacity = 0.4;
          (box60.material as any).opacity = 0.12;
          pulse.position.set(-1.6 + p * 3.75, 1.35 + Math.sin(p * Math.PI) * 0.65, -0.35);
          camera.position.set(0.35 + Math.sin(clock * 0.22) * 0.4, 3.05, 8.3);
        } else {
          (box20.material as any).opacity = 0.22;
          (box40.material as any).opacity = 0.22;
          (box60.material as any).opacity = 0.32;
          pulse.position.set(-3.1 + p * 5.25, 1.45 + Math.sin(p * Math.PI) * 0.9, -1.2);
          camera.position.set(0.0 + Math.sin(clock * 0.22) * 0.45, 3.25, 9.0);
        }

        camera.lookAt(0.2, 1.35, 0);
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
    <figure className="ipda-card" data-ipda-figure="scene">
      <div className="ipda-card-head">
        <div className="ipda-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('3D Nested 20 / 40 / 60-Day Lookback Horizons (Synthetic)')}</span>
        </div>
        <span className="ipda-badge">{t('Motion Study 02')}</span>
      </div>
      <div className="ipda-btn-row" style={{ marginBottom: '0.75rem' }}>
        <button
          type="button"
          className={`ipda-btn ${mode === 'focus-20' ? 'is-active' : ''}`}
          onClick={() => setMode('focus-20')}
        >
          {t('20-Day Window (~1 Mo)')}
        </button>
        <button
          type="button"
          className={`ipda-btn ${mode === 'focus-40' ? 'is-active' : ''}`}
          onClick={() => setMode('focus-40')}
        >
          {t('40-Day Window (~2 Mo)')}
        </button>
        <button
          type="button"
          className={`ipda-btn ${mode === 'focus-60' ? 'is-active' : ''}`}
          onClick={() => setMode('focus-60')}
        >
          {t('60-Day Quarter (~3 Mo)')}
        </button>
        <button
          type="button"
          className="ipda-btn"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? t('Pause 3D animation') : t('Play 3D animation')}
        >
          {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          <span>{playing ? t('Pause') : t('Play')}</span>
        </button>
            <button type="button" className="ipda-btn" onClick={() => { setPlaying(false); stepRef.current += 1; }}><span>{t('Step')}</span></button>
        <button
          type="button"
          className="ipda-btn"
          onClick={() => setResetTick((v) => v + 1)}
          aria-label={t('Reset 3D camera')}
        >
          <RotateCcw size={14} aria-hidden="true" />
        </button>
      </div>
      <div className="ipda-canvas-host" ref={hostRef} aria-label={t('Interactive 3D nested IPDA lookback scene')}>
        {staticOnly && (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--ipda-muted)' }}>
            {t('3D Nested IPDA Horizons (20-Day, 40-Day, and 60-Day Windows Anchored Left of Cast-Forward Date)')}
          </div>
        )}
      </div>
      <figcaption className="ipda-caption">
        {t('Synthetic 3D geometry showing how 20-, 40-, and 60-trading-day lookbacks nest inside one another relative to a fixed anchor pillar before casting references forward.')}
      </figcaption>
    </figure>
  );
};
