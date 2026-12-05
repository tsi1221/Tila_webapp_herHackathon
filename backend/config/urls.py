
from django.contrib import admin
from django.urls import path, include
from users.views import EmailOrUsernameTokenView


urlpatterns = [
    path("admin/", admin.site.urls),

    # JWT authentication
    path("api/auth/jwt/create/", EmailOrUsernameTokenView.as_view(), name="jwt-create-email"),
    path("api/auth/", include("djoser.urls.jwt")),

    # User API
    path("api/users/", include("users.urls")),
    path("api/reports/", include("reports.urls")),
    path("api/providers/", include("providers.urls")),
    path("api/case/", include("case.urls")),
]
