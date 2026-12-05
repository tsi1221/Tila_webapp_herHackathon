
from django.urls import path
from .views import CurrentUserView, CaseworkerListView


urlpatterns = [
    path("me/", CurrentUserView.as_view(), name="current-user"),
    path("caseworkers/", CaseworkerListView.as_view(), name="caseworker-list"),
]
