import React, { useEffect, useRef, useState } from 'react';
import './mentor-fox.css';
import { getMentorPageContext, loadFoxParked } from '../../utils/mentor/mentorContext';
import { useViewportContext } from '../../utils/mentor/useViewportContext';

export type FoxState = 'perched' | 'thinking' | 'walking' | 'running' | 'laying' | 'locked';

export const FOX_SPRITE_DIMS: Record<FoxState, { width: number; height: number }> = {
  perched: { width: 250, height: 256 },
  walking: { width: 168, height: 256 },
  running: { width: 206, height: 256 },
  thinking: { width: 155, height: 256 },
  laying: { width: 256, height: 187 },
  locked: { width: 177, height: 256 },
};

export interface MentorFoxCompanionProps {
  isOpen: boolean;
  isThinking: boolean;
  foxParked: boolean;
  onSyncFoxParked: (parked: boolean) => void;
  onOpen: () => void;
}

type IdlePhase = 'walking' | 'running' | 'thinking' | 'laying';

const IDLE_PHASES: IdlePhase[] = ['walking', 'thinking', 'walking', 'laying', 'running'];
const EDGE_MARGIN_PX = 20;

function getFoxWidthPx(): number {
  if (typeof window === 'undefined') return 84;
  return window.innerWidth <= 640 ? 64 : 84;
}

function getIsRtl(): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined') return false;
  return (
    document.documentElement.dir === 'rtl' ||
    window.location.pathname === '/ur' ||
    window.location.pathname.startsWith('/ur/')
  );
}

function getIsCanvasRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname.toLowerCase();
  return (
    p.includes('/tools/chartlab') ||
    p.includes('/tools/chart-lab') ||
    p.includes('/tools/backtest')
  );
}

function getParkedX(): number {
  if (typeof window === 'undefined') return EDGE_MARGIN_PX;
  const vw = window.innerWidth || 1280;
  const fw = getFoxWidthPx();
  if (getIsRtl()) return EDGE_MARGIN_PX;
  return Math.max(EDGE_MARGIN_PX, vw - fw - EDGE_MARGIN_PX);
}

function truncatePillTitle(raw: string): string {
  const clean = raw.replace(/\s+/g, ' ').trim();
  if (clean.length <= 24) return clean;
  return `${clean.slice(0, 23).trimEnd()}…`;
}

