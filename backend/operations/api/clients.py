from datetime import timedelta
from decimal import Decimal

from django.utils import timezone
from rest_framework import decorators, serializers
from rest_framework.response import Response

from ..models import Appointment, Client
from ..selectors.clients import client_statistics, client_visits, clients_with_details, recent_client_visits
from .common import OrganizationViewSet


class ClientSerializer(serializers.ModelSerializer):
    organization_id = serializers.UUIDField(read_only=True)
    name = serializers.CharField(source="full_name", read_only=True)
    segment = serializers.SerializerMethodField()
    visits_count = serializers.SerializerMethodField()
    total_spent = serializers.SerializerMethodField()
    average_check = serializers.SerializerMethodField()
    currency = serializers.CharField(source="organization.currency", read_only=True)
    first_visit_at = serializers.SerializerMethodField()
    last_visit_at = serializers.SerializerMethodField()
    recent_visits = serializers.SerializerMethodField()
    created_at = serializers.DateTimeField(source="create_date", read_only=True)

    class Meta:
        model = Client
        fields = (
            "id", "organization_id", "name", "last_name", "first_name", "middle_name",
            "phone_number", "email", "birthday", "gender", "status", "discount_percent",
            "height_cm", "weight_kg", "note", "segment", "visits_count", "total_spent",
            "average_check", "currency", "first_visit_at", "last_visit_at", "recent_visits",
            "created_at",
        )

    def get_visits_count(self, instance):
        return client_statistics(instance).visit_count

    def get_total_spent(self, instance):
        return str(client_statistics(instance).spent or Decimal("0"))

    def get_average_check(self, instance):
        return str(client_statistics(instance).average or Decimal("0"))

    def get_first_visit_at(self, instance):
        return client_statistics(instance).first_visit

    def get_last_visit_at(self, instance):
        return client_statistics(instance).last_visit

    def get_segment(self, instance):
        visits = self.get_visits_count(instance)
        last = self.get_last_visit_at(instance)
        if instance.status == Client.Status.VIP or visits >= 10:
            return "vip"
        if last and last < timezone.now() - timedelta(days=90):
            return "sleeping"
        return "new" if visits <= 1 else "regular"

    def get_recent_visits(self, instance):
        return [
            {"id": item.id, "starts_at": item.starts_at, "service_name": item.service.name, "status": item.status}
            for item in recent_client_visits(instance)
        ]


class ClientVisitSerializer(serializers.ModelSerializer):
    service_name = serializers.CharField(source="service.name")
    specialist_name = serializers.CharField(source="specialist.full_name")
    duration_minutes = serializers.IntegerField()
    currency = serializers.CharField(source="organization.currency")

    class Meta:
        model = Appointment
        fields = ("id", "starts_at", "service_name", "specialist_name", "duration_minutes", "price", "currency", "status")


class ClientViewSet(OrganizationViewSet):
    queryset = Client.objects.select_related("organization")
    serializer_class = ClientSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        params = self.request.query_params
        return clients_with_details(
            queryset, status=params.get("status"), service=params.get("service"),
            visit_date=params.get("visit_date"),
        )

    @decorators.action(detail=True, methods=["get"])
    def visits(self, request, pk=None):
        visits = client_visits(self.get_object())
        return Response(ClientVisitSerializer(visits, many=True).data)
