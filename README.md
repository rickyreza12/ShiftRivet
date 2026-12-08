# ShiftRivet

Portfolio demo for code migration with build-time verification.

Exactly three routes: C# to Java, any language to Rust (Python example only), any language to C++ (JavaScript example only). All translations in version one are bundled fixtures, not a live converter.

Two deployable services: `frontend/` is Next.js with TypeScript and `backend/` is Python with FastAPI. GitHub Actions compiles and runs trusted fixtures only. A deliberate C++ threshold error at 100 must fail.

## Setup

Apply `backend/migrations/001.sql` and `backend/migrations/002.sql` to a dedicated Neon PostgreSQL database. Set backend `DATABASE_URL`, `CORS_ORIGINS`, and frontend `NEXT_PUBLIC_API_URL`. On Vercel create `shiftrivet-web` (root `frontend`) and `shiftrivet-api` (root `backend`). Set GitHub secret `NEON_DATABASE_URL` to publish build evidence. Never execute submitted code in an application server.

Local: `pip install -r backend/requirements-dev.txt`, `PYTHONPATH=backend pytest backend/tests`, `PYTHONPATH=backend uvicorn app.main:app`, `cd frontend && npm install && npm run dev`.

Checks: `python backend/scripts/check.py`, plus frontend `npm run build`. The check requires .NET 8, Java, Rust, C++, Node.js and Python.

## Interview demo

1. Select a migration route and inspect source and translation side by side.
2. Compare trusted build outputs for identical inputs.
3. At input 100, show the JavaScript versus C++ mismatch caused by > instead of >=.
4. Request changes on failing code and show approval is prohibited.
5. Approve a passing conversion and refresh to confirm a Neon-persisted review with timestamp.
6. Explain the security boundary: GitHub Actions compiles checked-in fixtures, the web application never executes code.

Version 0.2 adds email/password accounts and seven-day opaque sessions. Apply migration 003.sql before deploying. The frontend proxies allowed backend paths through /service to keep session cookies same-origin. Set COOKIE_SECURE=false only for local HTTP. Email verification, password reset, throttling and per-account review isolation are not yet implemented. This remains a portfolio demo, not a production-grade audit system.

