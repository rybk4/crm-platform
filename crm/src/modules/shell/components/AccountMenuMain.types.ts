import type { ActiveBranchDetails } from '@/modules/auth/types'
import type { AccountMenuView } from '../hooks/useProfileMenu'
export interface AccountMenuMainProps {
  branch: ActiveBranchDetails | null
  daysLeft: number | null
  onView: (view: AccountMenuView) => void
  onNavigate: () => void
  onLogout: () => void
}
