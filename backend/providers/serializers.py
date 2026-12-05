
from rest_framework import serializers
from .models import Organization, Service


class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = [
            "id",
            "name",
            "category",
            "description",
        ]


class OrganizationSerializer(serializers.ModelSerializer):
    services = ServiceSerializer(many=True, read_only=True)
    service_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Service.objects.filter(is_active=True),
        source="services",
        write_only=True,
    )

    class Meta:
        model = Organization
        fields = [
            "id",
            "name",
            "organization_type",
            "description",
            "services",
            "service_ids",
            "phone",
            "email",
            "address",
            "is_active",
        ]
        read_only_fields = ["id"]
