from fastapi.testclient import TestClient
from app.main import app
def test_three_paths_and_bundled_code():
    response=TestClient(app).get("/examples")
    assert response.status_code==200
    payload=response.json()
    assert len(payload["routes"])==3
    assert len(payload["examples"])==3
    assert all(item["is_bundled"] for item in payload["examples"])
def test_no_execute_endpoint():
    assert TestClient(app).post("/execute",json={"code":"print(1)"}).status_code==404
def test_bad_review_rejected():
    assert TestClient(app).post("/reviews",json={"example_id":"not-an-example","decision":"approved"}).status_code==401
