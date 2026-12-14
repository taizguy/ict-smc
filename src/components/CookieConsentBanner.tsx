import { useTranslation } from '../i18n/TranslationProvider';
import { useState } from 'react';
import { advertisingAllowed, CONSENT_KEY, CONSENT_EVENT } from '../utils/consent';
export function CookieConsentBanner({ onOpenPrivacyPolicy }: { onOpenPrivacyPolicy: () => void }) {
  const { t, locale } = useTranslation();
  const ur = locale === 'ur';
  const [isOpen, setIsOpen] = useState(() => {
    try { return JSON.parse(localStorage.getItem(CONSENT_KEY) || 'null')?.version !== 2; }
    catch { return true; }
  });
  const save = (advertising: boolean) => {
    try { localStorage.setItem(CONSENT_KEY, JSON.stringify({ version: 2, advertising, timestamp: new Date().toISOString() })); }
    catch { return; }
    setIsOpen(false);
    window.dispatchEvent(new Event(CONSENT_EVENT));
  };
  const isToolRoute = typeof window !== 'undefined' && /^(\/ur)?\/tools\//.test(window.location.pathname);
  return <>
    <button className="underline text-sm p-3 relative z-10" onClick={() => setIsOpen(true)}>{t("Privacy choices")}</button>
    {isOpen && (isToolRoute ? (
      <aside aria-label={t("Privacy choices")} className="fixed bottom-0 inset-x-0 z-50 px-3 py-2 bg-surface/95 border-t border-ink/20 shadow-lg">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
          <p className="m-0">
            {ur ? 'مطالعے کی پیش رفت آپ کے براؤزر میں محفوظ رہتی ہے۔ اشتہارات اختیاری ہیں۔' : 'Study progress is saved locally. Advertising is optional.'}{' '}
            <button className="underline" onClick={onOpenPrivacyPolicy}>{ur ? 'پرائیویسی اور کوکی پالیسی' : 'Privacy and cookie policy'}</button>
          </p>
          <div className="flex items-center gap-2">
            <button className="btn-predikt-secondary min-h-[44px] py-2 px-3 text-xs" onClick={() => save(false)}>{t("Continue without advertising")}</button>
            <button className="btn-predikt-secondary min-h-[44px] py-2 px-3 text-xs" onClick={() => save(true)}>{t("Allow advertising")}</button>
          </div>
        </div>
      </aside>
    ) : (
      <aside aria-label={t("Privacy choices")} className="fixed bottom-0 inset-x-0 z-50 p-4">
        <div className="max-w-3xl mx-auto bg-surface border border-ink/20 rounded-xl p-5 shadow-xl space-y-4 text-sm">
          <h2 className="font-semibold">{t("Your privacy choices")}</h2>
          <p>{t("Study progress and notes are saved in your browser. Advertising is optional. Allowing advertising loads Google AdSense, which may use cookies and process device information. You can change your choice here at any time.")}</p>
          <p><button className="underline" onClick={onOpenPrivacyPolicy}>{t("Read our privacy and cookie policy")}</button></p>
          <div className="flex flex-wrap gap-3">
            <button className="btn-predikt-secondary" onClick={() => save(false)}>{t("Continue without advertising")}</button>
            <button className="btn-predikt-secondary" onClick={() => save(true)}>{t("Allow advertising")}</button>
          </div>
        </div>
      </aside>
    ))}
  </>;
}
