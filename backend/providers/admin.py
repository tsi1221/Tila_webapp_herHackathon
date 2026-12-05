
from django.contrib import admin
from .models import Organization, Service


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "is_active")
    list_filter = ("category", "is_active")
    search_fields = ("name",)


@admin.register(Organization)
class OrganizationAdmin(admin.ModelAdmin):
    list_display = ("name", "organization_type", "is_active")
    list_filter = ("organization_type", "is_active")
    search_fields = ("name", "address")
    filter_horizontal = ("services", "members")
