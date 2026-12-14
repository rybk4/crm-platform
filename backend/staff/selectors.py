from .models import Staff


def staff_for_organization(organization_id):
    return (
        Staff.objects.filter(organization_id=organization_id)
        .select_related("branch", "organization")
        .prefetch_related("services", "certificates")
    )
