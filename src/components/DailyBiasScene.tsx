import React, { useEffect, useRef, useState } from 'react';
import { Box, Pause, Play, RotateCcw } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type BiasSceneMode = 'bull-sweep' | 'bear-accept' | 'neutral-inside';

export const DailyBiasScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<BiasSceneMode>('bull-sweep');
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
      camera.position.set(0.2, 3.1, 8.6);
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

      const grid = new THREE.GridHelper(11, 11, 0x0f766e, 0x334155);
      (grid.material as any).opacity = 0.22;
      (grid.material as any).transparent = true;
      scene.add(grid);

      // PDH and PDL horizontal reference rails
      const pdhRail = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 0.06, 0.35),
        new THREE.MeshStandardMaterial({ color: 0x0891b2, roughness: 0.3 }),
      );
      pdhRail.position.set(0, 2.35, -0.5);

      const pdlRail = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 0.06, 0.35),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3 }),
      );
      pdlRail.position.set(0, 0.75, -0.5);

      // Reference Yesterday Daily Candle on left
      const prevBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 1.1, 0.7),
        new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.35 }),
      );
      prevBody.position.set(-2.3, 1.55, 0);
      const prevWick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 1.65, 10),
        new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.4 }),
      );
      prevWick.position.set(-2.3, 1.55, 0);

      // Intraday sequence candles along X
      const intraCandles: any[] = [];
      for (let i = 0; i < 4; i++) {
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(0.45, 0.7, 0.45),
          new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.35 }),
        );
        const wick = new THREE.Mesh(
          new THREE.CylinderGeometry(0.035, 0.035, 1.2, 8),
          new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.4 }),
        );
        const grp = new THREE.Group();
        grp.add(body, wick);
        grp.position.set(-0.6 + i * 0.95, 1.4, 0.45);
        scene.add(grp);
        intraCandles.push({ grp, body, wick });
      }

      const tracer = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 20, 20),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.45 }),
      );
      scene.add(pdhRail, pdlRail, prevBody, prevWick, tracer);

      let clock = 0;
      const tick = () => {
        if (disposed) return;
        if (playingRef.current) clock += 0.016; else if (stepRef.current > 0) { clock += 0.45 * stepRef.current; stepRef.current = 0; }
        const p = reducedMotion ? 0.5 : (clock * 0.42) % 1;
        const m = modeRef.current;

        if (m === 'bull-sweep') {
          const ys = [0.68, 1.2, 1.75, 2.38];
          const cols = [0xe11d48, 0x059669, 0x059669, 0x059669];
          intraCandles.forEach((c, idx) => {
            c.grp.position.y = ys[idx];
            (c.body.material as any).color.setHex(cols[idx]);
            (c.wick.material as any).color.setHex(cols[idx]);
          });
          tracer.position.set(-0.6 + p * 2.85, 0.65 + p * 1.8, 0.45);
          camera.position.set(0.2 + Math.sin(clock * 0.22) * 0.4, 3.1, 8.6);
        } else if (m === 'bear-accept') {
          const ys = [2.1, 1.45, 0.72, 0.35];
          const cols = [0x0891b2, 0xe11d48, 0xe11d48, 0xe11d48];
          intraCandles.forEach((c, idx) => {
            c.grp.position.y = ys[idx];
            (c.body.material as any).color.setHex(cols[idx]);
            (c.wick.material as any).color.setHex(cols[idx]);
          });
          tracer.position.set(-0.6 + p * 2.85, 2.15 - p * 1.85, 0.45);
          camera.position.set(-0.3 + Math.sin(clock * 0.2) * 0.35, 2.85, 8.4);
        } else {
          const ys = [1.55, 1.38, 1.6, 1.45];
          const cols = [0xd97706, 0x64748b, 0xd97706, 0x64748b];
          intraCandles.forEach((c, idx) => {
            c.grp.position.y = ys[idx];
            (c.body.material as any).color.setHex(cols[idx]);
            (c.wick.material as any).color.setHex(cols[idx]);
          });
          tracer.position.set(-0.6 + p * 2.85, 1.5 + Math.sin(p * Math.PI * 3) * 0.22, 0.45);
          camera.position.set(0.0, 2.5, 7.7);
        }

        camera.lookAt(0, 1.3, 0);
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
    <figure className="db-card" data-db-figure="scene">
      <div className="db-card-head">
        <div className="db-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('3D Daily Candle & PDH/PDL Path Geometry (Synthetic)')}</span>
        </div>
        <span className="db-badge">{t('Motion Study 02')}</span>
      </div>
      <div className="db-btn-row" style={{ marginBottom: '0.75rem' }}>
        <button
          type="button"
          className={`db-btn ${mode === 'bull-sweep' ? 'is-active' : ''}`}
          onClick={() => setMode('bull-sweep')}
        >
          {t('PDL Sweep → PDH Target')}
        </button>
        <button
          type="button"
          className={`db-btn ${mode === 'bear-accept' ? 'is-active' : ''}`}
          onClick={() => setMode('bear-accept')}
        >
          {t('Bearish PDL Acceptance')}
        </button>
        <button
          type="button"
          className={`db-btn ${mode === 'neutral-inside' ? 'is-active' : ''}`}
          onClick={() => setMode('neutral-inside')}
        >
          {t('Neutral Inside Chop')}
        </button>
        <button
          type="button"
          className="db-btn"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? t('Pause 3D animation') : t('Play 3D animation')}
        >
          {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          <span>{playing ? t('Pause') : t('Play')}</span>
        </button>
            <button type="button" className="db-btn" onClick={() => { setPlaying(false); stepRef.current += 1; }}><span>{t('Step')}</span></button>
        <button
          type="button"
          className="db-btn"
          onClick={() => setResetTick((v) => v + 1)}
          aria-label={t('Reset 3D camera')}
        >
          <RotateCcw size={14} aria-hidden="true" />
        </button>
      </div>
      <div className="db-canvas-host" ref={hostRef} aria-label={t('Interactive 3D daily bias path scene')}>
        {staticOnly && (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--db-muted)' }}>
            {t('3D Daily Candle & PDH/PDL Path Geometry (Bullish Sweep vs. Bearish Acceptance vs. Neutral Chop)')}
          </div>
        )}
      </div>
      <figcaption className="db-caption">
        {t('Synthetic 3D geometry showing how Yesterday’s Daily range (PDH top rail, PDL bottom rail) frames a Judas sweep reversal, body-close acceptance, or neutral stand-aside inside day.')}
      </figcaption>
    </figure>
  );
};
