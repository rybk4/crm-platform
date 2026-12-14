import { describe, expect, it } from 'vitest'

import type { Appointment } from '../../../types'
import {
  appointmentToForm,
  combineDateTime,
  emptyAppointmentForm,
  hasOverlap,
  isAppointmentFormValid,
  splitStartsAt,
} from '../model'

function makeAppointment(overrides: Partial<Appointment> = {}): Appointment {
  return {
    id: 1,
    branch: 1,
    branch_name: 'Центр',
    specialist: 1,
    specialist_name: 'Абенова Дина',
    service: 1,
    service_name: 'Маникюр',
    client: 1,
    client_name: 'Алия',
    client_phone: '+77011110001',
    starts_at: new Date(2026, 8, 24, 10, 0).toISOString(),
    ends_at: new Date(2026, 8, 24, 11, 0).toISOString(),
    duration_minutes: 60,
    price: '9000',
    currency: 'KZT',
    status: 'confirmed',
    source: 'crm',
    comment: '',
    created_at: new Date(2026, 8, 20).toISOString(),
    ...overrides,
  }
}

describe('форма записи', () => {
  it('требует специалиста, услугу, клиента и время', () => {
    expect(isAppointmentFormValid(emptyAppointmentForm())).toBe(false)
    expect(
      isAppointmentFormValid({
        specialist: 1,
        service: 2,
        client: 3,
        starts_at: '2026-09-24T10:00:00.000Z',
        status: 'confirmed',
        comment: '',
      }),
    ).toBe(true)
  })

  it('переносит запись в форму без служебных полей', () => {
    expect(appointmentToForm(makeAppointment())).toEqual({
      specialist: 1,
      service: 1,
      client: 1,
      starts_at: makeAppointment().starts_at,
      status: 'confirmed',
      comment: '',
    })
  })

  it('собирает дату и время в момент и разбирает обратно', () => {
    const startsAt = combineDateTime('2026-09-24', '10:30')

    expect(splitStartsAt(startsAt)).toEqual({ day: '2026-09-24', time: '10:30' })
  })

  it('возвращает пустые части без даты', () => {
    expect(combineDateTime('', '10:30')).toBe('')
    expect(splitStartsAt('')).toEqual({ day: '', time: '' })
  })
})

describe('пересечения записей', () => {
  const existing = [makeAppointment()]

  it('находит наложение на занятое время', () => {
    expect(
      hasOverlap(existing, {
        specialist: 1,
        startsAt: new Date(2026, 8, 24, 10, 30).toISOString(),
        durationMinutes: 60,
      }),
    ).toBe(true)
  })

  it('разрешает запись встык', () => {
    expect(
      hasOverlap(existing, {
        specialist: 1,
        startsAt: new Date(2026, 8, 24, 11, 0).toISOString(),
        durationMinutes: 60,
      }),
    ).toBe(false)
  })

  it('не считает пересечением другого специалиста', () => {
    expect(
      hasOverlap(existing, {
        specialist: 2,
        startsAt: new Date(2026, 8, 24, 10, 30).toISOString(),
        durationMinutes: 60,
      }),
    ).toBe(false)
  })

  it('игнорирует отменённые записи и саму редактируемую', () => {
    const cancelled = [makeAppointment({ status: 'cancelled' })]
    const candidate = {
      specialist: 1,
      startsAt: new Date(2026, 8, 24, 10, 30).toISOString(),
      durationMinutes: 60,
    }

    expect(hasOverlap(cancelled, candidate)).toBe(false)
    expect(hasOverlap(existing, { ...candidate, excludeId: 1 })).toBe(false)
  })
})
