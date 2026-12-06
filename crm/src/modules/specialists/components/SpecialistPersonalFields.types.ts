import type { SpecialistInput } from '../types'
export interface SpecialistPersonalFieldsProps {
  form: SpecialistInput
  patch: (changes: Partial<SpecialistInput>) => void
}
