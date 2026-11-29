import { useEffect, useState, type RefObject } from 'react';

/** Returns true once the referenced element intersects (or nears) the viewport. */
export function useInViewOnce(
  ref: RefObject<Element | null>,
  disabled = false,
  rootMargin = '250px 0px',
): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (disabled || inView) return;
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, disabled, inView, rootMargin]);

  return inView;
}
