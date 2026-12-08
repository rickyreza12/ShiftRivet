from contextlib import contextmanager
from unittest.mock import patch

import pytest
from fastapi import HTTPException
from app.main import ReviewInput, create_review

class FakeDatabase:
    def __init__(self, status):
        self.status = status
        self.statement = None
    def __enter__(self):
        return self
    def __exit__(self, *args):
        return None
    def transaction(self):
        return self
    def execute(self, statement, parameters):
        self.statement = statement
        self.parameters = parameters
        return self
    def fetchone(self):
        if self.statement.startswith("SELECT"):
            return {"id": "verification-1", "status": self.status}
        return {"decision": self.parameters[2], "note": self.parameters[3]}

@pytest.mark.parametrize("status,decision,allowed", [
    ("failed", "approved", False),
    ("passed", "approved", True),
    ("failed", "changes_requested", True),
])
def test_review_gate(status, decision, allowed):
    fake = FakeDatabase(status)
    @contextmanager
    def connection():
        yield fake
    with patch("app.main.database", connection):
        if allowed:
            assert create_review(ReviewInput(example_id="javascript-cpp", decision=decision))["decision"] == decision
        else:
            with pytest.raises(HTTPException) as error:
                create_review(ReviewInput(example_id="javascript-cpp", decision=decision))
            assert error.value.status_code == 409
