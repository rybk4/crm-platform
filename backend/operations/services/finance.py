from decimal import Decimal

from django.db import transaction
from django.utils import timezone

from core.domain import DomainValidationError

from ..models import Appointment, Deal


def validate_deal_amounts(*, deal, data):
    total = data.get("total", getattr(deal, "total", Decimal("0")))
    discount = data.get("discount", getattr(deal, "discount", Decimal("0")))
    if discount > total:
        raise DomainValidationError({"discount": "Скидка не может быть больше суммы."})


@transaction.atomic
def close_deal(*, deal, data):
    validate_deal_amounts(deal=deal, data=data)
    if not data.get("payment_method", deal.payment_method):
        raise DomainValidationError({"payment_method": "Выберите способ оплаты."})
    for name, value in data.items():
        setattr(deal, name, value)
    deal.status = Deal.Status.PAID
    deal.payment_date = data.get("payment_date") or timezone.now()
    deal.save()
    deal.appointments.update(status=Appointment.Status.COMPLETED)
    return deal
