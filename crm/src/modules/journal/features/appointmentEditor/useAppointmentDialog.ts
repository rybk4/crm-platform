import { useCallback, useState } from 'react'

import { useLocale } from '@/lib/i18n/LocaleContext'
import type { EntityId } from '@/lib/api/entityId'
import { sameEntityId } from '@/lib/api/entityId'
import { notifications } from '@/lib/toast/notifications'
import type { Service } from '@/modules/services/types'
import {
  appointmentToForm,
  combineDateTime,
  emptyAppointmentForm,
  hasOverlap,
  isAppointmentFormValid,
  splitStartsAt,
} from './model'
import type { Appointment, AppointmentInput, DealPaymentInput } from '../../types'

interface UseAppointmentDialogOptions {
  appointments: readonly Appointment[]
  services: readonly Service[]
  defaultDay: string
  defaultSpecialistId: EntityId
  journal: {
    create: { mutateAsync: (input: AppointmentInput) => Promise<unknown> }
    update: { mutateAsync: (input: { id: EntityId; input: AppointmentInput }) => Promise<unknown> }
    closeDeal?: {
      mutateAsync: (input: { id: EntityId; input: DealPaymentInput }) => Promise<unknown>
      isPending: boolean
    }
  }
}

const DEFAULT_TIME = '10:00'

/** Состояние формы записи: поля, проверка пересечений и отправка. */
export function useAppointmentDialog({
  appointments,
  services,
  defaultDay,
  defaultSpecialistId,
  journal,
}: UseAppointmentDialogOptions) {
  const { t } = useLocale()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Appointment | null>(null)
  const [form, setForm] = useState<AppointmentInput>(() => emptyAppointmentForm())
  const [day, setDay] = useState(defaultDay)
  const [time, setTime] = useState(DEFAULT_TIME)
  const [paymentMethod, setPaymentMethod] = useState<EntityId | null>(null)
  const [discount, setDiscount] = useState('0')
  const [paymentOpen, setPaymentOpen] = useState(false)

  const openCreate = useCallback(
    (specialistId = defaultSpecialistId, startTime = DEFAULT_TIME, date = defaultDay) => {
      setPaymentOpen(false)
      setEditing(null)
      setForm(emptyAppointmentForm(specialistId))
      setDay(date)
      setTime(startTime)
      setPaymentMethod(null)
      setDiscount('0')
      setOpen(true)
    },
    [defaultDay, defaultSpecialistId],
  )

  const openEdit = useCallback((appointment: Appointment) => {
    setPaymentOpen(false)
    const parts = splitStartsAt(appointment.starts_at)

    setEditing(appointment)
    setForm(appointmentToForm(appointment))
    setDay(parts.day)
    setTime(parts.time)
    setPaymentMethod(appointment.deal_payment_method ?? null)
    setDiscount(appointment.deal_discount ?? '0')
    setOpen(true)
  }, [])

  const close = useCallback(() => setOpen(false), [])

  const patch = useCallback((changes: Partial<AppointmentInput>) => {
    setForm((current) => ({ ...current, ...changes }))
  }, [])

  /** Смена специалиста сбрасывает услугу: услуги привязаны к мастеру. */
  const patchSpecialist = useCallback((specialist: EntityId) => {
    setForm((current) => ({ ...current, specialist, service: 0 }))
  }, [])

  async function submit() {
    const startsAt = combineDateTime(day, time)
    const payload: AppointmentInput = { ...form, starts_at: startsAt }
    const service = services.find((item) => sameEntityId(item.id, form.service))

    if (!isAppointmentFormValid(payload) || !service) {
      notifications.error(t('requiredFields'))
      return
    }

    const conflict = hasOverlap(appointments, {
      specialist: payload.specialist,
      startsAt,
      durationMinutes: service.duration_minutes,
      excludeId: editing?.id,
    })

    if (conflict) {
      notifications.error(t('appointmentOverlap'))
      return
    }

    try {
      await (editing
        ? journal.update.mutateAsync({ id: editing.id, input: payload })
        : journal.create.mutateAsync(payload))
      setOpen(false)
    } catch {
      // Сообщение уже показала мутация — форму оставляем открытой с данными.
    }
  }

  async function pay() {
    if (!editing?.deal || !paymentMethod || !journal.closeDeal) {
      notifications.error(t('paymentMethodRequired'))
      return
    }
    try {
      await journal.closeDeal.mutateAsync({
        id: editing.deal,
        input: { payment_method: paymentMethod, discount, comment: form.comment },
      })
      setOpen(false)
    } catch {
      // Сообщение уже показала мутация.
    }
  }

  return {
    open,
    paymentOpen,
    setPaymentOpen,
    editing,
    form,
    day,
    time,
    openCreate,
    openEdit,
    close,
    patch,
    patchSpecialist,
    setDay,
    setTime,
    paymentMethod,
    setPaymentMethod,
    discount,
    setDiscount,
    pay,
    paying: journal.closeDeal?.isPending ?? false,
    canPay: Boolean(
      editing &&
      form.specialist === editing.specialist &&
      form.service === editing.service &&
      form.client === editing.client &&
      form.status === editing.status &&
      day === splitStartsAt(editing.starts_at).day &&
      time === splitStartsAt(editing.starts_at).time,
    ),
    submit,
  }
}
