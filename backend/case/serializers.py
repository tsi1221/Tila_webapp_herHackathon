from django.contrib.auth import get_user_model
from django.db import transaction
from case.models import ActionPlanItem, CaseActionPlan
from rest_framework import serializers

User = get_user_model()


class CaseRegistrationConsentSerializer(serializers.Serializer):
    method = serializers.ChoiceField(
        choices=["VERBAL", "WRITTEN", "DIGITAL"]
    )

    information_provided = serializers.ListField(
        child=serializers.ChoiceField(
            choices=[
                "SERVICES",
                "CONFIDENTIALITY_AND_LIMITS",
                "DATA_USE",
                "VOLUNTARY_CHOICE",
            ]
        ),
        allow_empty=False,
    )

    notes = serializers.CharField(
        max_length=500,
        required=False,
        allow_blank=True,
    )

    def validate_information_provided(self, value):
        required_information = {
            "SERVICES",
            "CONFIDENTIALITY_AND_LIMITS",
            "DATA_USE",
            "VOLUNTARY_CHOICE",
        }

        missing = required_information - set(value)

        if missing:
            raise serializers.ValidationError(
                "All required consent information must be explained: "
                + ", ".join(sorted(missing))
            )

        return value


class CaseRegistrationSerializer(serializers.Serializer):
    caseworker_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(
            role="CASEWORKER",
            is_active=True,
        ),
        source="caseworker",
    )

    consent = CaseRegistrationConsentSerializer()

    reason = serializers.CharField(
        max_length=255,
        required=False,
        allow_blank=True,
    )
    
    
class ActionPlanItemSerializer(serializers.ModelSerializer):
    organization_name = serializers.CharField(
        source="organization.name",
        read_only=True,
    )
    service_name = serializers.CharField(
        source="service.name",
        read_only=True,
    )

    class Meta:
        model = ActionPlanItem
        fields = [
            "id",
            "service",
            "service_name",
            "organization",
            "organization_name",
            "description",
            "priority",
            "due_date",
            "status",
        ]
        read_only_fields = ["id", "status"]

    def validate(self, attrs):
        service = attrs["service"]
        organization = attrs["organization"]

        if not service.is_active:
            raise serializers.ValidationError({
                "service": "This service is not active."
            })

        if not organization.is_active:
            raise serializers.ValidationError({
                "organization": "This organization is not active."
            })

        if not organization.services.filter(id=service.id).exists():
            raise serializers.ValidationError({
                "organization": (
                    "This organization does not provide the selected service."
                )
            })

        return attrs


class CaseActionPlanSerializer(serializers.ModelSerializer):
    items = ActionPlanItemSerializer(many=True)

    class Meta:
        model = CaseActionPlan
        fields = [
            "id",
            "case",
            "survivor_agreed",
            "notes",
            "items",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "case",
            "created_at",
            "updated_at",
        ]

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError(
                "An action plan must contain at least one item."
            )
        return items

    @transaction.atomic
    def create(self, validated_data):
        items_data = validated_data.pop("items")

        plan = CaseActionPlan.objects.create(**validated_data)

        for item_data in items_data:
            ActionPlanItem.objects.create(
                action_plan=plan,
                **item_data,
            )

        return plan