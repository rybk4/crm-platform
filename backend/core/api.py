from rest_framework.serializers import ValidationError, as_serializer_error

from .domain import DomainValidationError


def execute_command(command, /, *, normalize_errors=True, **kwargs):
    """Translate business validation at the HTTP boundary."""
    try:
        return command(**kwargs)
    except DomainValidationError as error:
        failure = ValidationError(error.details)
        if normalize_errors:
            failure = ValidationError(as_serializer_error(failure))
        raise failure from error
