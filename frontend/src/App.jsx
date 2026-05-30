import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { AppRoutes } from './routes/AppRoutes';
import { useThemeStore } from './stores/useThemeStore';
import { ErrorBoundary } from './components/system/ErrorBoundary';
import { InstallAppPrompt } from './components/pwa/InstallAppPrompt';
import { registerServiceWorker } from './pwa/registerServiceWorker';

// Initialize React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  const { initTheme } = useThemeStore();
  const { i18n } = useTranslation();

  useEffect(() => {
    initTheme();
    registerServiceWorker();
  }, [initTheme]);

  useEffect(() => {
    document.documentElement.lang = i18n.language;
    document.documentElement.dir = i18n.dir();
    document.body.dir = i18n.dir();
  }, [i18n, i18n.language]);

  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <BrowserRouter>
          <a className="skip-link" href="#main-content">Skip to content</a>
          <AppRoutes />
          <InstallAppPrompt />
        </BrowserRouter>
      </ErrorBoundary>
    </QueryClientProvider>
  );
}

export default App;
