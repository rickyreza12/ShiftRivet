from app.auth import hash_password, verify_password, token_hash, normalized_email
from fastapi import HTTPException
import pytest

def test_password_hash():
    first=hash_password("long-demo-password")
    assert verify_password("long-demo-password",first)
    assert not verify_password("incorrect-password",first)
    assert first!=hash_password("long-demo-password")

def test_session_digest():
    assert len(token_hash("demo-token"))==64
    assert token_hash("demo-token")!=token_hash("other-token")

def test_email_normalization():
    assert normalized_email(" Demo@example.com ")=="demo@example.com"
    with pytest.raises(HTTPException):
        normalized_email("invalid")
