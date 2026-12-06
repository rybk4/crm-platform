import type { AnalyticsPeriod } from '../types'

export const analyticsKeys = {
  all: ['analytics'] as const,
  summary: (period: AnalyticsPeriod, date?: string, specialist?: string) =>
    [...analyticsKeys.all, 'summary', period, date, specialist] as const,
}
