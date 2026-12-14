from django.core.exceptions import ValidationError
from django.db import transaction

from core.domain import DomainValidationError
from services.models import Service, StaffService
from work_schedule.services import replace_weekly_schedule

from .models import Staff, StaffCertificate


def _replace_certificates(*, staff, actor, certificates):
    staff.certificates.all().delete()
    StaffCertificate.objects.bulk_create(
        StaffCertificate(staff=staff, created_user=actor, **item) for item in certificates
    )


def _apply_schedule(staff, schedule):
    try:
        replace_weekly_schedule(staff=staff, schedule=schedule)
    except ValidationError as error:
        raise DomainValidationError({"schedule": error.messages}) from error


@transaction.atomic
def create_staff(*, actor, data):
    fields = dict(data)
    schedule = fields.pop("schedule", [])
    certificates = fields.pop("certificates", [])
    staff = Staff.objects.create(
        organization_id=actor.organization_id, created_user=actor, **fields
    )
    _apply_schedule(staff, schedule)
    _replace_certificates(staff=staff, actor=actor, certificates=certificates)
    return staff


@transaction.atomic
def update_staff(*, actor, staff, data):
    fields = dict(data)
    schedule = fields.pop("schedule", None)
    certificates = fields.pop("certificates", None)
    for name, value in fields.items():
        setattr(staff, name, value)
    staff.save()
    if schedule is not None:
        _apply_schedule(staff, schedule)
    if certificates is not None:
        _replace_certificates(staff=staff, actor=actor, certificates=certificates)
    return staff


@transaction.atomic
def replace_staff_services(*, actor, staff, service_ids):
    services = list(Service.objects.filter(
        organization_id=actor.organization_id, id__in=service_ids
    ))
    if len(services) != len(set(service_ids)):
        raise DomainValidationError({"service_ids": "Одна или несколько услуг не найдены."})
    StaffService.objects.filter(staff=staff).exclude(service__in=services).delete()
    for service in services:
        StaffService.objects.get_or_create(staff=staff, service=service)
