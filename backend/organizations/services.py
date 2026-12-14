from django.db import transaction

from .media import image_from_data_url
from .models import OrganizationPhoto


def _replace_photos(organization, photo_urls):
    retained_ids = []
    for position, value in enumerate(photo_urls):
        filename = value.rsplit("/", 1)[-1]
        existing = organization.photos.filter(image__endswith=filename).first()
        if existing:
            existing.position = position
            existing.save(update_fields=["position", "update_date"])
            retained_ids.append(existing.pk)
            continue
        image = image_from_data_url(value, "organization")
        if image:
            photo = OrganizationPhoto.objects.create(
                organization=organization, image=image, position=position
            )
            retained_ids.append(photo.pk)
    organization.photos.exclude(pk__in=retained_ids).delete()


@transaction.atomic
def update_profile(*, organization, data, avatar_url):
    fields = dict(data)
    photo_urls = fields.pop("photo_urls", None)
    avatar = image_from_data_url(avatar_url, "avatar")
    if avatar:
        organization.avatar = avatar
    for name, value in fields.items():
        setattr(organization, name, value)
    organization.save()
    if photo_urls is not None:
        _replace_photos(organization, photo_urls)
    return organization
