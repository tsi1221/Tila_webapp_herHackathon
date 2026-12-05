
from rest_framework.generics import ListAPIView
from rest_framework.permissions import IsAuthenticated

from .models import Organization, Service
from .serializers import OrganizationSerializer, ServiceSerializer


class OrganizationListView(ListAPIView):
    serializer_class = OrganizationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Organization.objects.filter(
            is_active=True
        ).prefetch_related("services")

        service_id = self.request.query_params.get("service")

        if service_id:
            queryset = queryset.filter(
                services__id=service_id,
                services__is_active=True,
            )

        return queryset.distinct()


class ServiceListView(ListAPIView):
    serializer_class = ServiceSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Service.objects.filter(is_active=True)
