from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.core.errors import AppError, register_exception_handlers
from app.main import app


client = TestClient(app)


def test_health_endpoint_returns_ok() -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["app_name"] == "VoxPilot AI"
    assert data["mode"] == "DEMO"
    assert "timestamp" in data


def test_not_found_uses_standard_error_format() -> None:
    response = client.get("/api/v1/does-not-exist")
    assert response.status_code == 404
    data = response.json()
    assert data["success"] is False
    assert data["error"]["code"] == "NOT_FOUND"
    assert isinstance(data["error"]["message"], str)


def test_app_error_and_unhandled_error_use_standard_format() -> None:
    test_app = FastAPI()
    register_exception_handlers(test_app)

    @test_app.get("/boom-domain")
    def boom_domain() -> None:
        raise AppError(code="SAMPLE_ERROR", message="Sample failure.", status_code=400)

    @test_app.get("/boom-unexpected")
    def boom_unexpected() -> None:
        raise RuntimeError("secret-internal-detail")

    local_client = TestClient(test_app, raise_server_exceptions=False)

    res_domain = local_client.get("/boom-domain")
    assert res_domain.status_code == 400
    assert res_domain.json() == {
        "success": False,
        "error": {"code": "SAMPLE_ERROR", "message": "Sample failure."},
    }

    res_unexpected = local_client.get("/boom-unexpected")
    assert res_unexpected.status_code == 500
    assert res_unexpected.json() == {
        "success": False,
        "error": {"code": "INTERNAL_ERROR", "message": "An unexpected internal error occurred."},
    }


def test_cors_allows_local_origin_only() -> None:
    allowed = client.options(
        "/api/v1/health",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert allowed.status_code == 200
    assert allowed.headers.get("access-control-allow-origin") == "http://localhost:5173"

    blocked = client.options(
        "/api/v1/health",
        headers={
            "Origin": "https://unauthorized.example",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert "access-control-allow-origin" not in blocked.headers
