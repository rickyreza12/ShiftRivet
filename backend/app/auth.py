import hashlib
import hmac
import secrets
import re
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
import os

import psycopg
from psycopg.rows import dict_row
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, Field

router = APIRouter(prefix="/auth")
COOKIE = "shiftrivet_session"

@contextmanager
def database():
    with psycopg.connect(os.environ["DATABASE_URL"], row_factory=dict_row) as db:
        yield db

def hash_password(password, salt=None):
    salt = salt or secrets.token_hex(16)
    digest = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), n=32768, r=8, p=1, maxmem=64*1024*1024).hex()
    return salt + ":" + digest

def verify_password(password, stored):
    return hmac.compare_digest(hash_password(password, stored.split(":")[0]), stored)

def token_hash(token):
    return hashlib.sha256(token.encode()).hexdigest()

class Credentials(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=12, max_length=128)

def normalized_email(value):
    value = value.strip().lower()
    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", value):
        raise HTTPException(422, "Enter a valid email address")
    return value

def issue_session(db, response, account):
    token = secrets.token_urlsafe(32)
    db.execute("INSERT INTO account_sessions(token_hash,account_id,expires_at) VALUES(%s,%s,%s)", (token_hash(token), account["id"], datetime.now(timezone.utc)+timedelta(days=7)))
    response.set_cookie(COOKIE, token, httponly=True, secure=os.getenv("COOKIE_SECURE","true").lower()=="true", samesite="lax", max_age=604800, path="/")
    return {"email": account["email"]}

def current_account(request: Request):
    token = request.cookies.get(COOKIE)
    if not token:
        raise HTTPException(401, "Sign in required")
    with database() as db:
        account = db.execute("SELECT a.id,a.email FROM accounts a JOIN account_sessions s ON s.account_id=a.id WHERE s.token_hash=%s AND s.expires_at>now()", (token_hash(token),)).fetchone()
    if not account:
        raise HTTPException(401, "Session expired")
    return account

@router.post("/signup", status_code=201)
def signup(body: Credentials, response: Response):
    email = normalized_email(body.email)
    with database() as db:
        account = db.execute("INSERT INTO accounts(email,password_hash) VALUES(%s,%s) ON CONFLICT(email) DO NOTHING RETURNING id,email", (email,hash_password(body.password))).fetchone()
        if not account:
            raise HTTPException(409, "Account already exists")
        return issue_session(db,response,account)

@router.post("/signin")
def signin(body: Credentials, response: Response):
    email = normalized_email(body.email)
    with database() as db:
        account = db.execute("SELECT id,email,password_hash FROM accounts WHERE email=%s",(email,)).fetchone()
        if not account or not verify_password(body.password,account["password_hash"]):
            raise HTTPException(401,"Invalid email or password")
        return issue_session(db,response,account)

@router.get("/me")
def me(account=Depends(current_account)):
    return {"email":account["email"]}

@router.post("/signout")
def signout(request: Request, response: Response):
    token=request.cookies.get(COOKIE)
    if token:
        with database() as db:
            db.execute("DELETE FROM account_sessions WHERE token_hash=%s",(token_hash(token),))
    response.delete_cookie(COOKIE,path="/")
    return {"signed_out":True}
