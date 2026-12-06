import type { PageHeaderProps } from './PageHeader.types'
export type { PageHeaderProps } from './PageHeader.types'

import './page-header.css'

export function PageHeader({ title, actions }: PageHeaderProps) {
  return (
    <header className="page-header">
      <div className="page-header__copy">
        <span className="page-header__breadcrumb">{title}</span>
        <h1>{title}</h1>
      </div>
      {actions ? <div className="page-header__actions">{actions}</div> : null}
    </header>
  )
}
