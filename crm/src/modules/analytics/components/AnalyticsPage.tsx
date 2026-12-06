import { useState } from 'react'

import { useLocale } from '@/lib/i18n/LocaleContext'
import { EmptyState } from '@/ui/EmptyState'
import { Loader } from '@/ui/Loader'
import { PageHeader } from '@/ui/PageHeader'
import { Button } from '@/ui/Button'
import { DateNavigator } from '@/ui/DateNavigator'
import { useSpecialists } from '@/modules/specialists/hooks/useSpecialists'
import { AnalyticsOverview } from './AnalyticsOverview'
import { useAnalytics } from '../hooks/useAnalytics'
import { hasAnalyticsData, periodLabelKeys } from '../model'
import { type AnalyticsPeriod } from '../types'
import { AnalyticsKpiRow } from './AnalyticsKpiRow'
import { RevenueCard } from './RevenueCard'
import { SpecialistLoadCard } from './SpecialistLoadCard'
import { StatusMixCard } from './StatusMixCard'
import { TopServicesCard } from './TopServicesCard'
import './analytics.css'

export function AnalyticsPage() {
  const { t } = useLocale()
  const analytics = useAnalytics()
  const specialists = useSpecialists().specialists
  const [detailed, setDetailed] = useState(false)
  const summary = analytics.summary

  return (
    <section className="analytics-page">
      <PageHeader title={t('analyticsTitle')} />
      <div className="analytics-tabs" role="tablist" aria-label={t('analyticsTitle')}>
        <button
          type="button"
          role="tab"
          aria-selected={!detailed}
          onClick={() => setDetailed(false)}
        >
          {t('journalTitle')}
        </button>
        <button type="button" role="tab" aria-selected={detailed} onClick={() => setDetailed(true)}>
          {t('analyticsDetails')}
        </button>
      </div>
      <div className="analytics-periods">
        <DateNavigator
          value={analytics.date}
          label={t('analyticsDate')}
          previousLabel={t('journalPreviousDay')}
          nextLabel={t('journalNextDay')}
          onChange={analytics.setDate}
          onShift={analytics.shiftDate}
        />
        {[1, 7, 30, 365].map((period) => (
          <Button
            key={period}
            kind={analytics.period === period ? 'primary' : 'quiet'}
            onClick={() => analytics.setPeriod(period as AnalyticsPeriod)}
          >
            {t(periodLabelKeys[period as AnalyticsPeriod])}
          </Button>
        ))}
      </div>
      {analytics.isLoading ? <Loader label={t('loading')} /> : null}

      {!analytics.isLoading && !summary ? (
        <EmptyState
          icon="analytics"
          title={t('analyticsEmptyTitle')}
          description={t('analyticsNoData')}
        />
      ) : null}

      {summary && !detailed ? (
        <AnalyticsOverview summary={summary} analytics={analytics} specialists={specialists} />
      ) : null}
      {summary && detailed && hasAnalyticsData(summary) ? (
        <>
          <AnalyticsKpiRow summary={summary} />

          <div className="analytics-grid">
            <RevenueCard points={summary.revenue_by_day} currency={summary.currency} />
            <SpecialistLoadCard items={summary.specialist_load} currency={summary.currency} />
            <StatusMixCard items={summary.status_breakdown} />
            <TopServicesCard items={summary.top_services} currency={summary.currency} />
          </div>
        </>
      ) : null}
    </section>
  )
}
