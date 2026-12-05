from rest_framework.generics import CreateAPIView
from rest_framework.generics import ListAPIView
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from .models import Report
from rest_framework.permissions import AllowAny
from rest_framework.throttling import ScopedRateThrottle

from .serializers import ReportCreateSerializer, ReportStaffSerializer


class ReportCreateView(CreateAPIView):
    serializer_class = ReportCreateSerializer
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "report_create"


class ReportListView(ListAPIView):
    serializer_class = ReportStaffSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role not in {"SUPER_ADMIN", "ORGANIZATION_ADMIN", "CENTER_SUPERVISOR", "CASEWORKER"} and not self.request.user.is_superuser:
            raise PermissionDenied("You cannot view reports.")
        queryset = Report.objects.order_by("-submitted_at")
        if self.request.user.role == "CASEWORKER":
            queryset = queryset.filter(case__assigned_to=self.request.user)
        return queryset
