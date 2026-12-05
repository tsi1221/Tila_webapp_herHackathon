from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework import status, serializers
from rest_framework.generics import ListAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from reports.models import Report
from .models import Case, CaseAssignment, CaseConsent, ActionPlanItem
from .serializers import CaseRegistrationSerializer, CaseRegistrationConsentSerializer


class CaseSummarySerializer(serializers.ModelSerializer):
    caseworker = serializers.CharField(source="assigned_to.get_full_name", read_only=True)
    caseworker_id = serializers.IntegerField(source="assigned_to_id", read_only=True)
    report_reference = serializers.CharField(source="source_report.reference", read_only=True)
    location = serializers.CharField(source="source_report.location_description", read_only=True)
    category = serializers.CharField(source="source_report.incident_category", read_only=True)

    class Meta:
        model = Case
        fields = ["id", "reference", "status", "caseworker", "caseworker_id", "report_reference", "location", "category", "next_follow_up", "delay_reason", "notes", "created_at", "updated_at"]


class CaseListView(ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = CaseSummarySerializer

    def get_queryset(self):
        user = self.request.user
        qs = Case.objects.select_related("assigned_to", "source_report")
        if user.role == "CASEWORKER":
            return qs.filter(assigned_to=user)
        if user.role in {"SUPER_ADMIN", "ORGANIZATION_ADMIN", "CENTER_SUPERVISOR"} or user.is_superuser:
            return qs
        return qs.none()


class CaseUpdateView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, case_id):
        case = get_object_or_404(Case, pk=case_id)
        supervisors = {"SUPER_ADMIN", "ORGANIZATION_ADMIN", "CENTER_SUPERVISOR"}
        if request.user.role == "CASEWORKER" and case.assigned_to_id != request.user.id:
            return Response({"detail": "You cannot update this case."}, status=403)
        if request.user.role not in supervisors | {"CASEWORKER"} and not request.user.is_superuser:
            return Response({"detail": "You cannot update cases."}, status=403)
        allowed = {"status", "next_follow_up", "delay_reason", "notes"}
        if request.user.role in supervisors:
            allowed.add("assigned_to_id")
        for field in allowed & request.data.keys():
            value = request.data[field]
            if field == "status":
                if value not in Case.Status.values:
                    return Response({"status": "Invalid case status."}, status=400)
                case.status = value
            elif field == "next_follow_up":
                case.next_follow_up = value or None
            elif field == "delay_reason":
                case.delay_reason = value
            elif field == "notes":
                if not isinstance(value, list):
                    return Response({"notes": "Notes must be a list."}, status=400)
                case.notes = value
            elif field == "assigned_to_id":
                from users.models import User
                case.assigned_to = get_object_or_404(User, pk=value, role="CASEWORKER", is_active=True)
        case.save()
        return Response(CaseSummarySerializer(case).data)


class ProviderPlanItemListView(ListAPIView):
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ActionPlanItem.objects.filter(
            organization__members=self.request.user
        ).select_related("organization", "service", "action_plan__case")

    def list(self, request, *args, **kwargs):
        return Response([{
            "id": item.id,
            "case_reference": str(item.action_plan.case.reference),
            "organization": item.organization.name,
            "service": item.service.name,
            "description": item.description,
            "status": item.status,
            "due_date": item.due_date,
        } for item in self.get_queryset()])


class ProviderPlanItemStatusView(APIView):
    permission_classes = [IsAuthenticated]
    allowed_statuses = {"IN_PROGRESS", "COMPLETED", "UNAVAILABLE"}

    def patch(self, request, item_id):
        item = get_object_or_404(
            ActionPlanItem.objects.filter(organization__members=request.user),
            pk=item_id,
        )
        value = request.data.get("status")
        if value not in self.allowed_statuses:
            return Response({"status": "Choose IN_PROGRESS, COMPLETED, or UNAVAILABLE."}, status=400)
        item.status = value
        item.save(update_fields=["status", "updated_at"])
        return Response({"id": item.id, "status": item.status})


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
                "case_id": case.id,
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
        if request.user.role not in {"CASEWORKER", "CENTER_SUPERVISOR", "ORGANIZATION_ADMIN", "SUPER_ADMIN"} and not request.user.is_superuser:
            return Response({"detail": "You cannot view this action plan."}, status=403)
        if request.user.role == "CASEWORKER" and case.assigned_to_id != request.user.id:
            return Response({"detail": "You cannot access this case."}, status=403)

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
        if request.user.role not in {"CASEWORKER", "CENTER_SUPERVISOR", "ORGANIZATION_ADMIN", "SUPER_ADMIN"}:
            return Response({"detail": "You cannot create an action plan."}, status=403)
        if request.user.role == "CASEWORKER" and case.assigned_to_id != request.user.id:
            return Response({"detail": "You cannot access this case."}, status=403)

        consent_serializer = CaseRegistrationConsentSerializer(
            data=request.data.get("referral_consent", {})
        )
        consent_serializer.is_valid(raise_exception=True)
        consent_data = consent_serializer.validated_data
        plan_data = request.data.copy()
        plan_data.pop("referral_consent", None)

        if CaseActionPlan.objects.filter(case=case).exists():
            return Response(
                {"detail": "An action plan already exists for this case."},
                status=status.HTTP_409_CONFLICT,
            )

        serializer = CaseActionPlanSerializer(data=plan_data)
        serializer.is_valid(raise_exception=True)

        with transaction.atomic():
            plan = serializer.save(case=case, created_by=request.user)
            CaseConsent.objects.create(
                case=case,
                purpose=CaseConsent.Purpose.REFERRAL,
                method=consent_data["method"],
                granted=True,
                information_provided=consent_data["information_provided"],
                recorded_by=request.user,
                notes=consent_data.get("notes", ""),
            )

        return Response(
            CaseActionPlanSerializer(plan).data,
            status=status.HTTP_201_CREATED,
        )
