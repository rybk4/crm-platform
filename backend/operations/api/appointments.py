from rest_framework import serializers

from core.api import execute_command
from ..models import Appointment
from ..selectors.appointments import filter_appointments
from ..services.appointments import create_appointment, update_appointment
from .common import OrganizationViewSet


class AppointmentSerializer(serializers.ModelSerializer):
    branch_name = serializers.CharField(source="branch.name", read_only=True)
    specialist_name = serializers.CharField(source="specialist.full_name", read_only=True)
    service_name = serializers.CharField(source="service.name", read_only=True)
    client_name = serializers.CharField(source="client.full_name", read_only=True)
    client_phone = serializers.CharField(source="client.phone_number", read_only=True)
    duration_minutes = serializers.IntegerField(read_only=True)
    currency = serializers.CharField(source="organization.currency", read_only=True)
    created_at = serializers.DateTimeField(source="create_date", read_only=True)
    deal_status = serializers.CharField(source="deal.status", read_only=True)
    deal_payment_method = serializers.UUIDField(source="deal.payment_method_id", read_only=True)
    deal_discount = serializers.DecimalField(
        source="deal.discount", max_digits=12, decimal_places=2, read_only=True
    )

    class Meta:
        model = Appointment
        fields = (
            "id", "branch", "branch_name", "specialist", "specialist_name", "service",
            "service_name", "client", "client_name", "client_phone", "deal", "starts_at",
            "ends_at", "duration_minutes", "price", "currency", "status", "source", "comment",
            "created_at", "deal_status", "deal_payment_method", "deal_discount",
        )
        read_only_fields = ("branch", "ends_at", "price", "source", "deal")

    def create(self, validated_data):
        return execute_command(create_appointment, actor=self.context["request"].user, data=validated_data)

    def update(self, instance, validated_data):
        return execute_command(
            update_appointment, actor=self.context["request"].user, appointment=instance,
            data=validated_data,
        )


class AppointmentViewSet(OrganizationViewSet):
    queryset = Appointment.objects.select_related("organization", "branch", "specialist", "service", "client", "deal")
    serializer_class = AppointmentSerializer

    def perform_create(self, serializer):
        serializer.save()

    def get_queryset(self):
        params = self.request.query_params
        return filter_appointments(
            super().get_queryset(),
            **{key: params.get(key) for key in ("specialist", "status", "client", "date", "date_from", "date_to")},
        )
