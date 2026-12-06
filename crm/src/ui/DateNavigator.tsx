import { fromDayKey } from '@/lib/datetime/day'
import { useLocale } from '@/lib/i18n/LocaleContext'
import { Icon } from './Icon'
import { IconButton } from './IconButton'
import type { DateNavigatorProps } from './DateNavigator.types'
import './date-navigator.css'

export function DateNavigator({
  value,
  label,
  previousLabel,
  nextLabel,
  onChange,
  onShift,
}: DateNavigatorProps) {
  const { locale } = useLocale()
  return (
    <div className="ui-date-navigator">
      <IconButton ariaLabel={previousLabel} onClick={() => onShift(-1)}>
        <Icon name="arrow-left" />
      </IconButton>
      <time dateTime={value}>
        {fromDayKey(value).toLocaleDateString(locale, {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        })}
      </time>
      <IconButton ariaLabel={nextLabel} onClick={() => onShift(1)}>
        <Icon name="arrow-right" />
      </IconButton>
      <label className="ui-date-navigator__calendar">
        <Icon name="calendar" size={24} />
        <input
          aria-label={label}
          type="date"
          value={value}
          onChange={(event) => onChange(event.target.value || value)}
        />
      </label>
    </div>
  )
}
