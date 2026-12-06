import { useLocale } from '@/lib/i18n/LocaleContext'
import { ActionMenu } from '@/ui/ActionMenu'
import { Avatar } from '@/ui/Avatar'
import { Surface } from '@/ui/Surface'
import { formatPrice, serviceInitials } from '../model'
import type { ServiceRowProps } from './ServiceRow.types'
export type { ServiceRowProps } from './ServiceRow.types'

export function ServiceRow({ service, onEdit, onDelete }: ServiceRowProps) {
  const { t } = useLocale()
  return (
    <Surface className="service-card">
      <div className="service-card__header">
        <button className="service-card__person" type="button" onClick={() => onEdit(service)}>
          <Avatar
            className="service-card__avatar"
            label={service.name}
            value={serviceInitials(service.name)}
          />
          <span className="service-card__identity">
            <strong>{service.name}</strong>
            <small>
              {t('serviceDurationRange', {
                duration: t('minutesShort', { count: service.duration_minutes }),
              })}
            </small>
          </span>
        </button>
        <ActionMenu
          label={t('actionsMenu')}
          items={[
            { key: 'edit', label: t('edit'), icon: 'edit', onSelect: () => onEdit(service) },
            {
              key: 'delete',
              label: t('delete'),
              icon: 'trash',
              danger: true,
              onSelect: () => onDelete(service),
            },
          ]}
        />
      </div>
      <div className="service-card__section">
        <span>{t('specialistsTitle')}</span>
        <div className="service-card__specialists">
          {(service.specialist_names?.length
            ? service.specialist_names
            : [service.specialist_name]
          ).map((name) => (
            <span key={name}>{name}</span>
          ))}
        </div>
      </div>
      <div className="service-card__section">
        <span>{t('price')}</span>
        <div className="service-card__price">
          {service.price_max
            ? t('servicePriceRange', {
                from: formatPrice(service.price, service.currency),
                to: formatPrice(service.price_max, service.currency),
              })
            : formatPrice(service.price, service.currency)}
        </div>
      </div>
      {!service.is_active ? <span className="service-card__inactive">{t('inactive')}</span> : null}
    </Surface>
  )
}
