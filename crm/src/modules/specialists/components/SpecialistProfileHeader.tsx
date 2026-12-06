import { useLocale } from '@/lib/i18n/LocaleContext'
import { Avatar } from '@/ui/Avatar'
import { Button } from '@/ui/Button'
import { specialistInitials } from '../model'
import type { SpecialistProfileHeaderProps } from './SpecialistProfileHeader.types'
export type { SpecialistProfileHeaderProps } from './SpecialistProfileHeader.types'

export function SpecialistProfileHeader({ specialist, onBack }: SpecialistProfileHeaderProps) {
  const { t } = useLocale()

  return (
    <header className="specialist-profile-header">
      <Button className="specialist-profile-header__breadcrumb" kind="quiet" onClick={onBack}>
        {t('specialistsTitle')} / {t('editSpecialist')}
      </Button>

      <div className="specialist-profile-header__main">
        <Avatar
          className="specialist-profile-header__avatar"
          label={specialist.full_name}
          value={specialistInitials(specialist)}
          src={specialist.photo_url}
        />
        <div className="specialist-profile-header__copy">
          <h1>{specialist.full_name}</h1>
          <p>{specialist.phone_number}</p>
        </div>
      </div>
    </header>
  )
}
