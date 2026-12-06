// Original vector assets from the read-only Ana Partners visual reference.
import journal from '@/assets/icons/ana/journal.svg'
import specialists from '@/assets/icons/ana/specialists.svg'
import clients from '@/assets/icons/ana/clients.svg'
import services from '@/assets/icons/ana/services.svg'
import analytics from '@/assets/icons/ana/analytic.svg'
import tutorial from '@/assets/icons/ana/tutorial.svg'
import support from '@/assets/icons/ana/support.svg'
import settings from '@/assets/icons/ana/settings.svg'
import logout from '@/assets/icons/ana/exit.svg'
import calendar from '@/assets/icons/ana/calendar.svg'
import filter from '@/assets/icons/ana/filters.svg'
import type { IconName } from './names'

export const referenceIconAssets: Partial<Record<IconName, string>> = {
  journal,
  specialists,
  clients,
  services,
  analytics,
  note: tutorial,
  phone: support,
  settings,
  logout,
  calendar,
  filter,
}
