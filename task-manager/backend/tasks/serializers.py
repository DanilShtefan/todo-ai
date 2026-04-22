"""
Serializers for Task API.
"""
from rest_framework import serializers

from .models import Task, Priority, Status


class TaskSerializer(serializers.ModelSerializer):
    """
    Serializer for Task model with validation and display transformation.
    """
    priority_display = serializers.CharField(source="get_priority_display", read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Task
        fields = [
            "id",
            "title",
            "description",
            "priority",
            "priority_display",
            "status",
            "status_display",
            "due_date",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate_title(self, value):
        """Validate that title is not empty and has reasonable length."""
        value = value.strip()
        if len(value) < 3:
            raise serializers.ValidationError("Название должно содержать минимум 3 символа")
        if len(value) > 255:
            raise serializers.ValidationError("Название не должно превышать 255 символов")
        return value

    def validate_description(self, value):
        """Validate description length."""
        if len(value) > 5000:
            raise serializers.ValidationError("Описание не должно превышать 5000 символов")
        return value

    def validate_priority(self, value):
        """Validate priority value."""
        if value not in [choice[0] for choice in Priority.choices]:
            raise serializers.ValidationError(f"Неверное значение приоритета: {value}")
        return value

    def validate_status(self, value):
        """Validate status value."""
        if value not in [choice[0] for choice in Status.choices]:
            raise serializers.ValidationError(f"Неверное значение статуса: {value}")
        return value

    def validate_due_date(self, value):
        """Validate due date is not in the past for new tasks."""
        if value is not None:
            from datetime import date
            if self.instance is None and value < date.today():
                raise serializers.ValidationError("Срок выполнения не может быть в прошлом")
        return value


class TaskCreateSerializer(TaskSerializer):
    """Serializer for creating tasks."""

    def create(self, validated_data):
        """Create and return a new Task instance."""
        return Task.objects.create(**validated_data)


class TaskUpdateSerializer(TaskSerializer):
    """Serializer for updating tasks."""

    def update(self, instance, validated_data):
        """Update and return an existing Task instance."""
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance


class TaskListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views."""
    priority_display = serializers.CharField(source="get_priority_display", read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Task
        fields = [
            "id",
            "title",
            "priority",
            "priority_display",
            "status",
            "status_display",
            "due_date",
            "created_at",
        ]