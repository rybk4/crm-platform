import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TrendChart } from '../charts/TrendChart'

vi.mock('@/lib/browser/useElementWidth', () => ({
  useElementWidth: () => ({ elementRef: { current: null }, width: 500 }),
}))

describe('TrendChart', () => {
  it('shows a visible data marker for a single day without requiring a pointer', () => {
    render(
      <TrendChart
        points={[{ label: '27.11', value: 284500 }]}
        ariaLabel="Daily revenue"
        formatValue={(value) => `${value} KZT`}
      />,
    )
    expect(screen.getByRole('img', { name: 'Daily revenue' })).toBeInTheDocument()
    expect(screen.getByText('284500 KZT').closest('circle')).toBeInTheDocument()
    expect(screen.getByText('27.11')).toBeInTheDocument()
  })
})
