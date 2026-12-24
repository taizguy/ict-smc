import { useEffect } from 'react';
import { MENTOR_OPEN_EVENT, type MentorOpenEventDetail } from './MentorLauncher';

/**
 * Zero-CLS corner `?` button injector for chapter figures that exist in the
 * lazy-fetched mentor-brain shard. Skipped during SSR / staticOnly prerendering.
 */
export function useVisualExplainBridge(route: string, staticOnly: boolean): void {
  useEffect(() => {
    if (staticOnly || typeof window === 'undefined' || typeof document === 'undefined') return;

    let cancelled = false;
    const mountedButtons: HTMLButtonElement[] = [];
    const adjustedContainers: Array<{ el: HTMLElement; prevPosition: string }> = [];

    import('../../utils/mentor/mentorBrainClient')
      .then(({ getVisualExplanationsForRoute }) => getVisualExplanationsForRoute(route))
      .then((visuals) => {
        if (cancelled || !visuals.length) return;
        const isDark = document.documentElement.dataset.theme === 'dark';

        for (const vis of visuals) {
          const container = document.querySelector(vis.selector);
          if (!(container instanceof HTMLElement)) continue;
          if (container.querySelector('.mentor-vis-btn')) continue;

          if (window.getComputedStyle(container).position === 'static') {
            adjustedContainers.push({ el: container, prevPosition: container.style.position });
            container.style.position = 'relative';
          }

          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'mentor-vis-btn';
          btn.textContent = '?';
          btn.setAttribute('aria-label', 'Explain this visual');
          btn.setAttribute('title', 'Explain this visual');
          Object.assign(btn.style, {
            position: 'absolute',
            top: '8px',
            insetInlineEnd: '8px',
            zIndex: '15',
            width: '28px',
            height: '28px',
            borderRadius: '9999px',
            border: isDark ? '1px solid #2A2A2A' : '1px solid rgba(29, 29, 31, 0.14)',
            background: isDark ? 'rgba(20, 20, 20, 0.9)' : 'rgba(255, 255, 255, 0.92)',
            color: isDark ? '#F5F5F7' : '#1D1D1F',
            fontSize: '13px',
            fontWeight: '700',
            lineHeight: '1',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: isDark ? 'none' : '0 2px 8px rgba(0, 0, 0, 0.12)',
          });

          btn.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            const detail: MentorOpenEventDetail = {
              elementId: vis.elementId,
              tab: 'visuals',
            };
            window.dispatchEvent(new CustomEvent(MENTOR_OPEN_EVENT, { detail }));
          });

          container.appendChild(btn);
          mountedButtons.push(btn);
        }
      })
      .catch(() => {
        // Offline or missing shard: silently skip visual triggers
      });

    return () => {
      cancelled = true;
      for (const btn of mountedButtons) {
        btn.remove();
      }
      for (const { el, prevPosition } of adjustedContainers) {
        el.style.position = prevPosition;
      }
    };
  }, [route, staticOnly]);
}
