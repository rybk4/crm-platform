import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { LocaleProvider } from '@/lib/i18n/LocaleProvider'
import { writeLocale } from '@/lib/i18n/locale'
import { notifications } from '@/lib/toast/notifications'
import { useBranches } from '@/modules/organizations/hooks/useBranches'
import { useProfileMenu } from '../hooks/useProfileMenu'

vi.mock('@/lib/toast/notifications', () => ({
  notifications: { success: vi.fn(), error: vi.fn() },
}))
vi.mock('@/modules/organizations/hooks/useBranches', () => ({
  useBranches: vi.fn(() => ({ data: [], isFetching: false, error: null, refetch: vi.fn() })),
}))

function wrapper({ children }: { children: ReactNode }) {
  return <LocaleProvider>{children}</LocaleProvider>
}
function setup() {
  const onActiveBranchChange = vi.fn().mockResolvedValue(undefined)
  const onLocaleChange = vi.fn().mockResolvedValue(undefined)
  const hook = renderHook(
    () => useProfileMenu({ activeBranchId: 1, onActiveBranchChange, onLocaleChange }),
    { wrapper },
  )
  return { ...hook, onActiveBranchChange, onLocaleChange }
}

beforeEach(() => {
  vi.clearAllMocks()
  writeLocale('ru')
})

describe('useProfileMenu', () => {
  it('loads branches only in the branch panel and resets its view when closed', () => {
    const { result } = setup()
    expect(useBranches).toHaveBeenLastCalledWith({ enabled: false })
    act(() => result.current.openMenu(document.createElement('button')))
    expect(result.current.open).toBe(true)
    expect(useBranches).toHaveBeenLastCalledWith({ enabled: false })
    act(() => result.current.setView('branches'))
    expect(useBranches).toHaveBeenLastCalledWith({ enabled: true })
    act(() => result.current.close())
    expect(result.current.anchor).toBeNull()
    expect(result.current.view).toBe('main')
  })

  it('avoids a server write when the active branch is selected with another ID representation', async () => {
    const { result, onActiveBranchChange } = setup()
    await act(() => result.current.selectBranch('1'))
    expect(onActiveBranchChange).not.toHaveBeenCalled()
  })

  it('disables branch controls while saving and returns to the account after success', async () => {
    const { result, onActiveBranchChange } = setup()
    let finish: (() => void) | undefined
    onActiveBranchChange.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve
        }),
    )
    act(() => result.current.setView('branches'))
    let pending: Promise<void> | undefined
    act(() => {
      pending = result.current.selectBranch(2)
    })
    expect(result.current.savingBranch).toBe(true)
    await act(async () => {
      finish?.()
      await pending
    })
    expect(result.current.savingBranch).toBe(false)
    expect(result.current.view).toBe('main')
    expect(notifications.success).toHaveBeenCalled()
  })

  it('keeps the branch panel available on failure and presents an error', async () => {
    const { result, onActiveBranchChange } = setup()
    onActiveBranchChange.mockRejectedValue(new Error('offline'))
    act(() => result.current.setView('branches'))
    await act(() => result.current.selectBranch(2))
    expect(result.current.view).toBe('branches')
    expect(result.current.savingBranch).toBe(false)
    expect(notifications.error).toHaveBeenCalled()
  })

  it('saves a selected language, skips the current language, and resets the subpanel', async () => {
    const { result, onLocaleChange } = setup()
    await act(() => result.current.selectLocale('ru'))
    expect(onLocaleChange).not.toHaveBeenCalled()
    act(() => result.current.setView('language'))
    await act(() => result.current.selectLocale('en'))
    expect(onLocaleChange).toHaveBeenCalledWith('en')
    expect(result.current.view).toBe('main')
  })

  it('retains the language panel if the update fails', async () => {
    const { result, onLocaleChange } = setup()
    onLocaleChange.mockRejectedValue(new Error('offline'))
    act(() => result.current.setView('language'))
    await act(() => result.current.selectLocale('en'))
    expect(result.current.view).toBe('language')
    expect(result.current.savingLocale).toBe(false)
    expect(notifications.error).toHaveBeenCalled()
  })
})
