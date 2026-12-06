import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@/ui/fonts.css'
import '@fontsource/ibm-plex-mono/cyrillic-500.css'

import { App } from '@/app/App'
import { AppErrorBoundary } from '@/app/AppErrorBoundary'
import { installMockApi } from '@/mocks/installMockApi'
import './index.css'
import { LocaleProvider } from '@/lib/i18n/LocaleProvider'
import { UiProvider } from '@/ui/UiProvider'
import { ToastProvider } from '@/ui/ToastProvider'
import { ServerStatusBanner } from '@/modules/shell/components/ServerStatusBanner'

// Демо-данные включаются явно; штатно все разделы работают с Django API.
if (import.meta.env.VITE_DEMO_DATA === 'on') installMockApi()

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <LocaleProvider>
          <UiProvider>
            <ServerStatusBanner />
            <AppErrorBoundary>
              <App />
            </AppErrorBoundary>
            <ToastProvider />
          </UiProvider>
        </LocaleProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
