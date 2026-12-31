import React, { useEffect, useRef, useState } from 'react';
import './mentor-fox.css';
import {
  getMentorPageContext,
  hasShoulderTappedRoute,
  loadFoxParked,
  loadFoxSide,
  loadFoxSnoozed,
  markShoulderTappedRoute,
  saveFoxSnoozed,
  setExplicitVisualsTab,
  subscribeMentorPageContext,
  subscribeMentorPrefs,
  type FoxSide,
} from '../../utils/mentor/mentorContext';
import { hasActiveVisualStepControls } from '../../utils/mentor/visualSpotlight';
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

function getParkedX(side: FoxSide, rtl: boolean): number {
  if (typeof window === 'undefined') return EDGE_MARGIN_PX;
  const vw = window.innerWidth || 1280;
  const fw = getFoxWidthPx();
  const isLeftCorner = (rtl && side === 'end') || (!rtl && side === 'start');
  if (isLeftCorner) return EDGE_MARGIN_PX;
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
  const initialSide = loadFoxSide();
  const initialRtl = getIsRtl();
  const xRef = useRef<number>(getParkedX(initialSide, initialRtl));
  const dirRef = useRef<1 | -1>(initialRtl ? 1 : -1);

  const [phase, setPhase] = useState<IdlePhase>('laying');
  const [facingLeft, setFacingLeft] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [examLocked, setExamLocked] = useState<boolean>(() => getMentorPageContext().examLocked);
  const [isCanvasRoute, setIsCanvasRoute] = useState<boolean>(() => getIsCanvasRoute());
  const [canvasInteracted, setCanvasInteracted] = useState<boolean>(false);
  const [isRtl, setIsRtl] = useState<boolean>(() => initialRtl);
  const [foxSide, setFoxSide] = useState<FoxSide>(() => initialSide);
  const [foxSnoozed, setFoxSnoozed] = useState<boolean>(() => loadFoxSnoozed());
  const [shoulderTap, setShoulderTap] = useState<{ text: string; prompt: string } | null>(null);
  const [routePath, setRoutePath] = useState<string>(() => getMentorPageContext().route);
  const [pillAlign, setPillAlign] = useState<'left' | 'right'>(() =>
    (initialRtl && initialSide === 'end') || (!initialRtl && initialSide === 'start') ? 'left' : 'right',
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  // Sync persisted foxParked + session-only foxSide / foxSnoozed preferences
  useEffect(() => {
    onSyncFoxParked(loadFoxParked());
    setFoxSide(loadFoxSide());
    setFoxSnoozed(loadFoxSnoozed());
    return subscribeMentorPrefs(() => {
      setFoxSide(loadFoxSide());
      setFoxSnoozed(loadFoxSnoozed());
    });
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

    let lastPathname = window.location.pathname;
    const initial = getMentorPageContext();
    setExamLocked(initial.examLocked);
    setIsCanvasRoute(getIsCanvasRoute());
    setIsRtl(getIsRtl());

    const unsubscribe = subscribeMentorPageContext((next) => {
      if (next.rawPathname !== lastPathname) {
        lastPathname = next.rawPathname;
        setCanvasInteracted(false);
        setShoulderTap(null);
      }
      setRoutePath(next.route);
      setExamLocked(next.examLocked);
      setIsCanvasRoute(getIsCanvasRoute());
      setIsRtl(getIsRtl());
    });

    const onPointerDown = (e: PointerEvent) => {
      if (e.target instanceof Element && e.target.closest('canvas')) {
        setCanvasInteracted(true);
      }
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    return () => {
      unsubscribe();
      window.removeEventListener('pointerdown', onPointerDown);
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
        if (foxSnoozed) saveFoxSnoozed(false);
        onOpen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onOpen, foxSnoozed]);

  const isParked =
    foxParked || examLocked || isCanvasRoute || canvasInteracted || prefersReducedMotion;

  const syncPillAlign = () => {
    if (typeof window === 'undefined') return;
    const vw = window.innerWidth || 1280;
    const center = xRef.current + getFoxWidthPx() / 2;
    setPillAlign(center >= vw / 2 ? 'right' : 'left');
  };

  // Track explicit tab:'visuals' on learnsmc:open-mentor so 0-visual pages only stay on Visuals if requested
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onMentorOpenEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ tab?: string }>).detail;
      setExplicitVisualsTab(detail?.tab === 'visuals');
    };
    window.addEventListener('learnsmc:open-mentor', onMentorOpenEvent);
    return () => window.removeEventListener('learnsmc:open-mentor', onMentorOpenEvent);
  }, []);

  // Snap to parked corner whenever parked, flipped, or resized
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const applyTransform = () => {
      const parkedX = getParkedX(foxSide, isRtl);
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
      syncPillAlign();
    };
    applyTransform();
    window.addEventListener('resize', applyTransform, { passive: true });
    return () => window.removeEventListener('resize', applyTransform);
  }, [isParked, isRtl, isOpen, foxSide, foxSnoozed]);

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

  // Only inspect viewport visuals when hovered & deck is closed & not snoozed
  const viewportCtx = useViewportContext(
    !isOpen && !examLocked && !foxSnoozed,
    examLocked,
  );

  // Distraction-budgeted Shoulder Taps (max 1 per route per session; never during examLocked/snoozed/open)
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof document === 'undefined' ||
      isOpen ||
      examLocked ||
      foxSnoozed ||
      hasShoulderTappedRoute(routePath)
    ) {
      return;
    }

    const mainEl = document.querySelector('main');
    if (!mainEl) return;

    // 1. Quiz / Chart Lab 2-miss detector
    const seenWrongKeys = new Set<string>();
    const checkWrongFeedback = () => {
      if (hasShoulderTappedRoute(routePath)) return;
      const wrongNodes = mainEl.querySelectorAll(
        '[data-result="wrong"], [data-status="wrong"], .is-wrong, .chapter-quiz-feedback.is-incorrect, [aria-invalid="true"]',
      );
      for (const node of wrongNodes) {
        const key = (node.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80);
        if (key) seenWrongKeys.add(key);
      }
      if (seenWrongKeys.size >= 2) {
        markShoulderTappedRoute(routePath);
        syncPillAlign();
        setShoulderTap({
          text: isRtl ? 'دو غلطیاں — سقراطی اشارے کے لیے ٹیپ کریں' : 'Two misses here — tap for a Socratic hint',
          prompt: `Give me a Socratic hint for ${document.title.replace(/\s*\|\s*LearnSMC.*$/i, '').trim() || 'this exercise'}`,
        });
      }
    };

    const obs = new MutationObserver(checkWrongFeedback);
    obs.observe(mainEl, { childList: true, subtree: true, attributes: true });
    return () => obs.disconnect();
  }, [isOpen, examLocked, foxSnoozed, routePath, isRtl]);

  // 2. 45s dwell on an interactive multi-step chapter visual
  const activeVisualId = viewportCtx.activeVisual?.visualId;
  const activeVisualTitle = viewportCtx.activeVisual?.title;
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      isOpen ||
      examLocked ||
      foxSnoozed ||
      !activeVisualId ||
      hasShoulderTappedRoute(routePath) ||
      !routePath.startsWith('/learn/') ||
      !hasActiveVisualStepControls(activeVisualId)
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      if (hasShoulderTappedRoute(routePath)) return;
      markShoulderTappedRoute(routePath);
      syncPillAlign();
      setShoulderTap({
        text: isRtl ? 'اس ڈایاگرام کی مختصر وضاحت دیکھنا چاہیں گے؟' : 'Want a quick walkthrough of this diagram?',
        prompt: `Explain this diagram: ${activeVisualTitle || 'this figure'}`,
      });
    }, 45000);

    return () => window.clearTimeout(timer);
  }, [isOpen, examLocked, foxSnoozed, activeVisualId, activeVisualTitle, routePath, isRtl]);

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

  if (foxSnoozed) {
    const snoozeLeft = (isRtl && foxSide === 'end') || (!isRtl && foxSide === 'start');
    return (
      <button
        type="button"
        className={`mentor-fox-snooze-dot${snoozeLeft ? ' is-start' : ''}`}
        aria-label="Open LearnSMC Mentor"
        data-fox-state={effectiveState}
        title="Open LearnSMC Mentor"
        onClick={() => {
          saveFoxSnoozed(false);
          onOpen();
        }}
      >
        <span className="mentor-fox-snooze-core" aria-hidden="true" />
      </button>
    );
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

  const openShoulderTap = () => {
    if (!shoulderTap) return;
    const prompt = shoulderTap.prompt;
    setShoulderTap(null);
    window.dispatchEvent(
      new CustomEvent('learnsmc:open-mentor', {
        detail: { tab: 'chat', query: prompt },
      }),
    );
  };

  return (
    <div className="mentor-fox-rail" aria-hidden={false}>
      <div
        ref={actorRef}
        className="mentor-fox-actor"
        style={{ transform: `translate3d(${Math.round(xRef.current)}px, 0, 0)` }}
      >
        {shoulderTap && !examLocked && (
          <div className={`mentor-fox-tap-pill is-align-${pillAlign}`} dir={isRtl ? 'rtl' : 'ltr'}>
            <button type="button" className="mentor-fox-tap-body" onClick={openShoulderTap}>
              {shoulderTap.text}
            </button>
            <button
              type="button"
              className="mentor-fox-tap-dismiss"
              aria-label="Dismiss hint"
              onClick={() => setShoulderTap(null)}
            >
              ×
            </button>
          </div>
        )}
        <button
          type="button"
          className="mentor-fox-btn"
          aria-label="Open LearnSMC Mentor"
          data-fox-state={effectiveState}
          onClick={() => {
            setExplicitVisualsTab(false);
            onOpen();
          }}
          onMouseEnter={() => {
            syncPillAlign();
            setIsHovered(true);
          }}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={() => {
            syncPillAlign();
            setIsHovered(true);
          }}
          onBlur={() => setIsHovered(false)}
        >
          {isHovered && !shoulderTap && (
            <span className={`mentor-fox-pill is-align-${pillAlign}`} dir={isRtl ? 'rtl' : 'ltr'}>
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
