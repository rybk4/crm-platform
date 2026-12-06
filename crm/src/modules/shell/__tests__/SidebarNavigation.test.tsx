import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'

import { LocaleProvider } from '@/lib/i18n/LocaleProvider'
import { SidebarNavigation } from '../components/SidebarNavigation'

function setup(path = '/journal', collapsed = false) {
  const onNavigate = vi.fn()
  render(
    <LocaleProvider>
      <MemoryRouter initialEntries={[path]}>
        <SidebarNavigation collapsed={collapsed} onNavigate={onNavigate} />
      </MemoryRouter>
    </LocaleProvider>,
  )
  return { user: userEvent.setup(), onNavigate }
}

describe('SidebarNavigation', () => {
  it('keeps daily work immediately accessible and expands business tools on demand', async () => {
    const { user, onNavigate } = setup()
    expect(screen.getByRole('link', { name: 'Обзор' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Финансы' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Управление бизнесом' }))
    await user.click(screen.getByRole('link', { name: 'Финансы' }))
    expect(onNavigate).toHaveBeenCalledOnce()
    expect(screen.getByRole('link', { name: 'Финансы' })).toHaveAttribute('aria-current', 'page')
  })
  it('opens the business group on direct entry to an analytics route', () => {
    setup('/analytics')
    expect(screen.getByRole('button', { name: 'Управление бизнесом' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(screen.getByRole('link', { name: 'Аналитика' })).toHaveAttribute('aria-current', 'page')
  })
  it('marks nested specialist profiles as part of the team section', () => {
    setup('/specialists/42')
    expect(screen.getByRole('link', { name: 'Команда' })).toHaveAttribute('aria-current', 'page')
  })
  it('keeps all business destinations accessible and named in the collapsed sidebar', () => {
    setup('/journal', true)
    expect(screen.getByRole('link', { name: 'Лояльность' })).toHaveAttribute('title', 'Лояльность')
    expect(screen.getByRole('link', { name: 'Рассылки' })).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
