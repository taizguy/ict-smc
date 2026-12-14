import React, { useEffect, useRef, useState } from 'react';
import { Box, Play, RotateCcw } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type GapScenario = 'volume-imbalance' | 'liquidity-void' | 'true-gap';

export const VolumeImbalanceScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const [scenario, setScenario] = useState<GapScenario>('volume-imbalance');
  const [playing, setPlaying] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return true;
  });
  const [resetTick, setResetTick] = useState(0);
  const scenarioRef = useRef(scenario);
  const playingRef = useRef(playing);
  const stepRef = useRef(0);
  scenarioRef.current = scenario;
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
      const h = 290;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
      camera.position.set(0, 3.2, 8.6);
      camera.lookAt(0, 1.3, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      el.innerHTML = '';
      el.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xffffff, 0.9));
      const keyLight = new THREE.DirectionalLight(0xffffff, 0.95);
      keyLight.position.set(5, 9, 6);
      scene.add(keyLight);

      const grid = new THREE.GridHelper(11, 11, 0x4f46e5, 0x334155);
      (grid.material as any).opacity = 0.22;
      (grid.material as any).transparent = true;
      scene.add(grid);

      const makeCandle = (color: number) => {
        const group = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(0.85, 1, 0.85),
          new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.08 }),
        );
        const wick = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.06, 1, 12),
          new THREE.MeshStandardMaterial({ color, roughness: 0.4 }),
        );
        group.add(body, wick);
        return { group, body, wick };
      };

      const c1 = makeCandle(0x059669);
      const c2 = makeCandle(0x059669);
      const c3 = makeCandle(0x0891b2);
      const c4 = makeCandle(0x059669);
      scene.add(c1.group, c2.group, c3.group, c4.group);

      const zoneMat = new THREE.MeshStandardMaterial({
        color: 0x4f46e5,
        transparent: true,
        opacity: 0.24,
        roughness: 0.5,
      });
      const zoneBand = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1, 1.4), zoneMat);
      scene.add(zoneBand);

      const ceMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
      const ceLine = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.05, 1.44), ceMat);
      scene.add(ceLine);

      let tClock = 0;
      const setCandle = (
        c: ReturnType<typeof makeCandle>,
        x: number,
        bodyCenterY: number,
        bodyH: number,
        wickCenterY: number,
        wickH: number,
        visible = true,
      ) => {
        c.group.visible = visible;
        c.group.position.set(x, 0, 0);
        c.body.position.y = bodyCenterY;
        c.body.scale.y = Math.max(0.15, bodyH);
        c.wick.position.y = wickCenterY;
        c.wick.scale.y = Math.max(0.2, wickH);
      };

      const tick = () => {
        if (disposed) return;
        if (playingRef.current) tClock += 0.016; else if (stepRef.current > 0) { tClock += 0.45 * stepRef.current; stepRef.current = 0; }
        const pulse = Math.sin(tClock * 1.4) * 0.06;
        const mode = scenarioRef.current;

        if (mode === 'volume-imbalance') {
          // 2-candle VI: C1 & C2 bodies separated, wicks overlap
          setCandle(c1, -1.2, 0.9, 0.9, 1.15, 1.7, true);
          setCandle(c2, 1.2, 2.55, 1.0, 2.25, 1.9, true);
          c3.group.visible = false;
          c4.group.visible = false;
          zoneBand.position.set(0, 1.7 + pulse * 0.2, 0);
          zoneBand.scale.y = 0.7;
          zoneMat.color.setHex(0x4f46e5);
          ceLine.position.set(0, 1.7 + pulse * 0.2, 0);
          camera.position.set(Math.sin(tClock * 0.35) * 0.85, 3.1, 7.6);
          camera.lookAt(0, 1.6, 0);
        } else if (mode === 'liquidity-void') {
          // 4-candle steep expansion air pocket
          setCandle(c1, -2.55, 0.6, 0.65, 0.7, 1.0, true);
          setCandle(c2, -0.85, 1.55, 1.25, 1.55, 1.55, true);
          setCandle(c3, 0.85, 2.65, 1.3, 2.65, 1.55, true);
          setCandle(c4, 2.55, 3.55, 0.75, 3.5, 1.1, true);
          zoneBand.position.set(0, 2.1 + pulse * 0.2, 0);
          zoneBand.scale.y = 2.1;
          zoneMat.color.setHex(0x059669);
          ceLine.position.set(0, 2.1 + pulse * 0.2, 0);
          camera.position.set(Math.sin(tClock * 0.35) * 0.95, 3.4, 8.8);
          camera.lookAt(0, 1.9, 0);
        } else {
          // True Opening Gap: total empty space between C1 high and C2 low
          setCandle(c1, -1.35, 0.75, 0.75, 0.75, 1.05, true);
          setCandle(c2, 1.35, 3.2, 0.85, 3.2, 1.1, true);
          c3.group.visible = false;
          c4.group.visible = false;
          zoneBand.position.set(0, 1.97 + pulse * 0.2, 0);
          zoneBand.scale.y = 1.35;
          zoneMat.color.setHex(0xd97706);
          ceLine.position.set(0, 1.97 + pulse * 0.2, 0);
          camera.position.set(Math.sin(tClock * 0.35) * 0.85, 3.1, 7.8);
          camera.lookAt(0, 1.85, 0);
        }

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
    <figure className="vi-card" data-vi-figure="scene">
      <div className="vi-card-head">
        <div className="vi-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('3D Gap & Liquidity Void Stage (Synthetic Motion Study)')}</span>
        </div>
        {!staticOnly && (
          <div className="vi-btn-row">
            <button
              type="button"
              className={`vi-btn ${scenario === 'volume-imbalance' ? 'is-active' : ''}`}
              onClick={() => setScenario('volume-imbalance')}
            >
              {t('Volume Imbalance')}
            </button>
            <button
              type="button"
              className={`vi-btn ${scenario === 'liquidity-void' ? 'is-active' : ''}`}
              onClick={() => setScenario('liquidity-void')}
            >
              {t('Liquidity Void')}
            </button>
            <button
              type="button"
              className={`vi-btn ${scenario === 'true-gap' ? 'is-active' : ''}`}
              onClick={() => setScenario('true-gap')}
            >
              {t('True Opening Gap')}
            </button>
            <button type="button" className="vi-btn" onClick={() => setPlaying((p) => !p)}>
              <Play size={13} aria-hidden="true" />
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button type="button" className="vi-btn" onClick={() => { setPlaying(false); stepRef.current += 1; }}><span>{t('Step')}</span></button>
            <button type="button" className="vi-btn" onClick={() => setResetTick((v) => v + 1)}>
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
      </div>
      <div ref={hostRef} className="vi-canvas-host" aria-label={t('Interactive 3D candle gap and liquidity void model')}>
        {staticOnly && (
          <svg viewBox="0 0 640 210" className="vi-svg" role="img" aria-label={t('3D gap and liquidity void fallback diagram')}>
            <rect width="640" height="210" rx="8" fill="var(--rr-paper)" />
            <rect x="40" y="78" width="560" height="44" rx="4" fill="#4f46e522" stroke="#4f46e5" strokeDasharray="4 3" />
            <line x1="40" y1="100" x2="600" y2="100" stroke="#d97706" strokeWidth="1.5" strokeDasharray="3 3" />
            <line x1="150" y1="90" x2="150" y2="178" stroke="#059669" strokeWidth="3" />
            <rect x="132" y="122" width="36" height="46" rx="4" fill="#059669" />
            <line x1="320" y1="30" x2="320" y2="112" stroke="#059669" strokeWidth="3" />
            <rect x="302" y="38" width="36" height="40" rx="4" fill="#059669" />
            <line x1="490" y1="26" x2="490" y2="174" stroke="#0891b2" strokeWidth="3" />
            <rect x="472" y="42" width="36" height="114" rx="4" fill="#0891b2" />
            <text x="150" y="196" textAnchor="middle" fill="var(--vi-muted)" fontSize="11" className="mono">C1</text>
            <text x="320" y="196" textAnchor="middle" fill="var(--vi-muted)" fontSize="11" className="mono">C2 (VI)</text>
            <text x="490" y="196" textAnchor="middle" fill="var(--vi-muted)" fontSize="11" className="mono">Void Leg</text>
          </svg>
        )}
      </div>
      <figcaption className="vi-caption">
        {t('Synthetic 3D candle study: switch between Volume Imbalance (2-candle body gap with overlapping wicks), Liquidity Void (multi-candle expansion leg), and True Opening Gap (zero overlap). Shaded band marks the active zone; amber line marks 50% CE.')}
      </figcaption>
    </figure>
  );
};
