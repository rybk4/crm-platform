from rest_framework import serializers

from core.api import execute_command
from work_schedule.selectors import weekly_schedule

from .models import Staff, StaffCertificate
from .services import create_staff, update_staff


def media_url(request, field):
    if not field:
        return ""
    return request.build_absolute_uri(field.url) if request else field.url


class StaffCertificateSerializer(serializers.ModelSerializer):
    class Meta:
        model = StaffCertificate
        fields = ("id", "title", "image_url", "issued_at", "position")
        read_only_fields = ("id",)


class WorkScheduleSerializer(serializers.Serializer):
    id = serializers.UUIDField(read_only=True, required=False)
    weekday = serializers.IntegerField(min_value=0, max_value=6)
    is_day_off = serializers.BooleanField()
    start_time = serializers.TimeField(allow_null=True, required=False)
    end_time = serializers.TimeField(allow_null=True, required=False)
    break_start = serializers.TimeField(allow_null=True, required=False)
    break_end = serializers.TimeField(allow_null=True, required=False)

    def validate(self, attrs):
        if not attrs["is_day_off"] and (not attrs.get("start_time") or not attrs.get("end_time")):
            raise serializers.ValidationError("Для рабочего дня укажите начало и конец.")
        if attrs.get("start_time") and attrs.get("end_time") and attrs["end_time"] <= attrs["start_time"]:
            raise serializers.ValidationError("Конец рабочего дня должен быть позже начала.")
        return attrs


class StaffSerializer(serializers.ModelSerializer):
    first_name = serializers.CharField(source="name")
    last_name = serializers.CharField(source="surname", allow_blank=True)
    middle_name = serializers.CharField(source="patronymic", allow_blank=True, required=False)
    job_title = serializers.CharField(source="title", allow_blank=True, required=False)
    phone_number = serializers.CharField(source="phone", allow_blank=True, required=False)
    branch_name = serializers.CharField(source="branch.name", read_only=True)
    organization_id = serializers.UUIDField(read_only=True)
    organization_name = serializers.CharField(source="organization.name", read_only=True)
    full_name = serializers.CharField(read_only=True)
    photo_url = serializers.URLField(required=False, allow_blank=True)
    services_count = serializers.SerializerMethodField()
    certificates = StaffCertificateSerializer(many=True, required=False)
    schedule = WorkScheduleSerializer(many=True, required=False, write_only=True)

    class Meta:
        model = Staff
        fields = (
            "id", "branch", "branch_name", "organization_id", "organization_name",
            "first_name", "last_name", "middle_name", "full_name", "job_title",
            "phone_number", "photo_url", "bio", "is_active", "services_count",
            "certificates", "schedule", "vacation_start", "vacation_end",
            "payout_model", "payout_value",
        )

    def get_services_count(self, instance):
        return instance.services.count()

    def to_representation(self, instance):
        result = super().to_representation(instance)
        result["photo_url"] = instance.photo_url or media_url(self.context.get("request"), instance.photo)
        result["schedule"] = weekly_schedule(instance)
        return result


    def validate_branch(self, value):
        organization = self.context["request"].user.organization
        if value.organization_id != organization.id:
            raise serializers.ValidationError("Филиал принадлежит другой организации.")
        return value

    def validate(self, attrs):
        start = attrs.get("vacation_start", getattr(self.instance, "vacation_start", None))
        end = attrs.get("vacation_end", getattr(self.instance, "vacation_end", None))
        if start and end and end < start:
            raise serializers.ValidationError({"vacation_end": "Окончание отпуска раньше начала."})
        return attrs

    def create(self, validated_data):
        return execute_command(create_staff, actor=self.context["request"].user, data=validated_data)

    def update(self, instance, validated_data):
        return execute_command(
            update_staff, actor=self.context["request"].user, staff=instance, data=validated_data,
        )
