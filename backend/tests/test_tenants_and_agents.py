from pathlib import Path

from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import inspect
from sqlalchemy.orm import Session

from app.db.seed import seed_demo_data
from app.db.session import create_db_engine


def test_alembic_migrations_apply_to_fresh_and_existing_db(tmp_path: Path) -> None:
    db_path = tmp_path / "alembic_test.db"
    backend_dir = Path(__file__).resolve().parents[1]
    alembic_cfg = Config(str(backend_dir / "alembic.ini"))
    alembic_cfg.set_main_option("script_location", str(backend_dir / "alembic"))
    alembic_cfg.set_main_option("sqlalchemy.url", f"sqlite:///{db_path}")

    # Fresh database upgrade
    command.upgrade(alembic_cfg, "head")
    engine = create_db_engine(f"sqlite:///{db_path}")
    inspector = inspect(engine)
    assert "tenants" in inspector.get_table_names()
    assert "agents" in inspector.get_table_names()

    # Re-running upgrade on an existing migrated database succeeds cleanly
    command.upgrade(alembic_cfg, "head")
    engine.dispose()


def test_seed_demo_data_is_idempotent(db_session: Session) -> None:
    seed_demo_data(db_session)
    from sqlalchemy import func, select
    from app.db.models import Agent, Tenant

    assert db_session.scalar(select(func.count()).select_from(Tenant)) == 2
    assert db_session.scalar(select(func.count()).select_from(Agent)) == 2


def test_list_and_create_tenants_without_header(api_client: TestClient) -> None:
    res = api_client.get("/api/v1/tenants")
    assert res.status_code == 200
    body = res.json()
    assert body["total"] == 2
    names = [item["name"] for item in body["items"]]
    assert "ABC Electronics" in names
    assert "GreenLeaf Home Goods" in names

    create_res = api_client.post(
        "/api/v1/tenants",
        json={
            "name": "Summit Outdoor Gear",
            "industry": "Outdoor Equipment",
            "timezone": "America/Denver",
            "supported_languages": ["English"],
            "support_hours": "Mon-Fri 8am-5pm MST",
        },
    )
    assert create_res.status_code == 201
    created = create_res.json()
    assert created["name"] == "Summit Outdoor Gear"
    assert created["id"] > 0

    after_res = api_client.get("/api/v1/tenants")
    assert after_res.json()["total"] == 3


def test_tenant_header_validation_errors(api_client: TestClient) -> None:
    missing = api_client.get("/api/v1/tenants/current")
    assert missing.status_code == 400
    assert missing.json()["error"]["code"] == "TENANT_HEADER_REQUIRED"

    invalid = api_client.get("/api/v1/tenants/current", headers={"X-Demo-Tenant": "abc"})
    assert invalid.status_code == 400
    assert invalid.json()["error"]["code"] == "INVALID_TENANT_HEADER"

    unknown = api_client.get("/api/v1/tenants/current", headers={"X-Demo-Tenant": "9999"})
    assert unknown.status_code == 404
    assert unknown.json()["error"]["code"] == "TENANT_NOT_FOUND"


def test_update_current_tenant_updates_only_selected_business(api_client: TestClient) -> None:
    tenants = api_client.get("/api/v1/tenants").json()["items"]
    abc = next(t for t in tenants if t["name"] == "ABC Electronics")
    greenleaf = next(t for t in tenants if t["name"] == "GreenLeaf Home Goods")

    update_res = api_client.put(
        "/api/v1/tenants/current",
        headers={"X-Demo-Tenant": str(abc["id"])},
        json={"support_hours": "24/7 Live & AI Support"},
    )
    assert update_res.status_code == 200
    assert update_res.json()["support_hours"] == "24/7 Live & AI Support"

    # Re-fetch both tenants to confirm persistence and isolation
    abc_check = api_client.get("/api/v1/tenants/current", headers={"X-Demo-Tenant": str(abc["id"])}).json()
    greenleaf_check = api_client.get(
        "/api/v1/tenants/current",
        headers={"X-Demo-Tenant": str(greenleaf["id"])},
    ).json()
    assert abc_check["support_hours"] == "24/7 Live & AI Support"
    assert greenleaf_check["support_hours"] != "24/7 Live & AI Support"


def test_cross_tenant_agent_isolation_and_crud(api_client: TestClient) -> None:
    tenants = api_client.get("/api/v1/tenants").json()["items"]
    abc = next(t for t in tenants if t["name"] == "ABC Electronics")
    greenleaf = next(t for t in tenants if t["name"] == "GreenLeaf Home Goods")

    abc_agents = api_client.get("/api/v1/agents", headers={"X-Demo-Tenant": str(abc["id"])}).json()
    gl_agents = api_client.get("/api/v1/agents", headers={"X-Demo-Tenant": str(greenleaf["id"])}).json()

    assert abc_agents["total"] == 1
    assert gl_agents["total"] == 1
    abc_agent = abc_agents["items"][0]
    gl_agent = gl_agents["items"][0]
    assert abc_agent["name"] == "Nova Support Assistant"
    assert gl_agent["name"] == "LeafCare Guide"

    # Cross-tenant GET and PUT must return 404
    cross_get = api_client.get(
        f"/api/v1/agents/{gl_agent['id']}",
        headers={"X-Demo-Tenant": str(abc["id"])},
    )
    assert cross_get.status_code == 404
    assert cross_get.json()["error"]["code"] == "AGENT_NOT_FOUND"

    cross_put = api_client.put(
        f"/api/v1/agents/{gl_agent['id']}",
        headers={"X-Demo-Tenant": str(abc["id"])},
        json={"name": "Hijacked Name"},
    )
    assert cross_put.status_code == 404

    # Verify GreenLeaf agent remained intact
    gl_verify = api_client.get(
        f"/api/v1/agents/{gl_agent['id']}",
        headers={"X-Demo-Tenant": str(greenleaf["id"])},
    ).json()
    assert gl_verify["name"] == "LeafCare Guide"

    # Create new draft agent for ABC Electronics with blank system_prompt -> auto-generated draft
    create_res = api_client.post(
        "/api/v1/agents",
        headers={"X-Demo-Tenant": str(abc["id"])},
        json={
            "name": "Warranty Specialist",
            "purpose": "Explain laptop warranty terms.",
            "language": "English",
            "tone": "Direct and polite",
            "allowed_topics": ["warranty"],
            "restricted_topics": ["legal advice"],
            "handoff_rules": "Escalate physical damage claims.",
        },
    )
    assert create_res.status_code == 201
    created_agent = create_res.json()
    assert created_agent["is_active"] is False
    assert "ABC Electronics" in created_agent["system_prompt"]
    assert "Warranty Specialist" in created_agent["system_prompt"]

    # Update the newly created agent
    patch_res = api_client.patch(
        f"/api/v1/agents/{created_agent['id']}",
        headers={"X-Demo-Tenant": str(abc["id"])},
        json={"tone": "Empathetic and concise", "system_prompt": "Custom prompt text"},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["tone"] == "Empathetic and concise"
    assert patch_res.json()["system_prompt"] == "Custom prompt text"
