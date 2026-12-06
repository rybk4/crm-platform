import { useLocale } from '@/lib/i18n/LocaleContext'
import { Checkbox } from '@/ui/Checkbox'
import { SelectField } from '@/ui/SelectField'
import { TextField } from '@/ui/TextField'
import { statusLabelKeys, type ClientFormField } from '../model'
import { clientStatuses } from '../types'
import type { ClientFieldsProps } from './ClientFormFields.types'
import './client-create.css'

const extraFields = [
  { field: 'height_cm', label: 'clientHeight' },
  { field: 'weight_kg', label: 'clientWeight' },
  { field: 'discount_percent', label: 'clientDiscount' },
] as const

export function ClientCreateFields({ idPrefix, form, errors, patch }: ClientFieldsProps) {
  const { t } = useLocale()
  const error = (field: ClientFormField) => {
    const key = errors[field]
    return key ? t(key) : undefined
  }
  return (
    <div className="client-form client-create-fields">
      <section className="client-form__section">
        <h2>{t('clientSectionClient')}</h2>
        <TextField
          id={`${idPrefix}-first-name`}
          name="first_name"
          label={t('clientFirstName')}
          value={form.first_name}
          onChange={(value) => patch('first_name', value)}
          error={Boolean(errors.first_name)}
          helperText={errors.first_name ? t(errors.first_name) : undefined}
          required
        />
        <TextField
          id={`${idPrefix}-last-name`}
          name="last_name"
          label={t('clientLastName')}
          value={form.last_name}
          onChange={(value) => patch('last_name', value)}
        />
        <TextField
          id={`${idPrefix}-middle-name`}
          name="middle_name"
          label={t('clientMiddleName')}
          value={form.middle_name}
          onChange={(value) => patch('middle_name', value)}
        />
        <div className="client-create-fields__pair">
          <div className="client-create-fields__gender" role="group" aria-label={t('clientGender')}>
            <Checkbox
              label={t('clientGenderMaleShort')}
              checked={form.gender === 'male'}
              onChange={(checked) => patch('gender', checked ? 'male' : '')}
            />
            <Checkbox
              label={t('clientGenderFemaleShort')}
              checked={form.gender === 'female'}
              onChange={(checked) => patch('gender', checked ? 'female' : '')}
            />
          </div>
          <TextField
            id={`${idPrefix}-phone`}
            name="phone_number"
            type="tel"
            mask="phone"
            inputMode="tel"
            label={t('clientPhone')}
            value={form.phone_number}
            onChange={(value) => patch('phone_number', value)}
            error={Boolean(errors.phone_number)}
            helperText={errors.phone_number ? t(errors.phone_number) : undefined}
            required
          />
        </div>
      </section>
      <section className="client-form__section">
        <h2>{t('clientSectionStatus')}</h2>
        <TextField
          id={`${idPrefix}-email`}
          name="email"
          type="email"
          label={t('clientEmail')}
          value={form.email}
          onChange={(value) => patch('email', value)}
          error={Boolean(errors.email)}
          helperText={errors.email ? t(errors.email) : undefined}
        />
        <div className="client-create-fields__pair">
          <SelectField
            id={`${idPrefix}-status`}
            label={t('clientStatus')}
            value={form.status}
            options={clientStatuses.map((status) => ({
              value: status,
              label: t(statusLabelKeys[status]),
            }))}
            onChange={(value) =>
              patch('status', value === 'vip' || value === 'blocked' ? value : 'basic')
            }
          />
          <TextField
            id={`${idPrefix}-birthday`}
            name="birthday"
            type="date"
            label={t('clientBirthday')}
            value={form.birthday}
            onChange={(value) => patch('birthday', value)}
          />
        </div>
      </section>
      <section className="client-form__section">
        <h2>{t('clientSectionAdditional')}</h2>
        <TextField
          id={`${idPrefix}-note`}
          name="note"
          label={t('clientNote')}
          hideLabel
          placeholder={t('clientNote')}
          value={form.note}
          onChange={(value) => patch('note', value)}
          multiline
          rows={5}
        />
      </section>
      <details className="client-create-fields__extra">
        <summary>{t('clientExtraFields')}</summary>
        {extraFields.map((item) => (
          <TextField
            key={item.field}
            id={`${idPrefix}-${item.field}`}
            name={item.field}
            label={t(item.label)}
            value={form[item.field]}
            onChange={(value) => patch(item.field, value)}
            error={Boolean(errors[item.field])}
            helperText={error(item.field)}
            inputMode="numeric"
          />
        ))}
      </details>
    </div>
  )
}
