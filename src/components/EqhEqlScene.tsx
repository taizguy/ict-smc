import React, { useEffect, useRef, useState } from 'react';
import type * as ThreeNS from 'three';
import { Compass, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import { useInViewOnce } from '../hooks/useInViewOnce';
import { useTranslation } from '../i18n/TranslationProvider';

type ShelfBranch = 'exact-eqh' | 'relative-eql' | 'acceptance';
type CameraMode = 'orbit' | 'profile';

const branchConfig: Record<
  ShelfBranch,
  { label: string; badge: string; summary: string; pathY: number[]; shelfY: number; color: number }
> = {
  'exact-eqh': {
    label: 'Exact EQH Sweep',
    badge: 'Double Top Swept',
    summary: 'Price builds an exact double-top EQH shelf, sweeps above it, and closes back below.',
    pathY: [-0.6, 1.35, 0.25, 1.36, 0.4, 1.78, 0.8, -0.2, -0.9],
    shelfY: 1.36,
    color: 0x7c3aed,
  },
  'relative-eql': {
    label: 'Relative EQL Sweep',
    badge: 'Clustered Lows Swept',
    summary: 'Price forms a relative EQL cluster, dips below both lows, and reclaims upward.',
    pathY: [0.6, -1.25, -0.25, -1.18, -0.35, -1.72, -0.75, 0.25, 0.95],
    shelfY: -1.22,
    color: 0xe11d48,
  },
  acceptance: {
    label: 'True Breakout Acceptance',
    badge: 'Hold Above Shelf',
    summary: 'Candle bodies close and hold above the EQH shelf—confirming acceptance, not a sweep.',
    pathY: [-0.7, 1.2, 0.35, 1.22, 0.75, 1.55, 1.65, 1.85, 2.05],
    shelfY: 1.22,
    color: 0x059669,
  },
};

export function EqhEqlScene({ staticOnly = false }: { staticOnly?: boolean }) {
  const { t } = useTranslation();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const inView = useInViewOnce(mountRef, staticOnly);
  const [branch, setBranch] = useState<ShelfBranch>('exact-eqh');
  const [cameraMode, setCameraMode] = useState<CameraMode>('orbit');
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0.78);

  const branchRef = useRef(branch);
  const camRef = useRef(cameraMode);
  const playingRef = useRef(playing);
  const progRef = useRef(progress);

  branchRef.current = branch;
  camRef.current = cameraMode;
  playingRef.current = playing;
  progRef.current = progress;

  useEffect(() => {
    if (staticOnly || !inView || !mountRef.current) return;
    const container = mountRef.current;
    const height = 270;
    let cancelled = false;
    let rafId = 0;
    let renderer: ThreeNS.WebGLRenderer | null = null;
    let onResize: (() => void) | undefined;

    import('three').then((THREE) => {
      if (cancelled || !mountRef.current) return;
      const width = container.clientWidth || 680;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        return;
      }

      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(4.5, 2.0, 6.8);
      camera.lookAt(0, 0.1, 0);

      scene.add(new THREE.AmbientLight(0xffffff, 0.85));
      const dir = new THREE.DirectionalLight(0xffffff, 0.9);
      dir.position.set(5, 8, 6);
      scene.add(dir);

      const shelfMesh = new THREE.Mesh(
        new THREE.BoxGeometry(7.2, 0.12, 1.5),
        new THREE.MeshStandardMaterial({ color: 0x7c3aed, transparent: true, opacity: 0.65 }),
      );
      scene.add(shelfMesh);

      const nodes: ThreeNS.Mesh[] = [];
      for (let i = 0; i < 9; i++) {
        const node = new THREE.Mesh(
          new THREE.SphereGeometry(0.14, 16, 16),
          new THREE.MeshStandardMaterial({ color: 0x7c3aed }),
        );
        scene.add(node);
        nodes.push(node);
      }

      const lineMat = new THREE.LineBasicMaterial({ color: 0x7c3aed });
      const lineGeo = new THREE.BufferGeometry().setFromPoints(
        new Array(9).fill(0).map((_, i) => new THREE.Vector3(-3.2 + i * 0.8, 0, 0)),
      );
      scene.add(new THREE.Line(lineGeo, lineMat));

      let lastTime = performance.now();

      const animate = (now: number) => {
        if (cancelled) return;
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        if (playingRef.current) {
          const next = (progRef.current + dt * 0.28) % 1.05;
          progRef.current = next;
          setProgress(next);
        }
        const cfg = branchConfig[branchRef.current];
        lineMat.color.setHex(cfg.color);
        (shelfMesh.material as ThreeNS.MeshStandardMaterial).color.setHex(cfg.color);
        shelfMesh.position.y = cfg.shelfY;

        const activeCount = Math.max(1, Math.min(9, Math.round(progRef.current * 9)));
        const pts: ThreeNS.Vector3[] = [];
        for (let i = 0; i < 9; i++) {
          const x = -3.2 + i * 0.8;
          const y = cfg.pathY[i];
          (nodes[i].material as ThreeNS.MeshStandardMaterial).color.setHex(cfg.color);
          nodes[i].visible = i < activeCount;
          nodes[i].position.set(x, y, 0);
          pts.push(new THREE.Vector3(x, i < activeCount ? y : cfg.pathY[activeCount - 1], 0));
        }
        lineGeo.setFromPoints(pts);

        const targetCam =
          camRef.current === 'profile'
            ? new THREE.Vector3(0, 0.15, 7.6)
            : new THREE.Vector3(4.5, 2.0, 6.8);
        camera.position.lerp(targetCam, 0.08);
        camera.lookAt(0, 0.1, 0);

        renderer!.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      };

      rafId = requestAnimationFrame(animate);

      onResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || 680;
        camera.aspect = w / height;
        camera.updateProjectionMatrix();
        renderer.setSize(w, height);
      };
      window.addEventListener('resize', onResize);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (onResize) window.removeEventListener('resize', onResize);
      renderer?.dispose();
    };
  }, [staticOnly, inView]);

  const active = branchConfig[branch];

  return (
    <figure className="eq-figure" data-eq-figure="eq-3d-shelf">
      <div className="eq-figure-head">
        <span className="eq-head-title">
          <Sparkles size={16} aria-hidden="true" />
          <span>{t('3D Equal-Level Liquidity Shelf')}</span>
        </span>
        <span className="eq-badge">{t(active.badge)}</span>
      </div>

      <div className="eq-controls-row">
        {(Object.keys(branchConfig) as ShelfBranch[]).map((key) => (
          <button
            key={key}
            type="button"
            className={`eq-btn ${branch === key ? 'is-active' : ''}`}
            onClick={() => {
              setBranch(key);
              setProgress(0.78);
            }}
          >
            {t(branchConfig[key].label)}
          </button>
        ))}
        <button
          type="button"
          className="eq-btn"
          onClick={() => setCameraMode((m) => (m === 'orbit' ? 'profile' : 'orbit'))}
        >
          <Compass size={14} aria-hidden="true" />
          <span>{cameraMode === 'orbit' ? t('Side Profile') : t('Shelf Orbit')}</span>
        </button>
        <button type="button" className="eq-btn is-primary" onClick={() => setPlaying((p) => !p)}>
          {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          <span>{playing ? t('Pause') : t('Play')}</span>
        </button>
        <button type="button" className="eq-btn" onClick={() => { setPlaying(false); setProgress(0.12); }}>
          <RotateCcw size={14} aria-hidden="true" />
          <span>{t('Reset')}</span>
        </button>
      </div>

      {staticOnly ? (
        <svg viewBox="0 0 720 220" className="eq-svg" role="img" aria-label={t('3D Equal-Level Liquidity Shelf')}>
          <rect x="14" y="14" width="692" height="192" rx="10" fill="var(--rr-paper)" stroke="var(--eq-border)" />
          <line x1="48" y1="68" x2="672" y2="68" stroke="#7c3aed" strokeWidth="2.4" strokeDasharray="6 4" />
          <path d="M75 160 L195 68 L285 126 L385 68 L475 118 L545 42 L630 144" fill="none" stroke="#7c3aed" strokeWidth="3" />
        </svg>
      ) : (
        <div ref={mountRef} className="eq-canvas-host" />
      )}

      <figcaption className="eq-caption">
        <span>{t(active.summary)}</span> — <em>{t('Synthetic illustration — not live quotes.')}</em>
      </figcaption>
    </figure>
  );
}
