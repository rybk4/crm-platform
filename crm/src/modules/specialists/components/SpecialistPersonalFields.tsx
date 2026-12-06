import { useState } from 'react'
import { useLocale } from '@/lib/i18n/LocaleContext'
import { Avatar } from '@/ui/Avatar'
import { Checkbox } from '@/ui/Checkbox'
import { Icon } from '@/ui/Icon'
import { TextField } from '@/ui/TextField'
import type { SpecialistPersonalFieldsProps } from './SpecialistPersonalFields.types'

export function SpecialistPersonalFields({ form, patch }: SpecialistPersonalFieldsProps) {
  const { t } = useLocale()
  const [photoOpen, setPhotoOpen] = useState(false)
  return (
    <>
      <div className="specialist-create-person">
        <button
          className="specialist-create-person__photo"
          type="button"
          onClick={() => setPhotoOpen((open) => !open)}
          aria-label={t('photoUrl')}
        >
          {form.photo_url ? (
            <Avatar label={form.first_name} value="" src={form.photo_url} />
          ) : (
            <>
              <Icon name="image" size={32} />
              <span>{t('specialistAddPhoto')}</span>
            </>
          )}
        </button>
        <div className="specialist-create-person__names">
          <TextField
            id="specialist-first-name"
            name="first_name"
            label={t('firstName')}
            value={form.first_name}
            onChange={(first_name) => patch({ first_name })}
            required
          />
          <TextField
            id="specialist-last-name"
            name="last_name"
            label={t('lastName')}
            value={form.last_name}
            onChange={(last_name) => patch({ last_name })}
            required
          />
          <TextField
            id="specialist-middle-name"
            name="middle_name"
            label={t('middleName')}
            value={form.middle_name}
            onChange={(middle_name) => patch({ middle_name })}
          />
        </div>
        <Checkbox
          label={t('specialistOnlineBooking')}
          checked={form.is_active}
          onChange={(is_active) => patch({ is_active })}
        />
        <TextField
          id="specialist-phone"
          name="phone_number"
          label={t('phone')}
          value={form.phone_number}
          onChange={(phone_number) => patch({ phone_number })}
          type="tel"
          mask="phone"
          inputMode="tel"
        />
      </div>
      {photoOpen ? (
        <TextField
          id="specialist-photo"
          name="photo_url"
          label={t('photoUrl')}
          value={form.photo_url}
          onChange={(photo_url) => patch({ photo_url })}
          type="url"
        />
      ) : null}
    </>
  )
}
