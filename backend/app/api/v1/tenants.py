from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.v1.deps import get_current_tenant
from app.db.models import Tenant
from app.db.session import get_db
from app.schemas.common import PaginatedResponse, paginate_select
from app.schemas.tenant import TenantCreate, TenantRead, TenantUpdate

router = APIRouter(prefix="/tenants", tags=["tenants"])


@router.get("", response_model=PaginatedResponse[TenantRead])
def list_demo_tenants(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
) -> PaginatedResponse[TenantRead]:
    """List seeded and locally created demo businesses (no tenant header required)."""
    stmt = select(Tenant).order_by(Tenant.id.asc())
    rows, total, total_pages = paginate_select(db, stmt, page, page_size)
    return PaginatedResponse[TenantRead](
        items=[TenantRead.model_validate(row) for row in rows],
        page=page,
        page_size=page_size,
        total=total,
        total_pages=total_pages,
    )


@router.post("", response_model=TenantRead, status_code=status.HTTP_201_CREATED)
def create_demo_tenant(
    payload: TenantCreate,
    db: Session = Depends(get_db),
) -> TenantRead:
    """Create a local demo business (no tenant header required)."""
    tenant = Tenant(**payload.model_dump())
    db.add(tenant)
    db.commit()
    db.refresh(tenant)
    return TenantRead.model_validate(tenant)


@router.get("/current", response_model=TenantRead)
def get_current_business(
    tenant: Tenant = Depends(get_current_tenant),
) -> TenantRead:
    """Return the profile of the currently selected demo business."""
    return TenantRead.model_validate(tenant)


def _apply_tenant_update(tenant: Tenant, payload: TenantUpdate, db: Session) -> TenantRead:
    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(tenant, field, value)
    db.add(tenant)
    db.commit()
    db.refresh(tenant)
    return TenantRead.model_validate(tenant)


@router.put("/current", response_model=TenantRead)
def replace_current_business(
    payload: TenantUpdate,
    tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
) -> TenantRead:
    """Update the profile of the currently selected demo business."""
    return _apply_tenant_update(tenant, payload, db)


@router.patch("/current", response_model=TenantRead)
def update_current_business(
    payload: TenantUpdate,
    tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
) -> TenantRead:
    """Partially update the profile of the currently selected demo business."""
    return _apply_tenant_update(tenant, payload, db)
