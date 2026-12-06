from typing import Literal
from pydantic import BaseModel


class HealthResponse(BaseModel):
    """Schema for GET /api/v1/health response."""

    status: Literal["ok"]
    app_name: str
    environment: str
    mode: str
    version: str
    timestamp: str
