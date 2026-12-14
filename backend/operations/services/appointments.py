from datetime import timedelta

from django.db import transaction
from django.db.models import Sum

from core.domain import DomainValidationError
from services.models import StaffService
from staff.models import Staff

from ..models import Appointment, Deal


def _prepare_appointment(*, actor, data, appointment=None):
    specialist = data.get("specialist", getattr(appointment, "specialist", None))
    service = data.get("service", getattr(appointment, "service", None))
    client = data.get("client", getattr(appointment, "client", None))
    starts_at = data.get("starts_at", getattr(appointment, "starts_at", None))
    required = {"specialist": specialist, "service": service, "client": client, "starts_at": starts_at}
    missing = {name: "This field is required." for name, value in required.items() if value is None}
    if missing:
        raise DomainValidationError(missing)
    if any(item.organization_id != actor.organization_id for item in (specialist, service, client)):
        raise DomainValidationError("Связанные записи принадлежат другой организации.")

    # Lock the stable specialist row before checking slots. Unlike locking existing
    # appointments, this also serializes writes for a previously empty time slot.
    specialist = Staff.all_objects.select_for_update().get(pk=specialist.pk)
    ends_at = starts_at + timedelta(minutes=service.duration_minutes)
    overlaps = Appointment.objects.filter(
        specialist=specialist,
        starts_at__lt=ends_at,
        ends_at__gt=starts_at,
    ).exclude(status=Appointment.Status.CANCELLED)
    if appointment is not None:
        overlaps = overlaps.exclude(pk=appointment.pk)
    if overlaps.exists():
        raise DomainValidationError({"starts_at": "В это время у специалиста уже есть запись."})

    staff_service = StaffService.objects.filter(staff=specialist, service=service).first()
    price = staff_service.effective_price if staff_service else service.price
    return {**data, "ends_at": ends_at, "price": price, "branch": specialist.branch}


@transaction.atomic
def create_appointment(*, actor, data):
    fields = _prepare_appointment(actor=actor, data=data)
    deal = Deal.objects.create(
        organization_id=actor.organization_id,
        branch=fields["branch"],
        client=fields["client"],
        total=fields["price"],
        created_user=actor,
    )
    return Appointment.objects.create(
        organization_id=actor.organization_id, deal=deal, created_user=actor, **fields
    )


@transaction.atomic
def update_appointment(*, actor, appointment, data):
    fields = _prepare_appointment(actor=actor, data=data, appointment=appointment)
    for name, value in fields.items():
        setattr(appointment, name, value)
    appointment.save()
    if appointment.deal_id:
        deal = appointment.deal
        deal.total = deal.appointments.aggregate(value=Sum("price"))["value"] or 0
        deal.save(update_fields=["total", "update_date"])
    return appointment
