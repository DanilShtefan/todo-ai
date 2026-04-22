"""
Views for Task API.
Implements TaskViewSet with list, create, retrieve, update, partial_update, destroy.
All business logic should be in serializers/repositories, not views.
"""
from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from django_filters import rest_framework as filters

from .models import Task
from .serializers import TaskSerializer, TaskListSerializer
from .filters import TaskFilter
from .services.llm import LLMSuggestionService


class TaskViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Task CRUD operations.

    list: GET /api/v1/tasks/?status=pending&priority=high&search=query
    create: POST /api/v1/tasks/
    retrieve: GET /api/v1/tasks/{id}/
    update: PUT /api/v1/tasks/{id}/
    partial_update: PATCH /api/v1/tasks/{id}/
    destroy: DELETE /api/v1/tasks/{id}/
    """
    queryset = Task.objects.all()
    serializer_class = TaskSerializer
    filterset_class = TaskFilter
    filterset_fields = ["status", "priority", "due_date__lte", "due_date__gte", "search"]
    search_fields = ["title", "description"]
    ordering_fields = ["title", "priority", "status", "due_date", "created_at"]
    ordering = ["-created_at"]
    lookup_field = "id"

    def get_serializer_class(self):
        """Return appropriate serializer class based on action."""
        if self.action == "list":
            return TaskListSerializer
        return TaskSerializer

    def list(self, request, *args, **kwargs):
        """List tasks with filtering, search, and pagination."""
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    def create(self, request, *args, **kwargs):
        """Create a new task."""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
            headers=headers
        )

    def retrieve(self, request, *args, **kwargs):
        """Retrieve a single task by ID."""
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return Response(serializer.data)

    def update(self, request, *args, **kwargs):
        """Update a task."""
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        return Response(serializer.data)

    def destroy(self, request, *args, **kwargs):
        """Delete a task."""
        instance = self.get_object()
        self.perform_destroy(instance)
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=False, methods=["post"])
    def llm_suggest(self, request):
        """
        LLM-powered suggestions endpoint.
        POST /api/v1/tasks/llm_suggest/

        Request body:
        {
            "action": "suggest_category" | "decompose_task" | "suggest_priority" | "generate_summary",
            "payload": { ... action-specific fields ... }
        }
        """
        action_type = request.data.get("action")
        payload = request.data.get("payload", {})

        if not action_type:
            return Response(
                {"error": {"code": "VALIDATION_ERROR", "message": "Action is required"}},
                status=status.HTTP_400_BAD_REQUEST
            )

        llm_service = LLMSuggestionService()
        result = llm_service.execute(action_type, payload)

        return Response(result)