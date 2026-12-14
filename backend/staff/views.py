from rest_framework import decorators, response, viewsets

from core.api import execute_command

from .selectors import staff_for_organization
from .services import replace_staff_services
from .serializers import StaffSerializer


class StaffViewSet(viewsets.ModelViewSet):
    serializer_class = StaffSerializer

    def get_queryset(self):
        return staff_for_organization(self.request.user.organization_id)

    @decorators.action(detail=True, methods=["put"])
    def services(self, request, pk=None):
        staff = self.get_object()
        service_ids = request.data.get("service_ids", [])
        execute_command(
            replace_staff_services, actor=request.user, staff=staff, service_ids=service_ids,
            normalize_errors=False,
        )
        return response.Response(self.get_serializer(self.get_object()).data)

    def perform_destroy(self, instance):
        instance.updated_user = self.request.user
        instance.delete()
