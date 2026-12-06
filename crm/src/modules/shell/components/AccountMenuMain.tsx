import { Link } from 'react-router-dom'

import { useLocale } from '@/lib/i18n/LocaleContext'
import { Icon } from '@/ui/Icon'
import type { AccountMenuMainProps } from './AccountMenuMain.types'

const languageLabels = {
  ru: 'languageRussian',
  en: 'languageEnglish',
  kk: 'languageKazakh',
} as const

export function AccountMenuMain({
  branch,
  daysLeft,
  onView,
  onNavigate,
  onLogout,
}: AccountMenuMainProps) {
  const { locale, t } = useLocale()
  return (
    <div className="account-menu__items">
      <button
        autoFocus
        className="account-menu__item"
        type="button"
        onClick={() => onView('branches')}
      >
        <Icon name="building" size={20} variant="outline" />
        <span>
          <strong>{t('sidebarSwitchBranch')}</strong>
          <small>{branch?.name ?? t('selectBranch')}</small>
        </span>
        <Icon name="chevron-right" size={16} variant="outline" />
      </button>
      <Link className="account-menu__item" to="/settings" onClick={onNavigate}>
        <Icon name="settings" size={20} variant="outline" />
        <span>{t('sidebarOrganizationSettings')}</span>
        <Icon name="chevron-right" size={16} variant="outline" />
      </Link>
      <button className="account-menu__item" type="button" onClick={() => onView('language')}>
        <Icon name="globe" size={20} variant="outline" />
        <span>{t('interfaceLanguage')}</span>
        <small>{t(languageLabels[locale])}</small>
      </button>
      <button className="account-menu__item" type="button" onClick={() => onView('help')}>
        <Icon name="help" size={20} variant="outline" />
        <span>{t('sidebarHelp')}</span>
        <Icon name="chevron-right" size={16} variant="outline" />
      </button>
      {daysLeft !== null ? (
        <div className="account-menu__subscription" data-expired={daysLeft === 0}>
          <Icon name="clock" size={16} variant="outline" />
          <span>
            {daysLeft === 0
              ? t('subscriptionExpired')
              : t('subscriptionDaysLeft', { count: daysLeft })}
          </span>
        </div>
      ) : null}
      <div className="account-menu__separator" />
      <button className="account-menu__item account-menu__logout" type="button" onClick={onLogout}>
        <Icon name="logout" size={20} variant="outline" />
        <span>{t('sidebarSignOut')}</span>
      </button>
    </div>
  )
}
