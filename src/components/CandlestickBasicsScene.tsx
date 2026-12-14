import React, { useEffect, useRef, useState } from 'react';
import { Box, Play, RotateCcw } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type FractalView = '1d' | '4h' | '15m';

export const CandlestickBasicsScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<FractalView>('1d');
  const [playing, setPlaying] = useState(true);
  const [resetTick, setResetTick] = useState(0);
  const viewRef = useRef(view);
  const playingRef = useRef(playing);
  const stepRef = useRef(0);
  viewRef.current = view;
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
      camera.position.set(0, 3.4, 8.2);
      camera.lookAt(0, 0.8, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      el.innerHTML = '';
      el.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xffffff, 0.85));
      const dir = new THREE.DirectionalLight(0xffffff, 0.9);
      dir.position.set(5, 8, 6);
      scene.add(dir);

      const grid = new THREE.GridHelper(10, 10, 0x0d9488, 0x334155);
      (grid.material as any).opacity = 0.25;
      (grid.material as any).transparent = true;
      scene.add(grid);

      const bars: any[] = [];
      for (let i = 0; i < 6; i++) {
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(0.68, 1.4, 0.68),
          new THREE.MeshStandardMaterial({ color: i === 1 ? 0xe11d48 : 0x0d9488, roughness: 0.35 }),
        );
        bars.push(m);
        scene.add(m);
      }

      let clock = 0;
      const tick = () => {
        if (disposed) return;
        if (playingRef.current) clock += 0.016; else if (stepRef.current > 0) { clock += 0.45 * stepRef.current; stepRef.current = 0; }
        const mode = viewRef.current;

        if (mode === '1d') {
          bars.forEach((b, i) => {
            b.visible = i === 0;
            b.scale.set(1.8, 2.0, 1.8);
            b.position.set(0, 1.4, 0);
            (b.material as any).color.setHex(0x0d9488);
          });
        } else if (mode === '4h') {
          const heights = [0.7, 1.1, 1.4, 1.8, 1.5, 0.9];
          const ys = [0.9, 0.55, 1.0, 1.6, 2.1, 2.2];
          bars.forEach((b, i) => {
            b.visible = true;
            b.scale.set(0.95, heights[i], 0.95);
            b.position.set(-2.5 + i * 1.0, ys[i], 0);
            (b.material as any).color.setHex(i === 1 ? 0xe11d48 : 0x0d9488);
          });
        } else {
          bars.forEach((b, i) => {
            b.visible = true;
            const hScale = 0.45 + ((i * 3) % 5) * 0.22;
            b.scale.set(0.65, hScale, 0.65);
            b.position.set(-2.5 + i * 1.0, 0.7 + i * 0.26 + Math.sin(clock + i) * 0.08, 0);
            (b.material as any).color.setHex(i < 2 ? 0xe11d48 : 0x10b981);
          });
        }

        scene.rotation.y = Math.sin(clock * 0.28) * 0.18;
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
    <figure className="cb-card" data-cb-figure="scene">
      <div className="cb-card-head">
        <div className="cb-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('3D Fractal Candle Unpacker (1D → 4H → 15m)')}</span>
        </div>
        {!staticOnly && (
          <div className="cb-btn-row">
            <button type="button" className={`cb-btn ${view === '1d' ? 'is-active' : ''}`} onClick={() => setView('1d')}>
              {t('1D Single Candle')}
            </button>
            <button type="button" className={`cb-btn ${view === '4h' ? 'is-active' : ''}`} onClick={() => setView('4h')}>
              {t('6 × 4H Breakdown')}
            </button>
            <button type="button" className={`cb-btn ${view === '15m' ? 'is-active' : ''}`} onClick={() => setView('15m')}>
              {t('LTF Entry Wave')}
            </button>
            <button type="button" className="cb-btn" onClick={() => setPlaying((p) => !p)}>
              <Play size={13} aria-hidden="true" />
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button type="button" className="cb-btn" onClick={() => { setPlaying(false); stepRef.current += 1; }}><span>{t('Step')}</span></button>
            <button type="button" className="cb-btn" onClick={() => setResetTick((v) => v + 1)}>
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
      </div>
      <div ref={hostRef} className="cb-canvas-host" aria-label={t('3D fractal candle unpacker')}>
        {staticOnly && (
          <svg viewBox="0 0 640 200" className="cb-svg" role="img" aria-label={t('3D fractal candle unpacker')}>
            <rect width="640" height="200" rx="8" fill="#0f172a" />
            <rect x="110" y="35" width="75" height="125" rx="6" fill="#0d9488" />
            <text x="147" y="102" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">1D</text>
            <rect x="280" y="95" width="42" height="65" rx="4" fill="#e11d48" />
            <rect x="340" y="65" width="42" height="75" rx="4" fill="#0d9488" />
            <rect x="400" y="45" width="42" height="75" rx="4" fill="#10b981" />
          </svg>
        )}
      </div>
      <figcaption className="cb-caption">
        {t('Switch between 1D, 4H, and LTF views to see how a single Daily manipulation wick is actually a full lower-timeframe sweep-and-shift sequence.')}
      </figcaption>
    </figure>
  );
};
