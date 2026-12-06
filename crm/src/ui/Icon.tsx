import { referenceIconAssets } from './icons/referenceIconAssets'
import { iconPaths } from './icons/iconPaths'
import type { IconProps } from './Icon.types'
export type { IconProps } from './Icon.types'

export type { IconName } from './icons/names'

export function Icon({ name, size = 20, variant = 'reference' }: IconProps) {
  const referenceAsset = referenceIconAssets[name]
  if (referenceAsset && variant === 'reference')
    return <img src={referenceAsset} width={size} height={size} alt="" aria-hidden="true" />
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {iconPaths[name]}
    </svg>
  )
}
