import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { clearTokens, writeTokens } from '@/lib/auth/tokenStorage'
import { authApi } from '@/modules/auth/api/authApi'
import { installMockApi, uninstallMockApi } from '../installMockApi'

beforeEach(async () => {
  installMockApi({ latencyMs: 0 })
  writeTokens({ access: 'demo', refresh: 'demo' })
  await authApi.updateActiveBranch(1)
  await authApi.updateLocale('ru')
})
afterEach(() => {
  uninstallMockApi()
  clearTokens()
})

describe('demo user updates', () => {
  it('returns a new user after switching branch without mutating the previous response', async () => {
    const before = await authApi.getCurrentUser()
    const after = await authApi.updateActiveBranch(2)
    expect(after).not.toBe(before)
    expect(before.active_branch).toBe(1)
    expect(after.active_branch).toBe(2)
    expect(after.active_branch_details?.id).toBe(2)
  })
  it('keeps previous locale responses immutable like the real HTTP API', async () => {
    const before = await authApi.getCurrentUser()
    const after = await authApi.updateLocale('en')
    expect(before.locale).toBe('ru')
    expect(after.locale).toBe('en')
  })
})
