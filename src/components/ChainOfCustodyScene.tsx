import React, { useEffect, useRef, useState } from 'react';
import { Box, Pause, Play, RotateCcw } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type CocSceneMode = 'qualifying-115' | 'failed-118' | 'staged-112';

export const ChainOfCustodyScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<CocSceneMode>('qualifying-115');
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
      camera.position.set(0.3, 3.1, 8.7);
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

      const grid = new THREE.GridHelper(11, 11, 0xb45309, 0x334155);
      (grid.material as any).opacity = 0.22;
      (grid.material as any).transparent = true;
      scene.add(grid);

      // Daily Upper Wick Box (112 to 120) + 116 CE Midpoint Plane
      const wickSlab = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 1.3, 0.6),
        new THREE.MeshStandardMaterial({ color: 0xd97706, transparent: true, opacity: 0.2, roughness: 0.4 }),
      );
      wickSlab.position.set(0, 1.95, -0.9);

      const cePlane = new THREE.Mesh(
        new THREE.BoxGeometry(6.9, 0.06, 0.9),
        new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.3 }),
      );
      cePlane.position.set(0, 1.95, -0.7);

      const waypoint112 = new THREE.Mesh(
        new THREE.BoxGeometry(6.6, 0.06, 0.6),
        new THREE.MeshStandardMaterial({ color: 0x0891b2, roughness: 0.35 }),
      );
      waypoint112.position.set(0, 1.0, -0.7);

      const bars: any[] = [];
      for (let i = 0; i < 4; i++) {
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(0.45, 0.62, 0.45),
          new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.35 }),
        );
        const wick = new THREE.Mesh(
          new THREE.CylinderGeometry(0.035, 0.035, 1.1, 8),
          new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.4 }),
        );
        const grp = new THREE.Group();
        grp.add(body, wick);
        grp.position.set(-1.6 + i * 1.1, 1.5, 0.55);
        scene.add(grp);
        bars.push({ grp, body, wick });
      }

      const handoff = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 20, 20),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.4 }),
      );
      scene.add(wickSlab, cePlane, waypoint112, handoff);

      let clock = 0;
      const tick = () => {
        if (disposed) return;
        if (playingRef.current) clock += 0.016; else if (stepRef.current > 0) { clock += 0.45 * stepRef.current; stepRef.current = 0; }
        const p = reducedMotion ? 0.5 : (clock * 0.42) % 1;
        const m = modeRef.current;

        if (m === 'qualifying-115') {
          const ys = [2.2, 1.65, 1.38, 1.05];
          const cols = [0x059669, 0xe11d48, 0xe11d48, 0x0891b2];
          bars.forEach((b, i) => {
            b.grp.position.y = ys[i];
            (b.body.material as any).color.setHex(cols[i]);
          });
          handoff.position.set(-1.6 + p * 3.3, 2.25 - p * 1.2, 0.55);
          camera.position.set(0.25 + Math.sin(clock * 0.22) * 0.4, 3.1, 8.7);
        } else if (m === 'failed-118') {
          const ys = [1.85, 2.25, 2.45, 2.55];
          const cols = [0xd97706, 0x059669, 0x059669, 0x059669];
          bars.forEach((b, i) => {
            b.grp.position.y = ys[i];
            (b.body.material as any).color.setHex(cols[i]);
          });
          handoff.position.set(-1.6 + p * 3.3, 1.85 + p * 0.72, 0.55);
          camera.position.set(-0.2 + Math.sin(clock * 0.2) * 0.35, 2.9, 8.4);
        } else {
          const ys = [2.1, 1.55, 1.02, 0.85];
          const cols = [0xd97706, 0xe11d48, 0x0891b2, 0x64748b];
          bars.forEach((b, i) => {
            b.grp.position.y = ys[i];
            (b.body.material as any).color.setHex(cols[i]);
          });
          handoff.position.set(-1.6 + p * 3.3, 2.1 - p * 1.25, 0.55);
          camera.position.set(0.0, 2.65, 7.8);
        }

        camera.lookAt(0, 1.4, 0);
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
    <figure className="coc-card" data-coc-figure="scene">
      <div className="coc-card-head">
        <div className="coc-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('3D Daily Wick Slab → Intraday Handoff (Synthetic)')}</span>
        </div>
        <span className="coc-badge">{t('Motion Study 02')}</span>
      </div>
      <div className="coc-btn-row" style={{ marginBottom: '0.75rem' }}>
        <button
          type="button"
          className={`coc-btn ${mode === 'qualifying-115' ? 'is-active' : ''}`}
          onClick={() => setMode('qualifying-115')}
        >
          {t('Qualifying Close (115 < 116 CE)')}
        </button>
        <button
          type="button"
          className={`coc-btn ${mode === 'failed-118' ? 'is-active' : ''}`}
          onClick={() => setMode('failed-118')}
        >
          {t('Failed Close (118 > 116 CE)')}
        </button>
        <button
          type="button"
          className={`coc-btn ${mode === 'staged-112' ? 'is-active' : ''}`}
          onClick={() => setMode('staged-112')}
        >
          {t('Staged Test at Waypoint 112')}
        </button>
        <button
          type="button"
          className="coc-btn"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? t('Pause 3D animation') : t('Play 3D animation')}
        >
          {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          <span>{playing ? t('Pause') : t('Play')}</span>
        </button>
        <button
          type="button"
          className="coc-btn"
          onClick={() => { setPlaying(false); stepRef.current += 1; }}
        >
          <span>{t('Step')}</span>
        </button>
        <button
          type="button"
          className="coc-btn"
          onClick={() => setResetTick((v) => v + 1)}
          aria-label={t('Reset 3D camera')}
        >
          <RotateCcw size={14} aria-hidden="true" />
        </button>
      </div>
      <div className="coc-canvas-host" ref={hostRef} aria-label={t('Interactive 3D Chain of Custody scene')}>
        {staticOnly && (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--coc-muted)' }}>
            {t('3D Daily Wick Slab (112–120, CE 116) Cascading into Intraday 1m Confirmation Candles')}
          </div>
        )}
      </div>
      <figcaption className="coc-caption">
        {t('Synthetic 3D geometry showing how a pre-selected Daily upper wick (112–120, CE 116) hands off to intraday closes below CE (115), rejects unconfirmed closes above CE (118), and tests nearer waypoint 112.')}
      </figcaption>
    </figure>
  );
};
