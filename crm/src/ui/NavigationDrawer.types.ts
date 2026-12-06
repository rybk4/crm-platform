import type { ReactNode } from 'react'
export interface NavigationDrawerProps {
  open: boolean
  onClose: () => void
  children: ReactNode
}
