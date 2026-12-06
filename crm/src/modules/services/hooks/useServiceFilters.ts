import { useState } from 'react'

import { arrangeServices, type ServiceFilters } from '../model'
import type { Service } from '../types'

export function useServiceFilters(services: readonly Service[]) {
  const [filters, setFilters] = useState<ServiceFilters>({
    search: '',
    category: '',
    specialist: '',
    sort: 'none',
  })
  const [selectedPage, setPage] = useState(1)
  const items = arrangeServices(services, filters)
  const pages = Math.max(1, Math.ceil(items.length / 9))
  const page = Math.min(selectedPage, pages)
  const categories = [
    ...new Set(
      services.map((item) => item.category_name).filter((name): name is string => Boolean(name)),
    ),
  ].sort()

  function patch(changes: Partial<ServiceFilters>) {
    setFilters((current) => ({ ...current, ...changes }))
    setPage(1)
  }

  return {
    ...filters,
    patch,
    categories,
    page,
    pages,
    setPage,
    items: items.slice((page - 1) * 9, page * 9),
  }
}
