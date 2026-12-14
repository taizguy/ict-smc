import { useEffect } from 'react';

/** Cookieless Cloudflare Web Analytics for production learnsmc.xyz SPA navigation. */
export function AnalyticsLoader() {
  useEffect(() => {
    const token = (import.meta.env.VITE_CF_ANALYTICS_TOKEN || '').trim();
    if (!import.meta.env.PROD || typeof window === 'undefined' || window.location.hostname !== 'learnsmc.xyz' || !token) {
      return;
    }
    if (document.getElementById('learnsmc-cf-analytics')) return;
    const script = document.createElement('script');
    script.id = 'learnsmc-cf-analytics';
    script.defer = true;
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    script.setAttribute('data-cf-beacon', JSON.stringify({ token, spa: true }));
    document.head.appendChild(script);
  }, []);
  return null;
}
