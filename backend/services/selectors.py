from .models import Service


def services_for_organization(organization_id):
    return (
        Service.objects.filter(organization_id=organization_id)
        .select_related("organization", "category")
        .prefetch_related("staff__branch")
    )
