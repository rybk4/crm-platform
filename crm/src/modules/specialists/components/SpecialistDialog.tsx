import { useLocale } from '@/lib/i18n/LocaleContext'
import { parseEntityId } from '@/lib/api/entityId'

import { Button } from '@/ui/Button'
import { Dialog } from '@/ui/Dialog'
import { SelectField } from '@/ui/SelectField'
import { TextField } from '@/ui/TextField'

import { SpecialistPersonalFields } from './SpecialistPersonalFields'
import { CertificateList } from './CertificateList'
import { ScheduleEditor } from './ScheduleEditor'
import type { SpecialistDialogProps } from './SpecialistDialog.types'
export type { SpecialistDialogProps } from './SpecialistDialog.types'

import './specialist-form.css'

export function SpecialistDialog({ dialog, branches, saving }: SpecialistDialogProps) {
  const { t } = useLocale()
  const { form, patch } = dialog

  return (
    <Dialog
      open={dialog.open}
      title={dialog.editing ? t('editSpecialist') : t('specialistCreateTitle')}
      onClose={() => !saving && dialog.close()}
      actions={
        <>
          <Button kind="quiet" onClick={dialog.close}>
            {t('cancel')}
          </Button>
          <Button loading={saving} onClick={() => void dialog.submit()}>
            {t('save')}
          </Button>
        </>
      }
    >
      <div className="specialist-form">
        <section className="form-section">
          <h3>{t('specialist')}</h3>
          <SpecialistPersonalFields form={form} patch={patch} />
        </section>
        <section className="form-section">
          <h3>{t('specialty')}</h3>
          <TextField
            id="specialist-job-title"
            name="job_title"
            label={t('jobTitle')}
            value={form.job_title}
            onChange={(job_title) => patch({ job_title })}
          />
        </section>
        <section className="form-section">
          <h3>{t('additionalInformation')}</h3>
          <TextField
            id="specialist-bio"
            hideLabel
            name="bio"
            label={t('bio')}
            value={form.bio}
            onChange={(bio) => patch({ bio })}
            multiline
            rows={4}
          />
        </section>
        <details className="specialist-form__advanced">
          <summary>{t('specialistAdvancedSettings')}</summary>
          <SelectField
            id="specialist-branch"
            label={t('branch')}
            value={String(form.branch || '')}
            options={branches.map((branch) => ({ value: String(branch.id), label: branch.name }))}
            onChange={(value) => patch({ branch: parseEntityId(value) })}
            required
          />
          <section className="form-section">
            <h3>{t('schedule')}</h3>
            <ScheduleEditor schedule={form.schedule} onChange={dialog.patchScheduleDay} />
          </section>

          <section className="form-section">
            <CertificateList
              certificates={form.certificates}
              onAdd={dialog.addCertificate}
              onChange={dialog.patchCertificate}
              onRemove={dialog.removeCertificate}
            />
          </section>
        </details>
      </div>
    </Dialog>
  )
}
