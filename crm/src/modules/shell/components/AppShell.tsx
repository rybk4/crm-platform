import { useEffect, useRef, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'

import { AnalyticsPage } from '@/modules/analytics/components/AnalyticsPage'
import { CampaignsPage } from '@/modules/campaigns/components/CampaignsPage'
import { FinancePage } from '@/modules/finance/components/FinancePage'
import { LoyaltyPage } from '@/modules/loyalty/components/LoyaltyPage'
import { DashboardPage } from '@/modules/dashboard/components/DashboardPage'

import { ClientDetailPage } from '@/modules/clients/components/ClientDetailPage'
import { ClientsPage } from '@/modules/clients/components/ClientsPage'
import { JournalPage } from '@/modules/journal/components/JournalPage'
import { ServicesPage } from '@/modules/services/components/ServicesPage'
import { SettingsPage } from '@/modules/settings/components/SettingsPage'
import { SpecialistDetailPage } from '@/modules/specialists/components/SpecialistDetailPage'
import { SpecialistsPage } from '@/modules/specialists/components/SpecialistsPage'
import { useMediaQuery } from '@/lib/browser/useMediaQuery'

import { useLocale } from '@/lib/i18n/LocaleContext'

import { Icon } from '@/ui/Icon'
import { IconButton } from '@/ui/IconButton'
import { SidebarHost } from './SidebarHost'
import { HelpPage } from './HelpPage'
import type { AppShellProps } from './AppShell.types'
export type { AppShellProps } from './AppShell.types'

import './shell.css'
import './sidebar.css'
import './sidebar-responsive.css'
import './profile-menu.css'
import './language-switcher.css'
import './branch-switcher.css'

export function AppShell({ user, onActiveBranchChange, onLocaleChange, onLogout }: AppShellProps) {
  const { t } = useLocale()
  const mobile = useMediaQuery('(max-width: 860px)')
  const location = useLocation()
  const [desktopCollapsed, setDesktopCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const contentRef = useRef<HTMLElement>(null)
  const collapsed = !mobile && desktopCollapsed

  useEffect(() => {
    contentRef.current?.focus()
  }, [location.pathname])

  return (
    <div className="app-shell" data-sidebar-collapsed={collapsed}>
      <a className="skip-link" href="#main-content">
        {t('skipToContent')}
      </a>

      {!mobile || mobileOpen ? (
        <SidebarHost
          collapsed={collapsed}
          mobile={mobile}
          open
          user={user}
          onActiveBranchChange={onActiveBranchChange}
          onClose={() => setMobileOpen(false)}
          onLocaleChange={onLocaleChange}
          onLogout={onLogout}
          onToggleCollapsed={() => setDesktopCollapsed((value) => !value)}
        />
      ) : null}

      <div className="app-workspace">
        {mobile ? (
          <IconButton
            className="mobile-menu-trigger"
            ariaLabel={t('openMenu')}
            ariaControls="app-sidebar"
            expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
          >
            <Icon name="menu" />
          </IconButton>
        ) : null}

        <main ref={contentRef} id="main-content" className="app-content" tabIndex={-1}>
          <Routes>
            <Route path="/" element={<Navigate to="/journal" replace />} />
            <Route
              path="/overview"
              element={<DashboardPage key={user.active_branch ?? 'none'} user={user} />}
            />
            <Route
              path="/journal"
              element={
                <JournalPage
                  key={user.active_branch ?? 'none'}
                  activeBranch={user.active_branch_details}
                />
              }
            />
            <Route path="/clients" element={<ClientsPage />} />
            <Route path="/clients/:clientId" element={<ClientDetailPage />} />
            <Route path="/campaigns" element={<CampaignsPage />} />
            <Route
              path="/specialists"
              element={
                <SpecialistsPage
                  key={user.active_branch ?? 'none'}
                  activeBranch={user.active_branch_details}
                />
              }
            />
            <Route path="/specialists/:specialistId" element={<SpecialistDetailPage />} />
            <Route
              path="/services"
              element={
                <ServicesPage
                  key={user.active_branch ?? 'none'}
                  activeBranch={user.active_branch_details}
                />
              }
            />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/loyalty" element={<LoyaltyPage />} />
            <Route path="/finance" element={<FinancePage />} />
            <Route path="/tutorial" element={<HelpPage kind="tutorial" />} />
            <Route path="/support" element={<HelpPage kind="support" />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}
