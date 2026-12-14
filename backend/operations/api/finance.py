from rest_framework import decorators, serializers
from rest_framework.response import Response

from core.api import execute_command
from ..models import Bill, Deal, PaymentMethod
from ..services.finance import close_deal, validate_deal_amounts
from .appointments import AppointmentSerializer
from .common import OrganizationViewSet


class PaymentMethodSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentMethod
        fields = ("id", "name", "commission", "commission_type", "is_active", "create_date", "update_date")


class BillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Bill
        fields = ("id", "name", "amount", "description", "bill_type", "payment_methods", "create_date", "update_date")

    def validate_payment_methods(self, values):
        organization_id = self.context["request"].user.organization_id
        if any(value.organization_id != organization_id for value in values):
            raise serializers.ValidationError("Способ оплаты принадлежит другой организации.")
        return values


class DealSerializer(serializers.ModelSerializer):
    appointments = AppointmentSerializer(many=True, read_only=True)
    payment_method_name = serializers.CharField(source="payment_method.name", read_only=True)
    client_name = serializers.CharField(source="client.full_name", read_only=True)

    class Meta:
        model = Deal
        fields = ("id", "client", "client_name", "status", "total", "discount", "payment_method", "payment_method_name", "payment_date", "comment", "appointments")

    def validate_payment_method(self, value):
        request = self.context.get("request")
        if value is not None and request and value.organization_id != request.user.organization_id:
            raise serializers.ValidationError("Способ оплаты принадлежит другой организации.")
        return value

    def validate_client(self, value):
        request = self.context.get("request")
        if request and value.organization_id != request.user.organization_id:
            raise serializers.ValidationError("Клиент принадлежит другой организации.")
        return value

    def validate(self, attrs):
        execute_command(validate_deal_amounts, deal=self.instance, data=attrs)
        return attrs


class PaymentMethodViewSet(OrganizationViewSet):
    queryset = PaymentMethod.objects.all()
    serializer_class = PaymentMethodSerializer


class BillViewSet(OrganizationViewSet):
    queryset = Bill.objects.prefetch_related("payment_methods")
    serializer_class = BillSerializer


class DealViewSet(OrganizationViewSet):
    queryset = Deal.objects.select_related("client", "payment_method").prefetch_related("appointments__service", "appointments__specialist")
    serializer_class = DealSerializer

    @decorators.action(detail=True, methods=["patch"])
    def close(self, request, pk=None):
        deal = self.get_object()
        serializer = self.get_serializer(deal, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        execute_command(close_deal, deal=deal, data=serializer.validated_data)
        return Response(self.get_serializer(self.get_object()).data)
