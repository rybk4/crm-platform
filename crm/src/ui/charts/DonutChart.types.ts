import type { StatusTone } from '../StatusPill'
export interface DonutSegment {
  id: string
  label: string
  value: number
  tone: StatusTone | 'primary'
}
export interface DonutChartProps {
  segments: readonly DonutSegment[]
  ariaLabel: string
  value: string
  caption?: string
}
