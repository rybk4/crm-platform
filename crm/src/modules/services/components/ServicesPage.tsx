import { useState } from 'react'

import { useLocale } from '@/lib/i18n/LocaleContext'
import { parseEntityId, sameEntityId } from '@/lib/api/entityId'

import { useSpecialists } from '@/modules/specialists/hooks/useSpecialists'
import { ConfirmDialog } from '@/ui/ConfirmDialog'
import { EmptyState } from '@/ui/EmptyState'
import { Loader } from '@/ui/Loader'
import { PageHeader } from '@/ui/PageHeader'
import { Pagination } from '@/ui/Pagination'
import { ServicesTools } from './ServicesTools'
import { useServiceFilters } from '../hooks/useServiceFilters'
import { useServiceDialog } from '../hooks/useServiceDialog'
import { useServices } from '../hooks/useServices'
import type { Service } from '../types'
import { ServiceDialog } from './ServiceDialog'
import { ServiceRow } from './ServiceRow'
import type { ServicesPageProps } from './ServicesPage.types'
export type { ServicesPageProps } from './ServicesPage.types'

import './services.css'

export function ServicesPage({ activeBranch }: ServicesPageProps) {
  const { t } = useLocale()
  const [pendingDelete, setPendingDelete] = useState<Service | null>(null)
  const allSpecialists = useSpecialists().specialists
  const specialists = allSpecialists.filter(
    (item) => !activeBranch || sameEntityId(item.branch, activeBranch.id),
  )
  const services = useServices()
  const branchServices = services.services.filter(
    (item) => !activeBranch || sameEntityId(item.branch_id, activeBranch.id),
  )
  const filters = useServiceFilters(branchServices)
  const dialog = useServiceDialog({
    defaultSpecialistId: filters.specialist
      ? parseEntityId(filters.specialist)
      : (specialists[0]?.id ?? 0),
    services,
  })

  function handleDelete() {
    if (pendingDelete) services.remove.mutate(pendingDelete.id)
    setPendingDelete(null)
  }

  return (
    <section className="services-page">
      <PageHeader title={t('servicesTitle')} />
      <ServicesTools
        filters={filters}
        specialists={specialists}
        onAdd={dialog.openCreate}
        disabled={!activeBranch || !specialists.length}
      />

      {services.isLoading ? <Loader label={t('loading')} /> : null}

      {!services.isLoading && filters.items.length === 0 ? (
        <EmptyState
          icon="services"
          title={t('servicesEmptyTitle')}
          description={t('servicesEmptyDescription')}
        />
      ) : null}

      <div className="service-list">
        {filters.items.map((service) => (
          <ServiceRow
            key={service.id}
            service={service}
            onEdit={dialog.openEdit}
            onDelete={setPendingDelete}
          />
        ))}
      </div>

      <Pagination
        ariaLabel={t('servicesPages')}
        page={filters.page}
        pages={filters.pages}
        onChange={filters.setPage}
      />
      <ServiceDialog dialog={dialog} specialists={specialists} saving={services.saving} />

      <ConfirmDialog
        open={pendingDelete !== null}
        title={t('serviceDeleteTitle')}
        description={t('serviceDeleteConfirm')}
        confirmLabel={t('delete')}
        cancelLabel={t('cancel')}
        loading={services.remove.isPending}
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </section>
  )
}
