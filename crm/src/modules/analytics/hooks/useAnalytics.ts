import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { useLocale } from '@/lib/i18n/LocaleContext'
import { statusMeta } from '@/modules/journal/model'
import { dayKey, shiftDayKey } from '@/lib/datetime/day'

import { analyticsKeys } from '../api/analyticsKeys'
import { analyticsApi } from '../api/analyticsApi'
import type { AnalyticsPeriod } from '../types'

const DEFAULT_PERIOD: AnalyticsPeriod = 1

/** Свод показателей за выбранный период. */
export function useAnalytics(initialPeriod: AnalyticsPeriod = DEFAULT_PERIOD) {
  const { t } = useLocale()
  const [period, setPeriod] = useState<AnalyticsPeriod>(initialPeriod)

  const [date, setDate] = useState(() => dayKey(new Date()))
  const [specialist, setSpecialist] = useState('')

  const query = useQuery({
    queryKey: analyticsKeys.summary(period, date, specialist),
    queryFn: ({ signal }) => analyticsApi.summary(period, { signal, date, specialist }),
  })

  function exportSummary() {
    if (!query.data) return
    const rows = [
      [t('analyticsExportMetric'), t('analyticsTableValue')],
      ...query.data.status_breakdown.map((item) => [
        t(statusMeta[item.status].labelKey),
        String(item.count),
      ]),
      [t('analyticsRevenue'), String(query.data.revenue.value)],
      [t('analyticsAverageCheck'), String(query.data.average_check.value)],
    ]
    const url = URL.createObjectURL(
      new Blob(['\uFEFF' + rows.map((row) => row.join(',')).join('\n')], {
        type: 'text/csv;charset=utf-8',
      }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = `analytics-${date}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return {
    date,
    setDate,
    shiftDate: (direction: number) =>
      setDate((current) => shiftDayKey(current, direction * period)),
    specialist,
    setSpecialist,
    exportSummary,
    period,
    setPeriod,
    summary: query.data,
    isLoading: query.isPending,
  }
}
