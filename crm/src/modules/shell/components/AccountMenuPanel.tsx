import { Link } from 'react-router-dom'

import { useLocale } from '@/lib/i18n/LocaleContext'
import { Icon } from '@/ui/Icon'
import { BranchSwitcher } from './BranchSwitcher'
import { LanguageSwitcher } from './LanguageSwitcher'
import type { AccountMenuPanelProps } from './AccountMenuPanel.types'

const titles = {
  main: 'sidebarAccount',
  branches: 'sidebarSwitchBranch',
  language: 'interfaceLanguage',
  help: 'sidebarHelp',
} as const

export function AccountMenuPanel({ menu, activeBranchId, onNavigate }: AccountMenuPanelProps) {
  const { t } = useLocale()
  return (
    <section className="account-menu__panel">
      <div className="account-menu__panel-heading">
        <button
          type="button"
          autoFocus
          className="account-menu__back"
          aria-label={t('sidebarBackToAccount')}
          disabled={menu.savingBranch || menu.savingLocale}
          onClick={() => menu.setView('main')}
        >
          <Icon name="arrow-left" size={20} variant="outline" />
        </button>
        <h2>{t(titles[menu.view])}</h2>
      </div>
      {menu.view === 'branches' ? (
        <>
          {menu.branchesError ? (
            <div className="account-menu__error" role="alert">
              <p>{t('branchesLoadError')}</p>
              <button type="button" onClick={() => void menu.retryBranches()}>
                {t('settingsRetry')}
              </button>
            </div>
          ) : (
            <BranchSwitcher
              branches={menu.branches}
              activeBranchId={activeBranchId}
              loading={menu.loadingBranches}
              disabled={menu.loadingBranches || menu.savingBranch}
              onSelect={(id) => void menu.selectBranch(id)}
            />
          )}
          {menu.savingBranch ? (
            <p className="account-menu__status" role="status">
              {t('sidebarSaving')}
            </p>
          ) : null}
        </>
      ) : null}
      {menu.view === 'language' ? (
        <>
          <LanguageSwitcher
            disabled={menu.savingLocale}
            onSelect={(item) => void menu.selectLocale(item)}
          />
          {menu.savingLocale ? (
            <p className="account-menu__status" role="status">
              {t('sidebarSaving')}
            </p>
          ) : null}
        </>
      ) : null}
      {menu.view === 'help' ? (
        <div className="account-menu__items">
          <Link className="account-menu__item" to="/tutorial" onClick={onNavigate}>
            <Icon name="note" size={20} variant="outline" />
            <span>{t('navTutorial')}</span>
            <Icon name="chevron-right" size={16} variant="outline" />
          </Link>
          <Link className="account-menu__item" to="/support" onClick={onNavigate}>
            <Icon name="help" size={20} variant="outline" />
            <span>{t('navSupport')}</span>
            <Icon name="chevron-right" size={16} variant="outline" />
          </Link>
        </div>
      ) : null}
    </section>
  )
}
