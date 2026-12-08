import math
from typing import Generic, TypeVar
from pydantic import BaseModel
from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session

T = TypeVar("T")


class PaginatedResponse(BaseModel, Generic[T]):
    """Standard paginated list envelope matching Section 7 API rules."""

    items: list[T]
    page: int
    page_size: int
    total: int
    total_pages: int


def paginate_select(db: Session, stmt: Select, page: int, page_size: int) -> tuple[list, int, int]:
    """Execute a SQLAlchemy select with pagination and return (rows, total, total_pages)."""
    count_stmt = select(func.count()).select_from(stmt.order_by(None).subquery())
    total = db.scalar(count_stmt) or 0
    total_pages = math.ceil(total / page_size) if total > 0 else 0
    rows = list(db.scalars(stmt.offset((page - 1) * page_size).limit(page_size)).all())
    return rows, total, total_pages
