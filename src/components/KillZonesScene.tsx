import React, { useEffect, useRef, useState } from 'react';
import { Box, Pause, Play, RotateCcw } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type KillZoneScenePreset = 'london-sweep' | 'ny-expansion' | 'london-close';

export const KillZonesScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const [preset, setPreset] = useState<KillZoneScenePreset>('london-sweep');
  const [playing, setPlaying] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return true;
  });
  const [resetTick, setResetTick] = useState(0);
  const presetRef = useRef(preset);
  const playingRef = useRef(playing);
  presetRef.current = preset;
  playingRef.current = playing;

  useEffect(() => {
    if (staticOnly || !hostRef.current) return;
    let disposed = false;
    let raf = 0;
    let renderer: any = null;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    (async () => {
      const THREE = await import('three');
      if (disposed || !hostRef.current) return;
      const el = hostRef.current;
      const w = el.clientWidth || 640;
      const h = 285;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
      camera.position.set(0, 2.9, 8.8);
      camera.lookAt(0, 0.35, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      el.innerHTML = '';
      el.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xffffff, 0.88));
      const keyLight = new THREE.DirectionalLight(0xffffff, 0.95);
      keyLight.position.set(4, 9, 6);
      scene.add(keyLight);

      const grid = new THREE.GridHelper(11, 12, 0x4f46e5, 0x334155);
      (grid.material as any).opacity = 0.22;
      (grid.material as any).transparent = true;
      grid.position.y = -1.25;
      scene.add(grid);

      // 6 3D candlesticks representing Asia -> Kill Zone action
      const candleMeshes: Array<{ body: any; wick: any; mat: any }> = [];
      for (let i = 0; i < 6; i++) {
        const mat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.35 });
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1, 0.42), mat);
        const wick = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 1, 0.08),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.5 }),
        );
        body.position.x = -2.6 + i * 1.04;
        wick.position.x = -2.6 + i * 1.04;
        scene.add(body, wick);
        candleMeshes.push({ body, wick, mat });
      }

      // Translucent Kill Zone time-volume slab + overnight range slab
      const asiaSlabMat = new THREE.MeshStandardMaterial({
        color: 0x0891b2,
        transparent: true,
        opacity: 0.2,
        roughness: 0.4,
      });
      const asiaSlab = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.72, 1.35), asiaSlabMat);

      const kzSlabMat = new THREE.MeshStandardMaterial({
        color: 0x4f46e5,
        transparent: true,
        opacity: 0.26,
        roughness: 0.35,
      });
      const kzSlab = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.65, 1.4), kzSlabMat);

      // Sweep / catalyst marker sphere
      const markerMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        emissive: 0xb45309,
        emissiveIntensity: 0.28,
      });
      const markerSphere = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 16), markerMat);
      scene.add(asiaSlab, kzSlab, markerSphere);

      let tClock = prefersReducedMotion ? 0.55 : 0;

      const applyPreset = (mode: KillZoneScenePreset, cycle: number) => {
        const pulse = Math.sin(cycle * Math.PI);
        if (mode === 'london-sweep') {
          // Asia tight consolidation -> Judas sweep above Asia high -> sharp downward displacement
          const specs = [
            { y: 0.1, bh: 0.42, wh: 0.72, bull: true },
            { y: 0.14, bh: 0.38, wh: 0.68, bull: false },
            { y: 0.62 + pulse * 0.25, bh: 0.62, wh: 1.25, bull: true },
            { y: -0.05, bh: 1.15, wh: 1.45, bull: false },
            { y: -0.58 - pulse * 0.22, bh: 0.85, wh: 1.15, bull: false },
            { y: -0.82 - pulse * 0.18, bh: 0.62, wh: 0.95, bull: false },
          ];
          specs.forEach((s, idx) => {
            const c = candleMeshes[idx];
            c.body.position.y = s.y;
            c.body.scale.y = s.bh;
            c.wick.position.y = s.y;
            c.wick.scale.y = s.wh;
            c.mat.color.setHex(s.bull ? 0x059669 : 0xe11d48);
          });
          asiaSlab.position.set(-2.08, 0.12, 0);
          kzSlabMat.color.setHex(0x4f46e5);
          kzSlab.position.set(1.05, -0.08, 0);
          markerMat.color.setHex(0xd97706);
          markerSphere.position.set(-0.52, 0.92 + pulse * 0.2, 0.82);
        } else if (mode === 'ny-expansion') {
          // 08:30 macro dip sweep -> 09:30 NYSE cash open surge -> 10:00-11:00 trend leg
          const specs = [
            { y: 0.02, bh: 0.45, wh: 0.75, bull: false },
            { y: -0.06, bh: 0.42, wh: 0.72, bull: true },
            { y: -0.52 - pulse * 0.18, bh: 0.68, wh: 1.2, bull: false },
            { y: 0.22, bh: 1.25, wh: 1.55, bull: true },
            { y: 0.92 + pulse * 0.2, bh: 0.95, wh: 1.25, bull: true },
            { y: 1.32 + pulse * 0.25, bh: 0.68, wh: 1.0, bull: true },
          ];
          specs.forEach((s, idx) => {
            const c = candleMeshes[idx];
            c.body.position.y = s.y;
            c.body.scale.y = s.bh;
            c.wick.position.y = s.y;
            c.wick.scale.y = s.wh;
            c.mat.color.setHex(s.bull ? 0x059669 : 0xe11d48);
          });
          asiaSlab.position.set(-2.08, -0.02, 0);
          kzSlabMat.color.setHex(0x059669);
          kzSlab.position.set(1.05, 0.42, 0);
          markerMat.color.setHex(0x059669);
          markerSphere.position.set(-0.52, -0.82 - pulse * 0.12, 0.82);
        } else {
          // london-close: morning push peaks at 10:00-12:00 ET -> profit-taking pullback
          const specs = [
            { y: -0.42, bh: 0.58, wh: 0.88, bull: true },
            { y: 0.15, bh: 0.82, wh: 1.12, bull: true },
            { y: 0.82, bh: 0.92, wh: 1.25, bull: true },
            { y: 1.18 + pulse * 0.15, bh: 0.55, wh: 1.08, bull: true },
            { y: 0.62 - pulse * 0.2, bh: 0.78, wh: 1.1, bull: false },
            { y: 0.15 - pulse * 0.22, bh: 0.68, wh: 0.98, bull: false },
          ];
          specs.forEach((s, idx) => {
            const c = candleMeshes[idx];
            c.body.position.y = s.y;
            c.body.scale.y = s.bh;
            c.wick.position.y = s.y;
            c.wick.scale.y = s.wh;
            c.mat.color.setHex(s.bull ? 0x059669 : 0xe11d48);
          });
          asiaSlab.position.set(-2.08, -0.15, 0);
          kzSlabMat.color.setHex(0xd97706);
          kzSlab.position.set(1.05, 0.65, 0);
          markerMat.color.setHex(0xe11d48);
          markerSphere.position.set(0.52, 1.48 + pulse * 0.1, 0.82);
        }
      };

      const tick = () => {
        if (disposed) return;
        if (playingRef.current && !prefersReducedMotion) tClock += 0.015;
        const cycle = (tClock * 0.36) % 1;
        applyPreset(presetRef.current, cycle);

        const targetCamX =
          presetRef.current === 'london-sweep' ? -0.35 : presetRef.current === 'ny-expansion' ? 0.3 : 0.15;
        camera.position.x += (targetCamX - camera.position.x) * 0.06;
        camera.lookAt(0, 0.3, 0);
        scene.rotation.y = Math.sin(tClock * 0.28) * 0.14;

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
    <figure className="kz-card" data-kz-figure="scene">
      <div className="kz-card-head">
        <div className="kz-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('3D Motion Study: London Sweep vs. NY 09:30 Expansion vs. London Close Reversal')}</span>
        </div>
        {!staticOnly && (
          <div className="kz-btn-row">
            <button
              type="button"
              className={`kz-btn ${preset === 'london-sweep' ? 'is-active' : ''}`}
              onClick={() => setPreset('london-sweep')}
            >
              {t('London Sweep')}
            </button>
            <button
              type="button"
              className={`kz-btn ${preset === 'ny-expansion' ? 'is-active' : ''}`}
              onClick={() => setPreset('ny-expansion')}
            >
              {t('NY 09:30 Expansion')}
            </button>
            <button
              type="button"
              className={`kz-btn ${preset === 'london-close' ? 'is-active' : ''}`}
              onClick={() => setPreset('london-close')}
            >
              {t('London Close Reversal')}
            </button>
            <button type="button" className="kz-btn" onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button type="button" className="kz-btn" onClick={() => setResetTick((v) => v + 1)}>
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
      </div>

      <div ref={hostRef} className="kz-canvas-host" aria-label={t('3D Kill Zone session progression stage')}>
        {staticOnly && (
          <svg viewBox="0 0 640 200" className="kz-svg" role="img" aria-label={t('3D Kill Zone session progression stage')}>
            <rect width="640" height="200" rx="8" fill="#0f172a" />
            <rect x="44" y="54" width="160" height="92" rx="8" fill="#4f46e5" fillOpacity="0.32" stroke="#818cf8" />
            <text x="124" y="105" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">
              {t('London Sweep')}
            </text>
            <rect x="240" y="54" width="160" height="92" rx="8" fill="#059669" fillOpacity="0.32" stroke="#34d399" />
            <text x="320" y="105" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">
              {t('NY 09:30 Expansion')}
            </text>
            <rect x="436" y="54" width="160" height="92" rx="8" fill="#d97706" fillOpacity="0.32" stroke="#fbbf24" />
            <text x="516" y="105" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">
              {t('London Close Reversal')}
            </text>
          </svg>
        )}
      </div>
      <figcaption className="kz-caption">
        {t('Synthetic 3D session study: compare how an overnight Asia slab (Cyan) sets reference boundaries for a London Judas sweep, a NY 09:30 cash-open expansion, or a London Close rebalancing leg.')}
      </figcaption>
    </figure>
  );
};
