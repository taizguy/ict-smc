import React, { useEffect, useRef, useState } from 'react';
import { Box, Play, RotateCcw } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type SessionFocus = 'all' | 'london' | 'nyam';

export const ChartSetupScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const [focus, setFocus] = useState<SessionFocus>('all');
  const [playing, setPlaying] = useState(true);
  const [resetTick, setResetTick] = useState(0);
  const focusRef = useRef(focus);
  const playingRef = useRef(playing);
  const stepRef = useRef(0);
  focusRef.current = focus;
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
      camera.position.set(0, 4.4, 7.6);
      camera.lookAt(0, 0.2, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      el.innerHTML = '';
      el.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xffffff, 0.85));
      const dir = new THREE.DirectionalLight(0xffffff, 0.9);
      dir.position.set(5, 8, 6);
      scene.add(dir);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.4, 0.14, 16, 64),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 }),
      );
      ring.rotation.x = Math.PI / 2;
      scene.add(ring);

      const asiaBlock = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.65, 0.95),
        new THREE.MeshStandardMaterial({ color: 0x64748b }),
      );
      asiaBlock.position.set(-2.4, 0.35, 0);
      const londonBlock = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 1.35, 0.95),
        new THREE.MeshStandardMaterial({ color: 0x4f46e5 }),
      );
      londonBlock.position.set(0, 0.68, -2.4);
      const nyamBlock = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 1.85, 1.1),
        new THREE.MeshStandardMaterial({ color: 0xca8a04 }),
      );
      nyamBlock.position.set(2.4, 0.92, 0);
      const nypmBlock = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 1.0, 0.95),
        new THREE.MeshStandardMaterial({ color: 0x059669 }),
      );
      nypmBlock.position.set(0, 0.5, 2.4);
      scene.add(asiaBlock, londonBlock, nyamBlock, nypmBlock);

      let clock = 0;
      const tick = () => {
        if (disposed) return;
        if (playingRef.current) clock += 0.014; else if (stepRef.current > 0) { clock += 0.45 * stepRef.current; stepRef.current = 0; }
        const f = focusRef.current;

        asiaBlock.scale.y = f === 'all' ? 1 : 0.6;
        londonBlock.scale.y = f === 'london' ? 1.45 : 1;
        nyamBlock.scale.y = f === 'nyam' ? 1.35 : 1;

        scene.rotation.y = clock * 0.35;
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
    <figure className="cs-card" data-cs-figure="scene">
      <div className="cs-card-head">
        <div className="cs-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('3D Global Session Chronometer (24-Hour NY Ring)')}</span>
        </div>
        {!staticOnly && (
          <div className="cs-btn-row">
            <button type="button" className={`cs-btn ${focus === 'all' ? 'is-active' : ''}`} onClick={() => setFocus('all')}>
              {t('Full 24h Cycle')}
            </button>
            <button type="button" className={`cs-btn ${focus === 'london' ? 'is-active' : ''}`} onClick={() => setFocus('london')}>
              {t('London (02–05)')}
            </button>
            <button type="button" className={`cs-btn ${focus === 'nyam' ? 'is-active' : ''}`} onClick={() => setFocus('nyam')}>
              {t('NY AM (07–10)')}
            </button>
            <button type="button" className="cs-btn" onClick={() => setPlaying((p) => !p)}>
              <Play size={13} aria-hidden="true" />
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button type="button" className="cs-btn" onClick={() => { setPlaying(false); stepRef.current += 1; }}><span>{t('Step')}</span></button>
            <button type="button" className="cs-btn" onClick={() => setResetTick((v) => v + 1)}>
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
      </div>
      <div ref={hostRef} className="cs-canvas-host" aria-label={t('3D New York session ring')}>
        {staticOnly && (
          <svg viewBox="0 0 640 200" className="cs-svg" role="img" aria-label={t('3D New York session ring')}>
            <rect width="640" height="200" rx="8" fill="#0f172a" />
            <rect x="85" y="105" width="90" height="55" rx="6" fill="#64748b" />
            <text x="130" y="137" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">Asian</text>
            <rect x="210" y="70" width="90" height="90" rx="6" fill="#4f46e5" />
            <text x="255" y="118" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">London</text>
            <rect x="335" y="40" width="100" height="120" rx="6" fill="#ca8a04" />
            <text x="385" y="104" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">NY AM</text>
            <rect x="470" y="85" width="90" height="75" rx="6" fill="#059669" />
            <text x="515" y="126" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">NY PM</text>
          </svg>
        )}
      </div>
      <figcaption className="cs-caption">
        {t('Slate: Asian (20–00). Indigo: London (02–05). Gold: NY AM (07–10/11). Emerald: NY PM (13:30–16:00) New York Time.')}
      </figcaption>
    </figure>
  );
};
