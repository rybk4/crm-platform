from django.db import transaction

from core.domain import DomainValidationError

from .models import Service, ServiceCategory, StaffService


def _check_specialist(actor, specialist):
    if specialist and specialist.organization_id != actor.organization_id:
        raise DomainValidationError({"specialist": "Специалист принадлежит другой организации."})


@transaction.atomic
def create_service(*, actor, data):
    fields = dict(data)
    specialist = fields.pop("specialist")
    _check_specialist(actor, specialist)
    category = fields.pop("category", None) or ServiceCategory.objects.first()
    if category is None:
        raise DomainValidationError({"name": "Справочник категорий услуг пуст."})
    service = Service.objects.create(
        organization_id=actor.organization_id,
        category=category,
        created_user=actor,
        **fields,
    )
    StaffService.objects.create(staff=specialist, service=service)
    return service


@transaction.atomic
def update_service(*, actor, service, data):
    fields = dict(data)
    specialist = fields.pop("specialist", None)
    _check_specialist(actor, specialist)
    for name, value in fields.items():
        setattr(service, name, value)
    service.save()
    if specialist:
        StaffService.objects.get_or_create(staff=specialist, service=service)
    return service
