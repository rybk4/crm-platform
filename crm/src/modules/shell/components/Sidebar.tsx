import { Link } from 'react-router-dom'

import brandLogo from '@/assets/ana-partners.svg'
import { useLocale } from '@/lib/i18n/LocaleContext'
import { Icon } from '@/ui/Icon'
import { IconButton } from '@/ui/IconButton'
import { ProfileMenu } from './ProfileMenu'
import { SidebarNavigation } from './SidebarNavigation'
import type { SidebarProps } from './Sidebar.types'
export type { SidebarProps } from './Sidebar.types'

export function Sidebar({
  collapsed,
  mobile,
  open,
  user,
  onActiveBranchChange,
  onClose,
  onLocaleChange,
  onLogout,
  onToggleCollapsed,
}: SidebarProps) {
  const { t } = useLocale()
  return (
    <aside
      id="app-sidebar"
      className="app-sidebar"
      aria-label={t('mainNavigation')}
      data-collapsed={collapsed}
      data-open={open}
    >
      <div className="sidebar-brand">
        <Link
          className="sidebar-brand__link"
          to="/overview"
          aria-label={t('appName')}
          onClick={mobile ? onClose : undefined}
        >
          <img className="sidebar-brand__logo" src={brandLogo} alt="" />
          <span className="sidebar-brand__name">{t('appName')}</span>
        </Link>
        <IconButton
          className="sidebar-brand__toggle"
          ariaLabel={mobile ? t('closeMenu') : collapsed ? t('expandMenu') : t('collapseMenu')}
          title={mobile ? t('closeMenu') : collapsed ? t('expandMenu') : t('collapseMenu')}
          onClick={mobile ? onClose : onToggleCollapsed}
        >
          <Icon name={mobile ? 'close' : 'panel-left'} size={19} variant="outline" />
        </IconButton>
      </div>
      <div
        className="sidebar-workspace"
        title={user.active_branch_details?.name ?? t('selectBranch')}
      >
        <span className="sidebar-workspace__icon">
          <Icon name="building" size={19} variant="outline" />
        </span>
        <div className="sidebar-workspace__copy">
          <span>{user.active_branch_details?.organization_name ?? t('sidebarWorkspace')}</span>
          <strong>{user.active_branch_details?.name ?? t('selectBranch')}</strong>
        </div>
      </div>
      <SidebarNavigation collapsed={collapsed} onNavigate={mobile ? onClose : undefined} />
      <ProfileMenu
        collapsed={collapsed}
        user={user}
        onActiveBranchChange={onActiveBranchChange}
        onLocaleChange={onLocaleChange}
        onLogout={onLogout}
        onNavigate={mobile ? onClose : undefined}
      />
    </aside>
  )
}
