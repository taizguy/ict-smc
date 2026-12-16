import { useEffect } from 'react';

/** Auto ads use a fresh document on navigation. Never refresh existing AdSense units. */
export function AdsenseLoader() {
  useEffect(() => {
    const eligible = /^\/(?:ur\/)?(?:$|curriculum\/$|learn\/|masood\/(?:$|lectures\/|playlists\/)|tools\/(?:glossary\/|masterclass\/))/.test(location.pathname)
      && !document.querySelector('meta[name="robots"]')?.getAttribute('content')?.includes('noindex');
    if (!eligible || document.getElementById('learnsmc-adsense') || import.meta.env.VITE_ADSENSE_ENABLED !== 'true') return;
    const script = document.createElement('script');
    script.id = 'learnsmc-adsense';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6985025314302607';
    document.head.appendChild(script);
  }, []);
  return null;
}
