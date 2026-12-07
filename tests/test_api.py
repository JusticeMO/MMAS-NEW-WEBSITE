"""API tests that run against an in-memory MongoDB (mongomock-motor).

Run from the repository root:
    pip install -r backend/requirements.txt pytest httpx mongomock-motor
    pytest tests
"""
import importlib
import os
import sys
from pathlib import Path

import bcrypt
import pytest
from fastapi.testclient import TestClient
from mongomock_motor import AsyncMongoMockClient

BACKEND = Path(__file__).resolve().parent.parent / "backend"
ADMIN_EMAIL = "owner@example.com"
ADMIN_PASSWORD = "a-long-test-password"


def _load_server(monkeypatch, **env):
    defaults = {
        "MONGO_URL": "mongodb://unused",
        "DB_NAME": "test_db",
        "JWT_SECRET": "x" * 48,
        "CORS_ORIGINS": "https://shop.example.com",
    }
    defaults.update(env)
    for k, v in defaults.items():
        monkeypatch.setenv(k, v)
    monkeypatch.delenv("RESEND_API_KEY", raising=False)
    import motor.motor_asyncio
    monkeypatch.setattr(motor.motor_asyncio, "AsyncIOMotorClient", AsyncMongoMockClient)
    monkeypatch.syspath_prepend(str(BACKEND))
    sys.modules.pop("server", None)
    return importlib.import_module("server")


@pytest.fixture
def ctx(monkeypatch):
    server = _load_server(monkeypatch)
    server._login_failures.clear()
    client = TestClient(server.app)
    with client:
        db = server.db
        client.portal.call(db.admins.insert_one, {
            "admin_id": "a1", "email": ADMIN_EMAIL, "role": "admin",
            "password_hash": bcrypt.hashpw(ADMIN_PASSWORD.encode(), bcrypt.gensalt()).decode(),
            "created_at": "2026-01-01T00:00:00+00:00",
        })
        client.portal.call(db.products.insert_one, {
            "product_id": "p1", "name": "Padlock", "description": "d", "price": 2500.0,
            "sku": "PL-1", "category": "Padlocks", "images": [], "stock": 3,
            "low_stock_threshold": 1, "warranty": "", "specifications": {},
            "created_at": "2026-01-01T00:00:00+00:00", "updated_at": "2026-01-01T00:00:00+00:00",
        })
        yield server, client


