import { useCallback, useEffect, useState } from 'react'

import { apiErrorMessage } from '@/lib/api/apiErrorMessage'
import { sameEntityId, type EntityId } from '@/lib/api/entityId'
import { useLocale } from '@/lib/i18n/LocaleContext'
import type { Locale } from '@/lib/i18n/locale'
import { notifications } from '@/lib/toast/notifications'
import { useBranches } from '@/modules/organizations/hooks/useBranches'

export type AccountMenuView = 'main' | 'branches' | 'language' | 'help'
interface UseProfileMenuOptions {
  activeBranchId: EntityId | null
  onActiveBranchChange: (branchId: EntityId) => Promise<void>
  onLocaleChange: (locale: Locale) => Promise<void>
}

export function useProfileMenu({
  activeBranchId,
  onActiveBranchChange,
  onLocaleChange,
}: UseProfileMenuOptions) {
  const { locale, t } = useLocale()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const [view, setView] = useState<AccountMenuView>('main')
  const [savingBranch, setSavingBranch] = useState(false)
  const [savingLocale, setSavingLocale] = useState(false)
  const open = Boolean(anchor)
  const close = useCallback(() => {
    setAnchor(null)
    setView('main')
  }, [])
  const openMenu = useCallback((element: HTMLElement) => {
    setView('main')
    setAnchor(element)
  }, [])
  const branchesQuery = useBranches({ enabled: open && view === 'branches' })
  const branchesError = branchesQuery.error

  useEffect(() => {
    if (branchesError) notifications.error(apiErrorMessage(branchesError, t('branchesLoadError')))
  }, [branchesError, t])

  async function selectBranch(branchId: EntityId) {
    if (savingBranch) return
    if (sameEntityId(branchId, activeBranchId)) {
      setView('main')
      return
    }
    setSavingBranch(true)
    try {
      await onActiveBranchChange(branchId)
      notifications.success(t('branchUpdated'))
      setView('main')
    } catch (error) {
      notifications.error(apiErrorMessage(error, t('branchUpdateError')))
    } finally {
      setSavingBranch(false)
    }
  }

  async function selectLocale(nextLocale: Locale) {
    if (savingLocale) return
    if (nextLocale === locale) {
      setView('main')
      return
    }
    setSavingLocale(true)
    try {
      await onLocaleChange(nextLocale)
      setView('main')
    } catch (error) {
      notifications.error(apiErrorMessage(error, t('localeUpdateError')))
    } finally {
      setSavingLocale(false)
    }
  }

  return {
    anchor,
    open,
    openMenu,
    close,
    view,
    setView,
    branches: branchesQuery.data ?? [],
    loadingBranches: branchesQuery.isFetching,
    branchesError: Boolean(branchesError),
    retryBranches: branchesQuery.refetch,
    savingBranch,
    savingLocale,
    selectBranch,
    selectLocale,
  }
}
