from django.conf import settings
from django.core.cache import cache
from django.db import transaction

from core.domain import DomainValidationError

from .models import User
from .tokens import issue_token, read_token


OTP_TTL_SECONDS = 300


class UserNotFound(Exception):
    def __init__(self):
        super().__init__("Пользователь с таким номером не найден.")


def normalize_phone(value):
    digits = "".join(character for character in str(value) if character.isdigit())
    if len(digits) == 11 and digits.startswith("8"):
        digits = f"7{digits[1:]}"
    return f"+{digits}" if digits else ""


def _otp_key(phone):
    return f"crm:otp:{phone}"


def request_otp(*, phone_number):
    phone = normalize_phone(phone_number)
    if len(phone) != 12:
        raise DomainValidationError({"phone_number": "Введите корректный номер телефона."})
    if not User.objects.filter(phone=phone, is_active=True).exists():
        raise UserNotFound()
    cache.set(_otp_key(phone), settings.CRM_OTP_CODE, timeout=OTP_TTL_SECONDS)


@transaction.atomic
def verify_otp(*, phone_number, code):
    phone = normalize_phone(phone_number)
    key = _otp_key(phone)
    expected = cache.get(key)
    code = str(code).strip()
    valid_format = len(code) == 4 and code.isascii() and code.isdigit()
    if not valid_format or not expected or (not settings.DEBUG and code != expected):
        raise DomainValidationError({"code": "Неверный или просроченный код."})

    user = User.objects.filter(phone=phone, is_active=True).first()
    if user is None:
        cache.delete(key)
        raise UserNotFound()
    if user.active_branch_id is None and user.organization_id:
        user.active_branch = user.organization.branches.first()
        user.save(update_fields=["active_branch"])

    cache.delete(key)
    return user, issue_token(user, "access"), issue_token(user, "refresh")


def refresh_access_token(token):
    return issue_token(read_token(token, "refresh"), "access")


def update_profile(*, user, data, name):
    if isinstance(name, str):
        parts = name.strip().split(maxsplit=1)
        user.first_name = parts[0] if parts else ""
        user.last_name = parts[1] if len(parts) > 1 else ""
    for field, value in data.items():
        setattr(user, field, value)
    user.save()
    return user
