from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.v1.deps import get_current_tenant
from app.core.errors import AppError
from app.db.models import Agent, Tenant
from app.db.session import get_db
from app.schemas.agent import AgentCreate, AgentRead, AgentUpdate
from app.schemas.common import PaginatedResponse, paginate_select
from app.services.prompt_builder import build_draft_system_prompt

router = APIRouter(prefix="/agents", tags=["agents"])


def _get_tenant_agent_or_404(db: Session, tenant: Tenant, agent_id: int) -> Agent:
    stmt = select(Agent).where(Agent.id == agent_id, Agent.tenant_id == tenant.id)
    agent = db.scalar(stmt)
    if agent is None:
        raise AppError(
            code="AGENT_NOT_FOUND",
            message="Agent not found for this business.",
            status_code=status.HTTP_404_NOT_FOUND,
        )
    return agent


@router.get("", response_model=PaginatedResponse[AgentRead])
def list_agents(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
) -> PaginatedResponse[AgentRead]:
    """List AI support agents belonging only to the active tenant."""
    stmt = select(Agent).where(Agent.tenant_id == tenant.id).order_by(Agent.id.asc())
    rows, total, total_pages = paginate_select(db, stmt, page, page_size)
    return PaginatedResponse[AgentRead](
        items=[AgentRead.model_validate(row) for row in rows],
        page=page,
        page_size=page_size,
        total=total,
        total_pages=total_pages,
    )


@router.post("", response_model=AgentRead, status_code=status.HTTP_201_CREATED)
def create_agent(
    payload: AgentCreate,
    tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
) -> AgentRead:
    """Create a draft AI support agent for the active tenant."""
    data = payload.model_dump()
    if not data["system_prompt"].strip():
        data["system_prompt"] = build_draft_system_prompt(
            tenant=tenant,
            name=data["name"],
            purpose=data["purpose"],
            language=data["language"],
            tone=data["tone"],
            allowed_topics=data["allowed_topics"],
            restricted_topics=data["restricted_topics"],
            handoff_rules=data["handoff_rules"],
        )

    agent = Agent(tenant_id=tenant.id, is_active=False, **data)
    db.add(agent)
    db.commit()
    db.refresh(agent)
    return AgentRead.model_validate(agent)


@router.get("/{agent_id}", response_model=AgentRead)
def get_agent(
    agent_id: int,
    tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
) -> AgentRead:
    """Get a single agent owned by the active tenant (404 if owned by another)."""
    agent = _get_tenant_agent_or_404(db, tenant, agent_id)
    return AgentRead.model_validate(agent)


def _apply_agent_update(
    agent_id: int,
    payload: AgentUpdate,
    tenant: Tenant,
    db: Session,
) -> AgentRead:
    agent = _get_tenant_agent_or_404(db, tenant, agent_id)
    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(agent, field, value)
    db.add(agent)
    db.commit()
    db.refresh(agent)
    return AgentRead.model_validate(agent)


@router.put("/{agent_id}", response_model=AgentRead)
def replace_agent(
    agent_id: int,
    payload: AgentUpdate,
    tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
) -> AgentRead:
    """Update an agent owned by the active tenant."""
    return _apply_agent_update(agent_id, payload, tenant, db)


@router.patch("/{agent_id}", response_model=AgentRead)
def update_agent(
    agent_id: int,
    payload: AgentUpdate,
    tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
) -> AgentRead:
    """Partially update an agent owned by the active tenant."""
    return _apply_agent_update(agent_id, payload, tenant, db)
