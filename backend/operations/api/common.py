from rest_framework import viewsets


class OrganizationViewSet(viewsets.ModelViewSet):
    organization_field = "organization_id"

    def get_queryset(self):
        return self.queryset.filter(**{self.organization_field: self.request.user.organization_id})

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization, created_user=self.request.user)

    def perform_destroy(self, instance):
        instance.updated_user = self.request.user
        instance.delete()
