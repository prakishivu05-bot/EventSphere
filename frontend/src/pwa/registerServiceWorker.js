export const registerServiceWorker = async () => {
  if (!('serviceWorker' in navigator) || import.meta.env.DEV) return null;

  try {
    return await navigator.serviceWorker.register('/sw.js');
  } catch (error) {
    console.warn('Service worker registration failed', error);
    return null;
  }
};

export const requestPushPermission = async () => {
  if (!('Notification' in window)) {
    return { state: 'unsupported' };
  }

  const permission = await Notification.requestPermission();
  const registration = await navigator.serviceWorker?.ready;

  return {
    state: permission,
    registration,
    architecture: {
      subscriptionEndpoint: '/api/push/subscribe',
      notificationTypes: ['ticket', 'reminder', 'check-in', 'moderation'],
      delivery: 'web-push-ready',
    },
  };
};
