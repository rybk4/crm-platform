import { describe, expect, it } from 'vitest'
import { subscriptionDaysLeft } from '../model'

const now = Date.parse('2026-11-27T10:00:00Z')
describe('subscriptionDaysLeft', () => {
  it('does not invent a subscription for missing or invalid dates', () => {
    expect(subscriptionDaysLeft(undefined, now)).toBeNull()
    expect(subscriptionDaysLeft(null, now)).toBeNull()
    expect(subscriptionDaysLeft('invalid', now)).toBeNull()
  })
  it('rounds remaining partial days up and clamps expired subscriptions to zero', () => {
    expect(subscriptionDaysLeft('2026-11-28T11:00:00Z', now)).toBe(2)
    expect(subscriptionDaysLeft('2026-11-27T11:00:00Z', now)).toBe(1)
    expect(subscriptionDaysLeft('2026-11-26T10:00:00Z', now)).toBe(0)
  })
})
