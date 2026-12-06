import { describe, expect, it } from 'vitest'
import { computeAnalytics } from '../computeAnalytics'
import { db } from '../db'

describe('computeAnalytics filters', () => {
  it('limits appointments and specialist load to the selected specialist', () => {
    const specialist = db.specialists[0]
    const summary = computeAnalytics(365, new Date(), String(specialist.id))
    expect(summary.specialist_load.every((item) => item.specialist_id === specialist.id)).toBe(true)
    expect(summary.appointments.value).toBeGreaterThan(0)
    expect(summary.status_breakdown.reduce((sum, item) => sum + item.count, 0)).toBe(
      summary.appointments.value,
    )
  })
  it('returns an empty summary for an unknown specialist and an old date', () => {
    expect(computeAnalytics(1, new Date(2000, 0, 1), 'missing').appointments.value).toBe(0)
    expect(computeAnalytics(1, new Date(), 'missing').specialist_load).toEqual([])
  })
})
