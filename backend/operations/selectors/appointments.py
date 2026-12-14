def filter_appointments(
    queryset, *, specialist=None, status=None, client=None, date=None, date_from=None, date_to=None
):
    filters = {
        "specialist_id": specialist,
        "status": status,
        "client_id": client,
        "starts_at__date": date,
        "starts_at__date__gte": date_from,
        "starts_at__date__lte": date_to,
    }
    return queryset.filter(**{field: value for field, value in filters.items() if value})
