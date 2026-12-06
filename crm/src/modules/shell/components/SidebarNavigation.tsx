import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'

import { useLocale } from '@/lib/i18n/LocaleContext'
import { Icon } from '@/ui/Icon'
import { businessNavigationItems, navigationItems } from '../navigation'
import type { SidebarNavigationProps } from './SidebarNavigation.types'

export function SidebarNavigation({ collapsed, onNavigate }: SidebarNavigationProps) {
  const { t } = useLocale()
  const { pathname } = useLocation()
  const businessActive = businessNavigationItems.some(
    (item) => pathname === item.path || pathname.startsWith(`${item.path}/`),
  )
  const [expanded, setExpanded] = useState(businessActive)
  return (
    <nav className="sidebar-nav" aria-label={t('crmSections')}>
      <div className="sidebar-nav__primary">
        {navigationItems.map((item) => (
          <NavLink
            key={item.section}
            className="sidebar-nav__item"
            to={item.path}
            title={collapsed ? t(item.labelKey) : undefined}
            aria-label={t(item.labelKey)}
            onClick={onNavigate}
          >
            <span className="sidebar-nav__icon">
              <Icon name={item.icon} size={20} variant="outline" />
            </span>
            <span className="sidebar-nav__label">{t(item.labelKey)}</span>
          </NavLink>
        ))}
      </div>
      <div className="sidebar-nav__business">
        {!collapsed ? (
          <button
            type="button"
            className="sidebar-nav__item sidebar-nav__disclosure"
            aria-expanded={expanded}
            aria-controls="business-navigation"
            data-active={businessActive && !expanded}
            onClick={() => setExpanded((open) => !open)}
          >
            <span className="sidebar-nav__icon">
              <Icon name="business" size={20} variant="outline" />
            </span>
            <span className="sidebar-nav__label">{t('sidebarBusiness')}</span>
            <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={16} variant="outline" />
          </button>
        ) : null}
        {collapsed || expanded ? (
          <div id="business-navigation" className="sidebar-nav__subitems">
            {businessNavigationItems.map((item) => (
              <NavLink
                key={item.section}
                className="sidebar-nav__item"
                to={item.path}
                title={collapsed ? t(item.labelKey) : undefined}
                aria-label={t(item.labelKey)}
                onClick={onNavigate}
              >
                <span className="sidebar-nav__icon">
                  <Icon name={item.icon} size={20} variant="outline" />
                </span>
                <span className="sidebar-nav__label">{t(item.labelKey)}</span>
              </NavLink>
            ))}
          </div>
        ) : null}
      </div>
    </nav>
  )
}
