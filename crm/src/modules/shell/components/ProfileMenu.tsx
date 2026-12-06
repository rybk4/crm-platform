import { useState } from 'react'

import { useLocale } from '@/lib/i18n/LocaleContext'
import { Avatar } from '@/ui/Avatar'
import { Icon } from '@/ui/Icon'
import { Popover } from '@/ui/Popover'
import { useProfileMenu } from '../hooks/useProfileMenu'
import { subscriptionDaysLeft } from '../model'
import { AccountMenuMain } from './AccountMenuMain'
import { AccountMenuPanel } from './AccountMenuPanel'
import type { ProfileMenuProps } from './ProfileMenu.types'
export type { ProfileMenuProps } from './ProfileMenu.types'

export function ProfileMenu({
  collapsed,
  user,
  onActiveBranchChange,
  onLocaleChange,
  onLogout,
  onNavigate,
}: ProfileMenuProps) {
  const { t } = useLocale()
  const [renderedAt] = useState(Date.now)
  const menu = useProfileMenu({
    activeBranchId: user.active_branch,
    onActiveBranchChange,
    onLocaleChange,
  })
  const displayName = user.name.trim() || user.phone_number
  const avatarValue = user.name.trim().charAt(0).toUpperCase() || 'A'
  const daysLeft = subscriptionDaysLeft(user.subscription_expires_at, renderedAt)

  function navigateAway() {
    menu.close()
    onNavigate?.()
  }

  return (
    <div className="sidebar-profile">
      <button
        className="sidebar-account"
        type="button"
        aria-label={t('sidebarAccount')}
        aria-haspopup="dialog"
        aria-expanded={menu.open}
        title={collapsed ? displayName : undefined}
        onClick={(event) => menu.openMenu(event.currentTarget)}
      >
        <Avatar className="sidebar-account__avatar" label={displayName} value={avatarValue} />
        <span className="sidebar-account__details">
          <strong>{displayName}</strong>
          <span>{t('sidebarProfileSettings')}</span>
        </span>
        <span className="sidebar-account__chevron">
          <Icon name="chevron-up" size={16} variant="outline" />
        </span>
      </button>
      <Popover
        anchor={menu.anchor}
        onClose={menu.close}
        label={t('sidebarAccount')}
        placement="above"
        className="account-popover"
      >
        {menu.view === 'main' ? (
          <>
            <header className="account-menu__identity">
              <Avatar label={displayName} value={avatarValue} />
              <div>
                <strong>{displayName}</strong>
                <span>{user.phone_number}</span>
              </div>
            </header>
            <AccountMenuMain
              branch={user.active_branch_details}
              daysLeft={daysLeft}
              onView={menu.setView}
              onNavigate={navigateAway}
              onLogout={onLogout}
            />
          </>
        ) : (
          <AccountMenuPanel
            menu={menu}
            activeBranchId={user.active_branch}
            onNavigate={navigateAway}
          />
        )}
      </Popover>
    </div>
  )
}
