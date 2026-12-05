from django.contrib import admin

# Register your models here.

from django.contrib import admin
from .models import CaseActionPlan, ActionPlanItem


class ActionPlanItemInline(admin.TabularInline):
    model = ActionPlanItem
    extra = 0


@admin.register(CaseActionPlan)
class CaseActionPlanAdmin(admin.ModelAdmin):
    list_display = ("case", "created_by", "survivor_agreed", "created_at")
    inlines = [ActionPlanItemInline]


@admin.register(ActionPlanItem)
class ActionPlanItemAdmin(admin.ModelAdmin):
    list_display = (
        "service",
        "organization",
        "priority",
        "status",
        "due_date",
    )
    list_filter = ("status", "priority")
