import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useServiceFilters } from '../hooks/useServiceFilters'
import { arrangeServices, emptyServiceForm, serviceInitials } from '../model'
import type { Service } from '../types'

const services: Service[] = Array.from({ length: 20 }, (_, index) => ({
  ...emptyServiceForm(1),
  id: index + 1,
  name: `Service ${index + 1}`,
  specialist_name: 'Name',
  branch_id: 1,
  branch_name: 'Branch',
  organization_id: 1,
  category_name: index < 10 ? 'Hair' : 'Nails',
  price: String(20 - index),
  duration_minutes: 20 - index,
  specialists: index < 10 ? [1, 2] : [1],
}))

describe('arrangeServices', () => {
  it('combines search, category, and specialist filters', () => {
    const filters = {
      search: ' service ',
      category: 'Hair',
      specialist: '2',
      sort: 'none' as const,
    }
    expect(arrangeServices(services, filters)).toEqual(services.slice(0, 10))
    expect(arrangeServices(services, { ...filters, category: 'Nails' })).toEqual([])
  })
  it('sorts numerically by price and duration without mutating server data', () => {
    const filters = { search: '', category: '', specialist: '', sort: 'price' as const }
    expect(arrangeServices(services, filters)[0].id).toBe(20)
    expect(arrangeServices(services, { ...filters, sort: 'duration' })[0].id).toBe(20)
    expect(arrangeServices(services, { ...filters, sort: 'name' })[0].name).toBe('Service 1')
    expect(services[0].id).toBe(1)
  })
  it('creates initials from words, including empty names', () => {
    expect(serviceInitials('  Hair styling treatment  ')).toBe('HS')
    expect(serviceInitials('')).toBe('')
  })
})

describe('useServiceFilters', () => {
  it('paginates by nine and resets the page after filtering', () => {
    const { result } = renderHook(() => useServiceFilters(services))
    expect(result.current.pages).toBe(3)
    expect(result.current.items).toHaveLength(9)
    act(() => result.current.setPage(3))
    expect(result.current.items).toHaveLength(2)
    act(() => result.current.patch({ category: 'Hair' }))
    expect(result.current.page).toBe(1)
    expect(result.current.pages).toBe(2)
    expect(result.current.categories).toEqual(['Hair', 'Nails'])
  })
  it('clamps the page if the server list shrinks', () => {
    const { result, rerender } = renderHook(({ items }) => useServiceFilters(items), {
      initialProps: { items: services },
    })
    act(() => result.current.setPage(3))
    rerender({ items: services.slice(0, 3) })
    expect(result.current.page).toBe(1)
    expect(result.current.items).toHaveLength(3)
  })
})
