from rest_framework import serializers

from core.api import execute_command

from .models import Branch, City, Organization, OrganizationPhoto
from .services import update_profile


def absolute_media_url(request, field):
    if not field:
        return None
    url = field.url
    return request.build_absolute_uri(url) if request else url


class CitySerializer(serializers.ModelSerializer):
    class Meta:
        model = City
        fields = ("id", "name")


class BranchSerializer(serializers.ModelSerializer):
    organization_name = serializers.CharField(source="organization.name", read_only=True)

    class Meta:
        model = Branch
        fields = (
            "id", "organization", "organization_name", "name", "address",
            "phone", "timezone", "is_active",
        )
        read_only_fields = ("organization",)


class OrganizationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Organization
        fields = ("id", "name", "phone", "email", "city", "address", "timezone", "currency")


class OrganizationPhotoSerializer(serializers.ModelSerializer):
    url = serializers.SerializerMethodField()

    class Meta:
        model = OrganizationPhoto
        fields = ("id", "url")

    def get_url(self, instance):
        return absolute_media_url(self.context.get("request"), instance.image)


class OrganizationProfileSerializer(serializers.ModelSerializer):
    avatar_url = serializers.SerializerMethodField()
    photos = OrganizationPhotoSerializer(many=True, read_only=True)
    photo_urls = serializers.ListField(child=serializers.CharField(), write_only=True, required=False)

    class Meta:
        model = Organization
        fields = (
            "id", "name", "phone", "email", "city", "address", "working_days",
            "description", "avatar_url", "photos", "photo_urls",
        )

    def get_avatar_url(self, instance):
        return absolute_media_url(self.context.get("request"), instance.avatar)

    def update(self, instance, validated_data):
        return execute_command(
            update_profile, organization=instance, data=validated_data, normalize_errors=False,
            avatar_url=self.initial_data.get("avatar_url"),
        )
