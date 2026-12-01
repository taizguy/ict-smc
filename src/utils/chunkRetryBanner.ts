/** Render a non-destructive floating retry banner without replacing visible prerendered content. */
export function showChunkRetryBanner(message = 'Some interactive controls could not load.'): void {
  if (typeof document === 'undefined' || document.getElementById('learnsmc-chunk-retry-banner')) return;
  const banner = document.createElement('div');
  banner.id = 'learnsmc-chunk-retry-banner';
  banner.dataset.chunkRetryBanner = 'true';
  banner.setAttribute('role', 'status');
  banner.setAttribute('aria-live', 'polite');
  Object.assign(banner.style, {
    position: 'fixed',
    bottom: '16px',
    right: '16px',
    zIndex: '9999',
    maxWidth: '340px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 14px',
    borderRadius: '12px',
    background: '#121c32',
    color: '#ffffff',
    border: '1px solid rgba(255,255,255,0.16)',
    boxShadow: '0 8px 24px rgba(18,28,50,0.22)',
    font: '13px/1.4 var(--font-sans, system-ui, sans-serif)',
  });

  const text = document.createElement('span');
  text.textContent = message;
  text.style.flex = '1';

  const reloadBtn = document.createElement('button');
  reloadBtn.type = 'button';
  reloadBtn.textContent = 'Reload';
  Object.assign(reloadBtn.style, {
    padding: '6px 10px',
    borderRadius: '8px',
    border: 'none',
    background: '#23796d',
    color: '#ffffff',
    fontWeight: '600',
    cursor: 'pointer',
  });
  reloadBtn.addEventListener('click', () => window.location.reload());

  const dismissBtn = document.createElement('button');
  dismissBtn.type = 'button';
  dismissBtn.textContent = 'Dismiss';
  dismissBtn.setAttribute('aria-label', 'Dismiss notice');
  Object.assign(dismissBtn.style, {
    padding: '6px 8px',
    borderRadius: '8px',
    border: '1px solid rgba(255,255,255,0.22)',
    background: 'transparent',
    color: '#ffffff',
    cursor: 'pointer',
  });
  dismissBtn.addEventListener('click', () => banner.remove());

  banner.append(text, reloadBtn, dismissBtn);
  document.body?.appendChild(banner);
}
