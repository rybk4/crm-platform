from rest_framework import serializers

from ..models import Campaign
from ..services.campaigns import create_campaign
from .common import OrganizationViewSet


class CampaignSerializer(serializers.ModelSerializer):
    created_at = serializers.DateTimeField(source="create_date", read_only=True)
    success_rate = serializers.SerializerMethodField()

    class Meta:
        model = Campaign
        fields = ("id", "created_at", "title", "message", "photo", "recipients", "status", "total_recipients", "success_count", "success_rate")
        read_only_fields = ("status", "total_recipients", "success_count")

    def get_success_rate(self, instance):
        return round(instance.success_count * 100 / instance.total_recipients, 1) if instance.total_recipients else 0

    def create(self, validated_data):
        return create_campaign(actor=self.context["request"].user, data=validated_data)


class CampaignViewSet(OrganizationViewSet):
    queryset = Campaign.objects.all()
    serializer_class = CampaignSerializer

    def perform_create(self, serializer):
        serializer.save()
