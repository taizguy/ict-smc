import React, { useEffect, useState } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';

function formatReturnLabel(fromUrl: string): string {
  const [rawPath, rawHash] = fromUrl.split('#');
  const cleanPath = rawPath.replace(/^\/ur(?=\/)/, '').replace(/\/+$/, '');
  const segments = cleanPath.split('/').filter(Boolean);
  const slug = segments[segments.length - 1] || 'lesson';
  const title = slug
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
  if (!rawHash) return title;
  const secMatch = /^rr-section-(\d+)$/.exec(rawHash);
  if (secMatch) {
    return `${title} (Section ${Number(secMatch[1]) + 1})`;
  }
  return `${title} (#${rawHash})`;
}

function parseSafeFromParam(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const from = params.get('from');
  if (!from) return null;
  if (!from.startsWith('/') || from.startsWith('//') || /[\r\n]/.test(from)) return null;
  return from;
}

export const ReturnToSectionBanner: React.FC = () => {
  const { t } = useTranslation();
  const [fromUrl, setFromUrl] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const sync = () => {
      setDismissed(false);
      setFromUrl(parseSafeFromParam());
    };
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  if (!fromUrl || dismissed) return null;

  const targetLabel = formatReturnLabel(fromUrl);

  return (
    <nav className="rr-return-banner" aria-label={t('Return to previous reading section')}>
      <a className="rr-return-link" href={fromUrl}>
        <ArrowLeft size={16} aria-hidden="true" />
        <span>
          {t('Return to')}: {targetLabel}
        </span>
      </a>
      <button
        type="button"
        className="rr-return-dismiss"
        onClick={() => setDismissed(true)}
        aria-label={t('Dismiss return notice')}
      >
        <X size={15} aria-hidden="true" />
      </button>
    </nav>
  );
};
