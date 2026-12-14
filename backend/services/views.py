from rest_framework import viewsets

from .models import ServiceCategory
from .selectors import services_for_organization
from .serializers import ServiceCategorySerializer, ServiceSerializer


class ServiceViewSet(viewsets.ModelViewSet):
    serializer_class = ServiceSerializer

    def get_queryset(self):
        return services_for_organization(self.request.user.organization_id)

    def perform_destroy(self, instance):
        instance.updated_user = self.request.user
        instance.delete()


class ServiceCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ServiceCategorySerializer
    queryset = ServiceCategory.objects.all()
