from django.urls import path

from .views import ReportRegistrationView

urlpatterns = [
    path(
        "reports/<int:report_id>/register/",
        ReportRegistrationView.as_view(),
        name="report-register",
    ),
]