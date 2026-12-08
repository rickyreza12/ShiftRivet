# ShiftRivet engineering rules

- Exactly two deployable services: frontend Next.js TypeScript, backend FastAPI Python.
- React components use .tsx; non-component TypeScript uses .ts.
- Trusted, checked-in fixtures are the only executable conversion examples.
- Never compile or execute code submitted through HTTP.
- Verification evidence must come from GitHub Actions build checks.
- Failing verification cannot be approved; enforce this in both application and database.
- Never commit database secrets or expose them via NEXT_PUBLIC_ variables.
- Broad language support is roadmap only, not current capability.
- Add deterministic regression tests for each supported path.

- Keep session cookies HttpOnly and same-origin through the frontend service proxy. Never store passwords or raw session tokens in the database.
