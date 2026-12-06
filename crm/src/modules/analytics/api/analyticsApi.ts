import { ApiClient } from '@/lib/api/ApiClient'
import type { AnalyticsPeriod, AnalyticsSummary } from '../types'

class AnalyticsApi extends ApiClient {
  constructor() {
    super('/api/analytics/')
  }

  summary(
    period: AnalyticsPeriod,
    options?: { signal?: AbortSignal; date?: string; specialist?: string },
  ) {
    return this.get<AnalyticsSummary>('summary/', {
      signal: options?.signal,
      params: { period, date: options?.date, specialist: options?.specialist || undefined },
    })
  }
}

export const analyticsApi = new AnalyticsApi()
