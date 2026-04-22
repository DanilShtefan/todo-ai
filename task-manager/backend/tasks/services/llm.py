"""
LLM Service with Pydantic validation.
Mock implementation with validation and fallback handling for malformed JSON.
"""
import json
import re
from typing import Any, Literal, TypedDict

from pydantic import BaseModel, Field, ValidationError


class CategorySuggestion(BaseModel):
    category: str = Field(..., description="Suggested category name")
    confidence: float = Field(..., ge=0.0, le=1.0)


class DecomposedTask(BaseModel):
    title: str = Field(..., min_length=3, max_length=255)
    description: str = Field(default="", max_length=5000)
    priority: str = Field(default="medium")
    estimated_hours: int = Field(default=1, ge=1, le=168)


class PrioritySuggestion(BaseModel):
    priority: str = Field(..., pattern="^(low|medium|high)$")
    reasoning: str = Field(default="")


class LoadSummary(BaseModel):
    summary: str = Field(..., description="Generated workload summary")
    total_tasks: int = Field(..., ge=0)
    estimated_hours: int = Field(..., ge=0)


class LLMSuggestionService:
    """
    LLM Service with mock responses and Pydantic validation.
    Validates JSON output and provides fallback for malformed responses.
    """

    CATEGORIES = [
        "Разработка", "Тестирование", "Документация", 
        "Исследование", "Встреча", "Администрирование"
    ]

    PRIORITIES = ["low", "medium", "high"]

    def execute(self, action: str, payload: dict[str, Any]) -> dict[str, Any]:
        """Execute LLM action based on type."""
        handlers = {
            "suggest_category": self._suggest_category,
            "decompose_task": self._decompose_task,
            "suggest_priority": self._suggest_priority,
            "generate_summary": self._generate_summary,
        }

        handler = handlers.get(action)
        if not handler:
            return {
                "error": {
                    "code": "INVALID_ACTION",
                    "message": f"Unknown action: {action}",
                    "details": {"available_actions": list(handlers.keys())}
                }
            }

        return handler(payload)

    def _suggest_category(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Suggest category based on task title and description."""
        title = payload.get("title", "")
        description = payload.get("description", "")

        mock_response = self._mock_llm_response(
            f'{{"category": "Разработка", "confidence": 0.85}}'
        )

        try:
            validated = CategorySuggestion(**mock_response)
            return {
                "success": True,
                "data": {
                    "category": validated.category,
                    "confidence": validated.confidence
                }
            }
        except ValidationError as e:
            return self._validation_error_response(e)

    def _decompose_task(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Decompose task into smaller sub-tasks."""
        title = payload.get("title", "")
        description = payload.get("description", "")

        mock_raw = json.dumps([
            {"title": f"{title} - Этап 1", "description": "Базовые требования", "priority": "high", "estimated_hours": 2},
            {"title": f"{title} - Этап 2", "description": "Реализация", "priority": "medium", "estimated_hours": 4},
            {"title": f"{title} - Этап 3", "description": "Тестирование", "priority": "medium", "estimated_hours": 2}
        ])

        mock_response = self._mock_llm_response(mock_raw)

        try:
            if isinstance(mock_response, list):
                validated = [DecomposedTask(**item) for item in mock_response]
                return {
                    "success": True,
                    "data": [task.model_dump() for task in validated]
                }
            else:
                raise ValueError("Expected list response")
        except (ValidationError, ValueError) as e:
            return self._validation_error_response(e)

    def _suggest_priority(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Suggest priority based on description and due date."""
        description = payload.get("description", "")
        due_date = payload.get("due_date")

        mock_response = self._mock_llm_response(
            '{"priority": "medium", "reasoning": "Стандартный приоритет для задачи"}'
        )

        try:
            validated = PrioritySuggestion(**mock_response)
            return {
                "success": True,
                "data": {
                    "priority": validated.priority,
                    "reasoning": validated.reasoning
                }
            }
        except ValidationError as e:
            return self._validation_error_response(e)

    def _generate_summary(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Generate workload summary from tasks."""
        tasks = payload.get("tasks", [])

        total_hours = sum(task.get("estimated_hours", 1) for task in tasks)
        total_tasks = len(tasks)

        mock_response = self._mock_llm_response(
            f'{{"summary": "Загруженность: {total_tasks} задач на {total_hours} часов", "total_tasks": {total_tasks}, "estimated_hours": {total_hours}}}'
        )

        try:
            if isinstance(mock_response, dict):
                validated = LoadSummary(**mock_response)
                return {
                    "success": True,
                    "data": validated.model_dump()
                }
            else:
                raise ValueError("Expected dict response")
        except (ValidationError, ValueError) as e:
            return self._validation_error_response(e)

    def _mock_llm_response(self, raw: str) -> Any:
        """
        Parse and validate mock LLM response.
        Handles malformed JSON with fallback processing.
        """
        try:
            return json.loads(raw)
        except json.JSONDecodeError:
            pass

        json_match = re.search(r'\{[\s\S]*\}|\[[\s\S]*\]', raw)
        if json_match:
            try:
                return json.loads(json_match.group(0))
            except json.JSONDecodeError:
                pass

        return {"category": "Разработка", "confidence": 0.5}

    def _validation_error_response(self, error: Exception) -> dict[str, Any]:
        """Format validation error as API response."""
        error_details = []
        if isinstance(error, ValidationError):
            for err in error.errors():
                error_details.append({
                    "field": ".".join(str(x) for x in err["loc"]),
                    "message": err["msg"]
                })

        return {
            "error": {
                "code": "LLM_VALIDATION_ERROR",
                "message": "Invalid response from LLM service",
                "details": error_details or str(error)
            }
        }