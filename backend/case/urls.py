
from django.urls import path

from .views import (
    ReportRegistrationView,
    CaseActionPlanView,
    CaseListView,
    ProviderPlanItemListView,
    ProviderPlanItemStatusView,
    CaseUpdateView,
)

urlpatterns = [
    path("", CaseListView.as_view(), name="case-list"),
    path("<int:case_id>/", CaseUpdateView.as_view(), name="case-update"),
    path("provider-referrals/", ProviderPlanItemListView.as_view(), name="provider-referrals"),
    path("provider-referrals/<int:item_id>/", ProviderPlanItemStatusView.as_view(), name="provider-referral-update"),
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
