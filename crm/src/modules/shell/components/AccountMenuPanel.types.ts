import type { useProfileMenu } from '../hooks/useProfileMenu'
import type { EntityId } from '@/lib/api/entityId'
export interface AccountMenuPanelProps {
  menu: ReturnType<typeof useProfileMenu>
  activeBranchId: EntityId | null
  onNavigate: () => void
}
