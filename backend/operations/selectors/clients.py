from django.db.models import Avg, Count, Max, Min, Prefetch, Q, Sum

from core.models import RowStatus

from ..models import Appointment, Client


def with_client_statistics(queryset):
    completed = Q(
        appointments__status=Appointment.Status.COMPLETED,
        appointments__row_status__in=[RowStatus.ACTIVE, RowStatus.UPDATED],
    )
    return queryset.annotate(
        visit_count=Count("appointments", filter=completed, distinct=True),
        spent=Sum("appointments__price", filter=completed),
        average=Avg("appointments__price", filter=completed),
        first_visit=Min("appointments__starts_at", filter=completed),
        last_visit=Max("appointments__starts_at", filter=completed),
    )


def filter_clients(queryset, *, status=None, service=None, visit_date=None):
    if status:
        queryset = queryset.filter(status=status)
    # Separate predicates intentionally permit matching different appointments.
    if service:
        queryset = queryset.filter(appointments__service_id=service)
    if visit_date:
        queryset = queryset.filter(appointments__starts_at__date=visit_date)
    return queryset.distinct()


def client_visits(client):
    return client.appointments.select_related("service", "specialist", "organization").order_by(
        "-starts_at"
    )


def clients_with_details(queryset, **filters):
    matching_ids = filter_clients(queryset, **filters).order_by().values("pk")
    return with_client_statistics(queryset.filter(pk__in=matching_ids)).prefetch_related(
        Prefetch("appointments", queryset=Appointment.objects.select_related("service").order_by("-starts_at")[:7],
                 to_attr="recent_appointments")
    )


def client_statistics(client):
    if hasattr(client, "visit_count"):
        return client
    if not hasattr(client, "_statistics"):
        client._statistics = with_client_statistics(Client.objects.all()).get(pk=client.pk)
    return client._statistics


def recent_client_visits(client):
    if hasattr(client, "recent_appointments"):
        return client.recent_appointments
    return client.appointments.select_related("service").order_by("-starts_at")[:7]
