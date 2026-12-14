import base64
import binascii
import uuid

from django.core.files.base import ContentFile

from core.domain import DomainValidationError


def image_from_data_url(value, prefix):
    if not isinstance(value, str) or not value.startswith("data:image/"):
        return None
    try:
        header, encoded = value.split(",", 1)
        extension = header.split("/")[1].split(";")[0].replace("jpeg", "jpg")
        return ContentFile(base64.b64decode(encoded), name=f"{prefix}-{uuid.uuid4()}.{extension}")
    except (ValueError, binascii.Error) as error:
        raise DomainValidationError("Некорректное изображение.") from error
