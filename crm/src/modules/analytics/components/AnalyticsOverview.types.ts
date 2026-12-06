import type { Specialist } from '@/modules/specialists/types'
import type { useAnalytics } from '../hooks/useAnalytics'
import type { AnalyticsSummary } from '../types'
export interface AnalyticsOverviewProps {
  summary: AnalyticsSummary
  analytics: ReturnType<typeof useAnalytics>
  specialists: readonly Specialist[]
}
