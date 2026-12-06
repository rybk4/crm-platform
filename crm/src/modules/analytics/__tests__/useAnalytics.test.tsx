import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { LocaleProvider } from '@/lib/i18n/LocaleProvider'
import { analyticsApi } from '../api/analyticsApi'
import { useAnalytics } from '../hooks/useAnalytics'
import type { AnalyticsSummary } from '../types'

vi.mock('../api/analyticsApi', () => ({ analyticsApi: { summary: vi.fn() } }))

const metric = { value: 1, previous: 0 }
const summary: AnalyticsSummary = {
  period_days: 1,
  currency: 'KZT',
  revenue: metric,
  appointments: metric,
  new_clients: metric,
  average_check: metric,
  load_percent: metric,
  cancel_rate: metric,
  revenue_by_day: [],
  specialist_load: [],
  top_services: [],
  status_breakdown: [{ status: 'confirmed', count: 1 }],
}

function setup() {
  vi.mocked(analyticsApi.summary).mockResolvedValue(summary)
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  function wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={client}>
        <LocaleProvider>{children}</LocaleProvider>
      </QueryClientProvider>
    )
  }
  return renderHook(() => useAnalytics(), { wrapper })
}

afterEach(() => {
  vi.clearAllMocks()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('useAnalytics', () => {
  it('loads the current day and refetches for the selected period, date and specialist', async () => {
    const { result } = setup()
    await waitFor(() => expect(result.current.summary).toEqual(summary))
    expect(result.current.period).toBe(1)
    act(() => {
      result.current.setDate('2026-11-20')
      result.current.setSpecialist('42')
      result.current.setPeriod(7)
    })
    await waitFor(() =>
      expect(analyticsApi.summary).toHaveBeenLastCalledWith(
        7,
        expect.objectContaining({ date: '2026-11-20', specialist: '42' }),
      ),
    )
    act(() => result.current.shiftDate(-1))
    expect(result.current.date).toBe('2026-11-13')
  })

  it('exports the current summary to a CSV and releases the temporary URL', async () => {
    const createObjectURL = vi.fn(() => 'blob:analytics')
    const revokeObjectURL = vi.fn()
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)
    const { result } = setup()
    await waitFor(() => expect(result.current.summary).toEqual(summary))
    act(() => result.current.exportSummary())
    expect(createObjectURL).toHaveBeenCalledWith(expect.any(Blob))
    expect(click).toHaveBeenCalledOnce()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:analytics')
  })
})
