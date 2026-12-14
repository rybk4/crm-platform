from datetime import datetime, time, timedelta
from decimal import Decimal

from django.db.models import Count, Q, Sum
from django.db.models.functions import TruncDate
from django.utils import timezone

from ..models import Appointment, Client


PERIODS = {1, 7, 30, 90, 365}


def _metrics(queryset):
    completed = Q(status=Appointment.Status.COMPLETED)
    totals = queryset.aggregate(
        revenue=Sum("price", filter=completed),
        completed=Count("pk", filter=completed),
        cancelled=Count("pk", filter=Q(status=Appointment.Status.CANCELLED)),
        count=Count("pk"),
    )
    revenue = totals["revenue"] or Decimal("0")
    count = totals["count"]
    average = revenue / totals["completed"] if totals["completed"] else Decimal("0")
    cancel_rate = round(totals["cancelled"] * 100 / count, 1) if count else 0
    return revenue, count, average, cancel_rate


def _specialist_load(current, *, period):
    loads = (
        current.values("specialist_id", "specialist__name", "specialist__surname")
        .annotate(booked=Sum("service__duration_minutes"), revenue=Sum("price"))
        .order_by("-booked")
    )
    available = period * 480
    return [
        {
            "specialist_id": item["specialist_id"],
            "specialist_name": f'{item["specialist__surname"]} {item["specialist__name"]}'.strip(),
            "booked_minutes": item["booked"] or 0,
            "available_minutes": available,
            "load_percent": round((item["booked"] or 0) * 100 / available, 1),
            "revenue": str(item["revenue"] or 0),
        }
        for item in loads
    ]


def analytics_summary(*, organization, period, selected_date=None, specialist_id=None):
    end = (
        timezone.make_aware(datetime.combine(selected_date + timedelta(days=1), time.min))
        if selected_date else timezone.now()
    )
    start = end - timedelta(days=period)
    previous_start = start - timedelta(days=period)
    appointments = Appointment.objects.filter(organization=organization)
    if specialist_id is not None:
        appointments = appointments.filter(specialist_id=specialist_id)

    current = appointments.filter(starts_at__gte=start, starts_at__lt=end)
    previous = appointments.filter(starts_at__gte=previous_start, starts_at__lt=start)
    revenue, count, average, cancel_rate = _metrics(current)
    previous_revenue, previous_count, previous_average, _ = _metrics(previous)

    clients = Client.objects.filter(organization=organization)
    new_clients = clients.filter(create_date__gte=start).count()
    previous_clients = clients.filter(create_date__gte=previous_start, create_date__lt=start).count()

    completed = current.filter(status=Appointment.Status.COMPLETED)
    daily = (
        completed.annotate(date=TruncDate("starts_at")).values("date")
        .annotate(value=Sum("price")).order_by("date")
    )
    status_breakdown = current.values("status").annotate(count=Count("id")).order_by("status")
    top_services = (
        completed.values("service_id", "service__name")
        .annotate(appointments_count=Count("id"), revenue=Sum("price")).order_by("-revenue")[:8]
    )
    return {
        "period_days": period,
        "currency": organization.currency,
        "revenue": {"value": float(revenue), "previous": float(previous_revenue)},
        "appointments": {"value": count, "previous": previous_count},
        "new_clients": {"value": new_clients, "previous": previous_clients},
        "average_check": {"value": float(average), "previous": float(previous_average)},
        "load_percent": {"value": 0, "previous": 0},
        "cancel_rate": {"value": cancel_rate, "previous": 0},
        "revenue_by_day": [
            {"date": str(item["date"]), "value": float(item["value"])} for item in daily
        ],
        "specialist_load": _specialist_load(current, period=period),
        "top_services": [
            {
                "service_id": item["service_id"],
                "service_name": item["service__name"],
                "appointments_count": item["appointments_count"],
                "revenue": str(item["revenue"] or 0),
            }
            for item in top_services
        ],
        "status_breakdown": list(status_breakdown),
    }
