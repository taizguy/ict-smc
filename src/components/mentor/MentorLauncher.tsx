import React, { Suspense, lazy, useEffect, useState } from 'react';
import type { MentorTab } from './MentorDrawer';

export const MENTOR_OPEN_EVENT = 'learnsmc:open-mentor';

export interface MentorOpenEventDetail {
  elementId?: string;
  tab?: MentorTab;
  query?: string;
}

const MentorDrawer = lazy(() => import('./MentorDrawer'));

export const MentorLauncher: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [launchState, setLaunchState] = useState<MentorOpenEventDetail>({});
  const [isDark, setIsDark] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark',
  );

  useEffect(() => {
    if (staticOnly || typeof window === 'undefined') return;
    const onOpen = (event: Event) => {
      const detail = (event as CustomEvent<MentorOpenEventDetail>).detail || {};
      setLaunchState(detail);
      setIsOpen(true);
    };
    window.addEventListener(MENTOR_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(MENTOR_OPEN_EVENT, onOpen);
  }, [staticOnly]);

  useEffect(() => {
    if (staticOnly || typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
    const root = document.documentElement;
    const sync = () => setIsDark(root.dataset.theme === 'dark');
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, [staticOnly]);

  if (staticOnly || typeof window === 'undefined') return null;

  return (
    <>
      <button
        type="button"
        aria-label="Open LearnSMC Mentor"
        onClick={() => {
          setLaunchState((prev) => ({ ...prev, tab: prev.tab || 'visuals' }));
          setIsOpen(true);
        }}
        style={{
          position: 'fixed',
          insetInlineEnd: 20,
          bottom: 20,
          zIndex: 75,
          minHeight: 44,
          padding: '0 16px',
          borderRadius: 9999,
          border: isDark ? '1px solid #2A2A2A' : '1px solid transparent',
          background: isDark ? '#FFFFFF' : '#0071E3',
          color: isDark ? '#08090A' : '#FFFFFF',
          boxShadow: isDark ? 'none' : '0 6px 20px rgba(0, 113, 227, 0.28)',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          fontSize: 13,
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        <span>Mentor</span>
      </button>

      {isOpen && (
        <Suspense fallback={null}>
          <MentorDrawer
            onClose={() => setIsOpen(false)}
            initialTab={launchState.tab}
            initialElementId={launchState.elementId}
            initialQuery={launchState.query}
          />
        </Suspense>
      )}
    </>
  );
};

export default MentorLauncher;