def _token(client):
    r = client.post("/api/admin/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


CUSTOMER = {"full_name": "Jane Wanjiru", "email": "jane@example.com",
            "phone": "+254700000001", "address": "1 Moi Ave", "city": "Nairobi"}


def _stock(server, client, pid="p1"):
    return client.portal.call(server.db.products.find_one, {"product_id": pid})["stock"]


# ---------- startup / config ----------

@pytest.mark.parametrize("secret", ["", "short", "change_this_secret", "mmas_secret_key_change_in_production"])
def test_refuses_weak_jwt_secret(monkeypatch, secret):
    with pytest.raises(RuntimeError):
        _load_server(monkeypatch, JWT_SECRET=secret)


def test_cors_only_allows_configured_origin(ctx):
    _, client = ctx
    ok = client.options("/api/products", headers={"Origin": "https://shop.example.com", "Access-Control-Request-Method": "GET"})
    bad = client.options("/api/products", headers={"Origin": "https://evil.example", "Access-Control-Request-Method": "GET"})
    assert ok.headers.get("access-control-allow-origin") == "https://shop.example.com"
    assert "access-control-allow-origin" not in bad.headers
    assert "access-control-allow-credentials" not in ok.headers


# ---------- admin auth ----------

def test_admin_create_requires_login(ctx):
    _, client = ctx
    r = client.post("/api/admin/create", json={"email": "attacker@evil.example", "password": "whatever-password"})
    assert r.status_code in (401, 403)


def test_admin_create_works_for_logged_in_admin(ctx):
    _, client = ctx
    r = client.post("/api/admin/create", headers=_token(client),
                    json={"email": "second@example.com", "password": "another-long-pass"})
    assert r.status_code == 200


def test_admin_create_rejects_short_password(ctx):
    _, client = ctx
    r = client.post("/api/admin/create", headers=_token(client),
                    json={"email": "second@example.com", "password": "short"})
    assert r.status_code == 422


def test_login_is_rate_limited(ctx):
    _, client = ctx
    for _ in range(5):
        assert client.post("/api/admin/login", json={"email": ADMIN_EMAIL, "password": "wrong"}).status_code == 401
    r = client.post("/api/admin/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 429


def test_forged_token_rejected(ctx):
    import jwt
    _, client = ctx
    forged = jwt.encode({"sub": ADMIN_EMAIL}, "mmas_secret_key_change_in_production", algorithm="HS256")
    assert client.get("/api/orders", headers={"Authorization": f"Bearer {forged}"}).status_code == 401


# ---------- orders ----------

def test_order_price_and_total_come_from_server(ctx):
    server, client = ctx
    r = client.post("/api/orders", json={
        "customer_info": CUSTOMER,
        "items": [{"product_id": "p1", "product_name": "x", "quantity": 2, "price": 1}],
        "total": 2,
    })
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["total"] == 5000
    assert body["items"][0]["price"] == 2500
    assert body["items"][0]["product_name"] == "Padlock"
    assert _stock(server, client) == 1


@pytest.mark.parametrize("qty", [0, -5])
def test_order_rejects_non_positive_quantity(ctx, qty):
    server, client = ctx
    r = client.post("/api/orders", json={"customer_info": CUSTOMER, "items": [{"product_id": "p1", "quantity": qty}]})
    assert r.status_code == 422
    assert _stock(server, client) == 3


def test_order_merges_duplicate_lines_for_stock_check(ctx):
    server, client = ctx
    r = client.post("/api/orders", json={"customer_info": CUSTOMER, "items": [
        {"product_id": "p1", "quantity": 2}, {"product_id": "p1", "quantity": 2}]})
    assert r.status_code == 400
    assert _stock(server, client) == 3


def test_failed_order_releases_reserved_stock(ctx):
    server, client = ctx
    r = client.post("/api/orders", json={"customer_info": CUSTOMER, "items": [
        {"product_id": "p1", "quantity": 1}, {"product_id": "missing", "quantity": 1}]})
    assert r.status_code == 404
    assert _stock(server, client) == 3


def test_order_rejects_bad_customer_input(ctx):
    _, client = ctx
    bad = dict(CUSTOMER, phone="<script>")
    r = client.post("/api/orders", json={"customer_info": bad, "items": [{"product_id": "p1", "quantity": 1}]})
    assert r.status_code == 422


def test_confirmation_email_escapes_customer_name(ctx, monkeypatch):
    server, client = ctx
    sent = []

    async def fake_send(to, subject, html):
        sent.append(html)
    monkeypatch.setattr(server, "send_email", fake_send)
    name = '<img src=x onerror=alert(1)><a href="https://phish.example">Pay here</a>'
    r = client.post("/api/orders", json={"customer_info": dict(CUSTOMER, full_name=name),
                                         "items": [{"product_id": "p1", "quantity": 1}]})
    assert r.status_code == 200
    assert "<img" not in sent[0] and "<a href" not in sent[0]
    assert "&lt;img" in sent[0]


def test_track_order_hides_customer_pii(ctx):
    _, client = ctx
    order = client.post("/api/orders", json={"customer_info": CUSTOMER, "items": [{"product_id": "p1", "quantity": 1}]}).json()
    assert len(order["order_id"]) == len("ORD-") + 12
    t = client.get(f"/api/orders/track/{order['order_id'].lower()}")
    assert t.status_code == 200
    info = t.json()["customer_info"]
    assert info["email"] != CUSTOMER["email"] and info["email"].endswith("@example.com")
    assert CUSTOMER["address"] not in str(t.json())
    assert info["phone"].endswith("001") and "700000" not in info["phone"]
    assert info["full_name"] == "Jane"
    assert "payment_proof" not in t.json()


def test_order_list_requires_admin(ctx):
    _, client = ctx
    assert client.get("/api/orders").status_code in (401, 403)


def test_order_status_must_be_known_value(ctx):
    _, client = ctx
    h = _token(client)
    order = client.post("/api/orders", json={"customer_info": CUSTOMER, "items": [{"product_id": "p1", "quantity": 1}]}).json()
    bad = client.put(f"/api/orders/{order['order_id']}/status", headers=h, json={"status": "<b>Hacked</b>"})
    assert bad.status_code == 422
    ok = client.put(f"/api/orders/{order['order_id']}/status", headers=h, json={"status": "Paid"})
    assert ok.status_code == 200


# ---------- products / categories ----------

def test_product_writes_require_admin(ctx):
    _, client = ctx
    assert client.delete("/api/products/p1").status_code in (401, 403)
    assert client.put("/api/products/p1", json={"price": 1}).status_code in (401, 403)


def test_product_update_can_change_category_and_sku(ctx):
    _, client = ctx
    r = client.put("/api/products/p1", headers=_token(client), json={"category": "Deadbolts", "sku": "DB-9"})
    assert r.status_code == 200
    assert r.json()["category"] == "Deadbolts" and r.json()["sku"] == "DB-9"


@pytest.mark.parametrize("patch", [{"price": -1}, {"price": 0}, {"stock": -3}])
def test_product_rejects_negative_values(ctx, patch):
    _, client = ctx
    assert client.put("/api/products/p1", headers=_token(client), json=patch).status_code == 422


def test_category_update_keeps_its_id(ctx):
    server, client = ctx
    h = _token(client)
    cat = client.post("/api/categories", headers=h, json={"name": "Locks", "slug": "locks"}).json()
    r = client.put(f"/api/categories/{cat['category_id']}", headers=h,
                   json={"category_id": "hijacked", "name": "Locks 2", "slug": "locks"})
    assert r.json()["category_id"] == cat["category_id"]
    assert client.portal.call(server.db.categories.count_documents, {"category_id": cat["category_id"]}) == 1


# ---------- reports ----------

def test_sales_report_excludes_cancelled_and_rejects_bad_period(ctx):
    _, client = ctx
    h = _token(client)
    o1 = client.post("/api/orders", json={"customer_info": CUSTOMER, "items": [{"product_id": "p1", "quantity": 1}]}).json()
    client.post("/api/orders", json={"customer_info": CUSTOMER, "items": [{"product_id": "p1", "quantity": 1}]})
    client.put(f"/api/orders/{o1['order_id']}/status", headers=h, json={"status": "Cancelled"})
    r = client.get("/api/admin/reports/sales?period=daily", headers=h).json()
    assert r["total_orders"] == 2 and r["total_sales"] == 2500
    dash = client.get("/api/admin/dashboard", headers=h).json()
    assert dash["total_revenue"] == 2500
    assert client.get("/api/admin/reports/sales?period=yearly", headers=h).status_code == 400


def test_cancelling_restocks_and_cannot_be_reopened(ctx):
    server, client = ctx
    h = _token(client)
    o = client.post("/api/orders", json={"customer_info": CUSTOMER, "items": [{"product_id": "p1", "quantity": 2}]}).json()
    assert _stock(server, client) == 1
    assert client.put(f"/api/orders/{o['order_id']}/status", headers=h, json={"status": "Cancelled"}).status_code == 200
    assert _stock(server, client) == 3
    # Cancelling twice must not add stock twice.
    client.put(f"/api/orders/{o['order_id']}/status", headers=h, json={"status": "Cancelled"})
    assert _stock(server, client) == 3
    assert client.put(f"/api/orders/{o['order_id']}/status", headers=h, json={"status": "Paid"}).status_code == 400
