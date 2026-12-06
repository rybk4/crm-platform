import { formatMoney } from '@/lib/format/money'
import type { EntityId } from '@/lib/api/entityId'
import type { Service, ServiceInput } from './types'

export const supportedCurrencies = ['KZT', 'RUB', 'USD'] as const

const DEFAULT_DURATION_MINUTES = 60

export function emptyServiceForm(specialistId: EntityId = 0): ServiceInput {
  return {
    specialist: specialistId,
    name: '',
    description: '',
    duration_minutes: DEFAULT_DURATION_MINUTES,
    price: '',
    currency: supportedCurrencies[0],
    is_active: true,
  }
}

export function serviceToForm(service: Service): ServiceInput {
  return {
    specialist: service.specialist,
    name: service.name,
    description: service.description,
    duration_minutes: service.duration_minutes,
    price: service.price,
    currency: service.currency,
    is_active: service.is_active,
  }
}

export function isServiceFormValid(form: ServiceInput) {
  return Boolean(form.specialist && form.name.trim() && form.duration_minutes && form.price)
}

export function formatPrice(value: string, currency: string) {
  return formatMoney(value, currency)
}

export function filterBySpecialist(services: Service[], specialistFilter: string) {
  if (!specialistFilter) return services
  return services.filter(
    (item) =>
      String(item.specialist) === specialistFilter ||
      item.specialists?.some((id) => String(id) === specialistFilter),
  )
}

export type ServiceSort = 'none' | 'name' | 'price' | 'duration'

export interface ServiceFilters {
  search: string
  category: string
  specialist: string
  sort: ServiceSort
}

export function arrangeServices(services: readonly Service[], filters: ServiceFilters) {
  const query = filters.search.trim().toLocaleLowerCase()
  const items = filterBySpecialist([...services], filters.specialist).filter(
    (item) =>
      (!query || `${item.name} ${item.description}`.toLocaleLowerCase().includes(query)) &&
      (!filters.category || item.category_name === filters.category),
  )
  if (filters.sort === 'none') return items
  return items.sort((a, b) =>
    filters.sort === 'price'
      ? Number(a.price) - Number(b.price)
      : filters.sort === 'duration'
        ? a.duration_minutes - b.duration_minutes
        : a.name.localeCompare(b.name),
  )
}

export function serviceInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase()
}
