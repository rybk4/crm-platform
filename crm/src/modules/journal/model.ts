import { minutesFromTime, minutesOfDay, weekdayIndex } from '@/lib/datetime/day'
import type { TranslationKey } from '@/lib/i18n/messages'
import type { Specialist, WorkSchedule } from '@/modules/specialists/types'
import type { IconName } from '@/ui/Icon'
import type { StatusTone } from '@/ui/StatusPill'
import type { Appointment, AppointmentStatus } from './types'

interface StatusMeta {
  tone: StatusTone
  icon: IconName
  labelKey: TranslationKey
}

export const statusMeta: Record<AppointmentStatus, StatusMeta> = {
  pending: { tone: 'warning', icon: 'clock', labelKey: 'statusPending' },
  confirmed: { tone: 'info', icon: 'check', labelKey: 'statusConfirmed' },
  completed: { tone: 'success', icon: 'check-circle', labelKey: 'statusCompleted' },
  cancelled: { tone: 'neutral', icon: 'close', labelKey: 'statusCancelled' },
  no_show: { tone: 'danger', icon: 'ban', labelKey: 'statusNoShow' },
}

export const sourceLabelKeys: Record<Appointment['source'], TranslationKey> = {
  crm: 'appointmentSourceCrm',
  online: 'appointmentSourceOnline',
  phone: 'appointmentSourcePhone',
}

export interface DayWindow {
  open: number
  close: number
  breakStart: number | null
  breakEnd: number | null
}

const DEFAULT_WINDOW: DayWindow = { open: 9 * 60, close: 20 * 60, breakStart: null, breakEnd: null }

function toWindow(schedule: WorkSchedule | undefined): DayWindow | null {
  if (!schedule || schedule.is_day_off || !schedule.start_time || !schedule.end_time) return null

  return {
    open: minutesFromTime(schedule.start_time),
    close: minutesFromTime(schedule.end_time),
    breakStart: schedule.break_start ? minutesFromTime(schedule.break_start) : null,
    breakEnd: schedule.break_end ? minutesFromTime(schedule.break_end) : null,
  }
}

/** Рабочее окно специалиста в конкретный день или null, если это выходной. */
export function dayWindow(specialist: Specialist, day: Date) {
  return toWindow(specialist.schedule.find((item) => item.weekday === weekdayIndex(day)))
}

/** Границы сетки дня: от самого раннего открытия до самого позднего закрытия. */
export function boardBounds(specialists: readonly Specialist[], day: Date): DayWindow {
  const windows = specialists
    .map((specialist) => dayWindow(specialist, day))
    .filter((window): window is DayWindow => window !== null)

  if (!windows.length) return DEFAULT_WINDOW

  return {
    open: Math.min(...windows.map((window) => window.open)),
    close: Math.max(...windows.map((window) => window.close)),
    breakStart: null,
    breakEnd: null,
  }
}

export function appointmentRange(appointment: Appointment) {
  return {
    start: minutesOfDay(new Date(appointment.starts_at)),
    end: minutesOfDay(new Date(appointment.ends_at)),
  }
}

export interface DayTotals {
  count: number
  completed: number
  bookedMinutes: number
  revenue: number
}

/** Итоги дня считаем без отменённых: они не занимают время и не дают выручки. */
export function dayTotals(appointments: readonly Appointment[]): DayTotals {
  const counted = appointments.filter((item) => item.status !== 'cancelled')

  return {
    count: appointments.length,
    completed: counted.filter((item) => item.status === 'completed').length,
    bookedMinutes: counted.reduce((sum, item) => sum + item.duration_minutes, 0),
    revenue: counted.reduce((sum, item) => sum + Number(item.price), 0),
  }
}

export function sortByStart(appointments: readonly Appointment[]) {
  return [...appointments].sort((left, right) => left.starts_at.localeCompare(right.starts_at))
}

/** Сколько рабочих минут в дне у выбранных специалистов — знаменатель загрузки. */
export function availableMinutes(specialists: readonly Specialist[], day: Date) {
  return specialists.reduce((sum, specialist) => {
    const window = dayWindow(specialist, day)
    if (!window) return sum

    const pause =
      window.breakStart !== null && window.breakEnd !== null
        ? window.breakEnd - window.breakStart
        : 0

    return sum + Math.max(window.close - window.open - pause, 0)
  }, 0)
}
