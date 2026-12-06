export interface DateNavigatorProps {
  value: string
  label: string
  previousLabel: string
  nextLabel: string
  onChange: (value: string) => void
  onShift: (direction: number) => void
}
