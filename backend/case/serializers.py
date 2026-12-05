from django.contrib.auth import get_user_model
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