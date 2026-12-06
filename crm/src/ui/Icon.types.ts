import type { IconName } from './icons/names'

export interface IconProps {
  name: IconName
  size?: number
  variant?: 'reference' | 'outline'
}
