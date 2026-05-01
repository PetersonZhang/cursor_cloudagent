<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Cursor Cloud specific instructions

### Project overview
DayPilot is a consumer-facing AI daily execution assistant (Next.js 16 + Prisma 5 + SQLite). It generates 3-step daily action plans from user goals, tracks completion, provides evening reviews, and has an admin dashboard with metrics (DAU, plan count, completion rate, retention).

### Running the app
- **Dev server**: `npm run dev` (port 3000 by default)
- **Build**: `npm run build`
- **Lint**: `npx eslint .`
- **Tests**: `npx jest`

### Database
- Uses SQLite via Prisma 5 (not Prisma 7 — v7 has breaking changes with `url` in schema).
- DB file: `prisma/dev.db` (gitignored). Schema: `prisma/schema.prisma`.
- After fresh clone: `npx prisma db push` to create the DB, then `npm run db:seed` for seed data.
- The `DATABASE_URL` is `file:./dev.db` (relative to the `prisma/` directory).

### LLM integration
- The `LLM_PROVIDER` env var controls plan generation: `"mock"` (default) uses deterministic keyword-based plans. Set to `"openai"` + provide `LLM_API_KEY` for real LLM calls (not yet implemented).

### Key gotchas
- Node.js must be installed via nvm (`nvm install 20 && nvm use 20`) — it's not pre-installed in the Cloud Agent VM.
- The `.env` file is required for Prisma. Copy `.env.example` if missing.
- Prisma client must be generated before build/dev: `npx prisma generate`.
