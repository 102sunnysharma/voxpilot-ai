from datetime import datetime
from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, utc_now


class Tenant(Base):
    """Business tenant record."""

    __tablename__ = "tenants"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    industry: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    website: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    timezone: Mapped[str] = mapped_column(String(80), nullable=False, default="UTC")
    supported_languages: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=lambda: ["English"])
    support_hours: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    escalation_process: Mapped[str] = mapped_column(Text, nullable=False, default="")

    agents: Mapped[list["Agent"]] = relationship(
        "Agent",
        back_populates="tenant",
        cascade="all, delete-orphan",
    )


class Agent(Base):
    """Tenant-owned AI support agent configuration."""

    __tablename__ = "agents"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=utc_now,
        onupdate=utc_now,
        nullable=False,
    )
    tenant_id: Mapped[int] = mapped_column(
        ForeignKey("tenants.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    purpose: Mapped[str] = mapped_column(Text, nullable=False, default="")
    system_prompt: Mapped[str] = mapped_column(Text, nullable=False, default="")
    language: Mapped[str] = mapped_column(String(80), nullable=False, default="English")
    tone: Mapped[str] = mapped_column(String(80), nullable=False, default="Helpful and professional")
    allowed_topics: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    restricted_topics: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    handoff_rules: Mapped[str] = mapped_column(Text, nullable=False, default="")
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)

    tenant: Mapped["Tenant"] = relationship("Tenant", back_populates="agents")
