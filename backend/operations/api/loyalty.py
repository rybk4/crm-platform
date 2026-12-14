from rest_framework import serializers, viewsets

from ..models import ClientLoyalty, LoyaltyProgram
from .common import OrganizationViewSet


class LoyaltyProgramSerializer(serializers.ModelSerializer):
    clients_count = serializers.IntegerField(source="client_accounts.count", read_only=True)

    class Meta:
        model = LoyaltyProgram
        fields = ("id", "kind", "name", "price", "reward_percent", "initial_balance", "visits_count", "validity_days", "services", "excluded_payment_methods", "is_active", "clients_count")

    def validate_services(self, values):
        organization_id = self.context["request"].user.organization_id
        if any(value.organization_id != organization_id for value in values):
            raise serializers.ValidationError("Услуга принадлежит другой организации.")
        return values

    def validate_excluded_payment_methods(self, values):
        organization_id = self.context["request"].user.organization_id
        if any(value.organization_id != organization_id for value in values):
            raise serializers.ValidationError("Способ оплаты принадлежит другой организации.")
        return values


class ClientLoyaltySerializer(serializers.ModelSerializer):
    program_name = serializers.CharField(source="program.name", read_only=True)

    class Meta:
        model = ClientLoyalty
        fields = ("id", "client", "program", "program_name", "balance", "remaining_visits", "expires_at")

    def validate(self, attrs):
        organization_id = self.context["request"].user.organization_id
        client = attrs.get("client", getattr(self.instance, "client", None))
        program = attrs.get("program", getattr(self.instance, "program", None))
        if client.organization_id != organization_id or program.organization_id != organization_id:
            raise serializers.ValidationError("Клиент и программа должны принадлежать организации.")
        return attrs


class LoyaltyProgramViewSet(OrganizationViewSet):
    queryset = LoyaltyProgram.objects.prefetch_related("services", "excluded_payment_methods", "client_accounts")
    serializer_class = LoyaltyProgramSerializer


class ClientLoyaltyViewSet(viewsets.ModelViewSet):
    serializer_class = ClientLoyaltySerializer
    queryset = ClientLoyalty.objects.select_related("client", "program")

    def get_queryset(self):
        return self.queryset.filter(client__organization_id=self.request.user.organization_id)
