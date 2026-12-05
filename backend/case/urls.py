
from django.urls import path

from .views import (
    ReportRegistrationView,
    CaseActionPlanView,
)

urlpatterns = [
    path(
        "reports/<int:report_id>/register/",
        ReportRegistrationView.as_view(),
        name="report-register",
    ),
    path(
        "<int:case_id>/action-plan/",
        CaseActionPlanView.as_view(),
        name="case-action-plan",
    ),
]
