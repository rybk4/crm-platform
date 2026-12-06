import type { Branch } from '@/modules/organizations/types'
import type { useSpecialists } from '../hooks/useSpecialists'
import type { Specialist } from '../types'

export interface SpecialistAboutPanelProps {
  specialist: Specialist
  branches: readonly Branch[]
  specialists: ReturnType<typeof useSpecialists>
  onCancel: () => void
}
