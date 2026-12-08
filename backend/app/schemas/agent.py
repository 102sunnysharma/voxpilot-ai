from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, field_validator


def _clean_topics(value: list[str]) -> list[str]:
    return [item.strip() for item in value if isinstance(item, str) and item.strip()]


class AgentCreate(BaseModel):
    """Payload to create a draft AI support agent for the current tenant."""

    name: str = Field(min_length=1, max_length=160)
    purpose: str = Field(default="", max_length=2000)
    system_prompt: str = Field(default="", max_length=8000)
    language: str = Field(default="English", max_length=80)
    tone: str = Field(default="Helpful and professional", max_length=80)
    allowed_topics: list[str] = Field(default_factory=list)
    restricted_topics: list[str] = Field(default_factory=list)
    handoff_rules: str = Field(default="", max_length=2000)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("Agent name cannot be blank.")
        return stripped

    @field_validator("allowed_topics", "restricted_topics")
    @classmethod
    def validate_topics(cls, value: list[str]) -> list[str]:
        return _clean_topics(value)


class AgentUpdate(BaseModel):
    """Payload to update an agent owned by the current tenant."""

    name: str | None = Field(default=None, min_length=1, max_length=160)
    purpose: str | None = Field(default=None, max_length=2000)
    system_prompt: str | None = Field(default=None, max_length=8000)
    language: str | None = Field(default=None, max_length=80)
    tone: str | None = Field(default=None, max_length=80)
    allowed_topics: list[str] | None = None
    restricted_topics: list[str] | None = None
    handoff_rules: str | None = Field(default=None, max_length=2000)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str | None) -> str | None:
        if value is None:
            return None
        stripped = value.strip()
        if not stripped:
            raise ValueError("Agent name cannot be blank.")
        return stripped

    @field_validator("allowed_topics", "restricted_topics")
    @classmethod
    def validate_topics(cls, value: list[str] | None) -> list[str] | None:
        if value is None:
            return None
        return _clean_topics(value)


class AgentRead(BaseModel):
    """Serialized AI support agent record."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
    tenant_id: int
    name: str
    purpose: str
    system_prompt: str
    language: str
    tone: str
    allowed_topics: list[str]
    restricted_topics: list[str]
    handoff_rules: str
    is_active: bool
