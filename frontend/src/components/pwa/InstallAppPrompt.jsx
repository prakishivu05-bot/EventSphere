import React, { useEffect, useState } from 'react';
import { Download, Bell, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { requestPushPermission } from '../../pwa/registerServiceWorker';

export const InstallAppPrompt = () => {
  const { t } = useTranslation();
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [visible, setVisible] = useState(() => localStorage.getItem('eventsphere_install_dismissed') !== 'true');
  const [modalOpen, setModalOpen] = useState(false);
  const [pushState, setPushState] = useState(Notification?.permission || 'default');

  useEffect(() => {
    const handler = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
      setVisible(localStorage.getItem('eventsphere_install_dismissed') !== 'true');
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const install = async () => {
    if (!deferredPrompt) {
      setModalOpen(true);
      return;
    }
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setVisible(false);
  };

  const dismiss = () => {
    localStorage.setItem('eventsphere_install_dismissed', 'true');
    setVisible(false);
  };

  const enablePush = async () => {
    const result = await requestPushPermission();
    setPushState(result.state);
  };

  if (!visible) return null;

  return (
    <>
      <aside className="fixed bottom-4 left-4 right-4 z-40 rounded-xl border border-card-border bg-black/90 p-4 shadow-2xl backdrop-blur md:left-auto md:w-[420px]" aria-live="polite">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-brand-cyan/15 p-2 text-brand-cyan">
            <Download className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-bold text-white">{t('pwa.installTitle')}</h2>
            <p className="mt-1 text-xs leading-relaxed text-brand-muted">{t('pwa.installDescription')}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={install} className="rounded-lg bg-brand-cyan px-3 py-2 text-xs font-black text-black">
                {t('pwa.install')}
              </button>
              <button onClick={enablePush} className="inline-flex items-center gap-1 rounded-lg border border-card-border px-3 py-2 text-xs font-bold text-white">
                <Bell className="h-3.5 w-3.5" />
                {pushState === 'granted' ? t('common.success') : t('notifications.enable')}
              </button>
              <button onClick={dismiss} className="rounded-lg px-3 py-2 text-xs font-bold text-brand-muted">
                {t('pwa.notNow')}
              </button>
            </div>
          </div>
          <button onClick={dismiss} className="rounded-lg p-1 text-brand-muted hover:text-white" aria-label={t('common.close')}>
            <X className="h-4 w-4" />
          </button>
        </div>
      </aside>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-labelledby="install-modal-title">
          <section className="w-full max-w-md rounded-xl border border-card-border bg-card p-6">
            <h2 id="install-modal-title" className="text-xl font-black text-white">{t('pwa.installTitle')}</h2>
            <p className="mt-2 text-sm text-brand-muted">{t('pwa.installDescription')}</p>
            <p className="mt-4 rounded-lg border border-card-border bg-black/30 p-3 text-xs text-brand-muted">
              Android: use the browser menu and choose Add to Home screen. iOS: use Share, then Add to Home Screen.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setModalOpen(false)} className="rounded-lg border border-card-border px-4 py-2 text-sm font-bold text-white">
                {t('common.close')}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
};
