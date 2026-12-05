from rest_framework import serializers

from .models import Report


class ReportCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Report
        fields = [
            "reference",
            "is_anonymous",
            "reporter_relationship",
            "incident_category",
            "support_need",
            "description",
            "location_description",
            "preferred_language",
            "contact_permission",
            "contact_method",
            "contact_value",
            "safe_contact_time",
            "safe_to_leave_message",
        ]
        read_only_fields = ["reference"]

    def validate(self, attrs):
        is_anonymous = attrs.get("is_anonymous", True)
        contact_permission = attrs.get("contact_permission", False)

        contact_method = attrs.get("contact_method", "")
        contact_value = attrs.get("contact_value", "")

        if is_anonymous and (
            contact_permission or contact_method or contact_value
        ):
            raise serializers.ValidationError({
                "contact_value": (
                    "Anonymous reports cannot include contact information."
                )
            })

        if contact_permission:
            if not contact_method:
                raise serializers.ValidationError({
                    "contact_method": (
                        "A contact method is required when contact is permitted."
                    )
                })

            if not contact_value and contact_method != "IN_PERSON":
                raise serializers.ValidationError({
                    "contact_value": (
                        "Contact information is required for the selected method."
                    )
                })
        elif contact_method or contact_value:
            raise serializers.ValidationError({
                "contact_permission": (
                    "Permission for safe contact is required before "
                    "providing contact information."
                )
            })

        if not contact_permission and attrs.get("safe_contact_time"):
            raise serializers.ValidationError({
                "safe_contact_time": (
                    "A safe contact time requires permission to contact."
                )
            })

        if not contact_permission and attrs.get("safe_to_leave_message"):
            raise serializers.ValidationError({
                "safe_to_leave_message": (
                    "Permission to contact is required for this preference."
                )
            })

        return attrs

    def to_representation(self, instance):
        return {
            "id": instance.id,
            "reference": str(instance.reference),
            "message": "Your report has been received.",
        }


class ReportStaffSerializer(serializers.ModelSerializer):
    class Meta:
        model = Report
        fields = [
            "id", "reference", "is_anonymous", "reporter_relationship",
            "incident_category", "description", "location_description",
            "support_need",
            "preferred_language", "contact_permission", "contact_method",
            "contact_value", "safe_contact_time", "safe_to_leave_message",
            "status", "case_id", "submitted_at",
        ]
