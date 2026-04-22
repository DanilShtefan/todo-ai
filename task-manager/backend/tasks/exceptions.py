"""
Custom exception handler for DRF.
Returns unified error format: { "error": { "code", "message", "details" } }
"""
from rest_framework.views import exception_handler
from rest_framework import status
from django.core.exceptions import ValidationError


def custom_exception_handler(exc, context):
    """
    Custom exception handler that formats all errors in unified format:
    {
        "error": {
            "code": str,
            "message": str,
            "details": object | None
        }
    }
    """
    response = exception_handler(exc, context)

    if response is not None:
        error_code = _get_error_code(exc)
        error_message = _get_error_message(exc, response)
        error_details = _get_error_details(response)

        response.data = {
            "error": {
                "code": error_code,
                "message": error_message,
                "details": error_details,
            }
        }

    elif isinstance(exc, ValidationError):
        return None

    return response


def _get_error_code(exc):
    """Map exception type to error code string."""
    code_mapping = {
        400: "VALIDATION_ERROR",
        401: "AUTHENTICATION_ERROR",
        403: "PERMISSION_DENIED",
        404: "NOT_FOUND",
        405: "METHOD_NOT_ALLOWED",
        500: "INTERNAL_ERROR",
    }
    if hasattr(exc, "status_code"):
        return code_mapping.get(exc.status_code, "UNKNOWN_ERROR")
    return code_mapping.get(getattr(exc, "default_code", 400), "UNKNOWN_ERROR")


def _get_error_message(exc, response):
    """Extract human-readable error message."""
    if hasattr(exc, "detail"):
        if isinstance(exc.detail, list):
            return exc.detail[0] if exc.detail else "Error occurred"
        if isinstance(exc.detail, dict):
            return "Validation failed"
        return str(exc.detail)
    return str(exc)


def _get_error_details(response):
    """Extract error details from response."""
    if hasattr(response, "data") and isinstance(response.data, dict):
        if "detail" in response.data:
            return None
        return response.data
    return None