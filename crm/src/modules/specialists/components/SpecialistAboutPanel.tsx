import type { FormEvent } from 'react'

import { parseEntityId } from '@/lib/api/entityId'
import { useLocale } from '@/lib/i18n/LocaleContext'
import { Avatar } from '@/ui/Avatar'
import { Button } from '@/ui/Button'
import { Checkbox } from '@/ui/Checkbox'
import { SelectField } from '@/ui/SelectField'
import { TextField } from '@/ui/TextField'
import { useSpecialistDialog } from '../hooks/useSpecialistDialog'
import { specialistInitials } from '../model'
import { CertificateList } from './CertificateList'
import type { SpecialistAboutPanelProps } from './SpecialistAboutPanel.types'
export type { SpecialistAboutPanelProps } from './SpecialistAboutPanel.types'

export function SpecialistAboutPanel({
  specialist,
  branches,
  specialists,
  onCancel,
}: SpecialistAboutPanelProps) {
  const { t } = useLocale()
  const dialog = useSpecialistDialog({
    initialSpecialist: specialist,
    defaultBranchId: specialist.branch,
    specialists,
  })
  const { form, patch } = dialog

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void dialog.submit()
  }

  return (
    <form className="specialist-about" onSubmit={handleSubmit}>
      <section className="specialist-about__section">
        <h2>{t('specialist')}</h2>
        <div className="specialist-about__profile">
          <div className="specialist-about__photo">
            <Avatar
              label={specialist.full_name}
              value={specialistInitials(specialist)}
              src={form.photo_url}
            />
          </div>
          <div className="specialist-about__fields">
            <TextField
              id="profile-last-name"
              name="last_name"
              label={t('lastName')}
              value={form.last_name}
              onChange={(last_name) => patch({ last_name })}
              required
            />
            <TextField
              id="profile-first-name"
              name="first_name"
              label={t('firstName')}
              value={form.first_name}
              onChange={(first_name) => patch({ first_name })}
              required
            />
            <TextField
              id="profile-middle-name"
              name="middle_name"
              label={t('middleName')}
              value={form.middle_name}
              onChange={(middle_name) => patch({ middle_name })}
            />
          </div>
          <div className="specialist-about__fields">
            <TextField
              id="profile-phone"
              name="phone_number"
              label={t('phone')}
              value={form.phone_number}
              onChange={(phone_number) => patch({ phone_number })}
              type="tel"
              mask="phone"
            />
            <SelectField
              id="profile-branch"
              label={t('branch')}
              value={String(form.branch)}
              options={branches.map((branch) => ({ value: String(branch.id), label: branch.name }))}
              onChange={(branch) => patch({ branch: parseEntityId(branch) })}
            />
            <TextField
              id="profile-photo"
              name="photo_url"
              label={t('photoUrl')}
              value={form.photo_url}
              onChange={(photo_url) => patch({ photo_url })}
              type="url"
            />
          </div>
        </div>
      </section>
      <section className="specialist-about__section">
        <h2>{t('specialty')}</h2>
        <TextField
          id="profile-specialty"
          name="job_title"
          label={t('jobTitle')}
          value={form.job_title}
          onChange={(job_title) => patch({ job_title })}
        />
      </section>
      <section className="specialist-about__section">
        <div className="specialist-about__section-heading">
          <h2>{t('additionalInformation')}</h2>
          <Checkbox
            label={t('specialistOnlineBooking')}
            checked={form.is_active}
            onChange={(is_active) => patch({ is_active })}
          />
        </div>
        <TextField
          id="profile-bio"
          hideLabel
          name="bio"
          label={t('bio')}
          value={form.bio}
          onChange={(bio) => patch({ bio })}
          multiline
          rows={3}
        />
      </section>
      <section className="specialist-about__section">
        <CertificateList
          certificates={form.certificates}
          onAdd={dialog.addCertificate}
          onChange={dialog.patchCertificate}
          onRemove={dialog.removeCertificate}
        />
      </section>
      <div className="specialist-about__actions">
        <Button type="submit" disabled={!dialog.dirty} loading={specialists.saving}>
          {t('save')}
        </Button>
        <Button kind="danger" onClick={onCancel}>
          {t('cancel')}
        </Button>
      </div>
    </form>
  )
}
