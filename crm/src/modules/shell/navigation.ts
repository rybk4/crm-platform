import type { TranslationKey } from '@/lib/i18n/messages'
import type { IconName } from '@/ui/Icon'
import type { AppSection } from './types'

export interface NavigationItem {
  icon: IconName
  labelKey: TranslationKey
  path: string
  section: AppSection
}

export const navigationItems: NavigationItem[] = [
  { section: 'dashboard', labelKey: 'navOverview', icon: 'home', path: '/overview' },
  { section: 'journal', labelKey: 'sidebarAppointments', icon: 'calendar', path: '/journal' },
  { section: 'clients', labelKey: 'navClients', icon: 'clients', path: '/clients' },
  { section: 'specialists', labelKey: 'sidebarTeam', icon: 'team', path: '/specialists' },
  { section: 'services', labelKey: 'navServices', icon: 'services', path: '/services' },
]

export const businessNavigationItems: NavigationItem[] = [
  { section: 'analytics', labelKey: 'navAnalytics', icon: 'analytics', path: '/analytics' },
  { section: 'finance', labelKey: 'navFinances', icon: 'wallet', path: '/finance' },
  { section: 'loyalty', labelKey: 'navLoyalty', icon: 'star', path: '/loyalty' },
  { section: 'campaigns', labelKey: 'navCampaigns', icon: 'mail', path: '/campaigns' },
]
