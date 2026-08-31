from __future__ import annotations

from typing import Any

from app.adapters.base import ParamSpec, ParamType
from app.core.errors import UnsupportedParamError


def validate_params(raw_params: dict[str, Any], schema: list[ParamSpec]) -> dict[str, Any]:
    spec_by_key = {spec.key: spec for spec in schema}

    unknown = set(raw_params) - set(spec_by_key)
    if unknown:
        raise UnsupportedParamError(f"Unknown parameter(s): {', '.join(sorted(unknown))}")

    validated: dict[str, Any] = {}
    for spec in schema:
        value = raw_params.get(spec.key, spec.default)
        validated[spec.key] = _validate_value(spec, value)
    return validated


def _validate_value(spec: ParamSpec, value: Any) -> Any:
    if spec.type == ParamType.NUMBER:
        if not isinstance(value, (int, float)):
            raise UnsupportedParamError(f"Parameter '{spec.key}' must be a number")
        if spec.min is not None and value < spec.min:
            raise UnsupportedParamError(f"Parameter '{spec.key}' must be >= {spec.min}")
        if spec.max is not None and value > spec.max:
            raise UnsupportedParamError(f"Parameter '{spec.key}' must be <= {spec.max}")
        return value
    if spec.type == ParamType.BOOLEAN:
        if not isinstance(value, bool):
            raise UnsupportedParamError(f"Parameter '{spec.key}' must be a boolean")
        return value
    if spec.type == ParamType.SELECT:
        valid_values = {opt["value"] for opt in (spec.options or [])}
        if value not in valid_values:
            raise UnsupportedParamError(
                f"Parameter '{spec.key}' must be one of: {', '.join(map(str, valid_values))}"
            )
        return value
    if spec.type == ParamType.TEXT:
        if value is not None and not isinstance(value, str):
            raise UnsupportedParamError(f"Parameter '{spec.key}' must be a string")
        return value
    raise UnsupportedParamError(f"Unrecognized parameter type for '{spec.key}'")
