import React, { useEffect, useRef, useState } from 'react';
import type * as ThreeNS from 'three';
import { Compass, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import { useInViewOnce } from '../hooks/useInViewOnce';
import { useTranslation } from '../i18n/TranslationProvider';

type PhaseBranch = 'bullish' | 'range' | 'transition';
type CameraMode = 'orbit' | 'profile';

const branchConfig: Record<
  PhaseBranch,
  { label: string; badge: string; summary: string; pathY: number[]; color: number }
> = {
  bullish: {
    label: 'Bullish Trend Staircase',
    badge: 'HH / HL Sequence',
    summary: 'Higher highs and higher lows step upward cleanly along the trend channel.',
    pathY: [-1.45, -0.65, -0.95, -0.05, -0.35, 0.55, 0.25, 1.15, 1.65],
    color: 0x059669,
  },
  range: {
    label: 'Consolidation Box',
    badge: 'EQH / EQL Box',
    summary: 'Price rotates horizontally between fixed resistance and support shelves.',
    pathY: [-0.8, 0.85, -0.75, 0.82, -0.78, 0.84, -0.72, 0.8, -0.7],
    color: 0xd97706,
  },
  transition: {
    label: 'Transition Break',
    badge: 'Box -> Breakout',
    summary: 'Price compresses inside a box, breaks above the ceiling, and retests it.',
    pathY: [-0.6, 0.35, -0.55, 0.38, -0.5, 1.15, 0.45, 1.45, 1.85],
    color: 0x0f766e,
  },
};

export function TrendRangeScene({ staticOnly = false }: { staticOnly?: boolean }) {
  const { t } = useTranslation();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const inView = useInViewOnce(mountRef, staticOnly);
  const [branch, setBranch] = useState<PhaseBranch>('bullish');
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

      const nodes: ThreeNS.Mesh[] = [];
      for (let i = 0; i < 9; i++) {
        const node = new THREE.Mesh(
          new THREE.SphereGeometry(0.14, 16, 16),
          new THREE.MeshStandardMaterial({ color: 0x059669 }),
        );
        scene.add(node);
        nodes.push(node);
      }

      const lineMat = new THREE.LineBasicMaterial({ color: 0x059669 });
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
    <figure className="tr-figure" data-tr-figure="tr-3d-state">
      <div className="tr-figure-head">
        <span className="tr-head-title">
          <Sparkles size={16} aria-hidden="true" />
          <span>{t('3D Market-Phase State Machine')}</span>
        </span>
        <span className="tr-badge">{t(active.badge)}</span>
      </div>

      <div className="tr-controls-row">
        {(Object.keys(branchConfig) as PhaseBranch[]).map((key) => (
          <button
            key={key}
            type="button"
            className={`tr-btn ${branch === key ? 'is-active' : ''}`}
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
          className="tr-btn"
          onClick={() => setCameraMode((m) => (m === 'orbit' ? 'profile' : 'orbit'))}
        >
          <Compass size={14} aria-hidden="true" />
          <span>{cameraMode === 'orbit' ? t('Side Profile') : t('State Orbit')}</span>
        </button>
        <button type="button" className="tr-btn is-primary" onClick={() => setPlaying((p) => !p)}>
          {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          <span>{playing ? t('Pause') : t('Play')}</span>
        </button>
        <button type="button" className="tr-btn" onClick={() => { setPlaying(false); setProgress(0.12); }}>
          <RotateCcw size={14} aria-hidden="true" />
          <span>{t('Reset')}</span>
        </button>
      </div>

      {staticOnly ? (
        <svg viewBox="0 0 720 200" className="tr-svg" role="img" aria-label={t('3D Market-Phase State Machine')}>
          <rect x="14" y="14" width="692" height="172" rx="10" fill="var(--rr-paper)" stroke="var(--tr-border)" />
          <path d="M60 154 L155 112 L215 130 L325 78 L385 98 L510 48 L630 34" fill="none" stroke="#059669" strokeWidth="3" />
        </svg>
      ) : (
        <div ref={mountRef} className="tr-canvas-host" />
      )}

      <figcaption className="tr-caption">
        <span>{t(active.summary)}</span> — <em>{t('Synthetic illustration — not live quotes.')}</em>
      </figcaption>
    </figure>
  );
}
