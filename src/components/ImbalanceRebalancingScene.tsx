import React, { useEffect, useRef, useState } from 'react';
import { Box, Pause, Play, RotateCcw } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

type RebalanceScenario = 'ce-rebalance' | 'bpr-overlap' | 'breakaway-bypass';

export const ImbalanceRebalancingScene: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const [scenario, setScenario] = useState<RebalanceScenario>('ce-rebalance');
  const [playing, setPlaying] = useState(true);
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
      camera.position.set(0, 3.2, 8.6);
      camera.lookAt(0, 0.9, 0);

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

      // 3-candle impulse formation (Emerald)
      const c1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.85, 0.62),
        new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.35 }),
      );
      c1.position.set(-2.6, 0.45, 0);

      const c2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.72, 2.3, 0.72),
        new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.32 }),
      );
      c2.position.set(-1.5, 1.45, 0);

      const c3 = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.8, 0.62),
        new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.35 }),
      );
      c3.position.set(-0.4, 2.55, 0);

      // Translucent FVG imbalance ribbon
      const gapRibbon = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 1.15, 0.25),
        new THREE.MeshStandardMaterial({
          color: 0x0891b2,
          transparent: true,
          opacity: 0.28,
          roughness: 0.4,
        }),
      );
      gapRibbon.position.set(0.6, 1.5, -0.35);

      // 50% Consequent Encroachment plane
      const ceLine = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 0.06, 0.32),
        new THREE.MeshStandardMaterial({ color: 0x4f46e5, emissive: 0x4f46e5, emissiveIntensity: 0.25 }),
      );
      ceLine.position.set(0.6, 1.5, -0.35);

      // Opposing BPR ribbon (visible in bpr-overlap scenario)
      const bprRibbon = new THREE.Mesh(
        new THREE.BoxGeometry(4.4, 0.62, 0.3),
        new THREE.MeshStandardMaterial({
          color: 0xd97706,
          transparent: true,
          opacity: 0.45,
          roughness: 0.35,
        }),
      );
      bprRibbon.position.set(1.3, 1.5, 0.05);

      // Animated pullback candle/probe
      const probeA = new THREE.Mesh(
        new THREE.BoxGeometry(0.58, 0.8, 0.58),
        new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35 }),
      );
      const probeB = new THREE.Mesh(
        new THREE.BoxGeometry(0.58, 1.1, 0.58),
        new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.3 }),
      );

      scene.add(c1, c2, c3, gapRibbon, ceLine, bprRibbon, probeA, probeB);

      let clock = 0;
      const tick = () => {
        if (disposed) return;
        if (playingRef.current) clock += 0.016; else if (stepRef.current > 0) { clock += 0.45 * stepRef.current; stepRef.current = 0; }
        const p = reducedMotion ? 0.65 : (clock * 0.38) % 1;
        const mode = scenarioRef.current;

        if (mode === 'ce-rebalance') {
          bprRibbon.visible = false;
          probeA.position.set(0.85, 2.5 - Math.sin(p * Math.PI) * 1.0, 0);
          probeB.position.set(2.1, p > 0.5 ? 1.5 + (p - 0.5) * 3.1 : 1.5, 0);
          probeB.visible = p > 0.45;
          camera.position.set(Math.sin(clock * 0.2) * 0.5, 3.1, 8.5);
        } else if (mode === 'bpr-overlap') {
          bprRibbon.visible = true;
          probeA.position.set(0.85, 2.35 - Math.sin(p * Math.PI) * 0.85, 0);
          probeB.visible = p > 0.4;
          probeB.position.set(2.1, p > 0.4 ? 1.52 + (p - 0.4) * 2.8 : 1.52, 0);
          camera.position.set(0.4 + Math.sin(clock * 0.25) * 0.45, 3.0, 8.2);
        } else {
          // breakaway-bypass: price keeps climbing without returning to gapRibbon
          bprRibbon.visible = false;
          probeA.position.set(0.85, 2.7 + p * 0.65, 0);
          probeB.visible = true;
          probeB.position.set(2.1, 3.1 + p * 1.15, 0);
          camera.position.set(0.2, 3.4, 9.0);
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
    <figure className="ir-card" data-ir-figure="scene">
      <div className="ir-card-head">
        <div className="ir-card-title">
          <Box size={16} aria-hidden="true" />
          <span>{t('3D Rebalancing Scenarios: CE Test, BPR Overlap & Breakaway Bypass')}</span>
        </div>
        {!staticOnly && (
          <div className="ir-btn-row">
            <button
              type="button"
              className={`ir-btn ${scenario === 'ce-rebalance' ? 'is-active' : ''}`}
              onClick={() => setScenario('ce-rebalance')}
            >
              {t('CE 50% Rebalance')}
            </button>
            <button
              type="button"
              className={`ir-btn ${scenario === 'bpr-overlap' ? 'is-active' : ''}`}
              onClick={() => setScenario('bpr-overlap')}
            >
              {t('BPR Overlap')}
            </button>
            <button
              type="button"
              className={`ir-btn ${scenario === 'breakaway-bypass' ? 'is-active' : ''}`}
              onClick={() => setScenario('breakaway-bypass')}
            >
              {t('Breakaway Bypass')}
            </button>
            <button type="button" className="ir-btn" onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{t(playing ? 'Pause' : 'Play')}</span>
            </button>
            <button type="button" className="ir-btn" onClick={() => { setPlaying(false); stepRef.current += 1; }}><span>{t('Step')}</span></button>
            <button type="button" className="ir-btn" onClick={() => setResetTick((v) => v + 1)}>
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('Reset')}</span>
            </button>
          </div>
        )}
      </div>
      <div ref={hostRef} className="ir-canvas-host" aria-label={t('Interactive 3D imbalance rebalancing model')}>
        {staticOnly && (
          <svg viewBox="0 0 640 205" className="ir-svg" role="img" aria-label={t('Interactive 3D imbalance rebalancing model')}>
            <rect width="640" height="205" rx="8" fill="#0f172a" />
            <rect x="130" y="75" width="440" height="58" fill="#0891b230" stroke="#22d3ee" />
            <line x1="130" y1="104" x2="570" y2="104" stroke="#818cf8" strokeWidth="2" strokeDasharray="5 4" />
            <rect x="70" y="132" width="28" height="40" rx="3" fill="#10b981" />
            <rect x="135" y="55" width="32" height="92" rx="3" fill="#10b981" />
            <rect x="200" y="36" width="28" height="38" rx="3" fill="#10b981" />
            <path d="M232 54 L340 104 L460 44" fill="none" stroke="#818cf8" strokeWidth="3.5" />
            <circle cx="340" cy="104" r="6" fill="#fbbf24" />
            <text x="558" y="96" textAnchor="end" fill="#e2e8f0" fontSize="11.5" fontWeight="700" className="mono">
              50% CE Pivot
            </text>
          </svg>
        )}
      </div>
      <figcaption className="ir-caption">
        {t('Synthetic 3D candle study: emerald blocks mark the 3-candle BISI gap, the indigo band marks 50% CE, amber highlights a BPR intersection, and the probe compares CE rebalance vs. breakaway bypass.')}
      </figcaption>
    </figure>
  );
};
