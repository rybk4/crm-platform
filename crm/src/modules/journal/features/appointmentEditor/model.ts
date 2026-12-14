import { sameEntityId, type EntityId } from '@/lib/api/entityId'

import type { Appointment, AppointmentInput } from '../../types'

export function emptyAppointmentForm(specialistId: EntityId = 0, startsAt = ''): AppointmentInput {
  return {
    specialist: specialistId,
    service: 0,
    client: 0,
    starts_at: startsAt,
    status: 'confirmed',
    comment: '',
  }
}

export function appointmentToForm(appointment: Appointment): AppointmentInput {
  return {
    specialist: appointment.specialist,
    service: appointment.service,
    client: appointment.client,
    starts_at: appointment.starts_at,
    status: appointment.status,
    comment: appointment.comment,
  }
}

export function isAppointmentFormValid(form: AppointmentInput) {
  return Boolean(form.specialist && form.service && form.client && form.starts_at)
}

/** Поля формы «дата» и «время» собираются в один ISO-момент. */
export function combineDateTime(day: string, time: string) {
  if (!day || !time) return ''

  const [year, month, date] = day.split('-').map(Number)
  const [hours, minutes] = time.split(':').map(Number)

  return new Date(year, month - 1, date, hours, minutes).toISOString()
}

export function splitStartsAt(startsAt: string) {
  if (!startsAt) return { day: '', time: '' }

  const date = new Date(startsAt)
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  const hours = `${date.getHours()}`.padStart(2, '0')
  const minutes = `${date.getMinutes()}`.padStart(2, '0')

  return { day: `${date.getFullYear()}-${month}-${day}`, time: `${hours}:${minutes}` }
}

interface OverlapCandidate {
  specialist: EntityId
  startsAt: string
  durationMinutes: number
  excludeId?: EntityId
}

/** Двойная запись к одному специалисту — то, что сервер тоже не пропустит. */
export function hasOverlap(appointments: readonly Appointment[], candidate: OverlapCandidate) {
  if (!candidate.startsAt || !candidate.durationMinutes) return false

  const start = new Date(candidate.startsAt).getTime()
  const end = start + candidate.durationMinutes * 60000

  return appointments.some((item) => {
    if (
      (candidate.excludeId !== undefined && sameEntityId(item.id, candidate.excludeId)) ||
      !sameEntityId(item.specialist, candidate.specialist)
    )
      return false
    if (item.status === 'cancelled') return false

    return start < new Date(item.ends_at).getTime() && end > new Date(item.starts_at).getTime()
  })
}
