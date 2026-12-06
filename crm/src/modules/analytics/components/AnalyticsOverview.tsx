import { formatMoney } from '@/lib/format/money'
import { useLocale } from '@/lib/i18n/LocaleContext'
import { statusMeta } from '@/modules/journal/model'
import { Button } from '@/ui/Button'
import { Card } from '@/ui/Card'
import { DonutChart } from '@/ui/charts/DonutChart'
import { Icon } from '@/ui/Icon'
import { SelectField } from '@/ui/SelectField'
import type { AnalyticsOverviewProps } from './AnalyticsOverview.types'

const statuses = ['completed', 'cancelled', 'pending', 'confirmed', 'no_show'] as const

export function AnalyticsOverview({ summary, analytics, specialists }: AnalyticsOverviewProps) {
  const { t } = useLocale()
  const segments = statuses.map((status) => ({
    id: status,
    label: t(statusMeta[status].labelKey),
    value: summary.status_breakdown.find((item) => item.status === status)?.count ?? 0,
    tone:
      status === 'confirmed'
        ? ('primary' as const)
        : status === 'cancelled'
          ? ('danger' as const)
          : statusMeta[status].tone,
  }))
  const revenue = summary.specialist_load.map((item) => ({
    id: String(item.specialist_id),
    label: item.specialist_name,
    value: Number(item.revenue),
    tone: 'primary' as const,
  }))
  const options = [
    { value: '', label: t('allSpecialists') },
    ...specialists.map((item) => ({ value: String(item.id), label: item.full_name })),
  ]
  return (
    <div className="analytics-overview">
      <Card className="analytics-donut-card" title={t('analyticsAppointments')}>
        <div className="analytics-donut-card__tools">
          <SelectField
            id="analytics-status-specialist"
            label={t('specialist')}
            hideLabel
            value={analytics.specialist}
            options={options}
            onChange={analytics.setSpecialist}
          />
          <Button
            kind="quiet"
            startIcon={<Icon name="arrow-down" />}
            onClick={analytics.exportSummary}
          >
            {t('analyticsDownload')}
          </Button>
        </div>
        <DonutChart
          segments={segments}
          ariaLabel={t('analyticsStatusMix')}
          value={String(summary.appointments.value)}
          caption={t('analyticsAppointmentsCaption')}
        />
        <div className="analytics-legend">
          {segments
            .filter((item) => item.id !== 'no_show' || item.value > 0)
            .map((item) => (
              <div key={item.id} data-tone={item.tone}>
                <strong>{item.value}</strong>
                <span>{item.label}</span>
              </div>
            ))}
          <div data-tone="info">
            <strong>{summary.appointments.value}</strong>
            <span>{t('analyticsAllAppointments')}</span>
          </div>
        </div>
      </Card>
      <Card className="analytics-donut-card" title={t('analyticsTurnover')}>
        <div className="analytics-donut-card__tools">
          <SelectField
            id="analytics-revenue-specialist"
            label={t('specialist')}
            hideLabel
            value={analytics.specialist}
            options={options}
            onChange={analytics.setSpecialist}
          />
          <Button
            kind="quiet"
            startIcon={<Icon name="arrow-down" />}
            onClick={analytics.exportSummary}
          >
            {t('analyticsDownload')}
          </Button>
        </div>
        <DonutChart
          segments={revenue}
          ariaLabel={t('analyticsRevenue')}
          value={
            summary.revenue.value
              ? formatMoney(summary.revenue.value, summary.currency)
              : t('analyticsNoRecords')
          }
        />
        <div className="analytics-legend analytics-legend--revenue">
          <div data-tone="primary">
            <strong>{formatMoney(summary.revenue.value, summary.currency)}</strong>
            <span>{t('analyticsRevenue')}</span>
          </div>
          <div data-tone="info">
            <strong>{formatMoney(summary.average_check.value, summary.currency)}</strong>
            <span>{t('analyticsAverageCheck')}</span>
          </div>
        </div>
      </Card>
    </div>
  )
}
