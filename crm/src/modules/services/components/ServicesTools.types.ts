import type { useServiceFilters } from '../hooks/useServiceFilters'
import type { Specialist } from '@/modules/specialists/types'

export interface ServicesToolsProps {
  filters: ReturnType<typeof useServiceFilters>
  specialists: readonly Specialist[]
  onAdd: () => void
  disabled: boolean
}
