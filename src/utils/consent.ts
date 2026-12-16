declare global {
  interface Window {
    googlefc?: {
      callbackQueue?: Array<() => void>;
      showRevocationMessage?: () => void;
    };
    __tcfapi?: (command: string, version: number, callback: (tcData: unknown, success: boolean) => void) => void;
  }
}

/**
 * Invoke Google Funding Choices / IAB TCF consent revocation UI when active.
 * Returns true if the CMP UI was triggered, false so callers can fall back to /privacy/#advertising-choices.
 */
export function tryOpenGoogleCmp(): boolean {
  if (typeof window === 'undefined') return false;
  if (typeof window.googlefc?.showRevocationMessage === 'function') {
    window.googlefc.showRevocationMessage();
    return true;
  }
  if (window.googlefc && Array.isArray(window.googlefc.callbackQueue)) {
    window.googlefc.callbackQueue.push(() => {
      window.googlefc?.showRevocationMessage?.();
    });
    return true;
  }
  if (typeof window.__tcfapi === 'function') {
    window.__tcfapi('displayConsentUi', 2, () => {});
    return true;
  }
  return false;
}
