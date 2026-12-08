from fastapi import Depends, Header, status
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.db.models import Tenant
from app.db.session import get_db


def get_current_tenant(
    x_demo_tenant: str | None = Header(default=None, alias="X-Demo-Tenant"),
    db: Session = Depends(get_db),
) -> Tenant:
    """Resolve and validate the active demo business from the X-Demo-Tenant header."""
    if x_demo_tenant is None or not x_demo_tenant.strip():
        raise AppError(
            code="TENANT_HEADER_REQUIRED",
            message="Missing X-Demo-Tenant header.",
            status_code=status.HTTP_400_BAD_REQUEST,
        )

    try:
        tenant_id = int(x_demo_tenant.strip())
    except ValueError as exc:
        raise AppError(
            code="INVALID_TENANT_HEADER",
            message="X-Demo-Tenant header must be a valid integer ID.",
            status_code=status.HTTP_400_BAD_REQUEST,
        ) from exc

    if tenant_id <= 0:
        raise AppError(
            code="INVALID_TENANT_HEADER",
            message="X-Demo-Tenant header must be a positive tenant ID.",
            status_code=status.HTTP_400_BAD_REQUEST,
        )

    tenant = db.get(Tenant, tenant_id)
    if tenant is None:
        raise AppError(
            code="TENANT_NOT_FOUND",
            message="Demo business not found.",
            status_code=status.HTTP_404_NOT_FOUND,
        )

    return tenant