export const MentorFoxCompanion: React.FC<MentorFoxCompanionProps> = ({
  isOpen,
  isThinking,
  foxParked,
  onSyncFoxParked,
  onOpen,
}) => {
  const actorRef = useRef<HTMLDivElement | null>(null);
  const xRef = useRef<number>(getParkedX());
  const dirRef = useRef<1 | -1>(getIsRtl() ? 1 : -1);

  const [phase, setPhase] = useState<IdlePhase>('laying');
  const [facingLeft, setFacingLeft] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [examLocked, setExamLocked] = useState<boolean>(() => getMentorPageContext().examLocked);
  const [isCanvasRoute, setIsCanvasRoute] = useState<boolean>(() => getIsCanvasRoute());
  const [canvasInteracted, setCanvasInteracted] = useState<boolean>(false);
  const [isRtl, setIsRtl] = useState<boolean>(() => getIsRtl());
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  // Sync persisted foxParked preference on mount
  useEffect(() => {
    onSyncFoxParked(loadFoxParked());
  }, [onSyncFoxParked]);

  // Watch reduced motion preference
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  // Watch route, RTL, exam lock state, and canvas pointer interaction
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const syncPageFlags = () => {
      setExamLocked(getMentorPageContext().examLocked);
      setIsCanvasRoute(getIsCanvasRoute());
      setIsRtl(getIsRtl());
    };
    syncPageFlags();

    const onPopState = () => {
      setCanvasInteracted(false);
      syncPageFlags();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (e.target instanceof Element && e.target.closest('canvas')) {
        setCanvasInteracted(true);
      }
    };

    window.addEventListener('popstate', onPopState);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    let domObs: MutationObserver | null = null;
    if (typeof MutationObserver !== 'undefined') {
      const target = document.querySelector('main') || document.body;
      domObs = new MutationObserver(() => {
        setExamLocked(getMentorPageContext().examLocked);
        setIsCanvasRoute(getIsCanvasRoute());
        setIsRtl(getIsRtl());
      });
      domObs.observe(target, { childList: true, subtree: true });
    }

    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('pointerdown', onPointerDown);
      domObs?.disconnect();
    };
  }, []);

  // Cmd/Ctrl + K opens Cyber-Deck when closed (ignored inside editable fields)
  useEffect(() => {
    if (isOpen || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        const activeEl = document.activeElement;
        if (
          activeEl instanceof HTMLElement &&
          (activeEl.tagName === 'INPUT' ||
            activeEl.tagName === 'TEXTAREA' ||
            activeEl.tagName === 'SELECT' ||
            activeEl.isContentEditable)
        ) {
          return;
        }
        e.preventDefault();
        onOpen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onOpen]);

  const isParked =
    foxParked || examLocked || isCanvasRoute || canvasInteracted || prefersReducedMotion;

  // Snap to parked corner whenever parked or resized
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const applyTransform = () => {
      const parkedX = getParkedX();
      const maxX = Math.max(EDGE_MARGIN_PX, (window.innerWidth || 1280) - getFoxWidthPx() - EDGE_MARGIN_PX);
      if (isParked) {
        xRef.current = parkedX;
        setFacingLeft(false);
      } else {
        xRef.current = Math.min(Math.max(xRef.current, EDGE_MARGIN_PX), maxX);
      }
      if (actorRef.current) {
        actorRef.current.style.transform = `translate3d(${Math.round(xRef.current)}px, 0, 0)`;
      }
    };
    applyTransform();
    window.addEventListener('resize', applyTransform, { passive: true });
    return () => window.removeEventListener('resize', applyTransform);
  }, [isParked, isRtl, isOpen]);

  // Random idle phase timer (5s–16s) when roaming is active
  useEffect(() => {
    if (isOpen || isParked) return;

    let timerId: number | null = null;
    const scheduleNext = () => {
      const delay = 5000 + Math.floor(Math.random() * 11000);
      timerId = window.setTimeout(() => {
        setPhase((prev) => {
          const pool = IDLE_PHASES.filter((p) => p !== prev);
          return pool[Math.floor(Math.random() * pool.length)] || 'walking';
        });
        if (Math.random() < 0.35) {
          dirRef.current = dirRef.current === 1 ? -1 : 1;
        }
        scheduleNext();
      }, delay);
    };

    scheduleNext();
    return () => {
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [isOpen, isParked]);

  // Smooth rAF locomotion during walking/running
  useEffect(() => {
    if (isOpen || isParked || isHovered || isThinking) return;
    if (phase !== 'walking' && phase !== 'running') return;

    const speed = phase === 'running' ? 115 : 45;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      const vw = window.innerWidth || 1280;
      const maxX = Math.max(EDGE_MARGIN_PX, vw - getFoxWidthPx() - EDGE_MARGIN_PX);
      let nextX = xRef.current + dirRef.current * speed * dt;

      if (nextX <= EDGE_MARGIN_PX) {
        nextX = EDGE_MARGIN_PX;
        dirRef.current = 1;
      } else if (nextX >= maxX) {
        nextX = maxX;
        dirRef.current = -1;
      }

      xRef.current = nextX;
      setFacingLeft(dirRef.current === -1);
      if (actorRef.current) {
        actorRef.current.style.transform = `translate3d(${Math.round(nextX)}px, 0, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    setFacingLeft(dirRef.current === -1);
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isOpen, isParked, isHovered, isThinking, phase]);

  // Only inspect viewport visuals when hovered & deck is closed
  const viewportCtx = useViewportContext(isHovered && !isOpen && !examLocked, examLocked);

  if (isOpen || typeof window === 'undefined') {
    return null;
  }

  let effectiveState: FoxState = phase;
  if (examLocked) {
    effectiveState = 'locked';
  } else if (isThinking) {
    effectiveState = 'thinking';
  } else if (isParked) {
    effectiveState = isCanvasRoute || canvasInteracted ? 'thinking' : 'laying';
  }

  const dims = FOX_SPRITE_DIMS[effectiveState];
  const pillText = examLocked
    ? isRtl
      ? 'امتحان جاری'
      : 'Exam Locked'
    : viewportCtx.activeVisual?.title
      ? `Ask about: ${truncatePillTitle(viewportCtx.activeVisual.title)}`
      : isRtl
        ? 'سائبر فاکس سے پوچھیں'
        : 'Ask Cyber-Fox';

  return (
    <div className="mentor-fox-rail" aria-hidden={false}>
      <div
        ref={actorRef}
        className="mentor-fox-actor"
        style={{ transform: `translate3d(${Math.round(xRef.current)}px, 0, 0)` }}
      >
        <button
          type="button"
          className="mentor-fox-btn"
          aria-label="Open LearnSMC Mentor"
          data-fox-state={effectiveState}
          onClick={onOpen}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={() => setIsHovered(true)}
          onBlur={() => setIsHovered(false)}
        >
          {isHovered && (
            <span className="mentor-fox-pill" dir={isRtl ? 'rtl' : 'ltr'}>
              {pillText}
            </span>
          )}
          <span className="mentor-fox-bob">
            <img
              src={`/mentor-fox/${effectiveState}.webp`}
              width={dims.width}
              height={dims.height}
              decoding="async"
              alt=""
              aria-hidden="true"
              className={`mentor-fox-sprite${facingLeft ? ' is-flipped' : ''}`}
            />
          </span>
        </button>
      </div>
    </div>
  );
};

export default MentorFoxCompanion;
