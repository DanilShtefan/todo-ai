"""
Filters for Task API using django-filter and PostgreSQL Full Text Search.
"""
from django.db.models import Q
from django.contrib.postgres.search import SearchVector
from django_filters import rest_framework as filters

from .models import Task, Priority, Status


class TaskFilter(filters.FilterSet):
    """
    FilterSet for Task model.
    Supports filtering by status, priority, due_date ranges, and full-text search.
    """
    status = filters.ChoiceFilter(choices=Status.choices)
    priority = filters.ChoiceFilter(choices=Priority.choices)
    due_date__lte = filters.DateFilter(field_name="due_date", lookup_expr="lte")
    due_date__gte = filters.DateFilter(field_name="due_date", lookup_expr="gte")
    search = filters.CharFilter(method="filter_search")

    class Meta:
        model = Task
        fields = ["status", "priority", "due_date__lte", "due_date__gte", "search"]

    def filter_search(self, queryset, name, value):
        """
        Full-text search across title and description using PostgreSQL SearchVector.
        Combines with existing filters.
        """
        if not value or len(value) < 2:
            return queryset

        search_vector = SearchVector("title", weight="A") + SearchVector("description", weight="B")
        queryset = queryset.annotate(search=search_vector).filter(
            Q(search=value) | Q(title__icontains=value) | Q(description__icontains=value)
        )
        return queryset.distinct()


class TaskOrderingFilter(filters.OrderingFilter):
    """Custom ordering filter with additional ordering options."""

    ordering_fields = {
        "title": "title",
        "priority": "priority",
        "status": "status",
        "due_date": "due_date",
        "created_at": "created_at",
    }

    def filter(self, queryset, value):
        """Apply ordering, defaulting to created_at descending if no value provided."""
        if value is None or value == "":
            return queryset.order_by("-created_at")
        return super().filter(queryset, value)