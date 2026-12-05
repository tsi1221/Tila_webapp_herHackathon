from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from reports.models import Report
from .models import Case, CaseAssignment, CaseConsent
from .serializers import CaseRegistrationSerializer


from django.shortcuts import get_object_or_404

from .models import Case, CaseActionPlan
from .serializers import CaseActionPlanSerializer


class ReportRegistrationView(APIView):
    permission_classes = [IsAuthenticated]

    allowed_roles = {
        "SUPER_ADMIN",
        "ORGANIZATION_ADMIN",
        "CENTER_SUPERVISOR",
    }

    def post(self, request, report_id):
        if (
            not request.user.is_superuser
            and request.user.role not in self.allowed_roles
        ):
            return Response(
                {"detail": "You are not authorized to register reports."},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = CaseRegistrationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        caseworker = serializer.validated_data["caseworker"]
        consent_data = serializer.validated_data["consent"]
        reason = serializer.validated_data.get("reason", "")

        with transaction.atomic():
            report = get_object_or_404(
                Report.objects.select_for_update(),
                pk=report_id,
            )

            if report.case_id is not None:
                return Response(
                    {"detail": "This report has already been registered."},
                    status=status.HTTP_409_CONFLICT,
                )

            if report.status not in {
                Report.Status.RECEIVED,
                Report.Status.UNDER_REVIEW,
                Report.Status.AWAITING_CONTACT,
            }:
                return Response(
                    {"detail": "This report cannot be registered in its current status."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            case = Case.objects.create(
                assigned_to=caseworker,
                created_by=request.user,
            )

            CaseAssignment.objects.create(
                case=case,
                assigned_to=caseworker,
                assigned_by=request.user,
                reason=reason,
            )

            CaseConsent.objects.create(
                case=case,
                purpose=CaseConsent.Purpose.CASE_MANAGEMENT,
                method=consent_data["method"],
                granted=True,
                information_provided=consent_data["information_provided"],
                recorded_by=request.user,
                notes=consent_data.get("notes", ""),
            )

            report.case = case
            report.status = Report.Status.REGISTERED
            report.reviewed_by = request.user
            report.reviewed_at = timezone.now()

            report.save(
                update_fields=[
                    "case",
                    "status",
                    "reviewed_by",
                    "reviewed_at",
                    "updated_at",
                ]
            )

        return Response(
            {
                "message": "Report successfully registered as a case.",
                "report_reference": str(report.reference),
                "case_reference": str(case.reference),
                "assigned_caseworker": {
                    "id": caseworker.id,
                    "username": caseworker.username,
                },
                "status": case.status,
            },
            status=status.HTTP_201_CREATED,
        )
        
        
        




class CaseActionPlanView(APIView):
    permission_classes = [IsAuthenticated]

    def get_case(self, case_id):
        return get_object_or_404(Case, pk=case_id)

    def get(self, request, case_id):
        case = self.get_case(case_id)

        plan = CaseActionPlan.objects.filter(
            case=case
        ).prefetch_related(
            "items__organization",
            "items__service",
        ).first()

        if not plan:
            return Response(
                {"detail": "No action plan exists for this case."},
                status=status.HTTP_404_NOT_FOUND,
            )

        return Response(CaseActionPlanSerializer(plan).data)

    def post(self, request, case_id):
        case = self.get_case(case_id)

        if CaseActionPlan.objects.filter(case=case).exists():
            return Response(
                {"detail": "An action plan already exists for this case."},
                status=status.HTTP_409_CONFLICT,
            )

        serializer = CaseActionPlanSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        plan = serializer.save(
            case=case,
            created_by=request.user,
        )

        return Response(
            CaseActionPlanSerializer(plan).data,
            status=status.HTTP_201_CREATED,
        )
