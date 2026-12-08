from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, field_validator


def _clean_string_list(value: list[str]) -> list[str]:
    return [item.strip() for item in value if isinstance(item, str) and item.strip()]


class TenantCreate(BaseModel):
    """Payload to create a local demo business tenant."""

    name: str = Field(min_length=1, max_length=200)
    industry: str = Field(default="", max_length=120)
    description: str = Field(default="", max_length=2000)
    website: str = Field(default="", max_length=255)
    timezone: str = Field(default="UTC", max_length=80)
    supported_languages: list[str] = Field(default_factory=lambda: ["English"])
    support_hours: str = Field(default="", max_length=255)
    escalation_process: str = Field(default="", max_length=2000)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("Business name cannot be blank.")
        return stripped

    @field_validator("supported_languages")
    @classmethod
    def validate_languages(cls, value: list[str]) -> list[str]:
        cleaned = _clean_string_list(value)
        return cleaned or ["English"]


class TenantUpdate(BaseModel):
    """Payload to update the current demo business tenant profile."""

    name: str | None = Field(default=None, min_length=1, max_length=200)
    industry: str | None = Field(default=None, max_length=120)
    description: str | None = Field(default=None, max_length=2000)
    website: str | None = Field(default=None, max_length=255)
    timezone: str | None = Field(default=None, max_length=80)
    supported_languages: list[str] | None = None
    support_hours: str | None = Field(default=None, max_length=255)
    escalation_process: str | None = Field(default=None, max_length=2000)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str | None) -> str | None:
        if value is None:
            return None
        stripped = value.strip()
        if not stripped:
            raise ValueError("Business name cannot be blank.")
        return stripped

    @field_validator("supported_languages")
    @classmethod
    def validate_languages(cls, value: list[str] | None) -> list[str] | None:
        if value is None:
            return None
        cleaned = _clean_string_list(value)
        return cleaned or ["English"]


class TenantRead(BaseModel):
    """Serialized business tenant record."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    name: str
    industry: str
    description: str
    website: str
    timezone: str
    supported_languages: list[str]
    support_hours: str
    escalation_process: str
