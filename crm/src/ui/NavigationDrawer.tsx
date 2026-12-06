import Drawer from '@mui/material/Drawer'
import { useLocale } from '@/lib/i18n/LocaleContext'
import type { NavigationDrawerProps } from './NavigationDrawer.types'
import './navigation-drawer.css'

export function NavigationDrawer({ open, onClose, children }: NavigationDrawerProps) {
  const { t } = useLocale()
  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      container={() => document.querySelector('.app-theme-root')}
      slotProps={{
        paper: {
          className: 'ui-navigation-drawer',
          role: 'dialog',
          'aria-modal': true,
          'aria-label': t('mainNavigation'),
        },
        backdrop: { className: 'ui-navigation-drawer__backdrop' },
      }}
    >
      {children}
    </Drawer>
  )
}
