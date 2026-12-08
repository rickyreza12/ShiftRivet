import os
from pathlib import Path
from contextlib import contextmanager
import psycopg
from psycopg.rows import dict_row
from fastapi import FastAPI, HTTPException, Depends, Request
from app.auth import router as auth_router, current_account
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

ROOT = Path(__file__).resolve().parents[2]
EXAMPLES = [
    dict(id="csharp-java",route="csharp-java",source_language="C#",target_language="Java",title="Inclusive discount",description="Correct threshold translation.",expected_status="passed",source_file="source.cs",target_file="target.java"),
    dict(id="python-rust",route="any-rust",source_language="Python",target_language="Rust",title="Loyalty points",description="Correct integer tier translation.",expected_status="passed",source_file="source.py",target_file="target.rs"),
    dict(id="javascript-cpp",route="any-cpp",source_language="JavaScript",target_language="C++",title="Free shipping boundary",description="Intentional bug: > instead of >= at 100.",expected_status="failed",source_file="source.js",target_file="target.cpp"),
]
app = FastAPI(title="ShiftRivet API")
app.include_router(auth_router)

@app.middleware("http")
async def reject_cross_site_writes(request: Request, call_next):
    if request.method == "POST" and request.headers.get("sec-fetch-site") == "cross-site":
        from fastapi.responses import JSONResponse
        return JSONResponse({"detail":"Cross-site write rejected"},status_code=403)
    return await call_next(request)

app.add_middleware(CORSMiddleware,allow_origins=os.getenv("CORS_ORIGINS","http://localhost:3000").split(","),allow_methods=["GET","POST"],allow_headers=["Content-Type"])
@contextmanager
def database():
    url=os.getenv("DATABASE_URL")
    if not url: raise RuntimeError("DATABASE_URL is required")
    with psycopg.connect(url,row_factory=dict_row) as db: yield db

@app.get("/health")
def health(): return {"status":"ok","user_code_execution":False}

@app.get("/examples")
def examples():
    result=[]
    for item in EXAMPLES:
        folder=ROOT/"fixtures"/item["id"]
        result.append({k:v for k,v in item.items() if k not in ("source_file","target_file")} | {
            "source_code":(folder/item["source_file"]).read_text(),
            "target_code":(folder/item["target_file"]).read_text(),
            "is_bundled":True
        })
    return {"routes":[
        {"id":"csharp-java","label":"C# to Java","supported_sources":["C#"]},
        {"id":"any-rust","label":"Any language to Rust","supported_sources":["Python"],"scope":"Python demo only"},
        {"id":"any-cpp","label":"Any language to C++","supported_sources":["JavaScript"],"scope":"JavaScript demo only"}
    ],"examples":result}

def known(example_id):
    if example_id not in {example["id"] for example in EXAMPLES}: raise HTTPException(404,"Unknown example")

@app.get("/examples/{example_id}/verification")
def verification(example_id:str):
    known(example_id)
    with database() as db:
        row=db.execute("SELECT id,example_id,status,provenance,checked_at,cases FROM verification_runs WHERE example_id=%s ORDER BY checked_at DESC LIMIT 1",(example_id,)).fetchone()
    if not row: raise HTTPException(404,"No saved build check yet")
    return row

class ReviewInput(BaseModel):
    example_id:str
    decision:str
    note:str=Field(default="",max_length=2000)

@app.post("/reviews",status_code=201, dependencies=[Depends(current_account)])
def create_review(body:ReviewInput):
    known(body.example_id)
    if body.decision not in ("approved","changes_requested"): raise HTTPException(422,"Invalid decision")
    with database() as db:
        with db.transaction():
            verification=db.execute("SELECT id,status FROM verification_runs WHERE example_id=%s ORDER BY checked_at DESC LIMIT 1 FOR SHARE",(body.example_id,)).fetchone()
            if not verification: raise HTTPException(409,"No build check")
            if body.decision=="approved" and verification["status"]!="passed": raise HTTPException(409,"Failed conversion cannot be approved")
            row=db.execute("INSERT INTO reviews(example_id,verification_id,decision,note) VALUES(%s,%s,%s,%s) RETURNING id,example_id,verification_id,decision,note,created_at",(body.example_id,verification["id"],body.decision,body.note)).fetchone()
    return row

@app.get("/reviews/{example_id}")
def reviews(example_id:str):
    known(example_id)
    with database() as db:
        rows=db.execute("SELECT id,decision,note,created_at FROM reviews WHERE example_id=%s ORDER BY created_at DESC LIMIT 25",(example_id,)).fetchall()
    return {"reviews":rows}
