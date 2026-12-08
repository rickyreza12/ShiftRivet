# ShiftRivet

Behavior-verified code migration portfolio demo.

Deployable services: `frontend/` (Next.js, TypeScript), `backend/` (FastAPI, Python). Three bundled paths: C# to Java, Python to Rust, JavaScript to C++. Verification runs only on trusted fixtures in GitHub Actions. The C++ fixture intentionally fails at the input `100`.

Set `DATABASE_URL` only in backend secrets and `NEXT_PUBLIC_API_URL` on frontend. See `AGENTS.md` for safety constraints.
