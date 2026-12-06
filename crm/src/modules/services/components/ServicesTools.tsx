import { useState } from 'react'

import { useLocale } from '@/lib/i18n/LocaleContext'
import { Button } from '@/ui/Button'
import { Icon } from '@/ui/Icon'
import { SearchField } from '@/ui/SearchField'
import { SelectField } from '@/ui/SelectField'
import type { ServicesToolsProps } from './ServicesTools.types'

export function ServicesTools({ filters, specialists, onAdd, disabled }: ServicesToolsProps) {
  const { t } = useLocale()
  const [advanced, setAdvanced] = useState(false)
  return (
    <div className="services-tools">
      <SearchField
        id="services-search"
        label={t('servicesSearch')}
        hideLabel
        placeholder={t('servicesSearch')}
        value={filters.search}
        clearLabel={t('clearSearch')}
        onChange={(search) => filters.patch({ search })}
      />
      <SelectField
        id="services-category"
        label={t('servicesAllCategories')}
        hideLabel
        value={filters.category}
        options={[
          { value: '', label: t('servicesAllCategories') },
          ...filters.categories.map((category) => ({ value: category, label: category })),
        ]}
        onChange={(category) => filters.patch({ category })}
      />
      <SelectField
        id="services-sort"
        label={t('sorting')}
        hideLabel
        value={filters.sort}
        options={[
          { value: 'none', label: t('sortNone') },
          { value: 'name', label: t('sortByName') },
          { value: 'price', label: t('price') },
          { value: 'duration', label: t('durationMinutes') },
        ]}
        onChange={(value) =>
          filters.patch({
            sort: value === 'name' || value === 'price' || value === 'duration' ? value : 'none',
          })
        }
      />
      <Button
        className="services-tools__add"
        kind="quiet"
        startIcon={<Icon name="plus" />}
        onClick={onAdd}
        disabled={disabled}
      >
        {t('addService')}
      </Button>
      <button
        className="services-tools__advanced"
        type="button"
        aria-label={t('clientFiltersOpen')}
        aria-expanded={advanced}
        onClick={() => setAdvanced((open) => !open)}
      >
        <Icon name="filter" size={18} />
      </button>
      {advanced ? (
        <SelectField
          id="services-specialist-filter"
          label={t('specialist')}
          hideLabel
          value={filters.specialist}
          options={[
            { value: '', label: t('allSpecialists') },
            ...specialists.map((item) => ({ value: String(item.id), label: item.full_name })),
          ]}
          onChange={(specialist) => filters.patch({ specialist })}
        />
      ) : null}
    </div>
  )
}
