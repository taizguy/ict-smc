import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import type { MentorTab } from './MentorDrawer';

export const MENTOR_OPEN_EVENT = 'learnsmc:open-mentor';

export interface MentorOpenEventDetail {
  elementId?: string;
  tab?: MentorTab;
  query?: string;
}

const MentorDrawer = lazy(() => import('./MentorDrawer'));
const MentorFoxCompanion = lazy(() => import('./MentorFoxCompanion'));

export const MentorLauncher: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [foxParked, setFoxParked] = useState(false);
  const [launchState, setLaunchState] = useState<MentorOpenEventDetail>({});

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

  const handleOpen = useCallback(() => {
    setLaunchState((prev) => ({ ...prev, tab: prev.tab || 'visuals' }));
    setIsOpen(true);
  }, []);

  const handleTogglePark = useCallback(() => {
    setFoxParked((prev) => {
      const next = !prev;
      void import('../../utils/mentor/mentorContext').then((m) => m.saveFoxParked(next));
      return next;
    });
  }, []);

  if (staticOnly || typeof window === 'undefined') return null;

  const isStudioRoute = /^\/(?:ur\/)?tools\/(?:chartlab|backtest|journal|delivery-suite)(?:\/|$)/.test(
    window.location.pathname,
  );

  return (
    <>
      {!isStudioRoute && (
        <Suspense fallback={null}>
          <MentorFoxCompanion
            isOpen={isOpen}
            isThinking={isThinking}
            foxParked={foxParked}
            onSyncFoxParked={setFoxParked}
            onOpen={handleOpen}
          />
        </Suspense>
      )}

      {isOpen && (
        <Suspense fallback={null}>
          <MentorDrawer
            onClose={() => setIsOpen(false)}
            initialTab={launchState.tab}
            initialElementId={launchState.elementId}
            initialQuery={launchState.query}
            foxParked={foxParked}
            onTogglePark={handleTogglePark}
            onThinkingChange={setIsThinking}
          />
        </Suspense>
      )}
    </>
  );
};

export default MentorLauncher;
