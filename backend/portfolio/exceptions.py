from django.core.exceptions import PermissionDenied
from django.http import Http404
from rest_framework.views import exception_handler
from rest_framework.exceptions import ValidationError as DRFValidationError, Throttled, NotAuthenticated, AuthenticationFailed, PermissionDenied as DRFPermissionDenied, NotFound


CODE_MAP = {
    DRFValidationError: "validation_error",
    Throttled: "rate_limited",
    NotAuthenticated: "not_authenticated",
    AuthenticationFailed: "authentication_failed",
    DRFPermissionDenied: "permission_denied",
    PermissionDenied: "permission_denied",
    NotFound: "not_found",
    Http404: "not_found",
}


def api_exception_handler(exc, context):
    """Return every API error in one shape: {"error": {"code", "message", "fields"}}."""
    response = exception_handler(exc, context)
    if response is None:
        return None

    code = "server_error"
    for exc_type, error_code in CODE_MAP.items():
        if isinstance(exc, exc_type):
            code = error_code
            break
    if response.status_code >= 500:
        code = "server_error"

    fields = {}
    message = "Something went wrong."
    data = response.data
    if isinstance(data, dict) and code == "validation_error":
        fields = {k: (v if isinstance(v, list) else [str(v)]) for k, v in data.items() if k != "non_field_errors"}
        non_field = data.get("non_field_errors")
        message = str(non_field[0]) if non_field else "Please correct the highlighted fields."
    elif isinstance(data, list) and code == "validation_error":
        message = str(data[0])
    elif isinstance(data, dict) and "detail" in data:
        message = str(data["detail"])

    response.data = {"error": {"code": code, "message": message, "fields": fields}}
    return response
