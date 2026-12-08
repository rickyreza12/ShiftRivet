import json
import os
import psycopg
from pathlib import Path
evidence=json.loads(Path("build-evidence.json").read_text())
with psycopg.connect(os.environ["DATABASE_URL"]) as db:
    for row in evidence["results"]:
        cases={"build_run_id":os.environ.get("GITHUB_RUN_ID","local"),"comparisons":row["cases"]}
        old=db.execute("SELECT id FROM verification_runs WHERE example_id=%s AND cases->>'build_run_id'=%s",(row["example_id"],cases["build_run_id"])).fetchone()
        if not old:
            db.execute("INSERT INTO verification_runs(example_id,status,provenance,cases) VALUES(%s,%s,%s,%s::jsonb)",(row["example_id"],row["status"],row["provenance"],json.dumps(cases)))
